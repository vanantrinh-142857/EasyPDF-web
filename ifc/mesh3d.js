// ═══════════════════════════════════════════════════════════════════════════
// Easy PDF 3.17 — mô hình 3D ngoài IFC: .glb/.gltf · .stl · .obj · .step/.stp  (+ giải nén .ifczip)
// Cách làm (giống fastifc.js): đọc tệp ra lưới tam giác → dựng FragmentsGroup + bảng thuộc tính "giả IFC"
// (tên, cây cụm, thuộc tính kèm theo) → mọi chức năng sẵn có của trình xem (chọn, đo, cắt, ẩn, cô lập, tìm,
// cây cụm, chụp ảnh) chạy trên đúng đường cũ, không có nhánh riêng.
// Bộ đọc nằm ở libs/loaders3d.js (three r160 addons) và libs/occt/ (OpenCascade wasm) — chỉ nạp khi cần.
// ═══════════════════════════════════════════════════════════════════════════
const V = new URL(import.meta.url).searchParams.get('v') || ''; // cùng số phiên bản với dòng import trong app.js → WebView không dùng bản cũ trong bộ đệm
const EXT = { glb: 'gltf', gltf: 'gltf', stl: 'stl', obj: 'obj', stp: 'step', step: 'step', fbx: 'fbx' };
export const KNOWN_EXT = /\.(ifc|ifclite|ifczip|glb|gltf|stl|obj|stp|step|fbx)$/i;
export const MESH_EXT = /\.(glb|gltf|stl|obj|stp|step|fbx)$/i;
// Trần dung lượng trên điện thoại (MB): cả tệp phải nằm trong RAM, khác với IFC đọc theo khúc.
// v4.2: STEP > 20 MB dựng theo MẺ (RAM wasm không tăng theo tệp) → trần 250 MB (giới hạn còn lại: tệp + chỉ mục nằm trong RAM);
// GLB đọc theo khúc (readGlbStream) thì không dùng trần này mà dùng trần HÌNH HỌC (GLB_GEOM_CAP_MB).
export const PHONE_MAX_MB = { gltf: 400, stl: 150, obj: 80, step: 250, fbx: 150 };
// v4.3: STEP đọc theo đoạn (luồng chính không giữ tệp, worker chỉ giữ chỉ mục + khung) → trần riêng, cao hơn
export const PHONE_STEP_SRC_MAX_MB = 400;
export const GLB_GEOM_CAP_MB = { phone: 300, pc: 1500 };
export const STEP_BIG_BYTES = 20 * 1048576;
// Độ mịn khi dựng hình STEP: [sai lệch tuyến tính theo tỉ lệ hộp bao, sai lệch góc (rad)]
// [tỉ lệ, góc (rad), trần dung sai (mm)]. v4.3: tệp lớn dùng dung sai TUYỆT ĐỐI theo CỠ TỪNG CHI TIẾT:
// min(tỉ lệ × cỡ chi tiết lớn nhất của mẻ, trần) — mẻ gom chi tiết cùng cỡ (step-big.js)
// Ngân sách tam giác (triệu, điện thoại / máy tính): ước tính vượt → các mẻ còn lại tự nới dung sai (step-run.js)
const STEP_Q = { xlow: [0.01, 1.0, 3], low: [0.004, 0.8, 1.5], mid: [0.001, 0.5, 0.5], high: [0.0003, 0.3, 0.15] };
const STEP_TRI_BUDGET = { xlow: [1.5, 6], low: [3, 12], mid: [6, 25], high: [10, 40] };

