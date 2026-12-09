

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


  /* ================== XEM WORD / EXCEL — v2.21 ==================
     Thư viện nặng (mammoth 0,64MB + SheetJS 0,88MB) để trong khối text/plain,
     chỉ chạy khi thật sự mở tệp Word/Excel nên không ảnh hưởng lúc khởi động.
     Bản đóng gói cho điện thoại tách hẳn ra tệp riêng (xem split-assets.py). */
  let officeOpen=false,oxWb=null,oxIdx=0,oxStructuralDirty=false,oxSourceFile=null,oxSourceExt='',wordSourceFile=null,wordSourceExt='';
  let oxNeedsCalc=false,oxActiveCell=null,wordEditWarned=false,oxLegacyWarned=false,oxShownRef=null;
  const oxEdits=new Set();
  const OFFICE_LIB={
    docx:{id:'libDocx',file:'mammoth.js',get:()=>window.mammoth},
    xlsx:{id:'libXlsx',file:'xlsx.js', get:()=>window.XLSX},
    h2c: {id:'libH2C', file:'html2canvas.js',get:()=>window.html2canvas}
  };
  const officeLibCache={};
  async function officeLib(k){
    const L=OFFICE_LIB[k];
    if(L.get())return L.get();
    if(officeLibCache[k])return officeLibCache[k];
    const p=(async()=>{
      let code='';const el=document.getElementById(L.id),inline=el?el.textContent.trim():'';
      if(inline)code=el.textContent;
      else{
        let r;try{r=await fetch(L.file,{cache:'force-cache'});}catch(e){throw new Error(T('Thiếu thư viện Office ngoại tuyến: ')+L.file);}
        if(!r.ok)throw new Error(T('Không tải được thư viện Office ')+L.file+' (HTTP '+r.status+')');
        code=await r.text();
      }
      const sc=document.createElement('script');sc.text=code;document.head.appendChild(sc);sc.remove();
      if(el&&inline)el.textContent='';
      if(!L.get())throw new Error(T('Không nạp được thư viện ')+k);
      return L.get();
    })();
    officeLibCache[k]=p;
    try{return await p;}catch(e){delete officeLibCache[k];throw e;} // v2.72: lỗi nạp không bị cache vĩnh viễn, có thể thử lại
  }
  function sanitizeOfficeHTML(html){
    const t=document.createElement('template');t.innerHTML=String(html||'');
    t.content.querySelectorAll('script,iframe,object,embed,base,meta,link,form').forEach(n=>n.remove());
    /* v3.33: CSS không được tải tài nguyên ngoài: bỏ @import; url() chỉ cho data:image/ và #fragment */
    const cssSafe=s=>String(s||'').replace(/@import[^;{}]*;?/gi,'').replace(/url\s*\(([^)]*)\)/gi,(m,u)=>{const v=u.trim().replace(/^['"]|['"]$/g,'').trim();return /^(data:image\/|#)/i.test(v)?m:'url("about:blank")';});
    t.content.querySelectorAll('style').forEach(n=>{n.textContent=cssSafe(n.textContent);});
    t.content.querySelectorAll('*').forEach(n=>{
      [...n.attributes].forEach(a=>{
        const k=a.name.toLowerCase(),v=String(a.value||'').trim();
        if(k.startsWith('on'))n.removeAttribute(a.name);
        else if(k==='srcset'||k==='background'||k==='poster'||k==='ping'||k==='formaction'||k==='action')n.removeAttribute(a.name);
        else if(k==='src'&&!/^(data:image\/|blob:)/i.test(v))n.removeAttribute(a.name);   // không tự tải tài nguyên ngoài
        else if((k==='href'||k==='xlink:href')&&n.tagName.toLowerCase()!=='a'&&!/^#/.test(v))n.removeAttribute(a.name);   // SVG <use>/<image>…: chỉ cho #fragment
        else if(k==='href'&&!/^(https?:|mailto:|tel:|#)/i.test(v))n.removeAttribute(a.name);
        else if(k==='style'){if(/expression\s*\(/i.test(v))n.removeAttribute('style');else n.setAttribute('style',cssSafe(v));}
      });
    });
    return t.innerHTML;
  }


  /* ---------- Word 97–2003 (.doc) — bộ đọc nhị phân ngoại tuyến ----------
     Đọc phần văn bản chính từ OLE2/CFB + piece table của MS-DOC.
     Mục tiêu là mở/đọc và sửa nội dung cơ bản; bố cục phức tạp có thể được đơn giản hóa. */
function legacyDocToText(input){
    try{
      const b=input instanceof Uint8Array?input:new Uint8Array(input);
      if(b.length<512)return null;
      const SIG=[0xD0,0xCF,0x11,0xE0,0xA1,0xB1,0x1A,0xE1];
      for(let i=0;i<8;i++)if(b[i]!==SIG[i])return null;
      const dv=new DataView(b.buffer,b.byteOffset,b.byteLength),FREE=0xFFFFFFFF,END=0xFFFFFFFE;
      const ss=1<<dv.getUint16(30,true),mss=1<<dv.getUint16(32,true);
      if((ss!==512&&ss!==4096)||mss!==64)return null;
      const dirStart=dv.getUint32(48,true),miniCut=dv.getUint32(56,true),miniFatStart=dv.getUint32(60,true),miniFatCount=dv.getUint32(64,true),difStart=dv.getUint32(68,true),difCount=dv.getUint32(72,true);
      const soff=sid=>(sid+1)*ss;
      const fatLoc=[];
      for(let i=0;i<109;i++){const x=dv.getUint32(76+i*4,true);if(x===FREE||x===END)break;fatLoc.push(x);}
      let ds=difStart,guard=difCount+8;const dper=ss/4-1;
      while(ds!==END&&ds!==FREE&&guard-->0){const o=soff(ds);if(o+ss>b.length)break;for(let i=0;i<dper;i++){const x=dv.getUint32(o+i*4,true);if(x!==FREE&&x!==END)fatLoc.push(x);}ds=dv.getUint32(o+dper*4,true);}
      const fat=new Uint32Array(fatLoc.length*(ss/4));let fi=0;
      for(const sid of fatLoc){const o=soff(sid);for(let i=0;i<ss/4;i++)fat[fi++]=(o+i*4+4<=b.length)?dv.getUint32(o+i*4,true):FREE;}
      const concat=(parts,limit)=>{let n=0;for(const p of parts)n+=p.length;if(limit!=null)n=Math.min(n,limit);const out=new Uint8Array(n);let at=0;for(const p of parts){if(at>=n)break;const q=p.subarray(0,Math.min(p.length,n-at));out.set(q,at);at+=q.length;}return out;};
      const chain=(start,limit)=>{const a=[];let sid=start,g=fat.length+8,total=0;while(sid!==END&&sid!==FREE&&g-->0){if(sid>=fat.length)break;const o=soff(sid);if(o>=b.length)break;const p=b.subarray(o,Math.min(o+ss,b.length));a.push(p);total+=p.length;if(limit!=null&&total>=limit)break;sid=fat[sid];}return concat(a,limit);};
      const dir=chain(dirStart,null);if(!dir.length)return null;const dd=new DataView(dir.buffer,dir.byteOffset,dir.byteLength),by={},entries=[];let root=null;
      for(let i=0;i<Math.floor(dir.length/128);i++){
        const o=i*128,t=dir[o+66];if(t!==1&&t!==2&&t!==5)continue;let nl=dd.getUint16(o+64,true),name='';for(let c=0;c<Math.max(0,(nl>>1)-1);c++)name+=String.fromCharCode(dd.getUint16(o+c*2,true));
        const e={name,type:t,start:dd.getUint32(o+116,true),size:dd.getUint32(o+120,true)+dd.getUint32(o+124,true)*0x100000000};entries.push(e);if(t===5)root=e;else if(t===2)by[name]=e;
      }
      if(!root)return null;
      const miniStream=chain(root.start,root.size),mfb=(miniFatCount&&miniFatStart!==END)?chain(miniFatStart,null):new Uint8Array(0),mf=new Uint32Array(mfb.length>>2),md=new DataView(mfb.buffer,mfb.byteOffset,mfb.byteLength);
      for(let i=0;i<mf.length;i++)mf[i]=md.getUint32(i*4,true);
      const mchain=(start,limit)=>{const a=[];let sid=start,g=mf.length+8,total=0;while(sid!==END&&sid!==FREE&&g-->0){const o=sid*mss;if(o>=miniStream.length)break;const p=miniStream.subarray(o,Math.min(o+mss,miniStream.length));a.push(p);total+=p.length;if(limit!=null&&total>=limit)break;sid=sid<mf.length?mf[sid]:END;}return concat(a,limit);};
      const stream=e=>e.size>=miniCut?chain(e.start,e.size):mchain(e.start,e.size);
      const we=by.WordDocument;if(!we)return null;const wd=stream(we);if(wd.length<64)return null;const wv=new DataView(wd.buffer,wd.byteOffset,wd.byteLength);
      if(wv.getUint16(0,true)!==0xA5EC||wv.getUint16(2,true)<0x00C1)return null;
      const flags=wv.getUint16(10,true);if(flags&0x8100)return null;const tblName=(flags&0x0200)?'1Table':'0Table',te=by[tblName]||by[tblName==='1Table'?'0Table':'1Table'];if(!te)return null;const tb=stream(te);
      let p=0x20;if(p+2>wd.length)return null;const csw=wv.getUint16(p,true);p+=2+csw*2;if(p+2>wd.length)return null;const cslw=wv.getUint16(p,true);p+=2;const lw=p;p+=cslw*4;if(p+2>wd.length)return null;p+=2;const fcLcb=p;
      const ccpText=lw+16<=wd.length?wv.getUint32(lw+12,true):0;const pair=fcLcb+33*8;if(pair+8>wd.length)return null;let fcClx=wv.getUint32(pair,true),lcbClx=wv.getUint32(pair+4,true);if(!lcbClx||fcClx>=tb.length)return null;lcbClx=Math.min(lcbClx,tb.length-fcClx);
      let q=fcClx,end=fcClx+lcbClx;
      while(q<end&&tb[q]===0x01){if(q+3>end)return null;const n=tb[q+1]|(tb[q+2]<<8);q+=3+n;}
      if(q+5>end||tb[q]!==0x02)return null;const tdv=new DataView(tb.buffer,tb.byteOffset,tb.byteLength);const plcLen=tdv.getUint32(q+1,true),plc=q+5;if(plcLen<4||plc+plcLen>tb.length)return null;const n=Math.floor((plcLen-4)/12);if(n<1)return null;
      const cps=[];for(let i=0;i<=n;i++)cps.push(tdv.getUint32(plc+i*4,true));const pcdBase=plc+(n+1)*4;
      const map=[0x20AC,0x0081,0x201A,0x0192,0x201E,0x2026,0x2020,0x2021,0x02C6,0x2030,0x0160,0x2039,0x0152,0x008D,0x017D,0x008F,0x0090,0x2018,0x2019,0x201C,0x201D,0x2022,0x2013,0x2014,0x02DC,0x2122,0x0161,0x203A,0x0153,0x009D,0x017E,0x0178];
      const dec8=x=>x>=0x80&&x<=0x9F?String.fromCharCode(map[x-0x80]):String.fromCharCode(x);
      let out='';const maxcp=ccpText||cps[n];
      for(let i=0;i<n;i++){
        let a=cps[i],z=Math.min(cps[i+1],maxcp);if(z<=a||a>=maxcp)continue;const ro=pcdBase+i*8;if(ro+6>tb.length)break;let raw=tdv.getUint32(ro+2,true),comp=!!(raw&0x40000000),fc=raw&0x3FFFFFFF;if(comp)fc>>=1;
        const count=z-a;for(let k=0;k<count;k++){
          let ch;if(comp){const pos=fc+k;if(pos>=wd.length)break;ch=dec8(wd[pos]);}else{const pos=fc+k*2;if(pos+1>=wd.length)break;ch=String.fromCharCode(wv.getUint16(pos,true));}
          const code=ch.charCodeAt(0);
          if(code===13||code===11||code===12)out+='\n';else if(code===9)out+='\t';else if(code===7)out+='\u0007';  /* 0x07 = dấu hết ô bảng */else if(code===19||code===20||code===21||code===0){}else if(code>=32||code>=0xA0)out+=ch;
        }
      }
      return out.replace(/\r/g,'').replace(/\n{4,}/g,'\n\n\n').trim();
    }catch(e){return null;}
  }
  

  function legacyDocHtml(text){
    /* MS-DOC danh dau het moi O BANG bang ky tu 0x07; het HANG la mot 0x07 nua
       ngay sau do (o rong). Nho vay dung lai duoc bang ma khong phai doc bang
       thuoc tinh doan van (PAP) - thu nghiem tren bieu mau that cho dung so hang/cot. */
    const esc=v=>String(v||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    const para=t=>String(t).replace(/\n{3,}/g,'\n\n').split('\n')
      .map(x=>'<p style="white-space:pre-wrap">'+(esc(x)||'<br>')+'</p>').join('');
    const s=String(text||'').replace(/\r/g,'');
    if(s.indexOf('\u0007')<0)return para(s)||'<p><br></p>';

    const out=[];let rows=[],cells=[];
    const flushText=t=>{t=t.replace(/\n{3,}/g,'\n\n').trim();if(t)out.push(para(t));};
    const flushTable=()=>{
      if(!rows.length)return;
      const cols=Math.max(...rows.map(r=>r.length));
      out.push('<table>'+rows.map(r=>{
        const td=r.map((c,i)=>{
          const span=(r.length<cols&&i===r.length-1)?' colspan="'+(cols-r.length+1)+'"':'';
          return '<td'+span+' style="white-space:pre-wrap;vertical-align:top">'+(esc(c).trim()||'&nbsp;')+'</td>';
        }).join('');
        return '<tr>'+td+'</tr>';
      }).join('')+'</table>');
      rows=[];
    };
    const parts=s.split('\u0007');
    for(let i=0;i<parts.length;i++){
      const p=parts[i];
      if(i===parts.length-1){                 // phan duoi cung: khong con dau o bang
        if(cells.length){rows.push(cells);cells=[];}
        flushTable();flushText(p);break;
      }
      if(p===''){                             // o rong = dau het hang
        if(cells.length){
          if(cells.length===1){flushTable();flushText(cells[0]);}  // 1 o -> van ban thuong
          else rows.push(cells);
          cells=[];
        }
        continue;
      }
      let cell=p;
      if(cells.length===0&&rows.length===0){   // o dau cua bang moi: tach van ban dung truoc
        const k=cell.lastIndexOf('\n\n');
        if(k>=0){flushText(cell.slice(0,k));cell=cell.slice(k+2);}
      }
      cells.push(cell);
    }
    if(cells.length)rows.push(cells);
    flushTable();
    return out.join('')||'<p><br></p>';
  }

  function oxResolveZipPath(base,target){
    if(/^\//.test(target))return target.replace(/^\/+/, '');
    const a=(base+'/'+target).split('/'),out=[];
    for(const x of a){if(!x||x==='.')continue;if(x==='..')out.pop();else out.push(x);}
    return out.join('/');
  }
  function oxXmlChildrenByLocal(root,name){return [...root.getElementsByTagName('*')].filter(n=>n.localName===name);}
  function oxXmlEl(doc,name){return doc.createElementNS(doc.documentElement.namespaceURI,name);}
  function oxEnsureRow(sheetDoc,rowNum){
    const sd=oxXmlChildrenByLocal(sheetDoc.documentElement,'sheetData')[0];if(!sd)throw new Error('Thiếu sheetData');
    let row=oxXmlChildrenByLocal(sd,'row').find(r=>+r.getAttribute('r')===rowNum);
    if(row)return row;
    row=oxXmlEl(sheetDoc,'row');row.setAttribute('r',String(rowNum));
    const before=[...sd.children].find(r=>r.localName==='row'&&+r.getAttribute('r')>rowNum);
    sd.insertBefore(row,before||null);return row;
  }
  function oxPatchCellXml(sheetDoc,addr,cell){
    const X=window.XLSX,rc=X.utils.decode_cell(addr),row=oxEnsureRow(sheetDoc,rc.r+1);
    let c=[...row.children].find(n=>n.localName==='c'&&n.getAttribute('r')===addr);
    if(!c){
      c=oxXmlEl(sheetDoc,'c');c.setAttribute('r',addr);
      const before=[...row.children].find(n=>n.localName==='c'&&X.utils.decode_cell(n.getAttribute('r')).c>rc.c);
      row.insertBefore(c,before||null);
    }
    while(c.firstChild)c.removeChild(c.firstChild);
    c.removeAttribute('t');
    const add=(n,text)=>{const e=oxXmlEl(sheetDoc,n);if(text!=null)e.textContent=String(text);c.appendChild(e);return e;};
    if(cell&&cell.f!=null){
      add('f',cell.f);if(cell.v!=null)add('v',cell.v);
    }else if(cell&&cell.t==='n')add('v',cell.v==null?'':cell.v);
    else if(cell&&cell.t==='b'){c.setAttribute('t','b');add('v',cell.v?1:0);}
    else{
      c.setAttribute('t','inlineStr');const is=add('is'),t=sheetDoc.createElementNS(sheetDoc.documentElement.namespaceURI,'t');
      t.setAttributeNS('http://www.w3.org/XML/1998/namespace','xml:space','preserve');t.textContent=cell&&cell.v!=null?String(cell.v):'';is.appendChild(t);
    }
  }
  async function oxPatchOriginalXlsx(){
    if(!oxSourceFile)throw new Error('Không còn tham chiếu file Excel gốc.');
    const zip=await JSZip.loadAsync(new Uint8Array(await oxSourceFile.arrayBuffer()));
    const wbFile=zip.file('xl/workbook.xml'),relFile=zip.file('xl/_rels/workbook.xml.rels');
    if(!wbFile||!relFile)throw new Error('Workbook XLSX không hợp lệ.');
    const wbDoc=xmlOf(await wbFile.async('string')),relDoc=xmlOf(await relFile.async('string'));
    const sheets=oxXmlChildrenByLocal(wbDoc.documentElement,'sheet'),rels=oxXmlChildrenByLocal(relDoc.documentElement,'Relationship');
    const byRid={};rels.forEach(r=>byRid[r.getAttribute('Id')]=r.getAttribute('Target'));
    const groups=new Map(),docs=new Map();
    oxEdits.forEach(k=>{const m=String(k).match(/^(\d+)\|(.+)$/);if(!m)return;const i=+m[1];if(!groups.has(i))groups.set(i,[]);groups.get(i).push(m[2]);});
    for(const [idx,addrs] of groups){
      /* 4.1: không còn bỏ qua im lặng — thiếu sheet/đường dẫn thì báo lỗi để KHÔNG lưu tệp thiếu thay đổi */
      const sh=sheets[idx];if(!sh)throw new Error('Không tìm thấy sheet #'+(idx+1)+' trong tệp gốc.');
      const rid=sh.getAttribute('r:id')||sh.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id');
      const target=byRid[rid];if(!target)throw new Error('Không tìm thấy liên kết của sheet #'+(idx+1)+'.');
      const path=oxResolveZipPath('xl',target),zf=zip.file(path);if(!zf)throw new Error('Không tìm thấy tệp XML của sheet #'+(idx+1)+'.');
      const sheetDoc=xmlOf(await zf.async('string')),ws=oxWb.Sheets[oxWb.SheetNames[idx]];
      let done=0;addrs.forEach(addr=>{oxPatchCellXml(sheetDoc,addr,ws[addr]||{t:'s',v:''});done++;});
      if(done!==addrs.length)throw new Error('Chỉ ghi được '+done+'/'+addrs.length+' ô đã sửa ở sheet #'+(idx+1)+'.');
      docs.set(idx,sheetDoc);
    }
    {const paths=await oxSheetPathList(zip);await oxPatchFormats(zip,paths,docs);   /* v4.3.4: định dạng ô */
      for(const [idx,d] of docs){const p=paths[idx];zip.file(p.path,new XMLSerializer().serializeToString(d));}}
    let calc=oxXmlChildrenByLocal(wbDoc.documentElement,'calcPr')[0];
    if(!calc){calc=oxXmlEl(wbDoc,'calcPr');wbDoc.documentElement.appendChild(calc);}
    calc.setAttribute('calcMode','auto');calc.setAttribute('fullCalcOnLoad','1');calc.setAttribute('forceFullCalc','1');
    zip.file('xl/workbook.xml',new XMLSerializer().serializeToString(wbDoc));
    return zip.generateAsync({type:'uint8array',compression:'DEFLATE'});
  }

  function isOffice(f){return /\.(doc|docx|xls|xlsx|xlsm|xlsb|xlt|xlw|csv|pptx|ppt|txt)$/i.test((f&&f.name)||'');}
  function ovSetZoom(d){
    if($('ovDoc').classList.contains('oxfid')){   /* v2.94: kiểu "giống bản gốc" phóng to/thu nhỏ theo tỉ lệ nhân */
      const cz=parseFloat(getComputedStyle($('ovDoc')).getPropertyValue('--oxz'))||1;
      $('ovDoc').style.setProperty('--oxz',Math.max(0.15,Math.min(3,cz*(d>0?1.25:0.8))).toFixed(3));
      if(window.oxFidRezoom)oxFidRezoom();return;
    }
    if($('ovDoc').classList.contains('op'))setTimeout(opFit,10);
    const cur=parseFloat(getComputedStyle($('ovDoc')).getPropertyValue('--ovz'))||1;
    const nz=Math.max(.6,Math.min(2.4,cur+d));
    $('ovDoc').style.setProperty('--ovz',nz);
  }
  function closeOffice(force=false){
    try{if(window.oxFidResetCache)oxFidResetCache();if(window.owFidReset)owFidReset();}catch(_){}   /* v2.94 */
    refreshOfficeDirty();
    if(!force&&ofDirty&&!confirm(T('Tài liệu đã sửa nhưng chưa lưu. Đóng và bỏ các thay đổi?')))return false;
    officeDocumentId++;officeRevision=0;officeSavedRevision=0;ofDirty=false;oxStructuralDirty=false;oxEdits.clear();oxFmts.clear();oxMatCache=null;oxSourceFile=null;oxSourceExt='';wordSourceFile=null;wordSourceExt='';wordBaseline=null;oxNeedsCalc=false;oxLegacyWarned=false;oxShownRef=null;oxActiveCell=null;oxActiveEdit=null;
    officeOpen=false;oxWb=null;
    document.body.classList.remove('officeon');
    $('btnClose').disabled=!pdfDoc;
    if(window.relayoutBar)setTimeout(relayoutBar,0);
    ofSetEdit(false);$('ofMenu').classList.remove('open');
    $('ovDoc').innerHTML='';$('ovTabs').innerHTML='';$('ovMsg').textContent='';
    window.__oxWaitG=(window.__oxWaitG||0)+1;document.querySelectorAll('.oxWaitSp').forEach(e=>e.remove());$('ovDoc').style.visibility='';   /* v3.24 */
    $('ovBody').classList.remove('oxmode');$('oxFormulaBar').style.display='none';$('oxCellAddr').textContent='—';if(window.__oxHideTip)window.__oxHideTip();$('oxFormulaInput').value='';$('oxCalcState').textContent='';
    showTab('view');
    return true;
  }
  function oxShowSheet(i){
    const X=window.XLSX;if(!oxWb||!X)return;
    if(i!==oxIdx&&!commitActiveOfficeEdit()){showNotice(T('Chưa thể chốt ô đang nhập. Hãy hoàn tất nhập liệu trước khi chuyển sheet.'),3500);return;}
    if(i!==oxIdx&&oxStructuralDirty){showNotice(T('Hãy lưu các thay đổi dòng/cột trước khi chuyển trang tính.'),3500);return;}
    oxIdx=i;
    [...$('ovTabs').children].forEach((b,k)=>b.classList.toggle('on',k===i));
    const name=oxWb.SheetNames[i],ws=oxWb.Sheets[name];
    if(!ws){$('ovDoc').innerHTML='<div style="padding:16px">'+T('(Trang tính trống)')+'</div>';return;}
    const keep=ws['!ref'];
    let note='',tmpRef=false;
    try{
      const r=X.utils.decode_range(keep||'A1');
      const mobile=MOBILE_ENV(),BUD=mobile?65000:160000,MAXC=mobile?200:300;   /* v3.06: hạn mức theo tổng số ô (không còn cắt cứng 60 cột) */
      let rows=r.e.r-r.s.r+1,cols=r.e.c-r.s.c+1;
      const fullRows=rows,fullCols=cols;
      let shown={s:{...r.s},e:{...r.e}},lastR=r.e.r,lastC=r.e.c;
      const ux=oxWb.__ext&&Object.prototype.hasOwnProperty.call(oxWb.__ext,name)?oxWb.__ext[name]:undefined;
      if(ux!==undefined){   /* v4.3.2: luôn chỉ dựng VÙNG DÙNG THẬT (giá trị, nền/viền, ô gộp, ảnh/hình) + vài dòng trống — bỏ hàng nghìn ô rỗng do định dạng */
        let ur=ux?ux.r:-1,uc=ux?ux.c:-1;
        const u=window.oxGridUsed?oxGridUsed(ws,r):null;if(u){ur=Math.max(ur,u.r);uc=Math.max(uc,u.c);}
        (ws['!merges']||[]).forEach(m=>{if(m.e.r>ur)ur=m.e.r;if(m.e.c>uc)uc=m.e.c;});
        if(ur<0){ur=r.s.r+29;uc=r.s.c+9;   // sheet trống: lưới 30 × 10 (bản cũ cũng hiện lưới khi tệp khai báo sẵn ô rỗng)
          if(!keep){r.e.r=ur;r.e.c=uc;ws['!ref']=X.utils.encode_range(r);tmpRef=true;rows=r.e.r-r.s.r+1;cols=r.e.c-r.s.c+1;}}
        lastR=Math.min(r.e.r,ur);lastC=Math.min(r.e.c,uc);
        /* chữ dài ở ô gần mép phải tràn sang cột trống (như Excel) → chừa đủ cột trống bên phải; tối đa +14 cột và không quá ~30 nghìn ô */
        let ec=uc+1;
        {const cs=ws['!cols']||[],cw=c=>{const o=cs[c];return o?(o.hidden?0:(o.wpx||(o.wch?o.wch*7+5:64))):64;};
         for(const k in ws){if(k.charCodeAt(0)===33)continue;const c=ws[k];if(!c||c.t!=='s'||typeof c.v!=='string'||c.v.length<6||c.v.indexOf('\n')>=0)continue;
           const a=X.utils.decode_cell(k);if(a.c>uc||a.c<uc-8)continue;
           let w=c.v.length*7-cw(a.c),j=a.c;while(w>0&&j<uc+14&&j<r.e.c){j++;w-=cw(j);}
           if(j>ec)ec=j;}
         ec=Math.min(ec,uc+1+Math.max(0,Math.floor(30000/Math.max(1,ur-r.s.r+4))-1));}
        shown.e.r=Math.max(r.s.r,Math.min(r.e.r,ur+3));shown.e.c=Math.max(r.s.c,Math.min(r.e.c,ec));
        rows=shown.e.r-r.s.r+1;cols=shown.e.c-r.s.c+1;
      }else if(rows*cols>BUD&&window.oxGridUsed){   /* vùng khai báo quá lớn: bỏ phần trống ở cuối trước khi tính hạn mức */
        const u=oxGridUsed(ws,r);if(u){lastR=Math.min(r.e.r,u.r);lastC=Math.min(r.e.c,u.c);shown.e.r=Math.min(r.e.r,u.r+2);shown.e.c=Math.min(r.e.c,u.c+2);rows=shown.e.r-r.s.r+1;cols=shown.e.c-r.s.c+1;}
      }
      const useC=Math.min(cols,MAXC),useR=Math.min(rows,Math.max(300,Math.floor(BUD/Math.max(1,useC))));
      oxCapped=ux!==undefined?(r.s.r+useR-1<lastR||r.s.c+useC-1<lastC):(useR<fullRows||useC<fullCols);   /* v4.3.2: bỏ phần chỉ có ô rỗng thì không tính là "giới hạn hiển thị" */
      shown.e.r=r.s.r+useR-1;shown.e.c=r.s.c+useC-1;
      oxShownRef=shown;
      if(shown.e.r!==r.e.r||shown.e.c!==r.e.c)ws['!ref']=X.utils.encode_range(shown);
      if(shown.e.r<lastR||shown.e.c<lastC){       /* thật sự thiếu dữ liệu → báo */
        note=T('Bảng lớn (# dòng × $ cột) — đang hiển thị vùng đầu để điện thoại chạy mượt. Khi lưu, phần chưa hiển thị vẫn được giữ nguyên.')
             .replace('#',fullRows.toLocaleString()).replace('$',fullCols.toLocaleString());
      }
      $('ovDoc').className='ox';
      $('ovDoc').innerHTML=sanitizeOfficeHTML(X.utils.sheet_to_html(ws,{editable:false}));
      try{if(window.easyOxFid&&easyOxFid.mode()==='orig'){const t0=$('ovDoc').querySelector('table');if(t0){t0.style.tableLayout='fixed';t0.style.width='1px';}}}catch(_){}   /* v3.06: dàn trang cố định ngay từ đầu — dàn trang tự động cho hàng chục nghìn ô mất nhiều giây */
    }catch(e){
      $('ovDoc').innerHTML='<div style="padding:16px">'+T('Không đọc được trang tính:')+' '+(e.message||e)+'</div>';
    }finally{
      if(keep)ws['!ref']=keep;else if(tmpRef)delete ws['!ref'];
    }
    $('ovMsg').textContent=note;
    if(note&&window.matchMedia&&matchMedia('(max-width:720px)').matches)try{showNotice(note,5000);}catch(_){}   /* v4.3.2: giao diện điện thoại ẩn dòng #ovMsg → báo "bảng lớn, chỉ hiện vùng đầu" bằng thông báo nổi */
    $('oxFormulaBar').style.display='flex';oxActiveCell=null;oxActiveEdit=null;$('oxCellAddr').textContent='—';$('oxFormulaInput').value='';$('oxFormulaInput').readOnly=!ofEditing;oxSyncCalcState();
    if(ofEditing)                                   // dựng lại bảng thì phải bật lại ô sửa
      $('ovDoc').querySelectorAll('td,th').forEach(td=>td.contentEditable='true');
    $('ovBody').scrollTop=0;$('ovDoc').scrollTop=0;
    if(window.oxFidApply){   /* v2.94: dựng kiểu ô, ảnh, hình vẽ từ XML gốc */
      /* v3.24: bảng thô của SheetJS chưa có độ rộng cột, cột ẩn, kiểu ô → trên điện thoại hiện vài giây thành "chữ dồn từng ký tự".
         Giấu bảng (vẫn giữ bố cục để đo đạc) + vòng chờ, dựng xong mới hiện. Tối đa 20 s. */
      const dv=$('ovDoc'),g=(window.__oxWaitG=(window.__oxWaitG||0)+1);
      document.querySelectorAll('.oxWaitSp').forEach(e=>e.remove());
      if(!$('oxWaitCss')){const st=document.createElement('style');st.id='oxWaitCss';st.textContent='.oxWaitSp{position:fixed;left:50%;top:45%;transform:translate(-50%,-50%);padding:10px 18px;border-radius:12px;background:rgba(255,255,255,.94);color:#33465f;font:600 14px Roboto,system-ui,sans-serif;box-shadow:0 2px 10px rgba(0,0,0,.14);z-index:60;pointer-events:none}';document.head.appendChild(st);}
      const sp=document.createElement('div');sp.className='oxWaitSp';sp.textContent=T('Đang mở tệp…');document.body.appendChild(sp);   /* v3.27: không còn vòng xoay */
      dv.style.visibility='hidden';
      let fin=false;const done=()=>{if(fin)return;fin=true;sp.remove();if(g===window.__oxWaitG)dv.style.visibility='';};
      let p=null;try{p=oxFidApply(i);}catch(_){}
      const last=q=>{const nx=()=>{const n=window.__oxApplyP;return (n&&n!==q)?last(n):null;};return q.then(nx,nx);};   /* lần dựng bị lần sau thay thế thì chờ tiếp lần sau */
      if(p&&typeof p.then==='function'){last(p).then(done,done);setTimeout(done,20000);}else done();
    }
  }
  /* Đoán mã hoá tệp chữ: có BOM thì theo BOM; không thì thử UTF-8 nghiêm ngặt,
     hỏng mới lùi về Windows-1258 (tiếng Việt kiểu cũ) rồi Windows-1252. */
  function decodeTextFile(buf){
    const b=new Uint8Array(buf);
    const dec=(enc,u8,fatal)=>new TextDecoder(enc,fatal?{fatal:true}:undefined).decode(u8);
    if(b[0]===0xEF&&b[1]===0xBB&&b[2]===0xBF)return {text:dec('utf-8',b.subarray(3)),enc:'UTF-8'};
    if(b[0]===0xFF&&b[1]===0xFE)return {text:dec('utf-16le',b.subarray(2)),enc:'UTF-16 LE'};
    if(b[0]===0xFE&&b[1]===0xFF)return {text:dec('utf-16be',b.subarray(2)),enc:'UTF-16 BE'};
    // UTF-16 không BOM: nửa số byte ở vị trí lẻ hoặc chẵn bằng 0
    const n=Math.min(b.length,4000);let z0=0,z1=0;
    for(let i=0;i<n;i++)if(b[i]===0){if(i&1)z1++;else z0++;}
    if(n>8&&z1>n*0.3&&z0<n*0.05)return {text:dec('utf-16le',b),enc:'UTF-16 LE'};
    if(n>8&&z0>n*0.3&&z1<n*0.05)return {text:dec('utf-16be',b),enc:'UTF-16 BE'};
    try{return {text:dec('utf-8',b,true),enc:'UTF-8'};}catch(_){}
    /* Windows-1258 ghi dấu thanh thành ký tự ghép riêng -> chuẩn hoá NFC để chữ
       hiển thị và tìm kiếm như tiếng Việt bình thường. */
    try{return {text:dec('windows-1258',b).normalize('NFC'),enc:'Windows-1258'};}catch(_){}
    return {text:dec('windows-1252',b),enc:'Windows-1252'};
  }
  const TXT_MAX=3000000;   // ~3 triệu ký tự: quá mức này chỉ xem phần đầu

  async function loadOffice(file){
    $('ovDoc').dataset.kind='';
    const name=(file&&file.name)||'tài liệu';
    const ext=(name.match(/\.([a-z0-9]+)$/i)||[,''])[1].toLowerCase();
    if(/^(xlsx|xlsm|xltx|xltm|xlam|xlsb|xls|xlt|xla|xlw)$/.test(ext)){try{LS.set('easy_xlsx_mode_v3','orig');}catch(_){}window.__oxHint=true;}   /* v3.06: mỗi lần mở file Excel mặc định Bản gốc + nhắc cách đổi chế độ */
    oxSourceFile=null;oxSourceExt=ext;wordSourceFile=null;wordSourceExt='';wordBaseline=null;oxNeedsCalc=false;oxActiveCell=null;oxActiveEdit=null;oxCapped=false;wordEditWarned=false;oxLegacyWarned=false;oxShownRef=null;
    showNotice(T('Đang mở "')+name+'"…',30000);
    try{
      const buf=await file.arrayBuffer();
      if(ext==='pptx'||ext==='ppt'){   /* 3.26: .ppt (97-2003) đọc trực tiếp bằng module ppt326 */
        const r=ext==='ppt'?await window.pptRender(buf):await pptxRender(buf);
        $('ovDoc').className='op';
        $('ovDoc').dataset.sw=r.SW;
        $('ovDoc').innerHTML='';
        $('ovDoc').appendChild(r.wrap);
        $('ovBody').classList.remove('oxmode');$('oxFormulaBar').style.display='none';
        $('ovTabs').innerHTML='';$('ovTabsWrap').style.display='none';
        $('ovKind').textContent=ext==='ppt'?T('POWERPOINT 97-2003'):'POWERPOINT';
        $('ovMsg').textContent=T(ext==='ppt'?'# slide (.ppt) — bản xem dựng lại bố cục, chữ, hình vẽ và ảnh; ảnh vector EMF/WMF chưa hiển thị.':'# slide — bản xem dựng lại bố cục, chữ, bảng và ảnh.').replace('#',r.count);
        setTimeout(opFit,30);
        setTimeout(()=>opFitText($('ovDoc')),60);
      }else if(ext==='txt'){
        const r=decodeTextFile(buf);
        let text=r.text.replace(/\r\n?/g,'\n');
        const lines=text.length?text.split('\n').length-(text.endsWith('\n')?1:0):0;
        const capped=text.length>TXT_MAX;
        if(capped)text=text.slice(0,TXT_MAX);
        const esc=v=>v.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
        $('ovDoc').className='ow';
        $('ovDoc').dataset.kind=capped?'txt-capped':'txt';
        $('ovBody').classList.remove('oxmode');$('oxFormulaBar').style.display='none';
        $('ovDoc').innerHTML='<pre class="owTxt">'+(esc(text)||'')+'</pre>';
        $('ovTabs').innerHTML='';$('ovTabsWrap').style.display='none';
        $('ovKind').textContent='TXT';
        $('ovMsg').textContent=T('Văn bản thuần · mã hoá #').replace('#',r.enc)+' · '+
          T('# dòng').replace('#',lines.toLocaleString())+
          (capped?' · '+T('Tệp rất lớn: chỉ hiện phần đầu, không lưu đè được.'):'');
      }else if(ext==='doc'){
        /* v2.96: bộ đọc đầy đủ (ảnh nhúng, đầu/chân trang, ô tích); lỗi thì dùng bộ đọc chữ + bảng cũ */
        let full=null;try{if(window.legacyDocFull)full=await legacyDocFull(buf);}catch(e){console.warn('DOC: bản đầy đủ lỗi → dùng bản cơ bản',e);}
        const txt=full?null:legacyDocToText(buf);
        if(!full&&txt==null)throw new Error(T('Không đọc được DOC này. File có thể là Word 6/95, bị mã hóa hoặc cấu trúc không chuẩn.'));
        $('ovDoc').className='ow';
        $('ovBody').classList.remove('oxmode');$('oxFormulaBar').style.display='none';
        $('ovDoc').innerHTML=full?full.html:legacyDocHtml(txt||T('(Tài liệu trống)'));
        $('ovTabs').innerHTML='';
        $('ovTabsWrap').style.display='none';
        $('ovKind').textContent='WORD 97–2003';
        $('ovMsg').textContent=full?T('Đang xem file DOC cũ ở chế độ tương thích: có ảnh nhúng, đầu/chân trang và ô tích. Hình trôi, hộp chữ và định dạng chữ được đơn giản hóa. Khi sửa, app sẽ lưu thành DOCX.'):T('Đang xem file DOC cũ ở chế độ tương thích. Nội dung chữ và bảng cơ bản được giữ; bố cục, hình/đối tượng OLE và một số định dạng phức tạp có thể được đơn giản hóa. Khi sửa, app sẽ lưu thành DOCX.');
      }else if(ext==='docx'){
        wordSourceFile=file;wordSourceExt='docx';
        const m=await officeLib('docx');
        const res=await m.convertToHtml({arrayBuffer:buf},window.easyMammothOpts?easyMammothOpts(m):undefined);   /* v3.27: ảnh EMF/WMF → PNG */
        $('ovDoc').className='ow';
        $('ovBody').classList.remove('oxmode');$('oxFormulaBar').style.display='none';
        $('ovDoc').innerHTML=sanitizeOfficeHTML(res.value||('<p>'+esc(T('(Tài liệu trống)'))+'</p>'));
        await applyDocxColWidths(buf,$('ovDoc'));
        if(window.owFidReset)owFidReset();setTimeout(()=>{if(window.owFidRender)owFidRender(buf);},0);   /* v2.94: bản xem giống file gốc */
        $('ovTabs').innerHTML='';
        $('ovTabsWrap').style.display='none';
        $('ovKind').textContent='WORD';
        const warn=(res.messages||[]).filter(x=>x.type==='warning').length;
        $('ovMsg').textContent=T('Chỉnh sửa Word ở chế độ cơ bản: khi lưu sẽ tạo BẢN SAO DOCX mới; header/footer, section, numbering, liên kết, ô gộp dọc và bố cục nâng cao có thể không được bảo toàn.')+(warn?(' '+warn+T(' chi tiết định dạng phức tạp đã được đơn giản hóa khi đọc.')):'');
      }else{
        const X=await officeLib('xlsx');
        oxSourceFile=file;oxSourceExt=ext;
        {const u8x=new Uint8Array(buf),HX=window.EasyXlsHtml;let hx=null;   /* v3.21: .xls thực chất là bảng HTML (Tekla, SAP, web xuất) */
          if(HX&&HX.sniff(u8x)){try{hx=HX.parse(HX.decode(u8x),{name});if(!hx.rows)hx=null;}catch(e){console.warn('Excel HTML:',e);hx=null;}}
          if(hx){oxWb=HX.workbook(X,hx);oxWb.__html=hx;}
          else{let fx=null;try{if(window.easyXlFast)fx=await easyXlFast.prep(u8x,file);}catch(e){console.warn('Excel nhanh:',e);fx=null;}   /* v4.3.2: bỏ ô rỗng chỉ mang định dạng + vùng dùng thật */
            oxWb=X.read(fx?fx.u8:u8x,{type:'array',cellStyles:true,cellFormula:true,cellNF:true});if(fx)oxWb.__ext=fx.ext;}}
        try{if(window.easyXlsFixFormats)easyXlsFixFormats(X,oxWb);}catch(_){}   /* v3.18 */
        oxEdits.clear();oxFmts.clear();oxStructuralDirty=false;
        $('ovKind').textContent=(ext==='csv')?'CSV':((ext==='xls'||ext==='xlt'||ext==='xlw')?'EXCEL 97–2003':(ext==='xlsb'?'EXCEL XLSB':'EXCEL'));
        $('ovBody').classList.add('oxmode');
        const tabs=$('ovTabs');tabs.innerHTML='';
        const hidSheet=k=>{const s=oxWb.Workbook&&oxWb.Workbook.Sheets&&oxWb.Workbook.Sheets[k];return !!(s&&s.Hidden);};   // v2.94: sheet ẩn không hiện tab (như Excel)
        oxWb.SheetNames.forEach((sn,k)=>{
          const b=document.createElement('button');
          b.textContent=sn;b.onclick=()=>oxShowSheet(k);
          if(hidSheet(k))b.style.display='none';
          tabs.appendChild(b);
        });
        const visSheets=oxWb.SheetNames.map((_,k)=>k).filter(k=>!hidSheet(k));
        $('ovTabsWrap').style.display=visSheets.length>1?'block':'none';
        oxShowSheet(visSheets.length?visSheets[0]:0);
      }
      $('ovName').textContent=name;
      $('ovName').title=name;
      officeOpen=true;officeDocumentId++;officeRevision=0;officeSavedRevision=0;ofDirty=false;oxActiveEdit=null;
      if(ext==='docx')wordBaseline={documentId:officeDocumentId,revision:0,bytes:new Uint8Array(buf).slice()};
      document.body.classList.add('officeon');owSyncCards();
      $('ovSave').style.display=$('ovDoc').classList.contains('op')?'none':'';
      $('ovSave').title=$('ovDoc').classList.contains('ow')?T('Lưu bản sao DOCX chỉnh sửa cơ bản'):T('Lưu bản sao bảng tính');
      $('btnClose').disabled=false;
      if(window.relayoutBar)setTimeout(relayoutBar,0);
      ofSetEdit(false);
      $('ovDoc').style.setProperty('--ovz',1);
      showTab('view');
      $('ovBody').scrollTop=0;
      hideNotice();
      easyMaybeOfferDefaultHandler();
      return true;
    }catch(e){
      hideNotice();
      console.error(e);
      alert(T('Không mở được "')+name+'":\n'+(e&&e.message||e));
      return false;
    }
  }
  /* Định tuyến chung: PDF -> trình xem PDF, Word/Excel -> khung mới, ảnh -> trình xem ảnh có nút Chỉnh sửa */
  async function prepareOfficeReplacement(){
    if(!officeOpen)return true;
    refreshOfficeDirty();
    if(!ofDirty)return closeOffice(true);
    if(confirm(T('Tài liệu Office đang có thay đổi chưa lưu. Nhấn OK để LƯU BẢN SAO trước khi mở tệp khác. Nhấn Hủy để chọn Bỏ thay đổi hoặc Tiếp tục sửa.'))){
      const ok=await ofSave();
      if(!ok){showNotice(T('Chưa có xác nhận lưu thành công nên EasyPDF giữ tài liệu hiện tại để tránh mất dữ liệu.'),5200);return false;}
      return closeOffice(true);
    }
    if(confirm(T('Bỏ các thay đổi chưa lưu và mở tệp khác? Nhấn Hủy để tiếp tục sửa tài liệu hiện tại.')))return closeOffice(true);
    return false;
  }
  async function openAny(f,opts={}){
    if(!f)return false;
    if(easyBlockedBySave())return false;
    if(window.easyIfcRoute){const ifcR=await window.easyIfcRoute(f);if(ifcR!==null)return ifcR;} /* v2.89: mô hình IFC -> module IFC */
    if(window.__easyHomeAction&&!isPdf(f))window.__easyHomeAction='';   /* v3.26: mọi hành động chờ PDF */
    if(isImg(f)){if(typeof photoOpenFile==='function')return photoOpenFile(f,{mode:'view'});}
    if(isPdf(f)){
      if(officeOpen&&!(await prepareOfficeReplacement()))return false;
      const candidateHandle=Object.prototype.hasOwnProperty.call(opts,'candidateHandle')?opts.candidateHandle:null;
      return await loadFile(f,{candidateHandle});
    }
    if(isOffice(f)){
      if(officeOpen&&!(await prepareOfficeReplacement()))return false;
      const rcRes=pdfDoc?await loadOfficeAfterClose(f):await loadOffice(f);   /* v2.91: ghi lịch sử khi mở thành công */
      if(rcRes){try{easyRcOpened('',f);}catch(_){}}
      return rcRes;
    }
    alert(T('Định dạng tệp này chưa được EasyPDF hỗ trợ.'));return false;
  }
  async function loadOfficeAfterClose(f){
    if(!confirm(T('Đang mở một PDF. Đóng PDF hiện tại để xem "')+f.name+'"?'))return false;
    if(!(await closeFile()))return false;
    return await loadOffice(f);
  }
  window.openAny=openAny;window.loadOffice=loadOffice;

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

  /* Nút ✕ trên thanh dùng chung: đang mở Word/Excel thì đóng tài liệu đó */
  $('btnClose').addEventListener('click',e=>{
    if(officeOpen&&!pdfDoc){e.stopImmediatePropagation();e.preventDefault();closeOffice();}
  },true);
  $('ovSave').onclick=()=>ofSave();
  $('ovPdf').onclick=()=>ofExportPdf();
  $('ovZoomIn').onclick=()=>ovSetZoom(.15);
  $('ovZoomOut').onclick=()=>ovSetZoom(-.15);
  /* ================== HẾT KHỐI WORD / EXCEL ================== */


  /* ================== SỬA TÀI LIỆU WORD / EXCEL — v2.22 ==================
     Ghi .docx bằng JSZip sẵn có trong app (không thêm thư viện).
     Ghi .xlsx bằng chính SheetJS đã nạp để xem. */
  let ofEditing=false,ofDirty=false,oxCapped=false;
  let officeDocumentId=0,officeRevision=0,officeSavedRevision=0,officeSaveInProgress=false,officeSaveWasEditing=false;
  let oxActiveEdit=null,wordBaseline=null;
  function officeHasPendingEdit(){return !!(oxActiveEdit&&oxActiveEdit.documentId===officeDocumentId&&oxActiveEdit.changed);}
  function refreshOfficeDirty(){
    ofDirty=(officeRevision!==officeSavedRevision)||officeHasPendingEdit();
    try{window.easyNotifyBackState?.();}catch(_){}
    return ofDirty;
  }
  function markOfficeMutation(){officeRevision++;refreshOfficeDirty();}
  function markOfficePendingEdit(){refreshOfficeDirty();}

  /* ---------- Bộ ghi .docx ---------- */
  const X_ESC=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
                          .replace(/"/g,'&quot;').replace(/'/g,'&apos;');
  function px2half(px){return Math.max(8,Math.round(px*1.5));}   // px -> nửa point
  function hex6(c){
    if(!c)return null;
    const m=String(c).match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    if(m)return ((+m[1])<<16|(+m[2])<<8|(+m[3])).toString(16).padStart(6,'0').toUpperCase();
    const h=String(c).match(/^#([0-9a-f]{6})$/i);
    return h?h[1].toUpperCase():null;
  }
  let OF_BASE=null;                       // định dạng mặc định của khung xem -> không ghi vào file
  function ofBaseStyle(){
    const st=getComputedStyle($('ovDoc'));
    return {fam:(st.fontFamily||'').split(',')[0].replace(/["']/g,'').trim(),
            size:Math.round(parseFloat(st.fontSize)||15),
            color:hex6(st.color)};
  }
  function hasTag(el,re){
    let n=el;
    while(n&&n.id!=='ovDoc'){if(n.tagName&&re.test(n.tagName))return true;n=n.parentElement;}
    return false;
  }
  function runProps(el){
    const st=getComputedStyle(el);
    const B=OF_BASE||{};
    const out=[];
    const fam=(st.fontFamily||'').split(',')[0].replace(/["']/g,'').trim();
    if(fam&&fam!==B.fam)out.push(`<w:rFonts w:ascii="${X_ESC(fam)}" w:hAnsi="${X_ESC(fam)}" w:cs="${X_ESC(fam)}"/>`);
    const wgt=parseInt(st.fontWeight,10);
    if(wgt>=600||st.fontWeight==='bold'||hasTag(el,/^(B|STRONG|TH)$/))out.push('<w:b/>');
    if(st.fontStyle==='italic'||hasTag(el,/^(I|EM)$/))out.push('<w:i/>');
    if((st.textDecorationLine||st.textDecoration||'').indexOf('underline')>=0||hasTag(el,/^U$/))
      out.push('<w:u w:val="single"/>');
    const col=hex6(st.color);
    if(col&&col!=='000000'&&col!==B.color)out.push(`<w:color w:val="${col}"/>`);
    const fs=Math.round(parseFloat(st.fontSize)||15);
    if(fs!==B.size)out.push(`<w:sz w:val="${px2half(fs)}"/><w:szCs w:val="${px2half(fs)}"/>`);
    return out.length?`<w:rPr>${out.join('')}</w:rPr>`:'';
  }
  function jcOf(el){
    const a=getComputedStyle(el).textAlign;
    if(a==='center')return '<w:jc w:val="center"/>';
    if(a==='right')return '<w:jc w:val="right"/>';
    if(a==='justify')return '<w:jc w:val="both"/>';
    return '';
  }
  function dataUrlBytes(u){
    const i=u.indexOf(',');
    const bin=atob(u.slice(i+1));
    const a=new Uint8Array(bin.length);
    for(let k=0;k<bin.length;k++)a[k]=bin.charCodeAt(k);
    return a;
  }
  function docxBuild(root){
    /* v2.96: khối đầu/chân trang của .doc chỉ để xem, không đưa vào thân văn bản khi lưu */
    try{if(root&&root.querySelector&&root.querySelector('[data-owd-hf]')){root=root.cloneNode(true);root.querySelectorAll('[data-owd-hf]').forEach(e=>e.remove());}}catch(_){}
    OF_BASE=ofBaseStyle();
    const media=[],rels=[];
    let rid=1;
    function addImage(img){
      const src=img.getAttribute('src')||'';
      if(!/^data:image\/(png|jpe?g|gif)/i.test(src))return null;
      const ext=/png/i.test(src.slice(5,20))?'png':/gif/i.test(src.slice(5,20))?'gif':'jpeg';
      const name='image'+(media.length+1)+'.'+(ext==='jpeg'?'jpg':ext);
      media.push({name,data:dataUrlBytes(src),ext});
      const id='rId'+(++rid);
      rels.push(`<Relationship Id="${id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/${name}"/>`);
      const wpx=Math.min(600,img.naturalWidth||img.width||300);
      const hpx=Math.round((img.naturalHeight||img.height||200)*(wpx/(img.naturalWidth||img.width||300)));
      const cx=Math.round(wpx*9525),cy=Math.round(hpx*9525);
      return `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0">`+
        `<wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${media.length}" name="${name}"/>`+
        `<a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">`+
        `<pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">`+
        `<pic:nvPicPr><pic:cNvPr id="${media.length}" name="${name}"/><pic:cNvPicPr/></pic:nvPicPr>`+
        `<pic:blipFill><a:blip r:embed="${id}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>`+
        `<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm>`+
        `<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic>`+
        `</a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;
    }
    function runsOf(node){
      let out='';
      node.childNodes.forEach(n=>{
        if(n.nodeType===3){
          const t=n.nodeValue;if(t==null||t==='')return;
          // v2.72: giữ cả text node chỉ chứa khoảng trắng để không dính "AlphaBeta" khi hai run khác định dạng.
          out+=`<w:r>${runProps(n.parentElement||node)}<w:t xml:space="preserve">${X_ESC(t)}</w:t></w:r>`;
        }else if(n.nodeType===1){
          const tag=n.tagName.toLowerCase();
          if(tag==='br'){out+='<w:r><w:br/></w:r>';return;}
          if(tag==='img'){const r=addImage(n);if(r)out+=r;return;}
          if(tag==='table')return;                        // bảng xử lý ở mức khối
          out+=runsOf(n);
        }
      });
      return out;
    }
    function para(el,extra){
      const r=runsOf(el);
      const jc=jcOf(el);
      if(!r&&!extra)return `<w:p>${jc?`<w:pPr>${jc}</w:pPr>`:''}</w:p>`;
      return `<w:p>${jc?`<w:pPr>${jc}</w:pPr>`:''}${r}${extra||''}</w:p>`;
    }
    function tableXml(tb){
      const rows=[...tb.querySelectorAll('tr')];
      if(!rows.length)return '';
      let cols=0;
      rows.forEach(r=>{let c=0;[...r.children].forEach(td=>c+=(+td.getAttribute('colspan')||1));cols=Math.max(cols,c);});
      const grid='<w:tblGrid>'+Array(cols).fill(`<w:gridCol w:w="${Math.floor(9360/cols)}"/>`).join('')+'</w:tblGrid>';
      const body=rows.map(r=>{
        const cells=[...r.children].map(td=>{
          const span=+td.getAttribute('colspan')||1;
          const inner=[...td.children].filter(c=>/^(p|div|h[1-6])$/i.test(c.tagName));
          const content=inner.length?inner.map(c=>para(c)).join(''):para(td);
          return `<w:tc><w:tcPr><w:tcW w:w="${Math.floor(9360/cols)*span}" w:type="dxa"/>`+
                 (span>1?`<w:gridSpan w:val="${span}"/>`:'')+'</w:tcPr>'+content+'</w:tc>';
        }).join('');
        return `<w:tr>${cells}</w:tr>`;
      }).join('');
      return `<w:tbl><w:tblPr><w:tblW w:w="9360" w:type="dxa"/><w:tblBorders>`+
        ['top','left','bottom','right','insideH','insideV'].map(k=>`<w:${k} w:val="single" w:sz="6" w:color="7F98B0"/>`).join('')+
        `</w:tblBorders></w:tblPr>${grid}${body}</w:tbl>`;
    }
    let body='';
    [...root.childNodes].forEach(el=>{
      if(el.nodeType===3){const t=el.nodeValue||'';if(t.trim())body+=`<w:p><w:r><w:t xml:space="preserve">${X_ESC(t)}</w:t></w:r></w:p>`;return;}
      if(el.nodeType!==1)return;
      const tag=el.tagName.toLowerCase();
      if(tag==='table')body+=tableXml(el)+'<w:p/>';
      else if(/^(p|div|h[1-6]|li|blockquote|pre)$/.test(tag))body+=para(el);
      else if(/^(ul|ol)$/.test(tag))[...el.children].forEach(li=>body+=para(li));
      else body+=para(el);
    });
    if(!body)body='<w:p/>';
    const doc=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
 xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"
 xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing">
<w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/>
<w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1418" w:header="709" w:footer="709" w:gutter="0"/>
</w:sectPr></w:body></w:document>`;
    const ctypes=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
<Default Extension="xml" ContentType="application/xml"/>
<Default Extension="png" ContentType="image/png"/>
<Default Extension="jpg" ContentType="image/jpeg"/>
<Default Extension="gif" ContentType="image/gif"/>
<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
</Types>`;
    const mainRels=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`;
    const docRels=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
${rels.join('')}</Relationships>`;
    const styles=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/>
<w:sz w:val="26"/></w:rPr></w:rPrDefault></w:docDefaults>
<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>
</w:styles>`;
    const zip=new JSZip();
    zip.file('[Content_Types].xml',ctypes);
    zip.folder('_rels').file('.rels',mainRels);
    const wd=zip.folder('word');
    wd.file('document.xml',doc);
    wd.file('styles.xml',styles);
    wd.folder('_rels').file('document.xml.rels',docRels);
    if(media.length){const md=wd.folder('media');media.forEach(m=>md.file(m.name,m.data));}
    return zip.generateAsync({type:'uint8array',compression:'DEFLATE'});
  }

  /* ---------- Bật / tắt chế độ sửa ---------- */
  function oxWorkbookHasFormulas(){
    if(!oxWb)return false;
    return oxWb.SheetNames.some(sn=>{const ws=oxWb.Sheets[sn]||{};return Object.keys(ws).some(k=>k[0]!=='!'&&ws[k]&&ws[k].f!=null);});
  }
  function oxSyncCalcState(){
    const e=$('oxCalcState');if(!e)return;
    if(!oxWb){e.textContent='';return;}
    const has=oxWorkbookHasFormulas();
    e.textContent=has?(oxNeedsCalc?T('⚠ Chưa tính lại — Excel sẽ tính khi mở file'):T('Công thức: hiển thị giá trị đã lưu; app không có engine tính lại.')):T('Không phát hiện công thức trong workbook.');
  }
  function oxCellInfo(td){
    const m=(td&&td.id||'').match(/^sjs-(.+)$/);if(!m||!oxWb)return null;
    const addr=m[1],sheetName=oxWb.SheetNames[oxIdx],ws=oxWb.Sheets[sheetName],cell=ws&&ws[addr];return {addr,sheetName,sheetIndex:oxIdx,ws,cell};
  }
  function oxEditorRawValue(info,td){
    return info&&info.cell&&info.cell.f!=null?'='+info.cell.f:(info&&info.cell&&info.cell.v!=null?String(info.cell.v):String(td&&td.textContent||'').trim());
  }
  function oxCellDisplayValue(cell){
    if(!cell)return '';
    if(cell.f!=null&&cell.v==null)return '='+cell.f;
    try{if(window.XLSX&&XLSX.utils&&typeof XLSX.utils.format_cell==='function')return String(XLSX.utils.format_cell(cell));}catch(_){}
    return cell.v==null?'':String(cell.v);
  }
  /* Chú thích công thức: không chiếm chỗ thường trực trên thanh. Chạm vào ô CÓ công thức
     thì nổi lên 4 giây rồi tự tắt; chạm vào ô địa chỉ (K12...) để xem lại. Cùng một ô
     chạm lại trong 25 giây thì không bật lại, tránh phiền khi sửa liên tiếp. */
  let oxTipTimer=0,oxTipAt=0,oxTipFor='';
  function oxHideTip(){const t=$('oxTip');if(t)t.classList.remove('on');clearTimeout(oxTipTimer);}
  function oxShowTip(force){
    const t=$('oxTip'),src=$('oxCalcState');
    if(!t||!src||!src.textContent)return;
    const bar=$('oxFormulaBar').getBoundingClientRect();
    t.style.top=Math.round(bar.bottom+6)+'px';
    t.textContent=src.textContent;
    t.classList.remove('on');void t.offsetWidth;t.classList.add('on');
    clearTimeout(oxTipTimer);oxTipTimer=setTimeout(oxHideTip,4000);
    oxTipAt=Date.now();
  }
  function oxMaybeTip(x){
    if(!x||!x.cell||x.cell.f==null){oxHideTip();return;}
    const key=x.sheetIndex+'!'+x.addr;
    if(key===oxTipFor&&Date.now()-oxTipAt<25000)return;
    oxTipFor=key;oxShowTip(false);
  }
  document.addEventListener('click',e=>{
    if(e.target&&e.target.id==='oxCellAddr'){e.stopPropagation();oxShowTip(true);}
    else if($('oxTip')&&$('oxTip').classList.contains('on')&&!(e.target.closest&&e.target.closest('#oxTip')))
      {/* chạm chỗ khác thì để tự tắt, không cần làm gì */}
  },true);
  $('oxTip').addEventListener('click',oxHideTip);window.__oxHideTip=oxHideTip;
  function oxSetSelectedCell(td,{preserveFormula=false}={}){
    const x=oxCellInfo(td);if(!x)return null;
    oxActiveCell=td;$('oxCellAddr').textContent=x.addr;
    if(!preserveFormula)$('oxFormulaInput').value=oxEditorRawValue(x,td);
    oxSyncCalcState();oxMaybeTip(x);return x;
  }
  function restoreOfficeEditFocus(edit){
    try{if(edit&&edit.surface==='formula')$('oxFormulaInput').focus();else edit&&edit.td&&edit.td.focus();}catch(_){}
  }
  function beginCellSessionIfNeeded(td,surface='cell'){
    const x=oxCellInfo(td);if(!x||!ofEditing||officeSaveInProgress)return null;
    if(oxActiveEdit&&oxActiveEdit.documentId===officeDocumentId&&oxActiveEdit.sheetName===x.sheetName&&oxActiveEdit.address===x.addr&&oxActiveEdit.surface===surface)return oxActiveEdit;
    const initial=surface==='formula'?oxEditorRawValue(x,td):String(td.textContent||'');
    oxActiveEdit={documentId:officeDocumentId,sheetName:x.sheetName,address:x.addr,td,surface,
      originalCell:x.cell?{...x.cell}:null,initialText:initial,pendingText:initial,changed:false,composing:false};
    return oxActiveEdit;
  }
  function renderCommittedCell(edit,cell){
    if(!edit)return;
    const sameDoc=edit.documentId===officeDocumentId,sameSheet=oxWb&&oxWb.SheetNames[oxIdx]===edit.sheetName;
    let td=edit.td;
    if(sameDoc&&sameSheet){
      const byId=document.getElementById('sjs-'+edit.address);if(byId&&$('ovDoc').contains(byId))td=byId;
      if(td&&$('ovDoc').contains(td))td.textContent=oxCellDisplayValue(cell);
    }
    if(sameDoc&&sameSheet&&oxActiveCell&&(oxActiveCell===edit.td||oxActiveCell.id==='sjs-'+edit.address)){
      oxActiveCell=td||oxActiveCell;$('oxCellAddr').textContent=edit.address;
      if(!oxActiveEdit||oxActiveEdit===edit||oxActiveEdit.surface!=='formula')$('oxFormulaInput').value=cell&&cell.f!=null?'='+cell.f:(cell&&cell.v!=null?String(cell.v):'');
    }
    oxSyncCalcState();
  }
  function oxFocusCell(td){
    if(!td)return false;
    if(ofEditing&&oxActiveEdit&&oxActiveEdit.td!==td){
      if(!commitCellEdit(oxActiveEdit))return false;
      if(oxActiveEdit&&oxActiveEdit.changed)return false;
      oxActiveEdit=null;
    }
    const x=oxSetSelectedCell(td);if(!x)return false;
    if(ofEditing&&!oxActiveEdit)beginCellSessionIfNeeded(td,'cell');
    return true;
  }
  function selectCellForEditing(td){
    if(!td)return false;
    if(oxActiveEdit&&oxActiveEdit.td!==td){
      if(!commitCellEdit(oxActiveEdit))return false;
      oxActiveEdit=null;
    }
    const x=oxSetSelectedCell(td);if(!x)return false;
    if(ofEditing)beginCellSessionIfNeeded(td,'cell');
    return true;
  }
  function oxLocaleNumber(raw){
    const s=String(raw||'').trim().replace(/\u00a0/g,' ');if(!s)return {ok:false};
    const commaDecimal=['vi','id'].includes(String(window.LANG||LANG||'vi').toLowerCase());
    let t=s.replace(/\s+/g,'');const sign=/^[+-]/.test(t)?t[0]:'';if(sign)t=t.slice(1);
    if(!t||!/^[0-9.,]+$/.test(t))return{ok:false};
    const dots=(t.match(/\./g)||[]).length,commas=(t.match(/,/g)||[]).length;
    let normalized='';
    if(dots&&commas){
      const dec=commaDecimal?',':'.',grp=commaDecimal?'.':',';
      if((t.match(new RegExp('\\'+dec,'g'))||[]).length!==1)return{ok:false};
      const parts=t.split(dec);let ip=parts[0],fp=parts[1];
      const gx=grp==='.'?/^\d{1,3}(?:\.\d{3})+$/:/^\d{1,3}(?:,\d{3})+$/;
      if(ip.includes(grp)){if(!gx.test(ip))return{ok:false};ip=ip.split(grp).join('');}
      if(!/^\d+$/.test(ip)||!/^\d*$/.test(fp))return{ok:false};normalized=ip+'.'+fp;
    }else if(commas){
      if(commas>1){
        if(!commaDecimal&&/^\d{1,3}(?:,\d{3})+$/.test(t))normalized=t.replace(/,/g,'');else return{ok:false};
      }else{
        const [a,b='']=t.split(',');if(!/^\d+$/.test(a)||!/^\d*$/.test(b))return{ok:false};
        if(commaDecimal)normalized=a+'.'+b;
        else if(/^\d{1,3}$/.test(a)&&/^\d{3}$/.test(b))normalized=a+b; else return{ok:false};
      }
    }else if(dots){
      if(dots>1){
        if(commaDecimal&&/^\d{1,3}(?:\.\d{3})+$/.test(t))normalized=t.replace(/\./g,'');else return{ok:false};
      }else{
        const [a,b='']=t.split('.');if(!/^\d+$/.test(a)||!/^\d*$/.test(b))return{ok:false};
        normalized=a+'.'+b;
      }
    }else normalized=t;
    const n=Number((sign||'')+normalized);return Number.isFinite(n)?{ok:true,value:n}:{ok:false};
  }
  function oxParseExplicitCellInput(raw,old){
    const txt=String(raw==null?'':raw).replace(/ /g,' ').trim();const cell={...(old||{})};
    delete cell.w;delete cell.h;delete cell.r;delete cell.F;
    if(/^=/.test(txt)){delete cell.v;cell.t='n';cell.f=txt.slice(1);return{ok:true,cell,needsCalc:true};}
    delete cell.f;
    if(old&&old.t==='s'){cell.t='s';cell.v=txt;return{ok:true,cell};}
    if(/^[-+]?0\d+$/.test(txt)||/^[-+]?\d{16,}$/.test(txt)){cell.t='s';cell.v=txt;return{ok:true,cell};}
    if(old&&old.t==='b'&&/^(true|false)$/i.test(txt)){cell.t='b';cell.v=/^true$/i.test(txt);return{ok:true,cell};}
    if(/%$/.test(txt)){
      const n=oxLocaleNumber(txt.slice(0,-1));if(!n.ok)return{ok:false,message:T('Số phần trăm không hợp lệ theo ngôn ngữ hiện tại.')};
      cell.t='n';cell.v=n.value/100;if(!cell.z||!/%/.test(cell.z))cell.z='0.00%';return{ok:true,cell};
    }
    const n=oxLocaleNumber(txt);if(n.ok){cell.t='n';cell.v=n.value;return{ok:true,cell};}
    cell.t='s';cell.v=txt;return{ok:true,cell};
  }
  function commitCellEdit(edit){
    if(!edit||!edit.changed)return true;
    if(edit.composing){showNotice(T('Hãy hoàn tất ký tự đang gõ trước khi tiếp tục.'),2600);return false;}
    if(!ofEditing||officeSaveInProgress)return false;
    if(edit.documentId!==officeDocumentId)return false;
    const ws=oxWb&&oxWb.Sheets&&oxWb.Sheets[edit.sheetName];if(!ws)return false;
    if(edit.pendingText===edit.initialText){edit.changed=false;refreshOfficeDirty();return true;}
    const parsed=oxParseExplicitCellInput(edit.pendingText,edit.originalCell||{});
    if(!parsed.ok){showNotice(parsed.message||T('Giá trị ô không hợp lệ.'),4000);return false;}
    ws[edit.address]=parsed.cell;
    const sheetIndex=oxWb.SheetNames.indexOf(edit.sheetName);if(sheetIndex<0)return false;
    oxEdits.add(sheetIndex+'|'+edit.address);
    if(parsed.needsCalc||oxWorkbookHasFormulas())oxNeedsCalc=true;
    edit.changed=false;markOfficeMutation();renderCommittedCell(edit,parsed.cell);
    return true;
  }
  function oxApplyCellEdit(td,forcedText,opts={}){
    /* API tương thích: mọi ghi dữ liệu đều đi qua snapshot sheet/address của phiên sửa. */
    const edit=opts.edit||oxActiveEdit;if(!edit)return true;
    if(td&&edit.td!==td)return false;
    if(forcedText!=null){edit.pendingText=String(forcedText);edit.changed=edit.pendingText!==edit.initialText;}
    return commitCellEdit(edit);
  }
  function commitActiveOfficeEdit(){
    if(!$('ovDoc').classList.contains('ox')||!oxActiveEdit)return true;
    const edit=oxActiveEdit;
    if(edit.documentId!==officeDocumentId){oxActiveEdit=null;refreshOfficeDirty();return true;}
    const ok=commitCellEdit(edit);
    if(ok){oxActiveEdit=null;refreshOfficeDirty();}
    return ok;
  }
  function officeFreezeEditing(lock){
    const doc=$('ovDoc'),fi=$('oxFormulaInput'),tog=$('ovEditToggle'),sv=$('ovSave');
    if(lock){officeSaveWasEditing=ofEditing;if(tog)tog.disabled=true;if(sv)sv.disabled=true;if(fi)fi.readOnly=true;
      if(doc.classList.contains('ow'))doc.contentEditable='false';else doc.querySelectorAll('td,th').forEach(td=>td.contentEditable='false');
    }else{if(tog)tog.disabled=false;if(sv)sv.disabled=false;if(fi)fi.readOnly=!ofEditing;
      if(doc.classList.contains('ow'))doc.contentEditable=ofEditing?'true':'false';else doc.querySelectorAll('td,th').forEach(td=>td.contentEditable=ofEditing?'true':'false');}
  }
  function ofSetEdit(on){
    if(!on&&ofEditing&&!commitActiveOfficeEdit())return false;
    if(on&&officeSaveInProgress){showNotice(T('Đang lưu tài liệu; chưa thể bật sửa.'),2600);return false;}
    if(on&&$('ovDoc').classList.contains('op')){showNotice(T('Bản PowerPoint chỉ để xem — chưa sửa được.'),2800);return false;}
    if(on&&$('ovDoc').classList.contains('ow')&&!wordEditWarned){
      if(!confirm(T('Chế độ sửa Word hiện là CHỈNH SỬA CƠ BẢN. Khi lưu, EasyPDF tạo BẢN SAO DOCX mới và có thể không giữ nguyên header/footer, section, numbering, ô gộp dọc và bố cục nâng cao. Tiếp tục sửa?')))return false;
      wordEditWarned=true;
    }
    if(on&&$('ovDoc').classList.contains('ox')&&/^(xlsb|xls|xlt|xlw)$/i.test(oxSourceExt||'')&&!oxLegacyWarned){   /* v3.06 */
      if(!confirm(T('File .xls/.xlsb: khi lưu, EasyPDF tạo file .xlsx MỚI (macro VBA và một phần định dạng sẽ không được giữ). File gốc không bị thay đổi. Tiếp tục sửa?')))return false;
      oxLegacyWarned=true;
    }
    if(on&&window.owFidToBasic)owFidToBasic();               /* v2.94: sửa Word luôn trên bản HTML cơ bản → luồng lưu DOCX không đổi */
    const leavingWord=!on&&ofEditing&&$('ovDoc').classList.contains('ow');
    ofEditing=!!on;document.body.classList.toggle('editing',ofEditing);if(ofEditing)ofCardsOff();
    if(leavingWord&&window.owFidBack)setTimeout(owFidBack,60);
    const doc=$('ovDoc');if(!doc)return false;
    if(doc.classList.contains('ow')){doc.contentEditable=ofEditing?'true':'false';if(ofEditing){try{document.execCommand('styleWithCSS',false,true);}catch(_){}}}
    else doc.querySelectorAll('td,th').forEach(td=>td.contentEditable=ofEditing?'true':'false');
    $('oxFormulaInput').readOnly=!ofEditing;
    const tog=$('ovEditToggle');if(tog){tog.textContent=ofEditing?T('✓ Xong'):T('✏️ Sửa');tog.classList.toggle('primary',ofEditing);tog.setAttribute('aria-label',ofEditing?T('Thoát chế độ sửa'):T('Bật chế độ sửa'));}
    if(!ofEditing){oxActiveEdit=null;refreshOfficeDirty();}
    else if(oxActiveCell&&doc.classList.contains('ox'))beginCellSessionIfNeeded(oxActiveCell,'cell');
    if(ofEditing)showNotice(T('Đã bật chế độ sửa — chạm vào nội dung để gõ.'),2600);
    return true;
  }
  function officeCellFromEvent(e){return e.target&&e.target.closest?e.target.closest('td,th'):null;}
  $('ovDoc').addEventListener('beforeinput',e=>{
    if(!ofEditing||officeSaveInProgress||!$('ovDoc').classList.contains('ox'))return;
    const td=officeCellFromEvent(e);if(!td)return;
    if(!oxActiveEdit||oxActiveEdit.td!==td||oxActiveEdit.surface!=='cell'){
      if(!selectCellForEditing(td)){e.preventDefault();return;}
    }
  });
  $('ovDoc').addEventListener('compositionstart',e=>{
    if(!ofEditing||!$('ovDoc').classList.contains('ox'))return;
    const td=officeCellFromEvent(e);if(!td)return;
    if(!oxActiveEdit||oxActiveEdit.td!==td)selectCellForEditing(td);
    if(oxActiveEdit&&oxActiveEdit.td===td)oxActiveEdit.composing=true;
  });
  $('ovDoc').addEventListener('compositionend',e=>{
    if(!$('ovDoc').classList.contains('ox'))return;
    const td=officeCellFromEvent(e),edit=oxActiveEdit;
    if(td&&edit&&edit.td===td&&edit.surface==='cell'){
      edit.composing=false;edit.pendingText=String(td.textContent||'');edit.changed=edit.pendingText!==edit.initialText;markOfficePendingEdit();
    }
  });
  $('ovDoc').addEventListener('input',e=>{
    if(!ofEditing||officeSaveInProgress)return;
    const td=officeCellFromEvent(e);
    if(td&&$('ovDoc').classList.contains('ox')){
      const edit=oxActiveEdit;
      if(!edit||edit.td!==td||edit.surface!=='cell')return;
      edit.pendingText=String(td.textContent||'');edit.changed=edit.pendingText!==edit.initialText;markOfficePendingEdit();return;
    }
    if($('ovDoc').classList.contains('ow'))markOfficeMutation();
  });
  $('ovDoc').addEventListener('focusin',e=>{
    const td=officeCellFromEvent(e);if(!td||!$('ovDoc').classList.contains('ox'))return;
    if(ofEditing){if(!selectCellForEditing(td))restoreOfficeEditFocus(oxActiveEdit);}
    else oxSetSelectedCell(td);
  });
  $('ovDoc').addEventListener('click',e=>{
    const td=officeCellFromEvent(e);if(!td||!$('ovDoc').classList.contains('ox'))return;
    if(!ofEditing&&oxActiveCell!==td)oxSetSelectedCell(td);
  });
  $('ovDoc').addEventListener('focusout',e=>{
    if(!ofEditing||!$('ovDoc').classList.contains('ox'))return;
    const td=officeCellFromEvent(e),edit=oxActiveEdit;if(!td||!edit||edit.td!==td||edit.surface!=='cell')return;
    if(edit.composing)return;
    /* v2.74: chốt đúng object phiên cũ ngay tại focusout; không timer, không đọc oxActiveEdit của ô kế tiếp. */
    if(!commitCellEdit(edit)){restoreOfficeEditFocus(edit);return;}
    if(oxActiveEdit===edit){oxActiveEdit=null;refreshOfficeDirty();}
  });
  $('oxFormulaInput').addEventListener('focus',e=>{
    if(!ofEditing||officeSaveInProgress||!oxActiveCell)return;
    if(oxActiveEdit&&oxActiveEdit.surface==='cell'){
      if(!commitCellEdit(oxActiveEdit)){restoreOfficeEditFocus(oxActiveEdit);return;}
      oxActiveEdit=null;
    }
    const edit=beginCellSessionIfNeeded(oxActiveCell,'formula');
    if(edit){edit.pendingText=e.target.value;edit.initialText=e.target.value;edit.changed=false;refreshOfficeDirty();}
  });
  $('oxFormulaInput').addEventListener('compositionstart',()=>{if(oxActiveEdit&&oxActiveEdit.surface==='formula')oxActiveEdit.composing=true;});
  $('oxFormulaInput').addEventListener('compositionend',e=>{
    const edit=oxActiveEdit;if(!edit||edit.surface!=='formula')return;
    edit.composing=false;edit.pendingText=e.target.value;edit.changed=edit.pendingText!==edit.initialText;markOfficePendingEdit();
  });
  /* Tự giãn chiều cao theo nội dung. Mã cũ gán .value ở nhiều nơi (chọn ô, đóng tệp...)
     nên chặn ngay ở thuộc tính value để lần gán nào cũng giãn lại, không sót chỗ nào. */
  (function(){
    const fx=$('oxFormulaInput');
    const grow=()=>{
      fx.style.height='auto';
      const max=parseFloat(getComputedStyle(fx).maxHeight)||160;
      fx.style.height=Math.min(fx.scrollHeight+2,max)+'px';
      fx.style.overflowY=fx.scrollHeight+2>max?'auto':'hidden';
    };
    const d=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value');
    Object.defineProperty(fx,'value',{configurable:true,
      get(){return d.get.call(this);},
      set(v){d.set.call(this,v);requestAnimationFrame(grow);}});
    fx.addEventListener('input',()=>{
      // công thức là một dòng: dán vào có xuống dòng thì gộp lại
      const v=d.get.call(fx);
      if(/[\r\n]/.test(v)){const p=fx.selectionStart;d.set.call(fx,v.replace(/[\r\n]+/g,''));try{fx.selectionStart=fx.selectionEnd=Math.max(0,p-1);}catch(_){}}
      grow();
    });
    window.addEventListener('resize',()=>{if($('oxFormulaBar').style.display!=='none')grow();});
    window.oxFxGrow=grow;
  })();
  $('oxFormulaInput').addEventListener('input',e=>{
    if(!ofEditing||officeSaveInProgress)return;
    const edit=oxActiveEdit;if(!edit||edit.surface!=='formula')return;
    edit.pendingText=e.target.value;edit.changed=edit.pendingText!==edit.initialText;markOfficePendingEdit();
  });
  $('oxFormulaInput').addEventListener('keydown',e=>{
    if(e.key!=='Enter')return;
    if(e.isComposing||(oxActiveEdit&&oxActiveEdit.composing))return;
    e.preventDefault();
    if(!ofEditing){showNotice(T('Bật chế độ Sửa trước khi thay đổi công thức/giá trị.'),2600);return;}
    const edit=oxActiveEdit;if(!edit||edit.surface!=='formula')return;
    if(commitCellEdit(edit)){oxActiveEdit=null;refreshOfficeDirty();try{oxActiveCell?.focus();}catch(_){}}
  });
  $('oxFormulaInput').addEventListener('blur',()=>{
    const edit=oxActiveEdit;if(!ofEditing||!edit||edit.surface!=='formula')return;
    if(edit.composing)return;
    if(commitCellEdit(edit)&&oxActiveEdit===edit){oxActiveEdit=null;refreshOfficeDirty();}else if(edit.changed)restoreOfficeEditFocus(edit);
  });
  $('ovEditToggle').onclick=()=>ofSetEdit(!ofEditing);
  function ofCmd(c,v){
    if(officeSaveInProgress){showNotice(T('Đang lưu tài liệu; chưa thể thay đổi nội dung.'),2600);return;}
    if(!ofEditing){showNotice(T('Bật chế độ sửa trước (ô "Bật/tắt sửa").'),2600);return;}
    try{const ok=document.execCommand(c,false,v);if(ok)markOfficeMutation();}catch(e){console.warn(e);}
  }
  function ofPickSize(){
    const v=prompt(T('Cỡ chữ (pt), ví dụ 11, 13, 14, 18:'),'13');
    if(!v)return;
    const pt=parseFloat(v.replace(',','.'));
    if(!(pt>0))return;
    ofCmd('fontSize',7);                          // đặt tạm rồi thay bằng px thật
    const sel=window.getSelection();
    if(sel&&sel.rangeCount){
      $('ovDoc').querySelectorAll('font[size="7"]').forEach(f=>{
        const sp=document.createElement('span');
        sp.style.fontSize=(pt/0.75)+'px';
        sp.innerHTML=f.innerHTML;
        f.replaceWith(sp);
      });
      markOfficeMutation();
    }
  }
  function ofPickFont(){
    const FONTS=['Times New Roman','Arial','Calibri','Tahoma','Verdana','Cambria'];
    const v=prompt(T('Phông chữ:\n')+FONTS.map((f,i)=>(i+1)+'. '+f).join('\n'),'1');
    const i=parseInt(v,10);
    if(i>=1&&i<=FONTS.length)ofCmd('fontName',FONTS[i-1]);
  }
  function ofPickColor(){
    const inp=$('ofColor');
    inp.onchange=()=>ofCmd('foreColor',inp.value);
    inp.click();
  }
  /* ---------- Thao tác dòng/cột cho Excel ---------- */
  function oxTable(){return $('ovDoc').querySelector('table');}
  function oxCurCell(){
    const s=window.getSelection();
    let n=s&&s.anchorNode;
    while(n&&n.nodeType!==1)n=n.parentNode;
    return n?n.closest('td,th'):null;
  }
  function oxStructuralAllowed(){
    if(officeSaveInProgress){showNotice(T('Đang lưu tài liệu; chưa thể thay đổi dòng/cột.'),2600);return false;}
    if(!commitActiveOfficeEdit())return false;
    if(oxCapped){showNotice(T('Bảng đang ở chế độ giới hạn hiển thị. Không thể thêm/xóa dòng hoặc cột vì phần ngoài vùng xem có thể bị ghi sai.'),5200);return false;}
    if(/^(xlsm|xlsb)$/i.test(oxSourceExt)){alert(T('Không cho phép thêm/xóa dòng hoặc cột với file có macro/binary vì thao tác này có thể làm mất macro hoặc cấu trúc workbook. Hãy sửa giá trị ô hoặc dùng Excel để đổi cấu trúc.'));return false;}
    if(oxWorkbookHasFormulas()){alert(T('Workbook có công thức. EasyPDF chưa có engine điều chỉnh tham chiếu công thức khi thêm/xóa dòng hoặc cột, nên thao tác cấu trúc đã được khóa để tránh làm sai dữ liệu.'));return false;}
    return confirm(T('Thao tác này sẽ dựng lại sheet hiện tại khi lưu và có thể đơn giản hóa định dạng nâng cao. Tiếp tục?'));
  }
  function oxAddRow(after){
    if(!oxStructuralAllowed())return;
    const t=oxTable();if(!t)return;
    const cell=oxCurCell();
    const rows=[...t.rows];
    const ref=cell?cell.parentElement:rows[rows.length-1];
    if(!ref)return;
    const tr=document.createElement('tr');
    for(let i=0;i<ref.cells.length;i++){
      const td=document.createElement('td');
      td.contentEditable=ofEditing?'true':'false';
      td.innerHTML='&nbsp;';
      tr.appendChild(td);
    }
    ref.parentNode.insertBefore(tr,after?ref.nextSibling:ref);oxStructuralDirty=true;markOfficeMutation();
  }
  function oxAddCol(){
    if(!oxStructuralAllowed())return;
    const t=oxTable();if(!t)return;
    const cell=oxCurCell();
    const at=cell?cell.cellIndex:(t.rows[0]?t.rows[0].cells.length-1:0);
    [...t.rows].forEach(tr=>{
      const td=document.createElement('td');
      td.contentEditable=ofEditing?'true':'false';
      td.innerHTML='&nbsp;';
      if(tr.cells[at])tr.cells[at].insertAdjacentElement('afterend',td);
      else tr.appendChild(td);
    });oxStructuralDirty=true;markOfficeMutation();
  }
  function oxDelCol(){
    const cell=oxCurCell();
    if(!cell){showNotice(T('Chạm vào một ô thuộc cột cần xóa trước.'),2600);return;}
    if(!oxStructuralAllowed())return;
    const at=cell.cellIndex;
    if(!confirm(T('Xóa cả cột này?')))return;
    const t=oxTable();
    [...t.rows].forEach(tr=>{if(tr.cells[at])tr.deleteCell(at);});oxStructuralDirty=true;markOfficeMutation();
  }
  function oxDelRow(){
    const cell=oxCurCell();
    if(!cell){showNotice(T('Chạm vào một ô trong dòng cần xóa trước.'),2600);return;}
    if(!oxStructuralAllowed())return;
    const tr=cell.parentElement;
    if(tr&&tr.parentNode&&confirm(T('Xóa dòng này?'))){tr.remove();oxStructuralDirty=true;markOfficeMutation();}
  }
  /* ---------- Lưu tài liệu ---------- */
  async function saveOfficeBytes(bytes,name,mime){
    const u8=bytes instanceof Uint8Array?bytes:new Uint8Array(bytes);
    if(!easyAndroidBridge()&&window.showSaveFilePicker){
      try{
        const ext='.'+(name.split('.').pop()||'bin'),h=await showSaveFilePicker({suggestedName:name,types:[{description:'Office document',accept:{[mime]:[ext]}}]});
        const w=await h.createWritable();await w.write(u8);await w.close();return {confirmed:true,name:h.name||name,method:'file-system'};
      }catch(e){if(e&&e.name==='AbortError')return {confirmed:false,cancelled:true,name};console.warn('Office save picker:',e);}
    }
    const st=download(u8,name,mime)||{confirmed:false,name,method:'download'};
    if(st.method==='browser-download'){
      const ok=easyConfirmBrowserDownload(name);
      return {...st,confirmed:ok,userConfirmed:ok};
    }
    return st;
  }
  async function ofSave(){
    refreshOfficeDirty();
    if(officeSaveInProgress){showNotice(T('Đang lưu tài liệu. Vui lòng hoàn tất lần lưu hiện tại trước.'),3000);return false;}
    if(!commitActiveOfficeEdit())return false;
    const doc=$('ovDoc'),base=($('ovName').textContent||'tai-lieu').replace(/\.(doc|docx|xls|xlsx|xlsm|xlsb|xlt|xlw|csv|txt)$/i,'');
    const savedDocumentId=officeDocumentId,savedRevision=officeRevision;
    officeSaveInProgress=true;officeFreezeEditing(true);
    try{
      if(doc.dataset.kind==='txt-capped'){
        showNotice(T('Tệp rất lớn: chỉ hiện phần đầu, không lưu đè được.'),4200);return false;
      }
      if(doc.dataset.kind==='txt'){
        const pre=doc.querySelector('pre.owTxt');
        const text=(pre?pre.innerText:doc.innerText).replace(/\r\n?/g,'\n');
        const bytes=new TextEncoder().encode(text);
        const outName=base+'-da-sua.txt';
        const st=await saveOfficeBytes(bytes,outName,'text/plain');
        if(st.cancelled)return false;
        if(!st.confirmed){showNotice(T('Đã bắt đầu tải "')+outName+T('" nhưng môi trường hiện tại không xác nhận được file đã ghi. EasyPDF vẫn giữ trạng thái chưa lưu để tránh mất dữ liệu.'),6200);return false;}
        if(savedDocumentId===officeDocumentId&&savedRevision===officeRevision)officeSavedRevision=savedRevision;
        refreshOfficeDirty();
        showNotice(T('Đã lưu "')+(st.name||outName)+'".',4200);
        return true;
      }
      if(doc.classList.contains('ow')){
        const exactCopy=officeRevision===0&&wordSourceFile&&wordSourceExt==='docx';
        const baselineCopy=wordBaseline&&wordBaseline.documentId===savedDocumentId&&wordBaseline.revision===savedRevision;
        showNotice((exactCopy||baselineCopy)?T('Đang tạo bản sao Word từ phiên bản đã xác nhận…'):T('Đang tạo file Word chỉnh sửa cơ bản…'),20000);
        const bytes=baselineCopy?new Uint8Array(wordBaseline.bytes).slice():(exactCopy?new Uint8Array(await wordSourceFile.arrayBuffer()):await docxBuild(doc));hideNotice();
        const outName=base+(exactCopy?'-ban-sao.docx':'-da-sua.docx'),st=await saveOfficeBytes(bytes,outName,'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
        if(st.cancelled)return false;
        if(!st.confirmed){showNotice(T('Đã bắt đầu tải "')+outName+T('" nhưng môi trường hiện tại không xác nhận được file đã ghi. EasyPDF vẫn giữ trạng thái chưa lưu để tránh mất dữ liệu.'),6200);return false;}
        const stillCurrent=savedDocumentId===officeDocumentId&&savedRevision===officeRevision;
        if(stillCurrent){officeSavedRevision=savedRevision;wordBaseline={documentId:savedDocumentId,revision:savedRevision,bytes:new Uint8Array(bytes).slice()};refreshOfficeDirty();}
        else refreshOfficeDirty();
        showNotice(stillCurrent?T('Đã lưu bản sao "')+(st.name||outName)+'".':T('Đã lưu phiên bản trước; tài liệu hiện còn thay đổi chưa lưu.'),4200);
        return stillCurrent;
      }
      const X=window.XLSX;if(!X||!oxWb){alert(T('Chưa mở bảng tính.'));return false;}
      showNotice(T('Đang tạo file Excel…'),20000);
      const name=oxWb.SheetNames[oxIdx];let out,preserveMode=false,wasStructural=oxStructuralDirty;const legacyExt=/^(xlsb|xls|xlt|xlw)$/i.test(oxSourceExt||'');
      if(oxStructuralDirty){
        if(oxCapped){hideNotice();alert(T('Bảng này đang được giới hạn hiển thị. Không thể lưu thay đổi cấu trúc.'));return false;}
        if(oxWorkbookHasFormulas()||/^(xlsm|xlsb)$/i.test(oxSourceExt)){hideNotice();alert(T('Đã chặn lưu thay đổi dòng/cột vì workbook có công thức hoặc macro/binary. Hãy hoàn tác thay đổi cấu trúc và chỉ sửa giá trị ô.'));return false;}
        const t=oxTable(),clone=t.cloneNode(true);clone.querySelectorAll('td,th').forEach(td=>{td.removeAttribute('data-v');td.removeAttribute('data-t');td.removeAttribute('data-z');td.removeAttribute('id');});
        oxWb.Sheets[name]=X.utils.table_to_sheet(clone,{raw:true});out=new Uint8Array(X.write(oxWb,{bookType:'xlsx',type:'array',cellStyles:true}));
      }else if(oxSourceFile&&/^(xlsx|xlsm)$/.test(oxSourceExt)){
        out=(oxEdits.size||oxFmts.size)?await oxPatchOriginalXlsx():new Uint8Array(await oxSourceFile.arrayBuffer());preserveMode=true;
      }else{if(legacyExt)Object.values(oxWb.Sheets).forEach(w=>{(w['!cols']||[]).forEach(c=>{if(c&&'level' in c)delete c.level;});for(const k in w){if(k[0]==='!')continue;const c=w[k];if(c&&c.t==='s'&&typeof c.v==='string'&&c.v.indexOf('\r')>=0){c.v=c.v.replace(/\r\n?/g,'\n');if(c.w)c.w=c.v;}}});out=new Uint8Array(X.write(oxWb,{bookType:'xlsx',type:'array',cellStyles:true}));}
      hideNotice();
      const keepMacro=preserveMode&&oxSourceExt==='xlsm',outName=base+'-da-sua.'+(keepMacro?'xlsm':'xlsx'),mime=keepMacro?'application/vnd.ms-excel.sheet.macroEnabled.12':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
      const st=await saveOfficeBytes(out,outName,mime);if(st.cancelled)return false;
      if(!st.confirmed){showNotice(T('Đã bắt đầu tải file Excel nhưng chưa có xác nhận ghi thành công. Trạng thái chưa lưu vẫn được giữ.'),5600);return false;}
      const stillCurrent=savedDocumentId===officeDocumentId&&savedRevision===officeRevision;
      if(stillCurrent){
        officeSavedRevision=savedRevision;oxStructuralDirty=false;
        /* Không xóa oxNeedsCalc: ghi file không đồng nghĩa công thức đã được tính lại. */
        if(!preserveMode){oxEdits.clear();oxFmts.clear();oxSourceFile=null;oxSourceExt='xlsx';}
        if(wasStructural){oxShowSheet(oxIdx);}else oxSyncCalcState();
        refreshOfficeDirty();
      }else refreshOfficeDirty();
      showNotice(stillCurrent?(preserveMode?T('Đã lưu bằng chế độ bảo toàn XLSX — chỉ các ô đã sửa được thay đổi, cấu trúc file gốc được giữ nguyên.'):(legacyExt?T('Đã lưu file .xlsx MỚI (file gốc không bị thay đổi; macro và một phần định dạng không được giữ).'):T('Đã lưu file Excel.'))):T('Đã lưu phiên bản trước; bảng tính hiện còn thay đổi chưa lưu.'),4300);
      return stillCurrent;
    }catch(e){hideNotice();console.error(e);alert(T('Không lưu được: ')+(e&&e.message||e));return false;}
    finally{officeSaveInProgress=false;officeFreezeEditing(false);try{window.easyNotifyBackState?.();}catch(_){}}
  }

  /* ================= v4.3.4 — Excel: ĐỊNH DẠNG ô (ghi vào styles.xml của file gốc) =================
     Mọi thay đổi định dạng chỉ nằm trong oxFmts cho tới khi lưu; lúc lưu mới tạo font/fill/border/numFmt/xf mới trong
     styles.xml và đổi thuộc tính s của ô. Các phần khác của file gốc giữ nguyên. */
  const oxFmts=new Map();   /* 'chỉ số sheet|ĐỊA CHỈ' -> spec {b,i,u,color,fill,ha,va,wrap,nf,bd:{l,r,t,b},reset} */
  const OX_NS_M='http://schemas.openxmlformats.org/spreadsheetml/2006/main';
  const OX_BUILTIN_NF={'General':0,'0':1,'0.00':2,'#,##0':3,'#,##0.00':4,'0%':9,'0.00%':10};
  function oxColNum(s){let n=0;for(const ch of s)n=n*26+(ch.charCodeAt(0)-64);return n-1;}   /* A→0 */
  function oxColLetters(n){let s='';n++;while(n>0){const m=(n-1)%26;s=String.fromCharCode(65+m)+s;n=Math.floor((n-1)/26);}return s;}
  function oxSplitAddr(a){const m=/^([A-Z]+)(\d+)$/.exec(a);return m?{c:oxColNum(m[1]),r:+m[2]-1}:null;}
  function oxMergeSpec(a,b){const o={...(a||{})};for(const k in b){if(k==='bd')o.bd={...(o.bd||{}),...b.bd};else o[k]=b[k];}return o;}
  async function oxSheetPathList(zip){
    const wbFile=zip.file('xl/workbook.xml'),relFile=zip.file('xl/_rels/workbook.xml.rels');
    if(!wbFile||!relFile)throw new Error('Workbook XLSX không hợp lệ.');
    const wbDoc=xmlOf(await wbFile.async('string')),relDoc=xmlOf(await relFile.async('string'));
    const byRid={};oxXmlChildrenByLocal(relDoc.documentElement,'Relationship').forEach(r=>byRid[r.getAttribute('Id')]=r.getAttribute('Target'));
    return oxXmlChildrenByLocal(wbDoc.documentElement,'sheet').map(sh=>{
      const rid=sh.getAttribute('r:id')||sh.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id');
      return {name:sh.getAttribute('name'),path:byRid[rid]?oxResolveZipPath('xl',byRid[rid]):null};
    });
  }
  function oxEnsureCell(sheetDoc,addr){
    const X=window.XLSX,rc=X.utils.decode_cell(addr),row=oxEnsureRow(sheetDoc,rc.r+1);
    let c=[...row.children].find(n=>n.localName==='c'&&n.getAttribute('r')===addr);
    if(!c){
      c=oxXmlEl(sheetDoc,'c');c.setAttribute('r',addr);
      const before=[...row.children].find(n=>n.localName==='c'&&X.utils.decode_cell(n.getAttribute('r')).c>rc.c);
      row.insertBefore(c,before||null);
    }
    return c;
  }
  /* kiểu gốc của ô: s của ô → kiểu dòng (customFormat) → kiểu cột → 0 */
  function oxBaseStyle(sheetDoc,c,addr){
    const s=c.getAttribute('s');if(s!=null&&s!=='')return +s;
    const row=c.parentNode;if(row&&row.getAttribute&&row.getAttribute('customFormat')==='1'&&row.getAttribute('s'))return +row.getAttribute('s');
    const col=oxSplitAddr(addr);
    if(col){for(const e of oxXmlChildrenByLocal(sheetDoc.documentElement,'col')){const mn=+e.getAttribute('min')-1,mx=+e.getAttribute('max')-1;if(col.c>=mn&&col.c<=mx&&e.getAttribute('style'))return +e.getAttribute('style');}}
    return 0;
  }
  function oxStyleEngine(doc){
    const root=doc.documentElement,ORDER=['numFmts','fonts','fills','borders','cellStyleXfs','cellXfs','cellStyles','dxfs','tableStyles','colors','extLst'];
    const mk=n=>doc.createElementNS(OX_NS_M,n);
    const coll=n=>{
      let e=[...root.children].find(k=>k.localName===n);if(e)return e;
      e=mk(n);e.setAttribute('count','0');const oi=ORDER.indexOf(n);
      const before=[...root.children].find(k=>ORDER.indexOf(k.localName)>oi);root.insertBefore(e,before||null);return e;
    };
    const push=(c,el)=>{c.appendChild(el);c.setAttribute('count',String(c.children.length));return c.children.length-1;};
    const fonts=coll('fonts'),fills=coll('fills'),borders=coll('borders'),xfs=coll('cellXfs'),cache=new Map();
    let touched=false;
    const kidOf=(e,n)=>[...e.children].find(k=>k.localName===n);
    const rgb=h=>'FF'+String(h).replace('#','').toUpperCase();
    function fontIdx(base,sp){
      if(sp.b==null&&sp.i==null&&sp.u==null&&!sp.color)return base;
      const f=fonts.children[base]?fonts.children[base].cloneNode(true):mk('font');
      const setFlag=(n,on)=>{const e=kidOf(f,n);if(on&&!e){const x=mk(n);f.insertBefore(x,f.firstChild);}else if(!on&&e)f.removeChild(e);};
      if(sp.b!=null)setFlag('b',sp.b);if(sp.i!=null)setFlag('i',sp.i);
      if(sp.u!=null){const e=kidOf(f,'u');if(sp.u&&!e){const x=mk('u');const after=kidOf(f,'sz');f.insertBefore(x,after||null);}else if(!sp.u&&e)f.removeChild(e);}
      if(sp.color){let c=kidOf(f,'color');if(!c){c=mk('color');const nm=kidOf(f,'name');f.insertBefore(c,nm||null);}['theme','indexed','tint','auto'].forEach(a=>c.removeAttribute(a));c.setAttribute('rgb',rgb(sp.color));}
      const FORD=['b','i','strike','condense','extend','outline','shadow','u','vertAlign','sz','color','name','family','charset','scheme'];   /* đúng thứ tự lược đồ CT_Font */
      [...f.children].sort((a,b)=>FORD.indexOf(a.localName)-FORD.indexOf(b.localName)).forEach(k=>f.appendChild(k));
      touched=true;return push(fonts,f);
    }
    function fillIdx(base,sp){
      if(sp.fill==null)return base;
      if(sp.fill==='none')return 0;
      const f=mk('fill'),p=mk('patternFill');p.setAttribute('patternType','solid');
      const fg=mk('fgColor');fg.setAttribute('rgb',rgb(sp.fill));const bg=mk('bgColor');bg.setAttribute('indexed','64');p.appendChild(fg);p.appendChild(bg);f.appendChild(p);
      touched=true;return push(fills,f);
    }
    function borderIdx(base,bd){
      if(!bd)return base;
      const old=borders.children[base],b=mk('border');
      ['left','right','top','bottom','diagonal'].forEach(side=>{
        const k=side==='left'?'l':side==='right'?'r':side==='top'?'t':side==='bottom'?'b':null;
        let e=old?kidOf(old,side):null;
        if(k&&bd[k]!=null){
          e=mk(side);if(bd[k]){e.setAttribute('style','thin');const c=mk('color');c.setAttribute('auto','1');e.appendChild(c);}
        }else e=e?e.cloneNode(true):mk(side);
        b.appendChild(e);
      });
      touched=true;return push(borders,b);
    }
    function nfId(code){
      if(code==null)return null;
      if(Object.prototype.hasOwnProperty.call(OX_BUILTIN_NF,code))return OX_BUILTIN_NF[code];
      const nf=coll('numFmts');let max=163;
      for(const e of nf.children){const id=+e.getAttribute('numFmtId');if(e.getAttribute('formatCode')===code)return id;if(id>max)max=id;}
      const e=mk('numFmt');e.setAttribute('numFmtId',String(max+1));e.setAttribute('formatCode',code);nf.appendChild(e);nf.setAttribute('count',String(nf.children.length));touched=true;return max+1;
    }
    function derive(base,sp){
      const key=base+'|'+JSON.stringify(sp);if(cache.has(key))return cache.get(key);
      const b0=sp.reset?0:base,src=xfs.children[b0]||xfs.children[0];
      const xf=src?src.cloneNode(true):mk('xf');
      const set=(a,v,flag)=>{xf.setAttribute(a,String(v));if(flag)xf.setAttribute(flag,'1');};
      const fid=fontIdx(+xf.getAttribute('fontId')||0,sp);if(fid!==(+xf.getAttribute('fontId')||0))set('fontId',fid,'applyFont');
      const fl=fillIdx(+xf.getAttribute('fillId')||0,sp);if(fl!==(+xf.getAttribute('fillId')||0))set('fillId',fl,'applyFill');
      const bi=borderIdx(+xf.getAttribute('borderId')||0,sp.bd);if(bi!==(+xf.getAttribute('borderId')||0))set('borderId',bi,'applyBorder');
      const nid=nfId(sp.nf);if(nid!=null)set('numFmtId',nid,'applyNumberFormat');
      if(sp.ha!=null||sp.va!=null||sp.wrap!=null||sp.reset){
        let al=kidOf(xf,'alignment');if(!al){al=mk('alignment');xf.insertBefore(al,xf.firstChild);}
        if(sp.reset){['horizontal','vertical','wrapText'].forEach(a=>al.removeAttribute(a));}
        if(sp.ha!=null){if(sp.ha==='general')al.removeAttribute('horizontal');else al.setAttribute('horizontal',sp.ha);}
        if(sp.va!=null)al.setAttribute('vertical',sp.va);
        if(sp.wrap!=null){if(sp.wrap)al.setAttribute('wrapText','1');else al.removeAttribute('wrapText');}
        xf.setAttribute('applyAlignment','1');
      }
      touched=true;const idx=push(xfs,xf);cache.set(key,idx);return idx;
    }
    return {derive,get touched(){return touched;}};
  }
  /* ================= v4.3.4 — thao tác CẤU TRÚC (sắp xếp, chèn/xóa, biểu đồ) =================
     Cơ chế chung: (1) ghi mọi sửa đổi đang chờ vào byte XLSX (oxMaterialize) → (2) biến đổi trực tiếp XML của file gốc
     → (3) nạp lại bảng tính từ byte mới, giữ sheet đang xem và trạng thái "chưa lưu". File gốc luôn là nguồn sự thật duy nhất. */
  async function oxMaterialize(){
    if(!oxXlsxPreserveOk())throw new Error(T('Tính năng này chỉ dùng cho file .xlsx / .xlsm.'));
    if(oxStructuralDirty)throw new Error(T('Hãy lưu hoặc hoàn tác thay đổi dòng/cột kiểu cũ trước.'));
    if(!commitActiveOfficeEdit())throw new Error(T('Hãy hoàn tất ô đang nhập trước.'));
    /* nhớ kết quả theo (tài liệu, bản sửa): runOp gọi một lần để chụp ảnh hoàn tác, thao tác gọi lại thì dùng luôn, khỏi ghi hai lần */
    const key=officeDocumentId+':'+officeRevision+':'+oxEdits.size+':'+oxFmts.size;
    if(oxMatCache&&oxMatCache.key===key)return oxMatCache.bytes;
    const bytes=(oxEdits.size||oxFmts.size)?await oxPatchOriginalXlsx():new Uint8Array(await oxSourceFile.arrayBuffer());
    oxMatCache={key,bytes};return bytes;
  }
  let oxMatCache=null;
  async function oxReloadBytes(bytes,{sheet=oxIdx,edit=ofEditing}={}){
    const nm=oxSourceFile.name,ty=oxSourceFile.type,zoom=$('ovDoc').style.getPropertyValue('--ovz'),oz=$('ovDoc').style.getPropertyValue('--oxz');
    const f=new File([bytes],nm,{type:ty||'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
    const ok=await loadOffice(f);if(!ok)return false;
    try{if(sheet>0&&sheet<oxWb.SheetNames.length)oxShowSheet(sheet);}catch(_){}
    if(zoom)$('ovDoc').style.setProperty('--ovz',zoom);if(oz)$('ovDoc').style.setProperty('--oxz',oz);
    markOfficeMutation();   /* bản đã đổi so với file gốc trên đĩa → vẫn "chưa lưu" */
    if(edit)ofSetEdit(true);
    return true;
  }
  function oxFullCalcOnLoad(wbDoc){
    let calc=oxXmlChildrenByLocal(wbDoc.documentElement,'calcPr')[0];
    if(!calc){calc=oxXmlEl(wbDoc,'calcPr');wbDoc.documentElement.appendChild(calc);}
    calc.setAttribute('calcMode','auto');calc.setAttribute('fullCalcOnLoad','1');calc.setAttribute('forceFullCalc','1');
  }
  /* ---- vùng dữ liệu hiện tại (như Ctrl+*) và phát hiện dòng tiêu đề, dựa trên mô hình ws ---- */
  function oxCellEmpty(c){return !c||((c.v==null||c.v==='')&&c.f==null);}
  function oxCurrentRegion(ws,r0,c0){
    const X=window.XLSX,at=(r,c)=>ws[X.utils.encode_cell({r,c})];
    const ref=X.utils.decode_range(ws['!ref']||'A1');
    let r1=r0,r2=r0,c1=c0,c2=c0,grew=true;
    const rowHas=(r,a,b)=>{for(let c=a;c<=b;c++)if(!oxCellEmpty(at(r,c)))return true;return false;};
    const colHas=(c,a,b)=>{for(let r=a;r<=b;r++)if(!oxCellEmpty(at(r,c)))return true;return false;};
    while(grew){grew=false;
      if(r1>ref.s.r&&rowHas(r1-1,Math.max(c1-1,0),c2+1)){r1--;grew=true;}
      if(r2<ref.e.r&&rowHas(r2+1,Math.max(c1-1,0),c2+1)){r2++;grew=true;}
      if(c1>0&&colHas(c1-1,Math.max(r1-1,0),r2+1)){c1--;grew=true;}
      if(c2<ref.e.c&&colHas(c2+1,Math.max(r1-1,0),r2+1)){c2++;grew=true;}}
    return {r1,r2,c1,c2};
  }
  function oxDetectHeader(ws,g){
    const X=window.XLSX,at=(r,c)=>ws[X.utils.encode_cell({r,c})];
    if(g.r2<=g.r1)return false;
    let allStr=true,anyData=false;
    for(let c=g.c1;c<=g.c2;c++){const h=at(g.r1,c);if(!oxCellEmpty(h)&&h.t!=='s')allStr=false;const d=at(g.r1+1,c);if(d&&d.t&&d.t!=='s')anyData=true;}
    return allStr&&anyData;
  }
  function oxMergesIn(sheetDoc){
    const X=window.XLSX;return oxXmlChildrenByLocal(sheetDoc.documentElement,'mergeCell').map(m=>X.utils.decode_range(m.getAttribute('ref')));
  }
  /* ---- SẮP XẾP: hoán vị phần tử <c> (giá trị + kiểu + chuỗi dùng chung đi cùng nhau) giữa các dòng ---- */
  async function oxSortApply({r1,c1,r2,c2,keyC,asc,hdr}){
    const X=window.XLSX,idx=oxIdx,ws=oxWb.Sheets[oxWb.SheetNames[idx]];
    const bytes=await oxMaterialize(),zip=await JSZip.loadAsync(bytes),paths=await oxSheetPathList(zip),p=paths[idx];
    if(!p||!p.path)throw new Error(T('Không tìm thấy sheet.'));
    const sheetDoc=xmlOf(await zip.file(p.path).async('string')),d1=r1+(hdr?1:0);
    if(r2-d1<1)throw new Error(T('Cần ít nhất 2 dòng dữ liệu để sắp xếp.'));
    for(const m of oxMergesIn(sheetDoc))if(m.s.r<=r2&&m.e.r>=d1&&m.s.c<=c2&&m.e.c>=c1)throw new Error(T('Vùng có ô gộp — không sắp xếp được (như Excel).'));
    const rowEls=new Map();oxXmlChildrenByLocal(sheetDoc.documentElement,'row').forEach(r=>rowEls.set(+r.getAttribute('r')-1,r));
    const cellsOf=r=>{const re=rowEls.get(r);return re?[...re.children].filter(n=>n.localName==='c'&&(()=>{const cc=oxSplitAddr(n.getAttribute('r'));return cc&&cc.c>=c1&&cc.c<=c2;})()):[];};
    /* công thức: chỉ cho phép loại "cùng dòng" (như =B2*C2, tham chiếu tương đối chỉ trong dòng của ô) — khi ô dời dòng, công thức dịch theo đúng như Excel */
    oxExpandShared(sheetDoc,p.name);
    const fmlBad=()=>new Error(T('Vùng có công thức tham chiếu sang dòng khác, sheet khác hoặc công thức mảng — không sắp xếp tự động được. Hãy chuyển công thức thành giá trị trước.'));
    for(let r=d1;r<=r2;r++)for(const n of cellsOf(r)){
      const fs=oxXmlChildrenByLocal(n,'f');if(!fs.length)continue;
      const f=fs[0];if(f.getAttribute('t')==='array'||f.getAttribute('t')==='dataTable')throw fmlBad();
      let bad=false;
      oxMapRefs(f.textContent||'',p.name,(sheet,ref)=>{
        if(sheet!==p.name){bad=true;return null;}
        const rf=oxParseRef(ref);if(!rf||rf.a.r==null||rf.b.r==null||rf.a.rA||rf.b.rA||rf.a.r!==r||rf.b.r!==r)bad=true;return null;});
      if(bad)throw fmlBad();
    }
    const keyOf=r=>{const c=ws[X.utils.encode_cell({r,c:keyC})];if(oxCellEmpty(c))return null;if(c.t==='n'||c.t==='d')return {k:0,v:+c.v};if(c.t==='b')return {k:2,v:c.v?1:0};return {k:1,v:String(c.w!=null?c.w:c.v)};};
    const col=new Intl.Collator('vi',{sensitivity:'base',numeric:false}),rows=[];
    for(let r=d1;r<=r2;r++)rows.push({r,key:keyOf(r),cells:cellsOf(r)});
    const sgn=asc?1:-1;
    const order=rows.map((x,i)=>({x,i})).sort((a,b)=>{
      const A=a.x.key,B=b.x.key;if(!A&&!B)return a.i-b.i;if(!A)return 1;if(!B)return -1;   /* ô trống luôn xuống cuối */
      let c=A.k!==B.k?A.k-B.k:(A.k===1?col.compare(A.v,B.v):A.v-B.v);
      return c?c*sgn:a.i-b.i;
    }).map(o=>o.x);
    rows.forEach(x=>x.cells.forEach(n=>n.parentNode.removeChild(n)));
    order.forEach((src,i)=>{
      const r=d1+i,row=rowEls.get(r)||(()=>{const nr=oxEnsureRow(sheetDoc,r+1);rowEls.set(r,nr);return nr;})();   /* dùng bảng tra dòng có sẵn: oxEnsureRow quét tuyến tính → bình phương khi sắp xếp hàng chục nghìn dòng */
      src.cells.forEach(n=>{
        const cc=oxSplitAddr(n.getAttribute('r'));
        if(r!==src.r){const f=oxXmlChildrenByLocal(n,'f')[0];if(f&&f.textContent)f.textContent=oxTranslateFormula(f.textContent,p.name,r-src.r,0);}
        n.setAttribute('r',oxColLetters(cc.c)+(r+1));
        const before=[...row.children].find(k=>k.localName==='c'&&oxSplitAddr(k.getAttribute('r')).c>cc.c);row.insertBefore(n,before||null);
      });
    });
    zip.file(p.path,new XMLSerializer().serializeToString(sheetDoc));
    const wbDoc=xmlOf(await zip.file('xl/workbook.xml').async('string'));oxFullCalcOnLoad(wbDoc);zip.file('xl/workbook.xml',new XMLSerializer().serializeToString(wbDoc));
    return zip.generateAsync({type:'uint8array',compression:'DEFLATE'});
  }
  /* ---- CHÈN / XÓA DÒNG, CỘT: dịch lại số dòng/cột trong file gốc + mọi tham chiếu liên quan (như Excel) ---- */
  /* duyệt công thức, gọi fn(sheetName, ref) cho từng tham chiếu ô/vùng; fn trả chuỗi mới (không gồm tên sheet) hoặc null = giữ nguyên */
  const OX_REF_RX=new RegExp("((?:'(?:[^']|'')+'|\\[\\d+\\][A-Za-z_\\u00C0-\\uFFFF][A-Za-z0-9_.\\u00C0-\\uFFFF]*|[A-Za-z_\\u00C0-\\uFFFF][A-Za-z0-9_.\\u00C0-\\uFFFF]*)!)?"+
    "(\\$?[A-Z]{1,3}\\$?\\d+(?::\\$?[A-Z]{1,3}\\$?\\d+)?|\\$?[A-Z]{1,3}:\\$?[A-Z]{1,3}|\\$?\\d+:\\$?\\d+)(?![A-Za-z0-9_(.!\\[])","y");
  function oxMapRefs(f,ctx,fn){
    const L=f.length;let out='',i=0;
    const nameCh=ch=>/[A-Za-z0-9_.À-￿]/.test(ch);
    while(i<L){
      const ch=f[i];
      if(ch==='"'){let j=i+1;while(j<L){if(f[j]==='"'){if(f[j+1]==='"'){j+=2;continue;}break;}j++;}out+=f.slice(i,j+1);i=j+1;continue;}
      if(ch==='['){let d=0,j=i;while(j<L){if(f[j]==='[')d++;else if(f[j]===']'){d--;if(d===0)break;}j++;}
        if(/^\[\d+\]$/.test(f.slice(i,j+1))){OX_REF_RX.lastIndex=i;const m=OX_REF_RX.exec(f);if(m){out+=m[0];i+=m[0].length;continue;}}
        out+=f.slice(i,j+1);i=j+1;continue;}
      if(ch==="'"||/[A-Za-z_$\dÀ-￿]/.test(ch)){
        const prev=i>0?f[i-1]:'';
        if(!(i>0&&nameCh(prev)&&ch!=="'")&&!(prev==='!')){
          OX_REF_RX.lastIndex=i;const m=OX_REF_RX.exec(f);
          if(m){
            const pre=m[1]||'';let sheet=ctx;
            if(pre){let nm=pre.slice(0,-1);if(nm[0]==="'")nm=nm.slice(1,-1).replace(/''/g,"'");sheet=nm[0]==='['?null:nm;}
            const rep=sheet==null?null:fn(sheet,m[2]);
            out+=pre+(rep==null?m[2]:rep);i+=m[0].length;continue;
          }
        }
      }
      out+=ch;i++;
    }
    return out;
  }
  function oxParseRef(s){
    const p=s.split(':');const one=t=>{let m=/^(\$?)([A-Z]{1,3})(\$?)(\d+)$/.exec(t);if(m)return {cA:m[1]==='$',c:oxColNum(m[2]),rA:m[3]==='$',r:+m[4]-1};
      m=/^(\$?)([A-Z]{1,3})$/.exec(t);if(m)return {cA:m[1]==='$',c:oxColNum(m[2]),r:null};
      m=/^(\$?)(\d+)$/.exec(t);if(m)return {rA:m[1]==='$',r:+m[2]-1,c:null};return null;};
    const a=one(p[0]),b=p[1]!=null?one(p[1]):a;return a&&b?{a,b}:null;
  }
  function oxFmtRef(rf){
    const e=x=>(x.c!=null?(x.cA?'$':'')+oxColLetters(x.c):'')+(x.r!=null?(x.rA?'$':'')+(x.r+1):'');
    return e(rf.a)+(rf.b!==rf.a?':'+e(rf.b):'');
  }
  /* ánh xạ một đoạn [s,e] theo phép chèn/xóa; trả [s',e'] hoặc null nếu bị xóa hết */
  function oxMapSpan(s,e,sp){
    const at=sp.at,n=sp.n;
    if(sp.op==='ins')return [s>=at?s+n:s,e>=at?e+n:e];
    const hi=at+n-1;if(e<at)return [s,e];if(s>hi)return [s-n,e-n];
    if(s>=at&&e<=hi)return null;
    return [s<at?s:at,e>hi?e-n:at-1];
  }
  function oxShiftRefStr(txt,sp){   /* 'A1:B3' / '$A$1' / 'A:C' → chuỗi mới hoặc '#REF!' */
    const rf=oxParseRef(txt);if(!rf)return null;const a=rf.a,b=rf.b,isRow=sp.kind==='row';
    const k=isRow?'r':'c';
    if(a[k]==null||b[k]==null)return txt;   /* cột trọn vẹn khi chèn dòng (hoặc ngược lại): không đổi */
    const m=oxMapSpan(Math.min(a[k],b[k]),Math.max(a[k],b[k]),sp);if(!m)return '#REF!';
    const na={...a},nb={...b};if(a[k]<=b[k]){na[k]=m[0];nb[k]=m[1];}else{na[k]=m[1];nb[k]=m[0];}
    if(na[k]<0||nb[k]<0)return '#REF!';
    const out={a:na,b:rf.b===rf.a?na:nb};if(rf.b===rf.a)return oxFmtRef({a:na,b:na});return oxFmtRef(out);
  }
  function oxShiftFormula(f,ctx,tgt,sp){return oxMapRefs(f,ctx,(sheet,ref)=>sheet===tgt?oxShiftRefStr(ref,sp):null);}
  function oxShiftSqref(sq,sp){
    return String(sq).split(/\s+/).filter(Boolean).map(t=>oxShiftRefStr(t,sp)).filter(t=>t&&t!=='#REF!').join(' ');
  }
  function oxTranslateFormula(f,ctx,dr,dc){   /* dịch công thức dùng chung (shared) sang ô khác: chỉ đổi phần tham chiếu tương đối */
    return oxMapRefs(f,ctx,(sheet,ref)=>{const rf=oxParseRef(ref);if(!rf)return null;
      const mv=x=>({...x,c:x.c!=null&&!x.cA?x.c+dc:x.c,r:x.r!=null&&!x.rA?x.r+dr:x.r});
      const na=mv(rf.a),nb=rf.b===rf.a?na:mv(rf.b);return oxFmtRef({a:na,b:rf.b===rf.a?na:nb});});
  }
  function oxExpandShared(sheetDoc,ctx){
    const fs=oxXmlChildrenByLocal(sheetDoc.documentElement,'f').filter(f=>f.getAttribute('t')==='shared');if(!fs.length)return;
    const masters=new Map();
    fs.forEach(f=>{if(f.textContent&&f.getAttribute('si')!=null){const c=f.parentNode,a=oxSplitAddr(c.getAttribute('r'));masters.set(f.getAttribute('si'),{text:f.textContent,r:a.r,c:a.c});}});
    fs.forEach(f=>{
      const m=masters.get(f.getAttribute('si'));const c=f.parentNode,a=oxSplitAddr(c.getAttribute('r'));
      if(m&&!f.textContent)f.textContent=oxTranslateFormula(m.text,ctx,a.r-m.r,a.c-m.c);
      f.removeAttribute('t');f.removeAttribute('si');f.removeAttribute('ref');
    });
  }
  async function oxStructApply({kind,op,at,n}){
    const idx=oxIdx,sp={kind,op,at,n},isRow=kind==='row';
    const bytes=await oxMaterialize(),zip=await JSZip.loadAsync(bytes),paths=await oxSheetPathList(zip),P=paths[idx];
    if(!P||!P.path)throw new Error(T('Không tìm thấy sheet.'));
    const tgt=P.name,relPath=P.path.replace(/([^/]+)$/,'_rels/$1.rels');
    const relDoc=zip.file(relPath)?xmlOf(await zip.file(relPath).async('string')):null;
    const rels=relDoc?oxXmlChildrenByLocal(relDoc.documentElement,'Relationship').map(r=>({id:r.getAttribute('Id'),type:r.getAttribute('Type'),target:r.getAttribute('Target')})):[];
    for(const r of rels){
      if(/\/table$/.test(r.type))throw new Error(T('Sheet có bảng (Table) — chưa hỗ trợ chèn/xóa dòng cột. Hãy dùng Excel cho thao tác này.'));
      if(/threadedComment/i.test(r.type))throw new Error(T('Sheet có bình luận dạng chuỗi (threaded comments) — chưa hỗ trợ chèn/xóa dòng cột.'));
      if(/pivotTable$/.test(r.type))throw new Error(T('Sheet có PivotTable — chưa hỗ trợ chèn/xóa dòng cột.'));
    }
    /* 1. nạp mọi sheet, mở rộng công thức dùng chung */
    const docs=paths.map(()=>null);
    const tgtEsc=tgt.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    for(let i=0;i<paths.length;i++){const p=paths[i];if(!p.path||!zip.file(p.path))continue;
      const raw=await zip.file(p.path).async('string');
      if(i!==idx&&raw.indexOf(tgtEsc)<0&&raw.indexOf(tgtEsc.replace(/'/g,"''"))<0)continue;   /* sheet khác không nhắc tới sheet đích → không cần dịch tham chiếu: bỏ qua cho nhanh */
      docs[i]=xmlOf(raw);oxExpandShared(docs[i],p.name);}
    const doc=docs[idx];if(!doc)throw new Error(T('Không đọc được sheet.'));
    /* 2. công thức + quy tắc dùng công thức ở mọi sheet */
    docs.forEach((d,i)=>{if(!d)return;
      ['f','formula','formula1','formula2'].forEach(tag=>oxXmlChildrenByLocal(d.documentElement,tag).forEach(e=>{const t=e.textContent;if(t)e.textContent=oxShiftFormula(t,paths[i].name,tgt,sp);}));
      if(i===idx)oxXmlChildrenByLocal(d.documentElement,'f').forEach(e=>{const rf=e.getAttribute('ref');if(rf){const s=oxShiftSqref(rf,sp);if(s)e.setAttribute('ref',s);else e.removeAttribute('ref');}});
    });
    /* 3. cấu trúc sheet đích */
    const root=doc.documentElement,sd=oxXmlChildrenByLocal(root,'sheetData')[0];
    if(isRow){
      const lo=at+1,hi=at+n;   /* 1-based */
      [...sd.children].filter(r=>r.localName==='row').forEach(r=>{
        const rn=+r.getAttribute('r');
        if(op==='del'&&rn>=lo&&rn<=hi){sd.removeChild(r);return;}
        const nr=op==='ins'?(rn>=lo?rn+n:rn):(rn>hi?rn-n:rn);
        if(nr!==rn){r.setAttribute('r',String(nr));[...r.children].forEach(c=>{if(c.localName==='c'){const a=oxSplitAddr(c.getAttribute('r'));c.setAttribute('r',oxColLetters(a.c)+nr);}});}
      });
    }else{
      [...sd.children].filter(r=>r.localName==='row').forEach(r=>{
        r.removeAttribute('spans');
        [...r.children].forEach(c=>{if(c.localName!=='c')return;const a=oxSplitAddr(c.getAttribute('r'));
          if(op==='del'&&a.c>=at&&a.c<at+n){r.removeChild(c);return;}
          const nc=op==='ins'?(a.c>=at?a.c+n:a.c):(a.c>=at+n?a.c-n:a.c);if(nc!==a.c)c.setAttribute('r',oxColLetters(nc)+(a.r+1));});
      });
      const cols=oxXmlChildrenByLocal(root,'cols')[0];
      if(cols){[...cols.children].forEach(cc=>{
        const m=oxMapSpan(+cc.getAttribute('min')-1,+cc.getAttribute('max')-1,sp);
        if(!m){cols.removeChild(cc);return;}const toEnd=+cc.getAttribute('max')>=16384;   /* khai báo kéo tới cột cuối (XFD) thì vẫn kéo tới cột cuối sau khi xóa/chèn, như Excel */
        cc.setAttribute('min',String(m[0]+1));cc.setAttribute('max',String(toEnd?16384:Math.min(m[1]+1,16384)));});
        if(!cols.children.length)root.removeChild(cols);}
    }
    /* vùng/danh sách ô: gộp, định dạng có điều kiện, kiểm tra dữ liệu, liên kết, lọc, dimension */
    const fixRef=(el,attr)=>{const v=el.getAttribute(attr);if(!v)return;const s=oxShiftSqref(v,sp);if(s)el.setAttribute(attr,s);else if(el.parentNode)el.parentNode.removeChild(el);};
    oxXmlChildrenByLocal(root,'mergeCell').forEach(e=>{fixRef(e,'ref');if(e.parentNode){const rg=oxParseRef(e.getAttribute('ref')||'');if(rg&&rg.a.r===rg.b.r&&rg.a.c===rg.b.c)e.parentNode.removeChild(e);}});   /* ô gộp co còn 1 ô → bỏ (như Excel) */
    const mergeRects=oxMergesIn(doc);
    const inMerge=(r,c)=>mergeRects.some(m=>m.s.r<=r&&m.e.r>=r&&m.s.c<=c&&m.e.c>=c);
    const mc=oxXmlChildrenByLocal(root,'mergeCells')[0];if(mc){if(!mc.children.length)root.removeChild(mc);else mc.setAttribute('count',String(mc.children.length));}
    oxXmlChildrenByLocal(root,'conditionalFormatting').forEach(e=>fixRef(e,'sqref'));
    oxXmlChildrenByLocal(root,'dataValidation').forEach(e=>fixRef(e,'sqref'));
    const dvs=oxXmlChildrenByLocal(root,'dataValidations')[0];if(dvs){if(!dvs.children.length)root.removeChild(dvs);else dvs.setAttribute('count',String(dvs.children.length));}
    oxXmlChildrenByLocal(root,'hyperlink').forEach(e=>fixRef(e,'ref'));
    const hls=oxXmlChildrenByLocal(root,'hyperlinks')[0];if(hls&&!hls.children.length)root.removeChild(hls);   /* <hyperlinks/> rỗng làm Excel từ chối mở file */
    oxXmlChildrenByLocal(root,'autoFilter').forEach(e=>fixRef(e,'ref'));
    oxXmlChildrenByLocal(root,'dimension').forEach(e=>fixRef(e,'ref'));
    oxXmlChildrenByLocal(root,'protectedRange').forEach(e=>fixRef(e,'sqref'));
    oxXmlChildrenByLocal(root,'ignoredError').forEach(e=>fixRef(e,'sqref'));
    /* 4. dòng/cột mới: kế thừa định dạng dòng trên / cột trái như Excel */
    if(op==='ins'&&at>0){   /* định dạng có điều kiện kề sát phía trước: kéo dài sang dòng/cột mới (Excel chép định dạng dòng trên / cột trái) */
      const k=isRow?'r':'c';
      ['conditionalFormatting','dataValidation'].forEach(tn=>oxXmlChildrenByLocal(root,tn).forEach(e=>{
        const sq=(e.getAttribute('sqref')||'').split(/\s+/).filter(Boolean).map(t=>{const rg=oxParseRef(t);if(!rg||rg.a[k]==null||rg.b[k]==null)return t;
          const lo=Math.min(rg.a[k],rg.b[k]),hi=Math.max(rg.a[k],rg.b[k]);if(hi!==at-1||lo>at-1)return t;
          const a={...rg.a},b={...rg.b};if(rg.a[k]>rg.b[k])a[k]=hi+n;else b[k]=hi+n;return oxFmtRef({a,b});});
        e.setAttribute('sqref',sq.join(' '));}));
    }
    if(op==='ins'){
      if(isRow&&at>0){
        const above=[...sd.children].find(r=>r.localName==='row'&&+r.getAttribute('r')===at);
        for(let k=0;k<n;k++){
          const nr=at+1+k;
          if(!above)continue;
          const row=oxEnsureRow(doc,nr);['ht','customHeight','s','customFormat'].forEach(a=>{if(above.getAttribute(a)!=null)row.setAttribute(a,above.getAttribute(a));});
          [...above.children].forEach(c=>{if(c.localName==='c'&&c.getAttribute('s')&&c.getAttribute('s')!=='0'&&!inMerge(at-1,oxSplitAddr(c.getAttribute('r')).c)){const a=oxSplitAddr(c.getAttribute('r')),nc=oxXmlEl(doc,'c');nc.setAttribute('r',oxColLetters(a.c)+nr);nc.setAttribute('s',c.getAttribute('s'));row.appendChild(nc);}});
        }
      }else if(!isRow&&at>0){
        [...sd.children].filter(r=>r.localName==='row').forEach(r=>{
          const left=[...r.children].find(c=>c.localName==='c'&&oxSplitAddr(c.getAttribute('r')).c===at-1);
          if(!left||!left.getAttribute('s')||left.getAttribute('s')==='0')return;
          const rn=+r.getAttribute('r');if(inMerge(rn-1,at-1))return;
          for(let k=0;k<n;k++){const nc=oxXmlEl(doc,'c');nc.setAttribute('r',oxColLetters(at+k)+rn);nc.setAttribute('s',left.getAttribute('s'));
            const before=[...r.children].find(c=>c.localName==='c'&&oxSplitAddr(c.getAttribute('r')).c>at+k);r.insertBefore(nc,before||null);}
        });
        const cols=oxXmlChildrenByLocal(root,'cols')[0];
        const lc=cols&&[...cols.children].find(cc=>+cc.getAttribute('min')-1<=at-1&&+cc.getAttribute('max')-1>=at-1);
        if(lc&&!(+lc.getAttribute('min')-1<at&&+lc.getAttribute('max')-1>=at+n)){   /* cột trái không phủ cột mới → thêm khai báo cột cho vùng mới */
          const nc=lc.cloneNode(true);nc.setAttribute('min',String(at+1));nc.setAttribute('max',String(at+n));
          const after=[...cols.children].find(cc=>+cc.getAttribute('min')-1>at+n-1);cols.insertBefore(nc,after||null);
        }
      }
    }
    /* 5. hình vẽ gắn ở sheet đích */
    const drel=rels.find(r=>/\/drawing$/.test(r.type));
    if(drel){
      const dp=oxResolveZipPath(P.path.replace(/\/[^/]+$/,''),drel.target);
      const dtxt=zip.file(dp)?await zip.file(dp).async('string'):null;
      if(dtxt&&dtxt.length>(window.__oxDrawBig||1500000)){
        /* hình vẽ rất lớn (có file hàng chục MB): xử lý bằng chuỗi, không dựng DOM — nhanh hơn hàng chục lần */
        const pos=isRow?'row':'col',rxPos=new RegExp('<((?:\\w+:)?)'+pos+'>\\s*(\\d+)\\s*</\\1'+pos+'>');
        const posIn=(blk,tag)=>{const m=new RegExp('<((?:\\w+:)?)'+tag+'>([\\s\\S]*?)</\\1'+tag+'>').exec(blk);if(!m)return null;const q=rxPos.exec(m[2]);return q?+q[2]:null;};
        const shiftTags=(blk)=>blk.replace(/<((?:\w+:)?)(from|to)>[\s\S]*?<\/\1\2>/g,seg=>seg.replace(rxPos,(w,pf,v)=>{const m=oxMapSpan(+v,+v,sp);return '<'+pf+pos+'>'+(m?m[0]:Math.max(0,at))+'</'+pf+pos+'>';}));
        const out=dtxt.replace(/<((?:\w+:)?)(twoCellAnchor|oneCellAnchor)\b[\s\S]*?<\/\1\2>/g,(blk,pf,kind)=>{
          if(op==='del'&&kind==='twoCellAnchor'){const es=/\beditAs="([^"]*)"/.exec(blk.slice(0,blk.indexOf('>')+1));
            if(!es||es[1]==='twoCell'){const f=posIn(blk,'from'),t=posIn(blk,'to');if(f!=null&&t!=null&&f>=at&&t<=at+n-1)return '';}}
          return shiftTags(blk);});
        zip.file(dp,out);
      }else if(dtxt){
        const dd=xmlOf(dtxt),pos=isRow?'row':'col';
        const posOf=a=>{const f=[...a.children].find(k=>k.localName==='from'),t=[...a.children].find(k=>k.localName==='to');const g=e=>{const el=e&&[...e.children].find(k=>k.localName===pos);return el?+el.textContent:null;};return {f:g(f),t:g(t)};};
        oxXmlChildrenByLocal(dd.documentElement,'twoCellAnchor').forEach(a=>{   /* hình "di chuyển và đổi cỡ" nằm trọn vùng bị xóa → xóa luôn như Excel */
          if(op!=='del')return;const es=a.getAttribute('editAs');if(es&&es!=='twoCell')return;const p=posOf(a);
          if(p.f!=null&&p.t!=null&&p.f>=at&&p.t<=at+n-1&&a.parentNode)a.parentNode.removeChild(a);});
        ['from','to'].forEach(tag=>oxXmlChildrenByLocal(dd.documentElement,tag).forEach(e=>{
          const el=[...e.children].find(k=>k.localName===pos);if(!el)return;
          const v=+el.textContent,m=oxMapSpan(v,v,sp);el.textContent=String(m?m[0]:Math.max(0,at));}));
        zip.file(dp,new XMLSerializer().serializeToString(dd));
      }
    }
    /* 5b. ghi chú (comment): dời ô tham chiếu + hộp ghi chú VML; ô bị xóa thì xóa ghi chú */
    const baseDir=P.path.replace(/\/[^/]+$/,'');
    const cellMove=(r0,c0)=>{   /* ô (r0,c0) 0-based → {r,c} mới hoặc null nếu bị xóa */
      const mr=isRow?oxMapSpan(r0,r0,sp):[r0,r0],mc2=isRow?[c0,c0]:oxMapSpan(c0,c0,sp);
      return (mr&&mc2)?{r:mr[0],c:mc2[0]}:null;};
    for(const rl of rels){
      if(/\/comments$/.test(rl.type)){
        const cp=oxResolveZipPath(baseDir,rl.target),cf=zip.file(cp);if(!cf)continue;
        const cd=xmlOf(await cf.async('string'));
        oxXmlChildrenByLocal(cd.documentElement,'comment').forEach(e=>{const a=oxSplitAddr(e.getAttribute('ref')||'');if(!a)return;const m=cellMove(a.r,a.c);
          if(!m){e.parentNode.removeChild(e);return;}e.setAttribute('ref',oxColLetters(m.c)+(m.r+1));});
        zip.file(cp,new XMLSerializer().serializeToString(cd));
      }else if(/\/vmlDrawing$/.test(rl.type)){
        const vp=oxResolveZipPath(baseDir,rl.target),vf=zip.file(vp);if(!vf)continue;
        let vt=await vf.async('string');
        vt=vt.replace(/<v:shape\b[\s\S]*?<\/v:shape>/g,blk=>{
          const mR=/<x:Row>\s*(\d+)\s*<\/x:Row>/.exec(blk),mC=/<x:Column>\s*(\d+)\s*<\/x:Column>/.exec(blk);if(!mR||!mC)return blk;
          const r0=+mR[1],c0=+mC[1],m=cellMove(r0,c0);if(!m)return '';
          const dr=m.r-r0,dc=m.c-c0;
          blk=blk.replace(/<x:Row>\s*\d+\s*<\/x:Row>/,'<x:Row>'+m.r+'</x:Row>').replace(/<x:Column>\s*\d+\s*<\/x:Column>/,'<x:Column>'+m.c+'</x:Column>');
          return blk.replace(/<x:Anchor>([\s\S]*?)<\/x:Anchor>/,(w,a)=>{const v=a.split(',').map(s=>s.trim());if(v.length<8)return w;
            v[0]=+v[0]+dc;v[4]=+v[4]+dc;v[2]=+v[2]+dr;v[6]=+v[6]+dr;if(v[0]<0||v[2]<0)return w;return '<x:Anchor>\n    '+v.join(', ')+'</x:Anchor>';});
        });
        zip.file(vp,vt);
      }
    }
    /* 6. biểu đồ (mọi sheet), tên vùng, calcChain */
    for(const name of Object.keys(zip.files)){
      if(/^xl\/charts\/chart[^/]*\.xml$/.test(name)){
        const cd=xmlOf(await zip.file(name).async('string'));let ch=false;
        oxXmlChildrenByLocal(cd.documentElement,'f').forEach(e=>{const t=e.textContent,nt=oxShiftFormula(t,'',tgt,sp);if(nt!==t){e.textContent=nt;ch=true;}});
        if(ch)zip.file(name,new XMLSerializer().serializeToString(cd));
      }
    }
    const wbDoc=xmlOf(await zip.file('xl/workbook.xml').async('string'));
    oxXmlChildrenByLocal(wbDoc.documentElement,'definedName').forEach(e=>{const t=e.textContent;if(t)e.textContent=oxShiftFormula(t,'',tgt,sp);});
    oxFullCalcOnLoad(wbDoc);zip.file('xl/workbook.xml',new XMLSerializer().serializeToString(wbDoc));
    docs.forEach((d,i)=>{if(d)zip.file(paths[i].path,new XMLSerializer().serializeToString(d));});
    if(zip.file('xl/calcChain.xml')){
      zip.remove('xl/calcChain.xml');
      const ct=zip.file('[Content_Types].xml');if(ct){const t=(await ct.async('string')).replace(/<Override[^>]*PartName="\/xl\/calcChain\.xml"[^>]*\/>/,'');zip.file('[Content_Types].xml',t);}
      const wr=zip.file('xl/_rels/workbook.xml.rels');if(wr){const t=(await wr.async('string')).replace(/<Relationship[^>]*Target="calcChain\.xml"[^>]*\/>/,'');zip.file('xl/_rels/workbook.xml.rels',t);}
    }
    return zip.generateAsync({type:'uint8array',compression:'DEFLATE'});
  }
  /* ---- BIỂU ĐỒ MỚI: sinh tệp biểu đồ (kèm dữ liệu đệm để hiển thị ngay) và gắn vào hình vẽ của sheet ---- */
  const OX_NS_R='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const OX_PAL=['4472C4','ED7D31','A5A5A5','FFC000','5B9BD5','70AD47','264478','9E480E'];
  function oxXe(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
  /* đoán cấu trúc: dòng đầu là tên chuỗi? cột đầu là nhãn? */
  function oxChartGuess(ws,g){
    const X=window.XLSX,at=(r,c)=>ws[X.utils.encode_cell({r,c})],isNum=c=>c&&(c.t==='n'||c.t==='d');
    const isDate=c=>isNum(c)&&c.z&&/[dmy]/i.test(String(c.z).replace(/"[^"]*"|\[[^\]]*\]/g,''))&&!/^0|#/.test(String(c.z));
    const ncol=g.c2-g.c1+1,nrow=g.r2-g.r1+1;
    let hdr=false;if(nrow>=2){let txt=0,num=0;for(let c=g.c1+(ncol>1?1:0);c<=g.c2;c++){const h=at(g.r1,c),d=at(g.r1+1,c);if(h&&h.t==='s')txt++;if(isNum(d))num++;}hdr=txt>0&&num>0;}
    let catCol=false;if(ncol>=2){let t=0,n=0,dt=0;for(let r=g.r1+(hdr?1:0);r<=g.r2;r++){const c=at(r,g.c1);if(!c||c.v==null||c.v==='')continue;n++;if(c.t==='s')t++;else if(isDate(c))dt++;}catCol=n>0&&(t+dt)/n>=0.5;}
    return {hdr,catCol};
  }
  async function oxChartApply({r1,c1,r2,c2,type,title,hdr,catCol,cols}){
    const X=window.XLSX,idx=oxIdx,ws=oxWb.Sheets[oxWb.SheetNames[idx]],at=(r,c)=>ws[X.utils.encode_cell({r,c})];
    const bytes=await oxMaterialize(),zip=await JSZip.loadAsync(bytes),paths=await oxSheetPathList(zip),P=paths[idx];
    if(!P||!P.path)throw new Error(T('Không tìm thấy sheet.'));
    const sname=P.name,q="'"+sname.replace(/'/g,"''")+"'";
    const A=(r,c)=>'$'+oxColLetters(c)+'$'+(r+1),rng=(ra,ca,rb,cb)=>q+'!'+A(ra,ca)+(ra===rb&&ca===cb?'':':'+A(rb,cb));
    const dr1=r1+(hdr?1:0);if(r2<dr1)throw new Error(T('Cần ít nhất 1 dòng dữ liệu.'));
    const vc1=c1+(catCol?1:0);if(c2<vc1)throw new Error(T('Cần ít nhất 1 cột số liệu.'));
    const txt=c=>c==null||c.v==null?'':String(c.w!=null?c.w:c.v);
    const num=c=>c&&(c.t==='n'||c.t==='d')&&isFinite(+c.v)?+c.v:null;
    const strCache=(ref,vals)=>'<c:strRef><c:f>'+oxXe(ref)+'</c:f><c:strCache><c:ptCount val="'+vals.length+'"/>'+vals.map((v,i)=>'<c:pt idx="'+i+'"><c:v>'+oxXe(v)+'</c:v></c:pt>').join('')+'</c:strCache></c:strRef>';
    const numCache=(ref,vals,fmt)=>'<c:numRef><c:f>'+oxXe(ref)+'</c:f><c:numCache><c:formatCode>'+oxXe(fmt||'General')+'</c:formatCode><c:ptCount val="'+vals.length+'"/>'+vals.map((v,i)=>v==null?'':'<c:pt idx="'+i+'"><c:v>'+v+'</c:v></c:pt>').join('')+'</c:numCache></c:numRef>';
    const catVals=[];for(let r=dr1;r<=r2;r++)catVals.push(catCol?txt(at(r,c1)):String(r-dr1+1));
    const catXml=catCol?'<c:cat>'+strCache(rng(dr1,c1,r2,c1),catVals)+'</c:cat>':'';
    /* cols: các cột số liệu người dùng chọn (số cột tuyệt đối); mặc định mọi cột sau cột nhãn */
    let useCols=(cols&&cols.length?cols.filter(c=>c>=vc1&&c<=c2):[]);if(!useCols.length){for(let c=vc1;c<=c2;c++)useCols.push(c);}
    if(type==='pie')useCols=useCols.slice(0,1);
    let sers='';const nSer=useCols.length;
    for(let k=0;k<nSer;k++){
      const c=useCols[k],name=hdr?txt(at(r1,c)):('Series'+(k+1)),vals=[];for(let r=dr1;r<=r2;r++)vals.push(num(at(r,c)));
      const fc=at(dr1,c),fmt=fc&&fc.z&&fc.z!=='General'?fc.z:'General';
      const tx='<c:tx>'+(hdr?strCache(rng(r1,c,r1,c),[name]):'<c:v>'+oxXe(name)+'</c:v>')+'</c:tx>';
      const col=OX_PAL[k%OX_PAL.length];
      const sp=type==='line'?'<c:spPr><a:ln w="28575" cap="rnd"><a:solidFill><a:srgbClr val="'+col+'"/></a:solidFill><a:round/></a:ln></c:spPr><c:marker><c:symbol val="circle"/><c:size val="5"/><c:spPr><a:solidFill><a:srgbClr val="'+col+'"/></a:solidFill></c:spPr></c:marker>':
        type==='pie'?'':'<c:spPr><a:solidFill><a:srgbClr val="'+col+'"/></a:solidFill></c:spPr><c:invertIfNegative val="0"/>';
      sers+='<c:ser><c:idx val="'+k+'"/><c:order val="'+k+'"/>'+tx+sp+catXml+'<c:val>'+numCache(rng(dr1,c,r2,c),vals,fmt)+'</c:val>'+(type==='line'?'<c:smooth val="0"/>':'')+'</c:ser>';
    }
    const ax1='111111111',ax2='222222222';
    let plot;
    if(type==='pie')plot='<c:pieChart><c:varyColors val="1"/>'+sers+'<c:firstSliceAng val="0"/></c:pieChart>';
    else{
      const grp=type==='line'?'<c:lineChart><c:grouping val="standard"/><c:varyColors val="0"/>'+sers+'<c:marker val="1"/><c:axId val="'+ax1+'"/><c:axId val="'+ax2+'"/></c:lineChart>'
        :'<c:barChart><c:barDir val="'+(type==='bar'?'bar':'col')+'"/><c:grouping val="clustered"/><c:varyColors val="0"/>'+sers+'<c:gapWidth val="150"/><c:axId val="'+ax1+'"/><c:axId val="'+ax2+'"/></c:barChart>';
      const hor=type==='bar';
      plot=grp+'<c:catAx><c:axId val="'+ax1+'"/><c:scaling><c:orientation val="'+(hor?'maxMin':'minMax')+'"/></c:scaling><c:delete val="0"/><c:axPos val="'+(hor?'l':'b')+'"/><c:numFmt formatCode="General" sourceLinked="1"/><c:majorTickMark val="none"/><c:minorTickMark val="none"/><c:tickLblPos val="nextTo"/><c:crossAx val="'+ax2+'"/><c:crosses val="autoZero"/><c:auto val="1"/><c:lblAlgn val="ctr"/><c:lblOffset val="100"/><c:noMultiLvlLbl val="0"/></c:catAx>'+
        '<c:valAx><c:axId val="'+ax2+'"/><c:scaling><c:orientation val="minMax"/></c:scaling><c:delete val="0"/><c:axPos val="'+(hor?'t':'l')+'"/><c:majorGridlines><c:spPr><a:ln w="9525"><a:solidFill><a:srgbClr val="D9D9D9"/></a:solidFill></a:ln></c:spPr></c:majorGridlines><c:numFmt formatCode="General" sourceLinked="1"/><c:majorTickMark val="none"/><c:minorTickMark val="none"/><c:tickLblPos val="nextTo"/><c:crossAx val="'+ax1+'"/><c:crosses val="'+(hor?'max':'autoZero')+'"/><c:crossBetween val="between"/></c:valAx>';
    }
    const ttl=String(title||'').trim();
    const chartXml='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="'+OX_NS_R+'"><c:roundedCorners val="0"/><c:chart>'+
      (ttl?'<c:title><c:tx><c:rich><a:bodyPr/><a:lstStyle/><a:p><a:pPr><a:defRPr sz="1400" b="1"/></a:pPr><a:r><a:rPr lang="vi-VN" sz="1400" b="1"/><a:t>'+oxXe(ttl)+'</a:t></a:r></a:p></c:rich></c:tx><c:overlay val="0"/></c:title><c:autoTitleDeleted val="0"/>':'<c:autoTitleDeleted val="1"/>')+
      '<c:plotArea><c:layout/>'+plot+'</c:plotArea>'+((nSer>1||type==='pie')?'<c:legend><c:legendPos val="'+(type==='pie'?'r':'b')+'"/><c:overlay val="0"/></c:legend>':'')+'<c:plotVisOnly val="1"/><c:dispBlanksAs val="gap"/></c:chart></c:chartSpace>';
    /* số hiệu phần mới */
    const freeNo=(re)=>{let m=0;Object.keys(zip.files).forEach(n=>{const x=re.exec(n);if(x)m=Math.max(m,+x[1]);});return m+1;};
    const chartNo=freeNo(/^xl\/charts\/chart(\d+)\.xml$/);
    zip.file('xl/charts/chart'+chartNo+'.xml',chartXml);
    const relPath=P.path.replace(/([^/]+)$/,'_rels/$1.rels'),NSM=OX_NS_M;
    let relDoc=zip.file(relPath)?xmlOf(await zip.file(relPath).async('string')):xmlOf('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"/>');
    const relNs=relDoc.documentElement.namespaceURI,addRel=(d,id,type,target)=>{const e=d.createElementNS(relNs,'Relationship');e.setAttribute('Id',id);e.setAttribute('Type',type);e.setAttribute('Target',target);d.documentElement.appendChild(e);};
    const nextRid=d=>{let m=0;oxXmlChildrenByLocal(d.documentElement,'Relationship').forEach(r=>{const x=/^rId(\d+)$/.exec(r.getAttribute('Id')||'');if(x)m=Math.max(m,+x[1]);});return 'rId'+(m+1);};
    let drel=oxXmlChildrenByLocal(relDoc.documentElement,'Relationship').find(r=>/\/drawing$/.test(r.getAttribute('Type')||''));
    let drawingPath,newDrawing=false;
    if(drel)drawingPath=oxResolveZipPath(P.path.replace(/\/[^/]+$/,''),drel.getAttribute('Target'));
    else{
      const dn=freeNo(/^xl\/drawings\/drawing(\d+)\.xml$/);drawingPath='xl/drawings/drawing'+dn+'.xml';newDrawing=true;
      zip.file(drawingPath,'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"/>');
      const rid=nextRid(relDoc);addRel(relDoc,rid,OX_NS_R+'/drawing','../drawings/drawing'+dn+'.xml');
      const sdoc=xmlOf(await zip.file(P.path).async('string')),sroot=sdoc.documentElement;
      if(!sroot.hasAttribute('xmlns:r'))sroot.setAttributeNS('http://www.w3.org/2000/xmlns/','xmlns:r',OX_NS_R);
      const de=sdoc.createElementNS(NSM,'drawing');de.setAttributeNS(OX_NS_R,'r:id',rid);
      const AFTER=['legacyDrawing','legacyDrawingHF','drawingHF','picture','oleObjects','controls','webPublishItems','tableParts','extLst'];
      const before=[...sroot.children].find(k=>AFTER.includes(k.localName));sroot.insertBefore(de,before||null);
      zip.file(P.path,new XMLSerializer().serializeToString(sdoc));
    }
    zip.file(relPath,new XMLSerializer().serializeToString(relDoc));
    /* neo biểu đồ vào hình vẽ */
    const dRelPath=drawingPath.replace(/([^/]+)$/,'_rels/$1.rels');
    let dRel=zip.file(dRelPath)?xmlOf(await zip.file(dRelPath).async('string')):xmlOf('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"/>');
    const crid=nextRid(dRel);addRel(dRel,crid,OX_NS_R+'/chart','../charts/chart'+chartNo+'.xml');zip.file(dRelPath,new XMLSerializer().serializeToString(dRel));
    const dd=xmlOf(await zip.file(drawingPath).async('string'));
    let maxId=1;oxXmlChildrenByLocal(dd.documentElement,'cNvPr').forEach(e=>{maxId=Math.max(maxId,+e.getAttribute('id')||0);});
    const fc=c1,fr=r2+2,tc=fc+8,tr=fr+15;   /* đặt ngay dưới vùng dữ liệu: trên điện thoại cuộn dọc là thấy */
    const anchor='<xdr:twoCellAnchor xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><xdr:from><xdr:col>'+fc+'</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>'+fr+'</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from><xdr:to><xdr:col>'+tc+'</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>'+tr+'</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:to>'+
      '<xdr:graphicFrame macro=""><xdr:nvGraphicFramePr><xdr:cNvPr id="'+(maxId+1)+'" name="Chart '+chartNo+'"/><xdr:cNvGraphicFramePr/></xdr:nvGraphicFramePr><xdr:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/></xdr:xfrm><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/chart"><c:chart xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:r="'+OX_NS_R+'" r:id="'+crid+'"/></a:graphicData></a:graphic></xdr:graphicFrame><xdr:clientData/></xdr:twoCellAnchor>';
    const frag=xmlOf(anchor).documentElement;dd.documentElement.appendChild(dd.importNode(frag,true));
    zip.file(drawingPath,new XMLSerializer().serializeToString(dd));
    /* [Content_Types].xml */
    const ctF=zip.file('[Content_Types].xml');let ct=await ctF.async('string');
    const addOv=(part,type)=>{if(ct.indexOf('PartName="'+part+'"')<0)ct=ct.replace('</Types>','<Override PartName="'+part+'" ContentType="'+type+'"/></Types>');};
    addOv('/xl/charts/chart'+chartNo+'.xml','application/vnd.openxmlformats-officedocument.drawingml.chart+xml');
    if(newDrawing)addOv('/'+drawingPath,'application/vnd.openxmlformats-officedocument.drawing+xml');
    zip.file('[Content_Types].xml',ct);
    return zip.generateAsync({type:'uint8array',compression:'DEFLATE'});
  }
  /* Áp định dạng cho một ô: ghi nhớ trong oxFmts (lưu thật khi bấm Lưu) + xem trước ngay trên giao diện. */
  function oxXlsxPreserveOk(){return !!(oxWb&&oxSourceFile&&/^(xlsx|xlsm)$/.test(oxSourceExt||'')&&!oxWb.__html);}
  function oxSetFormat(r,c,spec,td){
    const X=window.XLSX,addr=X.utils.encode_cell({r,c}),key=oxIdx+'|'+addr;
    oxFmts.set(key,oxMergeSpec(oxFmts.get(key),spec));
    if(td){
      const st=td.style;
      if(spec.reset){['fontWeight','fontStyle','textDecoration','color','backgroundColor','textAlign','verticalAlign','whiteSpace','border','borderLeft','borderRight','borderTop','borderBottom'].forEach(p=>st[p]='');st.fontWeight='400';st.fontStyle='normal';st.textDecoration='none';st.color='#000';st.backgroundColor='#fff';}
      if(spec.b!=null)st.fontWeight=spec.b?'700':'400';
      if(spec.i!=null)st.fontStyle=spec.i?'italic':'normal';
      if(spec.u!=null)st.textDecoration=spec.u?'underline':'none';
      if(spec.color)st.color='#'+spec.color;
      if(spec.fill!=null)st.backgroundColor=spec.fill==='none'?'#fff':'#'+spec.fill;
      if(spec.ha!=null)st.textAlign=spec.ha==='general'?'':spec.ha;
      if(spec.va!=null)st.verticalAlign=spec.va==='center'?'middle':spec.va;
      if(spec.wrap!=null)st.whiteSpace=spec.wrap?'pre-wrap':'';
      if(spec.bd){
        const ln='1px solid #000',nb='1px solid transparent',sides={l:'borderLeft',r:'borderRight',t:'borderTop',b:'borderBottom'};
        for(const k in spec.bd)st[sides[k]]=spec.bd[k]?ln:nb;
      }
      if(spec.nf!=null){
        const ws=oxWb.Sheets[oxWb.SheetNames[oxIdx]],cell=ws&&ws[addr];
        if(cell&&cell.t!=='s'&&cell.v!=null){cell.z=spec.nf;delete cell.w;try{td.textContent=oxCellDisplayValue(cell);}catch(_){}}
      }
    }
    markOfficeMutation();
  }
  /* ghi mọi định dạng đang chờ vào các sheet đã nạp trong zip; trả về true nếu styles.xml bị đổi */
  async function oxPatchFormats(zip,paths,docs){
    if(!oxFmts.size)return false;
    const sf=zip.file('xl/styles.xml');if(!sf)throw new Error('Thiếu styles.xml trong file gốc.');
    const sdoc=xmlOf(await sf.async('string')),eng=oxStyleEngine(sdoc),by=new Map();
    oxFmts.forEach((spec,k)=>{const m=/^(\d+)\|(.+)$/.exec(k);if(!m)return;const i=+m[1];if(!by.has(i))by.set(i,[]);by.get(i).push([m[2],spec]);});
    for(const [idx,list] of by){
      const p=paths[idx];if(!p||!p.path)throw new Error('Không tìm thấy sheet #'+(idx+1)+' để ghi định dạng.');
      let d=docs.get(idx);if(!d){const zf=zip.file(p.path);if(!zf)throw new Error('Thiếu XML của sheet #'+(idx+1));d=xmlOf(await zf.async('string'));docs.set(idx,d);}
      for(const [addr,spec] of list){const c=oxEnsureCell(d,addr);c.setAttribute('s',String(eng.derive(oxBaseStyle(d,c,addr),spec)));}
    }
    if(eng.touched){zip.file('xl/styles.xml',new XMLSerializer().serializeToString(sdoc));return true;}
    return false;
  }