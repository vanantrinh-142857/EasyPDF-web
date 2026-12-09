// Easy PDF 4.3 — BỘ ĐỆM STEP LỚN theo MẺ (IndexedDB 'easy-step-cache2').
// Mỗi mẻ dựng xong được ghi ngay thành một bản ghi riêng → app bị Android tắt giữa chừng thì lần mở sau CHẠY TIẾP
// từ chỗ dừng; mở lại tệp đã dựng đủ thì nạp thẳng (không dựng lại). Không còn ghi một khối 400 MB lúc RAM đang đỉnh.
//   meta[key] = { key, sig, seqs, roots, bytes, done, full, t }   ·   b[key#seq] = { ks, root, meshes }
const DB = 'easy-step-cache2', OLD_DB = 'easy-step-cache';
let dbP = null;
function db() {
    if (dbP) return dbP;
    dbP = new Promise((res, rej) => {
        const q = indexedDB.open(DB, 1);
        q.onupgradeneeded = () => { const d = q.result; if (!d.objectStoreNames.contains('meta')) d.createObjectStore('meta'); if (!d.objectStoreNames.contains('b')) d.createObjectStore('b'); };
        q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error);
    }).catch((e) => { dbP = null; throw e; });
    try { indexedDB.deleteDatabase(OLD_DB); } catch (e) {} // bộ đệm kiểu 4.2 (một khối lớn) — bỏ cho đỡ chỗ
    return dbP;
}
const req = (q) => new Promise((res, rej) => { q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); });
const range = (key) => IDBKeyRange.bound(key + '#', key + '#￿');
const done = (tx) => new Promise((res, rej) => { tx.oncomplete = res; tx.onerror = () => rej(tx.error); tx.onabort = () => rej(tx.error); });

// Đọc bộ đệm của key; sig khác (đổi độ mịn / lọc) → coi như không có. onRec(rec) gọi theo đúng thứ tự mẻ.
export async function load(key, sig, onRec) {
    try {
        const d = await db();
        const meta = await req(d.transaction('meta').objectStore('meta').get(key));
        if (!meta || meta.sig !== sig || !meta.seqs || !meta.seqs.length) return null;
        const have = new Set(meta.seqs);
        await new Promise((res, rej) => {
            const recs = new Map();
            const cur = d.transaction('b').objectStore('b').openCursor(range(key));
            cur.onsuccess = () => {
                const c = cur.result;
                if (!c) { for (const s of meta.seqs.slice().sort((a, b) => a - b)) { const r = recs.get(s); if (r) onRec(r); } res(); return; }
                const seq = +String(c.key).slice(key.length + 1);
                if (have.has(seq)) recs.set(seq, c.value);
                c.continue();
            };
            cur.onerror = () => rej(cur.error);
        });
        return meta;
    } catch (e) { console.warn('STEP cache: đọc lỗi', e); return null; }
}

// Bộ ghi cho một lần dựng. cap: trần byte cho mô hình này (vượt → thôi ghi, vẫn giữ phần đã ghi để chạy tiếp)
export function writer(key, sig, info) {
    let meta = null, chain = Promise.resolve(), dead = false;
    const cap = info.capBytes || 300 * 1048576;
    const start = async (prev) => {
        const d = await db();
        meta = prev && prev.sig === sig ? prev : { key, sig, seqs: [], bytes: 0, done: false, full: false, t: Date.now() };
        if (!prev || prev.sig !== sig) { // dữ liệu cũ khác chữ ký → xoá
            const tx = d.transaction(['b', 'meta'], 'readwrite'); tx.objectStore('b').delete(range(key)); tx.objectStore('meta').put(meta, key); await done(tx);
        }
        await prune(key, info.keep || 2);
    };
    return {
        begin(prev) { chain = chain.then(() => start(prev)).catch((e) => { dead = true; console.warn('STEP cache: không mở được', e); }); return chain; },
        // ghi một mẻ (xếp hàng, không chặn việc dựng)
        put(seq, rec) {
            if (dead) return;
            let bytes = 0; for (const m of rec.meshes) bytes += m.pos.byteLength + m.idx.byteLength + (m.nor ? m.nor.byteLength : 0);
            chain = chain.then(async () => {
                if (dead || !meta || meta.full) return;
                if (meta.bytes + bytes > cap) { meta.full = true; await this.saveMeta(); return; }
                const d = await db(), tx = d.transaction(['b', 'meta'], 'readwrite');
                tx.objectStore('b').put(rec, key + '#' + seq);
                meta.seqs.push(seq); meta.bytes += bytes; meta.t = Date.now();
                tx.objectStore('meta').put(meta, key);
                await done(tx);
            }).catch((e) => { dead = true; console.warn('STEP cache: ghi lỗi (đầy bộ nhớ?)', e); });
        },
        async saveMeta() { const d = await db(), tx = d.transaction('meta', 'readwrite'); tx.objectStore('meta').put(meta, key); await done(tx); },
        // xong: ok=true → đánh dấu đủ (lần sau nạp thẳng). Trả về khi mọi bản ghi đã xuống đĩa.
        finish(ok) {
            chain = chain.then(async () => { if (dead || !meta) return; if (ok && !meta.full) { meta.done = true; await this.saveMeta(); } }).catch(() => {});
            return chain;
        },
        info(o) { chain = chain.then(() => { if (meta) Object.assign(meta, o); }); },
        flush() { return chain; }
    };
}

// giữ keep mô hình dùng gần nhất (kể cả keepKey)
export async function prune(keepKey, keep) {
    const d = await db();
    const metas = await req(d.transaction('meta').objectStore('meta').getAll());
    const others = metas.filter((m) => m && m.key !== keepKey).sort((a, b) => (b.t || 0) - (a.t || 0));
    const drop = others.slice(Math.max(0, keep - 1));
    if (!drop.length) return;
    const tx = d.transaction(['b', 'meta'], 'readwrite');
    for (const m of drop) { tx.objectStore('b').delete(range(m.key)); tx.objectStore('meta').delete(m.key); }
    await done(tx);
}
export async function clearAll() { try { const d = await db(); const tx = d.transaction(['b', 'meta'], 'readwrite'); tx.objectStore('b').clear(); tx.objectStore('meta').clear(); await done(tx); } catch (e) {} }
