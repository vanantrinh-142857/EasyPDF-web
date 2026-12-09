// ═══════════════════════════════════════════════════════════════════════════
// Easy PDF 4.3 — ĐIỀU PHỐI dựng STEP LỚN theo mẻ (luồng chính).
//   step-index-worker.js  (sống suốt)  : giữ nguồn tệp + chỉ mục + khung, cắt STEP con cho từng mẻ
//   step-worker.js        (tạo lại)    : OpenCascade dựng hình một mẻ; heap wasm vượt trần → tắt hẳn, mở worker mới
//   step-cache.js                      : ghi từng mẻ xuống IndexedDB → chạy tiếp sau khi app bị tắt, mở lại tức thì
// Luồng chính KHÔNG giữ bản tệp nào (nguồn đọc theo đoạn, hoặc buffer được chuyển hẳn sang worker chỉ mục).
//
// stepBig(source, q, dir, ctx, V) → { ok, root, meshes, bad, partial, cached, skipped }
//   source: { buffer, keep } | { blob } | { url, size, reader } | { reader, size }
//   q: { ratio, angular, name } (độ mịn) · ctx: { phone, lowMem, skipSmall, progress, status, stopper, note, MeshError }
// ═══════════════════════════════════════════════════════════════════════════
let SC = null; // step-cache.js — nạp kèm số phiên bản (WebView không dùng bản cũ trong bộ đệm)

const TRK = 'm3d_steptrail';
const MB = 1048576;
function trailGet() { try { return JSON.parse(localStorage.getItem(TRK) || 'null'); } catch (e) { return null; } }
function trailSet(v) { try { if (v) localStorage.setItem(TRK, JSON.stringify(v)); else localStorage.removeItem(TRK); } catch (e) {} }
export function clearStepTrail() { trailSet(null); }
async function keepAwake() { try { return navigator.wakeLock ? await navigator.wakeLock.request('screen') : null; } catch (e) { return null; } }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// gộp cây của từng mẻ. OpenCascade BỎ các chi tiết không có hình trong mẻ → cây mỗi mẻ chỉ là một phần, chỉ số con
// khác nhau giữa các mẻ → ghép theo (tên, lần xuất hiện thứ mấy trong cùng nút cha). Các bản đặt của cùng một chi tiết
// dùng chung một khối hình nên luôn nằm cùng một mẻ → thứ tự xuất hiện của chúng khớp nhau.
export function mergeBatch(acc, m) {
    const k = acc.meshes.length;
    for (const x of m.meshes) acc.meshes.push(x);
    if (!acc.root) acc.root = { name: (m.root && m.root.name) || '', meshes: [], children: [] };
    const add = (a, c) => {
        for (const i of c.meshes || []) a.meshes.push(i + k);
        const seen = new Map();
        for (const ch of c.children || []) {
            const nm = ch.name || '', nth = seen.get(nm) || 0; seen.set(nm, nth + 1);
            const key = nm + '\u0000' + nth, map = a._m || (a._m = new Map());
            let t = map.get(key);
            if (!t) { t = { name: ch.name, meshes: [], children: [] }; map.set(key, t); a.children.push(t); }
            add(t, ch);
        }
    };
    add(acc.root, m.root || { meshes: m.meshes.map((_, i) => i) });
}
function finishTree(n) {
    if (!n) return;
    delete n._m;
    for (const c of n.children) finishTree(c);
}