// 'ifc' | 'ifczip' | 'gltf' | 'stl' | 'obj' | 'step' — theo đuôi tệp; không có đuôi thì theo chữ ký đầu tệp
export function formatOf(name, head) {
    const e = (String(name || '').match(/\.([a-z0-9]+)$/i) || [, ''])[1].toLowerCase();
    if (e === 'ifczip') return 'ifczip';
    if (EXT[e]) return EXT[e];
    if (e === 'ifc' || e === 'ifclite') return 'ifc';
    const h = head || '';
    if (h.startsWith('glTF')) return 'gltf';
    if (h.startsWith('Kaydara FBX Binary') || /^\s*; FBX \d/.test(h)) return 'fbx';
    if (h.startsWith('PK\x03\x04')) return 'ifczip';
    // STEP và IFC cùng mở đầu "ISO-10303-21;" — phân biệt bằng FILE_SCHEMA
    if (/^\s*ISO-10303-21/.test(h) && /FILE_SCHEMA/i.test(h) && !/FILE_SCHEMA\s*\(\s*\(\s*'IFC/i.test(h)) return 'step';
    return 'ifc';
}

// ── .ifczip: lấy tệp khớp `re` lớn nhất trong zip (deflate hoặc không nén; không hỗ trợ zip64) ──
export async function unzipFirst(buffer, re) {
    const u = new Uint8Array(buffer), dv = new DataView(u.buffer, u.byteOffset, u.byteLength);
    let e = u.length - 22; const stop = Math.max(0, u.length - 65557);
    while (e >= stop && dv.getUint32(e, true) !== 0x06054b50) e--;
    if (e < stop) throw new Error('zip: không tìm thấy mục lục');
    const n = dv.getUint16(e + 10, true); let p = dv.getUint32(e + 16, true), best = null;
    for (let i = 0; i < n && p + 46 <= u.length && dv.getUint32(p, true) === 0x02014b50; i++) {
        const nl = dv.getUint16(p + 28, true), name = new TextDecoder().decode(u.subarray(p + 46, p + 46 + nl));
        const it = { name, method: dv.getUint16(p + 10, true), csize: dv.getUint32(p + 20, true), usize: dv.getUint32(p + 24, true), off: dv.getUint32(p + 42, true) };
        if (re.test(name) && (!best || it.usize > best.usize)) best = it;
        p += 46 + nl + dv.getUint16(p + 30, true) + dv.getUint16(p + 32, true);
    }
    if (!best) throw new Error('zip: không có tệp phù hợp bên trong');
    const d0 = best.off + 30 + dv.getUint16(best.off + 26, true) + dv.getUint16(best.off + 28, true);
    const raw = u.subarray(d0, d0 + best.csize), name = best.name.split('/').pop();
    if (best.method === 0) return { name, buffer: raw.slice().buffer };
    if (best.method !== 8 || typeof DecompressionStream === 'undefined') throw new Error('zip: kiểu nén không hỗ trợ');
    return { name, buffer: await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer() };
}

// ═══ ĐỌC TỆP → dạng trung gian { nodes:[{name,parent,extras}], parts:[{node,geom,matrix,color,opacity}], scale, zUp, label } ═══
// nodes[0] là gốc; nút con luôn đứng SAU nút cha. color: THREE.Color (không gian tuyến tính) hoặc null (xám mặc định).
// opts: { unit: 'auto'|'mm'|'m', up: 'z'|'y', stepq: 'low'|'mid'|'high' } · ctx: { THREE }
export async function readMesh(fmt, buffer, fileName, opts, ctx) {
    const base = fileName.replace(/\.[a-z0-9]+$/i, '') || 'model';
    if (fmt === 'step') return readStep(buffer, base, opts, ctx);
    if (fmt === 'fbx') return readFbx(buffer, base, opts, ctx);
    globalThis.__EASY_THREE__ = ctx.THREE; // loaders3d.js lấy mọi lớp three từ đây → dùng chung MỘT bản THREE với engine
    const L = await import('./libs/loaders3d.js?v=' + V);
    if (fmt === 'gltf') return readGltf(buffer, base, L, ctx);
    const THREE = ctx.THREE, I = new THREE.Matrix4();
    let ir;
    if (fmt === 'stl') {
        ir = { nodes: [{ name: base, parent: -1 }], parts: [{ node: 0, geom: new L.STLLoader().parse(buffer), matrix: I, color: null, opacity: 1 }], label: 'STL' };
    } else {
        const root = new L.OBJLoader().parse(new TextDecoder().decode(buffer));
        ir = { nodes: [{ name: base, parent: -1 }], parts: [], label: 'OBJ' };
        root.updateMatrixWorld(true);
        root.traverse((o) => {
            if (!o.isMesh || !o.geometry) return;
            ir.nodes.push({ name: o.name || '', parent: 0 });
            ir.parts.push({ node: ir.nodes.length - 1, geom: o.geometry, matrix: o.matrixWorld.clone(), color: null, opacity: 1 });
        });
    }
    // STL/OBJ không ghi đơn vị và trục đứng → theo lựa chọn; 'auto': STL coi là mm, OBJ đoán theo kích thước
    ir.zUp = opts.up !== 'y';
    ir.scale = opts.unit === 'm' ? 1 : opts.unit === 'mm' ? 0.001 : (fmt === 'stl' || maxDim(THREE, ir) > 1000) ? 0.001 : 1;
    return ir;
}
function maxDim(THREE, ir) {
    const box = new THREE.Box3(), b = new THREE.Box3();
    for (const p of ir.parts) { if (!p.geom.boundingBox) p.geom.computeBoundingBox(); box.union(b.copy(p.geom.boundingBox).applyMatrix4(p.matrix)); }
    const s = box.getSize(new THREE.Vector3());
    return Math.max(s.x, s.y, s.z) || 0;
}

async function readGltf(buffer, base, L, ctx) {
    const THREE = ctx.THREE, h = new Uint8Array(buffer, 0, Math.min(4, buffer.byteLength));
    if (!(h[0] === 0x67 && h[1] === 0x6C && h[2] === 0x54 && h[3] === 0x46)) { // .gltf dạng chữ: dữ liệu hình phải nhúng sẵn
        let j = null; try { j = JSON.parse(new TextDecoder().decode(buffer)); } catch (e) {}
        if (!j || !j.asset) throw new MeshError('badgltf');
        if ((j.buffers || []).some((b) => b.uri && !/^data:/i.test(b.uri))) throw new MeshError('extbin');
    }
    const loader = new L.GLTFLoader(), draco = new L.DRACOLoader();
    draco.setDecoderPath(new URL('./libs/draco/', import.meta.url).href);
    loader.setDRACOLoader(draco); loader.setMeshoptDecoder(L.MeshoptDecoder);
    // Trình xem tô màu theo cấu kiện, không dùng ảnh dán bề mặt → gỡ mọi tham chiếu ảnh để khỏi giải mã (đỡ RAM, đỡ lỗi)
    const strip = (o) => { if (o && typeof o === 'object') for (const k of Object.keys(o)) { if (/Texture$/.test(k)) delete o[k]; else strip(o[k]); } };
    loader.register((parser) => { (parser.json.materials || []).forEach(strip); return { name: 'EASY_no_textures' }; });
    let gltf;
    try { gltf = await new Promise((res, rej) => loader.parse(buffer, '', res, rej)); } finally { try { draco.dispose(); } catch (e) {} }
    const scene = gltf.scene || (gltf.scenes && gltf.scenes[0]);
    if (!scene) throw new MeshError('empty');
    scene.updateMatrixWorld(true);
    // Object3D ↔ nút trong tệp: hỏi lại bộ đọc từng nút (đã có trong bộ đệm). Không dùng parser.associations vì các nút
    // dùng chung một mesh chia sẻ cùng một bản ghi → chỉ số nút bị ghi đè.
    const jn = gltf.parser.json.nodes || [], nodeOf = new Map();
    (await Promise.all(jn.map((_, i) => gltf.parser.getDependency('node', i).catch(() => null)))).forEach((o, i) => { if (o) nodeOf.set(o, i); });
    const ir = { nodes: [], parts: [], scale: 1, zUp: false, label: 'glTF' }; // glTF luôn là mét, Y hướng lên
    const im = new THREE.Matrix4();
    const walk = (o, parent) => {
        // mesh nhiều vật liệu được three tách thành nhiều Mesh con trong một Group — chúng là MỘT cấu kiện (không phải nút)
        const prim = o.isMesh && !nodeOf.has(o);
        let me = parent;
        if (!prim || parent < 0) {
            me = ir.nodes.length;
            const src = nodeOf.has(o) ? jn[nodeOf.get(o)] : null; // tên gốc trong tệp (three đổi ký tự và thêm _1, _2)
            ir.nodes.push({ name: (src && src.name) || (parent < 0 ? base : o.name) || '', parent, extras: (src && src.extras) || null });
        }
        if (o.isMesh && o.geometry && o.geometry.attributes.position) {
            const m = Array.isArray(o.material) ? o.material[0] : o.material;
            const color = m && m.color ? m.color.clone() : null, opacity = m && m.transparent ? m.opacity : 1;
            if (o.isInstancedMesh) for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, im); ir.parts.push({ node: me, geom: o.geometry, matrix: o.matrixWorld.clone().multiply(im), color, opacity }); }
            else ir.parts.push({ node: me, geom: o.geometry, matrix: o.matrixWorld.clone(), color, opacity });
        }
        for (const c of o.children) walk(c, me);
    };
    walk(scene, -1);
    return ir;
}

// ── STEP: OpenCascade (occt-import-js) chạy trong Web Worker; worker không tạo được thì chạy ở luồng chính ──
async function readStep(buffer, base, opts, ctx) {
    const THREE = ctx.THREE, q = STEP_Q[opts.stepq] || STEP_Q.mid;
    const params = { linearUnit: 'millimeter', linearDeflectionType: 'bounding_box_ratio', linearDeflection: q[0], angularDeflection: q[1] };
    const dir = new URL('./libs/occt/', import.meta.url).href;
    if (ctx.source || buffer.byteLength > STEP_BIG_BYTES) { // v4.3: theo mẻ — step-run.js (chỉ nạp khi cần)
        const SR = await import('./step-run.js?v=' + V);
        const src = ctx.source || { buffer, keep: !!ctx.keepBuffer };
        const r = await SR.stepBig(src, { name: opts.stepq || 'mid', ratio: q[0], angular: q[1], cap: q[2], triBudget: ((STEP_TRI_BUDGET[opts.stepq] || STEP_TRI_BUDGET.mid)[ctx.phone ? 0 : 1]) * 1e6 }, dir, { ...ctx, skipSmall: !!opts.stepSmallHide, MeshError }, V);
        return stepToIr(r, base, THREE, ctx, opts);
    }
    let r = null;
    try {
        r = await new Promise((res, rej) => {
            const w = new Worker(dir + 'step-worker.js?v=' + V);
            w.onmessage = (ev) => { w.terminate(); res(ev.data); };
            w.onerror = (ev) => { w.terminate(); rej(new Error('worker: ' + (ev.message || ''))); };
            w.postMessage({ buffer, params });
        });
    } catch (e) {
        console.warn('STEP: không chạy được trong worker → chạy ở luồng chính', e);
        if (!globalThis.occtimportjs) await new Promise((res, rej) => { const s = document.createElement('script'); s.src = dir + 'occt-import-js.js?v=' + V; s.onload = res; s.onerror = () => rej(new Error('không nạp được bộ đọc STEP')); document.head.appendChild(s); });
        const occt = await globalThis.occtimportjs({ locateFile: (p) => dir + p });
        const o = occt.ReadStepFile(new Uint8Array(buffer), params);
        r = { ok: !!(o && o.success), root: o && o.root, meshes: ((o && o.meshes) || []).map((m) => ({ name: m.name, color: m.color || null, pos: new Float32Array(m.attributes.position.array), nor: m.attributes.normal ? new Float32Array(m.attributes.normal.array) : null, idx: new Uint32Array(m.index.array) })) };
    }
    if (!r || !r.ok || !r.meshes || !r.meshes.length) throw new MeshError(r && r.err ? 'step:' + r.err : 'badstep');
    return stepToIr(r, base, THREE, ctx, opts);
}
// kết quả occt { root, meshes } → dạng trung gian (dùng chung cho đường một lượt và đường theo mẻ)
// Màu theo LOẠI chi tiết (opts.stepKind): 1 bu lông/ốc/vít · 2 khí nén/xi lanh/van · 3 khung/giá/tấm · 4 điện/động cơ/bơm.
// Loại 0 (chưa phân loại) giữ màu gốc trong tệp. Màu chọn khác vàng (vàng là màu tô khi chọn).
export const STEP_KIND_COLOR = [null, [0.91, 0.35, 0.05], [0.18, 0.70, 0.27], [0.30, 0.55, 0.96], [0.61, 0.36, 0.90]];
function stepToIr(r, base, THREE, ctx, opts) {
    const I = new THREE.Matrix4(), byKind = !!(opts && opts.stepKind), kindStat = [0, 0, 0, 0, 0];
    const geoms = r.meshes.map((m) => {
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.BufferAttribute(m.pos, 3));
        if (m.nor && m.nor.length === m.pos.length) g.setAttribute('normal', new THREE.BufferAttribute(m.nor, 3));
        g.setIndex(new THREE.BufferAttribute(m.idx, 1));
        return g;
    });
    const ir = { nodes: [], parts: [], scale: 0.001, zUp: true, label: 'STEP' };
    const walk = (n, parent) => {
        const mi = n.meshes || [], kids = n.children || [];
        const me = ir.nodes.length;
        ir.nodes.push({ name: n.name || (mi.length === 1 && r.meshes[mi[0]].name) || (parent < 0 ? base : ''), parent });
        // occt gộp các khối của cụm con vào một nút: nút có nhiều khối → nút là CỤM, mỗi khối là một chi tiết con
        const split = mi.length > 1;
        for (const i of mi) {
            const m = r.meshes[i], c = m.color; let node = me;
            if (split) { node = ir.nodes.length; ir.nodes.push({ name: m.name || n.name || '', parent: me }); }
            const kd = m.kind || 0; kindStat[kd]++;
            const kc = byKind && kd ? STEP_KIND_COLOR[kd] : c;
            ir.parts.push({ node, geom: geoms[i], matrix: I, color: kc ? new THREE.Color().setRGB(kc[0], kc[1], kc[2], 'srgb') : null, opacity: 1, kind: kd });
        }
        for (const k of kids) walk(k, me);
    };
    walk(r.root || { meshes: r.meshes.map((_, i) => i) }, -1);
    ir.partial = r.partial || null; ir.bad = r.bad || 0; ir.cached = !!r.cached; ir.skipped = r.skipped || 0;
    ir.kindStat = byKind ? kindStat : null; // số lưới theo loại (để báo chú thích màu)
    if (ctx && ctx.phone) mergeSmallParts(ir, THREE, {});
    return ir;
}

