// ═══════════════════════════════════════════════════════════════════════════
// IFC Viewer 3D v2.8.3 (APK) — DDC NS · Engine: @thatopen/components 2.3 (Fragments)
// EasyPDF 3.06: chế độ ② KHUNG CHÍNH cho file rất nặng — quét file 2 lượt: lượt 1 lập đồ thị tham chiếu +
//         khối lượng (NetWeight/NetVolume) từng cấu kiện; lượt 2 chỉ đưa vào wasm cấu kiện ≥ FRAME_MIN_KG cùng
//         hình học/định vị MÀ CHÚNG THẬT SỰ DÙNG. Bu lông, chi tiết nhỏ và hình học mồ côi bị khóa, không nạp.
// v2.8.3: (1) SỬA nút lưới — getter grid.visible của engine hỏng (đọc three.visible mà
//         setter add/remove khỏi scene) khiến nhấn lần 2 không hiện lại lưới; nay tự theo
//         dõi trạng thái. (2) SỬA bảng thuộc tính mất ở chế độ nhẹ — nay vẫn gói CẤU KIỆN
//         (tên/mã/thuộc tính cơ bản) + quan hệ, chỉ pset bị lược. (3) Màu lưới đổi theo theme.
// v2.8.2: SỬA chọn cụm bị mất khi bỏ kho thuộc tính — nay vẫn gói riêng các QUAN HỆ
//         (IFCRELAGGREGATES...) rất nhẹ nên chọn cụm hoạt động lại kể cả chế độ nhẹ nhất.
// v2.8.1: CHỐNG CHẾT TIẾN TRÌNH với file ~70MB+ — (1) hạ trần wasm 1.375GB để hết RAM
//         thành lỗi bắt được (vòng leo thang chạy được thay vì Android giết app);
//         (2) bỏ-thuộc-tính nay CẮT luôn pset/quantity khỏi luồng byte (~40-60%% file);
//         (3) đọc thuộc tính TRƯỚC khi dựng hình — 2 đỉnh RAM không chồng nhau;
//         (4) cờ "đang mở dở" sống sót qua crash → lần sau tự cảnh báo + mặc định nhẹ nhất;
//         (5) mức ① luôn dùng 6 cạnh/vòng tròn; (6) mặc định bỏ kho thuộc tính từ 60MB.
// v2.8:   SỬA LỖI CHẾT: hộp thoại "chọn cách mở" file ≥45MB bị overlay loading (z70)
//         đè lên (z61) và nuốt mọi cú chạm → app đứng im ở "Đang đọc file..." vĩnh viễn.
//         + Chế độ ① nay CẮT HẲN dòng bu lông/mối hàn khỏi luồng byte TRƯỚC khi wasm
//         phân tích (tape nhỏ đi, wasm khỏi parse) thay vì chỉ bỏ qua lúc dựng hình.
//         + Kho thuộc tính trên điện thoại nén gzip từng phân đoạn (giảm ~10 lần RAM)
//         và BỎ QUA thuộc tính của loại đã ẩn (bu lông/lỗ khoét — đông nhất file).
//         + Giao diện SÁNG mặc định, nút 🌙/☀️ đổi nhanh.
// v2.6.11: chế độ tiết kiệm RAM cho file khủng — thả bản JS của file ngay sau khi
//         wasm đọc xong + STREAM thuộc tính thẳng vào kho nén (không dựng object tổng),
//         tùy chọn bỏ hẳn kho thuộc tính; lỗi sớm tự rơi về đường nạp chuẩn.
// v2.6.10: hộp thoại file nặng gọn còn 2 lựa chọn, BỎ quét danh mục (từng làm
//         chết WebView với file 200MB); file ≥120MB khuyến cáo dùng gói .ifclite.
// v2.6.9: GÓI NHẸ .ifclite — PC xuất hình học dựng sẵn + thuộc tính nén,
//         điện thoại cũ mở file 200MB không cần parse IFC (RAM giảm nhiều lần).
// v2.6.8: mở file nặng theo MỨC trên điện thoại (đếm loại cấu kiện thật trong file,
//         chọn ẩn bu lông / top-2 / top-3 loại phụ đông nhất, thất bại tự leo thang).
// v2.6.7: chọn/tìm nổi viền vàng kiểu Tekla (bỏ làm tối, bỏ khung hộp bao);
//         PC luôn mở độ nét tối đa; zoom dí sát vật tới ~5mm (near plane 1cm).
// v2.6.4: 3 kiểu đo (2 điểm · điểm–cạnh · điểm–mặt phẳng, tự tô sáng mặt khi rê);
//         mặt cắt chọn được mặt phẳng cắt bất kỳ (chạm vào mặt trên mô hình) + đảo phía.
// v2.6.3: file ≥55MB tự ẩn bu lông & mối hàn ngay ở chế độ thường (tránh treo WebView do OOM
// khi dựng ~40k mesh cùng lúc) — vẫn giữ đủ dầm/cột/bản mã.
// v2.6.2: SỬA LỖI chế độ nhẹ nuốt mất cấu kiện — Tekla xuất dầm/cột/kèo dưới nhãn
// IFCDISCRETEACCESSORY, nay chế độ nhẹ chỉ ẩn bu lông + mối hàn (giữ nguyên bộ khung).
// v2.6.1: hiện rõ lý do lỗi, tự thử lại stream, phát hiện luồng đứt giữa chừng,
// đọc thẳng vào buffer đích (giảm ~50% RAM khâu đọc), chặn đường chết ở cầu base64 64MB.
// Cấu kiện lặp dùng chung hình học (InstancedMesh) → RAM thấp hơn nhiều lần
// so với kiến trúc web-ifc-three cũ (mỗi bản sao một khối hình riêng).
// ═══════════════════════════════════════════════════════════════════════════
// ?v=…: đổi mỗi bản để WebView không dùng bản cũ còn trong bộ nhớ đệm (vỏ Android gửi Cache-Control 1 năm)
import { THREE, OBC, OBF, WEBIFC, FRAG_GROUP, FRAG } from './libs/obc/obc.js?v=317a';
import * as FI from './fastifc.js?v=317a';
import * as M3 from './mesh3d.js?v=431'; // v3.17: mô hình 3D ngoài IFC (GLB/glTF, STL, OBJ, STEP) + .ifczip // v3.10: bộ đọc nhanh IFC dạng mặt lưới (file rất nặng trên điện thoại)

// v2.90: chạy NHÚNG trong EasyPDF trên điện thoại Android thì dùng chế độ ĐIỆN THOẠI (trần RAM wasm 1,375 GB,
// hỏi cách mở file nặng, cờ chống crash, hạ độ nét khi xoay...) dù EasyPDF không có cầu nối AndroidIFC.
// v2.95: iPhone/iPad (Safari) cũng dùng chế độ ĐIỆN THOẠI — Safari tự tải lại trang khi hết RAM nên cần cùng các biện pháp bảo vệ.
const EMBED_PHONE = (() => { try { return new URLSearchParams(location.search).get('embed') === '1' && window.parent !== window && (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && (navigator.maxTouchPoints || 0) > 1)); } catch (e) { return false; } })();
const IS_PC = !window.AndroidIFC && !EMBED_PHONE; // bản web máy tính (không có cầu nối WebView)
const MT_ON = !!self.crossOriginIsolated; // server gửi COOP/COEP → SharedArrayBuffer → đa luồng

// Soi lỗi worker ra màn hình (worker chết im lặng là thủ phạm treo khó tìm nhất)
if (IS_PC && window.Worker) {
    const OrigWorker = window.Worker;
    window.Worker = class extends OrigWorker {
        constructor(...a) {
            super(...a);
            this.addEventListener('error', (e) => {
                console.error('Worker error:', e.message, e.filename, e.lineno);
                const f = (typeof toast === 'function') ? toast : ((m) => console.warn(m));
                f('⚠️ Worker lỗi: ' + (e.message || 'không rõ') + (e.filename ? ' @ ' + e.filename.split('/').pop() + ':' + e.lineno : ''), 8000);
            });
        }
    };
}

const $ = (id) => document.getElementById(id);

// ═══ NGÔN NGỮ (VI/EN) ═══════════════════════════════════════════════════════
const I18N = {
    vi: {
        appTitle: 'IFC Viewer 3D', open: '📄 Mở tệp 3D (IFC · GLB · STL · OBJ · STEP)', scan: '📂 Quét file IFC trên máy',
        welcomeSub: 'Engine mới: cấu kiện lặp dùng chung hình học (InstancedMesh) — file lớn nhẹ RAM hơn nhiều lần',
        lite: '🔩 Chế độ nhẹ: ẩn bu lông & mối hàn ', liteSub: '(giữ nguyên dầm/cột/bản mã · đỡ RAM file lớn)', ready: 'Engine Fragments đã sẵn sàng ✓',
        props: 'ℹ️ Thuộc tính', hide: 'Ẩn', isolate: 'Cô lập', propsTitle: 'Thuộc tính',
        measureHint: 'Chạm 2 điểm trên mô hình để đo', reading: 'Đang đọc file...', processing: 'Đang xử lý mô hình...',
        parsing: (mb, lite) => `Đang phân tích mô hình${mb ? ` (${mb} MB)` : ''}${lite ? ' · chế độ nhẹ 🔩' : ''} — file lớn có thể mất vài phút, đừng thoát app...`,
        loaded: (n, f, lite) => `✅ ${n} cấu kiện · ${f} khối hình dùng chung${lite ? ' · đã ẩn bu lông & mối hàn' : ''}`,
        errOpen: 'Lỗi khi mở tệp: ', errOOM: 'hết bộ nhớ (RAM). Thử bật Chế độ nhẹ 🔩, đóng bớt app khác, hoặc chia nhỏ file.',
        errUnknown: 'không rõ nguyên nhân', missModel: 'Chưa trúng mô hình — chạm vào cấu kiện',
        isolating: 'Đang cô lập cấu kiện — bấm 👁️ để hiện lại tất cả', shownAll: 'Đã hiện lại mọi cấu kiện',
        general: 'Thông tin chung', type: 'Loại', name: 'Tên', readingProps: '⏳ Đang đọc thuộc tính...',
        indexing: '⏳ Đang lập chỉ mục thuộc tính (lần đầu, có thể hơi lâu)...',
        noProps: 'Cấu kiện không có thuộc tính kèm theo.', propsFail: 'Không đọc được thuộc tính của cấu kiện này.',
        single: 'ĐƠN', assembly: 'CỤM', modeSingle: 'Chọn: chi tiết đơn', modeAssembly: 'Chọn: cả cụm (assembly)',
        indexingAsm: '⏳ Lần đầu chọn cụm: đang lập chỉ mục quan hệ...', noAsm: 'Cấu kiện này không thuộc cụm nào — đã chọn chi tiết đơn',
        zoom: 'Tốc độ zoom', zoomHint: 'Kéo phải: zoom nhạy/nhanh hơn · kéo trái: chậm/chính xác hơn',
        res: 'Độ nét hiển thị', resHint: 'Mô hình lớn bị giật/lag → hạ xuống, GPU nhẹ hơn nhiều',
        resAuto: (p) => `Mô hình nặng — đã hạ độ nét còn ${p}% cho mượt. Chỉnh lại trong ⚙️`,
        memLow: 'RAM sắp đầy — đã hạ độ nét còn 70% để tránh bị thoát app',
        memCritical: 'RAM gần cạn! Đã hạ độ nét còn 50% — nên bật Chế độ nhẹ 🔩 rồi mở lại file',
        gridOn: 'Đã bật lưới nền', gridOff: 'Đã tắt lưới nền',
        vTop: 'Trên', vFront: 'Trước', vBack: 'Sau', vLeft: 'Trái', vRight: 'Phải',
        titleLang: 'Ngôn ngữ / Language', titleGrid: 'Bật/tắt lưới nền', titleSettings: 'Cài đặt',
        titleOpen: 'Mở tệp 3D (IFC, GLB, STL, OBJ, STEP)',
        m3dUnit: 'Đơn vị tệp STL/OBJ', m3dUp: 'Trục đứng', m3dStepQ: 'Độ mịn STEP', m3dXLow: 'Rất thô', m3dStepSmall: 'Bu lông, ốc vít (STEP)', m3dStepKind: 'Tô màu theo loại (STEP)', m3dOn: 'Bật', m3dOff: 'Tắt', m3dShow: 'Hiện', m3dHide: 'Ẩn', m3dAuto: 'Tự đoán', m3dLow: 'Thô', m3dMid: 'Vừa', m3dHigh: 'Mịn', titleScan: 'Quét file IFC', titleFit: 'Thu toàn mô hình vào khung hình',
        titleViews: 'Hướng nhìn', titleMeasure: 'Đo khoảng cách', titleSection: 'Mặt cắt',
        titleSelmode: 'Chọn chi tiết đơn / cả cụm', titleShowall: 'Hiện lại mọi cấu kiện',
        titleSearch: 'Tìm kiếm cấu kiện', titleZoomIn: 'Zoom gần (giữ để zoom liên tục)', titleZoomOut: 'Zoom xa (giữ để zoom liên tục)',
        titleZoomMode: 'Chuyển chế độ zoom: Nhanh / Chuẩn xác',
        zoomModeFast: '⚡ Zoom nhanh — mỗi bước nhảy xa', zoomModePrecise: '🎯 Zoom chuẩn xác — mỗi bước nhích nhẹ',
        snapV: '📍 Đỉnh', snapE: '╱ Cạnh', snapM: '◐ Trung điểm', snapC: '⊙ Tâm', snapF: '✋ Tự do',
        measureHint2: 'Chọn kiểu bắt điểm rồi chạm 2 điểm để đo',
        modePP: '📏 2 điểm', modePL: '⟂ Điểm–Cạnh', modePF: '⟂ Điểm–Mặt', modeBC: '🔩 Tâm BL',
        litePC: '🔩 Chế độ nhẹ: ẩn mối hàn ', litePCSub: '(bản máy tính luôn hiện đủ bu lông)',
        loadedPC: (n, f, lite) => `✅ ${n} cấu kiện · ${f} khối hình dùng chung${lite ? ' · đã ẩn mối hàn' : ''}`,
        hintBC: 'Chạm vào BU LÔNG thứ nhất — app tự tìm trục và tâm bu lông',
        hintBC2: 'Chạm bu lông thứ hai — ra khoảng cách TÂM LỖ ↔ TÂM LỖ (vuông góc giữa 2 trục)',
        noBolt: 'Không nhận ra hình trụ bu lông — hãy chạm vào thân hoặc đầu bu lông',
        mtStuck: '⚠️ Quá lâu không phản hồi — engine đa luồng có thể trục trặc. Hãy đóng cửa sổ đen và chạy file "Chay-IFC-Viewer-DonLuong.bat".',
        hintPL: 'Chạm điểm thứ nhất (theo kiểu bắt điểm đã chọn)',
        hintPL2: 'Chạm vào CẠNH cần đo tới — tự bắt giao tuyến 2 mặt phẳng',
        hintPF: 'Chạm điểm thứ nhất (theo kiểu bắt điểm đã chọn)',
        hintPF2: 'Rê tay/chuột để tô sáng mặt phẳng, chạm để chọn',
        noEdge: 'Không bắt được cạnh — chạm gần một cạnh của chi tiết',
        noFace: 'Không bắt được mặt — chạm trực tiếp lên bề mặt mô hình',
        secPick: '⬚ Chọn mặt cắt', secSet: 'Đã đặt mặt cắt theo mặt vừa chọn — kéo thanh trượt để dời',
        hintSecPick: 'Rê để tô sáng mặt, chạm vào một mặt trên mô hình để đặt mặt phẳng cắt',
        titleSecFlip: 'Đảo phía giữ lại của mặt cắt', titleSecHoriz: 'Trở về mặt cắt ngang (theo cao độ)',
        zoomSel: '🔍 Zoom', orbitSel: 'Xoay/zoom quanh cấu kiện đang chọn',
        searchTitle: '🔍 Tìm cấu kiện', searchPh: 'Mỗi dòng một tên/mã cấu kiện…\nVD:\nDC-01\nPL-12x200',
        searchExact: 'Khớp chính xác tên', searchRun: '🔍 Tìm & làm nổi bật', searchClear: 'Hiện lại bình thường',
        searchIndexing: '⏳ Đang lập danh mục tên cấu kiện (lần đầu)...',
        searchNone: 'Không tìm thấy cấu kiện nào khớp',
        searchResult: (n, hit, total) => `✅ ${n} cấu kiện khớp · tìm thấy ${hit}/${total} tên`,
        searchMiss: 'Không thấy: ', searchCleared: 'Đã hiện lại màu bình thường',
    },
    en: {
        appTitle: 'IFC Viewer 3D', open: '📄 Open 3D file (IFC · GLB · STL · OBJ · STEP)', scan: '📂 Scan IFC files on device',
        welcomeSub: 'New engine: repeated parts share geometry (InstancedMesh) — big files use far less RAM',
        lite: '🔩 Light mode: hide bolts & welds ', liteSub: '(keeps beams/columns/plates · saves RAM)', ready: 'Fragments engine ready ✓',
        props: 'ℹ️ Properties', hide: 'Hide', isolate: 'Isolate', propsTitle: 'Properties',
        measureHint: 'Tap 2 points on the model to measure', reading: 'Reading file...', processing: 'Processing model...',
        parsing: (mb, lite) => `Parsing model${mb ? ` (${mb} MB)` : ''}${lite ? ' · light mode 🔩' : ''} — large files may take minutes, keep the app open...`,
        loaded: (n, f, lite) => `✅ ${n} elements · ${f} shared geometries${lite ? ' · bolts & welds hidden' : ''}`,
        errOpen: 'Failed to open file: ', errOOM: 'out of memory (RAM). Try Light mode 🔩, close other apps, or split the file.',
        errUnknown: 'unknown error', missModel: 'No hit — tap on the model',
        isolating: 'Isolated — tap 👁️ to show all again', shownAll: 'All elements visible again',
        general: 'General', type: 'Type', name: 'Name', readingProps: '⏳ Reading properties...',
        indexing: '⏳ Indexing properties (first time, may take a while)...',
        noProps: 'This element has no attached properties.', propsFail: 'Could not read properties of this element.',
        single: 'PART', assembly: 'ASM', modeSingle: 'Select: single part', modeAssembly: 'Select: whole assembly',
        indexingAsm: '⏳ First assembly pick: indexing relations...', noAsm: 'This element belongs to no assembly — single part selected',
        zoom: 'Zoom speed', zoomHint: 'Right: faster/more sensitive · left: slower/more precise',
        res: 'Render sharpness', resHint: 'Big model stutters? Lower this — much lighter on the GPU',
        resAuto: (p) => `Heavy model — sharpness auto-lowered to ${p}% for smoothness. Adjust in ⚙️`,
        memLow: 'RAM running low — sharpness lowered to 70% to avoid a crash',
        memCritical: 'RAM almost full! Sharpness cut to 50% — enable Light mode 🔩 and reopen the file',
        gridOn: 'Grid on', gridOff: 'Grid off',
        vTop: 'Top', vFront: 'Front', vBack: 'Back', vLeft: 'Left', vRight: 'Right',
        titleLang: 'Language / Ngôn ngữ', titleGrid: 'Toggle grid', titleSettings: 'Settings',
        titleOpen: 'Open 3D file (IFC, GLB, STL, OBJ, STEP)',
        m3dUnit: 'STL/OBJ file unit', m3dUp: 'Up axis', m3dStepQ: 'STEP detail', m3dXLow: 'Very coarse', m3dStepSmall: 'Bolts, nuts, screws (STEP)', m3dStepKind: 'Colour by part type (STEP)', m3dOn: 'On', m3dOff: 'Off', m3dShow: 'Show', m3dHide: 'Hide', m3dAuto: 'Auto', m3dLow: 'Coarse', m3dMid: 'Medium', m3dHigh: 'Fine', titleScan: 'Scan IFC files', titleFit: 'Fit model to view',
        titleViews: 'View direction', titleMeasure: 'Measure distance', titleSection: 'Section cut',
        titleSelmode: 'Select single part / assembly', titleShowall: 'Show all elements',
        titleSearch: 'Find elements', titleZoomIn: 'Zoom in (hold to repeat)', titleZoomOut: 'Zoom out (hold to repeat)',
        titleZoomMode: 'Switch zoom mode: Fast / Precise',
        zoomModeFast: '⚡ Fast zoom — big steps', zoomModePrecise: '🎯 Precise zoom — fine steps',
        snapV: '📍 Vertex', snapE: '╱ Edge', snapM: '◐ Midpoint', snapC: '⊙ Center', snapF: '✋ Free',
        measureHint2: 'Pick a snap mode, then tap 2 points to measure',
        modePP: '📏 2 points', modePL: '⟂ Point–Edge', modePF: '⟂ Point–Plane', modeBC: '🔩 Bolt ctr',
        litePC: '🔩 Light mode: hide welds ', litePCSub: '(desktop build always shows bolts)',
        loadedPC: (n, f, lite) => `✅ ${n} elements · ${f} shared geometries${lite ? ' · welds hidden' : ''}`,
        hintBC: 'Tap the FIRST bolt — the app finds its axis and center automatically',
        hintBC2: 'Tap the second bolt — result is HOLE-CENTER to HOLE-CENTER distance (perpendicular between axes)',
        noBolt: 'Not a bolt-like cylinder — tap the bolt shank or head',
        mtStuck: '⚠️ No response for too long — multithreaded engine may be stuck. Close the black window and run "Chay-IFC-Viewer-DonLuong.bat".',
        hintPL: 'Tap the first point (using the selected snap mode)',
        hintPL2: 'Tap the EDGE to measure to — snaps to the intersection line of 2 planes',
        hintPF: 'Tap the first point (using the selected snap mode)',
        hintPF2: 'Hover/drag to highlight a plane, tap to select it',
        noEdge: 'No edge found — tap closer to an edge of the part',
        noFace: 'No face found — tap directly on the model surface',
        secPick: '⬚ Pick cut plane', secSet: 'Cut plane set from picked face — drag slider to move it',
        hintSecPick: 'Hover to highlight, tap a face on the model to set the cutting plane',
        titleSecFlip: 'Flip which side is kept', titleSecHoriz: 'Back to horizontal section (by elevation)',
        zoomSel: '🔍 Zoom', orbitSel: 'Orbit/zoom around selected element',
        searchTitle: '🔍 Find elements', searchPh: 'One element name/mark per line…\ne.g.\nDC-01\nPL-12x200',
        searchExact: 'Exact name match', searchRun: '🔍 Find & highlight', searchClear: 'Restore normal view',
        searchIndexing: '⏳ Indexing element names (first time)...',
        searchNone: 'No matching elements found',
        searchResult: (n, hit, total) => `✅ ${n} elements matched · ${hit}/${total} names found`,
        searchMiss: 'Not found: ', searchCleared: 'Normal colors restored',
    },
};
let LANG = 'vi';
try { LANG = localStorage.getItem('ifc_lang') || 'vi'; } catch (e) {}
// EasyPDF v2.89: khi nhúng, theo ngôn ngữ EasyPDF truyền qua ?lang= (chỉ vi/en)
const IFC_LANGS = ['vi', 'en', 'id', 'ko', 'ja', 'zh-CN', 'fil', 'hi', 'pt'];   // v3.26: đủ 9 ngôn ngữ như app chính
try { const _l = new URLSearchParams(location.search).get('lang'); if (IFC_LANGS.indexOf(_l) >= 0) LANG = _l; } catch (e) {}
if (IFC_LANGS.indexOf(LANG) < 0) LANG = 'vi';
// v3.26: Português (Brasil) — chạy nhánh tiếng Anh, bộ dịch DOM (ptInstall) đổi chữ hiện trên màn hình theo bảng IFC_PT (i18n-pt.js)
IFC_LANGS.forEach((l) => { if (l !== 'vi' && l !== 'en') I18N[l] = I18N.en; });   // id ko ja zh-CN fil hi pt: chạy nhánh tiếng Anh, bộ dịch DOM đổi chữ
// Bảng dịch DOM theo ngôn ngữ: pt = IFC_PT (i18n-pt.js); id ko ja zh-CN fil hi + en (chỉ nhãn Việt tĩnh) = IFC_TR_X (i18n-x.js)
const TR_ALL = Object.assign({ pt: (typeof window !== 'undefined' && window.IFC_PT) || {} }, (typeof window !== 'undefined' && window.IFC_TR_X) || {});
let trCache = null, PT_MAP = {}, PT_FRAG = [];
const trOn = () => !!TR_ALL[LANG];
function trTable() {
    if (trCache !== LANG) { trCache = LANG; PT_MAP = TR_ALL[LANG] || {}; PT_FRAG = Object.keys(PT_MAP).filter((k) => k.length >= 8 && /\s/.test(k)).sort((a, b) => b.length - a.length); }
    return PT_MAP;
}
function ptx(s) {
    if (!trOn() || typeof s !== 'string' || !s) return s;
    trTable();
    const k = s.trim(); if (!k) return s;
    if (PT_MAP[k] !== undefined) return s.replace(k, PT_MAP[k]);
    let o = s; for (const f of PT_FRAG) if (o.indexOf(f) >= 0) o = o.split(f).join(PT_MAP[f]);
    return o;
}
function ptWalk(root) {
    if (!trOn() || !root) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) { const p = n.parentNode; if (!p || /^(SCRIPT|STYLE)$/.test(p.nodeName) || (p.closest && p.closest('.no-pt'))) continue; const v = ptx(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; }
    const els = root.querySelectorAll ? root.querySelectorAll('[title],[placeholder],[aria-label]') : [];
    for (const e of els) for (const a of ['title', 'placeholder', 'aria-label']) { const v = e.getAttribute(a); if (v) { const t = ptx(v); if (t !== v) e.setAttribute(a, t); } }
}
let ptObs = null;
function ptInstall() {
    if (!trOn()) { if (ptObs) { ptObs.disconnect(); ptObs = null; } return; }
    ptWalk(document.body);
    if (ptObs) return;
    ptObs = new MutationObserver((ms) => { if (!trOn()) return; ptObs.disconnect(); try { for (const m of ms) { if (m.type === 'characterData') { const v = ptx(m.target.nodeValue); if (v !== m.target.nodeValue) m.target.nodeValue = v; } else if (m.type === 'attributes') { const v = m.target.getAttribute(m.attributeName); const t = ptx(v); if (v && t !== v) m.target.setAttribute(m.attributeName, t); } else m.addedNodes.forEach((a) => { if (a.nodeType === 3) { const v = ptx(a.nodeValue); if (v !== a.nodeValue) a.nodeValue = v; } else if (a.nodeType === 1) ptWalk(a); }); if (m.type === 'childList' && m.target.nodeType === 1 && m.target.childNodes.length === 1 && m.target.firstChild.nodeType === 3) { const t = m.target.firstChild, v = ptx(t.nodeValue); if (v !== t.nodeValue) t.nodeValue = v; } } } finally { ptObs.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['title', 'placeholder', 'aria-label'] }); } });
    ptObs.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['title', 'placeholder', 'aria-label'] });
}
{ const A = window.alert.bind(window), C = window.confirm.bind(window); window.alert = (m) => A(ptx(String(m))); window.confirm = (m) => C(ptx(String(m))); }

const t = (k, ...a) => { const v = (I18N[LANG] || I18N.vi)[k]; return (typeof v === 'function') ? v(...a) : (v ?? k); };

// ═══ v3.02: bộ biểu tượng nét (thay emoji — emoji hiển thị khác nhau giữa các dòng máy Android) ═══
const ICON = {
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
    sun: '<circle cx="12" cy="12" r="3.8"/><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.3 5.3l1.7 1.7M17 17l1.7 1.7M5.3 18.7 7 17M17 7l1.7-1.7"/>',
    target: '<path d="M4 9V5a1 1 0 0 1 1-1h4M15 4h4a1 1 0 0 1 1 1v4M20 15v4a1 1 0 0 1-1 1h-4M9 20H5a1 1 0 0 1-1-1v-4"/><circle cx="12" cy="12" r="2.5"/>',
    bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>'
};
const ic = (n) => '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + ICON[n] + '</svg>';

function applyLang() {
    const nextL = IFC_LANGS[(IFC_LANGS.indexOf(LANG) + 1) % IFC_LANGS.length].toUpperCase().replace('ZH-CN', 'ZH');   // nút hiện ngôn ngữ SẼ chuyển sang (v3.26: xoay vòng 9 ngôn ngữ)
    $('btn-lang').textContent = nextL;
    $('welcome-lang').textContent = '🌐 ' + nextL;
    setTimeout(ptInstall, 0);
    $('welcome-open').textContent = t('open');
    $('welcome-scan').textContent = t('scan');
    document.querySelector('.welcome-sub').textContent = t('welcomeSub');
    const liteLabel = $('lite-mode-cb').parentElement;
    liteLabel.childNodes[2].textContent = ' ' + t(IS_PC ? 'litePC' : 'lite');
    liteLabel.querySelector('span').textContent = t(IS_PC ? 'litePCSub' : 'liteSub');
    $('chip-props').textContent = t('props');
    $('chip-zoomsel').textContent = t('zoomSel');
    $('chip-hide').textContent = t('hide');
    $('chip-isolate').textContent = t('isolate');
    if (typeof updateBoltChip === 'function') try { updateBoltChip(); } catch (e) {} // v3.10
    $('measure-hint').textContent = t('measureHint2');
    $('snap-vertex').textContent = t('snapV');
    $('snap-edge').textContent = t('snapE');
    $('snap-mid').textContent = t('snapM');
    $('snap-center').textContent = t('snapC');
    $('snap-free').textContent = t('snapF');
    $('mode-pp').textContent = t('modePP');
    $('mode-pl').textContent = t('modePL');
    $('mode-pf').textContent = t('modePF');
    $('mode-bc').textContent = t('modeBC');
    $('sec-pick').textContent = t('secPick');
    $('sec-flip').title = t('titleSecFlip');
    $('sec-horiz').title = t('titleSecHoriz');
    if (typeof refreshMeasureHint === 'function') refreshMeasureHint();
    $('search-title').textContent = t('searchTitle');
    $('search-input').placeholder = t('searchPh');
    $('lbl-search-exact').textContent = t('searchExact');
    $('search-run').textContent = t('searchRun');
    $('search-clearbtn').textContent = t('searchClear');
    $('lbl-zoom').textContent = t('zoom');
    $('lbl-zoom-hint').textContent = t('zoomHint');
    $('lbl-res').textContent = t('res');
    $('lbl-res-hint').textContent = t('resHint');
    $('btn-selmode').textContent = t(selMode === 'assembly' ? 'assembly' : 'single');
    for (const el of document.querySelectorAll('[data-i18n]')) el.textContent = t(el.dataset.i18n);
    const titles = { 'btn-lang':'titleLang', 'btn-grid':'titleGrid', 'btn-settings':'titleSettings',
        'file-btn-container':'titleOpen', 'scan-btn-container':'titleScan', 'btn-fit':'titleFit',
        'btn-views':'titleViews', 'btn-measure':'titleMeasure', 'btn-section':'titleSection',
        'btn-selmode':'titleSelmode', 'btn-showall':'titleShowall', 'btn-search':'titleSearch',
        'btn-zoom-in':'titleZoomIn', 'btn-zoom-out':'titleZoomOut', 'btn-zoom-mode':'titleZoomMode' };
    for (const [id, key] of Object.entries(titles)) { const el = $(id); if (el) el.title = t(key); }
    try { if (window.__selMoreLang) window.__selMoreLang(); } catch (e) {} // v3.15
    try { unitSyncUi(); } catch (e) {} // v3.23
}
const toastEl = $('toast');
let toastTimer = null;
function toast(msg, ms = 2600) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), ms);
}

// ─── Khởi tạo thế giới 3D ───────────────────────────────────────────────────
const container = $('viewer-container');
const components = new OBC.Components();
const worlds = components.get(OBC.Worlds);
const world = worlds.create();
world.scene = new OBC.SimpleScene(components);
// TỐI ƯU GPU (file lớn): tắt MSAA (khử răng cưa phần cứng — ngốn RAM GPU & băng thông
// gấp nhiều lần trên mobile), canvas đục (alpha:false — đỡ 1 lớp trộn màu khi ghép hình),
// bỏ stencil buffer không dùng. Đây là các nguyên nhân chính khiến WebView cạn RAM GPU
// → giao diện trắng xóa từng mảng + giật lag khi mở mô hình nặng.
world.renderer = new OBC.SimpleRenderer(components, container, {
    antialias: false,
    alpha: false,
    stencil: false,
    powerPreference: 'high-performance',
});
world.camera = new OBC.SimpleCamera(components);
components.init();
world.scene.setup(); // đèn ambient + directional mặc định
world.scene.three.background = new THREE.Color('#0f172a');
// ĐỘ NÉT HIỂN THỊ: trần DPR 2 (mắt khó phân biệt với 3, GPU đỡ 2,25 lần điểm ảnh),
// nhân thêm % người dùng chỉnh trong ⚙️ hoặc tự hạ khi mô hình nặng (autoAdaptResolution).
// PC: dùng nguyên DPR màn hình (nét tối đa); mobile giữ trần 2 cho đỡ GPU
const BASE_DPR = IS_PC ? (window.devicePixelRatio || 1) : Math.min(window.devicePixelRatio || 1, 2);
let resPct = 100;
function applyRes(pct) {
    resPct = Math.min(100, Math.max(50, pct));
    try {
        world.renderer.three.setPixelRatio(BASE_DPR * resPct / 100);
        world.renderer.resize();
    } catch (e) {}
    const v = $('res-val'), s = $('res-slider');
    if (v) v.textContent = resPct + '%';
    if (s) s.value = resPct;
}
const grids = components.get(OBC.Grids);
const grid = grids.create(world);
world.camera.controls.setLookAt(18, 14, 18, 0, 0, 0);

const fragments = components.get(OBC.FragmentsManager);
const ifcLoader = components.get(OBC.IfcLoader);
const hider = components.get(OBC.Hider);
const indexer = components.get(OBC.IfcRelationsIndexer);
const boxer = components.get(OBC.BoundingBoxer);
const caster = components.get(OBC.Raycasters).get(world);

// WASM nội bộ — không tải mạng (autoSetWasm sẽ gọi unpkg nếu không tắt)
await ifcLoader.setup({ autoSetWasm: false, wasm: { path: './libs/web-ifc/', absolute: true } });
ifcLoader.settings.webIfc = {
    COORDINATE_TO_ORIGIN: true,
    CIRCLE_SEGMENTS: 10,
    OPTIMIZE_PROFILES: true,          // gộp/tối giản hình học profile thép → parse nhanh + nhẹ RAM
    // KHÔNG nâng MEMORY_LIMIT: trần WASM 2GB mặc định chính là van an toàn — nâng lên 3GB
    // từng khiến tổng RAM tiến trình vượt ngưỡng và bị Android giết khi đang xoay mô hình.
};
// v2.8.1: trên điện thoại HẠ trần wasm xuống 1.375GB — khi mô hình đòi vượt mức này,
// wasm ném lỗi BẮT ĐƯỢC trong JS (vòng leo thang còn cơ hội tự thử chế độ nhẹ hơn)
// thay vì để tổng RAM phình tới lúc Android giết cả tiến trình không lời từ biệt.
// cleanUp() của engine tạo webIfc MỚI sau mỗi lần lỗi nên thử lại vẫn an toàn.
if (!IS_PC) ifcLoader.settings.webIfc.MEMORY_LIMIT = 1408 * 1048576;

// Highlighter: tự xử lý tap (autoHighlightOnClick tắt — xem ghi chú mobile bên dưới)
const highlighter = components.get(OBF.Highlighter);
highlighter.setup({
    world,
    autoHighlightOnClick: false,
    hoverEnabled: false, // di chuột không có trên mobile, tắt cho nhẹ
    selectionColor: new THREE.Color('#3b82f6'),
});
highlighter.zoomToSelection = false;

// ─── Trạng thái ─────────────────────────────────────────────────────────────
let currentModel = null;     // FragmentsGroup đang mở
let indexed = false;         // đã chạy IfcRelationsIndexer cho model hiện tại chưa
let selectedID = null;       // expressID đang chọn
let measureMode = false;
let sectionOn = false;
let modelBox = new THREE.Box3();
let isolated = false;        // đang ở chế độ cô lập (đã ẩn phần còn lại)
let isolatedBox = null;      // khung bao của cụm/chi tiết đang cô lập (THREE.Box3)
let lastAsmTop = null;       // top-assembly của lần chọn cụm gần nhất (tránh tô lại thừa)
let selMode = 'single';      // 'single' = chi tiết đơn | 'assembly' = cả cụm
let selecting = false;       // KHÓA chống chạm chồng: đang xử lý 1 lần chọn thì bỏ qua chạm mới
let indexingPromise = null;  // KHÓA chống lập chỉ mục quan hệ 2 lần cùng lúc (gây kẹt engine)
let currentSelMap = null;    // fragment-map của lựa chọn hiện tại (để Ẩn / Cô lập / Zoom) — KHÔNG tô màu
let selBox = null;           // THREE.LineSegments: khung bao đang hiển thị (thay cho tô màu)
try { selMode = localStorage.getItem('ifc_selmode') === 'assembly' ? 'assembly' : 'single'; } catch (e) {}

// ═══ NÚT NGÔN NGỮ / LƯỚI / CÀI ĐẶT / HƯỚNG NHÌN / CHẾ ĐỘ CHỌN ══════════════
$('btn-lang').onclick = () => {
    const was = LANG; LANG = IFC_LANGS[(IFC_LANGS.indexOf(LANG) + 1) % IFC_LANGS.length];
    try { localStorage.setItem('ifc_lang', LANG); } catch (e) {}
    applyLang();
    if (TR_ALL[was]) { try { const u = new URL(location.href); u.searchParams.set('lang', LANG); location.replace(u.href); } catch (e) { try { location.reload(); } catch (e2) {} } }   // bỏ chữ đã dịch của ngôn ngữ cũ: nạp lại (kèm ?lang= mới) là sạch nhất
};
$('welcome-lang').onclick = () => $('btn-lang').onclick();

// Zoom mượt hơn: zoom hướng về điểm chạm/con trỏ + không bay xuyên qua mục tiêu
try {
    world.camera.controls.dollyToCursor = true;
    world.camera.controls.infinityDolly = false;
    world.camera.controls.minDistance = 0.005; // cho phép dí sát vật tới ~5mm
    world.camera.three.near = 0.01;            // mặt cắt gần 1cm — sát mấy cũng không bị "khoét thủng"
    world.camera.three.updateProjectionMatrix();
} catch (e) {}

// v2.8.3: theo dõi trạng thái lưới TỰ TAY. Getter grid.visible của engine bị hỏng —
// nó đọc three.visible (mặc định true, không ai đổi) trong khi setter lại add/remove
// mesh khỏi scene → grid.visible LUÔN trả true → !grid.visible luôn = false → nhấn lần 2
// trở đi không hiện lại lưới. Chỉ GÁN grid.visible (setter add/remove chạy đúng), không đọc.
let gridOn = true;
$('btn-grid').onclick = () => {
    gridOn = !gridOn;
    grid.visible = gridOn;
    $('btn-grid').classList.toggle('on', gridOn);
    toast(t(gridOn ? 'gridOn' : 'gridOff'), 1400);
};

$('btn-settings').onclick = () => $('settings-pop').classList.toggle('show');

