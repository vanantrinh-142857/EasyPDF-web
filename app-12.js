
  /* ================= HẾT v3.01 SCAN TÀI LIỆU ================= */
  /* ================= v3.01: màn hình chính kiểu mới — bản dịch + nút "Chèn chữ ký ảnh & con dấu" + gom thanh trên vào hàng thương hiệu =================
     Ô "Chèn chữ ký ảnh & con dấu" là lối tắt vào trình chỉnh ảnh (nơi có công cụ tách nền chữ ký / con dấu), dùng chung xử lý với ô "Chỉnh ảnh". */
(function(){
  'use strict';
  const HI=[
    ['Xử lý tài liệu PDF, ảnh & mô hình IFC','Process PDF documents, images & IFC models'],
    ['Hoạt động offline','Works offline'],['An toàn & Riêng tư','Safe & Private'],
    ['Công cụ tài liệu','Document tools'],['Tác vụ chính','Main actions'],
    ['Chèn chữ ký ảnh & con dấu','Insert signature image & stamp'],
    ['Chụp ảnh → PDF phẳng, rõ nét','Photo → flat, sharp PDF'],
    ['PDF, Word, Excel, PowerPoint, ảnh, IFC','PDF, Word, Excel, PowerPoint, images, IFC']
  ];
  try{HI.forEach(r=>{I18N[r[0]]=Object.assign({},I18N[r[0]]||{},{en:r[1]});});}catch(_){}
  document.addEventListener('click',e=>{
    const b=e.target&&e.target.closest?e.target.closest('#btnSignHome'):null;
    if(!b)return;e.stopPropagation();
    const ph=document.getElementById('btnPhotoHome');if(ph)ph.click();
  },true);
  /* Trang chủ trên điện thoại: đưa nút ngôn ngữ (langBtn) và menu của nó (langMenu) từ thanh trên cùng xuống hàng thương hiệu để thanh trên không cần ghim.
     Chuyển CHÍNH các phần tử đó (không nhân đôi) nên menu vẫn neo đúng vị trí; rời trang chủ hoặc màn hình rộng thì trả về chỗ cũ.
     Nút ✕ / Mở file / ⋯ của thanh trên không cần ở trang chủ (đã có ô Mở file và các ô công cụ). */
  (function(){
    const dz=document.getElementById('dropzone'),slot=document.getElementById('hmTools');if(!dz||!slot)return;
    const mq=window.matchMedia('(max-width:1024px)');let items=null,inSlot=false;
    function capture(){
      const out=[];['langBtn','langMenu'].forEach(id=>{const el=document.getElementById(id);if(el&&el.parentNode&&el.parentNode!==slot){const mk=document.createComment(id);el.parentNode.insertBefore(mk,el);out.push({el,mk});}});
      return out.length===2?out:null;
    }
    function sync(){
      const want=mq.matches&&dz.style.display==='flex';
      if(want===inSlot)return;
      if(!items){items=capture();if(!items)return;}
      inSlot=want;
      items.forEach(({el,mk})=>{if(want)(el.id==='langMenu'?document.body:slot).appendChild(el);else if(mk.parentNode)mk.parentNode.insertBefore(el,mk.nextSibling);});   /* menu là cửa sổ nổi (fixed): đặt ở body để không thừa kế kiểu của trang chủ */
    }
    try{new MutationObserver(sync).observe(dz,{attributes:true,attributeFilter:['style']});}catch(_){}
    if(mq.addEventListener)mq.addEventListener('change',sync);else if(mq.addListener)mq.addListener(sync);
    window.addEventListener('resize',sync);sync();
  })();
  try{i18nApply();}catch(_){}
})();
  /* ================= v2.94: thanh cuộn luôn hiện cho màn hình chính ================= */
  (function(){
    const dz=document.getElementById('dropzone');if(!dz||!dz.parentElement)return;
    const stage=dz.parentElement,bar=document.createElement('div');bar.id='homeSb';bar.setAttribute('aria-hidden','true');bar.innerHTML='<i></i>';stage.appendChild(bar);
    const th=bar.firstChild;let raf=0;
    function upd(){
      raf=0;
      const vis=dz.offsetParent!==null&&getComputedStyle(dz).display!=='none',over=vis&&dz.scrollHeight>dz.clientHeight+2;
      bar.style.display=over?'block':'none';if(!over)return;
      const r=dz.getBoundingClientRect(),sr=stage.getBoundingClientRect(),h=Math.max(40,r.height-24);
      bar.style.top=(r.top-sr.top+12)+'px';bar.style.height=h+'px';bar.style.left=(r.right-sr.left-(window.matchMedia('(pointer:coarse)').matches?14:12))+'px';
      const max=dz.scrollHeight-dz.clientHeight,tH=Math.max(44,Math.min(h,h*dz.clientHeight/dz.scrollHeight));
      th.style.height=tH+'px';th.style.transform='translateY('+((h-tH)*(max>0?dz.scrollTop/max:0))+'px)';
    }
    const sched=()=>{if(!raf)raf=requestAnimationFrame(upd);};
    dz.addEventListener('scroll',sched,{passive:true});window.addEventListener('resize',sched);window.addEventListener('orientationchange',sched);
    try{new ResizeObserver(sched).observe(dz);}catch(_){}
    try{new MutationObserver(sched).observe(dz,{childList:true,subtree:true,attributes:true,attributeFilter:['class','style']});new MutationObserver(sched).observe(document.body,{attributes:true,attributeFilter:['class']});}catch(_){}
    th.addEventListener('pointerdown',e=>{
      e.preventDefault();e.stopPropagation();try{th.setPointerCapture(e.pointerId);}catch(_){}
      const y0=e.clientY,s0=dz.scrollTop,h=bar.clientHeight,tH=th.offsetHeight,max=dz.scrollHeight-dz.clientHeight;
      const mv=ev=>{dz.scrollTop=s0+(ev.clientY-y0)*max/Math.max(1,h-tH);},up=()=>{th.removeEventListener('pointermove',mv);th.removeEventListener('pointerup',up);th.removeEventListener('pointercancel',up);};
      th.addEventListener('pointermove',mv);th.addEventListener('pointerup',up);th.addEventListener('pointercancel',up);
    });
    bar.addEventListener('pointerdown',e=>{if(e.target!==bar)return;e.stopPropagation();const r=bar.getBoundingClientRect();dz.scrollTop=(e.clientY-r.top)/r.height*(dz.scrollHeight-dz.clientHeight);});
    bar.addEventListener('click',e=>e.stopPropagation());      // bấm vào thanh cuộn không được mở hộp chọn tệp của thẻ
    window.easyHomeSb={update:upd};sched();
  })();
  /* ================= HẾT v2.94 thanh cuộn màn hình chính ================= */

  /* ================= v3.00: liên kết nhà phát triển ở chân màn hình chính ================= */
  (function(){
    /* Bấm vào khối này KHÔNG được lan lên #dropzone (onclick = hộp chọn tệp). Trên vỏ Android: điều hướng top-level để vỏ bắt (shouldOverrideUrlLoading → ACTION_VIEW, mở trình duyệt hệ thống; trang app vẫn giữ nguyên). */
    document.addEventListener('click',ev=>{
      const a=ev.target&&ev.target.closest?ev.target.closest('#homeBy'):null;if(!a)return;
      ev.stopPropagation();
      if(window.AndroidSaver){ev.preventDefault();try{window.location.href=a.href;}catch(_){}}
    },true);
  })();
  /* ================= v2.95: NHỚ VỊ TRÍ TỆP (trình duyệt máy tính: Chrome / Edge) =================
     Trước đây bấm tệp ở "Gần đây" chỉ hiện thông báo rồi mở hộp chọn tệp chung chung (không về đúng thư mục).
     Nay dùng File System Access API:
       - "Mở file" dùng showOpenFilePicker (id riêng → trình duyệt nhớ thư mục lần trước) và lưu "tay cầm" của tệp vào lịch sử;
       - bấm tệp ở "Gần đây" → mở lại NGAY (xin quyền đọc 1 lần nếu cần); tệp đã bị di chuyển/xóa → mở hộp chọn TẠI ĐÚNG thư mục cũ.
     Android / iOS / trình duyệt không hỗ trợ: giữ nguyên cách cũ (AndroidRecent hoặc <input type=file>). */
  (function(){
    const ok=()=>typeof window.showOpenFilePicker==='function'&&window.isSecureContext&&window.top===window&&!/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)&&!window.AndroidSaver&&(!navigator.webdriver||window.__easyForcePicker===true);
    const H=new Map();
    const key=f=>String(f&&f.name)+'|'+(+(f&&f.size)||0)+'|'+(+(f&&f.lastModified)||0);
    const remember=(f,h)=>{try{if(f&&h)H.set(key(f),h);}catch(_){}};
    window.easyHandleFor=f=>H.get(key(f))||null;
    function feed(files){
      const fi=document.getElementById('fileInput');if(!fi||!files.length)return;
      const dt=new DataTransfer();files.forEach(f=>dt.items.add(f));fi.files=dt.files;
      fi.dispatchEvent(new Event('change',{bubbles:true}));
    }
    function fallback(){const fi=document.getElementById('fileInput');if(fi)origClick.call(fi);}
    let origClick=HTMLInputElement.prototype.click;
    window.easyPickOk=ok;
    window.easyPickFiles=async function(o){
      o=o||{};
      if(!ok()){fallback();return;}
      const op={multiple:!o.direct,id:'easypdf-open'};
      if(o.startIn&&typeof o.startIn==='object')op.startIn=o.startIn;
      let hs=null;
      const run=async opt=>{try{return await window.showOpenFilePicker(opt);}catch(e){if(e&&e.name==='AbortError')return 'abort';throw e;}};
      try{hs=await run(op);}
      catch(e){
        if(op.startIn){delete op.startIn;try{hs=await run(op);}catch(e2){fallback();return;}}      // startIn không hợp lệ → thử lại không có
        else{fallback();return;}
      }
      if(hs==='abort'||!hs||!hs.length)return;
      const files=[];
      for(const h of hs){try{const f=await h.getFile();remember(f,h);files.push(f);}catch(e){console.warn('Chọn tệp:',e);}}
      if(o.direct&&files.length&&typeof openAny==='function'){      // "Mở file": mở thẳng 1 tệp; PDF giữ tay cầm để lưu đè tại chỗ như trước
        const f=files[0],h=hs[0];
        try{await openAny(f,{candidateHandle:(typeof isPdf==='function'&&isPdf(f))?h:null});}catch(e){console.warn('Mở tệp:',e);}
        return;
      }
      feed(files);
    };
    /* mở lại bằng tay cầm đã nhớ; trả true nếu đã mở */
    window.easyOpenHandle=async function(h,rec){
      if(!ok()||!h||typeof h.getFile!=='function')return false;
      let perm='granted';
      if(typeof h.queryPermission==='function'){
        perm=await h.queryPermission({mode:'read'});
        if(perm!=='granted'&&typeof h.requestPermission==='function')perm=await h.requestPermission({mode:'read'});
      }
      if(perm!=='granted')return false;
      let f;try{f=await h.getFile();}catch(e){return false;}      // tệp đã đổi tên / bị xóa / di chuyển
      remember(f,h);feed([f]);return true;
    };
    /* "Mở file" bằng hộp chọn có nhớ thư mục */
    const fi=document.getElementById('fileInput');
    if(fi){fi.click=function(){if(!ok())return origClick.call(fi);window.easyPickFiles({});};}
  })();

  (function(){const R=[["Hiện tên địa điểm thay cho toạ độ","Show place name instead of coordinates","Tampilkan nama tempat, bukan koordinat","Ipakita ang pangalan ng lugar sa halip na coordinates","निर्देशांक के बजाय स्थान का नाम दिखाएँ","좌표 대신 장소 이름 표시","座標の代わりに地名を表示","显示地名而非坐标"],["Chế độ GPS · cần mạng · dùng dịch vụ định vị của điện thoại","GPS mode · needs internet · uses the phone's location service","Mode GPS · perlu internet · memakai layanan lokasi ponsel","GPS mode · kailangan ng internet · gamit ang location service ng telepono","GPS मोड · इंटरनेट ज़रूरी · फ़ोन की लोकेशन सेवा का उपयोग","GPS 모드 · 인터넷 필요 · 휴대폰 위치 서비스 사용","GPSモード · 通信が必要 · 端末の位置情報サービスを使用","GPS 模式 · 需要联网 · 使用手机定位服务"],["Hiện tên địa điểm thay cho toạ độ? Toạ độ GPS sẽ được gửi tới dịch vụ định vị của điện thoại (Google) để tra tên phường/xã, tỉnh. Cần có mạng.","Show the place name instead of coordinates? GPS coordinates will be sent to the phone's location service (Google) to look up the ward/commune and province. Internet is required.","Tampilkan nama tempat, bukan koordinat? Koordinat GPS akan dikirim ke layanan lokasi ponsel (Google) untuk mencari nama kelurahan dan provinsi. Perlu internet.","Ipakita ang pangalan ng lugar sa halip na coordinates? Ipapadala ang GPS coordinates sa location service ng telepono (Google) para hanapin ang barangay at probinsya. Kailangan ng internet.","निर्देशांक के बजाय स्थान का नाम दिखाएँ? वार्ड और प्रांत खोजने के लिए GPS निर्देशांक फ़ोन की लोकेशन सेवा (Google) को भेजे जाएँगे। इंटरनेट ज़रूरी है।","좌표 대신 장소 이름을 표시할까요? 동·읍면과 도를 찾기 위해 GPS 좌표가 휴대폰 위치 서비스(Google)로 전송됩니다. 인터넷이 필요합니다.","座標の代わりに地名を表示しますか？区・町と省を調べるため、GPS座標が端末の位置情報サービス（Google）に送信されます。通信が必要です。","显示地名而非坐标？GPS 坐标将发送到手机定位服务（Google）以查询坊/乡和省份。需要联网。"]];try{for(const r of R){const o=I18N[r[0]]||(I18N[r[0]]={});o.en=r[1];o.id=r[2];o.fil=r[3];o.ko=r[5];o.ja=r[6];o['zh-CN']=r[7];if(typeof I18N_HI!=='undefined')I18N_HI[r[0]]=r[4];}}catch(_){}})();
  (function(){try{const o=I18N['Đếm']||(I18N['Đếm']={});Object.assign(o,{en:'Count',id:'Hitung',fil:'Bilang',ko:'세기',ja:'数える','zh-CN':'计数'});if(typeof I18N_HI!=='undefined')I18N_HI['Đếm']='गिनें';}catch(_){}})();
  /* ================= v3.09: MỜI ĐÁNH GIÁ TRÊN GOOGLE PLAY (làm an toàn) =================
     - Chỉ chạy trong app Android (có cầu nối AndroidSaver). Bản web/máy tính: không bao giờ hiện.
     - KHÔNG hỏi cảm nhận rồi mới chia nhánh (không lọc người đánh giá), KHÔNG tặng quà/mở khoá để đổi sao.
     - Không gửi dữ liệu nào ra ngoài: chỉ lưu vài bộ đếm cục bộ; nút "Đánh giá" mở trang Play bằng vỏ Android (ACTION_VIEW).
     - Chỉ hỏi sau khi lưu/xuất THÀNH CÔNG, khi không còn hộp thoại/chỉnh sửa dở; tối đa 3 lần suốt đời, cách nhau ≥60 ngày.
     - Công tắc tắt khẩn: RATE_ENABLED=false. */
  (function(){
    const RATE_ENABLED=true;
    const KEY='ccpdf_rate_v1',PLAY_URL='https://play.google.com/store/apps/details?id=com.PDF.easypdf';
    const MIN_SAVES=3,MIN_DAYS=7,GAP_DAYS=60,MAX_SHOWN=3,DAY=864e5;
    const load=()=>Object.assign({first:0,saves:0,shown:0,last:0,never:false,done:false},LS.json(KEY,null)||{});
    const store=s=>LS.set(KEY,JSON.stringify(s));
    const inShell=()=>{try{return !!window.AndroidSaver;}catch(_){return false;}};
    function overlayOpen(){
      try{
        if(document.visibilityState!=='visible')return true;
        const vis=e=>e&&e.offsetParent!==null;
        if([...document.querySelectorAll('.mback')].some(e=>getComputedStyle(e).display!=='none'&&e.getAttribute('aria-hidden')!=='true'))return true;
        const tm=document.getElementById('tourMask');if(tm&&tm.classList.contains('on'))return true;
        if(document.querySelector('#scanPanel.open,#qrPanel.open,#ecCam.open,#cmLayer.open'))return true;
        if(typeof easySaving!=='undefined'&&easySaving)return true;
        if(typeof sessionDirty!=='undefined'&&sessionDirty)return true;   // đang có thay đổi chưa lưu: không làm phiền
        return false;
      }catch(_){return true;}                                              // không chắc -> không hỏi
    }
    function close(){const c=document.getElementById('easyRate');if(c)c.remove();}
    function openPlay(){try{window.open(PLAY_URL,'_blank','noopener');}catch(_){}}
    function show(){
      if(document.getElementById('easyRate'))return;
      if(!document.getElementById('easyRateCss')){
        const st=document.createElement('style');st.id='easyRateCss';
        st.textContent='#easyRate{position:fixed;left:12px;right:12px;bottom:max(14px,env(safe-area-inset-bottom));z-index:90;max-width:460px;margin:0 auto;background:#fff;border-radius:18px;padding:14px 14px 12px;box-shadow:0 14px 44px rgba(26,43,109,.34);border:1px solid #e3e7f3;color:#1b2340;font:14px/1.4 system-ui,"Segoe UI",Roboto,sans-serif}'
        +'#easyRate b{display:block;font-size:15px}#easyRate p{margin:4px 0 10px;color:#6c7690;font-size:13px}'
        +'#easyRate .r{display:flex;gap:8px;flex-wrap:wrap}#easyRate button{flex:1 1 auto;min-height:44px;border-radius:12px;border:1px solid #e3e7f3;background:#f6f7fb;font:600 13.5px/1.1 inherit;font-family:inherit;color:#1b2340;padding:8px 12px;cursor:pointer}'
        +'#easyRate button.go{flex:1 1 100%;border:0;background:linear-gradient(100deg,#6c4bf4,#2f6bff);color:#fff;font-size:14.5px}#easyRate button.never{background:none;border-color:transparent;color:#6c7690;font-weight:500}';
        document.head.appendChild(st);
      }
      const c=document.createElement('div');c.id='easyRate';c.setAttribute('role','dialog');c.setAttribute('aria-live','polite');
      /* dịch NGAY khi tạo thẻ (T), không chờ bộ quan sát giao diện — tránh thẻ hiện sai ngôn ngữ trong giây đầu */
      const mk=(tag,txt,cls)=>{const e=document.createElement(tag);e.textContent=T(txt);if(cls){e.className=cls;e.type='button';}return e;};
      const row=document.createElement('div');row.className='r';
      row.appendChild(mk('button','⭐ Đánh giá trên Google Play','go'));row.appendChild(mk('button','Để sau','later'));row.appendChild(mk('button','Không hỏi nữa','never'));
      c.appendChild(mk('b','Bạn thấy Easy PDF thế nào?'));c.appendChild(mk('p','Đánh giá của bạn giúp ứng dụng hoàn thiện hơn.'));c.appendChild(row);
      document.body.appendChild(c);
      c.querySelector('.go').onclick=()=>{const s=load();s.done=true;store(s);close();openPlay();};
      c.querySelector('.later').onclick=close;
      c.querySelector('.never').onclick=()=>{const s=load();s.never=true;store(s);close();};
    }
    function maybeAsk(){
      if(!RATE_ENABLED||!inShell())return false;
      const s=load(),now=Date.now();
      if(s.never||s.done||s.shown>=MAX_SHOWN)return false;
      if(!s.first||now-s.first<MIN_DAYS*DAY||s.saves<MIN_SAVES)return false;
      if(s.last&&now-s.last<GAP_DAYS*DAY)return false;
      if(overlayOpen())return false;
      s.shown++;s.last=now;store(s);   // ghi nhận ngay lúc hiện: dù đóng bằng cách nào cũng không hỏi lại sớm
      show();return true;
    }
    /* ghi nhận ngày dùng đầu tiên (không ghi nếu ngoài app Android) */
    if(RATE_ENABLED&&inShell()){const s=load();if(!s.first){s.first=Date.now();store(s);}}
    window.easyRate={
      noteSave(r){
        if(!RATE_ENABLED||!inShell())return;
        if(r&&r.confirmed===false)return;                     // lưu thất bại không tính
        const s=load();if(!s.first)s.first=Date.now();s.saves++;store(s);
        setTimeout(maybeAsk,2500);
      },
      ask:maybeAsk,state:load
    };
    /* móc vào hàm download(): mỗi lần xuất/lưu thành công được tính một lần */
    try{
      const _dl=download;
      download=function(){const r=_dl.apply(this,arguments);try{window.easyRate.noteSave(r);}catch(_){}return r;};
    }catch(_){}
  })();