// v4.2.2 — ĐIỆN THOẠI: hàng chục nghìn mảnh STEP nhỏ → mỗi mảnh một khối + buffer GPU riêng → hết RAM ở bước HIỂN THỊ.
// Gộp các mảnh nhỏ (≤ maxTri tam giác, cùng màu) thành nhóm ~8.000 tam giác; mảnh lớn giữ nguyên để vẫn chọn/đo được.
function mergeSmallParts(ir, THREE, opt) {
    const TRIG = opt.trigger || 2500, MAXT = opt.maxTri || 3000, GROUP = opt.groupTri || 8000;
    if (ir.parts.length <= TRIG) return;
    const I = new THREE.Matrix4(), tri = (g) => (g.index ? g.index.count : g.attributes.position.count) / 3;
    const keep = [], buckets = new Map(), merged = []; let from = 0, k = 0;
    const flush = (b) => {
        if (!b.parts.length) return;
        let nv = 0, ni = 0, hasN = true;
        for (const q of b.parts) { nv += q.geom.attributes.position.count; ni += q.geom.index ? q.geom.index.count : q.geom.attributes.position.count; if (!q.geom.attributes.normal) hasN = false; }
        const pos = new Float32Array(nv * 3), nor = hasN ? new Float32Array(nv * 3) : null, idx = new Uint32Array(ni);
        let vo = 0, io = 0;
        for (const q of b.parts) {
            const g = q.geom, P = g.attributes.position.array, cnt = g.attributes.position.count;
            pos.set(P.subarray(0, cnt * 3), vo * 3); if (nor) nor.set(g.attributes.normal.array.subarray(0, cnt * 3), vo * 3);
            if (g.index) { const A = g.index.array; for (let i = 0; i < A.length; i++) idx[io + i] = A[i] + vo; io += A.length; }
            else { for (let i = 0; i < cnt; i++) idx[io + i] = vo + i; io += cnt; }
            vo += cnt;
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); if (nor) g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
        g.setIndex(new THREE.BufferAttribute(idx, 1));
        const parent = ir.nodes[b.parts[0].node].parent, node = ir.nodes.length;
        ir.nodes.push({ name: 'Nhóm chi tiết nhỏ ' + (++k) + ' (' + b.parts.length + ')', parent });
        merged.push({ node, geom: g, matrix: I, color: b.color, opacity: 1, kind: b.kind });
        b.parts = []; b.tri = 0;
    };
    for (const p of ir.parts) {
        const g = p.geom;
        if (p.opacity < 0.99 || !g.attributes.position || tri(g) > MAXT || !p.matrix.equals(I)) { keep.push(p); continue; }
        from++;
        const key = (p.kind || 0) + '|' + (p.color ? p.color.getHexString() : 'g'); let b = buckets.get(key); if (!b) buckets.set(key, b = { parts: [], tri: 0, color: p.color, kind: p.kind || 0 });
        b.parts.push(p); b.tri += tri(g); if (b.tri >= GROUP) flush(b);
    }
    for (const b of buckets.values()) flush(b);
    ir.parts = keep.concat(merged);
    ir.merged = { from, to: merged.length };
}
// dấu vết tiến trình STEP lớn (localStorage, ghi ở step-run.js): dựng xong an toàn thì xoá
export function clearStepTrail() { try { localStorage.removeItem('m3d_steptrail'); } catch (e) {} }