// ═══ GIAO DIỆN SÁNG / TỐI (mặc định: SÁNG) ══════════════════════════════════
let THEME = 'light';
try { THEME = localStorage.getItem('ifc_theme') || 'light'; } catch (e) {}
function applyTheme() {
    const light = THEME === 'light';
    document.body.classList.toggle('light', light);
    $('btn-theme').innerHTML = ic(light ? 'moon' : 'sun');
    try { world.scene.three.background = new THREE.Color(light ? '#dfe6ef' : '#0f172a'); } catch (e) {}
    try { // lưới nền: đậm hơn trên nền sáng để vẫn nhìn thấy
        const c = light ? '#9aa8ba' : '#334155';
        const gm = grid.three && grid.three.material; // lưới là Mesh, màu nằm ở uniform uColor
        if (gm && gm.uniforms && gm.uniforms.uColor) gm.uniforms.uColor.value.set(c);
    } catch (e) {}
}
$('btn-theme').onclick = () => {
    THEME = (THEME === 'light') ? 'dark' : 'light';
    try { localStorage.setItem('ifc_theme', THEME); } catch (e) {}
    applyTheme();
};
applyTheme();
// Độ nhạy/tốc độ zoom: nhân hệ số dollySpeed của camera (pinch & cuộn chuột)
let zoomPct = 100;
try { zoomPct = parseInt(localStorage.getItem('ifc_zoom') || '100', 10) || 100; } catch (e) {}
function applyZoom(pct) {
    zoomPct = Math.min(300, Math.max(20, pct));
    world.camera.controls.dollySpeed = zoomPct / 100;
    $('zoom-val').textContent = zoomPct + '%';
    $('zoom-slider').value = zoomPct;
}
applyZoom(zoomPct);
$('zoom-slider').addEventListener('input', (e) => {
    applyZoom(parseInt(e.target.value, 10));
    try { localStorage.setItem('ifc_zoom', String(zoomPct)); } catch (err) {}
});

// Thanh chỉnh độ nét hiển thị: người dùng kéo → GHI NHỚ lựa chọn (tắt auto hạ nét)
let resSaved = null;
try { resSaved = localStorage.getItem('ifc_res'); } catch (e) {}
applyRes(resSaved ? (parseInt(resSaved, 10) || 100) : 100);
$('res-slider').addEventListener('input', (e) => {
    applyRes(parseInt(e.target.value, 10));
    resSaved = String(resPct);
    try { localStorage.setItem('ifc_res', resSaved); } catch (err) {}
});

// Tự hạ độ nét theo độ nặng mô hình (chỉ khi người dùng CHƯA tự chỉnh trong ⚙️).
// Số tam giác mới là thước đo tải GPU thật — không phải dung lượng file.
let heavyTris = 0; // tổng tam giác của mô hình hiện tại (bật/tắt độ phân giải động)
function autoAdaptResolution(model) {
    let tris = 0;
    try {
        for (const frag of model.items) {
            const g = frag.mesh.geometry;
            const per = g.index ? g.index.count / 3 : (g.attributes.position ? g.attributes.position.count / 3 : 0);
            tris += per * (frag.mesh.count || 1);
        }
    } catch (e) {}
    if (fastState && fastState.stats && fastState.stats.tris > tris) tris = fastState.stats.tris; // v3.11: chế độ gọn không có Fragment để đếm
    heavyTris = tris;
    if (IS_PC) { applyRes(100); return; } // PC: luôn mở ở độ nét cao nhất (GPU dư sức)
    if (resSaved) return; // tôn trọng lựa chọn tay của người dùng
    const pct = tris > 2e6 ? 60 : tris > 1e6 ? 75 : 100;
    applyRes(pct);
    if (pct < 100) toast(t('resAuto', pct), 4500);
}

// ĐỘ PHÂN GIẢI ĐỘNG: lúc ngón tay đang xoay/kéo mô hình nặng, hạ tạm độ nét xuống ~60%
// (GPU đỡ ~2,7 lần điểm ảnh đúng vào lúc tải nặng nhất), buông tay là nét lại ngay.
// Kỹ thuật chuẩn của game engine — cắt được đỉnh tiêu thụ RAM GPU khi thao tác liên tục.
let interacting = false;
function setRenderScale(mult) {
    try {
        world.renderer.three.setPixelRatio(BASE_DPR * resPct / 100 * mult);
        world.renderer.resize();
    } catch (e) {}
}
try {
    const cc = world.camera.controls;
    cc.addEventListener('controlstart', () => {
        if (!IS_PC && !interacting && heavyTris > 5e5) { interacting = true; setRenderScale(0.62); }
    });
    const restoreScale = () => { if (interacting) { interacting = false; setRenderScale(1); } };
    cc.addEventListener('controlend', restoreScale);
    cc.addEventListener('rest', restoreScale);
} catch (e) {}

// CẢNH BÁO RAM TỪ ANDROID: wrapper gọi hàm này khi hệ thống báo sắp cạn bộ nhớ
// (onTrimMemory) → hạ độ nét NGAY để né bị giết tiến trình, kèm hướng dẫn.
window.__onMemoryPressure = (level) => {
    if (level >= 15) {          // TRIM_MEMORY_RUNNING_CRITICAL
        applyRes(50);
        toast(t('memCritical'), 5500);
    } else if (level >= 10 && resPct > 70) { // TRIM_MEMORY_RUNNING_LOW
        applyRes(70);
        toast(t('memLow'), 4500);
    }
};

$('btn-views').onclick = () => { if (currentModel) $('views-pop').classList.toggle('show'); };
const VIEW_DIRS = { iso: [1, 0.75, 1], top: [0.0001, 1, 0.0001], front: [0, 0.12, 1], back: [0, 0.12, -1], left: [-1, 0.12, 0], right: [1, 0.12, 0] };
// Khung bao đang điều khiển camera: khi cô lập → chỉ cụm/chi tiết đó, ngược lại → cả mô hình
function activeBox() { return (isolated && isolatedBox) ? isolatedBox : modelBox; }
function setView(name) {
    if (!currentModel) return;
    const s = activeBox().getBoundingSphere(new THREE.Sphere());
    if (!isFinite(s.radius) || s.radius <= 0) return;
    const d = Math.max(s.radius * 2.2, 1);
    const v = new THREE.Vector3(...(VIEW_DIRS[name] || VIEW_DIRS.iso)).normalize().multiplyScalar(d);
    world.camera.controls.setLookAt(s.center.x + v.x, s.center.y + v.y, s.center.z + v.z,
        s.center.x, s.center.y, s.center.z, true);
}
for (const chip of document.querySelectorAll('.view-chip')) {
    chip.onclick = () => { setView(chip.dataset.view); $('views-pop').classList.remove('show'); };
}

$('btn-selmode').onclick = () => {
    selMode = selMode === 'single' ? 'assembly' : 'single';
    try { localStorage.setItem('ifc_selmode', selMode); } catch (e) {}
    $('btn-selmode').textContent = t(selMode === 'assembly' ? 'assembly' : 'single');
    $('btn-selmode').classList.toggle('on', selMode === 'assembly');
    toast(t(selMode === 'assembly' ? 'modeAssembly' : 'modeSingle'), 1600);
};

// ═══ NÉN THUỘC TÍNH (chìa khóa sống còn cho file lớn) ═══════════════════════
// Engine giữ TOÀN BỘ thuộc tính IFC dưới dạng object JS khổng lồ — đo thực nghiệm
// ~7KB heap cho MỖI cấu kiện, file lớn đội hàng GB RAM → Android giết app khi đang
// xoay. Giải pháp: nén cả kho thành MỘT chuỗi JSON phẳng + bảng offset (chuỗi ASCII
// trong V8 chỉ tốn 1 byte/ký tự, không bị GC quét từng object). Tra cứu cấu kiện nào
// thì parse riêng lát cắt của nó. Ba hàm engine dùng được thay tương đương 1-1.
let propPack = null;
// v2.8: trên điện thoại, mỗi phân đoạn sau khi đầy được NÉN GZIP (CompressionStream)
// → kho 150–250MB chuỗi co còn ~10–25MB. Tra cứu thì giải nén đúng 1 phân đoạn (8MB,
// ~vài chục ms) và cache 2 phân đoạn gần nhất. PC giữ chuỗi thường (RAM dư dả, còn
// phục vụ xuất .ifclite vốn join thẳng segs).
const PP_GZ = (!!window.AndroidIFC || EMBED_PHONE) && typeof CompressionStream !== 'undefined' && typeof DecompressionStream !== 'undefined';
const PP_SEG = PP_GZ ? 8 * 1048576 : 24 * 1048576;
class SegWriter {
    constructor() { this.segs = []; this.buf = []; this.len = 0; this.jobs = []; }
    push(str) {
        const loc = [this.segs.length, this.len, str.length];
        this.buf.push(str); this.len += str.length;
        if (this.len >= PP_SEG) this.flush();
        return loc;
    }
    flush() {
        if (!this.len) return;
        const i = this.segs.length, s = this.buf.join('');
        this.segs.push(s); this.buf.length = 0; this.len = 0;
        if (PP_GZ) this.jobs.push(gzMaybe(new TextEncoder().encode(s))
            .then((z) => { if (z.gz) this.segs[i] = z.bytes; })
            .catch(() => {})); // nén hỏng → giữ chuỗi thường, không mất dữ liệu
    }
    async done() { this.flush(); if (this.jobs.length) await Promise.all(this.jobs); this.jobs.length = 0; return this.segs; }
}
const segCache = new Map(); // segIdx → chuỗi đã giải nén (giữ tối đa 2)
async function ppSeg(i) {
    if (!propPack) return null;
    const s = propPack.segs[i];
    if (typeof s === 'string') return s;
    if (!s) return null;
    let hit = segCache.get(i);
    if (hit) return hit;
    const txt = new TextDecoder().decode(await gunzip(s));
    if (segCache.size >= 2) segCache.delete(segCache.keys().next().value);
    segCache.set(i, txt);
    return txt;
}
async function ppRead(o) {
    if (!o || !propPack) return null;
    const s = await ppSeg(o[0]);
    return s ? JSON.parse(s.slice(o[1], o[1] + o[2])) : null;
}
async function packProperties(model) {
    const props = model.getLocalProperties();
    if (!props) return;
    const index = new Map(), byType = new Map(), names = [];
    const sw = new SegWriter();
    for (const key in props) {
        const e = props[key];
        if (!e) continue;
        const id = parseInt(key, 10);
        index.set(id, sw.push(JSON.stringify(e)));
        if (e.type != null) {
            let arr = byType.get(e.type);
            if (!arr) byType.set(e.type, arr = []);
            arr.push(id);
        }
        // Gom sẵn tên/mã cho tìm kiếm — khỏi phải duyệt lại cả kho lần nữa
        const nm = (e.Name && e.Name.value != null) ? String(e.Name.value).toLowerCase() : '';
        const tg = (e.Tag && e.Tag.value != null) ? String(e.Tag.value).toLowerCase() : '';
        if (nm || tg) names.push({ id, nm, tg });
    }
    propPack = { segs: await sw.done(), index, byType, names };
    wirePropPack(model);
}

// Nối model vào kho propPack (dùng cả khi nén tại chỗ lẫn khi mở gói .ifclite)
function wirePropPack(model) {
    segCache.clear(); // kho mới → bỏ cache phân đoạn của mô hình cũ
    // Thả object khổng lồ, thay bằng 3 hàm đọc từ chuỗi nén (giữ nguyên giao kèo engine)
    model.setLocalProperties(null);
    Object.defineProperty(model, 'hasProperties', { configurable: true, get: () => true });
    model.getProperties = async (id) => {
        const k = (typeof id === 'string') ? parseInt(id, 10) : id;
        const o = propPack && propPack.index.get(k);
        return ppRead(o);
    };
    model.getAllPropertiesOfType = async (type) => { // IfcRelationsIndexer gọi hàm này khi lập chỉ mục cụm
        if (!propPack) return null;
        const ids = propPack.byType.get(type);
        if (!ids || !ids.length) return null;
        const out = {};
        for (const id of ids) {
            const o = propPack.index.get(id);
            if (o) out[id] = await ppRead(o); // ppRead nay bất đồng bộ (giải nén phân đoạn khi cần)
        }
        return out;
    };
}

// ═══ GÓI NHẸ .ifclite — PC gánh phần nặng, điện thoại chỉ hiển thị ═══════════
// PC mở IFC (đa luồng, RAM lớn) → XUẤT hình học đã dựng (.frag) + kho thuộc tính
// đã nén (propPack) vào MỘT file .ifclite. Điện thoại mở .ifclite: KHÔNG parse IFC,
// KHÔNG JSON.parse kho thuộc tính — nạp thẳng, RAM chỉ còn phần hiển thị.
// Container v1: 'IFCL1\n' + u32 lenHeader + headerJSON + frag + meta + text.
const IFCLITE_MAGIC = 'IFCL1\n';

