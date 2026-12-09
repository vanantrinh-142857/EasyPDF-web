// ═══════════════════════════════════════════════════════════════════════════
// fastifc.js — BỘ ĐỌC NHANH IFC DẠNG MẶT LƯỚI (faceted BREP) — EasyPDF 3.10
// Dành cho file IFC rất nặng trên điện thoại (ví dụ Tekla xuất 300+ MB):
//   • KHÔNG dùng web-ifc/wasm: đọc file theo khúc 4 MB, chỉ giữ số liệu cần cho hình
//     (điểm, vòng, mặt, khối, định vị, màu) dưới dạng mảng số gọn.
//   • Mỗi khối hình (FACETEDBREP) dựng MỘT lần, cấu kiện giống nhau dùng chung (InstancedMesh).
//   • Bu lông (IfcMechanicalFastener) mặc định KHÔNG dựng — dựng theo cụm khi người dùng yêu cầu.
//   • Thuộc tính KHÔNG nạp trước: chạm vào cấu kiện thì đọc đúng dòng đó trong file (theo vị trí byte).
//   • Gặp dạng hình học khác (khối đùn, boolean…) → ném FastUnsupported để app dùng đường web-ifc cũ.
// ═══════════════════════════════════════════════════════════════════════════

export class FastUnsupported extends Error {}
// Nhường luồng giao diện. Dùng MessageChannel thay vì setTimeout: trang/khung bị coi là ẩn thì setTimeout bị ghìm ≥1 giây/lần.
const yieldUi = () => new Promise((r) => { try { const c = new MessageChannel(); c.port1.onmessage = () => r(); c.port2.postMessage(0); } catch (e) { setTimeout(r, 0); } });

// Dạng hình học bộ đọc nhanh KHÔNG hỗ trợ — gặp là dừng ngay để dùng đường cũ
const ABORT = ['IFCEXTRUDEDAREASOLID', 'IFCEXTRUDEDAREASOLIDTAPERED', 'IFCREVOLVEDAREASOLID', 'IFCREVOLVEDAREASOLIDTAPERED',
    'IFCSWEPTDISKSOLID', 'IFCSWEPTDISKSOLIDPOLYGONAL', 'IFCBOOLEANRESULT', 'IFCBOOLEANCLIPPINGRESULT', 'IFCADVANCEDBREP',
    'IFCADVANCEDBREPWITHVOIDS', 'IFCFACETEDBREPWITHVOIDS', 'IFCSURFACECURVESWEPTAREASOLID', 'IFCFIXEDREFERENCESWEPTAREASOLID',
    'IFCTRIANGULATEDFACESET', 'IFCPOLYGONALFACESET', 'IFCCSGSOLID', 'IFCBLOCK', 'IFCSPHERE', 'IFCRIGHTCIRCULARCYLINDER',
    'IFCRIGHTCIRCULARCONE', 'IFCRECTANGULARPYRAMID', 'IFCSECTIONEDSPINE', 'IFCSECTIONEDSOLIDHORIZONTAL', 'IFCDIRECTRIXCURVESWEPTAREASOLID'];

// Loại thực thể (kind) mà bộ đọc cần nội dung
const K = { PT: 1, DIR: 2, LOOP: 3, BOUND_O: 4, BOUND_I: 5, FACE: 6, SHELL: 7, BREP: 8, SURF: 9, SREP: 10, PDS: 11, RMAP: 12,
    MAPPED: 13, CTO: 14, A2P3: 15, LPL: 16, STYLED: 17, PSA: 18, SSTYLE: 19, SREND: 20, RGB: 21, PRODUCT: 22, REL: 23, UNIT: 24,
    SPATIAL: 25, ABORT: 26, CTO_NU: 27 };
const KIND_BY_NAME = {
    IFCCARTESIANPOINT: K.PT, IFCDIRECTION: K.DIR, IFCPOLYLOOP: K.LOOP, IFCFACEOUTERBOUND: K.BOUND_O, IFCFACEBOUND: K.BOUND_I,
    IFCFACE: K.FACE, IFCCLOSEDSHELL: K.SHELL, IFCOPENSHELL: K.SHELL, IFCCONNECTEDFACESET: K.SHELL, IFCFACETEDBREP: K.BREP,
    IFCFACEBASEDSURFACEMODEL: K.SURF, IFCSHELLBASEDSURFACEMODEL: K.SURF,
    IFCSHAPEREPRESENTATION: K.SREP, IFCPRODUCTDEFINITIONSHAPE: K.PDS, IFCREPRESENTATIONMAP: K.RMAP, IFCMAPPEDITEM: K.MAPPED,
    IFCCARTESIANTRANSFORMATIONOPERATOR3D: K.CTO, IFCCARTESIANTRANSFORMATIONOPERATOR3DNONUNIFORM: K.CTO_NU,
    IFCAXIS2PLACEMENT3D: K.A2P3, IFCLOCALPLACEMENT: K.LPL, IFCSTYLEDITEM: K.STYLED, IFCPRESENTATIONSTYLEASSIGNMENT: K.PSA,
    IFCSURFACESTYLE: K.SSTYLE, IFCSURFACESTYLERENDERING: K.SREND, IFCSURFACESTYLESHADING: K.SREND, IFCCOLOURRGB: K.RGB,
    IFCSIUNIT: K.UNIT, IFCPROJECT: K.SPATIAL, IFCSITE: K.SPATIAL, IFCBUILDING: K.SPATIAL, IFCBUILDINGSTOREY: K.SPATIAL,
};
for (const n of ABORT) KIND_BY_NAME[n] = K.ABORT;
// Quan hệ cần cho chọn cụm / thuộc tính: vị trí đối số (0-based) bên "relating" và "related"
const REL_ARGS = {
    IFCRELAGGREGATES: [4, 5], IFCRELNESTS: [4, 5], IFCRELDECLARES: [4, 5],
    IFCRELDEFINESBYPROPERTIES: [5, 4], IFCRELDEFINESBYTYPE: [5, 4], IFCRELASSOCIATESMATERIAL: [5, 4],
    IFCRELASSOCIATESCLASSIFICATION: [5, 4], IFCRELASSOCIATESDOCUMENT: [5, 4], IFCRELCONTAINEDINSPATIALSTRUCTURE: [5, 4],
    IFCRELFLOWCONTROLELEMENTS: [5, 4], IFCRELASSIGNSTOGROUP: [6, 4], IFCRELASSIGNSTOPRODUCT: [6, 4], IFCRELASSIGNSTOCONTROL: [6, 4],
    IFCRELCONNECTSELEMENTS: [5, 6],
};
for (const n in REL_ARGS) KIND_BY_NAME[n] = K.REL;
// Tên thuộc tính đúng như web-ifc GetLine (app & bộ lập chỉ mục đọc theo tên)
const REL_ATTR = {
    IFCRELAGGREGATES: ['RelatingObject', 'RelatedObjects'], IFCRELNESTS: ['RelatingObject', 'RelatedObjects'], IFCRELDECLARES: ['RelatingContext', 'RelatedDefinitions'],
    IFCRELDEFINESBYPROPERTIES: ['RelatingPropertyDefinition', 'RelatedObjects'], IFCRELDEFINESBYTYPE: ['RelatingType', 'RelatedObjects'],
    IFCRELASSOCIATESMATERIAL: ['RelatingMaterial', 'RelatedObjects'], IFCRELASSOCIATESCLASSIFICATION: ['RelatingClassification', 'RelatedObjects'],
    IFCRELASSOCIATESDOCUMENT: ['RelatingDocument', 'RelatedObjects'], IFCRELCONTAINEDINSPATIALSTRUCTURE: ['RelatingStructure', 'RelatedElements'],
    IFCRELFLOWCONTROLELEMENTS: ['RelatingFlowElement', 'RelatedControlElements'], IFCRELASSIGNSTOGROUP: ['RelatingGroup', 'RelatedObjects'],
    IFCRELASSIGNSTOPRODUCT: ['RelatingProduct', 'RelatedObjects'], IFCRELASSIGNSTOCONTROL: ['RelatingControl', 'RelatedObjects'],
    IFCRELCONNECTSELEMENTS: ['RelatingElement', 'RelatedElement'],
};
const SPATIAL_NAMES = new Set(['IFCPROJECT', 'IFCSITE', 'IFCBUILDING', 'IFCBUILDINGSTOREY', 'IFCSPACE']);
export const BOLT_TYPES = new Set(['IFCMECHANICALFASTENER', 'IFCFASTENER']);

// ─── mảng số tự giãn ───
class I32 { constructor(n) { this.a = new Int32Array(n); this.n = 0; }
    push(v) { if (this.n >= this.a.length) { const b = new Int32Array(Math.ceil(this.a.length * (this.a.length > 4e6 ? 1.25 : 1.5)) + 16); b.set(this.a); this.a = b; } this.a[this.n++] = v; }
    trim() { return this.a.subarray(0, this.n); } }
class F32G { constructor(n) { this.a = new Float32Array(n); this.n = 0; }
    push(v) { if (this.n >= this.a.length) { const b = new Float32Array(Math.ceil(this.a.length * 1.5) + 16); b.set(this.a); this.a = b; } this.a[this.n++] = v; } }
class F64 { constructor(n) { this.a = new Float64Array(n); this.n = 0; }
    push(v) { if (this.n >= this.a.length) { const b = new Float64Array(Math.ceil(this.a.length * (this.a.length > 2e6 ? 1.25 : 2))); b.set(this.a); this.a = b; } this.a[this.n++] = v; } }

