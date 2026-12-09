// Easy PDF 4.3 — worker LẬP CHỈ MỤC tệp STEP lớn: sống suốt lần mở, giữ chỉ mục + khung, cắt từng mẻ cho worker OpenCascade.
// Không chứa wasm → không phải tắt/mở lại, chỉ mục lập MỘT lần (bản 4.2 lập lại sau mỗi ~16 MB).
//
// Nguồn tệp (msg.src):
//   { buffer }          cả tệp đã nằm trong RAM (chuyển sang đây, bên chính không giữ bản nào)
//   { blob }            File/Blob (máy tính) → đọc từng đoạn bằng FileReaderSync
//   { url, size }       nguồn có Range (EasyPDF /incoming.bin) → XHR đồng bộ ngay trong worker; không được thì
//   { relay, size }     nhờ bên chính đọc hộ: gửi { type:'read', id, off, len } ← { type:'readReply', id, buf }
// Thông điệp:
//   → { type:'open', src }                                    ← { type:'key', key, size } … ← { type:'progress', stage, done, total }
//   → { type:'plan', opts:{ targetBytes, skipSmall } }                                       ← { type:'plan', batches, rootCount, skipped, sizeMM, unitMM, frameBytes, mode, … }
//   → { type:'build', id, ks:[gốc…] }                         ← { type:'step', id, step:Uint8Array }  (chuyển, không chép)
//   ← { type:'error', err }
// nạp kèm số phiên bản của chính worker (?v=…): WebView lưu bộ đệm lâu → không kèm thì có thể chạy step-big.js CŨ
importScripts('step-big.js' + (self.location && self.location.search ? self.location.search : ''));
let src = null, size = 0, u8 = null, ix = null, plan = null, opts = {}, relayId = 0;
const relayWait = new Map();
const post = (m, tr) => postMessage(m, tr || []);
const errMsg = (e) => String((e && e.message) || e).slice(0, 200);

onmessage = async (ev) => {
    const m = ev.data || {};
    if (m.type === 'readReply') { const w = relayWait.get(m.id); if (w) { relayWait.delete(m.id); m.buf ? w.res(new Uint8Array(m.buf)) : w.rej(new Error(m.err || 'relay')); } return; }
    try {
        if (m.type === 'open') await open(m);
        else if (m.type === 'plan') { opts = Object.assign({}, opts, m.opts || {}); await doPlan(); }
        else if (m.type === 'build') await build(m);
    } catch (e) { post({ type: 'error', err: errMsg(e), stage: m.type }); }
};

// ── nguồn đọc theo đoạn ──
function makeReader(s) {
    if (s.buffer) { const b = new Uint8Array(s.buffer); u8 = b; return { size: b.length, kind: 'mem', read: (o, l) => b.subarray(o, o + l) }; }
    if (s.blob) {
        const fr = typeof FileReaderSync !== 'undefined' ? new FileReaderSync() : null, bl = s.blob;
        return { size: bl.size, kind: 'blob', read: fr ? (o, l) => new Uint8Array(fr.readAsArrayBuffer(bl.slice(o, o + l))) : async (o, l) => new Uint8Array(await bl.slice(o, o + l).arrayBuffer()) };
    }
    if (s.url) {
        const get = (o, l) => {
            const x = new XMLHttpRequest();
            x.open('GET', s.url, false); x.responseType = 'arraybuffer';
            x.setRequestHeader('Range', 'bytes=' + o + '-' + (o + l - 1));
            x.send(null);
            if (x.status !== 206 && !(x.status === 200 && o === 0 && x.response && x.response.byteLength === l)) throw new Error('Range HTTP ' + x.status);
            const u = new Uint8Array(x.response); if (u.length !== l) throw new Error('Range: thiếu byte');
            return u;
        };
        try { // thăm dò: đầu tệp + một khúc giữa (nguồn không nhảy được → lỗi ngay ở đây)
            get(0, 64); if (s.size > 8 << 20) get(Math.floor(s.size / 2), 64);
            return { size: s.size, kind: 'url', read: get };
        } catch (e) { if (!s.relayOk) throw e; }
    }
    if (s.relay || s.relayOk) {
        return { size: s.size, kind: 'relay', read: (o, l) => new Promise((res, rej) => { const id = ++relayId; relayWait.set(id, { res, rej }); post({ type: 'read', id, off: o, len: l }); }) };
    }
    throw new Error('STEP: không có nguồn đọc');
}
// đọc đúng len byte (nguồn có thể trả ít hơn)
async function readFull(o, l) {
    const r = await src.read(o, l); if (r.length >= l) return r.length === l ? r : r.subarray(0, l);
    const out = new Uint8Array(l); out.set(r); let p = r.length;
    while (p < l) { const q = await src.read(o + p, l - p); if (!q || !q.length) throw new Error('STEP: đọc thiếu tại ' + (o + p)); out.set(q.subarray(0, l - p), p); p += q.length; }
    return out;
}