async function gzMaybe(u8) { // nén nếu trình duyệt có CompressionStream
    if (typeof CompressionStream === 'undefined') return { bytes: u8, gz: false };
    const buf = await new Response(new Blob([u8]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();
    return { bytes: new Uint8Array(buf), gz: true };
}
async function gunzip(u8) {
    if (typeof DecompressionStream === 'undefined')
        throw new Error(LANG === 'vi' ? 'WebView quá cũ (thiếu DecompressionStream) — hãy cập nhật "Android System WebView" trong CH Play rồi mở lại.' : 'WebView too old (no DecompressionStream) — update "Android System WebView" from Play Store.');
    const buf = await new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    return new Uint8Array(buf);
}

// PC: xuất mô hình ĐANG MỞ (kể cả đã ẩn theo mức) thành .ifclite
async function exportIfcLite() {
    if (!currentModel) return;
    const btn = $('btn-export-lite');
    try {
        btn.disabled = true;
        toast(LANG === 'vi' ? '⏳ Đang đóng gói bản nhẹ...' : '⏳ Packing lite bundle...', 3500);
        await new Promise(r => setTimeout(r, 60));
        const enc = new TextEncoder();
        const frag = fragments.export(currentModel);
        // Kho thuộc tính: dump thẳng propPack (không dựng lại JSON khổng lồ)
        let metaObj = { index: [], byType: [], names: [] }, textStr = '';
        if (propPack) {
            const base = []; let acc = 0;
            for (const s of propPack.segs) { base.push(acc); acc += s.length; }
            for (const [id, o] of propPack.index) metaObj.index.push([id, base[o[0]] + o[1], o[2]]);
            for (const [ty2, ids] of propPack.byType) metaObj.byType.push([ty2, ids]);
            for (const r of propPack.names) metaObj.names.push([r.id, r.nm, r.tg]);
            textStr = propPack.segs.join('');
        }
        const [fragZ, metaZ, textZ] = await Promise.all([
            gzMaybe(frag), gzMaybe(enc.encode(JSON.stringify(metaObj))), gzMaybe(enc.encode(textStr)),
        ]);
        const name = ($('file-name').textContent || 'model').replace(/\.(ifc|ifclite)$/i, '');
        const header = enc.encode(JSON.stringify({
            v: 1, name,
            sizes: { frag: fragZ.bytes.length, meta: metaZ.bytes.length, text: textZ.bytes.length },
            gz: { frag: fragZ.gz, meta: metaZ.gz, text: textZ.gz },
        }));
        const u32 = new Uint8Array(4); new DataView(u32.buffer).setUint32(0, header.length, true);
        const blob = new Blob([enc.encode(IFCLITE_MAGIC), u32, header, fragZ.bytes, metaZ.bytes, textZ.bytes]);
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = name + '.ifclite';
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 30000);
        const mbOut = (blob.size / 1048576).toFixed(1);
        toast((LANG === 'vi' ? '✅ Đã xuất ' : '✅ Exported ') + name + '.ifclite (' + mbOut + ' MB) — ' +
              (LANG === 'vi' ? 'chép sang điện thoại và mở bằng nút Mở tệp' : 'copy to phone, open via Open file'), 6500);
    } catch (e) {
        console.warn('exportLite:', e);
        toast('⚠️ ' + (e.message || e), 5000);
    } finally { btn.disabled = false; }
}

// Đọc container .ifclite → { fragBytes, meta, text, name }
async function parseIfcLite(buffer) {
    const u8 = new Uint8Array(buffer);
    const dec = new TextDecoder();
    const hLen = new DataView(buffer, 6, 4).getUint32(0, true);
    const hdr = JSON.parse(dec.decode(u8.subarray(10, 10 + hLen)));
    let p = 10 + hLen;
    const take = (n) => { const out = u8.subarray(p, p + n); p += n; return out; };
    let frag = take(hdr.sizes.frag), meta = take(hdr.sizes.meta), text = take(hdr.sizes.text);
    if (hdr.gz.frag) frag = await gunzip(frag);
    if (hdr.gz.meta) meta = await gunzip(meta);
    if (hdr.gz.text) text = await gunzip(text);
    return { frag, meta: JSON.parse(dec.decode(meta)), text: dec.decode(text), name: hdr.name };
}

// ═══ ĐƯỜNG NẠP TIẾT KIỆM RAM (file KHỦNG trên điện thoại) ════════════════════
// Hai quả bom RAM của đường nạp chuẩn với file 200MB:
//   (1) bản sao JS của file bị giữ SUỐT quá trình dựng hình (dù wasm đã có bản riêng)
//   (2) kho thuộc tính bị dựng thành MỘT object JS khổng lồ (vài trăm MB) rồi mới nén
// Đường này tự ghép các bước public của engine: thả bản JS ngay sau khi wasm đọc xong,
// và thuộc tính thì STREAM từng entity thẳng vào propPack (object rác được GC tức thì).
// Nếu lỗi mà file chưa bị thả → tự rơi về đường nạp chuẩn, không mất gì.
const IFC_SPATIAL = [103090709, 4097777520, 4031249490, 3124254112, 3856911033]; // PROJECT/SITE/BUILDING/STOREY/SPACE
// v2.8.1: các loại QUAN HỆ mà bộ lập chỉ mục cần để CHỌN CỤM (IFCRELAGGREGATES là
// then chốt: IfcElementAssembly → các chi tiết con). Chúng NHẸ (vài KB/quan hệ) nên
// giữ lại được cả khi đã bỏ kho thuộc tính nặng. Không có chúng, "chọn cụm" chết.
const IFC_REL_TYPES = [160246688, 3242617779, 3268803585, 781010003, 2655215786, 919958153, 1307041759, 4186316022, 307848117, 1204542856, 2857406711, 2565941209, 2495723537, 982818633, 279856033];
const IFC_GEOM_TYPES = new Set([1123145078,574549367,1675464909,2059837836,3798115385,32440307,3125803723,3207858831,2740243338,2624227202,4240577450,3615266464,3724593414,220341763,477187591,1878645084,1300840506,3303107099,1607154358,1878645084,846575682,1351298697,2417041796,3049322572,3331915920,1416205885,776857604,3285139300,3958052878,2827736869,2732653382,673634403,3448662350,4142052618,2924175390,803316827,2556980723,1809719519,2205249479,807026263,3737207727,1660063152,2347385850,2705031697,3732776249,2485617015,2611217952,1704287377,2937912522,2770003689,1281925730,1484403080,3448662350,4142052618,3800577675,4006246654,3590301190,1383045692,2775532180,2047409740,370225590,3593883385,2665983363,4124623270,812098782,3649129432,987898635,1105321065,3510044353,1635779807,2603310189,3406155212,1310608509,4261334040,2736907675,3649129432,1136057603,1260505505,4182860854,2713105998,2898889636,59481748,3749851601,3486308946,3150382593,1062206242,3264961684,15328376,1485152156,370225590,1981873012,2859738748,45288368,2614616156,2732653382,775493141,2147822146,2601014836,2629017746,1186437898,2367409068,1213902940,3632507154,3900360178,476780140,1472233963,2804161546,3008276851,738692330,374418227,315944413,3905492369,3570813810,2571569899,178912537,2294589976,1437953363,2133299955,572779678,3092502836,388784114,2624227202,1425443689,3057273783,2347385850,1682466193,2519244187,2839578677,3958567839,2513912981,2830218821,427810014]); // entity hình học — exporter gốc cũng bỏ qua

// Stream toàn bộ thuộc tính → propPack (không dựng object tổng). Trả Map expressID→GlobalId.
async function streamPackProps(w, skip) { // v2.8.1: chạy TRƯỚC khi dựng hình (đỉnh RAM thấp hơn) — caller tự wirePropPack sau
    const index = new Map(), byType = new Map(), names = [];
    const sw = new SegWriter();
    const gids = new Map();
    let since = 0;
    const types = new Set(w.GetIfcEntityList(0));
    for (const ty2 of IFC_SPATIAL) types.add(ty2);
    for (const ty2 of types) {
        if (IFC_GEOM_TYPES.has(ty2)) continue;
        // v2.8: loại đã ẨN (bu lông, mối hàn, lỗ khoét, space) — đông nhất file — thì
        // bỏ luôn thuộc tính: đỡ hàng chục nghìn lần GetLine + JSON, kho nhẹ đi hẳn.
        if (skip && skip.has(ty2) && !IFC_SPATIAL.includes(ty2)) continue;
        const rec = IFC_SPATIAL.includes(ty2);
        let ids;
        try { ids = w.GetLineIDsWithType(0, ty2); } catch (e) { continue; }
        const n = ids.size();
        for (let k = 0; k < n; k++) {
            const id = ids.get(k);
            try {
                const y = w.GetLine(0, id, rec, false);
                index.set(y.expressID, sw.push(JSON.stringify(y)));
                if (y.type != null) {
                    let arr = byType.get(y.type);
                    if (!arr) byType.set(y.type, arr = []);
                    arr.push(y.expressID);
                }
                const nm = (y.Name && y.Name.value != null) ? String(y.Name.value).toLowerCase() : '';
                const tg = (y.Tag && y.Tag.value != null) ? String(y.Tag.value).toLowerCase() : '';
                if (nm || tg) names.push({ id: y.expressID, nm, tg });
                if (y.GlobalId) gids.set(y.expressID, y.GlobalId.value || y.GlobalId);
            } catch (e) {}
            if (++since >= 4000) { since = 0; await new Promise(r => setTimeout(r)); } // nhả luồng UI
        }
    }
    propPack = { segs: await sw.done(), index, byType, names };
    return gids; // caller gọi wirePropPack(group) sau khi có group
}

// v2.8.1: đóng gói CHỈ quan hệ (nhẹ) — dùng khi đã bỏ kho thuộc tính, để CHỌN CỤM
// vẫn hoạt động. Không có tên/mã (property panel trống) nhưng cụm thì gom được.
async function streamPackRelations(w) {
    const index = new Map(), byType = new Map();
    const sw = new SegWriter();
    let since = 0;
    for (const ty of IFC_REL_TYPES) {
        let ids;
        try { ids = w.GetLineIDsWithType(0, ty); } catch (e) { continue; }
        const n = ids.size();
        for (let k = 0; k < n; k++) {
            const id = ids.get(k);
            try {
                const y = w.GetLine(0, id, false, false);
                index.set(y.expressID, sw.push(JSON.stringify(y)));
                let arr = byType.get(y.type); if (!arr) byType.set(y.type, arr = []);
                arr.push(y.expressID);
            } catch (e) {}
            if (++since >= 4000) { since = 0; await new Promise(r => setTimeout(r)); }
        }
    }
    propPack = { segs: await sw.done(), index, byType, names: [] };
}

// Nạp kiểu tiết kiệm: holder.buf là Uint8Array; được THẢ ngay khi wasm đọc xong.
async function loadIfcHuge(holder, fname, noProps, stripNames, frame) {
  try {
    try { ifcLoader.onIfcStartedLoading.trigger(); } catch (e) {}
    // v2.8: cắt dòng bu lông/mối hàn TẠI CHỖ trong buffer (con trỏ ghi luôn ≤ con trỏ
    // đọc nên không cần cấp phát thêm 1 byte nào) → wasm nhận file đã gọn.
    let keep = null;
    if (frame && holder.buf) { // v3.06: lượt 1 trên bộ đệm sẵn có
        const src0 = holder.buf, STEP1 = 4 * 1048576;
        let off = 0;
        const d = await frameScan(() => { const u = src0.subarray(off, Math.min(off + STEP1, src0.length)); off += u.length; return u; },
            () => off, src0.length, frame.minKg);
        frame.kept = d.kept; frame.dropped = d.dropped; keep = d.keep;
    }
    if (((stripNames && stripNames.length) || keep) && holder.buf) {
        const st = new IfcLineStripper(stripNames || [], keep);
        const src = holder.buf;
        const STEP2 = 4 * 1048576;
        let wpos = 0;
        for (let off = 0; off < src.length; off += STEP2) {
            const piece = st.feed(src.subarray(off, Math.min(off + STEP2, src.length)));
            if (piece.length) { src.set(piece, wpos); wpos += piece.length; }
            await new Promise(r => setTimeout(r)); // nhả luồng UI giữa các khúc
        }
        const tail = st.finish();
        if (tail.length) { src.set(tail, wpos); wpos += tail.length; }
        holder.buf = src.subarray(0, wpos);
    }
    await ifcLoader.readIfcFile(holder.buf);
    holder.buf = null; // ★ thả bản JS của file — tiết kiệm đúng bằng dung lượng file
    await new Promise(r => setTimeout(r, 50)); // nhường GC
    // v2.8.1: đọc THUỘC TÍNH trước (wasm mới chỉ giữ tape, chưa có hình học) rồi mới
    // dựng hình — hai đỉnh RAM không còn chồng lên nhau.
    // v2.8.3: LUÔN gói bằng streamPackProps. Ở chế độ nhẹ, PSET đã bị cắt khỏi byte stream
    // (STRIP_PROPS) nên pack chỉ còn CẤU KIỆN (tên/mã/thuộc tính trực tiếp) + QUAN HỆ →
    // bảng thuộc tính hiện thông tin cơ bản + chọn cụm chạy, chỉ thiếu pset. (v2.8.2 chỉ gói
    // quan hệ nên panel trống trơn — đó là lỗi.)
    try { $('loading-text').textContent = noProps
        ? ((LANG === 'vi') ? '🔗 Đang đọc cấu kiện & liên kết...' : '🔗 Reading elements & links...')
        : ((LANG === 'vi') ? '📇 Đang đọc kho thuộc tính (nén)...' : '📇 Reading property store (compressed)...'); } catch (e) {}
    const gids = await streamPackProps(ifcLoader.webIfc, ifcLoader.settings.excludedCategories);
    try { $('loading-text').textContent = t('parsing', '', true); } catch (e) {}
    const group = await ifcLoader.getAllGeometries();
    group.name = fname;
    wirePropPack(group);
    fragments.groups.set(group.uuid, group);
    for (const item of group.items) { fragments.list.set(item.id, item); item.mesh.uuid = item.id; item.group = group; }
    fragments.onFragmentsLoaded.trigger(group);
    fragments.coordinate([group]);
    if (gids) for (const [id, gid] of gids) group.globalToExpressIDs.set(gid, id);
    return group;
  } finally {
    try { ifcLoader.cleanUp(); } catch (e) {} // thả heap wasm — CẢ khi lỗi
  }
}


// ═══ CẮT BU LÔNG/MỐI HÀN NGAY TRONG DÒNG BYTE (v2.8 — trước khi wasm phân tích) ══
// Trước đây chế độ ① chỉ BỎ QUA khâu dựng hình — file vẫn nạp NGUYÊN VẸN vào tape wasm.
// Nay cắt hẳn các câu lệnh "#id= IFCMECHANICALFASTENER(...);" / "#id= IFCFASTENER(...);"
// ngay khi đọc: tape nhỏ đi đúng phần cắt, wasm không tốn công phân tích chúng.
// Chỉ cắt DÒNG SẢN PHẨM — hình học chúng tham chiếu thành mồ côi nên không bao giờ được
// dựng tam giác; tham chiếu treo trong các dòng quan hệ vô hại vì không resolve tới.
// Máy trạng thái hiểu chuỗi '...' (dấu ; trong tên không đánh lừa được) và chú thích /* */.
const STRIP_FASTENERS = ['IFCMECHANICALFASTENER', 'IFCFASTENER'];
// v2.8.1: khi người dùng BỎ kho thuộc tính, cắt luôn toàn bộ pset/quantity khỏi luồng
// byte — nhóm này thường chiếm 40–60%% dung lượng file Tekla. An toàn tuyệt đối về
// tham chiếu: sản phẩm KHÔNG trỏ xuôi tới pset (liên kết nằm ở IFCRELDEFINESBYPROPERTIES
// — cũng bị cắt), nên không sinh ra bất kỳ tham chiếu treo nào.
const STRIP_PROPS = ['IFCPROPERTYSET', 'IFCPROPERTYSINGLEVALUE', 'IFCPROPERTYENUMERATEDVALUE',
    'IFCPROPERTYLISTVALUE', 'IFCPROPERTYBOUNDEDVALUE', 'IFCPROPERTYTABLEVALUE', 'IFCCOMPLEXPROPERTY',
    'IFCELEMENTQUANTITY', 'IFCQUANTITYLENGTH', 'IFCQUANTITYAREA', 'IFCQUANTITYVOLUME',
    'IFCQUANTITYWEIGHT', 'IFCQUANTITYCOUNT', 'IFCQUANTITYTIME', 'IFCPHYSICALCOMPLEXQUANTITY',
    'IFCRELDEFINESBYPROPERTIES'];
class IfcLineStripper {
    constructor(names, keep) {
        this.names = names.map((s) => s.toUpperCase());
        this.keep = keep || null; // v3.06: Uint8Array theo expressID — 0 = cắt (chế độ khung chính)
        this.mode = 0;   // 0 = đầu câu (gom để phân loại) · 1 = chép · 2 = cắt
        this.pend = [];  // byte đầu câu đang chờ phân loại
        this.q = false;  // trong chuỗi '...'
        this.cm = false; // trong chú thích /* ... */
        this.prev = 0;   // byte liền trước (bền qua ranh giới khúc — bắt được '/*' và '*/' bị cắt đôi)
        this.out = new Uint8Array(1 << 20);
        this.dropped = 0;
    }
    _grow(n) { if (n > this.out.length) this.out = new Uint8Array(Math.max(n, this.out.length * 2)); }
    _classify() { // pend = "...#123= TÊN(" → true nếu TÊN thuộc danh sách cắt
        const p = this.pend;
        let i = p.length - 2;                    // bỏ '(' cuối
        while (i >= 0 && (p[i] === 32 || p[i] === 9)) i--;
        const e = i;
        while (i >= 0) { const c = p[i]; if ((c >= 65 && c <= 90) || (c >= 97 && c <= 122) || (c >= 48 && c <= 57) || c === 95) i--; else break; }
        if (e <= i) return false;
        if (this.names.includes(String.fromCharCode.apply(null, p.slice(i + 1, e + 1)).toUpperCase())) return true;
        if (this.keep) { // v3.06: câu "#id= ..." có id không nằm trong tập giữ → cắt
            let k = 0;
            while (k < p.length && p[k] !== 35) k++;
            if (k < p.length) {
                let id = 0, d = 0;
                for (k++; k < p.length && p[k] >= 48 && p[k] <= 57; k++, d++) id = id * 10 + p[k] - 48;
                if (d) return !(id < this.keep.length && this.keep[id] === 1);
            }
        }
        return false;
    }
    feed(u8) {
        const n = u8.length;
        this._grow(this.pend.length + n);
        let w = 0;
        const out = this.out;
        for (let r = 0; r < n; r++) {
            const c = u8[r];
            if (this.cm) { // trong chú thích: chép/gom y nguyên, chỉ canh '*/'
                if (this.prev === 42 && c === 47) this.cm = false;
                if (this.mode === 1) out[w++] = c; else if (this.mode === 0) this.pend.push(c);
                this.prev = c;
                continue;
            }
            if (this.q) { if (c === 39) this.q = false; }
            else if (c === 39) this.q = true;
            else if (this.prev === 47 && c === 42) this.cm = true;
            this.prev = c;
            if (this.mode === 0) {
                this.pend.push(c);
                if (!this.q && !this.cm && c === 40) {            // gặp '(' — đủ dữ kiện
                    if (this._classify()) { this.mode = 2; this.dropped++; this.pend.length = 0; }
                    else { for (let k = 0; k < this.pend.length; k++) out[w++] = this.pend[k]; this.pend.length = 0; this.mode = 1; }
                } else if (!this.q && c === 59) {                 // ';' trước '(' (ISO-10303-21; DATA; ...) → chép
                    for (let k = 0; k < this.pend.length; k++) out[w++] = this.pend[k];
                    this.pend.length = 0;                          // mode giữ 0 — câu mới
                } else if (this.pend.length > 4096) {              // van an toàn: đầu câu dài bất thường → chép
                    for (let k = 0; k < this.pend.length; k++) out[w++] = this.pend[k];
                    this.pend.length = 0; this.mode = 1;
                }
            } else if (this.mode === 1) {
                out[w++] = c;
                if (!this.q && c === 59) this.mode = 0;
            } else { // mode 2 — đang cắt
                if (!this.q && c === 59) { this.mode = 0; out[w++] = 10; } // giữ 1 xuống dòng cho sạch
            }
        }
        return out.subarray(0, w);
    }
    finish() { // file kết thúc giữa câu chưa phân loại → trả nốt phần đang gom
        if (this.mode === 0 && this.pend.length) { const b = Uint8Array.from(this.pend); this.pend.length = 0; return b; }
        return new Uint8Array(0);
    }
}

// ═══ v3.06: CHẾ ĐỘ ② KHUNG CHÍNH (file rất nặng trên điện thoại) ══════════════
// Lượt 1 (IfcFrameScanner): đọc lướt cả file, chỉ ghi loại + tham chiếu (#n) của từng câu và khối lượng
// cấu kiện (NetWeight, hoặc NetVolume × 7850). Không giữ nội dung file → RAM ~ vài chục MB cho file 350 MB.
// decide(): giữ cấu kiện ≥ minKg (không rõ khối lượng → giữ cho chắc), luôn bỏ bu lông/lỗ khoét, rồi giữ
// đúng phần hình học/định vị/vật liệu được các cấu kiện giữ lại + quan hệ tham chiếu tới. Hình học mồ côi
// (của bu lông, chi tiết nhỏ) và kho thuộc tính không vào wasm. Lượt 2: IfcLineStripper cắt theo tập giữ.
const FRAME_MIN_KG = 20;
const FRAME_FILT = new Set(['IFCBEAM', 'IFCCOLUMN', 'IFCMEMBER', 'IFCPLATE', 'IFCDISCRETEACCESSORY', 'IFCBUILDINGELEMENTPROXY']);
const FRAME_ALWAYS_DROP = new Set(['IFCMECHANICALFASTENER', 'IFCFASTENER', 'IFCOPENINGELEMENT']);
const FRAME_DROP = new Set([...STRIP_PROPS, 'IFCRELDEFINESBYTYPE', 'IFCPRESENTATIONLAYERASSIGNMENT', 'IFCRELVOIDSELEMENT']);
// kind (lưu +1, 0 = chưa gặp): 0 khác · 1 cấu kiện lọc theo kg · 2 quan hệ · 3 bỏ · 4 IFCSTYLEDITEM · 5 cấu kiện luôn bỏ
class IfcFrameScanner {
    constructor() {
        this.kind = new Uint8Array(1 << 20); this.rs = new Int32Array(1 << 20); this.rn = new Int32Array(1 << 20);
        this.refs = new Int32Array(1 << 22); this.nref = 0;
        this.qv = new Map(); this.eqw = new Map(); this.w = new Map(); this.kc = new Map();
        this.st = 0; this.q = false; this.cm = false; this.prev = 0;
        this.id = 0; this.nm = []; this.name = ''; this.k = 0; this.r0 = 0; this.inRef = false; this.rv = 0; this.cap = null; this.qt = 0;
    }
    _kindOf(n) {
        let k = this.kc.get(n);
        if (k === undefined) {
            k = FRAME_DROP.has(n) ? 3 : FRAME_ALWAYS_DROP.has(n) ? 5 : FRAME_FILT.has(n) ? 1
              : n.startsWith('IFCREL') ? 2 : n === 'IFCSTYLEDITEM' ? 4 : 0;
            this.kc.set(n, k);
        }
        return k;
    }
    _ensure(id) {
        if (id < this.kind.length) return;
        let n = this.kind.length; while (n <= id) n *= 2;
        const a = new Uint8Array(n); a.set(this.kind); this.kind = a;
        const b = new Int32Array(n); b.set(this.rs); this.rs = b;
        const c = new Int32Array(n); c.set(this.rn); this.rn = c;
    }
    _pushRef(v) {
        if (this.nref >= this.refs.length) { const a = new Int32Array(this.refs.length * 2); a.set(this.refs); this.refs = a; }
        this.refs[this.nref++] = v;
    }
    _end() {
        const id = this.id, k = this.k, refs = this.refs, r0 = this.r0, n1 = this.nref;
        if (this.qt) {
            const p = String.fromCharCode.apply(null, this.cap).split(','), v = parseFloat(p[3]);
            if (isFinite(v)) {
                if (this.qt === 1 && p[0] === "'NetWeight'") this.qv.set(id, v);
                else if (this.qt === 2 && p[0] === "'NetVolume'") this.qv.set(id, v * 7850);
            }
        } else if (this.name === 'IFCELEMENTQUANTITY') {
            for (let j = r0; j < n1; j++) { const v = this.qv.get(refs[j]); if (v !== undefined) { this.eqw.set(id, v); break; } }
        } else if (this.name === 'IFCRELDEFINESBYPROPERTIES' && n1 > r0) {
            const kg = this.eqw.get(refs[n1 - 1]);
            if (kg !== undefined) for (let j = r0; j < n1 - 1; j++) if (!this.w.has(refs[j])) this.w.set(refs[j], kg);
        }
        this._ensure(id);
        this.kind[id] = k + 1;
        if (k === 3 || k === 5) { this.nref = r0; this.rn[id] = 0; }
        else { this.rs[id] = r0; this.rn[id] = n1 - r0; }
        this.cap = null; this.qt = 0;
    }
    feed(u8) {
        for (let i = 0, n = u8.length; i < n; i++) {
            const c = u8[i];
            if (this.cm) { if (this.prev === 42 && c === 47) this.cm = false; this.prev = c; continue; }
            if (this.q) { if (c === 39) this.q = false; if (this.cap && this.cap.length < 512) this.cap.push(c); this.prev = c; continue; }
            if (c === 42 && this.prev === 47) { this.cm = true; this.prev = 0; continue; }
            this.prev = c;
            switch (this.st) {
                case 0: if (c === 35) { this.st = 1; this.id = 0; } else if (c > 32) { this.st = 5; if (c === 39) this.q = true; } break;
                case 1: if (c >= 48 && c <= 57) this.id = this.id * 10 + c - 48; else if (c === 61) this.st = 2; break;
                case 2: if (c > 32) { this.nm.length = 0; this.nm.push(c); this.st = 3; } break;
                case 3:
                    if (c === 40) {
                        this.name = String.fromCharCode.apply(null, this.nm).toUpperCase();
                        this.k = this._kindOf(this.name); this.r0 = this.nref; this.inRef = false;
                        this.qt = this.name === 'IFCQUANTITYWEIGHT' ? 1 : this.name === 'IFCQUANTITYVOLUME' ? 2 : 0;
                        this.cap = this.qt ? [] : null;
                        this.st = 4;
                    } else if (c > 32) this.nm.push(c);
                    break;
                case 4:
                    if (this.inRef) { if (c >= 48 && c <= 57) { this.rv = this.rv * 10 + c - 48; break; } this._pushRef(this.rv); this.inRef = false; }
                    if (this.cap && this.cap.length < 512) this.cap.push(c);
                    if (c === 39) this.q = true;
                    else if (c === 35) { this.inRef = true; this.rv = 0; }
                    else if (c === 59) { this._end(); this.st = 0; }
                    break;
                default: if (c === 39) this.q = true; else if (c === 59) this.st = 0;
            }
        }
    }
    decide(minKg) {
        const K = this.kind, rs = this.rs, rn = this.rn, refs = this.refs, N = K.length;
        const keep = new Uint8Array(N);
        let stack = new Int32Array(1 << 16), sp = 0, kept = 0, dropped = 0;
        const push = (x) => {
            if (x <= 0 || x >= N || keep[x]) return;
            const kk = K[x]; if (kk !== 1 && kk !== 3) return; // chỉ lan sang loại 0 (khác) và 2 (quan hệ)
            keep[x] = 1;
            if (sp >= stack.length) { const a = new Int32Array(stack.length * 2); a.set(stack); stack = a; }
            stack[sp++] = x;
        };
        const markRefs = (x, from) => { for (let j = rs[x] + from, e = rs[x] + rn[x]; j < e; j++) push(refs[j]); };
        const run = () => { while (sp) markRefs(stack[--sp], 0); };
        for (let id = 1; id < N; id++) {
            const kk = K[id];
            if (kk === 2) { // cấu kiện lọc theo khối lượng
                const kg = this.w.get(id);
                if (kg === undefined || kg >= minKg) { keep[id] = 1; kept++; markRefs(id, 0); } else dropped++;
            } else if (kk === 6) dropped++;
            else if (kk === 3) { keep[id] = 1; markRefs(id, 0); } // quan hệ: giữ dòng, KHÔNG kéo theo cấu kiện đã bỏ
        }
        run();
        for (let id = 1; id < N; id++) { // màu: chỉ giữ IFCSTYLEDITEM của hình học đã giữ
            if (K[id] === 5 && rn[id] && keep[refs[rs[id]]]) { keep[id] = 1; markRefs(id, 1); }
        }
        run();
        this.refs = this.rs = this.rn = this.kind = null; this.qv = this.eqw = this.w = null; // thả RAM lượt 1
        return { keep, kept, dropped };
    }
}

// Lượt 1 dùng chung: next() trả khúc kế tiếp (rỗng = hết), pos() = số byte đã đọc. Trả { keep, kept, dropped }.
async function frameScan(next, pos, total, minKg) {
    let sc = new IfcFrameScanner(), k = 0;
    for (;;) {
        const u = next();
        if (!u || !u.length) break;
        sc.feed(u);
        if ((++k & 3) === 0) {
            try { $('loading-text').textContent = (LANG === 'vi' ? '🏗️ Lượt 1/2: tìm khung chính… ' : '🏗️ Pass 1/2: finding main frame… ')
                + (total ? Math.min(100, Math.round(100 * pos() / total)) + '%' : formatBytes(pos())); } catch (e) {}
            await new Promise(r => setTimeout(r));
        }
    }
    const d = sc.decide(minKg);
    sc = null;
    await new Promise(r => setTimeout(r, 50)); // nhường GC thả đồ thị lượt 1
    return d;
}

// ═══ NẠP TỪ Ổ ĐĨA — KHÔNG BẢN SAO JS (APK v2.7+) ═════════════════════════════
const DISK_OK = !!(window.AndroidIFC && typeof AndroidIFC.readFileChunkB64 === 'function');

// v2.90: nguồn đọc theo khúc bằng XHR ĐỒNG BỘ có header Range — engine web-ifc gọi callback đồng bộ nên
// không dùng được File.slice() (bất đồng bộ). Dùng cho /incoming.bin của EasyPDF (Android trả 206)
// và blob: URL của tệp chọn từ máy. Trả null nếu nguồn không hỗ trợ Range → gọi nơi khác nạp cả tệp như cũ.
function makeRangeReader(url, size) {
    const CH = 4 * 1048576;
    let scratch = null;
    const get = (off, len) => {
        const x = new XMLHttpRequest();
        x.open('GET', url, false);
        x.overrideMimeType('text/plain; charset=x-user-defined');
        x.setRequestHeader('Range', 'bytes=' + off + '-' + (off + len - 1));
        x.send(null);
        if (x.status !== 206) throw new Error('Range không được hỗ trợ (HTTP ' + x.status + ')');
        return x;
    };
    let total = Number(size) || 0;
    try {
        const x = get(0, 64);
        const m = /\/(\d+)\s*$/.exec(x.getResponseHeader('Content-Range') || '');
        if (m) total = Number(m[1]) || total;
        if (!total) return null;
        // v3.10: thăm dò thêm một khúc GIỮA file. Một số nguồn Android (tệp mở lại từ Lịch sử, Zalo, Drive…) là luồng
        // không nhảy được: khúc đầu đọc được nhưng khúc sau báo lỗi → đọc dở rồi hỏng. Phát hiện sớm → nơi gọi tải cả file một lượt.
        if (total > CH) get(Math.min(total - 64, 2 * CH), 64);
    } catch (e) { console.warn('IFC: thăm dò đọc theo khúc thất bại:', e); return null; }
    return {
        url, // v4.3: worker STEP đọc thẳng nguồn này theo đoạn
        size: total,
        maxChunk: () => CH,
        fileSize: () => total,
        readChunkBin(off, len) {
            off = Number(off) || 0;
            if (off >= total) return new Uint8Array(0);
            len = Math.min(Number(len) || CH, total - off);
            const s = get(off, len).responseText, n = s.length;
            if (!scratch || scratch.length < n) scratch = new Uint8Array(Math.max(n, CH));
            for (let i = 0; i < n; i++) scratch[i] = s.charCodeAt(i) & 255;
            return scratch.subarray(0, n);
        },
        closeStream() {},
        // v4.3: cấp phát đúng cỡ một lần rồi đổ từng khúc Range 8 MB (fetch().arrayBuffer() từng tạm giữ ~2 bản tệp)
        async readAll() {
            try {
                const K = 8 * 1048576, out = new Uint8Array(total);
                for (let p = 0; p < total; p += K) {
                    const n = Math.min(K, total - p);
                    const r = await fetch(url, { cache: 'no-store', headers: { Range: 'bytes=' + p + '-' + (p + n - 1) } });
                    if (r.status !== 206) throw new Error('HTTP ' + r.status);
                    const u = new Uint8Array(await r.arrayBuffer()); if (u.length !== n) throw new Error('Range: thiếu byte');
                    out.set(u, p);
                }
                return out.buffer;
            } catch (e) {
                console.warn('readAll theo khúc lỗi → tải một lượt', e);
                const r = await fetch(url, { cache: 'no-store' }); if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer();
            }
        }
    };
}

async function openIfcFromDisk(f, fname, noProps, stripNames, frame) {
    const A = f.__reader || window.AndroidIFC; // v2.90: nguồn đọc theo khúc của EasyPDF, hoặc cầu nối APK
    let CH = 4 * 1048576;
    try { if (A.maxChunk) CH = Math.min(CH, A.maxChunk() || CH); } catch (e) {}
    let total = f.size;
    try { total = Number(A.fileSize(f.uri)) || f.size; } catch (e) {}

    // v2.8: khi cắt bu lông, số byte TRẢ CHO ENGINE ít hơn số byte ĐỌC TỪ FILE →
    // offset engine yêu cầu không còn trùng offset file. Tách 2 con trỏ: readTo (đọc
    // file, tuần tự) và served (đã trả engine). Engine đọc tuần tự; nếu có ngày nó
    // yêu cầu lệch, guard bên dưới báo lỗi rõ ràng thay vì trả dữ liệu sai.
    let strip = (stripNames && stripNames.length) ? new IfcLineStripper(stripNames) : null;
    let scratch = new Uint8Array(CH);
    const EMPTY = new Uint8Array(0);
    let readTo = 0, failAt = -1, failMsg = '', served = 0, ended = false, carry = null;

    const readChunk = () => { // đọc khúc file KẾ TIẾP qua cầu nối → view trên scratch
        if (total && readTo >= total) return EMPTY;
        const want = total ? Math.min(CH, total - readTo) : CH;
        if (A.readChunkBin) { // v2.90: nhị phân trực tiếp, không qua base64
            let u8;
            try { u8 = A.readChunkBin(readTo, want); } catch (e) { failAt = readTo; failMsg = String((e && e.message) || e); return EMPTY; }
            if (!u8 || !u8.length) { if (total && readTo < total) { failAt = readTo; failMsg = 'đọc rỗng'; } return EMPTY; }
            readTo += u8.length;
            return u8;
        }
        let b64;
        try { b64 = A.readFileChunkB64(f.uri, String(readTo), want); }
        catch (e) { failAt = readTo; failMsg = String(e); return EMPTY; }
        if (!b64) { if (total && readTo < total) { failAt = readTo; failMsg = 'cầu nối trả rỗng'; } return EMPTY; }
        let bin;
        try { bin = atob(b64); } catch (e) { failAt = readTo; failMsg = 'base64 hỏng'; return EMPTY; }
        const n = bin.length;
        if (n > scratch.length) scratch = new Uint8Array(n);
        const out = scratch;
        for (let i = 0; i < n; i++) out[i] = bin.charCodeAt(i);
        readTo += n;
        return out.subarray(0, n);
    };

    const cb = (offset, size) => {
        if (offset !== served) { failAt = offset; failMsg = 'engine đọc không tuần tự (' + offset + ' ≠ ' + served + ')'; return EMPTY; }
        for (;;) {
            let outb;
            if (carry) { outb = carry; carry = null; }
            else if (ended) { return EMPTY; }
            else {
                const raw = readChunk();
                if (!raw.length) {
                    ended = true;
                    outb = strip ? strip.finish() : EMPTY;
                    if (!outb.length) return EMPTY;
                } else {
                    outb = strip ? strip.feed(raw) : raw;
                    if (!outb.length) continue; // cả khúc bị cắt sạch (vùng toàn bu lông) → đọc tiếp
                }
            }
            if (size > 0 && outb.length > size) { carry = outb.subarray(size); outb = outb.subarray(0, size); }
            served += outb.length;
            return outb;
        }
    };

    if (frame) { // v3.06: lượt 1 — đọc lướt cả file để chọn khung chính, rồi đọc lại từ đầu
        const d = await frameScan(readChunk, () => readTo, total, frame.minKg);
        if (failAt >= 0) throw new Error('đọc đứt tại ' + formatBytes(failAt) + '/' + formatBytes(total) + ' (' + failMsg + ')');
        try { A.closeStream && A.closeStream(); } catch (e) {}
        frame.kept = d.kept; frame.dropped = d.dropped;
        strip = new IfcLineStripper([], d.keep);
        readTo = 0; served = 0; ended = false; carry = null;
        try { $('loading-text').textContent = (LANG === 'vi') ? '🏗️ Lượt 2/2: dựng khung chính…' : '🏗️ Pass 2/2: building main frame…'; } catch (e) {}
    }
    try { ifcLoader.onIfcStartedLoading.trigger(); } catch (e) {}
    const w = ifcLoader.webIfc;
    const ws = ifcLoader.settings.wasm;
    w.SetWasmPath(ws.path, ws.absolute);
    await w.Init(ifcLoader.settings.customLocateFileHandler || undefined);
    if (ws.logLevel) w.SetLogLevel(ws.logLevel);

    let group = null;
    try {
        const id = w.OpenModelFromCallback(cb, { ...ifcLoader.settings.webIfc, TAPE_SIZE: CH });
        scratch = null;
        try { A.closeStream && A.closeStream(); } catch (e) {}
        if (failAt >= 0) throw new Error('đọc đứt tại ' + formatBytes(failAt) + '/' + formatBytes(total) + ' (' + failMsg + ')');
        if (id !== 0) throw new Error('model id = ' + id);
        if (total && readTo < total - 4096) throw new Error('mới đọc ' + formatBytes(readTo) + '/' + formatBytes(total));

        // v2.8.3: thuộc tính TRƯỚC (chỉ có tape trong wasm) → hình học SAU. Chế độ nhẹ:
        // pset đã cắt khỏi bytes nên streamPackProps chỉ gói cấu kiện + quan hệ (panel + cụm sống).
        try { $('loading-text').textContent = noProps
            ? ((LANG === 'vi') ? '🔗 Đang đọc cấu kiện & liên kết...' : '🔗 Reading elements & links...')
            : ((LANG === 'vi') ? '📇 Đang đọc kho thuộc tính (nén)...' : '📇 Reading property store (compressed)...'); } catch (e) {}
        const gids = await streamPackProps(w, ifcLoader.settings.excludedCategories);
        try { $('loading-text').textContent = t('parsing', '', true); } catch (e) {}
        group = await ifcLoader.getAllGeometries();
        group.name = fname;
        wirePropPack(group);
        fragments.groups.set(group.uuid, group);
        for (const item of group.items) { fragments.list.set(item.id, item); item.mesh.uuid = item.id; item.group = group; }
        fragments.onFragmentsLoaded.trigger(group);
        fragments.coordinate([group]);
        if (gids) for (const [eid, gid] of gids) group.globalToExpressIDs.set(gid, eid);
        return group;
    } finally {
        scratch = null;
        try { A.closeStream && A.closeStream(); } catch (e) {}
        try { ifcLoader.cleanUp(); } catch (e) {}
        await new Promise(r => setTimeout(r, 250));
    }
}

function diskHead(uri, n, rd) {
    if (rd && rd.readChunkBin) { // v2.90
        try { const u = rd.readChunkBin(0, n); let s = ''; for (let i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return s; }
        catch (e) { return ''; }
    }
    try {
        const b64 = AndroidIFC.readFileChunkB64(uri, '0', n);
        if (!b64) return '';
        const bin = atob(b64);
        let s = '';
        for (let i = 0; i < bin.length; i++) s += bin[i];
        return s;
    } catch (e) { return ''; }
}

// ═══ MỞ FILE NẶNG (điện thoại) ═══════════════════════════════════════════════
// File ≥45MB: hỏi ngay (KHÔNG quét file — từng gây chết WebView với file 200MB vì
// giải mã chuỗi lớn trên luồng UI khi RAM đã căng). Chỉ 2 lựa chọn:
// Mở đầy đủ / Ẩn bu lông & mối hàn (cặp đã kiểm chứng giúp mở được file lớn).
// Mở đầy đủ thất bại (lỗi bắt được) → tự thử lại với chế độ ẩn.
const DEV_GB = (navigator.deviceMemory || 4);
const HEAVY_MB = DEV_GB <= 3 ? 25 : 45;
const HUGE_MB  = DEV_GB <= 3 ? 60 : 120;

function applyHeavyLevel(lv) {
    ifcLoader.settings.excludedCategories.clear();
    ifcLoader.settings.excludedCategories.add(WEBIFC.IFCOPENINGELEMENT);
    ifcLoader.settings.excludedCategories.add(WEBIFC.IFCSPACE);
    if (lv > 0) {
        ifcLoader.settings.excludedCategories.add(WEBIFC.IFCMECHANICALFASTENER);
        ifcLoader.settings.excludedCategories.add(WEBIFC.IFCFASTENER);
    }
    ifcLoader.settings.webIfc.CIRCLE_SEGMENTS = lv > 0 ? 6 : 10; // v2.8.1: mức ① luôn dùng 6 cạnh/vòng tròn — lỗ khoét & ống nhẹ hẳn
}

// Hộp thoại chọn cách mở — trả Promise<0|1>
function chooseHeavyLevel(mb, crashedBefore) {
    return new Promise((resolve) => {
        const iVi = (LANG === 'vi');
        $('heavy-title').textContent = iVi ? '⚙️ File ' + mb.toFixed(0) + ' MB — chọn cách mở' : '⚙️ ' + mb.toFixed(0) + ' MB file — choose how to open';
        let sub = iVi
            ? 'File lớn dễ làm điện thoại cạn RAM. Chế độ ① CẮT HẲN dữ liệu bu lông & mối hàn ngay khi đọc file — nhẹ hơn nhiều lần, dầm, cột, bản mã luôn giữ đủ. Nếu mở đầy đủ thất bại, app tự thử lại với chế độ ①.'
            : 'Large files can exhaust phone RAM. Mode ① STRIPS bolt & weld data right at read time — much lighter, all framing and plates are kept. If full open fails, the app auto-retries with mode ①.';
        const recFrame = mb >= HUGE_MB || !!crashedBefore; // v3.06: file rất nặng / từng làm thoát app → khuyên ②
        sub += iVi
            ? '\n\n② KHUNG CHÍNH chỉ dựng cấu kiện từ ' + FRAME_MIN_KG + ' kg trở lên (dầm, cột, giàn, bản lớn), khóa bu lông và chi tiết nhỏ — nhẹ hơn rõ rệt. App quét file 2 lượt nên lượt đầu mất thêm thời gian.'
            : '\n\n② MAIN FRAME builds only parts of ' + FRAME_MIN_KG + ' kg or more (beams, columns, trusses, large plates) and locks bolts and small parts — much lighter. The file is read twice, so the first pass takes extra time.';
        if (mb >= HUGE_MB) {
            sub += iVi
                ? '\n\n⚠️ File cỡ này nên chọn ②.'
                : '\n\n⚠️ For a file this size, choose ②.';
        }
        if (crashedBefore) {
            sub += iVi
                ? '\n\n🛟 LẦN TRƯỚC app bị thoát giữa chừng với chính file này. Hãy chọn ②.'
                : '\n\n🛟 LAST TIME the app was killed mid-parse on this very file. Choose ②.';
        }
        $('heavy-sub').textContent = sub;
        $('heavy-0').textContent = iVi ? '🔓 Mở ĐẦY ĐỦ (có thể treo máy)' : '🔓 Open FULL (may freeze)';
        $('heavy-1').textContent = iVi ? '① Ẩn bu lông & mối hàn — chế độ tiết kiệm RAM' + (recFrame ? '' : ' (khuyên dùng)') : '① Hide bolts & welds — RAM-saver mode' + (recFrame ? '' : ' (recommended)');
        $('heavy-2').textContent = iVi ? '② Chỉ KHUNG CHÍNH — cấu kiện ≥ ' + FRAME_MIN_KG + ' kg, khóa chi tiết nhỏ' + (recFrame ? ' (khuyên dùng)' : '') : '② MAIN FRAME only — parts ≥ ' + FRAME_MIN_KG + ' kg, small parts locked' + (recFrame ? ' (recommended)' : '');
        $('heavy-1').classList.toggle('rec', !recFrame);
        $('heavy-2').classList.toggle('rec', recFrame);
        $('lbl-heavy-noprops').textContent = iVi
            ? 'Bỏ kho thuộc tính (nhẹ RAM nhất — không tra tên/mã; VẪN chọn được cụm)'
            : 'Drop property store (lightest — no name lookup; assembly select still works)';
        $('heavy-noprops').checked = !!crashedBefore || mb >= 60; // v2.8.1: mặc định bỏ kho thuộc tính sớm hơn (60MB) — mở được rồi mới thử lại có thuộc tính
        $('heavy-panel').classList.add('show');
        $('heavy-backdrop').classList.add('show');
        const done = (lv) => {
            $('heavy-panel').classList.remove('show');
            $('heavy-backdrop').classList.remove('show');
            $('heavy-0').onclick = null; $('heavy-1').onclick = null; $('heavy-2').onclick = null;
            resolve({ lv, noProps: $('heavy-noprops').checked });
        };
        $('heavy-0').onclick = () => done(0);
        $('heavy-1').onclick = () => done(1);
        $('heavy-2').onclick = () => done(2);
    });
}

// ═══ MỞ FILE ═════════════════════════════════════════════════════════════════
// Nhận File HOẶC ArrayBuffer (kèm tên hiển thị) — giữ nguyên giao kèo với khối quét file.
// ═══ v3.10: BỘ ĐỌC NHANH (fastifc.js) ═══════════════════════════════════════
// Điện thoại + file ≥ HEAVY_MB: thử đọc nhanh trước (IFC dạng mặt lưới, vd. Tekla). Không hợp (khối đùn, boolean…)
// → trả null, app dùng đường web-ifc như cũ. Ép bật/tắt để thử: ?fast=1 / ?fast=0 hoặc localStorage ifc_fast = '1' / '0'.
// Lần trước bộ đọc nhanh làm app thoát giữa chừng với CHÍNH file này (cờ ifc_fast_inflight còn) → lần này dùng đường cũ.
let fastState = null;
// v3.11: file từ 300 MB trở lên CHỈ đi bộ đọc nhanh — đường web-ifc cũ cần RAM gấp nhiều lần, chắc chắn làm thoát app
const FAST_ONLY_MB = 300;
let fastSkipHeavy = false; // true trong lúc bộ lập chỉ mục engine chạy (xem ensureIndexed)
function fastWanted(mb, fname) {
    let force = false, off = false;
    try {
        const q = new URLSearchParams(location.search), ls = localStorage.getItem('ifc_fast');
        force = q.get('fast') === '1' || ls === '1'; off = q.get('fast') === '0' || ls === '0';
    } catch (e) {}
    if (off) return false;
    // Điện thoại: từ 10 MB đã dùng bộ đọc nhanh (file Tekla 32 MB: 0,4 s thay vì ~100 s đường web-ifc). Không hợp → tự về đường cũ.
    if (!force && (IS_PC || mb < 10)) return false;
    try {
        if (localStorage.getItem('ifc_fast_inflight') === fname) {
            localStorage.removeItem('ifc_fast_inflight');
            if (mb >= FAST_ONLY_MB) { // v3.11: file rất lớn — cách mở cũ không thể mở nổi, thử lại bộ đọc nhanh và gợi ý chia nhỏ file
                toast(LANG === 'vi' ? '🛟 Lần trước app bị thoát khi mở file này. Đang thử lại; nếu vẫn thoát, hãy chia nhỏ file IFC (mỗi file dưới ~600 MB).' : '🛟 The app was killed on this file last time. Retrying; if it happens again, split the IFC into parts (under ~600 MB each).', 8000);
                return true;
            }
            toast(LANG === 'vi' ? '🛟 Lần trước bộ đọc nhanh bị dừng giữa chừng với file này — lần này dùng cách mở cũ.' : '🛟 The fast reader stopped mid-way on this file last time — using the classic loader.', 5000);
            return false;
        }
    } catch (e) {}
    return true;
}
async function tryFastOpen(diskSrc, buffer, fname, loadingText, mbIn) {
    const bigOnly = (mbIn || 0) >= FAST_ONLY_MB;
    let src = null;
    let pref = ''; try { pref = localStorage.getItem('ifc_fast_src') || ''; } catch (e) {} // 'xhr' = ép đọc theo khúc đồng bộ (chẩn đoán)
    if (pref !== 'xhr' && diskSrc && diskSrc.__file && diskSrc.__file.size === diskSrc.size) src = FI.sourceFromBlob(diskSrc.__file); // đọc bất đồng bộ — nhanh nhất
    else if (diskSrc && diskSrc.__reader && diskSrc.__reader.readChunkBin) src = FI.sourceFromReader(diskSrc.__reader, diskSrc.size);
    else if (buffer) src = FI.sourceFromBuffer(new Uint8Array(buffer));
    if (!src) return null; // cầu nối APK base64 cũ: giữ đường cũ
    const vi = LANG === 'vi';
    const say = (s) => { try { loadingText.textContent = s; } catch (e) {} };
    try { localStorage.setItem('ifc_fast_inflight', fname); } catch (e) {}
    disposeCurrentModel();
    try {
        const names = new Set(Object.values(OBC.IfcElements).map((s) => String(s).toUpperCase()));
        say(vi ? '⚡ Đọc nhanh: đang quét file… 0%' : '⚡ Fast reader: scanning… 0%');
        await new Promise(r => setTimeout(r, 30));
        const t0 = performance.now();
        const sc = await FI.fastScan(src, names, (f) => say((vi ? '⚡ Đọc nhanh: đang quét file… ' : '⚡ Fast reader: scanning… ') + Math.round(f * 100) + '%'));
        const exclude = new Set(['IFCOPENINGELEMENT', 'IFCSPACE', 'IFCANNOTATION', ...FI.BOLT_TYPES]); // bu lông: dựng theo cụm khi cần
        const { group, fm, stats, display, baseFrags, lean } = await FI.fastBuild(sc, src, {
            THREE, WEBIFC, GroupClass: FRAG_GROUP, FragClass: FRAG, material: ifcLoader._material, materialT: ifcLoader._materialT, exclude,
            display: true, // v3.10b: hình nhìn thấy gộp thành vài trăm lô (GPU điện thoại không chịu nổi hàng chục nghìn lệnh vẽ)
            lean: leanWanted(mbIn || 0), // v3.11: file lớn — không tạo khối ẩn cho từng cấu kiện, thả bảng hình học sau khi dựng (RAM giảm khoảng một nửa)
            progress: (st, f) => say((st === 'place' ? (vi ? '⚡ Đang đặt vị trí cấu kiện… ' : '⚡ Placing elements… ') : (vi ? '⚡ Đang dựng hình… ' : '⚡ Building geometry… ')) + Math.round(f * 100) + '%'),
        });
        group.name = fname;
        const lp = new FI.LazyProps(sc, src, WEBIFC);
        wireFastProps(group, lp, sc);
        fragments.groups.set(group.uuid, group);
        for (const item of group.items) { fragments.list.set(item.id, item); item.mesh.uuid = item.id; item.group = group; }
        fragments.onFragmentsLoaded.trigger(group);
        fragments.coordinate([group]);
        stats.seconds = Math.round((performance.now() - t0) / 100) / 10;
        fastState = { sc, fm, src, lp, stats, boltIds: new Set(), display, baseFrags, lean: !!lean, hidden: new Set(), matIds: new Set(), dispIds: lean ? display.itemIds() : null, queue: Promise.resolve() };
        try { localStorage.removeItem('ifc_fast_inflight'); } catch (e) {}
        console.info('IFC đọc nhanh:', stats);
        updateBoltChip();
        if (stats.bolts) setTimeout(() => toast(vi
            ? '🔩 Bu lông đang ẩn — chọn một cụm rồi bấm 🔩 để hiện.'
            : '🔩 Bolts hidden — select an assembly, then tap 🔩.', 3500), 4200);
        return group;
    } catch (e) {
        try { localStorage.removeItem('ifc_fast_inflight'); } catch (e2) {}
        if (bigOnly) { // v3.11: file lớn — không rơi về web-ifc (sẽ hết RAM); báo rõ nguyên nhân để người dùng chia nhỏ file
            const why = (e instanceof FI.FastUnsupported)
                ? (vi ? 'chứa dạng hình học bộ đọc nhanh chưa hỗ trợ (' + e.message + ')' : 'contains geometry the fast reader does not support (' + e.message + ')')
                : String((e && e.message) || e);
            throw new Error(vi
                ? 'Không mở được file ' + Math.round(mbIn) + ' MB trên điện thoại: ' + why + '. Hãy chia nhỏ file IFC (xuất theo phân đoạn, bỏ bu lông/mối hàn) hoặc mở bằng máy tính.'
                : 'Cannot open the ' + Math.round(mbIn) + ' MB file on this phone: ' + why + '. Split the IFC into parts (export by section, leave out bolts/welds) or open it on a PC.');
        }
        if (e instanceof FI.FastUnsupported) { console.info('IFC đọc nhanh: không hỗ trợ', e.message, '→ dùng web-ifc'); return null; }
        console.warn('IFC đọc nhanh lỗi → dùng web-ifc:', e);
        toast(vi ? '⚠️ Bộ đọc nhanh gặp lỗi — chuyển sang cách mở thường' : '⚠️ Fast reader failed — switching to the classic loader', 4000);
        return null;
    }
}
// Thuộc tính đọc lười từ file + quan hệ đã quét (chọn cụm, pset) + danh sách tên cho tìm kiếm
// ═══ v3.11: CHẾ ĐỘ GỌN (file lớn) ═══════════════════════════════════════════
// Không có Fragment ẩn cho từng cấu kiện: chạm → tìm cấu kiện trên lớp hiển thị gộp → dựng Fragment của riêng cấu kiện đó
// từ file (đọc lại đúng các dòng cần) → mọi chức năng cũ (viền chọn, đo, thuộc tính, cô lập) chạy như thường.
const LEAN_MB = 150;
function leanWanted(mb) {
    try {
        const q = new URLSearchParams(location.search), ls = localStorage.getItem('ifc_lean');
        if (q.get('lean') === '0' || ls === '0') return false;
        if (q.get('lean') === '1' || ls === '1') return true;
    } catch (e) {}
    return !IS_PC && mb >= LEAN_MB;
}
const isLean = () => !!(fastState && fastState.lean);
// Mọi việc dựng thêm khối chạy NỐI TIẾP nhau (hai lượt đọc lại hình học không được chen nhau)
function leanSerial(fn) {
    const st = fastState; if (!st) return Promise.resolve();
    const p = st.queue.then(fn, fn); st.queue = p.catch(() => {}); return p;
}
function leanRegister(added) {
    for (const frag of added) {
        fragments.list.set(frag.id, frag); frag.mesh.uuid = frag.id; frag.group = currentModel;
        world.meshes.add(frag.mesh); frag.mesh.updateMatrixWorld(true); frag.mesh.matrixAutoUpdate = false;
    }
}
// Bảo đảm các cấu kiện `ids` đã có Fragment (ẩn) — bỏ qua bu lông và thứ không có trong lớp hiển thị
function leanEnsure(ids) {
    if (!isLean() || !currentModel) return Promise.resolve();
    const st = fastState;
    return leanSerial(async () => {
        if (fastState !== st || !currentModel) return;
        const need = [];
        for (const id of ids) if (!st.matIds.has(id) && st.dispIds.has(id)) need.push(id);
        if (!need.length) return;
        const r = await FI.fastAddProducts(st.fm, currentModel, need, { THREE, WEBIFC, FragClass: FRAG, material: ifcLoader._material, materialT: ifcLoader._materialT, lp: st.lp, hidden: true });
        if (fastState !== st) return;
        leanRegister(r.added);
        for (const id of need) st.matIds.add(id);
        // cấu kiện đang bị ẩn mà vừa dựng → ẩn luôn khối của nó (để tia chọn không trúng thứ không nhìn thấy)
        const hid = need.filter((id) => st.hidden.has(id));
        if (hid.length) { try { hider.set(false, currentModel.getFragmentMap(hid)); } catch (e) {} }
    });
}
// Bắn tia vào lớp hiển thị gộp tại vị trí chạm → { id, dist, point } hoặc null
let leanHit = null;
function leanPick(e) {
    const st = fastState; if (!st || !st.lean || !st.display) return null;
    try {
        const dom = world.renderer.three.domElement, rc = dom.getBoundingClientRect();
        const ndc = new THREE.Vector2(((e.clientX - rc.left) / rc.width) * 2 - 1, -((e.clientY - rc.top) / rc.height) * 2 + 1);
        const rayc = new THREE.Raycaster(); rayc.setFromCamera(ndc, world.camera.three);
        const mw = st.display.group.matrixWorld, inv = new THREE.Matrix4().copy(mw).invert();
        const o = rayc.ray.origin.clone().applyMatrix4(inv), d = rayc.ray.direction.clone().transformDirection(inv);
        const planes = world.renderer.three.clippingPlanes || [], v = new THREE.Vector3();
        const accept = planes.length ? (x, y, z) => { v.set(x, y, z).applyMatrix4(mw); for (const pl of planes) if (pl.distanceToPoint(v) < 0) return false; return true; } : null;
        const h = st.display.pick(o.x, o.y, o.z, d.x, d.y, d.z, accept);
        if (!h) return null;
        const point = new THREE.Vector3(h.x, h.y, h.z).applyMatrix4(mw);
        return { id: h.item, dist: point.distanceTo(rayc.ray.origin), point };
    } catch (err) { console.warn('leanPick:', err); return null; }
}
// Mã các cấu kiện trong lựa chọn hiện tại
function selIdSet() { const s = new Set(); if (currentSelMap) for (const k in currentSelMap) for (const id of currentSelMap[k]) s.add(id); return s; }
// Ẩn / hiện một tập cấu kiện theo mã — dùng chung cho mọi chế độ (web-ifc, đọc nhanh, gọn)
function setIdsHidden(ids, hide) {
    if (!currentModel) return;
    const arr = [...ids];
    if (isLean()) {
        const st = fastState;
        for (const id of arr) { if (hide) st.hidden.add(id); else st.hidden.delete(id); }
        const mat = arr.filter((id) => st.matIds.has(id) || st.boltIds.has(id));
        if (mat.length) { try { hider.set(!hide, currentModel.getFragmentMap(mat)); } catch (e) {} }
    } else {
        try { hider.set(!hide, currentModel.getFragmentMap(arr)); } catch (e) { console.warn('hide:', e); }
    }
    fastDisplaySync();
}
// Tất cả mã cấu kiện có hình trong mô hình
function allGeoIds() {
    const s = new Set();
    if (isLean()) { for (const id of fastState.dispIds) s.add(id); for (const id of fastState.boltIds) s.add(id); }
    else for (const f of currentModel.items) for (const id of f.ids) s.add(id);
    return s;
}
// Cầu bao của một tập cấu kiện (để bay camera tới)
function idsSphere(idSet) {
    try {
        if (isLean()) {
            const b = fastState.display.boxOf(idSet); if (!b) return null;
            const box = new THREE.Box3(new THREE.Vector3(b[0], b[1], b[2]), new THREE.Vector3(b[3], b[4], b[5])).applyMatrix4(fastState.display.group.matrixWorld);
            return box.getBoundingSphere(new THREE.Sphere());
        }
        const map = currentModel.getFragmentMap([...idSet]);
        boxer.reset(); boxer.addFragmentIdMap(map);
        const sp = boxer.get().getBoundingSphere(new THREE.Sphere()); boxer.reset();
        return sp;
    } catch (e) { return null; }
}
function wireFastProps(model, lp, sc) {
    const names = [], byType = new Map(), P = sc.pnames;
    for (let i = 0; i < P.length; i += 3) if (P[i + 1] || P[i + 2]) names.push({ id: P[i], nm: P[i + 1], tg: P[i + 2] });
    sc.pnames = null; sc.intern = null; // đã chép sang propPack.names → thả bản quét
    const prods = sc.products.trim();
    for (let k = 0; k < prods.length; k++) { const id = prods[k], code = WEBIFC[sc.typeOf(id)] || 0; let a = byType.get(code); if (!a) byType.set(code, a = []); a.push(id); }
    // index.get trả vị trí byte → các chỗ đọc hàng loạt (dataByLoc) tự xếp theo thứ tự file = đọc tuần tự
    propPack = { segs: [], byType, names, index: { get: (id) => (sc.off[id] ? [0, sc.off[id], 1] : undefined), [Symbol.iterator]: function* () {} } };
    segCache.clear();
    try { model.setLocalProperties(null); } catch (e) {}
    Object.defineProperty(model, 'hasProperties', { configurable: true, get: () => true });
    model.getProperties = async (id) => { const k = (typeof id === 'string') ? parseInt(id, 10) : id; try { return await lp.get(k); } catch (e) { return null; } };
    // Quan hệ NẶNG (Pset, kiểu, vật liệu — hàng trăm nghìn dòng) không đưa vào bộ lập chỉ mục của engine (tốn hàng trăm MB):
    // Pset tra bằng chỉ mục đảo gọn lp.psetsOf(); chọn cụm chỉ cần IfcRelAggregates.
    const HEAVY_REL = new Set([WEBIFC.IFCRELDEFINESBYPROPERTIES, WEBIFC.IFCRELDEFINESBYTYPE, WEBIFC.IFCRELASSOCIATESMATERIAL]);
    model.getAllPropertiesOfType = async (type) => {
        if (fastSkipHeavy && HEAVY_REL.has(type)) return null; // chỉ bỏ khi bộ lập chỉ mục engine gọi; bảng thống kê vẫn đọc đủ
        const r = lp.relationsOfType(type); if (r) return r;
        const ids = byType.get(type); if (!ids || !ids.length) return null;
        const out = {}; for (const id of ids) out[id] = await lp.get(id); return out;
    };
}
// v3.10b: lớp hiển thị gộp đi theo trạng thái ẩn/hiện của các Fragment gốc (Ẩn · Cô lập · Hiện tất cả)
function fastDisplaySync() {
    if (!fastState || !fastState.display) return;
    try {
        if (fastState.lean) { fastState.display.sync(fastState.hidden); return; } // v3.11: chế độ gọn tự giữ danh sách ẩn
        const hidden = new Set();
        for (const f of fastState.baseFrags) if (f.hiddenItems && f.hiddenItems.size) for (const id of f.hiddenItems) hidden.add(id);
        fastState.display.sync(hidden);
    } catch (e) { console.warn('fastDisplaySync:', e); }
}
function updateBoltChip() {
    const b = $('chip-bolts'); if (!b) return;
    b.style.display = (fastState && fastState.stats.bolts) ? '' : 'none';
    b.textContent = LANG === 'vi' ? '🔩 Bu lông' : '🔩 Bolts';
}
// Hiện bu lông của cụm đang chọn (dựng tại chỗ từ dữ liệu đã quét — không đọc lại file)
async function fastShowBoltsOfSelection() {
    if (!fastState || selectedID == null || !currentModel) return;
    const vi = LANG === 'vi';
    try {
        await ensureIndexed('indexingAsm');
        const top = topAssemblyOf(selectedID), all = collectDescendants(top), sc = fastState.sc;
        const bolts = all.filter((id) => FI.BOLT_TYPES.has(sc.typeOf(id)) && !fastState.boltIds.has(id));
        if (!bolts.length) { toast(vi ? 'Cụm này không có bu lông (hoặc đã hiện rồi).' : 'No (more) bolts in this assembly.', 3000); return; }
        toast((vi ? '🔩 Đang dựng ' : '🔩 Building ') + bolts.length + (vi ? ' nhóm bu lông…' : ' bolt groups…'), 2500);
        await new Promise(r => setTimeout(r, 30));
        const st = fastState;
        const r = await leanSerial(() => FI.fastAddProducts(st.fm, currentModel, bolts, { THREE, WEBIFC, FragClass: FRAG, material: ifcLoader._material, materialT: ifcLoader._materialT, lp: st.lp }));
        leanRegister(r.added);
        for (const id of bolts) fastState.boltIds.add(id);
        nameIndex = null;
        toast((vi ? '✅ Đã hiện ' : '✅ Showing ') + bolts.length + (vi ? ' nhóm bu lông của cụm.' : ' bolt groups of the assembly.'), 3000);
    } catch (e) { console.warn('bolts:', e); toast('⚠️ ' + (e.message || e), 4000); }
}

// ═══ v3.17: MÔ HÌNH 3D NGOÀI IFC (.glb/.gltf · .stl · .obj · .step/.stp) + .ifczip ═══════════════════════
// mesh3d.js đọc tệp thành FragmentsGroup kèm bảng thuộc tính giả IFC (tên, cây cụm) → phần còn lại của trình xem
// chạy như với một tệp IFC thường. Cả tệp phải nằm trong RAM (không đọc theo khúc như IFC) → có trần dung lượng trên điện thoại.
let m3dState = null; // { fmt, file, name } của tệp STL/OBJ/STEP đang mở — để mở lại khi đổi đơn vị / trục đứng / độ mịn
const m3dOpt = (k, d) => { try { return localStorage.getItem('m3d_' + k) || d; } catch (e) { return d; } };
let m3dStepDef = null; // v4.3: độ mịn STEP mặc định của tệp đang mở (điện thoại + tệp > 100 MB → 'xlow') — để ⚙️ hiện đúng mức đang dùng
let m3dMats = null;
function m3dMaterials(fmt) { // dùng đúng vật liệu của bộ nạp IFC (tô màu theo cấu kiện); bản engine không lộ ra thì tự tạo
    let m;
    if (ifcLoader._material && ifcLoader._materialT) m = { material: ifcLoader._material, materialT: ifcLoader._materialT };
    else m = m3dMats || (m3dMats = { material: new THREE.MeshLambertMaterial(), materialT: new THREE.MeshLambertMaterial({ transparent: true, opacity: 0.5 }) });
    // v4.3: STEP vẽ HAI MẶT — tệp mặt rời (SHELL_BASED_SURFACE_MODEL, mỗi mặt một vỏ hở) có chiều mặt tuỳ ý → vật liệu một mặt
    // làm mặt quay lưng biến mất ("thủng"/thiếu mặt tuỳ góc nhìn). Khối đặc vẽ hai mặt vẫn đúng, chỉ tốn GPU thêm chút.
    if (fmt === 'step') {
        if (!m3dMatsDS || m3dMatsDS.src !== m.material) {
            const a = m.material.clone(), b = m.materialT.clone(); a.side = THREE.DoubleSide; b.side = THREE.DoubleSide;
            m3dMatsDS = { src: m.material, material: a, materialT: b };
        }
        return { material: m3dMatsDS.material, materialT: m3dMatsDS.materialT };
    }
    return m;
}
let m3dMatsDS = null;
function m3dSyncSettings() {
    for (const row of document.querySelectorAll('.m3d-row')) {
        const cur = m3dOpt(row.dataset.k, row.dataset.d === 'stepq' ? (m3dStepDef || (IS_PC ? 'mid' : 'low')) : row.dataset.d);
        for (const b of row.querySelectorAll('button')) b.classList.toggle('on', b.dataset.v === cur);
    }
}
for (const row of document.querySelectorAll('.m3d-row')) for (const b of row.querySelectorAll('button')) b.onclick = () => {
    try { localStorage.setItem('m3d_' + row.dataset.k, b.dataset.v); } catch (e) {}
    m3dSyncSettings();
    $('settings-pop').classList.remove('show');
    const st = m3dState; if (st) loadIfcFile(st.file, st.name); // dựng lại mô hình đang mở theo lựa chọn mới
};
m3dSyncSettings();
// ═══ v3.23: ĐƠN VỊ ĐO (Mét / Mỹ) — chiều dài, khối lượng. Dữ liệu trong tệp không đổi, chỉ đổi cách hiển thị ═══
const UNIT = { len: 'auto', mass: 'kg' };
try { const l = localStorage.getItem('ifc_u_len'), m = localStorage.getItem('ifc_u_mass'); if (['auto', 'mm', 'cm', 'm', 'in', 'ft', 'ftin'].includes(l)) UNIT.len = l; if (['kg', 'lb', 't'].includes(m)) UNIT.mass = m; } catch (e) {}
const INTL_LOC = { vi: 'vi', en: 'en', pt: 'pt-BR', id: 'id', ko: 'ko', ja: 'ja', 'zh-CN': 'zh-CN', fil: 'fil', hi: 'hi' };
const uLoc = () => INTL_LOC[LANG] || 'en';
function fmtFtIn(m) { // 18'-6 9/16" — làm tròn 1/16 inch
    const s16 = Math.round(Math.abs(m) / 0.0254 * 16), sign = (m < 0 && s16 > 0) ? '-' : '';
    const ft = Math.floor(s16 / 192), r = s16 - ft * 192, w = Math.floor(r / 16); let n = r % 16, d = 16;
    while (n && n % 2 === 0) { n /= 2; d /= 2; }
    return sign + ft + "'-" + w + (n ? ' ' + n + '/' + d : '') + '"';
}
function fLen(m) { // m = mét
    const L = uLoc(), f = (v, k) => v.toLocaleString(L, { minimumFractionDigits: k, maximumFractionDigits: k });
    switch (UNIT.len) {
        case 'mm': return Math.round(m * 1000).toLocaleString(L) + ' mm';
        case 'cm': return f(m * 100, 1) + ' cm';
        case 'm': return f(m, 3) + ' m';
        case 'in': return f(m / 0.0254, 2) + ' in';
        case 'ft': return f(m / 0.3048, 3) + ' ft';
        case 'ftin': return fmtFtIn(m);
        default: { const mm = m * 1000; return mm >= 10000 ? (mm / 1000).toFixed(3) + ' m' : Math.round(mm).toLocaleString('vi') + ' mm'; }
    }
}
const fLenHtml = (m) => { const s = fLen(m); return ['in', 'ft', 'ftin'].includes(UNIT.len) ? s + '<br><small style="opacity:.75;font-weight:500">' + Math.round(m * 1000).toLocaleString(uLoc()) + ' mm</small>' : s; };
const lenUnitName = () => ({ auto: 'mm', mm: 'mm', cm: 'cm', m: 'm', in: 'in', ft: 'ft', ftin: 'ft-in' })[UNIT.len];
const massName = () => (UNIT.mass === 't' ? (LANG === 'vi' ? 'tấn' : 't') : UNIT.mass);
const massConv = (kg) => (UNIT.mass === 'lb' ? kg * 2.2046226 : UNIT.mass === 't' ? kg / 1000 : kg);
function unitSyncUi() {
    const vi = LANG === 'vi', set = (id, s) => { const e = $(id); if (e) e.textContent = s; };
    set('u-title', '📐 ' + (vi ? 'Đơn vị đo' : 'Units')); set('u-len-l', vi ? 'Chiều dài' : 'Length'); set('u-mass-l', vi ? 'Khối lượng' : 'Mass');
    set('u-p-mm', (vi ? 'Mét' : 'Metric') + ' · mm'); set('u-p-m', (vi ? 'Mét' : 'Metric') + ' · m'); set('u-p-ftin', (vi ? 'Mỹ' : 'US') + ' · ft-in'); set('u-p-in', (vi ? 'Mỹ' : 'US') + ' · inch');
    set('u-auto', vi ? 'Tự động' : 'Auto'); set('u-t', vi ? 'tấn' : 't');
    set('u-note', vi ? 'Áp dụng cho: số đo, toạ độ, hộp cắt, danh sách đo, thống kê khối lượng. Dữ liệu trong tệp IFC không bị đổi.' : 'Applies to: measurements, coordinates, clip box, measurement list, weight statistics. Data in the IFC file is not changed.');
    const preset = { mm: ['mm', 'kg'], m: ['m', 'kg'], ftin: ['ftin', 'lb'], in: ['in', 'lb'] };
    for (const b of document.querySelectorAll('#u-set [data-p]')) { const p = preset[b.dataset.p]; b.classList.toggle('on', UNIT.len === p[0] && UNIT.mass === p[1]); }
    for (const b of document.querySelectorAll('#u-set [data-l]')) b.classList.toggle('on', b.dataset.l === UNIT.len);
    const q = $('u-quick'); if (q) q.textContent = '📐 ' + (UNIT.len === 'auto' ? (vi ? 'Tự động' : 'Auto') : lenUnitName());
    for (const b of document.querySelectorAll('#u-set [data-m]')) b.classList.toggle('on', b.dataset.m === UNIT.mass);
}
function unitApply() {
    try { localStorage.setItem('ifc_u_len', UNIT.len); localStorage.setItem('ifc_u_mass', UNIT.mass); } catch (e) {}
    unitSyncUi();
    for (const l of measureLabels) if (l.len != null) l.el.innerHTML = fLenHtml(l.len);
    try { window.__selMoreLang && window.__selMoreLang(); } catch (e) {}
    try { $('coord-bar').classList.remove('show'); } catch (e) {}
}
for (const b of document.querySelectorAll('#u-set button')) b.onclick = () => {
    if (b.dataset.p) { const p = { mm: ['mm', 'kg'], m: ['m', 'kg'], ftin: ['ftin', 'lb'], in: ['in', 'lb'] }[b.dataset.p]; UNIT.len = p[0]; UNIT.mass = p[1]; }
    if (b.dataset.l) UNIT.len = b.dataset.l;
    if (b.dataset.m) UNIT.mass = b.dataset.m;
    unitApply();
};
$('u-quick').onclick = () => { const o = ['auto', 'mm', 'm', 'in', 'ft', 'ftin']; UNIT.len = o[(o.indexOf(UNIT.len) + 1) % o.length]; unitApply(); }; // nút nhanh khi đang đo: bấm để đổi vòng
unitSyncUi();
// Trả null: tệp IFC thường (đi tiếp đường cũ) · { file, name }: .ifczip đã giải nén · { done:true }: đã mở xong (hoặc đã báo lỗi)
async function m3dRoute(file, displayName) {
    const isDisk = !!(file && file.__disk), isBuffer = (file instanceof ArrayBuffer);
    const fname = displayName || (isBuffer ? '' : file.name) || '';
    let head = '';
    if (!M3.KNOWN_EXT.test(fname)) { // tên không có đuôi quen (mở từ Zalo, Drive…) → nhận theo chữ ký đầu tệp
        try {
            head = isDisk ? diskHead(file.uri, 2048, file.__reader)
                : isBuffer ? new TextDecoder('latin1').decode(new Uint8Array(file, 0, Math.min(2048, file.byteLength)))
                : await file.slice(0, 2048).text();
        } catch (e) {}
    }
    const fmt = M3.formatOf(fname, head);
    if (fmt === 'ifc') return null;
    const vi = LANG === 'vi', loading = $('loading'), loadingText = $('loading-text');
    $('welcome').classList.add('hidden');
    $('file-name').textContent = fname;
    loadingText.textContent = t('reading');
    loading.classList.add('show');
    try {
        const mb = (isDisk ? file.size : isBuffer ? file.byteLength : (file && file.size) || 0) / 1048576;
        // v4.3: STEP lớn đọc theo đoạn ngay trong worker (Blob máy tính / nguồn Range của EasyPDF) → luồng chính không nạp tệp
        const stepSrc = fmt === 'step' && mb * 1048576 > M3.STEP_BIG_BYTES
            ? (isDisk && file.__file ? { blob: file.__file }
                : isDisk && file.__reader && file.__reader.readChunkBin ? { url: file.__reader.url || null, size: file.__reader.size || file.size, reader: file.__reader }
                : (!isBuffer && file instanceof Blob) ? { blob: file } : null)
            : null;
        const cap = stepSrc ? M3.PHONE_STEP_SRC_MAX_MB : M3.PHONE_MAX_MB[fmt];
        // v4.2: GLB đọc theo khúc (không nạp cả tệp) khi nguồn đọc được từng đoạn → không áp trần dung lượng tệp, chỉ trần hình học
        const rdr = isDisk && file.__reader && file.__reader.readChunkBin ? file.__reader : null;
        const blob = isDisk ? file.__file : (!isBuffer && file instanceof Blob) ? file : null;
        const glbSrc = fmt === 'gltf' && (rdr || blob) ? {
            read: async (off, len) => {
                if (blob) return new Uint8Array(await blob.slice(off, off + len).arrayBuffer());
                const out = new Uint8Array(len); let p = 0;
                while (p < len) { const u = rdr.readChunkBin(off + p, len - p); if (!u || !u.length) break; out.set(u.subarray(0, Math.min(u.length, len - p)), p); p += u.length; }
                return p < len ? out.subarray(0, p) : out;
            }
        } : null;
        // v4.3: điện thoại + STEP > 100 MB mà chưa tự chọn độ mịn → "Rất thô"; ẩn bu lông/ốc theo cài đặt
        m3dStepDef = IS_PC ? 'mid' : (fmt === 'step' && mb > 100 ? 'xlow' : 'low'); m3dSyncSettings();
        const opts = { unit: m3dOpt('unit', 'auto'), up: m3dOpt('up', 'z'), stepq: m3dOpt('stepq', m3dStepDef), stepSmallHide: m3dOpt('stepsmall', 'show') === 'hide', stepKind: m3dOpt('stepkind', 'off') === 'on', geomCapMB: IS_PC ? M3.GLB_GEOM_CAP_MB.pc : M3.GLB_GEOM_CAP_MB.phone };
        let ir = null;
        if (glbSrc) {
            loadingText.textContent = vi ? '⏳ Đang đọc hình học GLB theo khúc (' + mb.toFixed(1) + ' MB)…' : '⏳ Reading GLB geometry in chunks (' + mb.toFixed(1) + ' MB)…';
            try { ir = await M3.readGlbStream(glbSrc, fname, opts, { THREE }); }
            catch (e) { if (e instanceof M3.MeshError) throw e; console.warn('GLB: đọc theo khúc lỗi → nạp cả tệp', e); ir = null; }
        }
        if (!ir && !IS_PC && cap && mb > cap) throw new Error(vi
            ? 'tệp ' + Math.round(mb) + ' MB vượt mức điện thoại mở được với định dạng này (' + cap + ' MB). Hãy mở trên máy tính' + (fmt === 'gltf' ? '.' : ', hoặc xuất lại sang .glb / IFC.')
            : 'the ' + Math.round(mb) + ' MB file is over the phone limit for this format (' + cap + ' MB). Open it on a PC' + (fmt === 'gltf' ? '.' : ', or re-export to .glb / IFC.'));
        const buffer = (ir || stepSrc) ? null : isBuffer ? file
            : isDisk ? (file.__file ? await file.__file.arrayBuffer() : file.__reader ? await file.__reader.readAll() : await fetchLocalFile(file))
            : await file.arrayBuffer();
        if (fmt === 'ifczip' && !ir) { const z = await M3.unzipFirst(buffer, /\.ifc$/i); return { file: z.buffer, name: z.name || fname.replace(/\.ifczip$/i, '.ifc') }; }
        if (!ir && stepSrc) loadingText.textContent = vi ? '📑 Đang đọc tệp STEP theo đoạn (' + mb.toFixed(0) + ' MB, không nạp cả tệp)…' : '📑 Reading the STEP file in chunks (' + mb.toFixed(0) + ' MB, not loaded whole)…';
        else if (!ir) loadingText.textContent = fmt === 'step'
            ? (vi ? '⚙️ Đang dựng hình tệp STEP (' + mb.toFixed(1) + ' MB) — có thể mất vài chục giây, đừng thoát app…' : '⚙️ Building STEP geometry (' + mb.toFixed(1) + ' MB) — may take a while, keep the app open…')
            : (vi ? '⏳ Đang dựng mô hình (' + mb.toFixed(1) + ' MB)…' : '⏳ Building the model (' + mb.toFixed(1) + ' MB)…');
        await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
        // v4.2: STEP lớn dựng theo mẻ → báo tiến độ + nút "Dừng, xem phần đã dựng"
        const stopper = {}, stopBtn = $('loading-stop');
        if (fmt === 'step' && stopBtn) { stopBtn.hidden = true; stopBtn.textContent = vi ? '⏹ Dừng · xem phần đã dựng' : '⏹ Stop · view what is built'; stopBtn.onclick = () => { stopBtn.disabled = true; try { stopper.stop && stopper.stop(); } catch (e) {} }; }
        const progress = fmt !== 'step' ? null : ({ done, n, eta }) => {
            if (!n) return;
            if (stopBtn && done > 0) { stopBtn.hidden = false; stopBtn.disabled = false; }
            const left = eta == null ? '' : eta > 90 ? (vi ? ' · còn ~' + Math.round(eta / 60) + ' phút' : ' · ~' + Math.round(eta / 60) + ' min left') : (vi ? ' · còn ~' + Math.max(1, Math.round(eta)) + ' giây' : ' · ~' + Math.max(1, Math.round(eta)) + ' s left');
            loadingText.textContent = (vi ? '⚙️ STEP lớn (' + mb.toFixed(0) + ' MB) dựng theo mẻ: ' : '⚙️ Large STEP (' + mb.toFixed(0) + ' MB) in batches: ') + done + '/' + n + ' · ' + Math.round(done / n * 100) + '%' + left;
        };
        try { if (!ir) ir = await M3.readMesh(fmt, buffer, fname, opts, { THREE, phone: !IS_PC, progress, stopper, keepBuffer: isBuffer, lowMem: !IS_PC && !(navigator.deviceMemory >= 8),
                source: stepSrc, vi, status: (s) => { loadingText.textContent = s; },
                note: (s) => toast(s, 6000) }); }
        finally { if (stopBtn) stopBtn.hidden = true; }
        disposeCurrentModel();
        const { group: model, stats } = M3.buildGroup(ir, { THREE, WEBIFC, GroupClass: FRAG_GROUP, FragClass: FRAG, ...m3dMaterials(fmt) });
        model.name = fname;
        fragments.groups.set(model.uuid, model);
        for (const item of model.items) { fragments.list.set(item.id, item); item.mesh.uuid = item.id; item.group = model; }
        fragments.onFragmentsLoaded.trigger(model);
        // từ đây giống đoạn cuối của loadIfcFile
        currentModel = model;
        indexed = false;
        world.scene.three.add(model);
        for (const frag of model.items) world.meshes.add(frag.mesh);
        model.updateMatrixWorld(true);
        model.traverse((o) => { o.matrixAutoUpdate = false; });
        await packProperties(model);
        autoAdaptResolution(model);
        boxer.reset();
        boxer.add(model);
        modelBox = boxer.get().clone();
        boxer.reset();
        fitView(true);
        $('zoom-btns').classList.add('show');
        M3.clearStepTrail(); // dựng xong an toàn → xoá dấu vết
        const loose = fmt === 'stl' || fmt === 'obj' || fmt === 'fbx'; // tệp không ghi (hoặc ghi không chắc) đơn vị, trục đứng
        m3dState = (loose || fmt === 'step') ? { fmt, file, name: fname } : null;
        document.body.classList.add('m3d');
        document.body.classList.toggle('m3d-loose', loose);
        document.body.classList.toggle('m3d-step', fmt === 'step');
        loading.classList.remove('show');
        const sz = modelBox.getSize(new THREE.Vector3());
        const dims = [sz.x, sz.z, sz.y].map((v) => v >= 1 ? (Math.round(v * 100) / 100) + ' m' : Math.round(v * 1000) + ' mm').join(' × ');
        toast((vi ? '✅ ' + stats.items.toLocaleString(LANG) + ' cấu kiện · ' + stats.tris.toLocaleString(LANG) + ' tam giác · ' : '✅ ' + stats.items.toLocaleString(LANG) + ' parts · ' + stats.tris.toLocaleString(LANG) + ' triangles · ') + dims
            + (loose ? (vi ? ' — sai kích thước? Đổi đơn vị trong ⚙️' : ' — wrong size? Change the unit in ⚙️') : '')
            + (ir.partial && ir.partial.oom ? (vi ? '\n🧠 Hết RAM ở mẻ ' + ir.partial.done + '/' + ir.partial.n + ' — hiển thị phần đã dựng, mô hình CHƯA ĐỦ. Đóng bớt app khác rồi mở lại.' : '\n🧠 Out of RAM at batch ' + ir.partial.done + '/' + ir.partial.n + ' — showing what was built, model is INCOMPLETE. Close other apps and retry.') : ir.partial ? (vi ? '\n⏹ Đã dừng ở mẻ ' + ir.partial.done + '/' + ir.partial.n + ' — mô hình CHƯA ĐỦ.' : '\n⏹ Stopped at batch ' + ir.partial.done + '/' + ir.partial.n + ' — model is INCOMPLETE.') : '')
            + (ir.merged ? (vi ? '\n🧩 Gộp ' + ir.merged.from.toLocaleString(LANG) + ' chi tiết nhỏ thành ' + ir.merged.to + ' nhóm cho vừa RAM điện thoại (chi tiết lớn vẫn chọn riêng được).' : '\n🧩 Merged ' + ir.merged.from.toLocaleString(LANG) + ' small parts into ' + ir.merged.to + ' groups to fit phone RAM (large parts stay selectable).') : '')
            + (ir.bad ? (vi ? '\n⚠️ ' + ir.bad + ' mẻ không dựng được (thiếu một phần).' : '\n⚠️ ' + ir.bad + ' batch(es) failed (some parts missing).') : '')
            + (ir.cached ? (vi ? '\n⚡ Mở nhanh từ bộ đệm.' : '\n⚡ Opened from cache.') : '')
            + (ir.kindStat ? (vi ? '\n🎨 Tô màu theo loại: 🟧 bu lông/ốc ' : '\n🎨 Colour by type: 🟧 fasteners ') + ir.kindStat[1].toLocaleString(LANG)
                + (vi ? ' · 🟩 khí nén ' : ' · 🟩 pneumatic ') + ir.kindStat[2].toLocaleString(LANG)
                + (vi ? ' · 🟦 khung/giá ' : ' · 🟦 frames/brackets ') + ir.kindStat[3].toLocaleString(LANG)
                + (vi ? ' · 🟪 điện/động cơ ' : ' · 🟪 electric/motor ') + ir.kindStat[4].toLocaleString(LANG)
                + (vi ? ' · còn lại giữ màu gốc ' : ' · rest keep file colour ') + ir.kindStat[0].toLocaleString(LANG) : '')
            + (ir.skipped ? (vi ? '\n🔩 Đã ẩn ' + ir.skipped.toLocaleString(LANG) + ' bu lông/ốc/vít (⚙️ để hiện lại).' : '\n🔩 Hid ' + ir.skipped.toLocaleString(LANG) + ' bolts/nuts/screws (⚙️ to show).') : '')
            + (ir.dropped ? (vi ? '\n🪶 Chế độ nhẹ: bỏ ' + ir.dropped.toLocaleString(LANG) + ' chi tiết nhỏ nhất cho vừa RAM.' : '\n🪶 Light mode: skipped the ' + ir.dropped.toLocaleString(LANG) + ' smallest parts to fit RAM.') : ''),
            (loose || ir.partial || ir.bad || ir.dropped || ir.merged || ir.skipped || ir.kindStat) ? 8000 : 4200);
    } catch (err) {
        console.error(err);
        const code = (err instanceof M3.MeshError) ? String(err.message) : '';
        let msg = code === 'extbin' ? (vi ? 'tệp .gltf này cần tệp .bin đi kèm nên không mở riêng được — hãy xuất lại dạng .glb (một tệp).' : 'this .gltf needs its separate .bin file — re-export as .glb (single file).')
            : code === 'badgltf' ? (vi ? 'tệp glTF không hợp lệ.' : 'not a valid glTF file.')
            : code === 'empty' ? (vi ? 'tệp không có khối hình nào hiển thị được.' : 'the file has no displayable geometry.')
            : code === 'cancel' ? (vi ? 'đã dừng trước khi dựng xong mẻ đầu tiên.' : 'stopped before the first batch finished.')
            : code.startsWith('badfbx') ? (vi ? 'không đọc được tệp FBX này' + (code.length > 7 ? ' (' + code.slice(7) + ')' : '') + '. FBX cũ hơn bản 7.0 không hỗ trợ — hãy xuất lại FBX 2014+ hoặc .glb.' : 'could not read this FBX file. FBX older than 7.0 is not supported — re-export as FBX 2014+ or .glb.')
            : code.startsWith('step:') || code === 'badstep' ? (vi ? 'không dựng được hình từ tệp STEP này' + (code.length > 7 ? ' (' + code.slice(5) + ')' : '') + '.' : 'could not build geometry from this STEP file.')
            : (err && err.message) ? String(err.message).slice(0, 200) : t('errUnknown');
        if (/memory|allocat|abort|out of/i.test(msg)) msg = vi ? 'hết bộ nhớ (RAM). Đóng bớt app khác, hoặc mở tệp này trên máy tính.' : 'out of memory (RAM). Close other apps, or open this file on a PC.';
        loadingText.textContent = t('errOpen') + msg;
        setTimeout(() => loading.classList.remove('show'), 6000);
        if (!currentModel) $('welcome').classList.remove('hidden');
    }
    return { done: true };
}

async function loadIfcFile(file, displayName) {
    { // v3.17: tệp không phải IFC thường → mesh3d; .ifczip → giải nén rồi đi tiếp như .ifc
        const pre = await m3dRoute(file, displayName);
        if (pre && pre.done) return;
        if (pre) { file = pre.file; displayName = pre.name; }
    }
    const isDisk   = !!(file && file.__disk);
    const isBuffer = (file instanceof ArrayBuffer);
    const fname = displayName || (isDisk ? file.name : (isBuffer ? 'Mô hình IFC' : file.name));
    $('welcome').classList.add('hidden');
    $('file-name').textContent = fname;
    const loading = $('loading');
    const loadingText = $('loading-text');
    loadingText.textContent = t('reading');
    loading.classList.add('show');

    try {
        const diskSrc = isDisk ? file : null;
        // v3.10: File/Blob lớn sẽ đi bộ đọc nhanh → đọc thẳng từ Blob theo khúc, KHÔNG chép cả file vào bộ nhớ JS
        const mbIn = (isDisk ? diskSrc.size : isBuffer ? file.byteLength : (file && file.size) || 0) / 1048576;
        const wantFast = fastWanted(mbIn, fname); // gọi MỘT lần (hàm có tác dụng phụ: cờ chống thoát app)
        let blobFile = (!isDisk && !isBuffer && wantFast && file instanceof Blob) ? file : null;
        let buffer = (isDisk || blobFile) ? null : (isBuffer ? file : await file.arrayBuffer());
        file = null;

        const mb = mbIn;
        const lite = $('lite-mode-cb').checked;
        // v2.8.1: cờ "đang mở dở" ghi vào localStorage TRƯỚC khi phân tích. Nếu Android
        // giết app giữa chừng (không có lỗi nào bắt được), cờ còn nguyên → lần mở sau
        // cùng file này sẽ cảnh báo và mặc định chế độ nhẹ nhất.
        let crashedBefore = false;
        try { crashedBefore = !IS_PC && localStorage.getItem('ifc_inflight') === fname; } catch (e) {}
        try { if (!IS_PC) localStorage.setItem('ifc_inflight', fname); } catch (e) {}

        // ── GÓI NHẸ .ifclite? (6 byte đầu = 'IFCL1\n') — nạp thẳng, khỏi parse IFC ──
        const head6 = isDisk
            ? diskHead(diskSrc.uri, 6, diskSrc.__reader)
            : blobFile ? await blobFile.slice(0, 6).text()
            : new TextDecoder().decode(new Uint8Array(buffer, 0, Math.min(6, buffer.byteLength)));
        if (isDisk && head6 === IFCLITE_MAGIC) {
            buffer = diskSrc.__reader ? await diskSrc.__reader.readAll() : await fetchLocalFile(diskSrc);
        }
        if (blobFile && head6 === IFCLITE_MAGIC) { buffer = await blobFile.arrayBuffer(); blobFile = null; }
        let model;
        let liteBundle = false;
        let skipPack = false;
        let liteEffective = false;
        let heavyAsked = false, heavyLevel = 0;
        let frameInfo = null; // v3.06: { minKg, kept, dropped } khi mở ở chế độ ② khung chính
        if (head6 === IFCLITE_MAGIC) {
            liteBundle = true;
            loadingText.textContent = (LANG === 'vi')
                ? '📦 Đang mở gói nhẹ ' + mb.toFixed(0) + ' MB (không cần phân tích IFC)...'
                : '📦 Opening lite bundle ' + mb.toFixed(0) + ' MB (no IFC parsing)...';
            await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
            disposeCurrentModel();
            const pk = await parseIfcLite(buffer);
            buffer = null;
            model = fragments.load(pk.frag, { coordinate: true, name: pk.name || fname });
            // Khôi phục kho thuộc tính đã nén — KHÔNG JSON.parse chuỗi khổng lồ
            const index = new Map(), byType = new Map();
            for (const [id, pos, len] of pk.meta.index) index.set(id, [0, pos, len]);
            for (const [ty2, ids] of pk.meta.byType) byType.set(ty2, ids);
            const names = pk.meta.names.map(([id, nm, tg]) => ({ id, nm, tg }));
            propPack = { segs: [pk.text], index, byType, names };
            wirePropPack(model);
        } else {
        // ── v3.10: BỘ ĐỌC NHANH — file nặng trên điện thoại, IFC dạng mặt lưới (Tekla…): không qua web-ifc ──
        const fastModel = wantFast ? await tryFastOpen(isDisk ? diskSrc : (blobFile ? { size: blobFile.size, __file: blobFile } : null), buffer, fname, loadingText, mbIn) : null;
        if (fastModel) {
            model = fastModel; buffer = null; blobFile = null; skipPack = true; liteEffective = true;
        } else {
        if (blobFile) { loadingText.textContent = t('reading'); buffer = await blobFile.arrayBuffer(); blobFile = null; } // đọc nhanh không dùng được → đường cũ cần cả file
        // ── FILE NẶNG trên điện thoại: hỏi ngay (không quét file — an toàn RAM) ──
        heavyAsked = false;
        heavyLevel = 0; // 0 đầy đủ · 1 ẩn bu lông & mối hàn (đường tiết kiệm RAM)
        let hugeNoProps = false;
        if (!IS_PC && mb >= HEAVY_MB) {
            heavyAsked = true;
            // ★ SỬA LỖI CHẾT (v2.8): overlay loading (z-index 70) nằm ĐÈ lên hộp thoại
            // (z61 cũ) và nuốt mọi cú chạm → không thể bấm chọn, app đứng im vĩnh viễn
            // ở "Đang đọc file...". Tắt overlay khi hỏi, bật lại sau khi chọn xong.
            loading.classList.remove('show');
            const pick = await chooseHeavyLevel(mb, crashedBefore);
            loading.classList.add('show');
            loadingText.textContent = t('reading');
            heavyLevel = pick.lv;
            hugeNoProps = pick.noProps;
        }

        // Đặt loại trừ: theo mức đã chọn, hoặc theo chế độ nhẹ như cũ
        if (heavyAsked && heavyLevel > 0) {
            applyHeavyLevel(heavyLevel);
        } else {
            ifcLoader.settings.excludedCategories.clear();
            // LUÔN loại 2 loại "hình học vô hình": lỗ khoét (opening) và không gian phòng (space).
            // Chúng không hiển thị nhưng vẫn bị parse thành lưới tam giác → tốn thời gian + RAM vô ích.
            ifcLoader.settings.excludedCategories.add(WEBIFC.IFCOPENINGELEMENT);
            ifcLoader.settings.excludedCategories.add(WEBIFC.IFCSPACE);
            if (lite) {
                // TUYỆT ĐỐI KHÔNG ẩn IFCDISCRETEACCESSORY: Tekla nhét DẦM, CỘT, KÈO, BẢN MÃ vào loại này.
                // PC: chế độ nhẹ CHỈ ẩn mối hàn — bu lông luôn hiện. Điện thoại: ẩn cả bu lông + mối hàn.
                ifcLoader.settings.excludedCategories.add(WEBIFC.IFCFASTENER);
                if (!IS_PC) ifcLoader.settings.excludedCategories.add(WEBIFC.IFCMECHANICALFASTENER);
            }
            ifcLoader.settings.webIfc.CIRCLE_SEGMENTS = lite ? 8 : 10;
        }
        liteEffective = lite || heavyLevel > 0;
        loadingText.textContent = t('parsing', mb >= 1 ? mb.toFixed(0) : '', liteEffective);
        await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));

        // Dọn mô hình cũ
        disposeCurrentModel();

        const holder = { buf: buffer ? new Uint8Array(buffer) : null };
        buffer = null;
        const useDisk = isDisk && !holder.buf;
        let hugeTried = false; // đường tiết kiệm lỗi sớm (file còn nguyên) → rơi về đường chuẩn
        // Vòng leo thang: mở thất bại (lỗi bắt được) → tự thử mức kế tiếp
        for (;;) {
            const parseWatch = setTimeout(async () => {
                let diag = t('mtStuck');
                try {
                    if (IS_PC && MT_ON) {
                        const r = await fetch('./libs/web-ifc/web-ifc-mt.js', { method: 'HEAD', cache: 'no-store' });
                        if (!r.ok) diag = '⚠️ THIẾU file libs/web-ifc/web-ifc-mt.js (HTTP ' + r.status + ') — anh đang chạy lẫn file bản cũ. Hãy XÓA HẲN thư mục cũ, giải nén lại bản mới rồi chạy lại.';
                    }
                } catch (e) {}
                loadingText.textContent = diag;
            }, 45000);
            try {
                frameInfo = heavyLevel === 2 ? { minKg: FRAME_MIN_KG } : null;
                if (useDisk) {
                    const npDisk = hugeNoProps || mb >= HUGE_MB || !!frameInfo;
                    const stripD = frameInfo ? [] : [...(heavyLevel > 0 ? STRIP_FASTENERS : []), ...(npDisk ? STRIP_PROPS : [])];
                    model = await openIfcFromDisk(diskSrc, fname, npDisk, stripD.length ? stripD : null, frameInfo);
                    skipPack = true;
                } else if (!IS_PC && heavyLevel >= 1 && !hugeTried) {
                    const stripH = frameInfo ? [] : [...STRIP_FASTENERS, ...(hugeNoProps ? STRIP_PROPS : [])];
                    model = await loadIfcHuge(holder, fname, hugeNoProps || !!frameInfo, stripH, frameInfo); // đường tiết kiệm RAM
                    skipPack = true;
                } else {
                    model = await ifcLoader.load(holder.buf, true, fname);
                }
                break;
            } catch (err) {
                console.warn('load lỗi ở mức', heavyLevel, ':', err);
                try { ifcLoader.cleanUp(); } catch (e2) {}
                await new Promise(r => setTimeout(r, 250));
                // v3.10: lỗi ĐỌC FILE (luồng đứt, Range hỏng) không phải thiếu RAM → thử chế độ nhẹ hơn cũng vô ích, báo thẳng
                if (/đọc đứt|mới đọc|đọc rỗng|Range|XMLHttpRequest|không tuần tự/i.test(String((err && err.message) || err))) throw err;
                if (!IS_PC && heavyLevel >= 1 && !hugeTried && holder.buf) {
                    // đường tiết kiệm hỏng NGAY từ đầu (API lệch?) — file còn nguyên → dùng đường chuẩn
                    hugeTried = true;
                    console.warn('rơi về đường nạp chuẩn');
                    continue;
                }
                if (!IS_PC && heavyLevel < 1) {
                    heavyLevel = 1;
                    applyHeavyLevel(1);
                    const msg = (LANG === 'vi')
                        ? '⚠️ Mở đầy đủ thất bại — tự thử lại: ẩn bu lông & mối hàn'
                        : '⚠️ Full open failed — auto-retrying with bolts & welds hidden';
                    toast(msg, 5200);
                    loadingText.textContent = msg;
                    await new Promise(r => setTimeout(r, 350));
                    continue;
                }
                if (!IS_PC && heavyLevel === 1 && (useDisk || holder.buf)) { // v3.06: ① vẫn thiếu RAM → tự thử ② khung chính
                    heavyLevel = 2; hugeTried = false;
                    applyHeavyLevel(2);
                    const msg = (LANG === 'vi')
                        ? '⚠️ Vẫn thiếu bộ nhớ — tự thử lại: ② chỉ khung chính'
                        : '⚠️ Still out of memory — auto-retrying: ② main frame only';
                    toast(msg, 5200);
                    loadingText.textContent = msg;
                    await new Promise(r => setTimeout(r, 350));
                    continue;
                }
                throw err;
            } finally { clearTimeout(parseWatch); }
        }
        holder.buf = null; // thả bản JS (đường tiết kiệm đã tự thả từ sớm)
        } // hết nhánh web-ifc (v3.10: khi bộ đọc nhanh không dùng được)
        } // hết nhánh IFC thường (else của .ifclite)
        currentModel = model;
        indexed = false;
        world.scene.three.add(model);
        for (const frag of model.items) world.meshes.add(frag.mesh); // đăng ký cho raycaster
        // Mô hình tĩnh: tính ma trận thế giới MỘT LẦN rồi đóng băng — three.js khỏi
        // recompose hàng nghìn Object3D mỗi khung hình (model nhiều khối hình đỡ hẳn CPU).
        model.updateMatrixWorld(true);
        model.traverse((o) => { o.matrixAutoUpdate = false; });
        if (!liteBundle && !skipPack) await packProperties(model); // (.ifclite & đường tiết kiệm đã tự lo)
        // LƯU Ý: KHÔNG thả bản CPU của thuộc tính normal (từng thử) — Raycaster của
        // three r160 đọc normal.array khi tính giao cắt, thả đi là mất chọn cấu kiện.
        autoAdaptResolution(model); // mô hình nặng → tự hạ độ nét cho mượt (trừ khi đã chỉnh tay)

        // Khung bao mô hình → fit camera + dải mặt cắt
        boxer.reset();
        boxer.add(model);
        modelBox = boxer.get().clone();
        boxer.reset();
        fitView(true);
        $('zoom-btns').classList.add('show');

        try { if (!IS_PC) localStorage.removeItem('ifc_inflight'); } catch (e) {} // mở trọn vẹn → xóa cờ
        loading.classList.remove('show');
        const nFrag = model.items.length;
        const nItems = model.data ? model.data.size : 0;
        toast(t(IS_PC ? 'loadedPC' : 'loaded', nItems.toLocaleString(LANG), nFrag.toLocaleString(LANG), liteEffective), 3800);
        if (frameInfo && frameInfo.kept != null) setTimeout(() => toast((LANG === 'vi')
            ? '🏗️ Chế độ khung chính: ' + frameInfo.kept.toLocaleString(LANG) + ' cấu kiện ≥ ' + frameInfo.minKg + ' kg. Đã khóa ' + frameInfo.dropped.toLocaleString(LANG) + ' bu lông & chi tiết nhỏ.'
            : '🏗️ Main-frame mode: ' + frameInfo.kept.toLocaleString(LANG) + ' parts ≥ ' + frameInfo.minKg + ' kg. ' + frameInfo.dropped.toLocaleString(LANG) + ' bolts & small parts locked.', 6000), 4000);
    } catch (err) {
        try { if (!IS_PC) localStorage.removeItem('ifc_inflight'); } catch (e2) {} // lỗi ĐƯỢC BẮT → app còn sống → xóa cờ
        console.error(err);
        let msg = (err && err.message) ? String(err.message).slice(0, 140) : t('errUnknown');
        if (/memory|allocat|abort|out of/i.test(msg)) {
            msg = t('errOOM');
        }
        loadingText.textContent = t('errOpen') + msg;
        setTimeout(() => loading.classList.remove('show'), 6000);
        if (!currentModel) $('welcome').classList.remove('hidden');
    }
}

