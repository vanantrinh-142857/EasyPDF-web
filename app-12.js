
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
  /* ================= v3.10: TÊN ĐỊA ĐIỂM TỪ GPS =================
     Android: AndroidSaver.reverseGeocode(lat, lon) → JSON (adminArea, subLocality, locality, line…) qua Geocoder của Android
     (cần mạng trên điện thoại; toạ độ đi qua dịch vụ định vị của Google trên máy). Không có cầu nối / không có mạng → null. */
  (function(){
    const cache=new Map();
    const ab=s=>String(s||'').trim().replace(/^Phường\s+/i,'P. ').replace(/^Xã\s+/i,'X. ').replace(/^Thị trấn\s+/i,'TT. ').replace(/^Đặc khu\s+/i,'ĐK. ');
    function label(o){
      if(!o||typeof o!=='object')return '';
      if(o.label)return String(o.label);
      let prov=String(o.adminArea||'').trim().replace(/^(Tỉnh|Thành phố|TP\.?)\s+/i,'');
      if(/^Hồ Chí Minh$/i.test(prov))prov='TP. Hồ Chí Minh';
      const parts=String(o.line||'').split(',').map(s=>s.trim()).filter(Boolean);
      let local=o.subLocality||parts.find(p=>/^(Phường|Xã|Thị trấn|Đặc khu)\s/i.test(p))||o.locality||o.subAdminArea||'';
      if(o.countryCode&&o.countryCode!=='VN'){local=o.locality||o.subAdminArea||local;}
      const out=[];if(local)out.push(ab(local));if(prov&&ab(local)!==prov)out.push(prov);
      return out.join(', ')||parts.slice(0,2).join(', ');
    }
    function bridge(){const a=window.AndroidSaver||window.EasyPDFNative||window.AndroidBridge;return a&&typeof a.reverseGeocode==='function'?a:null;}
    /* trả Promise<string|null>; dùng lại kết quả trong bán kính ~60 m */
    window.easyReverseGeo=function(lat,lon){
      lat=+lat;lon=+lon;if(!(Number.isFinite(lat)&&Number.isFinite(lon)))return Promise.resolve(null);
      for(const [k,v] of cache){const [a,b]=k.split(',').map(Number);if(Math.abs(a-lat)<0.0006&&Math.abs(b-lon)<0.0006)return Promise.resolve(v);}
      const br=bridge();if(!br)return Promise.resolve(null);
      return new Promise(res=>setTimeout(()=>{   /* nhường một nhịp để giao diện vẽ xong rồi mới gọi (cuộc gọi cầu nối là đồng bộ) */
        let out=null;try{const raw=br.reverseGeocode(lat,lon);if(raw){const o=typeof raw==='string'?JSON.parse(raw):raw;out=label(o)||null;}}catch(e){console.warn('reverseGeocode',e);}
        if(out){cache.set(lat.toFixed(5)+','+lon.toFixed(5),out);if(cache.size>60)cache.delete(cache.keys().next().value);}
        res(out);
      },30));
    };
    window.easyGeoLabel=label;
    window.easyReverseGeoAvailable=()=>!!bridge();
  })();
  /* ================= v3.03: CAMERA HIỆN TRƯỜNG =================
     Chụp ảnh trong app (getUserMedia) → chỉnh màu kiểu ảnh hiện trường → chèn tem logo/đơn vị/ngày giờ/vị trí
     → ghi EXIF ngày giờ (+GPS nếu có) → tự lưu vào Download/EasyPDF. Màn hình: Camera · Thông tin trên ảnh · Ảnh đã chụp.
     Không gửi ảnh đi đâu. GPS chỉ dùng khi người dùng chọn chế độ GPS. */
  (function(Tg){
    let BUILD=true;const T=k=>BUILD?k:Tg(k);   /* dựng giao diện bằng chuỗi gốc tiếng Việt rồi mới dịch → đổi ngôn ngữ lúc đang chạy cũng đúng */
    const EC={stream:null,track:null,facing:'environment',zoom:1,hwZoom:null,torch:false,shots:[],idx:-1,timer:0,busy:false,
      gps:null,gpsAt:0,logoImg:null,open:false,restoreEd:null,grabbing:false,pending:0,q:Promise.resolve(),names:{},roll:null,maxZ:5};
    const DEF={auto:true,logo:'',unit:'',showBrand:true,showDate:true,showLoc:true,locMode:'gps',locText:'',
      note:'',style:'big',color:'#ffffff',look:'site',ratio:'4:3',maxSide:1920,code:true,autoSave:true,
      logoScale:100,logoShape:'orig',bgA:100,cats:'',grid:false,geoName:true};
    const OLD_CATS='Ráp, Hàn, NDT, Sơn, Đóng gói';   /* v3.10: mặc định cũ — người dùng còn lưu đúng chuỗi này thì vẫn được dịch */
    let CFG=Object.assign({},DEF,LS.json('ec_cfg',{})||{});
    /* v3.15: bản cũ lưu vĩnh viễn "không hiện tên địa điểm" khi người dùng lỡ chạm ra ngoài hộp thoại hỏi → gỡ một lần */
    if(LS.get('ec_geo_v','')!=='2'){if(CFG.geoName===false){CFG.geoName=true;LS.set('ec_cfg',JSON.stringify(CFG));}LS.set('ec_geo_v','2');}
    /* v3.18: ghi chú địa điểm mặc định là GPS. Cấu hình cũ đã lưu 'fixed' (vì đó từng là mặc định) → chuyển sang GPS MỘT lần; sau đó người dùng chọn 'Cố định' thì được giữ nguyên */
    if(LS.get('ec_locmode_v','')!=='1'){if(CFG.locMode!=='gps'){CFG.locMode='gps';LS.set('ec_cfg',JSON.stringify(CFG));}LS.set('ec_locmode_v','1');}
    const z2=n=>String(n).padStart(2,'0');
    const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

    /* ---------- giao diện ---------- */
    const css=`
#ecCam,#ecSet,#ecRev{position:fixed;inset:0;display:none;flex-direction:column;font-family:"Segoe UI",Roboto,Arial,sans-serif}
#ecCam{z-index:2600;background:#0b0f17;color:#fff}#ecRev{z-index:2620;background:#0b0f17;color:#fff}#ecSet{z-index:2640;background:#f3f6fb;color:#16202c}
#ecCam.open,#ecSet.open,#ecRev.open{display:flex}
.ecTop{display:flex;align-items:center;gap:8px;padding:max(10px,env(safe-area-inset-top,0px)) 12px 10px;flex:none}
.ecTop b{flex:1;font-size:18px;text-align:center}
.ecIc{border:none;background:transparent;color:inherit;font-size:22px;min-width:44px;height:44px;border-radius:22px;padding:0 8px;cursor:pointer;line-height:1}
.ecIc.on{color:#ffd400}.ecPill{border:1.5px solid #fff;border-radius:8px;padding:3px 7px;font-size:14px;font-weight:700}
#ecStage{flex:1;min-height:0;position:relative;display:flex;align-items:center;justify-content:center;overflow:hidden}
#ecFrame{position:relative;overflow:hidden;background:#000;touch-action:none}
#ecFrame{background:linear-gradient(#0d1522,#05080d)}
#ecFrame video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transform-origin:50% 50%;opacity:0;transition:opacity .22s}
#ecFrame.live video{opacity:1}
#ecPoster{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:blur(18px) brightness(.85);transform:scale(1.15);transition:opacity .28s;display:none}
#ecFrame.poster #ecPoster{display:block}#ecFrame.live #ecPoster{opacity:0}
#ecOv,#ecGrid{transition:opacity .22s}#ecFrame:not(.live) #ecOv,#ecFrame:not(.live) #ecGrid{opacity:0}
#ecFrame canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
#ecFocus{position:absolute;width:64px;height:64px;margin:-32px 0 0 -32px;border:2px solid #ffd400;border-radius:4px;display:none;pointer-events:none}
#ecFlash{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none;transition:opacity .25s}
#ecMsg{position:absolute;left:12px;right:12px;top:10px;text-align:center;font-size:13px;color:#fde68a;text-shadow:0 1px 2px #000;pointer-events:none}
.ecBot{flex:none;padding:8px 18px calc(16px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;align-items:center;gap:8px}
#ecZoom{border:1.5px solid rgba(255,255,255,.7);background:rgba(0,0,0,.4);color:#fff;border-radius:16px;font-weight:700;font-size:13px;padding:4px 10px;min-height:0;height:auto}
.ecMode{color:#38d6ff;font-weight:800;font-size:14px;border-bottom:2px solid #38d6ff;padding-bottom:2px}
.ecRow{display:flex;align-items:center;justify-content:space-between;width:100%;max-width:460px}
.ecSide{width:84px;display:flex;flex-direction:column;align-items:center;gap:4px;font-size:13px;background:none;border:none;color:#fff;cursor:pointer;padding:0;min-height:0;height:auto}
#ecThumb{width:58px;height:58px;border-radius:10px;border:2px solid #fff;background:#1f2937 center/cover no-repeat}
.ecRound{width:56px;height:56px;border-radius:50%;background:rgba(255,255,255,.14);display:flex;align-items:center;justify-content:center;font-size:24px}
#ecShutter{width:82px;height:82px;border-radius:50%;border:4px solid #2f7cf6;background:#fff;box-shadow:inset 0 0 0 4px #0b0f17;cursor:pointer;padding:0;min-height:0}
#ecShutter:active{transform:scale(.94)}#ecShutter[disabled]{opacity:.5}
#ecSet .ecTop{background:#fff;border-bottom:1px solid #e3e8ef}#ecSet .ecTop b{text-align:left}
.ecScroll{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:12px 14px 20px}
.ecCard{background:#fff;border-radius:16px;padding:12px 14px;margin-bottom:12px;box-shadow:0 1px 2px rgba(0,0,0,.05)}
.ecCard.blue{background:#e8f0ff}
.ecLine{display:flex;align-items:center;gap:12px;padding:9px 0;border-bottom:1px solid #eef1f5;font-size:15px;font-weight:600}
.ecLine:last-child{border-bottom:none}.ecLine span{flex:1}.ecLine small{display:block;font-weight:400;color:#5b6675;font-size:12.5px}
.ecSw{position:relative;width:50px;height:28px;flex:none}.ecSw input{opacity:0;width:0;height:0;position:absolute}
.ecSw i{position:absolute;inset:0;border-radius:14px;background:#c9d1dc;transition:.2s}
.ecSw i::after{content:'';position:absolute;left:3px;top:3px;width:22px;height:22px;border-radius:50%;background:#fff;transition:.2s}
.ecSw input:checked+i{background:#2f6bf6}.ecSw input:checked+i::after{left:25px}
.ecBrand{display:flex;gap:12px;align-items:stretch}
#ecLogoBtn{width:96px;flex:none;border:1px solid #dfe5ee;border-radius:14px;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;color:#2f6bf6;font-weight:700;font-size:13px;cursor:pointer;padding:6px}
#ecLogoBtn canvas{width:54px;height:54px}
.ecFld{flex:1;display:flex;flex-direction:column;gap:5px;font-size:13px;font-weight:700}
.ecFld input,.ecFld select,.ecInp{border:1px solid #cfd7e2;border-radius:10px;padding:10px 12px;font-size:15px;background:#fff;color:#16202c;width:100%;box-sizing:border-box}
.ecSeg{display:flex;background:#eef2f7;border-radius:12px;padding:3px;gap:3px;margin:6px 0}
.ecSeg button{flex:1;border:none;background:transparent;border-radius:10px;padding:8px 4px;font-size:14px;font-weight:600;color:#33404f;min-height:0;height:auto;cursor:pointer}
.ecSeg button.on{background:#2f6bf6;color:#fff}
.ecH{font-size:15px;font-weight:800;margin:4px 2px 8px}
.ecStyles{display:flex;gap:8px}.ecStyles button{flex:1;border:1.5px solid #dfe5ee;border-radius:12px;background:#fff;padding:8px 4px;font-size:13px;font-weight:600;min-height:0;height:auto;cursor:pointer;color:#16202c}
.ecStyles button.on{border-color:#2f6bf6;background:#eef4ff;color:#1d4fd8}
.ecDots{display:flex;gap:12px;align-items:center}.ecDots button{width:30px;height:30px;border-radius:50%;border:2px solid #cfd7e2;padding:0;min-height:0;cursor:pointer}
.ecDots button.on{outline:3px solid #2f6bf6;outline-offset:2px}
#ecPrev{width:100%;border-radius:12px;display:block;background:#555}
.ecSave{flex:none;margin:0 14px calc(12px + env(safe-area-inset-bottom,0px));border:none;border-radius:14px;background:#2f6bf6;color:#fff;font-size:18px;font-weight:800;padding:14px;cursor:pointer}
#ecRevImgWrap{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;position:relative;background:#000}
#ecRevImg{max-width:100%;max-height:100%;object-fit:contain}
.ecNav{position:absolute;top:50%;transform:translateY(-50%);width:40px;height:56px;border:none;border-radius:10px;background:rgba(0,0,0,.35);color:#fff;font-size:28px;cursor:pointer;min-height:0}
#ecRevPrev{left:6px}#ecRevNext{right:6px}
#ecRevSt{text-align:center;color:#cbd5e1;font-size:14px;padding:10px 8px 4px}
#ecRevSt button{margin-left:8px;border:1px solid #64748b;background:transparent;color:#fff;border-radius:8px;padding:3px 10px;min-height:0;height:auto}
.ecActs{display:flex;justify-content:space-around;padding:8px 6px calc(14px + env(safe-area-inset-bottom,0px))}
.ecActs button{background:none;border:none;color:#fff;display:flex;flex-direction:column;align-items:center;gap:4px;font-size:13px;min-width:0;flex:1;cursor:pointer;min-height:0;height:auto}
.ecActs button i{font-style:normal;font-size:24px}.ecActs button:first-child{color:#38d6ff}
#ecInfo{position:absolute;left:10px;right:10px;bottom:10px;background:rgba(15,23,34,.92);border-radius:14px;padding:12px 14px;font-size:13.5px;line-height:1.6;display:none}
#ecInfo.open{display:block}#ecInfo b{color:#93c5fd;display:inline-block;min-width:92px}
#ecMsg{top:46px}
#ecChips{position:absolute;left:8px;right:8px;top:8px;z-index:3;display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch}
#ecChips::-webkit-scrollbar{display:none}
#ecChips button{position:relative}
#ecChips button::after{content:'';position:absolute;left:-2px;right:-2px;top:-8px;bottom:-8px}
#ecChips button{flex:0 0 auto;border:1.5px solid rgba(255,255,255,.55);background:rgba(8,12,18,.55);color:#fff;border-radius:16px;padding:5px 12px;font-size:13px;font-weight:700;min-height:0;height:auto;cursor:pointer}
#ecChips button.on{background:#2f7cf6;border-color:#2f7cf6}
#ecGrid{position:absolute;inset:0;pointer-events:none;display:none}
#ecGrid.on{display:block}#ecGrid svg{position:absolute;inset:0;width:100%;height:100%}
#ecGrid line{stroke:rgba(255,255,255,.5);stroke-width:1;vector-effect:non-scaling-stroke}
#ecLvl{position:absolute;left:22%;width:56%;top:50%;height:0;border-top:2px solid rgba(255,255,255,.85);display:none;box-shadow:0 0 3px rgba(0,0,0,.6)}
#ecLvl.ok{border-top-color:#3ddc84}
#ecLvlC{position:absolute;left:50%;top:50%;width:10px;height:10px;margin:-5px 0 0 -5px;border:1.5px solid rgba(255,255,255,.7);border-radius:50%;display:none}
#ecPdf{position:fixed;inset:0;z-index:2660;display:none;flex-direction:column;background:#f3f6fb;color:#16202c;font-family:"Segoe UI",Roboto,Arial,sans-serif}
#ecPdf.open{display:flex}#ecPdf .ecTop{background:#fff;border-bottom:1px solid #e3e8ef}#ecPdf .ecTop b{text-align:left}
.ecPdfGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px;padding:12px 14px}
.ecPdfGrid button{position:relative;border:2px solid #cfd7e2;border-radius:10px;padding:0;background:#1f2937 center/cover no-repeat;aspect-ratio:1;min-height:0;height:auto;cursor:pointer;overflow:hidden}
.ecPdfGrid button.on{border-color:#2f6bf6}
.ecPdfGrid button i{position:absolute;right:4px;top:4px;width:22px;height:22px;border-radius:50%;background:rgba(255,255,255,.85);border:2px solid #98a4b3;font-style:normal;font-size:14px;line-height:18px;text-align:center;color:#fff}
.ecPdfGrid button.on i{background:#2f6bf6;border-color:#2f6bf6}
.ecPdfAct{display:flex;gap:8px;margin:0 14px calc(12px + env(safe-area-inset-bottom,0px))}
.ecPdfAct button{flex:1;border:none;border-radius:14px;background:#2f6bf6;color:#fff;font-size:15px;font-weight:800;padding:13px 6px;cursor:pointer;min-height:0;height:auto}
.ecPdfAct button.sec{background:#e8f0ff;color:#1d4fd8}.ecPdfAct button[disabled]{opacity:.5}
#ecCam #ecStage{position:absolute;inset:0}
#ecCam .ecTop{position:absolute;top:0;left:0;right:0;z-index:4;background:linear-gradient(rgba(0,0,0,.55),rgba(0,0,0,0));pointer-events:none}
#ecCam .ecBot{position:absolute;bottom:0;left:0;right:0;z-index:4;background:linear-gradient(rgba(0,0,0,0),rgba(0,0,0,.6) 35%);pointer-events:none}
#ecCam .ecTop>*,#ecCam .ecBot>*,#ecCam .ecRow>*{pointer-events:auto}#ecCam .ecTop>span,#ecCam .ecRow{pointer-events:none}
@media (orientation:landscape) and (max-height:620px){
  #ecCam.open{flex-direction:row}
  #ecCam .ecTop{bottom:0;right:auto;background:linear-gradient(90deg,rgba(0,0,0,.55),rgba(0,0,0,0))}
  #ecCam .ecBot{top:0;left:auto;background:linear-gradient(270deg,rgba(0,0,0,.6),rgba(0,0,0,0))}
  #ecCam .ecTop{flex-direction:column;justify-content:space-around;width:58px;box-sizing:border-box;padding:max(8px,env(safe-area-inset-top,0px)) 6px max(8px,env(safe-area-inset-bottom,0px)) max(8px,env(safe-area-inset-left,0px))}
  #ecCam .ecTop>span{display:none}
  #ecCam .ecBot{width:120px;flex:none;box-sizing:border-box;justify-content:center;gap:10px;padding:8px max(10px,env(safe-area-inset-right,0px)) 8px 8px}
  #ecCam .ecRow{flex-direction:column;width:auto;max-width:none;gap:12px}
  #ecCam #ecFlip{order:1}#ecCam #ecShutter{order:2;width:76px;height:76px}#ecCam #ecGo{order:3}
  #ecCam .ecSide{width:auto}#ecCam .ecSide span:last-child{display:none}
  #ecCam #ecThumb{width:54px;height:54px}#ecCam .ecRound{width:52px;height:52px}
}
`;
    const st=document.createElement('style');st.id='ecCss';st.textContent=css;document.head.appendChild(st);
    const host=document.createElement('div');
    host.innerHTML=`
<div id="ecCam" role="dialog" aria-modal="true" aria-label="${esc(T('Camera hiện trường'))}">
 <div class="ecTop"><button class="ecIc" id="ecClose" aria-label="${esc(T('Quay lại'))}">‹</button><span style="flex:1"></span>
  <button class="ecIc" id="ecTorch" aria-label="${esc(T('Đèn'))}">⚡</button><span style="flex:1"></span>
  <button class="ecIc" id="ecRatio" aria-label="${esc(T('Tỉ lệ khung'))}"><span class="ecPill">4:3</span></button><span style="flex:1"></span>
  <button class="ecIc" id="ecGridBtn" aria-label="${esc(T('Lưới và thước thăng bằng'))}">▦</button><span style="flex:1"></span>
  <button class="ecIc" id="ecGear" aria-label="${esc(T('Thông tin trên ảnh'))}">⚙</button></div>
 <div id="ecStage"><div id="ecFrame"><img id="ecPoster" alt=""><video id="ecVideo" playsinline muted autoplay></video><canvas id="ecOv"></canvas><div id="ecGrid"><svg viewBox="0 0 3 3" preserveAspectRatio="none"><line x1="1" y1="0" x2="1" y2="3"/><line x1="2" y1="0" x2="2" y2="3"/><line x1="0" y1="1" x2="3" y2="1"/><line x1="0" y1="2" x2="3" y2="2"/></svg><div id="ecLvl"></div><div id="ecLvlC"></div></div><div id="ecFocus"></div><div id="ecFlash"></div></div><div id="ecChips"></div><div id="ecMsg"></div></div>
 <div class="ecBot"><button id="ecZoom">1×</button><div class="ecMode">${esc(T('ẢNH'))}</div>
  <div class="ecRow"><button class="ecSide" id="ecGo"><span id="ecThumb"></span><span>${esc(T('Thư viện'))}</span></button>
   <button id="ecShutter" aria-label="${esc(T('Chụp ảnh'))}"></button>
   <button class="ecSide" id="ecFlip"><span class="ecRound">⟳</span><span>${esc(T('Đổi camera'))}</span></button></div></div>
</div>
<div id="ecSet" role="dialog" aria-modal="true" aria-label="${esc(T('Thông tin trên ảnh'))}">
 <div class="ecTop"><button class="ecIc" id="ecSetBack" aria-label="${esc(T('Quay lại'))}">←</button><b>${esc(T('Thông tin trên ảnh'))}</b></div>
 <div class="ecScroll">
  <div class="ecCard blue"><div class="ecLine"><span>${esc(T('Tự động chèn'))}<small>${esc(T('Ghi nhớ cho lần chụp sau'))}</small></span><label class="ecSw"><input type="checkbox" id="ecAuto"><i></i></label></div></div>
  <div class="ecCard"><div class="ecBrand"><button id="ecLogoBtn" type="button"><canvas id="ecLogoCv" width="108" height="108"></canvas><span id="ecLogoLbl">${esc(T('Đổi logo'))}</span></button>
   <label class="ecFld">${esc(T('Tên đơn vị'))}<input id="ecUnit" maxlength="40"><span style="display:flex;gap:6px"><button type="button" class="ecInp" id="ecLogoDel" style="padding:6px;font-size:12.5px;cursor:pointer">${esc(T('Bỏ logo'))}</button></span></label></div>
   <div class="ecLine" style="margin-top:8px"><span>${esc(T('Cỡ logo'))}<small id="ecLogoPct">100%</small></span><input type="range" id="ecLogoScale" min="50" max="200" step="10" style="flex:1.4;min-width:0"></div>
   <div style="font-size:13px;font-weight:700;margin-top:2px">${esc(T('Dạng logo'))}</div>
   <div class="ecSeg" id="ecLogoShape"><button data-v="orig" type="button">${esc(T('Gốc'))}</button><button data-v="round" type="button">${esc(T('Bo góc'))}</button><button data-v="circle" type="button">${esc(T('Tròn'))}</button></div></div>
  <div class="ecCard">
   <div class="ecLine"><span>🏢 ${esc(T('Logo và tên đơn vị'))}</span><label class="ecSw"><input type="checkbox" id="ecShowBrand"><i></i></label></div>
   <div class="ecLine"><span>📅 ${esc(T('Ngày, giờ chụp'))}</span><label class="ecSw"><input type="checkbox" id="ecShowDate"><i></i></label></div>
   <div class="ecLine"><span>📍 ${esc(T('Vị trí'))}</span><label class="ecSw"><input type="checkbox" id="ecShowLoc"><i></i></label></div>
   <div class="ecSeg" id="ecLocMode"><button data-v="gps" type="button">◎ GPS</button><button data-v="fixed" type="button">📍 ${esc(T('Cố định'))}</button></div>
   <div class="ecLine" id="ecGeoLine"><span>${esc(T('Hiện tên địa điểm thay cho toạ độ'))}<small>${esc(T('Chế độ GPS · cần mạng · dùng dịch vụ định vị của điện thoại'))}</small></span><label class="ecSw"><input type="checkbox" id="ecGeoName"><i></i></label></div>
   <input class="ecInp" id="ecLocText" maxlength="80">
   <div style="height:8px"></div><input class="ecInp" id="ecNote" maxlength="80" placeholder="${esc(T('Hạng mục / ghi chú (tuỳ chọn)'))}">
   <div style="height:8px"></div><label class="ecFld">${esc(T('Nút hạng mục nhanh trên màn camera'))}<input class="ecInp" id="ecCats" maxlength="120" placeholder="${esc(T('Ráp, Hàn, NDT, Sơn'))}"></label>
  </div>
  <div class="ecH">${esc(T('Kiểu hiển thị'))}</div>
  <div class="ecCard"><div class="ecStyles" id="ecStyle"><button data-v="big" type="button">${esc(T('Giờ lớn'))}</button><button data-v="corner" type="button">${esc(T('Góc ảnh'))}</button><button data-v="strip" type="button">${esc(T('Dải dưới'))}</button></div>
   <div class="ecLine" style="margin-top:6px"><span>${esc(T('Màu chữ'))}</span><div class="ecDots" id="ecColor"><button data-v="#ffffff" style="background:#fff" type="button" aria-label="${esc(T('Trắng'))}"></button><button data-v="#ffe14a" style="background:#ffe14a" type="button" aria-label="${esc(T('Vàng'))}"></button><button data-v="#5ee7f2" style="background:#5ee7f2" type="button" aria-label="${esc(T('Xanh'))}"></button></div></div>
   <div class="ecLine"><span>${esc(T('Độ đậm nền tem'))}<small id="ecBgPct">100%</small></span><input type="range" id="ecBgA" min="0" max="100" step="5" style="flex:1.4;min-width:0"></div>
   <div class="ecLine"><span>${esc(T('Chữ EasyPDF nhỏ cạnh phải ảnh'))}</span><label class="ecSw"><input type="checkbox" id="ecCode"><i></i></label></div></div>
  <div class="ecH">${esc(T('Chất lượng ảnh'))}</div>
  <div class="ecCard"><div style="font-size:13px;font-weight:700">${esc(T('Màu ảnh'))}</div>
   <div class="ecSeg" id="ecLook"><button data-v="site" type="button">${esc(T('Hiện trường'))}</button><button data-v="natural" type="button">${esc(T('Tự nhiên'))}</button><button data-v="off" type="button">${esc(T('Gốc'))}</button></div>
   <div style="font-size:13px;font-weight:700;margin-top:4px">${esc(T('Kích thước lưu (cạnh dài)'))}</div>
   <div class="ecSeg" id="ecSize"><button data-v="1280" type="button">1280</button><button data-v="1920" type="button">1920</button><button data-v="2560" type="button">2560</button><button data-v="0" type="button">${esc(T('Gốc'))}</button></div>
   <div class="ecLine"><span>${esc(T('Tự lưu vào thiết bị sau khi chụp'))}</span><label class="ecSw"><input type="checkbox" id="ecAutoSave"><i></i></label></div></div>
  <canvas id="ecPrev" width="720" height="300"></canvas>
 </div>
 <button class="ecSave" id="ecSetSave" type="button">${esc(T('Lưu cài đặt'))}</button>
 <input type="file" id="ecLogoIn" accept="image/*" hidden>
</div>
<div id="ecRev" role="dialog" aria-modal="true" aria-label="${esc(T('Ảnh đã chụp'))}">
 <div class="ecTop"><button class="ecIc" id="ecRevBack" aria-label="${esc(T('Quay lại'))}">‹</button><b>${esc(T('Ảnh đã chụp'))}</b><button class="ecIc" id="ecRevInfoBtn" aria-label="${esc(T('Thông tin'))}">ⓘ</button></div>
 <div id="ecRevImgWrap"><img id="ecRevImg" alt=""><button class="ecNav" id="ecRevPrev" aria-label="${esc(T('Ảnh trước'))}">‹</button><button class="ecNav" id="ecRevNext" aria-label="${esc(T('Ảnh sau'))}">›</button><div id="ecInfo"></div></div>
 <div id="ecRevSt"></div>
 <div class="ecActs"><button id="ecRevNote"><i>✏️</i>${esc(T('Ghi chú'))}</button><button id="ecRevShare"><i>⤴</i>${esc(T('Chia sẻ'))}</button><button id="ecRevCount"><i>🔢</i>${esc(T('Đếm'))}</button><button id="ecRevPdf"><i>📄</i>PDF</button><button id="ecRevInfo"><i>ⓘ</i>${esc(T('Thông tin'))}</button><button id="ecRevDel"><i>🗑</i>${esc(T('Xóa'))}</button></div>
</div>
<div id="ecPdf" role="dialog" aria-modal="true" aria-label="${esc(T('Biên bản ảnh PDF'))}">
 <div class="ecTop"><button class="ecIc" id="ecPdfBack" aria-label="${esc(T('Quay lại'))}">←</button><b>${esc(T('Biên bản ảnh PDF'))}</b><button class="ecIc" id="ecPdfAll" style="font-size:14px;font-weight:700">${esc(T('Chọn tất cả'))}</button></div>
 <div class="ecScroll"><label class="ecFld" style="margin:2px 2px 4px">${esc(T('Tiêu đề biên bản'))}<input class="ecInp" id="ecPdfTitle" maxlength="80"></label>
  <div class="ecPdfGrid" id="ecPdfGrid"></div></div>
 <div id="ecPdfSt" style="text-align:center;font-size:13px;color:#5b6675;padding:0 14px 6px;min-height:18px"></div>
 <div class="ecPdfAct"><button id="ecPdfView">${esc(T('Tạo và mở'))}</button><button class="sec" id="ecPdfSave">${esc(T('Lưu'))}</button><button class="sec" id="ecPdfShare">${esc(T('Chia sẻ'))}</button></div>
</div>`;
    while(host.firstElementChild)document.body.appendChild(host.firstElementChild);
    BUILD=false;try{i18nCapture();i18nApply();}catch(_){}
    const g=id=>document.getElementById(id);

    /* ---------- định dạng ngày, vẽ tem ---------- */
    const WD=['Chủ Nhật','Thứ Hai','Thứ Ba','Thứ Tư','Thứ Năm','Thứ Sáu','Thứ Bảy'];
    function dateParts(d){
      const time=z2(d.getHours())+':'+z2(d.getMinutes()),dmy=z2(d.getDate())+'/'+z2(d.getMonth()+1)+'/'+d.getFullYear();
      let long,wd;
      if(LANG==='vi'||!LANG){long=z2(d.getDate())+' Tháng '+(d.getMonth()+1)+', '+d.getFullYear();wd=WD[d.getDay()];}
      else{const loc=LANG==='zh-CN'?'zh-CN':LANG==='fil'?'fil-PH':LANG==='pt'?'pt-BR':LANG;
        try{long=new Intl.DateTimeFormat(loc,{year:'numeric',month:'long',day:'2-digit'}).format(d);wd=new Intl.DateTimeFormat(loc,{weekday:'long'}).format(d);}catch(_){long=dmy;wd='';}}
      return {time,sec:time+':'+z2(d.getSeconds()),dmy,long,wd};
    }
    function rr(ctx,x,y,w,h,r){r=Math.max(0,Math.min(r,w/2,h/2));ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
    function pin(ctx,x,y,s,col){ctx.save();ctx.fillStyle=col;ctx.beginPath();ctx.arc(x+s/2,y+s*.38,s*.34,Math.PI,0);ctx.lineTo(x+s/2,y+s);ctx.closePath();ctx.fill();
      ctx.fillStyle='rgba(0,0,0,.55)';ctx.beginPath();ctx.arc(x+s/2,y+s*.38,s*.13,0,Math.PI*2);ctx.fill();ctx.restore();}
    function drawLogo(ctx,x,y,s,unit,shape){
      shape=shape||'orig';
      if(EC.logoImg){const im=EC.logoImg,iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height;
        if(shape==='orig'){const k=s/Math.max(iw,ih);ctx.drawImage(im,x+(s-iw*k)/2,y+(s-ih*k)/2,iw*k,ih*k);return;}
        const k=s/Math.min(iw,ih);ctx.save();if(shape==='circle'){ctx.beginPath();ctx.arc(x+s/2,y+s/2,s/2,0,Math.PI*2);ctx.clip();}else{rr(ctx,x,y,s,s,s*.22);ctx.clip();}
        ctx.drawImage(im,x+(s-iw*k)/2,y+(s-ih*k)/2,iw*k,ih*k);ctx.restore();return;}
      const ini=(String(unit||'?').trim().split(/\s+/).map(w=>w[0]).join('').slice(0,3)||'?').toUpperCase();
      ctx.save();ctx.fillStyle='#1f97d6';if(shape==='circle'){ctx.beginPath();ctx.arc(x+s/2,y+s/2,s/2,0,Math.PI*2);}else rr(ctx,x,y,s,s,s*.22);ctx.fill();ctx.fillStyle='#fff';ctx.font='800 '+Math.round(s*(ini.length>2?.34:.44))+'px "Segoe UI",Roboto,Arial,sans-serif';
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(ini,x+s/2,y+s/2+s*.03);ctx.restore();}
    const FONT='"Roboto","Segoe UI",Arial,sans-serif';
    /* info: {date:Date, loc:string, code:string} — cfg như CFG. Toạ độ chuẩn hoá theo cạnh ngắn 960px. */
    function drawStamp(ctx,W,H,info,cfg){
      if(!cfg.auto)return;
      const U=Math.min(W,H)/960,M=26*U,MB=4*U,ML=12*U,   /* v3.15: tem sát góc dưới-trái */ col=cfg.color||'#fff',p=dateParts(info.date||new Date());
      const loc=cfg.showLoc?String(info.loc||'').trim():'',note=String(cfg.note||'').trim(),unit=String(cfg.unit||'').trim();
      const LK=Math.max(.5,Math.min(2,(+cfg.logoScale||100)/100)),LSH=cfg.logoShape||'orig',BA=Math.max(0,Math.min(100,cfg.bgA==null?100:+cfg.bgA))/100;
      ctx.save();ctx.textBaseline='top';
      const shadow=()=>{ctx.shadowColor='rgba(0,0,0,.6)';ctx.shadowBlur=4*U;ctx.shadowOffsetY=1.5*U;},noSh=()=>{ctx.shadowColor='transparent';ctx.shadowBlur=0;ctx.shadowOffsetY=0;};
      if(cfg.style==='strip'){
        const lines=[];if(note)lines.push(note);if(cfg.showDate)lines.push(p.dmy+'  •  '+p.sec);if(loc)lines.push('@'+loc);
        const tf=30*U,lf=25*U,lh=lf*1.42,brand=cfg.showBrand&&!!(unit||EC.logoImg);let hh=Math.max(brand?tf*1.35:0,0)+lines.length*lh+24*U;if(hh<=24*U){ctx.restore();return;}
        const ls=Math.min(hh-24*U,110*U)*LK;if(brand)hh=Math.max(hh,ls+24*U);
        if(BA>0){ctx.fillStyle='rgba(8,12,18,'+(.62*BA).toFixed(3)+')';ctx.fillRect(0,H-hh,W,hh);}
        shadow();let x=M,y=H-hh+12*U;
        if(brand){drawLogo(ctx,x,H-hh+(hh-ls)/2,ls,unit,LSH);x+=ls+18*U;ctx.fillStyle=col;ctx.font='800 '+tf+'px '+FONT;ctx.fillText(unit,x,y);y+=tf*1.35;}
        ctx.font='500 '+lf+'px '+FONT;for(const l of lines){ctx.fillStyle=col;if(l[0]==='@'){pin(ctx,x,y+lf*.05,lf*.9,col);ctx.fillText(l.slice(1),x+lf*1.05,y);}else ctx.fillText(l,x,y);y+=lh;}
      }else if(cfg.style==='corner'){
        const tf=40*U,lf=31*U,lh=lf*1.38,rows=[];if(cfg.showBrand&&unit)rows.push({t:unit,b:1});if(note)rows.push({t:note});if(cfg.showDate)rows.push({t:p.dmy+'  •  '+p.sec});if(loc)rows.push({t:loc,pin:1});
        const hasB=cfg.showBrand&&!!(unit||EC.logoImg);if(!rows.length&&!hasB){ctx.restore();return;}
        const th=rows.reduce((a,r)=>a+(r.b?tf*1.3:lh),0),lg=Math.min(Math.max(th,96*U),110*U)*LK,ls=Math.max(th,96*U,hasB?lg:0);
        const gr=ctx.createLinearGradient(0,H-ls-3*M,0,H);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,'+(.55*BA).toFixed(3)+')');if(BA>0){ctx.fillStyle=gr;ctx.fillRect(0,H-ls-3*M,W,ls+3*M);}
        let x=ML;const top=H-MB-ls;
        if(hasB){drawLogo(ctx,x,top+(ls-lg)/2,lg,unit,LSH);x+=lg+12*U;ctx.fillStyle=col;ctx.fillRect(x,top+6*U,2*U,ls-12*U);x+=16*U;}
        let y=top+(ls-th)/2;shadow();
        for(const r of rows){ctx.fillStyle=col;if(r.b){ctx.font='800 '+tf+'px '+FONT;ctx.fillText(r.t,x,y);y+=tf*1.3;continue;}
          ctx.font='500 '+lf+'px '+FONT;if(r.pin){pin(ctx,x,y+lf*.05,lf*.9,col);ctx.fillText(r.t,x+lf*1.05,y);}else ctx.fillText(r.t,x,y);y+=lh;}
      }else{ /* 'big' — giờ lớn kiểu ảnh hiện trường. Từ trên xuống: logo/đơn vị → dòng người dùng viết → giờ, ngày → địa chỉ (vẽ ngược từ đáy lên) */
        let y=H-MB;shadow();
        if(loc){const f=29*U;ctx.font='500 '+f+'px '+FONT;y-=f*1.18;ctx.fillStyle=col;ctx.fillText(loc,ML,y);y-=10*U;}
        if(cfg.showDate){
          const tf=104*U,df=31*U;ctx.font='400 '+tf+'px '+FONT;const tw=ctx.measureText(p.time).width,top=y-tf*1.02;
          ctx.fillStyle=col;ctx.fillText(p.time,ML-4*U,top);const bx=ML+tw+14*U;noSh();ctx.fillStyle='#f5c400';ctx.fillRect(bx,top+tf*.12,4*U,tf*.84);shadow();
          ctx.fillStyle=col;ctx.font='500 '+df+'px '+FONT;ctx.fillText(p.long,bx+18*U,top+tf*.16);ctx.fillText(p.wd,bx+18*U,top+tf*.16+df*1.45);y=top-6*U;}
        if(note){const f=30*U;ctx.font='700 '+f+'px '+FONT;y-=f*1.18;ctx.fillStyle=col;ctx.fillText(note,ML,y);y-=12*U;}
        if(cfg.showBrand&&(unit||EC.logoImg)){
          const cf=27*U,ls=EC.logoImg?(52*U-12*U)*LK:0,ch=Math.max(52*U,ls+12*U);ctx.font='600 '+cf+'px '+FONT;const w=(unit?ctx.measureText(unit).width:0)+(ls?ls+(unit?10*U:0):0)+30*U;
          y-=ch;noSh();if(BA>0){ctx.fillStyle='rgba(60,64,70,'+(.58*BA).toFixed(3)+')';rr(ctx,ML,y,w,ch,12*U);ctx.fill();}shadow();let x=ML+15*U;
          if(ls){drawLogo(ctx,x,y+(ch-ls)/2,ls,unit,LSH);x+=ls+10*U;}ctx.fillStyle=col;ctx.fillText(unit,x,y+(ch-cf)/2);shadow();}
      }
      if(cfg.code){noSh();const f=14*U;ctx.font='600 '+f+'px '+FONT;ctx.fillStyle='rgba(255,255,255,.85)';ctx.shadowColor='rgba(0,0,0,.5)';ctx.shadowBlur=3*U;
        ctx.translate(W-10*U-f,H/2);ctx.rotate(-Math.PI/2);ctx.textAlign='center';ctx.fillText('EasyPDF',0,0);}
      ctx.restore();
    }
    window.easyCamDrawStamp=drawStamp;

    /* ---------- xử lý màu (giống ảnh chụp hiện trường: sáng, rực, nét) ---------- */
    const LOOK={site:{b:1.05,c:1.12,s:1.30,sh:.42},natural:{b:1.02,c:1.04,s:1.08,sh:.22},off:null};
    function applyLook(cv,mode){
      const L=LOOK[mode];if(!L)return cv;const W=cv.width,H=cv.height,out=document.createElement('canvas');out.width=W;out.height=H;const o=out.getContext('2d');
      if('filter' in o){o.filter='brightness('+L.b+') contrast('+L.c+') saturate('+L.s+')';o.drawImage(cv,0,0);o.filter='none';}else o.drawImage(cv,0,0);
      if(L.sh>0&&W*H<=26e6){try{const id=o.getImageData(0,0,W,H),d=id.data,src=new Uint8ClampedArray(d),a=L.sh,k=1+4*a,r=W*4;
        for(let y=1;y<H-1;y++){let i=y*r+4;for(let x=1;x<W-1;x++,i+=4){
          d[i]=k*src[i]-a*(src[i-4]+src[i+4]+src[i-r]+src[i+r]);d[i+1]=k*src[i+1]-a*(src[i-3]+src[i+5]+src[i-r+1]+src[i+r+1]);d[i+2]=k*src[i+2]-a*(src[i-2]+src[i+6]+src[i-r+2]+src[i+r+2]);}}
        o.putImageData(id,0,0);}catch(e){console.warn('ecam sharpen',e);}}
      cv.width=cv.height=1;return out;
    }

    /* ---------- EXIF tối thiểu: DateTimeOriginal (+GPS) ---------- */
    function exifApp1(d,gps){
      const ds=d.getFullYear()+':'+z2(d.getMonth()+1)+':'+z2(d.getDate())+' '+z2(d.getHours())+':'+z2(d.getMinutes())+':'+z2(d.getSeconds())+'\0';
      const sw='Easy PDF Camera\0',ent=[],bytes=[];const enc=s=>Array.from(s,c=>c.charCodeAt(0)&255);
      // xây TIFF big-endian thủ công
      function ifd(entries,off){ // entries [{tag,type,count,data:[bytes] or value}] -> {buf,size}
        const n=entries.length,base=off+2+n*12+4;let extra=[],body=[];const u16=v=>[v>>8&255,v&255],u32=v=>[v>>>24&255,v>>16&255,v>>8&255,v&255];
        body.push(...u16(n));
        for(const e of entries){body.push(...u16(e.tag),...u16(e.type),...u32(e.count));
          if(e.data&&e.data.length>4){body.push(...u32(base+extra.length));extra.push(...e.data);if(extra.length&1)extra.push(0);}
          else{const v=e.data?e.data.slice():u32(e.value);while(v.length<4)v.push(0);body.push(...v);}}
        body.push(0,0,0,0);return body.concat(extra);
      }
      const rat=(n,dn)=>[n>>>24&255,n>>16&255,n>>8&255,n&255,dn>>>24&255,dn>>16&255,dn>>8&255,dn&255];
      const dms=v=>{v=Math.abs(v);const D=Math.floor(v),mf=(v-D)*60,Mi=Math.floor(mf),S=Math.round((mf-Mi)*60*1000);return rat(D,1).concat(rat(Mi,1),rat(S,1000));};
      // layout: header(8) IFD0 @8 ; tính kích thước bằng 2 lượt
      const ifd0E=o=>[{tag:0x0131,type:2,count:sw.length,data:enc(sw)},{tag:0x0132,type:2,count:20,data:enc(ds)},{tag:0x8769,type:4,count:1,value:o.exif}].concat(gps?[{tag:0x8825,type:4,count:1,value:o.gps}]:[]);
      const exE=[{tag:0x9003,type:2,count:20,data:enc(ds)},{tag:0x9004,type:2,count:20,data:enc(ds)}];
      const gpsE=gps?[{tag:0,type:1,count:4,data:[2,3,0,0]},{tag:1,type:2,count:2,data:enc((gps.lat>=0?'N':'S')+'\0')},{tag:2,type:5,count:3,data:dms(gps.lat)},
        {tag:3,type:2,count:2,data:enc((gps.lon>=0?'E':'W')+'\0')},{tag:4,type:5,count:3,data:dms(gps.lon)}]:[];
      let o={exif:0,gps:0};const a0=ifd(ifd0E(o),8);o.exif=8+a0.length;const aE=ifd(exE,o.exif);o.gps=o.exif+aE.length;
      const t=[0x4D,0x4D,0,42,0,0,0,8].concat(ifd(ifd0E(o),8),ifd(exE,o.exif),gps?ifd(gpsE,o.gps):[]);
      const hdr=[0x45,0x78,0x69,0x66,0,0],len=2+hdr.length+t.length;return new Uint8Array([0xFF,0xE1,len>>8&255,len&255].concat(hdr,t));
    }
    function withExif(u8,app1){ // chèn sau SOI (+APP0 nếu có)
      if(!(u8[0]===0xFF&&u8[1]===0xD8))return u8;let p=2;if(u8[2]===0xFF&&u8[3]===0xE0)p=4+((u8[4]<<8)|u8[5]);
      const out=new Uint8Array(u8.length+app1.length);out.set(u8.subarray(0,p),0);out.set(app1,p);out.set(u8.subarray(p),p+app1.length);return out;
    }

    /* ---------- camera ---------- */
    const msg=(t,ms)=>{const m=g('ecMsg');m.textContent=t||'';clearTimeout(msg.t);if(t&&ms)msg.t=setTimeout(()=>{m.textContent='';},ms);};
    function aspect(){if(CFG.ratio==='Full'){const s=g('ecStage');if(s&&s.clientWidth&&s.clientHeight)return s.clientWidth/s.clientHeight;}
      const [a,b]=((CFG.ratio==='Full'?'':CFG.ratio)||'4:3').split(':').map(Number);const v=g('ecVideo'),land=(v&&v.videoWidth?v.videoWidth>v.videoHeight:true)&&innerWidth>innerHeight;return land?a/b:b/a;} // khung dọc trên điện thoại
    function layout(){
      const s=g('ecStage'),f=g('ecFrame');if(!s)return;const W=s.clientWidth,H=s.clientHeight,ar=aspect();let w=W,h=W/ar;if(h>H){h=H;w=H*ar;}
      f.style.width=Math.round(w)+'px';f.style.height=Math.round(h)+'px';const cv=g('ecOv'),dpr=Math.min(2,devicePixelRatio||1);cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);drawOv();
      g('ecRatio').querySelector('.ecPill').textContent=CFG.ratio;
      const cam=g('ecCam').getBoundingClientRect(),t=document.querySelector('#ecCam .ecTop').getBoundingClientRect(),b=document.querySelector('#ecCam .ecBot').getBoundingClientRect(),land=t.height>t.width;
      const L=land?t.right-cam.left+6:8,R=land?cam.right-b.left+6:8,T=land?8:t.bottom-cam.top+4;
      [g('ecChips'),g('ecMsg')].forEach((e,i)=>{e.style.left=L+'px';e.style.right=R+'px';e.style.top=(T+i*40)+'px';});
    }
    function curLoc(){if(CFG.locMode==='gps'&&EC.gps)return (CFG.geoName!==false&&EC.gpsName)?EC.gpsName:(EC.gps.lat.toFixed(5)+', '+EC.gps.lon.toFixed(5));return CFG.locText||'';}
    /* v3.10: đổi toạ độ GPS thành tên phường/xã, tỉnh (Geocoder Android). Hỏi đồng ý một lần vì toạ độ đi qua dịch vụ định vị của máy. */
    let geoBusy=false,geoAt=null,geoDeclined=false,geoTry=0,geoTimer=0;
    const waitFor=(c,ms)=>new Promise(r=>{const t0=Date.now();(function k(){if(c()||Date.now()-t0>ms)return r();setTimeout(k,150);})();});
    function geoName(force){
      if(CFG.locMode!=='gps'||!EC.gps||CFG.geoName===false||geoBusy||geoDeclined||!(window.easyReverseGeoAvailable&&window.easyReverseGeoAvailable()))return;
      if(!force&&geoAt&&EC.gpsName&&Math.abs(geoAt.lat-EC.gps.lat)<0.0008&&Math.abs(geoAt.lon-EC.gps.lon)<0.0008)return;   /* chưa đi xa ~80 m: giữ tên cũ */
      if(LS.get('ec_geo_ack','')!=='1'){
        /* hỏi đồng ý một lần (toạ độ đi qua dịch vụ định vị của máy). Từ chối / chạm ra ngoài chỉ có tác dụng trong lần mở camera này — KHÔNG tắt vĩnh viễn */
        if(!confirm(T('Hiện tên địa điểm thay cho toạ độ? Toạ độ GPS sẽ được gửi tới dịch vụ định vị của điện thoại (Google) để tra tên phường/xã, tỉnh. Cần có mạng.'))){geoDeclined=true;msg(T('Tạm không hiện tên địa điểm — mở lại camera để được hỏi lại, hoặc bật trong Cài đặt camera.'),5000);return;}
        LS.set('ec_geo_ack','1');
      }
      geoBusy=true;const at={lat:EC.gps.lat,lon:EC.gps.lon};
      if(!EC.gpsName)msg(T('📍 Đang tra tên địa điểm…'),0);
      window.easyReverseGeo(at.lat,at.lon).then(n=>{geoBusy=false;
        if(n){EC.gpsName=n;geoAt=at;geoTry=0;try{LS.set('ec_last_geo',JSON.stringify({lat:at.lat,lon:at.lon,name:n}));}catch(_){}msg('',0);drawOv();}
        else geoRetry();
      }).catch(()=>{geoBusy=false;geoRetry();});
    }
    /* tra tên lỗi (chưa có mạng, dịch vụ chưa sẵn sàng…) → thử lại sau 2 · 5 · 10 · 20 · 40 giây */
    function geoRetry(){
      const D=[2000,5000,10000,20000,40000];
      if(!EC.open||geoTry>=D.length){if(!EC.gpsName)msg(T('📍 Không tra được tên địa điểm (cần mạng và dịch vụ định vị của máy) — đang dùng toạ độ.'),6000);return;}
      clearTimeout(geoTimer);geoTimer=setTimeout(()=>{geoTimer=0;geoName(true);},D[geoTry++]);
    }
    function drawOv(){const cv=g('ecOv');if(!cv)return;const c=cv.getContext('2d');c.clearRect(0,0,cv.width,cv.height);
      /* thanh nút nằm đè lên khung xem → tem xem trước vẽ vào phần khung còn nhìn thấy (ảnh lưu ra vẫn đóng tem ở mép ảnh) */
      let l=0,r=0,t=0,b=0;const fr=g('ecFrame');
      try{const f=fr.getBoundingClientRect(),T=document.querySelector('#ecCam .ecTop').getBoundingClientRect(),B=document.querySelector('#ecCam .ecBot').getBoundingClientRect();
        if(f.width){if(T.height>T.width){l=Math.max(0,T.right-f.left);r=Math.max(0,f.right-B.left);}else{t=Math.max(0,T.bottom-f.top);b=Math.max(0,f.bottom-B.top);}}}catch(_){}
      const k=cv.width/Math.max(1,fr.clientWidth),w=cv.width-(l+r)*k,h=cv.height-(t+b)*k;if(w<20||h<20)return;
      c.save();c.translate(l*k,t*k);drawStamp(c,w,h,{date:new Date(),loc:curLoc(),code:'XXXXXXXXXXXX'},CFG);c.restore();}
    /* ảnh nền mờ của khung hình cuối: hiện ngay khi mở camera / đổi camera, rồi chuyển mượt sang hình thật */
    function snapPoster(){try{const v=g('ecVideo');if(!v||!v.videoWidth||!EC.stream)return;const w=96,h=Math.max(1,Math.round(w*v.videoHeight/v.videoWidth)),c=document.createElement('canvas');c.width=w;c.height=h;
      c.getContext('2d').drawImage(v,0,0,w,h);const u=c.toDataURL('image/jpeg',.5);LS.set('ec_poster',u);showPoster(u);}catch(_){}}
    function showPoster(u){const p=g('ecPoster'),f=g('ecFrame');if(!p||!f)return;if(u){p.src=u;f.classList.add('poster');}else f.classList.remove('poster');}
    function reveal(){const f=g('ecFrame'),v=g('ecVideo'),go=()=>f.classList.add('live');
      if(v&&v.requestVideoFrameCallback)v.requestVideoFrameCallback(go);else setTimeout(go,80);setTimeout(go,1200);}
    function stopStream(){try{EC.stream&&EC.stream.getTracks().forEach(t=>t.stop());}catch(_){}EC.stream=null;EC.track=null;const v=g('ecVideo');if(v)v.srcObject=null;}
    async function startStream(){
      const gen=EC.gen=(EC.gen||0)+1;   /* mã lần bật: lần gọi cũ trả về muộn sẽ tự tắt luồng của nó */
      snapPoster();g('ecFrame').classList.remove('live');stopStream();msg(T('Đang bật camera…'));
      const base={facingMode:{ideal:EC.facing},width:{ideal:4032},height:{ideal:3024},aspectRatio:{ideal:4/3}};
      let s=null;
      try{s=await navigator.mediaDevices.getUserMedia({video:base,audio:false});}
      catch(e){try{s=await navigator.mediaDevices.getUserMedia({video:{facingMode:EC.facing},audio:false});}catch(e2){
        const n=e2&&e2.name;msg(n==='NotAllowedError'?T('Chưa được cấp quyền camera. Hãy cho phép camera cho Easy PDF rồi thử lại.'):n==='NotFoundError'?T('Không tìm thấy camera trên thiết bị này.'):T('Không bật được camera (có thể đang được ứng dụng khác dùng).'));return false;}}
      if(!EC.open||gen!==EC.gen){s.getTracks().forEach(t=>t.stop());return false;}
      EC.stream=s;EC.track=s.getVideoTracks()[0];const v=g('ecVideo');v.srcObject=s;try{await v.play();}catch(_){}
      v.style.transform=EC.facing==='user'?'scaleX(-1)':'';
      const cap=(EC.track.getCapabilities&&EC.track.getCapabilities())||{};EC.hwZoom=cap.zoom||null;EC.maxZ=EC.hwZoom?Math.max(1,Math.min(8,EC.hwZoom.max/EC.hwZoom.min)):5;g('ecTorch').style.visibility=cap.torch?'visible':'hidden';EC.torch=false;g('ecTorch').classList.remove('on');
      EC.zoom=1;applyZoom();msg('');
      await new Promise(r=>{if(v.videoWidth)r();else v.onloadedmetadata=()=>r();setTimeout(r,1500);});layout();reveal();return true;
    }
    function applyZoom(){
      g('ecZoom').textContent=(+(+EC.zoom).toFixed(1))+'×';const v=g('ecVideo'),flip=EC.facing==='user'?' scaleX(-1)':'';
      if(EC.hwZoom&&EC.track){const z=Math.min(EC.hwZoom.max,Math.max(EC.hwZoom.min,EC.hwZoom.min*EC.zoom));EC.track.applyConstraints({advanced:[{zoom:z}]}).catch(()=>{});v.style.transform=flip.trim();}
      else v.style.transform='scale('+EC.zoom+')'+flip;
    }
    /* ---------- lưới 1/3 + thước thăng bằng (không in vào ảnh) ---------- */
    function lvlDraw(){const L=g('ecLvl'),C=g('ecLvlC');if(!CFG.grid||EC.roll==null){L.style.display=C.style.display='none';return;}
      L.style.display=C.style.display='block';L.style.transform='rotate('+(-EC.roll)+'deg)';L.classList.toggle('ok',Math.abs(EC.roll)<=1);}
    function onOri(e){
      if(e.beta==null||e.gamma==null){return;}const b=e.beta*Math.PI/180,gm=e.gamma*Math.PI/180;
      if(Math.abs(Math.cos(b)*Math.cos(gm))>.85){EC.roll=null;lvlDraw();return;}   // máy hướng quá lên/xuống: không có đường chân trời
      const phi=Math.atan2(Math.cos(b)*Math.sin(gm),Math.sin(b))*180/Math.PI;
      const a=(((screen.orientation&&screen.orientation.angle!=null)?screen.orientation.angle:(+window.orientation||0))%360+360)%360;
      EC.roll=((phi+a+540)%360)-180;lvlDraw();}
    function gridApply(){g('ecGrid').classList.toggle('on',!!CFG.grid);g('ecGridBtn').classList.toggle('on',!!CFG.grid);
      window.removeEventListener('deviceorientation',onOri);EC.roll=null;lvlDraw();
      if(CFG.grid&&EC.open)window.addEventListener('deviceorientation',onOri);}
    /* ---------- nút hạng mục nhanh ---------- */
    function catRaw(){return String(CFG.cats||'')===OLD_CATS?OLD_CATS.split(',').map(x=>T(x.trim())).join(', '):String(CFG.cats||'');}
    function catList(){const seen={},out=[];catRaw().split(/[,;\n]/).forEach(x=>{x=x.trim().slice(0,24);if(x&&!seen[x]){seen[x]=1;out.push(x);}});return out.slice(0,10);}
    function renderChips(){const h=g('ecChips');if(!h)return;h.textContent='';const L=catList();h.style.display=L.length?'flex':'none';
      L.forEach(c=>{const b=document.createElement('button');b.type='button';b.textContent=c;if((CFG.note||'').trim()===c)b.className='on';
        b.onclick=()=>{CFG.note=(CFG.note||'').trim()===c?'':c;LS.set('ec_cfg',JSON.stringify(CFG));drawOv();renderChips();};h.appendChild(b);});}
    function gpsRefresh(force){
      if(CFG.locMode!=='gps'||!navigator.geolocation)return;
      if(EC.gpsPending&&!force)return;
      if(!force&&Date.now()-EC.gpsAt<(EC.gps?60000:4000))return;   /* chưa có vị trí (lần mở đầu, đang hỏi quyền…): thử lại sau 4 giây */
      EC.gpsAt=Date.now();EC.gpsPending=true;
      navigator.geolocation.getCurrentPosition(p=>{EC.gpsPending=false;EC.gps={lat:p.coords.latitude,lon:p.coords.longitude};
          if(!EC.gpsName){try{const L=JSON.parse(LS.get('ec_last_geo','')||'null');if(L&&L.name&&Math.abs(L.lat-EC.gps.lat)<0.003&&Math.abs(L.lon-EC.gps.lon)<0.003){EC.gpsName=L.name;geoAt={lat:L.lat,lon:L.lon};}}catch(_){}}   /* gần nơi đã tra gần nhất: dùng tên đó ngay */
          drawOv();geoName(false);},
        ()=>{EC.gpsPending=false;if(!EC.gps)msg(T('Không lấy được GPS — đang dùng vị trí cố định.'),4000);},{enableHighAccuracy:true,timeout:9000,maximumAge:60000});
    }
    async function loadLogo(){EC.logoImg=null;if(!CFG.logo)return;await new Promise(r=>{const im=new Image();im.onload=()=>{EC.logoImg=im;r();};im.onerror=r;im.src=CFG.logo;});}
    async function open(){
      if(!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia))return false;
      EC.open=true;geoDeclined=false;geoTry=0;g('ecCam').classList.add('open');g('ecFrame').classList.remove('live');showPoster(LS.get('ec_poster'));renderChips();gridApply();layout();thumb();
      const pst=startStream();await loadLogo();drawOv();const ok=await pst;gpsRefresh(true);clearInterval(EC.timer);EC.timer=setInterval(()=>{drawOv();gpsRefresh();},1000);
      try{window.easyNotifyBackState&&window.easyNotifyBackState();}catch(_){}return ok!==undefined;
    }
    function close(){snapPoster();EC.open=false;clearTimeout(geoTimer);geoTimer=0;clearInterval(EC.timer);stopStream();window.removeEventListener('deviceorientation',onOri);g('ecCam').classList.remove('open');try{window.easyNotifyBackState&&window.easyNotifyBackState();}catch(_){}}
    async function grab(){
      const v=g('ecVideo');if(!v||!v.videoWidth)throw new Error(T('Camera chưa sẵn sàng.'));
      let src=null,sw=v.videoWidth,sh=v.videoHeight;
      if(window.ImageCapture&&EC.facing!=='user'){ // ảnh độ phân giải cao, chỉ dùng nếu hướng khớp với khung xem
        try{const b=await new ImageCapture(EC.track).takePhoto();const bm=await createImageBitmap(b,{imageOrientation:'from-image'});
          if((bm.width>bm.height)===(sw>sh)&&bm.width>=sw){src=bm;sw=bm.width;sh=bm.height;}else bm.close&&bm.close();}catch(_){}
      }
      if(!src)src=v;
      const ar=aspect(),zf=EC.hwZoom?1:EC.zoom;let cw=sw/zf,ch=sh/zf;if(cw/ch>ar)cw=ch*ar;else ch=cw/ar;
      const lim=+CFG.maxSide||0,k=lim?Math.min(1,lim/Math.max(cw,ch)):1,W=Math.round(cw*k),H=Math.round(ch*k);
      const cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');c.imageSmoothingQuality='high';
      /* v3.10: camera trước lưu ảnh KHÔNG lật gương (chữ trong ảnh đọc đúng); chỉ khung xem mới lật */
      c.drawImage(src,(sw-cw)/2,(sh-ch)/2,cw,ch,0,0,W,H);if(src.close)src.close();return cv;
    }
    function code12(){const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',r=new Uint8Array(12);(crypto&&crypto.getRandomValues)?crypto.getRandomValues(r):r.forEach((_,i)=>r[i]=Math.random()*256);return Array.from(r,x=>A[x%A.length]).join('');}
    function slug(t){return String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').replace(/[^A-Za-z0-9]+/g,'_').replace(/^_+|_+$/g,'').slice(0,24);}
    function shotName(d,note){
      const sl=slug(note),base='EasyPDF_IMG_'+(sl?sl+'_':'')+d.getFullYear()+z2(d.getMonth()+1)+z2(d.getDate())+'_'+z2(d.getHours())+z2(d.getMinutes())+z2(d.getSeconds());
      const n=(EC.names[base]=(EC.names[base]||0)+1);return base+(n>1?'_'+z2(n):'')+'.jpg';
    }
    function pendMsg(){msg(EC.pending?T('Đang xử lý ảnh…')+(EC.pending>1?' ('+EC.pending+')':''):'');}
    /* Chụp liên tiếp: nút chụp chỉ khóa trong lúc lấy khung hình; đóng tem + nén chạy ngầm theo hàng đợi (tối đa 6 ảnh chờ). */
    async function shoot(){
      if(EC.grabbing)return;
      if(EC.pending>=6){msg(T('Đang xử lý ảnh…')+' ('+EC.pending+')',1500);return;}
      EC.grabbing=true;const btn=g('ecShutter');btn.disabled=true;const fl=g('ecFlash');fl.style.transition='none';fl.style.opacity='.85';requestAnimationFrame(()=>{fl.style.transition='opacity .3s';fl.style.opacity='0';});
      const d=new Date();let cv;
      try{cv=await grab();}catch(e){console.error(e);msg(T('Không chụp được ảnh:')+' '+(e.message||e),5000);EC.grabbing=false;btn.disabled=false;return;}
      EC.grabbing=false;btn.disabled=false;
      const snap=Object.assign({},CFG),info={date:d,loc:curLoc(),code:code12(),gps:(CFG.locMode==='gps'&&EC.gps)?EC.gps:null};
      EC.pending++;pendMsg();
      EC.q=EC.q.then(async()=>{
        try{
          if(CFG.locMode==='gps'){   /* v3.15: chờ vị trí / tên địa điểm (tối đa 2,5 giây mỗi bước) để tem không in toạ độ trần */
            if(!EC.gps){gpsRefresh(true);await waitFor(()=>!!EC.gps,2500);}
            if(EC.gps&&CFG.geoName!==false&&!EC.gpsName){geoName(true);if(geoBusy)await waitFor(()=>!!EC.gpsName||!geoBusy,2500);}
            info.loc=curLoc();if(EC.gps)info.gps=EC.gps;
          }
          await new Promise(r=>setTimeout(r,20));
          const c2=applyLook(cv,snap.look);drawStamp(c2.getContext('2d'),c2.width,c2.height,info,snap);
          const blob=await new Promise(r=>c2.toBlob(r,'image/jpeg',.92));const W=c2.width,H=c2.height;c2.width=c2.height=1;if(!blob)throw new Error('toBlob');
          const u8=withExif(new Uint8Array(await blob.arrayBuffer()),exifApp1(d,info.gps)),name=shotName(d,snap.note);
          const shot={u8,name,W,H,info,note:String(snap.note||'').trim(),saved:false,url:URL.createObjectURL(new Blob([u8],{type:'image/jpeg'}))};
          EC.shots.push(shot);while(EC.shots.length>40){   /* 4.1: chỉ giải phóng ảnh đã lưu/đã gửi; ảnh chưa lưu được thì GIỮ trong bộ nhớ */
            const ok=o=>o.saved||o.initiated;let k=EC.shots.findIndex(ok);
            if(k<0){saveShot(EC.shots[0]);k=EC.shots.findIndex(ok);}
            if(k<0){if(!EC.warnKeep){EC.warnKeep=1;msg(T('Có ảnh chưa lưu được nên được giữ lại. Hãy giải phóng dung lượng rồi bấm Lưu trong Ảnh đã chụp.'),7000);}break;}
            const o=EC.shots.splice(k,1)[0];URL.revokeObjectURL(o.url);
          }
          if(snap.autoSave)saveShot(shot);thumb();
          EC.pending--;if(EC.pending)pendMsg();else msg(shot.saved?T('Đã lưu')+' '+name:'',2500);
        }catch(e){console.error(e);EC.pending=Math.max(0,EC.pending-1);msg(T('Không chụp được ảnh:')+' '+(e.message||e),5000);}
      });
    }
    function saveShot(s){
      try{const r=download(s.u8,s.name,'image/jpeg');s.saved=!!(r&&r.confirmed===true);   /* 4.1: chỉ native xác nhận mới là "đã lưu"; tải của trình duyệt chỉ là "đã gửi" */
        s.initiated=!s.saved&&!!(r&&r.initiated&&r.method==='browser-download');}catch(e){console.error(e);s.saved=false;s.initiated=false;}
      return s.saved;
    }
    function thumb(){const s=EC.shots[EC.shots.length-1];g('ecThumb').style.backgroundImage=s?'url("'+s.url+'")':'';}

    /* ---------- màn Ảnh đã chụp ---------- */
    function revShow(i){
      if(!EC.shots.length){revClose();return;}EC.idx=Math.max(0,Math.min(EC.shots.length-1,i));const s=EC.shots[EC.idx];
      g('ecRevImg').src=s.url;g('ecInfo').classList.remove('open');
      g('ecRevPrev').style.visibility=EC.idx>0?'visible':'hidden';g('ecRevNext').style.visibility=EC.idx<EC.shots.length-1?'visible':'hidden';
      g('ecRevSt').innerHTML=s.saved?'✓ '+esc(T('Đã lưu vào thiết bị'))+' <span style="opacity:.7">(Download/EasyPDF)</span>':(s.initiated?esc(T('Đã gửi tải xuống (chưa xác nhận)')):esc(T('Chưa lưu')))+' <button type="button" id="ecRevSaveBtn">'+esc(T('Lưu'))+'</button>';
      const b=g('ecRevSaveBtn');if(b)b.onclick=()=>{saveShot(s);revShow(EC.idx);};
    }
    function revOpen(){if(!EC.shots.length)return;g('ecRev').classList.add('open');revShow(EC.shots.length-1);}
    function revClose(){g('ecRev').classList.remove('open');g('ecInfo').classList.remove('open');}
    function revInfo(){
      const s=EC.shots[EC.idx];if(!s)return;const box=g('ecInfo');if(box.classList.toggle('open')===false)return;const p=dateParts(s.info.date);
      box.innerHTML='<div><b>'+esc(T('Tên tệp'))+'</b>'+esc(s.name)+'</div><div><b>'+esc(T('Kích thước'))+'</b>'+s.W+' × '+s.H+' px · '+(s.u8.length/1048576).toFixed(2)+' MB</div>'+
        '<div><b>'+esc(T('Thời gian'))+'</b>'+esc(p.wd+', '+p.dmy+' '+p.sec)+'</div><div><b>'+esc(T('Vị trí'))+'</b>'+esc(s.info.loc||'—')+(s.info.gps?' (GPS)':'')+'</div>'+
        '<div><b>'+esc(T('Mã ảnh'))+'</b>'+esc(s.info.code)+'</div><div><b>'+esc(T('Lưu'))+'</b>'+esc(s.saved?T('Download/EasyPDF'):T('Chưa lưu'))+'</div>';
    }
    async function revShare(){
      const s=EC.shots[EC.idx];if(!s)return;
      try{const f=new File([s.u8],s.name,{type:'image/jpeg'});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:s.name});return;}}catch(e){if(e&&e.name==='AbortError')return;}
      if(!s.saved)saveShot(s);revShow(EC.idx);
      showNotice(T('Thiết bị này chưa hỗ trợ chia sẻ trực tiếp từ app. Ảnh đã nằm trong Download/EasyPDF — hãy chia sẻ từ Thư viện ảnh hoặc Zalo.'),6500);
    }
    function revDel(){
      const s=EC.shots[EC.idx];if(!s)return;
      if(!confirm(s.saved?T('Xóa ảnh khỏi danh sách trong app? Tệp đã lưu ở Download/EasyPDF vẫn còn — xóa tệp đó trong Thư viện/Quản lý tệp nếu cần.'):T('Xóa ảnh này?')))return;
      URL.revokeObjectURL(s.url);EC.shots.splice(EC.idx,1);thumb();if(!EC.shots.length){revClose();return;}revShow(Math.min(EC.idx,EC.shots.length-1));
    }
    function revNote(){
      const s=EC.shots[EC.idx];if(!s||typeof window.photoOpenFile!=='function')return;
      const f=new File([s.u8],s.name,{type:'image/jpeg',lastModified:s.info.date.getTime()});
      revClose();close();
      // Ảnh đã có tem → tạm tắt tem của trình chỉnh ảnh để không đóng dấu hai lần; khôi phục khi đóng trình chỉnh.
      const ids=['peTmOn','peDateOn','peLocOn'],prev=ids.map(id=>pe$(id)?pe$(id).checked:null);
      Promise.resolve(window.photoOpenFile(f,{mode:'edit'})).then(()=>{
        ids.forEach(id=>{if(pe$(id))pe$(id).checked=false;});if(pe$('peNote'))pe$('peNote').value='';
        try{peSetMode('edit');peSetTool('arrow');}catch(_){}try{window.peRenderPhoto&&window.peRenderPhoto();}catch(_){}
        const m=pe$('photoModal');if(!m)return;const mo=new MutationObserver(()=>{if(m.getAttribute('aria-hidden')==='true'){mo.disconnect();ids.forEach((id,i)=>{if(pe$(id)&&prev[i]!=null)pe$(id).checked=prev[i];});}});
        mo.observe(m,{attributes:true,attributeFilter:['aria-hidden']});
      });
    }

    function revCount(){ /* v3.10: mở ảnh vừa chụp trong Sửa ảnh, vào thẳng tab Đếm */
      const s=EC.shots[EC.idx];if(!s||typeof window.photoOpenFile!=='function')return;
      const f=new File([s.u8],s.name,{type:'image/jpeg',lastModified:s.info.date.getTime()});
      revClose();close();
      Promise.resolve(window.photoOpenFile(f,{mode:'edit'})).then(()=>setTimeout(()=>{try{window.peCountOpen&&window.peCountOpen();}catch(_){}},60));
    }
    /* ---------- Biên bản ảnh PDF (2 cột × 3 hàng mỗi trang A4) ---------- */
    let PDFSEL=new Set(),pdfBusy=false;
    function pdfGrid(keep){
      const h=g('ecPdfGrid');h.textContent='';
      EC.shots.forEach((s,i)=>{const b=document.createElement('button');b.type='button';b.style.backgroundImage='url("'+s.url+'")';b.className=PDFSEL.has(i)?'on':'';b.innerHTML='<i>'+(PDFSEL.has(i)?'✓':'')+'</i>';
        b.onclick=()=>{if(PDFSEL.has(i))PDFSEL.delete(i);else PDFSEL.add(i);pdfGrid();};h.appendChild(b);});
      g('ecPdfAll').textContent=PDFSEL.size===EC.shots.length?T('Bỏ chọn'):T('Chọn tất cả');
      ['ecPdfView','ecPdfSave','ecPdfShare'].forEach(id=>{g(id).disabled=!PDFSEL.size||pdfBusy;});
      if(!keep)g('ecPdfSt').textContent=PDFSEL.size?(PDFSEL.size+' '+T('ảnh')+' · '+Math.ceil(PDFSEL.size/6)+' '+T('trang')):T('Chưa chọn ảnh nào.');
    }
    function pdfOpen(){
      if(!EC.shots.length)return;PDFSEL=new Set(EC.shots.map((_,i)=>i));
      g('ecPdfTitle').value=((CFG.unit||'').trim()?(CFG.unit.trim()+' — '):'')+T('Biên bản ảnh hiện trường');
      pdfGrid();g('ecPdf').classList.add('open');
    }
    function pdfClose(){g('ecPdf').classList.remove('open');}
    const loadImg=url=>new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=url;});
    function fitText(ctx,t,maxW){t=String(t||'');if(ctx.measureText(t).width<=maxW)return t;while(t.length>1&&ctx.measureText(t+'…').width>maxW)t=t.slice(0,-1);return t+'…';}
    async function buildPhotoLog(list,title,onProg){
      if(!(window.PDFLib&&PDFLib.PDFDocument))throw new Error('PDFLib');
      const PW=1654,PH=2339,mm=PW/210,mg=Math.round(12*mm),per=6,pages=Math.ceil(list.length/per),pdf=await PDFLib.PDFDocument.create();
      const dA=dateParts(list[0].info.date).dmy,dB=dateParts(list[list.length-1].info.date).dmy,dr=dA===dB?dA:dA+' – '+dB;
      for(let p=0;p<pages;p++){
        if(onProg)onProg(p+1,pages);await new Promise(r=>setTimeout(r,0));
        const cv=document.createElement('canvas');cv.width=PW;cv.height=PH;const c=cv.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,PW,PH);c.textBaseline='top';
        const hh=Math.round(17*mm),lg=Math.round(15*mm);let tx=mg;
        if(CFG.showBrand!==false&&(EC.logoImg||String(CFG.unit||'').trim())){drawLogo(c,mg,mg,lg,CFG.unit,CFG.logoShape);tx=mg+lg+Math.round(5*mm);}
        c.fillStyle='#16202c';c.font='800 '+Math.round(6.2*mm)+'px '+FONT;c.fillText(fitText(c,title,PW-tx-mg-Math.round(30*mm)),tx,mg+Math.round(1.5*mm));
        c.font='500 '+Math.round(3.8*mm)+'px '+FONT;c.fillStyle='#5b6675';c.fillText(dr,tx,mg+Math.round(9.5*mm));
        c.textAlign='right';c.fillText(T('Trang')+' '+(p+1)+'/'+pages,PW-mg,mg+Math.round(1.5*mm));c.textAlign='left';
        c.fillStyle='#2f6bf6';c.fillRect(mg,mg+hh,PW-2*mg,Math.round(.8*mm));
        const top=mg+hh+Math.round(6*mm),gap=Math.round(5*mm),cw=Math.floor((PW-2*mg-gap)/2),capH=Math.round(15*mm),rh=Math.floor((PH-mg-top-2*gap)/3),ih=rh-capH;
        const slice=list.slice(p*per,p*per+per);
        for(let k=0;k<slice.length;k++){
          const sh=slice[k],x=mg+(k%2)*(cw+gap),y=top+Math.floor(k/2)*(rh+gap);
          c.fillStyle='#eef2f7';c.fillRect(x,y,cw,ih);
          try{const im=await loadImg(sh.url),sc=Math.min(cw/im.naturalWidth,ih/im.naturalHeight),w=im.naturalWidth*sc,h=im.naturalHeight*sc;c.drawImage(im,x+(cw-w)/2,y+(ih-h)/2,w,h);}catch(_){}
          const pp=dateParts(sh.info.date);
          c.fillStyle='#16202c';c.font='800 '+Math.round(4*mm)+'px '+FONT;c.fillText(fitText(c,'#'+(p*per+k+1)+(sh.note?'  '+sh.note:''),cw),x,y+ih+Math.round(1.2*mm));
          c.fillStyle='#5b6675';c.font='500 '+Math.round(3.3*mm)+'px '+FONT;c.fillText(fitText(c,pp.dmy+' '+pp.sec+(sh.info.loc?'  ·  '+sh.info.loc:''),cw),x,y+ih+Math.round(7.2*mm));
        }
        const blob=await new Promise(r=>cv.toBlob(r,'image/jpeg',.9));cv.width=cv.height=1;if(!blob)throw new Error('toBlob');
        const jpg=await pdf.embedJpg(new Uint8Array(await blob.arrayBuffer())),pg=pdf.addPage([595.28,841.89]);pg.drawImage(jpg,{x:0,y:0,width:595.28,height:841.89});
      }
      pdf.setTitle(title);pdf.setProducer('EasyPDF');
      return pdf.save();
    }
    async function pdfAction(kind){
      if(pdfBusy||!PDFSEL.size)return;pdfBusy=true;pdfGrid(true);
      try{
        const list=Array.from(PDFSEL).sort((a,b)=>a-b).map(i=>EC.shots[i]),title=g('ecPdfTitle').value.trim()||T('Biên bản ảnh hiện trường');
        const bytes=await buildPhotoLog(list,title,(a,b)=>{g('ecPdfSt').textContent=T('Đang tạo trang')+' '+a+'/'+b+'…';});
        const d=new Date(),name='BienBan_Anh_'+d.getFullYear()+z2(d.getMonth()+1)+z2(d.getDate())+'_'+z2(d.getHours())+z2(d.getMinutes())+'.pdf';
        g('ecPdfSt').textContent=T('Đã tạo PDF')+' ('+(bytes.length/1048576).toFixed(1)+' MB)';
        window.__lastPhotoLog={bytes,name};
        if(kind==='save')download(bytes,name,'application/pdf');
        else if(kind==='share'){try{const f=new File([bytes],name,{type:'application/pdf'});if(navigator.canShare&&navigator.canShare({files:[f]}))await navigator.share({files:[f],title:name});else download(bytes,name,'application/pdf');}catch(e){if(!(e&&e.name==='AbortError'))download(bytes,name,'application/pdf');}}
        else if(kind==='view'){pdfClose();revClose();close();if(typeof openAny==='function')await openAny(new File([bytes],name,{type:'application/pdf'}));}
      }catch(e){console.error(e);g('ecPdfSt').textContent=(e&&e.message)||String(e);}
      finally{pdfBusy=false;pdfGrid(true);}
    }

    /* ---------- màn Thông tin trên ảnh ---------- */
    let DR=null; // bản nháp cài đặt
    function seg(id,val){g(id).querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.v===String(val)));}
    function setFill(){
      g('ecAuto').checked=DR.auto;g('ecUnit').value=DR.unit;g('ecShowBrand').checked=DR.showBrand;g('ecShowDate').checked=DR.showDate;g('ecShowLoc').checked=DR.showLoc;
      g('ecLocText').value=DR.locText;g('ecGeoName').checked=DR.geoName!==false;g('ecGeoLine').style.display=DR.locMode==='gps'?'':'none';g('ecNote').value=DR.note;g('ecCode').checked=DR.code;g('ecAutoSave').checked=DR.autoSave;
      g('ecCats').value=String(DR.cats||'')===OLD_CATS?OLD_CATS.split(',').map(x=>T(x.trim())).join(', '):(DR.cats||'');g('ecBgA').value=DR.bgA==null?100:DR.bgA;g('ecBgPct').textContent=bgTxt(DR.bgA);g('ecLogoScale').value=DR.logoScale;g('ecLogoPct').textContent=DR.logoScale+'%';seg('ecLogoShape',DR.logoShape);
      seg('ecLocMode',DR.locMode);seg('ecStyle',DR.style);seg('ecLook',DR.look);seg('ecSize',DR.maxSide);seg('ecColor',DR.color);
      g('ecLocText').placeholder=DR.locMode==='gps'?T('Dùng khi không lấy được GPS'):T('Ví dụ: Nghi Sơn, Thanh Hóa');
      const lc=g('ecLogoCv').getContext('2d');lc.clearRect(0,0,108,108);drawLogo(lc,6,6,96,DR.unit,DR.logoShape);setPrev();
    }
    function setPrev(){
      const cv=g('ecPrev'),c=cv.getContext('2d'),v=g('ecVideo'),W=cv.width,H=cv.height;
      if(v&&v.videoWidth){const s=Math.max(W/v.videoWidth,H/v.videoHeight);c.drawImage(v,(W-v.videoWidth*s)/2,(H-v.videoHeight*s)/2,v.videoWidth*s,v.videoHeight*s);}
      else{const gr=c.createLinearGradient(0,0,W,H);gr.addColorStop(0,'#7a8794');gr.addColorStop(1,'#3b4652');c.fillStyle=gr;c.fillRect(0,0,W,H);}
      // tem xem trước vẽ như ảnh 960px rồi thu lại cho dễ đọc
      const k=H/420;c.save();c.scale(k,k);drawStamp(c,W/k,H/k,{date:new Date(),loc:DR.locMode==='gps'&&EC.gps?((DR.geoName!==false&&EC.gpsName)||(EC.gps.lat.toFixed(5)+', '+EC.gps.lon.toFixed(5))):DR.locText,code:'XXXXXXXXXXXX'},DR);c.restore();
    }
    function setOpen(){DR=Object.assign({},CFG);g('ecSet').classList.add('open');setFill();}
    function setClose(){g('ecSet').classList.remove('open');}
    const bindSeg=(id,key,num)=>g(id).addEventListener('click',e=>{const b=e.target.closest('button[data-v]');if(!b)return;DR[key]=num?+b.dataset.v:b.dataset.v;setFill();});
    bindSeg('ecLogoShape','logoShape');bindSeg('ecLocMode','locMode');bindSeg('ecStyle','style');bindSeg('ecLook','look');bindSeg('ecSize','maxSide',1);bindSeg('ecColor','color');
    [['ecAuto','auto'],['ecShowBrand','showBrand'],['ecShowDate','showDate'],['ecShowLoc','showLoc'],['ecCode','code'],['ecAutoSave','autoSave'],['ecGeoName','geoName']].forEach(([id,k])=>g(id).addEventListener('change',e=>{DR[k]=e.target.checked;setPrev();}));
    [['ecUnit','unit'],['ecLocText','locText'],['ecNote','note'],['ecCats','cats']].forEach(([id,k])=>g(id).addEventListener('input',e=>{DR[k]=e.target.value;if(k==='unit'){const lc=g('ecLogoCv').getContext('2d');lc.clearRect(0,0,108,108);drawLogo(lc,6,6,96,DR.unit,DR.logoShape);}setPrev();}));
    function bgTxt(v){v=v==null?100:+v;return v<=0?T('Không nền'):v+'%';}
    g('ecBgA').addEventListener('input',e=>{DR.bgA=+e.target.value;g('ecBgPct').textContent=bgTxt(DR.bgA);setPrev();});
    g('ecLogoScale').addEventListener('input',e=>{DR.logoScale=+e.target.value;g('ecLogoPct').textContent=DR.logoScale+'%';setPrev();});
    g('ecLogoBtn').onclick=()=>g('ecLogoIn').click();
    g('ecLogoDel').onclick=()=>{DR.logo='';EC.logoImg=null;setFill();};
    g('ecLogoIn').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
      try{const url=URL.createObjectURL(f),im=await new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=j;i.src=url;});
        const k=Math.min(1,320/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);
        c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(url);DR.logo=c.toDataURL('image/png');
        await new Promise(r=>{const i=new Image();i.onload=()=>{EC.logoImg=i;r();};i.src=DR.logo;});setFill();}catch(_){alert(T('Không đọc được ảnh logo.'));}};
    g('ecSetSave').onclick=async()=>{CFG=Object.assign({},DR);if(!LS.set('ec_cfg',JSON.stringify(CFG))){CFG.logo&&LS.set('ec_cfg',JSON.stringify(Object.assign({},CFG,{logo:''})));}
      await loadLogo();setClose();renderChips();layout();gpsRefresh(true);if(CFG.geoName===false)EC.gpsName='';msg(T('Đã lưu cài đặt.'),1800);};
    g('ecSetBack').onclick=async()=>{await loadLogo();setClose();};

    /* ---------- sự kiện ---------- */
    g('ecGridBtn').onclick=()=>{CFG.grid=!CFG.grid;LS.set('ec_cfg',JSON.stringify(CFG));
      try{if(CFG.grid&&typeof DeviceOrientationEvent!=='undefined'&&DeviceOrientationEvent.requestPermission)DeviceOrientationEvent.requestPermission().catch(()=>{});}catch(_){}gridApply();};
    g('ecClose').onclick=close;g('ecShutter').onclick=shoot;g('ecGear').onclick=setOpen;g('ecGo').onclick=revOpen;
    g('ecFlip').onclick=()=>{EC.facing=EC.facing==='environment'?'user':'environment';startStream();};
    g('ecRatio').onclick=()=>{const L=['4:3','16:9','1:1','Full'];CFG.ratio=L[(L.indexOf(CFG.ratio)+1)%L.length];LS.set('ec_cfg',JSON.stringify(CFG));layout();};
    g('ecZoom').onclick=()=>{const L=[1,2,5].filter(z=>z<=EC.maxZ+.01),nx=L.find(z=>z>EC.zoom+.05);EC.zoom=nx||1;applyZoom();};
    /* chụm hai ngón để zoom liên tục */
    (function(){const f=g('ecFrame');let d0=0,z0=1,raf=0;const dist=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
      f.addEventListener('touchstart',e=>{if(e.touches.length===2){d0=dist(e.touches);z0=EC.zoom;}},{passive:true});
      f.addEventListener('touchmove',e=>{if(e.touches.length!==2||!d0)return;e.preventDefault();EC.zoom=Math.max(1,Math.min(EC.maxZ,z0*dist(e.touches)/d0));
        if(!raf)raf=requestAnimationFrame(()=>{raf=0;applyZoom();});},{passive:false});
      f.addEventListener('touchend',e=>{if(e.touches.length<2)d0=0;},{passive:true});})();
    g('ecTorch').onclick=()=>{if(!EC.track)return;EC.torch=!EC.torch;EC.track.applyConstraints({advanced:[{torch:EC.torch}]}).catch(()=>{EC.torch=false;});g('ecTorch').classList.toggle('on',EC.torch);};
    g('ecFrame').addEventListener('click',e=>{const f=g('ecFrame'),r=f.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,fo=g('ecFocus');
      fo.style.left=x+'px';fo.style.top=y+'px';fo.style.display='block';clearTimeout(fo.t);fo.t=setTimeout(()=>{fo.style.display='none';},1200);
      if(EC.track)EC.track.applyConstraints({advanced:[{pointsOfInterest:[{x:x/r.width,y:y/r.height}],focusMode:'single-shot'}]}).catch(()=>{});});
    g('ecRevPdf').onclick=pdfOpen;g('ecPdfBack').onclick=pdfClose;g('ecPdfAll').onclick=()=>{if(PDFSEL.size===EC.shots.length)PDFSEL.clear();else PDFSEL=new Set(EC.shots.map((_,i)=>i));pdfGrid();};
    g('ecPdfView').onclick=()=>pdfAction('view');g('ecPdfSave').onclick=()=>pdfAction('save');g('ecPdfShare').onclick=()=>pdfAction('share');
    g('ecRevBack').onclick=revClose;g('ecRevInfoBtn').onclick=revInfo;g('ecRevInfo').onclick=revInfo;g('ecRevShare').onclick=revShare;g('ecRevDel').onclick=revDel;g('ecRevNote').onclick=revNote;g('ecRevCount').onclick=revCount;
    g('ecRevPrev').onclick=()=>revShow(EC.idx-1);g('ecRevNext').onclick=()=>revShow(EC.idx+1);
    window.addEventListener('resize',()=>{if(EC.open)setTimeout(layout,120);});
    document.addEventListener('visibilitychange',()=>{if(!EC.open)return;if(document.hidden)stopStream();else startStream();});
    document.addEventListener('keydown',e=>{if(EC.open&&!g('ecSet').classList.contains('open')&&!g('ecRev').classList.contains('open')&&(e.key===' '||e.key==='Enter')){e.preventDefault();shoot();}});
    const prevBack=window.easyHandleBack,prevNeed=window.easyBackInterceptNeeded;
    window.easyHandleBack=function(){
      if(g('ecPdf').classList.contains('open')){pdfClose();return true;}
      if(g('ecSet').classList.contains('open')){g('ecSetBack').click();return true;}
      if(g('ecRev').classList.contains('open')){revClose();return true;}
      if(EC.open){close();return true;}
      return prevBack?prevBack.apply(this,arguments):false;};
    window.easyBackInterceptNeeded=function(){if(EC.open||g('ecPdf').classList.contains('open')||g('ecSet').classList.contains('open')||g('ecRev').classList.contains('open'))return true;return prevNeed?prevNeed.apply(this,arguments):false;};
    window.easyCamOpen=function(){if(!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia))return false;open();return true;};
    window.easyCamRerender=function(){try{renderChips();if(g('ecSet')&&g('ecSet').classList.contains('open')&&typeof DR!=='undefined'&&String(DR.cats||'')===OLD_CATS)g('ecCats').value=catRaw();drawOv();}catch(_){}};
    window.__easyCam={EC,drawStamp,applyLook,exifApp1,withExif,cfg:()=>CFG,buildPhotoLog,shoot,onOri,loadLogo,openSettings:setOpen};
  })(T);

  $('btnCamHome')?.addEventListener('click',e=>{e.stopPropagation();if(!(window.easyCamOpen&&window.easyCamOpen()))document.getElementById('peCameraInput')?.click();});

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

    /* ===== v3.09: dịch giao diện Sửa ảnh mới (en, id, fil, hi, ko, ja, zh-CN) ===== */
  (function(){
    const R=[
['＋ Thêm ảnh chèn','＋ Add overlay image','＋ Tambah gambar sisipan','＋ Magdagdag ng larawan','＋ ओवरले छवि जोड़ें','＋ 삽입 이미지 추가','＋ 挿入画像を追加','＋ 添加叠加图片'],
['✂ Áp dụng cắt','✂ Apply crop','✂ Terapkan potongan','✂ I-apply ang crop','✂ क्रॉप लागू करें','✂ 자르기 적용','✂ トリミングを適用','✂ 应用裁剪'],
['Ảnh chèn','Overlay image','Gambar sisipan','Ipinasok na larawan','ओवरले छवि','삽입 이미지','挿入画像','叠加图片'],
['Ảnh đang chọn','Selected image','Gambar terpilih','Napiling larawan','चयनित छवि','선택한 이미지','選択中の画像','选中的图片'],
['Ảnh đầy đủ, nền trắng nếu đã xoá nền','Full image, white background if background was removed','Gambar penuh, latar putih jika latar dihapus','Buong larawan, puting background kung inalis ang background','पूरी छवि, पृष्ठभूमि हटाई हो तो सफेद','전체 이미지, 배경을 제거했다면 흰색 배경','画像全体（背景を削除した場合は白背景）','完整图片；若已去除背景则为白底'],
['Ảnh thường','Normal image','Gambar biasa','Karaniwang larawan','सामान्य छवि','일반 이미지','通常の画像','普通图片'],
['Bộ lọc','Filters','Filter','Mga filter','फ़िल्टर','필터','フィルター','滤镜'],
['Bút, chữ, hình khối, mũi tên, đánh số','Pen, text, shapes, arrows, numbering','Pena, teks, bentuk, panah, penomoran','Panulat, teksto, hugis, arrow, pagbilang','पेन, टेक्स्ट, आकार, तीर, क्रमांक','펜, 텍스트, 도형, 화살표, 번호','ペン・文字・図形・矢印・番号','画笔、文字、形状、箭头、编号'],
['Cắt & Xoay','Crop & Rotate','Potong & Putar','I-crop at I-rotate','क्रॉप और घुमाएँ','자르기 및 회전','トリミングと回転','裁剪与旋转'],
['Cắt, xoay, lật, tỷ lệ khung','Crop, rotate, flip, aspect ratio','Potong, putar, balik, rasio bingkai','Crop, rotate, flip, aspect ratio','क्रॉप, घुमाएँ, पलटें, अनुपात','자르기, 회전, 뒤집기, 비율','トリミング・回転・反転・比率','裁剪、旋转、翻转、比例'],
['Chạm một lần lên trang để đặt','Tap once on the page to place','Ketuk sekali pada halaman untuk menempatkan','I-tap nang isang beses sa pahina para ilagay','रखने के लिए पेज पर एक बार टैप करें','페이지를 한 번 탭하여 배치','ページを1回タップして配置','在页面上点一下即可放置'],
['Chạm vào ảnh — tự bắt vùng cùng màu','Tap the image — same-colour area is picked automatically','Ketuk gambar — area warna sama dipilih otomatis','I-tap ang larawan — awtomatikong pipiliin ang parehong kulay','छवि पर टैप करें — समान रंग का क्षेत्र अपने आप चुना जाएगा','이미지를 탭하면 같은 색 영역이 자동 선택됩니다','画像をタップ — 同色の領域を自動選択','点击图片——自动选取同色区域'],
['Chọn / di chuyển','Select / move','Pilih / pindahkan','Pumili / ilipat','चुनें / खिसकाएँ','선택 / 이동','選択 / 移動','选择 / 移动'],
['Chọn kiểu xoá nền','Choose background removal mode','Pilih cara hapus latar','Piliin ang paraan ng pag-alis ng background','पृष्ठभूमि हटाने का तरीका चुनें','배경 제거 방식 선택','背景削除の方法を選択','选择去除背景方式'],
['Chữ ký / con dấu trên giấy','Signature / stamp on paper','Tanda tangan / stempel di kertas','Lagda / selyo sa papel','कागज़ पर हस्ताक्षर / मुहर','종이 위 서명 / 도장','紙の署名／印鑑','纸上的签名／印章'],
['Chữ ký, con dấu, lưu PNG trong suốt','Signature, stamp, save transparent PNG','Tanda tangan, stempel, simpan PNG transparan','Lagda, selyo, i-save bilang transparent PNG','हस्ताक्षर, मुहर, पारदर्शी PNG सहेजें','서명, 도장, 투명 PNG 저장','署名・印鑑・透過PNGで保存','签名、印章、保存透明PNG'],
['Công cụ','Tools','Alat','Mga tool','टूल','도구','ツール','工具'],
['Công cụ chỉnh sửa','Editing tools','Alat penyuntingan','Mga tool sa pag-edit','संपादन टूल','편집 도구','編集ツール','编辑工具'],
['Đã cắt ảnh.','Image cropped.','Gambar dipotong.','Na-crop ang larawan.','छवि क्रॉप हो गई।','이미지를 잘랐습니다.','画像をトリミングしました。','已裁剪图片。'],
['Đang vẽ · chạm ⌃ hoặc nút “Vẽ & chữ” để mở lại bảng','Drawing · tap ⌃ or the “Draw & text” tab to reopen the panel','Menggambar · ketuk ⌃ atau tab “Gambar & teks” untuk membuka panel lagi','Gumuguhit · i-tap ang ⌃ o ang tab na “Draw & text” para buksan muli','ड्रॉइंग · पैनल दोबारा खोलने के लिए ⌃ या “ड्रॉ और टेक्स्ट” टैब दबाएँ','그리는 중 · ⌃ 또는 “그리기 및 글자” 탭을 눌러 패널을 다시 엽니다','描画中 · ⌃ または「描画と文字」タブでパネルを再表示','绘制中 · 点击 ⌃ 或“绘制和文字”标签重新打开面板'],
['Đầu mũi tên','Arrow head','Ujung panah','Dulo ng arrow','तीर का सिरा','화살촉','矢印の先端','箭头样式'],
['Điều chỉnh','Adjust','Sesuaikan','Ayusin','समायोजित करें','조정','調整','调整'],
['Độ sáng, tương phản, bộ lọc','Brightness, contrast, filters','Kecerahan, kontras, filter','Liwanag, contrast, mga filter','चमक, कंट्रास्ट, फ़िल्टर','밝기, 대비, 필터','明るさ・コントラスト・フィルター','亮度、对比度、滤镜'],
['Độ trong suốt','Opacity','Opasitas','Opacity','पारदर्शिता','불투명도','不透明度','不透明度'],
['Đưa ảnh đã sửa vào trang PDF','Put the edited image into a PDF page','Masukkan gambar hasil edit ke halaman PDF','Ilagay ang na-edit na larawan sa pahina ng PDF','संपादित छवि को PDF पेज में डालें','편집한 이미지를 PDF 페이지에 넣기','編集した画像をPDFページに挿入','将编辑后的图片放入PDF页面'],
['Dùng tiếp','Keep using','Gunakan lagi','Ipagpatuloy','आगे उपयोग करें','계속 사용','続けて使う','继续使用'],
['Giữ để so sánh với ảnh gốc','Hold to compare with the original','Tahan untuk membandingkan dengan aslinya','Pindutin nang matagal para ihambing sa orihinal','मूल से तुलना के लिए दबाए रखें','길게 눌러 원본과 비교','長押しで元画像と比較','按住与原图对比'],
['Giữ nét mực, bỏ giấy, bóng đổ, vệt tối','Keep the ink, remove paper, shadows and dark smudges','Pertahankan tinta, hapus kertas, bayangan, noda gelap','Panatilihin ang tinta, alisin ang papel, anino at maitim na mantsa','स्याही रखें, कागज़, छाया और काले धब्बे हटाएँ','잉크는 유지하고 종이, 그림자, 어두운 얼룩 제거','インクは残し、紙・影・暗い汚れを除去','保留墨迹，去除纸张、阴影和暗斑'],
['Giữ nguyên chất lượng','Keep original quality','Pertahankan kualitas asli','Panatilihin ang orihinal na kalidad','मूल गुणवत्ता बनाए रखें','원본 화질 유지','元の品質を維持','保持原始画质'],
['Hình khối','Shapes','Bentuk','Mga hugis','ज्यामितीय आकार','도형','図形','形状'],
['Khi cắt/xoay, nét vẽ và ảnh chèn đi theo ảnh.','When cropping/rotating, drawings and overlay images follow the photo.','Saat memotong/memutar, coretan dan gambar sisipan ikut bergerak.','Kapag nag-crop/rotate, sumusunod ang mga guhit at ipinasok na larawan.','क्रॉप/घुमाने पर ड्रॉइंग और ओवरले छवियाँ फ़ोटो के साथ चलती हैं।','자르기/회전 시 그림과 삽입 이미지가 사진을 따라갑니다.','トリミング／回転すると、描画や挿入画像も一緒に動きます。','裁剪/旋转时，绘制内容和叠加图片会跟随照片。'],
['Khi nền còn sót nhiều','When much background is left','Saat masih banyak latar tersisa','Kapag marami pang natirang background','जब काफ़ी पृष्ठभूमि बची हो','배경이 많이 남았을 때','背景が多く残る場合','当背景残留较多时'],
['Không kèm bảng thông tin · dùng làm chữ ký / con dấu','No info panel · use as signature / stamp','Tanpa panel info · untuk tanda tangan / stempel','Walang info panel · gamitin bilang lagda / selyo','जानकारी पैनल के बिना · हस्ताक्षर / मुहर के लिए','정보 패널 없음 · 서명 / 도장용','情報パネルなし · 署名／印鑑用','不含信息栏 · 用作签名／印章'],
['Kiểu nét','Line style','Gaya garis','Estilo ng guhit','रेखा शैली','선 스타일','線のスタイル','线条样式'],
['Lạnh','Cool','Dingin','Malamig','ठंडा','차갑게','寒色','冷'],
['Lật dọc','Flip vertical','Balik vertikal','I-flip nang patayo','ऊर्ध्वाधर पलटें','상하 뒤집기','上下反転','垂直翻转'],
['Lật ngang','Flip horizontal','Balik horizontal','I-flip nang pahalang','क्षैतिज पलटें','좌우 뒤집기','左右反転','水平翻转'],
['Lưu ảnh','Save image','Simpan gambar','I-save ang larawan','छवि सहेजें','이미지 저장','画像を保存','保存图片'],
['Lưu kết quả','Save result','Simpan hasil','I-save ang resulta','परिणाम सहेजें','결과 저장','結果を保存','保存结果'],
['Lưu PNG nền trong suốt','Save transparent PNG','Simpan PNG transparan','I-save ang transparent PNG','पारदर्शी PNG सहेजें','투명 PNG 저장','透過PNGを保存','保存透明PNG'],
['Lưu riêng ảnh chèn (PNG)','Save the overlay image only (PNG)','Simpan gambar sisipan saja (PNG)','I-save lang ang ipinasok na larawan (PNG)','केवल ओवरले छवि सहेजें (PNG)','삽입 이미지만 저장 (PNG)','挿入画像のみ保存 (PNG)','仅保存叠加图片 (PNG)'],
['Mạnh hơn','Stronger','Lebih kuat','Mas malakas','अधिक तेज़','더 강하게','強め','更强'],
['Màu nét','Line colour','Warna garis','Kulay ng guhit','रेखा का रंग','선 색상','線の色','线条颜色'],
['Màu sắc','Colour','Warna','Kulay','रंग','색상','色','色彩'],
['Nền của ảnh chèn','Overlay image background','Latar gambar sisipan','Background ng ipinasok na larawan','ओवरले छवि की पृष्ठभूमि','삽입 이미지 배경','挿入画像の背景','叠加图片背景'],
['Ngày giờ, vị trí, Timemark, ghi chú','Date/time, location, Timemark, notes','Tanggal/jam, lokasi, Timemark, catatan','Petsa/oras, lokasyon, Timemark, tala','तारीख/समय, स्थान, Timemark, नोट्स','날짜/시간, 위치, Timemark, 메모','日時・位置・Timemark・メモ','日期时间、位置、Timemark、备注'],
['Nhiệt độ màu','Colour temperature','Suhu warna','Temperatura ng kulay','रंग तापमान','색온도','色温度','色温'],
['PNG nền trong suốt không kèm ngày, vị trí hay thẻ Timemark.','Transparent PNG without date, location or Timemark card.','PNG transparan tanpa tanggal, lokasi atau kartu Timemark.','Transparent PNG na walang petsa, lokasyon o Timemark card.','पारदर्शी PNG, बिना तारीख, स्थान या Timemark कार्ड के।','날짜, 위치, Timemark 카드 없는 투명 PNG입니다.','日時・位置・Timemarkカードなしの透過PNG。','不含日期、位置或Timemark卡片的透明PNG。'],
['Rực rỡ','Vivid','Cerah','Matingkad','जीवंत','선명','ビビッド','鲜艳'],
['Số','Number','Nomor','Numero','क्रमांक','번호','番号','编号'],
['Sửa ảnh','Edit photo','Edit foto','I-edit ang larawan','फ़ोटो संपादन','사진 편집','写真を編集','编辑照片'],
['Tất cả','All','Semua','Lahat','सभी','전체','すべて','全部'],
['Tất cả công cụ','All tools','Semua alat','Lahat ng tool','सभी टूल','모든 도구','すべてのツール','所有工具'],
['Thêm ảnh, logo, chữ ký, con dấu','Add image, logo, signature, stamp','Tambah gambar, logo, tanda tangan, stempel','Magdagdag ng larawan, logo, lagda, selyo','छवि, लोगो, हस्ताक्षर, मुहर जोड़ें','이미지, 로고, 서명, 도장 추가','画像・ロゴ・署名・印鑑を追加','添加图片、徽标、签名、印章'],
['Thêm văn bản lên ảnh','Add text on the photo','Tambah teks pada foto','Magdagdag ng teksto sa larawan','फ़ोटो पर टेक्स्ट जोड़ें','사진에 텍스트 추가','写真に文字を追加','在照片上添加文字'],
['Tinh chỉnh (tuỳ chọn)','Fine-tune (optional)','Penyetelan halus (opsional)','Pinuhin (opsyonal)','बारीक समायोजन (वैकल्पिक)','미세 조정 (선택)','微調整（任意）','微调（可选）'],
['Tự do','Free','Bebas','Malaya','मुक्त','자유','フリー','自由'],
['Tự nhận nền quanh viền ảnh','Auto-detect the background around the edges','Deteksi otomatis latar di sekitar tepi','Awtomatikong tuklasin ang background sa gilid','किनारों के आसपास की पृष्ठभूमि अपने आप पहचानें','가장자리 배경을 자동 인식','縁の背景を自動検出','自动识别边缘背景'],
['Tỷ lệ khung','Aspect ratio','Rasio bingkai','Aspect ratio','फ़्रेम अनुपात','화면 비율','縦横比','画面比例'],
['Vẽ & Chú thích','Draw & Annotate','Gambar & Anotasi','Gumuhit at Mag-annotate','ड्रॉ और टिप्पणी','그리기 및 주석','描画と注釈','绘制和注释'],
['Vẽ & chữ','Draw & text','Gambar & teks','Draw at text','ड्रॉ और टेक्स्ट','그리기 및 글자','描画と文字','绘制和文字'],
['Vừa khung','Fit','Pas layar','Isiksik sa frame','फ़िट करें','맞춤','画面に合わせる','适应'],
['Xoá','Delete','Hapus','Burahin','हटाएँ','삭제','削除','删除'],
['Xoá nền','Remove background','Hapus latar','Alisin ang background','पृष्ठभूमि हटाएँ','배경 제거','背景を削除','去除背景'],
['💾 Lưu ▾','💾 Save ▾','💾 Simpan ▾','💾 I-save ▾','💾 सहेजें ▾','💾 저장 ▾','💾 保存 ▾','💾 保存 ▾'],
['Nhập kích thước (vd: 750 mm):','Enter the dimension (e.g. 750 mm):','Masukkan ukuran (mis. 750 mm):','Ilagay ang sukat (hal. 750 mm):','माप दर्ज करें (जैसे 750 mm):','치수를 입력하세요 (예: 750 mm):','寸法を入力（例: 750 mm）：','请输入尺寸（如 750 mm）：'],
['Nét liền','Solid','Garis penuh','Tuloy-tuloy','ठोस','실선','実線','实线'],
['Nét đứt','Dashed','Garis putus','Putol-putol','धारीदार','파선','破線','虚线'],
['Nét chấm','Dotted','Titik-titik','Tuldok-tuldok','बिंदीदार','점선','点線','点线'],
['Nét','Line','Garis','Guhit','रेखा','선','線','线条'],
['Ấm','Warm','Hangat','Mainit','गर्म','따뜻하게','暖色','暖'],
['Độ dày','Thickness','Ketebalan','Kapal','मोटाई','두께','太さ','粗细'],
['So sánh','Compare','Bandingkan','Ihambing','तुलना करें','비교','比較','对比']
    ];
    try{
      for(const r of R){
        const k=r[0],o=I18N[k]||(I18N[k]={});
        o.en=r[1];o.id=r[2];o.fil=r[3];o.ko=r[5];o.ja=r[6];o['zh-CN']=r[7];
        if(typeof I18N_HI!=='undefined')I18N_HI[k]=r[4];
      }
    }catch(e){}
  })();

  /* ================= v3.09: SỬA ẢNH — giao diện mới (bảng nổi) =================
     Lớp giao diện đặt lên trên mã cũ: mọi nút/ID cũ vẫn tồn tại (ẩn ở chế độ sửa) và được gọi lại bằng .click(),
     nên các chức năng cũ (xoá nền, chèn ảnh con, ngày giờ, vị trí, Timemark, lưu JPG/PNG, chèn PDF) giữ nguyên. */
  (function(){
    const M=pe$('photoModal');if(!M||!pe$('peSaveJpg')||!pe$('peDrawGroup'))return;
    const box=M.querySelector('.peBox'),head=M.querySelector('.peHead'),body=M.querySelector('.peBody'),stage=M.querySelector('.peStage'),side=M.querySelector('.peSide'),foot=M.querySelector('.peFoot'),wrap=pe$('photoCanvasWrap'),cvEl=pe$('photoCanvas');
    const mk=(html)=>{const d=document.createElement('div');d.innerHTML=html.trim();return d.firstElementChild;};
    const UI={tab:'',open:false,sub:'adjust',ratio:0,crop:null};
    window.PEUI=UI;
    PE.style={dash:0,head:0,alpha:1};PE.redo=[];PE.redoLen=0;PE.filterName='orig';PE.compare=false;
    const DRAW_TOOLS=['pen','text','rect','arrow','dim','num'];
    const isDraw=t=>DRAW_TOOLS.indexOf(t)>=0;
    const isEdit=()=>PE.mode==='edit'&&!!PE.base;

    /* ---------- 1) Đầu trang: hoàn tác / làm lại / so sánh / Lưu ---------- */
    head.appendChild(mk('<span class="peNew peNewHead"><button type="button" class="peHB" id="peUndoTop" title="Hoàn tác">↶</button><button type="button" class="peHB" id="peRedoTop" title="Làm lại" disabled>↷</button><button type="button" class="peHB" id="peCmpTop" title="Giữ để so sánh với ảnh gốc">◐</button><button type="button" class="peSaveBtn" id="peSaveTop"><span class="ic">💾 </span>Lưu ▾</button></span>'));
    /* ---------- 2) Menu Lưu ---------- */
    const menu=mk('<div class="peNew" id="peSaveMenu"><h6>Lưu ảnh</h6>'
      +'<button type="button" class="mi" data-go="peSaveJpg"><i>🖼️</i><div><b>Lưu JPG</b><span>Ảnh đầy đủ, nền trắng nếu đã xoá nền</span></div></button>'
      +'<button type="button" class="mi" data-go="peSavePng"><i>🧩</i><div><b>Lưu PNG</b><span>Giữ nguyên chất lượng</span></div></button>'
      +'<button type="button" class="mi hl" data-go="peSaveCut"><i>✨</i><div><b>Lưu PNG nền trong suốt</b><span>Không kèm bảng thông tin · dùng làm chữ ký / con dấu</span></div></button>'
      +'<h6>Dùng tiếp</h6>'
      +'<button type="button" class="mi" data-go="peToPdf" id="peMenuPdf"><i>📄</i><div><b>Chèn vào PDF</b><span>Chạm một lần lên trang để đặt</span></div></button></div>');
    box.appendChild(menu);
    /* ---------- 3) Thanh dưới ---------- */
    const bar=mk('<nav class="peNew" id="peBar"><button type="button" data-t="crop"><i>✂️</i>Cắt &amp; Xoay</button><button type="button" data-t="color"><i>🎨</i>Màu sắc</button><button type="button" data-t="bg"><i>✨</i>Xoá nền</button><button type="button" data-t="draw"><i>✏️</i>Vẽ &amp; chữ</button><button type="button" data-t="info"><i>🏷️</i>Thông tin</button><button type="button" data-t="all"><i>⋯</i>Tất cả</button></nav>');
    box.insertBefore(bar,foot);
    /* ---------- 4) Nút nổi phóng to ---------- */
    const zoomCol=mk('<div class="peNew" id="peZoomCol"><button type="button" data-z="in" title="Phóng to">＋</button><button type="button" data-z="out" title="Thu nhỏ">－</button><button type="button" data-z="fit" title="Vừa khung">⛶</button></div>');
    stage.appendChild(zoomCol);
    /* ---------- 5) Thông báo ngắn ---------- */
    const toast=mk('<div id="peToast" class="peNew"></div>');body.appendChild(toast);
    let toastT=0;
    const peMsg=pe$('peMsg');
    if(peMsg)new MutationObserver(()=>{if(!isEdit())return;const t=(peMsg.textContent||'').trim();if(!t)return;toast.textContent=t;toast.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>toast.classList.remove('on'),3200);}).observe(peMsg,{childList:true,characterData:true,subtree:true});
    /* ---------- 6) Bảng nổi: tiêu đề + cuộn + nút Xong ---------- */
    const groups=[...side.querySelectorAll(':scope>.peGroup')];
    const gDraw=pe$('peDrawGroup'),gBg=pe$('peBaseBgGroup'),gColor=pe$('peColorGroup');
    const gInfo=groups.filter(g=>g!==gDraw&&g!==gBg&&g!==gColor);
    gDraw.dataset.tab='draw';gBg.dataset.tab='bg';gColor.dataset.tab='color';gInfo.forEach(g=>{g.dataset.tab='info';g.classList.add('collapsed');});
    const gTm=pe$('peTimemarkGroup');if(gTm)gTm.classList.remove('collapsed');
    const hd=mk('<div class="peSideHd"><b id="peSideTitle"></b></div>'),scroll=mk('<div class="peSideScroll"></div>'),ft=mk('<div class="peSideFt"><button type="button" id="peSideDone">✓ Xong</button></div>');
    groups.forEach(g=>scroll.appendChild(g));
    side.appendChild(hd);side.appendChild(scroll);side.appendChild(ft);
    gInfo.forEach(g=>{const h=g.querySelector('h4');if(h)h.addEventListener('click',()=>g.classList.toggle('collapsed'));});

    /* ---------- 7) Tab VẼ & CHÚ THÍCH ---------- */
    [...gDraw.querySelectorAll('.peBtns,.peHint')].forEach(e=>e.style.display='none');
    const colorLabel=gDraw.querySelector('label');if(colorLabel)colorLabel.style.display='none';
    const toolGrid=mk('<div><span class="peLbl">Công cụ</span><div class="peGrid3" id="peToolGrid">'
      +'<button type="button" class="peTile" data-tool="pen"><i>✏️</i>Bút vẽ</button><button type="button" class="peTile" data-tool="text"><i>🔤</i>Chữ</button><button type="button" class="peTile" data-tool="rect"><i>▭</i>Hình khối</button>'
      +'<button type="button" class="peTile" data-tool="arrow"><i>↗</i>Mũi tên</button><button type="button" class="peTile" data-tool="num"><i>①</i>Số</button><button type="button" class="peTile" data-tool="dim"><i>📏</i>Kích thước</button></div></div>');
    const colorRow=mk('<div><span class="peLbl">Màu nét</span><div class="peDots" id="peDots"></div></div>');
    const dotsBox=colorRow.querySelector('.peDots');
    ['#e63329','#2f6bff','#16a06a','#f5c518','#1b2340','#ffffff'].forEach(c=>{const b=document.createElement('b');b.style.background=c;b.dataset.c=c;b.setAttribute('role','button');dotsBox.appendChild(b);});
    dotsBox.appendChild(pe$('peDrawColor'));
    const styleRows=mk('<div id="peStyleRows"><div data-row="dash"><span class="peLbl">Kiểu nét</span><div class="peLines"><div data-dash="0">──</div><div data-dash="1">– – –</div><div data-dash="2">· · ·</div></div></div>'
      +'<div data-row="head" style="margin-top:10px"><span class="peLbl">Đầu mũi tên</span><div class="peHeads"><div data-head="0">▶</div><div data-head="1">→</div><div data-head="2">⊣</div><div data-head="3">⮕</div></div></div>'
      +'<div data-row="alpha" class="peRangeRow" style="margin-top:10px"><span>Độ trong suốt</span><input type="range" id="peAlpha" min="15" max="100" value="100"><span class="peRangeVal" id="peAlphaVal">100%</span></div></div>');
    const firstChild=gDraw.querySelector('.peRangeRow');
    gDraw.insertBefore(toolGrid,gDraw.querySelector('h4').nextSibling);
    gDraw.insertBefore(colorRow,firstChild);
    gDraw.appendChild(styleRows);
    const textRows=[pe$('peTextValue'),pe$('peTextSize')&&pe$('peTextSize').closest('.peRangeRow')].filter(Boolean);
    textRows.forEach(e=>e.classList.add('peTextOnly'));
    const penRow=pe$('pePenSize')&&pe$('pePenSize').closest('.peRangeRow');
    const styleOf=el=>el;
    toolGrid.querySelectorAll('.peTile').forEach(b=>b.addEventListener('click',()=>{peSetTool(b.dataset.tool);UI.open=true;render();}));
    dotsBox.querySelectorAll('b').forEach(b=>b.addEventListener('click',()=>{const i=pe$('peDrawColor');i.value=b.dataset.c;i.dispatchEvent(new Event('input',{bubbles:true}));sync();}));
    pe$('peDrawColor').addEventListener('input',sync);
    styleRows.querySelectorAll('[data-dash]').forEach(d=>d.addEventListener('click',()=>{PE.style.dash=+d.dataset.dash;sync();}));
    styleRows.querySelectorAll('[data-head]').forEach(d=>d.addEventListener('click',()=>{PE.style.head=+d.dataset.head;sync();}));
    pe$('peAlpha').addEventListener('input',()=>{PE.style.alpha=(+pe$('peAlpha').value)/100;pe$('peAlphaVal').textContent=pe$('peAlpha').value+'%';});

    /* ---------- 8) Tab ẢNH CHÈN (chuyển các nút cũ vào bảng) ---------- */
    const gLayer=mk('<div class="peGroup" id="peLayerGroup" data-tab="layer"><button type="button" class="peTile" id="peLayerAdd" style="min-height:48px;background:linear-gradient(100deg,#6c4bf4,#2f6bff);color:#fff;border:0;flex-direction:row;gap:8px;font-size:14px">＋ Thêm ảnh chèn</button>'
      +'<div><span class="peLbl">Ảnh đang chọn</span><div class="peGrid4" id="peLayerOps"></div></div>'
      +'<div><span class="peLbl">Nền của ảnh chèn</span><div class="peGrid4" id="peLayerBg"></div></div>'
      +'<div class="peGrid2" id="peLayerMore"></div></div>');
    scroll.appendChild(gLayer);
    const moveBtn=(id,label,icon,dest)=>{const b=pe$(id);if(!b)return;b.className='peTile';b.innerHTML='<i>'+icon+'</i>'+label;b.title='';gLayer.querySelector(dest).appendChild(b);};
    moveBtn('peSmaller','Thu nhỏ','➖','#peLayerOps');moveBtn('peLarger','Phóng to','➕','#peLayerOps');moveBtn('peRot','Xoay 15°','⟳','#peLayerOps');moveBtn('peDel','Xoá','🗑️','#peLayerOps');
    moveBtn('peBg','Xoá nền','✨','#peLayerBg');moveBtn('peBgStrong','Mạnh hơn','💪','#peLayerBg');moveBtn('peBgInk','Chữ ký','✍️','#peLayerBg');moveBtn('peBgRestore','Khôi phục','↺','#peLayerBg');
    moveBtn('peLayerSave','Lưu riêng ảnh chèn (PNG)','💾','#peLayerMore');
    const selBtn=mk('<button type="button" class="peTile" id="peLayerSelect"><i>↖</i>Chọn / di chuyển</button>');gLayer.querySelector('#peLayerMore').appendChild(selBtn);
    pe$('peLayerAdd').addEventListener('click',()=>pe$('peAdd').click());
    selBtn.addEventListener('click',()=>{peSetTool('select');sync();});

    /* ---------- 9) Tab XOÁ NỀN: dựng lại thành 3 bước bằng chính các nút cũ ---------- */
    const opt=(id,icon,title,desc)=>{const b=pe$(id);if(!b)return null;b.className='peOpt';b.innerHTML='<span class="ic">'+icon+'</span><span><b>'+title+'</b><small>'+desc+'</small></span>';return b;};
    const step=(n,title)=>{const d=mk('<div class="peStepBox"><h5><i>'+n+'</i>'+title+'</h5></div>');return d;};
    const s1=step(1,'Chọn kiểu xoá nền'),s2=step(2,'Tinh chỉnh (tuỳ chọn)'),s3=step(3,'Lưu kết quả');
    [opt('peBaseBg','✨','Ảnh thường','Tự nhận nền quanh viền ảnh'),opt('peBaseBgStrong','💪','Mạnh hơn','Khi nền còn sót nhiều'),opt('peBaseBgInk','✍️','Chữ ký / con dấu trên giấy','Giữ nét mực, bỏ giấy, bóng đổ, vệt tối')].forEach(b=>b&&s1.appendChild(b));
    const rg=opt('peBaseRegion','🎯','Chọn vùng xoá / giữ','Chạm vào ảnh — tự bắt vùng cùng màu');if(rg)s2.appendChild(rg);
    const sc=pe$('peSaveCut');if(sc){sc.className='peTile peGreen';sc.style.minHeight='46px';sc.innerHTML='💾 Lưu PNG nền trong suốt';s3.appendChild(sc);}
    const rs=pe$('peBaseBgRestore');if(rs){rs.className='peTile';rs.style.minHeight='42px';rs.innerHTML='↺ Khôi phục nền gốc';s3.appendChild(rs);}
    [...gBg.querySelectorAll('.peBtns')].forEach(e=>e.style.display='none');
    gBg.appendChild(s1);gBg.appendChild(s2);gBg.appendChild(s3);gBg.appendChild(mk('<div class="peNote">PNG nền trong suốt không kèm ngày, vị trí hay thẻ Timemark.</div>'));

    /* ---------- 10) Tab MÀU SẮC: thêm Nhiệt độ màu + Bộ lọc ---------- */
    const hueRow=pe$('peHue').closest('.peRangeRow');
    const tempRow=mk('<div class="peRangeRow" data-sub="adjust"><span>Nhiệt độ màu</span><input id="peTemp" type="range" min="-100" max="100" value="0"><span class="peRangeVal" id="peTempVal">0</span></div>');
    hueRow.after(tempRow);
    [...gColor.querySelectorAll('.peRangeRow')].forEach(r=>r.dataset.sub='adjust');
    const subChips=mk('<div class="peChips" id="peColorSub"><button type="button" class="peChip on" data-sub="adjust">Điều chỉnh</button><button type="button" class="peChip" data-sub="filter">Bộ lọc</button></div>');
    gColor.insertBefore(subChips,gColor.querySelector('h4').nextSibling);
    const filters=mk('<div class="peFilters" id="peFilters" data-sub="filter"></div>');
    [['orig','Gốc'],['auto','Tự động'],['vivid','Rực rỡ'],['warm','Ấm'],['cool','Lạnh']].forEach(([k,l])=>{const d=document.createElement('div');d.dataset.f=k;d.innerHTML='<span></span>'+l;filters.appendChild(d);});
    gColor.insertBefore(filters,gColor.querySelector('.peBtns'));
    subChips.querySelectorAll('.peChip').forEach(c=>c.addEventListener('click',()=>{UI.sub=c.dataset.sub;sync();}));
    pe$('peTemp').addEventListener('input',()=>{pe$('peTempVal').textContent=pe$('peTemp').value;peRender(false);});
    filters.querySelectorAll('[data-f]').forEach(d=>d.addEventListener('click',()=>{PE.filterName=d.dataset.f;sync();peRender(false);}));
    const resetBtn=pe$('peColorReset');if(resetBtn)resetBtn.addEventListener('click',()=>{pe$('peTemp').value=0;pe$('peTempVal').textContent='0';PE.filterName='orig';sync();peRender(false);});
    function buildFilterThumbs(){
      if(!PE.base)return;
      const presets=peFilterPresets(),BW=PE.base.naturalWidth||PE.base.width,BH=PE.base.naturalHeight||PE.base.height,k=Math.min(1,160/Math.max(BW,BH));
      filters.querySelectorAll('[data-f]').forEach(d=>{
        try{const c=document.createElement('canvas');c.width=Math.max(8,Math.round(BW*k));c.height=Math.max(8,Math.round(BH*k));const x=c.getContext('2d');x.filter=presets[d.dataset.f]||'none';x.drawImage(PE.baseCut||PE.base,0,0,c.width,c.height);
          const sp=d.querySelector('span');sp.style.background='url('+c.toDataURL('image/jpeg',.7)+') center/cover';}catch(_){}
      });
    }

    /* ---------- 11) Tab CẮT & XOAY ---------- */
    const gCrop=mk('<div class="peGroup" id="peCropGroup" data-tab="crop"><div><span class="peLbl">Tỷ lệ khung</span><div class="peChips" id="peRatios"><button type="button" class="peChip on" data-r="0">Tự do</button><button type="button" class="peChip" data-r="1">1:1</button><button type="button" class="peChip" data-r="1.3333">4:3</button><button type="button" class="peChip" data-r="0.75">3:4</button><button type="button" class="peChip" data-r="1.7778">16:9</button><button type="button" class="peChip" data-r="0.5625">9:16</button></div></div>'
      +'<div class="peGrid4"><button type="button" class="peTile" data-x="rl"><i>↺</i>Xoay trái</button><button type="button" class="peTile" data-x="rr"><i>↻</i>Xoay phải</button><button type="button" class="peTile" data-x="fh"><i>⇋</i>Lật ngang</button><button type="button" class="peTile" data-x="fv"><i>⇅</i>Lật dọc</button></div>'
      +'<div class="peGrid2"><button type="button" class="peTile" id="peCropReset">Đặt lại khung</button><button type="button" class="peTile peGreen" id="peCropApply">✂ Áp dụng cắt</button></div>'
      +'<div class="peNote" style="background:#f3f5fc;color:#6c7690">Khi cắt/xoay, nét vẽ và ảnh chèn đi theo ảnh.</div></div>');
    scroll.appendChild(gCrop);
    const cropBox=mk('<div id="peCropBox" class="peNew"><i data-h="nw"></i><i data-h="ne"></i><i data-h="sw"></i><i data-h="se"></i></div>');
    wrap.appendChild(cropBox);
    gCrop.querySelectorAll('[data-r]').forEach(c=>c.addEventListener('click',()=>{UI.ratio=+c.dataset.r;gCrop.querySelectorAll('[data-r]').forEach(x=>x.classList.toggle('on',x===c));cropInit(true);}));
    gCrop.querySelectorAll('[data-x]').forEach(b=>b.addEventListener('click',()=>peXform(b.dataset.x)));
    pe$('peCropReset').addEventListener('click',()=>cropInit(false));
    pe$('peCropApply').addEventListener('click',peCropApply);

    /* ---------- 12) Thanh thu gọn khi đang vẽ ---------- */
    const mini=mk('<div class="peNew" id="peMini"><div class="peMiniRow"><button type="button" data-tool="pen">✏️</button><button type="button" data-tool="text">🔤</button><button type="button" data-tool="rect">▭</button><button type="button" data-tool="arrow">↗</button><button type="button" data-tool="num">①</button><span class="dot" id="peMiniDot"></span><input type="range" id="peMiniSize" min="1" max="48" value="8"><button type="button" id="peMiniUndo">↶</button><button type="button" class="up" id="peMiniUp">⌃</button></div><div class="peMiniCap">Đang vẽ · chạm ⌃ hoặc nút “Vẽ &amp; chữ” để mở lại bảng</div></div>');
    body.appendChild(mini);
    mini.querySelectorAll('[data-tool]').forEach(b=>b.addEventListener('click',()=>{peSetTool(b.dataset.tool);sync();}));
    pe$('peMiniSize').addEventListener('input',()=>{const s=pe$('pePenSize');s.value=pe$('peMiniSize').value;s.dispatchEvent(new Event('input',{bubbles:true}));});
    pe$('peMiniUndo').addEventListener('click',peUndoUi);
    pe$('peMiniUp').addEventListener('click',()=>{UI.open=true;render();});
    pe$('peMiniDot').addEventListener('click',()=>{UI.open=true;render();});

    /* ---------- 13) Lưới "Tất cả công cụ" ---------- */
    const all=mk('<div class="peNew" id="peAll"><div class="hd"><button type="button" id="peAllBack">←</button><b>Công cụ chỉnh sửa</b></div><div class="bd"><div class="peTiles">'
      +'<button type="button" class="peBig t1" data-go="draw"><i>✏️</i><b>Vẽ &amp; Chú thích</b><span>Bút, chữ, hình khối, mũi tên, đánh số</span></button>'
      +'<button type="button" class="peBig t2" data-go="text"><i>🔤</i><b>Chữ</b><span>Thêm văn bản lên ảnh</span></button>'
      +'<button type="button" class="peBig t3" data-go="layer"><i>🖼️</i><b>Ảnh chèn</b><span>Thêm ảnh, logo, chữ ký, con dấu</span></button>'
      +'<button type="button" class="peBig t4" data-go="color"><i>🎨</i><b>Màu sắc</b><span>Độ sáng, tương phản, bộ lọc</span></button>'
      +'<button type="button" class="peBig t5" data-go="crop"><i>✂️</i><b>Cắt &amp; Xoay</b><span>Cắt, xoay, lật, tỷ lệ khung</span></button>'
      +'<button type="button" class="peBig t6" data-go="bg"><i>✨</i><b>Xoá nền</b><span>Chữ ký, con dấu, lưu PNG trong suốt</span></button>'
      +'<button type="button" class="peBig t7" data-go="info"><i>🏷️</i><b>Thông tin trên ảnh</b><span>Ngày giờ, vị trí, logo, ghi chú</span></button>'
      +'<button type="button" class="peBig t9" data-go="count"><i>🔢</i><b>Đếm vật thể</b><span>Chạm, tự tìm hình tròn, theo mẫu</span></button>'
      +'<button type="button" class="peBig t8" data-go="pdf"><i>📄</i><b>Chèn vào PDF</b><span>Đưa ảnh đã sửa vào trang PDF</span></button>'
      +'</div></div></div>');
    box.appendChild(all);
    all.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>{
      const g=b.dataset.go;all.classList.remove('on');
      if(g==='pdf'){pe$('peToPdf').click();return;}
      if(g==='text'){gotoTab('draw');peSetTool('text');sync();return;}
      gotoTab(g);
    }));
    pe$('peAllBack').addEventListener('click',()=>all.classList.remove('on'));

    /* ---------- điều khiển trạng thái ---------- */
    const TITLES={draw:'Vẽ & Chú thích',bg:'Xoá nền',color:'Màu sắc',info:'Thông tin trên ảnh',layer:'Ảnh chèn',crop:'Cắt & Xoay',count:'Đếm vật thể'};
    function gotoTab(t){
      if(t==='all'){all.classList.add('on');return;}
      if(UI.tab===t&&UI.open){UI.open=false;render();return;}
      UI.tab=t;UI.open=true;
      if(t==='draw'){if(!isDraw(PE.tool))peSetTool('pen');}
      else if(t==='count'){if(PE.tool!=='count'){if(PE.tool!=='select')peSetTool('select');PE.tool='count';}}   /* v3.10: công cụ đếm */
      else if(PE.tool!=='select')peSetTool('select');
      if(t==='color')buildFilterThumbs();
      if(t==='crop')setTimeout(()=>cropInit(false),30);
      render();
    }
    function render(){
      M.classList.toggle('pe-open',UI.open);
      M.classList.toggle('pe-minimode',UI.tab==='draw'&&!UI.open&&isDraw(PE.tool));
      bar.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.t===UI.tab&&(UI.open||(UI.tab==='draw'&&isDraw(PE.tool)))));
      scroll.querySelectorAll('.peGroup').forEach(g=>g.classList.toggle('on',g.dataset.tab===UI.tab));
      const ti=pe$('peSideTitle');if(ti)ti.textContent=T(TITLES[UI.tab]||'');
      const cropOn=UI.tab==='crop'&&UI.open;cropBox.classList.toggle('on',cropOn);
      sync();
    }
    function sync(){
      toolGrid.querySelectorAll('.peTile').forEach(b=>b.classList.toggle('on',b.dataset.tool===PE.tool));
      mini.querySelectorAll('[data-tool]').forEach(b=>b.classList.toggle('on',b.dataset.tool===PE.tool));
      const col=(pe$('peDrawColor').value||'#e63329').toLowerCase();
      dotsBox.querySelectorAll('b').forEach(b=>b.classList.toggle('on',b.dataset.c===col));
      pe$('peMiniDot').style.background=col;
      pe$('peMiniSize').value=pe$('pePenSize').value;
      styleRows.querySelectorAll('[data-dash]').forEach(d=>d.classList.toggle('on',+d.dataset.dash===PE.style.dash));
      styleRows.querySelectorAll('[data-head]').forEach(d=>d.classList.toggle('on',+d.dataset.head===PE.style.head));
      const t=PE.tool,lineTool=/^(pen|arrow|rect|dim)$/.test(t)||t==='ell';
      styleRows.querySelector('[data-row=dash]').style.display=lineTool?'':'none';
      styleRows.querySelector('[data-row=head]').style.display=(t==='arrow')?'':'none';
      const tIn=pe$('peTextValue'),tSz=pe$('peTextSize')&&pe$('peTextSize').closest('.peRangeRow');
      if(tIn)tIn.style.display=(t==='text')?'':'none';
      if(tSz)tSz.style.display=(t==='text'||t==='num')?'':'none';
      if(penRow)penRow.style.display=(t==='text'||t==='num')?'none':'';
      gColor.querySelectorAll('[data-sub]').forEach(e=>{if(e.classList.contains('peChip'))return;e.style.display=(e.dataset.sub===UI.sub)?'':'none';});
      subChips.querySelectorAll('.peChip').forEach(c=>c.classList.toggle('on',c.dataset.sub===UI.sub));
      filters.querySelectorAll('[data-f]').forEach(d=>d.classList.toggle('on',d.dataset.f===PE.filterName));
      const ru=pe$('peRedoTop');if(ru)ru.disabled=!(PE.redo.length&&PE.marks.length===PE.redoLen);
      const pdf=pe$('peMenuPdf');if(pdf)pdf.disabled=!pdfDoc;
      M.classList.toggle('pe-minimode',UI.tab==='draw'&&!UI.open&&isDraw(PE.tool));
      try{window.peCountSync&&window.peCountSync();}catch(_){}
    }
    window.peUiSync=sync;
    window.peUiGoto=t=>gotoTab(t);window.peUiClose=()=>{UI.open=false;render();};   /* v3.10: cho mô-đun Đếm */
    bar.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>gotoTab(b.dataset.t)));
    pe$('peSideDone').addEventListener('click',()=>{UI.open=false;render();});

    /* hoàn tác / làm lại (chỉ cho nét vẽ & chữ) */
    function peUndoUi(){if(!PE.marks.length)return;const m=PE.marks.pop();PE.redo.push(m);PE.redoLen=PE.marks.length;peRender(false);if(pe$('peMsg'))pe$('peMsg').textContent=T('Đã hoàn tác nét vẽ/chữ gần nhất.');sync();}
    function peRedoUi(){if(!(PE.redo.length&&PE.marks.length===PE.redoLen))return;PE.marks.push(PE.redo.pop());PE.redoLen=PE.marks.length;peRender(false);sync();}
    pe$('peUndoTop').addEventListener('click',peUndoUi);pe$('peRedoTop').addEventListener('click',peRedoUi);
    /* so sánh: giữ nút để xem ảnh gốc */
    const cmp=pe$('peCmpTop'),cmpOn=v=>{PE.compare=v;cmp.classList.toggle('on',v);peRender(false);};
    ['pointerdown'].forEach(e=>cmp.addEventListener(e,ev=>{ev.preventDefault();cmpOn(true);}));
    ['pointerup','pointercancel','pointerleave'].forEach(e=>cmp.addEventListener(e,()=>{if(PE.compare)cmpOn(false);}));
    /* menu Lưu */
    const saveTop=pe$('peSaveTop');
    saveTop.addEventListener('click',e=>{e.stopPropagation();sync();menu.classList.toggle('on');});
    menu.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>{if(b.disabled)return;menu.classList.remove('on');pe$(b.dataset.go).click();}));
    document.addEventListener('click',e=>{if(menu.classList.contains('on')&&!e.target.closest('#peSaveMenu,#peSaveTop'))menu.classList.remove('on');});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'){menu.classList.remove('on');all.classList.remove('on');}});

    /* ---------- phóng to / thu nhỏ + kéo ảnh (hai ngón / lăn chuột) ---------- */
    const ZMAX=8;
    function zoomAt(cx,cy,f){
      const r=wrap.getBoundingClientRect(),mid={x:cx-r.left-r.width/2,y:cy-r.top-r.height/2},z=PE.viewZoom||1,nz=Math.max(1,Math.min(ZMAX,z*f));
      const lx=(mid.x-(PE.viewPanX||0))/z,ly=(mid.y-(PE.viewPanY||0))/z;
      PE.viewZoom=nz;PE.viewPanX=mid.x-lx*nz;PE.viewPanY=mid.y-ly*nz;if(nz<=1.001){PE.viewZoom=1;}
      peApplyViewTransform();cropReposition();
    }
    function zoomCenter(f){const r=wrap.getBoundingClientRect();zoomAt(r.left+r.width/2,r.top+r.height/2,f);}
    function zoomFit(){PE.viewZoom=1;PE.viewPanX=0;PE.viewPanY=0;peApplyViewTransform();cropReposition();}
    zoomCol.querySelectorAll('[data-z]').forEach(b=>b.addEventListener('click',()=>{
      if(b.dataset.skip==='1'){b.dataset.skip='0';return;}
      const z=b.dataset.z;if(z==='in')zoomCenter(1.4);else if(z==='out')zoomCenter(1/1.4);else zoomFit();
    }));
    /* chạm = bấm nút · kéo (>8px) = nét vẽ: chuyển tiếp thao tác xuống ảnh để không có "vùng chết" dưới nút */
    zoomCol.querySelectorAll('[data-z]').forEach(b=>{
      let st=null;
      b.addEventListener('pointerdown',e=>{st={x:e.clientX,y:e.clientY,id:e.pointerId,fwd:false,type:e.pointerType};});
      b.addEventListener('pointermove',e=>{
        if(!st||e.pointerId!==st.id)return;
        if(!st.fwd&&Math.hypot(e.clientX-st.x,e.clientY-st.y)>8&&isEdit()&&isDraw(PE.tool)){
          st.fwd=true;b.dataset.skip='1';
          const mkE=(type,x,y,btns)=>new PointerEvent(type,{bubbles:true,cancelable:true,clientX:x,clientY:y,pointerId:st.id,pointerType:st.type||'touch',isPrimary:true,button:0,buttons:btns});
          cvEl.dispatchEvent(mkE('pointerdown',st.x,st.y,1));
        }
        if(st.fwd){cvEl.dispatchEvent(new PointerEvent('pointermove',{bubbles:true,cancelable:true,clientX:e.clientX,clientY:e.clientY,pointerId:st.id,pointerType:st.type||'touch',isPrimary:true,buttons:1}));e.preventDefault();}
      });
      const up=e=>{if(st&&st.fwd){cvEl.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,clientX:e.clientX,clientY:e.clientY,pointerId:st.id,pointerType:st.type||'touch',isPrimary:true,buttons:0}));}st=null;};
      b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);
    });
    function cancelStroke(){if(PE.draw){const i=PE.marks.indexOf(PE.draw);if(i>=0)PE.marks.splice(i,1);PE.draw=null;peRender(false);}PE.drag=null;}
    /* chỉ một con trỏ được vẽ: ngón thứ hai chỉ dùng để zoom/kéo */
    const act=new Set();
    wrap.addEventListener('pointerdown',e=>{
      if(!isEdit())return;
      if(e.pointerType==='mouse'&&(e.button===1||e.button===2)){e.preventDefault();e.stopPropagation();panDrag(e);return;}
      if(act.size>=1&&!act.has(e.pointerId)){e.stopPropagation();e.preventDefault();return;}
      act.add(e.pointerId);
      if(UI.tab==='draw'&&UI.open&&isDraw(PE.tool)&&e.target===cvEl){UI.open=false;render();}   // bắt đầu vẽ: bảng tự thu gọn
      if(isDraw(PE.tool)&&e.target===cvEl)M.classList.add('pe-drawing');
    },true);
    ['pointerup','pointercancel'].forEach(ev=>window.addEventListener(ev,e=>{act.delete(e.pointerId);setTimeout(()=>{if(!act.size)M.classList.remove('pe-drawing');sync();},350);},true));
    wrap.addEventListener('contextmenu',e=>{if(isEdit())e.preventDefault();});
    function panDrag(e0){
      const sx=e0.clientX,sy=e0.clientY,px=PE.viewPanX||0,py=PE.viewPanY||0;
      const mv=e=>{PE.viewPanX=px+e.clientX-sx;PE.viewPanY=py+e.clientY-sy;peApplyViewTransform();cropReposition();};
      const up=()=>{window.removeEventListener('pointermove',mv);window.removeEventListener('pointerup',up);};
      window.addEventListener('pointermove',mv);window.addEventListener('pointerup',up);
    }
    wrap.addEventListener('wheel',e=>{if(!isEdit())return;e.preventDefault();zoomAt(e.clientX,e.clientY,e.deltaY<0?1.15:1/1.15);},{passive:false});
    let g=null;
    wrap.addEventListener('touchstart',e=>{
      if(!isEdit())return;
      if(e.touches.length>=2){cancelStroke();const info=peTouchInfo(e.touches,wrap);g={zoom:PE.viewZoom||1,panX:PE.viewPanX||0,panY:PE.viewPanY||0,mid:info.mid,dist:Math.max(1,info.dist)};e.preventDefault();}
    },{passive:false});
    wrap.addEventListener('touchmove',e=>{
      if(!isEdit()||!g||e.touches.length<2)return;
      const info=peTouchInfo(e.touches,wrap),nz=Math.max(1,Math.min(ZMAX,g.zoom*(info.dist/g.dist)));
      const lx=(g.mid.x-g.panX)/(g.zoom||1),ly=(g.mid.y-g.panY)/(g.zoom||1);
      PE.viewZoom=nz;PE.viewPanX=info.mid.x-lx*nz;PE.viewPanY=info.mid.y-ly*nz;peApplyViewTransform();cropReposition();e.preventDefault();
    },{passive:false});
    ['touchend','touchcancel'].forEach(ev=>wrap.addEventListener(ev,e=>{if(e.touches.length<2)g=null;},{passive:true}));

    /* ---------- khung cắt ---------- */
    function canvasRectInWrap(){const w=wrap.getBoundingClientRect(),c=cvEl.getBoundingClientRect();return{l:c.left-w.left,t:c.top-w.top,w:c.width,h:c.height};}
    function cropReposition(){
      if(!UI.crop||!cropBox.classList.contains('on'))return;
      const r=canvasRectInWrap(),c=UI.crop;
      cropBox.style.left=(r.l+c.x0*r.w)+'px';cropBox.style.top=(r.t+c.y0*r.h)+'px';cropBox.style.width=((c.x1-c.x0)*r.w)+'px';cropBox.style.height=((c.y1-c.y0)*r.h)+'px';
    }
    function cropInit(keepCentre){
      if(!PE.base)return;
      const r=canvasRectInWrap();if(!r.w||!r.h)return;
      let w=.84,h=.84;
      if(UI.ratio){const ar=r.w/r.h;if(UI.ratio>=ar){w=.84;h=w*ar/UI.ratio;}else{h=.84;w=h*UI.ratio/ar;}}
      let cx=.5,cy=.5;if(keepCentre&&UI.crop){cx=(UI.crop.x0+UI.crop.x1)/2;cy=(UI.crop.y0+UI.crop.y1)/2;}
      const x0=Math.max(0,Math.min(1-w,cx-w/2)),y0=Math.max(0,Math.min(1-h,cy-h/2));
      UI.crop={x0,y0,x1:x0+w,y1:y0+h};cropBox.classList.add('on');cropReposition();
    }
    (function bindCropDrag(){
      let d=null;
      cropBox.addEventListener('pointerdown',e=>{
        e.preventDefault();e.stopPropagation();try{cropBox.setPointerCapture(e.pointerId);}catch(_){}
        const r=canvasRectInWrap();d={mode:e.target.dataset.h||'move',sx:e.clientX,sy:e.clientY,c:Object.assign({},UI.crop),r};
      });
      cropBox.addEventListener('pointermove',e=>{
        if(!d)return;const dx=(e.clientX-d.sx)/d.r.w,dy=(e.clientY-d.sy)/d.r.h,c=Object.assign({},d.c),cl=(v,a,b)=>Math.max(a,Math.min(b,v));
        if(d.mode==='move'){const w=c.x1-c.x0,h=c.y1-c.y0;c.x0=cl(c.x0+dx,0,1-w);c.y0=cl(c.y0+dy,0,1-h);c.x1=c.x0+w;c.y1=c.y0+h;}
        else{
          if(d.mode.includes('w'))c.x0=cl(c.x0+dx,0,c.x1-.08);if(d.mode.includes('e'))c.x1=cl(c.x1+dx,c.x0+.08,1);
          if(d.mode.includes('n'))c.y0=cl(c.y0+dy,0,c.y1-.08);if(d.mode.includes('s'))c.y1=cl(c.y1+dy,c.y0+.08,1);
          if(UI.ratio){ // giữ tỉ lệ: lấy chiều rộng làm gốc
            const ar=d.r.w/d.r.h;let w=c.x1-c.x0,h=w*ar/UI.ratio;
            if(d.mode.includes('n'))c.y0=c.y1-h;else c.y1=c.y0+h;
            if(c.y0<0){c.y0=0;h=c.y1-c.y0;w=h*UI.ratio/ar;if(d.mode.includes('w'))c.x0=c.x1-w;else c.x1=c.x0+w;}
            if(c.y1>1){c.y1=1;h=c.y1-c.y0;w=h*UI.ratio/ar;if(d.mode.includes('w'))c.x0=c.x1-w;else c.x1=c.x0+w;}
          }
        }
        UI.crop=c;cropReposition();
      });
      ['pointerup','pointercancel'].forEach(ev=>cropBox.addEventListener(ev,()=>{d=null;}));
    })();
    function peCanvasCopy(src,sx,sy,sw,sh){const c=document.createElement('canvas');c.width=Math.max(1,Math.round(sw));c.height=Math.max(1,Math.round(sh));c.getContext('2d').drawImage(src,sx,sy,sw,sh,0,0,c.width,c.height);return c;}
    function eachMarkPoint(fn){
      PE.marks.forEach(m=>{
        if(m.pts)m.pts.forEach(p=>{const r=fn(p.x,p.y);p.x=r[0];p.y=r[1];});
        if(m.x1!=null){let r=fn(m.x1,m.y1);m.x1=r[0];m.y1=r[1];r=fn(m.x2,m.y2);m.x2=r[0];m.y2=r[1];}
        if(m.x!=null&&m.y!=null&&!m.pts){const r=fn(m.x,m.y);m.x=r[0];m.y=r[1];}
      });
    }
    function peCropApply(){
      if(!PE.base||!UI.crop)return;
      const BW=PE.base.naturalWidth||PE.base.width,BH=PE.base.naturalHeight||PE.base.height,c=UI.crop;
      const bx=c.x0*BW,by=c.y0*BH,bw=(c.x1-c.x0)*BW,bh=(c.y1-c.y0)*BH;
      if(bw<8||bh<8)return;
      const nb=peCanvasCopy(PE.base,bx,by,bw,bh);let nc=null;
      if(PE.baseCut){const cw=PE.baseCut.naturalWidth||PE.baseCut.width,ch=PE.baseCut.naturalHeight||PE.baseCut.height,kx=cw/BW,ky=ch/BH;nc=peCanvasCopy(PE.baseCut,bx*kx,by*ky,bw*kx,bh*ky);}
      eachMarkPoint((x,y)=>[x-bx,y-by]);PE.layers.forEach(a=>{a.x-=bx;a.y-=by;});
      PE.base=nb;PE.baseCut=nc;PE.redo=[];PE.redoLen=0;
      peAfterGeometry();
      if(pe$('peMsg'))pe$('peMsg').textContent=T('Đã cắt ảnh.');
    }
    function peXform(kind){
      if(!PE.base)return;
      const BW=PE.base.naturalWidth||PE.base.width,BH=PE.base.naturalHeight||PE.base.height;
      const tf={rr:(x,y)=>[BH-y,x],rl:(x,y)=>[y,BW-x],fh:(x,y)=>[BW-x,y],fv:(x,y)=>[x,BH-y]}[kind];if(!tf)return;
      const xc=src=>{const w=src.naturalWidth||src.width,h=src.naturalHeight||src.height,rot=kind==='rl'||kind==='rr',c=document.createElement('canvas');c.width=rot?h:w;c.height=rot?w:h;const x=c.getContext('2d');
        if(kind==='rr'){x.translate(h,0);x.rotate(Math.PI/2);}else if(kind==='rl'){x.translate(0,w);x.rotate(-Math.PI/2);}else if(kind==='fh'){x.translate(w,0);x.scale(-1,1);}else{x.translate(0,h);x.scale(1,-1);}
        x.drawImage(src,0,0);return c;};
      const nb=xc(PE.base),nc=PE.baseCut?xc(PE.baseCut):null;
      eachMarkPoint(tf);
      PE.layers.forEach(a=>{const cx=a.x+a.w/2,cy=a.y+a.h/2,r=tf(cx,cy);a.x=r[0]-a.w/2;a.y=r[1]-a.h/2;a.rot=kind==='rr'?((a.rot||0)+90)%360:kind==='rl'?((a.rot||0)+270)%360:((360-(a.rot||0))%360);});
      PE.base=nb;PE.baseCut=nc;PE.redo=[];PE.redoLen=0;
      peAfterGeometry();
    }
    function peAfterGeometry(){
      PE.viewZoom=1;PE.viewPanX=0;PE.viewPanY=0;PE.draw=null;PE.drag=null;
      peResizePreview();peRender();
      const sub=pe$('peSourceMeta');if(sub){const d=peBaseDims();}
      updateSub();
      requestAnimationFrame(()=>{if(UI.tab==='crop'&&UI.open)cropInit(false);});
      buildFilterThumbs();sync();
    }
    function updateSub(){
      const t=pe$('peHeadTitle');if(!t||!PE.base)return;
      const d=peBaseDims(),nm=(PE.baseFile&&PE.baseFile.name)||'';
      let s=pe$('peHeadSub');if(!s){s=document.createElement('span');s.id='peHeadSub';t.appendChild(s);}
      s.textContent=(nm?nm+' · ':'')+d.w+' × '+d.h+' px';
    }

    /* ---------- móc vào mã cũ ---------- */
    const _sync=peSyncToolUi;peSyncToolUi=function(){_sync.apply(this,arguments);try{sync();}catch(_){}};
    const _setMode=peSetMode;peSetMode=function(mode){
      const r=_setMode.apply(this,arguments);
      setTimeout(()=>{
        if(PE.mode==='edit'){
          const t=pe$('peHeadTitle');if(t){t.textContent=T('Sửa ảnh');}
          updateSub();UI.open=false;UI.tab='';menu.classList.remove('on');all.classList.remove('on');
          render();
        }else{M.classList.remove('pe-open','pe-minimode','pe-drawing');cropBox.classList.remove('on');}
      },0);
      return r;
    };
    const _open=window.photoOpenFile;
    if(typeof _open==='function'){
      const wrapped=async function(file,opt){
        PE.redo=[];PE.redoLen=0;PE.filterName='orig';PE.compare=false;
        if(pe$('peTemp')){pe$('peTemp').value=0;pe$('peTempVal').textContent='0';}
        UI.crop=null;
        const r=await _open.apply(this,arguments);
        try{buildFilterThumbs();updateSub();sync();}catch(_){}
        return r;
      };
      photoOpenFile=wrapped;window.photoOpenFile=wrapped;
    }
    pecv_afterDraw();
    function pecv_afterDraw(){['pointerup','pointercancel'].forEach(ev=>cvEl.addEventListener(ev,()=>{setTimeout(sync,0);}));}
    window.addEventListener('resize',()=>{if(isEdit()){cropReposition();}});
  })();