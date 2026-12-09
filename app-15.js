
  /* ================= HẾT v3.21 MODULE calc ================= */
  /* ================= v3.22: MODULE i18n — bản dịch đủ 8 ngôn ngữ cho máy tính nổi, thao tác Excel, thông báo CAD (SINH TỰ ĐỘNG bởi tools/i18n-322/dich.cjs) ================= */
  (function(){
    try{
      Object.assign(I18N,{
        "Tự động":{"en":"Auto","id":"Otomatis","ko":"자동","ja":"自動","zh-CN":"自动","fil":"Awtomatiko","hi":"ऑटो"},
        "Xám":{"en":"Gray","id":"Abu-abu","ko":"회색조","ja":"グレー","zh-CN":"灰度","fil":"Gray","hi":"ग्रे"},
        "Đen trắng":{"en":"Black & white","id":"Hitam putih","ko":"흑백","ja":"白黒","zh-CN":"黑白","fil":"Itim at puti","hi":"ब्लैक एंड व्हाइट"},
        "Lưu ảnh":{"en":"Save images","id":"Simpan gambar","ko":"이미지 저장","ja":"画像を保存","zh-CN":"保存图片","fil":"I-save ang larawan","hi":"इमेज सहेजें"},
        "Xuất {n} trang thành tệp PDF?":{"en":"Export {n} page(s) as a PDF file?","id":"Ekspor {n} halaman sebagai berkas PDF?","ko":"{n}페이지를 PDF 파일로 내보낼까요?","ja":"{n} ページを PDF ファイルとして書き出しますか？","zh-CN":"将 {n} 页导出为 PDF 文件？","fil":"I-export ang {n} pahina bilang PDF file?","hi":"{n} पेज PDF फ़ाइल के रूप में निर्यात करें?"},
        "Đang lưu ảnh {a}/{b}…":{"en":"Saving image {a}/{b}…","id":"Menyimpan gambar {a}/{b}…","ko":"이미지 저장 중 {a}/{b}…","ja":"画像を保存中 {a}/{b}…","zh-CN":"正在保存图片 {a}/{b}…","fil":"Sine-save ang larawan {a}/{b}…","hi":"इमेज सहेजी जा रही है {a}/{b}…"},
        "Đã lưu {n} ảnh vào Download/EasyPDF.":{"en":"Saved {n} image(s) to Download/EasyPDF.","id":"{n} gambar disimpan ke Download/EasyPDF.","ko":"이미지 {n}개를 Download/EasyPDF에 저장했습니다.","ja":"{n} 枚の画像を Download/EasyPDF に保存しました。","zh-CN":"已将 {n} 张图片保存到 Download/EasyPDF。","fil":"Na-save ang {n} larawan sa Download/EasyPDF.","hi":"{n} इमेज Download/EasyPDF में सहेजी गईं।"},
        "Đã lưu {n} ảnh.":{"en":"Saved {n} image(s).","id":"{n} gambar disimpan.","ko":"이미지 {n}개를 저장했습니다.","ja":"{n} 枚の画像を保存しました。","zh-CN":"已保存 {n} 张图片。","fil":"Na-save ang {n} larawan.","hi":"{n} इमेज सहेजी गईं।"},
        "Không lưu được ảnh trang {a}.":{"en":"Could not save the image of page {a}.","id":"Gambar halaman {a} tidak dapat disimpan.","ko":"{a}페이지 이미지를 저장하지 못했습니다.","ja":"{a} ページの画像を保存できませんでした。","zh-CN":"无法保存第 {a} 页的图片。","fil":"Hindi ma-save ang larawan ng pahina {a}.","hi":"पेज {a} की इमेज सहेजी नहीं जा सकी।"},
        "Ảnh gốc":{"en":"Original","id":"Asli","ko":"원본","ja":"オリジナル","zh-CN":"原图","fil":"Orihinal","hi":"मूल"},
        "Độ đậm chữ":{"en":"Text darkness","id":"Ketebalan teks","ko":"글자 진하기","ja":"文字の濃さ","zh-CN":"文字深浅","fil":"Kapal ng teksto","hi":"अक्षरों का गहरापन"},
        "Kéo sang phải nếu chữ còn nhạt, sang trái nếu nét bị đậm hoặc dính. Chạm đúp để về mặc định.":{"en":"Drag right if the text is still faint, left if strokes look too heavy or merge. Double-tap to reset.","id":"Geser ke kanan jika teks masih pudar, ke kiri jika garis terlalu tebal atau menyatu. Ketuk dua kali untuk mengatur ulang.","ko":"글자가 흐리면 오른쪽, 획이 너무 굵거나 붙으면 왼쪽으로 끄세요. 두 번 탭하면 기본값으로 돌아갑니다.","ja":"文字が薄ければ右へ、線が太すぎたり潰れたりする場合は左へ。ダブルタップで既定値に戻ります。","zh-CN":"文字仍浅则向右拖，笔画过粗或粘连则向左拖。双击恢复默认。","fil":"I-drag pakanan kung malabo pa ang teksto, pakaliwa kung masyadong makapal o nagdidikit ang guhit. I-double tap para i-reset.","hi":"अक्षर फीके हों तो दाएँ, रेखाएँ बहुत मोटी या जुड़ी हों तो बाएँ खींचें। डिफ़ॉल्ट के लिए दो बार टैप करें।"},
        "Nâng cao":{"en":"Advanced","id":"Lanjutan","ko":"고급","ja":"詳細設定","zh-CN":"高级","fil":"Advanced","hi":"उन्नत"},
        "Camera của máy":{"en":"Phone camera app","id":"Aplikasi kamera ponsel","ko":"휴대폰 카메라 앱","ja":"スマホのカメラアプリ","zh-CN":"手机相机应用","fil":"Camera app ng telepono","hi":"फ़ोन का कैमरा ऐप"},
        "Mở ứng dụng camera của điện thoại: ảnh nét nhất (tự lấy nét, HDR).":{"en":"Opens your phone's camera app: the sharpest photos (autofocus, HDR).","id":"Membuka aplikasi kamera ponsel: foto paling tajam (fokus otomatis, HDR).","ko":"휴대폰 카메라 앱을 엽니다: 가장 선명한 사진(자동 초점, HDR).","ja":"スマホのカメラアプリを開きます：最も鮮明な写真（オートフォーカス、HDR）。","zh-CN":"打开手机相机应用：照片最清晰（自动对焦、HDR）。","fil":"Binubuksan ang camera app ng telepono: pinakamalinaw na larawan (autofocus, HDR).","hi":"फ़ोन का कैमरा ऐप खोलता है: सबसे साफ़ फ़ोटो (ऑटोफ़ोकस, HDR)।"},
        "Nếu vừa cho phép camera, hãy bấm lại \"Camera của máy\".":{"en":"If you just allowed the camera, tap \"Phone camera app\" again.","id":"Jika Anda baru mengizinkan kamera, ketuk \"Aplikasi kamera ponsel\" lagi.","ko":"방금 카메라를 허용했다면 \"휴대폰 카메라 앱\"을 다시 누르세요.","ja":"カメラを許可した直後の場合は、もう一度「スマホのカメラアプリ」をタップしてください。","zh-CN":"如果刚允许了相机，请再次点按“手机相机应用”。","fil":"Kung kapapayag mo lang sa camera, i-tap muli ang \"Camera app ng telepono\".","hi":"अगर आपने अभी कैमरा की अनुमति दी है, तो \"फ़ोन का कैमरा ऐप\" फिर से टैप करें।"},
        "Chụp lại":{"en":"Retake","id":"Ambil ulang","ko":"다시 촬영","ja":"撮り直す","zh-CN":"重拍","fil":"Kunan muli","hi":"फिर से लें"},
        "Chụp lại trang {a}: đưa tờ giấy vào khung rồi bấm nút chụp.":{"en":"Retake page {a}: place the paper in view and tap the shutter.","id":"Ambil ulang halaman {a}: letakkan kertas dalam bingkai lalu ketuk tombol rana.","ko":"{a}페이지 다시 촬영: 종이를 화면에 맞추고 셔터를 누르세요.","ja":"{a} ページを撮り直し：紙を枠内に入れてシャッターをタップ。","zh-CN":"重拍第 {a} 页：将纸张放入画面后点按快门。","fil":"Kunan muli ang pahina {a}: ilagay ang papel sa frame at i-tap ang shutter.","hi":"पेज {a} फिर से लें: कागज़ को फ़्रेम में रखें और शटर टैप करें।"},
        "Ảnh trang này độ phân giải thấp ({w}px) — đưa máy lại gần hoặc dùng Camera của máy.":{"en":"This page has low resolution ({w}px) — move closer or use the phone camera app.","id":"Resolusi halaman ini rendah ({w}px) — dekatkan ponsel atau gunakan aplikasi kamera ponsel.","ko":"이 페이지는 해상도가 낮습니다({w}px). 더 가까이 찍거나 휴대폰 카메라 앱을 사용하세요.","ja":"このページは解像度が低いです（{w}px）。近づいて撮るか、スマホのカメラアプリを使ってください。","zh-CN":"此页分辨率较低（{w}px）——请靠近拍摄或使用手机相机应用。","fil":"Mababa ang resolution ng pahinang ito ({w}px) — lumapit o gamitin ang camera app ng telepono.","hi":"इस पेज का रिज़ॉल्यूशन कम है ({w}px) — पास से लें या फ़ोन का कैमरा ऐप इस्तेमाल करें।"},
        "Đưa máy lại gần để chữ rõ hơn":{"en":"Move closer so the text is sharper","id":"Dekatkan ponsel agar teks lebih tajam","ko":"글자가 선명하도록 더 가까이 대세요","ja":"文字がはっきりするよう近づけてください","zh-CN":"靠近一些，文字会更清晰","fil":"Lumapit para mas malinaw ang teksto","hi":"अक्षर साफ़ आएँ, इसलिए फ़ोन पास लाएँ"},
        "Nhỏ ≈150 dpi · Chuẩn ≈210 dpi · Cao 300 dpi (khổ A4; mức Cao phóng mịn khi ảnh chụp thiếu chi tiết)":{"en":"Small ≈150 dpi · Standard ≈210 dpi · High 300 dpi (A4; High smoothly upscales when the photo lacks detail)","id":"Kecil ≈150 dpi · Standar ≈210 dpi · Tinggi 300 dpi (A4; Tinggi memperbesar halus bila foto kurang detail)","ko":"작게 ≈150 dpi · 표준 ≈210 dpi · 높게 300 dpi (A4, 사진 해상도가 부족하면 높게에서 부드럽게 확대)","ja":"小 ≈150 dpi · 標準 ≈210 dpi · 高 300 dpi（A4。写真の解像度が足りない場合、高は滑らかに拡大）","zh-CN":"小 ≈150 dpi · 标准 ≈210 dpi · 高 300 dpi（A4；照片细节不足时“高”会平滑放大）","fil":"Maliit ≈150 dpi · Standard ≈210 dpi · Mataas 300 dpi (A4; pinalalaki nang makinis ng Mataas kapag kulang ang detalye ng larawan)","hi":"छोटा ≈150 dpi · मानक ≈210 dpi · उच्च 300 dpi (A4; फ़ोटो में बारीकी कम हो तो उच्च सहज रूप से बड़ा करता है)"},
        "Duỗi giấy cong":{"en":"Flatten curved paper","id":"Ratakan kertas melengkung","ko":"휜 종이 펴기","ja":"曲がった紙を平らに","zh-CN":"展平弯曲纸张","fil":"Ituwid ang baluktot na papel","hi":"मुड़ा कागज़ सीधा करें"},
        "Đã tự duỗi giấy cong / chỉnh nghiêng. Tắt ở thẻ Cắt khung nếu thấy sai.":{"en":"Curved paper flattened / skew corrected automatically. Turn it off in Crop frame if it looks wrong.","id":"Kertas melengkung diratakan / kemiringan dikoreksi otomatis. Matikan di Bingkai potong jika terlihat salah.","ko":"휜 종이와 기울기를 자동으로 보정했습니다. 이상하면 자르기 프레임에서 끄세요.","ja":"紙の曲がり・傾きを自動補正しました。おかしい場合は「切り抜き枠」でオフにしてください。","zh-CN":"已自动展平弯曲纸张 / 校正倾斜。若效果不对，请在“裁剪框”中关闭。","fil":"Awtomatikong itinuwid ang baluktot na papel / pagkiling. I-off sa Crop frame kung mukhang mali.","hi":"मुड़ा कागज़ / झुकाव अपने-आप ठीक किया गया। गलत लगे तो क्रॉप फ़्रेम में बंद करें।"},
        "Giữ máy song song với tờ giấy":{"en":"Hold the phone parallel to the paper","id":"Pegang ponsel sejajar dengan kertas","ko":"휴대폰을 종이와 평행하게 드세요","ja":"スマホを紙と平行に構えてください","zh-CN":"让手机与纸面保持平行","fil":"Hawakan ang telepono nang kahanay ng papel","hi":"फ़ोन को कागज़ के समानांतर रखें"},
        "Có lóa sáng trên giấy — nghiêng máy hoặc tắt đèn.":{"en":"Glare on the paper — tilt the phone or turn off the light.","id":"Ada silau di kertas — miringkan ponsel atau matikan lampu.","ko":"종이에 빛 반사가 있습니다 — 휴대폰을 기울이거나 조명을 끄세요.","ja":"紙に反射があります — スマホを傾けるかライトを消してください。","zh-CN":"纸上有反光——请倾斜手机或关灯。","fil":"May silaw sa papel — ikiling ang telepono o patayin ang ilaw.","hi":"कागज़ पर चमक है — फ़ोन झुकाएँ या लाइट बंद करें।"},
        "Trang này có vùng lóa sáng — nên chụp lại (nghiêng máy, tắt đèn flash).":{"en":"This page has glare — consider retaking it (tilt the phone, turn off the flash).","id":"Halaman ini ada silau — sebaiknya ambil ulang (miringkan ponsel, matikan flash).","ko":"이 페이지에 빛 반사가 있습니다 — 다시 촬영하세요(휴대폰 기울이기, 플래시 끄기).","ja":"このページに反射があります — 撮り直しをおすすめします（スマホを傾ける、フラッシュを切る）。","zh-CN":"此页有反光——建议重拍（倾斜手机，关闭闪光灯）。","fil":"May silaw ang pahinang ito — kunan muli (ikiling ang telepono, patayin ang flash).","hi":"इस पेज पर चमक है — फिर से लें (फ़ोन झुकाएँ, फ़्लैश बंद करें)।"},
        "Bỏ ghim dòng/cột":{"en":"Unfreeze rows/columns","id":"Lepas pembekuan baris/kolom","ko":"행/열 고정 해제","ja":"行/列の固定を解除","zh-CN":"取消冻结行/列","fil":"I-unfreeze ang mga row/column","hi":"पंक्ति/स्तंभ की फ़्रीज़ हटाएँ"},
        "Trả cỡ ô về như tệp":{"en":"Restore cell sizes from file","id":"Kembalikan ukuran sel sesuai berkas","ko":"파일 기준으로 셀 크기 복원","ja":"ファイルのセルサイズに戻す","zh-CN":"恢复为文件中的单元格大小","fil":"Ibalik ang laki ng cell ayon sa file","hi":"सेल का आकार फ़ाइल के अनुसार लौटाएँ"},
        "Đã bỏ ghim.":{"en":"Unfrozen.","id":"Pembekuan dilepas.","ko":"고정을 해제했습니다.","ja":"固定を解除しました。","zh-CN":"已取消冻结。","fil":"Na-unfreeze na.","hi":"फ़्रीज़ हटा दिया गया।"},
        "Cột # vừa chữ":{"en":"Column # fitted","id":"Kolom # disesuaikan","ko":"열 # 너비 맞춤","ja":"列 # を文字に合わせました","zh-CN":"列 # 已自适应宽度","fil":"Na-fit ang column #","hi":"कॉलम # फ़िट किया गया"},
        "Dòng # vừa nội dung":{"en":"Row # fitted","id":"Baris # disesuaikan","ko":"행 # 높이 맞춤","ja":"行 # を内容に合わせました","zh-CN":"行 # 已自适应高度","fil":"Na-fit ang row #","hi":"पंक्ति # फ़िट की गई"},
        "ký tự":{"en":"chars","id":"karakter","ko":"자","ja":"文字","zh-CN":"个字符","fil":"karakter","hi":"वर्ण"},
        "Đã trả cỡ ô về như tệp.":{"en":"Cell sizes restored from the file.","id":"Ukuran sel dikembalikan sesuai berkas.","ko":"셀 크기를 파일 기준으로 복원했습니다.","ja":"セルサイズをファイルの設定に戻しました。","zh-CN":"已恢复为文件中的单元格大小。","fil":"Naibalik ang laki ng mga cell ayon sa file.","hi":"सेल का आकार फ़ाइल के अनुसार लौटा दिया गया।"},
        "Không mở được bản vẽ CAD:":{"en":"Could not open the CAD drawing: ","id":"Tidak dapat membuka gambar CAD: ","ko":"CAD 도면을 열 수 없습니다: ","ja":"CAD図面を開けませんでした: ","zh-CN":"无法打开 CAD 图纸：","fil":"Hindi mabuksan ang CAD drawing: ","hi":"CAD ड्रॉइंग नहीं खुल सकी: "},
        "Không mở được mô hình IFC:":{"en":"Could not open the IFC model: ","id":"Tidak dapat membuka model IFC: ","ko":"IFC 모델을 열 수 없습니다: ","ja":"IFCモデルを開けませんでした: ","zh-CN":"无法打开 IFC 模型：","fil":"Hindi mabuksan ang IFC model: ","hi":"IFC मॉडल नहीं खुल सका: "},
        "Trình xem CAD cần chạy qua máy chủ web nên không mở được khi bạn mở trực tiếp index.html từ ổ đĩa (file://). Hãy dùng ứng dụng Android hoặc chạy qua máy chủ web.":{"en":"The CAD viewer needs a web server and cannot run when index.html is opened directly from disk (file://). Use the Android app or serve it over HTTP.","id":"Penampil CAD memerlukan server web sehingga tidak bisa dijalankan saat index.html dibuka langsung dari disk (file://). Gunakan aplikasi Android atau jalankan lewat server web.","ko":"CAD 뷰어는 웹 서버가 필요하여 index.html을 디스크에서 직접(file://) 열면 실행되지 않습니다. Android 앱을 사용하거나 웹 서버로 실행하세요.","ja":"CADビューアは Web サーバーが必要なため、index.html をディスクから直接（file://）開くと動作しません。Android アプリを使うか、Web サーバー経由で実行してください。","zh-CN":"CAD 查看器需要通过 Web 服务器运行，直接从磁盘（file://）打开 index.html 时无法使用。请使用 Android 应用或通过 Web 服务器运行。","fil":"Kailangan ng CAD viewer ng web server kaya hindi ito gagana kapag direktang binuksan ang index.html mula sa disk (file://). Gamitin ang Android app o patakbuhin sa web server.","hi":"CAD व्यूअर को वेब सर्वर चाहिए, इसलिए index.html को सीधे डिस्क (file://) से खोलने पर यह नहीं चलेगा। Android ऐप का उपयोग करें या वेब सर्वर से चलाएँ।"},
        "Không tìm thấy thư mục cad/ cạnh index.html. Hãy chép CẢ thư mục cad (gồm index.html, cad.js, libs) lên cùng chỗ với index.html.":{"en":"The cad/ folder was not found next to index.html. Copy the WHOLE cad folder (index.html, cad.js, libs) to the same place as index.html.","id":"Folder cad/ tidak ditemukan di samping index.html. Salin SELURUH folder cad (berisi index.html, cad.js, libs) ke tempat yang sama dengan index.html.","ko":"index.html 옆에 cad/ 폴더가 없습니다. cad 폴더 전체(index.html, cad.js, libs 포함)를 index.html과 같은 위치에 복사하세요.","ja":"index.html と同じ場所に cad/ フォルダが見つかりません。cad フォルダ全体（index.html、cad.js、libs を含む）を index.html と同じ場所にコピーしてください。","zh-CN":"在 index.html 旁边找不到 cad/ 文件夹。请将整个 cad 文件夹（含 index.html、cad.js、libs）复制到与 index.html 相同的位置。","fil":"Hindi makita ang folder na cad/ sa tabi ng index.html. Kopyahin ang BUONG cad folder (kasama ang index.html, cad.js, libs) sa parehong lugar ng index.html.","hi":"index.html के पास cad/ फ़ोल्डर नहीं मिला। पूरा cad फ़ोल्डर (index.html, cad.js, libs सहित) index.html वाली जगह पर कॉपी करें।"},
        "Chiều dài":{"en":"Length","id":"Panjang","ko":"길이","ja":"長さ","zh-CN":"长度","fil":"Haba","hi":"लंबाई"},
        "Diện tích":{"en":"Area","id":"Luas","ko":"면적","ja":"面積","zh-CN":"面积","fil":"Lawak","hi":"क्षेत्रफल"},
        "Thể tích":{"en":"Volume","id":"Volume","ko":"부피","ja":"体積","zh-CN":"体积","fil":"Volume","hi":"आयतन"},
        "Khối lượng":{"en":"Mass","id":"Massa","ko":"질량","ja":"質量","zh-CN":"质量","fil":"Masa","hi":"द्रव्यमान"},
        "Lực":{"en":"Force","id":"Gaya","ko":"힘","ja":"力","zh-CN":"力","fil":"Puwersa","hi":"बल"},
        "Áp suất / ứng suất":{"en":"Pressure / stress","id":"Tekanan / tegangan","ko":"압력 / 응력","ja":"圧力 / 応力","zh-CN":"压力 / 应力","fil":"Presyon / stress","hi":"दाब / प्रतिबल"},
        "Mô-men":{"en":"Torque","id":"Momen","ko":"모멘트","ja":"モーメント","zh-CN":"力矩","fil":"Torque","hi":"बल आघूर्ण"},
        "Góc":{"en":"Angle","id":"Sudut","ko":"각도","ja":"角度","zh-CN":"角度","fil":"Anggulo","hi":"कोण"},
        "Nhiệt độ":{"en":"Temperature","id":"Suhu","ko":"온도","ja":"温度","zh-CN":"温度","fil":"Temperatura","hi":"तापमान"},
        "Tốc độ":{"en":"Speed","id":"Kecepatan","ko":"속도","ja":"速度","zh-CN":"速度","fil":"Bilis","hi":"गति"},
        "lít":{"en":"L","id":"L","ko":"L","ja":"L","zh-CN":"L","fil":"L","hi":"L"},
        "tấn":{"en":"tonne","id":"ton","ko":"톤","ja":"トン","zh-CN":"吨","fil":"tonelada","hi":"टन"},
        "tấn lực":{"en":"tonne-force","id":"ton-gaya","ko":"톤힘","ja":"トン重","zh-CN":"吨力","fil":"tonelada-puwersa","hi":"टन-बल"},
        "độ":{"en":"deg","id":"derajat","ko":"도","ja":"度","zh-CN":"度","fil":"digri","hi":"अंश"},
        "mm/phút":{"en":"mm/min","id":"mm/menit","ko":"mm/분","ja":"mm/分","zh-CN":"mm/分钟","fil":"mm/min","hi":"mm/मिनट"},
        "m/phút":{"en":"m/min","id":"m/menit","ko":"m/분","ja":"m/分","zh-CN":"m/分钟","fil":"m/min","hi":"m/मिनट"},
        "Hình chữ nhật":{"en":"Rectangle","id":"Persegi panjang","ko":"직사각형","ja":"長方形","zh-CN":"矩形","fil":"Parihaba","hi":"आयत"},
        "Hình tròn":{"en":"Circle","id":"Lingkaran","ko":"원","ja":"円","zh-CN":"圆","fil":"Bilog","hi":"वृत्त"},
        "Tam giác (đáy, cao)":{"en":"Triangle (base, height)","id":"Segitiga (alas, tinggi)","ko":"삼각형 (밑변, 높이)","ja":"三角形（底辺・高さ）","zh-CN":"三角形（底、高）","fil":"Tatsulok (base, taas)","hi":"त्रिभुज (आधार, ऊँचाई)"},
        "Tam giác (3 cạnh)":{"en":"Triangle (3 sides)","id":"Segitiga (3 sisi)","ko":"삼각형 (세 변)","ja":"三角形（3辺）","zh-CN":"三角形（三边）","fil":"Tatsulok (3 gilid)","hi":"त्रिभुज (3 भुजाएँ)"},
        "Hình thang":{"en":"Trapezoid","id":"Trapesium","ko":"사다리꼴","ja":"台形","zh-CN":"梯形","fil":"Trapezoid","hi":"समलंब चतुर्भुज"},
        "Hình hộp":{"en":"Box","id":"Balok","ko":"직육면체","ja":"直方体","zh-CN":"长方体","fil":"Kahon","hi":"घनाभ"},
        "Hình trụ":{"en":"Cylinder","id":"Silinder","ko":"원기둥","ja":"円柱","zh-CN":"圆柱","fil":"Silindro","hi":"बेलन"},
        "Hình cầu":{"en":"Sphere","id":"Bola","ko":"구","ja":"球","zh-CN":"球","fil":"Sphere","hi":"गोला"},
        "Khối lượng thép tấm":{"en":"Steel plate weight","id":"Berat pelat baja","ko":"강판 중량","ja":"鋼板の質量","zh-CN":"钢板重量","fil":"Bigat ng steel plate","hi":"स्टील प्लेट का भार"},
        "Khối lượng thép tròn đặc":{"en":"Steel round bar weight","id":"Berat besi bulat pejal","ko":"강봉(환봉) 중량","ja":"丸鋼の質量","zh-CN":"实心圆钢重量","fil":"Bigat ng solidong round bar","hi":"ठोस गोल छड़ का भार"},
        "Khối lượng thép ống":{"en":"Steel pipe weight","id":"Berat pipa baja","ko":"강관 중량","ja":"鋼管の質量","zh-CN":"钢管重量","fil":"Bigat ng steel pipe","hi":"स्टील पाइप का भार"},
        "Chiều dài (L)":{"en":"Length (L)","id":"Panjang (L)","ko":"길이 (L)","ja":"長さ (L)","zh-CN":"长度 (L)","fil":"Haba (L)","hi":"लंबाई (L)"},
        "Chiều rộng (W)":{"en":"Width (W)","id":"Lebar (W)","ko":"폭 (W)","ja":"幅 (W)","zh-CN":"宽度 (W)","fil":"Lapad (W)","hi":"चौड़ाई (W)"},
        "Đường kính (D)":{"en":"Diameter (D)","id":"Diameter (D)","ko":"지름 (D)","ja":"直径 (D)","zh-CN":"直径 (D)","fil":"Diyametro (D)","hi":"व्यास (D)"},
        "Đáy (b)":{"en":"Base (b)","id":"Alas (b)","ko":"밑변 (b)","ja":"底辺 (b)","zh-CN":"底 (b)","fil":"Base (b)","hi":"आधार (b)"},
        "Chiều cao (h)":{"en":"Height (h)","id":"Tinggi (h)","ko":"높이 (h)","ja":"高さ (h)","zh-CN":"高 (h)","fil":"Taas (h)","hi":"ऊँचाई (h)"},
        "Cạnh a":{"en":"Side a","id":"Sisi a","ko":"변 a","ja":"辺 a","zh-CN":"边 a","fil":"Gilid a","hi":"भुजा a"},
        "Cạnh b":{"en":"Side b","id":"Sisi b","ko":"변 b","ja":"辺 b","zh-CN":"边 b","fil":"Gilid b","hi":"भुजा b"},
        "Cạnh c":{"en":"Side c","id":"Sisi c","ko":"변 c","ja":"辺 c","zh-CN":"边 c","fil":"Gilid c","hi":"भुजा c"},
        "Đáy lớn (a)":{"en":"Long base (a)","id":"Alas panjang (a)","ko":"아랫변 (a)","ja":"下底 (a)","zh-CN":"下底 (a)","fil":"Mahabang base (a)","hi":"लंबा आधार (a)"},
        "Đáy nhỏ (b)":{"en":"Short base (b)","id":"Alas pendek (b)","ko":"윗변 (b)","ja":"上底 (b)","zh-CN":"上底 (b)","fil":"Maikling base (b)","hi":"छोटा आधार (b)"},
        "Dài (L)":{"en":"Length (L)","id":"Panjang (L)","ko":"길이 (L)","ja":"長さ (L)","zh-CN":"长度 (L)","fil":"Haba (L)","hi":"लंबाई (L)"},
        "Rộng (W)":{"en":"Width (W)","id":"Lebar (W)","ko":"폭 (W)","ja":"幅 (W)","zh-CN":"宽度 (W)","fil":"Lapad (W)","hi":"चौड़ाई (W)"},
        "Chiều cao (H)":{"en":"Height (H)","id":"Tinggi (H)","ko":"높이 (H)","ja":"高さ (H)","zh-CN":"高 (H)","fil":"Taas (H)","hi":"ऊँचाई (H)"},
        "Dày (t)":{"en":"Thickness (t)","id":"Tebal (t)","ko":"두께 (t)","ja":"厚さ (t)","zh-CN":"厚度 (t)","fil":"Kapal (t)","hi":"मोटाई (t)"},
        "Đường kính ngoài (D)":{"en":"Outer diameter (D)","id":"Diameter luar (D)","ko":"외경 (D)","ja":"外径 (D)","zh-CN":"外径 (D)","fil":"Panlabas na diyametro (D)","hi":"बाहरी व्यास (D)"},
        "Đường chéo":{"en":"Diagonal","id":"Diagonal","ko":"대각선","ja":"対角線","zh-CN":"对角线","fil":"Dayagonal","hi":"विकर्ण"},
        "Diện tích bề mặt":{"en":"Surface area","id":"Luas permukaan","ko":"겉넓이","ja":"表面積","zh-CN":"表面积","fil":"Lawak ng ibabaw","hi":"पृष्ठीय क्षेत्रफल"},
        "Diện tích xung quanh":{"en":"Lateral area","id":"Luas selimut","ko":"옆넓이","ja":"側面積","zh-CN":"侧面积","fil":"Lateral na lawak","hi":"पार्श्व क्षेत्रफल"},
        "Diện tích 1 mặt":{"en":"Area of one face","id":"Luas satu sisi","ko":"한 면의 넓이","ja":"片面の面積","zh-CN":"单面面积","fil":"Lawak ng isang mukha","hi":"एक फलक का क्षेत्रफल"},
        "Chu vi":{"en":"Perimeter","id":"Keliling","ko":"둘레","ja":"周長","zh-CN":"周长","fil":"Perimetro","hi":"परिमाप"},
        "Nhập công thức":{"en":"Enter an expression","id":"Masukkan rumus","ko":"수식 입력","ja":"式を入力","zh-CN":"输入算式","fil":"Maglagay ng formula","hi":"सूत्र दर्ज करें"},
        "Đơn vị kích thước":{"en":"Dimension unit","id":"Satuan ukuran","ko":"치수 단위","ja":"寸法の単位","zh-CN":"尺寸单位","fil":"Yunit ng sukat","hi":"माप की इकाई"},
        "Nhập đủ các kích thước (số dương)":{"en":"Enter all dimensions (positive numbers)","id":"Masukkan semua ukuran (angka positif)","ko":"모든 치수를 입력하세요 (양수)","ja":"すべての寸法を入力（正の数）","zh-CN":"请输入全部尺寸（正数）","fil":"Ilagay ang lahat ng sukat (positibong numero)","hi":"सभी माप दर्ज करें (धनात्मक संख्याएँ)"},
        "Kích thước không hợp lệ":{"en":"Invalid dimensions","id":"Ukuran tidak valid","ko":"치수가 올바르지 않습니다","ja":"寸法が正しくありません","zh-CN":"尺寸无效","fil":"Hindi wasto ang mga sukat","hi":"माप अमान्य हैं"},
        "Nhập giá trị":{"en":"Enter a value","id":"Masukkan nilai","ko":"값 입력","ja":"値を入力","zh-CN":"输入数值","fil":"Maglagay ng halaga","hi":"मान दर्ज करें"},
        "Chưa có phép tính nào. Bấm \"=\" để lưu vào lịch sử.":{"en":"No calculations yet. Press \"=\" to save one.","id":"Belum ada perhitungan. Tekan \"=\" untuk menyimpan ke riwayat.","ko":"아직 계산 내역이 없습니다. \"=\"를 누르면 기록에 저장됩니다.","ja":"まだ計算がありません。「=」を押すと履歴に保存されます。","zh-CN":"暂无计算记录。按“=”可保存到历史。","fil":"Wala pang kalkulasyon. Pindutin ang \"=\" para i-save sa history.","hi":"अभी कोई गणना नहीं। इतिहास में सहेजने के लिए \"=\" दबाएँ।"},
        "Xoá lịch sử":{"en":"Clear history","id":"Hapus riwayat","ko":"기록 삭제","ja":"履歴を削除","zh-CN":"清除历史","fil":"Burahin ang history","hi":"इतिहास साफ़ करें"},
        "Tính":{"en":"Calc","id":"Hitung","ko":"계산","ja":"計算","zh-CN":"计算","fil":"Kalkulahin","hi":"गणना"},
        "Hình":{"en":"Shapes","id":"Bangun","ko":"도형","ja":"図形","zh-CN":"图形","fil":"Hugis","hi":"आकृति"},
        "Ghim bảng máy tính":{"en":"Pin calculator","id":"Sematkan kalkulator","ko":"계산기 고정","ja":"電卓を固定","zh-CN":"固定计算器","fil":"I-pin ang calculator","hi":"कैलकुलेटर पिन करें"},
        "Hệ đơn vị: Mỹ · theo mục \"Đơn vị đo\" của app":{"en":"Unit system: US · from the app’s \"Units\" setting","id":"Sistem satuan: AS · sesuai pengaturan \"Satuan\" aplikasi","ko":"단위 체계: 미국식 · 앱의 \"단위\" 설정 기준","ja":"単位系：米国式 · アプリの「単位」設定に従う","zh-CN":"单位制：美制 · 依据应用的“单位”设置","fil":"Sistema ng yunit: US · ayon sa setting na \"Mga yunit\" ng app","hi":"इकाई प्रणाली: अमेरिकी · ऐप की \"इकाइयाँ\" सेटिंग के अनुसार"},
        "Hệ đơn vị: Mét · theo mục \"Đơn vị đo\" của app":{"en":"Unit system: Metric · from the app’s \"Units\" setting","id":"Sistem satuan: Metrik · sesuai pengaturan \"Satuan\" aplikasi","ko":"단위 체계: 미터법 · 앱의 \"단위\" 설정 기준","ja":"単位系：メートル法 · アプリの「単位」設定に従う","zh-CN":"单位制：公制 · 依据应用的“单位”设置","fil":"Sistema ng yunit: Metriko · ayon sa setting na \"Mga yunit\" ng app","hi":"इकाई प्रणाली: मीट्रिक · ऐप की \"इकाइयाँ\" सेटिंग के अनुसार"},
        "Gợi ý: ô nhập hiểu cả kiểu feet-inch như 18'-6 9/16\"":{"en":"Tip: the input also accepts feet-inches such as 18'-6 9/16\"","id":"Tips: kolom input juga memahami kaki-inci seperti 18'-6 9/16\"","ko":"팁: 입력란은 18'-6 9/16\" 같은 피트-인치 형식도 인식합니다","ja":"ヒント：18'-6 9/16\" のようなフィート・インチ表記も入力できます","zh-CN":"提示：输入框也可识别英尺-英寸，如 18'-6 9/16\"","fil":"Tip: nauunawaan din ng input ang feet-inches gaya ng 18'-6 9/16\"","hi":"सुझाव: इनपुट फ़ुट-इंच जैसे 18'-6 9/16\" भी समझता है"},
        "Ô công thức — tệp chưa lưu sẵn kết quả (mở bằng Excel rồi lưu lại để có số).":{"en":"Formula cell — the file stores no cached result (open and save it in Excel).","id":"Sel rumus — berkas tidak menyimpan hasil (buka lalu simpan di Excel untuk mendapatkan nilai).","ko":"수식 셀 — 파일에 계산 결과가 저장되어 있지 않습니다 (Excel에서 열어 저장하면 값이 채워집니다).","ja":"数式セル — ファイルに計算結果が保存されていません（Excel で開いて保存すると値が入ります）。","zh-CN":"公式单元格 — 文件未保存计算结果（用 Excel 打开并保存即可得到数值）。","fil":"Formula cell — walang naka-save na resulta sa file (buksan at i-save sa Excel para magkaroon ng halaga).","hi":"सूत्र सेल — फ़ाइल में परिणाम सहेजा नहीं गया है (मान पाने के लिए Excel में खोलकर सहेजें)।"},
        "▦ Xem dạng bảng":{"en":"▦ Table view","id":"▦ Tampilan tabel","ko":"▦ 표 보기","ja":"▦ 表形式で表示","zh-CN":"▦ 表格视图","fil":"▦ Table view","hi":"▦ तालिका दृश्य"},
        "☰ Xem dạng thẻ (dễ đọc)":{"en":"☰ Card view (easier to read)","id":"☰ Tampilan kartu (mudah dibaca)","ko":"☰ 카드 보기 (읽기 쉬움)","ja":"☰ カード表示（読みやすい）","zh-CN":"☰ 卡片视图（更易阅读）","fil":"☰ Card view (mas madaling basahin)","hi":"☰ कार्ड दृश्य (पढ़ने में आसान)"},
        "📝 Ghi chú thuyết trình":{"en":"📝 Speaker notes","id":"📝 Catatan presentasi","ko":"📝 발표자 노트","ja":"📝 スピーカーノート","zh-CN":"📝 演讲者备注","fil":"📝 Mga tala ng tagapagsalita","hi":"📝 वक्ता टिप्पणियाँ"},
        "Vuốt để chuyển slide · ✕ để thoát":{"en":"Swipe to change slide · ✕ to exit","id":"Geser untuk ganti slide · ✕ untuk keluar","ko":"스와이프하여 슬라이드 전환 · ✕로 종료","ja":"スワイプでスライド切り替え · ✕ で終了","zh-CN":"滑动切换幻灯片 · ✕ 退出","fil":"I-swipe para magpalit ng slide · ✕ para lumabas","hi":"स्लाइड बदलने के लिए स्वाइप करें · बाहर जाने के लिए ✕"},
        "Trang này là ảnh (scan), không có lớp chữ. Chạm ảnh để phóng to.":{"en":"This page is an image (scan) with no text layer. Tap the image to enlarge.","id":"Halaman ini berupa gambar (pindaian) tanpa lapisan teks. Ketuk gambar untuk memperbesar.","ko":"이 페이지는 텍스트 레이어가 없는 이미지(스캔)입니다. 이미지를 탭하면 확대됩니다.","ja":"このページは画像（スキャン）でテキストレイヤーがありません。画像をタップして拡大。","zh-CN":"此页为图像（扫描件），没有文字层。点按图像可放大。","fil":"Larawan (scan) ang pahinang ito at walang text layer. I-tap ang larawan para palakihin.","hi":"यह पृष्ठ एक चित्र (स्कैन) है, इसमें टेक्स्ट परत नहीं है। बड़ा करने के लिए चित्र टैप करें।"},
        "🔤 Nhận dạng chữ để đọc (ngoại tuyến)":{"en":"🔤 Recognise text to read (offline)","id":"🔤 Kenali teks untuk dibaca (offline)","ko":"🔤 읽기 위해 텍스트 인식 (오프라인)","ja":"🔤 文字認識して読む（オフライン）","zh-CN":"🔤 识别文字以便阅读（离线）","fil":"🔤 Kilalanin ang teksto para mabasa (offline)","hi":"🔤 पढ़ने के लिए पाठ पहचानें (ऑफ़लाइन)"},
        "Bảng giữ nguyên dạng ảnh. Chạm để phóng to rồi kéo ngang.":{"en":"Table kept as an image. Tap to enlarge, then drag sideways.","id":"Tabel dipertahankan sebagai gambar. Ketuk untuk memperbesar, lalu geser ke samping.","ko":"표를 이미지 그대로 표시합니다. 탭하여 확대한 뒤 좌우로 드래그하세요.","ja":"表は画像のまま表示します。タップで拡大し、横にドラッグしてください。","zh-CN":"表格保持为图像。点按放大后左右拖动。","fil":"Nanatiling larawan ang talahanayan. I-tap para palakihin, saka i-drag pahalang.","hi":"तालिका चित्र के रूप में ही रखी गई है। बड़ा करने के लिए टैप करें, फिर बगल में खिसकाएँ।"},
        "Thiếu bộ nhận dạng chữ (ocr-lib.js).":{"en":"OCR engine missing (ocr-lib.js).","id":"Mesin OCR tidak ditemukan (ocr-lib.js).","ko":"OCR 엔진이 없습니다 (ocr-lib.js).","ja":"OCR エンジンが見つかりません（ocr-lib.js）。","zh-CN":"缺少 OCR 引擎（ocr-lib.js）。","fil":"Nawawala ang OCR engine (ocr-lib.js).","hi":"OCR इंजन नहीं मिला (ocr-lib.js)।"},
        "Bộ nhận dạng chữ không khởi động được trên máy này.":{"en":"The OCR engine could not start on this device.","id":"Mesin OCR tidak dapat dijalankan di perangkat ini.","ko":"이 기기에서 OCR 엔진을 시작할 수 없습니다.","ja":"この端末では OCR エンジンを起動できませんでした。","zh-CN":"此设备无法启动 OCR 引擎。","fil":"Hindi masimulan ang OCR engine sa device na ito.","hi":"इस डिवाइस पर OCR इंजन शुरू नहीं हो सका।"},
        "Đang nhận dạng trang khác, chờ chút…":{"en":"Another page is being recognised…","id":"Halaman lain sedang dikenali, tunggu sebentar…","ko":"다른 페이지를 인식하는 중입니다. 잠시 기다려 주세요…","ja":"別のページを認識中です。しばらくお待ちください…","zh-CN":"正在识别其他页面，请稍候…","fil":"May ibang pahinang kinikilala, sandali lang…","hi":"दूसरा पृष्ठ पहचाना जा रहा है, कृपया प्रतीक्षा करें…"},
        "⏳ Đang nạp bộ nhận dạng…":{"en":"⏳ Loading the OCR engine…","id":"⏳ Memuat mesin OCR…","ko":"⏳ OCR 엔진 불러오는 중…","ja":"⏳ OCR エンジンを読み込み中…","zh-CN":"⏳ 正在加载 OCR 引擎…","fil":"⏳ Nilo-load ang OCR engine…","hi":"⏳ OCR इंजन लोड हो रहा है…"},
        "⏳ Đang nhận dạng…":{"en":"⏳ Recognising… ","id":"⏳ Mengenali… ","ko":"⏳ 인식 중… ","ja":"⏳ 認識中… ","zh-CN":"⏳ 正在识别… ","fil":"⏳ Kinikilala… ","hi":"⏳ पहचान जारी… "},
        "⏳ Đang nhận dạng… 0%":{"en":"⏳ Recognising… 0%","id":"⏳ Mengenali… 0%","ko":"⏳ 인식 중… 0%","ja":"⏳ 認識中… 0%","zh-CN":"⏳ 正在识别… 0%","fil":"⏳ Kinikilala… 0%","hi":"⏳ पहचान जारी… 0%"},
        "Không nhận ra chữ trên trang này.":{"en":"No text recognised on this page.","id":"Tidak ada teks yang dikenali di halaman ini.","ko":"이 페이지에서 텍스트를 인식하지 못했습니다.","ja":"このページで文字を認識できませんでした。","zh-CN":"此页未识别到文字。","fil":"Walang natukoy na teksto sa pahinang ito.","hi":"इस पृष्ठ पर कोई पाठ नहीं पहचाना गया।"},
        "Chữ do máy nhận dạng (độ tin cậy":{"en":"Machine-recognised text (confidence ","id":"Teks hasil pengenalan mesin (tingkat keyakinan ","ko":"기계가 인식한 텍스트 (신뢰도 ","ja":"機械が認識した文字（信頼度 ","zh-CN":"机器识别的文字（置信度 ","fil":"Tekstong kinilala ng makina (kumpiyansa ","hi":"मशीन द्वारा पहचाना गया पाठ (विश्वसनीयता "},
        "Có thể sai dấu, sai số — số liệu và bảng hãy đối chiếu ảnh trang ở trên.":{"en":"Accents and digits may be wrong — check figures and tables against the page image above.","id":"Tanda aksara dan angka mungkin salah — cocokkan angka dan tabel dengan gambar halaman di atas.","ko":"악센트나 숫자가 틀릴 수 있습니다 — 수치와 표는 위의 페이지 이미지와 대조하세요.","ja":"アクセントや数字が誤っている可能性があります。数値と表は上のページ画像と照合してください。","zh-CN":"重音符号和数字可能有误——数据和表格请对照上方页面图像核对。","fil":"Maaaring mali ang mga accent at numero — suriin ang mga numero at talahanayan sa larawan ng pahina sa itaas.","hi":"उच्चारण-चिह्न और अंक गलत हो सकते हैं — आँकड़े और तालिकाएँ ऊपर के पृष्ठ चित्र से मिलाकर देखें।"},
        "Nền":{"en":"Bg","id":"Latar","ko":"배경","ja":"背景","zh-CN":"背景","fil":"BG","hi":"थीम"},
        "Chế độ đọc: chụm hai ngón hoặc A−/A+ để đổi cỡ chữ.":{"en":"Reading mode: pinch or use A−/A+ to change text size.","id":"Mode baca: cubit dengan dua jari atau gunakan A−/A+ untuk mengubah ukuran teks.","ko":"읽기 모드: 두 손가락으로 모으거나 A−/A+로 글자 크기를 바꾸세요.","ja":"閲覧モード：2本指でピンチするか A−/A+ で文字サイズを変更。","zh-CN":"阅读模式：双指捏合或使用 A−/A+ 调整字号。","fil":"Reading mode: mag-pinch o gamitin ang A−/A+ para baguhin ang laki ng teksto.","hi":"पढ़ने का मोड: दो उँगलियों से पिंच करें या A−/A+ से अक्षर का आकार बदलें।"},
        "Chế độ đọc (chữ xếp gọn theo màn hình)":{"en":"Reading mode (text reflows to the screen)","id":"Mode baca (teks menyesuaikan layar)","ko":"읽기 모드 (텍스트가 화면에 맞게 재배치)","ja":"閲覧モード（文字が画面幅に合わせて折り返し）","zh-CN":"阅读模式（文字按屏幕重排）","fil":"Reading mode (umaayon sa screen ang teksto)","hi":"पढ़ने का मोड (पाठ स्क्रीन के अनुसार बैठता है)"}
      });
      /* chỉ bổ sung tiếng Hindi cho các mục đã có sẵn 6 ngôn ngữ (bảng gọn / dạng thẻ) */
      [["Bảng","तालिका"],
        ["Mọi cột","सभी कॉलम"],
        ["Ngoài bảng: # dòng","तालिका के बाहर: # पंक्तियाँ"],
        ["Tiêu đề: dòng #","शीर्षक: पंक्ति #"],
        ["Chạm vào dòng chứa tên cột","कॉलम के नाम वाली पंक्ति पर टैप करें"],
        ["Cột","कॉलम"],
        ["Bảng gọn: # dòng dữ liệu · tiêu đề ở dòng $ · ẩn % cột trống.","संक्षिप्त तालिका: # डेटा पंक्तियाँ · शीर्षक पंक्ति $ में · % खाली कॉलम छिपे।"],
        ["Dạng thẻ: # thẻ · tên cột lấy từ dòng $.","कार्ड दृश्य: # कार्ड · कॉलम के नाम पंक्ति $ से।"],
        ["Chưa tìm thấy dòng tiêu đề — bấm \"Tiêu đề\" để chỉ dòng chứa tên cột.","शीर्षक पंक्ति नहीं मिली — कॉलम के नाम वाली पंक्ति बताने के लिए \"शीर्षक\" दबाएँ।"],
        ["Tiêu đề","शीर्षक"],
        ["Tệp không kèm định dạng ô (.csv hoặc Excel đời rất cũ): chỉ hiện độ rộng cột, chiều cao dòng, ô gộp.","इस फ़ाइल में सेल फ़ॉर्मेटिंग नहीं है (.csv या बहुत पुराना Excel): केवल कॉलम की चौड़ाई, पंक्ति की ऊँचाई और मर्ज किए सेल दिखते हैं।"]].forEach(r=>{I18N[r[0]]=Object.assign(I18N[r[0]]||{},{hi:r[1]});});
      /* Khoá đăng ký có khoảng trắng thừa ("...: ") không bao giờ khớp vì T() cắt khoảng trắng trước khi tra → mọi ngôn ngữ rơi về tiếng Việt / tiếng Anh.
         Gộp bản dịch của khoá thô vào khoá đã chuẩn hoá (bản đã có hiệu lực được ưu tiên). */
      const nz=s=>String(s).replace(/\u00a0/g,' ').replace(/\s+/g,' ').trim();
      Object.keys(I18N).forEach(k=>{const n=nz(k);if(n!==k&&I18N[k]&&typeof I18N[k]==='object')I18N[n]=Object.assign({},I18N[k],I18N[n]||{});});
    }catch(e){try{console.warn('i18n 3.22:',e);}catch(_){}}
    try{i18nApply();}catch(_){}
  })();
  /* ================= HẾT v3.22 MODULE i18n ================= */
  /* <<<<< HẾT MODULE 3.21 <<<<< */
  /* >>>>> MODULE 3.25 (sinh từ modules-3.25/, đừng sửa tay ở đây) >>>>> */
  /* ================= v3.25: MODULE scanenh — làm rõ ảnh scan cho giống bản scan máy in (thuần tính toán, không DOM) =================
     API: window.EasyScanEnh
       enhance(rgba,w,h,opt) → {data,w,h}          xử lý trọn một trang (đồng bộ). opt.mode: 'auto' (giữ màu) | 'gray' | 'bw'; opt.k: độ đậm chữ −50…50
       enhanceAsync(rgba,w,h,opt) → Promise<{data,w,h}>   như trên nhưng chạy trong Web Worker (trang lớn không đứng giao diện); lỗi Worker → chạy đồng bộ
       prepare(rgba,w,h) → prep   phần nặng, không phụ thuộc chế độ / độ đậm (giữ lại để kéo thanh trượt mượt)
       finish(prep,opt) → {data,w,h}   phần nhẹ: kéo giãn, tẩy nền, màu, đen trắng
       mrcSplit(rgba,w,h,opt) → {bits,mw,mh,bg,ink}   tách lớp chữ 1-bit (độ phân giải ×2) + lớp nền (cho PDF kiểu máy scan văn phòng)
       upsample(a,w,h,W2,H2) · stats · bgMap · flatten · gauss · boxBlur
     Quy trình prepare (theo dải 384 dòng có chồng lấn → bộ nhớ thấp):
       1) khử bóng + cân bằng trắng theo từng kênh (nền giấy = phép đóng hình thái trên lưới thô, sàn 40 %);
       2) tách độ sáng / màu (YCbCr); lọc mờ riêng kênh màu → hết lấm tấm màu, viền màu quanh chữ;
       3) khử nhiễu giữ biên (lọc dẫn hướng tự thân, ε theo mức nhiễu đo được);
       4) giải chập Richardson–Lucy (σ nhoè ước lượng từ độ dốc biên chữ) — chỉ áp ở vùng biên, kẹp trong khoảng min/max 3×3 → không quầng;
       5) độ lệch chuẩn cục bộ (dùng cho bước tẩy nền).
     finish: kéo giãn mức xám (trắng = p90, đen = p1) + gamma theo độ đậm → tẩy nền mềm (gần trắng VÀ phẳng → trắng thuần; nét bút chì
       có độ lệch cục bộ cao nên được giữ) → xoá vệt tối dính mép trang → màu: chữ tối ít màu về đen trung tính, chỉ vùng có màu thật được giữ/tăng
       → 'bw': phóng ×2 (bậc ba) rồi lấy ngưỡng + lọc đốm → biên chữ trơn như bản scan đen trắng 600 dpi. */
  (function(){
    'use strict';
    function factory(root){
      const clamp=(v,a,b)=>v<a?a:v>b?b:v;
      const sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
      /* ---------- bộ lọc cơ bản (Float32, tách hai chiều) ---------- */
      function boxBlur(a,w,h,r,o,t){   /* o, t: vùng nhớ dùng lại (tuỳ chọn), dài đúng w*h */
        const N=w*h;if(!o)o=new Float32Array(N);
        if(r<1){for(let i=0;i<N;i++)o[i]=a[i];return o;}
        if(!t)t=new Float32Array(N);
        const inv=1/(2*r+1);
        for(let y=0;y<h;y++){
          const row=y*w;let s=0,n=0,x=0;
          for(let k=0;k<=Math.min(w-1,r);k++){s+=a[row+k];n++;}
          if(w>2*r+1){
            for(;x<r;x++){t[row+x]=s/n;s+=a[row+x+r+1];n++;}                   /* mép trái */
            for(;x<w-r-1;x++){t[row+x]=s*inv;s+=a[row+x+r+1]-a[row+x-r];}       /* giữa: không rẽ nhánh */
            for(;x<w;x++){t[row+x]=s/n;s-=a[row+x-r];n--;}                     /* mép phải */
          }else for(;x<w;x++){t[row+x]=s/n;const add=x+r+1,rem=x-r;if(add<w){s+=a[row+add];n++;}if(rem>=0){s-=a[row+rem];n--;}}
        }
        const cs=new Float32Array(w);let n=0;   /* lượt dọc: cộng dồn theo cột nhưng duyệt theo hàng */
        for(let y=0;y<=Math.min(h-1,r);y++){const row=y*w;for(let x=0;x<w;x++)cs[x]+=t[row+x];n++;}
        for(let y=0;y<h;y++){
          const row=y*w,inv=1/n;for(let x=0;x<w;x++)o[row+x]=cs[x]*inv;
          const add=y+r+1,rem=y-r;
          if(add<h){const ra=add*w;for(let x=0;x<w;x++)cs[x]+=t[ra+x];n++;}
          if(rem>=0){const rr=rem*w;for(let x=0;x<w;x++)cs[x]-=t[rr+x];n--;}
        }
        return o;
      }
      function boxSizes(sigma,n){   /* 3 lần lọc hộp ≈ Gauss (Kovesi) */
        const wI=Math.sqrt(12*sigma*sigma/n+1);let wl=Math.floor(wI);if(wl%2===0)wl--;const wu=wl+2;
        const m=Math.round((12*sigma*sigma-n*wl*wl-4*n*wl-3*n)/(-4*wl-4));const s=[];for(let i=0;i<n;i++)s.push(i<m?wl:wu);return s;
      }
      function gauss(a,w,h,sigma){if(!(sigma>=0.3))return Float32Array.from(a);let o=a;for(const z of boxSizes(sigma,3))o=boxBlur(o,w,h,(z-1)>>1);return o===a?Float32Array.from(a):o;}
      function morph(a,w,h,r,mx){
        const t=new Float32Array(a.length),o=new Float32Array(a.length);
        for(let y=0;y<h;y++){const row=y*w;for(let x=0;x<w;x++){let v=a[row+x];for(let k=Math.max(0,x-r),e=Math.min(w-1,x+r);k<=e;k++){const u=a[row+k];if(mx?u>v:u<v)v=u;}t[row+x]=v;}}
        for(let x=0;x<w;x++){for(let y=0;y<h;y++){let v=t[y*w+x];for(let k=Math.max(0,y-r),e=Math.min(h-1,y+r);k<=e;k++){const u=t[k*w+x];if(mx?u>v:u<v)v=u;}o[y*w+x]=v;}}
        return o;
      }
      /* phóng / thu bậc ba (Catmull–Rom), tách hai chiều */
      function cubicW(t){const t2=t*t,t3=t2*t;return [(-t3+2*t2-t)/2,(3*t3-5*t2+2)/2,(-3*t3+4*t2+t)/2,(t3-t2)/2];}
      function upsample(a,w,h,W2,H2){
        const t=new Float32Array(W2*h),o=new Float32Array(W2*H2),sx=w/W2,sy=h/H2;
        const ix=new Int32Array(W2*4),wx=new Float32Array(W2*4);
        for(let x=0;x<W2;x++){const u=(x+0.5)*sx-0.5,i=Math.floor(u),c=cubicW(u-i);for(let k=0;k<4;k++){ix[x*4+k]=clamp(i-1+k,0,w-1);wx[x*4+k]=c[k];}}
        for(let y=0;y<h;y++){const row=y*w,orow=y*W2;for(let x=0;x<W2;x++){const q=x*4;t[orow+x]=a[row+ix[q]]*wx[q]+a[row+ix[q+1]]*wx[q+1]+a[row+ix[q+2]]*wx[q+2]+a[row+ix[q+3]]*wx[q+3];}}
        for(let y=0;y<H2;y++){const v=(y+0.5)*sy-0.5,i=Math.floor(v),c=cubicW(v-i),r0=clamp(i-1,0,h-1)*W2,r1=clamp(i,0,h-1)*W2,r2=clamp(i+1,0,h-1)*W2,r3=clamp(i+2,0,h-1)*W2,orow=y*W2;
          for(let x=0;x<W2;x++)o[orow+x]=t[r0+x]*c[0]+t[r1+x]*c[1]+t[r2+x]*c[2]+t[r3+x]*c[3];}
        return o;
      }
      /* ---------- 1) nền giấy + làm phẳng ---------- */
      function down(d,w,h,ch,maxS){
        const k=Math.max(1,Math.ceil(Math.max(w,h)/maxS)),bw=Math.ceil(w/k),bh=Math.ceil(h/k),sum=new Float32Array(bw*bh),cnt=new Float32Array(bw*bh);
        for(let y=0;y<h;y++){const row=((y/k)|0)*bw;let p=y*w*4+ch;for(let x=0;x<w;x++,p+=4){const i=row+((x/k)|0);sum[i]+=d[p];cnt[i]++;}}
        for(let i=0;i<sum.length;i++)sum[i]/=cnt[i]||1;
        return {a:sum,w:bw,h:bh};
      }
      function bgMap(d,w,h){
        const ch=[];let bw=0,bh=0;
        for(let c=0;c<3;c++){
          const s=down(d,w,h,c,160);bw=s.w;bh=s.h;
          const r=Math.max(2,Math.round(Math.max(bw,bh)/22));
          const a=boxBlur(morph(morph(s.a,bw,bh,r,true),bw,bh,r,false),bw,bh,Math.max(1,r>>1));
          const srt=Float32Array.from(a).sort(),floor=Math.max(24,srt[Math.floor(srt.length*0.9)]*0.4);
          for(let i=0;i<a.length;i++)if(a[i]<floor)a[i]=floor;
          ch.push(a);
        }
        return {w:bw,h:bh,ch,sx:bw/w,sy:bh/h};
      }
      function flatten(d,w,h,bg){
        const bw=bg.w,bh=bg.h,gx=new Int32Array(w),fx=new Float32Array(w);
        for(let x=0;x<w;x++){const u=clamp((x+0.5)*bg.sx-0.5,0,bw-1.001);gx[x]=u|0;fx[x]=u-(u|0);}
        const B0=bg.ch[0],B1=bg.ch[1],B2=bg.ch[2],bx1=bw>1?1:0,by1=bh>1?bw:0;
        const r0=new Float32Array(bw),r1=new Float32Array(bw),r2=new Float32Array(bw);
        for(let y=0;y<h;y++){
          const v=clamp((y+0.5)*bg.sy-0.5,0,bh-1.001),y0=v|0,fy=v-y0,o0=y0*bw,o1=o0+by1;
          for(let k=0;k<bw;k++){r0[k]=255/Math.max(1,B0[o0+k]*(1-fy)+B0[o1+k]*fy);r1[k]=255/Math.max(1,B1[o0+k]*(1-fy)+B1[o1+k]*fy);r2[k]=255/Math.max(1,B2[o0+k]*(1-fy)+B2[o1+k]*fy);}
          let p=y*w*4;
          for(let x=0;x<w;x++,p+=4){const i=gx[x],j=i+bx1,f=fx[x],g=1-f;d[p]*=r0[i]*g+r0[j]*f;d[p+1]*=r1[i]*g+r1[j]*f;d[p+2]*=r2[i]*g+r2[j]*f;}
        }
      }
      const lumOf=(d,p)=>0.299*d[p]+0.587*d[p+1]+0.114*d[p+2];
      function pct(hist,n,q){const t=n*q;let a=0;for(let v=0;v<hist.length;v++){a+=hist[v];if(a>=t)return v;}return hist.length-1;}
      function stats(d,w,h){   /* d: RGBA hoặc Float32 độ sáng */
        const n=w*h,hist=new Float64Array(256),rgba=d.length===n*4;
        for(let i=0;i<n;i++)hist[clamp(Math.round(rgba?lumOf(d,i*4):d[i]),0,255)]++;
        /* điểm đen kiểu máy scan văn bản: trung vị của lớp "mực" (tối hơn giấy rõ rệt) — trang ít chữ, chữ nhoè vẫn ra đen */
        const p90=pct(hist,n,0.9),thr=p90-Math.max(25,0.12*p90);let ni=0;for(let v=0;v<thr;v++)ni+=hist[v];
        let ink=-1;if(ni>=0.002*n){let a=0;for(let v=0;v<thr;v++){a+=hist[v];if(a>=ni*0.5){ink=v;break;}}}
        return {p1:pct(hist,n,0.01),p50:pct(hist,n,0.5),p90,ink,inkFrac:ni/n,n};
      }
      /* mức nhiễu: MAD của hiệu hai điểm kề nhau (vùng phẳng chiếm đa số) */
      function noiseOf(d,w,h){
        const hist=new Float64Array(1024);let c=0;const step=Math.max(1,Math.floor(h/300));
        for(let y=1;y<h-1;y+=step){let p=(y*w+1)*4;for(let x=1;x<w-1;x+=2,p+=8){hist[Math.min(1023,Math.round(Math.abs(lumOf(d,p+4)-lumOf(d,p))*4))]++;c++;}}
        if(!c)return 2;return clamp(1.4826*(pct(hist,c,0.5)/4)/Math.SQRT2,0.5,20);
      }
      /* độ nhoè σ từ biên chữ: biên bậc thang tương phản C nhoè Gauss σ có độ dốc lớn nhất C/(σ√2π) */
      function blurOf(d,w,h,st){
        const C=st.p90-st.p1;if(C<50)return 0;
        const hist=new Float64Array(2048);let c=0;const step=Math.max(1,Math.floor(h/600));
        for(let y=1;y<h-1;y+=step){for(let x=1;x<w-1;x++){const p=(y*w+x)*4;const gx=(lumOf(d,p+4)-lumOf(d,p-4))/2,gy=(lumOf(d,p+w*4)-lumOf(d,p-w*4))/2;hist[Math.min(2047,Math.round(Math.sqrt(gx*gx+gy*gy)*8))]++;c++;}}
        if(c<100)return 0;const top=pct(hist,c,0.997)/8;
        return top>0?clamp(C/(top*2.5066),0.4,3):0;
      }
      function blurOfY(Y,w,h,st){   /* như blurOf nhưng trên mảng độ sáng đã khử nhiễu */
        const C=st.p90-st.p1;if(C<50)return 0;
        const hist=new Float64Array(2048);let c=0;
        for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x,gx=(Y[i+1]-Y[i-1])/2,gy=(Y[i+w]-Y[i-w])/2;hist[Math.min(2047,Math.round(Math.sqrt(gx*gx+gy*gy)*8))]++;c++;}
        if(c<100)return 0;const top=pct(hist,c,0.997)/8;return top>0?clamp(C/(top*2.5066),0.4,3):0;
      }
      /* lọc dẫn hướng tự thân (He et al.): giữ biên, làm phẳng vùng đồng màu */
      function guided(I,w,h,r,eps,ws){   /* ws: vùng nhớ dùng lại {T,A,B,C,D,V,O} (tuỳ chọn) */
        const N=w*h,mkA=()=>new Float32Array(N);ws=ws||{T:mkA(),A:mkA(),B:mkA(),C:mkA(),D:mkA(),V:mkA(),O:mkA()};
        const {T,A,B,C,D,V,O}=ws,ea=typeof eps!=='number';
        for(let i=0;i<N;i++)A[i]=I[i]*I[i];
        boxBlur(I,w,h,r,B,T);boxBlur(A,w,h,r,C,T);                                   /* B = TB(I), C = TB(I²) */
        for(let i=0;i<N;i++){const v=C[i]-B[i]*B[i];V[i]=v;const a=v/(v+(ea?eps[i]:eps));A[i]=a;C[i]=B[i]-a*B[i];}
        boxBlur(A,w,h,r,B,T);boxBlur(C,w,h,r,D,T);
        for(let i=0;i<N;i++)O[i]=B[i]*I[i]+D[i];
        return {o:O,v:V};
      }
      function deconv(Y,w,h,sigma,iters,noise){   /* iters>0: Richardson–Lucy; iters=0: làm nét tại σ (nhanh). Chỉ giữ kết quả ở biên, kẹp min/max 3×3 */
        const n=Y.length;let x;
        if(iters>0){const obs=new Float32Array(n);for(let i=0;i<n;i++)obs[i]=Y[i]+1;x=Float32Array.from(obs);
          for(let k=0;k<iters;k++){const e=gauss(x,w,h,sigma),r=new Float32Array(n);for(let i=0;i<n;i++)r[i]=obs[i]/Math.max(1e-3,e[i]);const c=gauss(r,w,h,sigma);for(let i=0;i<n;i++)x[i]*=c[i];}}
        else{const b=gauss(Y,w,h,sigma),amt=1.6;x=new Float32Array(n);for(let i=0;i<n;i++)x[i]=Y[i]+amt*(Y[i]-b[i])+1;}
        const mn=morph(Y,w,h,1,false),mx=morph(Y,w,h,1,true),gs=gauss(Y,w,h,1),o=new Float32Array(n),lo=4*noise+4,hi=4*noise+22;
        for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++){
          const i=yy*w+xx,gx=xx>0&&xx<w-1?(gs[i+1]-gs[i-1])/2:0,gy=yy>0&&yy<h-1?(gs[i+w]-gs[i-w])/2:0,m=sstep(lo,hi,Math.sqrt(gx*gx+gy*gy)*2);
          const v=clamp(x[i]-1,mn[i],mx[i]);o[i]=Y[i]+m*(v-Y[i]);
        }
        return o;
      }
      /* ---------- prepare: phần nặng ---------- */
      function prepare(d,w,h,opt){
        opt=opt||{};const n=w*h,prof={},now=()=>(typeof performance!=='undefined'?performance.now():Date.now());let t0=now();const mark=k=>{const t=now();prof[k]=(prof[k]||0)+Math.round(t-t0);t0=t;};
        const bg=bgMap(d,w,h);flatten(d,w,h,bg);mark('phang');
        const gg=new Float32Array(bg.w*bg.h);for(let i=0;i<gg.length;i++)gg[i]=(255/Math.max(1,bg.ch[0][i])+255/Math.max(1,bg.ch[1][i])+255/Math.max(1,bg.ch[2][i]))/3;
        const gmed=Float32Array.from(gg).sort()[gg.length>>1]||1;
        const st0=stats(d,w,h),noise=noiseOf(d,w,h);let sigma=0;mark('uocluong');
        const Y=new Float32Array(n),SD=new Uint8Array(n),NL=new Uint8Array(n);
        /* màu: tính ở 1/3 độ phân giải (như JPEG) rồi lọc mờ → hết lấm tấm màu, gần như không tốn thời gian */
        const cf=3,cw=Math.ceil(w/cf),chh=Math.ceil(h/cf);let Cb=new Float32Array(cw*chh),Cr=new Float32Array(cw*chh);{const cnt=new Float32Array(cw*chh);
          for(let y=0;y<h;y++){const row=((y/cf)|0)*cw;let p=y*w*4;for(let x=0;x<w;x++,p+=4){const k=row+((x/cf)|0),R=d[p],G=d[p+1],B=d[p+2];Cb[k]+=-0.168736*R-0.331264*G+0.5*B;Cr[k]+=0.5*R-0.418688*G-0.081312*B;cnt[k]++;}}
          for(let k=0;k<cnt.length;k++){Cb[k]/=cnt[k]||1;Cr[k]/=cnt[k]||1;}
          const sc=Math.max(0.8,Math.min(w,h)/2100);Cb=gauss(Cb,cw,chh,sc);Cr=gauss(Cr,cw,chh,sc);}
        mark('mau');
        const EK=opt.epsK||2.2,rg=Math.max(2,Math.round(Math.min(w,h)/1000)),gx=new Int32Array(w),fx=new Float32Array(w);
        for(let x=0;x<w;x++){const u=clamp((x+0.5)*bg.sx-0.5,0,bg.w-1.001);gx[x]=u|0;fx[x]=u-(u|0);}
        if(!opt.noDeconv){
          const b0=Math.max(0,Math.floor(h/2)-256),b1=Math.min(h,b0+512),bh=b1-b0,m=w*bh,yb=new Float32Array(m),ep=new Float32Array(m);
          for(let i=0,p=b0*w*4;i<m;i++,p+=4)yb[i]=0.299*d[p]+0.587*d[p+1]+0.114*d[p+2];
          for(let yy=b0;yy<b1;yy++){const v=clamp((yy+0.5)*bg.sy-0.5,0,bg.h-1.001),y0=v|0,fy=v-y0,o0=y0*bg.w,o1=Math.min(bg.h-1,y0+1)*bg.w,base=(yy-b0)*w;
            for(let x=0;x<w;x++){const i=gx[x],j=Math.min(bg.w-1,i+1),f=fx[x];const nl=noise/gmed*((gg[o0+i]*(1-f)+gg[o0+j]*f)*(1-fy)+(gg[o1+i]*(1-f)+gg[o1+j]*f)*fy);ep[base+x]=clamp(Math.pow(EK*nl,2),4,1600);}}
          const gf=guided(yb,w,bh,rg,ep);sigma=blurOfY(gf.o,w,bh,st0);mark('uocluong');
        }
        const doDec=sigma>=0.7,iters=opt.rl!=null?+opt.rl:0,OV=Math.min(120,Math.ceil(3*sigma*Math.sqrt(2*Math.max(1,iters))+3*rg+8)),BAND=512;
        const MAXM=w*Math.min(h,BAND+2*OV),buf=()=>new Float32Array(MAXM),WS={T:buf(),A:buf(),B:buf(),C:buf(),D:buf(),V:buf(),O:buf(),Y0:buf(),NL:buf(),EP:buf()};
        for(let y0=0;y0<h;y0+=BAND){
          const y1=Math.min(h,y0+BAND),a0=Math.max(0,y0-OV),a1=Math.min(h,y1+OV),bh=a1-a0,m=w*bh,ws={};for(const k in WS)ws[k]=WS[k].subarray(0,m);
          let yb=ws.Y0;
          for(let i=0,p=a0*w*4;i<m;i++,p+=4)yb[i]=0.299*d[p]+0.587*d[p+1]+0.114*d[p+2];
          const nl=ws.NL;   /* nhiễu tại chỗ = nhiễu đo được × (khuếch đại tại chỗ / khuếch đại trung vị) */
          for(let yy=a0;yy<a1;yy++){const v=clamp((yy+0.5)*bg.sy-0.5,0,bg.h-1.001),y0=v|0,fy=v-y0,o0=y0*bg.w,o1=Math.min(bg.h-1,y0+1)*bg.w,base=(yy-a0)*w;
            for(let x=0;x<w;x++){const i=gx[x],j=Math.min(bg.w-1,i+1),f=fx[x];nl[base+x]=noise/gmed*((gg[o0+i]*(1-f)+gg[o0+j]*f)*(1-fy)+(gg[o1+i]*(1-f)+gg[o1+j]*f)*fy);}}
          const eps=ws.EP;for(let i=0;i<m;i++)eps[i]=opt.noGuided?1e-6:clamp(Math.pow(EK*nl[i],2),4,1600);
          mark('tach');
          const gf=guided(yb,w,bh,rg,eps,ws);yb=gf.o;mark('khunhieu');
          if(doDec)yb=deconv(yb,w,bh,sigma,iters,noise);mark('giaichap');
          for(let y=y0;y<y1;y++){const s0=(y-a0)*w,t=y*w;for(let x=0;x<w;x++){const i=s0+x,jj=t+x;Y[jj]=yb[i];SD[jj]=clamp(Math.round(Math.sqrt(Math.max(0,gf.v[i]-nl[i]*nl[i]))),0,255);NL[jj]=clamp(Math.round(nl[i]*4),0,255);}}
          mark('ghi');
        }
        const st=stats(Y,w,h);mark('ghi');return {w,h,Y,Cb,Cr,cw,ch:chh,cf,SD,NL,st,noise,sigma,prof};
      }
      /* ---------- finish: phần nhẹ ---------- */
      function cleanBorders(y,w,h,cb,cr){   /* vệt tối dính mép trang (mặt bàn lọt vào khung): chỉ xoá đoạn tối nối liền từ mép, ngắn hơn 2,5 % */
        const bx=Math.max(2,Math.round(w*0.025)),by=Math.max(2,Math.round(h*0.025)),T=150;
        const wipe=i=>{y[i]=255;if(cb){cb[i]=0;cr[i]=0;}};
        for(let x=0;x<w;x++){
          let k=0;while(k<by&&y[k*w+x]<T)k++;if(k>0&&k<by)for(let j=0;j<=k;j++)wipe(j*w+x);
          k=0;while(k<by&&y[(h-1-k)*w+x]<T)k++;if(k>0&&k<by)for(let j=0;j<=k;j++)wipe((h-1-j)*w+x);
        }
        for(let yy=0;yy<h;yy++){
          let k=0;while(k<bx&&y[yy*w+k]<T)k++;if(k>0&&k<bx)for(let j=0;j<=k;j++)wipe(yy*w+j);
          k=0;while(k<bx&&y[yy*w+w-1-k]<T)k++;if(k>0&&k<bx)for(let j=0;j<=k;j++)wipe(yy*w+w-1-j);
        }
      }
      function despeckle(b,w,h){   /* b: 1 = đen. Bỏ điểm đen lẻ (≤1 láng giềng đen), lấp lỗ trắng lẻ (≥7 láng giềng đen) */
        const o=Uint8Array.from(b);
        for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;let c=b[i-w-1]+b[i-w]+b[i-w+1]+b[i-1]+b[i+1]+b[i+w-1]+b[i+w]+b[i+w+1];if(b[i]&&c<=1)o[i]=0;else if(!b[i]&&c>=7)o[i]=1;}
        return o;
      }
      function bwScaleFor(w,h){const L=Math.max(w,h);return L<1400?1:Math.min(2,4400/L);}
      function finish(P,opt){
        opt=opt||{};const mode=opt.mode||'auto',k=clamp(+opt.k||0,-50,50),w=P.w,h=P.h,n=w*h,st=P.st;
        const W=clamp(st.p90*0.97,150,255),b0=clamp(st.p1,0,W*0.5),Bk=st.ink<0?b0:clamp(b0+(Math.max(st.p1,st.ink)-b0)*clamp(0.5+k/100,0,1),0,W-60),   /* độ đậm: −50 → điểm đen p1 (nét mảnh), +50 → trung vị lớp mực (đậm như máy scan văn bản) */g=1.25*Math.pow(2,k/50),slope=255/Math.max(1,W-Bk);
        const L=new Float32Array(1025),L1=new Float32Array(1025);for(let i=0;i<=1024;i++){const v=i/4,x=clamp((v-Bk)/Math.max(1,W-Bk),0,1);L[i]=255*Math.pow(x,g);L1[i]=255*x;}   /* L1: không gamma — cho mực màu (dấu, chữ ký) giữ độ sáng như bản scan */
        const y=new Float32Array(n),lo=190,hi=232;
        for(let i=0;i<n;i++){
          let v=L[clamp(Math.round(P.Y[i]*4),0,1024)];
          if(v>lo&&!opt.noKnee){const a=(3+0.6*P.NL[i]/4)*slope,t=sstep(lo,hi,v)*(1-sstep(a,a+12,P.SD[i]*slope));v+=(255-v)*t;}   /* tẩy nền mềm có cổng "phẳng" */
          y[i]=v;
        }
        const col=mode==='auto';let cb=null,cr=null;
        if(col){cb=new Float32Array(n);cr=new Float32Array(n);const boost=clamp(slope*0.9,1,1.5);
          const cw=P.cw,chh=P.ch,cf=P.cf;
          for(let yy=0;yy<h;yy++){const v=clamp((yy+0.5)/cf-0.5,0,chh-1.001),y0=v|0,fy=v-y0,r0=y0*cw,r1=Math.min(chh-1,y0+1)*cw;
            for(let xx=0;xx<w;xx++){const i=yy*w+xx;if(y[i]>=252){continue;}const u=clamp((xx+0.5)/cf-0.5,0,cw-1.001),x0=u|0,fx=u-x0,x1=Math.min(cw-1,x0+1),
              a=(P.Cb[r0+x0]*(1-fx)+P.Cb[r0+x1]*fx)*(1-fy)+(P.Cb[r1+x0]*(1-fx)+P.Cb[r1+x1]*fx)*fy,b=(P.Cr[r0+x0]*(1-fx)+P.Cr[r0+x1]*fx)*(1-fy)+(P.Cr[r1+x0]*(1-fx)+P.Cr[r1+x1]*fx)*fy,
              c=sstep(5,14,Math.sqrt(a*a+b*b)),f=c*boost;cb[i]=a*f;cr[i]=b*f;
              if(c>0)y[i]+=(L1[clamp(Math.round(P.Y[i]*4),0,1024)]-y[i])*sstep(10,30,Math.sqrt(a*a+b*b));}}}
        if(opt.steep!==false){   /* làm dốc biên cục bộ: chuyển tiếp mực↔giấy về ~1–2px quanh mức giữa cục bộ → nét chữ gọn như bản scan (ảnh nhiều nhiễu thì làm mịn nhẹ trước để không răng cưa) */
          const pre=P.noise>6?0.9:0,ys=pre?gauss(y,w,h,pre):y,r=Math.max(2,Math.round(Math.min(w,h)/500)),mn=morph(ys,w,h,r,false),mx=morph(ys,w,h,r,true),G=10,s0=1/(1+Math.exp(G/2)),s1=1/(1+Math.exp(-G/2));
          for(let i=0;i<n;i++){const rg=mx[i]-mn[i];if(rg<40)continue;const t=(ys[i]-mn[i])/rg,u=(1/(1+Math.exp(-(t-0.5)*G))-s0)/(s1-s0),a=sstep(40,90,rg);y[i]=y[i]+(mn[i]+u*rg-y[i])*a;}
        }
        if(opt.borders!==false)cleanBorders(y,w,h,cb,cr);
        if(mode==='bw'){
          const s=opt.bwScale||bwScaleFor(w,h),W2=Math.max(1,Math.round(w*s)),H2=Math.max(1,Math.round(h*s)),up=s===1?y:upsample(y,w,h,W2,H2),T=clamp(165+k*1.2,60,240);
          let b=new Uint8Array(W2*H2);for(let i=0;i<b.length;i++)b[i]=up[i]<T?1:0;b=despeckle(b,W2,H2);
          const o=new Uint8ClampedArray(W2*H2*4);for(let i=0,p=0;i<b.length;i++,p+=4){const v=b[i]?0:255;o[p]=o[p+1]=o[p+2]=v;o[p+3]=255;}
          return {data:o,w:W2,h:H2};
        }
        const o=new Uint8ClampedArray(n*4);
        for(let i=0,p=0;i<n;i++,p+=4){const v=y[i];if(col){const a=cb[i],b=cr[i];o[p]=v+1.402*b;o[p+1]=v-0.344136*a-0.714136*b;o[p+2]=v+1.772*a;}else{o[p]=o[p+1]=o[p+2]=v;}o[p+3]=255;}
        return {data:o,w,h};
      }
      function enhance(d,w,h,opt){if(w*h<4)return {data:d,w,h};return finish(prepare(d,w,h,opt),opt);}
      /* ---------- lớp chữ 1-bit + lớp nền cho PDF (MRC) ---------- */
      function mrcSplit(d,w,h,opt){
        opt=opt||{};const n=w*h,T=opt.T||150,CM=opt.cmax||22,s=opt.scale||2;
        const Y=new Float32Array(n),neu=new Uint8Array(n);
        for(let i=0,p=0;i<n;i++,p+=4){const R=d[p],G=d[p+1],B=d[p+2];Y[i]=0.299*R+0.587*G+0.114*B;const cb=-0.168736*R-0.331264*G+0.5*B,cr=0.5*R-0.418688*G-0.081312*B;neu[i]=Math.sqrt(cb*cb+cr*cr)<CM?1:0;}
        const mw=Math.round(w*s),mh=Math.round(h*s),up=s===1?Y:upsample(Y,w,h,mw,mh),rb=(mw+7)>>3,bits=new Uint8Array(rb*mh).fill(255);let ink=0;
        for(let yy=0;yy<mh;yy++){const sy=Math.min(h-1,Math.floor(yy/s))*w;for(let xx=0;xx<mw;xx++){if(up[yy*mw+xx]<T&&neu[sy+Math.min(w-1,Math.floor(xx/s))]){bits[yy*rb+(xx>>3)]&=~(128>>(xx&7));ink++;}}}
        /* lớp nền: điểm chữ (+ viền 1 điểm) trong vùng nền sáng → trắng; vùng tối rộng (ảnh) giữ nguyên */
        const isInk=new Float32Array(n);for(let i=0;i<n;i++)isInk[i]=(Y[i]<T+40&&neu[i])?1:0;
        const dil=morph(isInk,w,h,1,true),loc=boxBlur(Y,w,h,4),bg=Uint8ClampedArray.from(d);
        for(let i=0,p=0;i<n;i++,p+=4)if(dil[i]&&loc[i]>160){bg[p]=bg[p+1]=bg[p+2]=255;}
        return {bits,mw,mh,bg,ink:ink/(mw*mh)};
      }
      /* ---------- chạy trong Web Worker ---------- */
      let wk=null,wkBad=false,wkSeq=0;
      function worker(){
        if(wkBad||typeof Worker==='undefined'||typeof Blob==='undefined')return null;
        if(!wk){try{const code='('+factory.toString()+')(self);self.onmessage=function(e){var m=e.data;try{var r=self.EasyScanEnh.enhance(new Uint8ClampedArray(m.buf),m.w,m.h,m.opt);self.postMessage({id:m.id,buf:r.data.buffer,w:r.w,h:r.h},[r.data.buffer]);}catch(err){self.postMessage({id:m.id,err:String(err&&err.message||err)});}};';
          wk=new Worker(URL.createObjectURL(new Blob([code],{type:'text/javascript'})));}catch(e){wkBad=true;wk=null;}}
        return wk;
      }
      function enhanceAsync(d,w,h,opt){
        const W=worker();if(!W)return Promise.resolve(enhance(d,w,h,opt));
        const copy=Uint8ClampedArray.from(d);
        return new Promise(res=>{
          const id=++wkSeq;
          const ok=e=>{if(!e.data||e.data.id!==id)return;off();if(e.data.err){res(enhance(copy,w,h,opt));}else res({data:new Uint8ClampedArray(e.data.buf),w:e.data.w,h:e.data.h});};
          const bad=()=>{off();wkBad=true;try{W.terminate();}catch(_){}wk=null;res(enhance(copy,w,h,opt));};
          const off=()=>{W.removeEventListener('message',ok);W.removeEventListener('error',bad);};
          W.addEventListener('message',ok);W.addEventListener('error',bad);
          try{W.postMessage({id,buf:d.buffer,w,h,opt},[d.buffer]);}catch(e){bad();}
        });
      }
      root.EasyScanEnh={enhance,enhanceAsync,prepare,finish,mrcSplit,upsample,stats,bgMap,flatten,gauss,boxBlur,bwScaleFor,VERSION:'3.26'};
    }
    factory(typeof window!=='undefined'?window:globalThis);
  })();
  /* ================= HẾT v3.25 MODULE scanenh ================= */
  /* ================= v3.25: MODULE scangeo — duỗi giấy cong, chỉnh nghiêng (thuần tính toán, không DOM) =================
     API: window.EasyScanGeo.analyze(gray, Wt, Ht, m, opt) → {grid, info}
       gray: Float32 độ sáng của trang ĐÃ NẮN 4 GÓC ở độ phân giải thấp (~1000px), có lề m điểm ảnh bao quanh (Wt = W + 2m, Ht = H + 2m)
       grid: {gw, gh, dx, dy} — lưới dịch chuyển (gw×gh nút phủ trang ra W×H), tính theo PHẦN của W / H; null nếu trang đã phẳng
       info: {edges: số cạnh được nắn cong, skew: độ nghiêng đã chỉnh (độ), lines: có duỗi dòng chữ, maxShift: dịch lớn nhất (phần của cạnh dài)}
     Ba bước, nối tiếp nhau (điểm ra p → điểm trên trang đã nắn 4 góc):
       1) Mép giấy cong: trên mỗi cạnh dò mép thật (bước nhảy độ sáng giấy↔nền) tại 48 điểm, khớp đa thức u(1−u)(a+bu+cu²) (bằng 0 ở hai góc),
          rồi nội suy Coons cho cả trang. Cạnh dò không chắc (thiếu tương phản, sai số lớn) → giữ thẳng.
       2) Nghiêng còn sót (≤3°): chiếu dòng chữ theo nhiều góc, chọn góc cho đỉnh chiếu nhọn nhất.
       3) Dòng chữ cong: chia trang thành 8 dải dọc, so tương quan hình chiếu dòng chữ giữa các dải kề nhau theo từng đoạn chiều cao → độ lệch dọc
          theo (x, y); chỉ dùng khi tương quan đủ cao và đủ dòng chữ (trang toàn hình / bảng thưa thì tự bỏ qua). */
  (function(){
    'use strict';
    function factory(root){
      const clamp=(v,a,b)=>v<a?a:v>b?b:v;
      function boxBlur(a,w,h,r){
        if(r<1)return Float32Array.from(a);
        const t=new Float32Array(a.length),o=new Float32Array(a.length);
        for(let y=0;y<h;y++){const row=y*w;let s=0,n=0;for(let x=0;x<=Math.min(w-1,r);x++){s+=a[row+x];n++;}
          for(let x=0;x<w;x++){t[row+x]=s/n;const ad=x+r+1,rm=x-r;if(ad<w){s+=a[row+ad];n++;}if(rm>=0){s-=a[row+rm];n--;}}}
        const cs=new Float32Array(w);let n=0;for(let y=0;y<=Math.min(h-1,r);y++){for(let x=0;x<w;x++)cs[x]+=t[y*w+x];n++;}
        for(let y=0;y<h;y++){for(let x=0;x<w;x++)o[y*w+x]=cs[x]/n;const ad=y+r+1,rm=y-r;if(ad<h){for(let x=0;x<w;x++)cs[x]+=t[ad*w+x];n++;}if(rm>=0){for(let x=0;x<w;x++)cs[x]-=t[rm*w+x];n--;}}
        return o;
      }
      const smooth=(a,w,h,r)=>boxBlur(boxBlur(a,w,h,r),w,h,r);
      function sample(g,W,H,x,y){
        x=clamp(x,0,W-1.001);y=clamp(y,0,H-1.001);const ix=x|0,iy=y|0,fx=x-ix,fy=y-iy,i=iy*W+ix;
        return (g[i]*(1-fx)+g[i+1]*fx)*(1-fy)+(g[i+W]*(1-fx)+g[i+W+1]*fx)*fy;
      }
      /* e(u) = đa thức bậc 5 theo (u − ½) (bình phương tối thiểu; bậc 3 lệch ~6 % biên độ với giấy võng dạng sin). Không ép bằng 0 ở hai góc: góc do bước bắt 4 góc tìm (bao lồi) có thể lệch theo chỗ giấy võng;
         nội suy Coons dưới đây vẫn đúng khi góc cũng dịch. */
      function fitEdge(us,es){
        const K=6,A=[],B=new Array(K).fill(0);for(let r=0;r<K;r++)A.push(new Array(K).fill(0));
        for(let i=0;i<us.length;i++){const u=us[i]-0.5,f=[1,u,u*u,u*u*u,u*u*u*u,u*u*u*u*u];for(let r=0;r<K;r++){B[r]+=f[r]*es[i];for(let c=0;c<K;c++)A[r][c]+=f[r]*f[c];}}
        for(let r=0;r<K;r++)A[r][r]+=1e-9;
        for(let c=0;c<K;c++){let p=c;for(let r=c+1;r<K;r++)if(Math.abs(A[r][c])>Math.abs(A[p][c]))p=r;[A[c],A[p]]=[A[p],A[c]];[B[c],B[p]]=[B[p],B[c]];
          for(let r=0;r<K;r++){if(r===c)continue;const f=A[r][c]/A[c][c];for(let k=c;k<K;k++)A[r][k]-=f*A[c][k];B[r]-=f*B[c];}}
        const co=B.map((b,i)=>b/A[i][i]);
        const ev=u=>{u-=0.5;return co[0]+u*(co[1]+u*(co[2]+u*(co[3]+u*(co[4]+u*co[5]))));};let ss=0;for(let i=0;i<us.length;i++){const d=ev(us[i])-es[i];ss+=d*d;}
        return {ev,rms:Math.sqrt(ss/Math.max(1,us.length))};
      }
      const ZERO=()=>0;
      function fitPoly(xs,ys,K){   /* đa thức bậc K−1, bình phương tối thiểu → hàm */
        const A=[],B=new Array(K).fill(0);for(let r=0;r<K;r++)A.push(new Array(K).fill(0));
        for(let i=0;i<xs.length;i++){const f=[];let t=1;for(let k=0;k<K;k++){f.push(t);t*=xs[i];}for(let r=0;r<K;r++){B[r]+=f[r]*ys[i];for(let c=0;c<K;c++)A[r][c]+=f[r]*f[c];}}
        for(let r=0;r<K;r++)A[r][r]+=1e-9;
        for(let c=0;c<K;c++){let p=c;for(let r=c+1;r<K;r++)if(Math.abs(A[r][c])>Math.abs(A[p][c]))p=r;[A[c],A[p]]=[A[p],A[c]];[B[c],B[p]]=[B[p],B[c]];
          for(let r=0;r<K;r++){if(r===c)continue;const f=A[r][c]/A[c][c];for(let k=c;k<K;k++)A[r][k]-=f*A[c][k];B[r]-=f*B[c];}}
        const co=B.map((b,i)=>b/A[i][i]);return x=>{let v=0,t=1;for(let k=0;k<K;k++){v+=co[k]*t;t*=x;}return v;};
      }
      /* 1) mép giấy */
      function edges(G,Wt,Ht,m,W,H){
        const inn=[],out=[];
        for(let y=0;y<Ht;y+=2)for(let x=0;x<Wt;x+=2){const v=G[y*Wt+x],ix=x-m,iy=y-m;
          if(ix>0.1*W&&ix<0.9*W&&iy>0.1*H&&iy<0.9*H)inn.push(v);else if(ix<-0.6*m||iy<-0.6*m||ix>W+0.6*m||iy>H+0.6*m)out.push(v);}
        if(!inn.length||!out.length)return null;
        inn.sort((a,b)=>a-b);out.sort((a,b)=>a-b);const pi=inn[Math.floor(inn.length*0.8)],po=out[out.length>>1],C=pi-po;
        if(Math.abs(C)<14)return null;
        const sg=C>0?1:-1,thr=0.3*Math.abs(C),N=48,S=Math.max(3,Math.round(0.85*m)),SI=Math.max(3,Math.round(0.4*m)),res={};   /* SI: tìm vào trong ngắn hơn (khung bắt góc thường nằm ở / ngoài mép giấy) */
        const side=(name,L,Lperp,pt)=>{   /* pt(u, off) → toạ độ ảnh; off dương = ra ngoài trang */
          const us=[],es=[];
          for(let i=0;i<N;i++){const u=0.04+0.92*i/(N-1);let best=-1e9,bo=0;
            const dvs=[];
            for(let off=-SI;off<=S;off++){const a=pt(u,off-2),b=pt(u,off+2),c=pt(u,off+7);let vi=0,vo=0,vf=0;for(let k=-2;k<=2;k++){vi+=sample(G,Wt,Ht,a[0]+(a[2]||0)*k,a[1]+(a[3]||0)*k);vo+=sample(G,Wt,Ht,b[0]+(b[2]||0)*k,b[1]+(b[3]||0)*k);vf+=sample(G,Wt,Ht,c[0]+(c[2]||0)*k,c[1]+(c[3]||0)*k);}
              let dv=sg*(vi-vo)/5;if(Math.abs(vf/5-po)>0.5*Math.abs(C))dv=-1e9;   /* phía ngoài phải giống mặt bàn (chặn nhầm với nét khung in đậm trên giấy) */
              dvs.push(dv);if(dv>best){best=dv;bo=off;}}
            if(best>=thr&&bo>-SI&&bo<S){let sub=bo;const k=bo+SI;if(k>0&&k<dvs.length-1){const a=dvs[k-1],b=dvs[k],c=dvs[k+1],den=a-2*b+c;if(a>-1e8&&c>-1e8&&Math.abs(den)>1e-9)sub=bo+clamp(0.5*(a-c)/den,-0.5,0.5);}
              us.push(u);es.push(sub/Lperp);}}
          if(us.length<0.6*N)return ZERO;
          let f=fitEdge(us,es);const tol=Math.max(1.5/Lperp,3*f.rms);const ku=[],ke=[];for(let i=0;i<us.length;i++)if(Math.abs(f.ev(us[i])-es[i])<=tol){ku.push(us[i]);ke.push(es[i]);}
          if(ku.length<0.5*N)return ZERO;f=fitEdge(ku,ke);
          let mx=0;for(let i=0;i<=20;i++)mx=Math.max(mx,Math.abs(f.ev(i/20)));
          if(f.rms>Math.max(1.5/Lperp,0.004)||mx>0.04||mx*Lperp<1.5)return ZERO;   /* cong < 1,5px (ở ~1000px) thì coi là thẳng */
          res[name]=1;return f.ev;
        };
        /* vector [x, y, dx, dy]: điểm + hướng lấy trung bình dọc theo cạnh */
        const et=side('t',W,H,(u,o)=>[m+u*W,m-o,1,0]),eb=side('b',W,H,(u,o)=>[m+u*W,m+H+o,1,0]),el=side('l',H,W,(v,o)=>[m-o,m+v*H,0,1]),er=side('r',H,W,(v,o)=>[m+W+o,m+v*H,0,1]);
        /* e > 0 = mép thật nằm NGOÀI đường thẳng; đổi sang dịch chuyển trong toạ độ trang (y xuống, x sang phải) */
        return {n:Object.keys(res).length,fx:(u,v)=>((1-u)*-el(v)+u*er(v))*W,fy:(u,v)=>((1-v)*-et(u)+v*eb(u))*H};
      }
      /* bản đồ "mực": tối hơn nền cục bộ */
      function inkMap(C,W,H){const mu=boxBlur(C,W,H,Math.max(4,Math.round(Math.max(W,H)/40))),o=new Float32Array(W*H);for(let i=0;i<o.length;i++)o[i]=clamp((mu[i]-C[i]-6)/40,0,1);return o;}
      /* 2) nghiêng */
      function skewOf(I,W,H){
        const pts=[];for(let y=Math.round(0.04*H);y<0.96*H;y++)for(let x=Math.round(0.04*W);x<0.96*W;x++){const v=I[y*W+x];if(v>0.15)pts.push(x-W/2,y,v);}
        if(pts.length/3<0.004*W*H)return 0;
        const score=t=>{const P=new Float32Array(H+2*Math.ceil(W*0.06)+2),off=Math.ceil(W*0.06)+1;for(let i=0;i<pts.length;i+=3){const yy=Math.round(pts[i+1]+pts[i]*t)+off;if(yy>=0&&yy<P.length)P[yy]+=pts[i+2];}let s=0;for(let k=0;k<P.length;k++)s+=P[k]*P[k];return s;};
        let best=0,bs=-1;const s0=score(0);for(let d=-3;d<=3.0001;d+=0.1){const s=score(Math.tan(d*Math.PI/180));if(s>bs){bs=s;best=d;}}
        for(let d=best-0.1;d<=best+0.1;d+=0.02){const s=score(Math.tan(d*Math.PI/180));if(s>bs){bs=s;best=d;}}
        return (Math.abs(best)>=0.12&&bs>s0*1.02)?best:0;
      }
      /* 3) dòng chữ cong */
      function lineField(I,W,H){
        const S=8,x0=0.05*W,x1=0.95*W,sw=(x1-x0)/S,R=Math.max(2,Math.round(0.025*H)),P=[];
        for(let s=0;s<S;s++){const a=Math.round(x0+s*sw),b=Math.round(x0+(s+1)*sw),p=new Float32Array(H);for(let y=0;y<H;y++){let t=0;for(let x=a;x<b;x++)t+=I[y*W+x];p[y]=t;}
          const q=new Float32Array(H);for(let y=0;y<H;y++){let t=0,n=0;for(let k=-1;k<=1;k++){const j=y+k;if(j>=0&&j<H){t+=p[j];n++;}}q[y]=t/n;}P.push(q);}
        const yc=[];for(let c=0.1;c<=0.9001;c+=0.06)yc.push(c*H);const hw=0.09*H,J=yc.length;
        const D=[];let good=0,tot=0;
        for(let s=0;s<S-1;s++){const row=[];for(let j=0;j<J;j++){
          const ya=Math.max(R,Math.round(yc[j]-hw)),yb=Math.min(H-R-1,Math.round(yc[j]+hw)),A=P[s],B=P[s+1];
          let ma=0,va=0,n=0;for(let y=ya;y<=yb;y++){ma+=A[y];n++;}ma/=n;for(let y=ya;y<=yb;y++)va+=(A[y]-ma)*(A[y]-ma);
          let bestC=-2,bd=0;const cs=[];
          for(let d=-R;d<=R;d++){let mb=0;for(let y=ya;y<=yb;y++)mb+=B[y+d];mb/=n;let vb=0,cv=0;for(let y=ya;y<=yb;y++){const u=A[y]-ma,v=B[y+d]-mb;vb+=v*v;cv+=u*v;}
            const c=(va>1e-6&&vb>1e-6)?cv/Math.sqrt(va*vb):-2;cs.push(c);if(c>bestC){bestC=c;bd=d;}}
          let sub=bd;const k=bd+R;if(k>0&&k<cs.length-1){const a=cs[k-1],b=cs[k],c=cs[k+1],den=a-2*b+c;if(Math.abs(den)>1e-9)sub=bd+clamp(0.5*(a-c)/den,-0.5,0.5);}
          tot++;if(bestC>=0.6&&va>n*0.05&&Math.abs(bd)<R){row.push(sub);good++;}else row.push(null);}D.push(row);}
        if(good<0.6*tot)return null;
        for(const row of D){for(let j=0;j<J;j++)if(row[j]==null){let a=null,b=null;for(let k=j-1;k>=0;k--)if(row[k]!=null){a=k;break;}for(let k=j+1;k<J;k++)if(row[k]!=null){b=k;break;}
          row[j]=a==null&&b==null?0:a==null?row[b]:b==null?row[a]:row[a]+(row[b]-row[a])*(j-a)/(b-a);}}
        const F=[];for(let s=0;s<S;s++)F.push(new Float64Array(J));
        for(let j=0;j<J;j++){for(let s=1;s<S;s++)F[s][j]=F[s-1][j]+D[s-1][j];let mean=0;for(let s=0;s<S;s++)mean+=F[s][j];mean/=S;for(let s=0;s<S;s++)F[s][j]-=mean;}
        for(let s=0;s<S;s++){const o=Float64Array.from(F[s]);for(let j=0;j<J;j++){let t=0,n=0;for(let k=-1;k<=1;k++){const q=j+k;if(q>=0&&q<J){t+=o[q];n++;}}F[s][j]=t/n;}}
        let mx=0;for(let s=0;s<S;s++)for(let j=0;j<J;j++){F[s][j]=clamp(F[s][j],-R,R);mx=Math.max(mx,Math.abs(F[s][j]));}
        if(mx<0.6)return null;
        /* mỗi đoạn chiều cao: khớp đa thức bậc 3 theo x qua 8 dải (mượt, ngoại suy ra mép tốt hơn nội suy từng khúc) */
        const xs=[];for(let s=0;s<S;s++)xs.push((x0+(s+0.5)*sw)/W-0.5);
        const CO=[];for(let j=0;j<J;j++){const f=fitPoly(xs,xs.map((_,s)=>F[s][j]),4);CO.push(f);}
        const at=(arr,v)=>{if(v<=arr[0])return 0;if(v>=arr[arr.length-1])return arr.length-1.0001;let k=0;while(arr[k+1]<v)k++;return k+(v-arr[k])/(arr[k+1]-arr[k]);};
        return {max:mx,f:(x,y)=>{const u=clamp(x/W,0,1)-0.5,v=at(yc,y),j=Math.min(J-2,v|0),fv=clamp(v-j,0,1);return clamp(CO[j](u)*(1-fv)+CO[j+1](u)*fv,-R,R);}};
      }
      function analyze(gray,Wt,Ht,m,opt){
        opt=opt||{};const W=Wt-2*m,H=Ht-2*m,info={edges:0,skew:0,lines:false,maxShift:0};
        if(W<64||H<64)return {grid:null,info};
        const G=smooth(gray,Wt,Ht,1);
        const E=opt.noEdges?null:edges(G,Wt,Ht,m,W,H);if(E)info.edges=E.n;
        const de=(x,y)=>E&&E.n?[E.fx(x/W,y/H),E.fy(x/W,y/H)]:[0,0];
        const C=new Float32Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const d=de(x,y);C[y*W+x]=sample(gray,Wt,Ht,m+x+d[0],m+y+d[1]);}
        let I=inkMap(C,W,H);
        const sk=opt.noSkew?0:skewOf(I,W,H);info.skew=+sk.toFixed(2);
        const al=-Math.atan(Math.tan(sk*Math.PI/180)),ca=Math.cos(al),sa=Math.sin(al),cx=W/2,cy=H/2;
        const rot=(x,y)=>[cx+(x-cx)*ca-(y-cy)*sa,cy+(x-cx)*sa+(y-cy)*ca];
        let L=null;
        if(!opt.noLines){let Dm=C;if(sk){Dm=new Float32Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const q=rot(x,y);Dm[y*W+x]=sample(C,W,H,q[0],q[1]);}I=inkMap(Dm,W,H);}L=lineField(I,W,H);if(L)info.lines=true;}
        if(!info.edges&&!sk&&!L)return {grid:null,info};
        const gw=33,gh=33,dx=new Array(gw*gh),dy=new Array(gw*gh);let mx=0;
        for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){
          const x=i/(gw-1)*W,y=j/(gh-1)*H;let p=[x,y+(L?L.f(x,y):0)];if(sk)p=rot(p[0],p[1]);const d=de(p[0],p[1]);
          const ux=(p[0]+d[0]-x)/W,uy=(p[1]+d[1]-y)/H;dx[j*gw+i]=+ux.toFixed(6);dy[j*gw+i]=+uy.toFixed(6);mx=Math.max(mx,Math.abs(ux)*W/Math.max(W,H),Math.abs(uy)*H/Math.max(W,H));
        }
        info.maxShift=+mx.toFixed(4);
        return {grid:{gw,gh,dx,dy},info};
      }
      root.EasyScanGeo={analyze,fitEdge,VERSION:'3.25'};
    }
    factory(typeof window!=='undefined'?window:globalThis);
  })();
  /* ================= HẾT v3.25 MODULE scangeo ================= */
  /* <<<<< HẾT MODULE 3.25 <<<<< */
  /* >>>>> MODULE 3.26 (sinh từ modules-3.26/, đừng sửa tay ở đây) >>>>> */
  /* ================= v3.26 MODULE notes — Sổ ghi chú =================
     Ghi chú chung của app: tiêu đề, nội dung, danh sách việc, ảnh, thẻ, trạng thái Mở / Đã xử lý.
     Gắn được vào bản vẽ CAD (bố cục + toạ độ, ảnh vùng quanh điểm, ghim trên bản vẽ) và vào trang PDF.
     Lưu trong IndexedDB của máy ('easypdf_notes'), không gửi đi đâu. Xuất báo cáo PDF, sao lưu / khôi phục ra tệp .json.
     API: window.easyNotes.{open, close, isOpen, newFromCad, pinsFor, openNote, forDoc, all, exportPdf, backup, restoreFrom}
     Phụ thuộc lúc chạy: T(), download(), PDFLib, các cầu nối do app/cad320 đặt: easyPdfInfo, easyPdfGoto, easyRcReopenBy,
     easyCadCurrent, easyCadGoto, easyCadPushPins. Không biết gì về giao diện PDF/CAD ngoài các cầu nối đó. */
  (function(){
    'use strict';
    const DB='easypdf_notes',ST='notes',PHOTO_MAX=1600,Z=2147483100;
    let db=null,list=[],loaded=false,panel=null,view='list',cur=null,dirty=false,saveT=0,filter={q:'',st:'all',kind:'all',tag:'',doc:null},pending=null;
    const tr=s=>(typeof T==='function'?T(s):s);
    const uid=()=>'n'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);
    const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const norm=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase();
    const sameFile=(a,b)=>!!(a&&b&&String(a.name||'')===String(b.name||'')&&(!(+a.size)||!(+b.size)||+a.size===+b.size));
    function lang(){try{return (typeof LANG!=='undefined'&&LANG)||'vi';}catch(_){return 'vi';}}
    function fmtDate(ts){try{return new Date(ts).toLocaleString(lang()==='vi'?'vi-VN':lang(),{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});}catch(_){return new Date(ts).toISOString().slice(0,16).replace('T',' ');}}

    /* ---------- lưu trữ ---------- */
    function open(){
      if(db)return Promise.resolve(db);
      return new Promise((res,rej)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>{const d=r.result;if(!d.objectStoreNames.contains(ST))d.createObjectStore(ST,{keyPath:'id'});};r.onsuccess=()=>{db=r.result;res(db);};r.onerror=()=>rej(r.error);});
    }
    async function tx(mode,fn){const d=await open();return new Promise((res,rej)=>{const t=d.transaction(ST,mode),st=t.objectStore(ST),q=fn(st);t.oncomplete=()=>res(q&&q.result);t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error);});}
    async function load(){if(loaded)return list;try{const a=await tx('readonly',st=>st.getAll());list=Array.isArray(a)?a:[];}catch(e){console.warn('Ghi chú:',e);list=[];}loaded=true;sortList();return list;}
    function sortList(){list.sort((a,b)=>(a.st==='done')-(b.st==='done')||(b.mt||0)-(a.mt||0));}
    async function put(n){n.mt=Date.now();const i=list.findIndex(x=>x.id===n.id);if(i>=0)list[i]=n;else list.push(n);sortList();await tx('readwrite',st=>st.put(n));pushPins();}
    async function del(id){list=list.filter(x=>x.id!==id);await tx('readwrite',st=>st.delete(id));pushPins();}
    function blank(link){return {id:uid(),ts:Date.now(),mt:Date.now(),title:'',body:'',checks:[],tags:[],st:'open',photos:[],link:link||null};}
    function isEmpty(n){return !n.title.trim()&&!n.body.trim()&&!n.checks.length&&!n.photos.length&&!n.link;}

    /* ---------- cầu nối CAD ---------- */
    async function pinsFor(file){await load();return list.filter(n=>n.link&&n.link.kind==='cad'&&sameFile(n.link.file,file)).map(n=>({id:n.id,sp:n.link.sp|0,x:n.link.x,y:n.link.y,t:n.title||firstLine(n.body)||tr('Ghi chú'),st:n.st}));}
    async function pushPins(){try{const f=window.easyCadCurrent&&easyCadCurrent();if(f&&window.easyCadPushPins)easyCadPushPins(await pinsFor(f));}catch(_){}}
    async function newFromCad(d){
      await load();
      const n=blank({kind:'cad',file:{name:String(d.file&&d.file.name||''),size:+(d.file&&d.file.size)||0},sp:d.sp|0,spName:String(d.spName||''),x:+d.x,y:+d.y,layer:String(d.layer||''),img:typeof d.img==='string'&&d.img.indexOf('data:image/')===0&&d.img.length<3e6?d.img:''});
      showPanel();cur=n;dirty=true;renderEdit(true);
    }
    /* Mở xong một tệp (PDF / CAD): nếu đang chờ nhảy tới vị trí của ghi chú thì nhảy */
    function docOpened(kind,file){
      if(!pending||pending.kind!==kind||!sameFile(pending.file,file))return;
      const p=pending;pending=null;
      setTimeout(()=>{try{if(kind==='pdf')window.easyPdfGoto&&easyPdfGoto(p.page);else window.easyCadGoto&&easyCadGoto(p.sp,p.x,p.y);}catch(_){}},kind==='pdf'?600:300);
    }
    async function gotoLink(n){
      const L=n.link;if(!L)return;
      if(dirty)await saveNow();
      if(L.kind==='cad'){
        const f=window.easyCadCurrent&&easyCadCurrent();
        if(f&&sameFile(f,L.file)){closePanel();easyCadGoto(L.sp,L.x,L.y);return;}
      }else{
        const pi=window.easyPdfInfo&&easyPdfInfo();
        if(pi&&sameFile(pi,L.file)){closePanel();easyPdfGoto(L.page);return;}
      }
      pending=Object.assign({},L);
      let ok=false;try{ok=window.easyRcReopenBy?await easyRcReopenBy(L.file.name,L.file.size):false;}catch(_){}
      if(ok){closePanel();return;}
      pending=null;toast(tr('Hãy mở tệp')+' “'+L.file.name+'” '+tr('rồi bấm lại.'),5000);
    }

    /* ---------- giao diện ---------- */
    const CSS=`
#notesPanel{position:fixed;inset:0;z-index:${Z};display:none;flex-direction:column;background:#f4f6fa;color:#111827;font:15px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
#notesPanel.open{display:flex}
#notesPanel *{box-sizing:border-box}
#notesPanel button{font:inherit;cursor:pointer}
:where(#notesPanel) button{color:inherit}
.ntTop{display:flex;align-items:center;gap:6px;padding:calc(8px + env(safe-area-inset-top)) 8px 8px;background:#fff;border-bottom:1px solid #e3e7ef}
.ntTop h2{flex:1;margin:0;font-size:17px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#notesPanel .ntIc{color:#0f172a}
.ntIc{min-width:44px;min-height:44px;border:0;background:transparent;border-radius:12px;font-size:20px;display:flex;align-items:center;justify-content:center}
.ntIc:active{background:#eef1f6}
.ntBody{flex:1;overflow:auto;padding:10px 12px 110px;-webkit-overflow-scrolling:touch}
.ntSearch{width:100%;padding:11px 14px;border:1px solid #d6dce7;border-radius:14px;background:#fff;font:inherit;outline:none}
.ntSearch:focus{border-color:#2563eb;box-shadow:0 0 0 3px rgba(37,99,235,.15)}
.ntChips{display:flex;gap:6px;overflow-x:auto;padding:10px 0 4px;scrollbar-width:none}
.ntChips::-webkit-scrollbar{display:none}
.ntChip{flex:0 0 auto;border:1px solid #d6dce7;background:#fff;border-radius:999px;padding:6px 12px;font-size:13px;min-height:34px}
.ntChip.on{background:#1d4ed8;border-color:#1d4ed8;color:#fff}
.ntChip.doc{border-color:#0f766e;color:#0f766e}.ntChip.doc.on{background:#0f766e;color:#fff}
.ntCount{color:#64748b;font-size:12.5px;margin:6px 2px}
.ntCard{display:flex;gap:10px;width:100%;text-align:left;background:#fff;border:1px solid #e3e7ef;border-radius:16px;padding:12px;margin:8px 0;box-shadow:0 1px 2px rgba(15,23,42,.05)}
.ntCard:active{background:#f8fafc}
.ntCard .tx{flex:1;min-width:0}
.ntCard b{display:block;font-size:15px;font-weight:650;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ntCard p{margin:3px 0 6px;color:#475569;font-size:13.5px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;white-space:pre-line}
.ntMeta{display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:11.5px;color:#64748b}
.ntBadge{border-radius:999px;padding:2px 8px;font-weight:700;font-size:11px}
.ntBadge.open{background:#fee2e2;color:#b91c1c}.ntBadge.done{background:#dcfce7;color:#15803d}
.ntLinkTag{background:#e0f2fe;color:#075985;border-radius:6px;padding:2px 6px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ntTagS{background:#f1f5f9;color:#334155;border-radius:6px;padding:2px 6px}
.ntThumb{width:64px;height:64px;border-radius:12px;object-fit:cover;flex:0 0 auto;background:#e2e8f0}
.ntCard.done b{color:#64748b;text-decoration:line-through;text-decoration-color:#94a3b8}
.ntEmpty{text-align:center;color:#64748b;padding:48px 20px}
.ntEmpty .big{font-size:46px}
.ntFab{position:fixed;right:18px;bottom:calc(22px + env(safe-area-inset-bottom));z-index:2;min-width:60px;height:60px;border-radius:20px;border:0;background:#1d4ed8;color:#fff;font-size:30px;box-shadow:0 8px 20px rgba(29,78,216,.4);padding:0 18px;display:flex;align-items:center;gap:8px}
.ntFab span{font-size:15px;font-weight:700}
.ntMenu{position:fixed;right:8px;top:calc(56px + env(safe-area-inset-top));z-index:3;background:#fff;border:1px solid #e3e7ef;border-radius:14px;box-shadow:0 12px 32px rgba(15,23,42,.18);padding:6px;display:none;min-width:230px}
.ntMenu.show{display:block}
.ntMenu button{display:block;width:100%;text-align:left;border:0;background:transparent;padding:12px 12px;border-radius:10px}
.ntMenu button:active{background:#eef1f6}
.ntSec{background:#fff;border:1px solid #e3e7ef;border-radius:16px;padding:12px;margin:10px 0}
.ntSec h4{margin:0 0 8px;font-size:12.5px;color:#64748b;font-weight:700;text-transform:uppercase;letter-spacing:.03em;display:flex;align-items:center;gap:8px}
.ntSec h4 span{flex:1}
.ntTitle{width:100%;border:0;font:inherit;font-size:20px;font-weight:700;outline:none;background:transparent;padding:4px 2px}
.ntText{width:100%;border:0;font:inherit;outline:none;resize:none;min-height:110px;background:transparent;padding:4px 2px;line-height:1.5}
.ntSt{display:flex;gap:8px}
.ntSt button{flex:1;min-height:44px;border-radius:12px;border:1.5px solid #d6dce7;background:#fff;font-weight:650}
.ntSt button.on.open{border-color:#dc2626;background:#fef2f2;color:#b91c1c}
.ntSt button.on.done{border-color:#16a34a;background:#f0fdf4;color:#15803d}
.ntChk{display:flex;align-items:center;gap:8px;padding:4px 0}
.ntChk input[type=checkbox]{width:22px;height:22px;flex:0 0 auto;accent-color:#16a34a}
.ntChk input[type=text]{flex:1;border:0;border-bottom:1px solid #eef1f6;font:inherit;padding:7px 2px;outline:none;background:transparent;min-width:0}
.ntChk.d input[type=text]{color:#94a3b8;text-decoration:line-through}
.ntX{border:0;background:transparent;color:#94a3b8;font-size:18px;min-width:36px;min-height:36px;border-radius:10px}
.ntAdd{border:1px dashed #94a3b8;background:transparent;border-radius:12px;padding:9px 12px;color:#334155;min-height:42px}
.ntPhotos{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.ntPh{position:relative;aspect-ratio:1;border-radius:12px;overflow:hidden;background:#e2e8f0}
.ntPh img{width:100%;height:100%;object-fit:cover;display:block}
.ntPh button{position:absolute;right:5px;top:5px;width:32px;height:32px;border-radius:50%;border:2px solid #fff;background:#dc2626;color:#fff;font-size:15px;font-weight:700;box-shadow:0 2px 6px rgba(0,0,0,.35)}
.ntRow{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}
.ntRow button{flex:1;min-width:120px;min-height:44px;border-radius:12px;border:1px solid #d6dce7;background:#f8fafc;font-weight:600}
.ntTags{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.ntTags .t{display:inline-flex;align-items:center;gap:4px;background:#eef2ff;color:#3730a3;border-radius:999px;padding:4px 4px 4px 10px;font-size:13px}
.ntTags .t button{border:0;background:transparent;color:#6366f1;min-width:24px;min-height:24px;padding:0}
.ntTags input{flex:1;min-width:120px;border:0;border-bottom:1px solid #eef1f6;font:inherit;padding:7px 2px;outline:none;background:transparent}
.ntLink{display:flex;gap:10px;align-items:center}
.ntLink img{width:96px;height:96px;object-fit:cover;border-radius:12px;border:1px solid #e3e7ef;background:#0f1524;flex:0 0 auto}
.ntLink .i{flex:1;min-width:0;font-size:13.5px;color:#334155}
.ntLink .i b{display:block;font-size:14.5px;color:#0f172a;word-break:break-word}
.ntGo{margin-top:8px;min-height:42px;border-radius:12px;border:0;background:#0f766e;color:#fff;font-weight:700;padding:0 14px}
.ntFoot{color:#94a3b8;font-size:12px;text-align:center;margin:14px 0}
.ntToast{position:fixed;left:50%;bottom:calc(96px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:5;background:#0f172a;color:#fff;border-radius:12px;padding:10px 16px;max-width:88vw;font-size:14px;opacity:0;pointer-events:none;transition:opacity .2s}
.ntToast.show{opacity:1}
.ntView{position:fixed;inset:0;z-index:6;background:#000;display:none;align-items:center;justify-content:center}
.ntView.show{display:flex}.ntView img{max-width:100%;max-height:100%}
.ntView button{position:absolute;top:calc(10px + env(safe-area-inset-top));right:10px;width:46px;height:46px;border-radius:50%;border:0;background:rgba(255,255,255,.2);color:#fff;font-size:22px}
.ntBusy{position:fixed;inset:0;z-index:7;background:rgba(15,23,42,.35);display:none;align-items:center;justify-content:center}
.ntBusy.show{display:flex}.ntBusy div{background:#fff;border-radius:14px;padding:16px 20px;font-weight:600}
@media (min-width:700px){.ntBody{max-width:760px;margin:0 auto;width:100%}.ntPhotos{grid-template-columns:repeat(4,1fr)}}
`;
    function el(h){const t=document.createElement('template');t.innerHTML=h.trim();return t.content.firstChild;}
    function ensurePanel(){
      if(panel)return panel;
      const st=document.createElement('style');st.id='notesCss';st.textContent=CSS;document.head.appendChild(st);
      panel=el('<div id="notesPanel" class="noI18n" role="dialog" aria-modal="true"></div>');
      document.body.appendChild(panel);
      return panel;
    }
    function showPanel(){ensurePanel().classList.add('open');document.body.classList.add('notesOpen');try{window.easyNotifyBackState&&easyNotifyBackState();}catch(_){}}
    async function closePanel(){
      if(!panel||!panel.classList.contains('open'))return;
      if(view==='edit'&&!(await leaveEdit()))return;
      panel.classList.remove('open');document.body.classList.remove('notesOpen');filter.doc=null;
      try{window.easyNotifyBackState&&easyNotifyBackState();}catch(_){}
    }
    function isOpen(){return !!(panel&&panel.classList.contains('open'));}
    let toastT=0;
    function toast(m,ms){ensurePanel();let t=panel.querySelector('.ntToast');if(!t){t=el('<div class="ntToast" role="status"></div>');panel.appendChild(t);}t.textContent=m;t.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('show'),ms||2600);}
    function busy(on,m){let b=panel.querySelector('.ntBusy');if(!b){b=el('<div class="ntBusy"><div></div></div>');panel.appendChild(b);}b.firstChild.textContent=m||'';b.classList.toggle('show',!!on);}
    const firstLine=s=>String(s||'').split('\n').map(x=>x.trim()).filter(Boolean)[0]||'';
    function linkLabel(L){
      if(!L)return '';
      if(L.kind==='cad')return '📐 '+L.file.name+(L.spName?' · '+L.spName:'');
      return '📄 '+L.file.name+' · '+tr('Trang')+' '+(L.page+1);
    }
    const urls=new Map();
    function photoUrl(p){if(!p||!p.b)return '';let u=urls.get(p.b);if(!u){u=URL.createObjectURL(p.b);urls.set(p.b,u);}return u;}

    /* ---------- danh sách ---------- */
    function matches(n){
      if(filter.st!=='all'&&n.st!==filter.st)return false;
      if(filter.kind==='cad'&&!(n.link&&n.link.kind==='cad'))return false;
      if(filter.kind==='pdf'&&!(n.link&&n.link.kind==='pdf'))return false;
      if(filter.kind==='free'&&n.link)return false;
      if(filter.tag&&!(n.tags||[]).includes(filter.tag))return false;
      if(filter.doc&&!(n.link&&sameFile(n.link.file,filter.doc)))return false;
      if(filter.q){const q=norm(filter.q),hay=norm([n.title,n.body,(n.tags||[]).join(' '),(n.checks||[]).map(c=>c.t).join(' '),n.link?n.link.file.name+' '+(n.link.spName||'')+' '+(n.link.layer||''):''].join(' '));if(!q.split(/\s+/).every(w=>hay.indexOf(w)>=0))return false;}
      return true;
    }
    function shown(){return list.filter(matches);}
    function renderList(){
      view='list';cur=null;
      const all=list,sh=shown(),tags=[...new Set(all.flatMap(n=>n.tags||[]))].sort((a,b)=>a.localeCompare(b));
      const nOpen=all.filter(n=>n.st==='open').length;
      const chip=(k,v,lab,cls)=>`<button class="ntChip ${cls||''} ${filter[k]===v?'on':''}" data-f="${k}" data-v="${esc(v)}">${esc(lab)}</button>`;
      panel.innerHTML=`<div class="ntTop"><button class="ntIc" data-a="close" aria-label="${esc(tr('Đóng'))}">←</button><h2>📝 ${esc(tr('Sổ ghi chú'))}</h2><button class="ntIc" data-a="menu" aria-label="${esc(tr('Thêm'))}">⋮</button></div>
<div class="ntMenu"><button data-a="pdf">📄 ${esc(tr('Xuất báo cáo PDF'))}</button><button data-a="backup">💾 ${esc(tr('Sao lưu ra tệp'))}</button><button data-a="restore">♻️ ${esc(tr('Khôi phục từ tệp'))}</button></div>
<div class="ntBody">
<input class="ntSearch" type="search" placeholder="${esc(tr('Tìm trong ghi chú…'))}" value="${esc(filter.q)}" enterkeyhint="search">
<div class="ntChips">${filter.doc?`<button class="ntChip doc on" data-f="doc" data-v="">📎 ${esc(filter.doc.name)} ✕</button>`:''}${chip('st','all',tr('Tất cả')+' ('+all.length+')')}${chip('st','open',tr('Đang mở')+' ('+nOpen+')')}${chip('st','done',tr('Đã xử lý')+' ('+(all.length-nOpen)+')')}${chip('kind','cad','📐 CAD')}${chip('kind','pdf','📄 PDF')}${chip('kind','free',tr('Ghi chú tự do'))}${tags.map(t=>chip('tag',t,'# '+t)).join('')}</div>
<div class="ntCount"></div><div class="ntList"></div>
<div class="ntFoot">🔒 ${esc(tr('Ghi chú chỉ lưu trên máy này, không gửi đi đâu.'))}</div>
</div>
<button class="ntFab" data-a="new" aria-label="${esc(tr('Ghi chú mới'))}">＋<span>${esc(tr('Ghi chú mới'))}</span></button>`;
      paintCards(sh);
      const inp=panel.querySelector('.ntSearch');let qt=0;
      inp.oninput=()=>{clearTimeout(qt);qt=setTimeout(()=>{filter.q=inp.value;paintCards(shown());},150);};
      panel.querySelectorAll('.ntChip').forEach(b=>b.onclick=()=>{const k=b.dataset.f,v=b.dataset.v;if(k==='doc'){filter.doc=null;}else if(k==='kind'||k==='tag'){filter[k]=filter[k]===v?(k==='kind'?'all':''):v;}else filter[k]=v;renderList();});
      wireTop();
    }
    function paintCards(sh){
      const box=panel.querySelector('.ntList'),cnt=panel.querySelector('.ntCount');
      cnt.textContent=sh.length+' '+tr('ghi chú');
      if(!list.length){box.innerHTML=`<div class="ntEmpty"><div class="big">📝</div><p><b>${esc(tr('Chưa có ghi chú nào'))}</b></p><p>${esc(tr('Bấm “Ghi chú mới”, hoặc bấm 📝 khi đang xem bản vẽ CAD / PDF để ghi chú gắn đúng vị trí.'))}</p></div>`;return;}
      if(!sh.length){box.innerHTML=`<div class="ntEmpty"><p>${esc(tr('Không có ghi chú phù hợp'))}</p></div>`;return;}
      box.innerHTML='';
      sh.forEach(n=>{
        const done=(n.checks||[]).filter(c=>c.d).length,th=n.photos&&n.photos[0]?photoUrl(n.photos[0]):(n.link&&n.link.img)||'';
        const c=el(`<button class="ntCard ${n.st==='done'?'done':''}"><div class="tx"><b></b><p></p><div class="ntMeta"><span class="ntBadge ${n.st}">${esc(n.st==='done'?tr('Đã xử lý'):tr('Đang mở'))}</span><span class="d"></span></div></div></button>`);
        c.querySelector('b').textContent=n.title||firstLine(n.body)||tr('(Không tiêu đề)');
        const body=n.title?n.body:String(n.body||'').split('\n').slice(1).join('\n');
        c.querySelector('p').textContent=body.trim()||((n.checks||[]).length?(n.checks.slice(0,3).map(x=>(x.d?'☑ ':'☐ ')+x.t).join('  ')):'');
        if(!c.querySelector('p').textContent)c.querySelector('p').remove();
        const m=c.querySelector('.ntMeta');m.querySelector('.d').textContent=fmtDate(n.mt||n.ts);
        if((n.checks||[]).length)m.appendChild(el(`<span>☑ ${done}/${n.checks.length}</span>`));
        if(n.photos&&n.photos.length)m.appendChild(el(`<span>🖼 ${n.photos.length}</span>`));
        if(n.link){const s=document.createElement('span');s.className='ntLinkTag';s.textContent=linkLabel(n.link);m.appendChild(s);}
        (n.tags||[]).forEach(t=>{const s=document.createElement('span');s.className='ntTagS';s.textContent='#'+t;m.appendChild(s);});
        if(th){const im=document.createElement('img');im.className='ntThumb';im.src=th;im.alt='';c.appendChild(im);}
        c.onclick=()=>openNote(n.id);box.appendChild(c);
      });
    }
    function wireTop(){
      panel.querySelectorAll('[data-a]').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();act(b.dataset.a);}));
      panel.addEventListener('click',()=>{const m=panel.querySelector('.ntMenu');if(m)m.classList.remove('show');});
    }
    async function act(a){
      const menu=panel.querySelector('.ntMenu');
      if(a==='close'){closePanel();return;}
      if(a==='menu'){menu&&menu.classList.toggle('show');return;}
      if(menu)menu.classList.remove('show');
      if(a==='new'){newNote();return;}
      if(a==='pdf'){exportPdf(view==='edit'&&cur?[cur]:shown());return;}
      if(a==='backup'){backup();return;}
      if(a==='restore'){pickRestore();return;}
      if(a==='back'){if(await leaveEdit())renderList();return;}
      if(a==='delete'){if(!cur)return;if(!confirm(tr('Xoá ghi chú này?')))return;const id=cur.id;cur=null;dirty=false;if(list.some(x=>x.id===id))await del(id);renderList();toast(tr('Đã xoá ghi chú'));return;}
    }
    function newNote(){
      let link=null;
      const pi=filter.doc&&window.easyPdfInfo&&easyPdfInfo();
      if(pi&&sameFile(pi,filter.doc))link={kind:'pdf',file:{name:pi.name,size:pi.size},page:pi.page|0};
      cur=blank(link);dirty=true;renderEdit(true);
    }
    async function openNote(id){await load();const n=list.find(x=>x.id===id);if(!n){toast(tr('Không tìm thấy ghi chú'));return;}showPanel();cur=JSON.parse(JSON.stringify(Object.assign({},n,{photos:[]})));cur.photos=(n.photos||[]).slice();dirty=false;renderEdit(false);}

    /* ---------- soạn ghi chú ---------- */
    function renderEdit(isNew){
      view='edit';const n=cur;
      panel.innerHTML=`<div class="ntTop"><button class="ntIc" data-a="back" aria-label="${esc(tr('Quay lại'))}">←</button><h2>${esc(isNew?tr('Ghi chú mới'):tr('Ghi chú'))}</h2><button class="ntIc" data-a="pdf" aria-label="${esc(tr('Xuất báo cáo PDF'))}">📄</button><button class="ntIc" data-a="delete" aria-label="${esc(tr('Xoá'))}">🗑</button></div>
<div class="ntBody">
<div class="ntSt"><button class="open ${n.st==='open'?'on':''}" data-st="open">● ${esc(tr('Đang mở'))}</button><button class="done ${n.st==='done'?'on':''}" data-st="done">✓ ${esc(tr('Đã xử lý'))}</button></div>
<div class="ntSec ntLinkBox" style="display:none"></div>
<div class="ntSec"><input class="ntTitle" maxlength="200" placeholder="${esc(tr('Tiêu đề ghi chú'))}"><textarea class="ntText" placeholder="${esc(tr('Nội dung ghi chú…'))}"></textarea></div>
<div class="ntSec"><h4><span>☑ ${esc(tr('Danh sách việc'))}</span><small class="cp"></small></h4><div class="ntChks"></div><button class="ntAdd" data-x="addchk">＋ ${esc(tr('Thêm việc'))}</button></div>
<div class="ntSec"><h4><span>🖼 ${esc(tr('Ảnh chụp kèm'))}</span></h4><div class="ntPhotos"></div><div class="ntRow"><button data-x="cam">📷 ${esc(tr('Chụp ảnh'))}</button><button data-x="gal">🖼 ${esc(tr('Chọn ảnh'))}</button></div></div>
<div class="ntSec"><h4><span># ${esc(tr('Thẻ phân loại'))}</span></h4><div class="ntTags"></div></div>
<div class="ntFoot"></div>
</div>
<input type="file" accept="image/*" capture="environment" class="ntCam" hidden><input type="file" accept="image/*" multiple class="ntGal" hidden>`;
      const ti=panel.querySelector('.ntTitle'),tx=panel.querySelector('.ntText');
      ti.value=n.title;tx.value=n.body;autoGrow(tx);
      ti.oninput=()=>{n.title=ti.value;touch();};tx.oninput=()=>{n.body=tx.value;autoGrow(tx);touch();};
      panel.querySelectorAll('.ntSt button').forEach(b=>b.onclick=()=>{n.st=b.dataset.st;panel.querySelectorAll('.ntSt button').forEach(x=>x.classList.toggle('on',x===b));touch();});
      panel.querySelector('[data-x=addchk]').onclick=()=>{n.checks.push({t:'',d:false});paintChecks(true);touch();};
      const cam=panel.querySelector('.ntCam'),gal=panel.querySelector('.ntGal');
      panel.querySelector('[data-x=cam]').onclick=()=>{cam.value='';cam.click();};panel.querySelector('[data-x=gal]').onclick=()=>{gal.value='';gal.click();};
      cam.onchange=gal.onchange=e=>addPhotos(e.target.files);
      paintLink();paintChecks(false);paintPhotos();paintTags();paintFoot();wireTop();
      if(isNew)setTimeout(()=>{try{(n.link?ti:ti).focus();}catch(_){}},80);
    }
    function autoGrow(t){t.style.height='auto';t.style.height=Math.max(110,t.scrollHeight+4)+'px';}
    function touch(){dirty=true;clearTimeout(saveT);saveT=setTimeout(saveNow,900);}
    async function saveNow(){
      clearTimeout(saveT);if(!cur||!dirty)return true;
      const n=cur;n.checks=n.checks.filter(c=>c.t.trim()||c.d);
      if(isEmpty(n))return true;
      let ok=true;dirty=false;try{await put(cloneForStore(n));}catch(e){ok=false;console.error(e);dirty=true;toast(tr('Không lưu được ghi chú')+': '+(e&&e.message||e),5000);}
      paintFoot();return ok;   /* 4.1: báo kết quả cho nơi gọi */
    }
    function cloneForStore(n){return Object.assign({},n,{checks:n.checks.map(c=>({t:c.t,d:!!c.d})),tags:n.tags.slice(),photos:n.photos.slice(),link:n.link?Object.assign({},n.link):null});}
    async function leaveEdit(){
      if(!cur)return true;
      cur.checks=cur.checks.filter(c=>c.t.trim()||c.d);
      if(isEmpty(cur)){const id=cur.id;cur=null;dirty=false;if(list.some(x=>x.id===id))await del(id);return true;}
      if(!(await saveNow())){   /* 4.1: lưu lỗi → KHÔNG xoá ghi chú đang sửa, trừ khi người dùng chủ động bỏ */
        if(!confirm(tr('Không lưu được ghi chú. Thoát và BỎ nội dung vừa sửa?')))return false;
      }
      cur=null;dirty=false;return true;
    }
    function paintFoot(){const f=panel&&panel.querySelector('.ntFoot');if(f&&cur)f.textContent=tr('Tạo lúc')+': '+fmtDate(cur.ts)+(list.some(x=>x.id===cur.id)?' · '+tr('Đã lưu')+' ✓':'');}
    function paintLink(){
      const box=panel.querySelector('.ntLinkBox'),L=cur.link;if(!L){box.style.display='none';return;}
      box.style.display='';
      if(L.kind==='cad'){
        box.innerHTML=`<h4><span>📐 ${esc(tr('Vị trí trên bản vẽ'))}</span><button class="ntX" data-x="unlink" aria-label="${esc(tr('Bỏ gắn vị trí'))}">✕</button></h4><div class="ntLink">${L.img?'<img alt="">':''}<div class="i"><b></b><span class="s"></span><br><button class="ntGo">📍 ${esc(tr('Mở vị trí trên bản vẽ'))}</button></div></div>`;
        if(L.img)box.querySelector('img').src=L.img;
        box.querySelector('b').textContent=L.file.name;
        box.querySelector('.s').textContent=[L.spName,L.layer?tr('Lớp')+': '+L.layer:'','X '+fmtN(L.x)+' · Y '+fmtN(L.y)].filter(Boolean).join(' · ');
      }else{
        box.innerHTML=`<h4><span>📄 ${esc(tr('Gắn với trang PDF'))}</span><button class="ntX" data-x="unlink" aria-label="${esc(tr('Bỏ gắn vị trí'))}">✕</button></h4><div class="ntLink"><div class="i"><b></b><span class="s"></span><br><button class="ntGo">📍 ${esc(tr('Mở trang này'))}</button></div></div>`;
        box.querySelector('b').textContent=L.file.name;box.querySelector('.s').textContent=tr('Trang')+' '+(L.page+1);
      }
      box.querySelector('.ntGo').onclick=()=>gotoLink(cur);
      box.querySelector('[data-x=unlink]').onclick=()=>{if(!confirm(tr('Bỏ gắn ghi chú này khỏi vị trí trên tệp?')))return;cur.link=null;paintLink();touch();};
    }
    function fmtN(v){return (Math.round(+v*100)/100).toLocaleString(lang()==='vi'?'vi-VN':'en-US');}
    function paintChecks(focusLast){
      const box=panel.querySelector('.ntChks'),n=cur;box.innerHTML='';
      n.checks.forEach((c,i)=>{
        const r=el(`<div class="ntChk ${c.d?'d':''}"><input type="checkbox" ${c.d?'checked':''}><input type="text" maxlength="300" placeholder="${esc(tr('Việc cần làm'))}"><button class="ntX" aria-label="${esc(tr('Xoá'))}">✕</button></div>`);
        const cb=r.children[0],t=r.children[1];t.value=c.t;
        cb.onchange=()=>{c.d=cb.checked;r.classList.toggle('d',c.d);paintCp();touch();};
        t.oninput=()=>{c.t=t.value;touch();};
        t.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();n.checks.splice(i+1,0,{t:'',d:false});paintChecks(false);const ins=box.querySelectorAll('input[type=text]');ins[i+1]&&ins[i+1].focus();}};
        r.children[2].onclick=()=>{n.checks.splice(i,1);paintChecks(false);touch();};
        box.appendChild(r);
      });
      paintCp();
      if(focusLast){const ins=box.querySelectorAll('input[type=text]');if(ins.length)ins[ins.length-1].focus();}
    }
    function paintCp(){const n=cur,cp=panel.querySelector('.cp');if(cp)cp.textContent=n.checks.length?n.checks.filter(c=>c.d).length+'/'+n.checks.length:'';}
    function paintPhotos(){
      const box=panel.querySelector('.ntPhotos');box.innerHTML='';
      cur.photos.forEach((p,i)=>{
        const d=el(`<div class="ntPh"><img alt=""><button aria-label="${esc(tr('Xoá ảnh'))}">✕</button></div>`);
        d.querySelector('img').src=photoUrl(p);d.querySelector('img').onclick=()=>viewImg(photoUrl(p));
        d.querySelector('button').onclick=()=>{if(!confirm(tr('Xoá ảnh này?')))return;cur.photos.splice(i,1);paintPhotos();touch();};
        box.appendChild(d);
      });
      box.style.display=cur.photos.length?'':'none';
    }
    function viewImg(u){let v=panel.querySelector('.ntView');if(!v){v=el('<div class="ntView"><img alt=""><button aria-label="✕">✕</button></div>');panel.appendChild(v);v.onclick=()=>v.classList.remove('show');}v.querySelector('img').src=u;v.classList.add('show');}
    async function shrink(file){
      const bmp=await createImageBitmap(file,{imageOrientation:'from-image'}).catch(()=>null);
      let src=bmp,w,h;
      if(!src){src=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=URL.createObjectURL(file);});}
      w=src.width||src.naturalWidth;h=src.height||src.naturalHeight;const k=Math.min(1,PHOTO_MAX/Math.max(w,h));
      const c=document.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(h*k);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(src,0,0,c.width,c.height);
      try{bmp&&bmp.close();}catch(_){}
      const b=await new Promise(r=>c.toBlob(r,'image/jpeg',0.84));c.width=1;return {b,w:Math.round(w*k),h:Math.round(h*k)};
    }
    async function addPhotos(files){
      files=[...(files||[])].filter(f=>/^image\//.test(f.type)||/\.(jpe?g|png|webp|heic|gif|bmp)$/i.test(f.name||''));if(!files.length)return;
      busy(true,tr('Đang thêm ảnh…'));
      try{for(const f of files){try{cur.photos.push(await shrink(f));}catch(e){console.warn(e);}}}finally{busy(false);}
      paintPhotos();touch();
    }
    function paintTags(){
      const box=panel.querySelector('.ntTags'),n=cur;box.innerHTML='';
      n.tags.forEach((t,i)=>{const s=el(`<span class="t"><span></span><button aria-label="${esc(tr('Xoá'))}">✕</button></span>`);s.firstChild.textContent=t;s.lastChild.onclick=()=>{n.tags.splice(i,1);paintTags();touch();};box.appendChild(s);});
      const all=[...new Set(list.flatMap(x=>x.tags||[]))].filter(t=>!n.tags.includes(t));
      const inp=el(`<input type="text" maxlength="40" placeholder="${esc(tr('Thêm thẻ (Enter)…'))}" list="ntTagList">`);
      const dl=el('<datalist id="ntTagList"></datalist>');all.forEach(t=>{const o=document.createElement('option');o.value=t;dl.appendChild(o);});
      const commit=()=>{const v=inp.value.replace(/^#/,'').replace(/[,;]+$/,'').trim();if(v&&!n.tags.includes(v)){n.tags.push(v);paintTags();touch();const ni=box.querySelector('input');ni&&ni.focus();}else inp.value='';};
      inp.onkeydown=e=>{if(e.key==='Enter'||e.key===','){e.preventDefault();commit();}};inp.onchange=()=>{if(all.includes(inp.value.trim()))commit();};inp.onblur=()=>{if(inp.value.trim())commit();};
      box.appendChild(inp);box.appendChild(dl);
    }

    /* ---------- báo cáo PDF (vẽ bằng canvas → ảnh trang; chữ mọi ngôn ngữ hiện đúng) ---------- */
    async function blobImg(b){try{return await createImageBitmap(b);}catch(_){return await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=URL.createObjectURL(b);});}}
    async function urlImg(u){return await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=u;});}
    async function exportPdf(notes){
      if(view==='edit'&&cur)await saveNow();
      notes=(notes||[]).filter(n=>!isEmpty(n));
      if(!notes.length){toast(tr('Không có ghi chú để xuất'));return;}
      if(typeof PDFLib==='undefined'){toast('PDF: '+tr('Lỗi'));return;}
      busy(true,tr('Đang tạo báo cáo…'));
      try{
        const W=1240,H=1754,M=90,F='system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans","Noto Sans CJK SC","Noto Sans Devanagari",sans-serif';
        const pdf=await PDFLib.PDFDocument.create(),pages=[];let c,x,y;
        const newPage=()=>{if(c)pages.push(c);c=document.createElement('canvas');c.width=W;c.height=H;x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,H);y=M;x.textBaseline='top';};
        const need=h=>{if(y+h>H-M-40)newPage();};
        const font=(sz,wt)=>{x.font=(wt||400)+' '+sz+'px '+F;};
        const wrap=(s,maxW)=>{const out=[];String(s||'').split('\n').forEach(par=>{if(!par){out.push('');return;}let line='';const words=par.split(/(\s+)/);for(const w of words){const t=line+w;if(x.measureText(t).width<=maxW||!line){if(x.measureText(t).width>maxW&&!line){let cut='';for(const ch of w){if(x.measureText(cut+ch).width>maxW){out.push(cut);cut='';}cut+=ch;}line=cut;}else line=t;}else{out.push(line.trimEnd());line=w.trimStart();}}out.push(line.trimEnd());});return out;};
        const text=(s,sz,wt,col,ind)=>{font(sz,wt);x.fillStyle=col||'#0f172a';const lh=Math.round(sz*1.42);wrap(s,W-2*M-(ind||0)).forEach(l=>{need(lh);x.fillText(l,M+(ind||0),y);y+=lh;});};
        newPage();
        const now=Date.now(),open=notes.filter(n=>n.st==='open').length;
        font(46,800);x.fillStyle='#0f172a';x.fillText(tr('Báo cáo ghi chú'),M,y);y+=66;
        text(fmtDate(now)+' · '+notes.length+' '+tr('ghi chú')+' · '+tr('Đang mở')+': '+open+' · '+tr('Đã xử lý')+': '+(notes.length-open),24,400,'#475569');
        if(filter.doc)text('📎 '+filter.doc.name,24,400,'#0f766e');
        y+=10;x.fillStyle='#1d4ed8';x.fillRect(M,y,W-2*M,4);y+=30;
        for(let i=0;i<notes.length;i++){
          const n=notes[i];need(150);
          const badge=n.st==='done'?tr('Đã xử lý'):tr('Đang mở');font(22,700);const bw=x.measureText(badge).width+28;
          x.fillStyle=n.st==='done'?'#dcfce7':'#fee2e2';roundRect(x,W-M-bw,y,bw,36,18);x.fill();x.fillStyle=n.st==='done'?'#15803d':'#b91c1c';x.fillText(badge,W-M-bw+14,y+7);
          font(32,750);x.fillStyle='#0f172a';const tl=wrap((i+1)+'. '+(n.title||firstLine(n.body)||tr('(Không tiêu đề)')),W-2*M-bw-20);tl.forEach(l=>{need(46);x.fillText(l,M,y);y+=46;});
          const meta=[fmtDate(n.mt||n.ts),n.link?linkLabel(n.link)+(n.link.kind==='cad'?' · X '+fmtN(n.link.x)+' · Y '+fmtN(n.link.y):''):'',(n.tags||[]).map(t=>'#'+t).join(' ')].filter(Boolean).join('  ·  ');
          text(meta,21,400,'#64748b');y+=6;
          const body=n.title?n.body:String(n.body||'').split('\n').slice(1).join('\n');
          if(body.trim()){text(body.trim(),25,400,'#1e293b');y+=6;}
          (n.checks||[]).forEach(ck=>text((ck.d?'☑  ':'☐  ')+ck.t,24,400,ck.d?'#64748b':'#1e293b',12));
          const imgs=[];if(n.link&&n.link.img)imgs.push({u:n.link.img});(n.photos||[]).forEach(p=>imgs.push({b:p.b}));
          if(imgs.length){
            y+=10;const cols=imgs.length===1?1:2,gw=(W-2*M-(cols-1)*20)/cols,maxH=cols===1?620:430;
            for(let k=0;k<imgs.length;k+=cols){
              const row=[];for(let j=k;j<Math.min(k+cols,imgs.length);j++){try{row.push(imgs[j].u?await urlImg(imgs[j].u):await blobImg(imgs[j].b));}catch(_){}}
              if(!row.length)continue;
              const hs=row.map(im=>{const iw=im.width||im.naturalWidth,ih=im.height||im.naturalHeight,s=Math.min(gw/iw,maxH/ih);return [iw*s,ih*s];}),rh=Math.max(...hs.map(h=>h[1]));
              need(rh+20);row.forEach((im,j)=>{x.drawImage(im,M+j*(gw+20),y,hs[j][0],hs[j][1]);x.strokeStyle='#e2e8f0';x.lineWidth=2;x.strokeRect(M+j*(gw+20),y,hs[j][0],hs[j][1]);});y+=rh+20;
            }
          }
          y+=16;need(30);x.fillStyle='#e2e8f0';x.fillRect(M,y,W-2*M,2);y+=34;
        }
        pages.push(c);
        for(let i=0;i<pages.length;i++){
          const pc=pages[i],px=pc.getContext('2d');px.textBaseline='alphabetic';px.font='400 20px '+F;px.fillStyle='#94a3b8';
          const ft='Easy PDF · '+tr('Sổ ghi chú')+' · '+(i+1)+'/'+pages.length;px.fillText(ft,W-M-px.measureText(ft).width,H-50);
          const b=await new Promise(r=>pc.toBlob(r,'image/jpeg',0.9));const jpg=await pdf.embedJpg(new Uint8Array(await b.arrayBuffer()));
          const pg=pdf.addPage([595.28,841.89]);pg.drawImage(jpg,{x:0,y:0,width:595.28,height:841.89});pc.width=1;
        }
        pdf.setTitle(tr('Báo cáo ghi chú'));pdf.setProducer('Easy PDF');
        const bytes=await pdf.save(),d=new Date(),nm='ghi-chu_'+d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0')+'.pdf';
        busy(false);download(bytes,nm,'application/pdf');toast(tr('Đã xuất báo cáo')+': '+nm,3500);
      }catch(e){console.error(e);busy(false);toast(tr('Lỗi')+': '+(e&&e.message||e),5000);}
    }
    function roundRect(x,a,b,w,h,r){x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath();}

    /* ---------- sao lưu / khôi phục ---------- */
    const b2d=b=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(b);});
    async function backup(){
      await load();if(!list.length){toast(tr('Chưa có ghi chú nào'));return;}
      busy(true,tr('Đang sao lưu…'));
      try{
        const out=[];for(const n of list){const o=Object.assign({},n,{photos:[]});for(const p of n.photos||[])o.photos.push({d:await b2d(p.b),w:p.w,h:p.h});out.push(o);}
        const json=JSON.stringify({app:'EasyPDF',kind:'notes',v:1,at:Date.now(),notes:out});
        const d=new Date(),nm='easypdf-ghichu_'+d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0')+'.json';
        busy(false);download(new TextEncoder().encode(json),nm,'application/json');toast(tr('Đã sao lưu')+' '+list.length+' '+tr('ghi chú'),3500);
      }catch(e){busy(false);toast(tr('Lỗi')+': '+(e&&e.message||e),5000);}
    }
    function pickRestore(){const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.onchange=()=>{if(i.files[0])restoreFrom(i.files[0]);};i.click();}
    async function restoreFrom(file){
      await load();busy(true,tr('Đang khôi phục…'));
      try{
        const j=JSON.parse(await file.text());if(!j||j.kind!=='notes'||!Array.isArray(j.notes))throw new Error(tr('Tệp không phải bản sao lưu ghi chú của Easy PDF'));
        let add=0,upd=0;
        for(const o of j.notes){
          if(!o||typeof o.id!=='string')continue;
          const n={id:o.id,ts:+o.ts||Date.now(),mt:+o.mt||Date.now(),title:String(o.title||''),body:String(o.body||''),checks:Array.isArray(o.checks)?o.checks.map(c=>({t:String(c.t||''),d:!!c.d})):[],tags:Array.isArray(o.tags)?o.tags.map(String):[],st:o.st==='done'?'done':'open',photos:[],link:o.link&&o.link.file?o.link:null};
          for(const p of o.photos||[]){if(typeof p.d==='string'&&p.d.indexOf('data:image/')===0){const b=await (await fetch(p.d)).blob();n.photos.push({b,w:+p.w||0,h:+p.h||0});}}
          const old=list.find(x=>x.id===n.id);if(old&&(old.mt||0)>=n.mt)continue;
          if(old)upd++;else add++;
          const i=list.findIndex(x=>x.id===n.id);if(i>=0)list[i]=n;else list.push(n);await tx('readwrite',st=>st.put(n));
        }
        sortList();busy(false);renderList();pushPins();toast(tr('Đã khôi phục')+': +'+add+' · ↻'+upd,4000);
      }catch(e){busy(false);toast(tr('Không khôi phục được')+': '+(e&&e.message||e),6000);}
    }

    /* ---------- mở sổ ---------- */
    async function openBook(opts){
      await load();showPanel();
      filter.doc=opts&&opts.doc?{name:opts.doc.name,size:opts.doc.size}:null;
      renderList();
    }
    /* Nút 📝 trong trình xem PDF: mở sổ lọc theo tệp này; "Ghi chú mới" gắn trang đang xem */
    function forDoc(){const pi=window.easyPdfInfo&&easyPdfInfo();openBook(pi?{doc:pi}:null);}

    window.easyNotes={open:openBook,close:closePanel,isOpen,newFromCad,pinsFor,openNote,forDoc,docOpened,all:async()=>{await load();return list.slice();},exportPdf,backup,restoreFrom,_reset:()=>{loaded=false;list=[];}};

    /* Nút Back của Android: ảnh phóng to → soạn → danh sách → đóng sổ */
    const prevBack=window.easyHandleBack,prevNeed=window.easyBackInterceptNeeded;
    window.easyHandleBack=function(){
      if(isOpen()){
        const v=panel.querySelector('.ntView.show');if(v){v.classList.remove('show');return true;}
        const m=panel.querySelector('.ntMenu.show');if(m){m.classList.remove('show');return true;}
        if(view==='edit'){leaveEdit().then(ok=>{if(ok)renderList();});return true;}
        closePanel();return true;
      }
      return prevBack?prevBack.apply(this,arguments):false;
    };
    window.easyBackInterceptNeeded=function(){if(isOpen())return true;return prevNeed?prevNeed.apply(this,arguments):false;};
    document.addEventListener('visibilitychange',()=>{if(document.hidden&&cur&&dirty)saveNow();});

    /* Nút trên màn hình chính + nút 📝 trên thanh công cụ PDF */
    function addButtons(){
      const qr=document.getElementById('btnQrHome');
      if(qr&&!document.getElementById('btnNotesHome')){
        const b=el(`<button class="homeAction homeNotes" id="btnNotesHome" type="button"><span class="haNew">MỚI</span><span class="haIcon">📝</span><span>Sổ ghi chú</span><span class="haSub">Ghi chú · ảnh · việc cần làm · gắn bản vẽ</span></button>`);
        qr.parentNode.insertBefore(b,qr);b.onclick=()=>openBook(null);
      }
      const sb=document.getElementById('btnSearch');
      if(sb&&!document.getElementById('btnNotes')){
        const b=el(`<button aria-label="Ghi chú cho tệp này" class="sm" id="btnNotes" title="Ghi chú cho tệp này">📝</button>`);
        sb.parentNode.insertBefore(b,sb.nextSibling);b.onclick=forDoc;
      }
      const mb=document.getElementById('mobileTopbar'),ms=document.getElementById('mobileSearch');
      if(mb&&ms&&!document.getElementById('mobileNotes')){
        const b=el(`<button aria-label="Ghi chú cho tệp này" id="mobileNotes" title="Ghi chú cho tệp này" type="button">📝</button>`);
        mb.insertBefore(b,ms);b.onclick=forDoc;
      }
      if(!document.getElementById('notesHomeCss')){const s=document.createElement('style');s.id='notesHomeCss';s.textContent='#mobileNotes{font-size:18px}#dropzone .homeAction.homeNotes{position:relative;border:1.5px solid #b45309;background:linear-gradient(135deg,#fffbeb,#fff);color:#78350f;font-weight:700}#dropzone .homeAction.homeNotes .haSub{font-size:10.5px;font-weight:600;color:#64748b}#dropzone .homeAction.homeNotes .haNew{position:absolute;right:10px;top:8px;background:var(--accent,#e63329);color:#fff;font-size:9.5px;font-weight:800;padding:2px 7px;border-radius:20px}';document.head.appendChild(s);}
    }
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',addButtons);else addButtons();
  })();