function disposeCurrentModel() {
    try { dataReset(); } catch (e) {}
    clearSelection();
    clearAllMeasurements();
    clearSearchHL();
    for (const g of edgeGeoCache.values()) { try { g.dispose(); } catch (e) {} }
    edgeGeoCache.clear();
    isolated = false;
    isolatedBox = null;
    nameIndex = null;
    dimmedByFrag = null;
    m3dState = null; document.body.classList.remove('m3d', 'm3d-loose', 'm3d-step'); // v3.17
    $('search-result').textContent = '';
    if (sectionOn) toggleSection(false);
    if (!currentModel) return;
    try {
        // VÁ RÒ RỈ: indexer giữ bản đồ quan hệ của mô hình cũ theo uuid mãi mãi —
        // đổi file nhiều lần là RAM chồng chất. Xóa thủ công trước khi hủy mô hình.
        try { delete indexer.relationMaps[currentModel.uuid]; } catch (e) {}
        propPack = null; // thả kho thuộc tính nén của mô hình cũ
        if (fastState && fastState.display) { try { fastState.display.dispose(); } catch (e) {} } // v3.10b: lớp hiển thị gộp
        fastState = null; // v3.10: thả dữ liệu bộ đọc nhanh
        try { filterReset(); statusState.colorOn = false; statusState.applied = null; clipBoxPlanes = []; clipBase = null; applyClipPlanes(); $('clipbox-bar').classList.remove('show'); qrStop(); } catch (e) {} // v3.11
        try { updateBoltChip(); } catch (e) {}
        segCache.clear();
        for (const frag of currentModel.items) world.meshes.delete(frag.mesh);
        world.scene.three.remove(currentModel);
        fragments.disposeGroup(currentModel);
    } catch (e) { console.warn('dispose:', e); }
    currentModel = null;
    indexed = false;
}

