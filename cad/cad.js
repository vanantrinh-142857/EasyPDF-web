// Easy PDF 3.20 — Trình xem bản vẽ CAD (DWG/DXF): vẽ Canvas 2D, layer, Model/Layout, đo có bắt điểm.
// Chạy trong <iframe> của Easy PDF (embed=1) hoặc mở riêng. Nói chuyện với trang mẹ qua postMessage cùng nguồn gốc:
//   khung → mẹ : easypdf-cad-ready | easypdf-cad-close | easypdf-cad-back-result{handled} | easypdf-cad-save-png{dataUrl,name}
//   mẹ → khung : easypdf-cad-open{file,name} | easypdf-cad-back
(function () {
  'use strict';
  var Q = new URLSearchParams(location.search), EMBED = Q.get('embed') === '1', VER = Q.get('v') || '327';
  // 8 ngôn ngữ như app chính: vi en id ko ja zh-CN fil hi (khung nhận mã qua ?lang=; chạy riêng thì theo ngôn ngữ trình duyệt)
  var LANGS8 = ['vi', 'en', 'id', 'ko', 'ja', 'zh-CN', 'fil', 'hi', 'pt'];
  var LANG = (function () {
    var c = Q.get('lang') || navigator.language || 'vi';
    if (LANGS8.indexOf(c) >= 0) return c;
    var l = String(c).toLowerCase(), p = l.slice(0, 2);
    if (/^zh/.test(l)) return 'zh-CN'; if (/^(fil|tl)/.test(l)) return 'fil';
    return LANGS8.indexOf(p) >= 0 ? p : 'en';
  })();
  var TAU = Math.PI * 2, $ = function (id) { return document.getElementById(id); };
  var EN = {
    'Tệp ghi đơn vị inch nhưng kích thước trong bản vẽ giống hệ mm — app dùng mm. Nếu sai, đổi ở Tuỳ chọn → Đơn vị gốc.': 'The file says inches, but the drawing dimensions look metric (mm) — the app uses mm. If wrong, change it in Options → Drawing unit.',
    'Bản vẽ CAD': 'CAD drawing', 'Đo': 'Measure', 'Layer': 'Layers', 'Đang đọc tệp…': 'Reading file…', 'Đang dựng nét vẽ…': 'Building geometry…',
    'Đang tải bộ đọc CAD…': 'Loading CAD reader…', 'Mở tệp DWG hoặc DXF': 'Open a DWG or DXF file', 'Chọn tệp': 'Choose file', 'Thử tệp khác': 'Try another file',
    'Không mở được bản vẽ': 'Could not open the drawing', 'Khoảng cách': 'Distance', 'Liên tiếp': 'Chain', 'Diện tích': 'Area', 'Góc': 'Angle', 'Bán kính': 'Radius', 'Đối tượng': 'Object',
    'Đầu mút': 'Endpoint', 'Trung điểm': 'Midpoint', 'Tâm': 'Center', 'Giao điểm': 'Intersect', 'Gần nhất': 'Nearest', 'Tự do': 'Free',
    'Chạm 2 điểm để đo · 2 ngón để di chuyển': 'Tap 2 points · two fingers to pan', 'Chạm các điểm liên tiếp, bấm Xong để kết thúc': 'Tap points in sequence, press Done to finish',
    'Chạm các đỉnh của vùng, bấm Xong để khép kín': 'Tap the region corners, press Done to close', 'Chạm 3 điểm: điểm thứ hai là đỉnh góc': 'Tap 3 points: the second is the vertex',
    'Chạm vào đường tròn hoặc cung': 'Tap a circle or an arc', 'Chạm vào một đối tượng để xem chiều dài': 'Tap an object to see its length',
    'Xong': 'Done', 'Đặt tỉ lệ': 'Set scale', 'Tất cả': 'All', 'Không': 'None', 'Tuỳ chọn': 'Options', 'Đơn vị bản vẽ': 'Drawing unit', 'Số lẻ': 'Decimals',
    'Hệ số tỉ lệ': 'Scale factor', 'Đặt lại': 'Reset', 'Nền': 'Background', 'Nền sáng': 'Light', 'Nền tối': 'Dark', 'Ảnh chụp': 'Snapshot', 'Lưu PNG': 'Save PNG',
    'Theo tệp': 'From file', 'không đơn vị': 'unitless', 'đv': 'u', 'Chiều dài thật của đoạn vừa đo': 'Real length of the segment just measured',
    'Không có đường tròn hay cung ở đây': 'No circle or arc here', 'Không có đối tượng ở đây': 'No object here', 'Chu vi': 'Perimeter', 'Chiều dài': 'Length', 'Tổng': 'Total',
    'đoạn cuối': 'last', 'Cung': 'Arc', 'đối tượng': 'objects', 'Không hiện được': 'Not shown', 'Bản vẽ quá lớn — chỉ hiện một phần': 'Drawing too large — partially shown',
    'Tệp DWG đời R13 trở về trước chưa được hỗ trợ. Hãy lưu lại ở định dạng AutoCAD 2000 trở lên hoặc DXF.': 'DWG files from R13 or older are not supported. Save as AutoCAD 2000 or newer, or as DXF.',
    'Đây không phải tệp DWG/DXF hợp lệ.': 'This is not a valid DWG/DXF file.', 'Bản vẽ không có đối tượng nào hiện được.': 'The drawing has no displayable objects.',
    'Tệp lớn': 'Large file', 'Trang chủ': 'Home', 'Đơn vị đo': 'Unit', 'Hiển thị số đo bằng': 'Show measurements in', 'Đơn vị gốc của bản vẽ': 'Drawing unit', 'Giữ nguyên (theo bản vẽ)': 'Same as drawing', 'Theo bản vẽ': 'As drawing', 'chưa ghi đơn vị': 'no unit in file', 'chưa ghi → coi như mm': 'none → assumed mm', 'Bản vẽ không ghi đơn vị — coi là mm khi đổi.': 'The file has no unit — assumed mm when converting.', 'Ngang (ΔX)': 'Horizontal (ΔX)', 'Dọc (ΔY)': 'Vertical (ΔY)', 'Góc 3 điểm': 'Angle (3 points)', 'Góc 2 đường': 'Angle (2 lines)', 'Đường kính': 'Diameter', 'Chiều dài cung': 'Arc length', 'Điểm → đường': 'Point → line', 'Toạ độ điểm': 'Point coordinates',
    'Điểm nút': 'Node', 'Góc 1/4': 'Quadrant', 'Giao kéo dài': 'Extended intersection', 'Điểm chèn': 'Insertion', 'Vuông góc': 'Perpendicular', 'Tiếp tuyến': 'Tangent', 'Tâm hình': 'Geometric center',
    'góc bù': 'supplement', 'vuông góc từ điểm tới đường': 'perpendicular from point to line', 'Chạm vào đường thẳng': 'Tap a line', 'Chạm vào đường thẳng thứ hai': 'Tap the second line', 'Không có đường thẳng ở đây': 'No line here', 'Điểm và đường phải nằm trong cùng một khung nhìn': 'The point and the line must be in the same viewport',
    'Chạm 2 điểm: đo khoảng cách theo phương ngang': 'Tap 2 points: horizontal distance', 'Chạm 2 điểm: đo khoảng cách theo phương dọc': 'Tap 2 points: vertical distance', 'Chạm lần lượt vào 2 đường thẳng': 'Tap two lines in turn', 'Chạm vào cung hoặc đường tròn': 'Tap an arc or a circle', 'Chạm 1 điểm, rồi chạm vào đường thẳng': 'Tap a point, then tap a line', 'Chạm vào một điểm để xem toạ độ': 'Tap a point to see its coordinates', 'Lớp': 'Layers', 'Bắt điểm': 'Snap', 'Lịch sử': 'History', 'Bố cục': 'Layouts', 'Đo tiếp': 'Next', 'Xoá hết': 'Clear all', 'Vuốt để xoay': 'Swipe to rotate',
    'Chưa có phép đo nào': 'No measurements yet', 'tạm tính': 'preview', 'Hãy đo một đoạn (Khoảng cách) trước': 'Measure a distance first',
    'Chạm 2 điểm · kéo để di chuyển · nhấn giữ để ngắm': 'Tap 2 points · drag to pan · hold to aim', 'Không bắt được điểm nào thì điểm đặt là "Tự do" (có ghi chữ cạnh dấu).': 'If nothing snaps, the point is "Free" (labelled next to the marker).', 'Điện thoại có thể thiếu bộ nhớ và ứng dụng bị dừng khi mở. Vẫn mở?': 'The phone may run out of memory and the app may stop. Open anyway?',
    'Đã lưu ảnh': 'Image saved', 'Tệp lớn, có thể mất một lúc…': 'Large file, this may take a while…', 'trong khung nhìn': 'in viewport', 'giấy': 'paper'
  };
  // Bản dịch đủ 8 ngôn ngữ nằm trong i18n-cad.js (CAD_TR, sinh bởi tools/i18n-322/dich.cjs); thiếu mục thì rơi về EN, rồi tiếng Việt.
  function T(s) {
    if (LANG === 'vi') return s;
    var e = (typeof CAD_TR !== 'undefined') && CAD_TR[s];
    return (e && (e[LANG] || e.en)) || EN[s] || s;
  }

  var cv = $('cv'), ctx = cv.getContext('2d'), dpr = 1;
  var D = null, SP = null, spIx = 0, fileName = '', fileSize = 0, view = { s: 1, ox: 0, oy: 0, r: 0 }, layerOn = [], used = [];
  var LWK = 3.2, THIN = 1, VIEWS = [], PINS = [], FLASH = null, SEL = null, ZW = null;   // v3.26: px/mm độ dày nét · nét mảnh · khung nhìn trước · ghim ghi chú · nháy kết quả tìm · đối tượng đang xem · khung kéo tay
  var light = false, raf = 0, lastMs = 0, snapShot = null, gestureOn = false;
  var M = { on: false, mode: 'dist', snaps: { end: 1, mid: 1, cen: 1, node: 1, qua: 1, int: 1, ext: 1, ins: 1, perp: 1, tan: 1, gcen: 1, near: 1 }, cur: [], done: [], hover: null, pick: null };
  var SET = { unit: 'auto', src: 'auto', dec: 1, calib: 1, lw: true };   // unit = đơn vị HIỂN THỊ · src = đơn vị gốc của bản vẽ ('auto' = theo tệp)
  try {
    light = localStorage.getItem('cad_light') === '1';
    var su = localStorage.getItem('cad_dec'); if (su !== null) SET.dec = Math.max(0, Math.min(3, +su || 0));
    var uu = localStorage.getItem('cad_unit'); if (uu && /^(auto|mm|cm|m|in|ft|ftin)$/.test(uu)) SET.unit = uu;
    SET.lw = localStorage.getItem('cad_lw') !== '0';
  } catch (e) {}

  // ── Toán ────────────────────────────────────────────────────────────────
  function mul(m, n) {
    return [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
            m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
  }
  function inv(m) {
    var d = m[0] * m[3] - m[1] * m[2]; if (!d) return [1, 0, 0, 1, 0, 0];
    return [m[3] / d, -m[1] / d, -m[2] / d, m[0] / d, (m[2] * m[5] - m[3] * m[4]) / d, (m[1] * m[4] - m[0] * m[5]) / d];
  }
  function ap(m, x, y) { return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; }
  // v3.26: khung nhìn xoay theo bước 90° (view.r = 0..3)
  function rc() { var r = (view.r || 0) & 3; return [[1, 0], [0, 1], [-1, 0], [0, -1]][r]; }
  function V() { var q = rc(), c = q[0], n = q[1]; return [view.s * c, -view.s * n, -view.s * n, -view.s * c, view.ox, view.oy]; }
  function toWorld(sx, sy) { var q = rc(), c = q[0], n = q[1], u = (sx - view.ox) / view.s, v = (view.oy - sy) / view.s; return [c * u + n * v, -n * u + c * v]; }
  function toScreen(x, y) { var q = rc(), c = q[0], n = q[1]; return [view.ox + view.s * (c * x - n * y), view.oy - view.s * (n * x + c * y)]; }
  function placeAt(x, y, sx, sy) { var q = rc(), c = q[0], n = q[1]; view.ox = sx - view.s * (c * x - n * y); view.oy = sy + view.s * (n * x + c * y); }
  function fitBox(x0, y0, x1, y1, aw, ah, sx, sy, maxS) {
    var w = Math.max(x1 - x0, 1e-9), h = Math.max(y1 - y0, 1e-9); if ((view.r || 0) & 1) { var t = w; w = h; h = t; }
    view.s = Math.min(aw / w, ah / h, maxS || Infinity); placeAt((x0 + x1) / 2, (y0 + y1) / 2, sx, sy);
  }
  function pushView() { if (!SP) return; VIEWS.push({ sp: spIx, s: view.s, ox: view.ox, oy: view.oy, r: view.r }); if (VIEWS.length > 30) VIEWS.shift(); syncPrev(); }
  function syncPrev() { var b = $('b-prev'); if (b) b.style.display = VIEWS.length ? '' : 'none'; }
  function vpMatrix(vp) {
    var mo = D.spaces[0].off, s = vp.h / vp.vh, c = Math.cos(vp.tw), n = Math.sin(vp.tw), dx = mo[0] - vp.tx, dy = mo[1] - vp.ty;
    return [s * c, s * n, -s * n, s * c, vp.x + s * (c * dx - n * dy - vp.vx), vp.y + s * (n * dx + c * dy - vp.vy)];
  }

  // ── Lưới chỉ mục không gian ─────────────────────────────────────────────
  function buildGrid(sp) {
    var e = sp.ext, w = Math.max(e[2] - e[0], 1e-9), h = Math.max(e[3] - e[1], 1e-9), it = sp.items, n = it.length;
    var G = Math.max(8, Math.min(220, Math.round(Math.sqrt(n) / 2)));
    var cw = w / G, ch = h / G, cells = new Array(G * G), big = [];
    function cl(v) { return v < 0 ? 0 : v >= G ? G - 1 : v; }
    for (var i = 0; i < n; i++) {
      var b = it[i].b, x0 = cl(Math.floor((b[0] - e[0]) / cw)), x1 = cl(Math.floor((b[2] - e[0]) / cw)), y0 = cl(Math.floor((b[1] - e[1]) / ch)), y1 = cl(Math.floor((b[3] - e[1]) / ch));
      if ((x1 - x0 + 1) * (y1 - y0 + 1) > 48) { big.push(i); continue; }
      for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) { var k = y * G + x; (cells[k] || (cells[k] = [])).push(i); }
    }
    sp.grid = { G: G, cw: cw, ch: ch, cells: cells, big: big, x0: e[0], y0: e[1] };
    sp.hasW = it.some(function (a) { return a.k === 'W'; });
    sp.stamp = new Uint32Array(n); sp.stampId = 0;
  }
  function query(sp, x0, y0, x1, y1) {
    var g = sp.grid, it = sp.items, out = [], st = sp.stamp, id = ++sp.stampId, i, b, k;
    if (id > 4e9) { st.fill(0); id = sp.stampId = 1; }
    for (i = 0; i < g.big.length; i++) { k = g.big[i]; b = it[k].b; if (b[2] >= x0 && b[0] <= x1 && b[3] >= y0 && b[1] <= y1) out.push(k); }
    var G = g.G, cx0 = Math.floor((x0 - g.x0) / g.cw), cx1 = Math.floor((x1 - g.x0) / g.cw), cy0 = Math.floor((y0 - g.y0) / g.ch), cy1 = Math.floor((y1 - g.y0) / g.ch);
    if (cx1 < 0 || cy1 < 0 || cx0 >= G || cy0 >= G) return out;
    if (cx0 < 0) cx0 = 0; if (cy0 < 0) cy0 = 0; if (cx1 >= G) cx1 = G - 1; if (cy1 >= G) cy1 = G - 1;
    for (var y = cy0; y <= cy1; y++) for (var x = cx0; x <= cx1; x++) {
      var c = g.cells[y * G + x]; if (!c) continue;
      for (i = 0; i < c.length; i++) {
        k = c[i]; if (st[k] === id) continue; st[k] = id;
        b = it[k].b; if (b[2] >= x0 && b[0] <= x1 && b[3] >= y0 && b[1] <= y1) out.push(k);
      }
    }
    return out;
  }

  // ── Màu ─────────────────────────────────────────────────────────────────
  var cssCache = {};
  function css(c) {
    if (MONO) return '#000000';
    if (c < 0) return light ? '#111827' : '#f1f5f9';
    var k = (light ? 'L' : 'D') + c, v = cssCache[k]; if (v) return v;
    var r = (c >> 16) & 255, g = (c >> 8) & 255, b = c & 255, lum = 0.299 * r + 0.587 * g + 0.114 * b;
    if (!light && lum < 70) { var f = (70 - lum) / 255 + 0.25; r = Math.round(r + (255 - r) * f); g = Math.round(g + (255 - g) * f); b = Math.round(b + (255 - b) * f); }
    else if (light && lum > 185) { var f2 = 185 / lum * 0.82; r = Math.round(r * f2); g = Math.round(g * f2); b = Math.round(b * f2); }
    return (cssCache[k] = 'rgb(' + r + ',' + g + ',' + b + ')');
  }

  // ── Vẽ ──────────────────────────────────────────────────────────────────
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 3);
    var w = Math.max(1, Math.round(cv.clientWidth * dpr)), h = Math.max(1, Math.round(cv.clientHeight * dpr));
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    layoutChrome();
    if (needFit && SP && cv.clientWidth >= 80) fit(); else request();   // lúc mở tệp khung còn ẩn (rộng 0) → căn lại khi có kích thước
  }
  var needFit = false;
  function request() { if (!raf) raf = requestAnimationFrame(draw); }
  function drawNow() { if (raf) { cancelAnimationFrame(raf); raf = 0; } draw(); }

  var EXP = null;   // v3.26: đang dựng ảnh xuất (PDF/PNG) trên canvas riêng
  function bgCol() { return light ? '#ffffff' : '#0f1524'; }
  function draw() {
    raf = 0;
    var t0 = performance.now(), W = EXP ? EXP.W : cv.clientWidth, H = EXP ? EXP.H : cv.clientHeight, cw = EXP ? EXP.cv : cv;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.setLineDash([]);
    ctx.fillStyle = bgCol(); ctx.fillRect(0, 0, cw.width, cw.height);
    if (!SP) return;
    if (!EXP && gestureOn && snapShot && snapShot.slow) {     // bản vẽ nặng: trong lúc kéo/zoom chỉ co giãn ảnh chụp, thả tay mới vẽ lại
      var k = view.s / snapShot.s;
      ctx.drawImage(snapShot.c, (view.ox - snapShot.ox * k) * dpr, (view.oy - snapShot.oy * k) * dpr, cv.width * k, cv.height * k);
      return;
    }
    var Vm = V();
    drawItems(SP, Vm, [0, 0, W, H]);
    for (var i = 0; i < SP.vps.length; i++) {
      var vp = SP.vps[i], a = toScreen(vp.x - vp.w / 2, vp.y + vp.h / 2), b = toScreen(vp.x + vp.w / 2, vp.y - vp.h / 2);
      var cx0 = Math.max(0, Math.min(a[0], b[0])), cy0 = Math.max(0, Math.min(a[1], b[1])), cx1 = Math.min(W, Math.max(a[0], b[0])), cy1 = Math.min(H, Math.max(a[1], b[1]));
      if (cx1 <= cx0 || cy1 <= cy0) continue;
      ctx.save(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.beginPath(); ctx.rect(cx0, cy0, cx1 - cx0, cy1 - cy0); ctx.clip();
      drawItems(D.spaces[0], mul(Vm, vpMatrix(vp)), [cx0, cy0, cx1, cy1]);
      ctx.restore();
    }
    if (!EXP || EXP.marks) { drawMeasure(); drawOverlay(); }
    lastMs = performance.now() - t0;
  }

  function drawItems(sp, Mx, clip) {
    var iv = inv(Mx), xs = [], ys = [], q, i;
    var cr = [[clip[0], clip[1]], [clip[2], clip[1]], [clip[2], clip[3]], [clip[0], clip[3]]];
    for (i = 0; i < 4; i++) { q = ap(iv, cr[i][0], cr[i][1]); xs.push(q[0]); ys.push(q[1]); }
    var idx = query(sp, Math.min.apply(0, xs), Math.min.apply(0, ys), Math.max.apply(0, xs), Math.max.apply(0, ys));
    if (sp.hasW) idx.sort(function (a, b) { return a - b; });     // có vùng che: phải vẽ đúng thứ tự trong tệp
    var sc = Math.sqrt(Math.abs(Mx[0] * Mx[3] - Mx[1] * Mx[2])), it = sp.items, run = [], a;
    for (i = 0; i < idx.length; i++) {
      a = it[idx[i]]; if (!layerOn[a.l] || a.k === 'N') continue;
      if (a.k === 'W') { drawRun(run, Mx, sc); run = []; drawWipe(a, Mx); continue; }
      run.push(a);
    }
    drawRun(run, Mx, sc);
  }
  function drawWipe(a, Mx) {
    ctx.setTransform(dpr * Mx[0], dpr * Mx[1], dpr * Mx[2], dpr * Mx[3], dpr * Mx[4], dpr * Mx[5]);
    ctx.globalAlpha = 1; ctx.fillStyle = bgCol(); ctx.beginPath();
    for (var j = 0; j < a.ps.length; j++) { var r = a.ps[j]; ctx.moveTo(r[0], r[1]); for (var q = 2; q < r.length; q += 2) ctx.lineTo(r[q], r[q + 1]); ctx.closePath(); }
    ctx.fill('evenodd');
  }
  function lwPx(w) { return w && SET.lw ? Math.max(THIN, w / 100 * LWK) : THIN; }
  function drawRun(run, Mx, sc) {
    if (!run.length) return;
    var px = 1 / sc, fills = [], texts = [], groups = new Map(), a, g, i, j, q;
    for (i = 0; i < run.length; i++) {
      a = run[i];
      if (a.k === 'F') fills.push(a); else if (a.k === 'T') texts.push(a);
      else {
        var key = a.c + '|' + (SET.lw ? (a.w || 0) : 0) + '|' + (a.d ? (a._dk || (a._dk = a.d.join(','))) : '');
        g = groups.get(key); if (!g) groups.set(key, g = { c: a.c, w: SET.lw ? (a.w || 0) : 0, d: a.d, list: [] }); g.list.push(a);
      }
    }
    ctx.setTransform(dpr * Mx[0], dpr * Mx[1], dpr * Mx[2], dpr * Mx[3], dpr * Mx[4], dpr * Mx[5]);
    for (i = 0; i < fills.length; i++) {
      a = fills[i]; ctx.fillStyle = css(a.c); ctx.globalAlpha = a.a; ctx.beginPath();
      for (j = 0; j < a.ps.length; j++) { var r = a.ps[j]; ctx.moveTo(r[0], r[1]); for (q = 2; q < r.length; q += 2) ctx.lineTo(r[q], r[q + 1]); ctx.closePath(); }
      ctx.fill('evenodd');
    }
    ctx.globalAlpha = 1; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    groups.forEach(function (G) {
      var arr = G.list, c = G.c, lw = lwPx(G.w);
      ctx.lineWidth = px * lw * (dpr >= 2 || EXP ? 1 : 1.1);
      var dash = null;
      if (G.d) { var tot = 0; for (var z = 0; z < G.d.length; z++) tot += G.d[z]; if (tot * sc >= 3 * THIN) dash = G.d.map(function (v) { return v > 0 ? v : px * 0.01; }); }   // mẫu quá dày trên màn hình → nét liền (như AutoCAD)
      ctx.setLineDash(dash || []);
      ctx.strokeStyle = ctx.fillStyle = css(c); ctx.beginPath();
      var n = 0;
      for (var m = 0; m < arr.length; m++) {
        var a2 = arr[m], b = a2.b;
        if (a2.k === 'D') { ctx.fillRect(a2.x - px, a2.y - px, 2 * px, 2 * px); continue; }
        if (a2.k === 'H') { var S2 = a2.s; for (var t2 = 0; t2 < S2.length; t2 += 4) { ctx.moveTo(S2[t2], S2[t2 + 1]); ctx.lineTo(S2[t2 + 2], S2[t2 + 3]); } n += S2.length >> 2; }
        else if (b[2] - b[0] < 0.7 * px && b[3] - b[1] < 0.7 * px) { ctx.moveTo(b[0], b[1]); ctx.lineTo(b[0] + px, b[1]); }
        else if (a2.k === 'P') {
          var p = a2.p; ctx.moveTo(p[0], p[1]);
          for (var t = 2; t < p.length; t += 2) ctx.lineTo(p[t], p[t + 1]);
          if (a2.z) ctx.closePath();
        } else if (a2.a0 === undefined) { ctx.moveTo(a2.x + a2.r, a2.y); ctx.arc(a2.x, a2.y, a2.r, 0, TAU); }
        else { ctx.moveTo(a2.x + a2.r * Math.cos(a2.a0), a2.y + a2.r * Math.sin(a2.a0)); ctx.arc(a2.x, a2.y, a2.r, a2.a0, a2.a1); }
        if (++n >= 3000) { ctx.stroke(); ctx.beginPath(); n = 0; }
      }
      ctx.stroke();
    });
    ctx.setLineDash([]);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (i = 0; i < texts.length; i++) drawText(texts[i], Mx, sc);
  }

  function textLines(a) {
    if (a._ln) return a._ln;
    var raw = a.s.split('\n');
    if (!a.w) return (a._ln = raw);
    var out = [], maxw = a.w / a.h * 72 / (a.wf || 1);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.font = '100px sans-serif';
    for (var i = 0; i < raw.length; i++) {
      var words = raw[i].split(' '), line = '';
      for (var j = 0; j < words.length; j++) {
        var tryL = line ? line + ' ' + words[j] : words[j];
        if (line && ctx.measureText(tryL).width > maxw) { out.push(line); line = words[j]; } else line = tryL;
      }
      out.push(line);
    }
    ctx.restore();
    return (a._ln = out);
  }
  function drawText(a, Mx, sc) {
    var hpx = a.h * sc; if (hpx > 4000) return;
    var p = ap(Mx, a.x, a.y), cs = Math.cos(a.r), sn = Math.sin(a.r);
    var ang = Math.atan2(Mx[1] * cs + Mx[3] * sn, Mx[0] * cs + Mx[2] * sn);
    ctx.fillStyle = ctx.strokeStyle = css(a.c);
    if (hpx < 2.4) {                                   // chữ quá nhỏ: vẽ một vạch để vẫn thấy chỗ có chữ
      if (hpx < 0.5) return;
      var L = Math.min(a.s.length, 40) * hpx * 0.6, dx = Math.cos(ang), dy = Math.sin(ang), o = a.ha === 1 ? -L / 2 : a.ha === 2 ? -L : 0;
      ctx.globalAlpha = 0.55; ctx.lineWidth = Math.max(0.6, hpx * 0.5); ctx.beginPath();
      ctx.moveTo(p[0] + dx * o, p[1] + dy * o); ctx.lineTo(p[0] + dx * (o + L), p[1] + dy * (o + L)); ctx.stroke(); ctx.globalAlpha = 1;
      return;
    }
    var lines = textLines(a), n = lines.length, lh = hpx * 1.6667, y0;
    ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(ang); if (a.wf) ctx.scale(a.wf, 1);
    ctx.font = (hpx / 0.72).toFixed(2) + 'px Arial, "Segoe UI", Roboto, sans-serif';
    ctx.textAlign = a.ha === 1 ? 'center' : a.ha === 2 ? 'right' : 'left';
    if (a.va === 3) { ctx.textBaseline = 'alphabetic'; y0 = hpx; }
    else if (a.va === 2) { ctx.textBaseline = 'alphabetic'; y0 = hpx / 2 - (n - 1) * lh / 2; }
    else { ctx.textBaseline = 'alphabetic'; y0 = -(n - 1) * lh; }
    for (var i = 0; i < n; i++) if (lines[i]) ctx.fillText(lines[i], 0, y0 + i * lh);
    ctx.restore();
  }

  // ── Khung nhìn ──────────────────────────────────────────────────────────
  var insetTop = 50, insetBot = 60;
  function layoutChrome() {
    // trên: chip kiểu đo + cột zoom nổi trên bản vẽ (thanh tên tệp ẩn); dưới: thẻ kết quả. Menu quạt đứng trên thẻ khi màn dọc, bên trái thẻ khi màn ngang.
    var chip = $('mode-chip').getBoundingClientRect(), dockH = $('dock').offsetHeight, portrait = window.innerHeight >= window.innerWidth;
    var hasDock = $('res').classList.contains('show') || $('hint').classList.contains('show');
    insetTop = Math.max(chip.bottom, 48) + 6; insetBot = hasDock ? dockH : 0;
    $('fan').style.bottom = (portrait && hasDock ? dockH - 2 : 0) + 'px';
    $('coord').style.top = insetTop + 'px';
    $('toast').style.bottom = (insetBot + 14) + 'px';
  }
  function fit() {
    if (!SP) return;
    layoutChrome();
    var e = SP.ext, w = Math.max(e[2] - e[0], 1e-9), h = Math.max(e[3] - e[1], 1e-9), W = cv.clientWidth, H = cv.clientHeight;
    needFit = W < 80;
    var aw = Math.max(40, W - 28), ah = Math.max(40, H - insetTop - insetBot - 28);
    fitBox(e[0], e[1], e[2], e[3], aw, ah, W / 2, insetTop + 14 + ah / 2); SP.fitS = view.s;
    request();
  }
  function zoomAt(sx, sy, f) {
    var s = view.s * f, fs = (SP && SP.fitS) || 1;
    s = Math.max(fs * 1e-3, Math.min(fs * 1e6, s)); f = s / view.s;
    view.ox = sx - (sx - view.ox) * f; view.oy = sy - (sy - view.oy) * f; view.s = s; request();
  }

  // ── Bắt điểm ────────────────────────────────────────────────────────────
  // v3.21: đủ các kiểu của AutoCAD dùng được trên cảm ứng: Đầu mút, Trung điểm, Tâm, Điểm nút, Góc 1/4, Giao điểm, Giao kéo dài,
  // Điểm chèn, Vuông góc, Tiếp tuyến, Tâm hình, Gần nhất.  (Song song cần "rê chuột lấy hướng" nên không làm trên cảm ứng.)
  var KIND = { end: 'Đầu mút', mid: 'Trung điểm', cen: 'Tâm', node: 'Điểm nút', qua: 'Góc 1/4', int: 'Giao điểm', ext: 'Giao kéo dài', ins: 'Điểm chèn',
    perp: 'Vuông góc', tan: 'Tiếp tuyến', gcen: 'Tâm hình', near: 'Gần nhất', free: 'Tự do' };
  var SNAP_ORDER = ['end', 'mid', 'cen', 'node', 'qua', 'int', 'ext', 'ins', 'perp', 'tan', 'gcen', 'near'];
  function angIn(a, a0, a1) { a = ((a - a0) % TAU + TAU) % TAU; return a <= a1 - a0 + 1e-12; }
  function lineLine(a, b, bounded) {
    var d1x = a[2] - a[0], d1y = a[3] - a[1], d2x = b[2] - b[0], d2y = b[3] - b[1], den = d1x * d2y - d1y * d2x;
    if (Math.abs(den) < 1e-9 * Math.sqrt((d1x * d1x + d1y * d1y) * (d2x * d2x + d2y * d2y))) return null;
    var t = ((b[0] - a[0]) * d2y - (b[1] - a[1]) * d2x) / den, u = ((b[0] - a[0]) * d1y - (b[1] - a[1]) * d1x) / den, e = 1e-9;
    var inside = t >= -e && t <= 1 + e && u >= -e && u <= 1 + e;
    if (bounded ? !inside : inside) return null;      // bounded: chỉ giao thật · không bounded: chỉ giao trên phần KÉO DÀI
    return [a[0] + d1x * t, a[1] + d1y * t];
  }
  function segSeg(a, b) { return lineLine(a, b, true); }
  function segCirc(s, c) {
    var dx = s[2] - s[0], dy = s[3] - s[1], fx = s[0] - c.x, fy = s[1] - c.y, A = dx * dx + dy * dy; if (!A) return [];
    var B = 2 * (fx * dx + fy * dy), C = fx * fx + fy * fy - c.r * c.r, dis = B * B - 4 * A * C; if (dis < 0) return [];
    var out = [], sq = Math.sqrt(dis), ts = [(-B - sq) / (2 * A), (-B + sq) / (2 * A)];
    for (var i = 0; i < 2; i++) {
      var t = ts[i]; if (t < -1e-9 || t > 1 + 1e-9) continue;
      var x = s[0] + dx * t, y = s[1] + dy * t;
      if (c.a0 === undefined || angIn(Math.atan2(y - c.y, x - c.x), c.a0, c.a1)) out.push([x, y]);
    }
    return out;
  }
  function circCirc(a, b) {
    var dx = b.x - a.x, dy = b.y - a.y, d = Math.sqrt(dx * dx + dy * dy); if (!d || d > a.r + b.r || d < Math.abs(a.r - b.r)) return [];
    var k = (a.r * a.r - b.r * b.r + d * d) / (2 * d), h2 = a.r * a.r - k * k; if (h2 < 0) return [];
    var h = Math.sqrt(h2), mx = a.x + dx * k / d, my = a.y + dy * k / d, out = [];
    [[mx - dy * h / d, my + dx * h / d], [mx + dy * h / d, my - dx * h / d]].forEach(function (p) {
      if ((a.a0 === undefined || angIn(Math.atan2(p[1] - a.y, p[0] - a.x), a.a0, a.a1)) && (b.a0 === undefined || angIn(Math.atan2(p[1] - b.y, p[0] - b.x), b.a0, b.a1))) out.push(p);
    });
    return out;
  }
  function centroid(a) {       // tâm hình của đa tuyến khép kín (trọng tâm diện tích)
    if (a._gc !== undefined) return a._gc;
    var p = a.p, n = p.length / 2, A = 0, cx = 0, cy = 0;
    for (var i = 0; i < n; i++) { var j = (i + 1) % n, f = p[2 * i] * p[2 * j + 1] - p[2 * j] * p[2 * i + 1]; A += f; cx += (p[2 * i] + p[2 * j]) * f; cy += (p[2 * i + 1] + p[2 * j + 1]) * f; }
    return (a._gc = Math.abs(A) > 1e-12 ? [cx / (3 * A), cy / (3 * A)] : null);
  }
  // Đoạn j của đa tuyến có nằm trên một cung (bulge) không? Có → trả cung thật {x,y,r,a0,a1} dựng từ 3 điểm trên cung.
  function polyArcAt(a, j) {
    if (!a.tv || j < 0) return null;
    var p = a.p, n = p.length / 2, tv = a.tv, lo = -1, hi = -1, i;
    for (i = 0; i < tv.length; i++) { if (tv[i] <= j) lo = tv[i]; if (tv[i] >= j + 1 && hi < 0) hi = tv[i]; }
    if (lo < 0) return null; if (hi < 0) hi = n;                    // cung cuối của đa tuyến khép kín quay về điểm 0
    if (hi - lo < 2) return null;
    var m = (lo + hi) >> 1, P = function (k) { k = k % n; return [p[2 * k], p[2 * k + 1]]; }, A = P(lo), B = P(m), C = P(hi);
    var d = 2 * (A[0] * (B[1] - C[1]) + B[0] * (C[1] - A[1]) + C[0] * (A[1] - B[1])); if (Math.abs(d) < 1e-12) return null;
    var a2 = A[0] * A[0] + A[1] * A[1], b2 = B[0] * B[0] + B[1] * B[1], c2 = C[0] * C[0] + C[1] * C[1];
    var x = (a2 * (B[1] - C[1]) + b2 * (C[1] - A[1]) + c2 * (A[1] - B[1])) / d, y = (a2 * (C[0] - B[0]) + b2 * (A[0] - C[0]) + c2 * (B[0] - A[0])) / d;
    var r = Math.sqrt((A[0] - x) * (A[0] - x) + (A[1] - y) * (A[1] - y)), t0 = Math.atan2(A[1] - y, A[0] - x), t1 = Math.atan2(C[1] - y, C[0] - x), tm = Math.atan2(B[1] - y, B[0] - x);
    var s = ((t1 - t0) % TAU + TAU) % TAU, sm = ((tm - t0) % TAU + TAU) % TAU;
    if (sm > s) { var q = t0; t0 = t1; t1 = q; }                    // cung đi theo chiều kim đồng hồ → đổi đầu
    t0 = ((t0 % TAU) + TAU) % TAU; t1 = ((t1 % TAU) + TAU) % TAU; if (t1 <= t0) t1 += TAU;
    return { k: 'C', x: x, y: y, r: r, a0: t0, a1: t1 };
  }
  // Tìm điểm bắt tốt nhất quanh (x,y) bán kính r. ref = điểm đã đặt trước đó (cho Vuông góc / Tiếp tuyến).
  // wantItem: trả đối tượng gần nhất {item,x,y,d,seg,j} thay vì điểm bắt.
  function snapIn(sp, x, y, r, wantItem, ref) {
    var idx = query(sp, x - r, y - r, x + r, y + r), it = sp.items, S = M.snaps;
    var best = null, bestD = Infinity, near = null, nearD = Infinity, nearItem = null, nearSeg = null, nearJ = -1, segs = [], circs = [], r2 = r * r;
    function cand(px, py, kind, w) {
      var dx = px - x, dy = py - y, d2 = dx * dx + dy * dy; if (d2 > r2) return;
      var d = Math.sqrt(d2) * (w || 1); if (d < bestD) { bestD = d; best = { x: px, y: py, kind: kind }; }
    }
    function nearC(px, py, a, seg, j) { var dx = px - x, dy = py - y, d2 = dx * dx + dy * dy; if (d2 < nearD) { nearD = d2; near = { x: px, y: py, kind: 'near' }; nearItem = a; nearSeg = seg || null; nearJ = j === undefined ? -1 : j; } }
    for (var i = 0; i < idx.length; i++) {
      var a = it[idx[i]]; if (!layerOn[a.l]) continue;
      if (a.k === 'P') {
        var p = a.p, n = p.length / 2, tvs = a.tv ? new Set(a.tv) : null, cnt = a.z ? n : n - 1;
        for (var j = 0; j < cnt; j++) {
          var j2 = (j + 1) % n, x1 = p[2 * j], y1 = p[2 * j + 1], x2 = p[2 * j2], y2 = p[2 * j2 + 1];
          if ((x1 < x - r && x2 < x - r) || (x1 > x + r && x2 > x + r) || (y1 < y - r && y2 < y - r) || (y1 > y + r && y2 > y + r)) continue;
          var dx = x2 - x1, dy = y2 - y1, L2 = dx * dx + dy * dy, t = L2 ? ((x - x1) * dx + (y - y1) * dy) / L2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t;
          var qx = x1 + dx * t, qy = y1 + dy * t, d2 = (qx - x) * (qx - x) + (qy - y) * (qy - y);
          if (d2 > r2) continue;
          var sg = [x1, y1, x2, y2];
          nearC(qx, qy, a, sg, j); if (segs.length < 80) segs.push(sg);
          var real1 = !tvs || tvs.has(j), real2 = !tvs || tvs.has(j2);
          if (S.end) { if (real1) cand(x1, y1, 'end'); if (real2) cand(x2, y2, 'end'); }
          if (S.mid && real1 && real2) cand((x1 + x2) / 2, (y1 + y2) / 2, 'mid', 1.1);
          if (S.perp && ref && L2) { var tp = ((ref[0] - x1) * dx + (ref[1] - y1) * dy) / L2; if (tp >= 0 && tp <= 1) cand(x1 + dx * tp, y1 + dy * tp, 'perp', 1.05); }
        }
        if (S.cen && a.cs) for (var c = 0; c < a.cs.length; c += 2) cand(a.cs[c], a.cs[c + 1], 'cen', 1.1);
        if (S.gcen && a.z && n >= 3 && n <= 800) { var gc = centroid(a); if (gc) cand(gc[0], gc[1], 'gcen', 1.2); }
      } else if (a.k === 'C') {
        var dc = Math.sqrt((x - a.x) * (x - a.x) + (y - a.y) * (y - a.y));
        // Lỗ nhỏ (cả đường tròn nằm gọn trong vùng chạm): người dùng muốn TÂM lỗ → ưu tiên tâm hơn đầu mút/giao điểm của dấu tâm quanh đó
        var tiny = a.r <= 2.5 * r, small = a.r <= 1.3 * r, full = a.a0 === undefined;   // small: đường tròn nhỏ hơn cả vùng chạm → không xét góc 1/4, vuông góc, tiếp tuyến
        if (S.cen) cand(a.x, a.y, 'cen', tiny && full && dc <= Math.max(1.6 * a.r, 0.45 * r) ? 0.3 : 1.1);
        if (Math.abs(dc - a.r) <= r && dc > 0) {
          var an = Math.atan2(y - a.y, x - a.x);
          if (full || angIn(an, a.a0, a.a1)) nearC(a.x + a.r * Math.cos(an), a.y + a.r * Math.sin(an), a);
          if (circs.length < 24 && !tiny) circs.push(a);
        }
        if (S.qua && !small) for (var qd = 0; qd < 4; qd++) { var qa = qd * Math.PI / 2; if (full || angIn(qa, a.a0, a.a1)) cand(a.x + a.r * Math.cos(qa), a.y + a.r * Math.sin(qa), 'qua', 1.05); }
        if (!full) {
          if (S.end) { cand(a.x + a.r * Math.cos(a.a0), a.y + a.r * Math.sin(a.a0), 'end'); cand(a.x + a.r * Math.cos(a.a1), a.y + a.r * Math.sin(a.a1), 'end'); }
          if (S.mid) { var am = (a.a0 + a.a1) / 2; cand(a.x + a.r * Math.cos(am), a.y + a.r * Math.sin(am), 'mid', 1.1); }
        }
        if (ref && !small) {
          var rx = ref[0] - a.x, ry = ref[1] - a.y, rd = Math.sqrt(rx * rx + ry * ry), base = Math.atan2(ry, rx);
          if (S.perp && rd > 0) [base, base + Math.PI].forEach(function (g) { if (full || angIn(g, a.a0, a.a1)) cand(a.x + a.r * Math.cos(g), a.y + a.r * Math.sin(g), 'perp', 1.05); });
          if (S.tan && rd > a.r) { var ph = Math.acos(a.r / rd); [base + ph, base - ph].forEach(function (g) { if (full || angIn(g, a.a0, a.a1)) cand(a.x + a.r * Math.cos(g), a.y + a.r * Math.sin(g), 'tan', 1.05); }); }
        }
      } else if (a.k === 'D') { if (S.node) cand(a.x, a.y, 'node'); }
      else if (a.k === 'N' || a.k === 'T') { if (S.ins) cand(a.x, a.y, 'ins', 1.15); }
    }
    if (S.int) {
      for (var s1 = 0; s1 < segs.length; s1++) {
        for (var s2 = s1 + 1; s2 < segs.length; s2++) { var ip = segSeg(segs[s1], segs[s2]); if (ip) cand(ip[0], ip[1], 'int'); }
        for (var c2 = 0; c2 < circs.length; c2++) { var ps = segCirc(segs[s1], circs[c2]); for (var k = 0; k < ps.length; k++) cand(ps[k][0], ps[k][1], 'int'); }
      }
      for (var c3 = 0; c3 < circs.length; c3++) for (var c4 = c3 + 1; c4 < circs.length; c4++) { var pc = circCirc(circs[c3], circs[c4]); for (var k2 = 0; k2 < pc.length; k2++) cand(pc[k2][0], pc[k2][1], 'int'); }
    }
    if (S.ext && !wantItem && !best) {
      // Giao kéo dài: hai đường thẳng chưa chạm nhau nhưng kéo dài thì gặp nhau gần chỗ chạm
      var R = 8 * r, idx2 = query(sp, x - R, y - R, x + R, y + R), ls = [];
      for (var e = 0; e < idx2.length && ls.length < 40; e++) {
        var b = it[idx2[e]]; if (b.k !== 'P' || !layerOn[b.l] || b.tv || b.p.length > 400) continue;
        var bp = b.p, bn = bp.length / 2, bc = b.z ? bn : bn - 1;
        for (var q = 0; q < bc && ls.length < 40; q++) {
          var q2 = (q + 1) % bn, ax = bp[2 * q], ay = bp[2 * q + 1], ex = bp[2 * q2] - ax, ey = bp[2 * q2 + 1] - ay, el = Math.sqrt(ex * ex + ey * ey); if (!el) continue;
          if (Math.abs((x - ax) * ey - (y - ay) * ex) / el > r) continue;                     // đường thẳng không đi qua vùng chạm
          var tt = ((x - ax) * ex + (y - ay) * ey) / (el * el); if (tt < -R / el - 1 || tt > 1 + R / el + 1) continue;
          if (Math.min(Math.abs(tt), Math.abs(tt - 1)) * el > R && (tt < 0 || tt > 1)) continue;   // đầu mút quá xa
          ls.push([ax, ay, ax + ex, ay + ey]);
        }
      }
      for (var l1 = 0; l1 < ls.length; l1++) for (var l2 = l1 + 1; l2 < ls.length; l2++) { var xp = lineLine(ls[l1], ls[l2], false); if (xp) cand(xp[0], xp[1], 'ext', 1.3); }
    }
    if (wantItem) return (near && nearD <= r2) ? { item: nearItem, x: near.x, y: near.y, d: Math.sqrt(nearD), seg: nearSeg, j: nearJ } : null;
    var res = best;
    if (!res && near && nearD <= r2 && S.near) { res = near; bestD = Math.sqrt(nearD); }
    if (res) res.d = bestD;
    return res;
  }
  // Bắt điểm tại vị trí màn hình; xét cả mô hình nhìn qua khung nhìn (viewport) của layout
  function findAt(sx, sy, rad, wantItem) {
    if (!SP) return null;
    var last = M.cur[M.cur.length - 1] || null;
    var w = toWorld(sx, sy), best = snapIn(SP, w[0], w[1], rad / view.s, wantItem, last && !(last.vp >= 0) ? [last.x, last.y] : null), bestPx = best ? best.d * view.s : Infinity;
    if (best) { best.vp = -1; }
    for (var i = 0; i < SP.vps.length; i++) {
      var vp = SP.vps[i]; if (Math.abs(w[0] - vp.x) > vp.w / 2 || Math.abs(w[1] - vp.y) > vp.h / 2) continue;
      var Mv = vpMatrix(vp), sc = vp.h / vp.vh, mw = ap(inv(Mv), w[0], w[1]);
      var c = snapIn(D.spaces[0], mw[0], mw[1], rad / (view.s * sc), wantItem, last && last.vp === i ? [last.mx, last.my] : null); if (!c) continue;
      var px = c.d * sc * view.s, better = px < bestPx;
      if (best && !wantItem && (best.kind === 'near') !== (c.kind === 'near')) better = best.kind === 'near';
      if (better) {
        var pp = ap(Mv, c.x, c.y); c.mx = c.x; c.my = c.y; c.x = pp[0]; c.y = pp[1]; c.vp = i; c.Mv = Mv;
        if (c.seg) { var s0 = ap(Mv, c.seg[0], c.seg[1]), s1b = ap(Mv, c.seg[2], c.seg[3]); c.mseg = c.seg; c.seg = [s0[0], s0[1], s1b[0], s1b[1]]; }
        best = c; bestPx = px;
      }
    }
    return best;
  }

  // ── Đo ──────────────────────────────────────────────────────────────────
  // v3.21: đủ các kiểu kích thước — thẳng (xiên / ngang / dọc), liên tiếp, diện tích, góc 3 điểm, góc 2 đường, bán kính, đường kính,
  // chiều dài cung, khoảng cách điểm → đường, chiều dài đối tượng, toạ độ điểm.
  var MODES = ['dist', 'hor', 'ver', 'chain', 'area', 'angle', 'ang2', 'rad', 'dia', 'arc', 'perp', 'obj', 'coord'];
  var HINT = { dist: 'Chạm 2 điểm · kéo để di chuyển · nhấn giữ để ngắm', hor: 'Chạm 2 điểm: đo khoảng cách theo phương ngang', ver: 'Chạm 2 điểm: đo khoảng cách theo phương dọc',
    chain: 'Chạm các điểm liên tiếp, bấm Xong để kết thúc', area: 'Chạm các đỉnh của vùng, bấm Xong để khép kín',
    angle: 'Chạm 3 điểm: điểm thứ hai là đỉnh góc', ang2: 'Chạm lần lượt vào 2 đường thẳng', rad: 'Chạm vào đường tròn hoặc cung', dia: 'Chạm vào đường tròn hoặc cung', arc: 'Chạm vào cung hoặc đường tròn',
    perp: 'Chạm 1 điểm, rồi chạm vào đường thẳng', obj: 'Chạm vào một đối tượng để xem chiều dài', coord: 'Chạm vào một điểm để xem toạ độ' };
  var MODE_NAME = { dist: 'Khoảng cách', hor: 'Ngang (ΔX)', ver: 'Dọc (ΔY)', chain: 'Liên tiếp', area: 'Diện tích', angle: 'Góc 3 điểm', ang2: 'Góc 2 đường', rad: 'Bán kính', dia: 'Đường kính', arc: 'Chiều dài cung',
    perp: 'Điểm → đường', obj: 'Đối tượng', coord: 'Toạ độ điểm' };
  var MODE_IC = { dist: '⤢', hor: '↔', ver: '↕', chain: '〰', area: '▱', angle: '∠', ang2: '∡', rad: 'R', dia: 'Ø', arc: '⌒', perp: '⊥', obj: '╱', coord: '⌖' };
  var PICK = { rad: 1, dia: 1, arc: 1, obj: 1, ang2: 1 };        // kiểu chạm vào ĐỐI TƯỢNG chứ không đặt điểm
  function isPickNow() { return !!PICK[M.mode] || (M.mode === 'perp' && M.cur.length === 1); }
  // v3.22: đơn vị đo quy đổi THẬT. Số đo tính theo đơn vị của bản vẽ (src); hiển thị theo đơn vị chọn (unit).
  var UM = { 'mm': 0.001, 'cm': 0.01, 'dm': 0.1, 'm': 1, 'km': 1000, 'in': 0.0254, 'ft': 0.3048 };      // mét trên 1 đơn vị
  var DISP = ['auto', 'mm', 'cm', 'm', 'in', 'ft', 'ftin'];
  function srcUnit() { if (SET.src !== 'auto') return SET.src; var u = D && D.units; return UM[u] ? u : ''; }     // '' = tệp không ghi đơn vị
  function dispUnit() { var u = SET.unit; return u === 'auto' ? srcUnit() : u === 'ftin' ? 'in' : u; }           // ft-in tính bằng inch rồi chia ra feet + inch
  function lenFactor() { return SET.unit === 'auto' ? 1 : UM[srcUnit() || 'mm'] / UM[dispUnit()]; }             // chưa biết đơn vị gốc mà bắt đổi → giả định mm
  function unitLabel() { return dispUnit(); }
  function unitName(k) { return k === 'auto' ? (srcUnit() || T('đv')) : k === 'ftin' ? 'ft-in' : k; }
  function paintUnit() { var b = $('b-unit-t'); if (b) b.textContent = unitName(SET.unit); }
  // inch → 18'-6 9/16" (làm tròn 1/16 inch)
  function ftIn(inches) {
    if (!isFinite(inches)) return '∞';
    var neg = inches < 0, n = Math.round(Math.abs(inches) * 16), ft = Math.floor(n / 192), r = n - ft * 192, w = Math.floor(r / 16), f = r % 16, s;
    if (f) { var g = f, d = 16; while (g % 2 === 0) { g /= 2; d /= 2; } s = (w ? w + ' ' : '') + g + '/' + d; } else s = String(w);
    return (neg ? '−' : '') + (ft ? ft + "'-" : '') + s + '"';
  }
  function fmt(v, dec) {
    if (dec === undefined) dec = SET.dec;
    try { return v.toLocaleString(({ vi: 'vi-VN', id: 'id-ID', pt: 'pt-BR' })[LANG] || 'en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }); } catch (e) { return v.toFixed(dec); }
  }
  function fLen(v) {
    var x = v * SET.calib * lenFactor();
    if (SET.unit === 'ftin') return ftIn(x);
    var u = unitLabel(); return fmt(x) + (u ? ' ' + u : '');
  }
  function fArea(v) {
    var f = SET.calib * lenFactor(), a = v * f * f, u = unitLabel(), d2 = Math.min(SET.dec, 2), s;
    if (SET.unit === 'ftin') return fmt(a / 144, d2) + ' ft² = ' + fmt(a, d2) + ' in²';
    s = fmt(a, d2) + (u ? ' ' + u + '²' : '');
    if (u === 'mm') s += ' = ' + fmt(a / 1e6, 4) + ' m²'; else if (u === 'cm') s += ' = ' + fmt(a / 1e4, 4) + ' m²'; else if (u === 'in') s += ' = ' + fmt(a / 144, 3) + ' ft²';
    return s;
  }
  // toạ độ: đổi theo đơn vị hiển thị (ft-in thì hiện feet thập phân)
  function cval(q) { var x = q * SET.calib * lenFactor(); return SET.unit === 'ftin' ? x / 12 : x; }
  function cunit() { return SET.unit === 'ftin' ? 'ft' : unitLabel(); }
  // toạ độ dùng để tính: nếu các điểm cùng nằm trong một khung nhìn thì tính theo mô hình (kích thước thật), không theo giấy
  function mcoords(pts) {
    var vp = pts[0].vp, same = vp >= 0;
    for (var i = 1; i < pts.length && same; i++) if (pts[i].vp !== vp) same = false;
    return pts.map(function (p) { return same ? [p.mx, p.my] : [p.x, p.y]; });
  }
  function dist(a, b) { return Math.sqrt((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1])); }
  function polyLen(c, closed) { var L = 0; for (var i = 1; i < c.length; i++) L += dist(c[i - 1], c[i]); if (closed && c.length > 2) L += dist(c[c.length - 1], c[0]); return L; }
  function polyArea(c) { var A = 0; for (var i = 0; i < c.length; i++) { var j = (i + 1) % c.length; A += c[i][0] * c[j][1] - c[j][0] * c[i][1]; } return Math.abs(A) / 2; }
  function describe(m, live) {
    var pts = m.pts ? (live ? m.pts.concat([live]) : m.pts) : [], c = pts.length ? mcoords(pts) : [];
    if (m.type === 'dist') {
      if (c.length < 2) return null;
      var dx = c[1][0] - c[0][0], dy = c[1][1] - c[0][1], L = Math.sqrt(dx * dx + dy * dy);
      return { big: fLen(L), sub: 'ΔX ' + fLen(Math.abs(dx)) + ' · ΔY ' + fLen(Math.abs(dy)) + ' · ∠ ' + fmt(Math.atan2(dy, dx) * 180 / Math.PI, 1) + '°', raw: L };
    }
    if (m.type === 'hor' || m.type === 'ver') {
      if (c.length < 2) return null;
      var hx = Math.abs(c[1][0] - c[0][0]), hy = Math.abs(c[1][1] - c[0][1]), hl = Math.sqrt(hx * hx + hy * hy);
      return m.type === 'hor' ? { big: 'ΔX ' + fLen(hx), sub: 'ΔY ' + fLen(hy) + ' · L ' + fLen(hl), raw: hx } : { big: 'ΔY ' + fLen(hy), sub: 'ΔX ' + fLen(hx) + ' · L ' + fLen(hl), raw: hy };
    }
    if (m.type === 'coord') {
      if (!pts.length || !SP) return null;
      var q0 = pts[0], qx, qy; if (q0.vp >= 0) { var mo = D.spaces[0].off; qx = q0.mx + mo[0]; qy = q0.my + mo[1]; } else { qx = q0.x + SP.off[0]; qy = q0.y + SP.off[1]; }
      var cu = cunit() ? ' ' + cunit() : '', dc = Math.max(SET.dec, 2);
      return { big: 'X ' + fmt(cval(qx), dc) + cu, sub: 'Y ' + fmt(cval(qy), dc) + cu, two: 'Y ' + fmt(cval(qy), dc) + cu };
    }
    if (m.type === 'ang2') { if (m.ang === undefined) return null; var dg = m.ang * 180 / Math.PI; return { big: fmt(dg, 2) + '°', sub: T('góc bù') + ' ' + fmt(180 - dg, 2) + '°' }; }
    if (m.type === 'perp') { if (m.val === undefined) return null; return { big: fLen(m.val), sub: T('vuông góc từ điểm tới đường') }; }
    if (m.type === 'dia') return { big: 'Ø ' + fLen(m.r * 2), sub: 'R ' + fLen(m.r) };
    if (m.type === 'arc') return m.sweep !== undefined ? { big: T('Cung') + ' ' + fLen(m.r * m.sweep), sub: fmt(m.sweep * 180 / Math.PI, 1) + '° · R ' + fLen(m.r) } : { big: T('Chu vi') + ' ' + fLen(m.r * TAU), sub: 'R ' + fLen(m.r) };
    if (m.type === 'chain') {
      if (c.length < 2) return null;
      return { big: T('Tổng') + ' ' + fLen(polyLen(c)), sub: (c.length - 1) + ' × · ' + T('đoạn cuối') + ' ' + fLen(dist(c[c.length - 2], c[c.length - 1])) };
    }
    if (m.type === 'area') {
      if (c.length < 3) return c.length === 2 ? { big: fLen(dist(c[0], c[1])), sub: '' } : null;
      return { big: fArea(polyArea(c)), sub: T('Chu vi') + ' ' + fLen(polyLen(c, true)) };
    }
    if (m.type === 'angle') {
      if (c.length < 3) return c.length === 2 ? { big: fLen(dist(c[0], c[1])), sub: '' } : null;
      var a1 = Math.atan2(c[0][1] - c[1][1], c[0][0] - c[1][0]), a2 = Math.atan2(c[2][1] - c[1][1], c[2][0] - c[1][0]), d = Math.abs(a1 - a2) * 180 / Math.PI;
      if (d > 180) d = 360 - d;
      return { big: fmt(d, 2) + '°', sub: fLen(dist(c[0], c[1])) + ' · ' + fLen(dist(c[1], c[2])) };
    }
    if (m.type === 'rad') {
      var s = 'Ø ' + fLen(m.r * 2);
      if (m.sweep !== undefined) s += ' · ' + T('Cung') + ' ' + fLen(m.r * m.sweep) + ' (' + fmt(m.sweep * 180 / Math.PI, 1) + '°)'; else s += ' · ' + T('Chu vi') + ' ' + fLen(m.r * TAU);
      return { big: 'R ' + fLen(m.r), sub: s };
    }
    if (m.type === 'obj') return { big: (m.closed ? T('Chu vi') : T('Chiều dài')) + ' ' + fLen(m.len), sub: m.closed && m.area > 0 ? T('Diện tích') + ' ' + fArea(m.area) : '' };
    return null;
  }
  function curM() { return { type: M.mode, pts: M.cur }; }
  function needPts() { var m = M.mode; return (m === 'dist' || m === 'hor' || m === 'ver') ? 2 : m === 'angle' ? 3 : m === 'coord' ? 1 : Infinity; }
  // Điểm "tạm": điểm đang ngắm; nếu không có (đang kéo bản vẽ trên cảm ứng) thì lấy tâm vùng nhìn → dây nối + số tạm tính
  function livePt() {
    if (M.hover) return M.hover;
    if (!M.on || !M.cur.length || !SP || isPickNow() || M.cur.length >= needPts()) return null;
    var w = toWorld(cv.clientWidth / 2, (insetTop + cv.clientHeight - insetBot) / 2), h = { x: w[0], y: w[1], kind: 'ctr', vp: -1 };
    inVp(h); return h;
  }
  function resText() {
    var d = null, last = M.done[M.done.length - 1], lab = T(MODE_NAME[M.mode]);
    if (M.on && M.cur.length) { var lp = livePt(); d = describe(curM(), lp) || { big: '…', sub: M.mode === 'perp' ? T('Chạm vào đường thẳng') : '' }; if (lp && lp.kind === 'ctr') lab += ' · ' + T('tạm tính'); }
    else if (M.on && M.pick) d = { big: '…', sub: T('Chạm vào đường thẳng thứ hai') };
    else if (M.on && last && !M.fresh) { d = describe(last); lab = T(MODE_NAME[last.type]); }
    if (d) { $('res-lab').textContent = lab; $('res-big').textContent = d.big; $('res-sub').textContent = d.sub || ''; }
    return d;
  }
  function updateRes() {
    var d = resText();
    $('res').classList.toggle('show', !!d);
    var canDone = M.on && ((M.mode === 'chain' && M.cur.length >= 2) || (M.mode === 'area' && M.cur.length >= 3));
    $('r-done').textContent = canDone ? T('Xong') : T('Đo tiếp');
    $('r-done').style.display = (canDone || (!M.cur.length && !M.pick)) ? '' : 'none';
    $('r-undo').style.display = (M.cur.length || M.pick) ? '' : 'none';
    $('hint').classList.toggle('show', M.on && !d);
    $('hint').textContent = T(HINT[M.mode]);
    layoutChrome();
  }
  function commitPoint(pt) {
    if (!pt) return;
    if (isPickNow()) return;
    if (M.mode === 'perp') { M.cur = [pt]; M.fresh = false; M.hover = null; updateRes(); request(); return; }   // điểm xong, chờ chạm vào đường
    M.cur.push(pt); M.fresh = false;
    if (M.cur.length >= needPts()) { M.done.push({ type: M.mode, pts: M.cur }); M.cur = []; }
    M.hover = null; updateRes(); request();
  }
  function finishCur() {
    if ((M.mode === 'chain' && M.cur.length >= 2) || (M.mode === 'area' && M.cur.length >= 3)) { M.done.push({ type: M.mode, pts: M.cur }); M.fresh = false; }
    else M.fresh = true;                       // "Đo tiếp": giữ các phép đo đã xong trên bản vẽ, bắt đầu phép đo mới
    M.cur = []; M.pick = null; M.hover = null; updateRes(); request();
  }
  function undoPoint() { if (M.pick) M.pick = null; else if (M.cur.length) M.cur.pop(); M.hover = null; updateRes(); request(); }
  function pickObject(sx, sy, rad) {
    var h = findAt(sx, sy, rad, true), a = h && h.item, mode = M.mode, m, geo, Mv = h && h.vp >= 0 ? h.Mv : null;
    if (mode === 'rad' || mode === 'dia' || mode === 'arc') {
      geo = null;
      if (a && a.k === 'C') geo = { k: 'C', x: a.x, y: a.y, r: a.r, a0: a.a0, a1: a.a1 };
      else if (a && a.k === 'P') geo = polyArcAt(a, h.j);                                   // cung bo góc nằm trong đa tuyến
      if (!geo) { var cc = findCircleByCenter(sx, sy, rad); if (cc) { a = cc.item; Mv = null; geo = { k: 'C', x: a.x, y: a.y, r: a.r, a0: a.a0, a1: a.a1 }; } }   // chạm gần tâm cũng được
      if (!geo) { toast(T('Không có đường tròn hay cung ở đây')); return; }
      geo.Mv = Mv; m = { type: mode, r: geo.r, sweep: geo.a0 === undefined ? undefined : geo.a1 - geo.a0, geo: geo };
    } else if (mode === 'obj') {
      if (!a) { toast(T('Không có đối tượng ở đây')); return; }
      if (a.k === 'C') m = { type: 'obj', len: a.r * (a.a0 === undefined ? TAU : a.a1 - a.a0), closed: a.a0 === undefined, area: a.a0 === undefined ? Math.PI * a.r * a.r : 0, geo: { k: 'C', x: a.x, y: a.y, r: a.r, a0: a.a0, a1: a.a1, Mv: Mv } };
      else if (a.k === 'P') {
        var c2 = []; for (var i = 0; i < a.p.length; i += 2) c2.push([a.p[i], a.p[i + 1]]);
        // a.L / a.A: chiều dài và diện tích chính xác (tính từ cung thật, không phải từ các đoạn gãy xấp xỉ)
        m = { type: 'obj', len: a.L !== undefined ? a.L : polyLen(c2, !!a.z), closed: !!a.z, area: a.z ? (a.A !== undefined ? a.A : polyArea(c2)) : 0, geo: { k: 'P', p: a.p, z: a.z, Mv: Mv } };
      } else return;
    } else if (mode === 'ang2' || mode === 'perp') {
      if (!h || !h.seg) { toast(T('Không có đường thẳng ở đây')); return; }
      if (mode === 'ang2') {
        if (!M.pick) { M.pick = { seg: h.seg }; M.fresh = false; updateRes(); request(); return; }
        var s1 = M.pick.seg, s2 = h.seg, d1 = Math.atan2(s1[3] - s1[1], s1[2] - s1[0]), d2 = Math.atan2(s2[3] - s2[1], s2[2] - s2[0]);
        var ang = Math.abs(d1 - d2) % Math.PI; if (ang > Math.PI / 2) ang = Math.PI - ang;
        m = { type: 'ang2', segs: [s1, s2], ang: ang }; M.pick = null;
      } else {
        var p = M.cur[0], inVpP = p.vp >= 0, sg, px, py;
        if (inVpP && h.vp === p.vp) { sg = h.mseg; px = p.mx; py = p.my; }
        else if (!inVpP && !(h.vp >= 0)) { sg = h.seg; px = p.x; py = p.y; }
        else { toast(T('Điểm và đường phải nằm trong cùng một khung nhìn')); return; }
        var ex = sg[2] - sg[0], ey = sg[3] - sg[1], el2 = ex * ex + ey * ey; if (!el2) return;
        var tt = ((px - sg[0]) * ex + (py - sg[1]) * ey) / el2, fx = sg[0] + ex * tt, fy = sg[1] + ey * tt, val = Math.sqrt((px - fx) * (px - fx) + (py - fy) * (py - fy));
        var foot = inVpP ? ap(h.Mv, fx, fy) : [fx, fy];
        m = { type: 'perp', pts: [p], seg: h.seg, foot: foot, val: val }; M.cur = [];
      }
    } else return;
    M.done.push(m); M.fresh = false; updateRes(); request();
  }
  function findCircleByCenter(sx, sy, rad) {
    var w = toWorld(sx, sy), r = rad / view.s, idx = query(SP, w[0] - r, w[1] - r, w[0] + r, w[1] + r), best = null, bd = r;
    for (var i = 0; i < idx.length; i++) { var a = SP.items[idx[i]]; if (a.k !== 'C' || !layerOn[a.l]) continue; var d = dist([a.x, a.y], w); if (d <= bd) { bd = d; best = a; } }
    return best ? { item: best, vp: -1 } : null;
  }

  var AMB = '#facc15';
  function label(x, y, s, strong) {
    ctx.font = (strong ? '700 14px' : '12px') + ' system-ui,sans-serif';
    var w = ctx.measureText(s).width + (strong ? 18 : 10), W = cv.clientWidth, h = strong ? 26 : 22;
    x = Math.max(4 + w / 2, Math.min(W - 4 - w / 2, x));
    ctx.fillStyle = light ? 'rgba(255,255,255,.95)' : 'rgba(40,34,6,.94)'; ctx.strokeStyle = AMB; ctx.lineWidth = strong ? 1.6 : 1; ctx.setLineDash([]);
    ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x - w / 2, y - h / 2, w, h, 8); else ctx.rect(x - w / 2, y - h / 2, w, h); ctx.fill(); ctx.stroke();
    ctx.fillStyle = light ? '#854d0e' : AMB; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y + 0.5);
  }
  function marker(x, y, kind, big) {
    var r = big ? 8 : 5; ctx.strokeStyle = AMB; ctx.fillStyle = AMB; ctx.lineWidth = 2; ctx.setLineDash([]); ctx.beginPath();
    if (kind === 'pt') { ctx.arc(x, y, 5.5, 0, TAU); ctx.fill(); return; }
    if (kind === 'ctr') { ctx.moveTo(x - 11, y); ctx.lineTo(x + 11, y); ctx.moveTo(x, y - 11); ctx.lineTo(x, y + 11); ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, 5, 0, TAU); ctx.stroke(); return; }
    if (kind === 'node') { ctx.arc(x, y, r, 0, TAU); ctx.moveTo(x - r * 0.7, y - r * 0.7); ctx.lineTo(x + r * 0.7, y + r * 0.7); ctx.moveTo(x + r * 0.7, y - r * 0.7); ctx.lineTo(x - r * 0.7, y + r * 0.7); }
    else if (kind === 'qua') { ctx.moveTo(x, y - r); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r, y); ctx.closePath(); }
    else if (kind === 'ins') { ctx.rect(x - r, y - r, r * 1.3, r * 1.3); ctx.rect(x - r * 0.3, y - r * 0.3, r * 1.3, r * 1.3); }
    else if (kind === 'perp') { ctx.moveTo(x - r, y - r); ctx.lineTo(x - r, y + r); ctx.lineTo(x + r, y + r); ctx.moveTo(x - r, y); ctx.lineTo(x, y); ctx.lineTo(x, y + r); }
    else if (kind === 'tan') { ctx.arc(x, y + r * 0.2, r * 0.8, 0, TAU); ctx.moveTo(x - r, y - r * 0.6); ctx.lineTo(x + r, y - r * 0.6); }
    else if (kind === 'gcen') { for (var gi = 0; gi < 3; gi++) { var ga = gi * Math.PI / 3; ctx.moveTo(x - r * Math.cos(ga), y - r * Math.sin(ga)); ctx.lineTo(x + r * Math.cos(ga), y + r * Math.sin(ga)); } }
    else if (kind === 'ext') { ctx.moveTo(x - r, y - r); ctx.lineTo(x + r, y + r); ctx.moveTo(x + r, y - r); ctx.lineTo(x - r, y + r); ctx.rect(x - r, y - r, 2 * r, 2 * r); }
    else if (kind === 'mid') { ctx.moveTo(x, y - r); ctx.lineTo(x + r, y + r * 0.8); ctx.lineTo(x - r, y + r * 0.8); ctx.closePath(); }
    else if (kind === 'cen') ctx.arc(x, y, r, 0, TAU);
    else if (kind === 'int') { ctx.moveTo(x - r, y - r); ctx.lineTo(x + r, y + r); ctx.moveTo(x + r, y - r); ctx.lineTo(x - r, y + r); }
    else if (kind === 'near') { ctx.moveTo(x - r, y - r); ctx.lineTo(x + r, y - r); ctx.lineTo(x - r, y + r); ctx.lineTo(x + r, y + r); ctx.closePath(); }
    else if (kind === 'free') { ctx.moveTo(x - r, y); ctx.lineTo(x + r, y); ctx.moveTo(x, y - r); ctx.lineTo(x, y + r); }
    else ctx.rect(x - r, y - r, 2 * r, 2 * r);
    ctx.stroke();
  }
  function drawOne(m, live) {
    var pts = live ? m.pts.concat([live]) : (m.pts || []), s = pts.map(function (p) { return toScreen(p.x, p.y); }), i, d = describe(m, live);
    var tmp = live && live.kind === 'ctr';          // điểm cuối là tâm màn hình (chưa chốt) → đoạn cuối vẽ nét đứt
    ctx.strokeStyle = AMB; ctx.lineWidth = 2.5; ctx.setLineDash([]); ctx.lineCap = 'round';
    if (m.geo) {
      var g = m.geo, Mx = g.Mv ? mul(V(), g.Mv) : V();
      ctx.save(); ctx.setTransform(dpr * Mx[0], dpr * Mx[1], dpr * Mx[2], dpr * Mx[3], dpr * Mx[4], dpr * Mx[5]);
      ctx.lineWidth = 3 / Math.sqrt(Math.abs(Mx[0] * Mx[3] - Mx[1] * Mx[2])); ctx.beginPath();
      if (g.k === 'C') { if (g.a0 === undefined) ctx.arc(g.x, g.y, g.r, 0, TAU); else ctx.arc(g.x, g.y, g.r, g.a0, g.a1); }
      else { ctx.moveTo(g.p[0], g.p[1]); for (i = 2; i < g.p.length; i += 2) ctx.lineTo(g.p[i], g.p[i + 1]); if (g.z) ctx.closePath(); }
      ctx.stroke(); ctx.restore();
      var an = g.k === 'C' ? ap(Mx, g.x, g.y) : ap(Mx, g.p[0], g.p[1]);
      if (g.k === 'C') marker(an[0], an[1], 'free');
      if (d) label(an[0], an[1] - 22, d.big, true);
      return;
    }
    var hl = function (sg) { var q1 = toScreen(sg[0], sg[1]), q2 = toScreen(sg[2], sg[3]); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(q1[0], q1[1]); ctx.lineTo(q2[0], q2[1]); ctx.stroke(); ctx.lineWidth = 2.5; return [q1, q2]; };
    if (m.type === 'ang2') {
      var e1 = hl(m.segs[0]), e2 = hl(m.segs[1]), xi = lineLine(m.segs[0], m.segs[1], false) || lineLine(m.segs[0], m.segs[1], true), lp2;
      if (xi) { lp2 = toScreen(xi[0], xi[1]); var W2 = cv.clientWidth, H2 = cv.clientHeight; if (lp2[0] < 0 || lp2[0] > W2 || lp2[1] < 0 || lp2[1] > H2) lp2 = null; else marker(lp2[0], lp2[1], 'pt'); }
      if (!lp2) lp2 = [(e1[0][0] + e1[1][0] + e2[0][0] + e2[1][0]) / 4, (e1[0][1] + e1[1][1] + e2[0][1] + e2[1][1]) / 4];
      if (d) label(lp2[0], lp2[1] - 24, d.big, true);
      return;
    }
    if (m.type === 'perp' && m.foot) {
      hl(m.seg); var fp = toScreen(m.foot[0], m.foot[1]);
      ctx.setLineDash([5, 5]); var sa = toScreen(m.seg[0], m.seg[1]); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(sa[0], sa[1]); ctx.lineTo(fp[0], fp[1]); ctx.stroke(); ctx.setLineDash([]); ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(s[0][0], s[0][1]); ctx.lineTo(fp[0], fp[1]); ctx.stroke(); marker(s[0][0], s[0][1], 'pt'); marker(fp[0], fp[1], 'perp');
      if (d) label((s[0][0] + fp[0]) / 2, (s[0][1] + fp[1]) / 2 - 18, d.big, true);
      return;
    }
    if (m.type === 'coord') {
      if (s.length) { marker(s[0][0], s[0][1], 'ctr'); if (d) { label(s[0][0], s[0][1] - 44, d.big, true); label(s[0][0], s[0][1] - 18, d.two, true); } }
      return;
    }
    if ((m.type === 'hor' || m.type === 'ver') && s.length === 2) {
      var cn = m.type === 'hor' ? [s[1][0], s[0][1]] : [s[0][0], s[1][1]];
      if (tmp) ctx.setLineDash([7, 6]);
      ctx.beginPath(); ctx.moveTo(s[0][0], s[0][1]); ctx.lineTo(cn[0], cn[1]); ctx.stroke();
      ctx.setLineDash([4, 5]); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(cn[0], cn[1]); ctx.lineTo(s[1][0], s[1][1]); ctx.stroke(); ctx.setLineDash([]); ctx.lineWidth = 2.5;
      marker(s[0][0], s[0][1], 'pt'); if (!tmp) marker(s[1][0], s[1][1], 'pt'); marker(cn[0], cn[1], 'perp');
      if (d) label((s[0][0] + cn[0]) / 2, (s[0][1] + cn[1]) / 2 - (m.type === 'hor' ? 18 : 0), d.big, true);
      return;
    }
    var nSolid = tmp ? s.length - 1 : s.length;
    if (nSolid >= 2) {
      ctx.beginPath(); ctx.moveTo(s[0][0], s[0][1]); for (i = 1; i < nSolid; i++) ctx.lineTo(s[i][0], s[i][1]);
      if (m.type === 'area' && nSolid >= 3 && !tmp) { ctx.closePath(); ctx.globalAlpha = 0.16; ctx.fillStyle = AMB; ctx.fill(); ctx.globalAlpha = 1; }
      ctx.stroke();
    }
    if (tmp && s.length >= 2) {
      ctx.setLineDash([7, 6]); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(s[s.length - 2][0], s[s.length - 2][1]); ctx.lineTo(s[s.length - 1][0], s[s.length - 1][1]); ctx.stroke(); ctx.setLineDash([]);
    }
    for (i = 0; i < nSolid; i++) marker(s[i][0], s[i][1], 'pt');
    if (!d) return;
    if (m.type === 'dist' && s.length === 2) label((s[0][0] + s[1][0]) / 2, (s[0][1] + s[1][1]) / 2 - 18, d.big, true);
    else if (m.type === 'chain' && s.length >= 2) {
      var c = mcoords(pts);
      if (s.length <= 12) for (i = 1; i < s.length; i++) if (dist(s[i - 1], s[i]) > 60) label((s[i - 1][0] + s[i][0]) / 2, (s[i - 1][1] + s[i][1]) / 2, fLen(dist(c[i - 1], c[i])));
      label(s[s.length - 1][0], s[s.length - 1][1] - 24, d.big, true);
    } else if (m.type === 'area' && s.length >= 3) {
      var cx = 0, cy = 0; for (i = 0; i < s.length; i++) { cx += s[i][0]; cy += s[i][1]; } label(cx / s.length, cy / s.length, d.big.split(' = ')[0], true);
    } else if (m.type === 'angle' && s.length === 3) {
      var a1 = Math.atan2(s[0][1] - s[1][1], s[0][0] - s[1][0]), a2 = Math.atan2(s[2][1] - s[1][1], s[2][0] - s[1][0]), df = ((a2 - a1) % TAU + TAU) % TAU;
      ctx.beginPath(); ctx.arc(s[1][0], s[1][1], 26, a1, a2, df > Math.PI); ctx.stroke();
      var am = a1 + (df > Math.PI ? df - TAU : df) / 2; label(s[1][0] + 48 * Math.cos(am), s[1][1] + 48 * Math.sin(am), d.big, true);
    } else if (s.length === 2) label((s[0][0] + s[1][0]) / 2, (s[0][1] + s[1][1]) / 2 - 18, d.big);
  }
  // Mũi tên ở mép màn hình chỉ về điểm vừa đặt khi điểm đó đã trôi ra ngoài; chạm vào mũi tên → bản vẽ quay lại điểm đó
  function drawArrow() {
    M.arrow = null;
    var last = M.cur[M.cur.length - 1]; if (!last) return;
    var W = cv.clientWidth, H = cv.clientHeight, s = toScreen(last.x, last.y), m = 30, x0 = m, y0 = insetTop + m, x1 = W - m, y1 = H - insetBot - m;
    if (s[0] >= 0 && s[0] <= W && s[1] >= insetTop && s[1] <= H - insetBot) return;
    var cx = W / 2, cy = (insetTop + H - insetBot) / 2, dx = s[0] - cx, dy = s[1] - cy, t = Infinity;
    if (dx > 0) t = Math.min(t, (x1 - cx) / dx); else if (dx < 0) t = Math.min(t, (x0 - cx) / dx);
    if (dy > 0) t = Math.min(t, (y1 - cy) / dy); else if (dy < 0) t = Math.min(t, (y0 - cy) / dy);
    if (!isFinite(t)) return;
    var ax = cx + dx * t, ay = cy + dy * t, an = Math.atan2(dy, dx);
    ctx.setLineDash([]); ctx.fillStyle = light ? 'rgba(255,255,255,.95)' : 'rgba(40,34,6,.94)'; ctx.strokeStyle = AMB; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(ax, ay, 20, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.translate(ax, ay); ctx.rotate(an); ctx.fillStyle = AMB; ctx.beginPath(); ctx.moveTo(11, 0); ctx.lineTo(-6, -8); ctx.lineTo(-2, 0); ctx.lineTo(-6, 8); ctx.closePath(); ctx.fill(); ctx.restore();
    M.arrow = { x: ax, y: ay, px: last.x, py: last.y };
  }
  function centerOn(x, y) {
    placeAt(x, y, cv.clientWidth / 2, (insetTop + cv.clientHeight - insetBot) / 2); request();
  }
  function drawMeasure() {
    M.arrow = null;
    if (!M.done.length && !M.on) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalAlpha = 1;
    for (var i = 0; i < M.done.length; i++) drawOne(M.done[i], null);
    if (!M.on) return;
    var lp = livePt();
    if (M.cur.length) { drawOne(curM(), lp); drawArrow(); }
    if (M.pick) { var k1 = toScreen(M.pick.seg[0], M.pick.seg[1]), k2 = toScreen(M.pick.seg[2], M.pick.seg[3]); ctx.strokeStyle = AMB; ctx.setLineDash([]); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(k1[0], k1[1]); ctx.lineTo(k2[0], k2[1]); ctx.stroke(); }
    if (lp) {
      var h = toScreen(lp.x, lp.y); marker(h[0], h[1], lp.kind, true);
      if (lp.kind !== 'ctr' && !isPickNow()) { ctx.font = '11.5px system-ui,sans-serif'; ctx.fillStyle = AMB; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(T(KIND[lp.kind]), h[0] + 13, h[1] + 14); }
    }
    if (M.cur.length && !M.hover) resText();      // số tạm tính đổi theo lúc kéo / zoom
  }
  function showCoord(pt) {
    $('coord').style.display = pt && SP ? '' : 'none';
    if (!pt || !SP) { $('coord').textContent = ''; return; }
    var x, y; if (pt.vp >= 0) { var o = D.spaces[0].off; x = pt.mx + o[0]; y = pt.my + o[1]; } else { x = pt.x + SP.off[0]; y = pt.y + SP.off[1]; }
    var cu = cunit() ? ' ' + cunit() : '';
    $('coord').textContent = 'X ' + fmt(cval(x), 2) + '   Y ' + fmt(cval(y), 2) + cu;
  }

  // ── Con trỏ / cử chỉ ────────────────────────────────────────────────────
  // Cảm ứng khi đang đo:  chạm nhanh = đặt điểm · 1 ngón kéo = di chuyển bản vẽ · 2 ngón = zoom · nhấn giữ rồi kéo = ngắm bằng kính lúp.
  // Nhờ vậy đặt điểm đầu xong vẫn kéo / zoom tới chỗ khác rồi mới chạm điểm cuối (điểm đã đặt lưu theo toạ độ bản vẽ).
  var ptrs = new Map(), pinch = null, pan = null, aiming = false, multi = false, moved = false, lpTimer = 0, edge = false, lp = $('loupe'), lctx = lp.getContext('2d');
  var HOLD_MS = 320;
  function pos(e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  function aimAt(x, y, touch) {
    var isObj = isPickNow();
    var h = isObj ? null : findAt(x, y, touch ? 26 : 13, false);
    if (!h && !isObj) { var w = toWorld(x, y); h = { x: w[0], y: w[1], kind: 'free', vp: -1 }; inVp(h); }
    M.hover = h; showCoord(h); updateRes();
  }
  function inVp(h) {   // điểm tự do nằm trong khung nhìn → gắn toạ độ mô hình để đo ra kích thước thật
    for (var i = 0; i < SP.vps.length; i++) {
      var vp = SP.vps[i]; if (Math.abs(h.x - vp.x) > vp.w / 2 || Math.abs(h.y - vp.y) > vp.h / 2) continue;
      var mw = ap(inv(vpMatrix(vp)), h.x, h.y); h.vp = i; h.mx = mw[0]; h.my = mw[1]; return;
    }
  }
  function loupe(x, y) {
    drawNow();
    var Z = 3, sz = 132, src = sz / Z;
    lctx.setTransform(1, 0, 0, 1, 0, 0); lctx.fillStyle = light ? '#fff' : '#0f1524'; lctx.fillRect(0, 0, 264, 264);
    lctx.imageSmoothingEnabled = false;
    lctx.drawImage(cv, (x - src / 2) * dpr, (y - src / 2) * dpr, src * dpr, src * dpr, 0, 0, 264, 264);
    lctx.strokeStyle = light ? 'rgba(0,0,0,.45)' : 'rgba(255,255,255,.5)'; lctx.lineWidth = 1; lctx.beginPath();
    lctx.moveTo(132, 96); lctx.lineTo(132, 168); lctx.moveTo(96, 132); lctx.lineTo(168, 132); lctx.stroke();
    var lx = Math.max(70, Math.min(cv.clientWidth - 70, x)), ly = y - 150;
    if (ly - 66 < 8) { ly = y; lx = x > cv.clientWidth / 2 ? x - 150 : x + 150; }
    lp.style.left = (lx - 66) + 'px'; lp.style.top = (ly - 66) + 'px'; lp.style.display = 'block';
  }
  function takeSnap() {
    if (lastMs < 45) { snapShot = null; return; }
    var c = snapShot && snapShot.c || document.createElement('canvas'); c.width = cv.width; c.height = cv.height;
    c.getContext('2d').drawImage(cv, 0, 0); snapShot = { c: c, s: view.s, ox: view.ox, oy: view.oy, slow: true };
  }
  function endGesture() { if (gestureOn) { gestureOn = false; request(); } }

  cv.addEventListener('pointerdown', function (e) {
    closeMenus();
    if (!SP) return;
    try { cv.setPointerCapture(e.pointerId); } catch (er) {}
    var p = pos(e), id = e.pointerId; ptrs.set(id, { x: p[0], y: p[1], sx: p[0], sy: p[1], type: e.pointerType });
    clearTimeout(lpTimer); lpTimer = 0;
    if (ptrs.size === 1 && ZW) { ZW.a = p; ZW.b = p; multi = false; moved = false; pan = null; e.preventDefault(); return; }
    if (ptrs.size === 1) {
      multi = false; moved = false; aiming = false; edge = p[1] < 30;
      pan = { x: p[0], y: p[1], ox: view.ox, oy: view.oy }; takeSnap();
      if (M.on && e.pointerType !== 'mouse' && !isPickNow()) {
        lpTimer = setTimeout(function () {
          lpTimer = 0; var t = ptrs.get(id);
          if (!t || ptrs.size !== 1 || moved) return;
          aiming = true; pan = null; try { navigator.vibrate && navigator.vibrate(12); } catch (er) {}
          aimAt(t.x, t.y, true); loupe(t.x, t.y);
        }, HOLD_MS);
      }
    } else if (ptrs.size === 2) {
      multi = true; aiming = false; lp.style.display = 'none'; M.hover = null;
      var a = Array.from(ptrs.values()); takeSnap(); gestureOn = true;
      pinch = { d: Math.max(10, dist([a[0].x, a[0].y], [a[1].x, a[1].y])), cx: (a[0].x + a[1].x) / 2, cy: (a[0].y + a[1].y) / 2, s: view.s, ox: view.ox, oy: view.oy };
      pan = null;
    }
    e.preventDefault();
  });
  cv.addEventListener('pointermove', function (e) {
    if (!SP) return;
    var p = pos(e), t = ptrs.get(e.pointerId);
    if (!t) {
      if (e.pointerType !== 'mouse') return;
      if (M.on) { aimAt(p[0], p[1], false); request(); } else { var w = toWorld(p[0], p[1]); showCoord({ x: w[0], y: w[1], vp: -1 }); }
      return;
    }
    t.x = p[0]; t.y = p[1];
    if (ZW && ZW.a && ptrs.size === 1) { ZW.b = p; request(); return; }
    if (!moved && Math.abs(p[0] - t.sx) + Math.abs(p[1] - t.sy) > 8) { moved = true; if (!aiming) { clearTimeout(lpTimer); lpTimer = 0; } }
    if (ptrs.size >= 2 && pinch) {
      var a = Array.from(ptrs.values()), d = Math.max(10, dist([a[0].x, a[0].y], [a[1].x, a[1].y])), cx = (a[0].x + a[1].x) / 2, cy = (a[0].y + a[1].y) / 2;
      var fs = SP.fitS || 1, s = Math.max(fs * 1e-3, Math.min(fs * 1e6, pinch.s * d / pinch.d)), f = s / pinch.s;
      view.s = s; view.ox = cx - (pinch.cx - pinch.ox) * f; view.oy = cy - (pinch.cy - pinch.oy) * f; request();
    } else if (aiming) {
      aimAt(p[0], p[1], true); loupe(p[0], p[1]);
    } else if (pan && !multi && moved) {
      if (edge && p[1] - t.sy > 36) { edge = false; showTop(4000); }
      if (M.hover && e.pointerType !== 'mouse') M.hover = null;
      gestureOn = true; view.ox = pan.ox + p[0] - pan.x; view.oy = pan.oy + p[1] - pan.y; request();
    }
  });
  function up(e) {
    var t = ptrs.get(e.pointerId); if (!t) return;
    var p = pos(e), touch = e.pointerType !== 'mouse'; ptrs.delete(e.pointerId);
    clearTimeout(lpTimer); lpTimer = 0;
    if (ptrs.size < 2) pinch = null;
    if (ptrs.size === 0 && ZW && ZW.a) { var zw = ZW; ZW = null; zwEnd(zw, p); return; }
    if (ptrs.size === 0) {
      lp.style.display = 'none';
      var cancel = e.type === 'pointercancel';
      if (!M.on && !multi && !cancel && !moved && !aiming) tapIdle(p[0], p[1], touch);
      if (M.on && !multi && !cancel) {
        if (aiming) { aimAt(p[0], p[1], true); tapMeasure(p[0], p[1], true); }
        else if (!moved) {
          if (M.arrow && dist([M.arrow.x, M.arrow.y], p) < 30) centerOn(M.arrow.px, M.arrow.py);     // chạm mũi tên → về điểm vừa đặt
          else { aimAt(p[0], p[1], touch); tapMeasure(p[0], p[1], touch); }
        }
      }
      aiming = false; pan = null; endGesture(); request();
    } else if (ptrs.size === 1) {            // còn 1 ngón sau khi zoom: tiếp tục kéo, không coi là chạm đo
      var r = Array.from(ptrs.values())[0]; pan = { x: r.x, y: r.y, ox: view.ox, oy: view.oy };
    }
  }
  function tapMeasure(x, y, touch) {
    if (isPickNow()) pickObject(x, y, touch ? 26 : 13); else commitPoint(M.hover);
    if (touch) { M.hover = null; updateRes(); }
  }
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', function (e) { if (!SP) return; e.preventDefault(); var p = pos(e); zoomAt(p[0], p[1], Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0018))); }, { passive: false });
  cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });

  // ── Giao diện ───────────────────────────────────────────────────────────
  var toastT = 0, topT = 0;
  function toast(s, ms) { var t = $('toast'); t.textContent = s; t.style.display = 'block'; clearTimeout(toastT); toastT = setTimeout(function () { t.style.display = 'none'; }, ms || 2600); }
  function over(big, sub, btn, spin) {
    $('over').classList.add('show'); $('ov-big').textContent = big || ''; $('ov-sub').textContent = sub || '';
    $('spin').style.display = spin ? '' : 'none';
    var b = $('ov-btn'); b.style.display = btn ? '' : 'none'; b.textContent = btn || '';
    var dd = $('ov-det'); if (dd) dd.style.display = 'none';
  }
  function hideOver() { $('over').classList.remove('show'); var d = $('ov-det'); if (d) d.style.display = 'none'; }
  // 3.26: dòng "Chi tiết kỹ thuật" dưới thông báo lỗi — bước + 3 khung đầu của vết lỗi (tên tệp:dòng), để người dùng chụp gửi khi không mở được bản vẽ
  function errDetail(e, step) {
    var d = $('ov-det');
    if (!d) { d = document.createElement('div'); d.id = 'ov-det'; d.style.cssText = 'margin:14px auto 0;max-width:92%;font:11.5px/1.45 ui-monospace,Menlo,Consolas,monospace;opacity:.7;white-space:pre-wrap;word-break:break-word;text-align:left'; var b = $('ov-btn'); b.parentNode.insertBefore(d, b.nextSibling); }
    var st = String((e && (e.wstack || e.stack)) || '').split('\n').filter(function (l) { return /\bat\b|@/.test(l); }).slice(0, 3)
      .map(function (l) { return l.trim().replace(/\(?(?:https?|file|blob):[^)\s]*\/([^\/?)\s:]+)(?:\?[^:)\s]*)?:(\d+):(\d+)\)?/g, '$1:$2:$3'); });
    var sn = step === 'flat' ? T('dựng nét vẽ') : step === 'show' ? T('hiển thị') : T('đọc tệp');
    d.textContent = T('Chi tiết kỹ thuật') + ' · ' + sn + ' · ' + (VER || '') + (st.length ? '\n' + st.join('\n') : '');
    d.style.display = '';
  }
  // Thanh tên tệp: ẩn mặc định; hiện ms mili-giây (0 = giữ tới khi chạm ra ngoài)
  function showTop(ms) { $('top').classList.add('show'); clearTimeout(topT); if (ms) topT = setTimeout(hideTop, ms); }
  function hideTop() { clearTimeout(topT); $('top').classList.remove('show'); }
  function closeMenus() { $('mode-menu').classList.remove('show'); $('unit-menu').classList.remove('show'); if ($('top').classList.contains('show')) hideTop(); }
  var SHEETS = ['sh-layers', 'sh-snap', 'sh-hist', 'sh-sp', 'sh-set', 'sh-find', 'sh-stat', 'sh-exp'];
  function sheet(id, on) {
    SHEETS.forEach(function (s) { $(s).classList.toggle('show', !!on && s === id); });
    $('shade').classList.toggle('show', !!on);
  }
  function sheetOpen() { return SHEETS.some(function (s) { return $(s).classList.contains('show'); }); }
  function setMeasure(on) {
    M.on = on; M.cur = []; M.pick = null; M.hover = null; M.fresh = false;
    cv.style.cursor = on ? 'crosshair' : 'default';
    fanPaint(); updateRes(); request();
  }
  function setMode(m) {
    M.mode = m; M.cur = []; M.pick = null; M.hover = null; M.fresh = true;
    Array.prototype.forEach.call(document.querySelectorAll('#mode-menu button'), function (b) { b.classList.toggle('on', b.dataset.mode === m); });
    $('mode-chip-t').innerHTML = '<b></b><span></span>'; $('mode-chip-t').firstChild.textContent = MODE_IC[m]; $('mode-chip-t').lastChild.textContent = T(MODE_NAME[m]);
    updateRes(); request();
  }
  function setSpace(i) {
    spIx = i; SP = D.spaces[i]; M.cur = []; M.done = []; M.hover = null; SEL = null; infoClose();
    updateRes(); fanBuild(); fit(); paintTitle();
  }
  function buildSpaces() {
    var box = $('sp-list'); box.innerHTML = '';
    D.spaces.forEach(function (s, i) {
      var b = document.createElement('button'); b.textContent = s.name; b.style.cssText = 'display:block;width:100%;text-align:left;margin:4px 0';
      b.classList.toggle('on', i === spIx); b.onclick = function () { sheet(null, false); setSpace(i); }; box.appendChild(b);
    });
  }
  var lyCount = null;
  function buildLayers() {
    var box = $('ly-list'); box.innerHTML = '';
    if (!lyCount) { lyCount = {}; D.spaces.forEach(function (sp) { for (var k = 0; k < sp.items.length; k++) { var l = sp.items[k].l; lyCount[l] = (lyCount[l] || 0) + 1; } }); }
    var f = norm($('ly-q').value || '');
    var order = used.slice().sort(function (a, b) { return D.layers[a].name.localeCompare(D.layers[b].name, undefined, { numeric: true }); });
    var shown = order.filter(function (i) { return !f || norm(D.layers[i].name).indexOf(f) >= 0; });
    shown.forEach(function (i) {
      var L = D.layers[i], row = document.createElement('label'); row.className = 'lyr';
      var cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = !!layerOn[i]; cb.onchange = function () { layerOn[i] = cb.checked; request(); };
      var sw = document.createElement('i'); sw.style.background = css(L.c);
      var nm = document.createElement('b'); nm.textContent = L.name;
      var ct = document.createElement('small'); ct.textContent = fmt(lyCount[i] || 0, 0);
      var only = document.createElement('button'); only.className = 'only'; only.textContent = '◎'; only.title = T('Chỉ hiện lớp này');
      only.onclick = function (ev) { ev.preventDefault(); ev.stopPropagation(); isolateLayer(i); buildLayers(); };
      row.appendChild(cb); row.appendChild(sw); row.appendChild(nm); row.appendChild(ct); row.appendChild(only); box.appendChild(row);
    });
    $('ly-title').textContent = T('Lớp') + ' (' + (f ? shown.length + '/' : '') + order.length + ')';
  }
  function isolateLayer(i) { used.forEach(function (k) { layerOn[k] = k === i; }); request(); toast(T('Chỉ hiện lớp') + ' ' + D.layers[i].name); }
  function allLayers(on) { used.forEach(function (i) { layerOn[i] = on; }); buildLayers(); request(); }
  // Lịch sử: các phép đo đã xong; chạm một dòng → bản vẽ zoom tới phép đo đó
  function buildHistory() {
    var box = $('hi-list'); box.innerHTML = '';
    $('hi-title').textContent = T('Lịch sử') + ' (' + M.done.length + ')'; $('s-csv').disabled = !M.done.length;
    if (!M.done.length) { var n = document.createElement('div'); n.className = 'note'; n.textContent = T('Chưa có phép đo nào'); box.appendChild(n); return; }
    M.done.forEach(function (m, i) {
      var d = describe(m) || { big: '', sub: '' }, row = document.createElement('div'); row.className = 'row';
      var g = document.createElement('div'); g.className = 'grow';
      g.innerHTML = '<span class="v"></span><small></small>'; g.firstChild.textContent = (i + 1) + '. ' + MODE_IC[m.type] + ' ' + d.big; g.lastChild.textContent = T(MODE_NAME[m.type]) + (d.sub ? ' · ' + d.sub : '');
      g.onclick = function () { sheet(null, false); zoomToMeasure(m); };
      var x = document.createElement('button'); x.textContent = '🗑'; x.onclick = function () { M.done.splice(i, 1); buildHistory(); updateRes(); request(); };
      row.appendChild(g); row.appendChild(x); box.appendChild(row);
    });
  }
  function zoomToMeasure(m) {
    var xs = [], ys = [], i;
    if (m.pts) m.pts.forEach(function (p) { xs.push(p.x); ys.push(p.y); });
    if (m.foot) { xs.push(m.foot[0]); ys.push(m.foot[1]); }
    if (m.segs) m.segs.forEach(function (g) { xs.push(g[0], g[2]); ys.push(g[1], g[3]); });
    if (m.geo) {
      var g = m.geo, Mv = g.Mv || [1, 0, 0, 1, 0, 0], q;
      if (g.k === 'C') { [[g.x - g.r, g.y - g.r], [g.x + g.r, g.y + g.r]].forEach(function (c) { q = ap(Mv, c[0], c[1]); xs.push(q[0]); ys.push(q[1]); }); }
      else for (i = 0; i < g.p.length; i += 2) { q = ap(Mv, g.p[i], g.p[i + 1]); xs.push(q[0]); ys.push(q[1]); }
    }
    if (!xs.length) return;
    var x0 = Math.min.apply(0, xs), x1 = Math.max.apply(0, xs), y0 = Math.min.apply(0, ys), y1 = Math.max.apply(0, ys);
    var W = cv.clientWidth, H = cv.clientHeight - insetTop - insetBot;
    pushView(); fitBox(x0, y0, x1, y1, W - 120, H - 140, cv.clientWidth / 2, (insetTop + cv.clientHeight - insetBot) / 2, (SP.fitS || 1) * 1e5); request();
  }
  function buildSettings() {
    var sel = $('set-unit'), sd = $('set-disp'), fu = (D && UM[D.units]) ? D.units : T('chưa ghi → coi như mm'); sel.innerHTML = ''; sd.innerHTML = '';
    [['auto', T('Theo tệp') + ' (' + fu + ')'], ['mm', 'mm'], ['cm', 'cm'], ['m', 'm'], ['in', 'inch'], ['ft', 'feet']].forEach(function (o) {
      var op = document.createElement('option'); op.value = o[0]; op.textContent = o[1]; sel.appendChild(op);
    });
    DISP.forEach(function (k) { var op = document.createElement('option'); op.value = k; op.textContent = k === 'auto' ? T('Giữ nguyên (theo bản vẽ)') : k === 'ftin' ? "ft-in  (18'-6 9/16\")" : k === 'in' ? 'inch' : k === 'ft' ? 'feet' : k; sd.appendChild(op); });
    sel.value = SET.src; sd.value = SET.unit; $('set-dec').value = String(SET.dec);
    $('set-scale-val').textContent = '× ' + fmt(SET.calib, 6).replace(/[,.]?0+$/, '');
    $('set-bg').textContent = light ? T('Nền tối') : T('Nền sáng');
    $('set-rot').textContent = '↻ ' + ((view.r || 0) * 90) + '°';
    $('set-lw').textContent = SET.lw ? T('Bật') : T('Tắt'); $('set-lw').classList.toggle('on', SET.lw);
    var info = '';
    if (D) {
      info = fileName + ' · ' + (D.version || '') + ' · ' + fmt(D.total, 0) + ' ' + T('đối tượng');
      var sk = Object.keys(D.skipped || {});
      if (sk.length) info += '\n' + T('Không hiện được') + ': ' + sk.map(function (k) { return k + ' ×' + D.skipped[k]; }).join(', ');
      var pw = partialText(); if (pw) info += '\n' + T('Có phần không hiện đầy đủ') + ': ' + pw;
      if (D.xrefs && D.xrefs.length) info += '\n' + T('Bản vẽ tham chiếu ngoài (xref) chưa mở') + ': ' + D.xrefs.join(', ');
    }
    $('set-info').textContent = info; $('set-info').style.whiteSpace = 'pre-line';
  }
  function setLight(v) { light = v; AMB = v ? '#ca8a04' : '#facc15'; document.body.classList.toggle('light', v); try { localStorage.setItem('cad_light', v ? '1' : '0'); } catch (e) {} request(); }
  function setScaleFromLast() {
    var last = null; for (var i = M.done.length - 1; i >= 0; i--) if (M.done[i].type === 'dist') { last = M.done[i]; break; }
    var d = last && describe(last); if (!d || !(d.raw > 0)) { toast(T('Hãy đo một đoạn (Khoảng cách) trước')); return; }
    var u = unitLabel(), f0 = lenFactor(), v = prompt(T('Chiều dài thật của đoạn vừa đo') + (u ? ' (' + u + ')' : '') + ':', String(+(d.raw * SET.calib * f0).toFixed(3)));   // nhập theo đơn vị hiển thị (ft-in: nhập inch)
    if (v === null) return; v = parseFloat(String(v).replace(/\s/g, '').replace(',', '.'));
    if (!(v > 0)) return; SET.calib = v / (d.raw * f0); buildSettings(); updateRes(); request();
  }
  function savePngScreen() {
    drawNow();
    var name = (fileName || 'cad').replace(/\.(dwg|dxf)$/i, '') + '.png', url = cv.toDataURL('image/png');
    if (EMBED) parent.postMessage({ type: 'easypdf-cad-save-png', dataUrl: url, name: name }, location.origin);
    else { var a = document.createElement('a'); a.href = url; a.download = name; a.click(); }
    toast(T('Đã lưu ảnh'));
  }
  function handleBack() {
    if (sheetOpen()) { sheet(null, false); return true; }
    if ($('mode-menu').classList.contains('show')) { $('mode-menu').classList.remove('show'); return true; }
    if ($('unit-menu').classList.contains('show')) { $('unit-menu').classList.remove('show'); return true; }
    if (M.on) { if (M.cur.length || M.pick) undoPoint(); else setMeasure(false); return true; }
    if (qrOpen()) { qrStop(); return true; }
    if (ZW) { ZW = null; toast(T('Đã huỷ')); request(); return true; }
    if (NOTE_MODE) { NOTE_MODE = false; toast(T('Đã huỷ')); return true; }
    if (SEL) { infoClose(); return true; }
    return false;
  }
  // Trang chủ: trong app → báo trang mẹ đóng trình xem rồi về màn hình chính (đóng cả tài liệu đang mở, app tự hỏi nếu chưa lưu)
  function goHome() { if (EMBED) parent.postMessage({ type: 'easypdf-cad-home' }, location.origin); else { D = SP = null; setMeasure(false); welcome(); request(); } }
  function setDisp(k) { SET.unit = k; try { localStorage.setItem('cad_unit', k); } catch (e) {} paintUnit(); updateRes(); request(); }
  function buildUnitMenu() {
    var box = $('unit-menu'); box.innerHTML = '';
    DISP.forEach(function (k) {
      var b = document.createElement('button');
      b.textContent = k === 'auto' ? T('Theo bản vẽ') + ' (' + (srcUnit() || T('chưa ghi đơn vị')) + ')' : k === 'ftin' ? "ft-in  (18'-6 9/16\")" : k === 'in' ? 'in  (inch)' : k === 'ft' ? 'ft  (feet)' : k;
      b.classList.toggle('on', SET.unit === k); b.onclick = function () { box.classList.remove('show'); setDisp(k); }; box.appendChild(b);
    });
    if (!srcUnit()) { var n = document.createElement('div'); n.className = 'note'; n.textContent = T('Bản vẽ không ghi đơn vị — coi là mm khi đổi.'); box.appendChild(n); }
  }
  function closeMe() { if (EMBED) parent.postMessage({ type: 'easypdf-cad-close' }, location.origin); else { D = SP = null; setMeasure(false); welcome(); request(); } }

  // ── Menu quạt (góc dưới-trái) ───────────────────────────────────────────
  // Các mục nằm trên một cung 1/4 đường tròn; nhiều hơn 4 mục thì vuốt theo cung để xoay ra mục khác.
  var ICON = {
    ruler: '<path d="M3 16 16 3l5 5L8 21z"/><path d="M7 14l2 2M10 11l2 2M13 8l2 2"/>',
    layers: '<path d="M12 3 2 8l10 5 10-5z"/><path d="M2 12l10 5 10-5M2 16l10 5 10-5"/>',
    magnet: '<path d="M5 3v9a7 7 0 0 0 14 0V3h-5v9a2 2 0 0 1-4 0V3z"/><path d="M5 7h5M14 7h5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    grid: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 9v12"/>',
    gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/>',
    note: '<path d="M5 3h10l4 4v14H5z"/><path d="M15 3v4h4M8 11h8M8 15h8M8 19h5"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    share: '<path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 13v7h14v-7"/>'
  };
  function svg(n) { return '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[n] + '</svg>'; }
  var FAN = { items: [], rot: 0, step: 21, r: 146, drag: null };
  function fanItems() {
    var a = [{ id: 'measure', ic: 'ruler', t: 'Đo' }, { id: 'find', ic: 'search', t: 'Tìm' }, { id: 'layers', ic: 'layers', t: 'Lớp' }];
    if (EMBED) a.push({ id: 'note', ic: 'note', t: 'Ghi chú' });
    a.push({ id: 'stat', ic: 'chart', t: 'Thống kê' }, { id: 'exp', ic: 'share', t: 'Xuất' }, { id: 'snap', ic: 'magnet', t: 'Bắt điểm' }, { id: 'hist', ic: 'clock', t: 'Lịch sử' });
    if (D && D.spaces.length > 1) a.push({ id: 'sp', ic: 'grid', t: 'Bố cục' });
    a.push({ id: 'set', ic: 'gear', t: 'Tuỳ chọn' });
    return a;
  }
  function fanBuild() {
    var f = $('fan'); Array.prototype.slice.call(f.querySelectorAll('.fi')).forEach(function (b) { b.remove(); });
    FAN.items = fanItems(); FAN.rot = Math.min(FAN.rot, fanMax());
    FAN.items.forEach(function (it) {
      var b = document.createElement('button'); b.className = 'fi'; b.dataset.id = it.id;
      b.innerHTML = svg(it.ic) + '<span></span>'; b.lastChild.textContent = T(it.t);
      f.insertBefore(b, $('fan-c')); it.el = b;
    });
    $('fan-tip').textContent = '↶ ' + T('Vuốt để xoay') + ' ↷';
    fanPaint();
  }
  function fanMax() { return Math.max(0, (FAN.items.length - 4) * FAN.step); }
  function fanPaint() {
    var sb = 0; try { sb = parseFloat(getComputedStyle($('fan-c')).bottom) - 12 || 0; } catch (e) {}
    FAN.items.forEach(function (it, i) {
      var a = 74 - i * FAN.step + FAN.rot, vis = a > 3 && a < 84;
      it.el.style.display = vis ? '' : 'none';
      if (!vis) return;
      var x = FAN.r * Math.cos(a * Math.PI / 180), y = FAN.r * Math.sin(a * Math.PI / 180);
      it.el.style.left = (x - 34) + 'px'; it.el.style.bottom = (y - 27 + sb * 0.5) + 'px';
      it.el.classList.toggle('on', it.id === 'measure' && M.on);
    });
  }
  function fanAct(id) {
    if (id === 'measure') { if (SP) setMeasure(!M.on); }
    else if (id === 'layers') { if (D) { buildLayers(); sheet('sh-layers', true); } }
    else if (id === 'snap') sheet('sh-snap', true);
    else if (id === 'hist') { buildHistory(); sheet('sh-hist', true); }
    else if (id === 'sp') { buildSpaces(); sheet('sh-sp', true); }
    else if (id === 'set') { buildSettings(); sheet('sh-set', true); }
    else if (id === 'find') { if (D) { sheet('sh-find', true); setTimeout(function () { $('fd-q').focus(); }, 60); } }
    else if (id === 'note') { if (SP) noteMode(); }
    else if (id === 'stat') { if (D) { buildStat(); sheet('sh-stat', true); } }
    else if (id === 'exp') { if (SP) { buildExp(); sheet('sh-exp', true); } }
  }
  function fanInit() {
    var f = $('fan');
    function ang(e) { var r = f.getBoundingClientRect(); return Math.atan2(r.bottom - e.clientY, e.clientX - r.left) * 180 / Math.PI; }
    f.addEventListener('pointerdown', function (e) {
      if (e.target === $('fan-c')) return;
      closeMenus();
      FAN.drag = { a: ang(e), rot: FAN.rot, x: e.clientX, y: e.clientY, moved: false, el: e.target.closest ? e.target.closest('.fi') : null };
      try { f.setPointerCapture(e.pointerId); } catch (er) {}
      e.preventDefault();
    });
    f.addEventListener('pointermove', function (e) {
      var d = FAN.drag; if (!d) return;
      if (!d.moved && Math.abs(e.clientX - d.x) + Math.abs(e.clientY - d.y) > 10) d.moved = true;
      if (d.moved) { FAN.rot = Math.max(0, Math.min(fanMax(), d.rot + (ang(e) - d.a))); fanPaint(); $('fan-tip').classList.remove('show'); }
    });
    function end(e) {
      var d = FAN.drag; FAN.drag = null; if (!d) return;
      if (d.moved) { FAN.rot = Math.max(0, Math.min(fanMax(), Math.round(FAN.rot / FAN.step) * FAN.step)); fanPaint(); }
      else if (d.el && e.type === 'pointerup') fanAct(d.el.dataset.id);
    }
    f.addEventListener('pointerup', end); f.addEventListener('pointercancel', end);
    $('fan-c').onclick = function () { var m = f.classList.toggle('min'); $('fan-c').textContent = m ? '☰' : '−'; layoutChrome(); };
  }
  function fanTipOnce() {
    if (fanMax() <= 0) return;
    try { if (localStorage.getItem('cad_fantip') === '1') return; localStorage.setItem('cad_fantip', '1'); } catch (e) {}
    $('fan-tip').classList.add('show'); setTimeout(function () { $('fan-tip').classList.remove('show'); }, 5000);
  }

  // ── Mở tệp ──────────────────────────────────────────────────────────────
  var worker = null, openSeq = 0, BIG_MB = 20;   // ngưỡng hỏi trước trên điện thoại — ước lượng từ số đo trên máy tính, CHƯA đo trên máy thật
  function loadScript(src) { return new Promise(function (res, rej) { var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = function () { rej(new Error('load ' + src)); }; document.head.appendChild(s); }); }
  function parseInWorker(buf, onStage) {
    return new Promise(function (res, rej) {
      var w;
      try { w = new Worker('cad-worker.js?v=' + VER); } catch (e) { rej({ noWorker: true }); return; }
      worker = w; var started = false;
      w.onmessage = function (ev) {
        var d = ev.data || {}; started = true;
        if (d.type === 'stage') onStage(d.stage);
        else if (d.type === 'done') { w.terminate(); worker = null; res(d.data); }
        else if (d.type === 'error') { w.terminate(); worker = null; var er = new Error(d.message); er.wstack = d.stack; er.stage = d.stage; rej(er); }
      };
      w.onerror = function (ev) { w.terminate(); worker = null; rej(started ? new Error(ev.message || 'worker') : { noWorker: true }); };
      w.postMessage({ type: 'open', buf: buf });        // không chuyển quyền sở hữu: nếu worker không chạy được còn đọc lại ở luồng chính
    });
  }
  async function parseMain(buf, onStage) {
    onStage('lib');
    if (!window.ACAD) await loadScript('libs/acad.js?v=' + VER);
    if (!window.CadFlat) await loadScript('cad-flat.js?v=' + VER);
    onStage('read'); await new Promise(function (r) { setTimeout(r, 30); });
    var doc = window.CadFlat.read(new Uint8Array(buf), window.ACAD);
    onStage('flat'); await new Promise(function (r) { setTimeout(r, 30); });
    return window.CadFlat.flatten(doc, window.ACAD);
  }
  async function openFile(file, name) {
    var seq = ++openSeq; if (worker) { try { worker.terminate(); } catch (e) {} worker = null; }
    fileName = name || (file && file.name) || 'drawing.dwg'; fileSize = (file && file.size) || 0; VIEWS = []; syncPrev(); PINS = []; SEL = null; FLASH = null; STAT = null; view.r = 0; infoClose();
    $('fn-text').textContent = fileName; $('fn-sub').textContent = ''; $('fn-unit').textContent = '';
    setMeasure(false); D = SP = null; M.done = [];
    var size = (file && file.size) || 0;
    // Đo trên tệp thật (Node, máy tính, sau khi vá bộ nhớ): DWG 14 MB cần ~0,45 GB lúc đọc, 28 MB cần ~0,9 GB → trên điện thoại hỏi trước khi mở tệp lớn
    if (size > BIG_MB * 1048576 && /Android|iPhone|iPad/i.test(navigator.userAgent || '') &&
        !confirm(T('Tệp lớn') + ' (' + fmt(size / 1048576, 1) + ' MB). ' + T('Điện thoại có thể thiếu bộ nhớ và ứng dụng bị dừng khi mở. Vẫn mở?'))) { welcome(); return; }
    over(T('Đang đọc tệp…'), size > 15e6 ? T('Tệp lớn, có thể mất một lúc…') : '', null, true);
    try {
      var buf = await file.arrayBuffer(); if (seq !== openSeq) return;
      var u8 = new Uint8Array(buf, 0, Math.min(buf.byteLength, 64)), sig = String.fromCharCode.apply(null, u8.subarray(0, 6));
      if (/^AC1\.|^AC10(0\d|1[0-2])|^MC0/.test(sig)) throw new Error(T('Tệp DWG đời R13 trở về trước chưa được hỗ trợ. Hãy lưu lại ở định dạng AutoCAD 2000 trở lên hoặc DXF.'));
      if (sig.slice(0, 4) === '%PDF' || (u8[0] === 0x50 && u8[1] === 0x4b)) throw new Error(T('Đây không phải tệp DWG/DXF hợp lệ.'));
      var step = 'read', stage = function (s) { step = s === 'flat' ? 'flat' : 'read'; if (seq === openSeq) $('ov-big').textContent = T(s === 'flat' ? 'Đang dựng nét vẽ…' : s === 'lib' ? 'Đang tải bộ đọc CAD…' : 'Đang đọc tệp…'); };
      var data;
      try { data = await parseInWorker(buf, stage); }
      catch (e) { if (e && e.noWorker) data = await parseMain(buf, stage); else throw e; }
      if (seq !== openSeq) return;
      buf = null; step = 'show';
      if (!data.total) throw new Error(T('Bản vẽ không có đối tượng nào hiện được.'));
      D = data; D.spaces.forEach(buildGrid);
      layerOn = D.layers.map(function (l) { return l.on !== false; });
      var u = {}; D.spaces.forEach(function (s) { for (var i = 0; i < s.items.length; i++) u[s.items[i].l] = 1; });
      used = Object.keys(u).map(Number);
      SET.calib = 1; SET.src = 'auto'; paintUnit();   // đơn vị hiển thị giữ theo lựa chọn đã lưu
      var first = 0; if (!D.spaces[0].items.length && D.spaces.length > 1) first = 1;
      $('fn-sub').textContent = [D.version, fmt(D.total, 0) + ' ' + T('đối tượng')].filter(Boolean).join(' · '); $('fn-unit').textContent = D.units || '';
      hideOver(); resize(); setSpace(first); showTop(3500); fanTipOnce();
      if (D.truncated) toast(T('Bản vẽ quá lớn — chỉ hiện một phần'), 5000);
      else { var pw = partialText(); if (pw) toast(T('Có phần không hiện đầy đủ') + ': ' + pw + '. ' + T('Xem Tuỳ chọn.'), 7000); }
      if (D.unitsNote) setTimeout(function () { toast(T('Tệp ghi đơn vị inch nhưng kích thước trong bản vẽ giống hệ mm — app dùng mm. Nếu sai, đổi ở Tuỳ chọn → Đơn vị gốc.'), 10000); }, D.truncated ? 5200 : 900);   // v3.33.1
      paintTitle(); if (EMBED) parent.postMessage({ type: 'easypdf-cad-pins-req', file: { name: fileName, size: fileSize } }, location.origin);
    } catch (e) {
      if (seq !== openSeq) return;
      console.error(e); D = SP = null; request();
      over(T('Không mở được bản vẽ'), String((e && e.message) || e), T('Thử tệp khác'), false);
      errDetail(e, (e && e.stage) || (typeof step !== 'undefined' ? step : ''));
    }
  }
  function welcome() { $('fn-text').textContent = T('Bản vẽ CAD'); $('fn-sub').textContent = ''; over(T('Mở tệp DWG hoặc DXF'), 'DWG R14 – 2018+ · DXF', T('Chọn tệp'), false); }

  // ════════════════════ v3.26: chức năng mới ════════════════════
  var NOTE_MODE = false, STAT = null, HLB = null, FIND = null, QR = null, STAT_TAB = 'block', MONO = false;
  function norm(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().replace(/\s+/g, ' ').trim(); }
  function partialText() {
    if (!D) return ''; var P = D.partial || {}, NM = { IMAGE: T('ảnh chèn'), OLE: 'OLE', XREF: T('tham chiếu ngoài'), WIPEOUT: T('vùng che') };
    return Object.keys(P).map(function (k) { return (NM[k] || k) + ' ×' + P[k]; }).join(', ');
  }
  // ── Khung tên: block chèn có nhiều thuộc tính nhất trong bố cục đang xem ──
  function bestTitle() {
    if (!D || !SP || !D.titles) return null; var b = null;
    D.titles.forEach(function (t) { if (t.sp === SP.name && (!b || t.attrs.length > b.attrs.length)) b = t; });
    return b;
  }
  function paintTitle() {
    if (!D) return; var t = bestTitle(), bits = [];
    if (t) {
      var no = t.attrs.find(function (a) { return /^(DWG|DRAW|SO|BV|SHEET|NO\b|MA|SOBV|DRAWING)/i.test(a[0]) && a[1]; });
      var rv = t.attrs.find(function (a) { return /REV|SUA|PHIEN/i.test(a[0]) && a[1]; });
      if (no) bits.push(no[1]); if (rv) bits.push('Rev ' + rv[1]);
    }
    bits.push(D.version, fmt(D.total, 0) + ' ' + T('đối tượng'));
    $('fn-sub').textContent = bits.filter(Boolean).join(' · ');
  }
  // ── Lớp phủ: đối tượng đang xem, kết quả tìm, khung kéo tay, ghim ghi chú, block đang đánh dấu ──
  function pathItem(a) {
    if (a.k === 'P') { var p = a.p; ctx.moveTo(p[0], p[1]); for (var t = 2; t < p.length; t += 2) ctx.lineTo(p[t], p[t + 1]); if (a.z) ctx.closePath(); }
    else if (a.k === 'C') { if (a.a0 === undefined) { ctx.moveTo(a.x + a.r, a.y); ctx.arc(a.x, a.y, a.r, 0, TAU); } else { ctx.moveTo(a.x + a.r * Math.cos(a.a0), a.y + a.r * Math.sin(a.a0)); ctx.arc(a.x, a.y, a.r, a.a0, a.a1); } }
    else if (a.k === 'H') { for (var u = 0; u < a.s.length; u += 4) { ctx.moveTo(a.s[u], a.s[u + 1]); ctx.lineTo(a.s[u + 2], a.s[u + 3]); } }
    else if (a.k === 'F') a.ps.forEach(function (r) { ctx.moveTo(r[0], r[1]); for (var q = 2; q < r.length; q += 2) ctx.lineTo(r[q], r[q + 1]); ctx.closePath(); });
    else { var b = a.k === 'T' ? textBox(a) : a.b; ctx.rect(b[0], b[1], b[2] - b[0], b[3] - b[1]); }
  }
  function textBox(a) {   // khung gần đúng của chữ (theo thế giới, bỏ qua xoay)
    var L = Math.min(a.s.length, 60) * a.h * 0.62, n = a.s.split('\n').length, x0 = a.ha === 1 ? a.x - L / 2 : a.ha === 2 ? a.x - L : a.x;
    var y1 = a.va === 3 ? a.y : a.va === 2 ? a.y + a.h * n * 0.85 : a.y + a.h * 1.67 * (n - 1) + a.h, y0 = y1 - a.h * 1.67 * n;
    return [x0, y0, x0 + L, y1];
  }
  function drawOverlay() {
    if (!SP) return;
    var Vm = V(), sc = view.s, now = performance.now(), again = false;
    if (!EXP && SEL && SEL.sp === spIx) {
      ctx.setTransform(dpr * Vm[0], dpr * Vm[1], dpr * Vm[2], dpr * Vm[3], dpr * Vm[4], dpr * Vm[5]);
      ctx.setLineDash([]); ctx.lineWidth = 4 / sc; ctx.strokeStyle = 'rgba(34,211,238,.85)'; ctx.beginPath(); pathItem(SEL.a); ctx.stroke();
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!EXP && FLASH && FLASH.sp === spIx && now < FLASH.until) {
      var b = FLASH.b, P = [toScreen(b[0], b[1]), toScreen(b[2], b[3])], ph = 0.5 + 0.5 * Math.sin(now / 120);
      var x0 = Math.min(P[0][0], P[1][0]) - 8, y0 = Math.min(P[0][1], P[1][1]) - 8, w = Math.abs(P[1][0] - P[0][0]) + 16, h = Math.abs(P[1][1] - P[0][1]) + 16;
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(250,204,21,' + (0.45 + 0.55 * ph) + ')'; ctx.strokeRect(x0, y0, Math.max(w, 24), Math.max(h, 24)); again = true;
    }
    if (!EXP && HLB && HLB.sp === spIx) {
      ctx.lineWidth = 2.5; ctx.strokeStyle = '#22d3ee'; ctx.fillStyle = 'rgba(34,211,238,.25)';
      SP.items.forEach(function (a) { if (a.k === 'N' && a.bn === HLB.bn) { var q = toScreen(a.x, a.y); ctx.beginPath(); ctx.arc(q[0], q[1], 11, 0, TAU); ctx.fill(); ctx.stroke(); } });
    }
    if (!EXP && ZW && ZW.a) {
      ctx.setLineDash([6, 4]); ctx.lineWidth = 2; ctx.strokeStyle = ZW.kind === 'count' ? '#22d3ee' : '#facc15';
      ctx.strokeRect(Math.min(ZW.a[0], ZW.b[0]), Math.min(ZW.a[1], ZW.b[1]), Math.abs(ZW.b[0] - ZW.a[0]), Math.abs(ZW.b[1] - ZW.a[1])); ctx.setLineDash([]);
    }
    PINS.forEach(function (pn) {
      if (pn.sp !== spIx) return; var q = toScreen(pn.x - SP.off[0], pn.y - SP.off[1]);
      ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(q[0] - 7, q[1] - 14); ctx.arc(q[0], q[1] - 19, 9, Math.PI * 0.8, Math.PI * 2.2); ctx.closePath();
      ctx.fillStyle = pn.st === 'done' ? '#16a34a' : '#dc2626'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 10px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('✎', q[0], q[1] - 19);
      if (pn.t) { ctx.font = '600 11.5px system-ui,sans-serif'; ctx.textAlign = 'left'; ctx.lineWidth = 3; ctx.strokeStyle = light ? '#fff' : '#0f1524'; ctx.strokeText(pn.t.slice(0, 26), q[0] + 12, q[1] - 19); ctx.fillStyle = light ? '#7f1d1d' : '#fecaca'; ctx.fillText(pn.t.slice(0, 26), q[0] + 12, q[1] - 19); }
    });
    if (again && !EXP) setTimeout(request, 60);
  }
  // ── Chạm khi không đo: ghim ghi chú → mở; đặt ghi chú; xem thông tin đối tượng ──
  function tapIdle(x, y, touch) {
    if (NOTE_MODE) { NOTE_MODE = false; newNoteAt(x, y); return; }
    for (var i = 0; i < PINS.length; i++) { var pn = PINS[i]; if (pn.sp !== spIx) continue; var q = toScreen(pn.x - SP.off[0], pn.y - SP.off[1]);
      if (dist([q[0], q[1] - 16], [x, y]) < 24) { parent.postMessage({ type: 'easypdf-cad-note-open', id: pn.id }, location.origin); return; } }
    var a = pickItem(x, y, touch ? 20 : 10);
    if (a) { SEL = { a: a, sp: spIx }; infoShow(a); } else infoClose();
    request();
  }
  function segD(px, py, x0, y0, x1, y1) { var dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy, t = L ? Math.max(0, Math.min(1, ((px - x0) * dx + (py - y0) * dy) / L)) : 0; return Math.hypot(px - x0 - t * dx, py - y0 - t * dy); }
  function pickItem(sx, sy, r) {
    if (!SP) return null;
    var w0 = toWorld(sx - r, sy - r), w1 = toWorld(sx + r, sy + r), w = toWorld(sx, sy), R = r / view.s, best = null, bd = Infinity;
    var idx = query(SP, Math.min(w0[0], w1[0]), Math.min(w0[1], w1[1]), Math.max(w0[0], w1[0]), Math.max(w0[1], w1[1]));
    idx.forEach(function (k) {
      var a = SP.items[k], d = Infinity, i; if (!layerOn[a.l] || a.k === 'N' || a.k === 'W') return;
      if (a.k === 'P') { for (i = 2; i < a.p.length; i += 2) d = Math.min(d, segD(w[0], w[1], a.p[i - 2], a.p[i - 1], a.p[i], a.p[i + 1])); if (a.z) d = Math.min(d, segD(w[0], w[1], a.p[a.p.length - 2], a.p[a.p.length - 1], a.p[0], a.p[1])); }
      else if (a.k === 'C') { var dc = Math.abs(Math.hypot(w[0] - a.x, w[1] - a.y) - a.r); if (a.a0 === undefined || angIn(Math.atan2(w[1] - a.y, w[0] - a.x), a.a0, a.a1)) d = dc; }
      else if (a.k === 'T') { var b = textBox(a); if (w[0] >= b[0] && w[0] <= b[2] && w[1] >= b[1] && w[1] <= b[3]) d = R * 0.3; }
      else if (a.k === 'H') { for (i = 0; i < a.s.length && d > 0; i += 4) d = Math.min(d, segD(w[0], w[1], a.s[i], a.s[i + 1], a.s[i + 2], a.s[i + 3])); d = d * 1.05; }
      else if (a.k === 'F') { if (w[0] >= a.b[0] && w[0] <= a.b[2] && w[1] >= a.b[1] && w[1] <= a.b[3]) d = R * 0.9; }
      else if (a.k === 'D') d = Math.hypot(w[0] - a.x, w[1] - a.y);
      if (d <= R && d < bd) { bd = d; best = a; }
    });
    return best;
  }
  function shoelace(p) { var A = 0, n = p.length; for (var i = 0; i < n; i += 2) { var j = (i + 2) % n; A += p[i] * p[j + 1] - p[j] * p[i + 1]; } return Math.abs(A) / 2; }
  function flatLen(p, z) { var L = 0; for (var i = 2; i < p.length; i += 2) L += Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]); if (z && p.length > 4) L += Math.hypot(p[0] - p[p.length - 2], p[1] - p[p.length - 1]); return L; }
  function itemMetrics(a) {   // chiều dài / diện tích của một nét (đơn vị bản vẽ)
    var o = {};
    if (a.k === 'P') { o.L = a.L !== undefined ? a.L : flatLen(a.p, a.z); if (a.z) o.A = a.A !== undefined ? a.A : shoelace(a.p); }
    else if (a.k === 'C') { if (a.a0 === undefined) { o.L = TAU * a.r; o.A = Math.PI * a.r * a.r; } else o.L = a.r * (a.a1 - a.a0); o.R = a.r; }
    else if (a.k === 'F') { o.A = 0; a.ps.forEach(function (r) { o.A += shoelace(r); }); }
    else if (a.k === 'H') { o.L = 0; for (var i = 0; i < a.s.length; i += 4) o.L += Math.hypot(a.s[i + 2] - a.s[i], a.s[i + 3] - a.s[i + 1]); }
    return o;
  }
  function infoShow(a) {
    var L = D.layers[a.l] || { name: '?' }, m = itemMetrics(a), rows = [];
    var ty = a.k === 'H' ? 'HATCH' : a.k === 'F' ? (a.e || 'HATCH') : (a.e || (a.k === 'T' ? 'TEXT' : a.k === 'C' ? 'ARC' : 'LINE'));
    if (a.bk && /^\*D/i.test(a.bk)) ty = 'DIMENSION';
    rows.push([T('Lớp'), L.name]);
    if (a.bk && !/^\*/.test(a.bk)) rows.push(['Block', a.bk]);
    if (a.k === 'T') rows.push([T('Nội dung'), a.s.slice(0, 200)]);
    if (m.R !== undefined) rows.push([T('Bán kính'), fLen(m.R)]);
    if (m.L !== undefined) rows.push([a.z || (a.k === 'C' && a.a0 === undefined) ? T('Chu vi') : T('Chiều dài'), fLen(m.L)]);
    if (m.A !== undefined) rows.push([T('Diện tích'), fArea(m.A)]);
    if (a.w) rows.push([T('Độ dày nét'), fmt(a.w / 100, 2) + ' mm']);
    if (a.d) rows.push([T('Kiểu nét'), T('nét đứt')]);
    $('info-t').innerHTML = '<i></i><span></span>'; $('info-t').firstChild.style.background = css(a.c); $('info-t').lastChild.textContent = ty;
    var b = $('info-b'); b.innerHTML = '';
    rows.forEach(function (r) { var d = document.createElement('div'); d.innerHTML = '<span></span><b></b>'; d.firstChild.textContent = r[0]; d.lastChild.textContent = r[1]; b.appendChild(d); });
    $('info-note').style.display = EMBED ? '' : 'none';
    $('info').classList.add('show');
  }
  function infoClose() { var e = $('info'); if (e) e.classList.remove('show'); SEL = null; request(); }
  // ── Ghi chú gắn vị trí (Sổ ghi chú của app) ──
  function noteMode() { setMeasure(false); infoClose(); NOTE_MODE = true; toast(T('Chạm vào vị trí cần ghi chú'), 4000); }
  function newNoteAt(sx, sy) {
    drawNow();
    var w = toWorld(sx, sy), S = 420, c = document.createElement('canvas'); c.width = S; c.height = S; var x = c.getContext('2d');
    x.fillStyle = bgCol(); x.fillRect(0, 0, S, S);
    x.drawImage(cv, (sx - S / 2) * dpr, (sy - S / 2) * dpr, S * dpr, S * dpr, 0, 0, S, S);
    x.strokeStyle = '#dc2626'; x.lineWidth = 3; x.beginPath(); x.arc(S / 2, S / 2, 22, 0, TAU); x.moveTo(S / 2 - 34, S / 2); x.lineTo(S / 2 + 34, S / 2); x.moveTo(S / 2, S / 2 - 34); x.lineTo(S / 2, S / 2 + 34); x.stroke();
    var lab = SEL ? (D.layers[SEL.a.l] || {}).name : '';
    parent.postMessage({ type: 'easypdf-cad-note-new', file: { name: fileName, size: fileSize }, sp: spIx, spName: SP.name, x: w[0] + SP.off[0], y: w[1] + SP.off[1], img: c.toDataURL('image/jpeg', 0.82), layer: lab || '' }, location.origin);
  }
  function gotoXY(sp, x, y) {
    if (!D) return; if (sp >= 0 && sp < D.spaces.length && sp !== spIx) setSpace(sp);
    pushView(); var lx = x - SP.off[0], ly = y - SP.off[1], z = Math.max(view.s, (SP.fitS || 1) * 6);
    view.s = Math.min(z, (SP.fitS || 1) * 1e5); centerOn(lx, ly);
    var r = 30 / view.s; FLASH = { sp: spIx, b: [lx - r, ly - r, lx + r, ly + r], until: performance.now() + 2600 }; request();
  }
  // ── Phóng theo khung / đếm block trong vùng ──
  function zwStart(kind) { if (!SP) return; setMeasure(false); infoClose(); sheet(null, false); ZW = { kind: kind, a: null }; toast(T('Kéo một khung trên bản vẽ'), 3500); }
  function zwEnd(zw, p) {
    var a = zw.a, b = p; ZW = null;
    if (Math.abs(a[0] - b[0]) < 12 || Math.abs(a[1] - b[1]) < 12) { toast(T('Khung quá nhỏ')); request(); return; }
    var cs = [toWorld(a[0], a[1]), toWorld(b[0], a[1]), toWorld(b[0], b[1]), toWorld(a[0], b[1])], x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    cs.forEach(function (q) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); });
    if (zw.kind === 'zoom') { pushView(); fitBox(x0, y0, x1, y1, cv.clientWidth - 24, cv.clientHeight - insetTop - insetBot - 24, cv.clientWidth / 2, (insetTop + cv.clientHeight - insetBot) / 2, (SP.fitS || 1) * 1e5); request(); return; }
    var cnt = {}; SP.items.forEach(function (it) { if (it.k === 'N' && it.bn && it.x >= x0 && it.x <= x1 && it.y >= y0 && it.y <= y1) cnt[it.bn] = (cnt[it.bn] || 0) + 1; });
    STAT_TAB = 'block'; buildStat(cnt); sheet('sh-stat', true); request();
  }
  function rotateView() {
    if (!SP) return; var cx = cv.clientWidth / 2, cy = (insetTop + cv.clientHeight - insetBot) / 2, w = toWorld(cx, cy);
    pushView(); view.r = ((view.r || 0) + 1) & 3; placeAt(w[0], w[1], cx, cy); request();
  }
  function prevView() {
    var v = VIEWS.pop(); syncPrev(); if (!v) { toast(T('Chưa có khung nhìn trước')); return; }
    if (v.sp !== spIx && D.spaces[v.sp]) { spIx = v.sp; SP = D.spaces[v.sp]; fanBuild(); paintTitle(); }
    view.s = v.s; view.ox = v.ox; view.oy = v.oy; view.r = v.r; request();
  }
  // ── Tìm chữ ──
  function findIndex() {
    if (FIND && FIND.D === D) return FIND.list;
    var list = []; D.spaces.forEach(function (sp, si) { sp.items.forEach(function (a) { if (a.k === 'T' && a.s) list.push({ sp: si, a: a, n: norm(a.s) }); }); });
    FIND = { D: D, list: list }; return list;
  }
  function doFind(q) {
    var box = $('fd-list'); box.innerHTML = ''; var nq = norm(q);
    if (!nq) { $('fd-n').textContent = ''; return []; }
    var res = findIndex().filter(function (r) { return r.n.indexOf(nq) >= 0; });
    res.sort(function (a, b) { return (a.n === nq ? 0 : 1) - (b.n === nq ? 0 : 1) || a.sp - b.sp; });
    $('fd-n').textContent = res.length ? fmt(res.length, 0) + ' ' + T('kết quả') : T('Không tìm thấy');
    res.slice(0, 300).forEach(function (r) {
      var row = document.createElement('button'); row.className = 'fr'; row.innerHTML = '<b></b><small></small>';
      row.firstChild.textContent = r.a.s.replace(/\n/g, ' ').slice(0, 90); row.lastChild.textContent = D.spaces[r.sp].name + ' · ' + (D.layers[r.a.l] || {}).name;
      row.onclick = function () { sheet(null, false); gotoText(r); }; box.appendChild(row);
    });
    return res;
  }
  function gotoText(r) {
    if (r.sp !== spIx) setSpace(r.sp);
    pushView(); var a = r.a, b = textBox(a);
    view.s = Math.max((SP.fitS || 1), Math.min(30 / a.h, (SP.fitS || 1) * 1e5)); centerOn((b[0] + b[2]) / 2, (b[1] + b[3]) / 2);
    FLASH = { sp: spIx, b: b, until: performance.now() + 3000 }; request();
  }
  // ── Quét tem QR → tìm trên bản vẽ ──
  function qrOpen() { return !!QR; }
  async function qrStart() {
    var api = EMBED && parent.easyQr && parent.easyQr.scanCanvas;
    if (!api) { toast(T('Quét QR chỉ có trong ứng dụng Easy PDF')); return; }
    try {
      var st = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 960 } } });
      var v = $('qr-v'); v.srcObject = st; await v.play().catch(function () {});
      QR = { st: st, t: 0, c: document.createElement('canvas'), busy: false }; $('qrv').classList.add('show'); $('qr-msg').textContent = T('Đưa tem QR vào khung hình');
      var loop = async function () {
        if (!QR) return;
        if (v.videoWidth && !QR.busy) {
          QR.busy = true; var k = Math.min(1, 900 / Math.max(v.videoWidth, v.videoHeight)); QR.c.width = Math.round(v.videoWidth * k); QR.c.height = Math.round(v.videoHeight * k);
          QR.c.getContext('2d').drawImage(v, 0, 0, QR.c.width, QR.c.height);
          var r = null; try { r = await parent.easyQr.scanCanvas(QR.c, { scales: [1, 0.6], tiles: false, budget: 500 }); } catch (e) {}
          if (QR) QR.busy = false;
          if (r && r[0] && QR) { qrStop(); qrFound(String(r[0])); return; }
        }
        if (QR) QR.t = setTimeout(loop, 250);
      };
      loop();
    } catch (e) { qrStop(); toast(T('Không bật được camera')); }
  }
  function qrStop() { if (!QR) return; clearTimeout(QR.t); try { QR.st.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {} QR = null; $('qrv').classList.remove('show'); }
  function qrFound(txt) {
    try { navigator.vibrate && navigator.vibrate(50); } catch (e) {}
    var raw = txt.trim(), toks = [raw];
    if (/^https?:\/\//i.test(raw)) toks.push(raw.replace(/[?#].*$/, '').split('/').filter(Boolean).pop() || '');
    raw.split(/[\s|,;\/\\\t]+/).forEach(function (t) { if (t.length >= 2 && t.length <= 40) toks.push(t); });
    sheet('sh-find', true);
    for (var i = 0; i < toks.length; i++) { if (!toks[i]) continue; $('fd-q').value = toks[i]; var res = doFind(toks[i]); if (res.length) { toast('QR: ' + raw.slice(0, 60)); if (res.length === 1) { sheet(null, false); gotoText(res[0]); } return; } }
    $('fd-q').value = raw.slice(0, 60); doFind(raw); toast('QR: ' + raw.slice(0, 60) + ' — ' + T('Không tìm thấy trên bản vẽ'), 5000);
  }
  // ── Thống kê: block · lớp · khung tên ──
  function layerStats(sp) {
    var o = {}; sp.items.forEach(function (a) { if (a.k === 'N' || a.k === 'W') return; var s = o[a.l] || (o[a.l] = { n: 0, L: 0, A: 0 }); s.n++; var m = itemMetrics(a); if (m.L) s.L += m.L; if (m.A) s.A += m.A; });
    return o;
  }
  function csvCell(v) { v = String(v === undefined || v === null ? '' : v); return /[;"\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
  function saveCsv(rows, name) { var txt = '﻿' + rows.map(function (r) { return r.map(csvCell).join(';'); }).join('\r\n'); saveFile(new TextEncoder().encode(txt), name, 'text/csv'); }
  function baseName() { return (fileName || 'cad').replace(/\.(dwg|dxf)$/i, ''); }
  function buildStat(region) {
    if (region) STAT = { region: region };
    ['block', 'layer', 'title'].forEach(function (k) { $(k === 'title' ? 'st-title-b' : 'st-' + k).classList.toggle('on', STAT_TAB === k); });
    var box = $('st-body'); box.innerHTML = ''; var rows = [], add = function (cols, cls, onclick) { var r = document.createElement(onclick ? 'button' : 'div'); r.className = 'st ' + (cls || ''); cols.forEach(function (c) { var s = document.createElement('span'); s.textContent = c; r.appendChild(s); }); if (onclick) r.onclick = onclick; box.appendChild(r); };
    $('st-zone').style.display = STAT_TAB === 'block' ? '' : 'none';
    if (STAT_TAB === 'block') {
      var reg = STAT && STAT.region;
      if (reg) { add([T('Trong vùng vừa khoanh'), T('Số lượng')], 'h'); var rk = Object.keys(reg).sort(function (a, b) { return reg[b] - reg[a]; }); if (!rk.length) add([T('Không có block nào trong vùng'), '']); rk.forEach(function (k) { add([k, fmt(reg[k], 0)]); rows.push([k, reg[k]]); }); add(['', ''], 'sep'); }
      var B = D.blocks || {}, ks = Object.keys(B).filter(function (k) { return B[k].n > 0 || B[k].nested > 0; });
      ks.sort(function (a, b) { var an = /^\*/.test(a), bn = /^\*/.test(b); return (an - bn) || (B[b].n - B[a].n) || a.localeCompare(b); });
      add(['Block', T('Số lượng'), T('Trong block khác')], 'h');
      if (!ks.length) add([T('Bản vẽ không có block'), '', '']);
      ks.forEach(function (k) {
        add([/^\*/.test(k) ? k + ' (' + T('ẩn danh') + ')' : k, fmt(B[k].n, 0), B[k].nested ? fmt(B[k].nested, 0) : ''], HLB && HLB.bn === k ? 'on' : '', function () { HLB = HLB && HLB.bn === k ? null : { bn: k, sp: spIx }; buildStat(); request(); });
        if (!reg) rows.push([k, B[k].n, B[k].nested]);
      });
      STAT_CSV = reg ? [[T('Tên block'), T('Số lượng (trong vùng)')]].concat(rows) : [['Block', T('Số lượng'), T('Trong block khác')]].concat(rows);
    } else if (STAT_TAB === 'layer') {
      var S = layerStats(SP), u = cunit(), uL = u ? ' (' + u + ')' : '', uA = u ? ' (' + u + '²)' : '';
      add([T('Lớp'), T('Số lượng'), T('Tổng chiều dài'), T('Tổng diện tích')], 'h c4');
      var ids = Object.keys(S).map(Number).sort(function (a, b) { return S[b].L - S[a].L; });
      STAT_CSV = [[T('Lớp'), T('Số đối tượng'), T('Tổng chiều dài') + uL, T('Tổng diện tích') + uA]];
      ids.forEach(function (i) { var s = S[i], nm = (D.layers[i] || {}).name;
        add([nm, fmt(s.n, 0), s.L ? fLen(s.L) : '', s.A ? fArea(s.A) : ''], 'c4');
        STAT_CSV.push([nm, s.n, s.L ? fmt(cval(s.L), SET.dec) : '', s.A ? fmt(areaVal(s.A), Math.min(SET.dec, 2)) : '']); });
      var nt = document.createElement('div'); nt.className = 'note'; nt.textContent = T('Tính trên bố cục đang xem. Chiều dài gồm đường thẳng, cung, đa tuyến, đường gạch mặt cắt; diện tích gồm hình khép kín và vùng tô.'); box.appendChild(nt);
    } else {
      var list = (D.titles || []).filter(function (t) { return t.sp === SP.name; }).sort(function (a, b) { return b.attrs.length - a.attrs.length; });
      STAT_CSV = [[T('Thuộc tính'), T('Giá trị'), 'Block']];
      if (!list.length) { var n2 = document.createElement('div'); n2.className = 'note'; n2.textContent = T('Không tìm thấy khung tên (block có từ 3 thuộc tính trở lên) trong bố cục này.'); box.appendChild(n2); }
      list.slice(0, 4).forEach(function (t) { add([t.block, ''], 'h'); t.attrs.forEach(function (a) { add([a[0], a[1]]); STAT_CSV.push([a[0], a[1], t.block]); }); });
    }
  }
  var STAT_CSV = null;
  function areaVal(A) { var f = SET.calib * lenFactor(), a = A * f * f; return SET.unit === 'ftin' ? a / 144 : a; }
  // ── Xuất PDF / PNG nét cao ──
  var PAPER = { A4: [297, 210], A3: [420, 297], A2: [594, 420], A1: [841, 594] };
  function buildExp() {
    var sc = $('ex-what'), n = D.spaces.filter(function (s) { return s.paper; }).length; sc.innerHTML = '';
    [['view', T('Khung đang xem')], ['page', T('Toàn bộ trang này') + ' (' + SP.name + ')']].concat(n > 1 ? [['all', T('Mọi bố cục') + ' (' + n + ')']] : []).forEach(function (o) { var op = document.createElement('option'); op.value = o[0]; op.textContent = o[1]; sc.appendChild(op); });
    sc.value = 'page'; $('ex-msg').textContent = ''; $('ex-open').style.display = EMBED ? '' : 'none';
  }
  function expPages() {
    var what = $('ex-what').value, out = [];
    if (what === 'view') { var W = cv.clientWidth, H = cv.clientHeight, cs = [toWorld(0, insetTop), toWorld(W, insetTop), toWorld(W, H - insetBot), toWorld(0, H - insetBot)], b = [Infinity, Infinity, -Infinity, -Infinity];
      cs.forEach(function (q) { b[0] = Math.min(b[0], q[0]); b[1] = Math.min(b[1], q[1]); b[2] = Math.max(b[2], q[0]); b[3] = Math.max(b[3], q[1]); }); out.push({ sp: spIx, box: b, r: view.r, tight: true }); }
    else if (what === 'all') D.spaces.forEach(function (s, i) { if (s.paper) out.push({ sp: i, box: s.ext, r: 0 }); });
    else out.push({ sp: spIx, box: SP.ext, r: view.r });
    return out;
  }
  function renderPage(pg, paper, dpi, marks) {
    var bw = pg.box[2] - pg.box[0], bh = pg.box[3] - pg.box[1]; if (pg.r & 1) { var t = bw; bw = bh; bh = t; }
    var mm = paper === 'auto' ? PAPER.A3 : PAPER[paper], land = bw >= bh, pw = land ? mm[0] : mm[1], ph = land ? mm[1] : mm[0];
    var d = Math.min(dpi, Math.sqrt(24e6 / (pw * ph)) * 25.4), Wpx = Math.round(pw / 25.4 * d), Hpx = Math.round(ph / 25.4 * d);
    var c = document.createElement('canvas'); c.width = Wpx; c.height = Hpx;
    var k = Wpx / 1400, S0 = { ctx: ctx, dpr: dpr, view: view, light: light, LWK: LWK, THIN: THIN, SP: SP, spIx: spIx, M: M.done };
    try {
      ctx = c.getContext('2d'); dpr = k; light = true; MONO = $('ex-mono').checked; cssCache = {};
      LWK = d / 25.4 / k; THIN = Math.max(0.35, 0.13 * d / 25.4 / k);
      spIx = pg.sp; SP = D.spaces[pg.sp]; if (pg.sp !== S0.spIx) M.done = [];
      view = { s: 1, ox: 0, oy: 0, r: pg.r }; var W = Wpx / k, H = Hpx / k, mg = pg.tight ? 0.02 : 0.04;
      fitBox(pg.box[0], pg.box[1], pg.box[2], pg.box[3], W * (1 - 2 * mg), H * (1 - 2 * mg), W / 2, H / 2);
      EXP = { cv: c, W: W, H: H, marks: marks && pg.sp === S0.spIx }; raf = 0; draw();
    } finally { EXP = null; ctx = S0.ctx; dpr = S0.dpr; view = S0.view; light = S0.light; LWK = S0.LWK; THIN = S0.THIN; SP = S0.SP; spIx = S0.spIx; M.done = S0.M; MONO = false; cssCache = {}; request(); }
    return { c: c, wPt: pw / 25.4 * 72, hPt: ph / 25.4 * 72 };
  }
  async function imgStream(c) {
    var W = c.width, H = c.height, x = c.getContext('2d');
    if (typeof CompressionStream !== 'undefined') {
      var cs = new CompressionStream('deflate'), wr = cs.writable.getWriter(), outP = new Response(cs.readable).arrayBuffer();
      for (var y = 0; y < H; y += 256) { var h = Math.min(256, H - y), dd = x.getImageData(0, y, W, h).data, rgb = new Uint8Array(W * h * 3); for (var i = 0, j = 0; i < dd.length; i += 4, j += 3) { rgb[j] = dd[i]; rgb[j + 1] = dd[i + 1]; rgb[j + 2] = dd[i + 2]; } await wr.write(rgb); }
      await wr.close(); return { data: new Uint8Array(await outP), filter: 'FlateDecode', w: W, h: H };
    }
    var b = await new Promise(function (r) { c.toBlob(r, 'image/jpeg', 0.92); }); return { data: new Uint8Array(await b.arrayBuffer()), filter: 'DCTDecode', w: W, h: H };
  }
  function buildPdfBytes(pages, title) {   // PDF tối giản: mỗi trang một ảnh
    var enc = new TextEncoder(), parts = [], off = [], len = 0, n = 2 + pages.length * 3 + 1;
    function add(x) { var b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); len += b.length; }
    function obj(id, body, stream) { off[id] = len; add(id + ' 0 obj\n' + body + '\n'); if (stream) { add('stream\n'); add(stream); add('\nendstream\n'); } add('endobj\n'); }
    add('%PDF-1.4\n%\xe2\xe3\xcf\xd3\n'.replace(/[\u0080-ÿ]/g, function (ch) { return ch; }));
    var kids = pages.map(function (_, i) { return (3 + i * 3) + ' 0 R'; }).join(' ');
    obj(1, '<< /Type /Catalog /Pages 2 0 R >>'); obj(2, '<< /Type /Pages /Kids [' + kids + '] /Count ' + pages.length + ' >>');
    pages.forEach(function (p, i) {
      var id = 3 + i * 3, w = p.wPt.toFixed(2), h = p.hPt.toFixed(2), cnt = 'q ' + w + ' 0 0 ' + h + ' 0 0 cm /Im0 Do Q';
      obj(id, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + w + ' ' + h + '] /Resources << /XObject << /Im0 ' + (id + 2) + ' 0 R >> >> /Contents ' + (id + 1) + ' 0 R >>');
      obj(id + 1, '<< /Length ' + cnt.length + ' >>', enc.encode(cnt));
      obj(id + 2, '<< /Type /XObject /Subtype /Image /Width ' + p.img.w + ' /Height ' + p.img.h + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /' + p.img.filter + ' /Length ' + p.img.data.length + ' >>', p.img.data);
    });
    var tt = String(title || 'CAD').replace(/[\\()]/g, '_').replace(/[^\x20-\x7e]/g, '?');
    obj(n, '<< /Title (' + tt + ') /Producer (EasyPDF CAD) >>');
    var xo = len, x = 'xref\n0 ' + (n + 1) + '\n0000000000 65535 f \n';
    for (var k = 1; k <= n; k++) x += String(off[k]).padStart(10, '0') + ' 00000 n \n';
    add(x + 'trailer\n<< /Size ' + (n + 1) + ' /Root 1 0 R /Info ' + n + ' 0 R >>\nstartxref\n' + xo + '\n%%EOF\n');
    var out = new Uint8Array(len), p0 = 0; parts.forEach(function (b) { out.set(b, p0); p0 += b.length; }); return out;
  }
  async function doExport(kind) {
    if (!SP) return; var btns = ['ex-pdf', 'ex-png', 'ex-open'], msg = $('ex-msg');
    btns.forEach(function (b) { $(b).disabled = true; });
    try {
      var pages = expPages(), paper = $('ex-paper').value, dpi = +$('ex-dpi').value, marks = $('ex-marks').checked, out = [];
      if (kind === 'png') pages = pages.slice(0, 1);
      for (var i = 0; i < pages.length; i++) {
        msg.textContent = T('Đang dựng trang') + ' ' + (i + 1) + '/' + pages.length + '…'; await new Promise(function (r) { setTimeout(r, 30); });
        var r = renderPage(pages[i], paper, dpi, marks);
        if (kind === 'png') { var b = await new Promise(function (res) { r.c.toBlob(res, 'image/png'); }); saveFile(new Uint8Array(await b.arrayBuffer()), baseName() + '.png', 'image/png'); msg.textContent = T('Đã lưu ảnh') + ' ' + r.c.width + '×' + r.c.height; r.c.width = 1; return; }
        out.push({ wPt: r.wPt, hPt: r.hPt, img: await imgStream(r.c) }); r.c.width = 1;
      }
      var bytes = buildPdfBytes(out, baseName());
      if (kind === 'open' && EMBED) { parent.postMessage({ type: 'easypdf-cad-open-pdf', bytes: bytes.buffer, name: baseName() + '.pdf' }, location.origin, [bytes.buffer]); msg.textContent = ''; sheet(null, false); return; }
      saveFile(bytes, baseName() + '.pdf', 'application/pdf'); msg.textContent = T('Đã xuất PDF') + ' · ' + out.length + ' ' + T('trang') + ' · ' + fmt(bytes.length / 1048576, 1) + ' MB';
    } catch (e) { console.error(e); msg.textContent = T('Lỗi') + ': ' + ((e && e.message) || e); }
    finally { btns.forEach(function (b) { $(b).disabled = false; }); }
  }
  function saveFile(bytes, name, mime) {
    if (EMBED) { var cp = bytes.slice(); parent.postMessage({ type: 'easypdf-cad-save-file', bytes: cp.buffer, name: name, mime: mime }, location.origin, [cp.buffer]); }
    else { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([bytes], { type: mime })); a.download = name; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); }
    toast(T('Đã lưu') + ': ' + name);
  }
  function savePng() { buildExp(); sheet('sh-exp', true); }
  function exportMeasures() {
    var rows = [[T('STT'), T('Kiểu đo'), T('Kết quả'), T('Chi tiết'), T('Bố cục')]];
    M.done.forEach(function (m, i) { var d = describe(m) || { big: '', sub: '' }; rows.push([i + 1, T(MODE_NAME[m.type]), d.big, d.sub || '', SP ? SP.name : '']); });
    saveCsv(rows, baseName() + '_so-do.csv');
  }

  // ── Gắn sự kiện ─────────────────────────────────────────────────────────
  function init() {
    document.documentElement.lang = LANG; document.title = T('Bản vẽ CAD');
    // nhãn tĩnh trong index.html (đọc màn hình) — dịch theo ngôn ngữ
    var AR = { 'b-close': 'Đóng', 'ov-x': 'Đóng', 'b-home': 'Trang chủ', 'b-home2': 'Trang chủ', 'ov-home': 'Trang chủ', 'b-open': 'Mở tệp', 'b-more': 'Tuỳ chọn', 'b-unit': 'Đơn vị đo',
      'b-fit': 'Xem toàn bộ', 'b-zin': 'Phóng to', 'b-zout': 'Thu nhỏ', 'fan-c': 'Thu gọn menu', 'r-undo': 'Bỏ điểm vừa đặt', 'top-handle': 'Hiện tên tệp' };
    for (var aid in AR) { var ae = $(aid); if (ae) ae.setAttribute('aria-label', T(AR[aid])); } document.body.classList.toggle('light', light); AMB = light ? '#ca8a04' : '#facc15';
    MODES.forEach(function (k) {
      var b = document.createElement('button'); b.dataset.mode = k; b.innerHTML = '<b></b><span></span>'; b.firstChild.textContent = MODE_IC[k]; b.lastChild.textContent = T(MODE_NAME[k]);
      b.onclick = function () { $('mode-menu').classList.remove('show'); setMode(k); if (SP && !M.on) setMeasure(true); };
      $('mode-menu').appendChild(b);
    });
    $('mode-chip').onclick = function (e) {
      e.stopPropagation(); $('unit-menu').classList.remove('show'); var m = $('mode-menu'), r = $('mode-chip').getBoundingClientRect();
      m.style.top = (r.bottom + 6) + 'px'; m.classList.toggle('show');
    };
    SNAP_ORDER.forEach(function (k) {
      var b = document.createElement('button'); b.dataset.snap = k; b.textContent = T(KIND[k]); b.classList.toggle('on', !!M.snaps[k]);
      b.onclick = function () { M.snaps[k] = M.snaps[k] ? 0 : 1; b.classList.toggle('on', !!M.snaps[k]); };
      $('sn-grid').appendChild(b);
    });
    var snAll = function (v) { SNAP_ORDER.forEach(function (k) { M.snaps[k] = v; }); Array.prototype.forEach.call($('sn-grid').children, function (b) { b.classList.toggle('on', !!v); }); };
    $('sn-all').textContent = T('Tất cả'); $('sn-none').textContent = T('Không'); $('sn-all').onclick = function () { snAll(1); }; $('sn-none').onclick = function () { snAll(0); };
    $('sn-title').textContent = T('Bắt điểm'); $('sn-note').textContent = T('Không bắt được điểm nào thì điểm đặt là "Tự do" (có ghi chữ cạnh dấu).');
    $('ly-all').textContent = T('Tất cả'); $('ly-none').textContent = T('Không'); $('s-clear').textContent = T('Xoá hết'); $('sp-title').textContent = T('Bố cục');
    $('set-title').textContent = T('Tuỳ chọn'); $('l-unit').textContent = T('Đơn vị gốc của bản vẽ'); $('l-disp').textContent = T('Hiển thị số đo bằng'); $('l-dec').textContent = T('Số lẻ'); $('l-scale').textContent = T('Hệ số tỉ lệ');
    $('r-scale').textContent = T('Đặt tỉ lệ'); $('set-scale-reset').textContent = T('Đặt lại'); $('l-bg').textContent = T('Nền'); $('l-png').textContent = T('Ảnh chụp'); $('set-png').textContent = T('Lưu PNG');
    $('b-close').onclick = $('ov-x').onclick = closeMe;
    $('b-home').onclick = $('b-home2').onclick = $('ov-home').onclick = goHome;
    $('b-unit').onclick = function (e) {
      e.stopPropagation(); var m = $('unit-menu'), r = $('b-unit').getBoundingClientRect();
      $('mode-menu').classList.remove('show'); buildUnitMenu(); m.style.top = r.top + 'px'; m.classList.toggle('show');
    };
    $('b-open').onclick = $('ov-btn').onclick = function () { $('pick').value = ''; $('pick').click(); };
    $('pick').onchange = function () { var f = this.files && this.files[0]; if (f) openFile(f, f.name); };
    $('b-more').onclick = function () { hideTop(); buildSettings(); sheet('sh-set', true); };
    $('top-handle').onclick = function (e) { e.stopPropagation(); if ($('top').classList.contains('show')) hideTop(); else showTop(0); };
    Array.prototype.forEach.call(document.querySelectorAll('.sheet .sx'), function (b) { b.onclick = function () { sheet(null, false); }; });
    $('shade').onclick = function () { sheet(null, false); };
    $('ly-all').onclick = function () { allLayers(true); }; $('ly-none').onclick = function () { allLayers(false); };
    $('b-fit').onclick = fit;
    $('b-zin').onclick = function () { zoomAt(cv.clientWidth / 2, (insetTop + cv.clientHeight - insetBot) / 2, 1.6); };
    $('b-zout').onclick = function () { zoomAt(cv.clientWidth / 2, (insetTop + cv.clientHeight - insetBot) / 2, 1 / 1.6); };
    $('s-undo').onclick = function () { if (M.cur.length) M.cur.pop(); else M.done.pop(); M.hover = null; buildHistory(); updateRes(); request(); };
    $('s-clear').onclick = function () { M.cur = []; M.done = []; M.hover = null; buildHistory(); updateRes(); request(); };
    $('r-done').onclick = finishCur; $('r-undo').onclick = undoPoint; $('r-scale').onclick = setScaleFromLast;
    $('set-unit').onchange = function () { SET.src = this.value; paintUnit(); updateRes(); request(); };
    $('set-disp').onchange = function () { setDisp(this.value); };
    $('set-dec').onchange = function () { SET.dec = +this.value; try { localStorage.setItem('cad_dec', String(SET.dec)); } catch (e) {} updateRes(); request(); };
    $('set-scale-reset').onclick = function () { SET.calib = 1; buildSettings(); updateRes(); request(); };
    $('set-bg').onclick = function () { setLight(!light); buildSettings(); };
    $('set-png').onclick = function () { sheet(null, false); savePng(); };
    // v3.26
    $('l-lw').textContent = T('Độ dày nét'); $('set-png').textContent = T('Xuất PDF / PNG'); $('l-png').textContent = T('Xuất bản vẽ');
    $('ly-q').placeholder = T('Tìm lớp…'); $('ly-q').oninput = function () { buildLayers(); };
    $('set-lw').onclick = function () { SET.lw = !SET.lw; try { localStorage.setItem('cad_lw', SET.lw ? '1' : '0'); } catch (e) {} buildSettings(); request(); };
    $('b-zw').onclick = function () { zwStart('zoom'); }; $('b-prev').onclick = prevView;
    $('l-rot').textContent = T('Xoay 90°'); $('set-rot').onclick = function () { rotateView(); buildSettings(); };
    $('s-csv').onclick = exportMeasures;
    $('fd-title').textContent = T('Tìm chữ'); $('fd-q').placeholder = T('Số hiệu, tên phòng, ghi chú…');
    var fdT = 0; $('fd-q').oninput = function () { var v = this.value; clearTimeout(fdT); fdT = setTimeout(function () { if (D) doFind(v); }, 180); };
    $('fd-q').onkeydown = function (e) { if (e.key === 'Enter') { var r = doFind(this.value); if (r.length) { sheet(null, false); gotoText(r[0]); } } };
    $('fd-qr').onclick = function () { sheet(null, false); qrStart(); };
    $('qr-x').textContent = T('Huỷ'); $('qr-x').onclick = qrStop;
    $('st-title').textContent = T('Thống kê'); $('st-block').textContent = 'Block'; $('st-layer').textContent = T('Theo lớp'); $('st-title-b').textContent = T('Khung tên');
    $('st-count').textContent = T('Đếm trong vùng…'); $('st-all').textContent = T('Toàn bản vẽ');
    $('st-block').onclick = function () { STAT_TAB = 'block'; buildStat(); }; $('st-layer').onclick = function () { STAT_TAB = 'layer'; buildStat(); }; $('st-title-b').onclick = function () { STAT_TAB = 'title'; buildStat(); };
    $('st-count').onclick = function () { zwStart('count'); }; $('st-all').onclick = function () { STAT = null; buildStat(); };
    $('st-csv').onclick = function () { if (STAT_CSV) saveCsv(STAT_CSV, baseName() + '_' + (STAT_TAB === 'block' ? 'block' : STAT_TAB === 'layer' ? 'lop' : 'khung-ten') + '.csv'); };
    $('ex-title').textContent = T('Xuất bản vẽ'); $('l-what').textContent = T('Phạm vi'); $('l-paper').textContent = T('Khổ giấy'); $('l-dpi').textContent = T('Độ nét');
    $('l-mono').textContent = T('In đen trắng'); $('l-marks').textContent = T('Kèm số đo và ghi chú');
    $('ex-pdf').textContent = T('Lưu PDF'); $('ex-png').textContent = T('Lưu PNG'); $('ex-open').textContent = T('Mở trong Easy PDF');
    $('ex-pdf').onclick = function () { doExport('pdf'); }; $('ex-png').onclick = function () { doExport('png'); }; $('ex-open').onclick = function () { doExport('open'); };
    $('info-x').onclick = infoClose; $('info-note').textContent = '📝 ' + T('Ghi chú');
    $('info-note').onclick = function () { if (!SEL) return; var a = SEL.a, b = a.b || (a.k === 'T' ? textBox(a) : null), x = b ? (b[0] + b[2]) / 2 : a.x, y = b ? (b[1] + b[3]) / 2 : a.y, q = toScreen(x, y); newNoteAt(q[0], q[1]); };
    $('b-zw').setAttribute('aria-label', T('Phóng theo khung')); $('b-prev').setAttribute('aria-label', T('Khung nhìn trước'));
    window.addEventListener('resize', resize);
    if (window.ResizeObserver) new ResizeObserver(resize).observe(cv);
    window.addEventListener('keydown', function (e) { if (e.key === 'Escape') handleBack(); });
    document.addEventListener('dragover', function (e) { e.preventDefault(); });
    document.addEventListener('drop', function (e) { e.preventDefault(); var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]; if (f) openFile(f, f.name); });
    window.addEventListener('message', function (e) {
      if (e.origin !== location.origin || e.source !== parent) return;
      var d = e.data || {};
      if (d.type === 'easypdf-cad-open' && d.file) openFile(d.file, d.name);
      else if (d.type === 'easypdf-cad-pins') { PINS = (d.pins || []).filter(function (p) { return p && isFinite(p.x) && isFinite(p.y); }); request(); }
      else if (d.type === 'easypdf-cad-goto') gotoXY(+d.sp || 0, +d.x, +d.y);
      else if (d.type === 'easypdf-cad-back') parent.postMessage({ type: 'easypdf-cad-back-result', handled: handleBack() }, location.origin);
    });
    paintUnit(); fanInit(); fanBuild(); setMode('dist'); M.fresh = false; resize(); welcome();
    if (EMBED) parent.postMessage({ type: 'easypdf-cad-ready' }, location.origin);
    // cho bộ thử tự động
    window.__cad = { open: openFile, state: function () { return { D: D, SP: SP, view: view, M: M, SET: SET, layerOn: layerOn, lastMs: lastMs, insetTop: insetTop, insetBot: insetBot, HOLD_MS: HOLD_MS }; }, toScreen: toScreen, toWorld: toWorld, fit: fit, findAt: findAt, describe: describe, pickObject: pickObject, setMeasure: setMeasure, setMode: setMode, setSpace: setSpace, doFind: doFind, gotoText: gotoText, buildStat: buildStat, statCsv: function () { return STAT_CSV; }, setStatTab: function (t) { STAT_TAB = t; buildStat(); }, zwEnd: zwEnd, pickItem: pickItem, tapIdle: tapIdle, rotateView: rotateView, prevView: prevView, gotoXY: gotoXY, renderPage: renderPage, buildPdfBytes: buildPdfBytes, imgStream: imgStream, doExport: doExport, qrFound: qrFound, setPins: function (p) { PINS = p; request(); }, buildExp: buildExp, layerStats: layerStats };
  }
  init();
})();