// ─── đọc số / ref / chuỗi trực tiếp trên byte ───
function parseNum(b, i, e) { // trả [giá trị, vị trí sau số]
    let neg = false, v = 0, c = b[i];
    if (c === 45) { neg = true; i++; } else if (c === 43) i++;
    while (i < e && (c = b[i]) >= 48 && c <= 57) { v = v * 10 + (c - 48); i++; }
    if (b[i] === 46) { i++; let f = 0.1; while (i < e && (c = b[i]) >= 48 && c <= 57) { v += (c - 48) * f; f *= 0.1; i++; } }
    if (b[i] === 69 || b[i] === 101) { i++; let en = false, ex = 0; if (b[i] === 45) { en = true; i++; } else if (b[i] === 43) i++;
        while (i < e && (c = b[i]) >= 48 && c <= 57) { ex = ex * 10 + (c - 48); i++; } v *= Math.pow(10, en ? -ex : ex); }
    return [neg ? -v : v, i];
}
// Gom mọi số (không phải ref, không nằm trong chuỗi) trong [s,e) vào F, tối đa max số
function pushNums(b, s, e, F, max) {
    let i = s, k = 0;
    while (i < e && k < max) {
        const c = b[i];
        if (c === 39) { i++; while (i < e && b[i] !== 39) i++; i++; continue; }
        if (c === 35) { i++; while (i < e && b[i] >= 48 && b[i] <= 57) i++; continue; }
        if ((c >= 48 && c <= 57) || c === 45 || c === 43 || (c === 46 && b[i + 1] >= 48 && b[i + 1] <= 57)) {
            const r = parseNum(b, i, e); F.push(r[0]); k++; i = r[1]; continue;
        }
        i++;
    }
    return k;
}
// Gom mọi ref #n trong [s,e) (bỏ qua chuỗi) vào I, trả số ref
function pushRefs(b, s, e, I) {
    let i = s, k = 0;
    while (i < e) {
        const c = b[i];
        if (c === 39) { i++; while (i < e && b[i] !== 39) i++; i++; continue; }
        if (c === 35) { i++; let v = 0; while (i < e && b[i] >= 48 && b[i] <= 57) { v = v * 10 + b[i] - 48; i++; } I.push(v); k++; continue; }
        i++;
    }
    return k;
}
// Tách đối số cấp 1: trả mảng [start,end) của từng đối số (dùng mảng tạm dùng lại)
const ARG_S = new Int32Array(64), ARG_E = new Int32Array(64);
function splitArgs(b, s, e) { // s = sau '(' , e = vị trí ')' cuối
    let n = 0, depth = 0, st = s;
    for (let i = s; i < e; i++) {
        const c = b[i];
        if (c === 39) { i++; while (i < e && b[i] !== 39) i++; continue; }
        if (c === 40) depth++;
        else if (c === 41) depth--;
        else if (c === 44 && depth === 0) { if (n < 64) { ARG_S[n] = st; ARG_E[n] = i; } n++; st = i + 1; }
    }
    if (n < 64) { ARG_S[n] = st; ARG_E[n] = e; } n++;
    return Math.min(n, 64);
}
function refAt(b, k) { // ref của đối số k (0 nếu $/*/không phải ref)
    let i = ARG_S[k]; const e = ARG_E[k];
    while (i < e && b[i] === 32) i++;
    if (b[i] !== 35) return 0;
    i++; let v = 0; while (i < e && b[i] >= 48 && b[i] <= 57) { v = v * 10 + b[i] - 48; i++; } return v;
}
function numAt(b, k) { let i = ARG_S[k]; const e = ARG_E[k]; while (i < e && b[i] === 32) i++;
    const c = b[i]; if (c === 36 || c === 42) return NaN; if (!((c >= 48 && c <= 57) || c === 45 || c === 43 || c === 46)) return NaN; return parseNum(b, i, e)[0]; }
// Giải mã chuỗi STEP ('' → ', \X2\..\X0\, \X\hh, \S\c)
function stepStr(b, s, e) {
    let out = '', i = s;
    while (i < e) {
        let c = b[i];
        if (c === 39) { if (b[i + 1] === 39) { out += "'"; i += 2; continue; } break; }
        if (c === 92) { // '\'
            if (b[i + 1] === 88 && b[i + 2] === 50 && b[i + 3] === 92) { // \X2\
                i += 4; while (i + 3 < e && !(b[i] === 92 && b[i + 1] === 88 && b[i + 2] === 48)) {
                    let h = 0; for (let k = 0; k < 4; k++) { const d = b[i + k]; h = h * 16 + (d <= 57 ? d - 48 : (d | 32) - 87); }
                    out += String.fromCharCode(h); i += 4; }
                i += 4; continue;
            }
            if (b[i + 1] === 88 && b[i + 2] === 92) { const hx = String.fromCharCode(b[i + 3], b[i + 4]); out += String.fromCharCode(parseInt(hx, 16) || 63); i += 5; continue; }
            if (b[i + 1] === 83 && b[i + 2] === 92) { out += String.fromCharCode((b[i + 3] || 0) + 128); i += 4; continue; }
            if (b[i + 1] === 80 && b[i + 3] === 92) { i += 4; continue; } // \PA\ …
        }
        if (c >= 128) { // UTF-8 thô (một số exporter ghi thẳng)
            let j = i; while (j < e && b[j] >= 128) j++;
            try { out += new TextDecoder('utf-8').decode(b.subarray(i, j)); } catch (_) { for (let k = i; k < j; k++) out += String.fromCharCode(b[k]); }
            i = j; continue;
        }
        out += String.fromCharCode(c); i++;
    }
    return out;
}
function strAt(b, k) { let i = ARG_S[k]; const e = ARG_E[k]; while (i < e && b[i] === 32) i++; if (b[i] !== 39) return null; return stepStr(b, i + 1, e); }
function nameHash(b, s, e) { let h = 2166136261; for (let i = s; i < e; i++) { h ^= b[i]; h = Math.imul(h, 16777619); } return h >>> 0; }