// ═══ CAMERA ═════════════════════════════════════════════════════════════════
function fitView(instant) {
    if (!currentModel) return;
    const box = activeBox();
    const sphere = box.getBoundingSphere(new THREE.Sphere());
    if (!isFinite(sphere.radius) || sphere.radius <= 0) return;
    if (isolated && isolatedBox) {
        // khi cô lập: lề rộng hơn chút + khóa tâm quay vào chi tiết → xoay/zoom như vật độc lập
        sphere.radius = Math.max(sphere.radius * 1.1, 0.2);
        try { world.camera.controls.setOrbitPoint(sphere.center.x, sphere.center.y, sphere.center.z); } catch (e) {}
    }
    world.camera.controls.fitToSphere(sphere, !instant);
}
$('btn-fit').onclick = () => fitView(false);

// ═══ NÚT ZOOM TINH CHỈNH — 2 CHẾ ĐỘ: NHANH ⚡ / CHUẨN XÁC 🎯 ════════════════
// Mỗi bước chỉ tiến một phần quãng đường tới mục tiêu → tiệm cận dần, KHÔNG bay
// xuyên qua điểm cần xem. Chế độ NHANH bước lớn + lặp dày; CHUẨN XÁC bước nhỏ + lặp thưa.
const ZOOM_PROFILE = {
    fast:    { in: 0.34, out: 0.42, ms: 90 },   // nhảy xa, tới nơi nhanh
    precise: { in: 0.07, out: 0.09, ms: 150 },  // nhích từng chút, soi chi tiết
};
let zoomFast = false;
try { zoomFast = localStorage.getItem('ifc_zoomfast') === '1'; } catch (e) {}
function applyZoomMode() {
    const btn = $('btn-zoom-mode');
    btn.innerHTML = ic(zoomFast ? 'bolt' : 'target');
    btn.classList.toggle('fast', zoomFast);
}
applyZoomMode();
$('btn-zoom-mode').onclick = () => {
    zoomFast = !zoomFast;
    try { localStorage.setItem('ifc_zoomfast', zoomFast ? '1' : '0'); } catch (e) {}
    applyZoomMode();
    toast(t(zoomFast ? 'zoomModeFast' : 'zoomModePrecise'), 1800);
    if (navigator.vibrate) try { navigator.vibrate(10); } catch (e) {}
};

function holdRepeat(el, fn) {
    let iv = null;
    const stop = () => { if (iv) { clearInterval(iv); iv = null; } };
    el.addEventListener('pointerdown', (e) => {
        e.preventDefault(); e.stopPropagation();
        fn(); stop(); iv = setInterval(fn, ZOOM_PROFILE[zoomFast ? 'fast' : 'precise'].ms);
    }, true);
    for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(ev, stop, true);
}
holdRepeat($('btn-zoom-in'), () => {
    if (!currentModel) return;
    const c = world.camera.controls, p = ZOOM_PROFILE[zoomFast ? 'fast' : 'precise'];
    c.dolly(Math.max(c.distance * p.in, 0.01), true);
});
holdRepeat($('btn-zoom-out'), () => {
    if (!currentModel) return;
    const c = world.camera.controls, p = ZOOM_PROFILE[zoomFast ? 'fast' : 'precise'];
    c.dolly(-Math.max(c.distance * p.out, 0.01), true);
});

// ═══ CHỌN CẤU KIỆN (tap) ════════════════════════════════════════════════════
// LƯU Ý MOBILE: raycaster của engine chỉ cập nhật vị trí qua sự kiện 'pointermove',
// mà một cú chạm sạch trên cảm ứng KHÔNG sinh pointermove → sẽ bắn tia ở vị trí cũ.
// Shim: phát pointermove "giả" đúng tọa độ chạm ngay trước khi bắn tia.
function syncPointer(e) {
    world.renderer.three.domElement.dispatchEvent(new PointerEvent('pointermove', {
        clientX: e.clientX, clientY: e.clientY, bubbles: true,
    }));
}
let pd = null;
container.addEventListener('pointerdown', (e) => {
    // Ngón thứ 2+ chạm xuống (pinch/xoay 2 ngón): CHỈ đếm thêm, KHÔNG ghi đè pd.
    // Trước đây pd bị ghi đè → cú pinch nhanh (2 ngón chạm-nhả gọn) lọt qua bộ lọc
    // "moved > 9 || dt > 450" và bị nhận nhầm thành tap chọn cấu kiện.
    // Chốt an toàn: pd cũ quá 1,5s tức pointerup/cancel của nó đã bị nuốt → coi như chạm mới.
    if (pd && performance.now() - pd.t < 1500) { pd.n++; return; }
    pd = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId, n: 1 };
    $('views-pop').classList.remove('show');
    $('settings-pop').classList.remove('show');
}, true);
// WebView chiếm quyền cử chỉ (pinch-zoom hệ thống, cuộn...) sẽ phát pointercancel
// thay vì pointerup → phải xóa pd, không thì trạng thái chạm kẹt vĩnh viễn.
container.addEventListener('pointercancel', () => { pd = null; }, true);
container.addEventListener('pointerup', async (e) => {
    if (!pd || e.pointerId !== pd.id) { return; }
    const moved = Math.hypot(e.clientX - pd.x, e.clientY - pd.y);
    const dt = performance.now() - pd.t;
    const multi = pd.n > 1; // có lúc nào 2 ngón cùng chạm không?
    pd = null;
    if (multi || moved > 9 || dt > 450) return; // là kéo/xoay/pinch, không phải tap
    // KHÓA: nếu lần chọn trước CHƯA xử lý xong (file lớn còn đang tô màu/đọc thuộc tính),
    // bỏ qua cú chạm này. Không có khóa thì 2 lần chọn chồng nhau, đụng độ chỉ mục/màu của
    // engine → trạng thái hỏng và "không chọn được gì nữa". Đây là nguyên nhân chính.
    if (selecting) return;
    selecting = true;
    try {
        syncPointer(e);
        leanHit = null;
        if (isLean()) { leanHit = leanPick(e); if (leanHit) await leanEnsure([leanHit.id]); } // v3.11: dựng khối của cấu kiện vừa chạm
        if (facePick) { await pickFaceTap(); }        // đang chọn MẶT (đo điểm–mặt / đặt mặt cắt)
        else if (measureMode) { await addMeasurePoint(); }
        else { await tapSelect(); }
    } finally {
        selecting = false; // mở khóa → lần chạm SAU chọn được bình thường
    }
}, true);

async function ensureIndexed(msgKey) {
    if (indexed || !currentModel) return;
    if (indexingPromise) { await indexingPromise; return; } // đã có lần index đang chạy → đợi chung, KHÔNG chạy lại
    toast(t(msgKey || 'indexing'), 5000);
    indexingPromise = (async () => {
        await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
        fastSkipHeavy = !!fastState; // v3.10: chế độ đọc nhanh — chỉ lập chỉ mục quan hệ nhẹ (cụm), Pset tra riêng
        try { await indexer.process(currentModel); } finally { fastSkipHeavy = false; }
        indexed = true;
    })();
    try { await indexingPromise; } finally { indexingPromise = null; }
}

// Đi lên cụm cha cao nhất (IfcElementAssembly...) rồi gom toàn bộ con cháu
function topAssemblyOf(id) {
    let top = id;
    for (let k = 0; k < 5; k++) {
        const par = indexer.getEntityRelations(currentModel, top, 'Decomposes');
        if (par && par.length) top = par[0]; else break;
    }
    return top;
}
function collectDescendants(rootID) {
    const out = new Set([rootID]);
    const queue = [rootID];
    while (queue.length) {
        const cur = queue.pop();
        const kids = indexer.getEntityRelations(currentModel, cur, 'IsDecomposedBy') || [];
        for (const k of kids) if (!out.has(k)) { out.add(k); queue.push(k); }
        if (out.size > 5000) break; // chốt an toàn
    }
    return [...out];
}

// ═══ KHUNG BAO LỰA CHỌN (thay cho tô màu — nhẹ tênh dù cụm cả nghìn chi tiết) ══
// Trước đây chọn cụm phải ghi instanceColor của HÀNG NGHÌN chi tiết trên nhiều khối
// hình → mỗi khối nạp lại buffer màu lên GPU → "đơ". Giờ chỉ vẽ 12 cạnh của khung bao
// (AABB) quanh lựa chọn: tốn vài đường line, KHÔNG đụng tới màu/GPU buffer của mô hình.
let selSphere = null;
function makeBoxOutline(box, colorHex) {
    const mn = box.min, mx = box.max;
    const v = [
        [mn.x, mn.y, mn.z], [mx.x, mn.y, mn.z], [mx.x, mx.y, mn.z], [mn.x, mx.y, mn.z],
        [mn.x, mn.y, mx.z], [mx.x, mn.y, mx.z], [mx.x, mx.y, mx.z], [mn.x, mx.y, mx.z],
    ];
    const E = [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
    const pts = [];
    for (const [a, b] of E) pts.push(new THREE.Vector3(...v[a]), new THREE.Vector3(...v[b]));
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineBasicMaterial({ color: new THREE.Color(colorHex), depthTest: false, transparent: true });
    const seg = new THREE.LineSegments(geo, mat);
    seg.renderOrder = 997;       // vẽ sau cùng → luôn thấy viền dù nằm sau khối khác
    seg.frustumCulled = false;
    return seg;
}
function disposeSelBox() {
    if (selBox) {
        world.scene.three.remove(selBox);
        try { selBox.geometry?.dispose(); selBox.material?.dispose(); } catch (e) {}
        selBox = null;
    }
    if (selHL) { world.scene.three.remove(selHL); selHL = null; } // viền vàng lựa chọn
}
let selHL = null; // THREE.Group: viền vàng của lựa chọn hiện tại (kiểu Tekla)
// Viền vàng quanh lựa chọn (thay khung hộp bao) + khóa tâm quay vào đó
function showSelectionBox(map) {
    disposeSelBox();
    selSphere = null;
    if (!map || !Object.keys(map).length) return;
    try {
        // Viền vàng theo ĐÚNG HÌNH DÁNG từng chi tiết trong lựa chọn (như Tekla)
        const ids = new Set();
        for (const key in map) for (const id of map[key]) ids.add(id);
        const { group } = buildOutlineGroup(ids);
        if (group.children.length) { selHL = group; world.scene.three.add(group); }
        // Vẫn tính khung bao (CPU) để khóa tâm quay + nút Zoom tới lựa chọn
        boxer.reset();
        boxer.addFragmentIdMap(map);   // chỉ tính AABB trên CPU — không nạp gì lên GPU
        const box = boxer.get().clone();
        boxer.reset();
        if (!isFinite(box.min.x) || box.isEmpty()) return;
        const sp = box.getBoundingSphere(new THREE.Sphere());
        if (isFinite(sp.radius) && sp.radius > 0) {
            selSphere = sp;
            world.camera.controls.setOrbitPoint(sp.center.x, sp.center.y, sp.center.z);
        }
    } catch (e) { console.warn('selbox:', e); }
}

async function tapSelect() {
    if (!currentModel) return;
    try {
        // Bắn tia LẤY chi tiết bị chạm — KHÔNG tô màu (caster này chính là raycaster engine dùng)
        const hit = caster.castRay();
        // v3.11 chế độ gọn: cấu kiện trên lớp hiển thị gần hơn (hoặc tia engine không trúng gì) → chọn theo lớp hiển thị
        if (leanHit && (!hit || !hit.object || hit.distance == null || leanHit.dist <= hit.distance + 0.02)) { await selectItem(leanHit.id); return; }
        if (!hit || !hit.object) { clearSelection(); return; }
        const frag = hit.object.fragment;
        if (!frag || hit.instanceId == null) { clearSelection(); return; }
        const id = frag.getItemID(hit.instanceId);
        if (id == null) { clearSelection(); return; }
        await selectItem(id);
    } catch (e) { console.warn('select:', e); }
}
// v3.10: tách phần "chọn theo mã cấu kiện" (dùng cho chạm và cho kiểm thử tự động)
async function selectItem(id) {
    if (!currentModel) return;
    try {
        let map; // fragment-map của lựa chọn (phục vụ Ẩn / Cô lập / Zoom)
        // Chế độ CỤM: nâng lựa chọn lên cả tổ hợp chứa chi tiết vừa chạm
        if (selMode === 'assembly') {
            await ensureIndexed('indexingAsm');
            const top = topAssemblyOf(id);
            if (top !== id) {
                // Chạm lại đúng cụm đang chọn → khỏi dựng lại khung
                if (top === lastAsmTop && selectedID === top && currentSelMap) return;
                const desc = collectDescendants(top);
                await leanEnsure(desc);
                map = currentModel.getFragmentMap(desc);
                id = top;
                lastAsmTop = top;
            } else {
                lastAsmTop = null;
                await leanEnsure([id]);
                map = currentModel.getFragmentMap([id]);
                toast(t('noAsm'), 2200);
            }
        } else {
            lastAsmTop = null;
            await leanEnsure([id]);
            map = currentModel.getFragmentMap([id]);
        }

        currentSelMap = (map && Object.keys(map).length) ? map : null;
        selectedID = id;
        showSelectionBox(currentSelMap); // khung bao thay cho tô màu

        const attrs = await currentModel.getProperties(id).catch(() => null);
        const typeName = (attrs && OBC.IfcCategoryMap[attrs.type]) || '';
        const name = (attrs && attrs.Name && attrs.Name.value) || typeName || ('#' + id);
        $('sel-name').textContent = name;
        $('sel-chip').classList.add('show');
    } catch (e) { console.warn('select:', e); }
}
$('chip-zoomsel').onclick = () => {
    if (!selSphere) return;
    const sp = selSphere.clone();
    sp.radius = Math.max(sp.radius * 1.15, 0.25); // chừa lề, không dí sát quá
    world.camera.controls.fitToSphere(sp, true);
};

function clearSelection() {
    try { window.__closeSelMore && window.__closeSelMore(); } catch (e) {} // v3.15
    selectedID = null;
    selSphere = null;
    lastAsmTop = null;
    currentSelMap = null;
    disposeSelBox();                          // gỡ khung bao lựa chọn
    try { highlighter.clear('select'); } catch (e) {} // an toàn: phòng khi còn sót màu cũ
    // Tâm quay: nếu đang cô lập → giữ khóa vào chi tiết cô lập (xoay như vật độc lập);
    // ngược lại → trả về mục tiêu camera hiện tại (hết "khóa" vào cấu kiện cũ).
    try {
        if (isolated && isolatedBox) {
            const c = isolatedBox.getCenter(new THREE.Vector3());
            world.camera.controls.setOrbitPoint(c.x, c.y, c.z);
        } else {
            const tg = new THREE.Vector3();
            world.camera.controls.getTarget(tg);
            world.camera.controls.setOrbitPoint(tg.x, tg.y, tg.z);
        }
    } catch (e) {}
    $('sel-chip').classList.remove('show');
    $('prop-panel').classList.remove('show');
}
$('chip-clear').onclick = clearSelection;

// ─── Ẩn / Cô lập / Hiện tất cả ───
$('chip-hide').onclick = () => {
    const map = currentSelMap;
    if (!map || !Object.keys(map).length) return;
    if (isLean()) { for (const id of selIdSet()) fastState.hidden.add(id); } // v3.11
    hider.set(false, map);
    fastDisplaySync(); // v3.10b
    clearSelection();
};
$('chip-isolate').onclick = () => {
    const map = currentSelMap;
    if (!map || !Object.keys(map).length) return;
    // Tính khung bao cụm TRƯỚC khi xóa chọn, để vẫn quay/zoom quanh nó
    let box = null;
    try {
        boxer.reset();
        boxer.addFragmentIdMap(map);
        box = boxer.get().clone();
        boxer.reset();
    } catch (e) { console.warn('isolate-box:', e); }

    if (isLean()) { const keep = selIdSet(), h = fastState.hidden; h.clear(); for (const id of fastState.dispIds) if (!keep.has(id)) h.add(id); } // v3.11
    hider.isolate(map);
    fastDisplaySync(); // v3.10b
    isolated = true;
    isolatedBox = (box && isFinite(box.min.x)) ? box : null;

    clearSelection(); // gỡ khung bao + reset trạng thái chọn

    // Coi chi tiết cô lập như một vật độc lập: đưa vào giữa khung hình + khóa tâm quay
    // vào nó. Từ giờ 🎯 fit, các hướng nhìn, xoay & zoom đều xoay quanh riêng nó.
    fitView(false);
    if (sectionOn) applySection($('section-slider').value); // mặt cắt bám theo dải cao độ mới
    toast(t('isolating'));
};
$('chip-bolts').onclick = () => fastShowBoltsOfSelection(); // v3.10: bu lông của cụm đang chọn (chế độ đọc nhanh)
// v3.10: móc nhỏ phục vụ kiểm thử tự động (chọn theo mã, mở thuộc tính, hiện bu lông) — không ảnh hưởng người dùng
window.__ifcTest = { UNIT, fLen: (m) => fLen(m), fmtKg: (x) => fmtKg(x), massName: () => massName(), measureTest: (a, b) => { const A = new THREE.Vector3(...a); pendingPt = { p: A, marker: markerAt(A) }; finishMeasure(new THREE.Vector3(...b)); return measureLabels[measureLabels.length - 1].el.innerText; }, labels: () => measureLabels.map((l) => l.el.innerText), selectItem: (id) => selectItem(id), showBolts: () => fastShowBoltsOfSelection(), props: () => $('chip-props').onclick(),
    zoomSel: () => $('chip-zoomsel').onclick(), state: () => fastState, model: () => currentModel, selected: () => selectedID, hide: () => $('chip-hide').onclick(), world: () => world, runSearch: () => runSearch(),
    isolate: () => $('chip-isolate').onclick(), showAll: () => $('btn-showall').onclick(), renderInfo: () => { try { return world.renderer.three.info.render; } catch (e) { return null; } } };
$('btn-showall').onclick = () => {
    if (isLean()) fastState.hidden.clear(); // v3.11
    filterState.offF.clear(); filterState.offC.clear(); filterState.offP.clear(); filterState.hidden.clear(); if (clipBoxPlanes.length) clipBoxOff(); // v3.11
    hider.set(true);
    fastDisplaySync(); // v3.10b
    isolated = false;
    isolatedBox = null;
    clearSearchDim(false);
    fitView(false); // quay lại nhìn toàn mô hình
    if (sectionOn) applySection($('section-slider').value); // trả mặt cắt về dải cả mô hình
    toast(t('shownAll'));
};

// ═══ THUỘC TÍNH ═════════════════════════════════════════════════════════════
$('chip-props').onclick = async () => {
    if (selectedID == null || !currentModel) return;
    const body = $('prop-body');
    $('prop-title').textContent = $('sel-name').textContent;
    body.innerHTML = '<div class="flp-empty">' + t('readingProps') + '</div>';
    $('prop-panel').classList.add('show');
    try {
        const rows = [];
        const attrs = await currentModel.getProperties(selectedID);
        if (attrs) {
            const typeName = OBC.IfcCategoryMap[attrs.type] || attrs.type;
            rows.push({ pset: t('general'), items: [
                [t('type'), typeName],
                [t('name'), attrs.Name?.value],
                ['GlobalId', attrs.GlobalId?.value],
                ['Tag', attrs.Tag?.value],
                ['ObjectType', attrs.ObjectType?.value],
                ['ExpressID', selectedID],
            ]});
        }
        // Pset qua quan hệ IsDefinedBy — lập chỉ mục lười (chỉ chạy khi cần lần đầu)
        // v3.10: chế độ đọc nhanh tra thẳng chỉ mục đảo gọn (không cần lập chỉ mục engine)
        if (!indexed && !fastState) {
            body.innerHTML = '<div class="flp-empty">' + t('indexing') + '</div>';
            await ensureIndexed();
        }
        const psetIDs = fastState ? fastState.lp.psetsOf(selectedID) : (indexer.getEntityRelations(currentModel, selectedID, 'IsDefinedBy') || []);
        for (const pid of psetIDs) {
            const def = await currentModel.getProperties(pid).catch(() => null);
            if (!def) continue;
            const items = [];
            if (Array.isArray(def.HasProperties)) {
                for (const h of def.HasProperties) {
                    if (!h || h.value == null) continue;
                    const p = await currentModel.getProperties(h.value).catch(() => null);
                    if (p) items.push([p.Name?.value, fmtVal(p.NominalValue)]);
                }
            }
            if (Array.isArray(def.Quantities)) {
                for (const h of def.Quantities) {
                    if (!h || h.value == null) continue;
                    const q = await currentModel.getProperties(h.value).catch(() => null);
                    if (!q) continue;
                    const v = q.LengthValue ?? q.AreaValue ?? q.VolumeValue ?? q.WeightValue ?? q.CountValue;
                    items.push([q.Name?.value, fmtVal(v)]);
                }
            }
            if (items.length) rows.push({ pset: def.Name?.value || 'Pset', items });
        }
        renderProps(rows);
    } catch (e) {
        console.warn('props:', e);
        body.innerHTML = '<div class="flp-empty">' + t('propsFail') + '</div>';
    }
};
function fmtVal(v) {
    if (v == null) return undefined;
    if (typeof v === 'object' && 'value' in v) v = v.value;
    if (typeof v === 'number') return Math.round(v * 1000) / 1000;
    return v;
}
function renderProps(rows) {
    const body = $('prop-body');
    body.innerHTML = '';
    for (const g of rows) {
        const items = g.items.filter(([k, v]) => v !== undefined && v !== null && v !== '');
        if (!items.length) continue;
        const h = document.createElement('div');
        h.className = 'pset-name'; h.textContent = g.pset;
        body.appendChild(h);
        for (const [k, v] of items) {
            const r = document.createElement('div');
            r.className = 'prop-row';
            r.innerHTML = `<span class="k"></span><span class="v"></span>`;
            r.children[0].textContent = k ?? '';
            r.children[1].textContent = String(v);
            body.appendChild(r);
        }
    }
    if (!body.children.length) body.innerHTML = '<div class="flp-empty">' + t('noProps') + '</div>';
}
$('prop-close').onclick = () => $('prop-panel').classList.remove('show');

// ═══ ĐO KHOẢNG CÁCH (2 điểm) ════════════════════════════════════════════════
const measureGroup = new THREE.Group();
world.scene.three.add(measureGroup);
let pendingPt = null;          // {p, marker} — điểm đầu của phép đo đang dở
const measurements = [];       // {m1, m2, line, label} — các phép đo đã xong (phục vụ hoàn tác)
const measureLabels = [];      // {el, p1, p2} — nhãn bám theo khung hình
const SNAP_PX = 34;            // bán kính bắt điểm quanh chỗ chạm (pixel màn hình)
let snapMode = 'vertex';       // vertex | edge | mid | center | free
let measureType = 'pp';        // pp = 2 điểm | pl = điểm–cạnh (giao tuyến 2 mặt) | pf = điểm–mặt phẳng
let lastSnapEdge = null;       // 2 đầu mút (hệ CỤC BỘ) của cạnh vừa bắt được — phục vụ đo điểm–cạnh

// Dấu ✕ bắt điểm: sprite luôn hướng về camera, kích thước CỐ ĐỊNH trên màn hình
// (sizeAttenuation:false) → tâm chữ X nằm đúng điểm bắt, nhìn rõ vị trí hơn chấm tròn.
let xTexture = null;
function getXTexture() {
    if (xTexture) return xTexture;
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d');
    g.lineCap = 'round';
    // viền tối cho nổi trên nền sáng
    g.strokeStyle = 'rgba(15,23,42,0.92)'; g.lineWidth = 15;
    g.beginPath(); g.moveTo(14, 14); g.lineTo(50, 50); g.moveTo(50, 14); g.lineTo(14, 50); g.stroke();
    // chữ X vàng cam
    g.strokeStyle = '#f59e0b'; g.lineWidth = 7;
    g.beginPath(); g.moveTo(14, 14); g.lineTo(50, 50); g.moveTo(50, 14); g.lineTo(14, 50); g.stroke();
    xTexture = new THREE.CanvasTexture(c);
    return xTexture;
}
function markerAt(p) {
    const m = new THREE.Sprite(new THREE.SpriteMaterial({
        map: getXTexture(), depthTest: false, transparent: true, sizeAttenuation: false,
    }));
    m.position.copy(p);
    m.scale.setScalar(0.052); // ~22px trên màn hình, không đổi theo khoảng cách
    m.renderOrder = 999;
    measureGroup.add(m);
    return m;
}

// ─── ENGINE BẮT ĐIỂM ─────────────────────────────────────────────────────────
// Ma trận thế giới của ĐÚNG instance bị chạm (mesh dùng chung hình học)
function instMatrix(hit) {
    const obj = hit.object;
    const mat = new THREE.Matrix4().copy(obj.matrixWorld);
    if (obj.isInstancedMesh && hit.instanceId != null) {
        const im = new THREE.Matrix4();
        obj.getMatrixAt(hit.instanceId, im);
        mat.multiply(im);
    }
    return mat;
}

// ⊙ Tâm: tâm khung bao của chi tiết bị chạm (chạm bu lông → ra đúng tâm bu lông/lỗ)
function instanceCenter(hit) {
    const geom = hit.object.geometry;
    if (!geom) return null;
    if (!geom.boundingBox) geom.computeBoundingBox();
    return geom.boundingBox.getCenter(new THREE.Vector3()).applyMatrix4(instMatrix(hit));
}

// Bắt theo hình học: quét TOÀN BỘ đỉnh của chi tiết trong bán kính SNAP_PX quanh
// chỗ chạm (bản cũ chỉ xét 3 đỉnh của 1 tam giác trúng tia → gần như không bắt được).
//   'vertex' → đỉnh gần nhất | 'edge' → điểm gần nhất TRÊN cạnh | 'mid' → trung điểm cạnh
function snapGeometry(hit, mode) {
    try {
        const geom = hit.object.geometry;
        const pos = geom && geom.attributes.position;
        if (!pos) return null;
        const mat = instMatrix(hit);
        const inv = mat.clone().invert();
        const localHit = hit.point.clone().applyMatrix4(inv);

        // Đổi bán kính px → mét tại khoảng cách chạm, rồi về hệ cục bộ của hình học
        const cam = world.camera.three;
        const rect = world.renderer.three.domElement.getBoundingClientRect();
        let worldPerPx;
        if (cam.isPerspectiveCamera) {
            const dist = cam.position.distanceTo(hit.point);
            worldPerPx = 2 * dist * Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2) / rect.height;
        } else {
            worldPerPx = (cam.top - cam.bottom) / (cam.zoom || 1) / rect.height;
        }
        const rLocal = SNAP_PX * worldPerPx / (mat.getMaxScaleOnAxis() || 1);
        const r2 = rLocal * rLocal;

        // Quét đỉnh gần điểm chạm (1 lượt tuyến tính — vài chục nghìn đỉnh vẫn tức thì)
        const arr = pos.array, n = pos.count;
        const near = [];
        for (let i = 0; i < n; i++) {
            const dx = arr[3 * i] - localHit.x, dy = arr[3 * i + 1] - localHit.y, dz = arr[3 * i + 2] - localHit.z;
            if (dx * dx + dy * dy + dz * dz < r2) { near.push(i); if (near.length > 6000) break; }
        }
        // luôn kèm 3 đỉnh của tam giác trúng tia (đề phòng vùng quét trống)
        if (hit.face) for (const vi of [hit.face.a, hit.face.b, hit.face.c]) near.push(vi);
        if (!near.length) return null;
        const vAt = (i) => new THREE.Vector3(arr[3 * i], arr[3 * i + 1], arr[3 * i + 2]);

        if (mode === 'vertex') {
            let best = null, bd = Infinity;
            for (const i of near) {
                const v = vAt(i);
                const d2 = v.distanceToSquared(localHit);
                if (d2 < bd) { bd = d2; best = v; }
            }
            return (best && bd < r2 * 2.5) ? best.applyMatrix4(mat) : null;
        }

        // 'edge' / 'mid': xét mọi tam giác chứa ÍT NHẤT 1 đỉnh gần → các cạnh của chúng
        const nearSet = new Set(near);
        const idx = geom.index ? geom.index.array : null;
        const triCount = Math.floor((idx ? idx.length : n) / 3);
        const seen = new Set();
        let best = null, bd = Infinity, bestEA = -1, bestEB = -1;
        const seg = new THREE.Line3();
        const tmp = new THREE.Vector3();
        const consider = (a, b) => {
            const key = a < b ? a + ':' + b : b + ':' + a;
            if (seen.has(key)) return;
            seen.add(key);
            const va = vAt(a), vb = vAt(b);
            if (va.distanceToSquared(vb) < 1e-12) return; // cạnh suy biến
            let cand;
            if (mode === 'mid') cand = va.add(vb).multiplyScalar(0.5);
            else { seg.set(va, vb); cand = seg.closestPointToPoint(localHit, true, tmp).clone(); }
            const d2 = cand.distanceToSquared(localHit);
            if (d2 < bd) { bd = d2; best = cand; bestEA = a; bestEB = b; }
        };
        for (let ti = 0; ti < triCount; ti++) {
            const a = idx ? idx[3 * ti] : 3 * ti, b = idx ? idx[3 * ti + 1] : 3 * ti + 1, c = idx ? idx[3 * ti + 2] : 3 * ti + 2;
            if (nearSet.has(a) || nearSet.has(b) || nearSet.has(c)) { consider(a, b); consider(b, c); consider(c, a); }
        }
        if (best && bd < r2 * 2.5) {
            if (mode === 'edge' && bestEA >= 0) lastSnapEdge = [vAt(bestEA).applyMatrix4(mat), vAt(bestEB).applyMatrix4(mat)];
            return best.applyMatrix4(mat);
        }
        return null;
    } catch (e) { console.warn('snap:', e); return null; }
}

// Bắt CẠNH (giao tuyến 2 mặt phẳng): trả về điểm bắt + 2 đầu mút cạnh (hệ thế giới)
function snapEdge(hit) {
    lastSnapEdge = null;
    const p = snapGeometry(hit, 'edge');
    if (!p || !lastSnapEdge) return null;
    return { p, a: lastSnapEdge[0], b: lastSnapEdge[1] };
}

function applySnap(hit) {
    if (snapMode === 'free') return hit.point.clone();
    if (snapMode === 'center') return instanceCenter(hit) || hit.point.clone();
    return snapGeometry(hit, snapMode) || hit.point.clone();
}

// Nút chọn kiểu bắt điểm
for (const chip of document.querySelectorAll('.snap-chip[data-snap]')) {
    chip.onclick = () => {
        snapMode = chip.dataset.snap;
        for (const c of document.querySelectorAll('.snap-chip[data-snap]')) c.classList.toggle('on', c === chip);
        if (navigator.vibrate) try { navigator.vibrate(10); } catch (e) {}
    };
}

// Tọa độ theo hệ IFC gốc của mô hình: nghịch đảo ma trận quy chiếu (coordinationMatrix)
// rồi đổi trục three.js (Y lên) về IFC (Z lên): X=x, Y=−z, Z=y.
function ifcCoords(p) {
    const q = p.clone();
    try { q.applyMatrix4(new THREE.Matrix4().copy(currentModel.coordinationMatrix).invert()); } catch (e) {}
    return { x: q.x, y: -q.z, z: q.y };
}
const fmtM = (v) => (Math.round(v * 1000) / 1000).toLocaleString(INTL_LOC[LANG] || 'en', { minimumFractionDigits: 3 });
function showCoords(p, pPrev) {
    const c = ifcCoords(p);
    const au = UNIT.len === 'auto';
    let html = au ? `X ${fmtM(c.x)} · Y ${fmtM(c.y)} · Z ${fmtM(c.z)} m` : `X ${fLen(c.x)} · Y ${fLen(c.y)} · Z ${fLen(c.z)}`;
    if (pPrev) {
        const a = ifcCoords(pPrev);
        html += au ? `<span style="color:#fbbf24;">ΔX ${fmtM(c.x - a.x)} · ΔY ${fmtM(c.y - a.y)} · ΔZ ${fmtM(c.z - a.z)}</span>`
            : `<span style="color:#fbbf24;">ΔX ${fLen(c.x - a.x)} · ΔY ${fLen(c.y - a.y)} · ΔZ ${fLen(c.z - a.z)}</span>`;
    }
    const bar = $('coord-bar');
    bar.innerHTML = '<span>' + html.replace('<span', '</span><span') + '</span>';
    bar.classList.add('show');
}

// ═══ ĐO TÂM BU LÔNG (🔩) ═════════════════════════════════════════════════════
// Nguyên lý: bu lông/đai ốc/vòng đệm là khối TRÒN XOAY quanh trục. Lấy toàn bộ đỉnh
// của chi tiết bị chạm, phân tích trục chính (PCA): 2 phương hướng kính có phương sai
// BẰNG NHAU, phương trục thì khác hẳn → trục = vectơ riêng có trị riêng tách biệt nhất.
// Khoảng cách vuông góc giữa 2 trục bu lông song song = ĐÚNG khoảng cách tâm lỗ ↔ tâm lỗ
// trên mặt bích (không phụ thuộc chạm vào đầu, thân hay đai ốc).
let pendingAxis = null; // { c: tâm, d: phương trục, line: đường trục đã vẽ }

// Trị riêng + vectơ riêng của ma trận đối xứng 3×3 (phép quay Jacobi — ~10 vòng là hội tụ)
function eigenSym3(A) {
    const a = [[A[0][0], A[0][1], A[0][2]], [A[1][0], A[1][1], A[1][2]], [A[2][0], A[2][1], A[2][2]]];
    let V = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    for (let sweep = 0; sweep < 24; sweep++) {
        let off = Math.abs(a[0][1]) + Math.abs(a[0][2]) + Math.abs(a[1][2]);
        if (off < 1e-14) break;
        for (const [p, q] of [[0, 1], [0, 2], [1, 2]]) {
            if (Math.abs(a[p][q]) < 1e-15) continue;
            const theta = (a[q][q] - a[p][p]) / (2 * a[p][q]);
            const tt = Math.sign(theta) / (Math.abs(theta) + Math.sqrt(theta * theta + 1));
            const c = 1 / Math.sqrt(tt * tt + 1), s2 = tt * c;
            for (let k = 0; k < 3; k++) {
                const akp = a[k][p], akq = a[k][q];
                a[k][p] = c * akp - s2 * akq; a[k][q] = s2 * akp + c * akq;
            }
            for (let k = 0; k < 3; k++) {
                const apk = a[p][k], aqk = a[q][k];
                a[p][k] = c * apk - s2 * aqk; a[q][k] = s2 * apk + c * aqk;
                const vkp = V[k][p], vkq = V[k][q];
                V[k][p] = c * vkp - s2 * vkq; V[k][q] = s2 * vkp + c * vkq;
            }
        }
    }
    return { vals: [a[0][0], a[1][1], a[2][2]], vecs: V }; // vecs[k][i] = thành phần k của vectơ riêng i
}

// Tìm trục hình trụ của chi tiết bị chạm. Trả về { c, d } (hệ thế giới) hoặc null nếu không "tròn xoay".
function boltAxis(hit) {
    try {
        if (!hit || !hit.object?.geometry?.attributes?.position) return null;
        const pos = hit.object.geometry.attributes.position, arr = pos.array, n = pos.count;
        if (n < 12) return null;
        const step = Math.max(1, Math.floor(n / 4000)); // lấy mẫu tối đa ~4000 đỉnh cho nhẹ
        let cx = 0, cy = 0, cz = 0, m = 0;
        for (let i = 0; i < n; i += step) { cx += arr[3 * i]; cy += arr[3 * i + 1]; cz += arr[3 * i + 2]; m++; }
        cx /= m; cy /= m; cz /= m;
        const C = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
        for (let i = 0; i < n; i += step) {
            const x = arr[3 * i] - cx, y = arr[3 * i + 1] - cy, z = arr[3 * i + 2] - cz;
            C[0][0] += x * x; C[0][1] += x * y; C[0][2] += x * z;
            C[1][1] += y * y; C[1][2] += y * z; C[2][2] += z * z;
        }
        C[1][0] = C[0][1]; C[2][0] = C[0][2]; C[2][1] = C[1][2];
        const { vals, vecs } = eigenSym3(C);
        // Trục = trị riêng TÁCH BIỆT nhất; 2 trị còn lại (hướng kính) phải xấp xỉ nhau
        let axis = -1, bestSep = -1;
        for (let i = 0; i < 3; i++) {
            const [o1, o2] = [vals[(i + 1) % 3], vals[(i + 2) % 3]];
            const pairClose = Math.abs(o1 - o2) / (Math.max(o1, o2) + 1e-20); // 2 hướng kính lệch nhau bao nhiêu
            const sep = Math.abs(vals[i] - (o1 + o2) / 2) / (Math.max(...vals) + 1e-20);
            if (pairClose < 0.30 && sep > bestSep) { bestSep = sep; axis = i; }
        }
        if (axis < 0 || bestSep < 0.05) return null; // không tròn xoay (bản mã, dầm...) → từ chối
        const dL = new THREE.Vector3(vecs[0][axis], vecs[1][axis], vecs[2][axis]).normalize();
        // Đưa sang hệ thế giới
        const mat = instMatrix(hit);
        const c = new THREE.Vector3(cx, cy, cz).applyMatrix4(mat);
        const nm = new THREE.Matrix3().getNormalMatrix(mat);
        const d = dL.applyMatrix3(nm).normalize();
        // Nửa chiều dài chi tiết dọc trục (vẽ đường trục cho đẹp)
        if (!hit.object.geometry.boundingSphere) hit.object.geometry.computeBoundingSphere();
        const half = (hit.object.geometry.boundingSphere?.radius || 0.05) * (mat.getMaxScaleOnAxis() || 1);
        return { c, d, half };
    } catch (e) { console.warn('boltAxis:', e); return null; }
}

// Vẽ đường trục bu lông (xanh lơ, xuyên thấu) — dài hơn thân bu lông 60% mỗi phía
function boltAxisLine(ax) {
    const L = ax.half * 1.6 + 0.02;
    const g = new THREE.BufferGeometry().setFromPoints([
        ax.c.clone().sub(ax.d.clone().multiplyScalar(L)),
        ax.c.clone().add(ax.d.clone().multiplyScalar(L)),
    ]);
    const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0x38bdf8, depthTest: false, transparent: true, opacity: 0.95 }));
    l.renderOrder = 997;
    measureGroup.add(l);
    return l;
}

// Gợi ý theo kiểu đo + bước hiện tại (điểm 1 đã chọn hay chưa)
function refreshMeasureHint() {
    let k = 'measureHint2';
    if (measureType === 'pl') k = pendingPt ? 'hintPL2' : 'hintPL';
    else if (measureType === 'pf') k = pendingPt ? 'hintPF2' : 'hintPF';
    else if (measureType === 'bc') k = pendingPt ? 'hintBC2' : 'hintBC';
    if (measureType === 'ang') { // v3.11
        const n = angPts.length;
        $('measure-hint').textContent = LANG === 'vi' ? ['∠ Chạm điểm thứ nhất (đầu cạnh 1)', '∠ Chạm ĐỈNH của góc', '∠ Chạm điểm thứ ba (đầu cạnh 2)'][n] : ['∠ Tap the first point (end of side 1)', '∠ Tap the VERTEX of the angle', '∠ Tap the third point (end of side 2)'][n];
        return;
    }
    $('measure-hint').textContent = t(k);
}

