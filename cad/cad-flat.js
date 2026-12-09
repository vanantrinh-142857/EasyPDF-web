// Easy PDF 3.20 (sửa 3.26) — CAD: "làm phẳng" CadDocument (acad-ts) thành danh sách nét vẽ 2D ở toạ độ thế giới.
// Chạy được trong Web Worker, luồng chính và Node (bộ thử). Không phụ thuộc DOM.
//   CadFlat.flatten(doc, A) -> { units, layers[], spaces[], skipped{}, truncated }
// Mỗi nét: {k, l, c, b}  k: 'P' đa tuyến | 'C' cung/đường tròn | 'F' tô kín | 'T' chữ | 'D' điểm | 'N' điểm chèn block (không vẽ)
//   l = chỉ số layer, c = màu 0xRRGGBB hoặc -1 (màu nét mặc định theo nền), b = hộp bao [x0,y0,x1,y1]
// v3.26: 'H' nhiều đoạn thẳng (đường gạch mặt cắt, s=[x0,y0,x1,y1,…]) · 'W' vùng che (wipeout, tô màu nền, ps) ·
//   d = mẫu nét đứt (độ dài thế giới) · w = độ dày nét (1/100 mm) · e = loại đối tượng · bk = tên block chứa · bn = tên block (điểm chèn 'N')
(function (g) {
  'use strict';
  var TAU = Math.PI * 2, MAX_ITEMS = 2500000, MAX_DEPTH = 12;

  function mul(m, n) {
    return [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1],
            m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
            m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
  }
  function ap(m, x, y) { return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; }
  // Hệ toạ độ đối tượng (OCS) → thế giới, chỉ lấy hình chiếu XY. null = trùng thế giới.
  function ocs(n) {
    if (!n) return null;
    var nx = +n.x || 0, ny = +n.y || 0, nz = (n.z === undefined || n.z === null) ? 1 : +n.z;
    var L = Math.sqrt(nx * nx + ny * ny + nz * nz);
    if (!(L > 0)) return null;
    nx /= L; ny /= L; nz /= L;
    if (Math.abs(nx) < 1e-9 && Math.abs(ny) < 1e-9 && nz > 0) return null;
    var ax, ay, az;
    if (Math.abs(nx) < 1 / 64 && Math.abs(ny) < 1 / 64) { ax = nz; ay = 0; az = -nx; }
    else { ax = -ny; ay = nx; az = 0; }
    L = Math.sqrt(ax * ax + ay * ay + az * az); ax /= L; ay /= L; az /= L;
    var bx = ny * az - nz * ay, by = nz * ax - nx * az;
    return [ax, ay, bx, by, 0, 0];
  }
  function withOcs(m, n) { var o = ocs(n); return o ? mul(m, o) : m; }
  function isSim(m) {
    var s1 = m[0] * m[0] + m[1] * m[1], s2 = m[2] * m[2] + m[3] * m[3];
    return Math.abs(s1 - s2) <= 1e-6 * Math.max(s1, s2, 1e-300) && Math.abs(m[0] * m[2] + m[1] * m[3]) <= 1e-6 * Math.max(s1, 1e-300);
  }
  function bboxOf(p) {
    var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (var i = 0; i < p.length; i += 2) {
      var x = p[i], y = p[i + 1];
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return [x0, y0, x1, y1];
  }
  function fin(v) { return typeof v === 'number' && isFinite(v); }
  function okPts(p) { for (var i = 0; i < p.length; i++) if (!fin(p[i])) return false; return p.length >= 2; }

  // Cung từ a0 tới a1 (ngược chiều kim đồng hồ) quanh (cx,cy) — trả về mảng điểm cục bộ, không gồm điểm đầu nếu skipFirst
  function arcPts(cx, cy, r, a0, a1, out, skipFirst) {
    var sw = a1 - a0, n = Math.max(2, Math.ceil(Math.abs(sw) / TAU * 128));
    for (var i = skipFirst ? 1 : 0; i <= n; i++) { var a = a0 + sw * i / n; out.push(cx + r * Math.cos(a), cy + r * Math.sin(a)); }
  }
  // Đa tuyến có bulge → điểm cục bộ + chỉ số đỉnh thật + tâm cung
  function bulgePath(vs, closed) {
    var pts = [], tv = [], cs = [], n = vs.length, hasArc = false, len = 0, ar = 0;
    if (!n) return null;
    var cnt = closed ? n : n - 1;
    tv.push(0); pts.push(vs[0][0], vs[0][1]);
    for (var i = 0; i < cnt; i++) {
      var a = vs[i], b = vs[(i + 1) % n], bu = a[2] || 0;
      ar += (a[0] * b[1] - b[0] * a[1]) / 2;
      if (bu && fin(bu) && Math.abs(bu) > 1e-9) {
        var dx = b[0] - a[0], dy = b[1] - a[1], d = Math.sqrt(dx * dx + dy * dy);
        if (d > 0) {
          var th = 4 * Math.atan(bu), r = d / (2 * Math.sin(Math.abs(th) / 2));
          len += r * Math.abs(th); ar += (bu > 0 ? 1 : -1) * r * r / 2 * (Math.abs(th) - Math.sin(Math.abs(th)));   // cung thật + hình viên phân
          var h = r * Math.cos(Math.abs(th) / 2) * (bu > 0 ? 1 : -1);
          var cx = (a[0] + b[0]) / 2 - dy / d * h, cy = (a[1] + b[1]) / 2 + dx / d * h;
          var a0 = Math.atan2(a[1] - cy, a[0] - cx);
          arcPts(cx, cy, r, a0, a0 + th, pts, true);
          pts[pts.length - 2] = b[0]; pts[pts.length - 1] = b[1];
          cs.push(cx, cy); hasArc = true;
          tv.push(pts.length / 2 - 1);
          continue;
        }
      }
      pts.push(b[0], b[1]); tv.push(pts.length / 2 - 1);
      len += Math.sqrt((b[0] - a[0]) * (b[0] - a[0]) + (b[1] - a[1]) * (b[1] - a[1]));
    }
    return { p: pts, tv: hasArc ? tv : null, cs: cs, len: hasArc ? len : undefined, ar: hasArc && closed ? Math.abs(ar) : undefined };
  }
  function xf(m, p) {
    var o = new Array(p.length);
    for (var i = 0; i < p.length; i += 2) {
      var x = p[i], y = p[i + 1];
      o[i] = m[0] * x + m[2] * y + m[4]; o[i + 1] = m[1] * x + m[3] * y + m[5];
    }
    return o;
  }

  // ── Chữ ──────────────────────────────────────────────────────────────────
  // Bảng TCVN3 (ABC) → Unicode cho phông .Vn* trong bản vẽ cũ
  var TCVN = (function () {
    var s = '¸á µà ¶ả ·ã ¹ạ ¨ă ¾ắ »ằ ¼ẳ ½ẵ Æặ ©â Êấ Çầ Èẩ Éẫ Ëậ ®đ Ðé Ìè Îẻ Ïẽ Ñẹ ªê Õế Òề Óể Ôễ Öệ Ýí ×ì Øỉ Üĩ Þị ãó ßò áỏ âõ äọ «ô èố åồ æổ çỗ éộ ¬ơ íớ êờ ëở ìỡ îợ óú ïù ñủ òũ ôụ ­ư øứ õừ öử ÷ữ ùự ýý úỳ ûỷ üỹ þỵ ¡Ă ¢Â §Đ £Ê ¤Ô ¥Ơ ¦Ư';
    var m = {}; s.split(' ').forEach(function (p) { m[p.charAt(0)] = p.charAt(1); });
    return m;
  })();
  function tcvn3(s, upper) {
    var o = '';
    for (var i = 0; i < s.length; i++) { var ch = s.charAt(i); o += TCVN[ch] || ch; }
    return upper ? o.toUpperCase() : o;
  }
  // v3.26: DXF R2007+ (AC1021+) luôn là UTF-8 nhưng acad-ts giải mã theo $DWGCODEPAGE (1 byte/ký tự) → chữ Unicode bị vỡ.
  // Chữ đã vỡ đảo ngược được: mã hoá lại theo đúng bảng mã đó rồi giải UTF-8 (sai thì giữ nguyên).
  var ENC = null;
  function encSetup(label) {
    ENC = null; if (!label) return;
    try {
      var dec = new TextDecoder(label), rev = new Map();
      for (var i = 0; i < 256; i++) { var ch = dec.decode(Uint8Array.of(i)); if (ch.length === 1 && !rev.has(ch)) rev.set(ch, i); }
      ENC = { rev: rev, utf: new TextDecoder('utf-8', { fatal: true }) };
    } catch (e) { ENC = null; }
  }
  function fixEnc(s) {
    if (!ENC || !s || !/[\u0080-\uffff]/.test(s)) return s;
    var b = new Uint8Array(s.length);
    for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i); if (c < 128) b[i] = c; else { var v = ENC.rev.get(s.charAt(i)); if (v === undefined) return s; b[i] = v; } }
    try { return ENC.utf.decode(b); } catch (e) { return s; }
  }
  // v3.26: phông VNI (VNI-Times, VNI-Helve…): nguyên âm + dấu viết bằng ký tự Latin-1 theo sau → Unicode (ghép dấu rồi NFC)
  var VNI_M = { 'ù': '\u0301', 'ø': '\u0300', 'û': '\u0309', 'õ': '\u0303', 'ï': '\u0323' };
  var VNI_C = { 'â': '\u0302', 'á': '\u0302\u0301', 'à': '\u0302\u0300', 'å': '\u0302\u0309', 'ã': '\u0302\u0303', 'ä': '\u0302\u0323' };
  var VNI_B = { 'ê': '\u0306', 'é': '\u0306\u0301', 'è': '\u0306\u0300', 'ú': '\u0306\u0309', 'ü': '\u0306\u0303', 'ë': '\u0306\u0323' };
  var VNI_1 = { 'ô': 'o\u031b', 'ö': 'u\u031b', 'í': 'í', 'ì': 'ì', 'æ': 'ỉ', 'ó': 'ĩ', 'ò': 'ị', 'î': 'ỵ', 'ñ': 'đ' };
  function vni(s) {
    var o = '', i = 0, n = s.length;
    while (i < n) {
      var ch = s.charAt(i), lo = ch.toLowerCase(), up = ch !== lo, nx = s.charAt(i + 1), nl = nx.toLowerCase(), base = null, adv = 1;
      if (VNI_1[lo] !== undefined) { base = VNI_1[lo]; if (base.length === 1) base = base.normalize('NFD'); }
      else if ('aeiouy'.indexOf(lo) >= 0) base = lo;
      if (base === null) { o += ch; i++; continue; }
      var mark = '';
      if (lo === 'a' && VNI_B[nl] !== undefined) { mark = VNI_B[nl]; adv = 2; }
      else if ((lo === 'a' || lo === 'e' || lo === 'o') && VNI_C[nl] !== undefined) { mark = VNI_C[nl]; adv = 2; }
      else if (VNI_M[nl] !== undefined && lo !== 'í' && lo !== 'ì' && lo !== 'æ' && lo !== 'ó' && lo !== 'ò' && lo !== 'î' && lo !== 'ñ') { mark = VNI_M[nl]; adv = 2; }
      var r = (base + mark).normalize('NFC'); o += up ? r.toUpperCase() : r; i += adv;
    }
    return o;
  }
  function fontConv(s, fn) {   // chuyển mã theo tên phông (TCVN3 .Vn* / VNI-*)
    if (!s || !fn) return s;
    if (/^vni[-_ ]/i.test(fn)) return /[\u00c0-\u00ff]/.test(s) && !/[\u0100-\uffff]/.test(s) ? vni(s) : s;
    if (/^\.?vn/i.test(fn) && /[¡-þ]/.test(s) && !/[Ā-￿]/.test(s)) return tcvn3(s, /h(\.\w+)?$/i.test(fn) && /^\.vn/i.test(fn));
    return s;
  }
  function styleFont(st) { try { return (st && (st.filename || st.name)) || ''; } catch (e) { return ''; } }
  function fixText(s, style) {
    if (!s) return '';
    s = fixEnc(String(s)).replace(/%%[cC]/g, 'Ø').replace(/%%[dD]/g, '°').replace(/%%[pP]/g, '±').replace(/%%[uUoO]/g, '')
      .replace(/%%(\d{3})/g, function (_, d) { return String.fromCharCode(+d); })
      .replace(/\\U\+([0-9A-Fa-f]{4})/g, function (_, h) { return String.fromCharCode(parseInt(h, 16)); });
    return fontConv(s, styleFont(style));
  }
  // Bỏ mã định dạng MTEXT, trả về các dòng
  function mtextLines(v, defFont) {
    var s = fixEnc(String(v || '')), o = '', i = 0, n = s.length, conv = defFont !== undefined, font = defFont || '', stack = [], run = '';
    function flush() { if (run) { o += conv ? fontConv(run, font) : run; run = ''; } }
    while (i < n) {
      var ch = s.charAt(i);
      if (ch === '\\') {
        var c = s.charAt(i + 1);
        if (c === 'P' || c === 'X') { run += '\n'; i += 2; continue; }
        if (c === 'n' || c === 'N') { run += '\n'; i += 2; continue; }
        if (c === '~') { run += ' '; i += 2; continue; }
        if (c === '\\' || c === '{' || c === '}') { run += c; i += 2; continue; }
        if (c === 'U' && s.charAt(i + 2) === '+') { flush(); o += String.fromCharCode(parseInt(s.substr(i + 3, 4), 16) || 63); i += 7; continue; }
        if (c === 'S') {
          var e = s.indexOf(';', i); if (e < 0) e = n;
          run += s.substring(i + 2, e).replace(/\^/g, '/').replace(/#/g, '/'); i = e + 1; continue;
        }
        if ('LlOoKk'.indexOf(c) >= 0) { i += 2; continue; }
        if (c === 'f' || c === 'F') {   // v3.26: đổi phông ngay trong nội dung → chuyển mã theo phông mới
          var ef = s.indexOf(';', i); if (ef < 0) { i += 2; continue; }
          flush(); font = s.substring(i + 2, ef).split('|')[0].replace(/\.(shx|ttf)$/i, ''); i = ef + 1; continue;
        }
        if ('HhCcTtQqWwAapN'.indexOf(c) >= 0) { var e2 = s.indexOf(';', i); if (e2 < 0) { i += 2; continue; } i = e2 + 1; continue; }
        i += 1; continue;
      }
      if (ch === '{') { flush(); stack.push(font); i++; continue; }
      if (ch === '}') { flush(); if (stack.length) font = stack.pop(); i++; continue; }
      if (ch === '\r') { i++; continue; }
      run += ch; i++;
    }
    flush();
    return o;
  }

  var UNIT_NAME = { 0: '', 1: 'in', 2: 'ft', 4: 'mm', 5: 'cm', 6: 'm', 7: 'km', 14: 'dm' };

  /* v3.33.1: nhiều bản vẽ mm để nguyên $INSUNITS = 1 (inch) của mẫu mặc định → mọi số đo bị nhân thêm 25,4.
     Chỉ coi là mm khi bản vẽ hệ mét ($MEASUREMENT = 1) VÀ số liệu quá lớn so với inch/feet: trung vị các kích thước (Linear/Aligned) ≥ 100,
     hoặc — nếu không có kích thước — khổ hình ≥ 20.000 đơn vị (20.000 in = 508 m: không thể là inch). Người dùng vẫn đổi được ở Tuỳ chọn → Đơn vị gốc. */
  function guessMetric(doc) {
    try { if (doc.header.measurementUnits !== 1) return false; } catch (e) { return false; }
    var vals = [], n = 0, mnx = 1e300, mny = 1e300, mxx = -1e300, mxy = -1e300;
    try {
      for (var e of doc.entities) {
        if (++n > 400000) break;
        var cn = e && e.constructor && e.constructor.name;
        if (cn === 'DimensionLinear' || cn === 'DimensionAligned') { var m = +e.measurement; if (m > 0 && isFinite(m) && vals.length < 600) vals.push(m); }
        var cs = [e.center, e.startPoint, e.endPoint, e.insertPoint, e.insertionPoint];
        for (var ci = 0; ci < 5; ci++) { var c = cs[ci]; if (c && isFinite(c.x) && isFinite(c.y)) { if (c.x < mnx) mnx = c.x; if (c.x > mxx) mxx = c.x; if (c.y < mny) mny = c.y; if (c.y > mxy) mxy = c.y; } }
      }
    } catch (e2) {}
    if (vals.length >= 3) { vals.sort(function (a, b) { return a - b; }); return vals[vals.length >> 1] >= 100; }
    return Math.max(mxx - mnx, mxy - mny) >= 20000;
  }

  function flatten(doc, A, opt) {
    opt = opt || {};
    var layers = [], layerIx = new Map(), skipped = {}, truncated = false, total = 0;
    var partial = {}, xrefs = [], blocks = {}, titles = [], CUR = { d: null, w: 0, e: '', bk: '' }, dashCache = new Map(), LTS = 1;
    encSetup(doc.__enc || null);
    try { LTS = +doc.header.lineTypeScale || 1; } catch (e) {}
    function part(k) { partial[k] = (partial[k] || 0) + 1; }
    function layerOf(ly) {
      if (!ly) return 0;
      var ix = layerIx.get(ly);
      if (ix === undefined) {
        // layer không nằm trong bảng (tệp hỏng) → thêm theo tên
        for (var i = 0; i < layers.length; i++) if (layers[i].name === ly.name) { layerIx.set(ly, i); return i; }
        ix = layers.length; layers.push({ name: String(ly.name || '?'), c: colorOf(ly.color), on: true }); layerIx.set(ly, ix);
      }
      return ix;
    }
    function colorOf(c) {
      try {
        if (!c) return -1;
        var rgb;
        if (c.isTrueColor) rgb = c.getTrueColorRgb ? c.getTrueColorRgb() : c.getRgb();
        else {
          var ix = Math.abs(c.index);
          if (ix === 7 || ix === 0 || ix >= 256) return -1;
          rgb = A.Color.getIndexRGB(ix);
        }
        if (!rgb) return -1;
        return ((rgb[0] & 255) << 16) | ((rgb[1] & 255) << 8) | (rgb[2] & 255);
      } catch (e) { return -1; }
    }
    try {
      if (doc.layers) for (var ly of doc.layers) {
        var fl = 0; try { fl = ly.layerFlags | 0; } catch (e) {}
        layerIx.set(ly, layers.length);
        layers.push({ name: fixEnc(String(ly.name)), c: colorOf(ly.color), on: ly.isOn !== false && !(fl & 1) });
      }
    } catch (e) {}
    if (!layers.length) layers.push({ name: '0', c: -1, on: true });

    function is(e, name) { var C = A[name]; return !!C && e instanceof C; }
    function skip(e) { var n = (e && e.objectName) || (e && e.constructor && e.constructor.name) || '?'; skipped[n] = (skipped[n] || 0) + 1; }

    function Space(name) { this.name = name; this.items = []; this.vps = []; this.xl = []; }

    function walk(entities, sp, st) {
      if (!entities) return;
      for (var e of entities) {
        if (truncated) return;
        if (total >= MAX_ITEMS) { truncated = true; return; }
        try { one(e, sp, st); } catch (err) { skip(e); }
      }
    }

    function push(sp, it) {
      if (!it.b || !fin(it.b[0]) || !fin(it.b[1]) || !fin(it.b[2]) || !fin(it.b[3])) return;
      if (CUR.d && (it.k === 'P' || it.k === 'C')) it.d = CUR.d;
      if (CUR.w) it.w = CUR.w;
      if (CUR.e) it.e = CUR.e; if (CUR.bk) it.bk = CUR.bk;
      sp.items.push(it); total++;
    }
    /* kiểu nét: ByLayer → của layer (đối tượng trong block nằm trên layer 0 thì theo layer của block chèn), ByBlock → của block chèn */
    function ltOf(e, lyr, st) {
      var lt = safe(function () { return e.lineType; }), nm = lt && String(lt.name || '');
      if (!lt || /^bylayer$/i.test(nm)) { var L = (st.insLayer && lyr && lyr.name === '0') ? st.insLayer : lyr; lt = safe(function () { return L && L.lineType; }); nm = lt && String(lt.name || ''); }
      if (lt && /^byblock$/i.test(nm)) return st.blockLt || null;
      if (!lt || /^continuous$/i.test(nm)) return null;
      return lt;
    }
    function lwOf(e, lyr, st) {
      var v = safe(function () { return e.lineWeight; });
      if (v === -1 || v === null || v === undefined) { var L = (st.insLayer && lyr && lyr.name === '0') ? st.insLayer : lyr; v = safe(function () { return L && L.lineWeight; }); }
      if (v === -2) v = st.blockLw || 0;
      return v > 0 && v < 250 ? v : 0;
    }
    function dashFor(lt, k) {
      if (!lt) return null;
      var key = (lt.handle || lt.name) + '|' + k.toPrecision(6), d = dashCache.get(key); if (d !== undefined) return d;
      var segs = safe(function () { return lt.segments; }) || [], a = [], any = false;
      for (var i = 0; i < segs.length; i++) { var L = +segs[i].length; if (!fin(L)) continue; a.push(Math.abs(L) * k); if (L !== 0) any = true; }
      d = (a.length >= 2 && any) ? a : null; dashCache.set(key, d); return d;
    }
    function stroke(sp, l, c, pts, closed, extra) {
      if (!okPts(pts) || pts.length < 4) return;
      var it = { k: 'P', l: l, c: c, p: pts, b: bboxOf(pts) };
      if (closed) it.z = 1;
      if (extra) {
        if (extra.tv) it.tv = extra.tv; if (extra.cs && extra.cs.length) it.cs = extra.cs;
        if (extra.len !== undefined && extra.m && isSim(extra.m)) {      // chiều dài / diện tích chính xác của đa tuyến có cung
          var s2 = extra.m[0] * extra.m[0] + extra.m[1] * extra.m[1];
          it.L = extra.len * Math.sqrt(s2); if (extra.ar !== undefined) it.A = extra.ar * s2;
        }
      }
      push(sp, it);
    }
    function fill(sp, l, c, rings, alpha) {
      var rs = [], all = [];
      for (var i = 0; i < rings.length; i++) if (rings[i].length >= 6 && okPts(rings[i])) { rs.push(rings[i]); all = all.concat(rings[i]); }
      if (!rs.length) return;
      push(sp, { k: 'F', l: l, c: c, ps: rs, a: alpha, b: bboxOf(all) });
    }
    function text(sp, l, c, m, x, y, h, rot, str, ha, va, wf, wrapW) {
      if (!str || !(h > 0)) return;
      var p = ap(m, x, y), sx = Math.sqrt(m[0] * m[0] + m[1] * m[1]), sy = Math.sqrt(m[2] * m[2] + m[3] * m[3]);
      var H = h * sy, R = (rot || 0) + Math.atan2(m[1], m[0]);
      if (!(H > 0) || !fin(p[0]) || !fin(p[1])) return;
      var lines = str.split('\n'), mx = 0;
      for (var i = 0; i < lines.length; i++) if (lines[i].length > mx) mx = lines[i].length;
      var W = wrapW ? wrapW * sx : 0;
      var rad = Math.max(W || mx * H * 0.7, lines.length * H * 1.7) + H;
      var it = { k: 'T', l: l, c: c, x: p[0], y: p[1], h: H, r: R, s: str, ha: ha || 0, va: va || 0, b: [p[0] - rad, p[1] - rad, p[0] + rad, p[1] + rad] };
      var w = (wf || 1) * (sy ? sx / sy : 1); if (Math.abs(w - 1) > 0.01) it.wf = w;
      if (W > 0) it.w = W;
      push(sp, it);
    }
    function arc(sp, l, c, m, cx, cy, r, a0, a1, full) {
      if (!(r > 0) || !fin(cx) || !fin(cy)) return;
      if (isSim(m)) {
        var p = ap(m, cx, cy), s = Math.sqrt(m[0] * m[0] + m[1] * m[1]), R = r * s;
        var det = m[0] * m[3] - m[1] * m[2], rot = Math.atan2(m[1], m[0]);
        var it = { k: 'C', l: l, c: c, x: p[0], y: p[1], r: R };
        if (!full) {
          var A0, A1;
          if (det >= 0) { A0 = a0 + rot; A1 = a1 + rot; }
          else { A0 = rot - a1; A1 = rot - a0; }            // phản chiếu: đổi chiều quét
          A0 = ((A0 % TAU) + TAU) % TAU; A1 = ((A1 % TAU) + TAU) % TAU;
          if (A1 <= A0) A1 += TAU;
          it.a0 = A0; it.a1 = A1;
          var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
          var cand = [A0, A1];
          for (var q = Math.ceil(A0 / (Math.PI / 2)); q * Math.PI / 2 < A1; q++) cand.push(q * Math.PI / 2);
          for (var i = 0; i < cand.length; i++) {
            var px = p[0] + R * Math.cos(cand[i]), py = p[1] + R * Math.sin(cand[i]);
            if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py;
          }
          it.b = [x0, y0, x1, y1];
        } else it.b = [p[0] - R, p[1] - R, p[0] + R, p[1] + R];
        push(sp, it);
      } else {
        var pts = [];
        if (full) arcPts(cx, cy, r, 0, TAU, pts, false); else arcPts(cx, cy, r, a0, a1 <= a0 ? a1 + TAU : a1, pts, false);
        var c2 = ap(m, cx, cy);
        stroke(sp, l, c, xf(m, pts), !!full, { tv: full ? [] : [0, pts.length / 2 - 1], cs: c2 });
      }
    }
    function arrow(sp, l, c, tipx, tipy, fromx, fromy, size) {
      var dx = fromx - tipx, dy = fromy - tipy, d = Math.sqrt(dx * dx + dy * dy);
      if (!(d > 0) || !(size > 0)) return;
      dx /= d; dy /= d; var w = size / 6;
      fill(sp, l, c, [[tipx, tipy, tipx + dx * size - dy * w, tipy + dy * size + dx * w, tipx + dx * size + dy * w, tipy + dy * size - dx * w]], 1);
    }

    function one(e, sp, st) {
      if (!e || e.isInvisible) return;
      var m = st.m, lyr = e.layer, l, c;
      { var lt0 = ltOf(e, lyr, st), k0 = (+e.lineTypeScale || 1) * LTS * Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2]));
        CUR.d = lt0 ? dashFor(lt0, k0) : null; CUR.w = lwOf(e, lyr, st); CUR.e = String(e.objectName || (e.constructor && e.constructor.name) || ''); CUR.bk = st.blk || ''; }
      if (st.insLayer && lyr && lyr.name === '0') l = layerOf(st.insLayer); else l = layerOf(lyr);
      var col = e.color;
      if (!col || col.isByLayer) c = layers[l] ? layers[l].c : -1;
      else if (col.isByBlock) c = st.blockColor;
      else c = colorOf(col);

      if (is(e, 'Line')) {
        var a = ap(m, e.startPoint.x, e.startPoint.y), b = ap(m, e.endPoint.x, e.endPoint.y);
        stroke(sp, l, c, [a[0], a[1], b[0], b[1]]);
      } else if (is(e, 'Arc')) {
        arc(sp, l, c, withOcs(m, e.normal), e.center.x, e.center.y, e.radius, e.startAngle, e.endAngle, false);
      } else if (is(e, 'Circle')) {
        arc(sp, l, c, withOcs(m, e.normal), e.center.x, e.center.y, e.radius, 0, TAU, true);
      } else if (is(e, 'LwPolyline')) {
        var vs = [], V = e.vertices;
        for (var i = 0; i < V.length; i++) vs.push([V[i].location.x, V[i].location.y, V[i].bulge]);
        var bp = bulgePath(vs, e.isClosed); if (!bp) return;
        var mm = withOcs(m, e.normal);
        stroke(sp, l, c, xf(mm, bp.p), e.isClosed, { tv: bp.tv, cs: xf(mm, bp.cs), len: bp.len, ar: bp.ar, m: mm });
      } else if (is(e, 'PolyfaceMesh') || is(e, 'PolygonMesh')) {
        skip(e);
      } else if (is(e, 'Polyline')) {
        var vs2 = [], is3 = is(e, 'Polyline3D');
        for (var v of e.vertices) { if (v && v.location) vs2.push([v.location.x, v.location.y, is3 ? 0 : v.bulge]); }
        var bp2 = bulgePath(vs2, e.isClosed); if (!bp2) return;
        var m2 = is3 ? m : withOcs(m, e.normal);
        stroke(sp, l, c, xf(m2, bp2.p), e.isClosed, { tv: bp2.tv, cs: xf(m2, bp2.cs), len: bp2.len, ar: bp2.ar, m: m2 });
      } else if (is(e, 'Ellipse')) {
        var M = e.majorAxisEndPoint, ratio = e.radiusRatio, nz = e.normal && e.normal.z < 0 ? -1 : 1;
        var mx = -M.y * ratio * nz, my = M.x * ratio * nz;
        var t0 = e.startParameter || 0, t1 = e.endParameter; if (!fin(t1) || t1 <= t0) t1 = (fin(t1) ? t1 : 0) + TAU;
        var fullE = Math.abs(t1 - t0 - TAU) < 1e-9, n = Math.max(8, Math.ceil((t1 - t0) / TAU * 128)), pe = [];
        for (var k = 0; k <= n; k++) { var t = t0 + (t1 - t0) * k / n; pe.push(e.center.x + M.x * Math.cos(t) + mx * Math.sin(t), e.center.y + M.y * Math.cos(t) + my * Math.sin(t)); }
        stroke(sp, l, c, xf(m, pe), fullE, { tv: fullE ? [] : [0, n], cs: ap(m, e.center.x, e.center.y) });
      } else if (is(e, 'Spline')) {
        var pts = null;
        try {
          var nn = Math.min(400, Math.max(32, ((e.controlPoints && e.controlPoints.length) || 4) * 8));
          var r = e.tryPolygonalVertexes ? e.tryPolygonalVertexes(nn) : null;
          var arr = r && r.success ? r.points : null;
          if (arr && arr.length > 1) { pts = []; for (var j = 0; j < arr.length; j++) pts.push(arr[j].x, arr[j].y); }
        } catch (er) { pts = null; }
        if (!pts || !okPts(pts)) {
          var src = (e.fitPoints && e.fitPoints.length > 1) ? e.fitPoints : e.controlPoints; pts = [];
          for (var j2 = 0; j2 < src.length; j2++) pts.push(src[j2].x, src[j2].y);
        }
        stroke(sp, l, c, xf(m, pts), false, { tv: [0, pts.length / 2 - 1] });
      } else if (is(e, 'MText')) {
        var mst = safe(function () { return e.style; }), s = fixText(mtextLines(e.value, styleFont(mst)), null);
        var apt = e.attachmentPoint | 0; if (apt < 1 || apt > 9) apt = 1;
        text(sp, l, c, m, e.insertPoint.x, e.insertPoint.y, e.height, e.rotation, s, (apt - 1) % 3, 3 - Math.floor((apt - 1) / 3), 1, e.rectangleWidth > 0 ? e.rectangleWidth : 0);
      } else if (is(e, 'TextEntity')) {
        if (st.depth > 0 && is(e, 'AttributeDefinition')) return;
        var ha = e.horizontalAlignment | 0, va = e.verticalAlignment | 0, pt = e.insertPoint, H = 0;
        if (ha === 4) { H = 1; va = 2; } else if (ha === 1 || ha === 2) H = ha; else if (ha === 3 || ha === 5) { H = 0; }
        if ((H !== 0 || va !== 0) && e.alignmentPoint && (e.alignmentPoint.x !== 0 || e.alignmentPoint.y !== 0)) pt = e.alignmentPoint;
        var st2 = safe(function () { return e.style; });
        var wf = e.widthFactor > 0 ? e.widthFactor : 1;
        text(sp, l, c, withOcs(m, e.normal), pt.x, pt.y, e.height, e.rotation, fixText(e.value, st2), H, va, wf, 0);
      } else if (is(e, 'Dimension')) {
        var blk = safe(function () { return e.block; });
        if (blk && blk.entities) walk(blk.entities, sp, { m: m, insLayer: lyr, blockColor: c, depth: st.depth + 1, seen: st.seen });
        else {
          var tx = e.text; if (!tx || tx === '<>') tx = safe(function () { return e.getMeasurementText(); }) || '';
          var hh = safe(function () { var s2 = e.style; return s2.textHeight * (s2.scaleFactor || 1); }) || 2.5;
          if (tx && e.textMiddlePoint) text(sp, l, c, m, e.textMiddlePoint.x, e.textMiddlePoint.y, hh, e.textRotation || 0, fixText(mtextLines(tx)), 1, 2, 1, 0);
        }
      } else if (is(e, 'Insert')) {
        insert(e, sp, st, l, c);
      } else if (is(e, 'Hatch')) {
        hatch(e, sp, withOcs(m, e.normal), l, c);
      } else if (is(e, 'Solid')) {
        var ms = withOcs(m, e.normal), q = [e.firstCorner, e.secondCorner, e.fourthCorner, e.thirdCorner], ps = [];
        for (var qi = 0; qi < 4; qi++) { var qq = ap(ms, q[qi].x, q[qi].y); ps.push(qq[0], qq[1]); }
        fill(sp, l, c, [ps], 1);
      } else if (is(e, 'Face3D')) {
        var f = [e.firstCorner, e.secondCorner, e.thirdCorner, e.fourthCorner], pf = [];
        for (var fi = 0; fi < 4; fi++) { var ff = ap(m, f[fi].x, f[fi].y); pf.push(ff[0], ff[1]); }
        stroke(sp, l, c, pf, true);
      } else if (is(e, 'Leader')) {
        var lv = e.vertices, pl = [];
        for (var li = 0; li < lv.length; li++) { var lp = ap(m, lv[li].x, lv[li].y); pl.push(lp[0], lp[1]); }
        stroke(sp, l, c, pl);
        if (e.arrowHeadEnabled !== false && pl.length >= 4) {
          var asz = safe(function () { var s3 = e.style; return s3.arrowSize * (s3.scaleFactor || 1); });
          if (asz > 0) arrow(sp, l, c, pl[0], pl[1], pl[2], pl[3], asz * Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2])));
        }
      } else if (is(e, 'MultiLeader')) {
        mleader(e, sp, m, l, c);
      } else if (is(e, 'MLine')) {
        var mv = e.vertices, pm = [];
        for (var mi = 0; mi < mv.length; mi++) { var mp = ap(m, mv[mi].position.x, mv[mi].position.y); pm.push(mp[0], mp[1]); }
        stroke(sp, l, c, pm);
      } else if (is(e, 'Point')) {
        var pp = ap(m, e.location.x, e.location.y);
        push(sp, { k: 'D', l: l, c: c, x: pp[0], y: pp[1], b: [pp[0], pp[1], pp[0], pp[1]] });
      } else if (is(e, 'Viewport')) {
        if (st.depth === 0 && sp.paper) {
          var id = safe(function () { return e.id; });
          if (id !== 1 && e.width > 0 && e.height > 0 && e.viewHeight > 0)
            sp.vps.push({ x: e.center.x, y: e.center.y, w: e.width, h: e.height, vx: e.viewCenter.x, vy: e.viewCenter.y, vh: e.viewHeight,
              tw: e.twistAngle || 0, tx: (e.viewTarget && e.viewTarget.x) || 0, ty: (e.viewTarget && e.viewTarget.y) || 0 });
        }
      } else if (is(e, 'Wipeout') || is(e, 'RasterImage')) {
        var ip = e.insertPoint, uv = e.uVector, vv = e.vVector, sz = e.size || { x: 1, y: 1 }, cb = safe(function () { return e.clipBoundaryVertices; }) || [];
        var W2 = +sz.x || 1, H2 = +sz.y || 1, P2 = function (px, py) { var X = ip.x + uv.x * (px + 0.5) + vv.x * (H2 - (py + 0.5)), Y = ip.y + uv.y * (px + 0.5) + vv.y * (H2 - (py + 0.5)); return ap(m, X, Y); };
        var ring = [];
        if (cb.length === 2) { var a = cb[0], b = cb[1]; [[a.x, a.y], [b.x, a.y], [b.x, b.y], [a.x, b.y]].forEach(function (q) { var r2 = P2(q[0], q[1]); ring.push(r2[0], r2[1]); }); }
        else if (cb.length > 2) cb.forEach(function (q) { var r2 = P2(q.x, q.y); ring.push(r2[0], r2[1]); });
        else [[-0.5, -0.5], [W2 - 0.5, -0.5], [W2 - 0.5, H2 - 0.5], [-0.5, H2 - 0.5]].forEach(function (q) { var r2 = P2(q[0], q[1]); ring.push(r2[0], r2[1]); });
        if (!okPts(ring) || ring.length < 6) return;
        if (!ip || (!ip.x && !ip.y && uv && uv.x === 1 && !uv.y && vv && !vv.x && vv.y === 1)) { part(is(e, 'Wipeout') ? 'WIPEOUT' : 'IMAGE'); return; }   // trình đọc chưa lấy được vị trí → bỏ, không che nhầm ở gốc toạ độ
        if (is(e, 'Wipeout')) push(sp, { k: 'W', l: l, c: -2, ps: [ring], b: bboxOf(ring) });
        else {   // ảnh chèn: tệp ảnh nằm ngoài bản vẽ → vẽ khung + tên tệp
          stroke(sp, l, c, ring, true); part('IMAGE');
          var fnm = String(safe(function () { return e.definition.fileName; }) || '').split(/[\\/]/).pop() || 'IMAGE', bb2 = bboxOf(ring);
          text(sp, l, c, ID0, (bb2[0] + bb2[2]) / 2, (bb2[1] + bb2[3]) / 2, Math.max(1e-9, (bb2[3] - bb2[1]) * 0.06), 0, '[' + fnm + ']', 1, 2, 1, 0);
        }
      } else if (is(e, 'Ole2Frame')) {
        var ul = e.upperLeftCorner, lr = e.lowerRightCorner;
        if (ul && lr) { var q1 = ap(m, ul.x, ul.y), q2 = ap(m, lr.x, ul.y), q3 = ap(m, lr.x, lr.y), q4 = ap(m, ul.x, lr.y), rg = [q1[0], q1[1], q2[0], q2[1], q3[0], q3[1], q4[0], q4[1]];
          stroke(sp, l, c, rg, true); var b3 = bboxOf(rg);
          text(sp, l, c, ID0, (b3[0] + b3[2]) / 2, (b3[1] + b3[3]) / 2, Math.max(1e-9, (b3[3] - b3[1]) * 0.08), 0, '[OLE ' + String(safe(function () { return e.sourceApplication; }) || '').slice(0, 30) + ']', 1, 2, 1, 0); }
        part('OLE');
      } else if (is(e, 'XLine') || is(e, 'Ray')) {
        var p0 = is(e, 'XLine') ? e.firstPoint : e.startPoint, dv = e.direction;
        if (p0 && dv) { var a2 = ap(m, p0.x, p0.y), b2 = ap(m, p0.x + dv.x, p0.y + dv.y); sp.xl.push({ l: l, c: c, d: CUR.d, w: CUR.w, e: CUR.e, x: a2[0], y: a2[1], dx: b2[0] - a2[0], dy: b2[1] - a2[1], ray: is(e, 'Ray') }); }
      } else if (is(e, 'Tolerance')) {
        tolerance(e, sp, m, l, c);
      } else skip(e);
    }
    var ID0 = [1, 0, 0, 1, 0, 0];
    /* Khung dung sai hình học: các ô (%%v) đóng khung, ký hiệu GDT ({\Fgdt;x}) đổi sang ký tự Unicode gần đúng */
    var GDT = { a: '∠', b: '⊥', c: '⏥', d: '⌓', e: '○', f: '∥', g: '⌭', h: '↗', i: '⌯', j: '⌖', k: '⌒', l: 'Ⓛ', m: 'Ⓜ', n: 'Ø', p: 'Ⓟ', r: '◎', s: 'Ⓢ', t: '⌰', u: '⏤' };
    function tolerance(e, sp, m, l, c) {
      var raw = String(e.text || ''), ip = e.insertionPoint; if (!ip || !raw) return;
      var h = safe(function () { var s2 = e.style; return (s2.textHeight || 2.5) * (s2.scaleFactor || 1); }) || 2.5;
      var dv = e.direction || { x: 1, y: 0 }, ang = Math.atan2(dv.y || 0, dv.x || 1), ca = Math.cos(ang), sa = Math.sin(ang);
      var rows = raw.split(/\^J|\n/);
      for (var r = 0; r < rows.length; r++) {
        var cells = rows[r].split(/%%v/i), x = 0, y0 = -r * 2 * h;
        for (var q = 0; q < cells.length; q++) {
          var t = cells[q].replace(/\{\\F[^;]*;([a-z])\}/gi, function (_, k) { return GDT[k.toLowerCase()] || k; }).replace(/\\F[^;]*;/gi, '').replace(/[{}]/g, '');
          t = fixText(t, null); if (!t && q > 0) continue;
          var cw = Math.max(1.6, t.length * 0.9 + 0.8) * h, P = function (u, v) { return ap(m, ip.x + u * ca - v * sa, ip.y + u * sa + v * ca); };
          var a = P(x, y0 + h), b = P(x + cw, y0 + h), cc = P(x + cw, y0 - h), d = P(x, y0 - h);
          stroke(sp, l, c, [a[0], a[1], b[0], b[1], cc[0], cc[1], d[0], d[1]], true);
          if (t) text(sp, l, c, m, ip.x + (x + cw / 2) * ca - y0 * sa, ip.y + (x + cw / 2) * sa + y0 * ca, h, ang, t, 1, 2, 1, 0);
          x += cw;
        }
      }
    }
    function safe(fn) { try { return fn(); } catch (e) { return null; } }

    function insert(e, sp, st, l, c) {
      var br = e.block, bname = fixEnc(String((br && br.name) || ''));
      var xr = br && (safe(function () { return (br.flags & 4) || (br.blockEntity && (br.blockEntity.flags & 4)); }) || safe(function () { return br.isUnloaded; }));
      if (xr) { if (xrefs.indexOf(bname) < 0) xrefs.push(bname); part('XREF'); return; }
      if (!br || !br.entities) return;
      if (st.depth === 0 && bname) { var bb = blocks[bname] || (blocks[bname] = { n: 0, nested: 0, sp: {} }); bb.n++; bb.sp[sp.name] = (bb.sp[sp.name] || 0) + 1; }
      else if (bname && blocks[bname]) blocks[bname].nested++;
      else if (bname) blocks[bname] = { n: 0, nested: 1, sp: {} };
      if (st.depth === 0) { try {   // khung tên: block chèn có nhiều thuộc tính
        var at = []; for (var ae of (e.attributes || [])) { var tg = String(ae.tag || ''), vv = fixText(String(ae.value || ''), safe(function () { return ae.style; })); if (tg) at.push([tg, vv]); }
        if (at.length >= 3) titles.push({ sp: sp.name, block: bname, attrs: at });
      } catch (er0) {} }
      var ltB = ltOf(e, e.layer, st), lwB = lwOf(e, e.layer, st);
      if (st.depth >= MAX_DEPTH || st.seen.indexOf(br) >= 0) return;
      var bx = 0, by = 0;
      try { var bp = br.blockEntity && br.blockEntity.basePoint; if (bp) { bx = bp.x || 0; by = bp.y || 0; } } catch (er) {}
      var sx = fin(e.xScale) && e.xScale !== 0 ? e.xScale : 1, sy = fin(e.yScale) && e.yScale !== 0 ? e.yScale : 1;
      var rot = e.rotation || 0, cs = Math.cos(rot), sn = Math.sin(rot);
      var base = withOcs(st.m, e.normal);
      var rows = Math.max(1, e.rowCount | 0), cols = Math.max(1, e.columnCount | 0);
      if (rows * cols > 10000) { rows = 1; cols = 1; }
      var seen = st.seen.concat([br]);
      if (st.depth === 0) { var ip0 = ap(base, e.insertPoint.x, e.insertPoint.y); push(sp, { k: 'N', l: l, c: c, x: ip0[0], y: ip0[1], b: [ip0[0], ip0[1], ip0[0], ip0[1]], bn: bname }); }   // điểm chèn: bắt điểm "Điểm chèn", không vẽ
      for (var r = 0; r < rows; r++) for (var q = 0; q < cols; q++) {
        var ox = q * (e.columnSpacing || 0), oy = r * (e.rowSpacing || 0);
        var ix = e.insertPoint.x + ox * cs - oy * sn, iy = e.insertPoint.y + ox * sn + oy * cs;
        var loc = [cs * sx, sn * sx, -sn * sy, cs * sy, ix - (cs * sx * bx - sn * sy * by), iy - (sn * sx * bx + cs * sy * by)];
        walk(br.entities, sp, { m: mul(base, loc), insLayer: e.layer, blockColor: c, depth: st.depth + 1, seen: seen, blockLt: ltB, blockLw: lwB, blk: st.blk || bname });
      }
      try { if (e.attributes) walk(e.attributes, sp, { m: st.m, insLayer: st.insLayer, blockColor: c, depth: 0, seen: seen }); } catch (er2) {}
    }

    function hatch(e, sp, m, l, c) {
      var rings = [];
      var paths = e.paths || [];
      for (var i = 0; i < paths.length; i++) {
        var ed = paths[i].edges || [], pts = [];
        for (var j = 0; j < ed.length; j++) {
          var g1 = ed[j];
          try {
            if (g1.vertices && g1.start === undefined) {             // biên dạng đa tuyến: z = bulge
              var vs = []; for (var k = 0; k < g1.vertices.length; k++) vs.push([g1.vertices[k].x, g1.vertices[k].y, g1.vertices[k].z || 0]);
              var bp = bulgePath(vs, g1.isClosed !== false); if (bp) pts = pts.concat(bp.p);
            } else if (g1.start && g1.end) { pts.push(g1.start.x, g1.start.y, g1.end.x, g1.end.y); }
            else if (g1.radius !== undefined && g1.center) {
              var a0 = g1.startAngle, a1 = g1.endAngle;
              if (g1.counterClockWise === false) { a0 = -g1.startAngle; a1 = -g1.endAngle; if (a1 >= a0) a1 -= TAU; }
              else if (a1 <= a0) a1 += TAU;
              arcPts(g1.center.x, g1.center.y, g1.radius, a0, a1, pts, false);
            } else if (g1.polygonalVertexes) {
              var pv = g1.polygonalVertexes(48); for (var q = 0; q < pv.length; q++) pts.push(pv[q].x, pv[q].y);
            } else if (g1.controlPoints) { for (var q2 = 0; q2 < g1.controlPoints.length; q2++) pts.push(g1.controlPoints[q2].x, g1.controlPoints[q2].y); }
          } catch (er) {}
        }
        if (pts.length >= 6) rings.push(pts);
      }
      if (e.isSolid) { fill(sp, l, c, rings.map(function (r) { return xf(m, r); }), 1); return; }
      var segs = hatchLines(e, rings);
      if (segs && segs.length >= 4) { var w = xf(m, segs); push(sp, { k: 'H', l: l, c: c, s: w, b: bboxOf(w) }); }
      else fill(sp, l, c, rings.map(function (r) { return xf(m, r); }), 0.16);   // mẫu quá dày / không đọc được mẫu → tô mờ như cũ
    }
    /* Đường gạch mặt cắt: mỗi họ đường (góc, điểm gốc, bước, nét đứt) cắt với biên (chẵn–lẻ). Mẫu không có trong tệp → bảng mẫu thông dụng. */
    var BUILTIN = {   // [góc°, gốc x, gốc y, dịch x, dịch y, nét…]  (đơn vị mẫu, trước khi nhân tỉ lệ)
      ANSI31: [[45, 0, 0, 0, 3.175]], ANSI32: [[45, 0, 0, 0, 9.525], [45, 4.49, 0, 0, 9.525]], ANSI33: [[45, 0, 0, 0, 6.35], [45, 4.49, 0, 0, 6.35, 3.175, -1.5875]],
      ANSI34: [[45, 0, 0, 0, 19.05], [45, 4.49, 0, 0, 19.05], [45, 8.98, 0, 0, 19.05], [45, 13.47, 0, 0, 19.05]], ANSI35: [[45, 0, 0, 0, 6.35], [45, 4.49, 0, 0, 6.35, 7.9375, -1.5875, 0, -1.5875]],
      ANSI36: [[45, 0, 0, 5.55625, 3.175, 7.9375, -1.5875, 0, -1.5875]], ANSI37: [[45, 0, 0, 0, 3.175], [135, 0, 0, 0, 3.175]], ANSI38: [[45, 0, 0, 0, 3.175], [135, 0, 0, 6.35, 3.175, 7.9375, -4.7625]],
      NET: [[0, 0, 0, 0, 3.175], [90, 0, 0, 0, 3.175]], LINE: [[0, 0, 0, 0, 3.175]], DOTS: [[0, 0, 0, 0.79375, 1.5875, 0, -1.5875]], STEEL: [[45, 0, 0, 0, 3.175], [45, 0, 1.5875, 0, 3.175]],
      CROSS: [[0, 0, 0, 0, 6.35, 3.175, -3.175], [90, 1.5875, -1.5875, 0, 6.35, 3.175, -3.175]], BRICK: [[0, 0, 0, 0, 6.35], [90, 0, 0, 6.35, 6.35, 6.35, -6.35]],
      'AR-CONC': [[50, 0, 0, 4.12, -5.89, 0.75, -8.25], [355, 0, 0, -2.2, 7.43, 0.6, -7.27], [100.45, 0.6, -0.05, 5.89, 4.12, 0.64, -9.0]],
      'AR-SAND': [[37.5, 0, 0, 1.12, 1.6, 0, -1.7, 0, -1.3], [7.5, 0, 0, 2.39, 1.73, 0, -1.6, 0, -2.1]], EARTH: [[0, 0, 0, 6.35, 6.35, 6.35, -6.35], [90, 0.5, 0.5, 6.35, 6.35, 6.35, -6.35]]
    };
    function hatchLines(e, rings) {
      if (!rings.length) return null;
      var fam = [], lines = safe(function () { return e.pattern && e.pattern.lines; }) || [];
      for (var i = 0; i < lines.length; i++) {
        var pl = lines[i], an = +pl.angle || 0; if (Math.abs(an) > TAU + 0.01) an = an * Math.PI / 180;
        var bp = pl.basePoint || { x: 0, y: 0 }, of = pl.offset || { x: 0, y: 0 };
        fam.push({ a: an, bx: +bp.x || 0, by: +bp.y || 0, ox: +of.x || 0, oy: +of.y || 0, d: (pl.dashLengths || []).map(Number).filter(fin) });
      }
      if (!fam.length) {
        var nm = String(safe(function () { return e.pattern.name; }) || '').toUpperCase(), B = BUILTIN[nm] || BUILTIN.ANSI31;
        var sc = +e.patternScale || 1, ang = +e.patternAngle || 0; if (Math.abs(ang) > TAU + 0.01) ang = ang * Math.PI / 180;
        var ca = Math.cos(ang), sa = Math.sin(ang);
        for (var j = 0; j < B.length; j++) {
          var f = B[j], a0 = f[0] * Math.PI / 180, c0 = Math.cos(a0), s0 = Math.sin(a0);
          var ox = f[3] * c0 - f[4] * s0, oy = f[3] * s0 + f[4] * c0;   // dịch (theo hệ của đường) → hệ mẫu
          fam.push({ a: a0 + ang, bx: (f[1] * ca - f[2] * sa) * sc, by: (f[1] * sa + f[2] * ca) * sc, ox: (ox * ca - oy * sa) * sc, oy: (ox * sa + oy * ca) * sc, d: f.slice(5).map(function (v) { return v * sc; }) });
        }
      }
      var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, E = [];
      rings.forEach(function (r) { for (var q = 0; q < r.length; q += 2) { var a = r[q], b = r[q + 1]; if (a < x0) x0 = a; if (a > x1) x1 = a; if (b < y0) y0 = b; if (b > y1) y1 = b; var n2 = (q + 2) % r.length; E.push(a, b, r[n2], r[n2 + 1]); } });
      var out = [], LIM = 60000;
      for (var fi = 0; fi < fam.length; fi++) {
        var F = fam[fi], dx = Math.cos(F.a), dy = Math.sin(F.a), nx = -dy, ny = dx, sp2 = F.ox * nx + F.oy * ny, sh = F.ox * dx + F.oy * dy;
        if (!(Math.abs(sp2) > 1e-9)) continue;
        var cs = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], pm = Infinity, pM = -Infinity;
        cs.forEach(function (p) { var v = (p[0] - F.bx) * nx + (p[1] - F.by) * ny; if (v < pm) pm = v; if (v > pM) pM = v; });
        var k0 = Math.floor(Math.min(pm / sp2, pM / sp2)), k1 = Math.ceil(Math.max(pm / sp2, pM / sp2));
        if (k1 - k0 > 4000) return null;
        var dl = F.d, PL = 0; for (var z = 0; z < dl.length; z++) PL += Math.abs(dl[z]);
        for (var k = k0; k <= k1; k++) {
          var px = F.bx + k * F.ox, py = F.by + k * F.oy, us = [];
          for (var t = 0; t < E.length; t += 4) {
            var fa = (E[t] - px) * nx + (E[t + 1] - py) * ny, fb = (E[t + 2] - px) * nx + (E[t + 3] - py) * ny;
            if ((fa > 0) === (fb > 0)) continue;
            var tt = fa / (fa - fb), ix = E[t] + tt * (E[t + 2] - E[t]), iy = E[t + 1] + tt * (E[t + 3] - E[t + 1]);
            us.push((ix - px) * dx + (iy - py) * dy);
          }
          us.sort(function (a, b) { return a - b; });
          for (var u = 0; u + 1 < us.length; u += 2) {
            var ua = us[u], ub = us[u + 1];
            if (!PL) { out.push(px + dx * ua, py + dy * ua, px + dx * ub, py + dy * ub); }
            else {
              var pos = Math.floor((ua - k * sh * 0) / PL) * PL, guard = 0;
              while (pos < ub && guard++ < 2000) {
                for (var z2 = 0; z2 < dl.length && pos < ub; z2++) {
                  var Ld = dl[z2], e1 = pos + Math.abs(Ld);
                  if (Ld >= 0) { var a1 = Math.max(pos, ua), b1 = Math.min(Ld === 0 ? pos + 1e-6 : e1, ub); if (b1 > a1 || (Ld === 0 && pos >= ua)) out.push(px + dx * a1, py + dy * a1, px + dx * Math.max(b1, a1 + 1e-6), py + dy * Math.max(b1, a1 + 1e-6)); }
                  pos = e1;
                }
              }
            }
            if (out.length > LIM * 4) return null;
          }
        }
      }
      return out;
    }

    function mleader(e, sp, m, l, c) {
      var cd = e.contextData; if (!cd) return;
      var roots = cd.leaderRoots || [], sc = Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2])), dirx = 1;
      for (var i = 0; i < roots.length; i++) {
        var rt = roots[i], cp = rt.connectionPoint;
        if (rt.direction && fin(rt.direction.x)) dirx = rt.direction.x;
        for (var j = 0; j < (rt.lines || []).length; j++) {
          var ln = rt.lines[j], pts = [];
          for (var k = 0; k < (ln.points || []).length; k++) { var p = ap(m, ln.points[k].x, ln.points[k].y); pts.push(p[0], p[1]); }
          if (cp) { var p2 = ap(m, cp.x, cp.y); pts.push(p2[0], p2[1]); }
          stroke(sp, l, c, pts);
          if (pts.length >= 4) arrow(sp, l, c, pts[0], pts[1], pts[2], pts[3], (ln.arrowheadSize || cd.arrowheadSize || 0) * sc);
        }
        if (cp && rt.direction && rt.landingDistance > 0) {
          var a = ap(m, cp.x, cp.y), b = ap(m, cp.x + rt.direction.x * rt.landingDistance, cp.y + rt.direction.y * rt.landingDistance);
          stroke(sp, l, c, [a[0], a[1], b[0], b[1]]);
        }
      }
      if (cd.hasTextContents !== false && cd.textLabel && cd.textLocation) {
        var tc = c; try { if (cd.textColor && !cd.textColor.isByBlock && !cd.textColor.isByLayer) tc = colorOf(cd.textColor); } catch (er) {}
        text(sp, l, tc, m, cd.textLocation.x, cd.textLocation.y, cd.textHeight, cd.textRotation || 0,
          fixText(mtextLines(cd.textLabel, styleFont(safe(function () { return cd.textStyle; }))), null), dirx < 0 ? 2 : 0, 3, 1, 0);
      }
      var bc = safe(function () { return cd.blockContent; });
      if (bc && bc.entities && cd.blockContentLocation) {
        var s = cd.blockContentScale || { x: 1, y: 1 }, r = cd.blockContentRotation || 0, cs = Math.cos(r), sn = Math.sin(r);
        var loc = [cs * (s.x || 1), sn * (s.x || 1), -sn * (s.y || 1), cs * (s.y || 1), cd.blockContentLocation.x, cd.blockContentLocation.y];
        walk(bc.entities, sp, { m: mul(m, loc), insLayer: e.layer, blockColor: c, depth: 1, seen: [bc] });
      }
    }

    function ext(sp) {
      var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, it = sp.items;
      for (var i = 0; i < it.length; i++) {
        var b = it[i].k === 'T' ? [it[i].x, it[i].y, it[i].x, it[i].y] : it[i].b;
        if (b[0] < x0) x0 = b[0]; if (b[1] < y0) y0 = b[1]; if (b[2] > x1) x1 = b[2]; if (b[3] > y1) y1 = b[3];
      }
      for (var j = 0; j < sp.vps.length; j++) {
        var v = sp.vps[j];
        x0 = Math.min(x0, v.x - v.w / 2); x1 = Math.max(x1, v.x + v.w / 2); y0 = Math.min(y0, v.y - v.h / 2); y1 = Math.max(y1, v.y + v.h / 2);
      }
      sp.ext = fin(x0) && fin(x1) ? [x0, y0, x1, y1] : [0, 0, 100, 100];
    }
    // Dời gốc về tâm hộp bao: canvas tính bằng số thực 32 bit, toạ độ lớn (bản vẽ theo toạ độ quốc gia) sẽ rung nét khi phóng to.
    // sp.off giữ độ dời để hiện lại toạ độ gốc của tệp.
    function recenter(sp) {
      var e = sp.ext, dx = (e[0] + e[2]) / 2, dy = (e[1] + e[3]) / 2, it = sp.items, i, j, k, a;
      sp.off = [dx, dy];
      if (Math.abs(dx) < 1e4 && Math.abs(dy) < 1e4) { sp.off = [0, 0]; return; }
      function sh(p) { for (var q = 0; q < p.length; q += 2) { p[q] -= dx; p[q + 1] -= dy; } }
      for (i = 0; i < it.length; i++) {
        a = it[i]; a.b = [a.b[0] - dx, a.b[1] - dy, a.b[2] - dx, a.b[3] - dy];
        if (a.p) sh(a.p); if (a.cs) sh(a.cs); if (a.s && a.k === 'H') sh(a.s);   // s: toạ độ ở mặt cắt (H), nội dung chữ ở T — không dời chữ
        if (a.ps) for (j = 0; j < a.ps.length; j++) sh(a.ps[j]);
        if (a.x !== undefined) { a.x -= dx; a.y -= dy; }
      }
      for (k = 0; k < sp.vps.length; k++) { sp.vps[k].x -= dx; sp.vps[k].y -= dy; }
      sp.ext = [e[0] - dx, e[1] - dy, e[2] - dx, e[3] - dy];
    }

    var ID = [1, 0, 0, 1, 0, 0], spaces = [];
    var model = new Space('Model'); model.paper = false;
    walk(doc.modelSpace && doc.modelSpace.entities, model, { m: ID, insLayer: null, blockColor: -1, depth: 0, seen: [] });
    ext(model); spaces.push(model);
    // Layout giấy: mọi block record có layout là paper space
    var papers = [];
    try {
      for (var br of doc.blockRecords) {
        if (br === doc.modelSpace) continue;
        var lo = safe(function () { return br.layout; });
        var isPaper = lo ? lo.isPaperSpace !== false : /^\*paper_space/i.test(br.name || '');
        if (!isPaper) continue;
        if (![...br.entities].length) continue;
        papers.push({ br: br, name: (lo && lo.name) || br.name, order: (lo && lo.tabOrder) || 999 });
      }
    } catch (er) {}
    papers.sort(function (a, b) { return a.order - b.order; });
    for (var pi = 0; pi < papers.length && !truncated; pi++) {
      var sp = new Space(String(papers[pi].name)); sp.paper = true;
      walk(papers[pi].br.entities, sp, { m: ID, insLayer: null, blockColor: -1, depth: 0, seen: [] });
      ext(sp); if (sp.items.length || sp.vps.length) spaces.push(sp);
    }
    spaces.forEach(function (sp3) {   // XLINE / RAY: kéo dài ra 3 lần khung bản vẽ (không tính vào khung)
      var e3 = sp3.ext, cx = (e3[0] + e3[2]) / 2, cy = (e3[1] + e3[3]) / 2, R3 = 1.5 * Math.max(e3[2] - e3[0], e3[3] - e3[1], 1);
      sp3.xl.forEach(function (x) {
        var L = Math.sqrt(x.dx * x.dx + x.dy * x.dy); if (!(L > 0)) return; var ux = x.dx / L, uy = x.dy / L, t0 = (cx - x.x) * ux + (cy - x.y) * uy;
        var ta = x.ray ? 0 : t0 - 2 * R3, tb = t0 + 2 * R3; if (x.ray && tb <= 0) return;
        var pts = [x.x + ux * ta, x.y + uy * ta, x.x + ux * tb, x.y + uy * tb], it = { k: 'P', l: x.l, c: x.c, p: pts, b: bboxOf(pts), e: x.e };
        if (x.d) it.d = x.d; if (x.w) it.w = x.w; sp3.items.push(it); total++;
      });
      delete sp3.xl;
    });
    for (var si = 0; si < spaces.length; si++) recenter(spaces[si]);
    var iu = 0, ver = ''; try { iu = doc.header.insUnits | 0; ver = String(doc.header.versionString || doc.header.version || ''); } catch (er3) {}
    var un = UNIT_NAME[iu] || '', unitsNote = '';
    if ((iu === 1 || iu === 2) && guessMetric(doc)) { un = 'mm'; unitsNote = (UNIT_NAME[iu] || '') + '>mm'; }   // v3.33.1: tệp khai inch/feet nhưng thực chất vẽ bằng mm
    return { units: un, insUnits: iu, unitsNote: unitsNote, version: ver, layers: layers, spaces: spaces, skipped: skipped, partial: partial, xrefs: xrefs, blocks: blocks, titles: titles, truncated: truncated, total: total };
  }

  // Đọc bytes → CadDocument. Nhận dạng DWG theo chữ ký "AC10".
  function read(u8, A, onNote) {
    var isDwg = u8.length > 6 && u8[0] === 0x41 && u8[1] === 0x43 && u8[2] === 0x31 && u8[3] === 0x30;
    var note = function (s, ev) { if (onNote) try { onNote(ev && ev.message); } catch (e) {} };
    if (isDwg) {
      var ab = (u8.byteOffset === 0 && u8.byteLength === u8.buffer.byteLength) ? u8.buffer : u8.buffer.slice(u8.byteOffset, u8.byteOffset + u8.byteLength);
      return A.DwgReader.readFromStream(ab, note);
    }
    var doc = A.DxfReader.readFromStream(u8, note);
    try {   // v3.26: DXF AC1021+ là UTF-8 → ghi bảng mã mà bộ đọc đã dùng để đảo lại
      var head = new TextDecoder('latin1').decode(u8.subarray(0, Math.min(u8.length, 8192))), mv = /\$ACADVER\s*\r?\n\s*1\s*\r?\n\s*AC(\d{4})/.exec(head);
      if (mv && +mv[1] >= 1021) {
        var cp = String((doc.header && doc.header.codePage) || 'ANSI_1252'), mm = /(\d{3,4})/.exec(cp), lab = mm ? (+mm[1] >= 1250 && +mm[1] <= 1258 ? 'windows-' + mm[1] : mm[1] === '874' ? 'windows-874' : 'windows-1252') : 'windows-1252';
        doc.__enc = lab;
      }
    } catch (e) {}
    return doc;
  }
  function dwgVersion(u8) {
    if (u8.length < 6 || u8[0] !== 0x41 || u8[1] !== 0x43) return '';
    return String.fromCharCode(u8[0], u8[1], u8[2], u8[3], u8[4], u8[5]);
  }

  g.CadFlat = { flatten: flatten, read: read, dwgVersion: dwgVersion, mtextLines: mtextLines, tcvn3: tcvn3, vni: vni, fontConv: fontConv, fixEnc: fixEnc, encSetup: encSetup };
})(typeof self !== 'undefined' ? self : globalThis);
