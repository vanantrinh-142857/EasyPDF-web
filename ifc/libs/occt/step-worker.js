// Easy PDF 4.3 — worker OpenCascade (occt-import-js, LGPL-2.1): dựng hình STEP ngoài luồng giao diện.
// • Tệp nhỏ (như cũ): { buffer, params } → { ok, root, meshes:[{name,color,pos,nor,idx}] }
// • Tệp lớn, MỘT MẺ (v4.3): { type:'mesh', id, step:Uint8Array, params, merge } → { type:'mesh', id, ok, root, meshes, heap, oom }
//   Bộ lập chỉ mục (step-index-worker.js) cắt mẻ; worker này chỉ dựng hình → bên chính tắt hẳn worker khi heap wasm lớn
//   (heap wasm không bao giờ co lại) rồi tạo worker mới, RAM được trả lại hệ điều hành.
//   merge: { maxTri, groupTri } → gộp các mảnh nhỏ cùng màu ngay trong mẻ (đỡ giữ hai bản ở luồng chính).
// nạp kèm số phiên bản của chính worker (?v=…): vỏ Android cho WebView lưu bộ đệm 1 năm → không kèm thì có thể chạy bản CŨ
const VQ = self.location && self.location.search ? self.location.search : '';
importScripts('occt-import-js.js' + VQ, 'step-big.js' + VQ); // step-big.js: StepBig.kindOf (phân loại theo tên)
let occt = null;
// mod: WebAssembly.Module bên chính đã biên dịch MỘT lần → tạo instance ngay (vài ms), khỏi biên dịch lại 7,6 MB wasm
// ở mỗi worker mới. Không có / lỗi → tự nạp như cũ.
const getOcct = async (mod) => {
    if (occt) return occt;
    if (mod) {
        try {
            occt = await occtimportjs({ locateFile: (p) => p, instantiateWasm: (imports, ok) => { WebAssembly.instantiate(mod, imports).then((inst) => ok(inst, mod)); return {}; } });
            return occt;
        } catch (e) { occt = null; }
    }
    return (occt = await occtimportjs({ locateFile: (p) => p + VQ }));
};
const heapBytes = () => { try { return (occt && occt.HEAP8 && occt.HEAP8.buffer.byteLength) || 0; } catch (e) { return 0; } };
const pack = (r) => {
    const tr = [];
    const meshes = r.meshes.map((m) => {
        const pos = new Float32Array(m.attributes.position.array), nor = m.attributes.normal ? new Float32Array(m.attributes.normal.array) : null, idx = new Uint32Array(m.index.array);
        tr.push(pos.buffer, idx.buffer); if (nor) tr.push(nor.buffer);
        return { name: m.name, color: m.color || null, pos, nor, idx };
    });
    return { meshes, tr };
};
onmessage = async (ev) => {
    const d = ev.data || {};
    if (d.type === 'mesh') return mesh(d);
    try {
        await getOcct();
        const r = occt.ReadStepFile(new Uint8Array(d.buffer), d.params || null);
        if (!r || !r.success) { postMessage({ ok: false }); return; }
        const { meshes, tr } = pack(r);
        tagByName(r.root, meshes); // tệp nhỏ: loại theo tên nút / tên lưới
        postMessage({ ok: true, root: r.root, meshes }, tr);
    } catch (e) { postMessage({ ok: false, err: String((e && e.message) || e).slice(0, 200) }); }
};
async function mesh(d) {
    let r = null;
    try { await getOcct(d.mod); }
    catch (e) { postMessage({ type: 'mesh', id: d.id, ok: false, oom: true, err: 'init: ' + String((e && e.message) || e).slice(0, 160) }); return; }
    try { r = occt.ReadStepFile(d.step, d.params || null); }
    catch (e) { occt = null; postMessage({ type: 'mesh', id: d.id, ok: false, oom: true, err: String((e && e.message) || e).slice(0, 160) }); return; } // sau abort wasm không dùng lại được
    d.step = null;
    if (!r || !r.success) { postMessage({ type: 'mesh', id: d.id, ok: false, heap: heapBytes() }); return; }
    let { meshes, tr } = pack(r); r.meshes = null;
    if (d.kind) for (const m of meshes) m.kind = d.kind; // tệp lớn: cả mẻ cùng một loại (step-big.js chia mẻ theo loại)
    let root = r.root;
    if (d.merge && meshes.length > 1) ({ meshes, root, tr } = mergeSmall(meshes, root, d.merge));
    // cây của mẻ: bỏ nhánh không có hình (cụm con rỗng, lưới đã gộp đi) → gửi/lưu gọn hơn
    const prune = (n) => {
        const ch = []; for (const c of n.children || []) { const p = prune(c); if (p) ch.push(p); }
        const ms = n.meshes || []; return ms.length || ch.length ? { name: n.name, meshes: ms, children: ch } : null;
    };
    root = prune(root || { meshes: meshes.map((_, i) => i) }) || { name: '', meshes: [], children: [] };
    postMessage({ type: 'mesh', id: d.id, ok: true, root, meshes, heap: heapBytes() }, tr);
}
// tệp nhỏ (một lượt): loại theo tên của CHÍNH lưới, không có thì theo tên nút chứa nó (không thừa hưởng từ cụm cha:
// tên cụm như "as1", "frame" không nói lên loại của từng chi tiết bên trong)
function tagByName(root, meshes) {
    const K = self.StepBig.kindOf;
    const walk = (n) => {
        const nk = K(n.name);
        for (const i of n.meshes || []) { const m = meshes[i]; if (m) m.kind = K(m.name) || nk; }
        for (const c of n.children || []) walk(c);
    };
    if (root) walk(root);
}
// Gộp lưới nhỏ (≤ maxTri tam giác, cùng màu và cùng loại) thành nhóm ~groupTri tam giác, gắn vào nút gốc của mẻ.
// Lưới lớn giữ nguyên (vẫn chọn/đo được từng chi tiết).
function mergeSmall(meshes, root, o) {
    const MAXT = o.maxTri || 3000, GROUP = o.groupTri || 8000;
    const buckets = new Map(), out = [], remap = new Int32Array(meshes.length).fill(-1), groups = [];
    meshes.forEach((m, i) => {
        if (m.idx.length / 3 > MAXT) { remap[i] = out.length; out.push(m); return; }
        const key = (m.kind || 0) + '|' + (m.color ? m.color.map((v) => Math.round(v * 255)).join(',') : 'g');
        let b = buckets.get(key); if (!b) buckets.set(key, b = { list: [], tri: 0, color: m.color, kind: m.kind || 0 });
        b.list.push(i); b.tri += m.idx.length / 3;
        if (b.tri >= GROUP) { groups.push({ list: b.list, color: b.color, kind: b.kind }); b.list = []; b.tri = 0; }
    });
    for (const b of buckets.values()) if (b.list.length) groups.push({ list: b.list, color: b.color, kind: b.kind });
    const merged = [];
    for (const g of groups) {
        if (g.list.length === 1) { const i = g.list[0]; remap[i] = out.length; out.push(meshes[i]); continue; } // một mảnh: giữ ở nút cũ
        let nv = 0, ni = 0, hasN = true;
        for (const i of g.list) { const m = meshes[i]; nv += m.pos.length / 3; ni += m.idx.length; if (!m.nor) hasN = false; }
        const pos = new Float32Array(nv * 3), nor = hasN ? new Float32Array(nv * 3) : null, idx = new Uint32Array(ni);
        let vo = 0, io = 0;
        for (const i of g.list) { const m = meshes[i]; pos.set(m.pos, vo * 3); if (nor) nor.set(m.nor, vo * 3); for (let k = 0; k < m.idx.length; k++) idx[io + k] = m.idx[k] + vo; io += m.idx.length; vo += m.pos.length / 3; }
        merged.push(out.length);
        out.push({ name: (o.label || 'Nhóm chi tiết nhỏ') + ' (' + g.list.length + ')', color: g.color || null, kind: g.kind || 0, pos, nor, idx });
    }
    // cây: bỏ lưới đã gộp khỏi các nút, lưới gộp gắn vào nút gốc của mẻ
    const fix = (n) => ({ name: n.name, meshes: (n.meshes || []).map((i) => remap[i]).filter((i) => i >= 0), children: (n.children || []).map(fix) });
    const r2 = fix(root || { meshes: meshes.map((_, i) => i) });
    r2.meshes = r2.meshes.concat(merged);
    const tr = []; for (const m of out) { tr.push(m.pos.buffer, m.idx.buffer); if (m.nor) tr.push(m.nor.buffer); }
    return { meshes: out, root: r2, tr };
}