// Hoàn tất 1 phép đo từ pendingPt → p2 (đường + nhãn khoảng cách); extras = hình phụ trợ đã nằm trong measureGroup
function finishMeasure(p2, extras) {
    const a = pendingPt; pendingPt = null;
    showCoords(p2, a.p);
    const m2 = markerAt(p2);
    const lineGeom = new THREE.BufferGeometry().setFromPoints([a.p, p2]);
    const line = new THREE.Line(lineGeom, new THREE.LineBasicMaterial({ color: 0xf59e0b, depthTest: false }));
    line.renderOrder = 998;
    measureGroup.add(line);
    const el = document.createElement('div');
    el.className = 'measure-label';
    const mm = a.p.distanceTo(p2) * 1000;
    el.innerHTML = fLenHtml(mm / 1000);
    document.body.appendChild(el);
    const label = { el, p1: a.p.clone(), p2: p2.clone(), len: mm / 1000 };
    measureLabels.push(label);
    measurements.push({ m1: a.marker, m2, line, label, extras: extras || [] });
    measureLog.push({ no: measureLog.length + 1, mm, kind: measureType }); // v3.02: nhật ký phép đo để xuất bảng
    refreshMeasureHint();
}

// Đường kéo dài của cạnh (xanh dương) — phủ hết cạnh + chân vuông góc, dư 15% mỗi đầu
function edgeExtLine(a, b, foot) {
    const dir = b.clone().sub(a); const len = dir.length() || 1; dir.normalize();
    const tf = dir.dot(foot.clone().sub(a));
    const lo = Math.min(0, tf) - len * 0.15, hi = Math.max(len, tf) + len * 0.15;
    const g = new THREE.BufferGeometry().setFromPoints([
        a.clone().add(dir.clone().multiplyScalar(lo)), a.clone().add(dir.clone().multiplyScalar(hi)),
    ]);
    const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0x38bdf8, depthTest: false, transparent: true, opacity: 0.9 }));
    l.renderOrder = 997;
    measureGroup.add(l);
    return l;
}

// Ô vuông nhỏ tại chân vuông góc trên mặt phẳng (thể hiện mặt được đo tới)
function footQuad(center, n, refDist) {
    const s = Math.min(0.3, Math.max(0.03, Math.abs(refDist) * 0.15));
    const u = Math.abs(n.x) > 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
    const x = u.clone().cross(n).normalize().multiplyScalar(s);
    const y = n.clone().cross(x).normalize().multiplyScalar(s);
    const g = new THREE.BufferGeometry().setFromPoints([
        center.clone().add(x).add(y), center.clone().sub(x).add(y),
        center.clone().sub(x).sub(y), center.clone().add(x).sub(y),
    ]);
    const l = new THREE.LineLoop(g, new THREE.LineBasicMaterial({ color: 0x38bdf8, depthTest: false }));
    l.renderOrder = 997;
    measureGroup.add(l);
    return l;
}

async function addMeasurePoint() {
    if (!currentModel) return;
    const hit = caster.castRay();
    if (!hit) { toast(t('missModel')); return; }
    if (navigator.vibrate) try { navigator.vibrate(18); } catch (e) {}
    if (measureType === 'ang') { angleTap(applySnap(hit)); return; } // v3.11: đo góc 3 điểm

    // ── Điểm THỨ NHẤT ──
    if (!pendingPt) {
        if (measureType === 'bc') {
            // 🔩 Bu lông thứ nhất: tìm trục, neo điểm = hình chiếu chỗ chạm lên trục
            const ax = boltAxis(hit);
            if (!ax) { toast(t('noBolt')); return; }
            const anchor = ax.c.clone().add(ax.d.clone().multiplyScalar(ax.d.dot(hit.point.clone().sub(ax.c))));
            pendingAxis = { ...ax, line: boltAxisLine(ax) };
            pendingPt = { p: anchor, marker: markerAt(anchor) };
            showCoords(anchor, null);
            refreshMeasureHint();
            return;
        }
        const p = applySnap(hit);
        pendingPt = { p, marker: markerAt(p) };
        showCoords(p, null);
        if (measureType === 'pf') { facePick = 'measure'; clearFaceHL(); } // bước 2: chuyển sang chọn MẶT
        refreshMeasureHint();
        return;
    }

    // ── Bước thứ hai ──
    if (measureType === 'bc') {
        // 🔩 Bu lông thứ hai: điểm đo = chân vuông góc từ tâm 1 xuống trục 2
        // (2 trục song song → khoảng cách này ≡ khoảng cách tâm lỗ ↔ tâm lỗ trên mặt bích)
        const ax2 = boltAxis(hit);
        if (!ax2) { toast(t('noBolt')); return; }
        const p2 = ax2.c.clone().add(ax2.d.clone().multiplyScalar(ax2.d.dot(pendingPt.p.clone().sub(ax2.c))));
        const line2 = boltAxisLine(ax2);
        const extras = [line2];
        if (pendingAxis) { extras.push(pendingAxis.line); pendingAxis = null; }
        finishMeasure(p2, extras);
        return;
    }
    if (measureType === 'pl') {
        // Điểm → CẠNH: bắt cạnh (giao tuyến 2 mặt), đo vuông góc tới ĐƯỜNG THẲNG chứa cạnh
        const edge = snapEdge(hit);
        if (!edge) { toast(t('noEdge')); return; }
        const dir = edge.b.clone().sub(edge.a).normalize();
        const foot = edge.a.clone().add(dir.clone().multiplyScalar(dir.dot(pendingPt.p.clone().sub(edge.a))));
        const ext = edgeExtLine(edge.a, edge.b, foot);
        finishMeasure(foot, [ext]);
        return;
    }
    // measureType === 'pp' — đo 2 điểm như cũ
    const p = applySnap(hit);
    finishMeasure(p);
}

// v3.11: ĐO GÓC 3 điểm — A, đỉnh B, C → góc ABC
let angPts = []; // [{p, marker}]
function angReset() { for (const a of angPts) { measureGroup.remove(a.marker); a.marker.material?.dispose(); } angPts = []; }
function angleTap(p) {
    angPts.push({ p, marker: markerAt(p) });
    showCoords(p, angPts.length > 1 ? angPts[angPts.length - 2].p : null);
    if (angPts.length < 3) { refreshMeasureHint(); return; }
    const [A, B, C] = angPts; angPts = [];
    const u = A.p.clone().sub(B.p), v = C.p.clone().sub(B.p);
    if (u.length() < 1e-6 || v.length() < 1e-6) { for (const a of [A, B, C]) { measureGroup.remove(a.marker); a.marker.material?.dispose(); } toast(LANG === 'vi' ? 'Ba điểm trùng nhau — đo lại.' : 'Points coincide — try again.'); refreshMeasureHint(); return; }
    const deg = THREE.MathUtils.radToDeg(u.angleTo(v));
    const mk = (a, b) => { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([a, b]), new THREE.LineBasicMaterial({ color: 0x22d3ee, depthTest: false })); l.renderOrder = 998; measureGroup.add(l); return l; };
    const l1 = mk(B.p, A.p), l2 = mk(B.p, C.p);
    const el = document.createElement('div'); el.className = 'measure-label'; el.textContent = '∠ ' + deg.toFixed(1) + '°';
    document.body.appendChild(el);
    const label = { el, p1: B.p.clone(), p2: B.p.clone() };
    measureLabels.push(label);
    measurements.push({ m1: A.marker, m2: B.marker, line: l1, label, extras: [l2, C.marker] });
    measureLog.push({ no: measureLog.length + 1, mm: 0, deg, kind: 'ang' });
    refreshMeasureHint();
}

// ↩️ Hoàn tác: bỏ điểm đang chờ trước, không thì bỏ phép đo gần nhất
function undoMeasure() {
    if (angPts.length) { const a = angPts.pop(); measureGroup.remove(a.marker); a.marker.material?.dispose(); refreshMeasureHint(); return; } // v3.11
    if (pendingPt) {
        measureGroup.remove(pendingPt.marker);
        pendingPt.marker.material?.dispose();
        pendingPt = null;
        if (pendingAxis) { // đang chờ bu lông thứ hai → xóa đường trục 1
            measureGroup.remove(pendingAxis.line);
            pendingAxis.line.geometry.dispose(); pendingAxis.line.material.dispose();
            pendingAxis = null;
        }
        if (facePick === 'measure') { facePick = null; clearFaceHL(); } // đang chờ chọn mặt → hủy luôn
        $('coord-bar').classList.remove('show');
        refreshMeasureHint();
        return;
    }
    const m = measurements.pop();
    if (!m) return;
    measureLog.pop();
    for (const o of [m.m1, m.m2, m.line, ...(m.extras || [])]) {
        measureGroup.remove(o);
        o.geometry?.dispose(); o.material?.dispose();
    }
    m.label.el.remove();
    const i = measureLabels.indexOf(m.label);
    if (i >= 0) measureLabels.splice(i, 1);
    $('coord-bar').classList.remove('show');
}
$('snap-undo').onclick = undoMeasure;
$('snap-clear').onclick = () => clearAllMeasurements();

function clearAllMeasurements() {
    pendingPt = null;
    measurements.length = 0;
    while (measureGroup.children.length) {
        const c = measureGroup.children.pop();
        c.geometry?.dispose(); c.material?.dispose();
        measureGroup.remove(c);
    }
    for (const l of measureLabels) l.el.remove();
    measureLabels.length = 0;
    $('coord-bar').classList.remove('show');
}

$('btn-measure').onclick = () => {
    measureMode = !measureMode;
    $('btn-measure').classList.toggle('on', measureMode);
    $('measure-hint').classList.toggle('show', measureMode);
    $('snap-bar').classList.toggle('show', measureMode);
    $('mode-bar').classList.toggle('show', measureMode);
    $('u-quick').classList.toggle('show', measureMode); unitSyncUi();
    document.body.classList.toggle('meas', measureMode); // v3.15: đang đo → ẩn thanh chọn cấu kiện (cùng nằm ở đáy)
    if (!measureMode) {
        clearAllMeasurements();
        pendingAxis = null; // đường trục đã nằm trong measureGroup — clearAll dọn sạch
        if (facePick === 'measure') facePick = null;
        clearFaceHL();
        $('coord-bar').classList.remove('show');
    } else { clearSelection(); refreshMeasureHint(); }
};

// Chọn KIỂU ĐO: 2 điểm / điểm–cạnh / điểm–mặt phẳng
for (const chip of document.querySelectorAll('#mode-bar .snap-chip[data-mmode]')) {
    chip.onclick = () => {
        measureType = chip.dataset.mmode;
        angReset(); // v3.11
        for (const c of document.querySelectorAll('#mode-bar .snap-chip[data-mmode]')) c.classList.toggle('on', c === chip);
        // đổi kiểu giữa chừng → bỏ điểm đang chờ + thoát chế độ chọn mặt (nếu có)
        if (pendingPt) { measureGroup.remove(pendingPt.marker); pendingPt.marker.material?.dispose(); pendingPt = null; }
        if (pendingAxis) { measureGroup.remove(pendingAxis.line); pendingAxis.line.geometry.dispose(); pendingAxis.line.material.dispose(); pendingAxis = null; }
        if (facePick === 'measure') facePick = null;
        clearFaceHL();
        $('coord-bar').classList.remove('show');
        refreshMeasureHint();
        if (navigator.vibrate) try { navigator.vibrate(10); } catch (e) {}
    };
}

// Cập nhật vị trí nhãn đo theo mỗi khung hình
function updateLabels() {
    if (measureLabels.length) {
        const cam = world.camera.three;
        const rect = world.renderer.three.domElement.getBoundingClientRect();
        for (const l of measureLabels) {
            const mid = l.p1.clone().lerp(l.p2, 0.5).project(cam);
            const vis = mid.z < 1;
            l.el.style.display = vis ? '' : 'none';
            if (vis) {
                l.el.style.left = ((mid.x + 1) / 2 * rect.width) + 'px';
                l.el.style.top = ((1 - mid.y) / 2 * rect.height) + 'px';
            }
        }
    }
    requestAnimationFrame(updateLabels);
}
requestAnimationFrame(updateLabels);

// ═══ CHỌN MẶT PHẲNG (rê để tô sáng, chạm để chốt) ═══════════════════════════
// Dùng chung cho 2 việc: đo điểm–mặt (facePick='measure') và đặt mặt cắt (facePick='section').
let facePick = null;      // null | 'measure' | 'section'
let faceHL = null;        // mesh tô sáng mặt đang rê tới
let hoverPlane = null;    // {n: pháp tuyến thế giới, p: điểm trên mặt} của mặt đang tô sáng
let lastFaceHit = null;   // hit gần nhất khi rê (để dựng lại vùng tô khi chốt)
const faceMat = new THREE.MeshBasicMaterial({
    color: 0xf59e0b, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthTest: false,
});

function clearFaceHL() {
    if (faceHL) { world.scene.three.remove(faceHL); faceHL.geometry.dispose(); faceHL = null; }
    hoverPlane = null; lastFaceHit = null;
}

// Mặt phẳng (hệ thế giới) của tam giác bị chạm
function faceWorldPlane(hit) {
    if (!hit || !hit.face) return null;
    const nm = new THREE.Matrix3().getNormalMatrix(instMatrix(hit));
    return { n: hit.face.normal.clone().applyMatrix3(nm).normalize(), p: hit.point.clone() };
}

// Gom MỌI tam giác đồng phẳng (cùng pháp tuyến + cùng mặt) trong hình học của chi tiết
// bị chạm → mesh tô sáng. Quét tuyến tính 1 lượt, dung sai 0,6mm để không "ăn" sang
// bản mã/mặt bích song song cách vài mm.
function buildFacePatch(hit) {
    try {
        if (!hit || !hit.face) return null;
        const geom = hit.object.geometry, pos = geom.attributes.position;
        if (!pos) return null;
        const idx = geom.index ? geom.index.array : null;
        const triCount = Math.floor((idx ? idx.length : pos.count) / 3);
        const mat = instMatrix(hit);
        const inv = mat.clone().invert();
        const nL = hit.face.normal; // pháp tuyến hệ CỤC BỘ (three.js trả sẵn)
        const pL = hit.point.clone().applyMatrix4(inv);
        const d = -nL.dot(pL);
        const tol = 6e-4 / (mat.getMaxScaleOnAxis() || 1); // ~0,6mm
        const arr = pos.array;
        const va = new THREE.Vector3(), vb = new THREE.Vector3(), vc = new THREE.Vector3();
        const e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), nn = new THREE.Vector3();
        const out = [];
        for (let ti = 0; ti < triCount; ti++) {
            const a = idx ? idx[3 * ti] : 3 * ti, b = idx ? idx[3 * ti + 1] : 3 * ti + 1, c = idx ? idx[3 * ti + 2] : 3 * ti + 2;
            va.set(arr[3 * a], arr[3 * a + 1], arr[3 * a + 2]);
            if (Math.abs(nL.dot(va) + d) > tol) continue;       // đỉnh 1 lệch mặt → loại sớm
            vb.set(arr[3 * b], arr[3 * b + 1], arr[3 * b + 2]);
            vc.set(arr[3 * c], arr[3 * c + 1], arr[3 * c + 2]);
            if (Math.abs(nL.dot(vb) + d) > tol || Math.abs(nL.dot(vc) + d) > tol) continue;
            nn.copy(e1.copy(vb).sub(va).cross(e2.copy(vc).sub(va)));
            if (nn.lengthSq() < 1e-16) continue;
            if (nn.normalize().dot(nL) < 0.999) continue;       // cùng hướng pháp tuyến
            out.push(va.x, va.y, va.z, vb.x, vb.y, vb.z, vc.x, vc.y, vc.z);
            if (out.length > 9 * 25000) break;                  // chốt an toàn bộ nhớ
        }
        if (!out.length) return null;
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(out, 3));
        g.applyMatrix4(mat);
        const m = new THREE.Mesh(g, faceMat);
        m.renderOrder = 996;
        return m;
    } catch (e) { console.warn('facePatch:', e); return null; }
}

// Rê tay/chuột trong chế độ chọn mặt → tự bắt & tô sáng mặt dưới con trỏ
let hoverStamp = 0, inHover = false;
container.addEventListener('pointermove', (e) => {
    if (!facePick || inHover) return;
    const now = performance.now();
    if (now - hoverStamp < 90) return; // tiết chế: bắn tia + quét tam giác ~11 lần/giây là đủ mượt
    hoverStamp = now;
    inHover = true;
    try {
        syncPointer(e);
        const hit = caster.castRay();
        clearFaceHL();
        if (hit && hit.face) {
            lastFaceHit = hit;
            hoverPlane = faceWorldPlane(hit);
            const patch = buildFacePatch(hit);
            if (patch) { faceHL = patch; world.scene.three.add(patch); }
        }
    } catch (err) { console.warn('hover:', err); }
    finally { inHover = false; }
}, true);

// Chạm để CHỐT mặt: kết thúc phép đo điểm–mặt hoặc đặt mặt phẳng cắt
async function pickFaceTap() {
    const hit = caster.castRay();
    const useHit = (hit && hit.face) ? hit : lastFaceHit;
    const plane = (hit && hit.face) ? faceWorldPlane(hit) : hoverPlane;
    if (!plane) { toast(t('noFace')); return; }
    if (navigator.vibrate) try { navigator.vibrate(18); } catch (e) {}

    if (facePick === 'section') {
        facePick = null;
        clearFaceHL();
        $('sec-pick').classList.remove('on');
        setSectionFromPlane(plane);
        return;
    }
    // facePick === 'measure': khoảng cách VUÔNG GÓC từ điểm 1 tới mặt phẳng
    if (!pendingPt) { facePick = null; clearFaceHL(); return; }
    const dist = plane.n.dot(pendingPt.p.clone().sub(plane.p));
    const foot = pendingPt.p.clone().sub(plane.n.clone().multiplyScalar(dist));
    const extras = [footQuad(foot, plane.n, dist)];
    const patch = useHit ? buildFacePatch(useHit) : null;
    if (patch) { // giữ lại vùng tô mặt (mờ hơn) trong kết quả đo
        patch.material = faceMat.clone();
        patch.material.opacity = 0.18;
        measureGroup.add(patch);
        extras.push(patch);
    }
    facePick = null;
    clearFaceHL();
    finishMeasure(foot, extras);
}

// ═══ MẶT CẮT (clipping toàn cục — ngang theo cao độ HOẶC theo mặt phẳng tự chọn) ═══
const sectionPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
const sectionNormal = new THREE.Vector3(0, -1, 0); // (0,-1,0) = cắt ngang, giữ phần dưới
function toggleSection(on) {
    sectionOn = on;
    $('btn-section').classList.toggle('on', on);
    $('section-ui').classList.toggle('show', on);
    applyClipPlanes(); // v3.11: mặt cắt + hộp cắt dùng chung danh sách mặt phẳng
    if (on) applySection($('section-slider').value);
    else if (facePick === 'section') { facePick = null; clearFaceHL(); $('sec-pick').classList.remove('on'); }
}
function applySection(v1000) {
    const t = v1000 / 1000;
    // Dùng activeBox(): khi đang CÔ LẬP một cụm, thanh trượt quét đúng dải của cụm đó.
    // Tổng quát cho mọi pháp tuyến: chiếu 8 góc khung bao lên pháp tuyến → [dmin, dmax],
    // thanh trượt quét mặt cắt dọc theo pháp tuyến trong dải đó (t=1 → hiện toàn bộ).
    const b = activeBox();
    let dmin = Infinity, dmax = -Infinity;
    const c = new THREE.Vector3();
    for (let i = 0; i < 8; i++) {
        c.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z);
        const dd = sectionNormal.dot(c);
        if (dd < dmin) dmin = dd;
        if (dd > dmax) dmax = dd;
    }
    sectionPlane.normal.copy(sectionNormal);
    sectionPlane.constant = -dmax + t * (dmax - dmin) + 0.001; // giữ phần có n·p + c ≥ 0
    $('section-val').textContent = Math.round(t * 100) + '%';
}
// Đặt mặt cắt theo mặt vừa chạm: pháp tuyến = −pháp tuyến mặt (giữ lại phần thân
// chi tiết phía sau mặt), vị trí ban đầu đặt ĐÚNG tại mặt đã chọn.
function setSectionFromPlane(plane) {
    sectionNormal.copy(plane.n).negate();
    if (!sectionOn) toggleSection(true);
    const b = activeBox();
    let dmin = Infinity, dmax = -Infinity;
    const c = new THREE.Vector3();
    for (let i = 0; i < 8; i++) {
        c.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z);
        const dd = sectionNormal.dot(c);
        if (dd < dmin) dmin = dd;
        if (dd > dmax) dmax = dd;
    }
    const d0 = sectionNormal.dot(plane.p);
    const tv = (dmax - dmin) > 1e-9 ? (dmax - d0) / (dmax - dmin) : 1;
    $('section-slider').value = Math.round(Math.min(1, Math.max(0, tv)) * 1000);
    applySection($('section-slider').value);
    toast(t('secSet'));
}
$('btn-section').onclick = () => {
    if (!currentModel) return;
    toggleSection(!sectionOn);
};
$('section-slider').addEventListener('input', (e) => applySection(e.target.value));
// ⬚ Chọn mặt cắt: bật/tắt chế độ rê-chọn mặt trên mô hình
$('sec-pick').onclick = () => {
    if (!currentModel) return;
    if (facePick === 'section') { facePick = null; clearFaceHL(); $('sec-pick').classList.remove('on'); return; }
    facePick = 'section';
    $('sec-pick').classList.add('on');
    clearFaceHL();
    toast(t('hintSecPick'), 3500);
};
// ⇅ Đảo phía giữ lại (giữ nguyên vị trí mặt cắt: t' = 1 − t)
$('sec-flip').onclick = () => {
    sectionNormal.negate();
    $('section-slider').value = 1000 - (parseInt($('section-slider').value, 10) || 0);
    applySection($('section-slider').value);
};
// ↕ Trở về mặt cắt ngang theo cao độ
$('sec-horiz').onclick = () => {
    sectionNormal.set(0, -1, 0);
    applySection($('section-slider').value);
};

// ═══ MỞ FILE: nút & input ═══════════════════════════════════════════════════
$('file-btn-container').onclick = () => $('file-input').click();
$('file-input').onchange = (e) => {
    const f = e.target.files[0];
    if (f) loadIfcFile(f);
    e.target.value = '';
};

// ═══ KHỐI QUÉT FILE (giữ nguyên từ v1 — cầu nối AndroidIFC + PC + fallback) ═══
// ═══ QUÉT FILE IFC ═══════════════════════════════════════════════════════
// 3 tầng tự chọn theo môi trường:
//   1) Android WebView wrapper: cầu nối native window.AndroidIFC quét toàn bộ máy
//   2) Chrome/Edge PC: chọn 1 thư mục → quét đệ quy file .ifc bên trong
//   3) Trình duyệt mobile thường: chọn nhiều file .ifc một lần
let scannedFiles = []; // {name, size, source: 'file'|'handle'|'native', file?|handle?|uri?}
const flPanel = document.getElementById('file-list-panel');
const flBackdrop = document.getElementById('flp-backdrop');

function formatBytes(b) {
    if (!b && b !== 0) return '';
    if (b < 1024) return b + ' B';
    if (b < 1048576) return (b/1024).toFixed(0) + ' KB';
    if (b < 1073741824) return (b/1048576).toFixed(1) + ' MB';
    return (b/1073741824).toFixed(2) + ' GB';
}

async function scanIFC() {
    // Mở bảng NGAY với trạng thái đang quét → người dùng có phản hồi tức thì
    scannedFiles = [];
    flPanel.classList.add('show'); flBackdrop.classList.add('show');
    document.getElementById('flp-count').textContent = '';
    document.getElementById('flp-hint').textContent = '';
    document.getElementById('file-list').innerHTML = '<div class="flp-empty">⏳ Đang quét bộ nhớ điện thoại...</div>';
    await new Promise(r => setTimeout(r, 60)); // cho UI kịp vẽ trước khi gọi quét (gọi đồng bộ, có thể mất vài giây)

    // ── Tầng 1: cầu nối Android WebView (quét thật bộ nhớ điện thoại) ──
    if (window.AndroidIFC && typeof AndroidIFC.scanIfcFiles === 'function') {
        try {
            const parsed = JSON.parse(AndroidIFC.scanIfcFiles() || '[]');
            if (parsed && parsed.needPermission) { renderNeedPermission(); return; }
            scannedFiles = (Array.isArray(parsed) ? parsed : []).map(f => ({ name: f.name, size: f.size, source: 'native', uri: f.uri }));
            showFileList('Quét từ bộ nhớ điện thoại');
            return;
        } catch (err) { console.warn('AndroidIFC.scanIfcFiles lỗi:', err); }
    }
    closeFileList(); // các tầng dưới dùng hộp thoại chọn của hệ thống
    // ── Tầng 2: PC Chrome/Edge — chọn thư mục rồi quét đệ quy ──
    if (window.showDirectoryPicker) {
        try {
            const dir = await window.showDirectoryPicker();
            scannedFiles = [];
            await collectIfcFromDir(dir, '');
            showFileList('Quét trong thư mục: ' + dir.name);
            return;
        } catch (err) {
            if (err && err.name === 'AbortError') return; // người dùng bấm Hủy
            console.warn('showDirectoryPicker lỗi:', err);
        }
    }
    // ── Tầng 2.5: PC khác (Firefox...) — chọn thư mục qua input webkitdirectory ──
    const dirInput = document.getElementById('dir-input');
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    if (!isTouch && 'webkitdirectory' in dirInput) { dirInput.click(); return; }

    // ── Tầng 3: fallback — chọn nhiều file .ifc một lần ──
    document.getElementById('multi-input').click();
}

// Android 11+: hiện hướng dẫn cấp quyền với nút bấm rõ ràng
function renderNeedPermission() {
    document.getElementById('flp-count').textContent = '';
    document.getElementById('flp-hint').textContent = 'Chỉ cần cấp quyền một lần duy nhất';
    const list = document.getElementById('file-list');
    list.innerHTML = '';
    const wrap = document.createElement('div');
    wrap.className = 'flp-empty';
    wrap.innerHTML = 'Để quét file trên máy, hãy cấp quyền<br><b>\u201CCho phép truy cập tất cả tệp\u201D</b> cho IFC Viewer.<br><br>';
    const btn = document.createElement('button');
    btn.className = 'welcome-btn primary';
    btn.textContent = '🔓 Mở Cài đặt cấp quyền';
    btn.onclick = () => {
        try { AndroidIFC.openPermissionSettings(); } catch (e) {}
        const tip = document.createElement('div');
        tip.style.cssText = 'margin-top:10px; font-size:11px; color:#64748b;';
        tip.textContent = 'Bật quyền xong, quay lại đây và bấm nút 🔄 để quét.';
        wrap.appendChild(tip);
    };
    wrap.appendChild(btn);
    list.appendChild(wrap);
}

document.getElementById('dir-input').onchange = (e) => {
    const files = Array.from(e.target.files).filter(f => M3.KNOWN_EXT.test(f.name));
    scannedFiles = files.map(f => ({ name: f.webkitRelativePath || f.name, size: f.size, source: 'file', file: f }));
    showFileList('Quét trong thư mục đã chọn');
    e.target.value = '';
};

async function collectIfcFromDir(dirHandle, path) {
    for await (const entry of dirHandle.values()) {
        if (entry.kind === 'file' && M3.KNOWN_EXT.test(entry.name)) {
            try {
                const f = await entry.getFile();
                scannedFiles.push({ name: (path ? path + '/' : '') + entry.name, size: f.size, source: 'handle', handle: entry });
            } catch (e) {}
        } else if (entry.kind === 'directory') {
            try { await collectIfcFromDir(entry, (path ? path + '/' : '') + entry.name); } catch (e) {}
        }
    }
}

document.getElementById('multi-input').onchange = (e) => {
    const all = Array.from(e.target.files);
    const files = all.filter(f => M3.KNOWN_EXT.test(f.name));
    if (!files.length) {
        if (all.length) alert('File đã chọn không phải mô hình 3D (.ifc, .ifclite, .ifczip, .glb, .gltf, .stl, .obj, .step, .stp, .fbx)');
        e.target.value = '';
        return;
    }
    if (files.length === 1) { loadIfcFile(files[0]); e.target.value = ''; return; } // chỉ 1 file → mở luôn
    scannedFiles = files.map(f => ({ name: f.name, size: f.size, source: 'file', file: f }));
    showFileList('Các file đã chọn — chạm để mở');
    e.target.value = '';
};

function showFileList(hint) {
    const list = document.getElementById('file-list');
    document.getElementById('flp-count').textContent = scannedFiles.length ? `(${scannedFiles.length})` : '';
    document.getElementById('flp-hint').textContent = hint || '';
    if (!scannedFiles.length) {
        list.innerHTML = '<div class="flp-empty">Không tìm thấy file .ifc nào.<br>Hãy thử quét lại hoặc chọn thư mục/file khác.</div>';
    } else {
        list.innerHTML = '';
        scannedFiles.forEach((f, i) => {
            const row = document.createElement('div');
            row.className = 'file-item';
            row.innerHTML = `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                <div class="fi-info"><div class="fi-name"></div><div class="fi-meta">${formatBytes(f.size)}</div></div>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#cbd5e1" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>`;
            row.querySelector('.fi-name').textContent = f.name; // textContent → an toàn với tên file lạ
            row.onclick = () => openScannedFile(i);
            list.appendChild(row);
        });
    }
    flPanel.classList.add('show');
    flBackdrop.classList.add('show');
}

function closeFileList() { flPanel.classList.remove('show'); flBackdrop.classList.remove('show'); }

async function openScannedFile(i) {
    const f = scannedFiles[i];
    if (!f) return;
    closeFileList();
    try {
        if (f.source === 'file') { loadIfcFile(f.file); return; }
        if (f.source === 'handle') { loadIfcFile(await f.handle.getFile()); return; }
        if (f.source === 'native') {
            // Hiện spinner ngay vì đọc file lớn có thể mất vài giây
            document.getElementById('loading-text').textContent = 'Đang đọc file từ bộ nhớ...';
            document.getElementById('loading').classList.add('show');
            await new Promise(r => setTimeout(r, 30)); // cho UI kịp vẽ spinner
            const fname = f.name.split('/').pop();
            if (DISK_OK) {
                await loadIfcFile({ __disk: true, uri: f.uri, size: f.size, name: fname }, fname);
                return;
            }
            // Cách 1 (chính): stream qua route ảo của WebView — không giới hạn dung lượng.
            // v2.6.1: KIỂM ĐẾM đủ byte (bắt lỗi luồng bị cắt giữa chừng — hay gặp với file lớn
            // khi RAM căng) và TỰ THỬ LẠI 1 lần nếu chỉ là trục trặc thoáng qua.
            let streamErr = null;
            for (let attempt = 1; attempt <= 2; attempt++) {
                try {
                    const ab = await fetchLocalFile(f);
                    loadIfcFile(ab, fname); // truyền thẳng ArrayBuffer — không bọc File (đỡ 1 bản sao RAM)
                    return;
                } catch (e1) {
                    streamErr = e1;
                    console.warn('Stream lần ' + attempt + ' thất bại:', e1);
                    if (attempt === 1) await new Promise(r => setTimeout(r, 350));
                }
            }
            // Cách 2 (dự phòng): cầu nối base64.
            // • readFileChunkB64 (APK v2.7+): đọc từng khúc 8MB → KHÔNG giới hạn dung lượng.
            // • readFileBase64 (bản cũ): phía Java CHẶN CỨNG 64MB — file lớn hơn nó trả chuỗi RỖNG.
            //   Đây chính là gốc rễ vụ "file trên ~70MB không mở được": lỗi thật của kênh stream
            //   bị nuốt vào console, còn cầu dự phòng thì đầu hàng trong im lặng.
            const hasChunk = window.AndroidIFC && typeof AndroidIFC.readFileChunkB64 === 'function';
            if (!hasChunk && f.size > 64 * 1048576) {
                throw new Error('kênh stream lỗi [' + errStr(streamErr) + '] — cầu dự phòng base64 của bản APK này chỉ nhận tối đa 64 MB nên không đọc được file ' + formatBytes(f.size));
            }
            document.getElementById('loading-text').textContent = 'Kênh stream lỗi — đang đọc dự phòng qua cầu nối...';
            const bytes = hasChunk ? await readNativeChunked(f) : readNativeB64Once(f);
            loadIfcFile(bytes.buffer, fname);
            return;
        }
    } catch (err) {
        console.error(err);
        document.getElementById('loading').classList.remove('show');
        document.getElementById('loading-text').textContent = 'Đang xử lý mô hình...';
        alert('Không mở được file: ' + f.name + '\nLý do: ' + errStr(err));
    }
}

// Đổi lỗi bất kỳ thành chuỗi ngắn gọn để đưa vào thông báo — hết cảnh lỗi bị nuốt trong console
function errStr(e) { return e ? String((e && e.message) || e).slice(0, 220) : 'không rõ'; }

// Đọc file qua route stream ảo — hiện tiến độ %, kiểm đủ byte, ghi thẳng vào buffer đích
async function fetchLocalFile(f) {
    const resp = await fetch('https://appassets.local/__localfile__?path=' + encodeURIComponent(f.uri), { cache: 'no-store' });
    if (!resp.ok) throw new Error('HTTP ' + resp.status);
    const total = parseInt(resp.headers.get('Content-Length'), 10) || f.size || 0;
    let buf = null, got = 0, lastUi = 0;
    const progress = () => {
        const now = performance.now();
        if (now - lastUi > 200) {
            lastUi = now;
            const pct = total ? Math.min(99, Math.round(got / total * 100)) : 0;
            document.getElementById('loading-text').textContent =
                `Đang đọc file: ${formatBytes(got)}${total ? ' / ' + formatBytes(total) + ' (' + pct + '%)' : ''}`;
        }
    };
    if (resp.body && resp.body.getReader) {
        const reader = resp.body.getReader();
        if (total > 0) {
            // Biết trước dung lượng → cấp phát 1 lần, ghi thẳng: RAM đỉnh = 1 bản file.
            // (Bản cũ gom danh sách chunk rồi mới ghép → đỉnh ~2 bản, file lớn dễ sập ngay khâu đọc.)
            buf = new Uint8Array(total);
            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                if (got + value.byteLength > total) throw new Error('luồng trả thừa byte so với Content-Length');
                buf.set(value, got); got += value.byteLength;
                progress();
            }
        } else {
            const chunks = [];
            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                chunks.push(value); got += value.byteLength;
                progress();
            }
            buf = new Uint8Array(got); let off = 0;
            for (let ci = 0; ci < chunks.length; ci++) { buf.set(chunks[ci], off); off += chunks[ci].byteLength; chunks[ci] = null; }
            chunks.length = 0;
        }
    } else {
        buf = new Uint8Array(await resp.arrayBuffer());
        got = buf.byteLength;
    }
    if (!got) throw new Error('đọc được 0 byte');
    // Luồng bị cắt giữa chừng (WebView hủy stream khi cạn RAM / kẹt I/O) → dữ liệu cụt.
    // Bản cũ vẫn đưa dữ liệu cụt cho engine → lỗi parse khó hiểu. Nay bắt đúng bệnh tại đây.
    if (total && got !== total) throw new Error('luồng bị đứt: mới nhận ' + formatBytes(got) + ' / ' + formatBytes(total));
    const ab = buf.buffer; buf = null;
    return ab;
}

// Dự phòng cho APK v2.7+: đọc từng khúc 8MB qua cầu nối chunk (Java mỗi lần chỉ giữ 1 khúc)
async function readNativeChunked(f) {
    const CH = 8 * 1048576;
    const out = new Uint8Array(f.size);
    let off = 0;
    while (off < f.size) {
        const b64 = AndroidIFC.readFileChunkB64(f.uri, String(off), CH); // offset dạng chuỗi: JS→Java không truyền được long
        if (!b64) throw new Error('cầu nối chunk trả về rỗng tại vị trí ' + formatBytes(off));
        const bin = atob(b64);
        for (let j = 0; j < bin.length; j++) out[off + j] = bin.charCodeAt(j);
        off += bin.length;
        document.getElementById('loading-text').textContent = 'Đọc dự phòng: ' + formatBytes(off) + ' / ' + formatBytes(f.size);
        await new Promise(r => setTimeout(r, 0)); // nhả main thread cho UI kịp vẽ tiến độ
    }
    return out;
}

// Dự phòng bản cũ (chỉ file ≤ 64MB): cầu base64 một phát
function readNativeB64Once(f) {
    const b64 = AndroidIFC.readFileBase64(f.uri);
    if (!b64) throw new Error('cầu nối base64 trả về rỗng (file quá 64MB hoặc không đọc được đường dẫn)');
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let j = 0; j < bin.length; j++) bytes[j] = bin.charCodeAt(j);
    return bytes;
}

// ── Gắn sự kiện cho nút quét & màn hình chờ ──
document.getElementById('welcome-open').onclick = () => document.getElementById('file-input').click();
document.getElementById('welcome-scan').onclick = () => scanIFC();
document.getElementById('scan-btn-container').onclick = () => {
    // Nếu đã từng quét → mở lại danh sách cũ ngay; chưa có thì quét mới
    if (scannedFiles.length) showFileList(document.getElementById('flp-hint').textContent);
    else scanIFC();
};
document.getElementById('flp-rescan').onclick = (e) => { e.stopPropagation(); scanIFC(); };
document.getElementById('flp-close').onclick = () => closeFileList();
flBackdrop.onclick = () => closeFileList();



// ═══ TÌM KIẾM CẤU KIỆN (theo tên/mã, mỗi dòng một tên) ═══════════════════════
// Khớp theo Name và Tag của IFC (mã cấu kiện DC-01, PL-12... thường nằm ở đây).
// Khi tìm: làm mờ mọi cấu kiện KHÔNG khớp (đổi instanceColor về màu gần nền),
// cấu kiện khớp giữ nguyên màu → nổi bật, và camera tự bay tới nhóm tìm thấy.
let nameIndex = null;        // [{id, nm, tg}] — chỉ các id có hình học
let dimmedByFrag = null;     // Map(frag → [ids đã làm mờ]) để khôi phục đúng

function buildNameIndexSync() {
    const gset = allGeoIds();
    nameIndex = [];
    if (propPack) { // đường chính: danh sách tên đã gom sẵn lúc nén thuộc tính
        for (const row of propPack.names) if (gset.has(row.id)) nameIndex.push(row);
        return;
    }
    const props = currentModel.getLocalProperties() || {}; // dự phòng nếu chưa nén
    for (const key in props) {
        const id = parseInt(key, 10);
        if (!gset.has(id)) continue;
        const e = props[key];
        if (!e) continue;
        const nm = (e.Name && e.Name.value != null) ? String(e.Name.value).toLowerCase() : '';
        const tg = (e.Tag && e.Tag.value != null) ? String(e.Tag.value).toLowerCase() : '';
        if (nm || tg) nameIndex.push({ id, nm, tg });
    }
}