export async function stepBig(source, q, dir, ctx, V) {
    const ME = ctx.MeshError || Error;
    if (!SC) SC = await import('./step-cache.js?v=' + V);
    const say = (s) => { try { ctx.status && ctx.status(s); } catch (e) {} };
    const vi = ctx.vi !== false;
    // ── 1) worker chỉ mục + nguồn ──
    const iw = new Worker(dir + 'step-index-worker.js?v=' + V);
    const waits = new Map(); let seqId = 0;
    const ask = (msg, type, tr) => new Promise((res, rej) => { const id = ++seqId; waits.set(type + (msg.id = id), { res, rej }); iw.postMessage(msg, tr || []); });
    const once = (type) => new Promise((res, rej) => waits.set(type, { res, rej }));
    const failAll = (e) => { for (const w of waits.values()) w.rej(e); waits.clear(); };
    iw.onerror = (ev) => failAll(new Error('index worker: ' + (ev.message || '')));
    iw.onmessage = (ev) => {
        const m = ev.data || {};
        if (m.type === 'read') { // nhờ đọc hộ (nguồn chỉ đọc được ở luồng chính)
            try {
                const rd = source.reader, out = new Uint8Array(m.len); let p = 0;
                while (p < m.len) { const u = rd.readChunkBin(m.off + p, m.len - p); if (!u || !u.length) throw new Error('đọc rỗng'); out.set(u.subarray(0, Math.min(u.length, m.len - p)), p); p += u.length; }
                iw.postMessage({ type: 'readReply', id: m.id, buf: out.buffer }, [out.buffer]);
            } catch (e) { iw.postMessage({ type: 'readReply', id: m.id, err: String(e && e.message || e) }); }
            return;
        }
        if (m.type === 'progress') {
            if (m.stage === 'index') say((vi ? '📑 Lập chỉ mục STEP: ' : '📑 Indexing STEP: ') + Math.round(m.done / m.total * 100) + '%');
            else say(vi ? '🧭 Lập kế hoạch dựng theo mẻ…' : '🧭 Planning batches…');
            return;
        }
        if (m.type === 'error') { failAll(new ME('step:' + m.err)); return; }
        const k = m.type === 'step' ? 'step' + m.id : m.type, w = waits.get(k);
        if (w) { waits.delete(k); w.res(m); }
    };
    let src, tr = [];
    if (source.buffer) { const b = source.keep ? source.buffer.slice(0) : source.buffer; src = { buffer: b }; tr = [b]; }
    else if (source.blob) src = { blob: source.blob };
    else if (source.url) src = { url: source.url, size: source.size, relayOk: !!source.reader };
    else src = { relay: true, size: source.size };
    const lowPrev = trailGet();
    const keyP = once('key');
    iw.postMessage({ type: 'open', src, opts: {} }, tr);
    let km;
    try { km = await keyP; } catch (e) { iw.terminate(); throw e; }
    const sig = JSON.stringify(['tol3k', q.name, q.ratio, q.angular, q.cap, !!ctx.skipSmall, !!ctx.phone && 'm']);
    const key = km.key;
    // ── 2) bộ đệm: đủ → nạp thẳng; dở dang → chạy tiếp ──
    const acc = { ok: true, root: null, meshes: [], bad: 0, partial: null, skipped: 0 };
    const doneRoots = new Set(); let seq = 0, prevBatches = 0;
    say(vi ? '⚡ Kiểm tra bộ đệm…' : '⚡ Checking cache…');
    const meta = await SC.load(key, sig, (rec) => { mergeBatch(acc, rec); for (const k of rec.ks) doneRoots.add(k); prevBatches++; });
    if (meta) seq = Math.max(0, ...meta.seqs) + 1;
    if (meta && meta.done && acc.meshes.length) { iw.terminate(); finishTree(acc.root); acc.cached = true; acc.skipped = meta.skipped || 0; trailSet(null); return acc; }
    // dấu vết lần trước: dấu vết còn = app bị tắt khi đang dựng tệp này; bị tắt ≥ 2 lần → chế độ tiết kiệm RAM (mẻ nhỏ, trần heap thấp)
    // (không so vị trí: bộ đệm ghi bất đồng bộ nên số khối đã lưu có thể kém vị trí lúc chết)
    let crashes = 0;
    if (lowPrev && lowPrev.key === key) crashes = (lowPrev.crashes || 0) + 1;
    const low = !!ctx.lowMem || crashes >= 2;
    if (prevBatches && ctx.note) ctx.note(vi ? '↩️ Chạy tiếp từ lần trước: đã có ' + doneRoots.size + ' khối hình.' + (low && !ctx.lowMem ? ' Đang dùng chế độ tiết kiệm RAM.' : '') : '↩️ Resuming: ' + doneRoots.size + ' solids already built.' + (low && !ctx.lowMem ? ' Using low-RAM mode.' : ''));
    else if (low && !ctx.lowMem && ctx.note) ctx.note(vi ? '⚠️ Lần trước app dừng giữa chừng — đang dùng chế độ tiết kiệm RAM.' : '⚠️ The app stopped last time — using low-RAM mode.');
    const W = SC.writer(key, sig, { capBytes: (ctx.phone ? 300 : 1200) * MB, keep: ctx.phone ? 2 : 3 });
    W.begin(meta);
    // ── 3) chỉ mục + kế hoạch (cỡ mẻ theo RAM: 1 MB khi tiết kiệm, 2 MB thường, 4 MB máy tính) ──
    const planP = once('plan');
    iw.postMessage({ type: 'plan', opts: { targetBytes: (low ? 1 : ctx.phone ? 2 : 4) * MB, skipSmall: !!ctx.skipSmall } });
    let plan;
    try { plan = await planP; } catch (e) { iw.terminate(); throw e; }
    if (!plan.rootCount) { iw.terminate(); throw new ME('badstep'); }
    acc.skipped = plan.skipped || 0;
    W.info({ skipped: acc.skipped });
    try { console.info('STEP kế hoạch:', plan.rootCount, 'khối ·', plan.batches.length, 'mẻ ·', JSON.stringify(plan.diag || {})); } catch (e) {}
    // dung sai từng mẻ: tuyệt đối = min(tỉ lệ × cỡ chi tiết lớn nhất của mẻ, trần), không nhỏ hơn 0,005 mm.
    // Không rõ đơn vị/cỡ → theo hộp bao của mẻ như cũ.
    // Ngân sách tam giác: sau mỗi mẻ ước tính tổng = tam giác đã có / byte hình đã dựng × tổng byte hình;
    // vượt ngân sách → nhân dung sai các mẻ còn lại lên (tam giác ~ tỉ lệ nghịch dung sai), tối đa ×64.
    const sizeOf = new WeakMap(), kindMap = new WeakMap(); // cỡ chi tiết (mm) và loại của từng mẻ
    let loosen = 1;
    const paramsFor = (ks) => {
        const s = sizeOf.get(ks) || 0;
        if (s > 0) return { linearUnit: 'millimeter', angularDeflection: Math.min(1.2, q.angular * Math.sqrt(loosen)), linearDeflectionType: 'absolute_value', linearDeflection: Math.max(0.005, Math.min(q.ratio * s, q.cap || Infinity)) * loosen };
        return { linearUnit: 'millimeter', angularDeflection: q.angular, linearDeflectionType: 'bounding_box_ratio', linearDeflection: q.ratio * loosen };
    };
    const rootBytes = plan.bytes || [];
    const bytesOf = (ks) => { let s = 0; for (const k of ks) s += rootBytes[k] || 0; return s; };
    // hàng đợi = các mẻ chưa có trong bộ đệm
    let queue = [];
    plan.batches.forEach((ks, b) => { const r = ks.filter((k) => !doneRoots.has(k)); if (r.length) { sizeOf.set(r, (plan.batchSizeMM && plan.batchSizeMM[b]) || 0); kindMap.set(r, (plan.batchKinds && plan.batchKinds[b]) || 0); queue.push(r); } });
    let triDone = 0, bytesDone = 0, bytesAll = 0;
    for (const m of acc.meshes) triDone += m.idx.length / 3;
    for (const k of doneRoots) bytesDone += rootBytes[k] || 0;
    bytesAll = bytesDone; for (const ks of queue) bytesAll += bytesOf(ks);
    if (bytesDone > 0 && q.triBudget) loosen = Math.min(64, Math.max(1, triDone / bytesDone * bytesAll / q.triBudget)); // chạy tiếp: giữ mức nới
    const merge = ctx.phone && plan.rootCount > 2500 ? { maxTri: 3000, groupTri: 8000, label: vi ? 'Nhóm chi tiết nhỏ' : 'Small parts group' } : null;
    // trần heap wasm của worker OpenCascade: vượt → tắt hẳn worker (heap wasm không co lại), mở worker mới
    const T = ctx._test || null; // chỉ dùng khi kiểm thử: { heapMax, oom:(lần gọi thứ n)→bool }
    const HEAP_MAX = T && T.heapMax ? T.heapMax : (ctx.phone ? (low ? 400 : 600) : 1600) * MB;
    const lock = await keepAwake();
    let doneN = prevBatches, qi = 0; const t0 = Date.now(), done0 = prevBatches;
    const left = () => queue.length - qi; // mẻ còn lại (kể cả mẻ đang dựng)
    const prog = () => { try { ctx.progress && ctx.progress({ done: doneN, n: doneN + left(), eta: doneN > done0 ? (Date.now() - t0) / (doneN - done0) * left() / 1000 : null }); } catch (e) {} };
    prog();
    // ── 4) worker OpenCascade: P worker chạy SONG SONG, mỗi worker một mẻ ──
    // Điện thoại ≥ 8 GB, ≥ 6 nhân, không ở chế độ tiết kiệm → 2 worker (trần heap mỗi worker thấp hơn); máy tính tối đa 4.
    // Một worker hết RAM → lùi về 1 worker cho phần còn lại.
    const nav = typeof navigator !== 'undefined' ? navigator : {};
    let P = T && T.workers ? T.workers
        : ctx.phone ? (!low && (nav.deviceMemory || 4) >= 8 && (nav.hardwareConcurrency || 4) >= 6 ? 2 : 1)
        : Math.max(1, Math.min(4, (nav.hardwareConcurrency || 4) - 1));
    const heapMax = () => (T && T.heapMax) || (ctx.phone && P > 1 ? 450 * MB : HEAP_MAX);
    let calls = 0, spawns = 0;
    const slots = [];
    // biên dịch wasm OpenCascade MỘT lần, mọi worker dùng lại (mỗi worker mới chỉ tạo instance: vài ms thay vì biên dịch lại)
    let wasmMod = null;
    try {
        const wurl = dir + 'occt-import-js.wasm?v=' + V;
        try { wasmMod = await WebAssembly.compileStreaming(fetch(wurl)); } // cần MIME application/wasm
        catch (e) { wasmMod = await WebAssembly.compile(await (await fetch(wurl)).arrayBuffer()); }
    } catch (e) { wasmMod = null; console.warn('STEP: không biên dịch trước được wasm — mỗi worker tự nạp', e); }
    const mk = (sl) => {
        if (sl.w) try { sl.w.terminate(); } catch (e) {}
        sl.w = new Worker(dir + 'step-worker.js?v=' + V); spawns++;
        sl.w.onmessage = (ev) => { const r = sl.res; sl.res = null; if (r) r(ev.data); };
        sl.w.onerror = (ev) => { const r = sl.res; sl.res = null; if (r) r({ ok: false, oom: true, err: 'worker: ' + (ev.message || '') }); };
    };
    const meshOn = (sl, step, params, kind) => new Promise((res) => {
        calls++;
        if (T && T.oom && T.oom(calls)) { res({ ok: false, oom: true, err: 'test' }); return; }
        sl.res = res; sl.w.postMessage({ type: 'mesh', id: 1, step, params, merge, kind, mod: wasmMod }, [step.buffer]);
    });
    let stopped = false, over = false;
    const finish = async (partial, oom) => {
        if (over) return; over = true;
        // dừng hẳn mọi worker còn chạy (khi một worker lỗi, worker kia không bị treo chờ mãi)
        stopped = true;
        for (const sl of slots) { const r = sl.res; sl.res = null; if (r) r({ ok: false, stopped: true }); try { sl.w && sl.w.terminate(); } catch (e) {} }
        failAll(new Error('stopped'));
        try { iw.terminate(); } catch (e) {} try { lock && lock.release(); } catch (e) {}
        await W.finish(!partial && !acc.bad);
        // dừng vì hết RAM → lần mở sau vào thẳng chế độ tiết kiệm RAM (crashes ≥ 2) và chạy tiếp từ bộ đệm
        if (partial || acc.bad) trailSet(oom ? { key, done: doneRoots.size, crashes: Math.max(crashes, 1), t: Date.now() } : null);
        else trailSet(null);
    };
    // Dừng: không chờ mẻ đang dựng xong — trả ngay phần đã có (worker bị tắt ở finish)
    if (ctx.stopper) ctx.stopper.stop = () => { stopped = true; for (const sl of slots) { const r = sl.res; sl.res = null; if (r) r({ ok: false, stopped: true }); } };
    let fails = 0, oom = false, next = 0, running = 0; const retried = new Set();
    const build = (ks) => ask({ type: 'build', ks }, 'step').then((m) => m.step);
    const runSlot = async (sl) => {
        mk(sl);
        try {
            for (;;) {
                if (stopped || oom || sl.id >= P) break;
                if (next >= queue.length) { if (!running) break; await sleep(150); continue; } // chờ mẻ chia đôi (nếu có) từ worker khác
                const ks = queue[next++]; running++; qi = next - running;
                // dấu vết: nếu app bị tắt ở đây, lần sau biết (và chạy tiếp từ bộ đệm)
                trailSet({ key, done: doneRoots.size, crashes, t: Date.now() });
                let r;
                try { const step = await build(ks); r = stopped ? { stopped: true } : await meshOn(sl, step, paramsFor(ks), kindMap.get(ks) || 0); }
                finally { running--; }
                if (r.stopped || stopped) break;
                if (r.ok) {
                    fails = 0;
                    const rec = { ks, root: r.root, meshes: r.meshes };
                    mergeBatch(acc, rec); for (const k of ks) doneRoots.add(k);
                    let tb = 0; for (const m of r.meshes) tb += m.idx.length / 3;
                    const bb = bytesOf(ks); triDone += tb; bytesDone += bb;
                    // mật độ của mẻ vừa dựng (đã theo mức nới hiện tại) × phần còn lại ≤ ngân sách còn lại? Không → nới thêm
                    if (q.triBudget && bb > 0 && bytesAll > bytesDone) {
                        const rate = tb / bb, need = Math.max(0, q.triBudget - triDone) / (bytesAll - bytesDone);
                        if (rate > need) loosen = Math.min(64, loosen * (need > 0 ? Math.min(4, rate / need) : 4));
                    }
                    W.put(seq++, rec);
                    doneN++; qi = next - running; prog();
                    if (r.heap > heapMax()) mk(sl); // heap wasm không co lại → bỏ worker, RAM trả về hệ điều hành
                    continue;
                }
                // hỏng vì hết RAM → về 1 worker, worker mới (RAM sạch): thử lại NGUYÊN mẻ một lần,
                // vẫn hỏng mới chia đôi; mẻ 1 khối vẫn hỏng → bỏ khối đó
                if (r.oom) {
                    P = 1; if (sl.id < P) { mk(sl); await sleep(300); } // worker phụ: thôi, mẻ trả về hàng đợi cho worker chính
                    if (++fails > 4) { oom = true; break; }
                    if (!retried.has(ks) || sl.id >= P) { retried.add(ks); queue.splice(next, 0, ks); continue; }
                }
                if (ks.length > 1) { const h = ks.length >> 1, a = ks.slice(0, h), b2 = ks.slice(h); sizeOf.set(a, sizeOf.get(ks) || 0); sizeOf.set(b2, sizeOf.get(ks) || 0); kindMap.set(a, kindMap.get(ks) || 0); kindMap.set(b2, kindMap.get(ks) || 0); queue.splice(next, 0, a, b2); }
                else { acc.bad++; doneN++; }
                qi = next - running; prog();
            }
        } finally { try { sl.w && sl.w.terminate(); } catch (e) {} sl.w = null; }
    };
    try {
        for (let i = 0; i < P; i++) slots.push({ id: i, w: null, res: null });
        await Promise.all(slots.map((sl, i) => sleep(i * 400).then(() => runSlot(sl)))); // tạo worker lệch nhau (đỡ đỉnh RAM lúc nạp wasm)
    } catch (e) {
        await finish(true, false);
        if (acc.meshes.length) { finishTree(acc.root); acc.partial = { done: doneN, n: doneN + left(), oom: true, err: String((e && e.message) || e).slice(0, 120) }; return acc; }
        throw e;
    }
    const partial = stopped || oom;
    if (partial) acc.partial = { done: doneN, n: doneN + left(), oom };
    await finish(partial, oom);
    if (!acc.meshes.length) throw new ME(stopped ? 'cancel' : 'badstep');
    finishTree(acc.root);
    acc.loosen = loosen;
    if (T) acc._stat = { calls, spawns, loosen, workers: slots.length, P };
    return acc;
}
