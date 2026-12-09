
  for(const [k,row] of Object.entries(I18N_PATCH_V309_patch309cjson)){
    if(!I18N[k])I18N[k]={};
    for(const [lang,val] of Object.entries(row)){if(val&&!I18N[k][lang])I18N[k][lang]=val;}
  }
  /* v3.09: English cho tooltip / aria-label / placeholder còn thiếu trong HTML tĩnh */
  const I18N_PATCH_V309_patch309bjson={"Sửa / Xong":{"en":"Edit / Done"},"Lưu bản sao":{"en":"Save copy"},"Lưu bản sao tài liệu":{"en":"Save a copy of the document"},"Thanh công cụ tài liệu":{"en":"Document toolbar"},"Vùng dành cho banner quảng cáo":{"en":"Ad banner area"},"Hiệu chuẩn tỉ lệ đo — kéo một đoạn có chiều dài đã biết":{"en":"Calibrate the measuring scale — drag a segment of known length"},"Hiệu chuẩn tỉ lệ đo":{"en":"Calibrate the measuring scale"},"Đo khoảng cách — cần hiệu chuẩn trước":{"en":"Measure distance — calibrate first"},"Đo khoảng cách":{"en":"Measure distance"},"Đo diện tích — chạm các đỉnh, chạm gần điểm đầu hoặc nháy đúp để kết thúc":{"en":"Measure area — tap the vertices; tap near the first point or double-tap to finish"},"Mây sửa đổi — kéo khoanh vùng, thả tay để hoàn thành":{"en":"Revision cloud — drag to enclose an area, release to finish"},"Hoàn tác thao tác gần nhất":{"en":"Undo the last action"},"Làm lại (Ctrl+Y)":{"en":"Redo (Ctrl+Y)"},"Làm lại thao tác vừa hoàn tác":{"en":"Redo the action just undone"},"Lịch sử xem":{"en":"Viewing history"},"Giá trị / =CÔNG_THỨC":{"en":"Value / =FORMULA"},"Giá trị hoặc công thức ô":{"en":"Cell value or formula"},"Mở nhanh — chạm để mở công cụ, kéo để di chuyển":{"en":"Quick open — tap to open the tools, drag to move"},"Mở nhanh":{"en":"Quick open"},"↗ Mũi tên":{"en":"↗ Arrow"},"Kéo để vẽ mũi tên":{"en":"Drag to draw an arrow"},"Kéo để khoanh vùng":{"en":"Drag to circle an area"},"① Số":{"en":"① Number"},"Chạm để đánh số thứ tự":{"en":"Tap to number in sequence"},"Chỉnh sửa ảnh":{"en":"Edit photo"}};
  for(const [k,row] of Object.entries(I18N_PATCH_V309_patch309bjson)){
    if(!I18N[k])I18N[k]={};
    for(const [lang,val] of Object.entries(row)){if(val&&!I18N[k][lang])I18N[k][lang]=val;}
  }
  /* v3.09: bổ sung English cho thông báo, hộp thoại, tên công cụ còn thiếu trong mã (T(...)). Ngôn ngữ khác rơi về English. */
  const I18N_PATCH_V309_patch309json={"Đã hủy mở PDF được bảo vệ.":{"en":"Opening the protected PDF was cancelled."},"PDF có cấu trúc đặc biệt:":{"en":"This PDF has special structures: "},". Save thông thường sẽ cố giữ nguyên các cấu trúc này.":{"en":". A normal Save will try to preserve these structures."},"Trình duyệt đã bắt đầu tải \"":{"en":"The browser has started downloading \""},"\". EasyPDF không thể tự biết hệ điều hành đã ghi file xong. Nếu bạn thấy file đã tải thành công, bấm OK để đánh dấu phiên bản này là đã lưu; bấm Hủy để tiếp tục giữ trạng thái chưa lưu.":{"en":"\". EasyPDF cannot tell whether the operating system finished writing the file. If you see that the file downloaded successfully, press OK to mark this version as saved; press Cancel to keep it as unsaved."},"Có thay đổi chưa lưu":{"en":"You have unsaved changes"},"biểu mẫu":{"en":"forms"},"tệp đính kèm":{"en":"attachments"},"nhãn trang":{"en":"page labels"},"đích điều hướng":{"en":"navigation destinations"},"chú thích có sẵn":{"en":"existing annotations"},"Không tự lưu được phiên của tài liệu đang mở. Mở tệp khác bây giờ sẽ làm mất thay đổi chưa lưu. OK = vẫn mở tệp mới. Huỷ = quay lại để lưu trước.":{"en":"Could not auto-save the session of the open document. Opening another file now will lose unsaved changes.\n\nOK = open the new file anyway.\nCancel = go back and save first."},"PDF có chữ ký số. Chỉnh sửa và lưu lại có thể làm chữ ký không còn hợp lệ.":{"en":"This PDF has a digital signature. Editing and saving may invalidate the signature."},"PDF có mật khẩu. EasyPDF sẽ mở bằng pdf.js và khi lưu sẽ tạo bản an toàn đã giải mã, không dùng ignoreEncryption.":{"en":"This PDF is password-protected. EasyPDF will open it with pdf.js and, when saving, create a safe decrypted copy (without ignoreEncryption)."},"Không mở được PDF:":{"en":"Could not open the PDF: "},"PDF không cung cấp AcroForm để đồng bộ.":{"en":"The PDF provides no AcroForm to sync."},"Không tìm thấy trường PDF:":{"en":"PDF field not found: "},"Trường lựa chọn không hỗ trợ ghi:":{"en":"Choice field does not support writing: "},"Trường chữ không hỗ trợ ghi:":{"en":"Text field does not support writing: "},"PDF.js không có annotationStorage để lưu biểu mẫu.":{"en":"PDF.js has no annotationStorage to save the form."},"Không tìm thấy widget để đồng bộ:":{"en":"Widget to sync not found: "},"Không đọc lại được AcroForm sau khi lưu.":{"en":"Could not re-read the AcroForm after saving."},"Đối chiếu biểu mẫu sau lưu không khớp:":{"en":"Form verification after saving did not match: "},"Liên kết PDF":{"en":"PDF link"},"Ghi chú PDF":{"en":"PDF note"},"(Ghi chú trống)":{"en":"(Empty note)"},"Chú thích PDF có sẵn":{"en":"Existing PDF annotation"},"PDF có mật khẩu: bản lưu được tạo bằng raster an toàn từ nội dung đã giải mã; mật khẩu và text layer gốc sẽ không được giữ.":{"en":"Password-protected PDF: the saved copy is built as a safe raster from the decrypted content; the original password and text layer will not be kept."},"PDF có biểu mẫu và đồng thời có chỉnh sửa ngoài form. EasyPDF sẽ lưu bản phẳng an toàn: giá trị form được giữ hiển thị nhưng form sẽ không còn tương tác.":{"en":"This PDF has a form and also has edits outside the form. EasyPDF will save a safe flattened copy: form values stay visible but the form will no longer be interactive."},"Tài liệu có":{"en":"The document has "},". Vì có thay đổi cấu trúc hoặc Che vĩnh viễn, bản lưu an toàn có thể chuyển các thành phần tương tác/cấp tài liệu sang dạng tĩnh.":{"en":". Because of structural changes or Permanent redaction, the safe copy may turn interactive/document-level elements into static ones."},"Đã ghi xong file của tài liệu trước đó. Tài liệu đang mở không bị thay đổi.":{"en":"The file of the previous document has been written. The open document was not changed."},"Đã ghi file nhưng thiếu thông tin giao dịch — EasyPDF giữ trạng thái chưa lưu.":{"en":"The file was written but transaction info is missing — EasyPDF keeps the unsaved state."},"Đã lưu file nhưng không tạo được baseline chỉnh sửa an toàn. Hãy mở lại file vừa lưu trước khi chỉnh tiếp.":{"en":"The file was saved but a safe editing baseline could not be created. Reopen the saved file before editing further."},"Đã ghi file, nhưng bạn có thay đổi phát sinh trong lúc lưu. Những thay đổi mới CHƯA nằm trong file vừa ghi — hãy bấm Lưu thêm một lần.":{"en":"The file was written, but you made changes while saving. The new changes are NOT in the file just written — press Save once more."},"Tên file PDF mới:":{"en":"New PDF file name:"},"PDF rất lớn; bản Android hiện tại cần thêm bộ nhớ tạm để lưu. Hãy đóng ứng dụng khác trước khi lưu.":{"en":"This PDF is very large; the current Android version needs extra temporary memory to save. Close other apps before saving."},"Đang lưu… vui lòng chờ, chưa thể chỉnh sửa hay mở tệp khác.":{"en":"Saving… please wait; you cannot edit or open another file yet."},"Đang lưu tài liệu — hãy đợi lưu xong rồi thao tác tiếp.":{"en":"Saving the document — wait until it finishes, then continue."},"Tài liệu có chữ ký số. Mọi chỉnh sửa và lưu lại có thể làm chữ ký mất hiệu lực. Bạn vẫn muốn tiếp tục lưu?":{"en":"This document has a digital signature. Any edit and re-save may invalidate it. Do you still want to continue saving?"},"Đang chờ Save As…":{"en":"Waiting for Save As…"},"Đang lưu...":{"en":"Saving..."},"Đang lưu thành…":{"en":"Saving as…"},"Hết thời gian chờ vị trí lưu.":{"en":"Timed out waiting for the save location."},"Đã hủy Save As.":{"en":"Save As was cancelled."},"APK/native bridge hiện tại không trả trạng thái Save. Cần cập nhật wrapper native trả saved/cancelled/error trước khi phát hành bản này.":{"en":"The current APK/native bridge does not return a Save status. The native wrapper must return saved/cancelled/error before releasing this build."},"Chưa xác nhận ghi tệp thành công.":{"en":"File write has not been confirmed as successful."},"Save As thành công:":{"en":"Save As succeeded: "},"Đã lưu:":{"en":"Saved: "},"Đã lưu thành công. Các lần Save tiếp theo sẽ cập nhật đúng file vừa lưu.":{"en":"Saved successfully. Later Saves will update the file just saved."},"Đã xác nhận tải bản sao:":{"en":"Copy download confirmed: "},"Đã bắt đầu tải bản sao:":{"en":"Started downloading the copy: "},"Đã bắt đầu tải PDF:":{"en":"Started downloading the PDF: "},"APK/native bridge hiện tại chưa trả xác nhận Save hợp lệ. File có thể đã được ghi nhưng EasyPDF vẫn giữ trạng thái chưa lưu; hãy cập nhật bridge native trước khi phát hành.":{"en":"The current APK/native bridge has not returned a valid Save confirmation. The file may have been written but EasyPDF keeps the unsaved state; update the native bridge before release."},"Đã bắt đầu tải file nhưng chưa được xác nhận là đã ghi xong. Phiên chỉnh sửa vẫn được giữ để tránh mất dữ liệu.":{"en":"The download started but is not confirmed as fully written. The editing session is kept to avoid data loss."},"Lưu thất bại.":{"en":"Save failed."},"Đang chuẩn bị…":{"en":"Preparing…"},"Không lưu được file để chia sẻ.":{"en":"Could not save the file to share."},"Đã mở bảng chia sẻ.":{"en":"Share sheet opened."},"Chia sẻ từ Easy PDF":{"en":"Shared from Easy PDF"},"Thiết bị/WebView này chưa hỗ trợ chia sẻ file trực tiếp. EasyPDF đã lưu PDF vào Download/EasyPDF để bạn chia sẻ từ Zalo hoặc trình quản lý tệp.":{"en":"This device/WebView does not support direct file sharing. EasyPDF saved the PDF to Download/EasyPDF so you can share it from Zalo or a file manager."},"Đã lưu để chia sẻ:":{"en":"Saved for sharing: "},"Lỗi khi chia sẻ:":{"en":"Error while sharing: "},"Bản Android chưa cung cấp bộ chọn tệp. Hãy cập nhật WebChromeClient.onShowFileChooser hoặc bridge openDocumentPicker().":{"en":"This Android build provides no file picker. Update WebChromeClient.onShowFileChooser or the openDocumentPicker() bridge."},"Không chốt được dữ liệu biểu mẫu vừa nhập nên EasyPDF dừng thao tác chèn để tránh mất dữ liệu. Hãy bấm \"Lưu PDF\" trước, mở file vừa lưu rồi chèn trang.":{"en":"Could not commit the form data just entered, so EasyPDF stopped the insert to avoid data loss. Press \"Save PDF\" first, open the saved file, then insert pages."},"PDF có mật khẩu — đang tạo baseline an toàn dạng ảnh trước khi chèn trang.":{"en":"Password-protected PDF — creating a safe image-based baseline before inserting pages."},"File đang mở có cấu trúc đặc biệt nên chưa chèn trực tiếp được. Hãy Lưu PDF thành bản tương thích trước rồi mở lại để chèn trang.":{"en":"The open file has a special structure and cannot be inserted into directly.\nSave the PDF as a compatible copy first, then reopen it to insert pages."},"Viết chữ lên PDF":{"en":"Write text on PDF"},"Viết chữ":{"en":"Write text"},"Nhập nội dung trước. Sau đó bấm “Đặt lên PDF” và chạm vị trí muốn đặt chữ.":{"en":"Enter the content first. Then press “Place on PDF” and tap where you want the text."},"Nhập chữ…":{"en":"Enter text…"},"Đặt lên PDF":{"en":"Place on PDF"},"Nhập nội dung rồi bấm “Đặt lên PDF”.":{"en":"Enter the content, then press “Place on PDF”."},"Hãy nhập nội dung chữ trước.":{"en":"Enter the text content first."},"Chạm vị trí trên PDF để đặt chữ.":{"en":"Tap a spot on the PDF to place the text."},"Nhập nội dung ghi chú tại vị trí vừa chọn.":{"en":"Enter the note content at the spot just chosen."},"Nội dung ghi chú…":{"en":"Note content…"},"Lưu ghi chú":{"en":"Save note"},"Sửa nội dung ghi chú. Để trống rồi Lưu để xóa ghi chú.":{"en":"Edit the note. Leave it empty and Save to delete the note."},"Hãy nhập nội dung ghi chú trước.":{"en":"Enter the note content first."},"Đã thêm ghi chú.":{"en":"Note added."},"Hãy dùng 📐 Hiệu chuẩn trước: kéo một đoạn có chiều dài đã biết rồi nhập kích thước thật.":{"en":"Use 📐 Calibrate first: drag a segment of known length, then enter the real size."},"Chữ đang bật — chạm vị trí cần viết rồi nhập nội dung.":{"en":"Text tool is on — tap where to write, then enter the content."},"Đã thêm chữ vào PDF.":{"en":"Text added to the PDF."},"⚠ Tẩy vùng/Bút tẩy chỉ che hình ảnh. Trang này có chữ thật; nếu cần xóa thông tin khỏi PDF hãy dùng “Che vĩnh viễn”.":{"en":"⚠ Area eraser/Eraser pen only hides the image. This page has real text; to remove information from the PDF use “Permanent redaction”."},"Đã đặt chữ vào PDF.":{"en":"Text placed on the PDF."},"Đã tạo Mây sửa đổi. Kéo 4 ô vuông xanh để chỉnh kích thước; kéo trong khung để di chuyển.":{"en":"Revision cloud created. Drag the 4 blue squares to resize; drag inside the frame to move."},"☁ Đã tạo Mây sửa đổi — công cụ đã tự tắt. Chạm/kéo khung để chỉnh lại.":{"en":"☁ Revision cloud created — the tool turned itself off. Tap/drag the frame to adjust."},"Trang quá lớn khi làm phẳng.":{"en":"Page too large to flatten."},"Phiên phục hồi thiếu # ảnh chèn (dữ liệu ảnh không còn đọc được). OK = khôi phục phần còn lại, bỏ các ảnh thiếu. Huỷ = không khôi phục, giữ nguyên tài liệu và bản ghi phục hồi.":{"en":"The recovery session is missing # inserted image(s) (image data can no longer be read).\n\nOK = restore the rest and skip the missing images.\nCancel = do not restore; keep the document and the recovery record."},"Không lưu được bản PDF nền của phiên làm việc — phiên phục hồi sẽ thiếu trang nên EasyPDF không ghi đè bản cũ. Hãy bấm \"Lưu PDF\" để giữ kết quả.":{"en":"Could not save the base PDF of the working session — the recovery session would be missing pages, so EasyPDF does not overwrite the old copy. Press \"Save PDF\" to keep your result."},"Phiên phục hồi KHÔNG đầy đủ: thiếu hoặc hỏng bản PDF nền đã chỉnh sửa (trang chèn/xoá, nền sau khi Lưu). EasyPDF giữ nguyên PDF đang mở và KHÔNG áp phiên, để tránh đặt chú thích lên sai nền. Bản ghi phục hồi được giữ lại.":{"en":"The recovery session is INCOMPLETE: the edited base PDF (inserted/deleted pages, base after Save) is missing or damaged.\n\nEasyPDF keeps the open PDF and does NOT apply the session, to avoid placing annotations on the wrong base. The recovery record is kept."},"Phiên phục hồi không khớp số trang của tệp đang mở nên không được áp. Tài liệu và bản ghi phục hồi được giữ nguyên.":{"en":"The recovery session does not match the page count of the open file, so it was not applied. The document and recovery record are unchanged."},"Bạn đã chọn “Các trang đang chọn” nhưng chưa chọn trang nào.":{"en":"You chose “Selected pages” but no page is selected."},"Không tìm thấy. Nếu đây là PDF scan không có lớp chữ, hãy dùng OCR trước khi tìm.":{"en":"Not found. If this is a scanned PDF without a text layer, use OCR before searching."},"Không tự lưu được phiên làm việc (bộ nhớ trình duyệt không khả dụng hoặc đã đầy). Nếu đóng bây giờ, mọi thay đổi chưa lưu sẽ MẤT. OK = vẫn đóng và bỏ thay đổi. Huỷ = quay lại để bấm \"Lưu PDF\".":{"en":"Could not auto-save the working session (browser storage unavailable or full).\n\nIf you close now, all unsaved changes will be LOST.\n\nOK = close anyway and discard changes.\nCancel = go back and press \"Save PDF\"."},"Thiếu thư viện Office ngoại tuyến:":{"en":"Missing offline Office library: "},"Không tải được thư viện Office":{"en":"Could not load the Office library "},"Không nạp được thư viện":{"en":"Could not load the library "},"Chưa thể chốt ô đang nhập. Hãy hoàn tất nhập liệu trước khi chuyển sheet.":{"en":"Cannot commit the cell being edited yet. Finish entering data before switching sheets."},"Chỉnh sửa Word ở chế độ cơ bản: khi lưu sẽ tạo BẢN SAO DOCX mới; header/footer, section, numbering, liên kết, ô gộp dọc và bố cục nâng cao có thể không được bảo toàn.":{"en":"Word editing is in basic mode: saving creates a NEW DOCX COPY; headers/footers, sections, numbering, links, vertically merged cells and advanced layout may not be preserved."},"chi tiết định dạng phức tạp đã được đơn giản hóa khi đọc.":{"en":" complex formatting details were simplified when reading."},"Lưu bản sao DOCX chỉnh sửa cơ bản":{"en":"Save a copy of the basic-edited DOCX"},"Lưu bản sao bảng tính":{"en":"Save a copy of the spreadsheet"},"Tài liệu Office đang có thay đổi chưa lưu. Nhấn OK để LƯU BẢN SAO trước khi mở tệp khác. Nhấn Hủy để chọn Bỏ thay đổi hoặc Tiếp tục sửa.":{"en":"The Office document has unsaved changes. Press OK to SAVE A COPY before opening another file. Press Cancel to choose Discard changes or Keep editing."},"Chưa có xác nhận lưu thành công nên EasyPDF giữ tài liệu hiện tại để tránh mất dữ liệu.":{"en":"There is no confirmation that saving succeeded, so EasyPDF keeps the current document to avoid data loss."},"Bỏ các thay đổi chưa lưu và mở tệp khác? Nhấn Hủy để tiếp tục sửa tài liệu hiện tại.":{"en":"Discard unsaved changes and open another file? Press Cancel to keep editing the current document."},"Định dạng tệp này chưa được EasyPDF hỗ trợ.":{"en":"EasyPDF does not support this file format yet."},"Android phải ánh xạ content:// thành URL nội bộ https://easypdf.local/incoming.bin trước khi gọi EasyPDF.":{"en":"Android must map content:// to the internal URL https://easypdf.local/incoming.bin before calling EasyPDF."},"Đang lưu tài liệu — tệp mới sẽ được mở ngay sau khi lưu xong.":{"en":"Saving the document — the new file will open right after saving."},"Android sẽ mở phần cài đặt/ứng dụng mặc định. Chọn EasyPDF hoặc chọn “Luôn luôn” khi hệ thống hỏi.":{"en":"Android will open the default-app settings. Choose EasyPDF or tap “Always” when the system asks."},"Để EasyPDF xuất hiện trong danh sách Mở bằng, AndroidManifest phải đăng ký ACTION_VIEW cho các định dạng được hỗ trợ.":{"en":"For EasyPDF to appear in the Open with list, AndroidManifest must register ACTION_VIEW for the supported formats."},"Bạn có muốn đặt EasyPDF làm ứng dụng mặc định để mở PDF, Word, Excel, PowerPoint (.pptx) và ảnh không?":{"en":"Do you want to set EasyPDF as the default app for opening PDF, Word, Excel, PowerPoint (.pptx) and images?"},"⚠ Chưa tính lại — Excel sẽ tính khi mở file":{"en":"⚠ Not recalculated — Excel will calculate when the file is opened"},"Công thức: hiển thị giá trị đã lưu; app không có engine tính lại.":{"en":"Formulas: showing saved values; the app has no recalculation engine."},"Không phát hiện công thức trong workbook.":{"en":"No formulas detected in the workbook."},"Số phần trăm không hợp lệ theo ngôn ngữ hiện tại.":{"en":"Invalid percentage for the current language."},"Hãy hoàn tất ký tự đang gõ trước khi tiếp tục.":{"en":"Finish the character being typed before continuing."},"Giá trị ô không hợp lệ.":{"en":"Invalid cell value."},"Đang lưu tài liệu; chưa thể bật sửa.":{"en":"Saving the document; cannot enable editing yet."},"Chế độ sửa Word hiện là CHỈNH SỬA CƠ BẢN. Khi lưu, EasyPDF tạo BẢN SAO DOCX mới và có thể không giữ nguyên header/footer, section, numbering, ô gộp dọc và bố cục nâng cao. Tiếp tục sửa?":{"en":"Word editing is currently BASIC EDITING. When saving, EasyPDF creates a NEW DOCX COPY and may not preserve headers/footers, sections, numbering, vertically merged cells and advanced layout. Continue editing?"},"File .xls/.xlsb: khi lưu, EasyPDF tạo file .xlsx MỚI (macro VBA và một phần định dạng sẽ không được giữ). File gốc không bị thay đổi. Tiếp tục sửa?":{"en":"For .xls/.xlsb files: saving creates a NEW .xlsx file (VBA macros and some formatting will not be kept). The original file is not changed. Continue editing?"},"Bật chế độ Sửa trước khi thay đổi công thức/giá trị.":{"en":"Turn on Edit mode before changing formulas/values."},"Đang lưu tài liệu; chưa thể thay đổi nội dung.":{"en":"Saving the document; cannot change the content yet."},"Đang lưu tài liệu; chưa thể thay đổi dòng/cột.":{"en":"Saving the document; cannot change rows/columns yet."},"Bảng đang ở chế độ giới hạn hiển thị. Không thể thêm/xóa dòng hoặc cột vì phần ngoài vùng xem có thể bị ghi sai.":{"en":"The sheet is in limited-display mode. Rows or columns cannot be added/deleted because the part outside the view could be written incorrectly."},"Không cho phép thêm/xóa dòng hoặc cột với file có macro/binary vì thao tác này có thể làm mất macro hoặc cấu trúc workbook. Hãy sửa giá trị ô hoặc dùng Excel để đổi cấu trúc.":{"en":"Adding/deleting rows or columns is not allowed for files with macros/binary because it may destroy macros or the workbook structure. Edit cell values or use Excel to change the structure."},"Workbook có công thức. EasyPDF chưa có engine điều chỉnh tham chiếu công thức khi thêm/xóa dòng hoặc cột, nên thao tác cấu trúc đã được khóa để tránh làm sai dữ liệu.":{"en":"The workbook has formulas. EasyPDF has no engine to adjust formula references when adding/deleting rows or columns, so structural changes are locked to avoid corrupting data."},"Thao tác này sẽ dựng lại sheet hiện tại khi lưu và có thể đơn giản hóa định dạng nâng cao. Tiếp tục?":{"en":"This will rebuild the current sheet when saving and may simplify advanced formatting. Continue?"},"Đang lưu tài liệu. Vui lòng hoàn tất lần lưu hiện tại trước.":{"en":"Saving the document. Please finish the current save first."},"Đã bắt đầu tải \"":{"en":"Started downloading \""},"\" nhưng môi trường hiện tại không xác nhận được file đã ghi. EasyPDF vẫn giữ trạng thái chưa lưu để tránh mất dữ liệu.":{"en":"\" but the current environment cannot confirm the file was written. EasyPDF keeps the unsaved state to avoid data loss."},"Đang tạo bản sao Word từ phiên bản đã xác nhận…":{"en":"Creating a Word copy from the confirmed version…"},"Đang tạo file Word chỉnh sửa cơ bản…":{"en":"Creating the basic-edited Word file…"},"Đã lưu bản sao \"":{"en":"Saved copy \""},"Đã lưu phiên bản trước; tài liệu hiện còn thay đổi chưa lưu.":{"en":"The previous version was saved; the document still has unsaved changes."},"Bảng này đang được giới hạn hiển thị. Không thể lưu thay đổi cấu trúc.":{"en":"This sheet is in limited-display mode. Structural changes cannot be saved."},"Đã chặn lưu thay đổi dòng/cột vì workbook có công thức hoặc macro/binary. Hãy hoàn tác thay đổi cấu trúc và chỉ sửa giá trị ô.":{"en":"Saving row/column changes was blocked because the workbook has formulas or macros/binary. Undo the structural change and edit cell values only."},"Đã bắt đầu tải file Excel nhưng chưa có xác nhận ghi thành công. Trạng thái chưa lưu vẫn được giữ.":{"en":"The Excel download started but there is no confirmation it was written successfully. The unsaved state is kept."},"Đã lưu file .xlsx MỚI (file gốc không bị thay đổi; macro và một phần định dạng không được giữ).":{"en":"Saved a NEW .xlsx file (the original is unchanged; macros and some formatting were not kept)."},"Đã lưu file Excel.":{"en":"Excel file saved."},"Đã lưu phiên bản trước; bảng tính hiện còn thay đổi chưa lưu.":{"en":"The previous version was saved; the spreadsheet still has unsaved changes."},"Chưa thể chốt ô đang nhập nên chưa xuất PDF.":{"en":"Cannot commit the cell being edited yet, so the PDF was not exported."},"sheet hiện tại":{"en":"current sheet"},"Sheet đang bị giới hạn hiển thị, nên phần ngoài vùng đang xem KHÔNG có trong PDF.":{"en":" The sheet is in limited-display mode, so the part outside the visible area is NOT in the PDF."},"Chỉ sheet đang mở được xuất; các sheet khác không có trong PDF.":{"en":" Only the open sheet is exported; other sheets are not in the PDF."},"Xuất PDF từ Excel hiện xuất đúng SHEET/VÙNG ĐANG HIỂN THỊ:":{"en":"PDF export from Excel currently exports exactly the VISIBLE SHEET/AREA: "},"Tiếp tục?":{"en":" Continue?"},"Không mở được tệp đã chọn:":{"en":"Could not open the selected file: "},"Không mở được tệp:":{"en":"Could not open the file: "},"Thoát":{"en":"Exit"},"Thoát chế độ chỉnh sửa":{"en":"Exit edit mode"},"Đã thoát chế độ chỉnh sửa.":{"en":"Edit mode exited."},"Mũi tên — kéo từ chỗ ghi chú tới vị trí cần chỉ.":{"en":"Arrow — drag from the note to the spot to point at."},"Khoanh — kéo để khoanh vùng cần kiểm tra.":{"en":"Circle — drag to circle the area to check."},"Đánh số — chạm lên ảnh để đặt số 1, 2, 3…":{"en":"Number — tap the photo to place numbers 1, 2, 3…"},"Không lấy được GPS:":{"en":"Could not get GPS: "},"Tài liệu Office còn thay đổi chưa lưu. Nhấn OK để lưu bản sao trước; nhấn Hủy để tiếp tục sửa.":{"en":"The Office document still has unsaved changes. Press OK to save a copy first; press Cancel to keep editing."},"Vẫn giữ tài liệu đang sửa; dùng “Lưu bản sao” hoặc nút Đóng khi muốn thoát.":{"en":"The document being edited is kept; use “Save copy” or the Close button when you want to leave."},"PDF còn thay đổi chưa lưu. Hãy dùng “Lưu PDF” hoặc nút Đóng trước khi thoát.":{"en":"The PDF has unsaved changes. Use “Save PDF” or the Close button before leaving."},"Trình xem IFC cần chạy qua máy chủ web nên không mở được khi bạn mở trực tiếp index.html từ ổ đĩa (file://). Cách 1: chạy MO-BANG-WEB.bat (có trong gói web). Cách 2: đưa cả thư mục lên GitHub Pages. Cách 3: dùng ứng dụng Android.":{"en":"The IFC viewer needs a web server, so it cannot open when you open index.html directly from disk (file://).\n\nOption 1: run MO-BANG-WEB.bat (in the web package).\nOption 2: upload the whole folder to GitHub Pages.\nOption 3: use the Android app."},"Không mở được mô hình IFC:":{"en":"Could not open the IFC model: "},"Thiếu thư viện QR ngoại tuyến:":{"en":"Missing offline QR library: "},"Không tải được thư viện QR":{"en":"Could not load the QR library "},"Hình tròn/hình thoi: mã chỉ chiếm khoảng 70% cạnh ảnh nên các ô nhỏ hơn — nên chọn mức sửa lỗi Q hoặc H và đặt ảnh đủ lớn. PNG nền trong suốt dùng làm ảnh đại diện được (hình thoi vừa khít khung tròn).":{"en":"Circle/diamond: the code only takes about 70% of the image edge so modules are smaller — choose error-correction level Q or H and make the image large enough. A transparent-background PNG works as an avatar (the diamond fits the round frame)."},"Đang xử lý ảnh trước đó — hãy thêm lại sau giây lát.":{"en":"Still processing the previous images — add again in a moment."}};
  for(const [k,row] of Object.entries(I18N_PATCH_V309_patch309json)){
    if(!I18N[k])I18N[k]={};
    for(const [lang,val] of Object.entries(row)){if(val&&!I18N[k][lang])I18N[k][lang]=val;}
  }
  window.easyI18nAudit=function(){
    const langs=['en','id','ko','ja','fil','hi','zh-CN','pt'],missing={};
    for(const l of langs)missing[l]=Object.keys(I18N).filter(k=>!(l==='pt'?I18N_PT[k]:(I18N[k]&&I18N[k][l])));
    let viText=0,viAria=0;
    const viRe=/[ăâđêôơưĂÂĐÊÔƠƯàáạảãằắặẳẵầấậẩẫèéẹẻẽềếệểễìíịỉĩòóọỏõồốộổỗờớợởỡùúụủũừứựửữỳýỵỷỹ]/i;
    document.querySelectorAll('body *').forEach(el=>{
      if(el.closest('script,style'))return;
      for(const n of el.childNodes)if(n.nodeType===3&&viRe.test(n.nodeValue||''))viText++;
      for(const at of ['aria-label','title','placeholder'])if(viRe.test(el.getAttribute?.(at)||''))viAria++;
    });
    return {keys:Object.keys(I18N).length,missing,visibleVietnameseTextNodes:viText,visibleVietnameseAttributes:viAria,lang:LANG};
  };
  Object.assign(I18N,{
    'PDF, Word, Excel, PowerPoint và ảnh. Chọn việc bạn muốn làm — app chỉ hiện các công cụ cần thiết cho việc đó.':{
      en:'PDF, Word, Excel, PowerPoint and images. Choose what you want to do — the app only shows the tools needed for that task.',
      id:'PDF, Word, Excel, PowerPoint, dan gambar. Pilih yang ingin Anda lakukan — aplikasi hanya menampilkan alat yang diperlukan.',
      ko:'PDF, Word, Excel, PowerPoint와 이미지를 엽니다. 원하는 작업을 고르면 필요한 도구만 표시됩니다.',
      ja:'PDF・Word・Excel・PowerPoint・画像に対応。やりたい作業を選ぶと、必要なツールだけを表示します。',
      fil:'PDF, Word, Excel, PowerPoint at mga larawan. Piliin ang gagawin — ang kailangang tools lang ang ipapakita.',
      'zh-CN':'PDF、Word、Excel、PowerPoint 和图片。选择要执行的操作 — 应用只显示该任务所需的工具。'},
    '✓ Xử lý cục bộ':{en:'✓ Processed locally',id:'✓ Diproses lokal',ko:'✓ 기기에서 로컬 처리',ja:'✓ 端末内で処理',fil:'✓ Lokal na pagproseso','zh-CN':'✓ 本地处理'},
    'Không tải tài liệu lên máy chủ':{en:'Documents are not uploaded to a server',id:'Dokumen tidak diunggah ke server',ko:'문서를 서버에 업로드하지 않습니다',ja:'文書をサーバーへアップロードしません',fil:'Hindi ina-upload ang dokumento sa server','zh-CN':'文档不会上传到服务器'},
    'Mở · đọc · chỉnh sửa · tách · gộp PDF và tài liệu Office — xử lý cục bộ':{
      en:'Open · read · edit · split · merge PDF and Office files — processed locally',
      id:'Buka · baca · edit · pisah · gabung PDF dan Office — diproses lokal',
      ko:'PDF와 Office 파일 열기 · 읽기 · 편집 · 분할 · 병합 — 로컬 처리',
      ja:'PDF・Officeを開く・読む・編集・分割・結合 — ローカル処理',
      fil:'Buksan · basahin · i-edit · hatiin · pagsamahin ang PDF at Office — lokal na pagproseso',
      'zh-CN':'打开 · 阅读 · 编辑 · 拆分 · 合并 PDF 和 Office 文件 — 本地处理'}
  });
  Object.assign(I18N,{
    'Chế độ hiển thị ảnh':{en:'Photo display mode',id:'Mode tampilan foto',ko:'사진 표시 모드',ja:'写真表示モード',fil:'Photo display mode','zh-CN':'图片显示模式'},
    'Gốc':{en:'Original',id:'Asli',ko:'원본',ja:'オリジナル',fil:'Orihinal','zh-CN':'原图'},
    '✨ Tự nhiên':{en:'✨ Natural',id:'✨ Natural',ko:'✨ 자연스럽게',ja:'✨ ナチュラル',fil:'✨ Natural','zh-CN':'✨ 自然'},
    'Đã mở ảnh toàn màn hình. Có thể dùng 2 ngón tay để phóng to/thu nhỏ.':{en:'Opened full screen. Pinch with two fingers to zoom.',id:'Dibuka layar penuh. Cubit dengan dua jari untuk memperbesar atau memperkecil.',ko:'전체 화면으로 열었습니다. 두 손가락으로 확대/축소할 수 있습니다.',ja:'全画面で開きました。2本指のピンチ操作で拡大・縮小できます。',fil:'Naka-full screen ang larawan. Gumamit ng dalawang daliri para mag-zoom.','zh-CN':'已全屏打开图片。可用双指缩放。'}
  });
  Object.assign(I18N,{
    'Chỉnh sửa PDF':{en:'Edit PDF',id:'Edit PDF',ko:'PDF 편집',ja:'PDFを編集',fil:'I-edit ang PDF','zh-CN':'编辑 PDF'},
    'Đóng':{en:'Close',id:'Tutup',ko:'닫기',ja:'閉じる',fil:'Isara','zh-CN':'关闭'},
    'Công cụ nâng cao ▾':{en:'Advanced tools ▾',id:'Alat lanjutan ▾',ko:'고급 도구 ▾',ja:'高度なツール ▾',fil:'Advanced tools ▾','zh-CN':'高级工具 ▾'},
    'Thu gọn công cụ ▴':{en:'Collapse tools ▴',id:'Ciutkan alat ▴',ko:'도구 접기 ▴',ja:'ツールを折りたたむ ▴',fil:'I-collapse ang tools ▴','zh-CN':'收起工具 ▴'},
    'Thiếu URL file đến từ Android.':{en:'Missing Android incoming file URL.',id:'URL file masuk Android tidak ada.',ko:'Android 수신 파일 URL이 없습니다.',ja:'Android 受信ファイルのURLがありません。',fil:'Walang URL ng file mula Android.','zh-CN':'缺少来自 Android 的文件 URL。'},
    'URL file không cùng nguồn với EasyPDF.':{en:'The incoming file URL is not from the EasyPDF origin.',id:'URL file tidak berasal dari origin EasyPDF.',ko:'수신 파일 URL이 EasyPDF와 동일 출처가 아닙니다.',ja:'受信ファイルURLがEasyPDFと同一オリジンではありません。',fil:'Hindi kapareho ng EasyPDF origin ang file URL.','zh-CN':'文件 URL 与 EasyPDF 不同源。'},
    'Trang khổ lớn đã được làm phẳng theo từng dải ở 200 dpi để tránh hết bộ nhớ.':{en:'The large page was flattened in 200 dpi tiles to avoid running out of memory.',id:'Halaman besar diratakan per bagian pada 200 dpi untuk mencegah kehabisan memori.',ko:'대형 페이지를 메모리 부족 방지를 위해 200dpi 타일로 평면화했습니다.',ja:'大判ページはメモリ不足を防ぐため200dpiのタイル単位でフラット化しました。',fil:'Na-flatten ang malaking page sa 200 dpi tiles para iwas memory error.','zh-CN':'大幅面页面已按 200 dpi 分块扁平化，以避免内存不足。'}
  });

  const I18N_PATCH_V250={"Địa điểm nhanh":{"en":"Quick location","id":"Lokasi cepat","ko":"빠른 위치","ja":"クイック位置","fil":"Mabilis na lokasyon","zh-CN":"快捷地点"},"Chọn địa điểm lưu sẵn…":{"en":"Select a saved location…","id":"Pilih lokasi tersimpan…","ko":"저장된 위치 선택…","ja":"保存済みの場所を選択…","fil":"Pumili ng naka-save na lokasyon…","zh-CN":"选择已保存地点…"},"Tự lấy tên địa điểm từ GPS EXIF (cần mạng/native)":{"en":"Automatically resolve place name from EXIF GPS (network/native required)","id":"Ambil nama lokasi otomatis dari GPS EXIF (perlu jaringan/native)","ko":"EXIF GPS에서 장소 이름 자동 확인(네트워크/네이티브 필요)","ja":"EXIF GPSから場所名を自動取得（ネットワーク／ネイティブが必要）","fil":"Awtomatikong kunin ang pangalan ng lugar mula sa EXIF GPS (kailangan ng network/native)","zh-CN":"从 EXIF GPS 自动获取地点名称（需要网络/原生桥接）"},"Tra tên địa điểm từ GPS EXIF":{"en":"Resolve place name from EXIF GPS","id":"Cari nama lokasi dari GPS EXIF","ko":"EXIF GPS로 장소 이름 찾기","ja":"EXIF GPSから場所名を取得","fil":"Hanapin ang pangalan ng lugar mula sa EXIF GPS","zh-CN":"从 EXIF GPS 获取地点名称"},"GPS EXIF được đọc cục bộ. Tra tên địa điểm chỉ chạy khi bạn bật hoặc bấm nút; nếu bridge native dùng dịch vụ mạng, tọa độ có thể được gửi tới nhà cung cấp geocode.":{"en":"EXIF GPS is read locally. Place-name lookup runs only when you enable it or press the button; if the native bridge uses a network service, coordinates may be sent to the geocoding provider.","id":"GPS EXIF dibaca secara lokal. Pencarian nama lokasi hanya berjalan saat Anda mengaktifkannya atau menekan tombol; jika bridge native memakai layanan jaringan, koordinat dapat dikirim ke penyedia geocoding.","ko":"EXIF GPS는 기기에서 로컬로 읽습니다. 장소명 조회는 사용자가 켜거나 버튼을 누를 때만 실행되며, 네이티브 브리지가 네트워크 서비스를 사용하면 좌표가 지오코딩 제공업체로 전송될 수 있습니다.","ja":"EXIF GPS は端末内で読み取ります。場所名の検索は有効化またはボタン操作時のみ実行され、ネイティブブリッジがネットワークサービスを使う場合は座標がジオコーディング事業者へ送信されることがあります。","fil":"Lokal na binabasa ang EXIF GPS. Gagana lang ang lookup ng pangalan ng lugar kapag pinagana mo ito o pinindot ang button; kung gumagamit ng network service ang native bridge, maaaring ipadala ang coordinates sa geocoding provider.","zh-CN":"EXIF GPS 在本机读取。地点名称查询仅在您启用或点击按钮时运行；如果原生桥接使用网络服务，坐标可能会发送给地理编码服务商。"},"Tem hiện trường":{"en":"Site time card","id":"Kartu waktu lokasi","ko":"현장 시간 카드","ja":"現場タイムカード","fil":"Site time card","zh-CN":"现场时间卡"},"Tem kiểu Timemark (nhãn + giờ)":{"en":"Timemark-style card (label + time)","id":"Kartu gaya Timemark (label + waktu)","ko":"Timemark 스타일 카드(라벨 + 시간)","ja":"Timemark風カード（ラベル＋時刻）","fil":"Timemark-style card (label + oras)","zh-CN":"Timemark 风格卡片（标签 + 时间）"},"Hiện tem khi xem ảnh":{"en":"Show card while viewing","id":"Tampilkan kartu saat melihat","ko":"사진 보기 중 카드 표시","ja":"画像表示中もカードを表示","fil":"Ipakita ang card habang tinitingnan","zh-CN":"查看图片时显示卡片"},"Nhãn đầu":{"en":"Header label","id":"Label header","ko":"상단 라벨","ja":"先頭ラベル","fil":"Header label","zh-CN":"顶部标签"},"Dòng thông tin":{"en":"Info line","id":"Baris informasi","ko":"정보 줄","ja":"情報行","fil":"Info line","zh-CN":"信息行"},"Màu chip giờ":{"en":"Time chip color","id":"Warna chip waktu","ko":"시간 칩 색상","ja":"時刻チップの色","fil":"Kulay ng time chip","zh-CN":"时间标签颜色"},"Khi bật tem, ngày và vị trí được gộp vào một thẻ ở góc trên-trái; ghi chú vẫn giữ riêng.":{"en":"When enabled, date and location are combined into one top-left card; notes remain separate.","id":"Saat aktif, tanggal dan lokasi digabung menjadi satu kartu di kiri atas; catatan tetap terpisah.","ko":"켜면 날짜와 위치가 왼쪽 위 카드 하나로 합쳐지고 메모는 별도로 유지됩니다.","ja":"有効にすると日時と場所を左上の1枚のカードにまとめ、メモは別のまま保持します。","fil":"Kapag naka-on, pagsasamahin ang petsa at lokasyon sa isang card sa kaliwang itaas; mananatiling hiwalay ang notes.","zh-CN":"启用后，日期和地点会合并到左上角的一张卡片中；备注仍单独显示。"},"Đang tra tên địa điểm…":{"en":"Resolving place name…","id":"Mencari nama lokasi…","ko":"장소 이름 확인 중…","ja":"場所名を取得中…","fil":"Hinahanap ang pangalan ng lugar…","zh-CN":"正在获取地点名称…"},"Đã lấy tên địa điểm.":{"en":"Place name resolved.","id":"Nama lokasi berhasil ditemukan.","ko":"장소 이름을 확인했습니다.","ja":"場所名を取得しました。","fil":"Nakuha ang pangalan ng lugar.","zh-CN":"已获取地点名称。"},"Không xác định được địa điểm.":{"en":"Could not determine the place name.","id":"Nama lokasi tidak dapat ditentukan.","ko":"장소 이름을 확인할 수 없습니다.","ja":"場所名を特定できませんでした。","fil":"Hindi matukoy ang pangalan ng lugar.","zh-CN":"无法确定地点名称。"},"Ảnh không có GPS trong EXIF.":{"en":"The image has no GPS in EXIF.","id":"Gambar tidak memiliki GPS di EXIF.","ko":"이미지 EXIF에 GPS가 없습니다.","ja":"画像のEXIFにGPSがありません。","fil":"Walang GPS sa EXIF ng larawan.","zh-CN":"图片 EXIF 中没有 GPS。"},"Bản Android chưa cung cấp chức năng tra tên địa điểm.":{"en":"This Android build does not provide place-name lookup yet.","id":"Build Android ini belum menyediakan pencarian nama lokasi.","ko":"이 Android 빌드에는 아직 장소명 조회 기능이 없습니다.","ja":"このAndroidビルドには場所名検索機能がまだありません。","fil":"Wala pang place-name lookup ang Android build na ito.","zh-CN":"此 Android 版本尚未提供地点名称查询功能。"},"Tên địa điểm từ GPS.":{"en":"Place name from GPS.","id":"Nama lokasi dari GPS.","ko":"GPS에서 가져온 장소 이름입니다.","ja":"GPSから取得した場所名です。","fil":"Pangalan ng lugar mula sa GPS.","zh-CN":"地点名称来自 GPS。"},"Thông tin ảnh · EasyPDF":{"en":"Image info · EasyPDF","id":"Info gambar · EasyPDF","ko":"이미지 정보 · EasyPDF","ja":"画像情報 · EasyPDF","fil":"Info ng larawan · EasyPDF","zh-CN":"图片信息 · EasyPDF"}};
  Object.assign(I18N,I18N_PATCH_V250);
  // v2.51: finish the few runtime photo-editor messages that were still Vietnamese literals.
  Object.assign(I18N,{
    'Không mở được ảnh.':{en:'Could not open the image.',id:'Gambar tidak dapat dibuka.',ko:'이미지를 열 수 없습니다.',ja:'画像を開けませんでした。',fil:'Hindi mabuksan ang larawan.','zh-CN':'无法打开图片。'},
    'Không xóa được nền ảnh con.':{en:'Could not remove the background of the inserted image.',id:'Latar gambar sisipan tidak dapat dihapus.',ko:'삽입 이미지의 배경을 제거할 수 없습니다.',ja:'挿入画像の背景を削除できませんでした。',fil:'Hindi maalis ang background ng ipinasok na larawan.','zh-CN':'无法移除插入图片的背景。'},
    'Đã khôi phục ảnh con gốc.':{en:'Original inserted image restored.',id:'Gambar sisipan asli dipulihkan.',ko:'삽입 이미지 원본을 복원했습니다.',ja:'挿入画像の元画像を復元しました。',fil:'Naibalik ang orihinal na ipinasok na larawan.','zh-CN':'已恢复插入图片原图。'},
    'Đang dùng GPS từ EXIF.':{en:'Using GPS from EXIF.',id:'Menggunakan GPS dari EXIF.',ko:'EXIF의 GPS를 사용 중입니다.',ja:'EXIFのGPSを使用しています。',fil:'Ginagamit ang GPS mula sa EXIF.','zh-CN':'正在使用 EXIF 中的 GPS。'}
  });
  Object.assign(I18N,{"Tra tên địa điểm có thể gửi tọa độ GPS ra khỏi thiết bị tới dịch vụ geocode do bản Android cấu hình. Chỉ bật nếu bạn đồng ý.":{"en":"Place-name lookup may send GPS coordinates off the device to the geocoding service configured by the Android build. Enable it only if you agree.","id":"Pencarian nama lokasi dapat mengirim koordinat GPS keluar perangkat ke layanan geocoding yang dikonfigurasi oleh build Android. Aktifkan hanya jika Anda setuju.","ko":"장소명 조회는 Android 빌드에 설정된 지오코딩 서비스로 GPS 좌표를 기기 밖에 전송할 수 있습니다. 동의하는 경우에만 켜세요.","ja":"場所名検索では、Androidビルドで設定されたジオコーディングサービスへGPS座標が端末外に送信される場合があります。同意する場合のみ有効にしてください。","fil":"Maaaring ipadala ng place-name lookup ang GPS coordinates palabas ng device sa geocoding service na naka-configure sa Android build. I-enable lang kung sumasang-ayon ka.","zh-CN":"地点名称查询可能会把 GPS 坐标发送到 Android 版本配置的地理编码服务。仅在您同意时启用。"}});

  /* v2.75: các nhãn tĩnh có emoji/thuộc tính cần key đúng nguyên văn; bổ sung luôn 7 key zh-CN còn thiếu. */
  Object.assign(I18N,{
    'Chia sẻ':{en:'Share',id:'Bagikan',ko:'공유',ja:'共有',fil:'Ibahagi','zh-CN':'分享'},
    'Chia sẻ bản PDF hiện tại':{en:'Share the current PDF',id:'Bagikan PDF saat ini',ko:'현재 PDF 공유',ja:'現在のPDFを共有',fil:'Ibahagi ang kasalukuyang PDF','zh-CN':'分享当前 PDF'},
    '✏️ Sửa':{en:'✏️ Edit',id:'✏️ Edit',ko:'✏️ 편집',ja:'✏️ 編集',fil:'✏️ I-edit','zh-CN':'✏️ 编辑'},
    '✓ Xong':{en:'✓ Done',id:'✓ Selesai',ko:'✓ 완료',ja:'✓ 完了',fil:'✓ Tapos','zh-CN':'✓ 完成'},
    'Bật chế độ sửa':{en:'Enable edit mode',id:'Aktifkan mode edit',ko:'편집 모드 켜기',ja:'編集モードを有効化',fil:'I-on ang edit mode','zh-CN':'启用编辑模式'},
    'Thoát chế độ sửa':{en:'Exit edit mode',id:'Keluar mode edit',ko:'편집 모드 종료',ja:'編集モードを終了',fil:'Lumabas sa edit mode','zh-CN':'退出编辑模式'},
    '🖼 Chèn ảnh vào PDF':{en:'🖼 Insert image into PDF',id:'🖼 Sisipkan gambar ke PDF',ko:'🖼 PDF에 이미지 삽입',ja:'🖼 PDFに画像を挿入',fil:'🖼 Ipasok ang larawan sa PDF','zh-CN':'🖼 将图片插入 PDF'},
    'Chèn ảnh vào PDF':{en:'Insert image into PDF',id:'Sisipkan gambar ke PDF',ko:'PDF에 이미지 삽입',ja:'PDFに画像を挿入',fil:'Ipasok ang larawan sa PDF','zh-CN':'将图片插入 PDF'},
    'Thoát sửa':{en:'Exit edit',id:'Keluar edit',ko:'편집 종료',ja:'編集終了',fil:'Lumabas sa edit','zh-CN':'退出编辑'},
    'Thoát chế độ chỉnh sửa PDF':{en:'Exit PDF edit mode',id:'Keluar mode edit PDF',ko:'PDF 편집 모드 종료',ja:'PDF編集モードを終了',fil:'Lumabas sa PDF edit mode','zh-CN':'退出 PDF 编辑模式'},
    'Thoát nhanh chế độ chỉnh sửa':{en:'Quickly exit edit mode',id:'Keluar cepat dari mode edit',ko:'편집 모드 빠르게 종료',ja:'編集モードをすぐ終了',fil:'Mabilis na lumabas sa edit mode','zh-CN':'快速退出编辑模式'},
    '🕒 Tem hiện trường':{en:'🕒 Site time card',id:'🕒 Kartu waktu lokasi',ko:'🕒 현장 시간 카드',ja:'🕒 現場タイムカード',fil:'🕒 Site time card','zh-CN':'🕒 现场时间卡'},
    'Tem hiện trường':{en:'Site time card',id:'Kartu waktu lokasi',ko:'현장 시간 카드',ja:'現場タイムカード',fil:'Site time card','zh-CN':'现场时间卡'},
    'Chạm chọn ảnh trên trang trước, rồi bấm lại.':{en:'Tap the image on the page first, then try again.',id:'Ketuk dulu gambar di halaman, lalu coba lagi.',ko:'먼저 페이지의 이미지를 탭한 뒤 다시 누르세요.',ja:'先にページ内の画像をタップしてから、もう一度押してください。',fil:'Pindutin muna ang larawan sa pahina, tapos subukan ulit.','zh-CN':'请先点选页面中的图片，然后再试一次。'},
    'Xoá nền ảnh':{en:'Remove image background',id:'Hapus latar gambar',ko:'이미지 배경 제거',ja:'画像の背景を消す',fil:'Alisin ang background','zh-CN':'移除图片背景'},
    'Đã chèn ảnh vào trang — kéo để di chuyển, kéo ô vuông để đổi cỡ, nhấn giữ để xoá nền.':{en:'Image inserted on the page — drag to move, drag a handle to resize, long-press to remove the background.',id:'Gambar disisipkan — seret untuk memindah, seret kotak untuk mengubah ukuran, tekan lama untuk hapus latar.',ko:'이미지를 페이지에 삽입했습니다 — 끌어서 이동, 핸들로 크기 조절, 길게 눌러 배경 제거.',ja:'画像をページに挿入しました — ドラッグで移動、ハンドルでサイズ変更、長押しで背景を消去。',fil:'Naipasok ang larawan — i-drag para ilipat, hawakan ang kanto para baguhin ang laki, pindutin nang matagal para alisin ang background.','zh-CN':'图片已插入页面——拖动可移动，拖动控制点可调整大小，长按可移除背景。'},
    'Xem # ảnh này dạng lướt? (Bỏ qua = ghép thành PDF)':{en:'View these # images as a gallery? (Cancel = merge into a PDF)',id:'Lihat # gambar ini sebagai galeri? (Batal = gabungkan jadi PDF)',ko:'이 이미지 #장을 갤러리로 볼까요? (취소 = PDF로 병합)',ja:'この # 枚の画像をギャラリーで表示しますか？（キャンセル = PDFに結合）',fil:'Tingnan ang # larawan bilang gallery? (Cancel = pagsamahin sa PDF)','zh-CN':'将这 # 张图片以图库方式查看？（取消 = 合并为 PDF）'},
    'Ảnh trước':{en:'Previous image',id:'Gambar sebelumnya',ko:'이전 이미지',ja:'前の画像',fil:'Nakaraang larawan','zh-CN':'上一张图片'},
    'Ảnh sau':{en:'Next image',id:'Gambar berikutnya',ko:'다음 이미지',ja:'次の画像',fil:'Susunod na larawan','zh-CN':'下一张图片'}
  });

  /* v2.88: nhãn cho chức năng lưu ảnh đã xoá nền */
  Object.assign(I18N,{"💾 Lưu ảnh (PNG nền trong suốt)": {"en": "💾 Save image (transparent PNG)", "id": "💾 Simpan gambar (PNG transparan)", "ko": "💾 이미지 저장 (투명 PNG)", "ja": "💾 画像を保存（透過PNG）", "fil": "💾 I-save ang larawan (transparent PNG)", "zh-CN": "💾 保存图片（透明 PNG）"}, "Xoá nền + lưu": {"en": "Remove bg + save", "id": "Hapus latar + simpan", "ko": "배경 제거 + 저장", "ja": "背景削除＋保存", "fil": "Alisin bg + i-save", "zh-CN": "去背景并保存"}, "Đã lưu ảnh đã xoá nền (PNG nền trong suốt).": {"en": "Background-removed image saved (transparent PNG).", "id": "Gambar tanpa latar disimpan (PNG transparan).", "ko": "배경을 제거한 이미지를 저장했습니다 (투명 PNG).", "ja": "背景を消した画像を保存しました（透過PNG）。", "fil": "Na-save ang larawang walang background (transparent PNG).", "zh-CN": "已保存去除背景的图片（透明 PNG）。"}, "Đã lưu ảnh (PNG).": {"en": "Image saved (PNG).", "id": "Gambar disimpan (PNG).", "ko": "이미지를 저장했습니다 (PNG).", "ja": "画像を保存しました（PNG）。", "fil": "Na-save ang larawan (PNG).", "zh-CN": "图片已保存（PNG）。"}, "Không lưu được ảnh này.": {"en": "Could not save this image.", "id": "Gambar ini tidak dapat disimpan.", "ko": "이 이미지를 저장할 수 없습니다.", "ja": "この画像を保存できませんでした。", "fil": "Hindi ma-save ang larawang ito.", "zh-CN": "无法保存此图片。"}, "✨ Xóa nền ảnh chính": {"en": "✨ Remove main image background", "id": "✨ Hapus latar gambar utama", "ko": "✨ 기본 이미지 배경 제거", "ja": "✨ メイン画像の背景を消す", "fil": "✨ Alisin ang background ng pangunahing larawan", "zh-CN": "✨ 移除主图背景"}, "💾 Lưu PNG nền trong suốt": {"en": "💾 Save transparent PNG", "id": "💾 Simpan PNG transparan", "ko": "💾 투명 PNG 저장", "ja": "💾 透過PNGで保存", "fil": "💾 I-save bilang transparent PNG", "zh-CN": "💾 保存透明 PNG"}, "Xóa nền ảnh chính rồi lưu PNG để có ảnh nền trong suốt (JPG sẽ tô nền trắng).": {"en": "Remove the main image background, then save as PNG to keep transparency (JPG fills the background with white).", "id": "Hapus latar gambar utama lalu simpan PNG agar latar transparan (JPG akan mengisi latar putih).", "ko": "기본 이미지의 배경을 제거한 뒤 PNG로 저장하면 투명 배경이 유지됩니다 (JPG는 흰색으로 채워짐).", "ja": "メイン画像の背景を消してからPNGで保存すると透過になります（JPGは白で塗りつぶされます）。", "fil": "Alisin ang background ng pangunahing larawan at i-save bilang PNG para manatiling transparent (puti ang JPG).", "zh-CN": "移除主图背景后保存为 PNG 即可保留透明背景（JPG 会填充为白色）。"}, "💾 Lưu ảnh con": {"en": "💾 Save overlay", "id": "💾 Simpan overlay", "ko": "💾 오버레이 저장", "ja": "💾 重ね画像を保存", "fil": "💾 I-save ang overlay", "zh-CN": "💾 保存叠加图片"}, "Lưu riêng ảnh con đang chọn (PNG nền trong suốt)": {"en": "Save the selected overlay image on its own (transparent PNG)", "id": "Simpan gambar overlay terpilih secara terpisah (PNG transparan)", "ko": "선택한 오버레이 이미지만 따로 저장 (투명 PNG)", "ja": "選択中の重ね画像だけを保存（透過PNG）", "fil": "I-save nang hiwalay ang napiling overlay (transparent PNG)", "zh-CN": "单独保存所选叠加图片（透明 PNG）"}, "Đang xoá nền ảnh chính…": {"en": "Removing main image background…", "id": "Menghapus latar gambar utama…", "ko": "기본 이미지 배경 제거 중…", "ja": "メイン画像の背景を消しています…", "fil": "Inaalis ang background ng pangunahing larawan…", "zh-CN": "正在移除主图背景…"}, "Đã xoá nền ảnh chính — bấm “Lưu PNG” để lưu ảnh nền trong suốt.": {"en": "Main image background removed — tap “Save PNG” to save it with transparency.", "id": "Latar gambar utama dihapus — ketuk “Simpan PNG” untuk menyimpan dengan latar transparan.", "ko": "기본 이미지 배경을 제거했습니다 — “PNG 저장”을 눌러 투명 배경으로 저장하세요.", "ja": "メイン画像の背景を消しました — 「PNGで保存」で透過画像として保存できます。", "fil": "Naalis ang background — pindutin ang “I-save PNG” para i-save nang transparent.", "zh-CN": "已移除主图背景 — 点击“保存 PNG”即可保存透明背景图片。"}, "Đã khôi phục nền ảnh chính.": {"en": "Main image background restored.", "id": "Latar gambar utama dipulihkan.", "ko": "기본 이미지 배경을 복원했습니다.", "ja": "メイン画像の背景を元に戻しました。", "fil": "Naibalik ang background ng pangunahing larawan.", "zh-CN": "已恢复主图背景。"}, "Ảnh JPG không giữ được nền trong suốt nên nền sẽ được tô trắng. Dùng “Lưu PNG” để giữ nền trong suốt.": {"en": "JPG cannot keep transparency, so the background will be filled with white. Use “Save PNG” to keep it transparent.", "id": "JPG tidak mendukung transparansi, jadi latar diisi putih. Gunakan “Simpan PNG” agar tetap transparan.", "ko": "JPG는 투명도를 지원하지 않아 배경이 흰색으로 채워집니다. 투명하게 저장하려면 “PNG 저장”을 사용하세요.", "ja": "JPGは透過を保持できないため背景は白になります。透過のまま保存するには「PNGで保存」を使ってください。", "fil": "Hindi kaya ng JPG ang transparency kaya puti ang background. Gamitin ang “I-save PNG” para manatiling transparent.", "zh-CN": "JPG 无法保留透明背景，背景将填充为白色。请使用“保存 PNG”保留透明背景。"}, "Đã lưu ảnh con (PNG).": {"en": "Overlay image saved (PNG).", "id": "Gambar overlay disimpan (PNG).", "ko": "오버레이 이미지를 저장했습니다 (PNG).", "ja": "重ね画像を保存しました（PNG）。", "fil": "Na-save ang overlay na larawan (PNG).", "zh-CN": "叠加图片已保存（PNG）。"}});

  i18nCapture();
  // v2.49: UI dựng động bằng textContent/aria cũng được đưa qua i18n mà không cần sửa từng call site.
  try{
    const dynObs=new MutationObserver(()=>{
      if(i18nBusy||LANG==='vi')return;
      clearTimeout(i18nDynTimer);
      i18nDynTimer=setTimeout(()=>{try{i18nCapture();i18nApply();}catch(_){}},180);
    });
    dynObs.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['title','placeholder','aria-label']});
    window.__easyI18nObserver=dynObs;
  }catch(_){}
  buildLangMenu();
  $('langSel').onchange=e=>setLang(e.target.value);
  $('tnClose').onclick=hideNotice;
  {
    /* v3.26: ngôn ngữ mặc định = ngôn ngữ điện thoại (duyệt cả danh sách ưu tiên, lấy ngôn ngữ đầu tiên app hỗ trợ; không có → English).
       Chỉ khi NGƯỜI DÙNG tự chọn cờ/ô ngôn ngữ (cờ ccpdf_lang_manual) thì mới giữ lựa chọn đó; còn lại đổi ngôn ngữ máy là app đổi theo. */
    const SUP=['vi','en','id','ko','ja','zh-CN','fil','hi','pt'];
    const mapLang=r=>{r=String(r||'').toLowerCase().replace(/_/g,'-');
      if(/^vi/.test(r))return'vi'; if(/^en/.test(r))return'en';
      if(/^(id|in)(-|$)/.test(r))return'id';        /* Android cũ báo "in" cho tiếng Indonesia */
      if(/^ko/.test(r))return'ko'; if(/^ja/.test(r))return'ja'; if(/^zh/.test(r))return'zh-CN';
      if(/^(fil|tl)/.test(r))return'fil'; if(/^hi/.test(r))return'hi'; if(/^pt/.test(r))return'pt';
      return null;};
    const phoneLang=()=>{try{const l=(navigator.languages&&navigator.languages.length)?navigator.languages:[navigator.language];
      for(const r of l){const m=mapLang(r);if(m)return m;}}catch(_){}return'en';};
    const manual=LS.get('ccpdf_lang_manual',null),saved=LS.get('ccpdf_lang',null);
    setLang(manual&&SUP.indexOf(saved)>=0?saved:phoneLang(),true);
    window.addEventListener('languagechange',()=>{if(!LS.get('ccpdf_lang_manual',null))setLang(phoneLang(),true);});
  }
  showTab('view');
  if(window.__OPENFILE&&(window.__OPENFILE.url||window.__OPENFILE.b64)){
    const legacy=window.__OPENFILE;window.__OPENFILE=null;
    Promise.resolve(easyOpenIncoming({type:'easypdf-open',url:legacy.url||'',base64:legacy.b64||'',name:legacy.name||'document',mime:legacy.mime||legacy.type||'',size:+legacy.size||0,lastModified:+legacy.lastModified||0}))
      .catch(e=>{console.error('Không mở được file truyền vào:',e);hideNotice();showNotice(T('Không đọc được tệp từ ứng dụng khác: ')+(e&&e.message||e),7000);});
  }



  /* ================= PHOTO VIEWER / EDITOR v2.48 — Natural immersive viewer + pinch zoom =================
     Mở nhiều định dạng ảnh phổ biến, Quick Edit Ball, chỉnh màu, vẽ/chữ, EXIF date/GPS,
     tùy vị trí/font thông tin và xuất PNG/JPG hoặc đưa kết quả vào PDF. */
  const PE={base:null,baseFile:null,meta:{},layers:[],marks:[],sel:-1,drag:null,draw:null,tool:'select',scale:1,cssScale:1,renderDpr:1,viewW:0,viewH:0,mode:'edit',viewZoom:1,viewMinZoom:1,viewMaxZoom:6,viewPanX:0,viewPanY:0,viewGesture:null,viewerTone:'natural',viewerToneCss:'brightness(1.02) contrast(1.025) saturate(1.04)',viewerStats:null,chromeTimer:0,lastGestureAt:0,geoCache:new Map(),geoLastAt:0,geoAttribution:''};
  function pe$ (id){return document.getElementById(id);}
  function peAnalyzeViewerImage(){
    if(!PE.base)return;
    try{
      const s=64,c=document.createElement('canvas');c.width=s;c.height=s;const x=c.getContext('2d',{willReadFrequently:true});
      x.drawImage(PE.base,0,0,s,s);const d=x.getImageData(0,0,s,s).data;let sum=0,hi=0,lo=0,n=0;
      for(let i=0;i<d.length;i+=16){const y=(.2126*d[i]+.7152*d[i+1]+.0722*d[i+2])/255;sum+=y;n++;if(y>.88)hi++;if(y<.18)lo++;}
      const mean=n?sum/n:.5,hp=n?hi/n:0,lp=n?lo/n:0;let b=1.02,ct=1.025,sa=1.04;
      if(mean<.30){b=1.055;ct=1.018;sa=1.035;}
      else if(mean<.43){b=1.038;ct=1.022;sa=1.04;}
      else if(mean>.72){b=.998;ct=1.018;sa=1.03;}
      if(hp>.16)b=Math.min(b,1.012);
      if(lp>.42){b=Math.max(b,1.035);ct=Math.min(ct,1.02);}
      PE.viewerStats={mean,highlights:hp,shadows:lp};
      PE.viewerToneCss='brightness('+b.toFixed(3)+') contrast('+ct.toFixed(3)+') saturate('+sa.toFixed(3)+')';
      c.width=c.height=1;
    }catch(_){PE.viewerStats=null;PE.viewerToneCss='brightness(1.02) contrast(1.025) saturate(1.04)';}
  }
  function peApplyViewerTone(){
    const cv=pe$('photoCanvas');if(!cv)return;
    const natural=PE.mode==='view'&&PE.viewerTone==='natural';
    cv.style.filter=natural?(PE.viewerToneCss||'brightness(1.02) contrast(1.025) saturate(1.04)'):'none';
    pe$('peToneOriginal')?.classList.toggle('active',!natural);
    pe$('peToneNatural')?.classList.toggle('active',natural);
  }
  function peSetViewerTone(tone){PE.viewerTone=tone==='original'?'original':'natural';peApplyViewerTone();peShowViewerChrome(true);}
  function peHideViewerChrome(){if(PE.mode!=='view')return;const m=pe$('photoModal');if(m)m.classList.add('viewer-chrome-hidden');}
  function peShowViewerChrome(autoHide=true){
    const m=pe$('photoModal');if(!m||PE.mode!=='view')return;m.classList.remove('viewer-chrome-hidden');clearTimeout(PE.chromeTimer);
    if(autoHide)PE.chromeTimer=setTimeout(peHideViewerChrome,2600);
  }
  function peToggleViewerChrome(){const m=pe$('photoModal');if(!m||PE.mode!=='view')return;m.classList.contains('viewer-chrome-hidden')?peShowViewerChrome(true):peHideViewerChrome();}
  function peSetMode(mode='edit'){
    setTimeout(()=>{if(window.galSync)galSync();},0);
    const m=pe$('photoModal');if(!m)return;
    const prev=PE.mode;
    PE.mode=(mode==='view'?'view':'edit');
    if(PE.mode==='view'){PE.draw=null;if(prev!=='view')peResetViewTransform();}
    else{clearTimeout(PE.chromeTimer);m.classList.remove('viewer-chrome-hidden');}
    m.classList.toggle('viewer-mode',PE.mode==='view');
    pe$('peToPdf').disabled=!pdfDoc;
    const head=pe$('peHeadTitle');
    if(head)head.textContent=PE.mode==='view'?((PE.baseFile&&PE.baseFile.name)||T('Ảnh')):T('📷 Chỉnh ảnh · chèn ảnh · vị trí · ngày giờ');
    const msg=PE.mode==='view'
      ? T('Đang xem ảnh. Chạm nút ✏️ để chỉnh sửa.')
      : T('Đã vào chế độ chỉnh sửa. Bạn có thể thêm ảnh con, xóa nền, thêm ngày giờ/vị trí rồi lưu ảnh.');
    if(pe$('peMsg'))pe$('peMsg').textContent=msg;
    if(PE.base)requestAnimationFrame(()=>{peResizePreview();peApplyViewTransform();peApplyViewerTone();if(PE.mode==='view'){peClampFloat(false);peTryFullscreen();peShowViewerChrome(true);}});
  }
  function peOpenEditor(mode='edit'){
    const m=pe$('photoModal');if(!m)return;
    m.style.display='flex';m.setAttribute('aria-hidden','false');
    if(mode==='view')setTimeout(()=>{peTryFullscreen();},0);
    peSetMode(mode);
  }
  async function peTryFullscreen(){
    const m=pe$('photoModal');if(!m)return false;
    try{
      const cur=document.fullscreenElement||document.webkitFullscreenElement||null;
      if(cur===m||cur===document.documentElement||cur===document.body)return true;
      const req=m.requestFullscreen||m.webkitRequestFullscreen||m.msRequestFullscreen;
      if(!req)return false;
      const ret=req.call(m,{navigationUI:'hide'});
      if(ret&&ret.catch)await ret.catch(()=>{});
      return !!(document.fullscreenElement||document.webkitFullscreenElement);
    }catch(_){return false;}
  }
  async function peExitFullscreen(){
    try{
      const cur=document.fullscreenElement||document.webkitFullscreenElement||null;
      if(!cur)return;
      const ex=document.exitFullscreen||document.webkitExitFullscreen||document.msExitFullscreen;
      if(!ex)return;
      const ret=ex.call(document);
      if(ret&&ret.catch)await ret.catch(()=>{});
    }catch(_){ }
  }
  function peResetViewTransform(){
    PE.viewZoom=1;PE.viewMinZoom=1;PE.viewMaxZoom=6;PE.viewPanX=0;PE.viewPanY=0;PE.viewGesture=null;PE.lastGestureAt=0;
  }
  function peClampViewPan(){
    const wrap=pe$('photoCanvasWrap'),cv=pe$('photoCanvas');if(!wrap||!cv)return;
    const cssW=parseFloat(cv.style.width)||cv.clientWidth||0,cssH=parseFloat(cv.style.height)||cv.clientHeight||0;
    const zoom=Math.max(PE.viewMinZoom||1,Math.min(PE.viewMaxZoom||6,PE.viewZoom||1));
    PE.viewZoom=zoom;
    const sw=cssW*zoom,sh=cssH*zoom,mar=PE.mode==='view'?0:90,maxX=Math.max(0,(sw-wrap.clientWidth)/2)+mar,maxY=Math.max(0,(sh-wrap.clientHeight)/2)+mar;
    PE.viewPanX=Math.max(-maxX,Math.min(maxX,PE.viewPanX||0));
    PE.viewPanY=Math.max(-maxY,Math.min(maxY,PE.viewPanY||0));
  }
  function peApplyViewTransform(){
    const cv=pe$('photoCanvas');if(!cv)return;
    if(PE.mode!=='view'&&(PE.viewZoom||1)<=1.001&&!PE.viewPanX&&!PE.viewPanY){cv.style.transform='';cv.style.transformOrigin='50% 50%';return;}
    peClampViewPan();
    cv.style.transformOrigin='50% 50%';
    cv.style.transform='translate3d('+Math.round(PE.viewPanX||0)+'px,'+Math.round(PE.viewPanY||0)+'px,0) scale('+(PE.viewZoom||1)+')';
  }
  function peTouchInfo(touches,wrap){
    const r=wrap.getBoundingClientRect();
    const pts=[...touches].slice(0,2).map(t=>({x:t.clientX-r.left-r.width/2,y:t.clientY-r.top-r.height/2,clientX:t.clientX,clientY:t.clientY}));
    if(pts.length===1)return{mid:{x:pts[0].x,y:pts[0].y},dist:0,client:pts[0]};
    return{mid:{x:(pts[0].x+pts[1].x)/2,y:(pts[0].y+pts[1].y)/2},dist:Math.hypot(pts[1].x-pts[0].x,pts[1].y-pts[0].y)};
  }
  function peBindViewerGestures(){
    const wrap=pe$('photoCanvasWrap');if(!wrap||wrap.dataset.peViewerBound==='1')return;wrap.dataset.peViewerBound='1';
    wrap.addEventListener('touchstart',e=>{
      if(PE.mode!=='view'||!PE.base)return;
      if(e.touches.length>=2){
        const info=peTouchInfo(e.touches,wrap);
        PE.viewGesture={type:'pinch',zoom:PE.viewZoom||1,panX:PE.viewPanX||0,panY:PE.viewPanY||0,mid:info.mid,dist:Math.max(1,info.dist)};PE.lastGestureAt=Date.now();
        e.preventDefault();
      }else if(e.touches.length===1&&(PE.viewZoom||1)>1.001){
        PE.viewGesture={type:'pan',x:e.touches[0].clientX,y:e.touches[0].clientY,panX:PE.viewPanX||0,panY:PE.viewPanY||0};
        e.preventDefault();
      }
    },{passive:false});
    wrap.addEventListener('touchmove',e=>{
      if(PE.mode!=='view'||!PE.base||!PE.viewGesture)return;
      if(PE.viewGesture.type==='pinch'&&e.touches.length>=2){
        const g=PE.viewGesture,info=peTouchInfo(e.touches,wrap),raw=g.zoom*(info.dist/g.dist),nz=Math.max(PE.viewMinZoom||1,Math.min(PE.viewMaxZoom||6,raw));
        const localX=(g.mid.x-g.panX)/(g.zoom||1),localY=(g.mid.y-g.panY)/(g.zoom||1);
        PE.viewZoom=nz;PE.viewPanX=info.mid.x-localX*nz;PE.viewPanY=info.mid.y-localY*nz;
        PE.lastGestureAt=Date.now();peApplyViewTransform();e.preventDefault();
      }else if(PE.viewGesture.type==='pan'&&e.touches.length===1){
        const g=PE.viewGesture;PE.viewPanX=g.panX+(e.touches[0].clientX-g.x);PE.viewPanY=g.panY+(e.touches[0].clientY-g.y);
        PE.lastGestureAt=Date.now();peApplyViewTransform();e.preventDefault();
      }
    },{passive:false});
    wrap.addEventListener('touchend',e=>{
      if(PE.mode!=='view')return;const hadGesture=!!PE.viewGesture;
      if(e.touches.length>=2){
        const info=peTouchInfo(e.touches,wrap);
        PE.viewGesture={type:'pinch',zoom:PE.viewZoom||1,panX:PE.viewPanX||0,panY:PE.viewPanY||0,mid:info.mid,dist:Math.max(1,info.dist)};
      }else if(e.touches.length===1&&(PE.viewZoom||1)>1.001){
        PE.viewGesture={type:'pan',x:e.touches[0].clientX,y:e.touches[0].clientY,panX:PE.viewPanX||0,panY:PE.viewPanY||0};
      }else{
        PE.viewGesture=null;
        if((PE.viewZoom||1)<=1.001){PE.viewZoom=1;PE.viewPanX=0;PE.viewPanY=0;}
      }
      if(hadGesture)PE.lastGestureAt=Date.now();peApplyViewTransform();
    },{passive:false});
    wrap.addEventListener('touchcancel',()=>{PE.viewGesture=null;PE.lastGestureAt=Date.now();peApplyViewTransform();},{passive:false});
    wrap.addEventListener('click',e=>{
      if(PE.mode!=='view'||!PE.base)return;if(Date.now()-(PE.lastGestureAt||0)<320)return;
      if(e.target.closest&&e.target.closest('#peViewerTone,#peFloatEdit,.peHead'))return;peToggleViewerChrome();
    });
  }
  /* Mục Chỉnh ảnh chỉ mở bộ chọn ảnh. Sau khi chọn, ảnh luôn vào Viewer trước. */
  window.photoOpenEditor=()=>{if(PE.base){peTryFullscreen();peOpenEditor('view');}else pe$('peBaseInput')?.click();};
  function peClose(){clearTimeout(PE.chromeTimer);const m=pe$('photoModal');if(m){m.style.display='none';m.setAttribute('aria-hidden','true');m.classList.remove('viewer-mode','viewer-chrome-hidden');}const cv=pe$('photoCanvas');if(cv)cv.style.filter='none';peExitFullscreen();}
  function peBack(){if(PE.mode==='edit'&&PE.base){peSetMode('view');return;}peClose();}
  function peDateLocal(d){
    const z=n=>String(n).padStart(2,'0');
    return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate())+'T'+z(d.getHours())+':'+z(d.getMinutes());
  }
  function peParseExifDate(s){
    if(!s)return null;const m=String(s).match(/(\d{4})[:\-](\d{2})[:\-](\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?/);
    if(!m)return null;const d=new Date(+m[1],+m[2]-1,+m[3],+m[4],+m[5],+(m[6]||0));return isNaN(d)?null:d;
  }
  function peFormatVNAdminName(v){
    const x=String(v||'').trim();if(!x)return '';
    return x.replace(/^Xã\s+/i,'X. ').replace(/^Phường\s+/i,'P. ').replace(/^Thị trấn\s+/i,'TT. ').replace(/^Đặc khu\s+/i,'ĐK. ');
  }
  function peFormatVNAddress(a){
    if(!a)return '';
    if(typeof a==='string')return a.trim();
    if(a.label||a.name)return String(a.label||a.name).trim();
    const q=a.address&&typeof a.address==='object'?a.address:a;
    const province=String(q.state||q.city||q.region||q.province||'').replace(/^(Tỉnh|Thành phố|TP\.)\s+/i,'').trim();
    // Không tự đoán X./P./TT. chỉ từ village/town/suburb: sau thay đổi hành chính có thể sai.
    const local=peFormatVNAdminName(q.municipality||q.village||q.town||q.suburb||q.quarter||q.neighbourhood||q.city_district||q.county||'');
    const out=[];if(province)out.push(province);if(local&&local!==province)out.push(local);return out.join(', ');
  }
  function peGeoBridge(){return window.AndroidSaver||window.EasyPDFNative||window.AndroidBridge||null;}
  async function peReverseGeocode(lat,lon){
    if(!(Number.isFinite(lat)&&Number.isFinite(lon)))throw new Error(T('Ảnh không có GPS trong EXIF.'));
    const key=lat.toFixed(5)+','+lon.toFixed(5),cached=PE.geoCache.get(key);if(cached)return cached;
    const a=peGeoBridge();if(!a)throw new Error(T('Bản Android chưa cung cấp chức năng tra tên địa điểm.'));
    const fn=['reverseGeocode','reverseGeocodeJson','getAddressFromCoordinates'].find(k=>typeof a[k]==='function');
    if(!fn)throw new Error(T('Bản Android chưa cung cấp chức năng tra tên địa điểm.'));
    const wait=Math.max(0,1100-(Date.now()-(PE.geoLastAt||0)));if(wait)await new Promise(r=>setTimeout(r,wait));PE.geoLastAt=Date.now();
    let raw=a[fn](+lat,+lon);if(raw&&typeof raw.then==='function')raw=await raw;
    let obj=raw;try{if(typeof raw==='string'&&/^\s*[\[{]/.test(raw))obj=JSON.parse(raw);}catch(_){}
    const label=((obj&&typeof obj==='object'&&('adminArea' in obj||'line' in obj||'subLocality' in obj)&&window.easyGeoLabel)?window.easyGeoLabel(obj):'')||peFormatVNAddress(obj),attribution=obj&&typeof obj==='object'?(obj.attribution||obj.credit||''):'';
    if(!label)throw new Error(T('Không xác định được địa điểm.'));
    const out={label,attribution:String(attribution||'')};PE.geoCache.set(key,out);return out;
  }
  async function peResolveExifLocation(silent=false){
    const lat=+PE.meta.lat,lon=+PE.meta.lon;if(!(Number.isFinite(lat)&&Number.isFinite(lon))){if(!silent)alert(T('Ảnh không có GPS trong EXIF.'));return false;}
    if(pe$('peGpsMeta'))pe$('peGpsMeta').textContent=T('Đang tra tên địa điểm…');
    const srcFile=PE.baseFile;
    try{
      const g=await peReverseGeocode(lat,lon);
      if(PE.baseFile!==srcFile)return false;   /* đã chuyển sang ảnh khác: bỏ kết quả của ảnh cũ */
      pe$('peLoc').value=g.label;pe$('peLocOn').checked=true;PE.geoAttribution=g.attribution||'';peRender();
      if(pe$('peGpsMeta'))pe$('peGpsMeta').textContent=T('Đã lấy tên địa điểm.')+(g.attribution?' · '+g.attribution:'');return true;
    }catch(e){if(pe$('peGpsMeta'))pe$('peGpsMeta').textContent=(e&&e.message)||T('Không xác định được địa điểm.');if(!silent&&e)console.warn('Reverse geocode:',e);return false;}
  }
  function peNormalizeExifOrientation(seg){
    try{
      const a=new Uint8Array(seg);const v=new DataView(a.buffer,a.byteOffset,a.byteLength);
      if(v.byteLength<18||v.getUint16(0,false)!==0xFFE1||v.getUint32(4,false)!==0x45786966)return a;
      const tiff=10,little=v.getUint16(tiff,false)===0x4949;if(!little&&v.getUint16(tiff,false)!==0x4D4D)return a;
      const u16=o=>v.getUint16(o,little),u32=o=>v.getUint32(o,little);
      const ifd=tiff+u32(tiff+4),n=u16(ifd);
      for(let i=0;i<n;i++){const e=ifd+2+i*12;if(e+12>v.byteLength)break;if(u16(e)===0x0112&&u16(e+2)===3){v.setUint16(e+8,1,little);break;}}
      return a;
    }catch(_){return new Uint8Array(seg);}
  }
  function peInjectExifJpeg(jpeg,seg){
    if(!seg||!seg.length)return jpeg;const src=(jpeg instanceof Uint8Array)?jpeg:new Uint8Array(jpeg);
    if(src.length<4||src[0]!==0xFF||src[1]!==0xD8)return src;
    let pos=2;
    // Giữ APP0/JFIF ở đầu nếu encoder đã tạo; chèn EXIF ngay sau đó.
    while(pos+4<=src.length&&src[pos]===0xFF){
      const marker=src[pos+1];if(marker!==0xE0)break;
      const len=(src[pos+2]<<8)|src[pos+3];if(len<2||pos+2+len>src.length)break;pos+=2+len;
    }
    const out=new Uint8Array(src.length+seg.length);out.set(src.subarray(0,pos),0);out.set(seg,pos);out.set(src.subarray(pos),pos+seg.length);return out;
  }
  function peExportPlan(BW,BH){
    const mobile=MOBILE_ENV(),dm=Number(navigator.deviceMemory||0);
    const maxPx=mobile?(dm&&dm<=4?24e6:36e6):(dm&&dm<=4?48e6:80e6);
    const maxSide=mobile?8192:16384;
    let k=Math.min(1,maxSide/Math.max(BW,BH),Math.sqrt(maxPx/Math.max(1,BW*BH)));
    if(!Number.isFinite(k)||k<=0)k=1;
    return{k,W:Math.max(1,Math.round(BW*k)),H:Math.max(1,Math.round(BH*k)),downscaled:k<.9999,maxPx,maxSide};
  }
  async function peReadExif(file){
    const out={};
    if(!file||!(/jpe?g/i.test(file.type)||/\.jpe?g$/i.test(file.name||'')))return out;
    try{
      const ab=await file.arrayBuffer(),v=new DataView(ab);if(v.byteLength<12||v.getUint16(0,false)!==0xFFD8)return out;
      let p=2,tiff=-1;
      while(p+4<v.byteLength){
        if(v.getUint8(p)!==0xFF){p++;continue;}const marker=v.getUint8(p+1);p+=2;if(marker===0xD9||marker===0xDA)break;
        if(p+2>v.byteLength)break;const len=v.getUint16(p,false);if(len<2||p+len>v.byteLength)break;
        if(marker===0xE1&&len>=8&&v.getUint32(p+2,false)===0x45786966&&v.getUint16(p+6,false)===0){
          const start=p-2;out.exifApp1=peNormalizeExifOrientation(new Uint8Array(ab.slice(start,p+len)));tiff=p+8;break;
        }p+=len;
      }
      if(tiff<0||tiff+8>v.byteLength)return out;
      const little=v.getUint16(tiff,false)===0x4949;if(!little&&v.getUint16(tiff,false)!==0x4D4D)return out;
      const u16=o=>v.getUint16(o,little),u32=o=>v.getUint32(o,little);
      if(u16(tiff+2)!==42)return out;
      const typeSize={1:1,2:1,3:2,4:4,5:8,7:1,9:4,10:8};
      const valuePos=(entry,type,count)=>{const bytes=(typeSize[type]||1)*count;return bytes<=4?entry+8:tiff+u32(entry+8);};
      const ascii=(entry,type,count)=>{if(type!==2)return'';const q=valuePos(entry,type,count);let s='';for(let i=0;i<count&&q+i<v.byteLength;i++){const c=v.getUint8(q+i);if(!c)break;s+=String.fromCharCode(c);}return s.trim();};
      const rat=(q,signed=false)=>{if(q+8>v.byteLength)return 0;const a=signed?v.getInt32(q,little):u32(q),b=signed?v.getInt32(q+4,little):u32(q+4);return b?a/b:0;};
      function entries(off){const map=new Map();if(off<0||off+2>v.byteLength)return map;const n=u16(off);for(let i=0;i<n;i++){const e=off+2+i*12;if(e+12>v.byteLength)break;map.set(u16(e),{e,type:u16(e+2),count:u32(e+4)});}return map;}
      const ifd0=entries(tiff+u32(tiff+4));
      const ori=ifd0.get(0x0112);if(ori&&ori.type===3)out.orientation=u16(ori.e+8)||1;else out.orientation=1;
      const swE=ifd0.get(0x0131);if(swE)out.software=ascii(swE.e,swE.type,swE.count);
      const readPtr=it=>it?u32(it.e+8):0;
      let date='';const d0=ifd0.get(0x0132);if(d0)date=ascii(d0.e,d0.type,d0.count);
      const exPtr=readPtr(ifd0.get(0x8769));
      if(exPtr){const ex=entries(tiff+exPtr);for(const tag of[0x9003,0x9004]){const it=ex.get(tag);if(it){date=ascii(it.e,it.type,it.count)||date;if(date)break;}}}
      if(date)out.dateRaw=date;
      const gpsPtr=readPtr(ifd0.get(0x8825));
      if(gpsPtr){
        const g=entries(tiff+gpsPtr),latR=g.get(1),latV=g.get(2),lonR=g.get(3),lonV=g.get(4);
        const ref=it=>it?ascii(it.e,it.type,it.count):'';
        const coord=it=>{if(!it||it.type!==5||it.count<3)return null;const q=valuePos(it.e,it.type,it.count);return rat(q)+rat(q+8)/60+rat(q+16)/3600;};
        let lat=coord(latV),lon=coord(lonV);if(lat!=null&&lon!=null){if(/^S/i.test(ref(latR)))lat=-lat;if(/^W/i.test(ref(lonR)))lon=-lon;out.lat=lat;out.lon=lon;}
      }
    }catch(e){console.warn('EXIF:',e);}
    return out;
  }
  function peMimeFromFile(file){
    if(file&&file.type)return file.type;const n=((file&&file.name)||'').toLowerCase();
    if(/\.jpe?g$|\.jpe$|\.jfif$/.test(n))return 'image/jpeg';if(/\.png$/.test(n))return 'image/png';if(/\.webp$/.test(n))return 'image/webp';
    if(/\.gif$/.test(n))return 'image/gif';if(/\.bmp$/.test(n))return 'image/bmp';if(/\.avif$/.test(n))return 'image/avif';if(/\.svg$/.test(n))return 'image/svg+xml';
    if(/\.tiff?$/.test(n))return 'image/tiff';if(/\.heic$/.test(n))return 'image/heic';if(/\.heif$/.test(n))return 'image/heif';if(/\.ico$/.test(n))return 'image/x-icon';return 'application/octet-stream';
  }
  async function peLoadImageFile(file){
    if(!file)throw new Error('Không có tệp ảnh.');
    const mime=peMimeFromFile(file),name=(file.name||'').toLowerCase();
    if(mime==='image/tiff'||/\.tiff?$/.test(name)){
      try{const bytes=new Uint8Array(await file.arrayBuffer());return tiffPageToCanvas({bytes},0);}catch(e){console.warn('TIFF photo:',e);throw new Error('Không đọc được TIFF: '+(e.message||e));}
    }
    // Ưu tiên decoder ảnh của trình duyệt/WebView; giữ đúng EXIF orientation khi API hỗ trợ.
    if(typeof createImageBitmap==='function'&&mime!=='image/svg+xml'){
      try{
        const blob=file.type?file:new Blob([await file.arrayBuffer()],{type:mime});
        const bmp=await createImageBitmap(blob,{imageOrientation:'from-image'});
        if(bmp&&bmp.width&&bmp.height){const cv=document.createElement('canvas');cv.width=bmp.width;cv.height=bmp.height;cv.getContext('2d').drawImage(bmp,0,0);try{bmp.close();}catch(_){}return cv;}
      }catch(_){/* rơi xuống Image() */}
    }
    return new Promise((res,rej)=>{
      const blob=file.type?file:new Blob([file],{type:mime}),u=URL.createObjectURL(blob),im=new Image();
      im.onload=()=>{URL.revokeObjectURL(u);res(im);};
      im.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('WebView này chưa giải mã được '+((file.name||mime))+'. JPG/PNG/WebP/GIF/BMP/AVIF/SVG/TIFF được ưu tiên; HEIC/HEIF phụ thuộc bộ giải mã của thiết bị.'));};
      im.src=u;
    });
  }
  /* ================== LƯỚT QUA NHIỀU ẢNH ==================
   Trang web không được phép tự đọc thư mục ảnh của máy, nên tập ảnh được lập từ
   những ảnh người dùng chọn (bộ chọn tệp nay cho chọn NHIỀU ảnh một lần).
   Có từ 2 ảnh trở lên thì hiện mũi tên hai bên, vuốt ngang và phím ← → để chuyển. */
  const GAL={list:[],idx:-1};
  function galSync(){
    const on=GAL.list.length>1&&PE.mode==='view';
    document.body.classList.toggle('pe-gallery',on);
    const c=document.getElementById('peNavCount');
    if(c)c.textContent=(GAL.idx+1)+' / '+GAL.list.length;
    const p=document.getElementById('peNavPrev'),n=document.getElementById('peNavNext');
    if(p)p.disabled=GAL.idx<=0;
    if(n)n.disabled=GAL.idx>=GAL.list.length-1;
  }
  function galClear(){GAL.list=[];GAL.idx=-1;galSync();}
  function galSet(files,cur){
    const arr=[...files].filter(f=>isImg(f));
    GAL.list=arr;
    GAL.idx=Math.max(0,cur?arr.indexOf(cur):0);
    galSync();
  }
  function galGo(step){
    if(GAL.list.length<2)return;
    const i=GAL.idx+step;
    if(i<0||i>=GAL.list.length)return;
    GAL.idx=i;galSync();
    photoOpenFile(GAL.list[i],{mode:'view',keepList:true});
  }
  window.galGo=galGo;window.galSet=galSet;window.galSync=galSync;window.galClear=galClear;
  document.addEventListener('click',ev=>{
    const b=ev.target&&ev.target.closest?ev.target.closest('#peNavPrev,#peNavNext'):null;
    if(!b)return;
    ev.stopPropagation();ev.preventDefault();
    galGo(b.id==='peNavNext'?1:-1);
  },true);
  /* Vuốt ngang để chuyển ảnh — chỉ khi đang XEM và chưa phóng to
     (đang phóng to thì vuốt phải là kéo ảnh, không được cướp cử chỉ). */
  (function(){
    let sx=0,sy=0,t0=0,armed=false;
    document.addEventListener('touchstart',e=>{
      const st=document.querySelector('#photoModal .peStage');
      if(!st||!st.contains(e.target)||e.touches.length!==1){armed=false;return;}
      if(PE.mode!=='view'||GAL.list.length<2||(PE.viewZoom||1)>1.05){armed=false;return;}
      armed=true;sx=e.touches[0].clientX;sy=e.touches[0].clientY;t0=Date.now();
    },{passive:true});
    document.addEventListener('touchend',e=>{
      if(!armed)return;armed=false;
      const t=e.changedTouches&&e.changedTouches[0];if(!t)return;
      const dx=t.clientX-sx,dy=t.clientY-sy;
      if(Math.abs(dx)<60||Math.abs(dx)<Math.abs(dy)*1.6||Date.now()-t0>800)return;
      galGo(dx<0?1:-1);
    },{passive:true});
  })();
  document.addEventListener('keydown',e=>{
    if(PE.mode!=='view'||GAL.list.length<2)return;
    const m=document.getElementById('photoModal');
    if(!m||m.getAttribute('aria-hidden')==='true')return;
    if(e.key==='ArrowRight'){e.preventDefault();galGo(1);}
    else if(e.key==='ArrowLeft'){e.preventDefault();galGo(-1);}
  });

async function photoOpenFile(file,opt={}){
    if(!file)return;const mode=(opt&&opt.mode)||'view';
    if(!(opt&&opt.keepList))galClear();          // mở ảnh lẻ -> bỏ tập ảnh cũ
    peOpenEditor(mode);pe$('peMsg').textContent=T('Đang mở ảnh…');
    const tok=PE.loadTok=(PE.loadTok||0)+1;   /* chống ảnh mở trước nhưng giải mã xong sau ghi đè ảnh mới hơn */
    try{
      const [im,meta]=await Promise.all([peLoadImageFile(file),peReadExif(file)]);
      if(tok!==PE.loadTok)return;
      PE.base=im;PE.baseCut=null;PE.baseFile=file;PE.meta=meta||{};PE.geoAttribution='';PE.layers=[];PE.marks=[];PE.sel=-1;PE.draw=null;PE.tool='select';peResetViewTransform();peSyncToolUi();
      [['peBrightness',0],['peContrast',0],['peSaturation',0],['peHue',0]].forEach(([id,v])=>{if(pe$(id))pe$(id).value=v;});
      if(pe$('peBrightnessVal'))pe$('peBrightnessVal').textContent='0';if(pe$('peContrastVal'))pe$('peContrastVal').textContent='0';if(pe$('peSaturationVal'))pe$('peSaturationVal').textContent='0';if(pe$('peHueVal'))pe$('peHueVal').textContent='0°';
      const d=peParseExifDate(PE.meta.dateRaw)||new Date(file.lastModified||Date.now());pe$('peDate').value=peDateLocal(d);
      if(Number.isFinite(PE.meta.lat)&&Number.isFinite(PE.meta.lon)){pe$('peLoc').value=PE.meta.lat.toFixed(6)+', '+PE.meta.lon.toFixed(6);pe$('peLocOn').checked=true;pe$('peGpsMeta').textContent=T('Đã đọc GPS từ EXIF.');if(pe$('peGeoOn')?.checked)setTimeout(()=>peResolveExifLocation(true),0);}else{pe$('peLoc').value='';pe$('peLocOn').checked=false;pe$('peGpsMeta').textContent=T('Ảnh không có GPS EXIF hoặc định dạng không hỗ trợ.');}
      pe$('peNote').value='';
      PE.camStamped=/Easy PDF Camera/i.test(PE.meta.software||'')||/^EasyPDF_IMG_/i.test(file.name||'');   /* v3.10: ảnh Camera hiện trường đã có tem */
      if(pe$('peTmOn'))pe$('peTmOn').checked=!PE.camStamped&&LS.get('pe_tm_on','0')==='1';
      pe$('peSourceMeta').textContent=(file.name||T('Ảnh'))+' · '+(im.naturalWidth||im.width)+' × '+(im.naturalHeight||im.height)+' px · '+(PE.meta.dateRaw?T('ngày từ EXIF'):T('ngày theo tệp'));
      pe$('photoEmpty').style.display='none';PE.viewerTone='natural';peAnalyzeViewerImage();peBindViewerGestures();peResizePreview();peRender();peApplyViewerTone();peSetMode(mode);
      pe$('peMsg').textContent=(mode==='view')
        ? 'Đã mở ảnh toàn màn hình. Có thể dùng 2 ngón tay để phóng to/thu nhỏ.'
        : 'Đã mở ảnh. Bạn có thể thêm ảnh con, xóa nền và đóng dấu ngày/vị trí.';
    }catch(e){console.error(e);if(tok!==PE.loadTok)return;pe$('peMsg').textContent=T('Không mở được ảnh.');alert(T('Không mở được ảnh: ')+(e.message||e));}
  }
  window.photoOpenFile=photoOpenFile;
  async function peAddOverlay(file){
    if(!PE.base){alert(T('Hãy mở ảnh chính trước.'));return;}
    try{const im=await peLoadImageFile(file),BW=PE.base.naturalWidth||PE.base.width,BH=PE.base.naturalHeight||PE.base.height,iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height;
      const w=BW*.30,h=w*(ih/iw),a={img:im,x:(BW-w)/2,y:(BH-h)/2,w,h,rot:0,_srcFile:file};PE.layers.push(a);PE.sel=PE.layers.length-1;PE.tool='select';peSyncToolUi();peRender();pe$('peMsg').textContent=T('Đã thêm ảnh con. Có thể kéo, xoay hoặc xóa nền cho ảnh con đang chọn.');}
    catch(e){alert(T('Không đọc được ảnh con.'));}
  }
  function peResizePreview(){
    if(!PE.base)return;const wrap=pe$('photoCanvasWrap'),cv=pe$('photoCanvas');if(!wrap||!cv)return;
    const BW=PE.base.naturalWidth||PE.base.width,BH=PE.base.naturalHeight||PE.base.height;
    const viewer=PE.mode==='view'||pe$('photoModal')?.classList.contains('viewer-mode');
    /* v2.43 HiDPI:
       - cssScale chỉ quyết định ảnh lớn bao nhiêu trên màn hình.
       - renderScale quyết định số pixel thật của canvas.
       Hai giá trị phải tách riêng; nếu canvas chỉ có số pixel bằng CSS px trên màn hình DPR 2–3x,
       ảnh sẽ bị kéo giãn và trông vỡ/hạt dù file gốc có độ phân giải cao. */
    const inset=viewer?0:16;
    const maxW=Math.max(1,wrap.clientWidth-inset),maxH=Math.max(1,wrap.clientHeight-inset);
    let cssScale=viewer?Math.min(maxW/BW,maxH/BH):Math.min(3,maxW/BW,maxH/BH);
    if(!Number.isFinite(cssScale)||cssScale<=0)cssScale=1;

    const targetDpr=Math.max(1,Math.min(viewer?3:2,window.devicePixelRatio||1));
    /* Không tạo pixel giả vượt quá ảnh gốc. Với ảnh lớn, canvas dùng đủ pixel cho màn hình Retina/HiDPI;
       với ảnh nhỏ, trình xem vẫn có thể fit toàn màn hình nhưng không giả vờ tăng độ phân giải nguồn. */
    let renderScale=Math.min(1,cssScale*targetDpr);
    const maxBackingSide=viewer?(MOBILE_ENV()?4096:6000):(MOBILE_ENV()?2800:3600);
    renderScale=Math.min(renderScale,maxBackingSide/Math.max(BW,BH));
    if(!Number.isFinite(renderScale)||renderScale<=0)renderScale=Math.min(1,cssScale);

    const cssW=Math.max(1,Math.round(BW*cssScale)),cssH=Math.max(1,Math.round(BH*cssScale));
    const backingW=Math.max(1,Math.round(BW*renderScale)),backingH=Math.max(1,Math.round(BH*renderScale));
    PE.cssScale=cssScale;PE.scale=renderScale;PE.renderDpr=Math.max(1,renderScale/cssScale);
    PE.viewW=backingW;PE.viewH=backingH;
    cv.width=backingW;cv.height=backingH;
    cv.style.width=cssW+'px';cv.style.height=cssH+'px';
    PE.viewMinZoom=1;
    PE.viewMaxZoom=viewer?Math.max(4,Math.min(10,Math.max(BW,BH)/Math.max(220,Math.min(maxW,maxH))+1.5)):8;
    if(!Number.isFinite(PE.viewZoom)||PE.viewZoom<PE.viewMinZoom)PE.viewZoom=PE.viewMinZoom;
    if(PE.viewZoom>PE.viewMaxZoom)PE.viewZoom=PE.viewMaxZoom;
    peRender();
    peApplyViewTransform();
    peApplyViewerTone();
  }
  function peStampItems(){
    const items=[],tm=!!pe$('peTmOn')?.checked;
    if(!tm&&pe$('peDateOn').checked&&pe$('peDate').value){const d=new Date(pe$('peDate').value);if(!isNaN(d)){const z=n=>String(n).padStart(2,'0');items.push({kind:'date',text:z(d.getDate())+'/'+z(d.getMonth()+1)+'/'+d.getFullYear()+'  '+z(d.getHours())+':'+z(d.getMinutes()),pos:pe$('peDatePos')?.value||'br'});}}
    if(!tm&&pe$('peLocOn').checked&&pe$('peLoc').value.trim())items.push({kind:'loc',text:'📍 '+pe$('peLoc').value.trim(),pos:pe$('peLocPos')?.value||'bl'});
    if(pe$('peNote').value.trim())items.push({kind:'note',text:pe$('peNote').value.trim(),pos:pe$('peNotePos')?.value||'tc'});
    return items;
  }
  function peHexRgba(hex,a){
    let h=String(hex||'#000000').replace('#','').trim();if(h.length===3)h=h.split('').map(x=>x+x).join('');
    const n=parseInt(h,16);if(!Number.isFinite(n))return 'rgba(0,0,0,'+a+')';return 'rgba('+((n>>16)&255)+','+((n>>8)&255)+','+(n&255)+','+a+')';
  }
  function peStampXY(pos,W,H,boxW,boxH,m){
    const v=(pos&&pos[0])||'b',h=(pos&&pos[1])||'r';let x=m,y=m;
    if(h==='c')x=(W-boxW)/2;else if(h==='r')x=W-m-boxW;
    if(v==='c')y=(H-boxH)/2;else if(v==='b')y=H-m-boxH;
    return{x:Math.max(m,Math.min(W-m-boxW,x)),y:Math.max(m,Math.min(H-m-boxH,y))};
  }
  function peDrawStamp(ctx,W,H){
    const items=peStampItems();if(!items.length)return;
    const BW=PE.base?(PE.base.naturalWidth||PE.base.width):W,BH=PE.base?(PE.base.naturalHeight||PE.base.height):H;
    const baseSize=+pe$('peStampSize').value||34,fs=Math.max(11,baseSize*(Math.min(BW,BH)/1080)*(W/BW)),pad=Math.max(6,fs*.45),gap=fs*.22;
    const font=pe$('peStampFont')?.value||'"Segoe UI",Arial,sans-serif',weight=pe$('peStampWeight')?.value||'600';
    const groups=new Map();for(const it of items){if(!groups.has(it.pos))groups.set(it.pos,[]);groups.get(it.pos).push(it.text);}
    ctx.save();ctx.font=weight+' '+fs+'px '+font;ctx.textBaseline='top';
    const m=Math.max(10,Math.round(Math.min(W,H)*.018)),op=(+pe$('peStampBg').value||0)/100;
    for(const [pos,lines] of groups){
      const widths=lines.map(x=>ctx.measureText(x).width),tw=Math.max(...widths),th=lines.length*fs+(lines.length-1)*gap,boxW=tw+pad*2,boxH=th+pad*2,{x,y}=peStampXY(pos,W,H,boxW,boxH,m);
      if(op>0){ctx.fillStyle=peHexRgba(pe$('peStampBgColor')?.value||'#000000',op);ctx.fillRect(x,y,boxW,boxH);}
      ctx.fillStyle=pe$('peStampColor')?.value||'#ffffff';
      if(pe$('peStampShadow').checked){ctx.shadowColor='rgba(0,0,0,.68)';ctx.shadowBlur=Math.max(1,fs*.10);ctx.shadowOffsetY=Math.max(1,fs*.05);}
      for(let i=0;i<lines.length;i++)ctx.fillText(lines[i],x+pad,y+pad+i*(fs+gap));
      ctx.shadowColor='transparent';ctx.shadowBlur=0;ctx.shadowOffsetY=0;
    }
    ctx.restore();
  }
  function peFillRoundRect(ctx,x,y,w,h,r){
    r=Math.max(0,Math.min(r,w/2,h/2));ctx.beginPath();
    if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);else{ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
    ctx.fill();
  }
  function peTimemarkDateLine(d){
    if(LANG==='vi'){const z=n=>String(n).padStart(2,'0'),wd=['Chủ Nhật','Thứ Hai','Thứ Ba','Thứ Tư','Thứ Năm','Thứ Sáu','Thứ Bảy'];return wd[d.getDay()]+', '+z(d.getDate())+' Tháng '+(d.getMonth()+1)+', '+d.getFullYear();}
    try{const loc=LANG==='zh-CN'?'zh-CN':LANG==='fil'?'fil-PH':LANG==='pt'?'pt-BR':LANG;return new Intl.DateTimeFormat(loc,{weekday:'long',year:'numeric',month:'long',day:'2-digit'}).format(d);}catch(_){return d.toLocaleDateString();}
  }
  function drawTimemarkCard(ctx,W,H){
    if(!pe$('peTmOn')?.checked)return;const dEl=pe$('peDate');if(!dEl||!dEl.value)return;
    const d=new Date(dEl.value);if(isNaN(d))return;const z=n=>String(n).padStart(2,'0');
    const label=(pe$('peTmLabel')?.value||'DDC - NS').trim(),foot=(pe$('peTmFoot')?.value||'').trim();
    const timeStr=z(d.getHours())+':'+z(d.getMinutes()),dateLine=peTimemarkDateLine(d),locLine=(pe$('peLocOn')?.checked?(pe$('peLoc')?.value||'').trim():'');
    const base=+pe$('peStampSize')?.value||34,U=Math.max(.45,Math.min(W,H)/1080)*(base/34),M=Math.max(10,Math.round(34*U)),pad=10*U,gap=8*U,radius=8*U,font=pe$('peStampFont')?.value||'"Segoe UI",Arial,sans-serif';
    ctx.save();ctx.textBaseline='top';let x=M,y=M;const chipF=Math.max(11,Math.round(30*U)),chipH=Math.round(chipF+pad*1.2);ctx.font='700 '+chipF+'px '+font;
    if(label){const w=ctx.measureText(label).width+pad*1.6;ctx.fillStyle='rgba(16,22,30,.86)';peFillRoundRect(ctx,x,y,w,chipH,radius);ctx.fillStyle='#fff';ctx.fillText(label,x+pad*.8,y+(chipH-chipF)/2-1*U);x+=w+gap;}
    {const w=ctx.measureText(timeStr).width+pad*1.6;ctx.fillStyle=pe$('peTmColor')?.value||'#1f97d6';peFillRoundRect(ctx,x,y,w,chipH,radius);ctx.fillStyle='#fff';ctx.fillText(timeStr,x+pad*.8,y+(chipH-chipF)/2-1*U);}
    y+=chipH+gap*1.4;ctx.shadowColor='rgba(0,0,0,.62)';ctx.shadowBlur=Math.max(1,3*U);ctx.shadowOffsetY=Math.max(1,1.6*U);
    const dateF=Math.max(11,Math.round(29*U));ctx.font='700 '+dateF+'px '+font;ctx.fillStyle='#fff';ctx.fillText(dateLine,M,y);y+=dateF+gap*.7;
    if(locLine){const f=Math.max(10,Math.round(24*U));ctx.font='600 '+f+'px '+font;ctx.fillText(locLine,M,y);y+=f+gap*.8;}
    if(foot){const f=Math.max(9,Math.round(18*U));ctx.font='400 '+f+'px '+font;ctx.fillStyle='rgba(255,255,255,.88)';ctx.fillText(foot,M,y);y+=f+gap*.55;}
    if(PE.geoAttribution){const f=Math.max(8,Math.round(13*U));ctx.font='400 '+f+'px '+font;ctx.fillStyle='rgba(255,255,255,.72)';ctx.fillText(PE.geoAttribution,M,y);}
    ctx.restore();
  }
  window.drawTimemarkCard=drawTimemarkCard;
  function peFilterValue(id,def=0){const el=pe$(id),v=el?+el.value:def;return Number.isFinite(v)?v:def;}
  function peDrawBaseFiltered(ctx,w,h){ctx.save();try{ctx.filter=peImageFilter();}catch(_){}ctx.drawImage(PE.baseCut||PE.base,0,0,w,h);try{ctx.filter='none';}catch(_){}ctx.restore();}
  function peBaseDims(){
    return PE.base?{w:PE.base.naturalWidth||PE.base.width,h:PE.base.naturalHeight||PE.base.height}:{w:1,h:1};
  }
  function peBrushBaseSize(){const d=peBaseDims();return Math.max(.5,(+pe$('pePenSize').value||8)*(Math.min(d.w,d.h)/1080));}
  function peTextBaseSize(){const d=peBaseDims();return Math.max(8,(+pe$('peTextSize').value||48)*(Math.min(d.w,d.h)/1080));}
  function peSyncToolUi(){
    const cv=pe$('photoCanvas');if(cv){cv.classList.toggle('pen-mode',/^(pen|arrow|ell|rect|dim|num)$/.test(PE.tool));cv.classList.toggle('text-mode',PE.tool==='text');}
    [['pePen','pen'],['pePenSide','pen'],['peTextTool','text'],['peTextSide','text'],['peSelectTool','select'],['peSelectSide','select'],['peArrowTool','arrow'],['peArrowSide','arrow'],['peEllTool','ell'],['peEllSide','ell'],['peNumTool','num'],['peNumSide','num']].forEach(([id,t])=>pe$(id)?.classList.toggle('peToolOn',PE.tool===t));
  }
  function peSetTool(t){PE.tool=/^(pen|text|arrow|ell|rect|dim|num)$/.test(t)?t:'select';PE.drag=null;PE.draw=null;PE.sel=-1;peSyncToolUi();peRender();
    if(pe$('peMsg'))pe$('peMsg').textContent=PE.tool==='arrow'?T('Mũi tên — kéo từ chỗ ghi chú tới vị trí cần chỉ.'):PE.tool==='ell'?T('Khoanh — kéo để khoanh vùng cần kiểm tra.'):PE.tool==='rect'?T('Hình khối — kéo để vẽ khung chữ nhật.'):PE.tool==='dim'?T('Kích thước — kéo giữa hai điểm rồi nhập số đo (vd: 750 mm).'):PE.tool==='num'?T('Đánh số — chạm lên ảnh để đặt số 1, 2, 3…'):PE.tool==='pen'?T('Bút vẽ đang bật — kéo ngón tay hoặc chuột để vẽ.'):PE.tool==='text'?T('Công cụ chữ đang bật — nhập nội dung rồi chạm lên ảnh để đặt chữ.'):T('Chế độ chọn — có thể chọn và di chuyển ảnh con.');
  }
  function peMarkStyle(){const s=PE.style||{};return{dash:s.dash||0,head:s.head||0,alpha:(s.alpha==null?1:s.alpha)};}
  function peFilterPresets(){return{orig:'none',auto:'contrast(108%) saturate(112%) brightness(103%)',vivid:'saturate(140%) contrast(110%)',warm:'sepia(28%) saturate(112%)',cool:'hue-rotate(10deg) saturate(96%) brightness(102%)'};}
  function peDrawHead(ctx,x2,y2,a,hl,w,kind){
    if(kind===1){ctx.beginPath();ctx.moveTo(x2-hl*Math.cos(a-.5),y2-hl*Math.sin(a-.5));ctx.lineTo(x2,y2);ctx.lineTo(x2-hl*Math.cos(a+.5),y2-hl*Math.sin(a+.5));ctx.lineWidth=w;ctx.stroke();return;}
    if(kind===2){const bx=Math.cos(a+Math.PI/2)*hl*.55,by=Math.sin(a+Math.PI/2)*hl*.55;ctx.beginPath();ctx.moveTo(x2-bx,y2-by);ctx.lineTo(x2+bx,y2+by);ctx.lineWidth=w;ctx.stroke();return;}
    const L=kind===3?hl*1.5:hl;
    ctx.beginPath();ctx.moveTo(x2,y2);ctx.lineTo(x2-L*Math.cos(a-.42),y2-L*Math.sin(a-.42));ctx.lineTo(x2-L*Math.cos(a+.42),y2-L*Math.sin(a+.42));ctx.closePath();ctx.fill();
  }
  function peDrawMarks(ctx,scale){
    const s=scale||1;
    for(const m of PE.marks){
      ctx.save();
      if(m.alpha!=null&&m.alpha<1)ctx.globalAlpha=Math.max(.05,m.alpha);
      const col=m.color||'#e63329',dashOf=w=>m.dash===1?[w*2.6,w*2.2]:m.dash===2?[.1,w*2.4]:[];
      if(m.type==='stroke'&&m.pts&&m.pts.length){
        const w=Math.max(.6,(m.width||1)*s);ctx.strokeStyle=col;ctx.lineWidth=w;ctx.lineCap='round';ctx.lineJoin='round';ctx.setLineDash(dashOf(w));ctx.beginPath();
        ctx.moveTo(m.pts[0].x*s,m.pts[0].y*s);for(let i=1;i<m.pts.length;i++)ctx.lineTo(m.pts[i].x*s,m.pts[i].y*s);if(m.pts.length===1)ctx.lineTo((m.pts[0].x+.01)*s,m.pts[0].y*s);ctx.stroke();
      }else if(m.type==='arrow'){
        const w=Math.max(1,(m.width||4)*s),x1=m.x1*s,y1=m.y1*s,x2=m.x2*s,y2=m.y2*s,a=Math.atan2(y2-y1,x2-x1),hl=Math.max(10*s,w*4.2),kind=m.head||0;
        ctx.strokeStyle=ctx.fillStyle=col;ctx.lineWidth=w;ctx.lineCap='round';ctx.lineJoin='round';ctx.setLineDash(dashOf(w));
        const back=(kind===0||kind===3)?hl*(kind===3?1.5:1)*.7:0;
        ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2-Math.cos(a)*back,y2-Math.sin(a)*back);ctx.stroke();
        ctx.setLineDash([]);peDrawHead(ctx,x2,y2,a,hl,w,kind);
      }else if(m.type==='dim'){
        const w=Math.max(1,(m.width||4)*s),x1=m.x1*s,y1=m.y1*s,x2=m.x2*s,y2=m.y2*s,a=Math.atan2(y2-y1,x2-x1),hl=Math.max(9*s,w*3.4);
        ctx.strokeStyle=ctx.fillStyle=col;ctx.lineWidth=w;ctx.lineCap='round';ctx.lineJoin='round';ctx.setLineDash(dashOf(w));
        ctx.beginPath();ctx.moveTo(x1+Math.cos(a)*hl*.7,y1+Math.sin(a)*hl*.7);ctx.lineTo(x2-Math.cos(a)*hl*.7,y2-Math.sin(a)*hl*.7);ctx.stroke();ctx.setLineDash([]);
        peDrawHead(ctx,x2,y2,a,hl,w,0);peDrawHead(ctx,x1,y1,a+Math.PI,hl,w,0);
        const bx=Math.cos(a+Math.PI/2)*hl*.7,by=Math.sin(a+Math.PI/2)*hl*.7;
        ctx.beginPath();ctx.moveTo(x1-bx,y1-by);ctx.lineTo(x1+bx,y1+by);ctx.moveTo(x2-bx,y2-by);ctx.lineTo(x2+bx,y2+by);ctx.lineWidth=Math.max(1,w*.6);ctx.stroke();
        if(m.label){
          const fs=Math.max(12*s,w*3.4),mx=(x1+x2)/2,my=(y1+y2)/2;ctx.font='700 '+Math.round(fs)+'px "Segoe UI",Arial,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
          const tw=ctx.measureText(m.label).width,pd=fs*.32;ctx.fillStyle='#fff';ctx.strokeStyle=col;ctx.lineWidth=Math.max(1,w*.5);
          const rx=mx-tw/2-pd,ry=my-fs/2-pd*.6,rw=tw+pd*2,rh=fs+pd*1.2;ctx.beginPath();
          if(ctx.roundRect)ctx.roundRect(rx,ry,rw,rh,fs*.25);else ctx.rect(rx,ry,rw,rh);ctx.fill();ctx.stroke();
          ctx.fillStyle=col;ctx.fillText(m.label,mx,my+fs*.04);
        }
      }else if(m.type==='ell'){
        const w=Math.max(1,(m.width||4)*s);ctx.strokeStyle=col;ctx.lineWidth=w;ctx.setLineDash(dashOf(w));ctx.lineCap='round';ctx.beginPath();
        ctx.ellipse((m.x1+m.x2)/2*s,(m.y1+m.y2)/2*s,Math.max(1,Math.abs(m.x2-m.x1)/2*s),Math.max(1,Math.abs(m.y2-m.y1)/2*s),0,0,Math.PI*2);ctx.stroke();
      }else if(m.type==='rect'){
        const w=Math.max(1,(m.width||4)*s);ctx.strokeStyle=col;ctx.lineWidth=w;ctx.lineJoin='round';ctx.lineCap='round';ctx.setLineDash(dashOf(w));
        ctx.strokeRect(Math.min(m.x1,m.x2)*s,Math.min(m.y1,m.y2)*s,Math.max(1,Math.abs(m.x2-m.x1)*s),Math.max(1,Math.abs(m.y2-m.y1)*s));
      }else if(m.type==='num'){
        const r=(m.size||40)*s/2;ctx.fillStyle=col;ctx.strokeStyle='#fff';ctx.lineWidth=Math.max(1,r*.14);ctx.beginPath();ctx.arc(m.x*s,m.y*s,r,0,Math.PI*2);ctx.fill();ctx.stroke();
        ctx.fillStyle='#fff';ctx.font='800 '+Math.round(r*1.15)+'px "Segoe UI",Arial,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(m.n),m.x*s,m.y*s+r*.04);
      }else if(m.type==='text'&&m.text){
        ctx.fillStyle=col;ctx.font='600 '+Math.max(8,(m.size||32)*s)+'px "Segoe UI",Arial,sans-serif';ctx.textBaseline='top';ctx.fillText(m.text,m.x*s,m.y*s);
      }
      ctx.restore();
    }
  }
  function peImageFilter(){
    const br=Math.max(0,100+peFilterValue('peBrightness')),ct=Math.max(0,100+peFilterValue('peContrast')),sat=Math.max(0,100+peFilterValue('peSaturation')),h=peFilterValue('peHue');
    let f='brightness('+br+'%) contrast('+ct+'%) saturate('+sat+'%) hue-rotate('+h+'deg)';
    const t=peFilterValue('peTemp');   // nhiệt độ màu: dương = ấm, âm = lạnh (xấp xỉ bằng bộ lọc CSS)
    if(t>0)f+=' sepia('+Math.round(t*.4)+'%) saturate('+Math.round(100+t*.3)+'%)';
    else if(t<0)f+=' hue-rotate('+Math.round(t*.35)+'deg) saturate('+Math.round(100-t*.1)+'%)';
    const pr=peFilterPresets()[PE.filterName||'orig'];if(pr&&pr!=='none')f+=' '+pr;
    return f;
  }
  function peRender(showSel=true){
    const cv=pe$('photoCanvas');if(!cv||!PE.base)return;const ctx=cv.getContext('2d');
    ctx.clearRect(0,0,cv.width,cv.height);
    ctx.imageSmoothingEnabled=true;try{ctx.imageSmoothingQuality='high';}catch(_){}
    const s=PE.scale,rd=PE.renderDpr||1;
    if(PE.compare){ctx.drawImage(PE.base,0,0,cv.width,cv.height);return;}
    peDrawBaseFiltered(ctx,cv.width,cv.height);
    PE.layers.forEach((a,i)=>{ctx.save();ctx.imageSmoothingEnabled=true;try{ctx.imageSmoothingQuality='high';}catch(_){}const cx=(a.x+a.w/2)*s,cy=(a.y+a.h/2)*s;ctx.translate(cx,cy);ctx.rotate((a.rot||0)*Math.PI/180);ctx.drawImage(a.img,-a.w*s/2,-a.h*s/2,a.w*s,a.h*s);ctx.restore();
      if(PE.mode==='edit'&&PE.tool==='select'&&showSel&&i===PE.sel){ctx.save();ctx.strokeStyle='#1485ff';ctx.lineWidth=2*rd;ctx.setLineDash([6*rd,4*rd]);ctx.strokeRect(a.x*s,a.y*s,a.w*s,a.h*s);ctx.setLineDash([]);ctx.fillStyle='#1485ff';const q=10*rd;ctx.fillRect((a.x+a.w)*s-q/2,(a.y+a.h)*s-q/2,q,q);ctx.restore();}
    });peDrawMarks(ctx,s);
    /* Ảnh đã xoá nền (PNG nền trong suốt): KHÔNG vẽ bảng thông tin (ngày/vị trí/Timemark) lên ảnh */
    if(PE.mode==='edit'&&!PE.baseCut&&window.peDrawInfoStamp)peDrawInfoStamp(ctx,cv.width,cv.height);   /* v3.10: một kiểu tem dùng chung với Camera hiện trường */
  }
  window.peRenderPhoto=peRender;
  function peFinalCanvas(bg){
    if(!PE.base)return null;
    const BW=PE.base.naturalWidth||PE.base.width,BH=PE.base.naturalHeight||PE.base.height,plan=peExportPlan(BW,BH),k=plan.k,W=plan.W,H=plan.H;
    const cv=document.createElement('canvas');cv.width=W;cv.height=H;cv.__easyPlan=plan;
    const ctx=cv.getContext('2d');ctx.imageSmoothingEnabled=true;try{ctx.imageSmoothingQuality='high';}catch(_){}
    if(bg){ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);}
    peDrawBaseFiltered(ctx,W,H);
    PE.layers.forEach(a=>{ctx.save();const cx=(a.x+a.w/2)*k,cy=(a.y+a.h/2)*k;ctx.translate(cx,cy);ctx.rotate((a.rot||0)*Math.PI/180);ctx.drawImage(a.img,-a.w*k/2,-a.h*k/2,a.w*k,a.h*k);ctx.restore();});
    peDrawMarks(ctx,k);
    /* PNG nền trong suốt từ ảnh đã xoá nền: không đóng dấu ngày/vị trí và không vẽ thẻ Timemark vào ảnh */
    if(!(PE.baseCut&&!bg)&&window.peDrawInfoStamp)peDrawInfoStamp(ctx,W,H);
    return cv;
  }
  function peLoadImageUrl(url){
    return new Promise((res,rej)=>{const im=new Image();im.onload=()=>res(im);im.onerror=()=>rej(new Error('Không tải được ảnh đã xử lý.'));im.src=url;});
  }
  function peCurrentLayer(){return PE.sel>=0&&PE.sel<PE.layers.length?PE.layers[PE.sel]:null;}
  async function peApplyLayerBg(mode='auto',strong=false){
    const a=peCurrentLayer();
    if(!a)return alert(T('Hãy chọn một ảnh con trước.'));
    pe$('peMsg').textContent=mode==='ink'?T('Đang tách nền giấy cho ảnh con…'):T('Đang xóa nền ảnh con…');
    try{
      if(!a._orig){
        if(a._srcFile)a._orig=await fileToDataUrl(a._srcFile);
        else if(a.img)a._orig=imgToDurl(a.img,1600);
      }
      const src=await peLoadImageUrl(a._orig);
      const durl=await smartRemoveBg(src,mode,strong);
      a.img=await peLoadImageUrl(durl);a._processed=durl;
      peRender();
      pe$('peMsg').textContent=mode==='ink'?T('Đã tách nền giấy cho ảnh con.'):T('Đã xóa nền ảnh con.');
    }catch(e){console.error(e);alert(T('Không xóa được nền của ảnh con này.'));pe$('peMsg').textContent=T('Không xóa được nền ảnh con.');}
  }
  async function peRestoreLayerBg(){
    const a=peCurrentLayer();
    if(!a||!a._orig)return alert(T('Ảnh con này chưa có bản gốc để khôi phục.'));
    try{a.img=await peLoadImageUrl(a._orig);delete a._processed;peRender();pe$('peMsg').textContent=T('Đã khôi phục ảnh con gốc.');}catch(e){console.error(e);alert(T('Không khôi phục được ảnh con.'));}
  }
  async function peSave(type){
    /* v2.88: JPG không có kênh trong suốt -> tô nền trắng (trước đây vùng trong suốt bị thành đen). */
    const cv=peFinalCanvas(type==='jpg'?'#ffffff':null);if(!cv){alert(T('Hãy mở ảnh trước.'));return;}
    if(type==='jpg'&&PE.baseCut)showNotice(T('Ảnh JPG không giữ được nền trong suốt nên nền sẽ được tô trắng. Dùng “Lưu PNG” để giữ nền trong suốt.'),6000);
    const plan=cv.__easyPlan||{},mime=type==='jpg'?'image/jpeg':'image/png',q=type==='jpg'?.96:undefined;
    if(plan.downscaled)showNotice(T('Ảnh rất lớn nên đã hạ kích thước xuất để bảo vệ bộ nhớ: # × $ px.').replace('#',plan.W).replace('$',plan.H),6500);
    const blob=await new Promise(r=>cv.toBlob(r,mime,q));if(!blob){cv.width=cv.height=1;return;}
    let bytes=new Uint8Array(await blob.arrayBuffer());
    // Canvas đã chuẩn hóa hướng hiển thị; giữ EXIF gốc nhưng Orientation luôn = 1 để tránh xoay lần hai.
    if(type==='jpg'&&PE.meta&&PE.meta.exifApp1)bytes=peInjectExifJpeg(bytes,PE.meta.exifApp1);
    const stem=((PE.baseFile&&PE.baseFile.name)||'photo').replace(/\.[^.]+$/,'');const ext=type==='jpg'?'.jpg':'.png';
    download(bytes,stem+(type!=='jpg'&&PE.baseCut?'_xoanen':'')+'_EasyPDF'+ext,mime);cv.width=cv.height=1;
  }
  /* ---- v2.88: xoá nền ẢNH CHÍNH + lưu riêng ảnh con ----
     PE.base giữ nguyên (kích thước gốc làm hệ toạ độ cho ảnh con/nét vẽ/chữ); bản đã xoá nền nằm ở PE.baseCut
     và được vẽ giãn đúng khung PE.base, nên mọi lớp phía trên không bị lệch. */
  function peSyncCutUi(){
    pe$('photoCanvas')?.classList.toggle('peCut',!!PE.baseCut);
    const r=pe$('peBaseBgRestore');if(r)r.disabled=!PE.baseCut;
  }
  async function peApplyBaseBg(mode='auto',strong=false){
    if(!PE.base){alert(T('Hãy mở ảnh trước.'));return false;}
    pe$('peMsg').textContent=T('Đang xoá nền ảnh chính…');
    try{
      const durl=await smartRemoveBg(PE.base,mode,strong);
      PE.baseCut=await peLoadImageUrl(durl);
      peSyncCutUi();peRender();
      pe$('peMsg').textContent=T('Đã xoá nền ảnh chính — bấm “Lưu PNG” để lưu ảnh nền trong suốt.');
      return true;
    }catch(e){console.error(e);alert(T('Không xoá được nền của ảnh này.'));pe$('peMsg').textContent=T('Không xoá được nền của ảnh này.');return false;}
  }
  function peRestoreBaseBg(){
    if(!PE.baseCut)return;PE.baseCut=null;peSyncCutUi();peRender();
    pe$('peMsg').textContent=T('Đã khôi phục nền ảnh chính.');
  }
  async function peSaveCut(){
    if(!PE.base){alert(T('Hãy mở ảnh trước.'));return;}
    if(!PE.baseCut&&!(await peApplyBaseBg('auto',false)))return;
    await peSave('png');
  }
  async function peSaveLayer(){
    const a=peCurrentLayer();if(!a||!a.img){alert(T('Hãy chọn một ảnh con trước.'));return;}
    try{
      const cv=window.easyRotatedImageCanvas(a.img,a.w,a.h,a.rot);
      const blob=await new Promise(r=>cv.toBlob(r,'image/png'));cv.width=cv.height=1;
      if(!blob)throw new Error('png');
      const stem=window.easySafeStem((a._srcFile&&a._srcFile.name)||(PE.baseFile&&PE.baseFile.name),'anh');
      download(new Uint8Array(await blob.arrayBuffer()),stem+(a._processed?'_anhcon_xoanen':'_anhcon')+'.png','image/png');
      pe$('peMsg').textContent=T('Đã lưu ảnh con (PNG).');
    }catch(e){console.error(e);alert(T('Không lưu được ảnh này.'));}
  }
  async function peInsertPdf(){
    if(!pdfDoc){alert(T('Hãy mở PDF trước rồi dùng “Chèn vào PDF”.'));return;}const cv=peFinalCanvas();if(!cv)return;const blob=await new Promise(r=>cv.toBlob(r,'image/png'));if(!blob)return;
    const f=new File([blob],'photo-edited.png',{type:'image/png'}),im=await peLoadImageFile(f);pendImg=im;pendImgFile=f;setTool('img');peClose();$('annoMsg').textContent=T('Ảnh đã chỉnh xong — chạm hoặc kéo MỘT LẦN trên trang PDF để đặt ảnh.');showNotice(T('Ảnh đã sẵn sàng để chèn vào PDF.'),5000);cv.width=cv.height=1;
  }
  function pePoint(e){const r=pe$('photoCanvas').getBoundingClientRect();return{x:(e.clientX-r.left)*(PE.viewW/r.width)/PE.scale,y:(e.clientY-r.top)*(PE.viewH/r.height)/PE.scale};}
  function peHit(p){for(let i=PE.layers.length-1;i>=0;i--){const a=PE.layers[i],pad=Math.max(12,18/(PE.cssScale||PE.scale||1));if(Math.abs(p.x-(a.x+a.w))<pad&&Math.abs(p.y-(a.y+a.h))<pad)return{i,mode:'resize'};if(p.x>=a.x&&p.x<=a.x+a.w&&p.y>=a.y&&p.y<=a.y+a.h)return{i,mode:'move'};}return null;}
  const pecv=pe$('photoCanvas');
  pecv?.addEventListener('pointerdown',e=>{
    if(!PE.base||PE.mode!=='edit')return;const p=pePoint(e);
    if(PE.tool==='pen'){
      const m=Object.assign({type:'stroke',color:pe$('peDrawColor').value||'#e63329',width:peBrushBaseSize(),pts:[p]},peMarkStyle());PE.marks.push(m);PE.draw=m;
      try{pecv.setPointerCapture(e.pointerId);}catch(_){}e.preventDefault();peRender(false);return;
    }
    if(PE.tool==='arrow'||PE.tool==='ell'||PE.tool==='rect'||PE.tool==='dim'){
      const m=Object.assign({type:PE.tool,color:pe$('peDrawColor').value||'#e63329',width:Math.max(2,peBrushBaseSize()),x1:p.x,y1:p.y,x2:p.x,y2:p.y},peMarkStyle());PE.marks.push(m);PE.draw=m;
      try{pecv.setPointerCapture(e.pointerId);}catch(_){}e.preventDefault();peRender(false);return;
    }
    if(PE.tool==='num'){
      const n=PE.marks.filter(m=>m.type==='num').length+1;PE.marks.push({type:'num',n,color:pe$('peDrawColor').value||'#e63329',size:peTextBaseSize()*1.1,x:p.x,y:p.y,alpha:peMarkStyle().alpha});peRender(false);e.preventDefault();return;
    }
    if(PE.tool==='text'){
      let text=(pe$('peTextValue').value||'').trim();if(!text)text=(prompt(T('Nhập chữ muốn viết lên ảnh:'))||'').trim();if(!text)return;
      PE.marks.push({type:'text',text,color:pe$('peDrawColor').value||'#e63329',size:peTextBaseSize(),x:p.x,y:p.y,alpha:peMarkStyle().alpha});peRender(false);e.preventDefault();return;
    }
    const h=peHit(p);if(!h){PE.sel=-1;peRender();return;}PE.sel=h.i;const a=PE.layers[h.i];PE.drag={mode:h.mode,sx:p.x,sy:p.y,x:a.x,y:a.y,w:a.w,h:a.h,ratio:a.w/a.h};try{pecv.setPointerCapture(e.pointerId);}catch(_){}e.preventDefault();peRender();
  });
  pecv?.addEventListener('pointermove',e=>{
    if(PE.mode!=='edit')return;const p=pePoint(e);
    if((PE.tool==='arrow'||PE.tool==='ell'||PE.tool==='rect'||PE.tool==='dim')&&PE.draw){PE.draw.x2=p.x;PE.draw.y2=p.y;peRender(false);e.preventDefault();return;}
    if(PE.tool==='pen'&&PE.draw){const pts=PE.draw.pts,last=pts[pts.length-1];if(!last||Math.hypot(p.x-last.x,p.y-last.y)>=Math.max(.5,PE.draw.width*.18)){pts.push(p);peRender(false);}e.preventDefault();return;}
    if(PE.tool!=='select'||!PE.drag||PE.sel<0)return;const a=PE.layers[PE.sel],d=PE.drag;if(d.mode==='move'){a.x=d.x+p.x-d.sx;a.y=d.y+p.y-d.sy;}else{a.w=Math.max(24,d.w+p.x-d.sx);a.h=a.w/d.ratio;}peRender();e.preventDefault();
  });
  ['pointerup','pointercancel'].forEach(ev=>pecv?.addEventListener(ev,()=>{const d=PE.draw;if(d&&/^(arrow|ell|rect|dim)$/.test(d.type)){if(Math.hypot(d.x2-d.x1,d.y2-d.y1)<4){PE.marks.splice(PE.marks.indexOf(d),1);peRender(false);}else if(d.type==='dim'&&ev==='pointerup'){const lb=prompt(T('Nhập kích thước (vd: 750 mm):'));if(lb&&lb.trim())d.label=lb.trim();else PE.marks.splice(PE.marks.indexOf(d),1);peRender(false);}}PE.drag=null;PE.draw=null;}));
  [['peArrowTool','arrow'],['peArrowSide','arrow'],['peEllTool','ell'],['peEllSide','ell'],['peNumTool','num'],['peNumSide','num']].forEach(([id,t])=>pe$(id)?.addEventListener('click',()=>peSetTool(t)));
  /* v2.71: bỏ listener trỏ vào #peEditTop — id này không tồn tại; lối vào chỉnh sửa là nút nổi #peFloatEdit. */
  pe$('peFloatEdit')?.addEventListener('click',e=>{if(pe$('peFloatEdit').dataset.dragged==='1'){pe$('peFloatEdit').dataset.dragged='0';return;}e.preventDefault();peSetMode('edit');peSetTool('select');});
  pe$('peToneOriginal')?.addEventListener('click',e=>{e.stopPropagation();peSetViewerTone('original');});
  pe$('peToneNatural')?.addEventListener('click',e=>{e.stopPropagation();peSetViewerTone('natural');});
  pe$('pePen')?.addEventListener('click',()=>peSetTool('pen'));pe$('pePenSide')?.addEventListener('click',()=>peSetTool('pen'));
  pe$('peTextTool')?.addEventListener('click',()=>peSetTool('text'));pe$('peTextSide')?.addEventListener('click',()=>peSetTool('text'));
  pe$('peSelectTool')?.addEventListener('click',()=>peSetTool('select'));pe$('peSelectSide')?.addEventListener('click',()=>peSetTool('select'));
  pe$('peUndoMark')?.addEventListener('click',()=>{if(!PE.marks.length)return;PE.marks.pop();peRender(false);if(pe$('peMsg'))pe$('peMsg').textContent=T('Đã hoàn tác nét vẽ/chữ gần nhất.');});
  pe$('pePenSize')?.addEventListener('input',()=>{pe$('pePenSizeVal').textContent=pe$('pePenSize').value;});
  pe$('peTextSize')?.addEventListener('input',()=>{pe$('peTextSizeVal').textContent=pe$('peTextSize').value;});
  [['peBrightness','peBrightnessVal',''],['peContrast','peContrastVal',''],['peSaturation','peSaturationVal',''],['peHue','peHueVal','°']].forEach(([id,vid,suf])=>pe$(id)?.addEventListener('input',()=>{if(pe$(vid))pe$(vid).textContent=pe$(id).value+suf;peRender(false);}));
  pe$('peColorReset')?.addEventListener('click',()=>{[['peBrightness',0],['peContrast',0],['peSaturation',0],['peHue',0]].forEach(([id,v])=>{if(pe$(id))pe$(id).value=v;});[['peBrightnessVal','0'],['peContrastVal','0'],['peSaturationVal','0'],['peHueVal','0°']].forEach(([id,v])=>{if(pe$(id))pe$(id).textContent=v;});peRender(false);});
  pe$('peOpen')?.addEventListener('click',()=>pe$('peBaseInput').click());pe$('peCamera')?.addEventListener('click',()=>{if(window.easyCamOpen&&window.easyCamOpen())return;pe$('peCameraInput').click();});pe$('peAdd')?.addEventListener('click',()=>{if(!PE.base)return alert(T('Hãy mở ảnh chính trước.'));pe$('peOverlayInput').click();});
  pe$('peBaseInput').onchange=e=>{const fl=[...e.target.files];e.target.value='';
    if(!fl.length)return;
    peTryFullscreen();
    if(fl.length>1){galSet(fl,fl[0]);photoOpenFile(fl[0],{mode:'view',keepList:true});}
    else photoOpenFile(fl[0],{mode:'view'});
  };pe$('peCameraInput').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f){peTryFullscreen();photoOpenFile(f,{mode:'view'});}};pe$('peOverlayInput').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)peAddOverlay(f);};
  pe$('peClose').onclick=peBack;pe$('peSaveJpg').onclick=()=>peSave('jpg');pe$('peSavePng').onclick=()=>peSave('png');pe$('peToPdf').onclick=peInsertPdf;
  pe$('peDel').onclick=()=>{if(PE.sel<0)return;PE.layers.splice(PE.sel,1);PE.sel=Math.min(PE.sel,PE.layers.length-1);peRender();};
  pe$('peSmaller').onclick=()=>{if(PE.sel<0)return;const a=PE.layers[PE.sel],cx=a.x+a.w/2,cy=a.y+a.h/2;a.w*=.9;a.h*=.9;a.x=cx-a.w/2;a.y=cy-a.h/2;peRender();};
  pe$('peLarger').onclick=()=>{if(PE.sel<0)return;const a=PE.layers[PE.sel],cx=a.x+a.w/2,cy=a.y+a.h/2;a.w*=1.1;a.h*=1.1;a.x=cx-a.w/2;a.y=cy-a.h/2;peRender();};
  pe$('peRot').onclick=()=>{if(PE.sel<0)return;PE.layers[PE.sel].rot=((PE.layers[PE.sel].rot||0)+15)%360;peRender();};
  pe$('peBg').onclick=()=>peApplyLayerBg('auto',false);
  pe$('peBgStrong').onclick=()=>peApplyLayerBg('auto',true);
  pe$('peBgInk').onclick=()=>peApplyLayerBg('ink',false);
  pe$('peBgRestore').onclick=peRestoreLayerBg;
  pe$('peLayerSave').onclick=peSaveLayer;
  pe$('peBaseBg').onclick=()=>peApplyBaseBg('auto',false);
  pe$('peBaseBgStrong').onclick=()=>peApplyBaseBg('auto',true);
  pe$('peBaseBgInk').onclick=()=>peApplyBaseBg('ink',false);
  pe$('peBaseBgRestore').onclick=peRestoreBaseBg;
  pe$('peBaseRegion').onclick=async()=>{
    if(!PE.base){alert(T('Hãy mở ảnh trước.'));return;}
    try{
      const durl=await easyRegionEditor(PE.base,PE.baseCut||null);if(!durl)return;
      PE.baseCut=await peLoadImageUrl(durl);peSyncCutUi();peRender();
      pe$('peMsg').textContent=T('Đã áp dụng vùng xoá / giữ — bấm “Lưu PNG” để lưu ảnh nền trong suốt.');
    }catch(e){console.error(e);alert(T('Không áp dụng được vùng chọn.'));}
  };
  pe$('peSaveCut').onclick=peSaveCut;
  pe$('peDateExif').onclick=()=>{const d=peParseExifDate(PE.meta.dateRaw)||(PE.baseFile?new Date(PE.baseFile.lastModified||Date.now()):null);if(d)pe$('peDate').value=peDateLocal(d);peRender();};
  pe$('peDateNow').onclick=()=>{pe$('peDate').value=peDateLocal(new Date());peRender();};
  pe$('peLocExif').onclick=()=>{if(Number.isFinite(PE.meta.lat)&&Number.isFinite(PE.meta.lon)){pe$('peLoc').value=PE.meta.lat.toFixed(6)+', '+PE.meta.lon.toFixed(6);pe$('peLocOn').checked=true;PE.geoAttribution='';pe$('peGpsMeta').textContent=T('Đang dùng GPS từ EXIF.');peRender();}else alert(T('Ảnh không có GPS trong EXIF.'));};
  pe$('peGeoBtn')?.addEventListener('click',()=>peResolveExifLocation(false));
  pe$('peLocPreset')?.addEventListener('change',e=>{const v=String(e.target.value||'').trim();if(!v)return;pe$('peLoc').value=v;pe$('peLocOn').checked=true;PE.geoAttribution='';peRender();});
  pe$('peLocNow').onclick=()=>{
    if(!navigator.geolocation)return alert(T('Thiết bị/trình duyệt không hỗ trợ GPS.'));
    if(!LS.get('easypdf_livegps_ack','')){
      const ok=confirm(T('EasyPDF chỉ đọc vị trí hiện tại cho lần đóng dấu này và không gửi dữ liệu ra khỏi thiết bị. Tiếp tục xin quyền vị trí?'));if(!ok)return;
      LS.set('easypdf_livegps_ack','1');
    }
    pe$('peGpsMeta').textContent=T('Đang xin quyền vị trí…');
    navigator.geolocation.getCurrentPosition(pos=>{const c=pos.coords;pe$('peLoc').value=c.latitude.toFixed(6)+', '+c.longitude.toFixed(6);pe$('peLocOn').checked=true;PE.geoAttribution='';pe$('peGpsMeta').textContent=T('GPS hiện tại · độ chính xác khoảng # m.').replace('#',Math.round(c.accuracy||0));peRender();},err=>{pe$('peGpsMeta').textContent=T('Không lấy được GPS: ')+(err.message||err);},{enableHighAccuracy:true,timeout:12000,maximumAge:60000});
  };
  if(pe$('peTmLabel'))pe$('peTmLabel').value=LS.get('pe_tm_label','DDC - NS');
  if(pe$('peTmFoot'))pe$('peTmFoot').value=LS.get('pe_tm_foot',T('Thông tin ảnh · EasyPDF'));
  if(pe$('peTmColor'))pe$('peTmColor').value=LS.get('pe_tm_color','#1f97d6');
  if(pe$('peTmOn'))pe$('peTmOn').checked=LS.get('pe_tm_on','0')==='1';
  if(pe$('peTmView'))pe$('peTmView').checked=LS.get('pe_tm_view','1')!=='0';
  if(pe$('peGeoOn'))pe$('peGeoOn').checked=LS.get('pe_geo_auto','0')==='1';
  pe$('peTmLabel')?.addEventListener('input',e=>LS.set('pe_tm_label',e.target.value));
  pe$('peTmFoot')?.addEventListener('input',e=>LS.set('pe_tm_foot',e.target.value));
  pe$('peTmColor')?.addEventListener('input',e=>LS.set('pe_tm_color',e.target.value));
  pe$('peTmOn')?.addEventListener('change',e=>{if(!PE.camStamped)LS.set('pe_tm_on',e.target.checked?'1':'0');});
  pe$('peTmView')?.addEventListener('change',e=>LS.set('pe_tm_view',e.target.checked?'1':'0'));
  pe$('peLoc')?.addEventListener('input',e=>{if(e.isTrusted)PE.geoAttribution='';});
  pe$('peGeoOn')?.addEventListener('change',e=>{
    if(e.target.checked&&!LS.get('pe_geo_ack_v250','')){const ok=confirm(T('Tra tên địa điểm có thể gửi tọa độ GPS ra khỏi thiết bị tới dịch vụ geocode do bản Android cấu hình. Chỉ bật nếu bạn đồng ý.'));if(!ok){e.target.checked=false;return;}LS.set('pe_geo_ack_v250','1');}
    LS.set('pe_geo_auto',e.target.checked?'1':'0');if(e.target.checked&&PE.base&&Number.isFinite(PE.meta.lat)&&Number.isFinite(PE.meta.lon))peResolveExifLocation(true);
  });
  ['peDateOn','peLocOn','peDate','peLoc','peDatePos','peLocPos','peNotePos','peStampFont','peStampWeight','peStampSize','peStampBg','peStampColor','peStampBgColor','peStampShadow','peNote','peTmOn','peTmView','peTmLabel','peTmFoot','peTmColor'].forEach(id=>pe$(id)?.addEventListener('input',peRender));
  /* v2.39: Quick Edit Ball cho Photo Viewer — chạm để Edit, kéo để đổi vị trí và tự hít mép. */
  const PE_FLOAT_POS='easypdf_photo_floatpos_v239';
  function peFloatBounds(){const b=pe$('peFloatEdit'),sz=(b&&b.offsetWidth)||56,edge=10;return{sz,edge,minY:Math.max(edge,56),maxY:Math.max(56,innerHeight-sz-edge)};}
  function peClampFloat(save=false){const b=pe$('peFloatEdit');if(!b)return;const q=peFloatBounds(),r=b.getBoundingClientRect(),y=Math.max(q.minY,Math.min(q.maxY,Number.isFinite(r.top)?r.top:q.minY+90)),side=(r.left+r.width/2<innerWidth/2)?'l':'r';b.style.top=Math.round(y)+'px';b.style[side==='l'?'left':'right']=q.edge+'px';b.style[side==='l'?'right':'left']='auto';if(save)LS.set(PE_FLOAT_POS,JSON.stringify({t:Math.round(y),side}));}
  (function(){const b=pe$('peFloatEdit');if(!b)return;let st=null,idle=0;const wake=()=>{b.classList.remove('idle');clearTimeout(idle);idle=setTimeout(()=>b.classList.add('idle'),2200);};
    try{const p=LS.json(PE_FLOAT_POS,null);if(p){b.style.top=(Number(p.t)||140)+'px';b.style[p.side==='l'?'left':'right']='10px';b.style[p.side==='l'?'right':'left']='auto';}}catch(_){}
    b.addEventListener('pointerdown',e=>{if(e.button!=null&&e.button!==0)return;e.preventDefault();e.stopPropagation();wake();try{b.setPointerCapture(e.pointerId);}catch(_){}const r=b.getBoundingClientRect();st={x:e.clientX,y:e.clientY,l:r.left,t:r.top,moved:false};b.dataset.dragged='0';b.style.transition='none';});
    b.addEventListener('pointermove',e=>{if(!st)return;const dx=e.clientX-st.x,dy=e.clientY-st.y;if(Math.hypot(dx,dy)>7)st.moved=true;if(!st.moved)return;const q=peFloatBounds();b.style.left=Math.max(q.edge,Math.min(innerWidth-q.sz-q.edge,st.l+dx))+'px';b.style.right='auto';b.style.top=Math.max(q.minY,Math.min(q.maxY,st.t+dy))+'px';e.preventDefault();});
    b.addEventListener('pointerup',e=>{if(!st)return;const moved=st.moved;st=null;b.style.transition='left .18s ease,right .18s ease,top .18s ease,opacity .22s ease,transform .18s ease';peClampFloat(true);if(moved){b.dataset.dragged='1';e.preventDefault();e.stopPropagation();setTimeout(()=>{b.dataset.dragged='0';},80);}wake();});
    b.addEventListener('pointercancel',()=>{st=null;peClampFloat(true);wake();});wake();
  })();
  pe$('photoModal')?.addEventListener('click',e=>{if(e.target===pe$('photoModal'))peClose();});
  window.addEventListener('resize',()=>{if(pe$('photoModal')?.style.display==='flex')setTimeout(()=>{peResizePreview();peApplyViewTransform();peClampFloat(false);},30);});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&pe$('photoModal')?.style.display==='flex'){e.preventDefault();peBack();}},true);