// ── v4.2: FBX (three r160 FBXLoader, libs/fbx3d.js — ảnh dán bề mặt bị tắt) ──
async function readFbx(buffer, base, opts, ctx) {
    const THREE = ctx.THREE;
    globalThis.__EASY_THREE__ = THREE;
    const { FBXLoader } = await import('./libs/fbx3d.js?v=' + V);
    let root;
    try { root = new FBXLoader().parse(buffer, ''); }
    catch (e) { throw new MeshError('badfbx:' + String((e && e.message) || e).slice(0, 120)); }
    root.updateMatrixWorld(true);
    const ir = { nodes: [], parts: [], label: 'FBX' };
    const walk = (o, parent) => {
        const me = ir.nodes.length;
        ir.nodes.push({ name: parent < 0 ? base : (o.name || ''), parent });
        if (o.isMesh && o.geometry && o.geometry.attributes.position) {
            const m = Array.isArray(o.material) ? o.material[0] : o.material;
            ir.parts.push({ node: me, geom: o.geometry, matrix: o.matrixWorld.clone(), color: m && m.color ? m.color.clone() : null, opacity: m && m.transparent ? m.opacity : 1 });
        }
        for (const c of o.children) walk(c, me);
    };
    walk(root, -1);
    // FBX: 1 đơn vị tệp = UnitScaleFactor cm (mặc định 1 → cm); trục đứng theo GlobalSettings.UpAxis (0 X · 1 Y · 2 Z)
    const u = root.userData || {}, usf = Number(u.unitScaleFactor) || 1;
    ir.scale = opts.unit === 'm' ? 1 : opts.unit === 'mm' ? 0.001 : usf / 100;
    ir.zUp = u.UpAxis === 2 ? true : u.UpAxis === 1 ? false : opts.up !== 'y';
    return ir;
}