// ═══ LƯỢT QUÉT: đọc toàn file một lần ═══════════════════════════════════════
class Scanner {
    constructor(productNames, size) {
        // Ước lượng sức chứa theo cỡ file (~56 byte/câu) để khỏi phải giãn mảng (giãn = cấp phát gấp đôi tạm thời)
        const cap = Math.max(1 << 20, Math.ceil((size || 0) / 56));
        // Mỗi thực thể chỉ tốn 9 byte: loại (1) + chỗ dữ liệu (4) + vị trí byte trong file (4)
        this.kind = new Uint8Array(cap); this.slot = new Int32Array(cap); this.off = new Uint32Array(cap);
        this.I = new I32(Math.max(1 << 20, Math.ceil((size || 0) / 36))); this.F = new F64(Math.max(1 << 18, Math.ceil((size || 0) / 150)));
        this.names = new Map(); this.typeNames = ['']; this.typeIdx = new Map();
        this.products = new I32(1 << 16);
        this.pnames = []; this.intern = new Map(); // [id, tên, mã] của cấu kiện — phục vụ tìm kiếm
        this.rels = new Map(); // tên quan hệ → {ids, relating, start, cnt, flat}
        this.spatial = [];
        this.productNames = productNames;
        this.unit = 1; this.maxId = 0; this.schema = 'IFC2X3'; this.counts = new Map();
        this.boltCount = 0;
    }
    _ensure(id) {
        if (id < this.kind.length) return;
        let n = this.kind.length; while (n <= id) n *= 2;
        const g = (A, C) => { const x = new C(n); x.set(A); return x; };
        this.kind = g(this.kind, Uint8Array); this.slot = g(this.slot, Int32Array); this.off = g(this.off, Uint32Array);
    }
    _in(s) { if (!s) return ''; let v = this.intern.get(s); if (v === undefined) { v = s; if (this.intern.size < 200000) this.intern.set(s, s); } return v; }
    typeOf(id) { // tên loại của cấu kiện (chỉ lưu cho cấu kiện)
        if (this.kind[id] !== K.PRODUCT && this.kind[id] !== K.SPATIAL) return '';
        return this.kind[id] === K.PRODUCT ? this.typeNames[this.I.a[this.slot[id]]] : '';
    }
    _type(b, s, e) {
        const h = nameHash(b, s, e);
        let r = this.names.get(h);
        if (!r) {
            const name = String.fromCharCode.apply(null, b.subarray(s, e)).toUpperCase();
            let kind = KIND_BY_NAME[name] || 0;
            if (!kind && this.productNames.has(name)) kind = SPATIAL_NAMES.has(name) ? K.SPATIAL : K.PRODUCT;
            let ti = this.typeIdx.get(name);
            if (ti === undefined) { ti = this.typeNames.length; this.typeNames.push(name); this.typeIdx.set(name, ti); }
            r = { name, kind, ti }; this.names.set(h, r);
        }
        return r;
    }
    header(b, s, e) {
        const txt = String.fromCharCode.apply(null, b.subarray(s, Math.min(e, s + 400)));
        const m = /FILE_SCHEMA\s*\(\s*\(\s*'([^']+)'/i.exec(txt);
        if (m) this.schema = m[1].toUpperCase().replace('IFC2X_FINAL', 'IFC2X3');
    }
    line(b, s, e, fileOff) { // [s,e): từ '#' tới trước ';'
        let i = s, id = 0;
        i++; while (b[i] >= 48 && b[i] <= 57) { id = id * 10 + b[i] - 48; i++; }
        while (b[i] !== 61 && i < e) i++; i++; while (b[i] === 32) i++;
        const ns = i; while (i < e && b[i] !== 40 && b[i] !== 32) i++;
        const t = this._type(b, ns, i);
        while (i < e && b[i] !== 40) i++;
        const as = i + 1; let ae = e; while (ae > as && b[ae - 1] !== 41) ae--; ae--; // ')' cuối
        this._ensure(id); if (id > this.maxId) this.maxId = id;
        this.off[id] = fileOff;
        const kind = t.kind; this.kind[id] = kind;
        if (!kind) return;
        const I = this.I, F = this.F;
        switch (kind) {
            case K.PT: case K.DIR: { this.slot[id] = F.n; const k = pushNums(b, as, ae, F, 3); if (k < 3) for (let q = k; q < 3; q++) F.push(0); break; }
            case K.RGB: { const n = splitArgs(b, as, ae); this.slot[id] = F.n; for (let q = 1; q <= 3; q++) { const v = q < n ? numAt(b, q) : 0; F.push(isNaN(v) ? 0 : v); } break; }
            case K.LOOP: case K.FACE: case K.SHELL: case K.PDS: case K.PSA: case K.SURF: {
                const p = I.n; I.push(0); const k = pushRefs(b, as, ae, I); I.a[p] = k; this.slot[id] = p; break; }
            case K.SSTYLE: { const n = splitArgs(b, as, ae); const p = I.n; I.push(0); const k = n >= 3 ? pushRefs(b, ARG_S[2], ARG_E[2], I) : 0; I.a[p] = k; this.slot[id] = p; break; }
            case K.BOUND_O: case K.BOUND_I: {
                const n = splitArgs(b, as, ae); const p = I.n; I.push(refAt(b, 0));
                let fl = 1; if (n > 1) { for (let q = ARG_S[1]; q < ARG_E[1]; q++) if (b[q] === 70) { fl = 0; break; } }
                I.push(fl); this.slot[id] = p; break; }
            case K.BREP: { const p = I.n; I.push(1); pushRefs(b, as, ae, I); this.slot[id] = p; break; } // [1, shell]
            case K.SREP: {
                const n = splitArgs(b, as, ae);
                const ident = n > 1 ? (strAt(b, 1) || '') : '', rtyp = n > 2 ? (strAt(b, 2) || '') : '';
                const body = ident === 'Body' || ident === 'Facetation' || (!ident && /^(Brep|MappedRepresentation|SurfaceModel)$/.test(rtyp))
                    || (ident !== 'Axis' && ident !== 'FootPrint' && ident !== 'Box' && ident !== 'Profile' && ident !== 'Annotation' && ident !== 'Reference' && ident !== 'Clearance' && /^(Brep|MappedRepresentation|SurfaceModel)$/.test(rtyp));
                const p = I.n; I.push(body ? 1 : 0); I.push(0); const k = n > 3 ? pushRefs(b, ARG_S[3], ARG_E[3], I) : 0; I.a[p + 1] = k; this.slot[id] = p; break; }
            case K.RMAP: case K.MAPPED: { const n = splitArgs(b, as, ae); const p = I.n; I.push(refAt(b, 0)); I.push(n > 1 ? refAt(b, 1) : 0); this.slot[id] = p; break; }
            case K.A2P3: { const n = splitArgs(b, as, ae); const p = I.n; I.push(refAt(b, 0)); I.push(n > 1 ? refAt(b, 1) : 0); I.push(n > 2 ? refAt(b, 2) : 0); this.slot[id] = p; break; }
            case K.LPL: { const n = splitArgs(b, as, ae); const p = I.n; I.push(refAt(b, 0)); I.push(n > 1 ? refAt(b, 1) : 0); this.slot[id] = p; break; }
            case K.CTO: case K.CTO_NU: { // Axis1, Axis2, LocalOrigin, Scale, Axis3 [, Scale2, Scale3]
                const n = splitArgs(b, as, ae); const p = I.n;
                I.push(refAt(b, 0)); I.push(n > 1 ? refAt(b, 1) : 0); I.push(n > 2 ? refAt(b, 2) : 0); I.push(n > 4 ? refAt(b, 4) : 0);
                const sc = n > 3 ? numAt(b, 3) : NaN; I.push(F.n); F.push(isNaN(sc) ? 1 : sc);
                const s2 = n > 5 ? numAt(b, 5) : NaN, s3 = n > 6 ? numAt(b, 6) : NaN; F.push(isNaN(s2) ? (isNaN(sc) ? 1 : sc) : s2); F.push(isNaN(s3) ? (isNaN(sc) ? 1 : sc) : s3);
                this.slot[id] = p; break; }
            case K.STYLED: { const n = splitArgs(b, as, ae); const p = I.n; I.push(refAt(b, 0)); I.push(0); const k = n > 1 ? pushRefs(b, ARG_S[1], ARG_E[1], I) : 0; I.a[p + 1] = k; this.slot[id] = p;
                const it = this.I.a[p]; if (it) { this._ensure(it); this.styleOf = this.styleOf || new Map(); this.styleOf.set(it, id); } break; }
            case K.SREND: { const n = splitArgs(b, as, ae); const p = I.n; I.push(refAt(b, 0)); const tr = n > 1 ? numAt(b, 1) : NaN; I.push(F.n); F.push(isNaN(tr) ? 0 : tr); this.slot[id] = p; break; }
            case K.UNIT: {
                const txt = String.fromCharCode.apply(null, b.subarray(as, ae));
                if (/\.LENGTHUNIT\./.test(txt)) { const m = /\.(EXA|PETA|TERA|GIGA|MEGA|KILO|HECTO|DECA|DECI|CENTI|MILLI|MICRO|NANO)\./.exec(txt);
                    const P = { EXA: 1e18, PETA: 1e15, TERA: 1e12, GIGA: 1e9, MEGA: 1e6, KILO: 1e3, HECTO: 100, DECA: 10, DECI: 0.1, CENTI: 0.01, MILLI: 0.001, MICRO: 1e-6, NANO: 1e-9 };
                    this.unit = m ? P[m[1]] : 1; }
                break; }
            case K.PRODUCT: {
                const n = splitArgs(b, as, ae); const p = I.n;
                I.push(t.ti); I.push(n > 5 ? refAt(b, 5) : 0); I.push(n > 6 ? refAt(b, 6) : 0); this.slot[id] = p; // [loại, định vị, hình]
                this.products.push(id);
                if (BOLT_TYPES.has(t.name)) this.boltCount++;
                else this.pnames.push(id, this._in((n > 2 ? (strAt(b, 2) || '') : '').toLowerCase()), (n > 7 ? (strAt(b, 7) || '') : '').toLowerCase());
                break; }
            case K.SPATIAL: { this.spatial.push(id); break; }
            case K.REL: {
                const [ri, rd] = REL_ARGS[t.name]; const n = splitArgs(b, as, ae);
                let R = this.rels.get(t.name); if (!R) this.rels.set(t.name, R = { ids: new I32(1024), relating: new I32(1024), start: new I32(1024), cnt: new I32(1024), flat: new I32(4096) });
                R.ids.push(id); R.relating.push(ri < n ? refAt(b, ri) : 0); R.start.push(R.flat.n);
                R.cnt.push(rd < n ? pushRefs(b, ARG_S[rd], ARG_E[rd], R.flat) : 0);
                break; }
            case K.ABORT: throw new FastUnsupported(t.name);
        }
    }
    // v3.11 (chế độ gọn): sau khi dựng xong lớp hiển thị, THẢ toàn bộ bảng hình học (điểm, vòng, mặt, định vị, màu…).
    // Chỉ giữ [loại, định vị, hình] của cấu kiện + vị trí byte từng dòng; khi cần dựng lại một cấu kiện (chọn, đo, bu lông)
    // thì đọc lại đúng các dòng liên quan từ file (FastModel.preload). slot = -1 nghĩa là "chưa nạp".
    compact() {
        const prods = this.products.trim(), oldI = this.I.a, slot = this.slot, kind = this.kind;
        const nI = new I32(prods.length * 3 + 1024), ps = new Int32Array(prods.length);
        for (let k = 0; k < prods.length; k++) { const p = slot[prods[k]]; ps[k] = nI.n; nI.push(oldI[p]); nI.push(oldI[p + 1]); nI.push(oldI[p + 2]); }
        for (let id = 0; id <= this.maxId; id++) { const kd = kind[id]; if (kd && kd !== K.REL && kd !== K.SPATIAL && kd !== K.UNIT) slot[id] = -1; }
        for (let k = 0; k < prods.length; k++) slot[prods[k]] = ps[k];
        this.I = nI; this.F = new F64(1 << 12); this.lean = true;
    }
}

// Quét toàn bộ file. src.read(off,len) → Uint8Array (có thể là view tạm — được chép ngay).
export async function fastScan(src, productNames, progress) {
    const sc = new Scanner(productNames, src.size);
    const CH = 4 * 1048576, total = src.size;
    let pos = 0, carry = null, inQ = false, lastYield = performance.now();
    while (pos < total) {
        let raw = src.read(pos, Math.min(CH, total - pos));
        if (raw && typeof raw.then === 'function') raw = await raw; // nguồn bất đồng bộ (File.slice)
        if (!raw || !raw.length) throw new Error('đọc rỗng tại ' + pos);
        let b, base; // base = vị trí trong file của b[0]
        if (carry && carry.length) { b = new Uint8Array(carry.length + raw.length); b.set(carry); b.set(raw, carry.length); base = pos - carry.length; }
        else { b = raw; base = pos; }
        pos += raw.length;
        // b luôn bắt đầu tại đầu một câu (phần dở được quét lại từ đầu) → trạng thái nháy đơn reset về "ngoài chuỗi"
        let ls = 0; const n = b.length; inQ = false;
        for (let i = 0; i < n; i++) {
            const c = b[i];
            if (inQ) { if (c === 39) inQ = false; continue; }
            if (c === 39) { inQ = true; continue; }
            if (c === 59) { // ';' kết thúc câu
                let s = ls; while (s < i && b[s] <= 32) s++;
                if (b[s] === 35) sc.line(b, s, i, base + s);
                else if (b[s] === 70) sc.header(b, s, i); // FILE_…
                ls = i + 1;
            }
        }
        carry = ls < n ? b.slice(ls) : null; // chép phần dở (b có thể là view tạm của bộ đọc)
        const now = performance.now();
        if (now - lastYield > 120) { lastYield = now; if (progress) progress(pos / total); await yieldUi(); }
    }
    if (progress) progress(1);
    return sc;
}