function clearSearchDim(notify) {
    if (dimmedByFrag && currentModel) {
        for (const [frag, ids] of dimmedByFrag) {
            try { frag.resetColor(ids); } catch (e) {}
        }
    }
    dimmedByFrag = null;
    clearSearchHL();
    $('search-result').textContent = '';
    if (notify) toast(t('searchCleared'), 1600);
}

// ─── VIỀN VÀNG PHÁT SÁNG cho cấu kiện khớp tìm kiếm ─────────────────────────
// EdgesGeometry chỉ dựng 1 lần cho mỗi KHỐI HÌNH dùng chung (nghìn bu lông giống
// nhau = 1 geometry), mỗi chi tiết khớp là 1 LineSegments đặt theo ma trận instance.
const edgeGeoCache = new Map(); // geometry.uuid → EdgesGeometry
let searchHL = null;            // THREE.Group chứa toàn bộ viền vàng
const searchHLMat = new THREE.LineBasicMaterial({
    color: 0xffd60a, depthTest: false, transparent: true, opacity: 0.95,
});
const SEARCH_HL_MAX = 1500; // trần số viền (nghìn bu lông khớp → chỉ viền 1500 cái đầu, vẫn đủ nổi)

function edgesFor(geom) {
    let g = edgeGeoCache.get(geom.uuid);
    if (!g) { g = new THREE.EdgesGeometry(geom, 25); edgeGeoCache.set(geom.uuid, g); }
    return g;
}
function clearSearchHL() {
    if (!searchHL) return;
    world.scene.three.remove(searchHL);
    searchHL = null; // geometry nằm trong cache dùng chung — không dispose ở đây
}
// Dựng nhóm viền vàng cho một tập expressID bất kỳ (dùng chung cho TÌM KIẾM và CHỌN LỰA)
function buildOutlineGroup(idSet) {
    const group = new THREE.Group();
    const im = new THREE.Matrix4();
    let n = 0;
    try {
        for (const frag of currentModel.items) {
            if (n >= SEARCH_HL_MAX) break;
            const mesh = frag.mesh;
            if (!mesh?.geometry) continue;
            let eg = null; // dựng lười — fragment không có chi tiết khớp thì khỏi tốn công
            for (const id of idSet) {
                const insts = frag.itemToInstances?.get?.(id);
                if (!insts) continue;
                if (!eg) eg = edgesFor(mesh.geometry);
                for (const idx of insts) {
                    mesh.getMatrixAt(idx, im);
                    const seg = new THREE.LineSegments(eg, searchHLMat);
                    seg.matrixAutoUpdate = false;
                    seg.matrix.copy(mesh.matrixWorld).multiply(im);
                    seg.renderOrder = 995;
                    seg.frustumCulled = false;
                    group.add(seg);
                    if (++n >= SEARCH_HL_MAX) break;
                }
                if (n >= SEARCH_HL_MAX) break;
            }
        }
    } catch (e) { console.warn('outline:', e); }
    return { group, count: n };
}
function buildSearchHL(found) {
    clearSearchHL();
    const { group, count } = buildOutlineGroup(found);
    if (group.children.length) { searchHL = group; world.scene.three.add(group); }
    return count;
}

async function runSearch() {
    if (!currentModel) return;
    const lines = $('search-input').value.split('\n').map(s => s.trim().toLowerCase()).filter(Boolean);
    if (!lines.length) return;
    const exact = $('search-exact').checked;
    if (!nameIndex) {
        toast(t('searchIndexing'), 4000);
        await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
        try { buildNameIndexSync(); } catch (e) { console.warn('index:', e); nameIndex = []; }
    }
    const found = new Set();
    const hitLines = new Set();
    for (const e of nameIndex) {
        for (const q of lines) {
            const ok = exact ? (e.nm === q || e.tg === q)
                             : ((e.nm && e.nm.includes(q)) || (e.tg && e.tg.includes(q)));
            if (ok) { found.add(e.id); hitLines.add(q); break; }
        }
    }
    clearSearchDim(false); // gỡ kết quả cũ trước
    if (!found.size) {
        $('search-result').textContent = '✗ ' + t('searchNone');
        return;
    }
    // Kiểu Tekla: mô hình GIỮ NGUYÊN MÀU, cấu kiện khớp nổi bật bằng viền vàng
    // phát sáng xuyên thấu (không làm tối phần còn lại nữa).
    if (isLean()) await leanEnsure([...found].slice(0, SEARCH_HL_MAX)); // v3.11: dựng khối cho phần sẽ viền vàng
    buildSearchHL(found);
    // Bay camera tới nhóm cấu kiện tìm thấy
    try {
        const sp = idsSphere(found);
        if (sp && isFinite(sp.radius) && sp.radius > 0) {
            sp.radius = Math.max(sp.radius * 1.2, 0.3);
            world.camera.controls.fitToSphere(sp, true);
        }
    } catch (e) {}
    const missing = lines.filter(q => !hitLines.has(q));
    let msg = t('searchResult', found.size.toLocaleString(LANG), hitLines.size, lines.length);
    if (missing.length) msg += '\n✗ ' + t('searchMiss') + missing.join(', ');
    $('search-result').textContent = msg;
    toast(t('searchResult', found.size.toLocaleString(LANG), hitLines.size, lines.length), 3200);
    closeSearch(); // đóng panel để nhìn mô hình ngay
}

function openSearch() {
    if (!currentModel) return;
    $('search-panel').classList.add('show');
    $('search-backdrop').classList.add('show');
}
function closeSearch() {
    $('search-panel').classList.remove('show');
    $('search-backdrop').classList.remove('show');
}
$('btn-search').onclick = openSearch;
$('search-close').onclick = closeSearch;
$('search-backdrop').onclick = closeSearch;
$('search-run').onclick = () => runSearch();
$('btn-export-lite').onclick = () => exportIfcLite();
if (!IS_PC) $('btn-export-lite').style.display = 'none';
$('search-clearbtn').onclick = () => { clearSearchDim(true); };

// ─── Sẵn sàng ───
$('welcome-open').disabled = false;
$('welcome-scan').disabled = false;
applyLang();
$('btn-selmode').classList.toggle('on', selMode === 'assembly');
$('welcome-status').textContent = t('ready') + (IS_PC
    ? (MT_ON ? ' · ⚡ Đa luồng: BẬT (' + (navigator.hardwareConcurrency || '?') + ' nhân CPU)' : ' · 🐢 Đơn luồng')
    : '');


// ═══ v3.02 ĐỢT 2: DỮ LIỆU CẤU KIỆN — cây cụm · thống kê · tô màu · danh sách phép đo ═══════════
// Số liệu lấy từ thuộc tính IFC của mô hình đang mở, chạy tại máy, không gửi đi đâu.
// Khối lượng ghi rõ NGUỒN (theo IFC / ước tính V×7850) và KHÔNG cộng lẫn hai nguồn.
// Cần kho thuộc tính: mở file lớn mà đã tích "Bỏ kho thuộc tính" thì bảng này báo cần mở lại.
const T2 = (vi, en) => (LANG === 'vi' ? vi : en);
const yieldUi = () => new Promise((r) => setTimeout(r, 0));
const Q_TYPES = { ASSEMBLY: 4123344466, RELAGG: 160246688, RELDEF: 4186316022, QSET: 1883228015 };
const STEEL_DENSITY = 7850; // kg/m³
const dataState = { tab: 'tree', elems: null, asm: null, qty: null, busy: false, cancel: false, filter: '', limit: 80, statKey: 'tp', open: new Set(), applied: null, legend: [], colorKey: null };
const measureLog = []; // {no, mm, kind}
const MEASURE_KIND = { ang: ['Góc 3 điểm', 'Angle (3 points)'], pp: ['2 điểm', 'Point–point'], pl: ['Điểm–cạnh', 'Point–edge'], pf: ['Điểm–mặt', 'Point–face'], bc: ['Tâm bu lông', 'Bolt centres'] };

function dataReset() {
    dataClearColor();
    dataState.elems = null; dataState.asm = null; dataState.qty = null; dataState.open.clear();
    dataState.filter = ''; dataState.limit = 80; dataState.busy = false;
    measureLog.length = 0;
    if ($('data-panel')) $('data-panel').classList.remove('show');
}
const dataHasProps = () => !!(currentModel && (propPack || (currentModel.getLocalProperties && currentModel.getLocalProperties())));
function dataStatus(msg, err) { const e = $('data-status'); e.textContent = msg || ''; e.classList.toggle('err', !!err); e.style.display = msg ? 'flex' : 'none'; }
// Chia việc theo thời gian: mỗi ~60 ms nhường giao diện một lần (cập nhật tiến trình, cho phép bấm Dừng)
let dataSliceT = 0;
async function dataTick(i, n, what) {
    const now = performance.now();
    if (now - dataSliceT < 60) return;
    dataSliceT = now; dataProgress(i, n, what);
    await yieldUi();
    if (dataState.cancel) throw new Error('cancel');
}
function dataProgress(i, n, what) { dataStatus('⏳ ' + what + ' ' + i.toLocaleString(LANG) + ' / ' + n.toLocaleString(LANG)); }

// Kho thuộc tính lưu NÉN theo từng đoạn ~8 MB (xếp theo loại thực thể). Đọc theo mã sẽ nhảy đoạn liên tục → phải giải nén lại đoạn mỗi lần (rất chậm).
// Sắp mã theo vị trí lưu (đoạn, offset) thì mỗi đoạn chỉ giải nén một lần.
const dataByLoc = (ids) => {
    if (!propPack) return ids.sort((a, b) => a - b);
    const loc = (id) => { const o = propPack.index.get(id); return o ? o[0] * 4e9 + o[1] : 8e15 + id; };
    return ids.map((id) => [loc(id), id]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
};
async function dataCollectElements() {
    if (dataState.elems) return dataState.elems;
    const gset = allGeoIds();
    const ids = dataByLoc([...gset]);
    const out = new Map();
    for (let i = 0; i < ids.length; i++) {
        const a = await currentModel.getProperties(ids[i]).catch(() => null);
        if (a) out.set(ids[i], { id: ids[i], tc: a.type, type: String(OBC.IfcCategoryMap[a.type] || a.type).replace(/^IFC/i, ''),
            name: a.Name?.value ?? '', tag: a.Tag?.value ?? '', obj: a.ObjectType?.value ?? '' });
        await dataTick(i + 1, ids.length, T2('Đọc thuộc tính', 'Reading properties'));
    }
    dataState.elems = out;
    return out;
}
async function dataCollectAsm() {
    if (dataState.asm) return dataState.asm;
    const rels = (await currentModel.getAllPropertiesOfType(Q_TYPES.RELAGG)) || {};
    const kids = new Map(), parent = new Map();
    for (const k in rels) {
        const r = rels[k], p = r?.RelatingObject?.value;
        if (p == null) continue;
        let arr = kids.get(p); if (!arr) kids.set(p, arr = []);
        for (const o of (r.RelatedObjects || [])) if (o && o.value != null) { arr.push(o.value); parent.set(o.value, p); }
    }
    const asm = new Map(), keys = dataByLoc([...kids.keys()]);
    for (let i = 0; i < keys.length; i++) {
        const a = await currentModel.getProperties(keys[i]).catch(() => null);
        if (a && a.type === Q_TYPES.ASSEMBLY) asm.set(keys[i], { id: keys[i], name: a.Name?.value ?? '', tag: a.Tag?.value ?? '', kids: kids.get(keys[i]) });
        await dataTick(i + 1, keys.length, T2('Đọc cụm', 'Reading assemblies'));
    }
    dataState.asm = { asm, parent };
    return dataState.asm;
}
function dataParts(asmId) { // các chi tiết có hình học của một cụm (đi xuống cả cụm con)
    const { asm } = dataState.asm, els = dataState.elems, out = [], stack = [asmId], seen = new Set();
    while (stack.length) {
        const a = asm.get(stack.pop()); if (!a || seen.has(a.id)) continue; seen.add(a.id);
        for (const k of a.kids) { if (asm.has(k)) stack.push(k); else if (els.has(k)) out.push(k); }
    }
    return out;
}
async function dataCollectQty() {
    if (dataState.qty) return dataState.qty;
    const els = await dataCollectElements();
    const rels = (await currentModel.getAllPropertiesOfType(Q_TYPES.RELDEF)) || {};
    const psets = new Map();                       // pha 1: phần tử → các định nghĩa thuộc tính (chỉ từ quan hệ, chưa đọc gì thêm)
    for (const k in rels) {
        const r = rels[k], d = r?.RelatingPropertyDefinition?.value;
        if (d == null) continue;
        for (const o of (r.RelatedObjects || [])) { const id = o?.value; if (id == null || !els.has(id)) continue; let a = psets.get(id); if (!a) psets.set(id, a = []); a.push(d); }
    }
    const defIds = new Set(); for (const a of psets.values()) for (const d of a) defIds.add(d);
    const qsets = new Map(), qIds = new Set();     // pha 2: đọc các bộ khối lượng (IfcElementQuantity), theo thứ tự lưu
    const dl = dataByLoc([...defIds]);
    for (let i = 0; i < dl.length; i++) {
        const q = await currentModel.getProperties(dl[i]).catch(() => null);
        if (q && q.type === Q_TYPES.QSET) { const list = (q.Quantities || []).map((h) => h.value); qsets.set(dl[i], { name: String(q.Name?.value ?? ''), list }); for (const x of list) qIds.add(x); }
        await dataTick(i + 1, dl.length, T2('Đọc bộ khối lượng', 'Reading quantity sets'));
    }
    const qv = new Map();                          // pha 3: đọc từng đại lượng, chỉ giữ Weight / NetWeight / Volume / NetVolume
    const ql = dataByLoc([...qIds]);
    for (let i = 0; i < ql.length; i++) {
        const x = await currentModel.getProperties(ql[i]).catch(() => null);
        if (x) {
            const n = String(x.Name?.value ?? '').toLowerCase(), wv = x.WeightValue?.value, vv = x.VolumeValue?.value;
            if (wv != null && (n === 'weight' || n === 'netweight')) qv.set(ql[i], { n, w: wv });
            else if (vv != null && (n === 'netvolume' || n === 'volume')) qv.set(ql[i], { n, v: vv });
        }
        await dataTick(i + 1, ql.length, T2('Đọc đại lượng', 'Reading quantities'));
    }
    const qty = new Map();                         // ghép lại: ưu tiên "Weight" (Tekla), nếu không có dùng "NetWeight"; thể tích "NetVolume" rồi "Volume"
    for (const [id, defs] of psets) {
        let w = null, wBase = null, v = null, vAlt = null, src = '';
        for (const d of defs) {
            const qs = qsets.get(d); if (!qs) continue;
            for (const x of qs.list) {
                const e = qv.get(x); if (!e) continue;
                if (e.w != null) { if (e.n === 'weight') { if (w == null) { w = e.w; src = qs.name; } } else if (wBase == null) wBase = e.w; }
                if (e.v != null) { if (e.n === 'netvolume') { if (v == null) v = e.v; } else if (vAlt == null) vAlt = e.v; }
            }
        }
        if (w == null && wBase != null) { w = wBase; src = 'NetWeight'; }
        if (v == null) v = vAlt;
        if (w != null || v != null) qty.set(id, { w, v, src });
    }
    dataState.qty = qty;
    return qty;
}

// ── chọn / bay camera tới một nhóm cấu kiện ──
function dataFly(idList) {
    const ids = new Set(idList); if (!ids.size) return;
    if (isLean()) leanEnsure([...ids].slice(0, SEARCH_HL_MAX)).then(() => buildSearchHL(ids)); else
    buildSearchHL(ids);
    try {
        const sp = idsSphere(ids);
        if (sp && isFinite(sp.radius) && sp.radius > 0) { sp.radius = Math.max(sp.radius * 1.2, 0.3); world.camera.controls.fitToSphere(sp, true); }
    } catch (e) {}
    $('data-panel').classList.remove('show');
}

// ── xuất bảng CSV (dấu ; và dòng sep=; để Excel tiếng Việt mở đúng cột; qua EasyPDF khi chạy nhúng) ──
function dataExportCsv(name, rows) {
    const esc = (v) => { v = v == null ? '' : String(v); return /[";\r\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    const text = '\ufeffsep=;\r\n' + rows.map((r) => r.map(esc).join(';')).join('\r\n');
    if (EMBED) { try { window.parent.postMessage({ type: 'easypdf-ifc-save', name, mime: 'text/csv', text }, location.origin); } catch (e) {} }
    else { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); }
    toast('📄 ' + name, 2500);
}
const dataModelName = () => ($('file-name').textContent || 'model').replace(M3.KNOWN_EXT, '');
const dataStamp = () => { const d = new Date(), p = (n) => String(n).padStart(2, '0'); return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes()); };
const fmtKg = (x) => (x == null ? '—' : UNIT.mass === 't' ? massConv(x).toLocaleString(LANG, { minimumFractionDigits: 3, maximumFractionDigits: 3 }) : Math.round(massConv(x)).toLocaleString(LANG));

// ── tô màu ──
const DATA_PALETTE = ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b', '#a855f7', '#06b6d4', '#ec4899', '#84cc16', '#f97316', '#14b8a6', '#6366f1', '#eab308'];
function dataClearColor() {
    if (fastState && fastState.display) { try { fastState.display.setColors(null); } catch (e) {} } // v3.11: màu nằm trên lớp hiển thị gộp
    else if (dataState.applied) for (const [frag, set] of dataState.applied) { try { frag.resetColor(set); } catch (e) {} }
    dataState.applied = null; dataState.legend = []; dataState.colorKey = null;
}
async function dataApplyColor(key) {
    statusClearColor(); // v3.11: hai kiểu tô màu không chồng nhau
    dataClearColor();
    const els = await dataCollectElements(), groups = new Map();
    for (const e of els.values()) { const k = key === 'p' ? (e.obj || '—') : e.type; let a = groups.get(k); if (!a) groups.set(k, a = []); a.push(e.id); }
    const sorted = [...groups].sort((a, b) => b[1].length - a[1].length), applied = new Map(), legend = [];
    const onDisplay = !!(fastState && fastState.display), colMap = new Map(); // v3.11: chế độ đọc nhanh tô trên lớp hiển thị gộp
    sorted.forEach(([k, ids], i) => {
        if (i >= DATA_PALETTE.length) return; // các nhóm nhỏ còn lại giữ màu gốc
        if (onDisplay) { const c = new THREE.Color(DATA_PALETTE[i]), rgb = [c.r, c.g, c.b]; for (const id of ids) colMap.set(id, rgb); legend.push({ key: k, color: DATA_PALETTE[i], n: ids.length, ids }); return; }
        const c = new THREE.Color(DATA_PALETTE[i]), map = currentModel.getFragmentMap(ids);
        for (const frag of currentModel.items) {
            const set = map[frag.id]; if (!set || !set.size) continue;
            try { frag.setColor(c, set); } catch (e) { continue; }
            let a = applied.get(frag); if (!a) applied.set(frag, a = new Set()); for (const id of set) a.add(id);
        }
        legend.push({ key: k, color: DATA_PALETTE[i], n: ids.length, ids });
    });
    if (onDisplay) fastState.display.setColors(colMap);
    const rest = sorted.length - legend.length;
    dataState.applied = applied; dataState.legend = legend; dataState.colorKey = key; dataState.rest = rest;
}

// ── giao diện ──
function dEl(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function dBtn(text, fn, cls) { const b = dEl('button', 'd-btn' + (cls ? ' ' + cls : ''), text); b.type = 'button'; b.onclick = fn; return b; }
async function dataRun(fn) { // chạy việc nặng có tiến trình + nút Dừng
    if (dataState.busy) return;
    dataState.busy = true; dataState.cancel = false;
    const t0 = performance.now();
    const stop = dBtn(T2('Dừng', 'Stop'), () => { dataState.cancel = true; }, 'stop');
    $('data-status').appendChild(stop);
    try {
        await fn(); dataStatus('');
        const ms = Math.round(performance.now() - t0);
        $('data-panel').dataset.runs = String((+$('data-panel').dataset.runs || 0) + 1); $('data-panel').dataset.lastMs = String(ms);
        toast('✓ ' + T2('Xong sau ', 'Done in ') + (ms / 1000).toFixed(1) + ' s', 2500);
    }
    catch (e) { dataStatus(e && e.message === 'cancel' ? T2('Đã dừng.', 'Stopped.') : '⚠️ ' + (e && e.message || e), true); }
    finally { dataState.busy = false; }
    dataRender();
}
function dataRender() {
    const body = $('data-body'); body.textContent = '';
    for (const b of document.querySelectorAll('#data-tabs button')) b.classList.toggle('on', b.dataset.tab === dataState.tab);
    if (!currentModel) { body.appendChild(dEl('div', 'flp-empty', T2('Chưa mở mô hình.', 'No model open.'))); return; }
    if (dataState.tab === 'measure') return dataRenderMeasure(body);
    if (dataState.tab === 'filter') return dataRenderFilter(body);   // v3.11
    if (dataState.tab === 'views') return dataRenderViews(body);     // v3.11
    if (dataState.tab === 'status') return dataRenderStatus(body);   // v3.11
    if (!dataHasProps()) { body.appendChild(dEl('div', 'flp-empty', T2('Mô hình này đã mở KHÔNG có kho thuộc tính (chế độ tiết kiệm RAM). Hãy mở lại và bỏ tích "Bỏ kho thuộc tính" để xem cây cụm, thống kê và tô màu.', 'This model was opened WITHOUT the property store (RAM-saver). Reopen it and untick "Drop property store" to use the tree, statistics and colouring.'))); return; }
    if (dataState.tab === 'tree') return dataRenderTree(body);
    if (dataState.tab === 'stats') return dataRenderStats(body);
    if (dataState.tab === 'color') return dataRenderColor(body);
}
function dataNeed(body, what, fn) { // chưa có dữ liệu → nút bắt đầu
    const box = dEl('div', 'flp-empty'); box.appendChild(dEl('div', null, what));
    box.appendChild(dBtn(T2('Bắt đầu', 'Start'), () => dataRun(fn), 'primary')); body.appendChild(box);
}
async function dataRenderTree(body) {
    if (!dataState.elems || !dataState.asm) return dataNeed(body, T2('Đọc cây cụm: mô hình lớn có thể mất vài phút.', 'Reading the assembly tree — large models can take a few minutes.'), async () => { await dataCollectElements(); await dataCollectAsm(); });
    const { asm, parent } = dataState.asm, els = dataState.elems;
    const inp = dEl('input', 'd-input'); inp.type = 'text'; inp.placeholder = T2('Lọc theo mã / tên cụm…', 'Filter by assembly mark / name…'); inp.value = dataState.filter;
    inp.oninput = () => { dataState.filter = inp.value; dataState.limit = 80; dataRenderTreeList(list); };
    body.appendChild(inp);
    const list = dEl('div', 'd-list'); body.appendChild(list); dataRenderTreeList(list);
}
function dataRenderTreeList(list) {
    list.textContent = '';
    const { asm, parent } = dataState.asm, els = dataState.elems, q = dataState.filter.trim().toLowerCase();
    const rows = [];
    for (const a of asm.values()) { const lab = (a.tag || a.name || ('#' + a.id)); if (!q || lab.toLowerCase().includes(q) || String(a.name).toLowerCase().includes(q)) rows.push(a); }
    const loose = []; for (const e of els.values()) if (!parent.has(e.id) && e.tc !== Q_TYPES.ASSEMBLY) loose.push(e.id);
    list.appendChild(dEl('div', 'd-sum', T2(rows.length.toLocaleString(LANG) + ' cụm · ' + loose.length.toLocaleString(LANG) + ' chi tiết rời', rows.length.toLocaleString(LANG) + ' assemblies · ' + loose.length.toLocaleString(LANG) + ' loose parts')));
    for (const a of rows.slice(0, dataState.limit)) {
        const parts = dataParts(a.id), row = dEl('div', 'd-row'), open = dataState.open.has(a.id);
        const head = dEl('div', 'd-rowhead');
        const tg = dBtn(open ? '▾' : '▸', () => { if (open) dataState.open.delete(a.id); else dataState.open.add(a.id); dataRenderTreeList(list); }, 'tg');
        head.appendChild(tg);
        const lab = dEl('div', 'd-lab'); lab.appendChild(dEl('b', null, a.tag || a.name || ('#' + a.id))); lab.appendChild(dEl('span', null, (a.tag && a.name ? a.name + ' · ' : '') + parts.length + T2(' chi tiết', ' parts')));
        lab.onclick = () => dataFly(parts.length ? parts : [a.id]); head.appendChild(lab); row.appendChild(head);
        if (open) for (const id of parts.slice(0, 60)) { const e = els.get(id), r = dEl('div', 'd-part'); r.textContent = (e.tag || '#' + id) + ' · ' + e.name + (e.obj ? ' · ' + e.obj : ''); r.onclick = () => dataFly([id]); row.appendChild(r); }
        list.appendChild(row);
    }
    if (rows.length > dataState.limit) list.appendChild(dBtn(T2('Hiện thêm', 'Show more') + ' (' + (rows.length - dataState.limit).toLocaleString(LANG) + ')', () => { dataState.limit += 120; dataRenderTreeList(list); }));
    if (loose.length) { const r = dEl('div', 'd-row'), h = dEl('div', 'd-rowhead'), l = dEl('div', 'd-lab'); l.appendChild(dEl('b', null, T2('Chi tiết rời (không thuộc cụm)', 'Loose parts (no assembly)'))); l.appendChild(dEl('span', null, loose.length.toLocaleString(LANG))); l.onclick = () => dataFly(loose); h.appendChild(l); r.appendChild(h); list.appendChild(r); }
}
function dataGroups() {
    const els = dataState.elems, qty = dataState.qty, key = dataState.statKey, g = new Map();
    for (const e of els.values()) {
        if (e.tc === Q_TYPES.ASSEMBLY) continue;
        const k = key === 't' ? e.type : key === 'p' ? (e.obj || '—') : e.type + '\u0000' + (e.obj || '—');
        let r = g.get(k); if (!r) g.set(k, r = { type: key === 'p' ? '' : e.type, prof: key === 't' ? '' : (e.obj || '—'), n: 0, ids: [], wN: 0, w: 0, eN: 0, est: 0 });
        r.n++; r.ids.push(e.id);
        const q = qty && qty.get(e.id);
        if (q) { if (q.w != null) { r.wN++; r.w += q.w; } if (q.v != null) { r.eN++; r.est += q.v * STEEL_DENSITY; } }
    }
    return [...g.values()].sort((a, b) => b.n - a.n);
}
function dataRenderStats(body) {
    if (!dataState.elems) return dataNeed(body, T2('Đọc thuộc tính toàn bộ cấu kiện: mô hình lớn có thể mất vài phút.', 'Reading all element properties — large models can take a few minutes.'), () => dataCollectElements());
    const bar = dEl('div', 'd-seg');
    for (const [k, vi, en] of [['tp', 'Loại + Profile', 'Type + Profile'], ['t', 'Loại', 'Type'], ['p', 'Profile', 'Profile']]) bar.appendChild(dBtn(T2(vi, en), () => { dataState.statKey = k; dataRender(); }, dataState.statKey === k ? 'on' : ''));
    body.appendChild(bar);
    const rows = dataGroups(), tot = rows.reduce((a, r) => ({ n: a.n + r.n, wN: a.wN + r.wN, w: a.w + r.w, eN: a.eN + r.eN, est: a.est + r.est }), { n: 0, wN: 0, w: 0, eN: 0, est: 0 });
    const hasQ = !!dataState.qty, tbl = dEl('table', 'd-tbl'), hr = dEl('tr');
    for (const h of [T2('Loại', 'Type'), 'Profile', T2('SL', 'Qty'), T2('KL theo IFC (', 'Weight per IFC (') + massName() + ')', T2('KL ước tính V×7850 (', 'Estimate V×7850 (') + massName() + ')']) hr.appendChild(dEl('th', null, h));
    tbl.appendChild(hr);
    const cell = (r, which) => hasQ ? (which === 'w' ? fmtKg(r.wN ? r.w : null) + (r.wN && r.wN < r.n ? ' (' + r.wN + '/' + r.n + ')' : '') : fmtKg(r.eN ? r.est : null) + (r.eN && r.eN < r.n ? ' (' + r.eN + '/' + r.n + ')' : '')) : '—';
    for (const r of rows.slice(0, 300)) { const tr = dEl('tr', 'clk'); tr.appendChild(dEl('td', null, r.type)); tr.appendChild(dEl('td', null, r.prof)); tr.appendChild(dEl('td', 'num', r.n.toLocaleString(LANG))); tr.appendChild(dEl('td', 'num', cell(r, 'w'))); tr.appendChild(dEl('td', 'num', cell(r, 'e'))); tr.onclick = () => dataFly(r.ids); tbl.appendChild(tr); }
    const tr = dEl('tr', 'tot'); tr.appendChild(dEl('td', null, T2('Tổng', 'Total'))); tr.appendChild(dEl('td', null, '')); tr.appendChild(dEl('td', 'num', tot.n.toLocaleString(LANG)));
    tr.appendChild(dEl('td', 'num', hasQ ? fmtKg(tot.wN ? tot.w : null) + ' (' + tot.wN + '/' + tot.n + ')' : '—')); tr.appendChild(dEl('td', 'num', hasQ ? fmtKg(tot.eN ? tot.est : null) + ' (' + tot.eN + '/' + tot.n + ')' : '—')); tbl.appendChild(tr);
    const wrap = dEl('div', 'd-wrap'); wrap.appendChild(tbl); body.appendChild(wrap);
    if (rows.length > 300) body.appendChild(dEl('div', 'd-note', T2('Hiển thị 300 dòng đầu; file CSV có đủ.', 'Showing the first 300 rows; the CSV has them all.')));
    body.appendChild(dEl('div', 'd-note', T2('Hai cột khối lượng là HAI NGUỒN KHÁC NHAU, không cộng lẫn. "(a/b)" = số cấu kiện có số liệu / tổng. Đơn vị theo tệp IFC (kg, m³). Số liệu từ mô hình, không thay cho cân thực tế.', 'The two weight columns are TWO DIFFERENT SOURCES — never add them. "(a/b)" = elements with data / total. Units as in the IFC file (kg, m³). Model data, not a substitute for actual weighing.')));
    const act = dEl('div', 'd-act');
    if (!hasQ) act.appendChild(dBtn(T2('Tính khối lượng', 'Compute weights'), () => dataRun(() => dataCollectQty()), 'primary'));
    act.appendChild(dBtn(T2('Xuất CSV', 'Export CSV'), () => {
        const out = [[T2('Thống kê cấu kiện', 'Element statistics'), dataModelName()], [T2('Ngày', 'Date'), new Date().toLocaleString(LANG)], [T2('Ghi chú', 'Note'), T2('KL theo IFC và KL ước tính V×7850 là hai nguồn khác nhau, không cộng lẫn; (a/b) = số cấu kiện có số liệu / tổng', 'Per-IFC weight and V×7850 estimate are different sources — do not add; (a/b) = elements with data / total')], [],
            [T2('Loại', 'Type'), 'Profile', T2('Số lượng', 'Qty'), T2('KL theo IFC (', 'Weight per IFC (') + massName() + ')', T2('Số cấu kiện có KL IFC', 'Elements with IFC weight'), T2('KL ước tính V×7850 (', 'Estimate V×7850 (') + massName() + ')', T2('Số cấu kiện có thể tích', 'Elements with volume')]];
        for (const r of rows) out.push([r.type, r.prof, r.n, hasQ && r.wN ? Math.round(r.w * 100) / 100 : '', hasQ ? r.wN : '', hasQ && r.eN ? Math.round(r.est * 100) / 100 : '', hasQ ? r.eN : '']);
        dataExportCsv('ThongKe_' + dataModelName() + '_' + dataStamp() + '.csv', out);
    }));
    body.appendChild(act);
}
function dataRenderColor(body) {
    if (!dataState.elems) return dataNeed(body, T2('Đọc thuộc tính toàn bộ cấu kiện để tô màu theo nhóm.', 'Read all element properties to colour by group.'), () => dataCollectElements());
    const bar = dEl('div', 'd-seg');
    for (const [k, vi, en] of [['t', 'Theo loại', 'By type'], ['p', 'Theo profile', 'By profile']]) bar.appendChild(dBtn(T2(vi, en), async () => { await dataApplyColor(k); dataRender(); }, dataState.colorKey === k ? 'on' : ''));
    body.appendChild(bar);
    if (!dataState.colorKey) { body.appendChild(dEl('div', 'flp-empty', T2('Chọn kiểu tô màu. Chạm một dòng chú thích để làm nổi nhóm đó.', 'Pick a colouring. Tap a legend row to highlight that group.'))); return; }
    for (const L of dataState.legend) { const r = dEl('div', 'd-leg'), sw = dEl('i'); sw.style.background = L.color; r.appendChild(sw); r.appendChild(dEl('span', null, L.key)); r.appendChild(dEl('b', null, L.n.toLocaleString(LANG))); r.onclick = () => dataFly(L.ids); body.appendChild(r); }
    if (dataState.rest > 0) body.appendChild(dEl('div', 'd-note', T2('+ ' + dataState.rest + ' nhóm nhỏ hơn giữ màu gốc.', '+ ' + dataState.rest + ' smaller groups keep their original colour.')));
    body.appendChild(dBtn(T2('Bỏ tô màu', 'Clear colours'), () => { dataClearColor(); dataRender(); }));
}
function dataRenderMeasure(body) {
    body.appendChild(dEl('div', 'd-note warn', T2('Đo trên mô hình hiển thị (lưới tam giác) — cạnh tròn, lỗ bu lông có sai số. KHÔNG thay cho đo thực tế / nghiệm thu.', 'Measured on the displayed mesh model — rounded edges and bolt holes carry error. NOT a substitute for physical measurement or acceptance inspection.')));
    if (!measureLog.length) { body.appendChild(dEl('div', 'flp-empty', T2('Chưa có phép đo. Dùng nút thước đo trên cột công cụ.', 'No measurements yet. Use the ruler button in the tool column.'))); return; }
    const tbl = dEl('table', 'd-tbl'), hr = dEl('tr');
    for (const h of ['#', T2('Giá trị', 'Value'), T2('Kiểu đo', 'Kind')]) hr.appendChild(dEl('th', null, h)); tbl.appendChild(hr);
    for (const m of measureLog) { const tr = dEl('tr'); tr.appendChild(dEl('td', 'num', m.no)); tr.appendChild(dEl('td', 'num', m.kind === 'ang' ? m.deg.toFixed(1) + '°' : UNIT.len !== 'auto' ? fLen(m.mm / 1000) : m.mm >= 10000 ? (m.mm / 1000).toFixed(3) + ' m' : Math.round(m.mm).toLocaleString(LANG) + ' mm')); tr.appendChild(dEl('td', null, (MEASURE_KIND[m.kind] || [m.kind, m.kind])[LANG === 'vi' ? 0 : 1])); tbl.appendChild(tr); }
    const wrap = dEl('div', 'd-wrap'); wrap.appendChild(tbl); body.appendChild(wrap);
    const act = dEl('div', 'd-act');
    act.appendChild(dBtn(T2('Xuất CSV', 'Export CSV'), () => {
        const out = [[T2('Danh sách phép đo', 'Measurement list'), dataModelName()], [T2('Ngày', 'Date'), new Date().toLocaleString(LANG)], [T2('Ghi chú', 'Note'), T2('Đo trên mô hình hiển thị, không thay cho đo thực tế / nghiệm thu', 'Measured on the displayed model; not a substitute for physical measurement / acceptance')], [], ['#', T2('Giá trị (', 'Value (') + lenUnitName() + ')', T2('Kiểu đo', 'Kind')]];
        const xv = (mm) => { const m = mm / 1000; switch (UNIT.len) { case 'cm': return Math.round(m * 1000) / 10; case 'm': return Math.round(m * 1e4) / 1e4; case 'in': return Math.round(m / 0.0254 * 100) / 100; case 'ft': return Math.round(m / 0.3048 * 1000) / 1000; case 'ftin': return fmtFtIn(m); default: return Math.round(mm * 10) / 10; } };
        for (const m of measureLog) out.push([m.no, m.kind === 'ang' ? (Math.round(m.deg * 10) / 10) + ' deg' : xv(m.mm),(MEASURE_KIND[m.kind] || [m.kind, m.kind])[LANG === 'vi' ? 0 : 1]]);
        dataExportCsv('PhepDo_' + dataModelName() + '_' + dataStamp() + '.csv', out);
    }, 'primary'));
    act.appendChild(dBtn(T2('Xóa danh sách', 'Clear list'), () => { measureLog.length = 0; dataRender(); }));
    body.appendChild(act);
}
function dataOpen(tab) {
    if (!currentModel) return;
    if (tab) dataState.tab = tab;
    $('data-title').textContent = T2('Dữ liệu cấu kiện', 'Element data');
    for (const b of document.querySelectorAll('#data-tabs button')) b.textContent = T2(b.dataset.vi, b.dataset.en);
    $('data-panel').classList.add('show'); dataStatus(''); dataRender();
}
$('btn-data').onclick = () => { if ($('data-panel').classList.contains('show')) $('data-panel').classList.remove('show'); else dataOpen(); };
$('data-close').onclick = () => $('data-panel').classList.remove('show');
for (const b of document.querySelectorAll('#data-tabs button')) b.onclick = () => { dataState.tab = b.dataset.tab; dataRender(); };


// ═══ v3.11: TÍNH NĂNG CHO KỸ SƯ ══════════════════════════════════════════════
// (1) tổng khối lượng lựa chọn · (2) lọc theo tầng / loại · (3) góc nhìn đã lưu · (4) trạng thái lắp dựng
// (5) hộp cắt quanh lựa chọn · (6) chụp ảnh có ghi chú · (7) đo góc (trong khối đo khoảng cách)

// ── (1) TỔNG KHỐI LƯỢNG CỦA LỰA CHỌN ─────────────────────────────────────────
const numOf = (v) => { const x = typeof v === 'number' ? v : parseFloat(String(v == null ? '' : v).replace(',', '.')); return isFinite(x) ? x : null; };
async function weightOfIds(ids) {
    let kg = 0, withW = 0;
    if (!fastState) await ensureIndexed('indexing');
    for (const id of ids) {
        const defs = await psetsOfId(id);
        let w = null, wBase = null;
        for (const d of defs) {
            const q = await currentModel.getProperties(d).catch(() => null);
            if (!q) continue;
            const list = q.type === Q_TYPES.QSET ? (q.Quantities || []) : (q.HasProperties || []);
            for (const h of list) {
                const x = h && h.value != null ? await currentModel.getProperties(h.value).catch(() => null) : null;
                if (!x) continue;
                const n = String(x.Name?.value ?? '').toLowerCase().replace(/[\s_]/g, '');
                if (n !== 'weight' && n !== 'netweight') continue;
                const v = numOf(x.WeightValue?.value ?? x.NominalValue?.value);
                if (v == null) continue;
                if (n === 'weight') { if (w == null) w = v; } else if (wBase == null) wBase = v;
            }
        }
        if (w == null) w = wBase;
        if (w != null) { kg += w; withW++; }
    }
    return { kg, n: ids.length, withW };
}
$('chip-sum').onclick = async () => {
    if (!currentModel || selectedID == null) return;
    let ids = [...selIdSet()]; if (!ids.length) ids = [selectedID];
    const MAXN = 3000, cut = ids.length > MAXN; if (cut) ids = ids.slice(0, MAXN);
    toast(T2('⏳ Đang cộng khối lượng ' + ids.length.toLocaleString(LANG) + ' chi tiết…', '⏳ Summing weight of ' + ids.length.toLocaleString(LANG) + ' parts…'), 2500);
    await new Promise((r) => setTimeout(r, 30));
    try {
        const r = await weightOfIds(ids);
        let msg = 'Σ ' + r.n.toLocaleString(LANG) + T2(' chi tiết · ', ' parts · ') + (r.withW ? fmtKg(r.kg) + ' ' + massName() : T2('không có dữ liệu khối lượng trong file', 'no weight data in the file'));
        if (r.withW && r.withW < r.n) msg += T2(' (' + (r.n - r.withW) + ' chi tiết không ghi khối lượng)', ' (' + (r.n - r.withW) + ' parts carry no weight)');
        if (cut) msg += T2(' — chỉ tính ' + MAXN + ' chi tiết đầu', ' — first ' + MAXN + ' parts only');
        toast(msg, 8000);
    } catch (e) { console.warn('sum:', e); toast('⚠️ ' + (e.message || e), 4000); }
};

// ── (2) LỌC THEO TẦNG / LOẠI CẤU KIỆN ────────────────────────────────────────
const filterState = { groups: null, offF: new Set(), offC: new Set(), offP: new Set(), hidden: new Set() };
function filterReset() { filterState.groups = null; filterState.offF.clear(); filterState.offC.clear(); filterState.offP.clear(); filterState.hidden.clear(); }
// v3.12: GIAI ĐOẠN (Phase) nằm trong thuộc tính từng cấu kiện (Tekla: bộ "Tekla Common" → "Phase") → phải đọc, chạy theo yêu cầu.
// Mẹo cho nhanh: nhớ vị trí thuộc tính Phase trong từng bộ theo tên bộ → mỗi cấu kiện chỉ đọc vài dòng.
async function psetsOfId(id) {
    try { return fastState ? fastState.lp.psetsOf(id) : (indexer.getEntityRelations(currentModel, id, 'IsDefinedBy') || []); } catch (e) { return []; }
}
async function phaseCollect() {
    if (!fastState) await ensureIndexed('indexing');
    const ids = dataByLoc([...allGeoIds()]), groups = new Map(), idxOf = new Map(), noPhase = new Set(), psCache = new Map();
    const isPhase = (x) => /^(phase|giai ?đoạn|phase ?name|phase ?number)$/i.test(String(x && x.Name?.value || '').trim());
    for (let i = 0; i < ids.length; i++) {
        let val = null;
        for (const d of await psetsOfId(ids[i])) {
            let hit = psCache.get(d);               // bộ thuộc tính dùng chung cho nhiều cấu kiện → nhớ kết quả
            if (hit === undefined) {
                hit = null;
                const ps = await currentModel.getProperties(d).catch(() => null);
                const hp = ps && ps.HasProperties, nm = ps ? String(ps.Name?.value ?? '') : '';
                if (hp && hp.length && !noPhase.has(nm)) {
                    const k = idxOf.get(nm);
                    const tryAt = async (j) => { const h = hp[j]; if (!h || h.value == null) return false; const x = await currentModel.getProperties(h.value).catch(() => null); if (!isPhase(x)) return false; hit = String(x.NominalValue?.value ?? '').trim(); idxOf.set(nm, j); return true; };
                    if (!(k != null && await tryAt(k))) { let ok = false; for (let j = 0; j < hp.length && !ok; j++) if (j !== k) ok = await tryAt(j); if (!ok && k == null) noPhase.add(nm); }
                }
                if (psCache.size < 400000) psCache.set(d, hit);
            }
            if (hit != null && hit !== '') { val = hit; break; }
        }
        const key = val == null ? '' : val;
        let a = groups.get(key); if (!a) groups.set(key, a = []); a.push(ids[i]);
        await dataTick(i + 1, ids.length, T2('Đọc giai đoạn', 'Reading phases'));
    }
    const out = [...groups].map(([k, a]) => ({ key: 'p:' + k, name: k === '' ? T2('(không ghi giai đoạn)', '(no phase)') : T2('Giai đoạn ', 'Phase ') + k, raw: k, ids: a }));
    out.sort((a, b) => (a.raw === '') - (b.raw === '') || (parseFloat(a.raw) - parseFloat(b.raw)) || String(a.raw).localeCompare(String(b.raw)));
    return out;
}
async function filterCollect() {
    if (filterState.groups) return filterState.groups;
    const geo = allGeoIds(), floors = new Map(), cats = new Map();
    for (const [id, v] of currentModel.data) {
        if (!geo.has(id)) continue;
        const f = (v && v[1] && v[1][0]) || 0, c = (v && v[1] && v[1][1]) || 0;
        let a = floors.get(f); if (!a) floors.set(f, a = []); a.push(id);
        let b = cats.get(c); if (!b) cats.set(c, b = []); b.push(id);
    }
    const fl = [];
    for (const [f, ids] of floors) {
        let name = T2('(không gán tầng)', '(no storey)'), elev = null;
        if (f) { const p = await currentModel.getProperties(f).catch(() => null); if (p) { name = String(p.Name?.value ?? p.LongName?.value ?? ('#' + f)); elev = numOf(p.Elevation?.value); } }
        fl.push({ key: f, name, elev, ids });
    }
    fl.sort((a, b) => (a.elev ?? 1e18) - (b.elev ?? 1e18) || String(a.name).localeCompare(String(b.name)));
    const cl = [...cats].map(([c, ids]) => ({ key: c, name: String(OBC.IfcCategoryMap[c] || c || '?').replace(/^IFC/i, ''), ids })).sort((a, b) => b.ids.length - a.ids.length);
    return (filterState.groups = { floors: fl, cats: cl });
}
function filterApply() {
    const g = filterState.groups; if (!g) return;
    const H = new Set();
    for (const f of g.floors) if (filterState.offF.has(f.key)) for (const id of f.ids) H.add(id);
    for (const c of g.cats) if (filterState.offC.has(c.key)) for (const id of c.ids) H.add(id);
    if (g.phases) for (const ph of g.phases) if (filterState.offP.has(ph.key)) for (const id of ph.ids) H.add(id);
    const show = [], hide = [];
    for (const id of filterState.hidden) if (!H.has(id)) show.push(id);
    for (const id of H) if (!filterState.hidden.has(id)) hide.push(id);
    if (show.length) setIdsHidden(show, false);
    if (hide.length) setIdsHidden(hide, true);
    filterState.hidden = H;
    clearSelection();
}
async function dataRenderFilter(body) {
    dataStatus(T2('⏳ Đang gom tầng và loại…', '⏳ Collecting storeys and types…'));
    const g = await filterCollect(); dataStatus('');
    body.textContent = '';
    body.appendChild(dEl('div', 'd-note', T2('Bỏ tích để ẩn. Một cấu kiện bị ẩn nếu TẦNG hoặc LOẠI của nó bị bỏ tích.', 'Untick to hide. A part is hidden when its STOREY or its TYPE is unticked.')));
    const section = (title, list, off) => {
        body.appendChild(dEl('div', 'd-h', title));
        const wrap = dEl('div', 'f-list');
        for (const it of list) {
            const lab = dEl('label', 'f-row'), cb = document.createElement('input');
            cb.type = 'checkbox'; cb.checked = !off.has(it.key);
            cb.onchange = () => { if (cb.checked) off.delete(it.key); else off.add(it.key); filterApply(); };
            lab.appendChild(cb); lab.appendChild(dEl('span', 'f-name', it.name)); lab.appendChild(dEl('span', 'f-n', it.ids.length.toLocaleString(LANG)));
            wrap.appendChild(lab);
        }
        body.appendChild(wrap);
    };
    section(T2('Tầng', 'Storeys'), g.floors, filterState.offF);
    section(T2('Loại cấu kiện', 'Element types'), g.cats, filterState.offC);
    if (g.phases) {
        if (g.phases.length === 1 && g.phases[0].raw === '') { body.appendChild(dEl('div', 'd-h', T2('Giai đoạn (Phase)', 'Phases'))); body.appendChild(dEl('div', 'd-note', T2('File này không ghi thuộc tính "Phase" cho cấu kiện.', 'This file carries no "Phase" property on its elements.'))); }
        else section(T2('Giai đoạn (Phase)', 'Phases'), g.phases, filterState.offP);
    } else if (dataHasProps()) {
        body.appendChild(dEl('div', 'd-h', T2('Giai đoạn (Phase)', 'Phases')));
        const box = dEl('div', 'd-act');
        box.appendChild(dBtn(T2('Đọc giai đoạn từ thuộc tính', 'Read phases from properties'), () => dataRun(async () => { g.phases = await phaseCollect(); })));
        body.appendChild(box);
        body.appendChild(dEl('div', 'd-note', T2('Phải đọc thuộc tính của mọi cấu kiện — file lớn có thể mất vài phút, bấm Dừng bất cứ lúc nào.', 'Reads the properties of every element — large files can take minutes; press Stop any time.')));
    }
    const act = dEl('div', 'd-act');
    act.appendChild(dBtn(T2('Hiện tất cả', 'Show all'), () => { filterState.offF.clear(); filterState.offC.clear(); filterState.offP.clear(); filterApply(); dataRender(); }, 'primary'));
    body.appendChild(act);
}

// ── (3) GÓC NHÌN ĐÃ LƯU (theo từng file) ─────────────────────────────────────
const viewsKey = () => 'ifc_views:' + ($('file-name').textContent || '');
function viewsLoad() { try { return JSON.parse(localStorage.getItem(viewsKey()) || '[]') || []; } catch (e) { return []; } }
function viewsStore(list) { try { localStorage.setItem(viewsKey(), JSON.stringify(list.slice(0, 30))); } catch (e) {} }
function viewCapture(name) {
    const p = new THREE.Vector3(), tg = new THREE.Vector3();
    world.camera.controls.getPosition(p); world.camera.controls.getTarget(tg);
    return { name, pos: [p.x, p.y, p.z], tgt: [tg.x, tg.y, tg.z], sec: sectionOn ? { n: [sectionNormal.x, sectionNormal.y, sectionNormal.z], v: parseInt($('section-slider').value, 10) || 0 } : null, at: Date.now() };
}
function viewRestore(v) {
    try {
        world.camera.controls.setLookAt(v.pos[0], v.pos[1], v.pos[2], v.tgt[0], v.tgt[1], v.tgt[2], true);
        if (v.sec) { sectionNormal.set(v.sec.n[0], v.sec.n[1], v.sec.n[2]); if (!sectionOn) toggleSection(true); $('section-slider').value = v.sec.v; applySection(v.sec.v); }
        else if (sectionOn) toggleSection(false);
    } catch (e) { console.warn('view:', e); }
}
function dataRenderViews(body) {
    const list = viewsLoad();
    const row = dEl('div', 'd-act'), inp = document.createElement('input');
    inp.type = 'text'; inp.className = 'v-inp'; inp.maxLength = 40; inp.placeholder = T2('Tên góc nhìn (vd. Nút cột C3)', 'View name (e.g. Column C3 joint)');
    row.appendChild(inp);
    row.appendChild(dBtn(T2('＋ Lưu góc nhìn hiện tại', '＋ Save current view'), () => {
        const name = inp.value.trim() || (T2('Góc nhìn ', 'View ') + (list.length + 1));
        list.unshift(viewCapture(name)); viewsStore(list); dataRender();
        toast(T2('⭐ Đã lưu: ', '⭐ Saved: ') + name, 2200);
    }, 'primary'));
    body.appendChild(row);
    body.appendChild(dEl('div', 'd-note', T2('Lưu vị trí camera và mặt cắt đang bật. Góc nhìn gắn với tên file này, lưu trên máy.', 'Stores the camera position and the active section. Views belong to this file name and stay on the device.')));
    if (!list.length) { body.appendChild(dEl('div', 'flp-empty', T2('Chưa có góc nhìn nào.', 'No saved views yet.'))); return; }
    const wrap = dEl('div', 'f-list');
    list.forEach((v, i) => {
        const r = dEl('div', 'f-row');
        r.appendChild(dEl('span', 'f-name', v.name + (v.sec ? ' ✂' : '')));
        r.appendChild(dBtn(T2('Mở', 'Go'), () => { viewRestore(v); $('data-panel').classList.remove('show'); }));
        r.appendChild(dBtn('🗑', () => { list.splice(i, 1); viewsStore(list); dataRender(); }));
        wrap.appendChild(r);
    });
    body.appendChild(wrap);
}

// ── (4) TRẠNG THÁI LẮP DỰNG (lưu trên máy, theo từng file) ───────────────────
const STATUS = [
    { vi: 'Chưa đánh dấu', en: 'Not marked', color: null },
    { vi: 'Đã về công trường', en: 'Delivered', color: '#f59e0b' },
    { vi: 'Đã lắp', en: 'Erected', color: '#3b82f6' },
    { vi: 'Đã nghiệm thu', en: 'Accepted', color: '#22c55e' },
];
const statusState = { map: null, key: '', colorOn: false, applied: null };
const statusKey = () => 'ifc_status:' + ($('file-name').textContent || '');
function statusMap() {
    const k = statusKey();
    if (!statusState.map || statusState.key !== k) { statusState.key = k; try { statusState.map = JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) { statusState.map = {}; } }
    return statusState.map;
}
function statusSave() { try { localStorage.setItem(statusState.key, JSON.stringify(statusState.map)); return true; } catch (e) { toast(T2('⚠️ Bộ nhớ lưu trạng thái đã đầy — hãy xuất CSV rồi xóa bớt.', '⚠️ Status storage is full — export CSV and clear some.'), 5000); return false; } }
function statusClearColor() {
    if (!statusState.colorOn) return;
    if (fastState && fastState.display) { try { fastState.display.setColors(null); } catch (e) {} }
    else if (statusState.applied) for (const [frag, set] of statusState.applied) { try { frag.resetColor(set); } catch (e) {} }
    statusState.applied = null; statusState.colorOn = false;
}
async function statusApplyColor() {
    dataClearColor(); statusClearColor();
    const m = statusMap(), by = [[], [], [], []];
    for (const k in m) { const c = m[k][0]; if (c > 0 && c < 4) by[c].push(parseInt(k, 10)); }
    if (fastState && fastState.display) {
        const col = new Map();
        for (let c = 1; c < 4; c++) { const t3 = new THREE.Color(STATUS[c].color), rgb = [t3.r, t3.g, t3.b]; for (const id of by[c]) col.set(id, rgb); }
        fastState.display.setColors(col);
    } else {
        const applied = new Map();
        for (let c = 1; c < 4; c++) {
            if (!by[c].length) continue;
            const t3 = new THREE.Color(STATUS[c].color), map = currentModel.getFragmentMap(by[c]);
            for (const frag of currentModel.items) { const set = map[frag.id]; if (!set || !set.size) continue; try { frag.setColor(t3, set); } catch (e) { continue; } let a = applied.get(frag); if (!a) applied.set(frag, a = new Set()); for (const id of set) a.add(id); }
        }
        statusState.applied = applied;
    }
    statusState.colorOn = true;
}
async function statusSet(code) {
    if (selectedID == null) return;
    const ids = new Set(selIdSet()); ids.add(selectedID);
    const m = statusMap(), day = new Date().toISOString().slice(0, 10), nm = $('sel-name').textContent || '';
    for (const id of ids) { if (code === 0) delete m[id]; else m[id] = [code, id === selectedID ? nm : '', day]; }
    if (!statusSave()) return;
    if (statusState.colorOn) await statusApplyColor();
    toast((code ? '🚦 ' : '↺ ') + T2(STATUS[code].vi, STATUS[code].en) + ' · ' + ids.size.toLocaleString(LANG) + T2(' mục', ' items'), 2500);
    dataRender();
}
function dataRenderStatus(body) {
    const m = statusMap(), cnt = [0, 0, 0, 0], geo = allGeoIds();
    for (const k in m) { if (geo.has(parseInt(k, 10))) cnt[m[k][0]]++; }
    if (selectedID != null) {
        body.appendChild(dEl('div', 'd-h', T2('Đang chọn: ', 'Selected: ') + ($('sel-name').textContent || '#' + selectedID)));
        const act = dEl('div', 'd-act');
        for (let c = 1; c < 4; c++) { const b = dBtn(T2(STATUS[c].vi, STATUS[c].en), () => statusSet(c)); b.style.borderColor = STATUS[c].color; act.appendChild(b); }
        act.appendChild(dBtn(T2('Bỏ đánh dấu', 'Unmark'), () => statusSet(0)));
        body.appendChild(act);
    } else body.appendChild(dEl('div', 'd-note', T2('Chạm chọn một cấu kiện hoặc cụm trên mô hình, rồi mở lại thẻ này để đánh dấu.', 'Tap a part or an assembly in the model, then reopen this tab to mark it.')));
    body.appendChild(dEl('div', 'd-h', T2('Tổng hợp (theo chi tiết có hình)', 'Summary (parts with geometry)')));
    const wrap = dEl('div', 'f-list');
    for (let c = 1; c < 4; c++) {
        const r = dEl('div', 'f-row'), dot = dEl('span', 'f-dot'); dot.style.background = STATUS[c].color;
        r.appendChild(dot); r.appendChild(dEl('span', 'f-name', T2(STATUS[c].vi, STATUS[c].en))); r.appendChild(dEl('span', 'f-n', cnt[c].toLocaleString(LANG)));
        if (cnt[c]) r.appendChild(dBtn(T2('Bay tới', 'Fly to'), () => { const ids = []; for (const k in m) if (m[k][0] === c) ids.push(parseInt(k, 10)); dataFly(ids.filter((id) => geo.has(id))); }));
        wrap.appendChild(r);
    }
    const r0 = dEl('div', 'f-row'); r0.appendChild(dEl('span', 'f-dot')); r0.appendChild(dEl('span', 'f-name', T2(STATUS[0].vi, STATUS[0].en))); r0.appendChild(dEl('span', 'f-n', Math.max(0, geo.size - cnt[1] - cnt[2] - cnt[3]).toLocaleString(LANG)));
    wrap.appendChild(r0); body.appendChild(wrap);
    const act2 = dEl('div', 'd-act');
    act2.appendChild(dBtn(statusState.colorOn ? T2('Tắt tô màu trạng thái', 'Turn status colours off') : T2('Tô màu theo trạng thái', 'Colour by status'), async () => { if (statusState.colorOn) statusClearColor(); else await statusApplyColor(); dataRender(); }, 'primary'));
    act2.appendChild(dBtn(T2('Xuất CSV', 'Export CSV'), async () => {
        const out = [[T2('Trạng thái lắp dựng', 'Erection status'), dataModelName()], [T2('Ngày xuất', 'Exported'), new Date().toLocaleString(LANG)], ['ExpressID', T2('Tên', 'Name'), 'Tag', T2('Trạng thái', 'Status'), T2('Ngày đánh dấu', 'Marked on')]];
        const keys = Object.keys(m);
        for (let i = 0; i < keys.length; i++) {
            const id = parseInt(keys[i], 10), a = await currentModel.getProperties(id).catch(() => null);
            out.push([id, (a && a.Name?.value) ?? m[keys[i]][1] ?? '', (a && a.Tag?.value) ?? '', T2(STATUS[m[keys[i]][0]].vi, STATUS[m[keys[i]][0]].en), m[keys[i]][2] || '']);
        }
        dataExportCsv('TrangThai_' + dataModelName() + '_' + dataStamp() + '.csv', out);
    }));
    body.appendChild(act2);
    body.appendChild(dEl('div', 'd-note', T2('Trạng thái lưu trên máy này, gắn với tên file và mã ExpressID. Xuất lại IFC từ phần mềm gốc có thể đổi mã — hãy xuất CSV để lưu trữ.', 'Statuses stay on this device, tied to this file name and ExpressIDs. Re-exporting the IFC may renumber IDs — export CSV for your records.')));
}
$('chip-status').onclick = () => dataOpen('status');

// ── (5) HỘP CẮT QUANH LỰA CHỌN ───────────────────────────────────────────────
let clipBoxPlanes = [], clipBase = null; // clipBase: hộp bao lựa chọn (chưa nới)
function applyClipPlanes() { world.renderer.three.clippingPlanes = (sectionOn ? [sectionPlane] : []).concat(clipBoxPlanes); }
function clipBoxOff() { clipBoxPlanes = []; clipBase = null; applyClipPlanes(); $('clipbox-bar').classList.remove('show'); }
// v3.12: thanh trượt nới/thu hộp cắt — 0 = sát lựa chọn, 100 = rộng thêm 3 lần cạnh lớn nhất
function clipBoxApply(v100) {
    if (!clipBase) return 0;
    const sz = clipBase.getSize(new THREE.Vector3()), big = Math.max(sz.x, sz.y, sz.z, 0.1);
    const mg = 0.02 + Math.pow(v100 / 100, 2) * 3 * big, b = clipBase.clone().expandByScalar(mg);
    clipBoxPlanes = [
        new THREE.Plane(new THREE.Vector3(1, 0, 0), -b.min.x), new THREE.Plane(new THREE.Vector3(-1, 0, 0), b.max.x),
        new THREE.Plane(new THREE.Vector3(0, 1, 0), -b.min.y), new THREE.Plane(new THREE.Vector3(0, -1, 0), b.max.y),
        new THREE.Plane(new THREE.Vector3(0, 0, 1), -b.min.z), new THREE.Plane(new THREE.Vector3(0, 0, -1), b.max.z),
    ];
    applyClipPlanes();
    $('clipbox-val').textContent = '+' + (UNIT.len !== 'auto' ? fLen(mg) : mg >= 1 ? mg.toFixed(1) + ' m' : Math.round(mg * 1000) + ' mm');
    return mg;
}
$('chip-box').onclick = () => {
    if (!currentSelMap) return;
    try {
        boxer.reset(); boxer.addFragmentIdMap(currentSelMap);
        const b = boxer.get().clone(); boxer.reset();
        if (!isFinite(b.min.x) || b.isEmpty()) return;
        clipBase = b;
        $('clipbox-slider').value = 26; clipBoxApply(26);
        $('clipbox-off').textContent = T2('✕ Tắt', '✕ Off'); $('clipbox-lbl').textContent = T2('⬚ Hộp cắt', '⬚ Clip box');
        $('clipbox-bar').classList.add('show');
        const sp = b.clone().expandByScalar(0.3).getBoundingSphere(new THREE.Sphere()); world.camera.controls.fitToSphere(sp, true);
        toast(T2('⬚ Chỉ hiện vùng quanh lựa chọn — kéo thanh trượt để nới/thu.', '⬚ Showing only the region around the selection — drag the slider to widen or tighten.'), 3500);
    } catch (e) { console.warn('clipbox:', e); }
};
$('clipbox-off').onclick = clipBoxOff;
$('clipbox-slider').addEventListener('input', (e) => clipBoxApply(+e.target.value));

// ── v3.12: QUÉT MÃ QR TRÊN CẤU KIỆN → TÌM & BAY TỚI ──────────────────────────
// Camera + jsQR (thư viện có sẵn của EasyPDF, nạp khi cần). Dòng đầu của mã QR được coi là tên/mã cấu kiện.
const qr = { stream: null, raf: 0, cv: null, last: 0 };
function qrLoadLib() {
    if (window.jsQR) return Promise.resolve();
    return new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = '../jsqr.js'; sc.onload = () => (window.jsQR ? res() : rej(new Error('jsQR'))); sc.onerror = () => rej(new Error(T2('Không nạp được bộ đọc QR', 'QR reader failed to load'))); document.head.appendChild(sc); });
}
function qrStop() {
    cancelAnimationFrame(qr.raf); qr.raf = 0;
    if (qr.stream) { try { for (const tr of qr.stream.getTracks()) tr.stop(); } catch (e) {} qr.stream = null; }
    try { $('qr-video').srcObject = null; } catch (e) {}
    $('qr-ui').classList.remove('show');
}
function qrFound(txt) {
    qrStop();
    try { if (navigator.vibrate) navigator.vibrate(60); } catch (e) {}
    const code = String(txt).split(/\r?\n/)[0].trim().slice(0, 120);
    if (!code) return;
    $('search-input').value = code; $('search-exact').checked = false;
    toast('🔎 QR: ' + code, 2500);
    runSearch().then(() => { if (/^✗/.test($('search-result').textContent)) { openSearch(); toast(T2('Không có cấu kiện nào khớp mã QR "', 'No element matches QR "') + code + '"', 4000); } });
}
async function qrStart() {
    if (!currentModel) return;
    if (!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)) { toast(T2('Thiết bị này không hỗ trợ quét bằng camera.', 'Camera scanning is not supported on this device.'), 4000); return; }
    closeSearch();
    $('qr-hint').textContent = T2('Đưa mã QR trên cấu kiện vào khung hình', 'Point the camera at the QR code on the part');
    $('qr-cancel').textContent = T2('✕ Hủy', '✕ Cancel');
    $('qr-ui').classList.add('show');
    try {
        await qrLoadLib();
        let st;
        try { st = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } } }); }
        catch (e) { st = await navigator.mediaDevices.getUserMedia({ audio: false, video: true }); }
        if (!$('qr-ui').classList.contains('show')) { for (const tr of st.getTracks()) tr.stop(); return; } // đã hủy trong lúc chờ quyền
        qr.stream = st; const v = $('qr-video'); v.srcObject = st; await v.play().catch(() => {});
        let tick = 0;
        const loop = () => {
            if (!qr.stream) return;
            const now = performance.now();
            if (v.readyState >= 2 && v.videoWidth > 0 && now - qr.last > 110) {
                qr.last = now;
                try {
                    const k = Math.min(1, 800 / Math.max(v.videoWidth, v.videoHeight)), w = Math.max(1, Math.round(v.videoWidth * k)), h = Math.max(1, Math.round(v.videoHeight * k));
                    if (!qr.cv) qr.cv = document.createElement('canvas');
                    if (qr.cv.width !== w || qr.cv.height !== h) { qr.cv.width = w; qr.cv.height = h; }
                    const cx = qr.cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(v, 0, 0, w, h);
                    const id = cx.getImageData(0, 0, w, h), r = window.jsQR(id.data, w, h, { inversionAttempts: (tick++ % 3 === 0) ? 'attemptBoth' : 'dontInvert' });
                    if (r && r.data) { qrFound(r.data); return; }
                } catch (e) { console.warn('QR:', e); }
            }
            qr.raf = requestAnimationFrame(loop);
        };
        qr.raf = requestAnimationFrame(loop);
    } catch (e) {
        qrStop();
        toast('⚠️ ' + (e && e.name === 'NotAllowedError' ? T2('Chưa cấp quyền camera cho Easy PDF.', 'Camera permission was not granted.') : (e && e.message || e)), 5000);
    }
}
$('search-qr').onclick = qrStart; $('qr-cancel').onclick = qrStop;
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') qrStop(); });