// ── v4.2: GLB đọc theo khúc (giống IFC): chỉ đọc phần đầu + JSON, rồi CHỈ những đoạn nhị phân hình học cần dùng
// (bỏ ảnh, hoạt hình, khung xương, morph) → dựng một GLB gọn trong RAM → readGltf như cũ.
// Hình học vượt trần → chế độ nhẹ: bỏ các lưới nhỏ nhất (theo hộp bao POSITION) cho tới khi vừa trần.
// src: { size, read(off, len) → Promise<Uint8Array> (bản sao riêng) }. Trả null nếu tệp không hợp (nén Draco/meshopt, .bin ngoài…) → nơi gọi đi đường cũ.
export async function readGlbStream(src, fileName, opts, ctx) {
    const hd = await src.read(0, 20), dv = new DataView(hd.buffer, hd.byteOffset, hd.byteLength);
    if (hd.length < 20 || dv.getUint32(0, true) !== 0x46546C67 || dv.getUint32(16, true) !== 0x4E4F534A) return null; // 'glTF' + chunk JSON
    const jl = dv.getUint32(12, true);
    if (jl > 256 * 1048576) return null;
    const json = JSON.parse(new TextDecoder().decode(await src.read(20, jl)));
    const binHead = await src.read(20 + jl, 8), bdv = new DataView(binHead.buffer, binHead.byteOffset, 8);
    const binStart = 20 + jl + 8;
    const ext = [].concat(json.extensionsUsed || [], json.extensionsRequired || []);
    if (ext.some((e) => /draco|meshopt/i.test(e)) || binHead.length < 8 || bdv.getUint32(4, true) !== 0x004E4942) return null;
    if ((json.buffers || []).some((b, i) => i > 0 || b.uri)) return null;
    const CS = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 }, NC = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT2: 4, MAT3: 9, MAT4: 16 };
    const acc = json.accessors || [], bvs = json.bufferViews || [], meshes = json.meshes || [], nodes = json.nodes || [];
    const aBytes = (i) => { const a = acc[i]; return a ? a.count * (CS[a.componentType] || 4) * (NC[a.type] || 1) : 0; };
    // 1) chỉ giữ POSITION/NORMAL/chỉ số của tam giác; bỏ hoạt hình, khung xương, morph
    delete json.animations; delete json.skins;
    for (const nd of nodes) { delete nd.skin; delete nd.weights; }
    const mBytes = [], mDiag = [];
    meshes.forEach((m, mi) => {
        delete m.weights;
        m.primitives = (m.primitives || []).filter((p) => (p.mode == null || p.mode >= 4) && p.attributes && p.attributes.POSITION != null);
        let b = 0, d = 0;
        for (const p of m.primitives) {
            const keep = { POSITION: p.attributes.POSITION }; if (p.attributes.NORMAL != null) keep.NORMAL = p.attributes.NORMAL;
            p.attributes = keep; delete p.targets;
            for (const k in keep) b += aBytes(keep[k]); if (p.indices != null) b += aBytes(p.indices);
            const a = acc[p.attributes.POSITION];
            if (a && a.min && a.max) d = Math.max(d, Math.hypot(a.max[0] - a.min[0], a.max[1] - a.min[1], a.max[2] - a.min[2]));
        }
        mBytes[mi] = b; mDiag[mi] = d;
    });
    // 2) chế độ nhẹ khi vượt trần hình học
    const cap = (opts.geomCapMB || 300) * 1048576;
    let total = mBytes.reduce((s, b) => s + b, 0), dropped = 0;
    if (total > cap) {
        const order = meshes.map((_, i) => i).filter((i) => mBytes[i] > 0).sort((a, b) => mDiag[a] - mDiag[b]);
        const gone = new Set();
        for (const i of order) { if (total <= cap) break; gone.add(i); total -= mBytes[i]; }
        for (const nd of nodes) if (nd.mesh != null && gone.has(nd.mesh)) { delete nd.mesh; dropped++; }
        for (const i of gone) meshes[i].primitives = [];
    }
    // 3) accessor & bufferView cần đọc
    const needA = new Set();
    for (const nd of nodes) {
        if (nd.mesh != null && (!meshes[nd.mesh] || !meshes[nd.mesh].primitives.length)) delete nd.mesh; // chỉ có điểm/đường → bỏ
        if (nd.mesh != null && meshes[nd.mesh]) for (const p of meshes[nd.mesh].primitives) { for (const k in p.attributes) needA.add(p.attributes[k]); if (p.indices != null) needA.add(p.indices); }
        const gi = nd.extensions && nd.extensions.EXT_mesh_gpu_instancing;
        if (gi && gi.attributes) for (const k in gi.attributes) needA.add(gi.attributes[k]);
    }
    const needV = new Set();
    acc.forEach((a, i) => {
        if (!needA.has(i)) { delete a.bufferView; delete a.sparse; return; } // không dùng tới → bộ đọc không bao giờ nạp
        if (a.bufferView != null) needV.add(a.bufferView);
        if (a.sparse) { needV.add(a.sparse.indices.bufferView); needV.add(a.sparse.values.bufferView); }
    });
    // 4) đọc từng bufferView cần dùng (gộp các đoạn liền kề), xếp lại vào BIN mới căn 16 byte
    const ids = [...needV].sort((a, b) => (bvs[a].byteOffset || 0) - (bvs[b].byteOffset || 0));
    const newOff = new Map(); let binLen = 0;
    for (const i of ids) { binLen = (binLen + 15) & ~15; newOff.set(i, binLen); binLen += bvs[i].byteLength; }
    const bin = new Uint8Array((binLen + 3) & ~3);
    const CH = 4 * 1048576, GAP = 256 * 1024;
    for (let k = 0; k < ids.length;) {
        const a0 = bvs[ids[k]].byteOffset || 0; let a1 = a0 + bvs[ids[k]].byteLength, k2 = k + 1;
        while (k2 < ids.length && (bvs[ids[k2]].byteOffset || 0) <= a1 + GAP && (bvs[ids[k2]].byteOffset || 0) + bvs[ids[k2]].byteLength - a0 <= 8 * CH) { a1 = Math.max(a1, (bvs[ids[k2]].byteOffset || 0) + bvs[ids[k2]].byteLength); k2++; }
        const seg = new Uint8Array(a1 - a0);
        for (let p = 0; p < seg.length; p += CH) {
            const part = await src.read(binStart + a0 + p, Math.min(CH, seg.length - p));
            if (part.length !== Math.min(CH, seg.length - p)) throw new Error('đọc thiếu dữ liệu tại byte ' + (binStart + a0 + p));
            seg.set(part, p);
        }
        for (let j = k; j < k2; j++) { const v = bvs[ids[j]], o = (v.byteOffset || 0) - a0; bin.set(seg.subarray(o, o + v.byteLength), newOff.get(ids[j])); }
        k = k2;
        if (ctx.progress) try { ctx.progress({ done: k, n: ids.length }); } catch (e) {}
    }
    // 5) JSON mới: chỉ các bufferView đã chép; bỏ ảnh/texture
    const remap = new Map(); json.bufferViews = ids.map((i, j) => { remap.set(i, j); const v = { ...bvs[i], buffer: 0, byteOffset: newOff.get(i) }; return v; });
    for (const a of acc) {
        if (a.bufferView != null) a.bufferView = remap.get(a.bufferView);
        if (a.sparse) { a.sparse.indices.bufferView = remap.get(a.sparse.indices.bufferView); a.sparse.values.bufferView = remap.get(a.sparse.values.bufferView); }
    }
    delete json.images; delete json.textures; delete json.samplers;
    json.buffers = [{ byteLength: bin.length }];
    let jb = new TextEncoder().encode(JSON.stringify(json));
    const jpad = (4 - jb.length % 4) % 4, glb = new Uint8Array(12 + 8 + jb.length + jpad + 8 + bin.length), gv = new DataView(glb.buffer);
    gv.setUint32(0, 0x46546C67, true); gv.setUint32(4, 2, true); gv.setUint32(8, glb.length, true);
    gv.setUint32(12, jb.length + jpad, true); gv.setUint32(16, 0x4E4F534A, true); glb.set(jb, 20); glb.fill(32, 20 + jb.length, 20 + jb.length + jpad);
    const bo = 20 + jb.length + jpad; gv.setUint32(bo, bin.length, true); gv.setUint32(bo + 4, 0x004E4942, true); glb.set(bin, bo + 8);
    jb = null;
    const ir = await readMesh('gltf', glb.buffer, fileName, opts, ctx);
    ir.dropped = dropped; ir.readMB = bin.length / 1048576;
    return ir;
}

