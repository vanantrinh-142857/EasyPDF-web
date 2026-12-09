

  /* ===== Xử lý ảnh khi gộp ===== */
  // Đọc EXIF Orientation của JPEG (1 = bình thường). Ảnh chụp điện thoại thường có tag xoay.
  function jpegOrientation(bytes){
    try{
      const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
      if(v.getUint16(0)!==0xFFD8)return 1;
      let off=2;
      while(off+4<=v.byteLength){
        const marker=v.getUint16(off);const len=v.getUint16(off+2);
        if(marker===0xFFE1&&off+10<=v.byteLength&&v.getUint32(off+4)===0x45786966){ // "Exif"
          const tiff=off+10;const little=v.getUint16(tiff)===0x4949;
          const g16=o=>v.getUint16(o,little),g32=o=>v.getUint32(o,little);
          const ifd=tiff+g32(tiff+4);const n=g16(ifd);
          for(let i=0;i<n;i++){const en=ifd+2+i*12;if(g16(en)===0x0112)return g16(en+8)||1;}
          return 1;
        }
        if((marker&0xFF00)!==0xFF00)break;
        off+=2+len;
      }
    }catch(_){}
    return 1;
  }

  /* ===== TIFF (UTIF.js nhúng sẵn, đã vá) ===== */
  function isTiffBytes(b){return b.length>4&&((b[0]===0x49&&b[1]===0x49&&b[2]===0x2A&&b[3]===0)||(b[0]===0x4D&&b[1]===0x4D&&b[2]===0&&b[3]===0x2A));}
  function tiffBuf(bytes){return bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength);}
  function tiffPageToCanvas(src,pageIndex){
    const ab=tiffBuf(src.bytes);
    const ifds=UTIF.decode(ab);
    const f=ifds[pageIndex]||ifds[0];
    UTIF.decodeImage(ab,f,ifds);
    const rgba=UTIF.toRGBA8(f);
    const w=f.width,h=f.height;
    if(!w||!h)throw new Error('TIFF không hợp lệ (kích thước 0).');
    const tmp=document.createElement('canvas');tmp.width=w;tmp.height=h;
    tmp.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(rgba.buffer,rgba.byteOffset,w*h*4),w,h),0,0);
    const cv=document.createElement('canvas');cv.width=w;cv.height=h;
    const ctx=cv.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);ctx.drawImage(tmp,0,0); // ép nền trắng
    return cv;
  }
  async function canvasToPngBytes(cv){
    const blob=await new Promise(r=>cv.toBlob(r,'image/png'));
    if(!blob)throw new Error('Ảnh quá lớn, trình duyệt không xử lý được canvas.');
    return new Uint8Array(await blob.arrayBuffer());
  }

  // Giải mã ảnh (kể cả WEBP/GIF/BMP, HEIC nếu trình duyệt hỗ trợ) → PNG bytes, tự xoay đúng chiều theo EXIF
  async function imgToPngBytes(src){
    let w,h,draw;
    try{
      const bmp=await createImageBitmap(new Blob([src.bytes],{type:src.mime||'application/octet-stream'}),{imageOrientation:'from-image'});
      w=bmp.width;h=bmp.height;draw=ctx=>ctx.drawImage(bmp,0,0);
    }catch(_){
      const im=await new Promise((res,rej)=>{const x=new Image();x.onload=()=>res(x);
        x.onerror=()=>rej(new Error('Trình duyệt không giải mã được định dạng ảnh này (vd: HEIC trên Chrome/Edge). Hãy đổi sang JPG/PNG trước.'));
        x.src=src.imgUrl;});
      w=im.naturalWidth;h=im.naturalHeight;draw=ctx=>ctx.drawImage(im,0,0);
    }
    if(!w||!h)throw new Error('Ảnh không hợp lệ (kích thước 0).');
    const cv=document.createElement('canvas');cv.width=w;cv.height=h;draw(cv.getContext('2d'));
    const blob=await new Promise(r=>cv.toBlob(r,'image/png'));
    if(!blob)throw new Error('Ảnh quá lớn, trình duyệt không xử lý được canvas.');
    return new Uint8Array(await blob.arrayBuffer());
  }

  // Nhúng ảnh vào PDF, có phương án dự phòng: nếu nhúng trực tiếp lỗi (sai đuôi file,
  // JPEG CMYK/định dạng lạ...) thì giải mã lại bằng canvas rồi nhúng PNG.
  async function embedImage(out,src,pageIndex){
    if(src.imgType==='tiff')return await out.embedPng(await canvasToPngBytes(tiffPageToCanvas(src,Math.max(0,pageIndex))));
    try{
      if(src.imgType==='png')return await out.embedPng(src.bytes);
      if(src.imgType==='jpg'){const o=jpegOrientation(src.bytes);if(o===1)return await out.embedJpg(src.bytes);
        if(o===3||o===6||o===8){const im=await out.embedJpg(src.bytes);im._epRot=o===6?-90:(o===8?90:180);return im;}}   /* v3.27 */
    }catch(e){console.warn('Nhúng trực tiếp thất bại, chuyển sang giải mã lại:',src.name,e);}
    if(src.imgType!=='png'&&window.easyImgToJpgBytes){try{return await out.embedJpg(await window.easyImgToJpgBytes(src));}catch(e){console.warn('JPEG lỗi, dùng PNG:',e);}}   /* v3.27 */
    if(src.imgType!=='png'&&window.easyImgToJpgBytes){try{return await out.embedJpg(await window.easyImgToJpgBytes(src));}catch(e){console.warn('JPEG lỗi, dùng PNG:',e);}}   /* v3.27 */
    if(src.imgType!=='png'&&window.easyImgToJpgBytes){try{return await out.embedJpg(await window.easyImgToJpgBytes(src));}catch(e){console.warn('JPEG lỗi, dùng PNG:',e);}}   /* v3.27 */
    if(src.imgType!=='png'&&window.easyImgToJpgBytes){try{return await out.embedJpg(await window.easyImgToJpgBytes(src));}catch(e){console.warn('JPEG lỗi, dùng PNG:',e);}}   /* v3.27 */
    return await out.embedPng(await imgToPngBytes(src));
  }

  const IMG_PAGE_MAX=842; // pt — cạnh dài tối đa của trang ảnh (bằng cạnh dài khổ A4)
  $('btnMergeAll').onclick=async()=>{
    if(!mpages.length)return;busy($('btnMergeAll'),true,'Đang gộp...');
    const errs=[];let ok=0;
    try{
      const out=await PDFLib.PDFDocument.create();
      /* Chép MỘT LẦN mọi trang cần dùng của mỗi PDF nguồn: copyPages gọi từng trang sẽ chép lại font/ảnh dùng chung cho mỗi trang → file gộp phình to. */
      const pre=new Map();
      {const need=new Map();
       for(const pg of mpages){const s0=sources[pg.srcId];if(s0&&s0.type==='pdf'&&s0.libDoc){if(!need.has(pg.srcId))need.set(pg.srcId,new Set());need.get(pg.srcId).add(pg.pageIndex);}}
       for(const [sid,set] of need){
         const idx=[...set];
         try{const cp=await out.copyPages(sources[sid].libDoc,idx);idx.forEach((pi,k)=>pre.set(sid+':'+pi,cp[k]));}
         catch(e0){console.warn('Chép hàng loạt lỗi, sẽ chép từng trang:',sources[sid].name,e0);}
       }}
      for(const pg of mpages){
        const src=sources[pg.srcId];
        try{
          if(src.type==='pdf'){
            let ok2=false;
            if(src.libDoc){
              try{
                const pk=pg.srcId+':'+pg.pageIndex,cached=pre.get(pk);
                if(cached){pre.delete(pk);out.addPage(cached);}   /* trang trùng lặp: lần sau chép riêng */
                else{const[copied]=await out.copyPages(src.libDoc,[pg.pageIndex]);out.addPage(copied);}
                ok2=true;}
              catch(e2){console.warn('Copy lỗi, chuyển dạng ảnh:',src.name,e2);}
            }
            if(!ok2)await rasterPdfPage(out,src.pjsDoc,pg.pageIndex);
          }else{
            const img=await embedImage(out,src,pg.pageIndex);
            easyImgPage(out,img,IMG_PAGE_MAX);   /* v3.27: JPEG có thẻ xoay → xoay trong trang */
          }
          ok++;
        }catch(e){
          console.error(e);
          errs.push(`• ${src.name}${(src.type==='pdf'||src.imgType==='tiff')?' (trang '+(pg.pageIndex+1)+')':''}: ${e.message||e}`);
        }
      }
      if(!ok)throw new Error('Không gộp được trang nào.\n'+errs.join('\n'));
      /* v3.33: thiếu trang → HỎI trước khi xuất (trước đây tải file xong mới báo); bản thiếu được đặt tên có _THIEU */
      const goOn=!errs.length||confirm(T('Không thể gộp đầy đủ tài liệu.')+'\n'+T('Thành công')+': '+ok+' · '+T('Trang lỗi')+': '+errs.length+'\n'+errs.slice(0,10).join('\n')+(errs.length>10?'\n…':'')+'\n\n'+T('OK = vẫn xuất bản THIẾU trang · Hủy = không xuất'));
      if(!goOn){$('mergeMsg').textContent=T('Đã hủy xuất — chưa gộp được trang lỗi.');}
      else{
        download(await out.save(),errs.length?`PDF_da_gop_${ok}trang_THIEU_${errs.length}.pdf`:`PDF_da_gop_${ok}trang.pdf`);
        $('mergeMsg').textContent=errs.length?T('Đã gộp # trang, bỏ qua $ trang lỗi.').replace('#',ok).replace('$',errs.length):T('Đã gộp # trang.').replace('#',ok);
      }
    }catch(e){console.error(e);alert(T('Lỗi khi gộp: ')+(e.message||e));}
    busy($('btnMergeAll'),false);
    $('btnMergeAll').disabled=mpages.length<1;
  };

  /* ========== Tab & đóng ========== */
  function showTab(t){
    document.body.dataset.mobileTab=t;
    ['View','Split','Merge'].forEach(x=>$('tab'+x).classList.toggle('active',t===x.toLowerCase()));
    $('annoBar').style.display=(t==='view'&&pdfDoc)?'flex':'none';if(window.syncFloatUI)syncFloatUI();if(!(t==='view'&&pdfDoc)){const cb=$('commentBar');if(cb)cb.classList.remove('open');try{window.setPdfQuickEditActive?.(false);}catch(_){}}
    $('dropzone').style.display=(t!=='merge'&&!pdfDoc&&!officeOpen)?'flex':'none';
    $('viewWrap').style.display=(t==='view'&&pdfDoc)?'flex':'none';
    $('officeView').style.display=(t==='view'&&officeOpen&&!pdfDoc)?'flex':'none';
    $('splitWrap').style.display=(t==='split'&&pdfDoc)?'flex':'none';
    $('mergeWrap').style.display=(t==='merge')?'flex':'none';
    if(t==='merge')renderMerge();
    if(window.relayoutBar)setTimeout(relayoutBar,0);
    if(window.syncMobileUI)setTimeout(()=>syncMobileUI(t),0);
  }
  $('tabView').onclick=()=>showTab('view');
  $('tabSplit').onclick=()=>showTab('split');
  $('tabMerge').onclick=()=>showTab('merge');
  $('tabCompress').onclick=()=>{if(window.easyCompress)easyCompress.open();};   /* v3.26: Nén PDF & ảnh (cùng nhóm Gộp / Tách) */
  async function closeFile(force){
    if(easyBlockedBySave())return false;
    try{easyRcFlush();}catch(_){}   /* v2.91 */
    if(typeof closeHLNote==='function')closeHLNote();
    /* v2.76: flushAutosave() trả về kết quả thật. Nếu phiên không ghi được (storage bị chặn
       hoặc đầy) thì đóng tài liệu = mất trắng thay đổi -> phải hỏi người dùng trước. */
    const flushed=await flushAutosave();
    if(!flushed&&sessionDirty&&!force){
      if(!confirm(T('Không tự lưu được phiên làm việc (bộ nhớ trình duyệt không khả dụng hoặc đã đầy).\n\nNếu đóng bây giờ, mọi thay đổi chưa lưu sẽ MẤT.\n\nOK = vẫn đóng và bỏ thay đổi.\nHuỷ = quay lại để bấm "Lưu PDF".'))){
        cancelAutosave();return false;
      }
    }
    cancelAutosave();
    if(observer)observer.disconnect();if(tObs)tObs.disconnect();if(pObs)pObs.disconnect();
    document.querySelectorAll('.vpage').forEach(releasePageBox);
    const old=pdfDoc;pdfDoc=null;
    if(old)try{await old.destroy();}catch(e){console.warn('PDF destroy:',e);}
    if(srcRef&&srcRef.kind==='url'&&/^blob:/i.test(srcRef.url||''))try{URL.revokeObjectURL(srcRef.url);}catch(_){}
    fileHandle=null;srcRef=null;originalBytes=null;docFingerprint='';numPages=0;selected.clear();vpages=[];vSel.clear();vAnchor=-1;sessionBaked=false;docFinish=newDocFinish();
    textCache={};undoStack.length=0;redoStack.length=0;pdfStructureDirty=false;workingPdfDirty=false;sessionDirty=false;docHasDigitalSignatures=false;docHasInteractiveForms=false;docWasEncrypted=false;docSpecialFeatures={attachments:false,pageLabels:false,namedDestinations:false,existingAnnotations:false};pdfFormValues.clear();signatureSaveWarned=false;lastWorkingPdfKey=null;updateHistoryButtons();syncDirtyUI();try{window.setPdfQuickEditActive?.(false);}catch(_){}
    $('grid').innerHTML='';$('totalCount').textContent='0';$('selCount').textContent='0';$('thumbbar').innerHTML='';$('pageArea').innerHTML='';$('msg').textContent='';$('vSelCount').textContent='0';$('btnClose').disabled=true;$('fileInput').value='';syncDocClass();showTab('view');
    pdfDocId++;pdfRevision=0;saveTx=null;
    easyOnClose();   /* v2.90 */
    return true;
  }
  $('btnClose').onclick=()=>{closeFile();};


  /* Định tuyến chung: PDF -> trình xem PDF, Word/Excel -> khung mới, ảnh -> trình xem ảnh có nút Chỉnh sửa */
  /* Bản rút gọn: Word/Excel/PowerPoint đã gỡ. Giữ vài khai báo rỗng để mã dùng chung (đóng tài liệu, nút Back) không tham chiếu đứt. */
  let officeOpen=false,ofDirty=false;
  function isOffice(){return false;}
  function closeOffice(){return true;}
  function refreshOfficeDirty(){}
  function commitActiveOfficeEdit(){return true;}
  function ofSave(){}
  /* Định tuyến mở file (bản rút gọn: PDF; mô hình 3D và bản vẽ CAD đi qua easyIfcRoute) */
  async function openAny(f,opts={}){
    if(!f)return false;
    if(easyBlockedBySave())return false;
    if(window.easyIfcRoute){const ifcR=await window.easyIfcRoute(f);if(ifcR!==null)return ifcR;}
    if(window.__easyHomeAction&&!isPdf(f))window.__easyHomeAction='';
    if(isPdf(f)){
      const candidateHandle=Object.prototype.hasOwnProperty.call(opts,'candidateHandle')?opts.candidateHandle:null;
      return await loadFile(f,{candidateHandle});
    }
    alert(T('Định dạng tệp này chưa được EasyPDF hỗ trợ.'));return false;
  }
  window.openAny=openAny;

  /* ================= EasyPDF v2.48 — unified Android incoming/default-file router =================
     Một descriptor duy nhất cho ACTION_VIEW / pendingOpen / legacy __OPENFILE / reopen.
     PDF URL dùng __url để tái sử dụng Range loader sẵn có; Office/ảnh nhỏ mới materialize thành Blob. */
  /* v2.92: trên Android, ô "Mở file" KHÔNG đặt accept. Hệ thống không nhận MIME của .ifc/.ifczip nên bộ chọn làm mờ/ẩn tệp IFC
     (phải bấm "Tất cả tệp" mới thấy) — trình xem IFC đã bỏ accept vì lý do này. Loại tệp được kiểm tra sau khi chọn (openAny báo chưa hỗ trợ nếu sai). */
  (function(){try{
    const fi=document.getElementById('fileInput');
    /* v2.95: iPhone/iPad (Safari) cũng không nhận đuôi .ifc/.ifczip trong accept → hộp chọn tệp làm mờ tệp IFC tải từ Zalo; iPadOS giả danh Mac nên dò thêm cảm ứng */
    const ua=navigator.userAgent||'',ios=/iPhone|iPad|iPod/i.test(ua)||(navigator.platform==='MacIntel'&&(navigator.maxTouchPoints||0)>1);
    if(fi&&(/Android/i.test(ua)||ios||window.AndroidSaver||window.AndroidRecent))fi.removeAttribute('accept');
  }catch(_){}})();
  const EASY_INLINE_MAX=32*1024*1024;
  let __easyLastOpenKey='',__easyLastOpenAt=0;
  function easyMimeFromName(name,mime=''){
    if(mime&&mime!=='application/octet-stream'&&mime!=='*/*')return mime;
    const n=String(name||'').toLowerCase();
    if(/\.pdf$/.test(n))return 'application/pdf';
    if(/\.doc$/.test(n))return 'application/msword';
    if(/\.docx$/.test(n))return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    if(/\.(xls|xlt|xlw)$/.test(n))return 'application/vnd.ms-excel';
    if(/\.xlsx$/.test(n))return 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
    if(/\.xlsm$/.test(n))return 'application/vnd.ms-excel.sheet.macroEnabled.12';
    if(/\.xlsb$/.test(n))return 'application/vnd.ms-excel.sheet.binary.macroEnabled.12';
    if(/\.csv$/.test(n))return 'text/csv';
    if(/\.ppt$/.test(n))return 'application/vnd.ms-powerpoint';
    if(/\.pptx$/.test(n))return 'application/vnd.openxmlformats-officedocument.presentationml.presentation';
    if(/\.jpe?g$|\.jpe$|\.jfif$/.test(n))return 'image/jpeg';
    if(/\.png$/.test(n))return 'image/png';if(/\.webp$/.test(n))return 'image/webp';
    if(/\.gif$/.test(n))return 'image/gif';if(/\.bmp$/.test(n))return 'image/bmp';
    if(/\.avif$/.test(n))return 'image/avif';if(/\.svg$/.test(n))return 'image/svg+xml';
    if(/\.tiff?$/.test(n))return 'image/tiff';if(/\.heic$/.test(n))return 'image/heic';
    if(/\.heif$/.test(n))return 'image/heif';if(/\.ico$/.test(n))return 'image/x-icon';
    return mime||'application/octet-stream';
  }
  function easyFileFromBlob(blob,name,mime,lastModified){
    const type=easyMimeFromName(name,mime||blob?.type||'');
    try{return new File([blob],name||'document',{type,lastModified:+lastModified||Date.now()});}
    catch(_){const b=new Blob([blob],{type});try{Object.defineProperty(b,'name',{value:name||'document'});Object.defineProperty(b,'lastModified',{value:+lastModified||Date.now()});}catch(_){}return b;}
  }
  function easySafeIncomingUrl(raw){
    if(!raw)throw new Error(T('Thiếu URL file đến từ Android.'));
    let s=String(raw).trim();
    /* v2.52: khi WebView đang chạy từ file://, URL native dạng /incoming.bin hoặc
       /lastfile.bin trước đây bị new URL() biến thành file:///... nên fetch luôn thất bại.
       Các endpoint nội bộ được chuẩn hóa về host ảo mà WebViewClient chặn/phục vụ. */
    const nativeRoute=/^\/(?:incoming|lastfile|openfile)\.bin(?:[?#].*)?$/i.test(s);
    const opaque=(location.protocol==='file:'||location.origin==='null');
    if(nativeRoute&&opaque)s='https://easypdf.local'+s;
    if(/^content:/i.test(s))throw new Error(T('Android phải ánh xạ content:// thành URL nội bộ https://easypdf.local/incoming.bin trước khi gọi EasyPDF.'));
    const u=new URL(s,location.href);
    const same=(u.origin===location.origin)||(u.origin==='null'&&location.origin==='null');
    const nativeLocal=(u.hostname==='easypdf.local'&&(u.protocol==='https:'||u.protocol==='http:'));
    if(!same&&!nativeLocal)throw new Error(T('URL file không cùng nguồn với EasyPDF.'));
    return u.href;
  }
  function easyIncomingDescriptor(payload){
    if(!payload)return null;
    if(typeof payload==='string'){try{payload=JSON.parse(payload);}catch(_){payload={url:payload};}}
    if(payload.action&&payload.action!=='open'&&payload.type!=='easypdf-open')return null;
    const name=payload.name||payload.fileName||'document';
    const mime=easyMimeFromName(name,payload.mime||payload.mimeType||payload.contentType||'');
    return {url:payload.url||payload.localUrl||payload.contentUrl||payload.href||'',base64:payload.base64||payload.dataBase64||payload.b64||'',name,mime,size:+payload.size||0,lastModified:+payload.lastModified||Date.now()};
  }
  async function easyHeadSize(url){
    try{const h=await fetch(url,{method:'HEAD',cache:'no-store'});return +(h.headers.get('Content-Length')||0);}catch(_){return 0;}
  }
  function easyRangeFile(url,name,mime,size,lastModified){
    return {name,type:easyMimeFromName(name,mime),size:+size||0,lastModified:+lastModified||Date.now(),__url:url,
      slice:(a,b)=>fetch(url,{headers:{Range:`bytes=${a}-${Math.max(a,b-1)}`},cache:'no-store'}).then(r=>{if(r.status!==206)throw new Error('Range unsupported: HTTP '+r.status);return r.blob();}),
      arrayBuffer:async()=>{const r=await fetch(url,{cache:'no-store'});if(!r.ok)throw new Error('HTTP '+r.status);return r.arrayBuffer();}};
  }
  async function easyOpenIncomingFromUrl(url,name='document',mime='',lastModified=0,size=0){
    url=easySafeIncomingUrl(url);
    const type=easyMimeFromName(name,mime),isPDF=type==='application/pdf'||/\.pdf$/i.test(name||'');
    showNotice(T('Đang mở file từ điện thoại…'),0);
    try{
      size=+size||await easyHeadSize(url);
      if(isPDF){
        const f=easyRangeFile(url,name,type,size,lastModified);
        hideNotice();return openAny(f); // loadFile() nhận __url và giữ Range/streaming
      }
      if(easyIfcStreamName(name)&&easyIfcStreamOK()){   /* v2.90: IFC đọc theo khúc trong trình xem */
        const f=easyRangeFile(url,name,type,size,lastModified);
        hideNotice();return openAny(f);
      }
      const r=await fetch(url,{cache:'no-store'});if(!r.ok)throw new Error('HTTP '+r.status);
      const blob=await r.blob(),f=easyFileFromBlob(blob,name,type||blob.type,lastModified);
      hideNotice();return openAny(f);
    }catch(e){hideNotice();console.error('Android incoming URL:',e);alert(T('Không mở được file từ Android: ')+(e.message||e));throw e;}
  }
  async function easyOpenIncomingBase64(data,name='document',mime=''){
    try{
      let raw=String(data||''),mt=mime||'';const m=raw.match(/^data:([^;,]+)?;base64,(.*)$/s);if(m){mt=mt||m[1]||'';raw=m[2];}
      const bin=atob(raw),CH=1024*1024,parts=[];for(let i=0;i<bin.length;i+=CH){const q=bin.slice(i,i+CH),u=new Uint8Array(q.length);for(let j=0;j<q.length;j++)u[j]=q.charCodeAt(j);parts.push(u);}
      return openAny(easyFileFromBlob(new Blob(parts,{type:easyMimeFromName(name,mt)}),name,mt));
    }catch(e){console.error('Android incoming base64:',e);alert(T('Không mở được file từ Android: ')+(e.message||e));throw e;}
  }
  async function openIncomingDescriptor(desc){
    if(!desc)return false;
    if(easySaving){easyIncomingDuringSave=desc;showNotice(T('Đang lưu tài liệu — tệp mới sẽ được mở ngay sau khi lưu xong.'),3000);return false;}
    window.__easyIncomingConsumed=true;
    const key=(desc.url||('b64:'+String(desc.base64||'').length))+'|'+desc.name+'|'+(desc.size||0);
    const now=Date.now();
    if(key===__easyLastOpenKey&&now-__easyLastOpenAt<1800)return false;
    __easyLastOpenKey=key;__easyLastOpenAt=now;
    if(desc.base64)return easyOpenIncomingBase64(desc.base64,desc.name,desc.mime);
    if(desc.url)return easyOpenIncomingFromUrl(desc.url,desc.name,desc.mime,desc.lastModified,desc.size);
    return false;
  }
  async function easyOpenIncoming(payload){return openIncomingDescriptor(easyIncomingDescriptor(payload));}
  window.easyMimeFromName=easyMimeFromName;
  window.easyIncomingDescriptor=easyIncomingDescriptor;
  window.openIncomingDescriptor=openIncomingDescriptor;
  window.easyOpenIncoming=easyOpenIncoming;
  window.easyOpenIncomingFromUrl=easyOpenIncomingFromUrl;
  window.easyOpenIncomingBase64=easyOpenIncomingBase64;

  Object.assign(I18N,{
    'Android phải ánh xạ content:// thành URL nội bộ https://easypdf.local/incoming.bin trước khi gọi EasyPDF.':{en:'Android must map content:// to the internal URL https://easypdf.local/incoming.bin before calling EasyPDF.',id:'Android harus memetakan content:// ke URL internal https://easypdf.local/incoming.bin sebelum memanggil EasyPDF.',ko:'Android는 EasyPDF를 호출하기 전에 content:// 를 내부 URL https://easypdf.local/incoming.bin 으로 매핑해야 합니다.',ja:'Android は EasyPDF を呼び出す前に content:// を内部 URL https://easypdf.local/incoming.bin にマッピングする必要があります。',fil:'Dapat i-map ng Android ang content:// sa internal URL na https://easypdf.local/incoming.bin bago tawagin ang EasyPDF.','zh-CN':'Android 必须先将 content:// 映射为内部 URL https://easypdf.local/incoming.bin，再调用 EasyPDF。'},
    'Bản Android chưa cung cấp bộ chọn tệp. Hãy cập nhật WebChromeClient.onShowFileChooser hoặc bridge openDocumentPicker().':{en:'The Android build does not provide a file picker. Update WebChromeClient.onShowFileChooser or the openDocumentPicker() bridge.',id:'Build Android belum menyediakan pemilih file. Perbarui WebChromeClient.onShowFileChooser atau bridge openDocumentPicker().',ko:'Android 빌드에 파일 선택기가 없습니다. WebChromeClient.onShowFileChooser 또는 openDocumentPicker() 브리지를 업데이트하세요.',ja:'Android 版にファイル選択機能がありません。WebChromeClient.onShowFileChooser または openDocumentPicker() ブリッジを更新してください。',fil:'Walang file picker ang Android build. I-update ang WebChromeClient.onShowFileChooser o openDocumentPicker() bridge.','zh-CN':'Android 版本未提供文件选择器。请更新 WebChromeClient.onShowFileChooser 或 openDocumentPicker() 桥接。'},
    'Không mở được tệp đã chọn: ':{en:'Could not open the selected file: ',id:'Tidak dapat membuka file yang dipilih: ',ko:'선택한 파일을 열 수 없습니다: ',ja:'選択したファイルを開けません：',fil:'Hindi mabuksan ang napiling file: ','zh-CN':'无法打开所选文件：'},
    'Định dạng tệp này chưa được EasyPDF hỗ trợ.':{en:'This file format is not supported by EasyPDF yet.',id:'Format file ini belum didukung EasyPDF.',ko:'이 파일 형식은 아직 EasyPDF에서 지원되지 않습니다.',ja:'このファイル形式はまだ EasyPDF でサポートされていません。',fil:'Hindi pa suportado ng EasyPDF ang format ng file na ito.','zh-CN':'EasyPDF 尚不支持此文件格式。'},
    'Bạn có muốn đặt EasyPDF làm ứng dụng mặc định để mở PDF, Word, Excel, PowerPoint (.pptx) và ảnh không?':{en:'Do you want to make EasyPDF the default app for PDF, Word, Excel, PowerPoint (.pptx), and images?',id:'Apakah Anda ingin menjadikan EasyPDF aplikasi default untuk PDF, Word, Excel, PowerPoint (.pptx), dan gambar?',ko:'EasyPDF를 PDF, Word, Excel, PowerPoint(.pptx) 및 이미지의 기본 앱으로 설정하시겠습니까?',ja:'EasyPDF を PDF、Word、Excel、PowerPoint（.pptx）、画像を開く既定のアプリに設定しますか？',fil:'Gusto mo bang gawing default app ang EasyPDF para sa PDF, Word, Excel, PowerPoint (.pptx), at mga larawan?','zh-CN':'是否将 EasyPDF 设为打开 PDF、Word、Excel、PowerPoint（.pptx）和图片的默认应用？'},
    'Android sẽ mở phần cài đặt/ứng dụng mặc định. Chọn EasyPDF hoặc chọn “Luôn luôn” khi hệ thống hỏi.':{en:'Android will open the app/default settings. Choose EasyPDF, or choose “Always” when Android asks.',id:'Android akan membuka pengaturan aplikasi/default. Pilih EasyPDF, atau pilih “Selalu” saat Android bertanya.',ko:'Android가 앱/기본 설정을 엽니다. EasyPDF를 선택하거나 시스템이 물을 때 “항상”을 선택하세요.',ja:'Android のアプリ／既定設定が開きます。EasyPDF を選ぶか、システムに尋ねられたら「常に」を選択してください。',fil:'Bubuksan ng Android ang app/default settings. Piliin ang EasyPDF, o piliin ang “Always” kapag tinanong ng Android.','zh-CN':'Android 将打开应用/默认设置。请选择 EasyPDF，或在系统询问时选择“始终”。'},
    'Để EasyPDF xuất hiện trong danh sách Mở bằng, AndroidManifest phải đăng ký ACTION_VIEW cho các định dạng được hỗ trợ.':{en:'For EasyPDF to appear in Open with, AndroidManifest must register ACTION_VIEW for the supported formats.',id:'Agar EasyPDF muncul di Buka dengan, AndroidManifest harus mendaftarkan ACTION_VIEW untuk format yang didukung.',ko:'EasyPDF가 연결 프로그램 목록에 나타나려면 AndroidManifest에 지원 형식의 ACTION_VIEW를 등록해야 합니다.',ja:'EasyPDF を「アプリで開く」に表示するには、AndroidManifest で対応形式の ACTION_VIEW を登録する必要があります。',fil:'Para lumabas ang EasyPDF sa Open with, kailangang i-register ng AndroidManifest ang ACTION_VIEW para sa suportadong formats.','zh-CN':'要让 EasyPDF 出现在“打开方式”列表中，AndroidManifest 必须为支持的格式注册 ACTION_VIEW。'}
  });
  const EASY_DEFAULT_PROMPT_KEY='easypdf_default_prompt_v252';
  function easyDefaultHandlerState(){
    const a=easyAndroidBridge();if(!a)return null;
    for(const k of ['isDefaultFileHandler','isDefaultHandler','isPreferredFileHandler']){
      try{if(typeof a[k]==='function'){const v=a[k]();if(v===true||v==='true'||v===1||v==='1')return true;if(v===false||v==='false'||v===0||v==='0')return false;}}catch(_){ }
    }
    return null;
  }
  function easyRequestDefaultFileHandler(){
    const a=easyAndroidBridge();
    const methods=['openDefaultFileSettings','openAppDefaultSettings','openAppSettings'];
    if(a){for(const k of methods){try{if(typeof a[k]==='function'){a[k]();showNotice(T('Android sẽ mở phần cài đặt/ứng dụng mặc định. Chọn EasyPDF hoặc chọn “Luôn luôn” khi hệ thống hỏi.'),7000);return true;}}catch(_){}}}
    showNotice(T('Để EasyPDF xuất hiện trong danh sách Mở bằng, AndroidManifest phải đăng ký ACTION_VIEW cho các định dạng được hỗ trợ.'),9000);
    return false;
  }
  function easyMaybeOfferDefaultHandler(){
    const a=easyAndroidBridge();if(!a)return false;
    const hasSettingsBridge=['openDefaultFileSettings','openAppDefaultSettings','openAppSettings'].some(k=>typeof a[k]==='function');
    if(!hasSettingsBridge)return false;
    const st=easyDefaultHandlerState();if(st===true){LS.set(EASY_DEFAULT_PROMPT_KEY,'done');return false;}
    if(LS.get(EASY_DEFAULT_PROMPT_KEY,'')!=='')return false;
    LS.set(EASY_DEFAULT_PROMPT_KEY,'shown');
    setTimeout(()=>{
      try{if(confirm(T('Bạn có muốn đặt EasyPDF làm ứng dụng mặc định để mở PDF, Word, Excel, PowerPoint (.pptx) và ảnh không?'))){LS.set(EASY_DEFAULT_PROMPT_KEY,'done');easyRequestDefaultFileHandler();}}catch(_){ }
    },450);
    return true;
  }
  window.easyRequestDefaultFileHandler=easyRequestDefaultFileHandler;
  window.easyMaybeOfferDefaultHandler=easyMaybeOfferDefaultHandler;

  /* Chỉ nhận message từ chính window và cùng origin; native nên gọi easyOpenIncoming() trực tiếp. */
  window.addEventListener('message',e=>{
    const sameOrigin=(e.origin===location.origin)||(e.origin==='null'&&location.origin==='null');
    if(e.source!==window||!sameOrigin)return;
    const d=e&&e.data;if(d&&((d.type==='easypdf-open')||(d.action==='open'&&d.name)))Promise.resolve(easyOpenIncoming(d)).catch(()=>{});
  });

  /* Startup fallback: query param hoặc pendingOpen() đều đi qua cùng descriptor + duplicate gate. */
  setTimeout(()=>{
    if(window.__easyIncomingConsumed)return;
    try{
      const q=new URLSearchParams(location.search),url=q.get('incoming');
      if(url){easyOpenIncoming({type:'easypdf-open',url,name:q.get('name')||'document',mime:q.get('mime')||'',size:+q.get('size')||0}).catch(()=>{});return;}
    }catch(_){}
    const a=window.AndroidSaver||window.EasyPDFNative||window.AndroidBridge;if(!a)return;
    for(const k of ['pendingOpen','getPendingOpen','incomingFile']){
      try{if(typeof a[k]==='function'){const raw=a[k]();if(raw){Promise.resolve(easyOpenIncoming(raw)).catch(()=>{});break;}}}catch(_){}
    }
  },180);
  /* ================= HẾT Android incoming/default-file router ================= */

