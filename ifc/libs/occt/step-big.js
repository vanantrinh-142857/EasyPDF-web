// Easy PDF 4.3 — LÕI đọc tệp STEP LỚN theo MẺ (không DOM, không worker: chạy được trong worker và trong Node để thử).
// occt-import-js (wasm, trần 2 GB) không dựng nổi cả tệp lớn một lượt → lập chỉ mục byte của mọi thực thể, rồi mỗi mẻ
// cắt ra một STEP NHỎ = "khung" (sản phẩm, cây lắp ráp, đặt vị trí, đơn vị) + chỉ các khối hình của mẻ đó.
//
// v4.3 (so với 4.2):
//   • chỉ mục đọc THEO KHÚC (không cần cả tệp trong RAM), mảng gọn: bỏ ids/len/idMap sau khi lập, đoán trước dung lượng
//   • GẮN NHÓM: mọi thực thể chỉ phục vụ một khối hình (màu từng mặt, STYLED_ITEM, chuỗi kiểu trình bày, ABSR, SRR,
//     liên kết đặt vị trí riêng của chi tiết) đi CÙNG khối đó → khung chép vào mọi mẻ nhỏ đi nhiều
//   • danh sách thực thể theo nhóm (CSR) → dựng mẻ chỉ tốn công theo cỡ mẻ, không duyệt cả tệp
//   • khung được chép một lần vào bộ đệm gọn → có thể bỏ cả tệp, đọc phần của mẻ theo đoạn (range)
//   • đơn vị độ dài + kích thước mô hình → dung sai tuyệt đối chung cho mọi mẻ (không bùng nổ tam giác ở mẻ chi tiết nhỏ)
//   • tên sản phẩm của từng khối → lọc bu lông / ốc / vít
(function (G) {
    'use strict';
    // Gốc hình học = đơn vị cắt mẻ
    const ROOT_TYPES = new Set(['MANIFOLD_SOLID_BREP', 'BREP_WITH_VOIDS', 'SHELL_BASED_SURFACE_MODEL', 'FACETED_BREP',
        'TESSELLATED_SOLID', 'TESSELLATED_SHELL']);
    const FRAME = -1, FRAME_T = -2; // nhóm: k>0 thuộc khối k · FRAME khung chép nguyên · FRAME_T khung dính khối (viết lại theo mẻ)

    // ── 1) CHỈ MỤC — đọc tuần tự theo khúc: read(off, len) → Uint8Array | Promise<Uint8Array> ──
    async function indexStep(read, size, o) {
        o = o || {};
        const CH = Math.max(16, o.chunk || (8 << 20));
        let cap = Math.max(4096, Math.ceil(size / 48)), n = 0, rcap = Math.max(16384, Math.ceil(size / 20)), rn = 0; // đoán trước: ~50 byte/thực thể, ~2,5 tham chiếu/thực thể
        let off = new Uint32Array(cap), typ = new Uint16Array(cap), r0 = new Uint32Array(cap + 1), ids = new Int32Array(cap), refs = new Int32Array(rcap);
        const grow = () => {
            cap = Math.ceil(cap * 1.5);
            const g = (A, B, extra) => { const x = new B(cap + extra); x.set(A); return x; };
            off = g(off, Uint32Array, 0); typ = g(typ, Uint16Array, 0); r0 = g(r0, Uint32Array, 1); ids = g(ids, Int32Array, 0);
        };
        const growR = () => { rcap = Math.ceil(rcap * 1.5); const x = new Int32Array(rcap); x.set(refs); refs = x; };
        // tên kiểu: băm FNV trong lúc quét, so khớp byte → không tạo chuỗi cho từng thực thể
        const typeNames = [''], typeBytes = [null], typeByHash = new Map();
        const typeOf = (b, s, e) => {
            let h = 2166136261 >>> 0; for (let i = s; i < e; i++) h = Math.imul(h ^ b[i], 16777619) >>> 0;
            const L = typeByHash.get(h);
            if (L) for (const t of L) { const tb = typeBytes[t]; if (tb.length !== e - s) continue; let ok = true; for (let i = 0; i < tb.length; i++) if (tb[i] !== b[s + i]) { ok = false; break; } if (ok) return t; }
            const t = typeNames.length; let nm = ''; for (let i = s; i < e; i++) nm += String.fromCharCode(b[i]);
            typeNames.push(nm); typeBytes.push(b.slice(s, e)); if (L) L.push(t); else typeByHash.set(h, [t]);
            return t;
        };
        // toạ độ MỌI CARTESIAN_POINT (16 byte/điểm, chỉ giữ tới hết bước lập kế hoạch) → kích thước TỪNG khối hình + cả mô hình
        let pcap = Math.max(4096, Math.ceil(size / 400)), pn = 0, cpE = new Int32Array(pcap), cpV = new Float32Array(pcap * 3);
        const v3 = [0, 0, 0];
        let tCP = -1, tPROD = -1;
        const products = new Map(), unitTexts = new Map(); // idx → chuỗi (ít)
        let header = null, headerEnd = -1, dataEnd = -1, maxId = 0, done = false;
        let carry = null, base = 0, pos = 0; // base: offset tuyệt đối của byte đầu bộ đệm hiện tại
        while (!done) {
            let chunk = null;
            if (pos < size) { const len = Math.min(CH, size - pos); chunk = await read(pos, len); if (!chunk || !chunk.length) throw new Error('STEP: đọc rỗng tại byte ' + pos); pos += chunk.length; }
            const last = pos >= size;
            let b;
            if (carry && chunk) { b = new Uint8Array(carry.length + chunk.length); b.set(carry); b.set(chunk, carry.length); }
            else b = carry || chunk || new Uint8Array(0);
            carry = null;
            const N = b.length; let p = 0;
            if (headerEnd < 0) {
                for (; p < N - 5; p++) if (b[p] === 68 && b[p + 1] === 65 && b[p + 2] === 84 && b[p + 3] === 65 && b[p + 4] === 59 && (p === 0 || b[p - 1] < 65)) break;
                if (p >= N - 5) { if (last) throw new Error('STEP: không thấy DATA;'); carry = b; continue; }
                headerEnd = base + p; header = b.slice(0, p); p += 5;
            }
            for (;;) {
                if (p >= N) break;
                let c = b[p];
                if (c <= 32) { p++; continue; }
                if (c === 47 && p + 1 >= N && !last) { carry = b.subarray(p); break; } // '/' cuối khúc: chờ khúc sau xem có phải '/*'
                if (c === 47 && b[p + 1] === 42) {
                    let q = p + 2; while (q < N - 1 && !(b[q] === 42 && b[q + 1] === 47)) q++;
                    if (q >= N - 1) { if (last) { done = true; break; } carry = b.subarray(p); break; }
                    p = q + 2; continue;
                }
                if (c !== 35) { done = true; break; } // ENDSEC hoặc rác → hết phần DATA
                const start = p, rn0 = rn; p++;
                let id = 0; while (p < N && (c = b[p]) >= 48 && c <= 57) { id = id * 10 + c - 48; p++; }
                while (p < N && b[p] <= 32) p++;
                if (p >= N) { if (last) { done = true; break; } carry = b.subarray(start); break; }
                if (b[p] !== 61) throw new Error('STEP: lỗi cú pháp tại byte ' + (base + p));
                p++;
                while (p < N && b[p] <= 32) p++;
                let t = 0, ts = p;
                if (p < N && b[p] !== 40) { while (p < N && ((c = b[p]) >= 65 && c <= 90 || c >= 48 && c <= 57 || c === 95 || c >= 97 && c <= 122)) p++; }
                const te = p;
                let inStr = false, complete = false;
                while (p < N) {
                    c = b[p];
                    if (inStr) { if (c === 39) inStr = false; p++; continue; }
                    if (c === 39) { inStr = true; p++; continue; }
                    if (c === 59) { complete = true; break; }
                    if (c === 35) { p++; let v = 0; while (p < N && (c = b[p]) >= 48 && c <= 57) { v = v * 10 + c - 48; p++; } if (rn >= rcap) growR(); refs[rn++] = v; continue; }
                    p++;
                }
                if (!complete) { rn = rn0; if (last) { done = true; break; } carry = b.subarray(start); break; }
                if (te > ts) t = typeOf(b, ts, te);
                if (n >= cap) grow();
                off[n] = base + start; typ[n] = t; r0[n] = rn0; ids[n] = id; if (id > maxId) maxId = id;
                if (t > 0 && tCP < 0 && typeNames[t] === 'CARTESIAN_POINT') tCP = t;
                if (t > 0 && tPROD < 0 && typeNames[t] === 'PRODUCT') tPROD = t;
                if (t === tCP) {
                    if (parseCoords(b, te, p, v3)) {
                        if (pn >= pcap) { pcap = Math.ceil(pcap * 1.5); const a = new Int32Array(pcap); a.set(cpE); cpE = a; const c = new Float32Array(pcap * 3); c.set(cpV); cpV = c; }
                        cpE[pn] = n; cpV[pn * 3] = v3[0]; cpV[pn * 3 + 1] = v3[1]; cpV[pn * 3 + 2] = v3[2]; pn++;
                    }
                } else if (t === tPROD) products.set(n, latin1(b, start, p + 1));
                else if (t === 0 && p - start < 4000) { const s = latin1(b, start, p + 1); if (s.indexOf('UNIT') >= 0) unitTexts.set(n, s); }
                n++; p++; dataEnd = base + p;
            }
            if (!carry) { if (last) done = true; base += N; }
            else base += N - carry.length;
            if (carry && last && !done) done = true;
            if (o.progress) try { o.progress(Math.min(pos, size), size); } catch (e) {}
        }
        if (headerEnd < 0) throw new Error('STEP: không thấy DATA;');
        r0[n] = rn;
        // id → chỉ số: mảng đặc nếu id dày, nếu thưa thì tìm nhị phân trên mảng đã sắp
        let resolve;
        if (maxId <= 4 * n + (1 << 20)) {
            const idx = new Int32Array(maxId + 1).fill(-1);
            for (let i = 0; i < n; i++) idx[ids[i]] = i;
            resolve = (v) => (v <= maxId ? idx[v] : -1);
            for (let i = 0; i < rn; i++) refs[i] = resolve(refs[i]);
        } else {
            const ord = new Int32Array(n); for (let i = 0; i < n; i++) ord[i] = i;
            const sid = Int32Array.from(ids.subarray(0, n)); ord.sort((a, b) => sid[a] - sid[b]);
            const sk = new Int32Array(n); for (let i = 0; i < n; i++) sk[i] = sid[ord[i]];
            resolve = (v) => { let lo = 0, hi = n - 1; while (lo <= hi) { const m = (lo + hi) >> 1; if (sk[m] < v) lo = m + 1; else if (sk[m] > v) hi = m - 1; else return ord[m]; } return -1; };
            for (let i = 0; i < rn; i++) refs[i] = resolve(refs[i]);
        }
        ids = null;
        const fit = (A, len) => (A.length > len * 1.04 ? A.slice(0, len) : A.subarray(0, len)); // bỏ phần dư khi mảng đã nới
        return {
            n, size, off: fit(off, n), typ: fit(typ, n), r0: fit(r0, n + 1), refs: fit(refs, rn),
            typeNames, header, headerEnd, dataEnd, products, unitTexts, cpE: cpE.subarray(0, pn), cpV: cpV.subarray(0, pn * 3)
        };
    }
    // CARTESIAN_POINT('name',(x,y,z)) → out[0..2] (bỏ chuỗi tên; đọc số thẳng từ byte, không tạo chuỗi). 2D: z = 0
    function parseCoords(b, s, e, out) {
        out = out || [0, 0, 0];
        let i = s, inStr = false, depth = 0;
        for (; i < e; i++) { const c = b[i]; if (inStr) { if (c === 39) inStr = false; continue; } if (c === 39) { inStr = true; continue; } if (c === 40) { depth++; if (depth === 2) break; } }
        if (i >= e) return null;
        i++; out[2] = 0;
        for (let k = 0; k < 3; k++) {
            while (i < e && (b[i] <= 32 || b[i] === 44)) i++;
            if (i >= e || b[i] === 41) { if (k < 2) return null; break; }
            let neg = false, c = b[i];
            if (c === 45 || c === 43) { neg = c === 45; i++; }
            let m = 0, sc = 0, any = false;
            while (i < e && (c = b[i]) >= 48 && c <= 57) { m = m * 10 + c - 48; i++; any = true; }
            if (c === 46) { i++; while (i < e && (c = b[i]) >= 48 && c <= 57) { m = m * 10 + c - 48; sc--; i++; any = true; } }
            if (c === 69 || c === 101) { i++; let en = false; c = b[i]; if (c === 45 || c === 43) { en = c === 45; i++; } let x = 0; while (i < e && (c = b[i]) >= 48 && c <= 57) { x = x * 10 + c - 48; i++; } sc += en ? -x : x; }
            if (!any) return null;
            const v = (neg ? -m : m) * Math.pow(10, sc);
            if (!isFinite(v)) return null;
            out[k] = v;
        }
        return out;
    }
    const latin1 = (u8, a, b) => { let s = ''; for (let i = a; i < b; i += 8192) s += String.fromCharCode.apply(null, u8.subarray(i, Math.min(b, i + 8192))); return s; };
    const endOf = (ix, e) => (e + 1 < ix.n ? ix.off[e + 1] : ix.dataEnd);

    // ── 2) KẾ HOẠCH: gốc → nhóm → mẻ ──
    // o: { targetBytes, getBytes(a,b) → Uint8Array (cần lúc lập kế hoạch: đọc khung + chữ gốc), skip(name) → bool }
    async function planBatches(ix, o) {
        o = o || {};
        const { n, typ, r0, refs, typeNames, off } = ix;
        const span = (e) => endOf(ix, e) - off[e];
        const isRoot = new Uint8Array(typeNames.length);
        typeNames.forEach((nm, i) => { if (ROOT_TYPES.has(nm)) isRoot[i] = 1; });
        let roots = [];
        for (let i = 0; i < n; i++) if (isRoot[typ[i]]) roots.push(i);
        const stack = [];
        // gốc được gốc khác tham chiếu (hiếm) → không tính là gốc riêng: hình của nó đi cùng gốc cha
        {
            const isR = new Uint8Array(n); for (const r of roots) isR[r] = 1;
            const inner = new Uint8Array(n);
            for (const r of roots) for (let j = r0[r]; j < r0[r + 1]; j++) { const x = refs[j]; if (x >= 0) stack.push(x); }
            const seen = new Uint8Array(n);
            while (stack.length) { const e = stack.pop(); if (seen[e]) continue; seen[e] = 1; if (isR[e]) inner[e] = 1; for (let j = r0[e]; j < r0[e + 1]; j++) { const x = refs[j]; if (x >= 0 && !seen[x]) stack.push(x); } }
            roots = roots.filter((r) => !inner[r]);
        }
        const grp = new Int32Array(n); // bước 1: chủ sở hữu theo DFS từ từng gốc (0 chưa ai, k, -1 dùng chung)
        for (let k = 1; k <= roots.length; k++) {
            stack.push(roots[k - 1]);
            while (stack.length) {
                const e = stack.pop();
                if (grp[e] === k || grp[e] === -1) continue;
                if (grp[e] !== 0) { grp[e] = -1; continue; }
                grp[e] = k;
                for (let j = r0[e]; j < r0[e + 1]; j++) { const r = refs[j]; if (r >= 0 && grp[r] !== k) stack.push(r); }
            }
        }
        // thực thể dùng chung + mọi thứ chúng tham chiếu → khung (không thuộc khối nào, tránh chép hai lần)
        for (let i = 0; i < n; i++) if (grp[i] === -1) {
            stack.push(i);
            while (stack.length) { const e = stack.pop(); if (grp[e] === -3) continue; grp[e] = -3; for (let j = r0[e]; j < r0[e + 1]; j++) { const r = refs[j]; if (r >= 0 && grp[r] !== -3) stack.push(r); } }
        }
        // bước 2: thứ tự tô-pô (người tham chiếu trước, bị tham chiếu sau) — Kahn
        const indeg = new Uint32Array(n);
        for (let j = 0; j < refs.length; j++) if (refs[j] >= 0) indeg[refs[j]]++;
        const order = new Int32Array(n); let qh = 0, qt = 0;
        for (let i = 0; i < n; i++) if (indeg[i] === 0) order[qt++] = i;
        while (qh < qt) { const e = order[qh++]; for (let j = r0[e]; j < r0[e + 1]; j++) { const r = refs[j]; if (r >= 0 && --indeg[r] === 0) order[qt++] = r; } }
        if (qt < n) { const inq = new Uint8Array(n); for (let i = 0; i < qt; i++) inq[order[i]] = 1; for (let i = 0; i < n; i++) if (!inq[i]) order[qt++] = i; } // vòng (hiếm)
        // bước 3 (từ lá lên): thực thể khung dính khối nào? att: 0 không dính · k chỉ khối k · -1 nhiều khối
        const att = new Int32Array(n);
        for (let q = n - 1; q >= 0; q--) {
            const e = order[q]; if (grp[e] !== 0) continue;
            let a = 0;
            for (let j = r0[e]; j < r0[e + 1]; j++) {
                const r = refs[j]; if (r < 0) continue;
                const v = grp[r] > 0 ? grp[r] : grp[r] === 0 ? att[r] : 0;
                if (v === 0) continue;
                if (a === 0) a = v; else if (a !== v) { a = -1; break; }
            }
            att[e] = a;
        }
        // bước 4 (từ gốc xuống): thực thể khung không dính khối mà chỉ được dùng bởi đồ của khối k (chuỗi kiểu màu…) → theo khối k
        const lab = indeg; lab.fill(0); // tái dùng bộ nhớ: 0 chưa biết · k · 0xFFFFFFFF khung
        const FR = 0xFFFFFFFF;
        for (let q = 0; q < n; q++) {
            const e = order[q];
            let me;
            if (grp[e] > 0) me = grp[e];
            else if (grp[e] === 0 && att[e] > 0) me = att[e];
            else if (grp[e] === 0 && att[e] === 0) { me = lab[e] === 0 ? FR : lab[e]; lab[e] = me; }
            else me = FR;
            for (let j = r0[e]; j < r0[e + 1]; j++) {
                const r = refs[j]; if (r < 0 || grp[r] !== 0 || att[r] !== 0) continue;
                lab[r] = lab[r] === 0 ? me : (lab[r] === me ? me : FR);
            }
        }
        for (let i = 0; i < n; i++) {
            if (grp[i] > 0) continue;
            if (grp[i] === 0) grp[i] = att[i] > 0 ? att[i] : att[i] < 0 ? FRAME_T : (lab[i] !== FR && lab[i] !== 0 ? lab[i] : FRAME);
            else grp[i] = FRAME; // dùng chung
        }
        // bước 5: tên sản phẩm + chữ của khung (cần đọc byte) — trước khi giải phóng order/att
        const R = roots.length;
        const names = rootNames(ix, roots, grp, o.getBytes);
        // bước 6: CSR theo nhóm + byte từng nhóm
        const cnt = new Uint32Array(R + 2);
        let frameN = 0, frameTN = 0, frameBytes = 0;
        for (let i = 0; i < n; i++) { const g = grp[i]; if (g > 0) cnt[g]++; else if (g === FRAME_T) frameTN++; else frameN++; }
        const gs = new Uint32Array(R + 2); for (let k = 1; k <= R + 1; k++) gs[k] = gs[k - 1] + (k - 1 >= 1 ? cnt[k - 1] : 0);
        // gs[k] = vị trí đầu của nhóm k (k≥1); gs[R+1] = tổng
        const mem = new Int32Array(gs[R + 1]), fill = gs.slice(), bytes = new Float64Array(R + 1);
        const plain = new Int32Array(frameN), touched = new Int32Array(frameTN); let pn = 0, tn = 0;
        for (let i = 0; i < n; i++) {
            const g = grp[i];
            if (g > 0) { mem[fill[g]++] = i; bytes[g] += span(i); }
            else if (g === FRAME_T) { touched[tn++] = i; frameBytes += span(i); }
            else { plain[pn++] = i; frameBytes += span(i); }
        }
        // bước 7: bộ đệm khung gọn (đầu tệp + khung chép nguyên + khung dính khối)
        const fb = new Uint8Array(frameBytes), tpos = new Uint32Array(tn + 1); let fp = 0;
        await copySpans(ix, plain, fb, 0, o.getBytes);
        fp = 0; for (let i = 0; i < pn; i++) fp += span(plain[i]);
        const plainLen = fp;
        for (let i = 0; i < tn; i++) { tpos[i] = fp; fp += span(touched[i]); }
        tpos[tn] = fp;
        await copySpans(ix, touched, fb, plainLen, o.getBytes);
        // bước 8: kích thước TỪNG khối (hộp bao các điểm của nó, toạ độ riêng của chi tiết) và cả mô hình
        //        (điểm của chi tiết, bỏ 0,5% ngoại lai) ∪ mọi điểm của khung (gốc đặt chi tiết)
        const rb = new Float64Array((R + 1) * 6);
        for (let k = 0; k <= R; k++) { rb[k * 6] = rb[k * 6 + 1] = rb[k * 6 + 2] = Infinity; rb[k * 6 + 3] = rb[k * 6 + 4] = rb[k * 6 + 5] = -Infinity; }
        { const E = ix.cpE, P = ix.cpV; for (let i = 0; i < E.length; i++) { const k = grp[E[i]]; if (k <= 0) continue; const o6 = k * 6; for (let a = 0; a < 3; a++) { const v = P[i * 3 + a]; if (v < rb[o6 + a]) rb[o6 + a] = v; if (v > rb[o6 + 3 + a]) rb[o6 + 3 + a] = v; } } }
        const rootDiag = new Float64Array(R + 1);
        for (let k = 1; k <= R; k++) { const o6 = k * 6; rootDiag[k] = rb[o6] <= rb[o6 + 3] ? Math.hypot(rb[o6 + 3] - rb[o6], rb[o6 + 4] - rb[o6 + 1], rb[o6 + 5] - rb[o6 + 2]) : 0; }
        const box = sampleBox(ix.cpV);
        ix.cpE = null; ix.cpV = null;
        const tCP = typeNames.indexOf('CARTESIAN_POINT');
        if (tCP > 0) {
            let q = 0;
            for (let i = 0; i < pn; i++) { const e = plain[i], L = span(e); if (typ[e] === tCP) { const v = parseCoords(fb, q, q + L); if (v) addBox(box, v); } q += L; }
        }
        const diag = box.ok ? Math.hypot(box.max[0] - box.min[0], box.max[1] - box.min[1], box.max[2] - box.min[2]) : 0;
        const unitMM = lengthUnitMM(ix, roots, grp);
        // bước 9: lọc gốc + chia mẻ theo dung lượng, GOM KHỐI CÙNG CỠ (nửa quãng tám) vào một mẻ → mỗi mẻ một dung sai
        //        theo cỡ chi tiết của nó (chi tiết nhỏ không bị dung sai của cả máy làm vỡ mặt, chi tiết lớn không thừa tam giác)
        const skip = new Uint8Array(R + 1); let skipped = 0, skippedBytes = 0;
        if (o.skip) for (let k = 1; k <= R; k++) if (names[k] && o.skip(names[k])) { skip[k] = 1; skipped++; skippedBytes += bytes[k]; }
        const target = o.targetBytes || 2 * 1048576;
        const known = []; for (let k = 1; k <= R; k++) if (rootDiag[k] > 0) known.push(rootDiag[k]);
        known.sort((a, b) => a - b);
        const med = known.length ? known[known.length >> 1] : diag;
        for (let k = 1; k <= R; k++) if (!(rootDiag[k] > 0)) rootDiag[k] = med; // khối không có điểm (hiếm): coi như cỡ trung vị
        // khoá mẻ = (nửa quãng tám cỡ) × 8 + loại → mỗi mẻ chỉ một loại: bên chính gắn màu loại cho cả mẻ không cần ánh xạ lưới ↔ khối
        const kinds = new Uint8Array(R + 1); for (let k = 1; k <= R; k++) kinds[k] = kindOf(names[k]);
        const bucket = (d) => (d > 0 ? Math.round(Math.log2(d) * 2) : -999);
        const bkey = (k) => bucket(rootDiag[k]) * 8 + kinds[k];
        const ord = []; for (let k = 1; k <= R; k++) if (!skip[k]) ord.push(k);
        ord.sort((a, b) => bkey(b) - bkey(a) || a - b);
        const batches = [], batchDiag = [], batchKinds = []; let cur = [], acc = 0, cb = null, cmax = 0, ck = 0;
        const push = () => { if (cur.length) { cur.sort((a, b) => a - b); batches.push(cur); batchDiag.push(cmax); batchKinds.push(ck); } cur = []; acc = 0; cmax = 0; };
        for (const k of ord) {
            const bk = bkey(k);
            if (cb !== null && bk !== cb) push();
            ck = kinds[k];
            cb = bk; cur.push(k); acc += bytes[k]; if (rootDiag[k] > cmax) cmax = rootDiag[k];
            if (acc >= target) push();
        }
        push();
        // bước 10: độ "liền" của từng nhóm khi đọc theo đoạn (gộp khe < 64 KB): tổng byte phải đọc / byte thật
        let readBytes = 0, spans = 0, geoBytes = 0;
        for (let k = 1; k <= R; k++) {
            let a = -1, z = -1;
            for (let q = gs[k]; q < gs[k + 1]; q++) {
                const e = mem[q], s = off[e], t = endOf(ix, e);
                if (a < 0) { a = s; z = t; continue; }
                if (s - z < 65536) z = Math.max(z, t); else { readBytes += z - a; spans++; a = s; z = t; }
            }
            if (a >= 0) { readBytes += z - a; spans++; }
            geoBytes += bytes[k];
        }
        return {
            rootCount: R, roots: Int32Array.from(roots), grp, gs, mem, bytes, names, skip, skipped, skippedBytes,
            frame: fb, plainLen, touched, tpos, frameBytes, header: ix.header,
            batches, diag, unitMM, sizeMM: unitMM ? diag * unitMM : 0,
            batchSizeMM: batchDiag.map((d) => (unitMM ? d * unitMM : 0)), // cỡ chi tiết lớn nhất của từng mẻ (mm)
            batchKinds,
            locality: { readBytes, geoBytes, spans, ratio: geoBytes ? readBytes / geoBytes : 1 }
        };
    }
    async function copySpans(ix, list, dst, at, getBytes) { // chép byte của các thực thể (theo thứ tự tệp) vào dst từ vị trí at
        let i = 0;
        while (i < list.length) {
            let j = i, a = ix.off[list[i]], z = endOf(ix, list[i]);
            while (j + 1 < list.length && ix.off[list[j + 1]] - z < 65536 && endOf(ix, list[j + 1]) - a < (8 << 20)) { j++; z = endOf(ix, list[j]); }
            const buf = await getBytes(a, z - a);
            for (let q = i; q <= j; q++) { const e = list[q], s = ix.off[e] - a, t = endOf(ix, e) - a; dst.set(buf.subarray(s, t), at); at += t - s; }
            i = j + 1;
        }
        return at;
    }
    function sampleBox(s) {
        const m = s.length / 3, box = { ok: false, min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity] };
        if (!m) return box;
        for (let a = 0; a < 3; a++) {
            const v = new Float32Array(m); for (let i = 0; i < m; i++) v[i] = s[i * 3 + a];
            v.sort();
            const lo = v[Math.floor(m * 0.005)], hi = v[Math.min(m - 1, Math.ceil(m * 0.995) - 1)];
            box.min[a] = lo; box.max[a] = hi;
        }
        box.ok = true; return box;
    }
    function addBox(box, v) { if (Math.abs(v[0]) + Math.abs(v[1]) + Math.abs(v[2]) > 1e12) return; for (let a = 0; a < 3; a++) { if (v[a] < box.min[a]) box.min[a] = v[a]; if (v[a] > box.max[a]) box.max[a] = v[a]; } box.ok = true; }

    // đơn vị độ dài (mm) của ngữ cảnh hình học mà khối đầu tiên dùng
    function lengthUnitMM(ix, roots, grp) {
        const { r0, refs, unitTexts } = ix;
        const factor = (s) => {
            if (!/LENGTH_UNIT/.test(s)) return 0;
            const cb = /CONVERSION_BASED_UNIT\s*\(\s*'([^']*)'/i.exec(s);
            if (cb) { const u = cb[1].toUpperCase(); return /INCH|^IN$/.test(u) ? 25.4 : /FOOT|FEET|^FT$/.test(u) ? 304.8 : /YARD/.test(u) ? 914.4 : /MIL/.test(u) ? 0.0254 : 0; }
            const si = /SI_UNIT\s*\(\s*([^,]*),\s*\.METRE\./i.exec(s);
            if (si) { const p = si[1].trim().toUpperCase(); return ({ '$': 1000, '.MILLI.': 1, '.CENTI.': 10, '.DECI.': 100, '.KILO.': 1e6, '.MICRO.': 1e-3, '.NANO.': 1e-6 })[p] || 0; }
            return 0;
        };
        // ngữ cảnh: thực thể phức có GLOBAL_UNIT_ASSIGNED_CONTEXT; chọn cái được biểu diễn của khối đầu tiên tham chiếu (tham chiếu cuối)
        const ctxs = []; for (const [i, s] of unitTexts) if (/GLOBAL_UNIT_ASSIGNED_CONTEXT/.test(s)) ctxs.push(i);
        if (!ctxs.length) return 0;
        let ctx = ctxs[0];
        if (roots.length) {
            const k = 1, isCtx = new Set(ctxs);
            outer: for (let e = 0; e < ix.n; e++) if (grp[e] === k || grp[e] === FRAME_T) {
                for (let j = r0[e]; j < r0[e + 1]; j++) if (refs[j] === roots[0]) { const c = refs[r0[e + 1] - 1]; if (isCtx.has(c)) { ctx = c; break outer; } }
            }
        }
        for (let j = r0[ctx]; j < r0[ctx + 1]; j++) { const u = refs[j]; if (u >= 0 && unitTexts.has(u)) { const f = factor(unitTexts.get(u)); if (f) return f; } }
        for (const s of unitTexts.values()) { const f = factor(s); if (f) return f; }
        return 0;
    }

    // tên sản phẩm của từng khối: khối ← biểu diễn (ABSR/SR…) ⇄ SRR ⇄ SR ← SDR(PDS) → PD → PDF → PRODUCT
    function rootNames(ix, roots, grp, getBytes) {
        const { n, typ, r0, refs, typeNames, products } = ix, R = roots.length, names = new Array(R + 1).fill('');
        const T = (nm) => typeNames.indexOf(nm);
        const tSDR = T('SHAPE_DEFINITION_REPRESENTATION'), tSRR = T('SHAPE_REPRESENTATION_RELATIONSHIP'), tPDS = T('PRODUCT_DEFINITION_SHAPE');
        const isPD = new Uint8Array(typeNames.length); // PRODUCT_DEFINITION và các kiểu con (…_WITH_ASSOCIATED_DOCUMENTS)
        typeNames.forEach((nm, i) => { if (/^PRODUCT_DEFINITION(_WITH_ASSOCIATED_DOCUMENTS)?$/.test(nm)) isPD[i] = 1; });
        const isRootE = new Map(); roots.forEach((e, i) => isRootE.set(e, i + 1));
        const par = new Map(); const find = (x) => { let r = x; while (par.has(r)) r = par.get(r); while (par.has(x)) { const p = par.get(x); if (p !== r) par.set(x, r); x = p; } return r; };
        const uni = (a, b) => { a = find(a); b = find(b); if (a !== b) par.set(a, b); }; // gốc: không có trong par
        const repRoots = new Map(); // biểu diễn → [k]
        for (let e = 0; e < n; e++) {
            const t = typ[e]; if (t === tSRR) { const a = refs[r0[e]], b = refs[r0[e] + 1]; if (a >= 0 && b >= 0) uni(a, b); continue; }
            for (let j = r0[e]; j < r0[e + 1]; j++) { const k = isRootE.get(refs[j]); if (k && refs[j] !== e) { let L = repRoots.get(e); if (!L) repRoots.set(e, L = []); L.push(k); } }
        }
        const prodName = (pi) => { const s = products.get(pi); if (!s) return ''; const m = /PRODUCT\s*\(\s*'((?:[^']|'')*)'\s*,\s*'((?:[^']|'')*)'/.exec(s); return m ? (m[2] || m[1]).replace(/''/g, "'").trim() : ''; };
        const repName = new Map();
        for (let e = 0; e < n; e++) if (typ[e] === tSDR) {
            const pds = refs[r0[e]], rep = refs[r0[e] + 1]; if (pds < 0 || rep < 0 || typ[pds] !== tPDS) continue;
            const pd = refs[r0[pds]]; if (pd < 0 || !isPD[typ[pd]]) continue; // SDR của lần đặt (NAUO) → bỏ
            const pdf = refs[r0[pd]]; if (pdf < 0) continue; const pr = refs[r0[pdf]]; if (pr < 0) continue;
            const nm = prodName(pr); if (nm) repName.set(find(rep), nm);
        }
        for (const [rep, L] of repRoots) { const nm = repName.get(find(rep)); if (nm) for (const k of L) if (!names[k]) names[k] = nm; }
        return names;
    }

    // ── 3) DỰNG STEP CON cho danh sách khối ks ──
    // Đoạn cần đọc cho mẻ (gộp khe < 64 KB) → [[a, z], …]
    function batchSpans(ix, plan, ks) {
        const list = batchMembers(ix, plan, ks), out = [];
        let a = -1, z = -1;
        for (const e of list) { const s = ix.off[e], t = endOf(ix, e); if (a < 0) { a = s; z = t; } else if (s - z < 65536) z = Math.max(z, t); else { out.push([a, z]); a = s; z = t; } }
        if (a >= 0) out.push([a, z]);
        return { list, spans: out };
    }
    function batchMembers(ix, plan, ks) {
        const { gs, mem } = plan; let tot = 0; for (const k of ks) tot += gs[k + 1] - gs[k];
        const list = new Int32Array(tot); let p = 0;
        for (const k of ks) { list.set(mem.subarray(gs[k], gs[k + 1]), p); p += gs[k + 1] - gs[k]; }
        if (ks.length > 1) list.sort(); // chỉ số tăng = offset tăng
        return list;
    }
    // data: [{ a, u8 }] (byte đọc theo batchSpans) hoặc null nếu có cả tệp u8 trong ix.u8;
    // list: danh sách thực thể của mẻ batchSpans đã lập (truyền lại để khỏi lập + sắp xếp lần nữa)
    function buildBatch(ix, plan, ks, data, list) {
        const { off, r0, refs } = ix, { grp, touched, tpos, frame, plainLen } = plan;
        const inB = new Uint8Array(plan.rootCount + 1); for (const k of ks) inB[k] = 1;
        const tn = touched.length, goneT = new Uint8Array(tn);
        const tIndex = (x) => { let lo = 0, hi = tn - 1; while (lo <= hi) { const m = (lo + hi) >> 1; if (touched[m] < x) lo = m + 1; else if (touched[m] > x) hi = m - 1; else return m; } return -1; };
        const isGone = (x) => { if (x < 0) return false; const g = grp[x]; if (g > 0) return !inB[g]; if (g === FRAME_T) { const j = tIndex(x); return j >= 0 && goneT[j] === 1; } return false; };
        const rel = (x) => x >= 0 && (grp[x] > 0 || grp[x] === FRAME_T);
        const texts = new Map();
        for (let round = 0, ch = true; ch && round < 12; round++) {
            ch = false;
            for (let j = 0; j < tn; j++) {
                if (goneT[j]) continue;
                const e = touched[j];
                let any = false, all = true;
                for (let q = r0[e]; q < r0[e + 1]; q++) { const x = refs[q]; if (!rel(x)) continue; if (isGone(x)) any = true; else all = false; }
                if (!any) { if (texts.has(j)) { texts.delete(j); ch = true; } continue; }
                if (all) { goneT[j] = 1; texts.delete(j); ch = true; continue; }
                const r = rewrite(latin1(frame, tpos[j], tpos[j + 1]), r0[e], refs, isGone);
                if (r === null) { goneT[j] = 1; texts.delete(j); ch = true; }
                else if (texts.get(j) !== r) { texts.set(j, r); ch = true; }
            }
        }
        const enc = (s) => Uint8Array.from(s, (c) => c.charCodeAt(0) & 255);
        const parts = [plan.header, enc('DATA;\n'), frame.subarray(0, plainLen), enc('\n')];
        for (let j = 0; j < tn; j++) { if (goneT[j]) continue; parts.push(texts.has(j) ? enc(texts.get(j) + '\n') : frame.subarray(tpos[j], tpos[j + 1])); }
        parts.push(enc('\n'));
        if (data) {
            list = list || batchMembers(ix, plan, ks); let di = 0;
            for (const e of list) {
                const s = off[e], t = endOf(ix, e);
                while (di < data.length && data[di].a + data[di].u8.length < t) di++;
                const d = data[di]; parts.push(d.u8.subarray(s - d.a, t - d.a));
            }
        } else {
            const u8 = ix.u8;
            list = list || batchMembers(ix, plan, ks);
            let i = 0;
            while (i < list.length) { let j = i; while (j + 1 < list.length && list[j + 1] === list[j] + 1) j++; parts.push(u8.subarray(off[list[i]], endOf(ix, list[j]))); i = j + 1; }
        }
        parts.push(enc('\nENDSEC;\nEND-ISO-10303-21;\n'));
        let total = 0; for (const a of parts) total += a.length;
        const out = new Uint8Array(total); let p = 0; for (const a of parts) { out.set(a, p); p += a.length; }
        return out;
    }
    // Viết lại một thực thể khung: tham chiếu bị gỡ nằm trong DANH SÁCH → xoá khỏi danh sách; ở thuộc tính trực tiếp → null (bỏ thực thể).
    // Tham chiếu thứ q trong chữ ứng với refs[rs + q] (cùng cách quét: bỏ qua chuỗi '...').
    function rewrite(text, rs, refs, isGone) {
        let i = text.indexOf('=') + 1;
        while (text.charCodeAt(i) <= 32) i++;
        const direct = text.charCodeAt(i) === 40 ? 2 : 1; // thực thể phức: thuộc tính các kiểu con ở độ sâu 2
        const o = [text.slice(0, i)];
        let depth = 0, inStr = false, skipComma = false, s0 = i, q = rs;
        const flush = (k) => { if (k > s0) o.push(text.slice(s0, k)); };
        for (; i < text.length; i++) {
            const c = text.charCodeAt(i);
            if (inStr) { if (c === 39) inStr = false; continue; }
            if (c === 39) { inStr = true; skipComma = false; continue; }
            if (c === 59) break;
            if (c === 40) { depth++; continue; }
            if (c === 41) { depth--; skipComma = false; continue; }
            if (c === 44 && skipComma) { flush(i); s0 = i + 1; skipComma = false; continue; }
            if (c === 35) {
                let j = i + 1; while (j < text.length && text.charCodeAt(j) >= 48 && text.charCodeAt(j) <= 57) j++;
                if (isGone(refs[q++])) {
                    if (depth <= direct) return null;
                    flush(i); s0 = j;
                    let last = o.length - 1, t = o[last], k = t.length - 1;
                    while (k >= 0 && t.charCodeAt(k) <= 32) k--;
                    if (k >= 0 && t.charCodeAt(k) === 44) o[last] = t.slice(0, k); else skipComma = true;
                    i = j - 1; continue;
                }
                i = j - 1; skipComma = false; continue;
            }
            if (c > 32) skipComma = false;
        }
        flush(text.length);
        return o.join('').trimEnd(); // (không dùng /\s+$/: chuỗi dài nhiều khoảng trắng → chạy theo bình phương độ dài)
    }

    // Bu lông, đai ốc, vít, vòng đệm, đinh tán, chốt… (tên sản phẩm)
    const SMALL_PART_RE = /(^|[^A-Z0-9])(BOLTS?|NUTS?|SCREWS?|WASHERS?|RIVETS?|STUDS?|SPLIT ?PIN|COTTER|DOWEL|CIRCLIP|SNAP ?RING|BU ?L[OÔ]NG|Đ[AẠ]I ?[OỐ]C|V[IÍ]T|LONG ?[ĐD][EỀ]N|Đ[IN]NH ?T[AÁ]N|SCHRAUBE|MUTTER|SCHEIBE)([^A-Z]|$)|(^|[^A-Z])(ISO|DIN|GB\/?T|JIS|ANSI|ASME)[ _-]?(4014|4017|4026|4027|4028|4029|4032|4035|4762|7045|7046|7089|7090|7380|10642|912|931|933|934|985|125|127|6912|7984|7991|2341|1481|8734|5782|5783|6170|6172|5781)\b|(^|[^A-Z0-9])M\d{1,2}(\.\d)?\s?[X×*]\s?\d{1,3}([^0-9]|$)/i;
    const isSmallPartName = (s) => SMALL_PART_RE.test(s || '');

    // ── PHÂN LOẠI chi tiết theo TÊN sản phẩm (để tô màu theo loại; ưu tiên từ trên xuống) ──
    // 0 chưa phân loại (giữ màu gốc) · 1 bu lông/ốc/vít · 2 khí nén/xi lanh/van · 3 khung/giá/tấm · 4 điện/động cơ/bơm
    const KIND_NAMES = ['', 'fastener', 'pneumatic', 'structure', 'electric'];
    const KIND_RE = [
        null,
        new RegExp(SMALL_PART_RE.source + '|SOCKET\\s?M\\d|^M\\d{1,2}\\s?[X×*]', 'i'),
        /(^|[^A-Z])(CYL(INDER)?S?|PNEUMATIC|SOLENOID|VALVE|ACTUATOR|GRIPPER|CLAMP|COUPLER|FITTING|HYDRAUL\w*|XI ?L[AÀ]NH|KH[IÍ] ?N[EÉ]N)([^A-Z]|$)|^(MGP|CKG|CDQ|CQ2|MXQ|MHZ|MHL|CLG|VFA|KSL|KRL|KSH)[A-Z]?\d|^(AC|AS|VM|VQ|RJ)[A-Z]?\d{2}/i, // mã hãng khí nén SMC/CKD (đoán theo mã; mã 2 chữ cái phải có ≥ 2 chữ số, tránh nhầm "as1")
        // từ tiếng Việt ngắn (tấm, khung, giá đỡ, bơm…) phải đứng thành từ riêng — tránh khớp nhầm giữa từ ("STAMP", "BOMB")
        /(BRACKET|BKT|PLATE|MEMBER|TRAY|CRADLE|CRADDLE|SUPPORT|FRAME|BEAM|BASE|COVER|PANEL|SHEET|RAIL|GUSSET|STIFFENER|CHANNEL)|(^|[^A-ZÀ-Ỹ])(KHUNG|GI[AÁ] ?[ĐD][OỠ]|T[AẤ]M)([^A-ZÀ-Ỹ]|$)/i,
        /(MOTOR|SERVO|SENSOR|SWITCH|CABLE|WIRE|CONNECTOR|SPEAKER|SPKR|PUMP|BATTERY|HEATER|FAN\b|LAMP|LIGHT|BUZZER|RELAY|CAMERA|ENCODER|INVERTER)|(^|[^A-ZÀ-Ỹ])([ĐD][OỘ]NG C[OƠ]|C[AẢ]M BI[EẾ]N|C[OÔ]NG T[AẮ]C|B[OƠ]M)([^A-ZÀ-Ỹ]|$)/i,
    ];
    const kindOf = (name) => { const s = String(name || ''); if (!s) return 0; for (let k = 1; k < KIND_RE.length; k++) if (KIND_RE[k].test(s)) return k; return 0; };

    const api = { indexStep, planBatches, batchSpans, buildBatch, isSmallPartName, kindOf, KIND_NAMES };
    if (typeof module !== 'undefined' && module.exports) module.exports = api; else G.StepBig = api;
})(typeof self !== 'undefined' ? self : this);