export class MeshError extends Error {}

// ═══ DẠNG TRUNG GIAN → FragmentsGroup ═══════════════════════════════════════
// ctx: { THREE, WEBIFC, GroupClass, FragClass, material, materialT }. Trả { group, stats:{items,frags,tris} }.
export function buildGroup(ir, ctx) {
    const { THREE, WEBIFC } = ctx, N = ir.nodes.length;
    // 1) hình học sạch: chỉ position/normal (Float32) + index — đúng thứ Fragment và các phép đo/bắt điểm cần
    const cleaned = new Map();
    const clean = (g) => {
        if (cleaned.has(g.uuid)) return cleaned.get(g.uuid);
        const f32 = (a) => {
            if (!a) return null;
            if (!a.isInterleavedBufferAttribute && a.array instanceof Float32Array && a.itemSize === 3) return a.array;
            const o = new Float32Array(a.count * 3);
            for (let i = 0; i < a.count; i++) { o[3 * i] = a.getX(i); o[3 * i + 1] = a.getY(i); o[3 * i + 2] = a.getZ(i); }
            return o;
        };
        let out = null;
        const pos = f32(g.attributes.position), nv = pos ? pos.length / 3 : 0;
        let idx = g.index ? g.index.array : null;
        if (nv >= 3 && !idx) { idx = nv > 65535 ? new Uint32Array(nv) : new Uint16Array(nv); for (let i = 0; i < nv; i++) idx[i] = i; }
        if (idx && idx.length % 3) idx = idx.subarray(0, idx.length - idx.length % 3);
        if (nv >= 3 && idx.length >= 3) {
            out = new THREE.BufferGeometry();
            out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
            out.setIndex(new THREE.BufferAttribute(idx, 1));
            const nor = f32(g.attributes.normal);
            if (nor && nor.length === pos.length) out.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); else out.computeVertexNormals();
            out.computeBoundingBox();
        }
        cleaned.set(g.uuid, out);
        return out;
    };
    // 2) đổi đơn vị + trục đứng (Z lên → Y lên của three), rồi kéo tâm hộp bao về gốc (Float32 đủ chính xác)
    const s = ir.scale || 1, G = new THREE.Matrix4();
    if (ir.zUp) G.set(s, 0, 0, 0, 0, 0, s, 0, 0, -s, 0, 0, 0, 0, 0, 1); else G.makeScale(s, s, s);
    const box = new THREE.Box3(), b = new THREE.Box3(), live = [];
    for (const p of ir.parts) {
        const g = clean(p.geom); if (!g) continue;
        const M = new THREE.Matrix4().multiplyMatrices(G, p.matrix);
        box.union(b.copy(g.boundingBox).applyMatrix4(M));
        live.push({ node: p.node, g, M, color: p.color, transp: p.opacity < 0.99 });
    }
    if (!live.length || box.isEmpty()) throw new MeshError('empty');
    const c = box.getCenter(new THREE.Vector3()), T = new THREE.Matrix4().makeTranslation(-c.x, -c.y, -c.z);
    // 3) Fragment: các khối dùng chung hình học + màu + độ trong → một InstancedMesh
    const group = new ctx.GroupClass();
    const gray = new THREE.Color().setRGB(0.75, 0.75, 0.75, 'srgb'), byKey = new Map(), fragOf = new Map(); // fragOf: id → [chỉ số fragment]
    for (const p of live) {
        const col = p.color || gray, key = p.g.uuid + '|' + col.getHexString() + (p.transp ? 't' : '');
        let e = byKey.get(key); if (!e) byKey.set(key, e = { g: p.g, transp: p.transp, col, per: new Map(), n: 0 });
        const id = p.node + 1; let it = e.per.get(id); if (!it) e.per.set(id, it = { id, transforms: [], colors: [] });
        it.transforms.push(p.M.premultiply(T)); it.colors.push(col); e.n++;
    }
    let fi = 0, tris = 0;
    for (const e of byKey.values()) {
        const frag = new ctx.FragClass(e.g, e.transp ? ctx.materialT : ctx.material, e.n);
        group.add(frag.mesh); group.items.push(frag); group.keyFragments.set(fi, frag.id);
        frag.add([...e.per.values()]);
        for (const id of e.per.keys()) { let a = fragOf.get(id); if (!a) fragOf.set(id, a = []); a.push(fi); }
        tris += e.g.index.count / 3 * e.n; fi++;
    }
    // 4) cây: nút giữ lại = có hình hoặc có con cháu có hình; gốc hiệu dụng = nút đầu tiên không phải vỏ bọc một con
    const keep = new Uint8Array(N), kids = Array.from({ length: N }, () => []);
    for (const id of fragOf.keys()) keep[id - 1] = 1;
    for (let i = N - 1; i > 0; i--) if (keep[i]) { keep[ir.nodes[i].parent] = 1; kids[ir.nodes[i].parent].push(i); }
    for (const k of kids) k.reverse();
    let root = 0; while (kids[root].length === 1 && !fragOf.has(root + 1)) root = kids[root][0];
    // 5) bảng thuộc tính giả IFC: cấu kiện (Name) · cụm (IfcRelAggregates) · thuộc tính kèm theo (một Pset)
    const V = (v) => ({ value: v, type: 1 }), R = (v) => ({ value: v, type: 5 });
    const props = {}; let next = N + 1;
    const put = (o) => { o.expressID = next; props[next] = o; return next++; };
    const stack = [root];
    while (stack.length) {
        const i = stack.pop(), id = i + 1, n = ir.nodes[i], ch = kids[i];
        const asm = ch.length > 0 && i !== root;
        if (i !== root || fragOf.has(id)) {
            const type = asm ? WEBIFC.IFCELEMENTASSEMBLY : WEBIFC.IFCBUILDINGELEMENTPROXY;
            props[id] = { expressID: id, type, Name: n.name ? V(n.name) : null, ObjectType: V(ir.label) };
            if (fragOf.has(id)) group.data.set(id, [fragOf.get(id), [0, type]]);
            const ex = n.extras && typeof n.extras === 'object' ? Object.entries(n.extras).filter(([, v]) => v != null && typeof v !== 'object').slice(0, 60) : [];
            if (ex.length) {
                const ps = put({ type: WEBIFC.IFCPROPERTYSET, Name: V(ir.label), HasProperties: [] });
                for (const [k, v] of ex) props[ps].HasProperties.push(R(put({ type: WEBIFC.IFCPROPERTYSINGLEVALUE, Name: V(k), NominalValue: V(v) })));
                put({ type: WEBIFC.IFCRELDEFINESBYPROPERTIES, RelatingPropertyDefinition: R(ps), RelatedObjects: [R(id)] });
            }
        }
        if (asm) put({ type: WEBIFC.IFCRELAGGREGATES, RelatingObject: R(id), RelatedObjects: ch.map((k) => R(k + 1)) });
        for (const k of ch) stack.push(k);
    }
    group.setLocalProperties(props);
    group.ifcMetadata = { name: '', description: '', schema: 'IFC4', maxExpressID: next };
    group.coordinationMatrix.copy(T); // trình xem đảo ma trận này để hiện toạ độ gốc của tệp (mét)
    return { group, stats: { items: fragOf.size, frags: fi, tris: Math.round(tris) } };
}