// ── (6) CHỤP ẢNH GÓC NHÌN + GHI CHÚ ──────────────────────────────────────────
const shot = { base: null, strokes: [], cur: null, tool: 'pen' };
function shotRedraw() {
    const cv = $('shot-canvas'), g = cv.getContext('2d');
    g.drawImage(shot.base, 0, 0);
    g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#ef4444'; g.fillStyle = '#ef4444'; g.lineWidth = Math.max(3, cv.width / 180);
    for (const s of shot.strokes.concat(shot.cur ? [shot.cur] : [])) {
        if (s.pts.length < 2) continue;
        if (s.tool === 'arrow') {
            const a = s.pts[0], b = s.pts[s.pts.length - 1], ang = Math.atan2(b[1] - a[1], b[0] - a[0]), h = g.lineWidth * 4.5;
            g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
            g.beginPath(); g.moveTo(b[0], b[1]); g.lineTo(b[0] - h * Math.cos(ang - 0.45), b[1] - h * Math.sin(ang - 0.45)); g.lineTo(b[0] - h * Math.cos(ang + 0.45), b[1] - h * Math.sin(ang + 0.45)); g.closePath(); g.fill();
        } else { g.beginPath(); g.moveTo(s.pts[0][0], s.pts[0][1]); for (let i = 1; i < s.pts.length; i++) g.lineTo(s.pts[i][0], s.pts[i][1]); g.stroke(); }
    }
}
function shotOpen() {
    if (!currentModel) return;
    try {
        const three = world.renderer.three, dom = three.domElement;
        three.render(world.scene.three, world.camera.three); // vẽ lại rồi chép NGAY (bộ đệm WebGL không được giữ qua khung hình)
        const base = document.createElement('canvas'); base.width = dom.width; base.height = dom.height;
        const g = base.getContext('2d'); g.drawImage(dom, 0, 0);
        // nhãn phép đo là phần tử HTML → vẽ lại lên ảnh
        const rc = dom.getBoundingClientRect(), k = dom.width / rc.width;
        g.font = '600 ' + Math.round(13 * k) + 'px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
        for (const l of measureLabels) {
            if (l.el.style.display === 'none') continue;
            const x = parseFloat(l.el.style.left) * k, y = parseFloat(l.el.style.top) * k, tx = l.el.textContent, w = g.measureText(tx).width + 14 * k;
            g.fillStyle = 'rgba(15,23,42,.88)'; g.fillRect(x - w / 2, y - 11 * k, w, 22 * k); g.fillStyle = '#fcd34d'; g.fillText(tx, x, y);
        }
        shot.base = base; shot.strokes = []; shot.cur = null;
        const cv = $('shot-canvas'); cv.width = base.width; cv.height = base.height;
        $('shot-note').value = selectedID != null ? ($('sel-name').textContent || '') : '';
        shotRedraw(); $('shot-ui').classList.add('show');
    } catch (e) { console.warn('shot:', e); toast('⚠️ ' + (e.message || e), 4000); }
}
function shotClose() { $('shot-ui').classList.remove('show'); shot.base = null; shot.strokes = []; }
function shotSave() {
    const cv = $('shot-canvas'), k = cv.width / 412, bar = Math.round(46 * Math.max(1, k));
    const out = document.createElement('canvas'); out.width = cv.width; out.height = cv.height + bar;
    const g = out.getContext('2d'); g.drawImage(cv, 0, 0);
    g.fillStyle = '#0f172a'; g.fillRect(0, cv.height, out.width, bar);
    g.fillStyle = '#e2e8f0'; g.textBaseline = 'middle'; g.font = '600 ' + Math.round(bar * 0.3) + 'px sans-serif';
    const note = $('shot-note').value.trim(), d = new Date(), p2 = (n) => String(n).padStart(2, '0');
    const stamp = p2(d.getDate()) + '/' + p2(d.getMonth() + 1) + '/' + d.getFullYear() + ' ' + p2(d.getHours()) + ':' + p2(d.getMinutes());
    g.fillText((note || dataModelName()).slice(0, 70), Math.round(bar * 0.25), cv.height + bar * 0.32);
    g.fillStyle = '#94a3b8'; g.font = Math.round(bar * 0.24) + 'px sans-serif';
    g.fillText((note ? dataModelName() + ' · ' : '') + stamp, Math.round(bar * 0.25), cv.height + bar * 0.72);
    const name = 'IFC_' + dataModelName().slice(0, 50) + '_' + dataStamp() + '.png', url = out.toDataURL('image/png');
    if (EMBED) { try { window.parent.postMessage({ type: 'easypdf-ifc-save-png', name, dataUrl: url }, location.origin); } catch (e) {} }
    else { const a = document.createElement('a'); a.href = url; a.download = name; a.click(); }
    toast('📸 ' + name, 3000);
    shotClose();
}
{
    const cv = $('shot-canvas');
    const at = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; };
    cv.addEventListener('pointerdown', (e) => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {} shot.cur = { tool: shot.tool, pts: [at(e)] }; });
    cv.addEventListener('pointermove', (e) => { if (!shot.cur) return; e.preventDefault(); shot.cur.pts.push(at(e)); shotRedraw(); });
    const end = () => { if (!shot.cur) return; if (shot.cur.pts.length > 1) shot.strokes.push(shot.cur); shot.cur = null; shotRedraw(); };
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
    const setTool = (tl) => { shot.tool = tl; $('shot-pen').classList.toggle('on', tl === 'pen'); $('shot-arrow').classList.toggle('on', tl === 'arrow'); };
    $('shot-pen').onclick = () => setTool('pen'); $('shot-arrow').onclick = () => setTool('arrow');
    $('shot-undo').onclick = () => { shot.strokes.pop(); shotRedraw(); };
    $('shot-save').onclick = shotSave; $('shot-close').onclick = shotClose;
    $('btn-shot').onclick = shotOpen;
}
window.__ifcTest2 = { filterState, filterCollect, filterApply, phaseCollect, clipBoxApply, qrStart, statusSet, statusApplyColor, statusState, viewCapture, viewRestore, weightOfIds, shot, clip: () => clipBoxPlanes.length };


// ═══ v3.15: NGĂN XẾP Ở ĐÁY + NÚT "⋯ THÊM" CỦA THANH CHỌN ═════════════════════
{
    const dock = $('dock'), more = $('sel-more'), mb = $('chip-more');
    const tcol = $('toolcol');
    const setH = () => {
        const r = dock.getBoundingClientRect();
        document.documentElement.style.setProperty('--dock-h', Math.round(r.height) + 'px');
        // cột nút bên phải không đủ chỗ phía trên ngăn xếp → xếp 2 cột (khỏi bị ngăn xếp đè lên nút cuối cột)
        const n = [...tcol.children].filter((e) => getComputedStyle(e).display !== 'none').length, need = 64 + n * 44 + Math.max(0, n - 1) * 8 + 10;
        document.body.classList.toggle('tc2', r.top < need);
    };
    addEventListener('resize', setH);
    try { new ResizeObserver(setH).observe(dock); } catch (e) {}
    setH();
    const cb = $('coord-bar');
    try { new MutationObserver(() => document.body.classList.toggle('coordshow', cb.classList.contains('show'))).observe(cb, { attributes: true, attributeFilter: ['class'] }); } catch (e) {}
    const closeMore = () => { more.classList.remove('show'); mb.setAttribute('aria-expanded', 'false'); };
    mb.onclick = (e) => { e.stopPropagation(); const on = !more.classList.contains('show'); more.classList.toggle('show', on); mb.setAttribute('aria-expanded', String(on)); };
    more.addEventListener('click', (e) => { if (e.target.closest('button')) setTimeout(closeMore, 0); });
    document.addEventListener('pointerdown', (e) => { if (more.classList.contains('show') && !e.target.closest('#sel-more,#chip-more')) closeMore(); }, true);
    window.__closeSelMore = closeMore;
    window.__selMoreLang = () => {
        $('chip-sum').textContent = 'Σ ' + massName();
        $('chip-status').textContent = T2('🚦 Trạng thái', '🚦 Status');
        $('chip-box').textContent = T2('⬚ Hộp cắt', '⬚ Clip box');
        mb.title = T2('Thêm', 'More'); $('chip-clear').setAttribute('aria-label', T2('Bỏ chọn', 'Deselect'));
        // màn hẹp (≤380 px): bỏ biểu tượng đầu nhãn của 2 nút dài để cả hàng vừa một dòng
        const narrow = innerWidth <= 380, strip = (s) => String(s).replace(/^[^\p{L}\p{N}]+/u, '');
        $('chip-props').textContent = narrow ? strip(t('props')) : t('props');
        $('chip-zoomsel').textContent = narrow ? strip(t('zoomSel')) : t('zoomSel');
    };
    window.__selMoreLang();
    addEventListener('resize', () => window.__selMoreLang());
}
// ═══ v3.02: nút Back — đóng từng lớp giao diện, lớp trên cùng trước; hết lớp mới trả false (EasyPDF thoát trình xem) ═══
function ifcBackStep() {
    const shown = (id) => { const e = $(id); return !!e && e.classList.contains('show'); };
    if (shown('heavy-panel') || shown('loading')) return false;    // đang chọn cách mở / đang nạp → thoát hẳn
    if (shown('shot-ui')) { shotClose(); return true; } // v3.11
    if (shown('sel-more')) { window.__closeSelMore && window.__closeSelMore(); return true; } // v3.15
    if (shown('qr-ui')) { qrStop(); return true; } // v3.12
    if (shown('prop-panel')) { $('prop-panel').classList.remove('show'); return true; }
    if (shown('data-panel')) { $('data-panel').classList.remove('show'); return true; }
    if (shown('search-panel')) { closeSearch(); return true; }
    if (shown('file-list-panel')) { closeFileList(); return true; }
    if (shown('settings-pop') || shown('views-pop')) { $('settings-pop').classList.remove('show'); $('views-pop').classList.remove('show'); return true; }
    if (measureMode) { $('btn-measure').click(); return true; }
    if (sectionOn) { toggleSection(false); return true; }
    if (clipBoxPlanes.length) { clipBoxOff(); return true; } // v3.11
    if (shown('sel-chip')) { clearSelection(); return true; }
    return false;
}

// ═══ EasyPDF v2.89: CHẠY NHÚNG TRONG EASYPDF ════════════════════════════════
// Trang được EasyPDF mở trong <iframe src="ifc/index.html?embed=1">. Khối này chạy SAU khi
// engine đã sẵn sàng (sau các lệnh await cấp cao ở trên), nên báo "ready" là an toàn.
// Giao tiếp chỉ bằng postMessage cùng nguồn gốc; không dùng chung biến với EasyPDF.
const EMBED = (() => { try { return new URLSearchParams(location.search).get('embed') === '1' && window.parent !== window; } catch (e) { return false; } })();
if (EMBED) {
    document.body.classList.add('embed');
    const toParent = (msg) => { try { window.parent.postMessage(msg, location.origin); } catch (e) {} };
    $('ddc-back').addEventListener('click', () => { if (!ifcBackStep()) toParent({ type: 'easypdf-ifc-close' }); });
    $('ddc-home').addEventListener('click', () => toParent({ type: 'easypdf-ifc-close' }));
    window.addEventListener('message', async (ev) => {
        if (ev.origin !== location.origin || ev.source !== window.parent) return;
        const d = ev.data || {};
        if (d.type === 'easypdf-ifc-back') { toParent({ type: 'easypdf-ifc-back-result', handled: ifcBackStep() }); return; }
        if (d.type !== 'easypdf-ifc-open' || !(d.file || (d.src && d.src.url))) return;
        try {
            if (d.src && d.src.url) { // v2.90: đọc theo khúc, không chép cả file vào RAM JS
                const name = d.name || (d.file && d.file.name) || 'model.ifc';
                const rd = makeRangeReader(d.src.url, d.src.size);
                if (rd) { await loadIfcFile({ __disk: true, uri: d.src.url, size: rd.size, name, __reader: rd, __file: (d.file instanceof Blob) ? d.file : null }, name); return; }
                console.warn('IFC: nguồn không đọc được theo khúc — nạp cả tệp như cũ');
                if (!d.file) {
                    // v3.10: tải một lượt (không Range) thành Blob — không chép vào bộ nhớ JS; file lớn được bộ đọc nhanh đọc thẳng từ Blob
                    try { $('loading').classList.add('show'); $('loading-text').textContent = (LANG === 'vi') ? '📥 Đang nhận file từ điện thoại…' : '📥 Receiving the file…'; } catch (e) {}
                    const r = await fetch(d.src.url, { cache: 'no-store' });
                    if (!r.ok) throw new Error('HTTP ' + r.status);
                    const blob = await r.blob();
                    await loadIfcFile(new File([blob], name, { type: 'application/octet-stream' }), name);
                    return;
                }
            }
            await loadIfcFile(d.file, d.name || d.file.name);
        }
        catch (e) { console.error('EasyPDF → IFC:', e); }
    });
    toParent({ type: 'easypdf-ifc-ready' });
}