// ═══ HÌNH HỌC ═══════════════════════════════════════════════════════════════
// Ma trận 3×4 hàng-chính (Float64Array 12): [r00 r01 r02 tx | r10 r11 r12 ty | r20 r21 r22 tz]
const I12 = () => new Float64Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]);
function mul12(A, B) {
    const o = new Float64Array(12);
    for (let r = 0; r < 3; r++) {
        const a0 = A[r * 4], a1 = A[r * 4 + 1], a2 = A[r * 4 + 2];
        o[r * 4] = a0 * B[0] + a1 * B[4] + a2 * B[8];
        o[r * 4 + 1] = a0 * B[1] + a1 * B[5] + a2 * B[9];
        o[r * 4 + 2] = a0 * B[2] + a1 * B[6] + a2 * B[10];
        o[r * 4 + 3] = a0 * B[3] + a1 * B[7] + a2 * B[11] + A[r * 4 + 3];
    }
    return o;
}
function inv12rigid(A) { // nghịch đảo phép quay + tịnh tiến (bỏ qua co giãn)
    const o = new Float64Array(12);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 4 + c] = A[c * 4 + r];
    for (let r = 0; r < 3; r++) o[r * 4 + 3] = -(o[r * 4] * A[3] + o[r * 4 + 1] * A[7] + o[r * 4 + 2] * A[11]);
    return o;
}
const nrm = (v) => { const l = Math.hypot(v[0], v[1], v[2]); return l > 1e-12 ? [v[0] / l, v[1] / l, v[2] / l] : null; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

export class FastModel {
    constructor(sc, src, opts) {
        this.sc = sc; this.src = src; this.opts = opts;
        this.lplMemo = new Map(); this.colorMemo = new Map(); this.geoMemo = new Map();
        this.offset = [0, 0, 0];
    }
    // v3.11 (chế độ gọn): nạp lại từ file mọi dòng hình học mà các cấu kiện `ids` cần (đi theo tham chiếu #…).
    // lp = LazyProps (đọc dòng theo vị trí byte, có bộ đệm khối). PHẢI gọi tuần tự (không chạy song song hai lượt).
    async preload(ids, lp) {
        const sc = this.sc; if (!sc.lean) return 0;
        const stack = []; let n = 0;
        for (const id of ids) { if (sc.kind[id] !== K.PRODUCT) continue; const p = sc.slot[id]; if (p < 0) continue; stack.push(sc.I.a[p + 1], sc.I.a[p + 2]); }
        while (stack.length) {
            const id = stack.pop();
            if (!id || id > sc.maxId) continue;
            const kd = sc.kind[id];
            if (!kd || kd === K.PRODUCT || kd === K.REL || kd === K.SPATIAL || kd === K.UNIT || kd === K.ABORT) continue;
            if (sc.slot[id] >= 0) continue; // đã nạp (kèm mọi thứ nó tham chiếu)
            const b = await lp.bytes(id); if (!b || b[0] !== 35) continue;
            sc.line(b, 0, b.length, sc.off[id]); n++;
            let inQ = false;
            for (let i = 1; i < b.length; i++) {
                const c = b[i];
                if (inQ) { if (c === 39) inQ = false; continue; }
                if (c === 39) { inQ = true; continue; }
                if (c === 35) { let v = 0; i++; while (b[i] >= 48 && b[i] <= 57) { v = v * 10 + b[i] - 48; i++; } i--; if (v) stack.push(v); }
            }
            if (kd === K.BREP || kd === K.SURF || kd === K.MAPPED) { const st = sc.styleOf && sc.styleOf.get(id); if (st) stack.push(st); }
        }
        return n;
    }
    vec(id, def) { const sc = this.sc; if (!id || sc.kind[id] !== K.DIR && sc.kind[id] !== K.PT) return def; const p = sc.slot[id], F = sc.F.a; return [F[p], F[p + 1], F[p + 2]]; }
    a2p3(id) { // ma trận của IfcAxis2Placement3D
        const sc = this.sc; if (!id || sc.kind[id] !== K.A2P3) return I12();
        const p = sc.slot[id], I = sc.I.a;
        const L = this.vec(I[p], [0, 0, 0]);
        const Z = nrm(this.vec(I[p + 1], [0, 0, 1])) || [0, 0, 1];
        let Xr = this.vec(I[p + 2], [1, 0, 0]);
        let X = nrm([Xr[0] - dot(Xr, Z) * Z[0], Xr[1] - dot(Xr, Z) * Z[1], Xr[2] - dot(Xr, Z) * Z[2]]);
        if (!X) X = nrm(Math.abs(Z[0]) < 0.9 ? cross([1, 0, 0], Z) : cross([0, 1, 0], Z)) || [1, 0, 0];
        const Y = cross(Z, X);
        return new Float64Array([X[0], Y[0], Z[0], L[0], X[1], Y[1], Z[1], L[1], X[2], Y[2], Z[2], L[2]]);
    }
    cto(id) { // IfcCartesianTransformationOperator3D (tối thiểu: trục + gốc + tỉ lệ)
        const sc = this.sc; if (!id || (sc.kind[id] !== K.CTO && sc.kind[id] !== K.CTO_NU)) return I12();
        const p = sc.slot[id], I = sc.I.a, F = sc.F.a, si = I[p + 4];
        const s1 = F[si], s2 = F[si + 1], s3 = F[si + 2];
        const Z = nrm(this.vec(I[p + 3], [0, 0, 1])) || [0, 0, 1];
        const a1 = I[p] ? this.vec(I[p], [1, 0, 0]) : [1, 0, 0];
        let X = nrm([a1[0] - dot(a1, Z) * Z[0], a1[1] - dot(a1, Z) * Z[1], a1[2] - dot(a1, Z) * Z[2]]) || [1, 0, 0];
        let Y;
        if (I[p + 1]) { const a2 = this.vec(I[p + 1], [0, 1, 0]); Y = nrm([a2[0] - dot(a2, Z) * Z[0] - dot(a2, X) * X[0], a2[1] - dot(a2, Z) * Z[1] - dot(a2, X) * X[1], a2[2] - dot(a2, Z) * Z[2] - dot(a2, X) * X[2]]) || cross(Z, X); }
        else Y = cross(Z, X);
        const O = this.vec(I[p + 2], [0, 0, 0]);
        return new Float64Array([X[0] * s1, Y[0] * s2, Z[0] * s3, O[0], X[1] * s1, Y[1] * s2, Z[1] * s3, O[1], X[2] * s1, Y[2] * s2, Z[2] * s3, O[2]]);
    }
    placement(id, depth = 0) { // IfcLocalPlacement → ma trận thế giới (đơn vị IFC)
        const sc = this.sc; if (!id || sc.kind[id] !== K.LPL || depth > 64) return I12();
        let m = this.lplMemo.get(id); if (m) return m;
        const p = sc.slot[id], I = sc.I.a;
        const rel = this.a2p3(I[p + 1]);
        m = I[p] ? mul12(this.placement(I[p], depth + 1), rel) : rel;
        this.lplMemo.set(id, m); return m;
    }
    color(itemId) { // màu của một khối hình theo IfcStyledItem → [r,g,b,trong suốt]
        let c = this.colorMemo.get(itemId); if (c !== undefined) return c;
        c = null; const sc = this.sc, st = sc.styleOf && sc.styleOf.get(itemId);
        if (st) {
            const I = sc.I.a, F = sc.F.a; const seen = new Set(); const stack = [];
            const p = sc.slot[st], n = I[p + 1]; for (let k = 0; k < n; k++) stack.push(I[p + 2 + k]);
            while (stack.length && !c) {
                const x = stack.pop(); if (!x || seen.has(x)) continue; seen.add(x);
                const kd = sc.kind[x], q = sc.slot[x];
                if (kd === K.PSA || kd === K.SSTYLE) { const m = I[q]; for (let k = 0; k < m; k++) stack.push(I[q + 1 + k]); }
                else if (kd === K.SREND) { const rgb = I[q]; if (rgb && sc.kind[rgb] === K.RGB) { const r = sc.slot[rgb]; c = [F[r], F[r + 1], F[r + 2], F[I[q + 1]] || 0]; } }
            }
        }
        this.colorMemo.set(itemId, c); return c;
    }
    // Danh sách khối hình của một biểu diễn thân (Body) → [{geo: id khối, m: ma trận 3×4 | null}]
    bodyItems(pdsId, out) {
        const sc = this.sc, I = sc.I.a;
        if (!pdsId || sc.kind[pdsId] !== K.PDS) return out;
        const p = sc.slot[pdsId], n = I[p];
        for (let k = 0; k < n; k++) {
            const r = I[p + 1 + k]; if (sc.kind[r] !== K.SREP) continue;
            const q = sc.slot[r]; if (!I[q]) continue; // không phải thân (Axis, Box…)
            const m = I[q + 1];
            for (let j = 0; j < m; j++) this._item(I[q + 2 + j], null, out, 0);
        }
        return out;
    }
    _item(it, M, out, depth) {
        const sc = this.sc, I = sc.I.a, kd = sc.kind[it];
        if (kd === K.BREP || kd === K.SURF) { out.push({ geo: it, m: M }); return; }
        if (kd === K.MAPPED && depth < 8) {
            const p = sc.slot[it], map = I[p], tgt = I[p + 1];
            if (sc.kind[map] !== K.RMAP) return;
            const q = sc.slot[map], origin = I[q], rep = I[q + 1];
            let mm = mul12(this.cto(tgt), inv12rigid(this.a2p3(origin)));
            if (M) mm = mul12(M, mm);
            if (sc.kind[rep] !== K.SREP) return;
            const r = sc.slot[rep], cnt = I[r + 1];
            for (let j = 0; j < cnt; j++) this._item(I[r + 2 + j], mm, out, depth + 1);
        }
    }
    // Tam giác hoá một khối (BREP / surface model) → {pos, nor, idx, tris}
    triangulate(geoId, THREE) {
        const sc = this.sc, I = sc.I.a, F = sc.F.a, u = sc.unit;
        const shells = [];
        if (sc.kind[geoId] === K.BREP) { const p = sc.slot[geoId]; shells.push(I[p + 1]); }
        else { const p = sc.slot[geoId], n = I[p]; for (let k = 0; k < n; k++) shells.push(I[p + 1 + k]); }
        const pos = [], nor = [], idx = [];
        const loopPts = (bid) => { // điểm của một vòng (đã đảo nếu orientation .F.)
            const q = sc.slot[bid], loop = I[q], fl = I[q + 1];
            if (sc.kind[loop] !== K.LOOP) return null;
            const lp = sc.slot[loop], n = I[lp], pts = [];
            for (let k = 0; k < n; k++) { const pid = I[lp + 1 + k]; if (sc.kind[pid] !== K.PT) continue; const s = sc.slot[pid]; pts.push([F[s] * u, F[s + 1] * u, F[s + 2] * u]); }
            if (pts.length > 1) { const a = pts[0], b = pts[pts.length - 1]; if (a[0] === b[0] && a[1] === b[1] && a[2] === b[2]) pts.pop(); }
            if (!fl) pts.reverse();
            return pts;
        };
        for (const sh of shells) {
            if (sc.kind[sh] !== K.SHELL) continue;
            const sp = sc.slot[sh], nf = I[sp];
            for (let f = 0; f < nf; f++) {
                const face = I[sp + 1 + f]; if (sc.kind[face] !== K.FACE) continue;
                const fp = sc.slot[face], nb = I[fp];
                let outer = null; const holes = [];
                for (let k = 0; k < nb; k++) {
                    const bid = I[fp + 1 + k]; const bk = sc.kind[bid];
                    if (bk !== K.BOUND_O && bk !== K.BOUND_I) continue;
                    const pts = loopPts(bid); if (!pts || pts.length < 3) continue;
                    if (bk === K.BOUND_O && !outer) outer = pts; else holes.push(pts);
                }
                if (!outer) { if (!holes.length) continue; let bi = 0, ba = -1; // không có biên ngoài: lấy vòng lớn nhất
                    for (let k = 0; k < holes.length; k++) { const a = Math.abs(polyArea(holes[k])); if (a > ba) { ba = a; bi = k; } }
                    outer = holes.splice(bi, 1)[0]; }
                // pháp tuyến Newell
                let nx = 0, ny = 0, nz = 0; const n = outer.length;
                for (let k = 0; k < n; k++) { const a = outer[k], b = outer[(k + 1) % n]; nx += (a[1] - b[1]) * (a[2] + b[2]); ny += (a[2] - b[2]) * (a[0] + b[0]); nz += (a[0] - b[0]) * (a[1] + b[1]); }
                const nl = Math.hypot(nx, ny, nz); if (nl < 1e-18) continue; nx /= nl; ny /= nl; nz /= nl;
                const base = pos.length / 3;
                const all = holes.length ? outer.concat(...holes) : outer;
                for (const v of all) { pos.push(v[0], v[1], v[2]); nor.push(nx, ny, nz); }
                const ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz);
                const pr = az >= ax && az >= ay ? (v) => [v[0], v[1]] : ax >= ay ? (v) => [v[1], v[2]] : (v) => [v[2], v[0]];
                let tris;
                if (!holes.length && (n === 3 || isConvex(outer.map(pr)))) { tris = []; for (let k = 1; k < n - 1; k++) tris.push(0, k, k + 1); }
                else {
                    const V2 = (v) => { const q = pr(v); return new THREE.Vector2(q[0], q[1]); };
                    let faces;
                    try { faces = THREE.ShapeUtils.triangulateShape(outer.map(V2), holes.map(h => h.map(V2))); } catch (e) { faces = []; }
                    tris = []; for (const t of faces) tris.push(t[0], t[1], t[2]);
                }
                for (let k = 0; k < tris.length; k += 3) { // giữ chiều tam giác cùng pháp tuyến mặt
                    const a = all[tris[k]], b = all[tris[k + 1]], c = all[tris[k + 2]];
                    if (!a || !b || !c) continue;
                    const cx = (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]);
                    const cy = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
                    const cz = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
                    if (cx * nx + cy * ny + cz * nz < 0) idx.push(base + tris[k], base + tris[k + 2], base + tris[k + 1]);
                    else idx.push(base + tris[k], base + tris[k + 1], base + tris[k + 2]);
                }
            }
        }
        const nv = pos.length / 3;
        return { pos: new Float32Array(pos), nor: new Float32Array(nor), idx: nv < 65535 ? new Uint16Array(idx) : new Uint32Array(idx), tris: idx.length / 3 };
    }
}
function polyArea(pts) { let a = 0; for (let k = 0; k < pts.length; k++) { const p = pts[k], q = pts[(k + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; }
function isConvex(p2) {
    const n = p2.length; if (n < 4) return true; let sgn = 0;
    for (let k = 0; k < n; k++) {
        const a = p2[k], b = p2[(k + 1) % n], c = p2[(k + 2) % n];
        const cr = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
        if (Math.abs(cr) < 1e-14) continue;
        const s = cr > 0 ? 1 : -1; if (!sgn) sgn = s; else if (s !== sgn) return false;
    }
    return true;
}

// ═══ DỰNG MÔ HÌNH (FragmentsGroup) ══════════════════════════════════════════
// opts: { THREE, WEBIFC, GroupClass, FragClass, material, materialT, exclude:Set(tên loại), progress(text,frac) }
export async function fastBuild(sc, src, opts) {
    const { THREE, WEBIFC } = opts;
    const fm = new FastModel(sc, src, opts);
    const u = sc.unit, prods = sc.products.trim();
    const typeName = (id) => sc.typeOf(id);
    // 1) gốc toạ độ: tâm hộp bao vị trí các cấu kiện (kéo mô hình về gần gốc → Float32 đủ chính xác)
    let mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity], cnt = 0;
    for (let k = 0; k < prods.length; k++) {
        const id = prods[k], p = sc.slot[id], pl = sc.I.a[p + 1]; if (!pl) continue;
        const M = fm.placement(pl);
        for (let a = 0; a < 3; a++) { const v = M[a * 4 + 3] * u; if (v < mn[a]) mn[a] = v; if (v > mx[a]) mx[a] = v; }
        cnt++;
    }
    const off = cnt ? [(mn[0] + mx[0]) / 2, (mn[1] + mx[1]) / 2, (mn[2] + mx[2]) / 2] : [0, 0, 0];
    fm.offset = off;
    // tầng của cấu kiện: theo IfcRelContainedInSpatialStructure, đi ngược lên cụm cha nếu chi tiết nằm trong cụm
    const floorOf = new Map();
    const relC = sc.rels.get('IFCRELCONTAINEDINSPATIALSTRUCTURE');
    if (relC) { const R = relC; for (let k = 0; k < R.ids.n; k++) { const st = R.relating.a[k], s = R.start.a[k], c = R.cnt.a[k]; for (let j = 0; j < c; j++) floorOf.set(R.flat.a[s + j], st); } }
    const aggParent = new Map();
    const relA = sc.rels.get('IFCRELAGGREGATES');
    if (relA) { const R = relA; for (let k = 0; k < R.ids.n; k++) { const pa = R.relating.a[k], s = R.start.a[k], c = R.cnt.a[k]; for (let j = 0; j < c; j++) aggParent.set(R.flat.a[s + j], pa); } }
    const floorFor = (id) => { let x = id, d = 0; while (x && d++ < 16) { const f = floorOf.get(x); if (f) return f; x = aggParent.get(x); } return 0; };
    const excl = opts.exclude || new Set();
    // 2) gom phiên bản theo khối hình
    const byGeo = new Map(), data = new Map();
    let t0 = performance.now(), nInst = 0;
    for (let k = 0; k < prods.length; k++) {
        const id = prods[k];
        if (excl.has(typeName(id))) continue;
        nInst += collectProduct(fm, id, byGeo, data);
        if ((k & 4095) === 0 && performance.now() - t0 > 120) { t0 = performance.now(); opts.progress && opts.progress('place', k / prods.length); await yieldUi(); }
    }
    // 3) tam giác hoá + tạo Fragment cho từng khối hình
    const group = new opts.GroupClass();
    group.ifcMetadata = { name: '', description: '', schema: sc.schema, maxExpressID: sc.maxId };
    const lean = !!(opts.lean && opts.display);
    const display = opts.display ? new DisplayBuilder(THREE, lean) : null;
    const r = await makeFragments(fm, group, byGeo, Object.assign({}, opts, { displayBuilder: display }), (f) => opts.progress && opts.progress('mesh', f));
    if (display) { display.finish(); group.add(display.group); }
    // 4) bảng cấu kiện → fragment (giống IfcLoader: [[chỉ số fragment], [tầng, mã loại]])
    for (const [id, keys] of data) {
        const idxs = []; for (const k of keys) { const v = r.keyIndex.get(k); if (v !== undefined) idxs.push(v); }
        group.data.set(id, [idxs, [floorFor(id), WEBIFC[typeName(id)] || 0]]);
    }
    // gốc toạ độ: app đảo ma trận này để ra toạ độ thật (Y-up, mét)
    group.coordinationMatrix.makeTranslation(-off[0], -off[2], off[1]);
    fm.lplMemo.clear(); // thả bộ nhớ đệm định vị (dựng bu lông theo cụm sẽ tính lại phần cần)
    fm.floorFor = floorFor;
    if (lean) sc.compact(); // v3.11: thả bảng hình học — phần cần sẽ đọc lại từ file
    return { group, fm, display, lean, baseFrags: r.added, stats: { products: prods.length, instances: nInst, fragments: r.count, tris: r.tris, uniqTris: r.uniqTris, bolts: sc.boltCount, drawCalls: display ? display.chunks.length : r.count } };
}
// Gom các khối hình của MỘT cấu kiện vào byGeo (khoá = id khối + cờ trong suốt). Trả số phiên bản.
function collectProduct(fm, id, byGeo, data) {
    const sc = fm.sc, u = sc.unit, off = fm.offset;
    const p = sc.slot[id], pl = sc.I.a[p + 1], pds = sc.I.a[p + 2];
    const keys = []; data.set(id, keys);
    if (!pds) return 0;
    const items = fm.bodyItems(pds, []);
    if (!items.length) return 0;
    const W = pl ? fm.placement(pl) : I12();
    for (const it of items) {
        const M = it.m ? mul12(W, it.m) : W;
        const c = fm.color(it.geo) || [0.75, 0.75, 0.75, 0];
        const transp = c[3] > 0.01, key = it.geo + (transp ? 't' : '');
        let g = byGeo.get(key);
        if (!g) { g = { geo: it.geo, transp, ids: [], mats: [], cols: [] }; byGeo.set(key, g); }
        g.ids.push(id); g.mats.push(toThreeMatrix(M, u, off)); g.cols.push(c[0], c[1], c[2]);
        if (!keys.includes(key)) keys.push(key);
    }
    return items.length;
}
// ═══ LỚP HIỂN THỊ GỘP ═══════════════════════════════════════════════════════
// Mô hình Tekla lớn có hàng chục nghìn khối hình khác nhau → hàng chục nghìn InstancedMesh = hàng chục nghìn
// lệnh vẽ mỗi khung hình: GPU điện thoại treo rồi mất ngữ cảnh WebGL (màn hình trắng).
// Cách làm: Fragment vẫn giữ (ẩn, KHÔNG lên GPU) để chọn/đo/thuộc tính/ẩn-hiện; còn HÌNH NHÌN THẤY được gộp sẵn
// toạ độ thế giới vào các lô ≤ 65 535 đỉnh theo màu (vài trăm lệnh vẽ). Bản sao CPU của lô được thả sau khi lên GPU.
// Ẩn / cô lập: thuộc tính "vis" theo đỉnh, shader đẩy tam giác bị ẩn ra ngoài màn hình.
const MAXV = 65535;
class DisplayBuilder {
    constructor(THREE, keep) {
        this.THREE = THREE; this.group = new THREE.Group(); this.group.name = 'fast-display';
        this.keep = !!keep; // v3.11: giữ bản CPU của toạ độ + chỉ số để CHỌN trực tiếp trên lớp gộp (chế độ gọn — không có Fragment ẩn)
        this.rIdx = new I32(1 << 16); this.rIdxN = new I32(1 << 16); this.sph = new F32G(1 << 18);
        this.open = new Map(); this.mats = new Map(); this.chunks = []; this.nChunks = 0;
        this.rItem = new I32(1 << 16); this.rChunk = new I32(1 << 16); this.rStart = new I32(1 << 16); this.rCount = new I32(1 << 16);
    }
    _mat(key, col, transp) {
        let m = this.mats.get(key); if (m) return m;
        const T = this.THREE;
        m = new T.MeshLambertMaterial({ color: new T.Color().setRGB(col[0], col[1], col[2], 'srgb'), transparent: transp, opacity: transp ? 0.5 : 1, side: T.DoubleSide });
        m.onBeforeCompile = (sh) => {
            // vis: ẩn/hiện theo đỉnh · ovr: màu ghi đè theo đỉnh (tô màu thống kê / trạng thái) — a < 0.5 nghĩa là có ghi đè
            sh.vertexShader = 'attribute float vis;\nattribute vec4 ovr;\nvarying vec4 vOvr;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n\tvOvr = ovr;\n\tif (vis < 0.5) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);');
            sh.fragmentShader = 'varying vec4 vOvr;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n\tif (vOvr.a < 0.5) diffuseColor.rgb = vOvr.rgb;');
        };
        m.customProgramCacheKey = () => 'fastvis2';
        this.mats.set(key, m); return m;
    }
    _newChunk(key, col, transp, cap) {
        const big = cap > MAXV;
        const c = { chunkIdx: this.nChunks++, key, col, transp, cap, pos: new Float32Array(cap * 3), nor: new Int8Array(cap * 3), nv: 0,
            idx: big ? new Uint32Array(cap * 2) : new Uint16Array(cap * 2), ni: 0 };
        return c;
    }
    _flush(c) {
        if (!c || !c.nv) return;
        const T = this.THREE, g = new T.BufferGeometry();
        // v3.11: lô chưa đầy → chép đúng cỡ (subarray giữ sống cả vùng đệm 65 535 đỉnh dù chỉ dùng một phần)
        const fit = (a, n) => (n < a.length * 0.9 ? a.slice(0, n) : a.subarray(0, n));
        const posA = fit(c.pos, c.nv * 3), idxA = fit(c.idx, c.ni);
        const pos = new T.BufferAttribute(posA, 3), nor = new T.BufferAttribute(fit(c.nor, c.nv * 3), 3, true);
        const vis = new T.BufferAttribute(new Uint8Array(c.nv).fill(255), 1, true);
        const idx = new T.BufferAttribute(idxA, 1);
        g.setAttribute('position', pos); g.setAttribute('normal', nor); g.setAttribute('vis', vis); g.setIndex(idx);
        g.computeBoundingSphere(); g.computeBoundingBox();
        // thả bản sao CPU sau khi đã lên GPU (vis giữ lại để ẩn/hiện)
        const drop = function () { this.array = null; };
        nor.onUpload(drop); if (!this.keep) { pos.onUpload(drop); idx.onUpload(drop); }
        const mesh = new T.Mesh(g, this._mat(c.key, c.col, c.transp));
        mesh.matrixAutoUpdate = false; mesh.userData.fastDisplay = true;
        this.group.add(mesh);
        this.chunks[c.chunkIdx] = { mesh, vis: vis.array, attr: vis, pos: this.keep ? posA : null, idx: this.keep ? idxA : null, nv: c.nv };
        c.pos = c.nor = c.idx = null;
    }
    // Thêm toàn bộ phiên bản của một khối hình (T: hình gốc, mats: ma trận 16 cột-chính, ids: cấu kiện)
    add(T, mats, ids, col, transp) {
        const key = (transp ? 't' : '') + col[0].toFixed(3) + ',' + col[1].toFixed(3) + ',' + col[2].toFixed(3);
        const nv = T.pos.length / 3, ni = T.idx.length, P = T.pos, N = T.nor, I = T.idx;
        for (let j = 0; j < mats.length; j++) {
            let c = this.open.get(key);
            if (nv > MAXV) { this._flush(c); this.open.delete(key); c = this._newChunk(key, col, transp, nv); }
            else if (!c || c.nv + nv > c.cap) { this._flush(c); c = this._newChunk(key, col, transp, MAXV); this.open.set(key, c); }
            if (c.ni + ni > c.idx.length) { const b = new c.idx.constructor(Math.max(c.idx.length * 2, c.ni + ni)); b.set(c.idx); c.idx = b; }
            const m = mats[j], base = c.nv, pp = c.pos, nn = c.nor;
            let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
            for (let v = 0; v < nv; v++) {
                const x = P[3 * v], y = P[3 * v + 1], z = P[3 * v + 2], o = 3 * (base + v);
                const wx = pp[o] = m[0] * x + m[4] * y + m[8] * z + m[12];
                const wy = pp[o + 1] = m[1] * x + m[5] * y + m[9] * z + m[13];
                const wz = pp[o + 2] = m[2] * x + m[6] * y + m[10] * z + m[14];
                if (wx < x0) x0 = wx; if (wx > x1) x1 = wx; if (wy < y0) y0 = wy; if (wy > y1) y1 = wy; if (wz < z0) z0 = wz; if (wz > z1) z1 = wz;
                const a = N[3 * v], b = N[3 * v + 1], d = N[3 * v + 2];
                let qx = m[0] * a + m[4] * b + m[8] * d, qy = m[1] * a + m[5] * b + m[9] * d, qz = m[2] * a + m[6] * b + m[10] * d;
                const l = Math.hypot(qx, qy, qz) || 1; nn[o] = Math.round(qx / l * 127); nn[o + 1] = Math.round(qy / l * 127); nn[o + 2] = Math.round(qz / l * 127);
            }
            const ix = c.idx; for (let k = 0; k < ni; k++) ix[c.ni + k] = I[k] + base;
            c.ni += ni; c.nv += nv;
            this.rItem.push(ids[j]); this.rChunk.push(c.chunkIdx); this.rStart.push(base); this.rCount.push(nv);
            this.rIdx.push(c.ni - ni); this.rIdxN.push(ni);
            this.sph.push((x0 + x1) / 2); this.sph.push((y0 + y1) / 2); this.sph.push((z0 + z1) / 2); this.sph.push(Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2 + 1e-6);
            if (nv > MAXV) this._flush(c);
        }
    }
    finish() {
        for (const c of this.open.values()) this._flush(c);
        this.open.clear();
        this.state = new Uint8Array(this.rItem.n); // 0 = đang hiện
        return this;
    }
    // Đồng bộ ẩn/hiện theo tập cấu kiện đang ẩn
    sync(hidden) {
        const dirty = new Set();
        for (let r = 0; r < this.rItem.n; r++) {
            const h = hidden.has(this.rItem.a[r]) ? 1 : 0;
            if (h === this.state[r]) continue;
            this.state[r] = h;
            const ch = this.chunks[this.rChunk.a[r]]; if (!ch) continue;
            ch.vis.fill(h ? 0 : 255, this.rStart.a[r], this.rStart.a[r] + this.rCount.a[r]); dirty.add(ch);
        }
        for (const ch of dirty) ch.attr.needsUpdate = true;
        return dirty.size;
    }
    // ── v3.11: CHỌN trên lớp gộp. Tia (gốc o, hướng d đã chuẩn hoá) trong hệ toạ độ của lớp. accept(x,y,z) lọc theo mặt cắt.
    // Lọc nhanh bằng cầu bao của từng phiên bản rồi mới thử tam giác. Trả {item, t, x, y, z, range} hoặc null.
    pick(ox, oy, oz, dx, dy, dz, accept) {
        if (!this.keep || !this.state) return null;
        const S = this.sph.a, n = this.rItem.n, st = this.state, rc = this.rChunk.a, ri = this.rIdx.a, rn = this.rIdxN.a;
        let best = Infinity, bestR = -1;
        for (let r = 0; r < n; r++) {
            if (st[r]) continue;
            const q = 4 * r, lx = S[q] - ox, ly = S[q + 1] - oy, lz = S[q + 2] - oz, rad = S[q + 3];
            const tca = lx * dx + ly * dy + lz * dz;
            if (tca + rad < 0 || tca - rad > best) continue;
            if (lx * lx + ly * ly + lz * lz - tca * tca > rad * rad) continue;
            const ch = this.chunks[rc[r]]; if (!ch || !ch.pos) continue;
            const P = ch.pos, IX = ch.idx, e = ri[r] + rn[r];
            for (let k = ri[r]; k < e; k += 3) {
                const a = 3 * IX[k], b = 3 * IX[k + 1], c = 3 * IX[k + 2];
                const ax = P[a], ay = P[a + 1], az = P[a + 2];
                const e1x = P[b] - ax, e1y = P[b + 1] - ay, e1z = P[b + 2] - az, e2x = P[c] - ax, e2y = P[c + 1] - ay, e2z = P[c + 2] - az;
                const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x;
                const det = e1x * px + e1y * py + e1z * pz;
                if (det > -1e-12 && det < 1e-12) continue;
                const inv = 1 / det, tx = ox - ax, ty = oy - ay, tz = oz - az;
                const u = (tx * px + ty * py + tz * pz) * inv; if (u < 0 || u > 1) continue;
                const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x;
                const v = (dx * qx + dy * qy + dz * qz) * inv; if (v < 0 || u + v > 1) continue;
                const t = (e2x * qx + e2y * qy + e2z * qz) * inv;
                if (t <= 1e-6 || t >= best) continue;
                if (accept && !accept(ox + dx * t, oy + dy * t, oz + dz * t)) continue;
                best = t; bestR = r;
            }
        }
        if (bestR < 0) return null;
        return { item: this.rItem.a[bestR], t: best, x: ox + dx * best, y: oy + dy * best, z: oz + dz * best, range: bestR };
    }
    // Hộp bao (theo cầu bao phiên bản) của một tập cấu kiện → [x0,y0,z0,x1,y1,z1] hoặc null
    boxOf(ids) {
        const S = this.sph.a, n = this.rItem.n, it = this.rItem.a; let b = null;
        for (let r = 0; r < n; r++) {
            if (!ids.has(it[r])) continue;
            const q = 4 * r, x = S[q], y = S[q + 1], z = S[q + 2], rad = S[q + 3];
            if (!b) b = [x - rad, y - rad, z - rad, x + rad, y + rad, z + rad];
            else { if (x - rad < b[0]) b[0] = x - rad; if (y - rad < b[1]) b[1] = y - rad; if (z - rad < b[2]) b[2] = z - rad; if (x + rad > b[3]) b[3] = x + rad; if (y + rad > b[4]) b[4] = y + rad; if (z + rad > b[5]) b[5] = z + rad; }
        }
        return b;
    }
    itemIds() { const s = new Set(), it = this.rItem.a; for (let r = 0; r < this.rItem.n; r++) s.add(it[r]); return s; }
    // Tô màu ghi đè theo cấu kiện: colors = Map(id → [r,g,b] tuyến tính 0..1). Gọi với Map rỗng / null để trả màu gốc.
    setColors(colors) {
        const has = colors && colors.size;
        if (!has && !this.ovrOn) return;
        for (const ch of this.chunks) {
            if (!ch) continue;
            if (!ch.ovr) { if (!has) continue; ch.ovr = new Uint8Array(ch.nv * 4).fill(255); ch.ovrAttr = new this.THREE.BufferAttribute(ch.ovr, 4, true); ch.mesh.geometry.setAttribute('ovr', ch.ovrAttr); }
            else ch.ovr.fill(255);
            ch.ovrAttr.needsUpdate = true;
        }
        this.ovrOn = !!has;
        if (!has) return;
        const it = this.rItem.a, rc = this.rChunk.a, rs = this.rStart.a, rn = this.rCount.a;
        for (let r = 0; r < this.rItem.n; r++) {
            const c = colors.get(it[r]); if (!c) continue;
            const ch = this.chunks[rc[r]]; if (!ch || !ch.ovr) continue;
            const R = Math.round(c[0] * 255), G = Math.round(c[1] * 255), B = Math.round(c[2] * 255), A = ch.ovr;
            for (let v = rs[r], e = rs[r] + rn[r]; v < e; v++) { const o = 4 * v; A[o] = R; A[o + 1] = G; A[o + 2] = B; A[o + 3] = 0; }
        }
    }
    dispose() {
        for (const ch of this.chunks) { try { ch.mesh.geometry.dispose(); } catch (e) {} }
        for (const m of this.mats.values()) { try { m.dispose(); } catch (e) {} }
        try { this.group.removeFromParent(); } catch (e) {}
        this.chunks = []; this.mats.clear();
    }
}

