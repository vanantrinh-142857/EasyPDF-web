
  /* ===== Ctrl/⌘ + lăn chuột (mọi công cụ) hoặc lăn chuột trong chế độ Pan = phóng to/thu nhỏ ===== */
  $('pageArea').addEventListener('wheel',e=>{
    if(tool!=='pan'&&!(e.ctrlKey||e.metaKey))return;   // v2.71: giống mọi trình xem PDF khác
    e.preventDefault();
    const pa=$('pageArea'),r=pa.getBoundingClientRect();
    const oldZ=vZoom;
    const step=e.deltaY<0?1.12:1/1.12;
    vZoom=Math.max(.3,Math.min(4,vZoom*step));
    if(vZoom===oldZ)return;
    const ratio=vZoom/oldZ;
    const mx=e.clientX-r.left,my=e.clientY-r.top;
    const cx=pa.scrollLeft+mx,cy=pa.scrollTop+my;
    rerenderPages();
    const apply=()=>{pa.scrollLeft=cx*ratio-mx;pa.scrollTop=cy*ratio-my;};
    apply();
    requestAnimationFrame(()=>{apply();requestAnimationFrame(apply);});
  },{passive:false});
  window.addEventListener('resize',()=>{if(!pdfDoc)return;clearTimeout(rzT);rzT=setTimeout(rerenderPages,300);});
  let curT=null;
  $('pageArea').addEventListener('scroll',()=>{
    clearTimeout(curT);
    curT=setTimeout(()=>{
      const pa=$('pageArea');const mid=pa.scrollTop+pa.clientHeight*0.35;
      let best=rcViewPage();   /* v2.91: nhãn trang = trang nằm trên cùng (trước đây lệch +1 khi trang vừa cuộn tới đỉnh) */
      document.querySelectorAll('.tcard').forEach(c=>c.classList.toggle('cur',+c.dataset.idx===best));
      if(window.updatePagePill)updatePagePill(best);
      const tc=document.querySelector('.tcard.cur');if(tc)tc.scrollIntoView({block:'nearest'});
      // giải phóng bộ nhớ: trang cách vùng nhìn >3 màn hình thì gỡ canvas, giữ nguyên kích thước
      const pr=pa.getBoundingClientRect();
      pa.querySelectorAll('.vpage').forEach(b=>{
        if(b.dataset.r!=='1')return;
        if(curHL&&curHL.box===b)return;
        const br=b.getBoundingClientRect();
        const keep=pa.clientHeight*(vZoom>1.6?1.5:3);
        if(br.bottom<pr.top-keep||br.top>pr.bottom+keep){
          releasePageBox(b);pObs.observe(b);
        }
      });
    },140);
  });

  function refreshAfterEdit(){
    const tb=$('thumbbar'),pa=$('pageArea');const st=tb.scrollTop,sp=pa.scrollTop;
    buildThumbBar();buildPageArea();
    tb.scrollTop=st;pa.scrollTop=sp;
    try{syncSplitTab();}catch(_){}   // v2.71: hai tab không được lệch nhau nữa
  }
  /* v2.65 P1 — snapshot nhỏ cho Undo các thao tác làm thay đổi annotation. */
  function snapshotAnnState(a){
    const o={...a};
    if(a.pts)o.pts=a.pts.map(p=>[p[0],p[1]]);
    return o;
  }
  function restoreAnnState(a,o){
    if(!a||!o)return;
    Object.keys(a).forEach(k=>{if(!(k in o))delete a[k];});
    Object.assign(a,o);
    if(o.pts)a.pts=o.pts.map(p=>[p[0],p[1]]);
  }
  function pushAnnStateUndo(vp,a,before,label){
    if(!vp||!a||!before)return;
    pushUndo({op:'annState',vp,a,before,label:label||''});
  }
  async function rotateSel(deg){
    if(!vSel.size)return;
    const hist=[];
    for(const i of vSel){
      const vp=vpages[i];
      hist.push({vp,rot:vp.rot||0,annStates:(vp.anns||[]).map(a=>({a,s:snapshotAnnState(a)})),zones:(vp.scaleZones||[]).map(z=>({...z}))});
      const page=await pdfDoc.getPage(vp.p);
      const oldRot=(((page.rotate||0)+vp.rot)%360+360)%360;
      const b=page.getViewport({scale:1,rotation:oldRot});
      const W=b.width,H=b.height;
      vp.rot=((vp.rot+deg)%360+360)%360;
      vp._w=null;vp._h=null;
      const d=((deg%360)+360)%360;
      const T=d===90?((x,y)=>[H-y,x]):d===270?((x,y)=>[y,W-x]):d===180?((x,y)=>[W-x,H-y]):((x,y)=>[x,y]);
      (vp.anns||[]).forEach(a=>{
        if(a.t==='pen'||a.t==='wob'||a.t==='area'){
          a.pts=(a.pts||[]).map(p=>T(p[0],p[1]));
        }else if(a.t==='text'||a.t==='note'||a.t==='stamp'){
          const q=T(a.x,a.y);a.x=q[0];a.y=q[1];
        }else if(a.t==='img'){
          /* Giữ đúng tỉ lệ ảnh và góc xoay do người dùng đặt; chỉ đổi vị trí tâm theo trang mới. */
          const q=T(a.x+a.w/2,a.y+a.h/2);
          a.x=q[0]-a.w/2;a.y=q[1]-a.h/2;
        }else if(a.x1!==undefined){
          const q1=T(a.x1,a.y1),q2=T(a.x2,a.y2);a.x1=q1[0];a.y1=q1[1];a.x2=q2[0];a.y2=q2[1];
        }
      });
      (vp.scaleZones||[]).forEach(z=>{const q1=T(z.x1,z.y1),q2=T(z.x2,z.y2);z.x1=Math.min(q1[0],q2[0]);z.y1=Math.min(q1[1],q2[1]);z.x2=Math.max(q1[0],q2[0]);z.y2=Math.max(q1[1],q2[1]);});   /* v3.36+: vùng tỷ lệ xoay theo trang */
    }
    pushUndo({op:'pageState',states:hist,label:'rotate-page'});
    /* v2.71: xoay trang được xử lý ngay trên PDF gốc (pg.setRotation) nên KHÔNG phải
       đổi cấu trúc — giữ được đường lưu trực tiếp, không mất Named Destination/Attachment. */
    refreshAfterEdit();markDirty();
  }
  function deleteSel(){
    if(!vSel.size)return;
    if(vSel.size>=vpages.length){alert(T('Không thể xóa toàn bộ trang. Hãy để lại ít nhất 1 trang.'));return;}
    if(!confirm(T('Xóa # trang khỏi tài liệu đang xem?').replace('#',vSel.size)+'\n'+T('(File gốc trên máy không bị ảnh hưởng — dùng "Lưu PDF" để xuất bản mới.)')))return;
    pushUndo({op:'vpages',before:vpages.slice(),sel:[...vSel],anchor:vAnchor,label:'delete-pages'});
    vpages=vpages.filter((_,i)=>!vSel.has(i));
    vSel.clear();vAnchor=-1;
    pdfStructureDirty=true;refreshAfterEdit();markDirty();
  }
  function copyPdfMetadata(src,out){
    if(!src||!out)return;
    const pairs=[['getTitle','setTitle'],['getAuthor','setAuthor'],['getSubject','setSubject'],['getCreator','setCreator'],['getProducer','setProducer']];
    for(const[g,set]of pairs)try{const v=src[g]?.();if(v)out[set]?.(v);}catch(e){easyWarn('copyPdfMetadata.pairs',e);}
    try{const k=src.getKeywords?.();if(k&&k.length)out.setKeywords(Array.isArray(k)?k:[String(k)]);}catch(e){easyWarn('copyPdfMetadata.keywords',e);}   /* v4.0: pdf-lib getKeywords trả CHUỖI, setKeywords cần MẢNG → trước đây Keywords mất ở mọi lần xuất */
    try{const d=src.getCreationDate?.();if(d)out.setCreationDate(d);}catch(e){easyWarn('copyPdfMetadata.created',e);}
    try{const d=src.getModificationDate?.();if(d)out.setModificationDate(d);}catch(e){easyWarn('copyPdfMetadata.modified',e);}
  }
  async function buildSanitizedEditableBaseline(){
    /* v2.77: dựng nền trên BẢN SAO bóng của vpages. Đối tượng trang và mảng chú thích của editor
       không bị thay/khôi phục nữa, nên không còn đường nào làm rơi chú thích mới. */
    const liveVpages=vpages,liveFinish=docFinish;
    const shadow=liveVpages.map(vp=>Object.assign({},vp,{anns:(vp.anns||[]).filter(a=>a&&a.t==='redact')}));
    vpages=shadow;
    docFinish={num:{on:false,fmt:'Trang {n}/{total}',pos:'bc',start:1},wm:{on:false,text:'',op:.14,color:'#e63329'}};
    try{
      return await buildOutputPdf(shadow.map((_,i)=>i));
    }finally{
      vpages=liveVpages;docFinish=liveFinish;
    }
  }
  async function copyPdfJsMetadata(out){
    try{
      const m=await pdfDoc.getMetadata?.(),i=m&&m.info||{};
      if(i.Title)out.setTitle(String(i.Title));if(i.Author)out.setAuthor(String(i.Author));if(i.Subject)out.setSubject(String(i.Subject));
      if(i.Creator)out.setCreator(String(i.Creator));if(i.Producer)out.setProducer(String(i.Producer));if(i.Keywords)out.setKeywords(String(i.Keywords).split(/[,;]\s*/).filter(Boolean));
    }catch(e){console.warn('Metadata pdf.js:',e);}
  }
  function isNaturalFullExport(idxs){
    return idxs.length===vpages.length&&idxs.every((v,i)=>v===i)&&vpages.length===numPages&&vpages.every((vp,i)=>vp.p===i+1);
  }
  function hasRedactionsIn(idxs){return idxs.some(i=>(vpages[i].anns||[]).some(a=>a.t==='redact'));}
  function needsCatalogLossWarning(idxs){
    return !!specialFeatureSummary()&&(!isNaturalFullExport(idxs)||pdfStructureDirty||hasRedactionsIn(idxs));
  }
  async function buildOutputPdf(idxs){
    await easyAwaitCatalogScan();   /* v2.90 */
    const fullNatural=isNaturalFullExport(idxs),redacts=hasRedactionsIn(idxs);
    const easyPageEdits=vpages.some(vp=>(vp.rot||0)!==0||(vp.anns||[]).length>0)||finishOn()||omTouched||pdfStructureDirty||redacts;
    /* AcroForm: PDF-Lib có thể làm hỏng một số form dù chỉ load/save. Nếu người dùng chỉ điền form,
       dùng incremental save chính chủ của pdf.js để giữ AcroForm/Catalog. */
    if(docHasInteractiveForms&&fullNatural&&!easyPageEdits&&!docWasEncrypted){
      /* v2.74: form-only là giao dịch nghiêm ngặt. Không fallback âm thầm sang bytes cũ/raster
         khi đồng bộ field/widget hoặc kiểm tra round-trip thất bại. */
      const expected=snapshotEditedFormValues();
      await syncPdfFormValuesToPdfJsStrict(expected);
      const jsBytes=await pdfDoc.saveDocument();
      if(!expected.length)return jsBytes;
      const fixed=await PDFLib.PDFDocument.load(jsBytes,PDF_OPTS);
      await applyPdfFormValuesStrict(fixed,expected);
      const bytes=await fixed.save({updateFieldAppearances:false});
      await verifyPdfFormValues(bytes,expected);
      return bytes;
    }
    let src=null,raw=null;
    if(!docHasInteractiveForms){
      try{raw=await getOriginalBytes();src=await PDFLib.PDFDocument.load(raw,PDF_OPTS);}
      catch(e2){console.warn('Không copy trực tiếp PDF — dùng đường raster an toàn:',e2);}
    }
    /* v2.68: khi tài liệu không mã hóa và không thay đổi cấu trúc/redaction, sửa TRỰC TIẾP
       trên PDF gốc. Cách này giữ AcroForm, Attachments, PageLabels, Named Destinations và
       annotation có sẵn thay vì tạo document mới rồi copyPages. */
    if(src&&!docHasInteractiveForms&&fullNatural&&!pdfStructureDirty&&!redacts){
      const out=src;await applyPdfFormValuesToPdfLib(out);const pages=out.getPages();
      for(let k=0;k<idxs.length;k++){
        const vp=vpages[idxs[k]],pg=pages[vp.p-1];
        if(vp.rot)pg.setRotation(PDFLib.degrees((((pg.getRotation().angle||0)+vp.rot)%360+360)%360));
        await stampAnnotations(out,pg,vp,k+1,idxs.length);
      }
      if(omTouched)try{await writeOutlinePdf(out,idxs);}catch(e){console.warn('Ghi mục lục lỗi:',e);}
      return await out.save();
    }
    if(docHasInteractiveForms)await syncPdfFormValuesToPdfJs();
    const out=await PDFLib.PDFDocument.create();
    if(src)try{copyPdfMetadata(src,out);}catch(_){}else await copyPdfJsMetadata(out);
    if(docWasEncrypted)showNotice(T('PDF có mật khẩu: bản lưu được tạo bằng raster an toàn từ nội dung đã giải mã; mật khẩu và text layer gốc sẽ không được giữ.'),6500);
    else if(docHasInteractiveForms)showNotice(T('PDF có biểu mẫu và đồng thời có chỉnh sửa ngoài form. EasyPDF sẽ lưu bản phẳng an toàn: giá trị form được giữ hiển thị nhưng form sẽ không còn tương tác.'),7500);
    else if(needsCatalogLossWarning(idxs))showNotice(T('Tài liệu có ')+specialFeatureSummary()+T('. Vì có thay đổi cấu trúc hoặc Che vĩnh viễn, bản lưu an toàn có thể chuyển các thành phần tương tác/cấp tài liệu sang dạng tĩnh.'),7000);
    /* v3.36 (EP-05): Che vĩnh viễn chỉ xử lý nội dung trang; thông tin tài liệu (metadata) vẫn được chép sang bản xuất.
       Hỏi MỘT lần cho mỗi phiên bản tài liệu (Tách trang gọi hàm này cho từng trang): OK = xoá các trường đó khỏi bản xuất. */
    try{if(hasRedactionsIn(idxs)){
      const F=['Title','Author','Subject','Keywords','Creator'],get={Title:()=>out.getTitle(),Author:()=>out.getAuthor(),Subject:()=>out.getSubject(),Keywords:()=>out.getKeywords(),Creator:()=>{const c=out.getCreator();return /^pdf-lib/i.test(c||'')?'':c;}};
      const L=F.filter(k=>{const v=get[k]();return v&&String(v).trim();});
      if(L.length){
        const key=pdfDocId+':'+pdfRevision;
        if(!easyRedactMetaAsk||easyRedactMetaAsk.key!==key)easyRedactMetaAsk={key,strip:!!confirm(T('Che vĩnh viễn không xoá thông tin tài liệu (#).').replace('#',L.join(', '))+'\n\n'+T('OK = xoá thông tin này khỏi bản xuất · Hủy = giữ nguyên'))};
        if(easyRedactMetaAsk.strip){const info=out.getInfoDict();F.forEach(k=>info.delete(PDFLib.PDFName.of(k)));try{out.catalog.delete(PDFLib.PDFName.of('Metadata'));}catch(_){}}   /* 4.1: xoá luôn XMP */
      }
    }}catch(e){easyWarn('redact.meta',e);}
    for(let k=0;k<idxs.length;k++){
      const vp=vpages[idxs[k]];
      /* v2.71: chỉ trang CÓ vùng che mới phải raster hoá. Trước đây một ô che ở 1 trang
         làm phẳng toàn bộ tài liệu -> mất text layer, phình file, mờ nét bản vẽ khổ lớn. */
      const pageRedacts=(vp.anns||[]).some(a=>a.t==='redact');
      let mustFlatten=docHasInteractiveForms||pageRedacts||!src||docWasEncrypted;
      if(!mustFlatten){
        try{
          const[pg]=await out.copyPages(src,[vp.p-1]);
          if(vp.rot)pg.setRotation(PDFLib.degrees((((pg.getRotation().angle||0)+vp.rot)%360+360)%360));
          out.addPage(pg);
          try{await stampAnnotations(out,pg,vp,k+1,idxs.length);}catch(eStamp){try{out.removePage(out.getPageCount()-1);}catch(_){}throw eStamp;}
        }catch(e3){console.warn('Trang '+vp.p+' không sao chép được, chuyển làm phẳng:',e3);mustFlatten=true;}
      }
      if(mustFlatten)await addFlattenedPageBudgeted(out,vp,k+1,idxs.length);
    }
    if(omItems.length)try{await writeOutlinePdf(out,idxs);}catch(e){console.warn('Ghi mục lục lỗi:',e);}
    return await out.save();
  }
  async function exportSel(all){
    const idxs=all?vpages.map((_,i)=>i):[...vSel].sort((a,b)=>a-b);
    if(!idxs.length){alert(T('Chưa chọn trang nào.'));return;}
    try{
      const bytes=await buildOutputPdf(idxs);
      download(bytes,all?`${baseName}_da_chinh_sua.pdf`:`${baseName}_${idxs.length}trang.pdf`);
      $('vSelCount').textContent=vSel.size;
    }catch(e){console.error(e);alert(T('Lỗi khi xuất PDF: ')+(e.message||e));}
  }

  /* ===== Lưu / Lưu thành… (File System Access) ===== */
  /* v2.65 P0 — Save KHÔNG reload file vừa xuất vào editor.
     Nếu reload, annotation đã được đóng vào PDF sẽ biến thành nền và toàn bộ anns/Undo bị mất.
     Giữ nguyên pdfDoc gốc + vpages/anns trong phiên hiện tại để người dùng tiếp tục sửa và Save lại. */
  async function finalizeSuccessfulSave(name,savedBytes,tx,extra){
    /* v2.77: giao dịch được truyền tường minh từ saveFile(). Thiếu tx KHÔNG được coi là
       "vẫn hiện hành" — không xoá dirty, không đổi tên/đích lưu/fingerprint. */
    const sameDoc=()=>!!tx&&tx.docId===pdfDocId;
    const sameRev=()=>sameDoc()&&tx.revision===pdfRevision;
    if(!sameDoc()){
      showNotice(tx?T('Đã ghi xong file của tài liệu trước đó. Tài liệu đang mở không bị thay đổi.'):T('Đã ghi file nhưng thiếu thông tin giao dịch — EasyPDF giữ trạng thái chưa lưu.'),4200);
      return;
    }
    const oldFp=docFP(),savedName=cleanPdfName(name||baseName+'.pdf');
    const hadRedactions=vpages.some(vp=>(vp.anns||[]).some(a=>a.t==='redact'));
    const needRebase=hadRedactions||pdfStructureDirty||docWasEncrypted;
    if(needRebase){
      try{
        const baseBytes=await buildSanitizedEditableBaseline(),old=pdfDoc;
        originalBytes=baseBytes;srcRef=null;
        const li={encrypted:false};pdfDoc=await loadPdfJsWithPassword({data:baseBytes.slice(0),isEvalSupported:false},li);
        numPages=pdfDoc.numPages;const nf=await inspectPdfSpecialFeatures(pdfDoc);docWasEncrypted=!!li.encrypted;docHasDigitalSignatures=nf.sig;docHasInteractiveForms=nf.forms;docSpecialFeatures=nf;try{old&&await old.destroy();}catch(_){}
        vpages.forEach((vp,i)=>{vp.p=i+1;vp.rot=0;vp._w=null;vp._h=null;vp.anns=(vp.anns||[]).filter(a=>a.t!=='redact');});
        // v2.72: nền PDF đã đổi sau xoá/chèn/che vĩnh viễn; lịch sử cũ chứa tham chiếu trang của nền trước nên phải đặt ranh giới Undo.
        undoStack.length=0;redoStack.length=0;updateHistoryButtons();
        textCache={};pdfStructureDirty=false;refreshAfterEdit();syncSplitTab();
      }catch(e){console.error('Rebase sau Save:',e);showNotice(T('Đã lưu file nhưng không tạo được baseline chỉnh sửa an toàn. Hãy mở lại file vừa lưu trước khi chỉnh tiếp.'),7000);}
    }else{
      try{originalBytes=await getOriginalBytes();srcRef=null;}catch(e){easyWarn('finalizeSuccessfulSave.originalBytes',e);}
    }
    /* Mọi await (fingerprint) làm TRƯỚC điểm kiểm tra cuối; từ điểm kiểm tra tới khi ghi xong
       trạng thái là đồng bộ hoàn toàn, không có await xen giữa. */
    let newFp=null;
    if(savedBytes)try{newFp=await makeBytesFingerprint(savedName,savedBytes);}catch(e){easyWarn('finalizeSuccessfulSave.fingerprint',e);}
    if(!sameDoc()){showNotice(T('Đã ghi xong file của tài liệu trước đó. Tài liệu đang mở không bị thay đổi.'),4200);return;}
    const stillCurrent=sameRev();
    if(name)baseName=String(name).replace(/\.pdf$/i,'');
    if(newFp)docFingerprint=newFp;
    if(extra&&extra.handle)fileHandle=extra.handle;
    workingPdfDirty=true;sessionBaked=true;
    if(stillCurrent){
      sessionDirty=false;lastWorkingPdfKey=null;lastWorkingPdfBytesRef=null;cancelAutosave();
      try{invalidateSessionImageAssetKeys();}catch(_){}
      const fpOld=oldFp;Promise.resolve().then(()=>sessionDel(fpOld)).catch(()=>{});   // dọn phiên cũ SAU khi trạng thái đã chốt
    }else{
      /* Người dùng đã sửa tiếp trong lúc ghi: byte vừa ghi KHÔNG chứa thay đổi đó.
         Giữ nguyên trạng thái chưa lưu và bật lại tự lưu thay vì báo đã lưu. */
      sessionDirty=true;try{invalidateSessionImageAssetKeys();}catch(_){}
      cancelAutosave();saveTimer=setTimeout(()=>{saveTimer=null;writeSessionNow();},900);
      showNotice(T('Đã ghi file, nhưng bạn có thay đổi phát sinh trong lúc lưu. Những thay đổi mới CHƯA nằm trong file vừa ghi — hãy bấm Lưu thêm một lần.'),7000);
    }
    syncDirtyUI();
    updateHistoryButtons();
  }
  function cleanPdfName(name){
    name=String(name||'').trim().replace(/[\\/:*?"<>|]+/g,'_').replace(/[. ]+$/g,'');
    if(!name)name='document.pdf';
    if(!/\.pdf$/i.test(name))name+='.pdf';
    return name;
  }
  function askSaveAsName(){
    const def=cleanPdfName(baseName+'.pdf');
    const v=prompt(T('Tên file PDF mới:'),def);
    if(v===null)return null;
    return cleanPdfName(v);
  }
  /* ===== Lưu / Lưu thành… v2.60: xác nhận native thật + Android CREATE_DOCUMENT ===== */
  function easyNativeSaveInfo(saver){
    try{
      if(!saver||typeof saver.lastFile!=='function')return null;
      const raw=saver.lastFile();
      if(!raw)return null;
      return typeof raw==='string'?JSON.parse(raw):raw;
    }catch(_){return null;}
  }
  function easyNativePickerWait(saver,timeout=120000){
    return new Promise(resolve=>{
      const t0=Date.now();let done=false,seenPending=false,timer=null;
      try{seenPending=!!(saver&&typeof saver.isDefaultFileHandler==='function'&&!saver.isDefaultFileHandler());}catch(_){}
      const finish=v=>{if(done)return;done=true;clearInterval(timer);resolve(v);};
      timer=setInterval(()=>{
        try{
          if(Date.now()-t0>timeout){finish({timeout:true});return;}
          if(!saver||typeof saver.isDefaultFileHandler!=='function')return;
          const ready=!!saver.isDefaultFileHandler();
          if(!ready){seenPending=true;return;}
          if(seenPending)finish({timeout:false,info:easyNativeSaveInfo(saver)});
        }catch(e){console.warn('Save As picker status:',e);}
      },180);
    });
  }
  /* v4.0 (EP-14): lưu BẢN MỚI qua native. Có saveBase64Chunk → gửi từng khúc 768 KiB (bội số của 3 nên mỗi khúc base64
     không có '=' giữa chừng), một requestId cho cả tệp; chỉ coi là đã lưu khi khúc cuối trả status "saved" đúng requestId
     VÀ bytesWritten bằng đúng kích thước. Không có hàm khúc → saveBase64 một lần như trước (tên đã sạch, không tiền tố). */
  const EASY_SAVE_CHUNK=786432;
  async function easyNativeSaveNew(saver,bytes,name,mime){
    const u8=bytes instanceof Uint8Array?bytes:new Uint8Array(bytes);
    if(saver&&typeof saver.saveBase64Chunk==='function'){
      const rid='s'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);
      const tok=JSON.stringify({requestId:rid,id:rid,name,mime:mime||'application/octet-stream',size:u8.length});
      const n=Math.max(1,Math.ceil(u8.length/EASY_SAVE_CHUNK)),msg=$('annoMsg');
      for(let i=0;i<n;i++){
        const last=i===n-1,part=u8.subarray(i*EASY_SAVE_CHUNK,Math.min(u8.length,(i+1)*EASY_SAVE_CHUNK));
        let v=null;try{v=JSON.parse(String(saver.saveBase64Chunk(tok,easyU8ToBase64(part),i,last)));}catch(e){return {confirmed:false,error:'bridge: '+(e&&e.message||e)};}
        if(!v||typeof v!=='object')return {confirmed:false,error:'bad-response'};
        if(v.requestId!==rid)return {confirmed:false,error:'requestId'};   /* 4.1: bắt buộc requestId khớp */
        if(easyTruthyErrorField(v.error)||v.cancelled===true||v.failed===true||v.success===false)return {confirmed:false,error:String(v.error||v.status||'error')};   /* 4.1: tín hiệu lỗi luôn thắng */
        if(!last){
          if(v.status!=='ok')return {confirmed:false,error:v.error||v.status||'error'};
          if(n>2&&msg)msg.textContent=T('Đang lưu...')+' '+Math.round((i+1)*100/n)+'%';
          await new Promise(r=>setTimeout(r,0));   /* nhường luồng giao diện giữa các khúc */
          continue;
        }
        if(v.status==='saved'&&Number(v.bytesWritten)===u8.length)return {confirmed:true,name:v.name||name,bytesWritten:Number(v.bytesWritten)};
        return {confirmed:false,error:v.error||(v.status==='saved'?'bytesWritten '+v.bytesWritten+'/'+u8.length:v.status)||'error'};
      }
    }
    return easyParseNativeSaveResult(saver.saveBase64(easyNativeSaveDataUrl(u8),name),name,null,{allowLegacyName:true,allowBoolean:true,expectedBytes:u8.length});
  }
  function easyNativeSaveDataUrl(bytes){
    const u8=bytes instanceof Uint8Array?bytes:new Uint8Array(bytes);
    if(u8.length>80*1024*1024)showNotice(T('PDF rất lớn; bản Android hiện tại cần thêm bộ nhớ tạm để lưu. Hãy đóng ứng dụng khác trước khi lưu.'),7000);
    return 'data:application/pdf;base64,'+easyU8ToBase64(u8);
  }
  let easySaving=false,easyIncomingDuringSave=null;
  /* v2.77: toàn bộ giao dịch lưu (serialize -> ghi -> hoàn tất/rebase) chạy dưới một khoá.
     Trong khoá: không thêm/sửa/xoá chú thích, không xoay/chèn/xoá trang, không mở/đóng
     tài liệu. Tệp được app khác gửi tới trong lúc lưu được xếp hàng và mở sau khi lưu xong. */
  function easyEditLock(on){
    document.body.classList.toggle('easy-saving',!!on);
    let ov=document.getElementById('easySaveLock');
    if(on&&!ov){
      ov=document.createElement('div');ov.id='easySaveLock';ov.setAttribute('role','status');ov.setAttribute('aria-live','polite');
      ov.style.cssText='position:fixed;inset:0;z-index:2147483000;display:flex;align-items:flex-end;justify-content:center;padding-bottom:calc(24px + env(safe-area-inset-bottom,0px));background:rgba(0,0,0,.06);cursor:progress;touch-action:none';
      const b=document.createElement('div');b.className='easySaveLockMsg';
      b.style.cssText='background:rgba(20,24,31,.88);color:#fff;border-radius:10px;padding:10px 16px;font:500 14px/1.35 system-ui,sans-serif;max-width:86vw;text-align:center';
      ov.appendChild(b);
      ['pointerdown','pointerup','pointermove','click','dblclick','contextmenu','touchstart','touchmove','touchend','wheel','dragover','drop'].forEach(t=>ov.addEventListener(t,e=>{e.preventDefault();e.stopPropagation();},{capture:true,passive:false}));
      document.body.appendChild(ov);
    }
    if(ov){ov.style.display=on?'flex':'none';const m=ov.querySelector('.easySaveLockMsg');if(m)m.textContent=T('Đang lưu… vui lòng chờ, chưa thể chỉnh sửa hay mở tệp khác.');}
  }
  ['keydown','keypress','paste','cut','drop','dragover','beforeinput'].forEach(t=>document.addEventListener(t,e=>{
    if(!easySaving)return;
    if(t==='keydown'&&/^(Shift|Control|Alt|Meta|Tab)$/.test(e.key||''))return;
    e.preventDefault();e.stopPropagation();
  },true));
  function easyBlockedBySave(){
    if(!easySaving)return false;
    showNotice(T('Đang lưu tài liệu — hãy đợi lưu xong rồi thao tác tiếp.'),2600);
    return true;
  }
  async function saveFile(as){
    if(!pdfDoc||easySaving)return;
    if(docHasDigitalSignatures&&!signatureSaveWarned){
      if(!confirm(T('Tài liệu có chữ ký số. Mọi chỉnh sửa và lưu lại có thể làm chữ ký mất hiệu lực. Bạn vẫn muốn tiếp tục lưu?')))return;
      signatureSaveWarned=true;
    }
    easySaving=true;cancelAutosave();easyEditLock(true);
    /* Giao dịch là biến CỤC BỘ, bất biến; được chụp đúng lúc serialize byte. */
    let tx=null,pickedHandle=null;
    const mainBtn=$('btnSaveEdited'),asBtn=$('btnSaveAs');
    busy(mainBtn,true,as?T('Đang chờ Save As…'):T('Đang lưu...'));
    busy(asBtn,true,as?T('Đang lưu thành…'):T('Đang lưu...'));
    try{
      let requestedName=cleanPdfName(baseName+'.pdf');
      const saver=window.AndroidSaver;
      const canFS=!!window.showSaveFilePicker;
      /* v4.0: native Android thật (đối chiếu MainActivity.java 2.77 + smali 3.33.1) chỉ có MỘT cách ghi: tạo tệp MỚI trong
         Download/EasyPDF (MediaStore). Không có ghi đè tệp đang mở, không có hộp chọn nơi lưu: isDefaultFileHandler() chỉ kiểm
         tra "app có là trình mở mặc định", requestDefaultFileHandler() mở trang Cài đặt. Bản cũ gửi tiền tố __SAVE__/__SAVEAS__/
         __WRITE__ mà native không hiểu → tên tệp dính tiền tố; Save As tạo tệp 0 byte, mở Cài đặt rồi treo 120 s.
         Nay Lưu và Lưu thành đều lưu BẢN MỚI; Lưu thành chỉ khác ở chỗ hỏi tên. Gửi theo khối khi native có saveBase64Chunk (EP-14). */
      const nativeSave=!!(saver&&(typeof saver.saveBase64Chunk==='function'||typeof saver.saveBase64==='function'));
      if(nativeSave){
        if(as){requestedName=askSaveAsName();if(!requestedName)return;}
        tx=Object.freeze({docId:pdfDocId,revision:pdfRevision});const bytes=await buildOutputPdf(vpages.map((_,i)=>i));
        const st=await easyNativeSaveNew(saver,bytes,requestedName,'application/pdf');
        if(!st.confirmed)throw new Error(T('Chưa xác nhận ghi tệp thành công.')+(st.error?' ('+st.error+')':''));
        const savedName=cleanPdfName(st.name||requestedName);
        $('annoMsg').textContent=T('Đã lưu bản mới: Download/EasyPDF/')+savedName;
        showNotice(T('Đã lưu bản mới vào Download/EasyPDF: ')+savedName,3600);
        await finalizeSuccessfulSave(savedName,bytes,tx,{handle:pickedHandle});
        return;
      }

      /* Trình duyệt desktop / native cũ: giữ luồng File System Access tương thích. */
      if(as&&!canFS){
        requestedName=askSaveAsName();
        if(!requestedName)return;
      }
      tx=Object.freeze({docId:pdfDocId,revision:pdfRevision});const bytes=await buildOutputPdf(vpages.map((_,i)=>i));
      let saved=false,savedName=requestedName;
      if(!as&&fileHandle){
        try{
          const w=await fileHandle.createWritable();await w.write(bytes);await w.close();
          savedName=fileHandle.name;saved=true;
        }catch(e){console.warn('Ghi trực tiếp thất bại, chuyển sang lưu bản sao:',e);}
      }
      if(!saved&&canFS){
        try{
          const hnd=await showSaveFilePicker({suggestedName:requestedName,
            types:[{description:'PDF',accept:{'application/pdf':['.pdf']}}]});
          const w=await hnd.createWritable();await w.write(bytes);await w.close();
          pickedHandle=hnd;savedName=hnd.name;saved=true;   // v2.77: chỉ gắn vào tài liệu trong finalize, sau khi xác minh docId
        }catch(e){
          if(e&&e.name==='AbortError')return;
          console.warn('Save picker lỗi, dùng bộ lưu dự phòng:',e);
        }
      }
      if(!saved){
        /* v2.75: native cũ chỉ được coi là thành công khi parser xác nhận. Với <a download>,
           trình duyệt không có completion event đáng tin cậy nên cho người dùng xác nhận có chủ đích. */
        const st=download(bytes,savedName);
        if(st&&st.confirmed){
          savedName=cleanPdfName(st.name||savedName);
          $('annoMsg').textContent=T('Đã lưu vào "')+savedName+'".';
          await finalizeSuccessfulSave(savedName,bytes,tx,{handle:pickedHandle});
          return;
        }
        if(st&&st.method==='browser-download'&&easyConfirmBrowserDownload(savedName)){
          $('annoMsg').textContent=T('Đã xác nhận tải bản sao: ')+savedName;
          await finalizeSuccessfulSave(savedName,bytes,tx,{handle:pickedHandle});
          return;
        }
        $('annoMsg').textContent=as?T('Đã bắt đầu tải bản sao: ')+savedName:T('Đã bắt đầu tải PDF: ')+savedName;
        showNotice(st&&st.method==='android'
          ?T('APK/native bridge hiện tại chưa trả xác nhận Save hợp lệ. File có thể đã được ghi nhưng EasyPDF vẫn giữ trạng thái chưa lưu; hãy cập nhật bridge native trước khi phát hành.')
          :T('Đã bắt đầu tải file nhưng chưa được xác nhận là đã ghi xong. Phiên chỉnh sửa vẫn được giữ để tránh mất dữ liệu.'),6200);
        return;
      }
      $('annoMsg').textContent=T('Đã lưu vào "')+savedName+'".';
      await finalizeSuccessfulSave(savedName,bytes,tx,{handle:pickedHandle});
    }catch(e){
      console.error(e);
      $('annoMsg').textContent=T('Lưu thất bại.');
      alert(T('Lỗi khi lưu: ')+(e.message||e));
    }finally{
      easySaving=false;easyEditLock(false);busy(mainBtn,false);busy(asBtn,false);
      if(sessionDirty&&!saveTimer){saveTimer=setTimeout(()=>{saveTimer=null;writeSessionNow();},900);}
      const q=easyIncomingDuringSave;easyIncomingDuringSave=null;
      if(q)setTimeout(()=>{try{openIncomingDescriptor(q);}catch(e){console.warn('Mở tệp xếp hàng:',e);}},0);
    }
  }
  window.__EASYPDF_NATIVE_SHARE_V260=true;
  async function shareEditedPdf(){
    if(!pdfDoc)return;
    const btn=$('btnShare');busy(btn,true,T('Đang chuẩn bị…'));
    try{
      const bytes=await buildOutputPdf(vpages.map((_,i)=>i));
      const name=cleanPdfName(baseName+'.pdf');
      const blob=new Blob([bytes],{type:'application/pdf'});
      const file=new File([blob],name,{type:'application/pdf',lastModified:Date.now()});

      const saver=window.AndroidSaver;

      /* v2.60 AAB: native bridge thật. requestDefaultFileHandler() được native v2.60
         tái sử dụng nội bộ làm lệnh shareSavedPdf để không phải thêm method-id mới vào DEX cũ.
         download() gọi saveBase64() đồng bộ, native lưu MediaStore URI mới vào lastUri,
         sau đó lệnh này mở ACTION_SEND + Android Sharesheet với chính PDF vừa dựng. */
      let alreadySaved=false;
      if(window.__EASYPDF_NATIVE_SHARE_V260&&saver&&typeof saver.requestDefaultFileHandler==='function'){
        const st=download(bytes,name);alreadySaved=true;
        /* Chỉ mở Sharesheet khi lưu không báo lỗi VÀ native xác nhận có URI của đúng file vừa lưu. */
        const nativeInfo=(st&&st.confirmed===false)?null:easyNativeSaveInfo(saver);
        if(st&&st.confirmed===false){
          showNotice(T('Không lưu được file để chia sẻ.'),6000);
          return;
        }
        if(nativeInfo){
          saver.requestDefaultFileHandler();
          $('annoMsg').textContent=T('Đã mở bảng chia sẻ.');
          return;
        }
      }

      /* Native bridge chuẩn cho các bản source Android sau này. */
      if(saver&&typeof saver.shareBase64==='function'){
        saver.shareBase64('data:application/pdf;base64,'+easyU8ToBase64(new Uint8Array(bytes)),name,'application/pdf');
        return;
      }

      /* Web Share Level 2: dùng khi trình duyệt/WebView thực sự hỗ trợ chia sẻ file. */
      if(navigator.share&&(!navigator.canShare||navigator.canShare({files:[file]}))){
        try{
          await navigator.share({files:[file],title:name,text:T('Chia sẻ từ Easy PDF')});
          $('annoMsg').textContent=T('Đã mở bảng chia sẻ.');
          return;
        }catch(e){
          if(e&&e.name==='AbortError')return; // người dùng tự đóng bảng chia sẻ
          console.warn('Web Share không dùng được:',e);
        }
      }

      /* Phương án dự phòng: không làm mất file. Native hiện tại sẽ lưu vào Download/EasyPDF. */
      if(!alreadySaved)download(bytes,name);   /* đã lưu ở nhánh native thì không lưu thêm bản thứ hai */
      showNotice(T('Thiết bị/WebView này chưa hỗ trợ chia sẻ file trực tiếp. EasyPDF đã lưu PDF vào Download/EasyPDF để bạn chia sẻ từ Zalo hoặc trình quản lý tệp.'),6500);
      $('annoMsg').textContent=T('Đã lưu để chia sẻ: ')+name;
    }catch(e){console.error(e);alert(T('Lỗi khi chia sẻ: ')+(e.message||e));}
    finally{busy(btn,false);}
  }
  function easyAndroidBridge(){return window.AndroidSaver||window.EasyPDFNative||window.AndroidBridge||null;}
  async function easyTryNativeDocumentPicker(){
    const a=easyAndroidBridge();if(!a)return false;
    const methods=['openDocumentPicker','pickDocument','pickFile','chooseFile','openFilePicker'];
    const spec=JSON.stringify({multiple:false,accept:['application/pdf','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/vnd.ms-excel','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','application/vnd.ms-excel.sheet.macroEnabled.12','application/vnd.ms-excel.sheet.binary.macroEnabled.12','text/csv','application/vnd.openxmlformats-officedocument.presentationml.presentation','image/*']});
    for(const k of methods){
      try{
        if(typeof a[k]!=='function')continue;
        const raw=a[k](spec);
        /* Bridge có thể trả descriptor ngay, hoặc tự mở picker rồi gọi easyOpenIncoming() sau. */
        if(raw&&typeof raw.then==='function'){const v=await raw;if(v)await easyOpenIncoming(v);}
        else if(raw)await easyOpenIncoming(raw);
        return true;
      }catch(e){console.warn('Native picker '+k+' lỗi:',e);}
    }
    return false;
  }
  function easyClickHtmlFileInput(){
    const inp=$('fileInput');if(!inp)return false;
    try{inp.value='';inp.click();return true;}catch(e){console.warn('HTML file input lỗi:',e);return false;}
  }
  async function openViaPicker(){
    /* Android WebView: ưu tiên native bridge; nếu chưa có bridge thì dùng <input type=file>.
       Không ưu tiên showOpenFilePicker trên WebView vì hỗ trợ không đồng nhất giữa các máy. */
    if(easyAndroidBridge()){
      if(await easyTryNativeDocumentPicker())return;
      if(easyClickHtmlFileInput())return;
      showNotice(T('Bản Android chưa cung cấp bộ chọn tệp. Hãy cập nhật WebChromeClient.onShowFileChooser hoặc bridge openDocumentPicker().'),7000);
      return;
    }
    /* v2.95: trình duyệt máy tính → hộp chọn có nhớ thư mục + hiện cả .ifc + lưu "tay cầm" để mở lại từ "Gần đây" */
    if(window.easyPickOk&&easyPickOk()){await easyPickFiles({direct:true});return;}
    if(!window.showOpenFilePicker){easyClickHtmlFileInput();return;}
    try{
      const[hnd]=await showOpenFilePicker({types:[
        {description:'Tài liệu (PDF, Word, Excel, PowerPoint)',accept:{
          'application/pdf':['.pdf'],
          'application/msword':['.doc'],
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document':['.docx'],
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':['.xlsx','.xlsm'],
          'application/vnd.ms-excel.sheet.binary.macroEnabled.12':['.xlsb'],
          'application/vnd.openxmlformats-officedocument.presentationml.presentation':['.pptx'],
          'application/vnd.ms-powerpoint':['.ppt'],
          'application/vnd.ms-excel':['.xls','.xlt','.xlw'],
          'text/csv':['.csv'],
          'text/plain':['.txt'],
          'image/jpeg':['.jpg','.jpeg'],
          'image/png':['.png'],
          'image/webp':['.webp'],
          'image/gif':['.gif'],
          'image/bmp':['.bmp']
        }}]});
      const f=await hnd.getFile();
      await openAny(f,{candidateHandle:isPdf(f)?hnd:null});
    }catch(e){
      if(e&&e.name==='AbortError')return;
      console.warn(e);easyClickHtmlFileInput();
    }
  }
  async function saveSelAsImages(){
    const idxs=[...vSel].sort((a,b)=>a-b);
    if(!idxs.length){alert(T('Chưa chọn trang nào.'));return;}
    try{
      const pad=String(vpages.length).length;
      const items=[];
      for(const i of idxs){
        const vp=vpages[i];
        const page=await pdfDoc.getPage(vp.p);
        const rot=((page.rotate||0)+vp.rot)%360;
        const base=page.getViewport({scale:1,rotation:rot});
        const scale=Math.max(1,Math.min(4,3200/Math.max(base.width,base.height))); // cạnh dài ~2600px cho nét
        const v=page.getViewport({scale,rotation:rot});
        const cv=document.createElement('canvas');cv.width=v.width;cv.height=v.height;
        await page.render({canvasContext:cv.getContext('2d'),viewport:v}).promise;
        const c2=cv.getContext('2d');
        drawAnns(c2,vp.anns||[],scale,null,vp);
        drawFinish(c2,scale,v.width/scale,v.height/scale,idxs.indexOf(i)+1,idxs.length);
        (vp.anns||[]).forEach(a=>{if(a.t==='note')drawNoteIcon(c2,a.x,a.y,scale);});
        const blob=await new Promise(r=>cv.toBlob(r,'image/png'));
        if(!blob)throw new Error('Trang quá lớn, không tạo được ảnh.');
        items.push({name:`${baseName}_trang_${String(i+1).padStart(pad,'0')}.png`,blob});
      }
      if(items.length===1){
        /* đi qua download() để trên Android dùng cầu AndroidSaver */
        download(new Uint8Array(await items[0].blob.arrayBuffer()),items[0].name,'image/png');
      }else{
        const zip=new JSZip();
        for(const it of items)zip.file(it.name,it.blob);
        download(await zip.generateAsync({type:'uint8array'}),`${baseName}_anh_${items.length}trang.zip`,'application/zip');
      }
    }catch(e){console.error(e);alert(T('Lỗi khi lưu ảnh: ')+(e.message||e));}
  }
  $('btnSaveEdited').onclick=()=>saveFile(false);
  $('btnSaveAs').onclick=()=>saveFile(true);
  $('btnShare').onclick=()=>shareEditedPdf();
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey&&(e.key==='s'||e.key==='S')&&pdfDoc&&$('viewWrap').style.display!=='none'){
      e.preventDefault();saveFile(e.shiftKey);
    }
  });

  // menu chuột phải trên thanh thumbnail
  const cmenu=$('cmenu');
  $('thumbbar').addEventListener('contextmenu',ev=>{
    const card=ev.target.closest('.tcard');if(!card)return;
    ev.preventDefault();
    const i=+card.dataset.idx;
    if(!vSel.has(i)){vSel.clear();vSel.add(i);vAnchor=i;syncThumbSel();}
    cmenu.style.display='flex';
    const mw=cmenu.offsetWidth||260,mh=cmenu.offsetHeight||280;
    cmenu.style.left=Math.min(ev.clientX,innerWidth-mw-8)+'px';
    cmenu.style.top=Math.min(ev.clientY,innerHeight-mh-8)+'px';
  });
  function hideMenu(){cmenu.style.display='none';}
  window.addEventListener('click',hideMenu);
  window.addEventListener('keydown',e=>{
    const editable=e.target&&(e.target.tagName==='TEXTAREA'||e.target.tagName==='INPUT'||e.target.isContentEditable);
    if((e.ctrlKey||e.metaKey)&&!editable){
      if(String(e.key).toLowerCase()==='z'){e.preventDefault();e.shiftKey?doRedo():doUndo();return;}
      if(String(e.key).toLowerCase()==='y'){e.preventDefault();doRedo();return;}
    }
    if(e.key==='Escape'){hideMenu();hideImgMenu();clearImgSel();clearCloudSel();if(areaDraw){const b=areaDraw.box;areaDraw=null;redrawOverlay(b);}}
    if((e.key==='Delete'||e.key==='Backspace')&&cloudSel&&!(e.target&&(e.target.tagName==='TEXTAREA'||e.target.tagName==='INPUT'))){
      e.preventDefault();const i=cloudSel.vp.anns.indexOf(cloudSel.ann);if(i>=0){pushUndo({op:'erase',vp:cloudSel.vp,a:cloudSel.ann,i});cloudSel.vp.anns.splice(i,1);}const b=cloudSel.box;clearCloudSel();redrawOverlay(b);markDirty();return;
    }
    if((e.key==='Delete'||e.key==='Backspace')&&imgSel&&!(e.target&&(e.target.tagName==='TEXTAREA'||e.target.tagName==='INPUT'))){
      e.preventDefault();
      const i=imgSel.vp.anns.indexOf(imgSel.ann);if(i>=0){pushUndo({op:'erase',vp:imgSel.vp,a:imgSel.ann,i});imgSel.vp.anns.splice(i,1);}
      const b=imgSel.box;clearImgSel();redrawOverlay(b);markDirty();return;
    }
    if(e.target&&(e.target.tagName==='TEXTAREA'||e.target.tagName==='INPUT'))return;
    if(e.key==='Delete'&&pdfDoc&&$('viewWrap').style.display!=='none'&&vSel.size)deleteSel();
  });
  $('thumbbar').addEventListener('scroll',hideMenu);
  let thumbGcT=null;
  $('thumbbar').addEventListener('scroll',()=>{
    clearTimeout(thumbGcT);thumbGcT=setTimeout(()=>{
      const tb=$('thumbbar'),tr=tb.getBoundingClientRect(),keep=Math.max(600,tb.clientHeight*3);
      tb.querySelectorAll('.tcard[data-r="1"]').forEach(c=>{
        const r=c.getBoundingClientRect();if(r.bottom<tr.top-keep||r.top>tr.bottom+keep){
          c.querySelectorAll('canvas').forEach(cv=>{cv.width=1;cv.height=1;cv.remove();});c.dataset.r='0';if(tObs)tObs.observe(c);
        }
      });
    },180);
  },{passive:true});
  cmenu.addEventListener('click',ev=>{
    const b=ev.target.closest('button');if(!b)return;hideMenu();
    const cmd=b.dataset.cmd;
    if(cmd==='rot90')rotateSel(90);
    else if(cmd==='rot-90')rotateSel(-90);
    else if(cmd==='rot180')rotateSel(180);
    else if(cmd==='export')exportSel(false);
    else if(cmd==='images')saveSelAsImages();
    else if(cmd==='del')deleteSel();
  });



  /* ===== CHÈN TRANG: kéo PDF/ảnh thả vào thanh trang bên trái ===== */
  async function insertFilesAt(fileList, afterIdx){
    if(!pdfDoc)return;
    if(easyBlockedBySave())return;
    const arr=[...fileList].filter(f=>isPdf(f)||isImg(f));
    if(!arr.length){alert(T('Chỉ hỗ trợ chèn file PDF hoặc ảnh (PNG/JPG/WEBP/GIF/BMP/TIFF).'));return;}
    $('annoMsg').textContent=T('Đang chèn trang…');
    try{
      let base=null;
      /* v2.76: nếu người dùng đã điền biểu mẫu, byte nền gốc CHƯA có giá trị đó. Phải chốt giá trị
         vào nền trước khi chèn, nếu không thao tác chèn sẽ nuốt mất dữ liệu vừa nhập. */
      let baseBytes=null;
      const pendingForm=(docHasInteractiveForms&&pdfFormValues.size>0)?snapshotEditedFormValues():[];
      if(pendingForm.length&&!docWasEncrypted){
        try{
          await syncPdfFormValuesToPdfJsStrict(pendingForm);
          baseBytes=new Uint8Array(await pdfDoc.saveDocument());
        }catch(eF){
          console.error('Chốt biểu mẫu trước khi chèn trang:',eF);
          $('annoMsg').textContent='';
          alert(T('Không chốt được dữ liệu biểu mẫu vừa nhập nên EasyPDF dừng thao tác chèn để tránh mất dữ liệu. Hãy bấm "Lưu PDF" trước, mở file vừa lưu rồi chèn trang.'));
          return;
        }
      }
      if(!baseBytes)try{baseBytes=await getOriginalBytes();}catch(e){easyWarn('insertFilesAt.baseBytes',e);}
      try{if(baseBytes)base=await PDFLib.PDFDocument.load(baseBytes,PDF_OPTS);}catch(e2){console.warn(e2);}
      if(!base&&docWasEncrypted){
        showNotice(T('PDF có mật khẩu — đang tạo baseline an toàn dạng ảnh trước khi chèn trang.'),5000);
        base=await PDFLib.PDFDocument.create();for(let i=0;i<pdfDoc.numPages;i++)await rasterPdfPage(base,pdfDoc,i,180/72,.94);
      }
      if(!base){
        $('annoMsg').textContent='';
        alert(T('File đang mở có cấu trúc đặc biệt nên chưa chèn trực tiếp được.\nHãy Lưu PDF thành bản tương thích trước rồi mở lại để chèn trang.'));
        return;
      }
      const startCount=base.getPageCount();
      let added=0;const errs=[];
      for(const f of arr){
        try{
          const bytes=new Uint8Array(await f.arrayBuffer());
          if(isPdf(f)){
            let inc=null;
            try{inc=await PDFLib.PDFDocument.load(bytes,PDF_OPTS);}catch(e2){console.warn(e2);}
            let done2=false;
            if(inc){
              try{
                const copied=await base.copyPages(inc,inc.getPageIndices());
                copied.forEach(pg=>base.addPage(pg));
                added+=copied.length;done2=true;
              }catch(e3){console.warn('Copy lỗi, chèn dạng ảnh:',f.name,e3);}
            }
            if(!done2){
              const li={encrypted:false},pjs2=await loadPdfJsWithPassword({data:bytes.slice(0),isEvalSupported:false},li);
              for(let i=0;i<pjs2.numPages;i++){await rasterPdfPage(base,pjs2,i);added++;}
              try{pjs2.destroy();}catch(_){}
            }
          }else{
            const tiff=isTiffBytes(bytes)||f.type==='image/tiff'||/\.tiff?$/i.test(f.name);
            const src={type:'image',name:f.name,bytes,mime:f.type||'',
              imgType:tiff?'tiff':((f.type==='image/png'||/\.png$/i.test(f.name))?'png':((f.type==='image/jpeg'||/\.jpe?g$/i.test(f.name))?'jpg':'other')),
              imgUrl:tiff?null:URL.createObjectURL(new Blob([bytes],{type:f.type||'image/png'}))};
            const pages=tiff?Math.max(1,UTIF.decode(tiffBuf(bytes)).length):1;
            for(let i=0;i<pages;i++){
              const img=await embedImage(base,src,i);
              easyImgPage(base,img,IMG_PAGE_MAX);   /* v3.27: JPEG có thẻ xoay → xoay trong trang */
              added++;
            }
            if(src.imgUrl)URL.revokeObjectURL(src.imgUrl);
          }
        }catch(e){console.error(e);errs.push(`• ${f.name}: ${e.message||e}`);}
      }
      if(!added){
        $('annoMsg').textContent='';
        alert(T('Không chèn được trang nào.')+(errs.length?'\n'+errs.join('\n'):''));return;
      }
      const oldDoc=pdfDoc;
      let newBytes=null;
      try{newBytes=await base.save();}
      catch(e4){
        console.warn(e4);
        $('annoMsg').textContent='';
        alert(T('File đang mở có cấu trúc đặc biệt nên chưa chèn trực tiếp được.\nCách xử lý: bấm "💾 Lưu PDF" (file sẽ được tái tạo sạch), mở file mới lưu rồi chèn bình thường.'));
        return;
      }
      setSrc(null);originalBytes=newBytes;
      pdfDoc=await loadPdfJsWithPassword({data:originalBytes.slice(0),isEvalSupported:false},{encrypted:false});
      numPages=pdfDoc.numPages;docWasEncrypted=false;
      /* v2.76: không đặt cứng các cờ đặc tính. Nền mới có thể vẫn còn AcroForm/chữ ký/đính kèm;
         đặt false hàng loạt làm đường lưu bỏ qua bước đồng bộ + làm phẳng biểu mẫu. */
      try{
        const nf=await inspectPdfSpecialFeatures(pdfDoc);
        docHasInteractiveForms=!!nf.forms;docHasDigitalSignatures=!!nf.sig;docSpecialFeatures=nf;
      }catch(eI){
        console.warn('Kiểm tra đặc tính nền mới:',eI);
        docHasInteractiveForms=false;docHasDigitalSignatures=false;
        docSpecialFeatures={attachments:false,pageLabels:false,namedDestinations:false,existingAnnotations:false};
      }
      /* Giá trị form đã được ghi vào nền mới; các widget id cũ thuộc pdfDoc vừa huỷ nên phải bỏ. */
      if(pendingForm.length)pdfFormValues.clear();
      try{oldDoc.destroy();}catch(_){}
      const news=[];for(let i=0;i<added;i++)news.push({p:startCount+i+1,rot:0});
      const at=Math.min(vpages.length,Math.max(0,afterIdx+1));
      pushUndo({op:'vpages',before:vpages.slice(),sel:[...vSel],anchor:vAnchor,label:'insert-pages'});
      vpages.splice(at,0,...news);
      vSel.clear();for(let i=0;i<news.length;i++)vSel.add(at+i);vAnchor=at;
      refreshAfterEdit();
      const tgt=document.querySelector(`.tcard[data-idx="${at}"]`);if(tgt)tgt.scrollIntoView({block:'center'});
      // đồng bộ tab Tách trang với tài liệu mới
      syncSplitTab();
      textCache={};pdfStructureDirty=true;workingPdfDirty=true;markDirty();
      $('annoMsg').textContent=T('Đã chèn # trang$ — dùng “Lưu PDF” để xuất file mới.')
        .replace('#',added).replace('$',errs.length?', '+errs.length+' '+T('file lỗi'):'');
      if(errs.length)alert(T('Một số file bị bỏ qua:\n')+errs.join('\n'));
    }catch(e){console.error(e);$('annoMsg').textContent='';alert(T('Lỗi khi chèn: ')+(e.message||e));}
  }
  const thumbbarEl=$('thumbbar');
  thumbbarEl.addEventListener('dragover',e=>{
    if(!pdfDoc)return;
    if(e.dataTransfer.types.includes('text/ccpdf')){ // kéo sắp xếp trang nội bộ
      e.preventDefault();e.stopPropagation();
      thumbbarEl.querySelectorAll('.tcard.over').forEach(c=>c.classList.remove('over'));
      const card=e.target.closest('.tcard');if(card)card.classList.add('over');
      return;
    }
    if(!e.dataTransfer.types.includes('Files'))return;
    e.preventDefault();e.stopPropagation();
    thumbbarEl.classList.add('dropping');
    thumbbarEl.querySelectorAll('.tcard.over').forEach(c=>c.classList.remove('over'));
    const card=e.target.closest('.tcard');if(card)card.classList.add('over');
  });
  thumbbarEl.addEventListener('dragleave',e=>{
    if(!thumbbarEl.contains(e.relatedTarget)){
      thumbbarEl.classList.remove('dropping');
      thumbbarEl.querySelectorAll('.tcard.over').forEach(c=>c.classList.remove('over'));
    }
  });
  thumbbarEl.addEventListener('drop',e=>{
    thumbbarEl.classList.remove('dropping');
    thumbbarEl.querySelectorAll('.tcard.over').forEach(c=>c.classList.remove('over'));
    if(!pdfDoc)return;
    const moveIdx=e.dataTransfer.getData('text/ccpdf');
    if(moveIdx!==''&&!e.dataTransfer.files.length){ // thả sắp xếp
      e.preventDefault();e.stopPropagation();
      const from=+moveIdx;
      const card=e.target.closest('.tcard');
      let to=card?+card.dataset.idx:vpages.length; // thả lên trang = chèn TRƯỚC trang đó; vùng trống = cuối
      if(from===to||from+1===to&&!card)return;
      pushUndo({op:'vpages',before:vpages.slice(),sel:[...vSel],anchor:vAnchor,label:'reorder-pages'});
      const[it]=vpages.splice(from,1);
      if(to>from)to--;
      vpages.splice(to,0,it);
      vSel.clear();vSel.add(to);vAnchor=to;
      pdfStructureDirty=true;refreshAfterEdit();markDirty();
      return;
    }
    if(!e.dataTransfer.files.length)return;
    e.preventDefault();e.stopPropagation();
    const card=e.target.closest('.tcard');
    const afterIdx=card?+card.dataset.idx:vpages.length-1; // thả vào trang nào thì chèn sau trang đó; vùng trống = cuối
    insertFilesAt(e.dataTransfer.files,afterIdx);
  });

  /* ========== CÔNG CỤ CHÚ THÍCH: vẽ hình, chữ, highlight, ảnh, ghi chú ========== */
  let tool='cursor',drawing=null,pendImg=null,pendImgFile=null;
  let curHL=null; // highlight-note state
  const undoStack=[],redoStack=[];
  function updateHistoryButtons(){const u=$('annoUndo'),r=$('annoRedo');if(u)u.disabled=!undoStack.length;if(r)r.disabled=!redoStack.length;}
  function pushUndo(it){if(!it)return;Array.prototype.push.call(undoStack,it);redoStack.length=0;updateHistoryButtons();}

  /* v2.65 P0 — Ghi chú gắn trực tiếp vào vùng Highlight. */
  function closeHLNote(){
    const p=$('noteSide');if(p)p.style.display='none';
    if(curHL&&curHL.before){
      const now=snapshotAnnState(curHL.ann);
      if(JSON.stringify(now)!==JSON.stringify(curHL.before))pushAnnStateUndo(curHL.vp,curHL.ann,curHL.before,'highlight-note');
    }
    curHL=null;updateHistoryButtons();
  }
  function openHLNote(box,vp,ann){
    if(!ann||ann.t!=='hl')return;
    if(curHL&&curHL.ann!==ann)closeHLNote();
    curHL={box,vp,ann,before:snapshotAnnState(ann)};
    const p=$('noteSide'),ta=$('nsText'),sw=$('nsSwatch');
    if(sw)sw.style.background=ann.c||'#ffe066';
    if(ta)ta.value=ann.note||'';
    if(p)p.style.display='flex';
    if(MOBILE_ENV())setTimeout(()=>{try{ta&&ta.focus({preventScroll:true});}catch(_){try{ta&&ta.focus();}catch(__){}}},30);
  }
  function hitHighlightAt(vp,x,y){
    const anns=(vp&&vp.anns)||[];
    for(let i=anns.length-1;i>=0;i--){
      const a=anns[i];if(a.t!=='hl')continue;
      const x1=Math.min(a.x1,a.x2),x2=Math.max(a.x1,a.x2),y1=Math.min(a.y1,a.y2),y2=Math.max(a.y1,a.y2);
      if(x>=x1-5&&x<=x2+5&&y>=y1-5&&y<=y2+5)return a;
    }
    return null;
  }
  $('nsText').addEventListener('input',()=>{
    if(!curHL)return;
    curHL.ann.note=$('nsText').value;
    redrawOverlay(curHL.box);markDirty();
  });
  $('nsClose').onclick=closeHLNote;
  $('nsDel').onclick=()=>{
    if(!curHL)return;
    curHL.ann.note='';$('nsText').value='';redrawOverlay(curHL.box);markDirty();closeHLNote();
  };
  $('pageArea').addEventListener('dblclick',e=>{
    if(tool!=='cursor')return;
    const box=e.target&&e.target.closest?e.target.closest('.vpage'):null;if(!box)return;
    const vp=vpages[+box.dataset.idx];if(!vp)return;
    const r=box.getBoundingClientRect(),sc=+box.dataset.scale||1;
    const a=hitHighlightAt(vp,(e.clientX-r.left)/sc,(e.clientY-r.top)/sc);
    if(a){e.preventDefault();openHLNote(box,vp,a);}
  });
  $('pageArea').addEventListener('click',e=>{
    if(tool!=='cursor'||!MOBILE_ENV())return;
    const box=e.target&&e.target.closest?e.target.closest('.vpage'):null;if(!box)return;
    const vp=vpages[+box.dataset.idx];if(!vp)return;
    const r=box.getBoundingClientRect(),sc=+box.dataset.scale||1;
    const a=hitHighlightAt(vp,(e.clientX-r.left)/sc,(e.clientY-r.top)/sc);
    if(a)openHLNote(box,vp,a);
  });

  /* v2.64 — Gesture arbitration cho Android/WebView.
     Ngón thứ nhất có thể bắt đầu annotation; ngay khi ngón thứ hai chạm xuống,
     mọi nét tạm bị HUỶ và khóa annotation được giữ cho tới khi TẤT CẢ ngón rời màn hình.
     Nhờ vậy sau khi pinch còn 1 ngón trên màn hình cũng không vô tình nối thành nét bút/tẩy. */
  const annoTouchPointers=new Set();
  let annoPinchLock=false,pendingAnnoTap=null;
  function cancelAnnoGestureForPinch(){
    pendingAnnoTap=null;
    if(drawing){const b=drawing.box;drawing=null;try{if(b)redrawOverlay(b);}catch(_){}}
    document.body.classList.add('anno-pinching');
  }
  $('pageArea').addEventListener('pointerdown',e=>{
    if(e.pointerType!=='touch')return;
    annoTouchPointers.add(e.pointerId);
    if(annoTouchPointers.size>=2){annoPinchLock=true;cancelAnnoGestureForPinch();}
  },true);
  const endAnnoTouch=e=>{
    if(e.pointerType!=='touch')return;
    annoTouchPointers.delete(e.pointerId);
    if(annoPinchLock&&annoTouchPointers.size===0){
      /* thả khóa SAU khi pointerup/cancel hiện tại đã bubble qua canvas */
      setTimeout(()=>{if(annoTouchPointers.size===0){annoPinchLock=false;document.body.classList.remove('anno-pinching');}},0);
    }
  };
  $('pageArea').addEventListener('pointerup',endAnnoTouch,true);
  $('pageArea').addEventListener('pointercancel',endAnnoTouch,true);
  $('pageArea').addEventListener('lostpointercapture',endAnnoTouch,true);
  const annoColor=()=>$('annoColor').value, annoWidth=()=>+$('annoWidth').value, annoFont=()=>+$('annoFont').value;
  /* v2.71: cloud không còn hardcode đỏ. Ô chọn màu có tác dụng thật; màu cloud được nhớ riêng
     để mỗi revision dùng một màu (rev A đỏ, rev B xanh…). */
  let cloudColor=LS.get('ccpdf_cloudcolor','#e63329');
  {const ac=$('annoColor');if(ac)ac.addEventListener('input',()=>{if(tool==='cloud'){cloudColor=ac.value;LS.set('ccpdf_cloudcolor',cloudColor);}});}

  /* ===== v2.64: Viết chữ mobile theo 2 bước ổn định =====
     1) Chọn Chữ -> mở bảng nhập ngay.
     2) Nhập xong -> Đặt lên PDF -> chạm vị trí cần đặt.
     Không còn phụ thuộc Android WebView phải focus textarea trên canvas sau một pointerup. */
  let pendingPdfText='',pdfTextPlaceReady=false;
  let pdfTextViewportBaseH=0,pdfTextViewportBound=false;
  function syncPdfTextComposerViewport(){
    const p=$('pdfTextComposer');if(!p||!p.classList.contains('open'))return;
    const vv=window.visualViewport;
    if(!vv){p.classList.remove('keyboard-open');return;}
    const nowVisible=Math.max(0,vv.height+vv.offsetTop);
    const layoutH=Math.max(window.innerHeight||0,document.documentElement.clientHeight||0,nowVisible);
    if(!pdfTextViewportBaseH)pdfTextViewportBaseH=layoutH;
    // Giữ mốc lớn nhất của phiên mở composer để nhận ra bàn phím ngay cả khi innerHeight cũng bị resize.
    if(layoutH>pdfTextViewportBaseH&&layoutH-nowVisible<80)pdfTextViewportBaseH=layoutH;
    const hiddenByKeyboard=Math.max(0,pdfTextViewportBaseH-nowVisible);
    const keyboardOpen=hiddenByKeyboard>100 || vv.height < pdfTextViewportBaseH*.82;
    if(keyboardOpen){
      const top=Math.max(6,Math.round(vv.offsetTop+6));
      const maxH=Math.max(170,Math.round(vv.height-12));
      const taMax=Math.max(70,Math.round(vv.height*.36));
      p.classList.add('keyboard-open');
      p.style.setProperty('--ptc-top',top+'px');
      p.style.setProperty('--ptc-maxh',maxH+'px');
      p.style.setProperty('--ptc-textarea-maxh',taMax+'px');
      // Giữ ô nhập trong vùng nhìn thấy khi IME vừa animation xong.
      const inp=p.querySelector('#pdfTextComposerInput');
      try{if(inp&&document.activeElement===inp)inp.scrollIntoView({block:'nearest',inline:'nearest'});}catch(_){}
    }else{
      p.classList.remove('keyboard-open');
      p.style.removeProperty('--ptc-top');
      p.style.removeProperty('--ptc-maxh');
      p.style.removeProperty('--ptc-textarea-maxh');
    }
  }
  function bindPdfTextViewport(){
    if(pdfTextViewportBound)return;pdfTextViewportBound=true;
    const vv=window.visualViewport;
    if(vv){vv.addEventListener('resize',syncPdfTextComposerViewport,{passive:true});vv.addEventListener('scroll',syncPdfTextComposerViewport,{passive:true});}
    window.addEventListener('resize',syncPdfTextComposerViewport,{passive:true});
    window.addEventListener('orientationchange',()=>{pdfTextViewportBaseH=0;setTimeout(syncPdfTextComposerViewport,120);},{passive:true});
  }
  function ensurePdfTextComposer(){
    let p=$('pdfTextComposer');if(p)return p;
    p=document.createElement('div');p.id='pdfTextComposer';p.setAttribute('role','dialog');p.setAttribute('aria-label',T('Viết chữ lên PDF'));
    p.innerHTML='<div class="ptcHead"><span>✍️ '+T('Viết chữ')+'</span><button type="button" data-ptc="close" aria-label="'+T('Đóng')+'">✕</button></div>'+
      '<div class="ptcHint">'+T('Nhập nội dung trước. Sau đó bấm “Đặt lên PDF” và chạm vị trí muốn đặt chữ.')+'</div>'+
      '<textarea id="pdfTextComposerInput" placeholder="'+T('Nhập chữ…')+'" inputmode="text" enterkeyhint="done"></textarea>'+
      '<div class="ptcActions"><button type="button" data-ptc="cancel">'+T('Hủy')+'</button><button type="button" class="primary" data-ptc="place">'+T('Đặt lên PDF')+'</button></div>';
    document.body.appendChild(p);
    p.addEventListener('pointerdown',e=>e.stopPropagation());
    p.addEventListener('click',e=>{
      const b=e.target.closest('[data-ptc]');if(!b)return;e.preventDefault();e.stopPropagation();
      const a=b.dataset.ptc;if(a==='place')armPdfTextPlacement();else closePdfTextComposer(true);
    });
    const inp=p.querySelector('#pdfTextComposerInput');
    inp.addEventListener('keydown',e=>{
      e.stopPropagation();
      if(e.key==='Escape'){e.preventDefault();closePdfTextComposer(true);}
      else if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();armPdfTextPlacement();}
    });
    inp.addEventListener('focus',()=>{setTimeout(syncPdfTextComposerViewport,0);setTimeout(syncPdfTextComposerViewport,120);setTimeout(syncPdfTextComposerViewport,320);});
    bindPdfTextViewport();
    return p;
  }
  function openPdfTextComposer(prefill){
    const p=ensurePdfTextComposer(),inp=p.querySelector('#pdfTextComposerInput');
    pdfTextPlaceReady=false;document.body.classList.remove('pdf-text-place-ready');
    if(prefill!==undefined)inp.value=prefill;else if(pendingPdfText)inp.value=pendingPdfText;
    const vv=window.visualViewport;
    pdfTextViewportBaseH=Math.max(window.innerHeight||0,document.documentElement.clientHeight||0,vv?vv.height+vv.offsetTop:0);
    p.classList.add('open');
    syncPdfTextComposerViewport();
    try{inp.focus({preventScroll:true});}catch(_){try{inp.focus();}catch(__){}}
    try{inp.setSelectionRange(inp.value.length,inp.value.length);}catch(_){}
    // Bàn phím Android có animation; đo lại vài lần để composer luôn nằm trên IME.
    setTimeout(syncPdfTextComposerViewport,60);setTimeout(syncPdfTextComposerViewport,180);setTimeout(syncPdfTextComposerViewport,420);
    try{showNotice(T('Nhập nội dung rồi bấm “Đặt lên PDF”.'),2200);}catch(_){}
  }
  function closePdfTextComposer(reset){
    const p=$('pdfTextComposer'),inp=$('pdfTextComposerInput');
    try{if(inp)inp.blur();}catch(_){}
    if(p){p.classList.remove('open','keyboard-open');p.style.removeProperty('--ptc-top');p.style.removeProperty('--ptc-maxh');p.style.removeProperty('--ptc-textarea-maxh');}
    pdfTextViewportBaseH=0;
    if(reset){pendingPdfText='';pdfTextPlaceReady=false;document.body.classList.remove('pdf-text-place-ready');if(tool==='text')setTool('cursor');}
  }
  function armPdfTextPlacement(){
    const p=ensurePdfTextComposer(),inp=p.querySelector('#pdfTextComposerInput');
    const val=String(inp.value||'').trim();
    if(!val){try{showNotice(T('Hãy nhập nội dung chữ trước.'),2200);}catch(_){};try{inp.focus();}catch(_){};return;}
    pendingPdfText=val;pdfTextPlaceReady=true;
    try{inp.blur();}catch(_){}
    p.classList.remove('open','keyboard-open');document.body.classList.add('pdf-text-place-ready');
    /* Android WebView: blur trước để IME thu xuống, tránh bàn phím che vị trí cần chạm. */
    setTimeout(syncPdfTextComposerViewport,0);
    if(tool!=='text')setTool('text');
    try{showNotice(T('Chạm vị trí trên PDF để đặt chữ.'),5000);}catch(_){}
  }

  /* ===== v2.66 P2: Sticky Note composer cho mobile ===== */
  let pendingPdfNoteTap=null,pdfNoteViewportBaseH=0,pdfNoteViewportBound=false;
  function syncPdfNoteComposerViewport(){
    const p=$('pdfNoteComposer');if(!p||!p.classList.contains('open'))return;
    const vv=window.visualViewport;if(!vv){p.classList.remove('keyboard-open');return;}
    const nowVisible=Math.max(0,vv.height+vv.offsetTop);
    const layoutH=Math.max(window.innerHeight||0,document.documentElement.clientHeight||0,nowVisible);
    if(!pdfNoteViewportBaseH)pdfNoteViewportBaseH=layoutH;
    if(layoutH>pdfNoteViewportBaseH&&layoutH-nowVisible<80)pdfNoteViewportBaseH=layoutH;
    const hidden=Math.max(0,pdfNoteViewportBaseH-nowVisible);
    const open=hidden>100||vv.height<pdfNoteViewportBaseH*.82;
    if(open){
      p.classList.add('keyboard-open');
      p.style.setProperty('--pnc-top',Math.max(6,Math.round(vv.offsetTop+6))+'px');
      p.style.setProperty('--pnc-maxh',Math.max(170,Math.round(vv.height-12))+'px');
      p.style.setProperty('--pnc-textarea-maxh',Math.max(70,Math.round(vv.height*.38))+'px');
      const inp=$('pdfNoteComposerInput');try{if(inp&&document.activeElement===inp)inp.scrollIntoView({block:'nearest'});}catch(_){}
    }else{
      p.classList.remove('keyboard-open');p.style.removeProperty('--pnc-top');p.style.removeProperty('--pnc-maxh');p.style.removeProperty('--pnc-textarea-maxh');
    }
  }
  function bindPdfNoteViewport(){
    if(pdfNoteViewportBound)return;pdfNoteViewportBound=true;const vv=window.visualViewport;
    if(vv){vv.addEventListener('resize',syncPdfNoteComposerViewport,{passive:true});vv.addEventListener('scroll',syncPdfNoteComposerViewport,{passive:true});}
    window.addEventListener('resize',syncPdfNoteComposerViewport,{passive:true});
    window.addEventListener('orientationchange',()=>{pdfNoteViewportBaseH=0;setTimeout(syncPdfNoteComposerViewport,120);},{passive:true});
  }
  function ensurePdfNoteComposer(){
    let p=$('pdfNoteComposer');if(p)return p;
    p=document.createElement('div');p.id='pdfNoteComposer';p.setAttribute('role','dialog');p.setAttribute('aria-label',T('Ghi chú PDF'));
    p.innerHTML='<div class="pncHead"><span>📝 '+T('Ghi chú')+'</span><button type="button" data-pnc="cancel" aria-label="'+T('Đóng')+'">✕</button></div>'+
      '<div class="pncHint">'+T('Nhập nội dung ghi chú tại vị trí vừa chọn.')+'</div>'+
      '<textarea id="pdfNoteComposerInput" placeholder="'+T('Nội dung ghi chú…')+'" inputmode="text"></textarea>'+
      '<div class="pncActions"><button type="button" data-pnc="cancel">'+T('Hủy')+'</button><button type="button" class="primary" data-pnc="save">'+T('Lưu ghi chú')+'</button></div>';
    document.body.appendChild(p);p.addEventListener('pointerdown',e=>e.stopPropagation());
    p.addEventListener('click',e=>{const b=e.target.closest('[data-pnc]');if(!b)return;e.preventDefault();e.stopPropagation();if(b.dataset.pnc==='save')commitPdfNoteComposer();else closePdfNoteComposer(true);});
    const inp=p.querySelector('#pdfNoteComposerInput');
    inp.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();closePdfNoteComposer(true);}else if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();commitPdfNoteComposer();}});
    inp.addEventListener('focus',()=>{setTimeout(syncPdfNoteComposerViewport,0);setTimeout(syncPdfNoteComposerViewport,140);setTimeout(syncPdfNoteComposerViewport,340);});
    bindPdfNoteViewport();return p;
  }
  function openPdfNoteComposer(tap){
    pendingPdfNoteTap=tap;const p=ensurePdfNoteComposer(),inp=$('pdfNoteComposerInput');
    inp.value=tap&&tap.mode==='edit'&&tap.ann?String(tap.ann.text||''):'';
    const hint=p.querySelector('.pncHint');if(hint)hint.textContent=tap&&tap.mode==='edit'?T('Sửa nội dung ghi chú. Để trống rồi Lưu để xóa ghi chú.'):T('Nhập nội dung ghi chú tại vị trí vừa chọn.');
    const vv=window.visualViewport;pdfNoteViewportBaseH=Math.max(window.innerHeight||0,document.documentElement.clientHeight||0,vv?vv.height+vv.offsetTop:0);
    p.classList.add('open');syncPdfNoteComposerViewport();try{inp.focus({preventScroll:true});}catch(_){try{inp.focus();}catch(__){}}
    setTimeout(syncPdfNoteComposerViewport,80);setTimeout(syncPdfNoteComposerViewport,220);
  }
  function closePdfNoteComposer(reset){
    const p=$('pdfNoteComposer'),inp=$('pdfNoteComposerInput');try{if(inp)inp.blur();}catch(_){}
    if(p){p.classList.remove('open','keyboard-open');p.style.removeProperty('--pnc-top');p.style.removeProperty('--pnc-maxh');p.style.removeProperty('--pnc-textarea-maxh');}
    pdfNoteViewportBaseH=0;if(reset)pendingPdfNoteTap=null;
  }
  function commitPdfNoteComposer(){
    const tap=pendingPdfNoteTap,inp=$('pdfNoteComposerInput'),v=String(inp&&inp.value||'').trim();
    if(!tap)return closePdfNoteComposer(true);
    if(tap.mode==='edit'&&tap.ann){
      const arr=tap.vp.anns=tap.vp.anns||[],a=tap.ann,before=snapshotAnnState(a),i=arr.indexOf(a);
      if(!v){if(i>=0){pushUndo({op:'erase',vp:tap.vp,a,i});arr.splice(i,1);}}
      else if(v!==String(a.text||'')){pushAnnStateUndo(tap.vp,a,before,'edit-note');a.text=v;}
      if(tap.box){renderNotes(tap.box);redrawOverlay(tap.box);}markDirty();closePdfNoteComposer(true);showNotice(T(v?'Đã cập nhật ghi chú.':'Đã xóa ghi chú.'),1600);return;
    }
    if(!v){showNotice(T('Hãy nhập nội dung ghi chú trước.'),2200);try{inp.focus();}catch(_){}return;}
    const a={t:'note',x:tap.x,y:tap.y,text:v};tap.vp.anns=tap.vp.anns||[];tap.vp.anns.push(a);pushUndo({vp:tap.vp,a});
    if(tap.box)renderNotes(tap.box);markDirty();closePdfNoteComposer(true);showNotice(T('Đã thêm ghi chú.'),1600);
  }

  function setTool(t){
    if((t==='dist'||t==='area')&&!vpages.some(v=>v.scaleMM>0||(v.scaleZones&&v.scaleZones.length))){
      showNotice(T('Hãy dùng 📐 Hiệu chuẩn trước: kéo một đoạn có chiều dài đã biết rồi nhập kích thước thật.'),4200);t='calib';
    }
    if(t==='cloud'&&$('annoColor'))$('annoColor').value=cloudColor;
    if(t!=='cursor'&&typeof clearImgSel==='function')clearImgSel();
    if(t!=='cursor'&&typeof clearCloudSel==='function')clearCloudSel();
    tool=t;document.body.dataset.tool=t;document.querySelectorAll('.tool').forEach(x=>x.classList.toggle('active',x.dataset.tool===t));if(t!=='lens')hideLens();const hot=(t!=='cursor'&&t!=='pan');const bc=$('btnComment');if(bc)bc.classList.toggle('hot',hot);}
  /* ===== Kính lúp: chỉ phóng to nội dung trong trang ===== */
  const LENS_R=140,LENS_F=2.4;
  function hideLens(){const l=$('lens');if(l)l.style.display='none';}
  $('pageArea').addEventListener('mousemove',e=>{
    if(tool!=='lens')return;
    const box=e.target&&e.target.closest?e.target.closest('.vpage'):null;
    const lens=$('lens');
    if(!box||box.dataset.r!=='1'){lens.style.display='none';return;}
    const cv=box.querySelector('canvas:not(.anno)'),ov=box.querySelector('canvas.anno');
    if(!cv){lens.style.display='none';return;}
    const r=box.getBoundingClientRect();
    const k=cv.width/r.width;
    const px=(e.clientX-r.left)*k, py=(e.clientY-r.top)*k;
    const lc=$('lensCv');
    if(lc.width!==LENS_R*2){lc.width=LENS_R*2;lc.height=LENS_R*2;}
    const ctx=lc.getContext('2d');
    ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
    ctx.fillStyle='#fff';ctx.fillRect(0,0,lc.width,lc.height);
    const srcSide=(LENS_R*2)/LENS_F*k;
    const sx=px-srcSide/2, sy=py-srcSide/2;
    try{ctx.drawImage(cv,sx,sy,srcSide,srcSide,0,0,lc.width,lc.height);}catch(_){}
    if(ov)try{const ko=ov.width/r.width,so=(LENS_R*2)/LENS_F*ko;
      ctx.drawImage(ov,(e.clientX-r.left)*ko-so/2,(e.clientY-r.top)*ko-so/2,so,so,0,0,lc.width,lc.height);}catch(_){}
    lens.style.left=(e.clientX-LENS_R)+'px';lens.style.top=(e.clientY-LENS_R)+'px';
    lens.style.display='block';
  });
  $('pageArea').addEventListener('mouseleave',hideLens);
  document.querySelectorAll('.tool').forEach(b=>b.addEventListener('click',()=>{
    const t=b.dataset.tool;
    if(tool===t){
      if(t==='img'){pendImg=null;pendImgFile=null;}
      if(t==='text'){const p=$('pdfTextComposer');if(p)p.classList.remove('open');pendingPdfText='';pdfTextPlaceReady=false;document.body.classList.remove('pdf-text-place-ready');}
      setTool('cursor');return;              // bấm lại công cụ đang chọn -> bỏ chọn
    }
    if(t==='img'){
      // v2.35: mỗi lần chọn file ảnh là một phiên chèn duy nhất; giữ File gốc trong RAM để xử lý nền chất lượng cao.
      // Xóa ảnh chờ cũ trước khi mở bộ chọn để không thể vô tình tái dùng ảnh trước.
      pendImg=null;pendImgFile=null;setTool('img');$('annoImgInput').click();return;
    }
    if(t==='hl'&&$('annoColor')&&String($('annoColor').value).toLowerCase()==='#e63329')$('annoColor').value='#ffeb3b';
    /* Đổi sang công cụ khác thì huỷ phiên nhập chữ đang chờ. */
    if(t!=='text'&&($('pdfTextComposer')?.classList.contains('open')||pdfTextPlaceReady)){
      pendingPdfText='';pdfTextPlaceReady=false;document.body.classList.remove('pdf-text-place-ready');$('pdfTextComposer')?.classList.remove('open');
    }
    setTool(t);
    if(t!=='cursor'&&t!=='pan'&&t!=='lens')try{window.setPdfQuickEditActive(true);}catch(_){}
    const tips={pen:'Bút đang bật — kéo ngón tay hoặc chuột để vẽ.',hl:'Tô sáng đang bật — kéo qua vùng cần đánh dấu.',text:'Nhập chữ rồi bấm Đặt lên PDF.',note:'Ghi chú đang bật — chạm vị trí cần đặt ghi chú.',eraser:'Tẩy đang bật — chạm hoặc kéo qua chú thích để xóa.',cloud:'☁ Kéo một khung quanh khu vực cần đánh dấu. Thả tay là hoàn thành.'};
    if(tips[t]&&t!=='text')try{showNotice(T(tips[t]),2200);}catch(_){ }
    // Mobile: đóng bảng công cụ trước. Riêng Chữ sẽ mở bộ nhập riêng ngay sau đó.
    if(matchMedia('(max-width:1024px)').matches){
      setTimeout(()=>{
        const cb=$('commentBar');if(cb)cb.classList.remove('open');
        try{if(window.mobileCloseLayers)window.mobileCloseLayers();}catch(_){ }
        const bd=$('mobileBackdrop');if(bd)bd.classList.remove('open');
        if(t==='text')setTimeout(()=>openPdfTextComposer(),20);
      },0);
    }else if(t==='text'){
      try{showNotice(T('Chữ đang bật — chạm vị trí cần viết rồi nhập nội dung.'),2200);}catch(_){ }
    }
  }));
  /* ===== Bảng công cụ chú thích xổ xuống ===== */
  function positionCommentBar(){
    const b=$('btnComment'),cb=$('commentBar');
    const r=b.getBoundingClientRect();
    cb.style.left=Math.max(6,Math.min(r.left,innerWidth-cb.offsetWidth-6))+'px';
    cb.style.top=(r.bottom+6)+'px';
  }
  /* ===== MỤC LỤC TÀI LIỆU (bookmark nhúng trong PDF) ===== */
  let olData=null,olLoaded=false;
  function olReset(){
    olData=null;olLoaded=false;
    const t=$('olTree');if(t)t.innerHTML='';
    const p=$('outlinePanel');if(p)p.classList.remove('open');
    const tb=$('thumbbar');if(tb)tb.style.display='';
    const b=$('btnOutline');if(b)b.classList.remove('hot');
    const f=$('olFilter');if(f)f.value='';
  }
  async function destToPage(dest){
    try{
      let d=dest;
      if(typeof d==='string')d=await pdfDoc.getDestination(d);
      if(!Array.isArray(d)||!d.length)return null;
      const ref=d[0];let idx=null;
      if(typeof ref==='number')idx=ref;
      else if(ref&&typeof ref==='object')idx=await pdfDoc.getPageIndex(ref);
      if(idx==null||idx<0)return null;
      let top=null;const kind=d[1]&&d[1].name;
      if(kind==='XYZ')top=(typeof d[3]==='number')?d[3]:null;
      else if(kind==='FitH'||kind==='FitBH')top=(typeof d[2]==='number')?d[2]:null;
      return{idx,top};
    }catch(e){console.warn('Đích mục lục lỗi:',e);return null;}
  }
  async function gotoOutline(item,btn){
    if(!pdfDoc)return;
    if(item.url){window.open(item.url,'_blank');return;}
    const r=await destToPage(item.dest);
    if(!r){$('annoMsg').textContent=T('Mục này không có đích đến hợp lệ trong file.');return;}
    const i=vpages.findIndex(v=>v.p===r.idx+1);
    if(i<0){alert(T('Trang của mục này không còn trong tài liệu (đã bị xoá).'));return;}
    const box=document.querySelector(`.vpage[data-idx="${i}"]`);
    if(!box)return;
    const pa=$('pageArea');
    let off=pa.scrollTop+box.getBoundingClientRect().top-pa.getBoundingClientRect().top-10;
    const vp=vpages[i];
    if(r.top!=null&&vp._w&&vp._h){
      const sc=box.offsetWidth/vp._w;
      off+=Math.max(0,(vp._h-r.top)*sc-14);
    }
    pa.scrollTop=off;
    document.querySelectorAll('.olLink.cur').forEach(x=>x.classList.remove('cur'));
    if(btn)btn.classList.add('cur');
  }
  function olNode(item,depth){
    const wrap=document.createElement('div');
    const row=document.createElement('div');row.className='olRow';
    const kids=(item.items&&item.items.length)?item.items:null;
    const tw=document.createElement('button');tw.className='olTw';
    tw.textContent=kids?(depth===0?'▾':'▸'):'';
    if(!kids)tw.style.visibility='hidden';
    const a=document.createElement('button');a.className='olLink';
    a.textContent=item.title||T('(không tên)');a.title=item.title||'';
    a.onclick=()=>gotoOutline(item,a);
    row.appendChild(tw);row.appendChild(a);wrap.appendChild(row);
    if(kids){
      const kb=document.createElement('div');kb.className='olKids'+(depth===0?'':' hid');
      kids.forEach(k=>kb.appendChild(olNode(k,depth+1)));
      wrap.appendChild(kb);
      tw.onclick=()=>{kb.classList.toggle('hid');tw.textContent=kb.classList.contains('hid')?'▸':'▾';};
    }
    return wrap;
  }
  function olFlat(items,out,path){
    items.forEach(it=>{
      out.push({it,path});
      if(it.items&&it.items.length)olFlat(it.items,out,(path?path+' › ':'')+(it.title||''));
    });
    return out;
  }
  function renderOutline(){
    const tree=$('olTree'),q=($('olFilter').value||'').trim().toLowerCase();
    tree.innerHTML='';
    if(!olData||!olData.length){
      tree.innerHTML='<div class="olMsg"><button class="sm primary" style="margin-bottom:9px" onclick="openOmBox()">'+T('✎ Tạo mục lục mới')+'</button><br>'+T('Tài liệu này không nhúng sẵn mục lục.')+'<br>'+T('Bạn vẫn có thể dùng Ctrl+F để tìm theo từ khoá, hoặc dùng bảng trang thu nhỏ để duyệt.').replace('Ctrl+F','<b>Ctrl+F</b>')+'</div>';
      return;
    }
    if(!q){olData.forEach(it=>tree.appendChild(olNode(it,0)));return;}
    const hits=olFlat(olData,[],'').filter(o=>(o.it.title||'').toLowerCase().includes(q));
    if(!hits.length){tree.innerHTML='<div class="olMsg">'+T('Không có mục nào khớp.')+'</div>';return;}
    hits.slice(0,400).forEach(o=>{
      const row=document.createElement('div');row.className='olRow';
      const a=document.createElement('button');a.className='olLink';
      a.innerHTML=esc(o.it.title||'')+(o.path?`<br><span style="font-size:10.5px;color:var(--muted)">${esc(o.path)}</span>`:'');
      a.onclick=()=>gotoOutline(o.it,a);
      row.appendChild(a);tree.appendChild(row);
    });
  }
  async function toggleOutline(force){
    const p=$('outlinePanel');
    const open=(force===undefined)?!p.classList.contains('open'):!!force;
    p.classList.toggle('open',open);
    $('thumbbar').style.display=open?'none':'';
    if(open)document.body.classList.remove('thumbson');
    $('btnOutline').classList.toggle('hot',open);
    if(open&&!olLoaded&&pdfDoc){
      olLoaded=true;
      $('olTree').innerHTML='<div class="olMsg">'+T('Đang đọc mục lục…')+'</div>';
      try{olData=await pdfDoc.getOutline();}catch(e){console.warn(e);olData=null;}
      renderOutline();
    }
    if(pdfDoc)rerenderPages();
  }
  $('btnOutline').onclick=()=>{if(pdfDoc)toggleOutline();};
  $('btnThumbs').onclick=()=>{
    document.body.classList.toggle('thumbson');
    $('btnThumbs').classList.toggle('hot',document.body.classList.contains('thumbson'));
  };
  /* ===== Cảm ứng: chụm hai ngón — phóng theo đúng khoảng cách ngón tay (CSS transform),
         thả tay dựng nét MỘT lần và ghim đúng vị trí ngón tay ban đầu (neo theo trang). ===== */
  (function(){
    const pa=$('pageArea');
    let g=null;
    const dist=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
    const mid=t=>[(t[0].clientX+t[1].clientX)/2,(t[0].clientY+t[1].clientY)/2];
    function begin(e){
      const t=[e.touches[0],e.touches[1]],m=mid(t),r=pa.getBoundingClientRect();
      const mx=m[0]-r.left,my=m[1]-r.top;
      const fx=pa.scrollLeft+mx,fy=pa.scrollTop+my;
      const keep=pa.clientHeight*3;
      const boxes=[];
      pa.querySelectorAll('.vpage').forEach(b=>{
        const top=b.offsetTop,bot=top+b.offsetHeight;
        if(bot<pa.scrollTop-keep||top>pa.scrollTop+pa.clientHeight+keep)return;
        b.style.transformOrigin=(fx-b.offsetLeft)+'px '+(fy-top)+'px';
        b.style.willChange='transform';
        boxes.push(b);
      });
      g={d:dist(t),z:vZoom,k:1,boxes,anc:zaCapture(fx,fy,mx,my)};
    }
    function commit(){
      if(!g)return;
      const {z,k,boxes,anc}=g;g=null;
      for(const b of boxes){b.style.transform='';b.style.transformOrigin='';b.style.willChange='';}
      const nz=Math.max(.3,Math.min(4,z*k));
      if(Math.abs(nz-z)<.004)return;
      vZoom=nz;rerenderPages();
      zaRun(anc,nz/z);
    }
    pa.addEventListener('touchstart',e=>{
      if(!pdfDoc)return;
      if(e.touches.length===2){if(g)commit();begin(e);}
      else if(g&&e.touches.length>2)commit();
    },{passive:true});
    pa.addEventListener('touchmove',e=>{
      if(!g)return;
      if(e.touches.length!==2){commit();return;}
      e.preventDefault();
      const raw=dist([e.touches[0],e.touches[1]])/(g.d||1);
      const k=Math.max(.3/g.z,Math.min(4/g.z,raw));
      g.k=k;
      const tr='scale('+k+')';
      for(const b of g.boxes)b.style.transform=tr;
    },{passive:false});
    ['touchend','touchcancel'].forEach(ev=>pa.addEventListener(ev,e=>{
      if(g&&e.touches.length<2)commit();
    },{passive:true}));
  })();
  $('olClose').onclick=()=>toggleOutline(false);
  $('olFilter').addEventListener('input',renderOutline);
  $('olFilter').addEventListener('keydown',e=>e.stopPropagation());

  $('btnComment').onclick=()=>{
    const cb=$('commentBar');
    if(pdfQuickEditActive){window.exitPdfEditMode();return;}
    cb.classList.add('open');window.setPdfQuickEditActive(true);
    positionCommentBar();
  };
  window.addEventListener('resize',()=>{if($('commentBar').classList.contains('open'))positionCommentBar();});
  /* ===== Pan: giữ chuột trái kéo rê trang ===== */
  let panDrag=null;
  $('pageArea').addEventListener('pointerdown',e=>{
    if(tool!=='pan'||e.button!==0)return;
    panDrag={x:e.clientX,y:e.clientY,l:$('pageArea').scrollLeft,t:$('pageArea').scrollTop};
    try{$('pageArea').setPointerCapture(e.pointerId);}catch(_){}
    document.body.classList.add('panning');
    e.preventDefault();
  });
  $('pageArea').addEventListener('pointermove',e=>{
    if(!panDrag)return;
    $('pageArea').scrollLeft=panDrag.l-(e.clientX-panDrag.x);
    $('pageArea').scrollTop=panDrag.t-(e.clientY-panDrag.y);
  });
  ['pointerup','pointercancel'].forEach(ev=>$('pageArea').addEventListener(ev,()=>{panDrag=null;document.body.classList.remove('panning');}));
  /* Chèn ảnh THẲNG vào trang đang xem: không qua trình sửa ảnh, không phải
     chạm chọn vị trí. Ảnh vào giữa trang, rộng ~45% khổ trang, và được chọn sẵn
     để kéo/đổi cỡ hoặc nhấn giữ để xoá nền ngay. */
  function pageBoxInView(){
    const pa=$('pageArea');
    const mid=pa.scrollTop+pa.clientHeight*0.4;
    let best=null,bd=Infinity;
    pa.querySelectorAll('.vpage').forEach(b=>{
      if(b.dataset.r!=='1')return;                 // trang chưa dựng xong thì bỏ qua
      const c=b.offsetTop+b.offsetHeight/2,d=Math.abs(c-mid);
      if(d<bd){bd=d;best=b;}
    });
    return best;
  }
  function insertImageNow(im,file){
    const box=pageBoxInView();
    if(!box)return false;
    const vp=vpages[+box.dataset.idx];
    if(!vp)return false;
    const sc=+box.dataset.scale||1;
    const pw=box.offsetWidth/sc, ph=box.offsetHeight/sc;      // khổ trang theo đơn vị trang
    const ratio=(im.naturalHeight||im.height||1)/(im.naturalWidth||im.width||1);
    let w=pw*0.45, h=w*ratio;
    if(h>ph*0.45){h=ph*0.45;w=h/ratio;}
    const a={t:'img',x:(pw-w)/2,y:(ph-h)/2,w,h,el:im,_srcFile:file||null};
    if(!vp.anns)vp.anns=[];
    vp.anns.push(a);
    pushUndo({vp,a});
    redrawOverlay(box);
    markDirty();
    pendImg=null;pendImgFile=null;
    setTool('cursor');
    try{selectImg(box,vp,a);}catch(_){}
    box.scrollIntoView({block:'nearest'});
    const msg=T('Đã chèn ảnh vào trang — kéo để di chuyển, kéo ô vuông để đổi cỡ, nhấn giữ để xoá nền.');
    $('annoMsg').textContent=msg;
    showNotice(msg,5000);
    return true;
  }
  window.insertImageNow=insertImageNow;

  $('annoImgInput').onchange=e=>{
    const f=e.target.files[0];e.target.value='';
    if(!f){pendImg=null;pendImgFile=null;setTool('cursor');return;}
    const im=new Image(),objUrl=URL.createObjectURL(f);
    im.onload=()=>{
      try{URL.revokeObjectURL(objUrl);}catch(_){}
      pendImg=im;pendImgFile=f;
      // Giữ File gốc trong RAM tới khi ảnh được đặt xong. Annotation sẽ giữ File này (không serialize)
      // để lần xoá nền đầu tiên decode trực tiếp từ ảnh gốc thay vì preview 1000/1600 px.
      const cb=$('commentBar');if(cb){cb.classList.remove('open');cb.classList.remove('advanced');}
      try{if(window.mobileCloseLayers)window.mobileCloseLayers();}catch(_){}
      if(pdfDoc&&insertImageNow(im,f))return;        // chèn thẳng, khỏi phải chạm chọn chỗ
      // Không xác định được trang đang xem -> quay về cách cũ: chạm để đặt
      $('annoMsg').textContent=T('Ảnh đã sẵn sàng — chạm hoặc kéo MỘT LẦN trên trang để đặt ảnh.');
      showNotice(T('Ảnh đã sẵn sàng — chạm hoặc kéo MỘT LẦN trên trang để đặt ảnh.'),6000);
    };
    im.onerror=()=>{try{URL.revokeObjectURL(objUrl);}catch(_){}pendImg=null;pendImgFile=null;setTool('cursor');alert(T('Không đọc được ảnh này. Hãy dùng PNG/JPG.'));};
    im.src=objUrl;
  };
  $('annoImgInput').addEventListener('cancel',()=>{pendImg=null;pendImgFile=null;setTool('cursor');});
  setTool('cursor');

  /* v3.36+: nhiều vùng tỷ lệ trên một trang. Vùng thêm sau nằm trên (ưu tiên khi chồng nhau); ngoài mọi vùng → tỷ lệ của trang. */
  let easyZonePending=null;
  function easyScaleAt(vp,x,y){
    if(!vp)return null;const Z=vp.scaleZones;
    if(Z)for(let i=Z.length-1;i>=0;i--){const z=Z[i];if(x>=z.x1&&x<=z.x2&&y>=z.y1&&y<=z.y2)return z.mm;}
    return vp.scaleMM;
  }
  function drawScaleZones(ctx,vp,k,temp){
    const show=tool==='calib'||tool==='dist'||tool==='area'||tool==='szone';
    const list=show?(vp.scaleZones||[]).slice():[];
    if(temp&&temp.t==='szone')list.push({x1:Math.min(temp.x1,temp.x2),y1:Math.min(temp.y1,temp.y2),x2:Math.max(temp.x1,temp.x2),y2:Math.max(temp.y1,temp.y2),_t:1});
    if(!list.length)return;
    ctx.save();ctx.setLineDash([6,4]);ctx.lineWidth=1.5;ctx.font='600 '+Math.round(11*Math.max(1,k/2))+'px sans-serif';
    for(const z of list){
      ctx.strokeStyle=z._t?'#e8590c':'#7048e8';ctx.strokeRect(z.x1*k,z.y1*k,(z.x2-z.x1)*k,(z.y2-z.y1)*k);
      if(!z._t){const t='1 pt = '+z.mm.toFixed(3)+' mm';ctx.fillStyle='rgba(255,255,255,.85)';const w=ctx.measureText(t).width;ctx.fillRect(z.x1*k+2,z.y1*k+2,w+8,16*Math.max(1,k/2));ctx.fillStyle='#5f3dc4';ctx.fillText(t,z.x1*k+6,z.y1*k+13*Math.max(1,k/2));}
    }
    ctx.restore();
  }
  function fmtLen(pts,mmPer){
    if(!mmPer)return Math.round(pts)+' pt ('+T('chưa hiệu chuẩn')+')';
    const mm=pts*mmPer;
    return mm>=10000?(mm/1000).toFixed(2)+' m':(mm>=1000?(mm/1000).toFixed(3)+' m':Math.round(mm)+' mm');
  }
  function fmtArea(pts2,mmPer){
    if(!mmPer)return Math.round(pts2)+' pt² ('+T('chưa hiệu chuẩn')+')';   /* v3.36: trước đây diện tích không có nhãn */
    const m2=pts2*mmPer*mmPer/1e6;
    return m2>=0.01?m2.toFixed(3)+' m²':(m2*1e4).toFixed(1)+' cm²';
  }
  function drawLabel(ctx,x,y,text,color,scale){
    ctx.save();
    const fs=11.5*scale;ctx.font='bold '+fs+'px "Segoe UI",sans-serif';
    const w=ctx.measureText(text).width+10*scale,h=fs*1.6;
    ctx.fillStyle='rgba(255,255,255,.9)';ctx.strokeStyle=color;ctx.lineWidth=scale;
    ctx.fillRect(x-w/2,y-h/2,w,h);ctx.strokeRect(x-w/2,y-h/2,w,h);
    ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillText(text,x,y);
    ctx.restore();
  }
  function drawRevisionCloudPath(ctx,x,y,w,h,scale){
    // v2.70: scallop thích ứng kích thước, liền góc và ổn định ở khung nhỏ/lớn.
    const X=x*scale,Y=y*scale,W=w*scale,H=h*scale;
    const target=Math.max(12*scale,Math.min(24*scale,Math.min(Math.max(W,1),Math.max(H,1))/4));
    const edge=(x1,y1,x2,y2,nx,ny)=>{
      const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy);if(L<.5)return;
      const n=Math.max(1,Math.min(120,Math.round(L/target)));   // v2.71: cạnh dài không còn bị kéo dãn sò
      const st=L/n,ux=dx/L,uy=dy/L;
      const bump=Math.max(3.5*scale,Math.min(10*scale,st*.38));
      for(let i=0;i<n;i++){
        const ax=x1+ux*st*i,ay=y1+uy*st*i;
        const bx=x1+ux*st*(i+1),by=y1+uy*st*(i+1);
        const mx=(ax+bx)/2+nx*bump,my=(ay+by)/2+ny*bump;
        ctx.quadraticCurveTo(mx,my,bx,by);
      }
    };
    ctx.beginPath();ctx.moveTo(X,Y);
    edge(X,Y,X+W,Y,0,-1);
    edge(X+W,Y,X+W,Y+H,1,0);
    edge(X+W,Y+H,X,Y+H,0,1);
    edge(X,Y+H,X,Y,-1,0);
    ctx.closePath();
  }
  function drawAnns(ctx,anns,scale,temp,vpRef){
    const all0=temp?anns.concat([temp]):anns;
    const isWO=a=>a.t==='wo'||a.t==='wob';
    const all=[...all0.filter(isWO),...all0.filter(a=>!isWO(a))];
    for(const a of all){
      if(a.t==='note')continue;
      ctx.save();
      if(a.t==='pen'){
        ctx.strokeStyle=a.c;ctx.lineWidth=a.w*scale;ctx.lineJoin=ctx.lineCap='round';
        ctx.beginPath();a.pts.forEach((p,i)=>i?ctx.lineTo(p[0]*scale,p[1]*scale):ctx.moveTo(p[0]*scale,p[1]*scale));ctx.stroke();
      }else if(a.t==='line'||a.t==='arrow'){
        ctx.strokeStyle=a.c;ctx.lineWidth=a.w*scale;ctx.lineCap='round';
        ctx.beginPath();ctx.moveTo(a.x1*scale,a.y1*scale);ctx.lineTo(a.x2*scale,a.y2*scale);ctx.stroke();
        if(a.t==='arrow'){
          const ang=Math.atan2(a.y2-a.y1,a.x2-a.x1),L=(10+3*a.w)*scale;
          ctx.beginPath();
          ctx.moveTo(a.x2*scale,a.y2*scale);
          ctx.lineTo(a.x2*scale-L*Math.cos(ang-Math.PI/7),a.y2*scale-L*Math.sin(ang-Math.PI/7));
          ctx.moveTo(a.x2*scale,a.y2*scale);
          ctx.lineTo(a.x2*scale-L*Math.cos(ang+Math.PI/7),a.y2*scale-L*Math.sin(ang+Math.PI/7));
          ctx.stroke();
        }
      }else if(a.t==='rect'||a.t==='ellipse'||a.t==='hl'){
        const x=Math.min(a.x1,a.x2)*scale,y=Math.min(a.y1,a.y2)*scale,w=Math.abs(a.x2-a.x1)*scale,h=Math.abs(a.y2-a.y1)*scale;
        if(a.t==='hl'){ctx.globalAlpha=.35;ctx.fillStyle=a.c;ctx.fillRect(x,y,w,h);
          if(a.note&&a.note.trim()){ctx.globalAlpha=1;ctx.fillStyle='#e8a400';ctx.beginPath();ctx.arc(x+w,y,4.5*scale,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#7a5600';ctx.lineWidth=Math.max(.6,scale);ctx.stroke();}}
        else{ctx.strokeStyle=a.c;ctx.lineWidth=a.w*scale;
          if(a.t==='rect')ctx.strokeRect(x,y,w,h);
          else{ctx.beginPath();ctx.ellipse(x+w/2,y+h/2,w/2,h/2,0,0,Math.PI*2);ctx.stroke();}}
      }else if(a.t==='wo'){
        const x=Math.min(a.x1,a.x2)*scale,y=Math.min(a.y1,a.y2)*scale,w=Math.abs(a.x2-a.x1)*scale,h=Math.abs(a.y2-a.y1)*scale;
        ctx.fillStyle=a.c||'#fff';ctx.fillRect(x,y,w,h);
      }else if(a.t==='wob'){
        ctx.strokeStyle=a.c||'#fff';ctx.lineWidth=a.w*scale;ctx.lineJoin=ctx.lineCap='round';
        ctx.beginPath();a.pts.forEach((p,i)=>i?ctx.lineTo(p[0]*scale,p[1]*scale):ctx.moveTo(p[0]*scale,p[1]*scale));ctx.stroke();
      }else if(a.t==='cloud'){
        const x=Math.min(a.x1,a.x2),y=Math.min(a.y1,a.y2),w=Math.abs(a.x2-a.x1),h=Math.abs(a.y2-a.y1);
        ctx.strokeStyle=a.c||'#e63329';ctx.lineWidth=Math.max(1.8,a.w||2.2)*scale;ctx.lineJoin=ctx.lineCap='round';
        drawRevisionCloudPath(ctx,x,y,w,h,scale);ctx.stroke();
      }else if(a.t==='meas'){
        ctx.strokeStyle=a.c;ctx.lineWidth=Math.max(1.2,a.w)*scale;ctx.lineCap='butt';
        ctx.beginPath();ctx.moveTo(a.x1*scale,a.y1*scale);ctx.lineTo(a.x2*scale,a.y2*scale);
        const ang=Math.atan2(a.y2-a.y1,a.x2-a.x1),tk=7*scale;
        for(const[px,py]of[[a.x1,a.y1],[a.x2,a.y2]]){
          ctx.moveTo(px*scale-Math.sin(ang)*tk,py*scale+Math.cos(ang)*tk);
          ctx.lineTo(px*scale+Math.sin(ang)*tk,py*scale-Math.cos(ang)*tk);
        }
        ctx.stroke();
        const len=Math.hypot(a.x2-a.x1,a.y2-a.y1);
        drawLabel(ctx,(a.x1+a.x2)/2*scale,(a.y1+a.y2)/2*scale,fmtLen(len,easyScaleAt(vpRef,(a.x1+a.x2)/2,(a.y1+a.y2)/2))+(easyScaleAt(vpRef,a.x1,a.y1)!==easyScaleAt(vpRef,a.x2,a.y2)?' ⚠':''),a.c,scale);   /* v3.36+: tỷ lệ theo vùng; ⚠ = hai đầu ở hai vùng khác tỷ lệ */
      }else if(a.t==='area'){
        if(a.pts.length>=2){
          ctx.strokeStyle=a.c;ctx.lineWidth=Math.max(1.2,a.w)*scale;ctx.lineJoin='round';
          ctx.beginPath();a.pts.forEach((p,i)=>i?ctx.lineTo(p[0]*scale,p[1]*scale):ctx.moveTo(p[0]*scale,p[1]*scale));
          if(!a._open){ctx.closePath();ctx.globalAlpha=.13;ctx.fillStyle=a.c;ctx.fill();ctx.globalAlpha=1;}
          ctx.stroke();
          if(!a._open&&a.pts.length>=3){
            let s2=0,cx=0,cy=0;
            for(let i=0;i<a.pts.length;i++){const[x1,y1]=a.pts[i],[x2,y2]=a.pts[(i+1)%a.pts.length];s2+=x1*y2-x2*y1;cx+=x1;cy+=y1;}
            drawLabel(ctx,cx/a.pts.length*scale,cy/a.pts.length*scale,fmtArea(Math.abs(s2)/2,easyScaleAt(vpRef,cx/a.pts.length,cy/a.pts.length)),a.c,scale);
          }
        }
      }else if(a.t==='stamp'){
        const fs=(a.fs||15)*scale;
        ctx.font='bold '+fs+'px "Segoe UI",sans-serif';
        const tw=ctx.measureText(a.text).width;
        ctx.font=(fs*.62)+'px "Segoe UI",sans-serif';
        const dw=a.date?ctx.measureText(a.date).width:0;
        const w=Math.max(tw,dw)+fs*1.2, h=fs*(a.date?2.35:1.7);
        const x=a.x*scale,y=a.y*scale;
        ctx.globalAlpha=.92;
        ctx.fillStyle='rgba(255,255,255,.78)';
        ctx.strokeStyle=a.c;ctx.lineWidth=Math.max(1.6,2)*scale;
        if(ctx.roundRect){ctx.beginPath();ctx.roundRect(x,y,w,h,4*scale);ctx.fill();ctx.stroke();}
        else{ctx.fillRect(x,y,w,h);ctx.strokeRect(x,y,w,h);}
        ctx.fillStyle=a.c;ctx.textAlign='center';ctx.textBaseline='middle';
        ctx.font='bold '+fs+'px "Segoe UI",sans-serif';
        ctx.fillText(a.text,x+w/2,y+(a.date?h*.36:h*.52));
        if(a.date){ctx.font=(fs*.62)+'px "Segoe UI",sans-serif';ctx.fillText(a.date,x+w/2,y+h*.74);}
      }else if(a.t==='redact'){
        const x=Math.min(a.x1,a.x2)*scale,y=Math.min(a.y1,a.y2)*scale,w=Math.abs(a.x2-a.x1)*scale,h=Math.abs(a.y2-a.y1)*scale;
        ctx.fillStyle='#000';ctx.fillRect(x,y,w,h);
      }else if(a.t==='text'){
        ctx.fillStyle=a.c;ctx.font=(a.fs*scale)+'px "Segoe UI",sans-serif';ctx.textBaseline='top';
        String(a.text).split('\n').forEach((ln,i)=>ctx.fillText(ln,a.x*scale,(a.y+i*a.fs*1.25)*scale));
      }else if(a.t==='img'&&a.el){
        try{
          if(a.rot){
            const cx=(a.x+a.w/2)*scale,cy=(a.y+a.h/2)*scale;
            ctx.save();ctx.translate(cx,cy);ctx.rotate(a.rot*Math.PI/180);
            ctx.drawImage(a.el,-a.w*scale/2,-a.h*scale/2,a.w*scale,a.h*scale);
            ctx.restore();
          }else ctx.drawImage(a.el,a.x*scale,a.y*scale,a.w*scale,a.h*scale);
        }catch(_){}
      }
      ctx.restore();
    }
  }
  function drawNoteIcon(ctx,x,y,scale){
    const s=20*scale;ctx.save();
    ctx.fillStyle='#ffd34d';ctx.strokeStyle='#a97b0a';ctx.lineWidth=Math.max(1,scale);
    ctx.beginPath();
    ctx.moveTo(x*scale,y*scale);ctx.lineTo(x*scale+s,y*scale);ctx.lineTo(x*scale+s,y*scale+s*.68);
    ctx.lineTo(x*scale+s*.68,y*scale+s);ctx.lineTo(x*scale,y*scale+s);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.moveTo(x*scale+s*.68,y*scale+s);ctx.lineTo(x*scale+s*.68,y*scale+s*.68);ctx.lineTo(x*scale+s,y*scale+s*.68);ctx.stroke();
    ctx.restore();
  }

  function redrawOverlay(box,temp){
    const vp=vpages[+box.dataset.idx];if(!vp)return;
    const ov=box.querySelector('canvas.anno');if(!ov)return;
    const k=(+box.dataset.scale)*(+box.dataset.odpr||+box.dataset.dpr||1);
    const ctx=ov.getContext('2d');ctx.clearRect(0,0,ov.width,ov.height);
    drawAnns(ctx,vp.anns||[],k,temp,vp);
    if(imgSel&&imgSel.box===box&&vp.anns&&vp.anns.includes(imgSel.ann))drawImgHandles(ctx,imgSel.ann,k);
    if(cloudSel&&cloudSel.box===box&&vp.anns&&vp.anns.includes(cloudSel.ann))drawCloudHandles(ctx,cloudSel.ann,k);
    drawScaleZones(ctx,vp,k,temp);
    drawSearchRects(ctx,vp,k);
    drawFinish(ctx,k,ov.width/k,ov.height/k,(+box.dataset.idx)+1,vpages.length);
  }
  function renderNotes(box){
    const vp=vpages[+box.dataset.idx];if(!vp)return;
    box.querySelectorAll('.noteic').forEach(n=>n.remove());
    const s=+box.dataset.scale;
    (vp.anns||[]).forEach(a=>{
      if(a.t!=='note')return;
      const d=document.createElement('div');d.className='noteic';d.title=a.text;d.textContent='📌';
      d.style.touchAction='none';
      let dragN=null,moved=false;
      d.addEventListener('pointerdown',ev=>{
        if(tool!=='cursor')return;
        ev.preventDefault();ev.stopPropagation();
        const s2=+box.dataset.scale;
        dragN={ox:ev.clientX,oy:ev.clientY,x0:a.x,y0:a.y,s:s2,before:snapshotAnnState(a)};moved=false;
        try{d.setPointerCapture(ev.pointerId);}catch(_){ /* một số WebView không cho capture nếu pointer đã đổi trạng thái */ }
      });
      d.addEventListener('pointermove',ev=>{
        if(!dragN)return;
        const dx=(ev.clientX-dragN.ox)/dragN.s,dy=(ev.clientY-dragN.oy)/dragN.s;
        if(Math.abs(ev.clientX-dragN.ox)+Math.abs(ev.clientY-dragN.oy)>4)moved=true;
        a.x=dragN.x0+dx;a.y=dragN.y0+dy;
        d.style.left=(a.x*dragN.s)+'px';d.style.top=(a.y*dragN.s)+'px';
      });
      d.addEventListener('pointerup',()=>{
        if(!dragN)return;const dn=dragN;dragN=null;
        if(moved){pushAnnStateUndo(vp,a,dn.before,'move-note');markDirty();}
      });
      d.style.left=(a.x*s)+'px';d.style.top=(a.y*s)+'px';
      const editNote=()=>openPdfNoteComposer({mode:'edit',box,vp,ann:a});
      d.addEventListener('dblclick',ev=>{ev.stopPropagation();editNote();});
      // Trên điện thoại không có thao tác double-click/context-menu ổn định: chạm ghim để sửa.
      d.addEventListener('click',ev=>{
        if(!matchMedia('(max-width:1024px)').matches||tool!=='cursor'||moved)return;
        ev.preventDefault();ev.stopPropagation();editNote();
      });
      d.addEventListener('contextmenu',ev=>{
        ev.preventDefault();ev.stopPropagation();
        if(confirm(T('Xóa ghi chú này?'))){const i=vp.anns.indexOf(a);if(i>=0){pushUndo({op:'erase',vp,a,i});vp.anns.splice(i,1);}renderNotes(box);markDirty();}
      });
      box.appendChild(d);
    });
  }

  function openTextEditor(box,vp,x,y){
    const s=+box.dataset.scale,fs=annoFont(),mobile=MOBILE_ENV();
    /* Chỉ cho tồn tại một ô nhập chữ. Nếu người dùng chạm vị trí khác khi ô cũ
       còn mở thì giữ ô cũ, tránh tạo nhiều textarea và làm bàn phím WebView rối. */
    const old=box.querySelector('.txtedit');
    if(old){try{old.focus({preventScroll:true});}catch(_){old.focus();}return;}

    const ta=document.createElement('textarea');ta.className='txtedit';
    ta.style.left=(x*s)+'px';ta.style.top=(y*s)+'px';
    ta.style.maxWidth=Math.max(150,box.clientWidth-x*s-8)+'px';
    // >=16px trên mobile để WebView không tự zoom trang khi bàn phím mở.
    ta.style.fontSize=(mobile?Math.max(16,fs*s):fs*s)+'px';ta.style.color=annoColor();
    ta.placeholder=T('Nhập chữ…');ta.setAttribute('enterkeyhint','done');
    ta.setAttribute('inputmode','text');ta.setAttribute('autocapitalize','sentences');
    ta.setAttribute('autocomplete','off');ta.setAttribute('spellcheck','true');
    box.appendChild(ta);

    let actions=null,done=false;
    const cleanup=()=>{try{ta.remove();}catch(_){}try{actions&&actions.remove();}catch(_){}};
    const cancelEdit=()=>{if(done)return;done=true;cleanup();};
    const commit=()=>{
      if(done)return;
      const t=ta.value.replace(/\s+$/,'');
      if(!t){cancelEdit();return;}
      done=true;cleanup();
      vp.anns=vp.anns||[];
      const a={t:'text',x,y,text:t,c:annoColor(),fs};
      vp.anns.push(a);pushUndo({vp,a});
      redrawOverlay(box);markDirty();
      try{showNotice(T('Đã thêm chữ vào PDF.'),1500);}catch(_){ }
    };

    if(mobile){
      actions=document.createElement('div');actions.className='txteditActions';
      const ok=document.createElement('button');ok.type='button';ok.className='primary';ok.textContent='✓ '+T('Xong');
      const cancel=document.createElement('button');cancel.type='button';cancel.textContent='✕';
      actions.appendChild(ok);actions.appendChild(cancel);box.appendChild(actions);
      const py=Math.min(box.clientHeight-40,Math.max(4,y*s+48));
      actions.style.left=Math.min(Math.max(4,x*s),Math.max(4,box.clientWidth-112))+'px';actions.style.top=py+'px';
      /* pointerdown phải chặn propagation để không bị canvas/pageArea hiểu là một gesture mới. */
      actions.addEventListener('pointerdown',e=>e.stopPropagation());
      ok.onclick=e=>{e.preventDefault();e.stopPropagation();commit();};
      cancel.onclick=e=>{e.preventDefault();e.stopPropagation();cancelEdit();};
    }

    ta.addEventListener('pointerdown',e=>e.stopPropagation());
    ta.addEventListener('click',e=>e.stopPropagation());
    ta.addEventListener('blur',()=>{if(!mobile)commit();});
    ta.addEventListener('keydown',e=>{
      e.stopPropagation();
      if(e.key==='Escape')cancelEdit();
      else if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();commit();}
      else if(mobile&&e.key==='Enter'&&!e.shiftKey){e.preventDefault();commit();}
    });

    /* QUAN TRỌNG: focus đồng bộ ngay trong pointerup/click của người dùng.
       Android WebView thường không mở bàn phím nếu focus bị dời sang setTimeout. */
    try{ta.focus({preventScroll:true});}catch(_){try{ta.focus();}catch(__){}}
    try{ta.setSelectionRange(0,0);}catch(_){ }
    requestAnimationFrame(()=>{if(!done&&document.activeElement!==ta){try{ta.focus({preventScroll:true});}catch(_){}}});
  }

  /* ===================== REVISION CLOUD — chọn / di chuyển / đổi cỡ ===================== */
  let cloudSel=null,cloudDrag=null;
  const CLOUD_HR=7;
  function cloudBounds(a){const x=Math.min(a.x1,a.x2),y=Math.min(a.y1,a.y2),w=Math.abs(a.x2-a.x1),h=Math.abs(a.y2-a.y1);return{x,y,w,h};}
  function normalizeCloud(a){const b=cloudBounds(a);a.x1=b.x;a.y1=b.y;a.x2=b.x+b.w;a.y2=b.y+b.h;return a;}
  function cloudHandles(a){const b=cloudBounds(a);return{nw:[b.x,b.y],ne:[b.x+b.w,b.y],se:[b.x+b.w,b.y+b.h],sw:[b.x,b.y+b.h]};}
  function drawCloudHandles(ctx,a,scale){
    const b=cloudBounds(a),H=cloudHandles(a),r=CLOUD_HR*scale;
    ctx.save();ctx.strokeStyle='#1f6feb';ctx.lineWidth=1.4;ctx.setLineDash([5,3]);ctx.strokeRect(b.x*scale,b.y*scale,b.w*scale,b.h*scale);ctx.setLineDash([]);
    Object.values(H).forEach(p=>{ctx.beginPath();ctx.rect(p[0]*scale-r,p[1]*scale-r,r*2,r*2);ctx.fillStyle='#fff';ctx.fill();ctx.strokeStyle='#1f6feb';ctx.stroke();});ctx.restore();
  }
  function selectCloud(box,vp,a){
    const prev=cloudSel&&cloudSel.box;cloudSel=a?{box,vp,ann:a}:null;
    if(a&&typeof clearImgSel==='function')clearImgSel();
    if(prev&&prev!==box)redrawOverlay(prev);if(box)redrawOverlay(box);
  }
  function clearCloudSel(){if(cloudSel){const b=cloudSel.box;cloudSel=null;redrawOverlay(b);}}
  /* v2.71: cloud rỗng ruột -> chỉ bắt ở DẢI VIỀN (và 4 tay nắm khi đang chọn).
     Trước đây cả khung là vùng kéo: khoanh 1 chi tiết trên A1 là khoá luôn ~14% mặt
     bản vẽ, không bôi/copy được chữ bên trong và rất dễ kéo lệch cloud khi định cuộn. */
  const CLOUD_EDGE=11;
  function cloudHitTest(vp,px,py){
    const anns=vp.anns||[];
    for(let i=anns.length-1;i>=0;i--){const a=anns[i];if(a.t!=='cloud')continue;const b=cloudBounds(a);
      const sel=!!(cloudSel&&cloudSel.ann===a);
      if(sel){for(const[k,p]of Object.entries(cloudHandles(a)))if(Math.abs(px-p[0])<=CLOUD_HR+3&&Math.abs(py-p[1])<=CLOUD_HR+3)return{ann:a,part:k};}
      const e=CLOUD_EDGE;
      if(px<b.x-e||px>b.x+b.w+e||py<b.y-e||py>b.y+b.h+e)continue;
      if(sel)return{ann:a,part:'body'};                 // đã chọn: kéo được từ bên trong
      const inner=(px>b.x+e&&px<b.x+b.w-e&&py>b.y+e&&py<b.y+b.h-e);
      if(!inner)return{ann:a,part:'body'};              // chưa chọn: chỉ dải viền
    }return null;
  }

  /* ===================== THAO TÁC ẢNH TRÊN TRANG =====================
     Chọn → kéo di chuyển, 8 tay nắm đổi kích thước, tay xoay, chuột phải để xoá nền. */
  let imgSel=null,imgDrag=null;
  let HR=5.5;                              // bán kính tay nắm (đơn vị trang)
  function imgHandles(a){
    const x=a.x,y=a.y,w=a.w,h=a.h;
    return{
      nw:[x,y],       n:[x+w/2,y],     ne:[x+w,y],
      w:[x,y+h/2],                     e:[x+w,y+h/2],
      sw:[x,y+h],     s:[x+w/2,y+h],   se:[x+w,y+h],
      rot:[x+w/2,y-26]
    };
  }
  function rotPt(px,py,cx,cy,deg){
    const r=deg*Math.PI/180,c=Math.cos(r),s=Math.sin(r),dx=px-cx,dy=py-cy;
    return[cx+dx*c-dy*s,cy+dx*s+dy*c];
  }
  function toLocal(a,px,py){                 // đưa điểm về hệ toạ độ chưa xoay của ảnh
    if(!a.rot)return[px,py];
    return rotPt(px,py,a.x+a.w/2,a.y+a.h/2,-a.rot);
  }
  function drawImgHandles(ctx,a,scale){
    const H=imgHandles(a),cx=(a.x+a.w/2)*scale,cy=(a.y+a.h/2)*scale;
    ctx.save();
    if(a.rot){ctx.translate(cx,cy);ctx.rotate(a.rot*Math.PI/180);ctx.translate(-cx,-cy);}
    ctx.strokeStyle='#1f6feb';ctx.lineWidth=1.4;ctx.setLineDash([5,3]);
    ctx.strokeRect(a.x*scale,a.y*scale,a.w*scale,a.h*scale);
    ctx.setLineDash([]);
    ctx.beginPath();ctx.moveTo(H.n[0]*scale,H.n[1]*scale);ctx.lineTo(H.rot[0]*scale,H.rot[1]*scale);ctx.stroke();
    Object.keys(H).forEach(k=>{
      const p=H[k],r=(k==='rot'?HR+1:HR)*scale;
      ctx.beginPath();
      if(k==='rot')ctx.arc(p[0]*scale,p[1]*scale,r,0,Math.PI*2);
      else ctx.rect(p[0]*scale-r,p[1]*scale-r,r*2,r*2);
      ctx.fillStyle=(k==='rot')?'#e8a400':'#fff';ctx.fill();
      ctx.strokeStyle='#1f6feb';ctx.lineWidth=1.4;ctx.stroke();
    });
    ctx.restore();
  }
  function imgHitTest(vp,px,py){             // trả về {ann, part} hoặc null
    const anns=vp.anns||[];
    for(let i=anns.length-1;i>=0;i--){
      const a=anns[i];if(a.t!=='img')continue;
      const[lx,ly]=toLocal(a,px,py);
      if(imgSel&&imgSel.ann===a){
        const H=imgHandles(a);
        for(const k of Object.keys(H)){
          const p=H[k],r=(k==='rot'?HR+3:HR+2.5)*(matchMedia('(pointer:coarse)').matches?1.8:1);
          if(Math.abs(lx-p[0])<=r&&Math.abs(ly-p[1])<=r)return{ann:a,part:k};
        }
      }
      if(lx>=a.x&&lx<=a.x+a.w&&ly>=a.y&&ly<=a.y+a.h)return{ann:a,part:'body'};
    }
    return null;
  }
  function selectImg(box,vp,a){
    const prev=imgSel&&imgSel.box;
    imgSel=a?{box,vp,ann:a}:null;
    try{document.querySelectorAll('.vpage.epImgSel').forEach(b=>b.classList.remove('epImgSel'));if(a&&box){box.classList.add('epImgSel');HR=Math.max(5.5,(matchMedia('(pointer:coarse)').matches?9:5)/(+box.dataset.scale||1));}}catch(_){}   /* v3.27: khoá cuộn trang đang chọn ảnh, tay nắm to hơn trên màn hình cảm ứng */
    try{document.querySelectorAll('.vpage.epImgSel').forEach(b=>b.classList.remove('epImgSel'));if(a&&box){box.classList.add('epImgSel');HR=Math.max(5.5,(matchMedia('(pointer:coarse)').matches?9:5)/(+box.dataset.scale||1));}}catch(_){}   /* v3.27: khoá cuộn trang đang chọn ảnh, tay nắm to hơn trên màn hình cảm ứng */
    try{document.querySelectorAll('.vpage.epImgSel').forEach(b=>b.classList.remove('epImgSel'));if(a&&box){box.classList.add('epImgSel');HR=Math.max(5.5,(matchMedia('(pointer:coarse)').matches?9:5)/(+box.dataset.scale||1));}}catch(_){}   /* v3.27: khoá cuộn trang đang chọn ảnh, tay nắm to hơn trên màn hình cảm ứng */
    try{document.querySelectorAll('.vpage.epImgSel').forEach(b=>b.classList.remove('epImgSel'));if(a&&box){box.classList.add('epImgSel');HR=Math.max(5.5,(matchMedia('(pointer:coarse)').matches?9:5)/(+box.dataset.scale||1));}}catch(_){}   /* v3.27: khoá cuộn trang đang chọn ảnh, tay nắm to hơn trên màn hình cảm ứng */
    if(prev&&prev!==box)redrawOverlay(prev);
    if(box)redrawOverlay(box);
  }
  function clearImgSel(){if(imgSel){const b=imgSel.box;imgSel=null;try{b&&b.classList.remove('epImgSel');}catch(_){}redrawOverlay(b);}}
  function pageXY(box,ev){
    const r=box.getBoundingClientRect(),s=+box.dataset.scale;
    return[(ev.clientX-r.left)/s,(ev.clientY-r.top)/s];
  }
  $('pageArea').addEventListener('pointerdown',ev=>{
    if(tool!=='cursor'||ev.button!==0)return;
    const box=ev.target&&ev.target.closest?ev.target.closest('.vpage'):null;
    if(!box||box.dataset.r!=='1'){clearImgSel();clearCloudSel();return;}
    const vp=vpages[+box.dataset.idx];if(!vp)return;
    const[px,py]=pageXY(box,ev);
    // Ưu tiên tay nắm Cloud đang chọn, sau đó ảnh, rồi Cloud chưa chọn.
    let ch=cloudHitTest(vp,px,py);
    if(ch&&cloudSel&&cloudSel.ann===ch.ann&&ch.part!=='body'){
      ev.preventDefault();ev.stopPropagation();selectCloud(box,vp,ch.ann);const a=ch.ann,b=cloudBounds(a);
      cloudDrag={box,vp,a,part:ch.part,px,py,ox:b.x,oy:b.y,ow:b.w,oh:b.h,moved:false,before:snapshotAnnState(a)};
      try{$('pageArea').setPointerCapture(ev.pointerId);}catch(_){}return;
    }
    const hit=imgHitTest(vp,px,py);
    if(hit){
      clearCloudSel();ev.preventDefault();ev.stopPropagation();
      if(!imgSel||imgSel.ann!==hit.ann)selectImg(box,vp,hit.ann);
      const a=hit.ann;
      imgDrag={box,vp,a,part:hit.part,px,py,ox:a.x,oy:a.y,ow:a.w,oh:a.h,orot:a.rot||0,moved:false,before:snapshotAnnState(a),
               a0:Math.atan2(py-(a.y+a.h/2),px-(a.x+a.w/2))*180/Math.PI};
      try{$('pageArea').setPointerCapture(ev.pointerId);}catch(_){}return;
    }
    ch=cloudHitTest(vp,px,py);
    if(ch){
      clearImgSel();ev.preventDefault();ev.stopPropagation();selectCloud(box,vp,ch.ann);const a=ch.ann,b=cloudBounds(a);
      cloudDrag={box,vp,a,part:ch.part,px,py,ox:b.x,oy:b.y,ow:b.w,oh:b.h,moved:false,before:snapshotAnnState(a)};
      try{$('pageArea').setPointerCapture(ev.pointerId);}catch(_){}return;
    }
    clearImgSel();clearCloudSel();
  },true);
  $('pageArea').addEventListener('pointermove',ev=>{
    if(cloudDrag){
      const d=cloudDrag,[px,py]=pageXY(d.box,ev),a=d.a; if(Math.hypot(px-d.px,py-d.py)>1.2)d.moved=true;
      /* v2.71: chặn trong biên trang. Kéo lố ra ngoài mép thì annRasterBounds cắt cụt
         hoặc trả null -> cloud biến mất khi Lưu mà người dùng không biết. */
      const PW=d.vp&&d.vp._w>0?d.vp._w:0, PH=d.vp&&d.vp._h>0?d.vp._h:0;
      const cx=PW?Math.max(0,Math.min(PW,px)):px, cy=PH?Math.max(0,Math.min(PH,py)):py;
      if(d.part==='body'){
        let nx=d.ox+(px-d.px),ny=d.oy+(py-d.py);
        if(PW)nx=Math.max(0,Math.min(Math.max(0,PW-d.ow),nx));
        if(PH)ny=Math.max(0,Math.min(Math.max(0,PH-d.oh),ny));
        a.x1=nx;a.y1=ny;a.x2=nx+d.ow;a.y2=ny+d.oh;
      }
      else{
        let x1=d.ox,y1=d.oy,x2=d.ox+d.ow,y2=d.oy+d.oh;
        if(d.part==='nw'){x1=cx;y1=cy;}else if(d.part==='ne'){x2=cx;y1=cy;}else if(d.part==='se'){x2=cx;y2=cy;}else if(d.part==='sw'){x1=cx;y2=cy;}
        if(Math.abs(x2-x1)>=12&&Math.abs(y2-y1)>=12){a.x1=x1;a.y1=y1;a.x2=x2;a.y2=y2;normalizeCloud(a);}
      }
      redrawOverlay(d.box);return;
    }
    if(!imgDrag)return;
    const{box,a,part,ox,oy,ow,oh}=imgDrag;
    const[px,py]=pageXY(box,ev);
    if(Math.hypot(px-imgDrag.px,py-imgDrag.py)>1.5)imgDrag.moved=true;
    if(part==='body'){
      a.x=ox+(px-imgDrag.px);a.y=oy+(py-imgDrag.py);
    }else if(part==='rot'){
      const cx=ox+ow/2,cy=oy+oh/2;
      let ang=Math.atan2(py-cy,px-cx)*180/Math.PI-imgDrag.a0+imgDrag.orot;
      if(ev.shiftKey)ang=Math.round(ang/15)*15;
      a.rot=((ang%360)+360)%360;
    }else{
      const[lx,ly]=toLocal(a,px,py);
      let nx=ox,ny=oy,nw=ow,nh=oh;
      if(part.includes('e'))nw=lx-ox;
      if(part.includes('s'))nh=ly-oy;
      if(part.includes('w')){nw=ox+ow-lx;nx=lx;}
      if(part.includes('n')){nh=oy+oh-ly;ny=ly;}
      const corner=(part.length===2);
      if(corner&&!ev.altKey&&ow>0&&oh>0){        // góc: giữ đúng tỉ lệ (Alt để tự do)
        const ar=ow/oh,byW=Math.abs(nw/ow)>Math.abs(nh/oh);
        if(byW)nh=nw/ar;else nw=nh*ar;
        if(part.includes('w'))nx=ox+ow-nw;
        if(part.includes('n'))ny=oy+oh-nh;
      }
      if(nw>6&&nh>6){a.x=nx;a.y=ny;a.w=nw;a.h=nh;}
    }
    redrawOverlay(box);
  });
  $('pageArea').addEventListener('pointerup',()=>{
    if(cloudDrag){const d=cloudDrag;cloudDrag=null;normalizeCloud(d.a);if(d.moved){pushAnnStateUndo(d.vp,d.a,d.before,'cloud-transform');markDirty();}redrawOverlay(d.box);return;}
    if(!imgDrag)return;
    const d=imgDrag;imgDrag=null;
    if(d.moved){pushAnnStateUndo(d.vp,d.a,d.before,'image-transform');markDirty();}
    else if(d.part==='body')setTimeout(showImgMenuForSelection,0);
  });
  $('pageArea').addEventListener('pointercancel',()=>{
    if(cloudDrag){const d=cloudDrag;cloudDrag=null;restoreAnnState(d.a,d.before);redrawOverlay(d.box);return;}
    if(!imgDrag)return;const d=imgDrag;imgDrag=null;
    restoreAnnState(d.a,d.before);redrawOverlay(d.box);
  });
  $('pageArea').addEventListener('contextmenu',ev=>{
    if(tool!=='cursor')return;
    const box=ev.target&&ev.target.closest?ev.target.closest('.vpage'):null;
    if(!box||box.dataset.r!=='1')return;
    const vp=vpages[+box.dataset.idx];if(!vp)return;
    const[px,py]=pageXY(box,ev);
    const hit=imgHitTest(vp,px,py);
    if(!hit)return;
    ev.preventDefault();ev.stopPropagation();
    selectImg(box,vp,hit.ann);
    showImgMenu(ev.clientX,ev.clientY);
  },true);
  function showImgMenu(x,y){
    const m=$('imgMenu');
    m.querySelector('[data-c="restore"]').style.display=(imgSel&&(imgSel.ann._orig||imgSel.ann._origKey))?'':'none';
    m.classList.add('image-edit-open');m.style.display='flex';
    const mw=m.offsetWidth||250,mh=m.offsetHeight||210;
    m.style.left=Math.max(8,Math.min(x,innerWidth-mw-8))+'px';
    m.style.top=Math.max(8,Math.min(y,innerHeight-mh-8))+'px';
  }
  function showImgMenuForSelection(){
    if(!imgSel||!imgSel.box||!imgSel.ann)return;
    const box=imgSel.box,a=imgSel.ann,r=box.getBoundingClientRect(),sc=+box.dataset.scale||1;
    const x=r.left+(a.x+a.w)*sc+8,y=r.top+a.y*sc;
    showImgMenu(x,y);
  }
  function hideImgMenu(){const m=$('imgMenu');m.style.display='none';m.classList.remove('image-edit-open');}
  window.addEventListener('click',hideImgMenu);

  /* ---- Xoá nền ảnh v2.35: smart connected matte, giữ chi tiết + giảm halo ---- */
  const bgClamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const bgYield=()=>new Promise(r=>requestAnimationFrame(()=>r()));
  function bgIsMobile(){return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent||'')||innerWidth<760;}
  function getSmartImageCap(el){
    const W=el.naturalWidth||el.width||1,H=el.naturalHeight||el.height||1,m=Math.max(W,H);
    const dm=Number(navigator.deviceMemory||4),mobile=bgIsMobile();
    let cap=mobile?(dm<=2?1800:(dm<=4?2200:2400)):(dm<=4?2800:3400);
    // Không upscale. Với ảnh nhỏ giữ nguyên 100% pixel.
    return Math.max(1,Math.min(m,cap));
  }
  function fileToDataUrl(file){
    return new Promise((res,rej)=>{const fr=new FileReader();fr.onload=()=>res(fr.result);fr.onerror=()=>rej(fr.error||new Error('Không đọc được ảnh gốc.'));fr.readAsDataURL(file);});
  }
  function blobToDataUrl(blob){
    return new Promise((res,rej)=>{const fr=new FileReader();fr.onload=()=>res(fr.result);fr.onerror=()=>rej(fr.error||new Error('Không mã hoá được ảnh.'));fr.readAsDataURL(blob);});
  }
  function bgMedian(a){if(!a.length)return 255;a.sort((x,y)=>x-y);const m=a.length>>1;return a.length&1?a[m]:(a[m-1]+a[m])/2;}
  function bgDistRGB(r,g,b,ref){
    const dr=r-ref[0],dg=g-ref[1],db=b-ref[2];
    const dy=.299*dr+.587*dg+.114*db;
    const dcb=-.168736*dr-.331264*dg+.5*db;
    const dcr=.5*dr-.418688*dg-.081312*db;
    // Gần cảm nhận hơn max RGB nhưng rẻ hơn Lab; ưu tiên luma + chroma.
    return .45*Math.abs(dy)+.40*Math.hypot(dcb,dcr)+.15*Math.max(Math.abs(dr),Math.abs(dg),Math.abs(db));
  }
  function bgLuma(r,g,b){return .299*r+.587*g+.114*b;}
  function estimateBorderBackground(d,W,H){
    const colors=[];
    const take=(x0,y0,x1,y1,weight=1)=>{
      const rs=[],gs=[],bs=[];
      const len=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))+1;
      const step=Math.max(1,Math.floor(len/96));
      for(let t=0;t<len;t+=step){
        const x=Math.round(x0+(x1-x0)*(len<=1?0:t/(len-1))),y=Math.round(y0+(y1-y0)*(len<=1?0:t/(len-1)));
        const q=(y*W+x)*4;if(d[q+3]<96)continue;
        rs.push(d[q]);gs.push(d[q+1]);bs.push(d[q+2]);
      }
      if(rs.length)colors.push({c:[bgMedian(rs),bgMedian(gs),bgMedian(bs)],w:weight});
    };
    // 16 đoạn viền + 4 ô góc được tăng trọng số. Tránh average toàn viền khi vật thể chạm mép.
    for(let e=0;e<4;e++)for(let s=0;s<4;s++){
      const a=s/4,b=(s+1)/4;
      if(e===0)take(Math.round(a*(W-1)),0,Math.round(b*(W-1)),0);
      else if(e===1)take(Math.round(a*(W-1)),H-1,Math.round(b*(W-1)),H-1);
      else if(e===2)take(0,Math.round(a*(H-1)),0,Math.round(b*(H-1)));
      else take(W-1,Math.round(a*(H-1)),W-1,Math.round(b*(H-1)));
    }
    const cw=Math.max(2,Math.round(W*.045)),ch=Math.max(2,Math.round(H*.045));
    take(0,0,cw-1,0,2);take(W-cw,0,W-1,0,2);take(0,H-1,cw-1,H-1,2);take(W-cw,H-1,W-1,H-1,2);
    if(!colors.length)return{ref:[255,255,255],spread:0};
    const clusters=[];
    for(const it of colors){
      let best=null,bd=1e9;
      for(const cl of clusters){const dd=bgDistRGB(it.c[0],it.c[1],it.c[2],cl.ref);if(dd<bd){bd=dd;best=cl;}}
      if(best&&bd<=34){best.items.push(it);best.w+=it.w;let sw=0,r=0,g=0,b=0;for(const z of best.items){sw+=z.w;r+=z.c[0]*z.w;g+=z.c[1]*z.w;b+=z.c[2]*z.w;}best.ref=[r/sw,g/sw,b/sw];}
      else clusters.push({items:[it],w:it.w,ref:it.c.slice()});
    }
    clusters.sort((a,b)=>b.w-a.w);
    const win=clusters[0],ds=win.items.map(z=>bgDistRGB(z.c[0],z.c[1],z.c[2],win.ref));
    const med=bgMedian(ds.slice()),mad=bgMedian(ds.map(x=>Math.abs(x-med)));
    return{ref:win.ref,spread:med+1.8*mad};
  }
  function bgDecontaminate(d,i,alpha,ref){
    if(alpha<=8||alpha>=248)return;
    const a=alpha/255,ia=1-a,q=i*4;
    d[q]=bgClamp(Math.round((d[q]-ref[0]*ia)/a),0,255);
    d[q+1]=bgClamp(Math.round((d[q+1]-ref[1]*ia)/a),0,255);
    d[q+2]=bgClamp(Math.round((d[q+2]-ref[2]*ia)/a),0,255);
  }
  async function removePaperInk(cv,cx,im,ref,strong=false){
    const d=im.data,N=cv.width*cv.height;
    if(window.easyInk){await easyInk.inkExtract(d,cv.width,cv.height,{strong});try{await bgDropThickBlobs(d,cv.width,cv.height);}catch(e){console.warn(e);}cx.putImageData(im,0,0);return;}   /* v3.27 */
    if(window.easyInk){await easyInk.inkExtract(d,cv.width,cv.height,{strong});try{await bgDropThickBlobs(d,cv.width,cv.height);}catch(e){console.warn(e);}cx.putImageData(im,0,0);return;}   /* v3.27 */
    if(window.easyInk){await easyInk.inkExtract(d,cv.width,cv.height,{strong});try{await bgDropThickBlobs(d,cv.width,cv.height);}catch(e){console.warn(e);}cx.putImageData(im,0,0);return;}   /* v3.27 */
    if(window.easyInk){await easyInk.inkExtract(d,cv.width,cv.height,{strong});try{await bgDropThickBlobs(d,cv.width,cv.height);}catch(e){console.warn(e);}cx.putImageData(im,0,0);return;}   /* v3.27 */
    const low=strong?6:9,high=strong?30:38;
    for(let i=0;i<N;i++){
      const q=i*4,oa=d[q+3];if(!oa)continue;
      const dist=bgDistRGB(d[q],d[q+1],d[q+2],ref);
      const dark=Math.max(0,bgLuma(ref[0],ref[1],ref[2])-bgLuma(d[q],d[q+1],d[q+2]));
      const score=Math.max(dist,dark*.78);
      let t=bgClamp((score-low)/(high-low),0,1);t=t*t*(3-2*t);
      const a=Math.round(oa*t);d[q+3]=a;bgDecontaminate(d,i,a,ref);
      if((i&262143)===0)await bgYield();
    }
    /* v3.09: bóng đổ / vệt đen lớn trên giấy (vd. góc ảnh bị tối) bị coi là "mực" vì sẫm hơn màu nền ở viền.
       Nét chữ ký/con dấu luôn MẢNH; khối ĐẶC dày hơn nhiều bán kính nét thì không phải mực → xoá. */
    try{await bgDropThickBlobs(d,cv.width,cv.height);}catch(e){console.warn('Bỏ khối đặc:',e);}
    cx.putImageData(im,0,0);
  }
  /* Khoảng cách chamfer 3-4: dt[i]=0 là nguồn, mọi điểm khác khởi tạo 60000; kết quả = khoảng cách×3 tới nguồn gần nhất. */
  async function bgChamfer(dt,W,H){
    for(let y=0;y<H;y++){
      for(let x=0;x<W;x++){const i=y*W+x;let v=dt[i];if(!v)continue;
        if(x>0&&dt[i-1]+3<v)v=dt[i-1]+3;
        if(y>0){if(dt[i-W]+3<v)v=dt[i-W]+3;if(x>0&&dt[i-W-1]+4<v)v=dt[i-W-1]+4;if(x<W-1&&dt[i-W+1]+4<v)v=dt[i-W+1]+4;}
        dt[i]=v;}
      if((y&127)===0)await bgYield();
    }
    for(let y=H-1;y>=0;y--){
      for(let x=W-1;x>=0;x--){const i=y*W+x;let v=dt[i];if(!v)continue;
        if(x<W-1&&dt[i+1]+3<v)v=dt[i+1]+3;
        if(y<H-1){if(dt[i+W]+3<v)v=dt[i+W]+3;if(x<W-1&&dt[i+W+1]+4<v)v=dt[i+W+1]+4;if(x>0&&dt[i+W-1]+4<v)v=dt[i+W-1]+4;}
        dt[i]=v;}
      if((y&127)===0)await bgYield();
    }
  }
  /* Xoá phần "đặc" (dày ≥ R pixel theo mọi hướng) của lớp mực: giống phép mở hình thái học, nét mảnh được giữ nguyên. */
  async function bgDropThickBlobs(d,W,H){
    const N=W*H,R=Math.max(9,Math.round(Math.max(W,H)*0.011));
    const dt=new Uint16Array(N);let total=0;
    for(let i=0;i<N;i++){if(d[i*4+3]>=24){dt[i]=60000;total++;}}
    if(!total)return 0;
    await bgChamfer(dt,W,H);
    const lim=R*3,ds=new Uint16Array(N);let seeds=0;
    for(let i=0;i<N;i++){if(dt[i]>=lim){ds[i]=0;seeds++;}else ds[i]=60000;}
    if(!seeds)return 0;
    await bgChamfer(ds,W,H);
    const cut=R*3+9;let removed=0;const del=new Uint8Array(N);
    for(let i=0;i<N;i++){if(dt[i]&&ds[i]<=cut){del[i]=1;removed++;}}
    if(total-removed<Math.max(120,total*0.02))return 0;   // xoá xong gần như không còn nét mảnh nào (logo đặc): giữ nguyên
    for(let i=0;i<N;i++)if(del[i])d[i*4+3]=0;
    return removed;
  }
  async function smartRemoveBg(el,mode='auto',strong=false){
    const SW=el.naturalWidth||el.width,SH=el.naturalHeight||el.height;
    if(!SW||!SH)throw new Error('Ảnh không hợp lệ.');
    const cap=getSmartImageCap(el),k=Math.min(1,cap/Math.max(SW,SH));
    const W=Math.max(1,Math.round(SW*k)),H=Math.max(1,Math.round(SH*k)),N=W*H;
    const cv=document.createElement('canvas');cv.width=W;cv.height=H;
    const cx=cv.getContext('2d',{willReadFrequently:true});cx.imageSmoothingEnabled=true;cx.imageSmoothingQuality='high';
    cx.drawImage(el,0,0,W,H);
    const im=cx.getImageData(0,0,W,H),d=im.data;
    const est=estimateBorderBackground(d,W,H),ref=est.ref;
    if(mode==='ink'){
      await removePaperInk(cv,cx,im,ref,strong);
    }else{
      const base=strong?43:29;
      const T=bgClamp(base+est.spread*1.55,strong?38:24,strong?76:54);
      const localT=Math.max(13,T*(strong?.68:.62));
      const seen=new Uint8Array(N),queue=new Uint32Array(N);let head=0,tail=0,processed=0;
      const nearRef=i=>{const q=i*4;return d[q+3]<20||bgDistRGB(d[q],d[q+1],d[q+2],ref)<=T;};
      const push=i=>{if(!seen[i]){seen[i]=1;queue[tail++]=i;}};
      // Seed từ toàn bộ mép nhưng chỉ nhận pixel thuộc cụm nền đã ước lượng.
      for(let x=0;x<W;x++){let a=x,b=(H-1)*W+x;if(nearRef(a))push(a);if(nearRef(b))push(b);}
      for(let y=0;y<H;y++){let a=y*W,b=y*W+W-1;if(nearRef(a))push(a);if(nearRef(b))push(b);}
      const canMove=(from,to,diag=false)=>{
        if(seen[to])return false;const q=to*4;if(d[q+3]<20)return true;
        const g=bgDistRGB(d[q],d[q+1],d[q+2],ref);if(g>T*(diag?.82:1))return false;
        const p=from*4,l=bgDistRGB(d[q],d[q+1],d[q+2],[d[p],d[p+1],d[p+2]]);
        return l<=localT*(diag?.72:1);
      };
      while(head<tail){
        const i=queue[head++],x=i%W,y=(i/W)|0;
        if(x>0&&canMove(i,i-1))push(i-1);if(x<W-1&&canMove(i,i+1))push(i+1);
        if(y>0&&canMove(i,i-W))push(i-W);if(y<H-1&&canMove(i,i+W))push(i+W);
        // Đường chéo chỉ đi khi màu sát nền hơn để tránh bò vào anti-alias của chữ/logo.
        if(x>0&&y>0&&canMove(i,i-W-1,true))push(i-W-1);
        if(x<W-1&&y>0&&canMove(i,i-W+1,true))push(i-W+1);
        if(x>0&&y<H-1&&canMove(i,i+W-1,true))push(i+W-1);
        if(x<W-1&&y<H-1&&canMove(i,i+W+1,true))push(i+W+1);
        if((++processed&262143)===0)await bgYield();
      }
      // Nền connected = alpha 0. Không key màu trên toàn ảnh nên không đục lỗ trắng bên trong logo.
      for(let i=0;i<N;i++)if(seen[i])d[i*4+3]=0;
      const feather=bgClamp(Math.round(Math.max(W,H)/1000),1,3),dist=new Uint8Array(N);head=0;tail=0;
      // Ring 1 = foreground sát nền.
      for(let y=0;y<H;y++)for(let x=0;x<W;x++){
        const i=y*W+x;if(seen[i])continue;
        if((x>0&&seen[i-1])||(x<W-1&&seen[i+1])||(y>0&&seen[i-W])||(y<H-1&&seen[i+W])){dist[i]=1;queue[tail++]=i;}
      }
      while(head<tail){const i=queue[head++],lv=dist[i];if(lv>=feather)continue;const x=i%W,y=(i/W)|0;
        const add=j=>{if(j>=0&&j<N&&!seen[j]&&!dist[j]){dist[j]=lv+1;queue[tail++]=j;}};
        if(x>0)add(i-1);if(x<W-1)add(i+1);if(y>0)add(i-W);if(y<H-1)add(i+W);
      }
      for(let i=0;i<N;i++)if(dist[i]){
        const t=dist[i]/(feather+1),sm=t*t*(3-2*t),q=i*4;
        const a=Math.min(d[q+3],Math.round(255*sm));d[q+3]=a;bgDecontaminate(d,i,a,ref);
      }
      cx.putImageData(im,0,0);
    }
    const blob=await new Promise(r=>cv.toBlob(r,'image/png'));
    cv.width=1;cv.height=1;
    if(!blob)throw new Error('Ảnh quá lớn, không thể tạo PNG.');
    return await blobToDataUrl(blob);
  }