
  /* v4.3.4: workerSrc của pdf.js được đặt trong khối nạp lười ở index.html (chạm pdfjsLib ở đây sẽ nạp thư viện ngay lúc mở app) */
  const $=id=>document.getElementById(id);
  /* v2.48 SafeStorage: storage có thể bị chặn (file://, privacy mode, WebView policy).
     Mọi truy cập persistent storage phải đi qua lớp này để bootstrap không thể chết giữa chừng. */
  const LS={
    get(k,d=null){try{const v=localStorage.getItem(k);return v==null?d:v;}catch(_){return d;}},
    set(k,v){try{localStorage.setItem(k,String(v));return true;}catch(_){return false;}},
    remove(k){try{localStorage.removeItem(k);return true;}catch(_){return false;}},
    json(k,d=null){try{const v=localStorage.getItem(k);return v==null?d:(JSON.parse(v)??d);}catch(_){return d;}},
    keys(){try{const a=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k!=null)a.push(k);}return a;}catch(_){return [];}}
  };
  window.EasyPDFSafeStorage=LS;
  const DPR=()=>Math.max(1,Math.min(2,window.devicePixelRatio||1));
  const PDF_OPTS={updateMetadata:false}; // v2.68: KHÔNG ignore encryption — PDF mã hóa phải đi đường raster an toàn
  /* ================= ĐA NGÔN NGỮ ================= */
  let I18N={},LANG='en',i18nBusy=false,i18nDynTimer=0;
  const normT=s=>String(s).replace(/\u00a0/g,' ').replace(/\s+/g,' ').trim();
  /* Hindi (hi) giữ trong từ điển riêng I18N_HI: nhiều module nạp từ điển SAU và ghi đè nguyên mục (Object.assign),
     nên bản hi gắn vào I18N[k] sẽ bị mất. pickL luôn tra I18N_HI khi đang ở Hindi. */
  const I18N_HI={};
  /* v3.26: Português (Brasil) giữ trong từ điển riêng I18N_PT (cùng lý do như I18N_HI) — nguồn: tools/i18n-326 → modules-3.26/i18n-pt326.js */
  const I18N_PT={};
  function pickL(e,k){
    if(LANG==='pt'){const p=I18N_PT[k];if(p)return p;}
    if(!e)return null;
    if(LANG==='hi'){const h=e.hi||I18N_HI[k];if(h)return h;}
    return e[LANG]||e.en||null;
  }
  function T(vi){
    const k=normT(vi),e=I18N[k];
    if(LANG==='pt'&&I18N_PT[k])return I18N_PT[k];
    if(LANG==='vi'||!e)return vi;
    return pickL(e,k)||vi; // v2.49: ngôn ngữ mới thiếu key sẽ rơi về English, không rơi ngược về tiếng Việt
  }
  /* v3.09: dịch theo ĐOẠN CON. Thông báo ghép chuỗi hoặc Error.message tiếng Việt (vd. 'Lỗi: '+e.message) không khớp
     nguyên khoá nên trước đây hiện nguyên tiếng Việt khi đang ở English. trSub thay từng đoạn đã có trong từ điển. */
  const VI_RX=/[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i;
  let _subN=-1,_subKeys=[];
  function trSub(s){
    if(LANG==='vi'||s==null)return s;
    s=String(s);if(!VI_RX.test(s))return s;
    const n=Object.keys(I18N).length;
    if(n!==_subN){_subN=n;_subKeys=Object.keys(I18N).filter(k=>(k.length>=6||/:$/.test(k))&&VI_RX.test(k)&&!/\n/.test(k)).sort((a,b)=>b.length-a.length);}
    return s.split('\n').map(line=>{
      if(!VI_RX.test(line))return line;
      const lk=normT(line),e=I18N[lk],et=pickL(e,lk);
      if(et){const lead=(line.match(/^\s*/)||[''])[0],tail=(line.match(/\s*$/)||[''])[0];return lead+et.trim()+tail;}
      for(const k of _subKeys){
        if(line.indexOf(k)<0)continue;
        const tr=pickL(I18N[k],k);if(tr)line=line.split(k).join(tr.trim());   /* khoảng trắng quanh đoạn đã có sẵn trong câu gốc */
        if(!VI_RX.test(line))break;
      }
      return line;
    }).join('\n');
  }
  window.trSub=trSub;
  (function(){   // hộp thoại hệ thống cũng được dịch
    const A=window.alert.bind(window),C=window.confirm.bind(window),P=window.prompt.bind(window);
    window.alert=m=>A(trSub(m));window.confirm=m=>C(trSub(m));window.prompt=(m,d)=>P(trSub(m),d);
  })();
  function i18nCapture(){
    document.querySelectorAll('body *').forEach(el=>{
      if(el.closest('script,style,#ecChips,.noI18n'))return;   // chip hạng mục: chữ người dùng nhập, tự dịch riêng
      el.childNodes.forEach((n,i)=>{
        if(n.nodeType===3&&normT(n.nodeValue)&&/[A-Za-zÀ-ỹ]/.test(n.nodeValue)){
          if(!n.__vi)n.__vi=n.nodeValue;
        }
      });
      ['title','placeholder','aria-label'].forEach(at=>{
        const v=el.getAttribute&&el.getAttribute(at),dk='vi'+at.replace(/-([a-z])/g,(_,c)=>c.toUpperCase());
        if(v&&normT(v)&&!el.dataset[dk])el.dataset[dk]=v;
      });
    });
  }
  /* v4.3.4: lúc khởi động mỗi module gọi i18nApply (10–14 lần, mỗi lần duyệt cả cây giao diện). Trong lúc nạp chỉ đánh dấu,
     app-19 (module cuối) gọi __i18nBootEnd để dịch ĐÚNG MỘT lần. Sau đó i18nApply chạy ngay như cũ. */
  window.__i18nBoot=true;window.__i18nPend=false;
  window.__i18nBootEnd=function(){window.__i18nBoot=false;if(window.__i18nPend){window.__i18nPend=false;i18nApplyNow();}};
  function i18nApply(){
    if(window.__i18nBoot){window.__i18nPend=true;return;}
    i18nApplyNow();
  }
  function i18nApplyNow(){
    if(i18nBusy)return;i18nBusy=true;
    /* Tạm ngắt bộ theo dõi trong lúc ghi: nếu không, chính thay đổi do hàm này
       tạo ra sẽ kích hoạt lại nó -> vòng lặp vô tận, máy nóng và hao pin. */
    const obs=window.__easyI18nObserver;
    if(obs){try{obs.disconnect();}catch(_){}}
    try{document.querySelectorAll('body *').forEach(el=>{
      if(el.closest('script,style,#ecChips,.noI18n'))return;
      if(el.closest('#ovDoc'))return;              // nội dung Word/Excel: không dịch
      el.childNodes.forEach(n=>{
        if(n.nodeType===3&&n.__vi){
          const src=n.__vi,key=normT(src);
          const tr=(LANG==='vi')?src:(pickL(I18N[key],key)||trSub(src.trim()));
          let want=src;
          if(tr!==src){
            const lead=(src.match(/^\s*/)||[''])[0],tail=(src.match(/\s*$/)||[''])[0];
            want=lead+tr+tail;
          }
          if(n.nodeValue!==want)n.nodeValue=want;   // chỉ ghi khi thật sự khác
        }
      });
      ['title','placeholder','aria-label'].forEach(at=>{
        const dk='vi'+at.replace(/-([a-z])/g,(_,c)=>c.toUpperCase()),src=el.dataset&&el.dataset[dk];
        if(!src)return;
        const want=T(src);
        if(el.getAttribute(at)!==want)el.setAttribute(at,want);
      });
    });
    if(document.documentElement.lang!==LANG)document.documentElement.lang=LANG;
    }finally{
      i18nBusy=false;
      if(obs){try{obs.observe(document.body,{subtree:true,childList:true,characterData:true,
        attributes:true,attributeFilter:['title','placeholder','aria-label']});}catch(_){}}
    }
  }
  function setLang(code,auto){   /* auto=true: do app tự nhận từ điện thoại; gọi từ cờ/ô chọn = người dùng tự chọn */
    LANG=code;
    LS.set('ccpdf_lang',code);
    if(!auto)LS.set('ccpdf_lang_manual','1');
    const s=$('langSel');if(s&&s.value!==code)s.value=code;
    i18nApply();
    if(window.refreshTransChips)refreshTransChips();
    if(window.syncLangBtn)syncLangBtn();
    if(window.retitleDyn)retitleDyn();
    if(window.syncAria)syncAria();       // nhãn dựng bằng mã phải đặt lại theo ngôn ngữ mới
    if(window.relayoutBar)setTimeout(relayoutBar,0);
    if(window.peRenderPhoto)try{window.peRenderPhoto();}catch(_){}
    if(window.easyRcRerender)window.easyRcRerender();   /* v2.91 */
    if(window.easyQrRerender)window.easyQrRerender();   /* v2.93 */
    if(window.easyCamRerender)window.easyCamRerender(); /* v3.08 */
    if(window.easyScanRerender)try{window.easyScanRerender();}catch(_){}   /* 3.26: nhãn Scan dịch lại khi đổi ngôn ngữ */
    if(window.easyReadRetitle)try{window.easyReadRetitle();}catch(_){}   /* 3.26: nút Chế độ đọc */
  }
  window.easyT=k=>T(k);   /* 3.26: cho module ở phạm vi riêng (read314) dịch theo ngôn ngữ hiện tại */
  function ensureControlAria(){
    document.querySelectorAll('input,select,textarea').forEach((el,i)=>{
      if(el.getAttribute('aria-label')||el.getAttribute('aria-labelledby'))return;
      const lab=el.id&&[...document.querySelectorAll('label[for]')].find(x=>x.htmlFor===el.id);if(lab)return;
      const hint=el.getAttribute('title')||el.getAttribute('placeholder')||el.name||el.id||((el.type||el.tagName)+' '+(i+1));
      el.setAttribute('aria-label',hint);
    });
  }
  ensureControlAria();
  /* Banner thông báo phía trên */
  let tnTimer=null;
  function showNotice(msg,ms){
    const b=$('topNotice');
    $('tnText').textContent=trSub(msg);
    if(window.easyPlaceNotice)easyPlaceNotice(b);   /* v3.15: đặt dưới thanh công cụ, trên mọi lớp */
    b.classList.add('show');
    clearTimeout(tnTimer);
    if(ms!==0)tnTimer=setTimeout(()=>b.classList.remove('show'),ms||7000);
  }
  function hideNotice(){clearTimeout(tnTimer);$('topNotice').classList.remove('show');}
  /* Độ phân giải vẽ trang: luôn bám mật độ điểm ảnh THẬT của màn hình, cộng lấy mẫu dư
     cho nét chữ; có trần bộ nhớ để không vỡ canvas khi phóng lớn. */
  const MOBILE_ENV=()=>matchMedia('(max-width:860px)').matches||matchMedia('(pointer:coarse)').matches;
  const RQ={
    ss:MOBILE_ENV()?1.22:1.35,
    budget:MOBILE_ENV()?((navigator.deviceMemory&&navigator.deviceMemory<=4)?6e6:8e6):((navigator.deviceMemory&&navigator.deviceMemory<=4)?10e6:18e6),
    maxDim:MOBILE_ENV()?8192:11000
  };
  function renderScaleFor(cssW,cssH){
    const dev=Math.max(1,Math.min(3,window.devicePixelRatio||1));
    const area=Math.max(1,cssW*cssH);
    /* v2.76: trần điểm ảnh/cạnh là ràng buộc cứng. Sàn 0.35 chỉ để giữ nét khi còn
       chỗ trong ngân sách; nếu trần thấp hơn sàn thì trần thắng, nếu không việc
       giới hạn bộ nhớ coi như không có tác dụng trên trang A0/A1 phóng to. */
    /* v2.77: bỏ hẳn sàn 0.02 — trần tính được là ràng buộc cứng tuyệt đối. */
    const w=Number.isFinite(cssW)&&cssW>0?cssW:1,h=Number.isFinite(cssH)&&cssH>0?cssH:1;
    let cap=Math.min(Math.sqrt(RQ.budget/Math.max(1,w*h)),RQ.maxDim/Math.max(1,w,h));
    if(!Number.isFinite(cap)||cap<=0)cap=1e-6;
    const q=Math.min(dev*RQ.ss,cap);
    return Math.max(Math.min(0.35,cap),q);
  }
  /* ================= v2.90: MỞ TỆP NẶNG TRÊN ĐIỆN THOẠI =================
     Chỉ chạm đường MỞ và XEM tài liệu; chỉnh sửa / gộp / tách / chuyển đổi / lưu giữ nguyên.
     1) Tệp chọn bằng nút trong app (>=16 MB): pdf.js đọc theo khúc qua PDFDataRangeTransport + File.slice,
        không nạp nguyên tệp vào RAM. Tệp nhỏ giữ đường cũ.
     2) Đọc theo khúc hỏng mà tệp vượt ngưỡng RAM của máy: báo rõ, KHÔNG lặng lẽ nạp cả tệp.
     3) Hàng đợi vẽ: trang đang nhìn trước, thumbnail sau; điện thoại vẽ 1 trang mỗi lần.
     4) Lớp chữ dựng sau khi trang đã vẽ xong và chỉ cho trang trong vùng nhìn.
     5) Quét đặc tính tài liệu (đính kèm, đích điều hướng, chú thích có sẵn) + nhập mục lục chạy nền
        SAU khi trang đầu đã hiện. Biểu mẫu / chữ ký số vẫn kiểm tra ngay lúc mở như cũ.
     6) Chế độ xem nhẹ tự bật (tệp lớn, rất nhiều trang, hoặc lần mở trước bị Android dừng)
        + cờ chống crash lặp lại. */
  const EASY_MB=1048576,EASY_RANGE_MIN=16*EASY_MB,EASY_LITE_PAGES=1500,EASY_TL_MAX=15000;
  function easyDevGB(){const d=+navigator.deviceMemory;return d>0?d:4;}
  /* Trần nạp NGUYÊN tệp vào RAM (chỉ dùng khi đọc theo khúc hỏng). Máy tính: không giới hạn. */
  function easyFullLoadMax(){if(!MOBILE_ENV())return Infinity;const g=easyDevGB();return (g<=2?40:g<=4?120:250)*EASY_MB;}
  /* Dung lượng tự bật chế độ xem nhẹ. Máy tính: không tự bật theo dung lượng. */
  function easyLiteSizeMin(){if(!MOBILE_ENV())return Infinity;const g=easyDevGB();return (g<=2?60:g<=4?120:200)*EASY_MB;}
  /* Trần điểm ảnh của MỘT ảnh trong PDF — chỉ áp khi lần mở trước bị dừng (van an toàn). */
  function easyImgCapPx(){const g=easyDevGB();return g<=2?50e6:g<=4?100e6:160e6;}
  function easyPdfImgOpts(dec){return dec&&dec.imgCap?{maxImageSize:easyImgCapPx()}:{};}
  function easyIsUserCancel(e){return !!e&&String(e.message||'')===T('Đã hủy mở PDF được bảo vệ.');}
  function easyIfcStreamName(n){return /\.(ifc|ifclite|glb|gltf|stl|obj|stp|step|fbx)$/i.test(String(n||''));}   /* v3.17: + mô hình 3D ngoài IFC (trình xem tự tải cả tệp từ địa chỉ này) */
  function easyIfcStreamOK(){return /Android/i.test(navigator.userAgent||'')&&typeof window.easyIfcRoute==='function';}

  /* ---------- Chế độ xem nhẹ + cờ chống crash ---------- */
  const easyLite={on:false,reasons:[],imgCap:false};
  const EASY_RQ0={budget:RQ.budget,ss:RQ.ss};
  const EASY_GUARD='easy_open_guard_v290',EASY_CRASHED='easy_heavy_crashed_v290';
  let easyLastFile=null,easyGuardT=0;
  function easyFileKey(f){return String((f&&f.name)||'')+'|'+((f&&+f.size)||0);}
  function easyCrashedList(){const a=LS.json(EASY_CRASHED,[]);return Array.isArray(a)?a:[];}
  function easySetCrashed(k,on){if(!k)return;const a=easyCrashedList().filter(x=>x!==k);if(on)a.unshift(k);LS.set(EASY_CRASHED,JSON.stringify(a.slice(0,20)));}
  function easyGuardSet(f){clearTimeout(easyGuardT);LS.set(EASY_GUARD,JSON.stringify({k:easyFileKey(f),n:String((f&&f.name)||''),t:Date.now()}));}
  function easyGuardClear(){clearTimeout(easyGuardT);LS.remove(EASY_GUARD);}
  (function(){ /* Khởi động: cờ còn nguyên = lần trước app bị dừng giữa lúc mở tệp. */
    const g=LS.json(EASY_GUARD,null);if(!g||!g.k)return;
    LS.remove(EASY_GUARD);easySetCrashed(g.k,true);
    setTimeout(()=>{try{showNotice(T('Lần trước EasyPDF bị dừng khi đang mở tệp này (thường do thiếu bộ nhớ). Lần mở tới sẽ dùng chế độ xem nhẹ: ')+(g.n||''),9000);}catch(_){}},1500);
  })();
  function easyDecideLite(f,opts){
    const k=easyFileKey(f),mode=opts&&opts.__easyLite;
    if(mode==='off'){easySetCrashed(k,false);return {on:false,reasons:[],imgCap:false,mode};}
    const r=[];let img=false;
    if(easyCrashedList().includes(k)){r.push('crash');img=true;}
    if((+(f&&f.size)||0)>=easyLiteSizeMin())r.push('size');
    return {on:r.length>0,reasons:r,imgCap:img,mode};
  }
  function easyCommitLite(dec,f){
    easyLastFile=f;
    const r=dec.reasons.slice();
    if(dec.mode!=='off'&&MOBILE_ENV()&&numPages>=EASY_LITE_PAGES)r.push('pages');
    easySetLite(r.length>0,r,dec.imgCap);
    if(r.includes('crash'))setTimeout(()=>{if(easyLite.on&&easyLastFile===f)showNotice(T('Đang mở ở chế độ xem nhẹ vì lần trước tệp này làm EasyPDF dừng. Ảnh quét quá lớn có thể không hiển thị.'),8000);},1200);
  }
  function easySetLite(on,reasons,img){
    easyLite.on=!!on;easyLite.reasons=on?(reasons||[]):[];easyLite.imgCap=!!(on&&img);
    RQ.budget=on?Math.min(EASY_RQ0.budget,4e6):EASY_RQ0.budget;
    RQ.ss=on?Math.min(EASY_RQ0.ss,1):EASY_RQ0.ss;
    try{document.body.classList.toggle('easyLite',easyLite.on);}catch(_){}
    easyLiteBadge();
  }
  function easyLiteReasonText(){
    const m={crash:T('lần trước tệp này làm app dừng'),size:T('tệp dung lượng lớn'),pages:T('tài liệu rất nhiều trang')};
    return easyLite.reasons.map(x=>m[x]||x).join(', ');
  }
  function easyLiteBadge(){
    let b=document.getElementById('easyLiteBadge');
    if(!easyLite.on||!pdfDoc){if(b)b.style.display='none';return;}
    if(!b){
      if(!document.getElementById('easyLiteCss')){
        const st=document.createElement('style');st.id='easyLiteCss';
        st.textContent='#easyLiteBadge{position:fixed;z-index:85;left:10px;top:calc(env(safe-area-inset-top,0px) + 64px);display:flex;align-items:center;gap:6px;'
          +'padding:4px 5px 4px 11px;border-radius:18px;background:rgba(25,45,65,.88);color:#fff;font-size:12px;font-weight:700;line-height:1.2;'
          +'box-shadow:0 2px 8px rgba(0,0,0,.25);max-width:calc(100vw - 20px);pointer-events:auto}'
          +'#easyLiteBadge .t{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
          +'#easyLiteBadge button{border:none;border-radius:12px;padding:3px 10px;font-size:11.5px;font-weight:700;cursor:pointer;background:#fff;color:#1d3a52;min-height:0;height:auto;width:auto}'
          +'#easyLiteBadge button.x{background:transparent;color:#fff;padding:3px 7px}'
          +'body.ifcOpen #easyLiteBadge,body.reading #easyLiteBadge{display:none!important}'
          +'@media (max-width:860px),(pointer:coarse){#easyLiteBadge{top:calc(var(--mobile-top-h,56px) + env(safe-area-inset-top,0px) + 8px)}}';
        document.head.appendChild(st);
      }
      b=document.createElement('div');b.id='easyLiteBadge';b.setAttribute('role','status');
      b.innerHTML='<span class="t"></span><button type="button" class="off"></button><button type="button" class="x">✕</button>';
      document.body.appendChild(b);
      b.querySelector('.off').addEventListener('click',ev=>{ev.stopPropagation();easyLiteTurnOff();});
      b.querySelector('.x').addEventListener('click',ev=>{ev.stopPropagation();b.style.display='none';});
    }
    b.style.display='';
    b.querySelector('.t').textContent='⚡ '+T('Chế độ xem nhẹ');
    b.querySelector('.off').textContent=T('Tắt');
    b.querySelector('.x').setAttribute('aria-label',T('Ẩn'));
    b.title=T('Đang bật vì: ')+easyLiteReasonText();
  }
  async function easyLiteTurnOff(){
    if(!pdfDoc||!easyLite.on)return;
    if(easyLite.imgCap&&easyLastFile){
      /* Trần ảnh là tham số lúc mở tài liệu nên phải mở lại tệp. */
      if(!confirm(T('Mở lại tệp ở chế độ thường? Nếu máy thiếu bộ nhớ, app có thể bị dừng như lần trước.')))return;
      await loadFile(easyLastFile,{candidateHandle:fileHandle,__easyLite:'off'});
      return;
    }
    easySetCrashed(easyFileKey(easyLastFile),false);
    easySetLite(false,[],false);
    try{rerenderPages();}catch(_){}
  }
  /* v2.93: thoát/xuống nền SAU khi trang đầu đã hiện thì không phải crash → xóa cờ (trước đó mở rồi thoát trong 3 giây bị báo nhầm là crash). */
  document.addEventListener('visibilitychange',()=>{try{if(document.visibilityState==='hidden'&&easyFP&&easyFP.painted)easyGuardClear();}catch(_){}});
  function easyOnClose(){try{easyRcOnClose();}catch(_){}easyGuardClear();easySetLite(false,[],false);easyLastFile=null;easyCatScan=null;easyResetFirstPaint(-1);}

  /* ---------- Trang đầu đã hiện -> chạy việc nền ---------- */
  let easyFP={id:-1,done:false,painted:false,cbs:[]};
  function easyResetFirstPaint(id){
    const old=easyFP.cbs;easyFP={id,done:false,painted:false,cbs:[]};
    old.forEach(f=>{try{f();}catch(_){}});             // việc của tài liệu cũ tự thoát (kiểm tra id)
    if(id>=0)setTimeout(()=>easyFirePaint(id),8000);    // trang đầu quá chậm: vẫn chạy việc nền sau 8 giây
  }
  function easyFirePaint(id){if(easyFP.id!==id||easyFP.done)return;easyFP.done=true;const c=easyFP.cbs;easyFP.cbs=[];c.forEach(f=>{try{f();}catch(e){console.warn(e);}});}
  function easyAfterFirstPaint(fn){
    const id=pdfDocId,w=()=>{if(pdfDocId===id)fn();};
    if(easyFP.id===id&&!easyFP.done)easyFP.cbs.push(w);else setTimeout(w,0);
  }
  function easyNoteFirstPaint(){
    const id=pdfDocId;
    if(easyFP.id!==id||easyFP.painted)return;
    easyFP.painted=true;easyFirePaint(id);
    clearTimeout(easyGuardT);easyGuardT=setTimeout(()=>{if(pdfDocId===id)easyGuardClear();},3000);
  }
  let easyCatScan=null;
  function easyScheduleCatalogScan(){
    const id=pdfDocId,doc=pdfDoc;let done=null;
    easyCatScan=new Promise(r=>{done=r;});
    const go=async()=>{
      try{
        await new Promise(r=>setTimeout(r,easyLite.on?1500:400));
        if(pdfDocId!==id||pdfDoc!==doc)return;
        const f=await inspectPdfSpecialFeatures(doc,{parts:'catalog',maxAnnPages:easyLite.on?8:40});
        if(pdfDocId!==id||pdfDoc!==doc)return;
        docSpecialFeatures=Object.assign({},docSpecialFeatures,{attachments:f.attachments,pageLabels:f.pageLabels,namedDestinations:f.namedDestinations,existingAnnotations:f.existingAnnotations});
        if(!docHasDigitalSignatures&&!docWasEncrypted&&!docHasInteractiveForms){
          const s=specialFeatureSummary();
          if(s)showNotice(T('PDF có cấu trúc đặc biệt: ')+s+T('. Save thông thường sẽ cố giữ nguyên các cấu trúc này.'),6000);
        }
      }catch(e){console.warn('Quét đặc tính PDF (nền):',e);}
      finally{done();}
    };
    /* Không dùng easyAfterFirstPaint (nó bỏ qua khi tài liệu đã đổi) để promise LUÔN được giải quyết. */
    if(easyFP.id===id&&!easyFP.done)easyFP.cbs.push(go);else setTimeout(go,0);
  }
  async function easyAwaitCatalogScan(){
    const p=easyCatScan;if(!p)return;
    try{await Promise.race([p,new Promise(r=>setTimeout(r,20000))]);}catch(_){}
  }

  /* ---------- Đọc PDF chọn từ nút trong app theo từng khúc ---------- */
  function easyMakeFileRange(file){
    const tr=new pdfjsLib.PDFDataRangeTransport(file.size,null);
    tr.__failed=null;tr.__loaded=false;tr.__onFail=null;
    tr.requestDataRange=function(begin,end){
      const rd=()=>file.slice(begin,end).arrayBuffer();
      rd().catch(()=>new Promise(r=>setTimeout(r,300)).then(rd)).then(buf=>{
        tr.onDataRange(begin,new Uint8Array(buf));
      }).catch(e=>{
        tr.__failed=e||new Error('read failed');
        console.warn('Đọc khúc tệp lỗi:',begin,end,e);
        if(!tr.__loaded){try{tr.__onFail&&tr.__onFail(e);}catch(_){}return;}
        /* Đang xem mà mất quyền đọc tệp: trả khối rỗng để pdf.js báo lỗi trang thay vì treo. */
        try{showNotice(T('Không đọc được một phần tệp gốc (tệp có thể đã bị xoá, di chuyển hoặc mất quyền đọc). Hãy mở lại tệp.'),8000);}catch(_){}
        try{tr.onDataRange(begin,new Uint8Array(Math.max(0,end-begin)));}catch(_){}
      });
    };
    return tr;
  }
  async function easyLoadPdfFromFile(file,loadInfo,dec){
    const size=+file.size||0,img=easyPdfImgOpts(dec);
    if(size>=EASY_RANGE_MIN&&typeof file.slice==='function'&&window.pdfjsLib&&pdfjsLib.PDFDataRangeTransport){
      const tr=easyMakeFileRange(file);let task=null;
      tr.__onFail=()=>{try{task&&task.destroy();}catch(_){}};
      try{
        const doc=await loadPdfJsWithPassword(Object.assign({range:tr,rangeChunkSize:1<<18,disableAutoFetch:true,disableStream:true,isEvalSupported:false},img),
          loadInfo,{onTask:t=>{task=t;if(tr.__failed)tr.__onFail();}});
        tr.__loaded=true;
        return doc;
      }catch(e){
        if(easyIsUserCancel(e)||(e&&e.name==='PasswordException'&&!tr.__failed))throw e;
        console.warn('Đọc theo khúc thất bại, thử nạp cả tệp:',tr.__failed||e);
        if(size>easyFullLoadMax())throw new Error(T('Không đọc được tệp theo từng phần, và tệp quá lớn để nạp toàn bộ vào bộ nhớ của máy này.'));
      }
    }
    const buf=new Uint8Array(await file.arrayBuffer());
    return await loadPdfJsWithPassword(Object.assign({data:buf,isEvalSupported:false},img),loadInfo);
  }

  /* ---------- Hàng đợi vẽ: trang đang nhìn trước, thumbnail sau ---------- */
  const easyQ={run:0,items:[]};
  let easyQScheduled=false;
  function easyQLimit(){return (MOBILE_ENV()||easyLite.on)?1:2;}
  function easyQRoot(kind){return kind==='page'?$('pageArea'):kind==='thumb'?$('thumbbar'):$('grid');}
  function easyQGeom(kind,el){
    const root=easyQRoot(kind);if(!root||!el||!el.isConnected)return null;
    const rr=root.getBoundingClientRect();if(!(rr.width>0&&rr.height>0))return null;
    const r=el.getBoundingClientRect();
    /* keep >= rootMargin của IntersectionObserver (600/300/200 px) để không vòng lặp bỏ-xếp hàng. */
    const keep=kind==='page'?Math.max(700,root.clientHeight*((typeof vZoom==='number'&&vZoom>1.6)?1.5:3)):Math.max(600,root.clientHeight*3);
    const near=!(r.bottom<rr.top-keep||r.top>rr.bottom+keep||r.right<rr.left-keep||r.left>rr.right+keep);
    /* Ưu tiên: phần tử đang nằm trong vùng nhìn (khoảng cách 0) trước, rồi gần mép trên vùng nhìn nhất;
       hoà nhau thì theo thứ tự trang. */
    const gap=Math.max(0,rr.top-r.bottom,r.top-rr.bottom,rr.left-r.right,r.left-rr.right);
    const ord=+(el.dataset.idx!=null?el.dataset.idx:(el.dataset.page||0))||0;
    const d=gap*100+Math.min(1e5,Math.abs(r.top-rr.top))+ord*1e-3;
    return {near,d};
  }
  function easyEnqueue(el,kind,run,requeue){
    if(!el)return Promise.resolve(false);
    if(el._easyQ)return el._easyQ;
    let res=null;const p=new Promise(r=>{res=r;});
    el._easyQ=p;easyQ.items.push({el,kind,run,requeue,res});
    easyQPump();
    return p;
  }
  function easyQPump(){if(easyQScheduled)return;easyQScheduled=true;Promise.resolve().then(()=>{easyQScheduled=false;easyQPumpNow();});}
  function easyQDrop(it){it.el._easyQ=null;try{if(it.el.isConnected&&it.requeue)it.requeue();}catch(_){}it.res(false);}
  function easyQPumpNow(){
    while(easyQ.run<easyQLimit()&&easyQ.items.length){
      const keep=[];let best=null,bd=Infinity;
      for(const it of easyQ.items){
        const g=easyQGeom(it.kind,it.el);
        if(!g||!g.near){easyQDrop(it);continue;}
        keep.push(it);
        const d=(it.kind==='page'?0:1e7)+g.d;
        if(d<bd){bd=d;best=it;}
      }
      easyQ.items=keep.filter(it=>it!==best);
      if(!best)break;
      const it=best;it.el._easyQ=null;it.el._easyBusy=true;easyQ.run++;
      Promise.resolve().then(it.run).catch(e=>console.warn('Vẽ trang/thumbnail:',e)).then(()=>{
        it.el._easyBusy=false;easyQ.run--;it.res(true);easyQPump();
      });
    }
  }
  function drawPage(box){return easyEnqueue(box,'page',()=>easyDrawPageNow(box),()=>{if(pObs)pObs.observe(box);});}
  function drawThumb(card){return easyEnqueue(card,'thumb',()=>easyDrawThumbNow(card),()=>{if(tObs)tObs.observe(card);});}
  function renderThumb(card,doc,pos,phSel){return easyEnqueue(card,'grid',()=>(doc===pdfDoc?easyRenderThumbNow(card,doc,pos,phSel):null),()=>{if(observer)observer.observe(card);});}
  /* Trang đang hiện ở vùng xem chính thì thumbnail KHÔNG được cleanup() — tránh parse lại trang nặng. */
  function easyPageInUse(pnum){
    for(const b of document.querySelectorAll('#pageArea .vpage[data-r="1"],#pageArea .vpage[data-r="2"]'))if(b._page&&b._page.pageNumber===pnum)return true;
    return false;
  }

  /* ---------- Lớp chữ: dựng sau, chỉ cho trang trong vùng nhìn ---------- */
  function easyInView(box){
    const pa=$('pageArea');if(!pa||!box.isConnected)return false;
    const rr=pa.getBoundingClientRect(),r=box.getBoundingClientRect(),m=pa.clientHeight*0.5;
    return !(r.bottom<rr.top-m||r.top>rr.bottom+m);
  }
  function easyQueueTextLayer(box,page,tl,v){
    box._easyTL={page,tl,v,docId:pdfDocId};
    clearTimeout(box._easyTLT);
    box._easyTLT=setTimeout(()=>easyBuildTextLayer(box),easyLite.on?700:200);
  }
  function easyBuildTextLayer(box){
    const j=box&&box._easyTL;if(!j)return;
    if(!box.isConnected||box.dataset.r!=='1'||box._page!==j.page||!j.tl.isConnected||j.docId!==pdfDocId){box._easyTL=null;return;}
    if(!easyInView(box))return;                         // giữ việc lại, cuộn tới sẽ dựng
    box._easyTL=null;
    if(easyLite.on){
      /* Bản vẽ CAD có thể có hàng chục nghìn chữ/trang: quá nhiều thì bỏ lớp chữ ở chế độ nhẹ. */
      j.page.getTextContent().then(tc=>{
        if(!j.tl.isConnected||box._page!==j.page)return;
        if(((tc&&tc.items)||[]).length>EASY_TL_MAX){box.dataset.tl='big';return;}
        pdfjsLib.renderTextLayer({textContentSource:tc,container:j.tl,viewport:j.v,textDivs:[]}).promise.catch(()=>{});
      }).catch(()=>{});
    }else{
      try{pdfjsLib.renderTextLayer({textContentSource:j.page.streamTextContent(),container:j.tl,viewport:j.v,textDivs:[]}).promise.catch(()=>{});}catch(_){}
    }
  }
  function easySweepTextLayers(){document.querySelectorAll('#pageArea .vpage[data-r="1"]').forEach(b=>{if(b._easyTL)easyBuildTextLayer(b);});}
  (function(){
    const pa=$('pageArea');if(!pa)return;let t=0;
    pa.addEventListener('scroll',()=>{clearTimeout(t);t=setTimeout(easySweepTextLayers,easyLite.on?500:180);},{passive:true});
  })();

  /* ---------- Lưới Tách trang: gỡ thumbnail ở xa (thanh thumbnail bên trái đã có cơ chế này) ---------- */
  (function(){
    const g=$('grid');if(!g)return;let t=0;
    g.addEventListener('scroll',()=>{
      clearTimeout(t);t=setTimeout(()=>{
        const gr=g.getBoundingClientRect(),keep=Math.max(600,g.clientHeight*3);
        g.querySelectorAll('.card[data-r="1"]').forEach(c=>{
          if(c._easyBusy)return;
          const r=c.getBoundingClientRect();if(!(r.bottom<gr.top-keep||r.top>gr.bottom+keep))return;
          const cvs=c.querySelectorAll('canvas');if(!cvs.length)return;
          cvs.forEach(cv=>{cv.width=1;cv.height=1;cv.remove();});
          if(!c.querySelector('.ph')){const ph=document.createElement('span');ph.className='ph';ph.textContent=T('Trang')+' '+c.dataset.page;c.insertBefore(ph,c.firstChild);}
          c.dataset.r='0';if(observer)observer.observe(c);
        });
      },180);
    },{passive:true});
  })();
  /* ================= HẾT v2.90 TỆP NẶNG ================= */
  /* ================= v2.91: LỊCH SỬ XEM (PDF · Office · IFC) =================
     - Chỉ lưu THÔNG TIN về tệp (tên, dung lượng, trang đang xem, ảnh thu nhỏ ~8 KB). KHÔNG lưu nội dung tệp.
     - Cơ sở dữ liệu IndexedDB riêng (easypdf_recent_v1), không đụng vào kho phiên làm việc/chú thích.
     - Nhận diện tệp bằng dung lượng + mã băm 64 KB đầu/cuối (không dùng tên) → đổi tên tệp vẫn nhận ra.
     - Mở lại BẤT KỲ cách nào (nút trong app, "Mở bằng", Zalo, Drive…) đều tự nhảy tới trang đã xem.
     - Nhớ tối đa RC.MAX tệp; màn hình chính hiện RC.SHOW tệp gần nhất, nút "Xem thêm" mở danh sách cuộn. */
  const RC={DB:'easypdf_recent_v1',ST:'items',MAX:50,SHOW:5,ON:'easy_recent_on_v1',THUMB_W:120};
  let rcList=[],rcDbP=null,rcCur=null,rcSaveT=0,rcExpanded=false,rcToastT=0;
  const rcOn=()=>LS.get(RC.ON,'1')!=='0';
  function rcDb(){
    if(rcDbP)return rcDbP;
    rcDbP=new Promise(res=>{try{
      if(!('indexedDB' in window))return res(null);
      const q=indexedDB.open(RC.DB,1);
      q.onupgradeneeded=()=>{if(!q.result.objectStoreNames.contains(RC.ST))q.result.createObjectStore(RC.ST,{keyPath:'id'});};
      q.onsuccess=()=>res(q.result);q.onerror=()=>res(null);q.onblocked=()=>res(null);
    }catch(_){res(null);}});
    return rcDbP;
  }
  function rcTx(mode,fn){
    return rcDb().then(db=>new Promise(res=>{
      if(!db)return res(null);
      try{
        const tx=db.transaction(RC.ST,mode),r=fn(tx.objectStore(RC.ST));
        tx.oncomplete=()=>res(r&&r.result!==undefined?r.result:true);tx.onerror=tx.onabort=()=>res(null);
      }catch(_){res(null);}
    }));
  }
  async function rcLoad(){const a=await rcTx('readonly',st=>st.getAll());rcList=Array.isArray(a)?a.sort((x,y)=>y.ts-x.ts):[];}
  /* v2.91 (Android): AndroidRecent do vỏ Android cung cấp — nhớ quyền đọc tệp để mở lại bằng MỘT CHẠM. Không có thì bỏ qua. */
  const rcNative=()=>{try{return window.AndroidRecent&&typeof AndroidRecent.canOpen==='function'?window.AndroidRecent:null;}catch(_){return null;}};
  function rcForgetNative(r){
    try{
      const n=rcNative();if(!n||!r||!r.uri)return;
      if(rcList.some(x=>x.id!==r.id&&x.uri===r.uri))return;   // mục khác còn dùng cùng địa chỉ tệp
      n.forget(String(r.uri));
    }catch(_){}
  }
  function rcStore(rec){
    const i=rcList.findIndex(r=>r.id===rec.id);if(i>=0)rcList.splice(i,1);
    rcList.push(rec);rcList.sort((x,y)=>y.ts-x.ts);
    const drop=rcList.splice(RC.MAX);
    rcTx('readwrite',st=>{st.put(rec);drop.forEach(r=>st.delete(r.id));});
    drop.forEach(rcForgetNative);
    rcRender();
  }
  function rcDelete(id){const gone=rcList.find(r=>r.id===id);rcList=rcList.filter(r=>r.id!==id);rcTx('readwrite',st=>st.delete(id));rcForgetNative(gone);rcRender();}
  function rcClear(){rcList=[];rcTx('readwrite',st=>st.clear());try{const n=rcNative();if(n&&typeof n.forgetAll==='function')n.forgetAll();}catch(_){}rcRender();}

  /* Khóa tệp: dung lượng + SHA-256(64 KB đầu + 64 KB cuối). Dùng được cho File lẫn tệp đọc-theo-khúc (slice trả Promise). */
  async function rcKey(f){
    const size=+f.size||0,CH=65536;
    try{
      if(window.crypto&&crypto.subtle&&typeof f.slice==='function'){
        const rd=async(a,b)=>{const x=await f.slice(a,b);return new Uint8Array(await x.arrayBuffer());};
        const A=await rd(0,Math.min(CH,size)),B=size>CH?await rd(Math.max(CH,size-CH),size):new Uint8Array(0);
        const meta=new TextEncoder().encode('rc1|'+size+'|'),all=new Uint8Array(meta.length+A.length+B.length);
        all.set(meta);all.set(A,meta.length);all.set(B,meta.length+A.length);
        const h=new Uint8Array(await crypto.subtle.digest('SHA-256',all));
        return 'h'+Array.from(h.slice(0,12),b=>b.toString(16).padStart(2,'0')).join('');
      }
    }catch(e){console.warn('Lịch sử: không băm được tệp:',e);}
    return 'n'+String(f.name||'')+'|'+size;
  }
  function rcKind(name,hint){
    if(hint)return hint;
    const e=(String(name||'').match(/\.([a-z0-9]+)$/i)||[,''])[1].toLowerCase();
    if(e==='pdf')return 'pdf';if(e==='doc'||e==='docx')return 'word';if(/^(xls|xlsx|xlsm|xlsb|xlt|xlw|csv)$/.test(e))return 'excel';
    if(e==='pptx'||e==='ppt')return 'ppt';if(e==='txt')return 'txt';if(/^(ifc|ifczip|ifclite|glb|gltf|stl|obj|stp|step|fbx)$/.test(e))return 'ifc';if(e==='dwg'||e==='dxf')return 'cad';return 'file';   /* v3.17: mô hình 3D ngoài IFC mở cùng trình xem */
  }
  const RC_KIND={pdf:['PDF','#d93025'],word:['DOC','#1a5fb4'],excel:['XLS','#188038'],ppt:['PPT','#c2410c'],txt:['TXT','#5f6b7a'],ifc:['IFC','#3730a3'],cad:['CAD','#0f766e'],file:['FILE','#5f6b7a']};

  /* Ảnh thu nhỏ trang đầu: ưu tiên chép từ canvas đã vẽ, không vẽ thêm (chế độ nhẹ: không vẽ). */
  async function rcThumb(rec,docId){
    /* v2.93: PDF có mật khẩu → KHÔNG lưu ảnh trang đầu (ai mở app cũng thấy được). */
    if(typeof docWasEncrypted!=='undefined'&&docWasEncrypted){if(rec.thumb){delete rec.thumb;rcStore(rec);}return;}
    if(rec.thumb)return;
    let url='';
    try{
      const W=RC.THUMB_W,out=document.createElement('canvas');
      const src=document.querySelector('#pageArea .vpage[data-idx="0"] canvas:not(.anno)');
      if(src&&src.width>8&&src.height>8){
        out.width=W;out.height=Math.max(1,Math.round(W*src.height/src.width));
        const c=out.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,out.width,out.height);c.imageSmoothingQuality='high';c.drawImage(src,0,0,out.width,out.height);
      }else if(!easyLite.on&&pdfDoc&&pdfDocId===docId){
        const pg=await pdfDoc.getPage(1),b=pg.getViewport({scale:1}),v=pg.getViewport({scale:W/b.width*1.5});
        out.width=Math.max(1,Math.round(v.width));out.height=Math.max(1,Math.round(v.height));
        const c=out.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,out.width,out.height);
        await pg.render({canvasContext:c,viewport:v}).promise;
      }
      if(out.width>8)url=out.toDataURL('image/jpeg',0.62);
    }catch(e){console.warn('Lịch sử: ảnh thu nhỏ:',e);}
    if(url&&pdfDocId===docId){rec.thumb=url;rcStore(rec);}
  }

  /* Gọi khi một tệp đã mở thành công. kind: 'pdf' | 'word' | 'excel' | 'ppt' | 'txt' | 'ifc' (hoặc để trống → theo đuôi tệp). */
  async function easyRcOpened(kind,file,extra){
    try{
      if(!rcOn()||!file)return;
      const docId=pdfDocId,isPdf0=(kind==='pdf'),pages=isPdf0?numPages:0;
      rcCur=null;
      const id=await rcKey(file);
      const old=rcList.find(r=>r.id===id);
      let nuri='';try{const n=rcNative();if(n&&typeof n.find==='function')nuri=String(n.find(String(file.name||''),String(+file.size||0))||'');}catch(_){}
      kind=rcKind(file.name,kind);
      const rec=Object.assign({},old||{},{id,kind,name:file.name||'document',size:+file.size||0,ts:Date.now()},extra||{});
      if(nuri)rec.uri=nuri;   // địa chỉ content:// do vỏ Android giữ quyền đọc
      try{const fh=window.easyHandleFor&&easyHandleFor(file);if(fh)rec.h=fh;}catch(_){}   /* v2.95: tay cầm tệp (Chrome/Edge) → mở lại đúng chỗ */
      if(kind==='pdf'){rec.pages=pages;rec.heavy=!!easyLite.on;}else{rec.heavy=rec.size>=100*EASY_MB;delete rec.page;delete rec.pages;}
      const resume=(kind==='pdf'&&old&&old.page>0&&old.pages===pages&&old.page<pages)?old.page:0;
      rcStore(rec);
      if(kind==='pdf'&&pdfDocId===docId){
        rcCur={id,armed:false};
        easyAfterFirstPaint(async()=>{
          await rcThumb(rec,docId);
          if(pdfDocId!==docId)return;
          if(resume>0)easyRcResume(resume,pages);
          if(rcCur&&rcCur.id===id)rcCur.armed=true;
        });
      }
    }catch(e){console.warn('Lịch sử:',e);}
  }
  function easyRcResume(page,pages){
    const pa=$('pageArea');let moved=false;
    const stop=()=>{moved=true;};
    ['touchstart','wheel','pointerdown','keydown'].forEach(ev=>pa.addEventListener(ev,stop,{once:true,passive:true}));
    const go=()=>{if(moved)return;const b=pa.querySelector('.vpage[data-idx="'+page+'"]');if(b)pa.scrollTop=Math.max(0,b.offsetTop-10);};
    go();[250,800,1800].forEach(ms=>setTimeout(go,ms));
    rcToast(T('Tiếp tục từ trang')+' '+(page+1)+'/'+pages,T('Về trang 1'),()=>{moved=true;pa.scrollTop=0;});
  }
  function rcToast(text,btnText,onBtn){
    let t=document.getElementById('easyRcToast');
    if(!t){
      t=document.createElement('div');t.id='easyRcToast';t.setAttribute('role','status');
      t.innerHTML='<span class="tx"></span><button type="button"></button>';document.body.appendChild(t);
      t.querySelector('button').addEventListener('click',()=>{try{t._cb&&t._cb();}catch(_){}t.classList.remove('show');});
    }
    t.querySelector('.tx').textContent=text;const b=t.querySelector('button');b.textContent=btnText||'';b.style.display=btnText?'':'none';
    t._cb=onBtn||null;t.classList.add('show');clearTimeout(rcToastT);rcToastT=setTimeout(()=>t.classList.remove('show'),8000);
  }

  /* Lưu trang đang xem: sau khi ngừng cuộn ~1 giây, và ngay khi app xuống nền (Android hay tắt app không báo). */
  function rcViewPage(){
    const pa=$('pageArea'),bs=pa.querySelectorAll('.vpage');if(!bs.length)return 0;
    const y=pa.scrollTop+pa.clientHeight*0.2;let lo=0,hi=bs.length-1;
    while(lo<hi){const m=(lo+hi+1)>>1;if(bs[m].offsetTop<=y)lo=m;else hi=m-1;}
    return +bs[lo].dataset.idx||lo;
  }
  function easyRcFlush(){rcSavePage(true);}
  let rcPendingSince=0;
  function rcSavePage(now){
    clearTimeout(rcSaveT);
    const t=Date.now();if(!rcPendingSince)rcPendingSince=t;
    const run=()=>{
      rcPendingSince=0;
      if(!rcCur||!rcCur.armed||!pdfDoc)return;
      const rec=rcList.find(r=>r.id===rcCur.id);if(!rec)return;
      const idx=rcViewPage();if(rec.page===idx)return;
      rec.page=idx;rec.ts=Date.now();rcTx('readwrite',st=>st.put(rec));
    };
    /* Ghi sau khi ngừng cuộn ~1 giây; nếu cuộn liên tục thì vẫn ghi ít nhất mỗi 4 giây. */
    if(now||t-rcPendingSince>4000)run();else rcSaveT=setTimeout(run,900);
  }
  (function(){
    const pa=$('pageArea');if(pa)pa.addEventListener('scroll',()=>rcSavePage(false),{passive:true});
    document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')rcSavePage(true);});
    window.addEventListener('pagehide',()=>rcSavePage(true));
  })();
  function easyRcOnClose(){rcCur=null;rcRender();}

  /* Mở lại từ danh sách: tệp do native giữ (nếu trùng) → mở ngay; không thì mở bộ chọn tệp, chọn đúng tệp là tự nhảy tới trang đã xem. */
  async function rcReopen(rec){
    /* 1) Android còn giữ quyền đọc tệp → mở NGAY (đi đường "Mở bằng" có sẵn; trang tự nhảy tới trang đã xem). */
    try{
      const n=rcNative();
      if(n&&rec.uri&&n.canOpen(String(rec.uri))&&n.open(String(rec.uri)))return;
    }catch(e){console.warn('Lịch sử: mở lại bằng một chạm lỗi:',e);}
    try{
      if(window.AndroidSaver&&typeof AndroidSaver.lastFile==='function'&&typeof openIncomingDescriptor==='function'){
        const raw=AndroidSaver.lastFile(),info=raw?(typeof raw==='string'?JSON.parse(raw):raw):null;
        if(info&&info.name===rec.name&&(+info.size||0)===rec.size){
          await openIncomingDescriptor({url:info.url||info.localUrl||'/lastfile.bin',name:info.name,mime:info.mime||info.type||'',size:+info.size||0,lastModified:+info.lastModified||0});
          return;
        }
      }
    }catch(e){console.warn('Lịch sử: mở lại trực tiếp lỗi:',e);}
    /* 3) Web máy tính: còn "tay cầm" của tệp → mở lại NGAY (v2.95) */
    try{if(rec.h&&window.easyOpenHandle&&await easyOpenHandle(rec.h,rec))return;}catch(e){console.warn('Lịch sử: mở lại bằng tay cầm lỗi:',e);}
    showNotice(T('Chọn lại tệp “')+rec.name+T('” — EasyPDF sẽ tiếp tục từ chỗ bạn đã xem.'),9000);
    if(window.easyPickFiles)window.easyPickFiles({startIn:rec.h||null});else{const fi=$('fileInput');if(fi)fi.click();}
  }

  /* v3.26: cầu nối cho Sổ ghi chú — biết PDF đang mở, nhảy tới trang, mở lại tệp trong lịch sử */
  window.easyPdfInfo=function(){try{if(!pdfDoc||!window.__easyPdfFile)return null;return {name:__easyPdfFile.name,size:__easyPdfFile.size,page:rcViewPage(),pages:numPages};}catch(_){return null;}};
  window.easyPdfGoto=function(idx){
    try{const pa=$('pageArea');idx=Math.max(0,Math.min((numPages||1)-1,idx|0));const go=()=>{const b=pa.querySelector('.vpage[data-idx="'+idx+'"]');if(b)pa.scrollTop=Math.max(0,b.offsetTop-10);};
      showTab&&showTab('view');go();[200,700,1500].forEach(ms=>setTimeout(go,ms));}catch(e){console.warn(e);}
  };
  window.easyRcReopenBy=async function(name,size){
    try{if(!rcList.length)await rcLoad();}catch(_){}
    const r=rcList.find(x=>x.name===name&&(!size||!x.size||+x.size===+size));if(!r)return false;
    rcReopen(r);return true;
  };
  /* ---------- Giao diện màn hình chính ---------- */
  function rcAgo(ts){
    const m=Math.floor((Date.now()-ts)/60000);
    if(m<1)return T('Vừa xong');
    if(m<60)return T('# phút trước').replace('#',m);
    const h=Math.floor(m/60);if(h<24)return T('# giờ trước').replace('#',h);
    const d=Math.floor(h/24);if(d<7)return T('# ngày trước').replace('#',d);
    const x=new Date(ts);return String(x.getDate()).padStart(2,'0')+'/'+String(x.getMonth()+1).padStart(2,'0')+'/'+x.getFullYear();
  }
  function rcSize(b){return b>=1048576?(b/1048576).toFixed(b>=10485760?0:1)+' MB':Math.max(1,Math.round(b/1024))+' KB';}
  function rcRow(r){
    const li=document.createElement('li');li.className='rcItem';li.tabIndex=0;li.setAttribute('role','button');
    const th=document.createElement('div');th.className='rcTh';
    const k=(r.kind==='ifc'&&/\.(glb|gltf|stl|obj|stp|step|fbx)$/i.test(String(r.name||'')))?['3D',RC_KIND.ifc[1]]:(RC_KIND[r.kind]||RC_KIND.file);   /* v3.17: nhãn 3D cho GLB/STL/OBJ/STEP */
    if(r.thumb){const im=document.createElement('img');im.alt='';im.src=r.thumb;th.appendChild(im);}
    else{th.classList.add('noimg');th.style.setProperty('--rc',k[1]);th.textContent=k[0];}
    const tx=document.createElement('div');tx.className='rcTx';
    const nm=document.createElement('div');nm.className='rcName';nm.textContent=r.name;
    const parts=[k[0]];
    if(r.kind==='pdf'&&r.pages)parts.push(T('Trang')+' '+((r.page||0)+1)+'/'+r.pages);
    parts.push(rcSize(r.size));if(r.heavy)parts.push('⚡');parts.push(rcAgo(r.ts));
    const mt=document.createElement('div');mt.className='rcMeta';mt.textContent=parts.join(' · ');
    tx.appendChild(nm);tx.appendChild(mt);
    const del=document.createElement('button');del.type='button';del.className='rcDel';del.textContent='✕';
    del.setAttribute('aria-label',T('Xóa khỏi lịch sử'));
    del.addEventListener('click',ev=>{ev.stopPropagation();rcDelete(r.id);});
    li.appendChild(th);li.appendChild(tx);li.appendChild(del);
    const open=()=>rcReopen(r);
    /* v2.95: chặn lan sự kiện — trước đây bấm một mục ở "Gần đây" lan lên #dropzone (onclick = hộp chọn tệp) nên ngoài việc mở lại còn bật THÊM hộp chọn tệp ở thư mục mặc định */
    li.addEventListener('click',ev=>{ev.stopPropagation();open();});li.addEventListener('keydown',ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();ev.stopPropagation();open();}});
    return li;
  }
  function rcRender(){
    const box=document.getElementById('easyRecent');if(!box)return;
    if(!box._noBubble){box._noBubble=1;box.addEventListener('click',ev=>ev.stopPropagation());}   /* v2.95: "Xóa tất cả / Tắt / Xem thêm" cũng không được mở hộp chọn tệp */
    const on=rcOn(),n=rcList.length;
    document.body.classList.toggle('hasRecent',on&&n>0);
    if(!on){
      box.hidden=false;box.className='off';
      box.innerHTML='<div class="rcHead"><b></b><button type="button" class="rcSw"></button></div>';
      box.querySelector('b').textContent='🕘 '+T('Lịch sử xem đang tắt');
      const sw=box.querySelector('.rcSw');sw.textContent=T('Bật');sw.onclick=()=>{LS.set(RC.ON,'1');rcRender();};
      return;
    }
    if(!n){box.hidden=true;return;}
    box.hidden=false;box.className=rcExpanded?'open':'';
    box.innerHTML='<div class="rcHead"><b></b><span class="rcCount"></span><button type="button" class="rcClr"></button><button type="button" class="rcSw"></button></div><ul class="rcList"></ul><button type="button" class="rcMore"></button>';
    box.querySelector('b').textContent='🕘 '+T('Gần đây');
    box.querySelector('.rcCount').textContent=n;
    const clr=box.querySelector('.rcClr');clr.textContent=T('Xóa tất cả');
    clr.onclick=()=>{if(confirm(T('Xóa toàn bộ lịch sử xem? Tệp gốc không bị ảnh hưởng.')))rcClear();};
    const sw=box.querySelector('.rcSw');sw.textContent=T('Tắt');
    sw.onclick=()=>{if(confirm(T('Tắt lịch sử xem? Danh sách hiện có sẽ được xóa.'))){rcClear();LS.set(RC.ON,'0');rcRender();}};
    const ul=box.querySelector('.rcList');
    (rcExpanded?rcList:rcList.slice(0,RC.SHOW)).forEach(r=>ul.appendChild(rcRow(r)));
    const more=box.querySelector('.rcMore');
    if(n<=RC.SHOW)more.style.display='none';
    else{more.textContent=rcExpanded?(T('Thu gọn')+' ▴'):(T('Xem thêm')+' ('+(n-RC.SHOW)+') ▾');
      more.onclick=()=>{rcExpanded=!rcExpanded;rcRender();if(rcExpanded){const u=document.querySelector('#easyRecent .rcList');if(u)u.scrollTop=0;}};}
  }
  window.easyRcRerender=function(){try{rcRender();}catch(_){}};
  async function easyRcInit(){
    if(!document.getElementById('easyRcCss')){
      const st=document.createElement('style');st.id='easyRcCss';
      st.textContent=
        '#easyRecent{width:min(760px,100%);text-align:left;margin-top:2px}#easyRecent[hidden]{display:none}'
       +'#easyRecent .rcHead{display:flex;align-items:center;gap:8px;padding:0 4px 6px;font-size:13px;color:var(--text,#1d2733)}'
       +'#easyRecent .rcHead b{font-size:13.5px}#easyRecent .rcCount{background:var(--accent-soft,#fde8e6);color:var(--accent,#e63329);font-weight:800;font-size:11px;border-radius:10px;padding:1px 7px}'
       +'#easyRecent .rcHead button{margin-left:auto;background:none;border:none;color:var(--muted,#5b6b7b);font-size:11.5px;font-weight:600;padding:4px 6px;cursor:pointer;min-height:0;height:auto;width:auto}'
       +'#easyRecent .rcHead .rcClr{margin-left:auto}#easyRecent .rcHead .rcClr+.rcSw{margin-left:0}'
       +'#easyRecent.off .rcHead{justify-content:space-between;font-size:12px;color:var(--muted,#5b6b7b)}#easyRecent.off .rcSw{margin-left:0;color:var(--accent,#e63329)}'
       +'#easyRecent .rcList{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}'
       +'#easyRecent.open .rcList{max-height:min(46vh,380px);overflow-y:auto;overscroll-behavior:contain;padding-right:2px;-webkit-overflow-scrolling:touch}'
       +'#easyRecent .rcItem{display:flex;align-items:center;gap:10px;background:#fff;border:1px solid var(--line,#d6e0ea);border-radius:12px;padding:7px 8px;cursor:pointer;outline:none;min-height:56px}'
       +'#easyRecent .rcItem:hover,#easyRecent .rcItem:focus-visible{border-color:var(--accent,#e63329)}'
       +'#easyRecent .rcTh{flex:0 0 38px;width:38px;height:48px;border-radius:5px;overflow:hidden;background:#eef2f6;border:1px solid var(--line,#d6e0ea);display:flex;align-items:center;justify-content:center}'
       +'#easyRecent .rcTh img{width:100%;height:100%;object-fit:cover;object-position:top;display:block}'
       +'#easyRecent .rcTh.noimg{background:var(--rc,#5f6b7a);border-color:transparent;color:#fff;font-weight:800;font-size:11px;letter-spacing:.3px}'
       +'#easyRecent .rcTx{flex:1;min-width:0}#easyRecent .rcName{font-size:13px;font-weight:700;color:var(--text,#1d2733);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
       +'#easyRecent .rcMeta{font-size:11px;color:var(--muted,#5b6b7b);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
       +'#easyRecent .rcDel{flex:0 0 auto;background:none;border:none;color:var(--muted,#5b6b7b);font-size:14px;width:32px;height:32px;border-radius:16px;cursor:pointer;padding:0;min-height:0}'
       +'#easyRecent .rcDel:hover{background:#f1f4f7}'
       +'#easyRecent .rcMore{display:block;width:100%;margin-top:8px;background:#fff;border:1px dashed var(--line,#c6d3df);border-radius:12px;color:var(--accent,#e63329);font-weight:700;font-size:12.5px;padding:9px;cursor:pointer;min-height:0;height:auto}'
       +'body.hasRecent #dropzone{justify-content:flex-start;overflow-y:auto}'
       +'body.hasRecent #dropzone .ic{display:none}body.hasRecent #dropzone .homeLead{display:none}'
       +'body.hasRecent #dropzone h2{font-size:17px}'
       +'#easyRcToast{position:fixed;z-index:93;left:50%;transform:translateX(-50%) translateY(20px);bottom:calc(env(safe-area-inset-bottom,0px) + 78px);max-width:calc(100vw - 24px);'
       +'display:flex;align-items:center;gap:10px;background:rgba(25,45,65,.92);color:#fff;border-radius:22px;padding:8px 8px 8px 16px;font-size:13px;font-weight:600;box-shadow:0 4px 14px rgba(0,0,0,.28);opacity:0;pointer-events:none;transition:.18s}'
       +'#easyRcToast.show{opacity:1;pointer-events:auto;transform:translateX(-50%)}'
       +'#easyRcToast button{background:#fff;color:#1d3a52;border:none;border-radius:14px;padding:5px 12px;font-size:12px;font-weight:800;cursor:pointer;min-height:0;height:auto;width:auto}';
      document.head.appendChild(st);
    }
    await rcLoad();rcRender();
  }
  /* ================= HẾT v2.91 LỊCH SỬ ================= */
  const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  function easyU8ToBase64(u8){
    /* v2.75: không dựng một binary-string khổng lồ trước khi btoa.
       Chunk phải chia hết cho 3 để ghép Base64 không tạo padding ở giữa. */
    const CH=3*16384,parts=[];
    for(let i=0;i<u8.length;i+=CH){
      const a=u8.subarray(i,Math.min(u8.length,i+CH));
      let bin='';
      for(let j=0;j<a.length;j+=8192)bin+=String.fromCharCode.apply(null,a.subarray(j,j+8192));
      parts.push(btoa(bin));
    }
    return parts.join('');
  }
  /* v2.76: một bảng tín hiệu âm dùng chung cho parser chính và bộ kiểm tra chunk,
     để hai đường không còn kết luận trái ngược trên cùng một phản hồi native. */
  const EASY_NATIVE_NEG=/^(false|0|no|cancel|cancell?ed|canceled|abort|aborted|deny|denied|error|err|fail|failed|failure|timeout|timedout|null|undefined|nan)$/i;
  const EASY_NATIVE_NEG_STATUS=new Set(['false','cancel','cancelled','canceled','abort','aborted','deny','denied','error','err','fail','failed','failure','timeout','timedout']);
  function easyTruthyErrorField(x){
    if(x==null||x===false)return false;
    if(x===true)return true;
    if(typeof x==='number')return x!==0;
    if(typeof x==='string')return x.trim()!==''&&!/^(0|false|none|null|ok)$/i.test(x.trim());
    return true;                                   // object/array khác rỗng cũng là lỗi
  }
  function easyParseNativeSaveResult(raw,name,requestId,opts={}){
    /* v2.74: một quy tắc xác nhận cho mọi đường Save.
       - requestId chỉ bắt buộc khi request thật sự đã gửi ID sang native (chunk/new contract).
       - bridge cũ trả tên file chỉ được chấp nhận qua adapter allowLegacyName rõ ràng.
       - cancelled/error/false luôn thắng mọi cờ success mâu thuẫn. */
    const allowLegacyName=!!opts.allowLegacyName,allowBoolean=opts.allowBoolean!==false,requireRequestId=!!opts.requireRequestId;
    if(raw===false||raw==null)return {confirmed:false,name,requestId,status:'error'};
    if(raw===true)return allowBoolean&&!requireRequestId?{confirmed:true,name,requestId,status:'saved'}:{confirmed:false,name,requestId,error:'missing-requestId'};
    let v=raw;
    if(typeof v==='string'){
      const text=v.trim();
      if(!text||EASY_NATIVE_NEG.test(text))return {confirmed:false,name,requestId,status:text.toLowerCase()||'error'};
      if(/^true$/i.test(text))return allowBoolean&&!requireRequestId?{confirmed:true,name,requestId,status:'saved'}:{confirmed:false,name,requestId,error:'missing-requestId'};
      try{v=JSON.parse(text);}catch(_){
        /* v2.76: adapter legacy chỉ nhận chuỗi TRÔNG NHƯ tên tệp (có phần mở rộng, không ký tự
           điều khiển). Một chuỗi trạng thái lạ không được phép trở thành "đã lưu" + tên tài liệu. */
        const looksLikeFile=text.length<=255&&!/[\x00-\x1f<>:"|?*]/.test(text)&&/\.[A-Za-z0-9]{1,8}$/.test(text);
        return (allowLegacyName&&looksLikeFile)?{confirmed:true,name:text,requestId,status:'saved',legacy:true}:{confirmed:false,name,requestId,raw:text,error:'unverified-legacy-string'};
      }
    }
    if(v&&typeof v==='object'){
      const status=String(v.status||'').trim().toLowerCase();
      /* v2.76: mọi tín hiệu âm đều thắng, kể cả khi đi kèm status:'saved'.
         - error/failure là CHUỖI (ví dụ 'ENOSPC') cũng là lỗi, không chỉ boolean true;
         - success:false / saved:false / confirmed:false là phủ định tường minh. */
      const negative=EASY_NATIVE_NEG_STATUS.has(status)
        ||v.cancelled===true||v.canceled===true||v.failed===true||v.aborted===true
        ||easyTruthyErrorField(v.error)||easyTruthyErrorField(v.errorMessage)||easyTruthyErrorField(v.failure)
        ||v.success===false||v.saved===false||v.confirmed===false||v.ok===false;
      if(negative)return {confirmed:false,name:String(v.name||name),requestId,status:status||'error'};
      if(requestId){
        if(v.requestId==null&&requireRequestId)return {confirmed:false,name,requestId,error:'missing-requestId'};
        if(v.requestId!=null&&String(v.requestId)!==String(requestId))return {confirmed:false,name,requestId,error:'requestId-mismatch'};
      }
      /* 4.1: số byte ghi phải khớp (khi biết kích thước); bytesWritten=0 không bao giờ là "đã lưu" cho tệp có nội dung */
      if(v.bytesWritten!=null){const bw=Number(v.bytesWritten),ex=opts.expectedBytes;
        if(!(bw>=0)||(ex!=null&&bw!==ex)||(bw===0&&ex!==0))return {confirmed:false,name:String(v.name||name),requestId,status:status||'error',error:'bytesWritten '+v.bytesWritten+(ex!=null?'/'+ex:'')};}
      const ok=status==='saved'||status==='success'||v.saved===true||v.success===true||v.confirmed===true;
      return {confirmed:!!ok,name:String(v.name||name),requestId,status:status||undefined,bytesWritten:v.bytesWritten};
    }
    return {confirmed:false,name,requestId};
  }
  function easyChunkExplicitFailure(raw,name,requestId){
    /* Chunk trung gian có thể trả undefined/null như một ACK cũ; chỉ dừng khi native
       trả tín hiệu âm rõ ràng hoặc requestId sai. Chunk cuối vẫn phải qua parser nghiêm ngặt. */
    if(raw===false)return {confirmed:false,name,requestId,status:'error',error:'chunk-failed'};
    if(raw==null||raw===true)return null;
    let v=raw;
    if(typeof v==='string'){
      const t=v.trim();
      if(!t)return null;
      if(EASY_NATIVE_NEG.test(t))return {confirmed:false,name,requestId,status:t.toLowerCase(),error:'chunk-failed'};
      try{v=JSON.parse(t);}catch(_){return null;}
    }
    if(v&&typeof v==='object'){
      if(v.requestId!=null&&String(v.requestId)!==String(requestId))return {confirmed:false,name,requestId,error:'requestId-mismatch'};
      const status=String(v.status||'').trim().toLowerCase();
      if(EASY_NATIVE_NEG_STATUS.has(status)||v.cancelled===true||v.canceled===true||v.failed===true||v.aborted===true
         ||easyTruthyErrorField(v.error)||easyTruthyErrorField(v.errorMessage)||easyTruthyErrorField(v.failure)
         ||v.success===false||v.saved===false||v.confirmed===false||v.ok===false){
        return {confirmed:false,name:String(v.name||name),requestId,status:status||'error',error:'chunk-failed'};
      }
    }
    return null;
  }
  function easyConfirmBrowserDownload(name){
    return confirm(T('Trình duyệt đã bắt đầu tải "')+name+T('". EasyPDF không thể tự biết hệ điều hành đã ghi file xong. Nếu bạn thấy file đã tải thành công, bấm OK để đánh dấu phiên bản này là đã lưu; bấm Hủy để tiếp tục giữ trạng thái chưa lưu.'));
  }
  /* v3.13: CHIA SẺ TỆP VỪA LƯU (Zalo, email…) — nút nổi hiện vài giây sau khi lưu xong trên Android.
     Vỏ Android nhớ Uri MediaStore của tệp vừa ghi; AndroidSaver.shareLast(tiêu đề) mở bảng chia sẻ của hệ thống. */
  try{
    I18N['Chia sẻ']=I18N['Chia sẻ']||{en:'Share',id:'Bagikan',fil:'Ibahagi',ko:'공유',ja:'共有','zh-CN':'分享'};
    I18N['Chia sẻ tệp']=I18N['Chia sẻ tệp']||{en:'Share file',id:'Bagikan file',fil:'Ibahagi ang file',ko:'파일 공유',ja:'ファイルを共有','zh-CN':'分享文件'};
    I18N['Chưa có tệp nào để chia sẻ.']=I18N['Chưa có tệp nào để chia sẻ.']||{en:'No file to share yet.',id:'Belum ada file untuk dibagikan.',fil:'Wala pang file na maibabahagi.',ko:'공유할 파일이 없습니다.',ja:'共有できるファイルがありません。','zh-CN':'还没有可分享的文件。'};
    I18N_HI['Chia sẻ']='साझा करें';I18N_HI['Chia sẻ tệp']='फ़ाइल साझा करें';I18N_HI['Chưa có tệp nào để chia sẻ.']='साझा करने के लिए अभी कोई फ़ाइल नहीं है।';
  }catch(_){}
  let easyShareTimer=0;
  function easyOfferShare(name){
    try{
      const saver=window.AndroidSaver;
      if(!saver||typeof saver.shareLast!=='function'||window.__easyNoShareOffer)return;
      {const cam=document.getElementById('ecCam');if(cam&&cam.classList.contains('open'))return;}   /* v3.16: trong Camera không hiện nút nổi (đè lên nút chụp) — đã có nút Chia sẻ ở Ảnh đã chụp */
      let b=document.getElementById('easyShareBtn');
      if(!b){
        b=document.createElement('button');b.id='easyShareBtn';b.type='button';
        b.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:calc(84px + env(safe-area-inset-bottom));z-index:2147483000;display:none;max-width:86vw;padding:12px 18px;border:0;border-radius:24px;background:#2563eb;color:#fff;font:700 14px/1.2 system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.35);white-space:nowrap;overflow:hidden;text-overflow:ellipsis';
        b.onclick=()=>{
          b.style.display='none';clearTimeout(easyShareTimer);
          try{const r=saver.shareLast(T('Chia sẻ'));if(r==='none')showNotice(T('Chưa có tệp nào để chia sẻ.'),3000);}catch(e){console.warn('share:',e);}
        };
        document.body.appendChild(b);
      }
      b.textContent='📤 '+T('Chia sẻ')+' · '+String(name||'').slice(0,40);
      b.style.display='block';
      clearTimeout(easyShareTimer);easyShareTimer=setTimeout(()=>{b.style.display='none';},9000);
    }catch(_){}
  }
  function download(bytes,name,type='application/pdf'){
    const u8=(bytes instanceof Uint8Array)?bytes:new Uint8Array(bytes);
    const mime=/\.png$/i.test(name)?'image/png':/\.zip$/i.test(name)?'application/zip'
              :/\.json$/i.test(name)?'application/json':/\.jpe?g$/i.test(name)?'image/jpeg':type;
    const saver=window.AndroidSaver;
    const requestId='save-'+Date.now()+'-'+Math.random().toString(36).slice(2);
    if(saver&&typeof saver.saveBase64Chunk==='function'){
      try{
        const RAW=6*1024*1024;
        const token=JSON.stringify({id:requestId,requestId,name,mime,size:u8.length});
        window.__lastSaveName=name;let lastResult=null;
        for(let off=0,index=0;off<u8.length;off+=RAW,index++){
          const end=Math.min(u8.length,off+RAW),last=end>=u8.length;
          lastResult=saver.saveBase64Chunk(token,easyU8ToBase64(u8.subarray(off,end)),index,last);
          const failed=easyChunkExplicitFailure(lastResult,name,requestId);
          if(failed)return {...failed,method:'android-chunk',chunkIndex:index};
        }
        const parsed=easyParseNativeSaveResult(lastResult,name,requestId,{requireRequestId:true,allowBoolean:false,expectedBytes:u8.length});
        if(parsed&&parsed.confirmed)easyOfferShare(name);   /* v3.13 */
        return {...parsed,method:'android-chunk'};
      }catch(e){console.warn('AndroidSaver chunk lỗi, thử đường cũ:',e);}
    }
    if(saver&&typeof saver.saveBase64==='function'){
      try{
        if(u8.length>80*1024*1024)showNotice(T('Thiết bị đang dùng bộ lưu Android cũ; file lớn có thể cần nhiều bộ nhớ. Hãy cập nhật native bridge để hỗ trợ lưu theo từng phần.'),7000);
        window.__lastSaveName=name;
        const result=saver.saveBase64('data:'+mime+';base64,'+easyU8ToBase64(u8),name);
        const parsed=easyParseNativeSaveResult(result,name,null,{allowLegacyName:true,allowBoolean:true,expectedBytes:u8.length});
        if(parsed&&parsed.confirmed)easyOfferShare(name);   /* v3.13 */
        return {...parsed,method:'android'};
      }catch(e){console.warn('AndroidSaver lỗi, dùng đường tải chuẩn:',e);}
    }
    const url=URL.createObjectURL(new Blob([u8],{type:mime}));
    const a=document.createElement('a');a.href=url;a.download=name;
    document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),4000);
    return {confirmed:false,name,requestId,method:'browser-download',initiated:true};
  }
  function busy(btn,on,label){btn.disabled=on;if(on){btn.dataset.html=btn.innerHTML;btn.innerHTML='<span class="spinner"></span>'+(label||T('Đang xử lý...'));}else if(btn.dataset.html){btn.innerHTML=btn.dataset.html;}}

  /* ========== FILE ĐƠN: Xem / Tách ========== */
  /* v3.34 (EP-15): ghi cảnh báo thay vì nuốt lỗi trên đường dữ liệu (lưu, phiên, chuyển đổi). Mỗi nhãn tối đa 5 lần/phiên chạy để không tràn console. */
  const _ewC={};function easyWarn(tag,e){try{if((_ewC[tag]=(_ewC[tag]||0)+1)<=5)console.warn('[EasyPDF] '+tag+':',e);}catch(_){}}
  let easyRedactMetaAsk=null;   /* v3.36: lựa chọn xoá metadata khi xuất có Che vĩnh viễn, theo docId:revision */
  let pdfDoc=null,originalBytes=null,baseName='document',numPages=0,observer=null,docFingerprint='';
  let pdfStructureDirty=false,workingPdfDirty=false,sessionDirty=false,docHasDigitalSignatures=false,docHasInteractiveForms=false,signatureSaveWarned=false;
  /* v2.76: giao dịch lưu PDF. pdfDocId đổi mỗi khi thay tài liệu, pdfRevision tăng theo mỗi
     thay đổi. Byte đem đi ghi được gắn với cặp này, nên kết quả ghi chỉ được phép xoá cờ
     "chưa lưu" của đúng tài liệu và đúng revision đã serialize. */
  let pdfDocId=0,pdfRevision=0,saveTx=null;   // saveTx: giữ để tương thích, v2.77 dùng tx cục bộ
  let docWasEncrypted=false,docSpecialFeatures={attachments:false,pageLabels:false,namedDestinations:false,existingAnnotations:false};
  const pdfFormValues=new Map();
  const hex=u8=>Array.from(u8,b=>b.toString(16).padStart(2,'0')).join('');
  /* v3.33 (EP-01): dấu vân tài liệu = tên + cỡ + 64 KiB đầu/cuối + 32 mẫu 4 KiB rải đều (tệp ≤ 512 KiB: băm TOÀN BỘ). Trước đây chỉ đầu/cuối nên hai bản cùng tên/cỡ khác phần giữa trùng nhau.
     Dấu vân cũ vẫn tính song song (FP_LEGACY) để còn khôi phục được phiên đã lưu trước 3.33. */
  const FP_LEGACY=new Map();
  window.easyFpLegacy=fp=>FP_LEGACY.get(fp)||null;
  async function easyFpFrom(name,size,slice){
    const CH=65536,SAMP=4096,K=32,enc=new TextEncoder(),meta=enc.encode(name+'|'+size+'|');
    const cat=arr=>{let n=0;arr.forEach(a=>n+=a.length);const o=new Uint8Array(n);let p=0;arr.forEach(a=>{o.set(a,p);p+=a.length;});return o;};
    const dig=async arr=>hex(new Uint8Array(await crypto.subtle.digest('SHA-256',cat(arr))));
    const head=await slice(0,Math.min(CH,size)),tail=await slice(Math.max(0,size-CH),size);
    const legacy='sha256:'+await dig([meta,head,tail]);
    let fp;
    if(size<=524288)fp='sha256f:'+await dig([meta,await slice(0,size)]);
    else{const parts=[meta,head,tail];for(let i=0;i<K;i++){const off=Math.floor(CH+(size-2*CH)*(i+.5)/K);parts.push(await slice(off,Math.min(size,off+SAMP)));}fp='sha256s:'+await dig(parts);}
    FP_LEGACY.set(fp,legacy);return fp;
  }
  async function makeBytesFingerprint(name,u8){
    const bytes=u8 instanceof Uint8Array?u8:new Uint8Array(u8||0),size=bytes.length;
    try{
      if(window.crypto&&crypto.subtle)return await easyFpFrom(String(name||baseName),size,async(a,b)=>bytes.subarray(a,b));
    }catch(e){console.warn('Không tạo được fingerprint bytes:',e);}
    return String(name||baseName)+'|'+size;
  }
  async function makeDocFingerprint(file){
    const size=(file&&file.size)||0,name=(file&&file.name)||baseName;
    try{
      if(window.crypto&&crypto.subtle&&file&&typeof file.slice==='function')return await easyFpFrom(name,size,async(a,b)=>new Uint8Array(await file.slice(a,b).arrayBuffer()));
    }catch(e){console.warn('Không tạo được fingerprint SHA-256:',e);}
    return name+'|'+size;
  }
  function syncDirtyUI(){
    try{
      const nm=baseName?baseName+'.pdf':'Easy PDF';
      document.title=(sessionDirty?'● ':'')+'Easy PDF 4.0 — '+nm;
      const b=$('btnSaveEdited');if(b)b.title=sessionDirty?T('Có thay đổi chưa lưu'):T('Đã lưu');
    }catch(_){}
  }
  /* Nguồn tệp đang mở. Giữ tham chiếu thay vì giữ cả tệp trong RAM: lúc xem chỉ
     tốn bộ nhớ cho trang đang hiển thị, khi Lưu mới đọc lại toàn bộ byte. */
  let srcRef=null;                       // {kind:'file',file} | {kind:'url',url,size}
  function setSrc(ref){srcRef=ref;originalBytes=null;}
  function bytesInRam(){return originalBytes?originalBytes.length:0;}
  async function getOriginalBytes(){
    if(originalBytes)return originalBytes;
    if(!srcRef)return null;
    const big=(srcRef.size||0)>60*1024*1024;
    if(big)showNotice(T('Đang đọc lại tệp gốc để xử lý…'),20000);
    try{
      if(srcRef.kind==='file'){
        originalBytes=new Uint8Array(await srcRef.file.arrayBuffer());
      }else{
        const r=await fetch(srcRef.url,{cache:'no-store'});
        if(!r.ok)throw new Error('HTTP '+r.status);
        originalBytes=new Uint8Array(await r.arrayBuffer());
      }
    }finally{if(big)hideNotice();}
    return originalBytes;
  }
  let fileHandle=null;
  const selected=new Set();

  async function loadPdfJsWithPassword(opts,loadInfo,hooks){
    /* v4.0: tập trung biện pháp giảm nhẹ GHSA-wgrm-67xf-hhpq (pdf.js ≤4.1.392): luôn tắt isEvalSupported, kể cả khi nơi gọi quên */
    const task=pdfjsLib.getDocument(Object.assign({},opts,{isEvalSupported:false}));
    try{if(hooks&&typeof hooks.onTask==='function')hooks.onTask(task);}catch(_){}
    let cancelled=false;
    task.onPassword=(updatePassword,reason)=>{
      if(loadInfo)loadInfo.encrypted=true;
      const bad=reason===pdfjsLib.PasswordResponses.INCORRECT_PASSWORD;
      const pw=prompt(T(bad?'Mật khẩu không đúng. Nhập lại mật khẩu PDF:':'File PDF được bảo vệ. Nhập mật khẩu:'));
      if(pw===null){cancelled=true;try{task.destroy();}catch(_){};return;}
      updatePassword(pw);
    };
    try{return await task.promise;}catch(e){
      if(cancelled)throw new Error(T('Đã hủy mở PDF được bảo vệ.'));
      throw e;
    }
  }
  async function inspectPdfSpecialFeatures(doc,opt){
    /* v2.90: opt.parts='form' -> chỉ biểu mẫu/chữ ký (lúc mở); 'catalog' -> phần còn lại (chạy nền). */
    opt=opt||{};const doForm=opt.parts!=='catalog',doCat=opt.parts!=='form';
    let sig=false,forms=false,attachments=false,pageLabels=false,namedDestinations=false,existingAnnotations=false;
    if(doForm)try{
      const fields=await doc.getFieldObjects?.();
      if(fields&&Object.keys(fields).length){
        forms=true;
        for(const arr of Object.values(fields))for(const f of (arr||[])){
          const t=String((f&&((f.type||f.fieldType)))||'').toLowerCase();
          if(t.includes('signature')||t==='sig')sig=true;
        }
      }
    }catch(_){}
    if(doCat)try{const a=await doc.getAttachments?.();attachments=!!(a&&Object.keys(a).length);}catch(_){}
    if(doCat)try{const l=await doc.getPageLabels?.();pageLabels=Array.isArray(l)&&l.length>0;}catch(_){}
    if(doCat)try{const d=await doc.getDestinations?.();namedDestinations=!!(d&&Object.keys(d).length);}catch(_){}
    if(doCat)try{
      const lim=Math.min(doc.numPages||0,opt.maxAnnPages||40);
      for(let p=1;p<=lim&&!existingAnnotations;p++){
        const pg=await doc.getPage(p),aa=await pg.getAnnotations({intent:'display'});
        existingAnnotations=(aa||[]).some(x=>x&&x.subtype&&x.subtype!=='Link'&&x.subtype!=='Widget');
      }
    }catch(_){}
    return {sig,forms,attachments,pageLabels,namedDestinations,existingAnnotations};
  }
  function specialFeatureSummary(){
    const a=[];if(docHasInteractiveForms)a.push(T('biểu mẫu'));if(docSpecialFeatures.attachments)a.push(T('tệp đính kèm'));
    if(docSpecialFeatures.pageLabels)a.push(T('nhãn trang'));if(docSpecialFeatures.namedDestinations)a.push(T('đích điều hướng'));
    if(docSpecialFeatures.existingAnnotations)a.push(T('chú thích có sẵn'));return a.join(', ');
  }
  async function loadFile(file,opts={}){
    if(!file)return false;
    if(easyBlockedBySave())return false;
    if(!isPdf(file)){alert(T('Vui lòng chọn file PDF (.pdf). Nếu muốn chuyển ảnh thành PDF, hãy dùng tab "Gộp file".'));return false;}
    if(pdfDoc){
      const flushed=await flushAutosave();
      if(!flushed&&sessionDirty&&!confirm(T('Không tự lưu được phiên của tài liệu đang mở. Mở tệp khác bây giờ sẽ làm mất thay đổi chưa lưu.\n\nOK = vẫn mở tệp mới.\nHuỷ = quay lại để lưu trước.'))){
        return false;
      }
    }
    const candName=file.name.replace(/\.pdf$/i,''),candFp=await makeDocFingerprint(file);
    let candDoc=null,candSrc=null,candBytes=null;const loadInfo={encrypted:false};
    try{easyRcFlush();}catch(_){}   /* v2.91: chốt trang đang xem của tài liệu cũ trước khi thay */
    const easyDec=easyDecideLite(file,opts);easyGuardSet(file);   /* v2.90 */
    try{
      if(file.__url){
        candSrc={kind:'url',url:file.__url,size:file.size||0};
        try{
          candDoc=await loadPdfJsWithPassword(Object.assign({
            isEvalSupported:false,url:file.__url,length:file.size||undefined,
            rangeChunkSize:1<<18,disableAutoFetch:true,disableStream:true
          },easyPdfImgOpts(easyDec)),loadInfo);
        }catch(e){
          if(easyIsUserCancel(e))throw e;   /* v2.90: huỷ nhập mật khẩu thì dừng, không tải lại cả tệp */
          console.warn('Không đọc được theo dải, quay lại cách nạp cả tệp:',e);
          /* v2.90: tệp vượt ngưỡng RAM của máy thì báo rõ thay vì nạp cả tệp rồi bị Android dừng. */
          if((+file.size||0)>easyFullLoadMax())throw new Error(T('Không đọc được tệp theo từng phần, và tệp quá lớn để nạp toàn bộ vào bộ nhớ của máy này.'));
          const r=await fetch(file.__url,{cache:'no-store'});
          if(!r.ok)throw new Error('HTTP '+r.status);
          candBytes=new Uint8Array(await r.arrayBuffer());
          candDoc=await loadPdfJsWithPassword(Object.assign({data:candBytes.slice(0),isEvalSupported:false},easyPdfImgOpts(easyDec)),loadInfo);
          candSrc=null;
        }
      }else{
        candSrc={kind:'file',file,size:file.size||0};
        candDoc=await easyLoadPdfFromFile(file,loadInfo,easyDec);   /* v2.90: >=16 MB đọc theo khúc */
      }
      const feat=await inspectPdfSpecialFeatures(candDoc,{parts:'form'});   /* v2.90: phần còn lại quét nền */
      const oldDoc=pdfDoc,oldSrc=srcRef;
      pdfDoc=candDoc;baseName=candName;docFingerprint=candFp;srcRef=candSrc;originalBytes=candBytes;
      /* v2.73: chỉ đổi đích Save sau khi PDF ứng viên đã parse/kiểm tra thành công. */
      if(opts&&Object.prototype.hasOwnProperty.call(opts,'candidateHandle'))fileHandle=opts.candidateHandle||null;
      else if(!opts||opts.replaceHandle!==false)fileHandle=null;
      numPages=pdfDoc.numPages;docHasDigitalSignatures=feat.sig;docHasInteractiveForms=feat.forms;docWasEncrypted=!!loadInfo.encrypted;docSpecialFeatures=feat;pdfFormValues.clear();signatureSaveWarned=false;
      pdfStructureDirty=false;workingPdfDirty=false;sessionDirty=false;lastWorkingPdfKey=null;sessionBaked=false;pdfDocId++;pdfRevision=0;saveTx=null;syncDirtyUI();try{LS.set('ccpdf_float','1');}catch(_){}try{window.setPdfQuickEditActive?.(false);}catch(_){}
      easyCommitLite(easyDec,file);easyResetFirstPaint(pdfDocId);   /* v2.90 */
      vpages=[];for(let p=1;p<=numPages;p++)vpages.push({p,rot:0});
      vSel.clear();vAnchor=-1;vZoom=1;textCache={};undoStack.length=0;redoStack.length=0;updateHistoryButtons();olReset();omReset();
      cancelAutosave();
      docFinish=newDocFinish(); // v2.72: tệp mới không kế thừa watermark/số trang của tệp trước
      if(oldDoc&&oldDoc!==pdfDoc)try{await oldDoc.destroy();}catch(_){}
      if(oldSrc&&oldSrc.kind==='url'&&/^blob:/i.test(oldSrc.url||'')&&oldSrc.url!==(srcRef&&srcRef.url))try{URL.revokeObjectURL(oldSrc.url);}catch(_){}
      await tryRestoreSession();
      easyAfterFirstPaint(()=>{if(pdfDoc&&!omItems.length)omAutoImport();});easyScheduleCatalogScan();   /* v2.90: chạy sau trang đầu */
      buildThumbBar();buildPageArea();
      syncSplitTab();
      $('btnClose').disabled=false;syncDocClass();showTab('view');
      try{$('pageArea').scrollTop=0;$('thumbbar').scrollTop=0;}catch(_){}   /* v2.91: tệp mới không kế thừa vị trí cuộn của tệp trước (lỗi có từ v2.89) */
      if(window.__easyHomeAction==='split'){window.__easyHomeAction='';showTab('split');}
      else if(window.__easyHomeAction&&window.easyHomeAfterOpen)easyHomeAfterOpen();   /* v3.26: Mục lục / Đánh số trang từ màn hình chính */
      easyMaybeOfferDefaultHandler();
      if(docHasDigitalSignatures)showNotice(T('PDF có chữ ký số. Chỉnh sửa và lưu lại có thể làm chữ ký không còn hợp lệ.'),7000);
      else if(docWasEncrypted)showNotice(T('PDF có mật khẩu. EasyPDF sẽ mở bằng pdf.js và khi lưu sẽ tạo bản an toàn đã giải mã, không dùng ignoreEncryption.'),6500);
      else if(docHasInteractiveForms||specialFeatureSummary())showNotice(T('PDF có cấu trúc đặc biệt: ')+specialFeatureSummary()+T('. Save thông thường sẽ cố giữ nguyên các cấu trúc này.'),6000);
      try{easyRcOpened('pdf',file);}catch(_){}   /* v2.91 */
      try{window.__easyPdfFile={name:String(file&&file.name||''),size:+(file&&file.size)||0};window.easyNotes&&easyNotes.docOpened('pdf',window.__easyPdfFile);}catch(_){}   /* v3.26: Sổ ghi chú */
      return true;
    }catch(e){
      if(candDoc&&candDoc!==pdfDoc)try{await candDoc.destroy();}catch(_){}
      easyGuardClear();
      console.error(e);alert(T('Không mở được PDF: ')+(e.message||e));
      return false;
    }
  }
  /* v2.71: lưới Tách trang phản chiếu vpages (tài liệu ĐANG sửa), không phải file gốc.
     Nhờ vậy xoay/xoá trang, chú thích và Che vĩnh viễn luôn khớp giữa hai tab. */
  function syncSplitTab(){
    selected.clear();
    const el=$('totalCount');if(el)el.textContent=vpages.length;
    buildGrid();updateSplitUI();
  }
  function buildGrid(){
    const grid=$('grid');grid.innerHTML='';if(observer)observer.disconnect();
    observer=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){renderThumb(e.target,pdfDoc,+e.target.dataset.page,'.ph');observer.unobserve(e.target);}}),{root:grid,rootMargin:'200px'});
    for(let p=1;p<=vpages.length;p++){
      const c=document.createElement('div');c.className='card';c.dataset.page=p;c.dataset.r='0';
      c.innerHTML=`<span class="ph">${T('Trang')} ${p}</span><span class="num">${p}</span><span class="chk"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M20 6 9 17l-5-5"/></svg></span>`;
      c.addEventListener('click',()=>toggle(p,c));grid.appendChild(c);observer.observe(c);
    }
  }
  async function easyRenderThumbNow(card,doc,pos,phSel){
    if(card.dataset.r==='1')return;card.dataset.r='1';
    try{
      const vp=vpages[pos-1];if(!vp){card.dataset.r='0';return;}
      const page=await doc.getPage(vp.p);
      const rot=(((page.rotate||0)+(vp.rot||0))%360+360)%360;
      const base=page.getViewport({scale:1,rotation:rot});const tdpr=Math.min(MOBILE_ENV()?1.35:1.8,DPR());const tw=MOBILE_ENV()?180:240;const v=page.getViewport({scale:tw/base.width*tdpr,rotation:rot});
      const cv=document.createElement('canvas');cv.width=v.width;cv.height=v.height;
      await page.render({canvasContext:cv.getContext('2d'),viewport:v}).promise;
      const ph=card.querySelector(phSel);if(ph)ph.remove();card.insertBefore(cv,card.firstChild);
      easyNoteFirstPaint();
      if(!easyPageInUse(vp.p))try{page.cleanup();}catch(_){}
    }catch(e){console.error(e);}
  }
  function toggle(p,c){selected.has(p)?(selected.delete(p),c.classList.remove('sel')):(selected.add(p),c.classList.add('sel'));updateSplitUI();}
  function syncCards(){$('grid').querySelectorAll('.card').forEach(c=>c.classList.toggle('sel',selected.has(+c.dataset.page)));}
  function updateSplitUI(){$('selCount').textContent=selected.size;const h=selected.size>0;$('btnMerge').disabled=!h;$('btnEach').disabled=!h;}
  $('selAll').onclick=()=>{for(let p=1;p<=vpages.length;p++)selected.add(p);syncCards();updateSplitUI();};
  $('selNone').onclick=()=>{selected.clear();syncCards();updateSplitUI();};
  $('applyRange').onclick=()=>{const s=parseRange($('rangeInput').value,vpages.length);if(s===null){alert(T('Cú pháp không hợp lệ. Ví dụ: 1-3, 5, 8-10'));return;}selected.clear();s.forEach(p=>selected.add(p));syncCards();updateSplitUI();};
  $('rangeInput').addEventListener('keydown',e=>{if(e.key==='Enter')$('applyRange').click();});
  function parseRange(str,max){if(!str.trim())return new Set();const out=new Set();for(const part of str.split(',')){const s=part.trim();if(!s)continue;const m=s.match(/^(\d+)\s*-\s*(\d+)$/);if(m){let a=+m[1],b=+m[2];if(a>b)[a,b]=[b,a];for(let i=a;i<=b;i++){if(i<1||i>max)return null;out.add(i);}}else if(/^\d+$/.test(s)){const n=+s;if(n<1||n>max)return null;out.add(n);}else return null;}return out;}
  /* v2.71: xuất theo đúng tài liệu đang sửa. Trước đây hai nút này đọc thẳng file gốc nên
     Che vĩnh viễn / chú thích / xoay / xoá trang bị bỏ qua — rủi ro lộ nội dung đã che. */
  function splitNeedsPipeline(idxs){
    if(finishOn())return true;
    /* v2.76: đường copyPages nhanh đọc thẳng byte nền nên KHÔNG mang theo giá trị biểu mẫu
       người dùng vừa nhập, cũng không an toàn khi cấu trúc tài liệu đã đổi. */
    if(pdfStructureDirty)return true;
    if(docHasInteractiveForms&&pdfFormValues.size>0)return true;
    if(docWasEncrypted)return true;
    return idxs.some(i=>{const vp=vpages[i];return !!vp&&(((vp.anns||[]).length>0)||(vp.rot||0)!==0);});
  }
  $('btnMerge').onclick=async()=>{
    if(!selected.size)return;busy($('btnMerge'),true);
    try{
      const idxs=[...selected].sort((a,b)=>a-b).map(p=>p-1).filter(i=>i>=0&&i<vpages.length);
      if(!idxs.length)throw new Error(T('Chưa chọn trang nào.'));
      const bytes=await buildOutputPdf(idxs);
      download(bytes,`${baseName}_da_tach_${idxs.length}trang.pdf`);
      $('msg').textContent=T('Đã xuất # trang.').replace('#',idxs.length);
    }catch(e){console.error(e);alert(T('Lỗi: ')+(e.message||e));}
    busy($('btnMerge'),false);updateSplitUI();
  };
  $('btnEach').onclick=async()=>{
    if(!selected.size)return;busy($('btnEach'),true);
    try{
      const list=[...selected].sort((a,b)=>a-b).filter(p=>p>=1&&p<=vpages.length);
      const heavy=splitNeedsPipeline(list.map(p=>p-1));
      /* Trang không có chỉnh sửa gì thì vẫn dùng đường copyPages nhanh như cũ. */
      let src=null;
      if(!heavy){try{src=await PDFLib.PDFDocument.load(await getOriginalBytes(),PDF_OPTS);}catch(e){easyWarn('splitNeedsPipeline.load',e);}}
      const zip=new JSZip(),pad=String(vpages.length).length;
      for(let k=0;k<list.length;k++){
        const p=list[k],vp=vpages[p-1];let bytes=null;
        if(!heavy&&src){
          try{const d=await PDFLib.PDFDocument.create();const[pg]=await d.copyPages(src,[vp.p-1]);d.addPage(pg);bytes=await d.save();}catch(_){bytes=null;}
        }
        if(!bytes)bytes=await buildOutputPdf([p-1]);
        zip.file(`${baseName}_trang_${String(p).padStart(pad,'0')}.pdf`,bytes);
        $('msg').textContent=T('Đang tách trang #/$…').replace('#',k+1).replace('$',list.length);
      }
      /* đi qua download() để trên Android dùng cầu AndroidSaver (WebView không tải được link blob) */
      download(await zip.generateAsync({type:'uint8array'}),`${baseName}_tach_tung_trang.zip`,'application/zip');
      $('msg').textContent=T('Đã tạo # file PDF trong .zip.').replace('#',list.length);
    }catch(e){console.error(e);alert(T('Lỗi: ')+(e.message||e));}
    busy($('btnEach'),false);updateSplitUI();
  };


  /* ========== TRÌNH XEM: thumbnail trái + chọn nhiều + menu chuột phải ========== */
  let vpages=[],vZoom=1,vAnchor=-1,tObs=null,pObs=null,rzT=null;
  const vSel=new Set(); // chỉ số trong vpages

  function vUpdateCount(){$('vSelCount').textContent=vSel.size;}
  function syncThumbSel(){document.querySelectorAll('.tcard').forEach(c=>c.classList.toggle('sel',vSel.has(+c.dataset.idx)));vUpdateCount();}

  function buildThumbBar(){
    const tb=$('thumbbar');tb.innerHTML='';if(tObs)tObs.disconnect();
    tObs=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){drawThumb(e.target);tObs.unobserve(e.target);}}),{root:tb,rootMargin:'300px'});
    vpages.forEach((vp,i)=>{
      const c=document.createElement('div');c.className='tcard'+(vSel.has(i)?' sel':'');c.dataset.idx=i;c.dataset.r='0';
      c.innerHTML=`<div class="timg"></div><div class="tnum">${i+1}${vp.rot?' · '+vp.rot+'°':''}</div>`;
      c.addEventListener('click',ev=>thumbClick(i,ev));
      c.draggable=true;
      c.addEventListener('dragstart',ev=>{ev.dataTransfer.setData('text/ccpdf',String(i));ev.dataTransfer.effectAllowed='move';});
      tb.appendChild(c);tObs.observe(c);
    });
    vUpdateCount();
  }
  async function easyDrawThumbNow(card){
    if(card.dataset.r==='1')return;card.dataset.r='1';
    const vp=vpages[+card.dataset.idx];if(!vp)return;
    try{
      const page=await pdfDoc.getPage(vp.p);
      const rot=((page.rotate||0)+vp.rot)%360;
      const base=page.getViewport({scale:1,rotation:rot});
      const tdpr=Math.min(MOBILE_ENV()?1.35:1.8,DPR());
      const ts=(MOBILE_ENV()?140:176)/base.width*tdpr;
      const v=page.getViewport({scale:ts,rotation:rot});
      const cv=document.createElement('canvas');cv.width=v.width;cv.height=v.height;
      await page.render({canvasContext:cv.getContext('2d'),viewport:v}).promise;
      const c2=cv.getContext('2d');
      drawAnns(c2,vp.anns||[],ts,null,vp);
      (vp.anns||[]).forEach(a=>{if(a.t==='note')drawNoteIcon(c2,a.x,a.y,ts);});
      const hold=card.querySelector('.timg');
      if(hold)hold.appendChild(cv);else card.insertBefore(cv,card.firstChild);
      easyNoteFirstPaint();
      if(!easyPageInUse(vp.p))try{page.cleanup();}catch(_){}
    }catch(e){console.error(e);}
  }
  function thumbClick(i,ev){
    if(ev.shiftKey&&vAnchor>=0){
      vSel.clear();
      const a=Math.min(vAnchor,i),b=Math.max(vAnchor,i);
      for(let k=a;k<=b;k++)vSel.add(k);
    }else if(ev.ctrlKey||ev.metaKey){
      vSel.has(i)?vSel.delete(i):vSel.add(i);vAnchor=i;
    }else{
      vSel.clear();vSel.add(i);vAnchor=i;
      const pg=document.querySelector(`.vpage[data-idx="${i}"]`);
      if(pg){const pa=$('pageArea');pa.scrollTop+=pg.getBoundingClientRect().top-pa.getBoundingClientRect().top-10;}
    }
    syncThumbSel();
  }

  function buildPageArea(){
    const pa=$('pageArea');pa.innerHTML='';if(pObs)pObs.disconnect();
    pObs=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){drawPage(e.target);pObs.unobserve(e.target);}}),{root:pa,rootMargin:'600px'});
    vpages.forEach((vp,i)=>{
      const d=document.createElement('div');d.className='vpage';d.dataset.idx=i;d.dataset.r='0';
      pa.appendChild(d);pObs.observe(d);
    });
    $('zoomPct').textContent=Math.round(vZoom*100)+'%';
    presizePages();
  }
  let presizeRun=0;
  async function presizePages(){
    if(!pdfDoc||!vpages.length)return;
    const run=++presizeRun;
    const avail=Math.max(200,$('pageArea').clientWidth-48);
    /* Chỉ đọc 1 trang để ước lượng placeholder. Kích thước thật được cập nhật khi trang tiến gần viewport. */
    let refW=595,refH=842;
    try{
      const first=vpages[0],page=await pdfDoc.getPage(first.p);
      if(run!==presizeRun||!pdfDoc)return;
      const rot=(((page.rotate||0)+first.rot)%360+360)%360;
      const b=page.getViewport({scale:1,rotation:rot});refW=b.width;refH=b.height;
    }catch(_){}
    vpages.forEach((vp,i)=>{
      const box=document.querySelector(`.vpage[data-idx="${i}"]`);if(!box||box.dataset.r==='1'||box.dataset.r==='2')return;
      let w=vp._w,h=vp._h;
      if(!(w>0&&h>0)){
        const rr=((vp.rot||0)%360+360)%360;
        [w,h]=(rr===90||rr===270)?[refH,refW]:[refW,refH];
      }
      const sc=Math.max(.1,avail/w)*vZoom;box.style.width=(w*sc)+'px';box.style.height=(h*sc)+'px';
    });
  }
  function releasePageBox(box){
    if(!box)return;
    try{if(box._renderTask&&typeof box._renderTask.cancel==='function')box._renderTask.cancel();}catch(_){}
    box._renderTask=null;
    try{if(box._page&&typeof box._page.cleanup==='function')box._page.cleanup();}catch(_){}
    box._page=null;
    box.querySelectorAll('canvas').forEach(c=>{try{c.width=1;c.height=1;}catch(_){}});
    box.innerHTML='';box.dataset.r='0';
  }
  async function goPdfDestination(dest){
    try{
      let d=dest;if(typeof d==='string')d=await pdfDoc.getDestination(d);
      if(!Array.isArray(d)||!d[0])return;
      let pidx;
      if(typeof d[0]==='object')pidx=await pdfDoc.getPageIndex(d[0]);
      else if(Number.isInteger(d[0]))pidx=d[0];
      if(!Number.isInteger(pidx))return;
      const vi=vpages.findIndex(vp=>vp.p===pidx+1);if(vi<0)return;
      const pg=document.querySelector(`.vpage[data-idx="${vi}"]`);
      if(pg){const pa=$('pageArea');pa.scrollTop+=pg.getBoundingClientRect().top-pa.getBoundingClientRect().top-8;}
    }catch(e){console.warn('PDF destination:',e);}
  }
  function pdfFormKey(a){
    if(!a||!a.fieldName)return '';
    return (a.checkBox&&a.id)?(a.fieldName+'::'+a.id):a.fieldName;
  }
  function pdfFormState(a){
    if(!a||!a.fieldName)return null;
    return pdfFormValues.get(pdfFormKey(a))||pdfFormValues.get(a.fieldName)||null;
  }
  function pdfWidgetExportValue(a){return String((a&&(a.exportValue||a.buttonValue))||'Yes');}
  function setPdfFormValue(a,value,checked){
    if(!a||!a.fieldName)return;
    const multiChoice=a.fieldType==='Ch'&&!!(a.multiSelect||((a.fieldFlags||0)&2097152));
    const kind=a.checkBox?'checkbox':a.radioButton?'radio':multiChoice?'multiChoice':a.fieldType==='Ch'?'choice':'text';
    const val=Array.isArray(value)?value.map(x=>String(x)):value==null?'':String(value);
    const state={fieldName:a.fieldName,kind,value:val,checked:!!checked,exportValue:pdfWidgetExportValue(a),annotationId:a.id||null};
    if(kind==='checkbox')pdfFormValues.set(pdfFormKey(a),state);else pdfFormValues.set(a.fieldName,state);
    try{
      const st=pdfDoc&&pdfDoc.annotationStorage;if(st&&a.id){
        let v=state.value;
        if(kind==='checkbox')v=!!state.checked;
        else if(kind==='radio')v=!!state.checked;
        st.setValue(a.id,{value:v});
      }
    }catch(_){}
    markDirty();
  }
  function snapshotEditedFormValues(){
    const out=[];
    for(const [,st] of pdfFormValues){
      if(!st||!st.fieldName)continue;
      out.push({...st,value:Array.isArray(st.value)?st.value.map(String):String(st.value==null?'':st.value)});
    }
    return out;
  }
  function groupPdfFormStates(states){
    const grouped=new Map();
    for(const st of (states||[])){
      if(!st||!st.fieldName)continue;
      if(!grouped.has(st.fieldName))grouped.set(st.fieldName,[]);
      grouped.get(st.fieldName).push(st);
    }
    return grouped;
  }
  function pdfNameText(v){
    try{return v&&typeof v.decodeText==='function'?v.decodeText():String(v&&v.asString? v.asString():v||'').replace(/^\//,'');}catch(_){return String(v||'').replace(/^\//,'');}
  }
  function radioPdfLibOption(field,raw){
    const value=String(raw==null?'':raw);
    let opts=[];try{opts=typeof field.getOptions==='function'?field.getOptions().map(String):[];}catch(_){}
    if(opts.includes(value))return value;
    if(/^\d+$/.test(value)){const i=Number(value);if(i>=0&&i<opts.length)return opts[i];}
    return value;
  }
  function setPdfWidgetAppearanceStates(field,parentValue){
    const acro=field&&field.acroField;if(!acro||typeof acro.getWidgets!=='function'||!PDFLib.PDFName)return;
    const off=PDFLib.PDFName.of('Off'),want=String(parentValue||'Off');
    for(const w of acro.getWidgets()){
      let on=null;try{on=w.getOnValue?.()||null;}catch(_){}
      const onText=pdfNameText(on);
      const state=want!=='Off'&&on&&onText===want?on:off;
      try{w.setAppearanceState?.(state);}catch(e){throw new Error('Không đồng bộ được trạng thái widget: '+(e.message||e));}
    }
  }
  async function applyPdfFormValuesStrict(doc,expected){
    if(!doc||!(expected||[]).length)return;
    const form=doc.getForm?.();if(!form)throw new Error(T('PDF không cung cấp AcroForm để đồng bộ.'));
    const grouped=groupPdfFormStates(expected);
    const rawSet=(f,val,asName=false)=>{
      const d=f&&f.acroField&&f.acroField.dict;if(!d||!PDFLib.PDFName)throw new Error('Không truy cập được dictionary của field.');
      const key=PDFLib.PDFName.of('V');
      if(Array.isArray(val))d.set(key,doc.context.obj(val.map(x=>PDFLib.PDFHexString.fromText(String(x)))));
      else if(asName)d.set(key,PDFLib.PDFName.of(String(val||'Off')));
      else d.set(key,PDFLib.PDFHexString.fromText(String(val==null?'':val)));
    };
    for(const [name,states] of grouped){
      const f=form.getField(name);if(!f)throw new Error(T('Không tìm thấy trường PDF: ')+name);
      const radio=states.find(x=>x.kind==='radio');
      const choices=states.find(x=>x.kind==='multiChoice'||x.kind==='choice');
      const text=states.find(x=>x.kind==='text');
      const checks=states.filter(x=>x.kind==='checkbox');
      if(checks.length){
        const on=checks.find(x=>x.checked),v=on?(on.exportValue||'Yes'):'Off';
        if(on&&typeof f.check==='function')f.check();else if(!on&&typeof f.uncheck==='function')f.uncheck();
        rawSet(f,v,true);setPdfWidgetAppearanceStates(f,v);
      }else if(radio){
        const v=String(radio.value||'Off'),option=radioPdfLibOption(f,v);
        if(v!=='Off'&&typeof f.select==='function')f.select(option);
        rawSet(f,v,true);setPdfWidgetAppearanceStates(f,v);
      }else if(choices){
        if(typeof f.select!=='function')throw new Error(T('Trường lựa chọn không hỗ trợ ghi: ')+name);
        f.select(choices.value);rawSet(f,choices.value,false);
      }else if(text){
        if(typeof f.setText!=='function')throw new Error(T('Trường chữ không hỗ trợ ghi: ')+name);
        f.setText(text.value||'');rawSet(f,text.value||'',false);
      }
    }
  }
  async function syncPdfFormValuesToPdfJsStrict(expected){
    if(!pdfDoc||!(expected||[]).length)return;
    const expectedByField=groupPdfFormStates(expected),matched=new Set();
    const storage=pdfDoc.annotationStorage;if(!storage)throw new Error(T('PDF.js không có annotationStorage để lưu biểu mẫu.'));
    for(let pi=1;pi<=pdfDoc.numPages;pi++){
      const pg=await pdfDoc.getPage(pi),aa=await pg.getAnnotations({intent:'display'});
      for(const a of (aa||[])){
        if(a.subtype!=='Widget'||!a.fieldName||!a.id)continue;
        const st=pdfFormState(a);if(!st)continue;
        let v=st.value;
        if(a.checkBox)v=!!st.checked;
        else if(a.radioButton)v=String(st.value)===pdfWidgetExportValue(a);
        storage.setValue(a.id,{value:v});matched.add(a.fieldName);
      }
    }
    const missing=[...expectedByField.keys()].filter(n=>!matched.has(n));
    if(missing.length)throw new Error(T('Không tìm thấy widget để đồng bộ: ')+missing.join(', '));
  }
  async function verifyPdfFormValues(bytes,expected){
    if(!(expected||[]).length)return true;
    const grouped=groupPdfFormStates(expected),errors=[];
    const checkEqualList=(a,b)=>{const A=[...(a||[])].map(String).sort(),B=[...(b||[])].map(String).sort();return A.length===B.length&&A.every((x,i)=>x===B[i]);};
    const verifyOne=(form,name,states)=>{
      let f;try{f=form.getField(name);}catch(e){errors.push(name+': field missing');return;}
      const checks=states.filter(x=>x.kind==='checkbox'),radio=states.find(x=>x.kind==='radio'),choice=states.find(x=>x.kind==='choice'||x.kind==='multiChoice'),text=states.find(x=>x.kind==='text');
      try{
        if(checks.length){const want=!!checks.find(x=>x.checked),got=typeof f.isChecked==='function'?!!f.isChecked():pdfNameText(f.acroField?.getValue?.())!=='Off';if(got!==want)errors.push(name+': checkbox');}
        else if(radio){const got=typeof f.getSelected==='function'?String(f.getSelected()||''):pdfNameText(f.acroField?.getValue?.()),want=radioPdfLibOption(f,radio.value);if(got!==want)errors.push(name+': radio');}
        else if(choice){const want=Array.isArray(choice.value)?choice.value:[choice.value],got=typeof f.getSelected==='function'?f.getSelected():[];if(!checkEqualList(got,want))errors.push(name+': choice');}
        else if(text){const got=typeof f.getText==='function'?String(f.getText()||''):'';if(got!==String(text.value||''))errors.push(name+': text');}
      }catch(e){errors.push(name+': '+(e.message||e));}
    };
    const fixed=await PDFLib.PDFDocument.load(bytes,PDF_OPTS),form=fixed.getForm?.();
    if(!form)throw new Error(T('Không đọc lại được AcroForm sau khi lưu.'));
    for(const [name,states] of grouped)verifyOne(form,name,states);
    if(errors.length)throw new Error(T('Đối chiếu biểu mẫu sau lưu không khớp: ')+errors.join('; '));
    /* Kiểm tra độc lập thêm bằng pdf.js khi có thể. Chỉ đối chiếu fieldValue mà reader trả rõ ràng. */
    try{
      const task=pdfjsLib.getDocument({data:new Uint8Array(bytes),isEvalSupported:false}),rd=await task.promise,seen=new Map();
      for(let pi=1;pi<=rd.numPages;pi++){
        const pg=await rd.getPage(pi),anns=await pg.getAnnotations({intent:'display'});
        for(const a of (anns||[]))if(a.subtype==='Widget'&&a.fieldName&&a.fieldValue!=null)seen.set(a.fieldName,a.fieldValue);
      }
      for(const [name,states] of grouped){
        if(!seen.has(name))continue;
        const v=seen.get(name),checks=states.filter(x=>x.kind==='checkbox'),radio=states.find(x=>x.kind==='radio'),choice=states.find(x=>x.kind==='choice'||x.kind==='multiChoice'),text=states.find(x=>x.kind==='text');
        if(text&&String(v||'')!==String(text.value||''))errors.push(name+': pdf.js text');
        if(choice){const want=Array.isArray(choice.value)?choice.value:[choice.value],got=Array.isArray(v)?v:[v];if(!checkEqualList(got,want))errors.push(name+': pdf.js choice');}
        if(radio&&String(v||'')!==String(radio.value||''))errors.push(name+': pdf.js radio');
        if(checks.length){const on=checks.find(x=>x.checked),want=on?String(on.exportValue||'Yes'):'Off';if(String(v||'Off')!==want)errors.push(name+': pdf.js checkbox');}
      }
      try{await rd.destroy();}catch(_){}
    }catch(e){console.warn('Đối chiếu form bằng pdf.js không thực hiện được:',e);}
    if(errors.length)throw new Error(T('Đối chiếu biểu mẫu sau lưu không khớp: ')+errors.join('; '));
    return true;
  }
  /* Wrapper tương thích cho các đường cũ không phải form-only; lỗi được truyền ra thay vì nuốt. */
  async function applyPdfFormValuesToPdfLib(doc){return applyPdfFormValuesStrict(doc,snapshotEditedFormValues());}
  async function syncPdfFormValuesToPdfJs(){return syncPdfFormValuesToPdfJsStrict(snapshotEditedFormValues());}
  function widgetRect(a,viewport){
    const r=viewport.convertToViewportRectangle(a.rect),x=Math.min(r[0],r[2]),y=Math.min(r[1],r[3]);
    return{x,y,w:Math.abs(r[2]-r[0]),h:Math.abs(r[3]-r[1])};
  }
  async function renderPdfLinkLayer(page,layer,viewport){
    if(!page||!layer)return;
    try{
      const anns=await page.getAnnotations({intent:'display'});
      for(const a of (anns||[])){
        if(!a.rect||a.hidden)continue;
        const q=widgetRect(a,viewport);if(q.w<1||q.h<1)continue;
        if(a.subtype==='Link'){
          const el=document.createElement('a');el.style.left=q.x+'px';el.style.top=q.y+'px';el.style.width=q.w+'px';el.style.height=q.h+'px';
          el.setAttribute('aria-label',a.title||a.contents||T('Liên kết PDF'));
          if(a.url){try{const u=new URL(a.url,location.href);if(/^(https?:|mailto:|tel:)/i.test(u.protocol)){el.href=u.href;el.target='_blank';el.rel='noopener noreferrer';}}catch(_){}}
          else if(a.dest){el.href='#';el.onclick=ev=>{ev.preventDefault();ev.stopPropagation();goPdfDestination(a.dest);};}
          if(el.getAttribute('href'))layer.appendChild(el);continue;
        }
        if(a.subtype==='Text'){
          const b=document.createElement('button');b.type='button';b.className='pdfExistingNote';b.textContent='📝';
          b.style.left=q.x+'px';b.style.top=q.y+'px';
          const txt=(a.contentsObj&&a.contentsObj.str)||a.contents||'';const ttl=(a.titleObj&&a.titleObj.str)||a.title||T('Ghi chú PDF');
          b.title=(ttl?ttl+': ':'')+txt;b.setAttribute('aria-label',b.title||T('Ghi chú PDF'));
          b.onclick=ev=>{ev.preventDefault();ev.stopPropagation();showNotice((ttl?ttl+': ':'')+(txt||T('(Ghi chú trống)')),6500);};layer.appendChild(b);continue;
        }
        if(['Highlight','FreeText','Stamp','Ink','Underline','StrikeOut','Squiggly','Square','Circle','Line','Polygon','PolyLine','Caret'].includes(a.subtype)){
          const b=document.createElement('button');b.type='button';b.className='pdfExistingAnnot';
          b.style.left=q.x+'px';b.style.top=q.y+'px';b.style.width=Math.max(8,q.w)+'px';b.style.height=Math.max(8,q.h)+'px';
          const txt=(a.contentsObj&&a.contentsObj.str)||a.contents||'',ttl=(a.titleObj&&a.titleObj.str)||a.title||a.subtype;
          b.title=(ttl?ttl+': ':'')+(txt||T('Chú thích PDF có sẵn'));b.setAttribute('aria-label',b.title);
          b.onclick=ev=>{ev.preventDefault();ev.stopPropagation();showNotice(b.title,5500);};layer.appendChild(b);continue;
        }
        if(a.subtype==='Widget'&&a.fieldName&&!a.pushButton){
          let el=null;const saved=pdfFormState(a),flags=a.fieldFlags||0;
          if(a.fieldType==='Tx'){
            const multi=!!(a.multiLine||(flags&4096));
            el=document.createElement(multi?'textarea':'input');if(!multi)el.type='text';
            el.value=saved?String(saved.value??''):String(a.fieldValue||'');if(a.maxLen)el.maxLength=a.maxLen;
          }else if(a.radioButton){
            el=document.createElement('input');el.type='radio';el.name='pdf-radio-'+a.fieldName;el.value=pdfWidgetExportValue(a);
            const cur=saved?String(saved.value):(String(a.fieldValue||''));el.checked=cur===el.value;
          }else if(a.checkBox){
            el=document.createElement('input');el.type='checkbox';el.checked=saved?!!saved.checked:!!(a.fieldValue&&a.fieldValue!=='Off');
          }else if(a.fieldType==='Ch'&&Array.isArray(a.options)){
            el=document.createElement('select');el.multiple=!!(a.multiSelect||(flags&2097152));
            for(const op of a.options){const o=document.createElement('option');const ev=(op&&typeof op==='object')?(op.exportValue??op.displayValue??''):op;o.value=String(ev);o.textContent=String((op&&typeof op==='object')?(op.displayValue??op.exportValue??''):op);el.appendChild(o);}
            const cur=saved?saved.value:a.fieldValue;if(el.multiple){const vals=new Set((Array.isArray(cur)?cur:[cur]).filter(v=>v!=null).map(String));[...el.options].forEach(o=>o.selected=vals.has(o.value));}else el.value=String(cur||'');
          }
          if(!el)continue;el.classList.add('pdfWidget');el.style.left=q.x+'px';el.style.top=q.y+'px';el.style.width=Math.max(12,q.w)+'px';el.style.height=Math.max(12,q.h)+'px';
          el.disabled=!!a.readOnly;el.title=a.alternativeText||a.fieldName;el.setAttribute('aria-label',el.title);
          const commit=()=>{
            if(el.type==='checkbox')setPdfFormValue(a,el.checked?pdfWidgetExportValue(a):'Off',el.checked);
            else if(el.type==='radio'){if(el.checked)setPdfFormValue(a,el.value,true);}
            else if(el.tagName==='SELECT'&&el.multiple)setPdfFormValue(a,[...el.selectedOptions].map(o=>o.value),false);
            else setPdfFormValue(a,el.value,false);
          };
          el.addEventListener((el.tagName==='INPUT'&&el.type==='text')||el.tagName==='TEXTAREA'?'input':'change',commit);
          if(saved)try{let vv=saved.value;if(a.checkBox)vv=!!saved.checked;else if(a.radioButton)vv=String(saved.value)===pdfWidgetExportValue(a);pdfDoc.annotationStorage.setValue(a.id,{value:vv});}catch(_){}
          layer.appendChild(el);
        }
      }
    }catch(e){console.warn('PDF annotations:',e);}
  }

  async function easyDrawPageNow(box){
    if(box.dataset.r==='1'||box.dataset.r==='2')return;box.dataset.r='2';
    const vp=vpages[+box.dataset.idx];if(!vp){box.dataset.r='0';return;}
    try{
      const page=await pdfDoc.getPage(vp.p);
      const rot=((page.rotate||0)+vp.rot)%360;
      const base=page.getViewport({scale:1,rotation:rot});
      vp._w=base.width;vp._h=base.height;box._page=page;
      const avail=Math.max(200,$('pageArea').clientWidth-48);
      const scale=Math.max(.1,avail/base.width)*vZoom;
      const v=page.getViewport({scale,rotation:rot});            // kích thước hiển thị (CSS)
      const dpr=renderScaleFor(v.width,v.height);                 // độ phân giải vẽ thật
      const vr=page.getViewport({scale:scale*dpr,rotation:rot}); // độ phân giải render thật
      const cv=document.createElement('canvas');cv.width=Math.max(1,Math.min(RQ.maxDim,Math.floor(vr.width)));cv.height=Math.max(1,Math.min(RQ.maxDim,Math.floor(vr.height)));
      cv.style.width=v.width+'px';cv.style.height=v.height+'px';
      const odpr=Math.min(dpr,1.6);                               // lớp chú thích là nét vector, không cần lấy mẫu dư
      const vo=page.getViewport({scale:scale*odpr,rotation:rot});
      const ov=document.createElement('canvas');ov.className='anno';ov.width=Math.max(1,Math.min(RQ.maxDim,Math.floor(vo.width)));ov.height=Math.max(1,Math.min(RQ.maxDim,Math.floor(vo.height)));
      ov.style.width=v.width+'px';ov.style.height=v.height+'px';
      box.innerHTML='';box.style.width=v.width+'px';box.style.height=v.height+'px';
      box.dataset.scale=scale;box.dataset.dpr=dpr;box.dataset.odpr=odpr;
      const tl=document.createElement('div');tl.className='textLayer';
      tl.style.width=v.width+'px';tl.style.height=v.height+'px';
      tl.style.setProperty('--scale-factor',v.scale);
      const al=document.createElement('div');al.className='pdfAnnLinks';al.style.width=v.width+'px';al.style.height=v.height+'px';
      box.appendChild(cv);box.appendChild(tl);box.appendChild(al);box.appendChild(ov);
      bindAnnoEvents(ov,box);
      const task=page.render({canvasContext:cv.getContext('2d'),viewport:vr});box._renderTask=task;
      await task.promise;box._renderTask=null;box.dataset.r='1';easyNoteFirstPaint();
      easyQueueTextLayer(box,page,tl,v);   /* v2.90: lớp chữ dựng sau, chỉ trang trong vùng nhìn */
      renderPdfLinkLayer(page,al,v);
      redrawOverlay(box);renderNotes(box);
    }catch(e){
      box._renderTask=null;if(box.dataset.r==='2')box.dataset.r='0';
      if(!(e&&(/RenderingCancelled/i.test(e.name||'')||/cancel/i.test(e.message||'')))){console.error(e);if(box._page)easyNoteFirstPaint();}
    }
  }
  function rerenderPages(){
    $('zoomPct').textContent=Math.round(vZoom*100)+'%';
    presizePages();
    document.querySelectorAll('.vpage').forEach(b=>{if(b.dataset.r==='1'||b.dataset.r==='2')releasePageBox(b);b.dataset.r='0';pObs.observe(b);});
  }
  $('zoomIn').onclick=()=>{vZoom=Math.min(4,vZoom*1.25);rerenderPages();};
  $('zoomOut').onclick=()=>{vZoom=Math.max(.3,vZoom/1.25);rerenderPages();};