// Tam giác hoá từng khối + tạo Fragment (InstancedMesh) và thêm vào group. Trả {keyIndex, count, tris, uniqTris, added}
async function makeFragments(fm, group, byGeo, opts, progress) {
    const THREE = opts.THREE;
    const keyIndex = new Map(), added = [];
    let fi = group.items.length, tris = 0, uniqTris = 0, gi = 0, t0 = performance.now();
    const gN = byGeo.size;
    for (const [key, g] of byGeo) {
        gi++;
        let T = fm.triangulate(g.geo, THREE);
        if (T.tris && opts.lean && opts.displayBuilder) { // v3.11 chế độ gọn: chỉ có lớp hiển thị gộp, KHÔNG tạo Fragment
            uniqTris += T.tris; tris += T.tris * g.ids.length;
            opts.displayBuilder.add(T, g.mats, g.ids, [g.cols[0], g.cols[1], g.cols[2]], g.transp);
        } else if (T.tris) {
            uniqTris += T.tris; tris += T.tris * g.ids.length;
            const geom = new THREE.BufferGeometry();
            geom.setAttribute('position', new THREE.BufferAttribute(T.pos, 3));
            geom.setAttribute('normal', new THREE.BufferAttribute(T.nor, 3));
            geom.setIndex(new THREE.BufferAttribute(T.idx, 1));
            const frag = new opts.FragClass(geom, g.transp ? opts.materialT : opts.material, g.ids.length);
            if (opts.hidden) frag.mesh.visible = false; // v3.11: khối dựng theo yêu cầu trong chế độ gọn — chỉ để chọn/đo, hình đã có ở lớp gộp
            group.add(frag.mesh); group.items.push(frag); added.push(frag);
            keyIndex.set(key, fi); group.keyFragments.set(fi, frag.id); fi++;
            const perId = new Map();
            for (let j = 0; j < g.ids.length; j++) {
                const id = g.ids[j]; let e = perId.get(id);
                if (!e) perId.set(id, e = { id, transforms: [], colors: [] });
                e.transforms.push(new THREE.Matrix4().fromArray(g.mats[j]));
                e.colors.push(new THREE.Color().setRGB(g.cols[3 * j], g.cols[3 * j + 1], g.cols[3 * j + 2], 'srgb'));
            }
            frag.add([...perId.values()]);
            if (opts.displayBuilder) { // hình nhìn thấy đi qua lớp gộp; Fragment ẩn (không lên GPU) chỉ phục vụ chọn/đo/ẩn-hiện
                opts.displayBuilder.add(T, g.mats, g.ids, [g.cols[0], g.cols[1], g.cols[2]], g.transp);
                frag.mesh.visible = false;
            }
        }
        T = null; g.mats = g.cols = g.ids = null;
        if (performance.now() - t0 > 120) { t0 = performance.now(); if (progress) progress(gi / gN); await yieldUi(); }
    }
    return { keyIndex, count: added.length, tris, uniqTris, added };
}
// Dựng THÊM một nhóm cấu kiện (vd. bu lông của cụm đang chọn) vào mô hình đã mở. Trả {added (fragment mới), tris}
export async function fastAddProducts(fm, group, ids, opts) {
    const byGeo = new Map(), data = new Map();
    if (fm.sc.lean) await fm.preload(ids, opts.lp); // v3.11: nạp lại hình học từ file
    for (const id of ids) if (fm.sc.kind[id] === K.PRODUCT) collectProduct(fm, id, byGeo, data);
    const r = await makeFragments(fm, group, byGeo, opts, null);
    for (const [id, keys] of data) {
        const idxs = []; for (const k of keys) { const v = r.keyIndex.get(k); if (v !== undefined) idxs.push(v); }
        group.data.set(id, [idxs, [fm.floorFor ? fm.floorFor(id) : 0, opts.WEBIFC[fm.sc.typeOf(id)] || 0]]);
    }
    fm.lplMemo.clear();
    return r;
}// 3×4 (IFC, Z-up, đơn vị IFC) → mảng 16 (three.js, cột-chính, Y-up, mét, đã trừ gốc)
function toThreeMatrix(M, u, off) {
    // hàng mới: x' = x ; y' = z ; z' = -y
    const r0 = [M[0], M[1], M[2], M[3] * u - off[0]], r1 = [M[8], M[9], M[10], M[11] * u - off[2]], r2 = [-M[4], -M[5], -M[6], -(M[7] * u - off[1])];
    // ma trận đơn vị của hình: điểm đã nhân u khi tam giác hoá → không co giãn thêm ở đây
    return [r0[0], r1[0], r2[0], 0, r0[1], r1[1], r2[1], 0, r0[2], r1[2], r2[2], 0, r0[3], r1[3], r2[3], 1];
}

