# Easy PDF 4.3.1 (bản web)

Trình xem/sửa PDF, Word, Excel, PowerPoint, ảnh, bản vẽ DWG/DXF và mô hình 3D (IFC, GLB, STL, OBJ, FBX, STEP). Chạy hoàn toàn trên trình duyệt, không tải tài liệu lên máy chủ.

## Đưa lên GitHub Pages
1. Tạo repository mới (hoặc dùng repo đang có), đưa **toàn bộ nội dung thư mục này** vào gốc repo (kể cả file ẩn `.nojekyll` và thư mục `ifc/`).
2. Vào **Settings → Pages → Build and deployment**: Source = *Deploy from a branch*, chọn nhánh `main`, thư mục `/ (root)`.
3. Chờ 1–2 phút, mở `https://<tên-tài-khoản>.github.io/<tên-repo>/`.

## Cấu trúc
- `index.html` — trang chính (kèm nút tải bản Android trên Google Play)
- `app-01.js … app-19.js` — mã phần mềm, nạp theo thứ tự trong `index.html`
- `lib-*.js`, `pdf.worker.js`, `xlsx.js` (chỉ nạp khi nhập Excel/CSV cho nhãn QR), `jsqr.js`, `qrcode.js` — thư viện bên thứ ba
- `ocr-*.js`, `vie.traineddata.gz` — nhận dạng chữ (OCR)
- `ifc/` — trình xem 3D (IFC, GLB, STL, OBJ, FBX, STEP)
- `cad/` — trình xem bản vẽ DWG/DXF
- `fonts/` — phông chữ
- `MODULES.txt` — bản đồ module
- `.nojekyll` — bắt buộc, để GitHub không xử lý lại thư mục

Giữ nguyên tên và vị trí các tệp; không đổi chữ hoa/thường.