// khoá bộ đệm: kích thước + 1 MB đầu + 1 MB cuối + 256 mẫu 256 byte (giống nhau dù nguồn là RAM hay đọc theo đoạn)
async function fileKey() {
    let h = 2166136261 >>> 0;
    const mix = (u) => { for (let i = 0; i < u.length; i++) h = Math.imul(h ^ u[i], 16777619) >>> 0; };
    const M = 1 << 20;
    mix(await readFull(0, Math.min(size, M)));
    if (size > M) mix(await readFull(Math.max(0, size - M), Math.min(M, size)));
    for (let i = 0; i < 256; i++) { const p = Math.floor(size * i / 256); mix(await readFull(p, Math.min(256, size - p))); }
    return 'step2|' + size + '|' + h.toString(36);
}

async function open(m) {
    opts = m.opts || {};
    src = makeReader(m.src); size = src.size;
    post({ type: 'key', key: await fileKey(), size, source: src.kind });
}

async function doPlan() {
    const t0 = Date.now();
    ix = await StepBig.indexStep(readFull, size, { chunk: 8 << 20, progress: (d, t) => post({ type: 'progress', stage: 'index', done: d, total: t }) });
    post({ type: 'progress', stage: 'plan', done: 0, total: 1 });
    plan = await StepBig.planBatches(ix, { targetBytes: opts.targetBytes || 2 * 1048576, getBytes: readFull, skip: opts.skipSmall ? StepBig.isSmallPartName : null });
    // đọc theo đoạn chỉ khi phần hình của mỗi khối nằm liền nhau trong tệp; rải rác thì nạp cả tệp vào RAM của worker này
    let mode = 'mem';
    if (u8) ix.u8 = u8;
    else if (plan.locality.ratio <= 1.6 && plan.locality.spans <= 200000) mode = 'range';
    else { // nạp cả tệp: cấp phát một lần, đổ từng khúc 8 MB (không gấp đôi RAM)
        const all = new Uint8Array(size);
        for (let p = 0; p < size; p += 8 << 20) all.set(await readFull(p, Math.min(8 << 20, size - p)), p);
        ix.u8 = u8 = all;
    }
    // bỏ phần chỉ mục không còn dùng khi dựng mẻ
    ix.typ = null; ix.products = null; ix.unitTexts = null; plan.names = null; plan.roots = null;
    post({
        type: 'plan', batches: plan.batches, batchSizeMM: plan.batchSizeMM, batchKinds: plan.batchKinds, kindCount: plan.kindCount, rootCount: plan.rootCount, skipped: plan.skipped, skippedBytes: plan.skippedBytes,
        sizeMM: plan.sizeMM, unitMM: plan.unitMM, frameBytes: plan.frameBytes, mode, n: ix.n, ms: Date.now() - t0,
        bytes: Array.from(plan.bytes), locality: plan.locality
    });
}

async function build(m) {
    let step;
    if (ix.u8) step = StepBig.buildBatch(ix, plan, m.ks, null);
    else {
        const { spans } = StepBig.batchSpans(ix, plan, m.ks), data = [];
        for (const [a, z] of spans) data.push({ a, u8: await readFull(a, z - a) });
        step = StepBig.buildBatch(ix, plan, m.ks, data);
    }
    post({ type: 'step', id: m.id, step }, [step.buffer]);
}