// ═══ THUỘC TÍNH ĐỌC LƯỜI TỪ FILE ════════════════════════════════════════════
// Đọc đúng dòng của thực thể (có bộ đệm khối 256 KB), dựng đối tượng kiểu web-ifc GetLine.
export class LazyProps {
    constructor(sc, src, WEBIFC) {
        this.sc = sc; this.src = src; this.W = WEBIFC; this.cache = new Map(); this.BS = 1024 * 1024; // v3.12: khối 1 MB — mỗi lần đọc file tốn thời gian cố định, khối lớn thì đọc hàng loạt (giai đoạn, khối lượng) nhanh hơn nhiều
        const sch = sc.schema; this.sIdx = /IFC4X3/.test(sch) ? 3 : /IFC4/.test(sch) ? 2 : 1;
        this.typeCode = new Map();
    }
    async _block(i) {
        let b = this.cache.get(i); if (b) { this.cache.delete(i); this.cache.set(i, b); return b; }
        const off = i * this.BS, len = Math.min(this.BS, this.src.size - off);
        let r = this.src.read(off, len); if (r && typeof r.then === 'function') r = await r;
        b = r.slice();
        this.cache.set(i, b); if (this.cache.size > 16) this.cache.delete(this.cache.keys().next().value);
        return b;
    }
    async bytes(id) { // từ vị trí đã ghi tới dấu ';' kết câu (bỏ qua ';' trong chuỗi)
        const sc = this.sc; if (!id || id > sc.maxId || !sc.off[id]) return null;
        const off = sc.off[id]; let bi = Math.floor(off / this.BS), s = off - bi * this.BS;
        const parts = []; let total = 0, inQ = false;
        for (let guard = 0; guard < 64; guard++, bi++, s = 0) {
            if (bi * this.BS >= this.src.size) break;
            const b = await this._block(bi);
            for (let i = s; i < b.length; i++) {
                const c = b[i];
                if (inQ) { if (c === 39) inQ = false; continue; }
                if (c === 39) { inQ = true; continue; }
                if (c === 59) { const seg = b.subarray(s, i); if (!parts.length) return seg; parts.push(seg); total += seg.length;
                    const out = new Uint8Array(total); let w = 0; for (const p of parts) { out.set(p, w); w += p.length; } return out; }
            }
            const seg = b.slice(s); parts.push(seg); total += seg.length;
        }
        return null;
    }
    code(name) { let c = this.typeCode.get(name); if (c === undefined) { c = this.W[name] || 0; this.typeCode.set(name, c); } return c; }
    // Phân tích đối số STEP thành dạng "raw" web-ifc: ref {type:5,value}, chuỗi {type:1}, enum {type:3}, số {type:4}, kiểu {typecode,value}, danh sách []
    _args(b, i, e) {
        const out = [];
        const val = () => {
            while (i < e && (b[i] === 32 || b[i] === 10 || b[i] === 13)) i++;
            const c = b[i];
            if (c === 36 || c === 42) { i++; return null; }
            if (c === 35) { i++; let v = 0; while (b[i] >= 48 && b[i] <= 57) { v = v * 10 + b[i] - 48; i++; } return { type: 5, value: v }; }
            if (c === 39) { let j = i + 1; while (j < e) { if (b[j] === 39) { if (b[j + 1] === 39) { j += 2; continue; } break; } j++; } const s = stepStr(b, i + 1, j); i = j + 1; return { type: 1, value: s }; }
            if (c === 46) { let j = i + 1; while (j < e && b[j] !== 46) j++; const s = String.fromCharCode.apply(null, b.subarray(i + 1, j)); i = j + 1; return { type: 3, value: s }; }
            if (c === 40) { i++; const arr = []; for (;;) { while (b[i] === 32) i++; if (b[i] === 41) { i++; break; } arr.push(val()); while (b[i] === 32) i++; if (b[i] === 44) i++; else if (b[i] === 41) { i++; break; } else if (i >= e) break; } return arr; }
            if ((c >= 48 && c <= 57) || c === 45 || c === 43 || c === 46) { const r = parseNum(b, i, e); const isInt = !String.fromCharCode.apply(null, b.subarray(i, r[1])).match(/[.eE]/); i = r[1]; return { type: isInt ? 10 : 4, value: r[0] }; }
            if ((c >= 65 && c <= 90) || (c >= 97 && c <= 122)) { // IFCLABEL('…')
                let j = i; while (j < e && b[j] !== 40) j++; const nm = String.fromCharCode.apply(null, b.subarray(i, j)).toUpperCase(); i = j + 1;
                const inner = val(); while (i < e && b[i] !== 41) i++; i++;
                return { typecode: this.code(nm), type: inner ? inner.type : 1, value: inner ? inner.value : null };
            }
            i++; return null;
        };
        for (;;) { while (i < e && b[i] === 32) i++; if (i >= e || b[i] === 41) break; out.push(val()); while (i < e && b[i] === 32) i++; if (b[i] === 44) i++; else break; }
        return out;
    }
    async get(id) {
        const b = await this.bytes(id); if (!b) return null;
        let i = 0; const e = b.length;
        while (i < e && b[i] !== 61) i++; i++; while (b[i] === 32) i++;
        const ns = i; while (i < e && b[i] !== 40) i++;
        const name = String.fromCharCode.apply(null, b.subarray(ns, i)).trim().toUpperCase();
        let ae = e; while (ae > i && b[ae - 1] !== 41) ae--; ae--;
        const args = this._args(b, i + 1, ae);
        const code = this.code(name);
        const ctor = this.W.FromRawLineData && this.W.FromRawLineData[this.sIdx] && this.W.FromRawLineData[this.sIdx][code];
        let o;
        try { o = ctor ? ctor(args) : null; } catch (err) { o = null; }
        if (!o) { o = { type: code }; }
        o.expressID = id;
        if (o.type == null) o.type = code;
        return o;
    }
    // Quan hệ (để IfcRelationsIndexer gom cụm / pset) dựng từ dữ liệu đã quét — không đọc lại file
    relationsOfType(code) {
        for (const [name, R] of this.sc.rels) {
            if (this.code(name) !== code) continue;
            const [kRel, kRd] = REL_ATTR[name] || ['Relating', 'Related'];
            const out = {};
            for (let k = 0; k < R.ids.n; k++) {
                const s = R.start.a[k], c = R.cnt.a[k], rel = [];
                for (let j = 0; j < c; j++) rel.push({ type: 5, value: R.flat.a[s + j] });
                out[R.ids.a[k]] = { expressID: R.ids.a[k], type: code, [kRel]: { type: 5, value: R.relating.a[k] }, [kRd]: rel };
            }
            return out;
        }
        return null;
    }
    // Pset của một cấu kiện (IfcRelDefinesByProperties) — chỉ mục đảo gọn, dựng một lần khi cần (không qua bộ lập chỉ mục engine)
    psetsOf(id) {
        if (!this.psIdx) {
            const R = this.sc.rels.get('IFCRELDEFINESBYPROPERTIES');
            if (!R) { this.psIdx = { el: new Int32Array(0), ps: new Int32Array(0) }; }
            else {
                let n = 0; for (let k = 0; k < R.ids.n; k++) n += R.cnt.a[k];
                const el = new Int32Array(n), ps = new Int32Array(n); let w = 0;
                for (let k = 0; k < R.ids.n; k++) { const s = R.start.a[k], c = R.cnt.a[k], p = R.relating.a[k]; for (let j = 0; j < c; j++) { el[w] = R.flat.a[s + j]; ps[w] = p; w++; } }
                const ord = new Uint32Array(n); for (let i = 0; i < n; i++) ord[i] = i;
                ord.sort((a, b) => el[a] - el[b] || a - b);
                const E = new Int32Array(n), P = new Int32Array(n); for (let i = 0; i < n; i++) { E[i] = el[ord[i]]; P[i] = ps[ord[i]]; }
                this.psIdx = { el: E, ps: P };
            }
        }
        const { el, ps } = this.psIdx; let lo = 0, hi = el.length;
        while (lo < hi) { const m = (lo + hi) >> 1; if (el[m] < id) lo = m + 1; else hi = m; }
        const out = []; for (let i = lo; i < el.length && el[i] === id; i++) out.push(ps[i]);
        return out;
    }
}

// Nguồn đọc: từ ArrayBuffer/Uint8Array trong RAM, bộ đọc theo khúc (readChunkBin, đồng bộ) hoặc File/Blob (bất đồng bộ — nhanh nhất)
export function sourceFromBuffer(u8) { return { size: u8.length, read: (off, len) => u8.subarray(off, off + len) }; }
export function sourceFromReader(rd, size) { return { size, read: (off, len) => rd.readChunkBin(off, len) }; }
export function sourceFromBlob(blob) { return { size: blob.size, read: async (off, len) => new Uint8Array(await blob.slice(off, off + len).arrayBuffer()) }; }
