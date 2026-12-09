  /* ===== mở / kéo thả file ===== */
  $('btnOpen').onclick=openViaPicker;
  $('btnBrowse').onclick=e=>{e.stopPropagation();window.__easyHomeAction='';openViaPicker();};
  $('btnPhotoHome').onclick=e=>{e.stopPropagation();if(typeof photoOpenEditor==='function')photoOpenEditor();};
  /* v3.26: Gộp file + Tách trang gộp vào MỘT ô ở màn hình chính → hộp chọn nhỏ (dựng lại mỗi lần mở để theo ngôn ngữ hiện tại) */
  const easyMergeSplitPick=()=>{
    let o=$('mgPick');
    if(!o){
      o=document.createElement('div');o.id='mgPick';document.body.appendChild(o);
      o.addEventListener('click',ev=>{
        const b=ev.target.closest('button[data-k]');o.style.display='none';if(!b)return;
        if(b.dataset.k==='merge'){showTab('merge');$('addMerge').click();}
        else if(b.dataset.k==='compress'){if(window.easyCompress)easyCompress.open();}
        else{window.__easyHomeAction='split';openViaPicker();}
      });
    }
    o.innerHTML='<div class="mgBox" role="dialog" aria-modal="true"><div class="mgTit">'+T('Gộp, tách & nén')+'</div>'
      +'<button type="button" data-k="merge"><span>🔗</span><b>'+T('Gộp file')+'</b></button>'
      +'<button type="button" data-k="split"><span>✂️</span><b>'+T('Tách trang')+'</b></button>'
      +'<button type="button" data-k="compress"><span><svg class="ecIc"><use href="#icCompress"></use></svg></span><b>'+T('Nén PDF / ảnh')+'</b></button></div>';
    o.style.display='flex';
  };
  $('btnMergeHome').onclick=e=>{e.stopPropagation();easyMergeSplitPick();};
  $('dropzone').onclick=openViaPicker;
  $('fileInput').onchange=async e=>{
    const f=e.target.files&&e.target.files[0];e.target.value='';if(!f)return;
    try{await openAny(f);}
    catch(err){console.error('Open selected file:',err);alert(T('Không mở được tệp đã chọn: ')+(err&&err.message||err));}
  };
  ['dragenter','dragover'].forEach(ev=>$('dropzone').addEventListener(ev,e=>{e.preventDefault();$('dropzone').classList.add('drag');}));
  ['dragleave','drop'].forEach(ev=>$('dropzone').addEventListener(ev,e=>{e.preventDefault();$('dropzone').classList.remove('drag');}));
  // Thả ảnh vào ô mở file → tự chuyển sang tab Gộp thay vì báo lỗi
  $('dropzone').addEventListener('drop',e=>{
    const files=[...e.dataTransfer.files];if(!files.length)return;
    const pdf=files.find(isPdf);
    if(pdf){Promise.resolve(openAny(pdf)).catch(err=>{console.error(err);alert(T('Không mở được tệp: ')+(err&&err.message||err));});return;}   /* loadFile tự đặt lại fileHandle khi mở thành công */
    const imgs=files.filter(isImg);
    if(imgs.length){
      if(!pdfDoc&&imgs.length>1&&confirm(T('Xem # ảnh này dạng lướt? (Bỏ qua = ghép thành PDF)').replace('#',imgs.length))){
        galSet(imgs,imgs[0]);photoOpenFile(imgs[0],{mode:'view',keepList:true});return;
      }
      showTab('merge');addFiles(imgs,selKey);return;
    }
    loadFile(files[0]); // sẽ hiện thông báo định dạng không hỗ trợ
  });
  // Chặn trình duyệt tự mở file khi thả trượt ra ngoài vùng nhận

  /* ================== TÍNH NĂNG XEM TRÊN ĐIỆN THOẠI (v2.9) ================== */
  /* --- Ngôn ngữ đích của tính năng dịch: theo lựa chọn của người dùng --- */
  function transTarget(){
    {const v=LS.get('ccpdf_translang',null);if(v)return v;}
    const l=(typeof LANG!=='undefined'&&LANG)||'vi';
    return l==='en'?'vi':l;               // giao diện tiếng Anh: mặc định dịch sang tiếng Việt
  }
  const TRANS_NAMES={vi:'Tiếng Việt',en:'English',id:'Bahasa Indonesia',ko:'한국어',ja:'日本語',fil:'Filipino',hi:'हिन्दी','zh-CN':'中文',th:'ไทย'};
  function transLangName(){return TRANS_NAMES[transTarget()]||transTarget().toUpperCase();}
  function syncTransLangSel(){const el=$('transLang');if(el)el.value=transTarget();}
  function hideTransBox(){$('transBox').style.display='none';document.body.classList.remove('transopen');}
  window.refreshTransChips=function(){
    const n=transLangName();
    const a=$('selTrans');if(a)a.textContent=T('🌐 Dịch → ')+n;
    const c=$('transChip');if(c)c.textContent=T('🌐 Dịch → ')+n;
  };
  (function(){
    const el=$('transLang');if(!el)return;
    el.value=transTarget();
    el.onchange=()=>{
      LS.set('ccpdf_translang',el.value);
      refreshTransChips();
      if($('transBox').style.display==='flex'&&typeof lastSelText==='string'&&lastSelText)doTranslate(lastSelText);
    };
  })();

  /* --- Zoom tiện dụng: vừa ngang / cả trang / neo giữa màn hình --- */
  /* Ngón tay to hơn con trỏ chuột: nới vùng bắt của các điểm điều khiển */
  window.TOUCH_SLOP=0;
  document.addEventListener('pointerdown',e=>{window.TOUCH_SLOP=(e.pointerType==='touch')?9:0;},true);
  function fitWidthZoom(){
    const pa=$('pageArea'),b=pa.querySelector('.vpage');
    if(!b||!b.offsetWidth)return vZoom;
    return Math.max(.3,Math.min(4,vZoom*(pa.clientWidth-14)/b.offsetWidth));
  }
  function fitPageZoom(){
    const pa=$('pageArea'),b=pa.querySelector('.vpage');
    if(!b||!b.offsetWidth)return vZoom;
    return Math.max(.3,Math.min(4,vZoom*Math.min((pa.clientWidth-14)/b.offsetWidth,(pa.clientHeight-14)/b.offsetHeight)));
  }
  /* --- Neo zoom theo TRANG dưới điểm chạm: không phụ thuộc các trang khác đo lại
         kích thước sớm hay muộn, nên vị trí không bị trôi sang trang khác --- */
  let zaSeq=0,zaSelf=0;
  (function(){
    const pa=$('pageArea');
    ['touchstart','pointerdown','wheel'].forEach(ev=>pa.addEventListener(ev,()=>{zaSeq++;},{passive:true}));
    pa.addEventListener('scroll',()=>{if(!zaSelf)zaSeq++;},{passive:true});  // người dùng tự cuộn -> nhường quyền
  })();
  function zaCapture(fx,fy,mx,my){
    const pa=$('pageArea');
    let aBox=null,bd=1e18;
    pa.querySelectorAll('.vpage').forEach(b=>{
      const t=b.offsetTop,h=b.offsetHeight;
      if(fy>=t&&fy<=t+h){if(bd>0){bd=0;aBox=b;}}
      else{const d=Math.min(Math.abs(fy-t),Math.abs(fy-(t+h)));if(d<bd){bd=d;aBox=b;}}
    });
    if(!aBox)return{idx:-1,fx,fy,mx,my,rx:.5,ry:0};
    return{idx:+aBox.dataset.idx,
      ry:(fy-aBox.offsetTop)/Math.max(1,aBox.offsetHeight),
      rx:(fx-aBox.offsetLeft)/Math.max(1,aBox.offsetWidth),
      fx,fy,mx,my};
  }
  function zaRun(st,K){
    const run=++zaSeq;
    const pa=$('pageArea');
    const apply=()=>{
      zaSelf++;
      const b=st.idx>=0?pa.querySelector('.vpage[data-idx="'+st.idx+'"]'):null;
      if(b){
        pa.scrollTop=Math.max(0,b.offsetTop+st.ry*b.offsetHeight-st.my);
        pa.scrollLeft=Math.max(0,b.offsetLeft+st.rx*b.offsetWidth-st.mx);
      }else{
        pa.scrollTop=Math.max(0,st.fy*K-st.my);
        pa.scrollLeft=Math.max(0,st.fx*K-st.mx);
      }
      requestAnimationFrame(()=>{requestAnimationFrame(()=>{zaSelf=Math.max(0,zaSelf-1);});});
    };
    apply();
    let stable=0,last='',t0=Date.now();
    (function tick(){
      if(run!==zaSeq)return;                       // có zoom mới / người dùng đã cuộn
      const b=st.idx>=0?pa.querySelector('.vpage[data-idx="'+st.idx+'"]'):null;
      const sig=b?(b.offsetTop+'x'+b.offsetWidth+'x'+b.offsetHeight):'-';
      if(sig===last)stable++;
      else{stable=0;last=sig;apply();}             // bố cục vừa đổi -> ghim lại đúng chỗ
      if(stable>=12||Date.now()-t0>1500)return;    // ổn định ~12 khung hình thì dừng
      requestAnimationFrame(tick);
    })();
  }
  function anchorZoomAt(nz,clientX,clientY){
    if(!pdfDoc)return;
    const pa=$('pageArea');
    nz=Math.max(.3,Math.min(4,nz));
    if(Math.abs(nz-vZoom)<.005)return;
    const r=pa.getBoundingClientRect();
    const mx=(clientX==null)?pa.clientWidth/2:(clientX-r.left);
    const my=(clientY==null)?pa.clientHeight/2:(clientY-r.top);
    const st=zaCapture(pa.scrollLeft+mx,pa.scrollTop+my,mx,my);
    const K=nz/vZoom;
    vZoom=nz;rerenderPages();
    zaRun(st,K);
  }
  function applyZoom(nz){anchorZoomAt(nz,null,null);}

  /* --- Nháy đúp (cảm ứng) để phóng to/thu về vừa ngang tại điểm chạm --- */
  (function(){
    const pa=$('pageArea');
    let lt=0,lx=0,ly=0,multi=false;
    pa.addEventListener('touchstart',e=>{if(e.touches.length>1)multi=true;},{passive:true});
    pa.addEventListener('touchend',e=>{
      if(e.touches.length===0){const wasMulti=multi;multi=false;if(wasMulti){lt=0;return;}}
      else if(multi)return;
      if(!pdfDoc||e.touches.length>0||e.changedTouches.length!==1)return;
      if(tool!=='cursor'&&tool!=='pan')return;
      const t=e.changedTouches[0],now=Date.now();
      const isDbl=(now-lt<320)&&Math.hypot(t.clientX-lx,t.clientY-ly)<28;
      lt=now;lx=t.clientX;ly=t.clientY;
      if(!isDbl)return;
      const sel=window.getSelection?String(window.getSelection()).trim():'';
      if(sel)return;
      lt=0;
      e.preventDefault();
      const fw=fitWidthZoom();
      const nz=(vZoom>fw*1.15)?fw:Math.min(4,Math.max(fw*2.2,vZoom*2));
      anchorZoomAt(nz,t.clientX,t.clientY);
    },{passive:false});
  })();

  /* --- Chỉ báo trang + thanh trượt nhảy nhanh tới trang --- */
  let ppCur=1,ppT=null;
  window.updatePagePill=function(best){
    if(best==null||best<0)return;
    ppCur=best+1;
    const n=(typeof vpages!=='undefined'&&vpages.length)||0;
    $('pagePill').textContent=ppCur+' / '+n;
    if($('pageJump').style.display==='flex'){$('pjRange').value=ppCur;$('pjLbl').textContent=ppCur+'/'+n;}
  };
  $('pageArea').addEventListener('scroll',()=>{
    if(!pdfDoc||!vpages||vpages.length<2)return;
    const p=$('pagePill');
    p.textContent=ppCur+' / '+vpages.length;
    p.classList.add('show');
    clearTimeout(ppT);ppT=setTimeout(()=>p.classList.remove('show'),1400);
  },{passive:true});
  function openPageJump(){
    if(!pdfDoc)return;
    const n=vpages.length,r=$('pjRange');
    r.min=1;r.max=n;r.value=ppCur;
    $('pjLbl').textContent=ppCur+'/'+n;
    $('pageJump').style.display='flex';
    $('pagePill').classList.remove('show');
  }
  $('pagePill').onclick=openPageJump;
  $('pjClose').onclick=()=>$('pageJump').style.display='none';
  $('pjRange').addEventListener('input',()=>{
    const v=+$('pjRange').value,n=vpages.length;
    $('pjLbl').textContent=v+'/'+n;
    const b=$('pageArea').querySelector('.vpage[data-idx="'+(v-1)+'"]');
    if(b)$('pageArea').scrollTop=Math.max(0,b.offsetTop-10);
  });

  /* --- Chế độ đọc toàn màn hình + giữ màn hình sáng --- */
  let __wl=null;
  async function reqWake(){try{if('wakeLock'in navigator)__wl=await navigator.wakeLock.request('screen');}catch(_){}}
  function relWake(){try{__wl&&__wl.release();}catch(_){}__wl=null;}
  document.addEventListener('visibilitychange',()=>{
    if(document.visibilityState==='visible'&&document.body.classList.contains('reading'))reqWake();
  });
  function toggleReading(on){
    const b=document.body;
    const want=(on===undefined)?!b.classList.contains('reading'):on;
    b.classList.toggle('reading',want);
    $('readExit').style.display=want?'flex':'none';
    if(want){try{document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen();}catch(_){ }reqWake();}
    else{try{document.fullscreenElement&&document.exitFullscreen();}catch(_){ }relWake();}
    if(pdfDoc)setTimeout(rerenderPages,80);
  }
  $('readExit').onclick=()=>toggleReading(false);
  $('btnFull').onclick=()=>toggleReading();

  /* --- EasyPDF v2.32 Quick Ball: compact, draggable, safe around top bar + ad slot --- */
  const FLOAT_KEY='ccpdf_float',FLOAT_POS='ccpdf_floatpos',FLOAT_V269_MIGRATE='ccpdf_float_v269_auto';
  function floatEnabled(){
    /* v2.70: lần đầu chạy bản mới, Nút nhanh được bật sẵn khi mở PDF.
       Sau lần này vẫn tôn trọng lựa chọn bật/tắt của người dùng. */
    if(LS.get(FLOAT_V269_MIGRATE,null)!=='1'){LS.set(FLOAT_V269_MIGRATE,'1');LS.set(FLOAT_KEY,'1');}
    const v=LS.get(FLOAT_KEY,null);return v==null?true:v==='1';
  }
  function floatIsMobile(){return !!(window.matchMedia&&matchMedia('(max-width:1024px)').matches);}
  function floatBounds(){
    const fb=$('floatBtn'),size=(fb&&fb.offsetWidth)||48,edge=8;
    let minY=edge,maxY=Math.max(edge,innerHeight-size-edge);
    if(floatIsMobile()&&document.body.classList.contains('hasdoc')){
      const tb=$('mobileTopbar');
      if(tb&&getComputedStyle(tb).display!=='none')minY=Math.max(minY,tb.getBoundingClientRect().bottom+edge);
      const ad=$('mobileAdSlot');
      if(ad&&getComputedStyle(ad).display!=='none')maxY=Math.min(maxY,ad.getBoundingClientRect().top-size-edge);
    }
    if(maxY<minY)maxY=minY;
    return {minY,maxY,size,edge};
  }
  function clampFloat(save){
    const fb=$('floatBtn');if(!fb)return;
    const b=floatBounds(),r=fb.getBoundingClientRect();
    const y=Math.max(b.minY,Math.min(b.maxY,isFinite(r.top)?r.top:b.minY+40));
    const side=(r.left+r.width/2<innerWidth/2)?'l':'r';
    fb.style.top=Math.round(y)+'px';
    fb.style[side==='l'?'left':'right']=b.edge+'px';
    fb.style[side==='l'?'right':'left']='auto';
    if(save)LS.set(FLOAT_POS,JSON.stringify({t:Math.round(y),side}));
    try{positionQuickExitEdit();}catch(_){}
  }
  let floatIdleTimer=0;
  function floatWake(){
    const fb=$('floatBtn');if(!fb)return;
    fb.classList.remove('idle');clearTimeout(floatIdleTimer);
    if(!$('floatMenu')?.classList.contains('open'))floatIdleTimer=setTimeout(()=>fb.classList.add('idle'),2200);
  }
  function closeFloatMenu(){
    const m=$('floatMenu'),fb=$('floatBtn');if(m)m.classList.remove('open');
    if(fb){fb.classList.remove('menuOpen');fb.setAttribute('aria-expanded','false');}
    floatWake();try{syncQuickExitEditUI();}catch(_){}
  }
  function syncFloatInfo(){
    const p=$('floatPageInfo'),z=$('floatZoomInfo');
    if(p){let cur=(typeof ppCur==='number'?ppCur:1),total=(typeof vpages!=='undefined'&&vpages.length)||1;p.textContent=cur+' / '+total;}
    if(z)z.textContent=$('zoomPct')?.textContent||Math.round((typeof vZoom==='number'?vZoom:1)*100)+'%';
  }

  /* v2.70 — trạng thái chỉnh sửa PDF độc lập với việc panel công cụ đang mở hay đã tự đóng.
     Nhờ vậy sau khi chọn Bút/Chữ/Tô sáng, nút “Thoát sửa” vẫn luôn sẵn để bấm một lần. */
  let pdfQuickEditActive=false;
  function positionQuickExitEdit(){
    const fb=$('floatBtn'),x=$('quickExitEdit');if(!fb||!x||x.style.display==='none')return;
    const r=fb.getBoundingClientRect(),gap=7,w=x.offsetWidth||88,h=x.offsetHeight||44;
    let left;
    if(r.left+r.width/2<innerWidth/2)left=r.right+gap;
    else left=r.left-w-gap;
    left=Math.max(6,Math.min(left,innerWidth-w-6));
    let top=r.top+(r.height-h)/2;
    top=Math.max(6,Math.min(top,innerHeight-h-6));
    x.style.left=Math.round(left)+'px';x.style.top=Math.round(top)+'px';
  }
  function syncQuickExitEditUI(){
    const x=$('quickExitEdit'),fb=$('floatBtn'),fm=$('floatMenu');if(!x)return;
    if(!pdfDoc)pdfQuickEditActive=false;
    const tab=document.body.dataset.mobileTab||'view';
    const quickVisible=!!fb&&getComputedStyle(fb).display!=='none';
    const show=pdfQuickEditActive&&!!pdfDoc&&tab==='view'&&!document.body.classList.contains('reading')&&quickVisible&&!(fm&&fm.classList.contains('open'));
    x.style.display=show?'flex':'none';
    if(show)requestAnimationFrame(positionQuickExitEdit);
    const eb=document.querySelector('#floatMenu [data-fa="edit"]');
    if(eb){const ic=eb.querySelector('i'),tx=eb.querySelector('span');if(ic)ic.textContent=pdfQuickEditActive?'✕':'✎';if(tx)tx.textContent=pdfQuickEditActive?T('Thoát sửa'):T('Sửa');eb.classList.toggle('cur',pdfQuickEditActive);}
    const nb=document.querySelector('#mobileNav [data-ma="edit"]');
    if(nb){
      nb.classList.toggle('hot',pdfQuickEditActive||$('commentBar')?.classList.contains('open'));
      const ni=nb.querySelector('.mi'),nt=nb.querySelector('span:last-child');
      if(ni)ni.textContent=pdfQuickEditActive?'✕':'✎';if(nt)nt.textContent=pdfQuickEditActive?T('Thoát'):T('Sửa');
      nb.setAttribute('aria-label',pdfQuickEditActive?T('Thoát chế độ chỉnh sửa'):T('Chỉnh sửa PDF'));
    }
  }
  window.setPdfQuickEditActive=function(on){pdfQuickEditActive=!!on;syncQuickExitEditUI();};
  window.syncQuickExitEditUI=syncQuickExitEditUI;
  window.exitPdfEditMode=function(){
    pdfQuickEditActive=false;
    /* Huỷ mọi thao tác/chờ đặt đang thuộc chế độ sửa nhưng không đụng tới nội dung đã lưu. */
    try{drawing=null;}catch(_){};try{areaDraw=null;}catch(_){};try{pendingAnnoTap=null;}catch(_){};
    try{annoPinchLock=false;annoTouchPointers.clear();document.body.classList.remove('anno-pinching');}catch(_){}
    try{closePdfTextComposer(true);}catch(_){try{$('pdfTextComposer')?.classList.remove('open','keyboard-open');}catch(__){}}
    try{closePdfNoteComposer(true);}catch(_){try{$('pdfNoteComposer')?.classList.remove('open','keyboard-open');}catch(__){}}
    try{if(typeof closeHLNote==='function')closeHLNote();}catch(_){}
    try{pendingPdfText='';pdfTextPlaceReady=false;document.body.classList.remove('pdf-text-place-ready');}catch(_){}
    try{pendImg=null;pendImgFile=null;pendStamp=null;}catch(_){}
    try{if(typeof clearImgSel==='function')clearImgSel();}catch(_){}
    try{if(typeof hideImgMenu==='function')hideImgMenu();}catch(_){}
    try{if(typeof toggleStampPanel==='function')toggleStampPanel(false);}catch(_){}
    try{if(typeof toggleMore==='function')toggleMore(false);}catch(_){}
    try{setTool('cursor');}catch(_){}
    const cb=$('commentBar');if(cb){cb.classList.remove('open','advanced');}
    const adv=$('mobileAnnoAdvanced');if(adv)adv.textContent=T('Công cụ nâng cao ▾');
    try{if(window.mobileCloseLayers)window.mobileCloseLayers();}catch(_){}
    $('mobileBackdrop')?.classList.remove('open');
    try{closeFloatMenu();}catch(_){}
    syncQuickExitEditUI();
    try{if(window.syncMobileUI)window.syncMobileUI();}catch(_){}
    try{showNotice(T('Đã thoát chế độ chỉnh sửa.'),1500);}catch(_){}
  };
  $('quickExitEdit').onclick=e=>{e.preventDefault();e.stopPropagation();window.exitPdfEditMode();};

  window.syncFloatUI=function(){
    const fb=$('floatBtn'),m=$('floatMenu');if(!fb)return;
    const tab=document.body.dataset.mobileTab||'view';
    const on=floatEnabled()&&!!pdfDoc&&tab==='view'&&!document.body.classList.contains('reading');
    fb.style.display=on?'flex':'none';
    if(!on&&m)m.classList.remove('open');
    const bf=$('btnFloat');if(bf)bf.classList.toggle('hot',floatEnabled());
    if(on){requestAnimationFrame(()=>{clampFloat(false);syncQuickExitEditUI();});floatWake();syncFloatInfo();}
    else syncQuickExitEditUI();
  };
  $('btnFloat').onclick=()=>{
    const nv=!floatEnabled();
    LS.set(FLOAT_KEY,nv?'1':'0');
    syncFloatUI();
    if(nv&&!pdfDoc&&typeof showNotice==='function')showNotice(T('Nút nổi sẽ hiện khi mở tài liệu PDF.'),3200);
  };
  (function(){
    const fb=$('floatBtn');let st=null;
    try{
      const p=LS.json(FLOAT_POS,null);
      if(p){fb.style.top=(Number(p.t)||120)+'px';fb.style[p.side==='l'?'left':'right']='8px';fb.style[p.side==='l'?'right':'left']='auto';}
    }catch(_){}
    fb.addEventListener('pointerdown',e=>{
      if(e.button!=null&&e.button!==0)return;
      e.preventDefault();floatWake();closeFloatMenu();
      try{fb.setPointerCapture(e.pointerId);}catch(_){}
      const r=fb.getBoundingClientRect();
      st={x:e.clientX,y:e.clientY,l:r.left,t:r.top,moved:false,t0:Date.now()};
      fb.style.transition='none';
    });
    fb.addEventListener('pointermove',e=>{
      if(!st)return;
      const dx=e.clientX-st.x,dy=e.clientY-st.y;
      if(Math.hypot(dx,dy)>7)st.moved=true;
      if(!st.moved)return;
      const b=floatBounds();
      fb.style.left=Math.max(b.edge,Math.min(innerWidth-b.size-b.edge,st.l+dx))+'px';
      fb.style.right='auto';
      fb.style.top=Math.max(b.minY,Math.min(b.maxY,st.t+dy))+'px';
      try{positionQuickExitEdit();}catch(_){}
    });
    fb.addEventListener('pointerup',()=>{
      if(!st)return;
      const wasTap=!st.moved&&Date.now()-st.t0<420;st=null;
      fb.style.transition='left .18s ease,right .18s ease,top .18s ease,opacity .22s ease,transform .18s ease';
      clampFloat(true);
      if(wasTap)setTimeout(toggleFloatMenu,0);else floatWake();
    });
    fb.addEventListener('pointercancel',()=>{st=null;clampFloat(true);floatWake();});
  })();
  function toggleFloatMenu(){
    const m=$('floatMenu'),fb=$('floatBtn');if(!m||!fb||!pdfDoc)return;
    if(m.classList.contains('open')){closeFloatMenu();return;}
    try{if(window.mobileCloseLayers)window.mobileCloseLayers();}catch(_){}
    // mobileCloseLayers also closes this menu; open it after all competing layers are gone.
    m.style.visibility='hidden';m.classList.add('open');fb.classList.add('menuOpen');fb.setAttribute('aria-expanded','true');
    syncFloatInfo();
    const r=fb.getBoundingClientRect(),b=floatBounds(),mw=m.offsetWidth,mh=m.offsetHeight;
    let left=(r.left+r.width/2<innerWidth/2)?r.right+8:r.left-mw-8;
    left=Math.max(6,Math.min(left,innerWidth-mw-6));
    let top=r.top+r.height/2-mh/2;
    const maxTop=Math.max(b.minY,Math.min(innerHeight-mh-6,(floatIsMobile()&&$('mobileAdSlot')&&getComputedStyle($('mobileAdSlot')).display!=='none')?$('mobileAdSlot').getBoundingClientRect().top-mh-6:innerHeight-mh-6));
    top=Math.max(b.minY,Math.min(top,maxTop));
    m.style.left=Math.round(left)+'px';m.style.top=Math.round(top)+'px';m.style.visibility='';
    floatWake();syncQuickExitEditUI();
  }
  $('floatClose').onclick=e=>{e.stopPropagation();closeFloatMenu();};
  document.addEventListener('pointerdown',e=>{
    const m=$('floatMenu');if(m&&m.classList.contains('open')&&!e.target.closest('#floatMenu,#floatBtn'))closeFloatMenu();
  },true);
  $('floatMenu').addEventListener('click',e=>{
    const b=e.target.closest('button[data-fa]');if(!b)return;
    const a=b.dataset.fa;
    if(a==='pages')document.querySelector('#mobileNav [data-ma="pages"]')?.click();
    else if(a==='find')$('mobileSearch')?.click();
    else if(a==='edit'){if(pdfQuickEditActive)window.exitPdfEditMode();else document.querySelector('#mobileNav [data-ma="edit"]')?.click();}
    else if(a==='zi'){$('zoomIn')?.click();setTimeout(syncFloatInfo,40);}
    else if(a==='zo'){$('zoomOut')?.click();setTimeout(syncFloatInfo,40);}
    else if(a==='imgbg'){
      if(!imgSel)showNotice(T('Chạm chọn ảnh trên trang trước, rồi bấm lại.'),3000);
      else setTimeout(showImgMenuForSelection,0);
    }
    else if(a==='imgsave'){
      /* v2.88: chưa xoá nền -> xoá nền thông minh trước; đã xoá nền -> lưu luôn bản hiện tại. */
      if(!imgSel)showNotice(T('Chạm chọn ảnh trên trang trước, rồi bấm lại.'),3000);
      else{const sel=imgSel;setTimeout(async()=>{
        const ann=sel.ann;if(!ann)return;
        if(!(ann._bgCut||ann._origKey||ann._orig)){const ok=await applyRemoveBg('auto',false);if(!ok)return;}
        await saveAnnImagePng(ann);
      },0);}
    }
    else if(a==='more'){if(window.mobileOpenSheet)window.mobileOpenSheet();else $('btnMore')?.click();}
    closeFloatMenu();
  });
  window.addEventListener('resize',()=>setTimeout(()=>{clampFloat(false);if($('floatMenu')?.classList.contains('open'))closeFloatMenu();},80));
  window.addEventListener('orientationchange',()=>setTimeout(()=>{clampFloat(false);closeFloatMenu();},220));
  syncFloatUI();
  refreshTransChips();
  /* ================== HẾT KHỐI TÍNH NĂNG ĐIỆN THOẠI ================== */


  /* ================== TẠO / SỬA MỤC LỤC (OUTLINE) — v2.10 ================== */
  let omItems=[],omTouched=false,omSeq=1;
  function omOid(vp){if(vp&&vp._omid==null)vp._omid=omSeq++;return vp?vp._omid:null;}
  function omReset(){omItems=[];omTouched=false;const b=$('omBox');if(b)b.style.display='none';document.body.classList.remove('omopen');}
  function omResolveIndex(it){
    if(!it)return -1;
    if(it.oid!=null){const i=vpages.findIndex(v=>v&&v._omid===it.oid);if(i>=0){it.li=i;return i;}}
    if(Number.isInteger(it.li)&&it.li>=0&&it.li<vpages.length){it.oid=omOid(vpages[it.li]);return it.li;}
    return -1;
  }
  async function omDestIndex(dest){
    try{
      let d=dest;
      if(typeof d==='string')d=await pdfDoc.getDestination(d);
      if(!Array.isArray(d)||!d[0])return -1;
      return await pdfDoc.getPageIndex(d[0]);
    }catch(_){return -1;}
  }
  async function omAutoImport(){
    if(!pdfDoc)return;
    try{
      const doc=pdfDoc;
      const ol=await doc.getOutline();
      if(!ol||!ol.length||doc!==pdfDoc)return;
      const list=[];
      async function walk(items,lv){
        for(const it of items){
          if(list.length>=400)return;
          const pi=await omDestIndex(it.dest);
          if(doc!==pdfDoc)return;
          if(pi>=0&&pi<vpages.length)list.push({t:it.title||'',lv:Math.min(2,lv),li:pi,oid:omOid(vpages[pi])});
          if(it.items&&it.items.length)await walk(it.items,lv+1);
        }
      }
      await walk(ol,0);
      if(doc!==pdfDoc)return;
      if(list.length&&!omItems.length){omItems=list;if($('omBox').style.display==='flex')omRender();}
    }catch(e){console.warn('Nhập mục lục:',e);}
  }
  function curViewPage(){
    const pa=$('pageArea');
    const mid=pa.scrollTop+pa.clientHeight*0.35;
    let best=0,bd=Infinity;
    pa.querySelectorAll('.vpage').forEach(b=>{const d=Math.abs(b.offsetTop-mid);if(d<bd){bd=d;best=+b.dataset.idx;}});
    return best;
  }
  function omGoto(i){
    const b=$('pageArea').querySelector('.vpage[data-idx="'+i+'"]');
    if(b)$('pageArea').scrollTop=Math.max(0,b.offsetTop-10);
  }
  function openOmBox(){
    if(!pdfDoc){alert(T('Mở một file PDF trước đã.'));return;}
    $('omBox').style.display='flex';
    document.body.classList.add('omopen');
    omRender();
  }
  window.openOmBox=openOmBox;
  function closeOmBox(){$('omBox').style.display='none';document.body.classList.remove('omopen');}
  function omChanged(){omTouched=true;markDirty();}
  function omRender(){
    const L=$('omList');if(!L)return;
    L.innerHTML='';
    if(!omItems.length){
      L.innerHTML='<div class="olMsg" style="padding:18px 10px">'+T('Chưa có mục nào. Cuộn tới trang cần đánh dấu rồi bấm ＋ Thêm trang hiện tại. Mỗi mục có 3 cấp (C1 → C3) để tạo cây mục lục.')+'</div>';
    }
    omItems.forEach((it,i)=>{
      const vi=omResolveIndex(it);
      const row=document.createElement('div');
      row.className='omRow'+(vi<0?' bad':'');
      row.style.marginLeft=(it.lv*18)+'px';
      row.innerHTML=
        '<button class="omLv" title="'+T('Đổi cấp mục (C1 → C2 → C3)')+'"></button>'+
        '<input class="omT" placeholder="Tiêu đề mục…">'+
        '<span class="omPw">Tr.<input class="omP" type="number" min="1"></span>'+
        '<button class="omCur" title="Gán trang đang xem">🎯</button>'+
        '<button class="omGo" title="Nhảy tới trang này">👁</button>'+
        '<button class="omUp" title="Chuyển lên">↑</button>'+
        '<button class="omDn" title="Chuyển xuống">↓</button>'+
        '<button class="omDel" title="Xóa mục">✕</button>';
      const q=sel=>row.querySelector(sel);
      q('.omLv').textContent='C'+(it.lv+1);
      q('.omT').value=it.t||'';
      q('.omP').max=vpages.length;
      q('.omP').value=vi>=0?vi+1:'';
      q('.omLv').onclick=()=>{it.lv=(it.lv+1)%3;omChanged();omRender();};
      q('.omT').oninput=e=>{it.t=e.target.value;omChanged();};
      q('.omT').onkeydown=e=>e.stopPropagation();
      q('.omP').onkeydown=e=>e.stopPropagation();
      q('.omP').onchange=e=>{
        const v=Math.round(+e.target.value);
        if(!(v>=1&&v<=vpages.length)){e.target.value=vi>=0?vi+1:'';return;}
        it.li=v-1;it.oid=omOid(vpages[v-1]);omChanged();omRender();
      };
      q('.omCur').onclick=()=>{const c=curViewPage();it.li=c;it.oid=omOid(vpages[c]);omChanged();omRender();};
      q('.omGo').onclick=()=>{const v=omResolveIndex(it);if(v>=0)omGoto(v);};
      q('.omUp').onclick=()=>{if(i>0){[omItems[i-1],omItems[i]]=[omItems[i],omItems[i-1]];omChanged();omRender();}};
      q('.omDn').onclick=()=>{if(i<omItems.length-1){[omItems[i+1],omItems[i]]=[omItems[i],omItems[i+1]];omChanged();omRender();}};
      q('.omDel').onclick=()=>{omItems.splice(i,1);omChanged();omRender();};
      L.appendChild(row);
    });
    $('omMsg').textContent=omItems.length?(T('Có # mục — sẽ ghi vào PDF khi bấm Lưu.').replace('#',omItems.length)):'';
  }
  function omAdd(child){
    if(!pdfDoc)return;
    const c=curViewPage();
    const sel=window.getSelection?String(window.getSelection()).trim():'';
    const t=(sel&&sel.length<=90)?sel:('Mục '+(omItems.length+1));
    let lv=0;
    if(omItems.length){lv=omItems[omItems.length-1].lv;if(child)lv=Math.min(2,lv+1);}
    omItems.push({t,lv,li:c,oid:omOid(vpages[c])});
    omChanged();omRender();
    const L=$('omList');L.scrollTop=L.scrollHeight;
    const inp=L.querySelector('.omRow:last-child .omT');
    if(inp){inp.focus();inp.select();}
  }
  async function writeOutlinePdf(out,idxs){
    if(!omItems.length)return;
    const flat=[];
    for(const it of omItems){
      const vi=omResolveIndex(it);if(vi<0)continue;
      const k=idxs.indexOf(vi);if(k<0)continue;
      flat.push({t:(it.t||'').trim()||('Trang '+(vi+1)),lv:it.lv|0,k});
    }
    if(!flat.length)return;
    let prev=-1;
    for(const f of flat){if(f.lv>prev+1)f.lv=prev+1;prev=f.lv;}
    const rootKids=[],stack=[{kids:rootKids,lv:-1}];
    for(const f of flat){
      while(stack.length>1&&stack[stack.length-1].lv>=f.lv)stack.pop();
      const node={t:f.t,k:f.k,lv:f.lv,kids:[]};
      stack[stack.length-1].kids.push(node);stack.push(node);
    }
    const ctx=out.context,N=PDFLib.PDFName,H=PDFLib.PDFHexString;
    const pages=out.getPages();
    const cnt=n=>n.kids.reduce((sm,c)=>sm+1+cnt(c),0);
    const rootRef=ctx.nextRef();
    function emit(nodes,parentRef){
      const refs=nodes.map(()=>ctx.nextRef());
      nodes.forEach((n,i)=>{
        const pg=pages[n.k];
        const d={Title:H.fromText(n.t),Parent:parentRef,
                 Dest:[pg.ref,N.of('XYZ'),null,pg.getSize().height,null]};
        if(i>0)d.Prev=refs[i-1];
        if(i<nodes.length-1)d.Next=refs[i+1];
        if(n.kids.length){
          const kr=emit(n.kids,refs[i]);
          d.First=kr[0];d.Last=kr[kr.length-1];d.Count=cnt(n);
        }
        ctx.assign(refs[i],ctx.obj(d));
      });
      return refs;
    }
    const top=emit(rootKids,rootRef);
    ctx.assign(rootRef,ctx.obj({Type:N.of('Outlines'),First:top[0],Last:top[top.length-1],
      Count:rootKids.reduce((sm,c)=>sm+1+cnt(c),0)}));
    out.catalog.set(N.of('Outlines'),rootRef);
    out.catalog.set(N.of('PageMode'),N.of('UseOutlines'));
  }
  $('olEditBtn').onclick=()=>openOmBox();
  $('omClose').onclick=closeOmBox;
  $('omAdd').onclick=()=>omAdd(false);
  $('omAddChild').onclick=()=>omAdd(true);
  $('omImport').onclick=async()=>{
    if(omItems.length&&!confirm(T('Thay danh sách hiện tại bằng mục lục đang nhúng trong file?')))return;
    omItems=[];
    await omAutoImport();
    omRender();
    if(!omItems.length)$('omMsg').textContent=T('File này chưa có mục lục nhúng sẵn — hãy tự thêm mục.');
  };
  $('omClear').onclick=()=>{
    if(!omItems.length)return;
    if(confirm(T('Xóa toàn bộ mục lục? (Sau khi lưu, file sẽ không còn mục lục)'))){omItems=[];omChanged();omRender();}
  };