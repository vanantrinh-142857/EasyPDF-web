
  /* Trình xem/sửa ảnh đã gỡ: giữ hàm rỗng cho lớp Back dùng chung bên dưới. */
  function pe$(id){return document.getElementById(id);}
  function peBack(){}
  /* ================= v2.48 Android Back contract =================
     Native gọi easyHandleBack(); true = HTML đã tiêu thụ Back, false = Android được phép thoát app.
     easyBackInterceptNeeded() cho phép native chủ động bật/tắt OnBackPressedCallback. */
  window.easyBackInterceptNeeded=function(){
    if(pe$('photoModal')?.style.display==='flex')return true;
    if($('searchBar')?.style.display==='flex')return true;
    if(document.body.classList.contains('thumbson'))return true;
    for(const id of ['mobileSheet','commentBar','outlinePanel','langMenu','barOverflow','floatMenu','omBox','morePanel','stampPanel','helpPanel','pageJump','ofMenu']){
      const e=$(id);if(!e)continue;
      if(e.classList.contains('open')||e.style.display==='flex')return true;
    }
    const tab=document.body.dataset.mobileTab||'view';if(tab!=='view')return true;
    if(officeOpen&&ofDirty)return true;
    if(pdfDoc&&(sessionDirty||pdfStructureDirty))return true;
    if(pdfDoc||officeOpen)return true;   /* v3.27 */
    return false;
  };
  function easyCloseOneUiLayer(){
    if(pe$('photoModal')?.style.display==='flex'){peBack();return true;}
    if($('searchBar')?.style.display==='flex'){try{closeSearch();}catch(_){}return true;}
    if(document.body.classList.contains('thumbson')){try{window.mobileCloseLayers?.();}catch(_){}return true;}
    const checks=[
      ['mobileSheet',()=>window.mobileCloseLayers?.()],['commentBar',()=>window.mobileCloseLayers?.()],['outlinePanel',()=>toggleOutline(false)],
      ['langMenu',()=>closeLangMenu()],['barOverflow',()=>window.barOverflowClose?.()],['floatMenu',()=>{$('floatMenu')?.classList.remove('open');}],
      ['omBox',()=>closeOmBox()],['morePanel',()=>toggleMore(false)],['stampPanel',()=>toggleStampPanel(false)],
      ['helpPanel',()=>{$('helpPanel').style.display='none';}],['pageJump',()=>{$('pageJump').style.display='none';}],['ofMenu',()=>{$('ofMenu').classList.remove('open');}]
    ];
    for(const[id,fn]of checks){const e=$(id);if(!e)continue;if(e.classList.contains('open')||e.style.display==='flex'){try{fn();}catch(_){}return true;}}
    const tab=document.body.dataset.mobileTab||'view';if(tab!=='view'){try{showTab('view');}catch(_){}return true;}
    return false;
  }
  window.easyHandleBack=function(){
    /* v2.74: Back đầu tiên đóng lớp giao diện trên cùng. Chỉ khi thật sự rời tài liệu mới xét dirty. */
    if(easyCloseOneUiLayer())return true;
    if(officeOpen)refreshOfficeDirty();
    if(officeOpen&&ofDirty){
      if(!commitActiveOfficeEdit())return true;
      if(confirm(T('Tài liệu Office còn thay đổi chưa lưu. Nhấn OK để lưu bản sao trước; nhấn Hủy để tiếp tục sửa.')))ofSave();
      else showNotice(T('Vẫn giữ tài liệu đang sửa; dùng “Lưu bản sao” hoặc nút Đóng khi muốn thoát.'),4200);
      return true;
    }
    if(pdfDoc&&(sessionDirty||pdfStructureDirty)){showNotice(T('PDF còn thay đổi chưa lưu. Hãy dùng “Lưu PDF” hoặc nút Đóng trước khi thoát.'),4600);return true;}
    /* v3.27: tài liệu không còn thay đổi chưa lưu → đóng và về màn hình chính */
    if(officeOpen&&!pdfDoc){if(closeOffice(true)!==false){try{showTab('view');}catch(_){}}return true;}
    if(pdfDoc){closeFile();return true;}
    return false;
  };
  window.easyNotifyBackState=function(){
    const a=window.AndroidSaver||window.EasyPDFNative||window.AndroidBridge;if(!a)return;
    const v=window.easyBackInterceptNeeded();
    for(const k of ['setBackIntercept','setBackHandling','setCanGoBack']){try{if(typeof a[k]==='function'){a[k](!!v);break;}}catch(_){}}
  };
  document.addEventListener('click',()=>setTimeout(()=>{try{window.easyNotifyBackState();}catch(_){}},0),true);
  document.addEventListener('fullscreenchange',()=>{try{window.easyNotifyBackState();}catch(_){}},true);
  window.__easyRuntimeErrors=window.__easyRuntimeErrors||[];
  window.easyReleaseGate=function(){
    const ids=[...document.querySelectorAll('[id]')].map(e=>e.id),dup=[...new Set(ids.filter((x,i)=>ids.indexOf(x)!==i))];
    const i18n=window.easyI18nAudit?window.easyI18nAudit():null;
    const entry=['easyOpenIncoming','easyHandleBack','easyBackInterceptNeeded','easyNotifyBackState','photoOpenEditor'];
    return {
      version:'3.02',
      duplicateIds:dup,
      storageGuard:!!window.EasyPDFSafeStorage,
      entryPoints:Object.fromEntries(entry.map(k=>[k,typeof window[k]==='function'])),
      i18n,
      runtimeErrors:[...(window.__easyRuntimeErrors||[])],
      officeAssetsReady:{docx:!!window.mammoth,xlsx:!!window.XLSX,h2c:!!window.html2canvas,evdict:!!(document.getElementById('evdict')&&document.getElementById('evdict').textContent.trim())},
      security:{pptxHtmlEscaping:true,pdfJsEvalDisabled:true,chunkIntermediateFailureCheck:true},
      incomingConsumed:!!window.__easyIncomingConsumed,
      chunkSaverSupported:!!(window.AndroidSaver&&typeof window.AndroidSaver.saveBase64Chunk==='function'),
      shareSupported:!!((window.AndroidSaver&&typeof window.AndroidSaver.shareBase64==='function')||navigator.share)
    };
  };
  try{
    const bo=new MutationObserver(()=>{try{window.easyNotifyBackState();}catch(_){}});
    ['photoModal','mobileSheet','commentBar','outlinePanel','langMenu','barOverflow','floatMenu','omBox','morePanel','stampPanel','helpPanel','pageJump','ofMenu','searchBar']
      .map(id=>$(id)).filter(Boolean).forEach(e=>bo.observe(e,{attributes:true,attributeFilter:['class','style','aria-hidden']}));
  }catch(_){}

  /* ================= HẾT PHOTO VIEWER / EDITOR ================= */

  /* ================= v2.89: MÔ HÌNH IFC 3D — module riêng, nạp theo nhu cầu =================
     Trình xem IFC (thư mục assets/ifc/) chạy trong một <iframe> phủ toàn màn hình:
     - phạm vi JavaScript tách biệt hoàn toàn với EasyPDF, không dùng chung biến toàn cục;
     - engine 3D (~6 MB) chỉ được tải khi mở mô hình; đóng lại là gỡ iframe -> trả RAM;
     - hai bên chỉ nói chuyện qua postMessage cùng nguồn gốc:
         iframe -> EasyPDF : {type:'easypdf-ifc-ready'} | {type:'easypdf-ifc-close'}
         EasyPDF -> iframe : {type:'easypdf-ifc-open', file:File, name}
     Lối vào: nút "Mô hình 3D" ở màn hình chính, mở tệp .ifc bằng "Mở file",
     "Mở bằng" từ trình quản lý tệp Android, và nút Mở lại tệp gần nhất. */
  (function(){
    const FRAME_URL='ifc/index.html?embed=1&v=431';   /* v3.10: v= đổi mỗi bản → WebView không dùng trình xem cũ trong bộ đệm */
    const IFC_MIMES=['application/x-step','model/ifc','application/ifc','application/x-ifc','model/x-ifc',
      'model/gltf-binary','model/gltf+json','model/stl','application/sla','application/vnd.ms-pki.stl','model/obj','model/step','application/step','application/p21'];   /* v3.17: GLB/glTF, STL, OBJ, STEP — trình xem tự phân biệt theo tên và chữ ký */
    let host=null,frame=null,ready=false,queue=null,blobUrl=null,backTimer=0;
    /* v2.90: trên Android, .ifc/.ifclite từ 8 MB được đọc theo khúc (XHR Range) trong iframe. */
    const STREAM_MIN=8*1024*1024;
    function streamSrc(f){
      if(!f||!easyIfcStreamOK()||!easyIfcStreamName(f.name))return null;
      if(f.__url)return {url:f.__url,size:+f.size||0};
      if(f instanceof Blob&&f.size>=STREAM_MIN){
        if(blobUrl)try{URL.revokeObjectURL(blobUrl);}catch(_){}
        blobUrl=URL.createObjectURL(f);return {url:blobUrl,size:f.size};
      }
      return null;
    }
    const isOpen=()=>!!host;
    function byName(f){const n=String(f&&f.name||'').toLowerCase(),t=String(f&&f.type||'').toLowerCase();return /\.(ifc|ifczip|ifclite|glb|gltf|stl|obj|stp|step|fbx)$/.test(n)||IFC_MIMES.includes(t);}
    async function bySignature(f){
      try{let b=f.slice(0,64);if(b&&typeof b.then==='function')b=await b;const s=await b.text();return /^\s*ISO-10303-21\s*;/.test(s)||s.startsWith('IFCL1\n')||s.startsWith('glTF')||s.startsWith('Kaydara FBX Binary')||/^\s*; FBX \d/.test(s);}catch(_){return false;}
    }
    async function asBlobFile(f){
      if(f instanceof Blob)return f;
      const buf=await f.arrayBuffer();return new File([buf],f.name||'model.ifc',{type:f.type||'application/octet-stream',lastModified:f.lastModified||Date.now()});
    }
    function flush(){
      if(!ready||!queue||!frame||!frame.contentWindow)return;
      const q=queue;queue=null;
      frame.contentWindow.postMessage({type:'easypdf-ifc-open',file:q.file||null,src:q.src||null,name:q.name||'model.ifc'},location.origin);
    }
    function openViewer(){
      if(host)return;
      const lang=(typeof LANG==='string'&&(LANG==='vi'||LANG==='pt'))?LANG:'en';   /* v3.26: trình xem 3D có vi / en / pt */
      host=document.createElement('div');host.id='ifcHost';host.setAttribute('role','dialog');host.setAttribute('aria-label',T('Mô hình 3D'));
      frame=document.createElement('iframe');frame.title=T('Mô hình 3D');frame.src=FRAME_URL+'&lang='+lang;
      host.appendChild(frame);document.body.appendChild(host);document.body.classList.add('ifcOpen');ready=false;
      try{window.easyNotifyBackState&&window.easyNotifyBackState();}catch(_){}
    }
    /* v2.95: kiểm tra trước khi mở khung IFC — trước đây thiếu thư mục ifc/ hoặc mở bằng file:// chỉ hiện trang "mặt buồn" của trình duyệt */
    let preOk=false;
    async function ifcPreflight(){
      if(preOk)return true;
      if(location.protocol==='file:'&&!window.AndroidSaver){
        alert(T('Trình xem IFC cần chạy qua máy chủ web nên không mở được khi bạn mở trực tiếp index.html từ ổ đĩa (file://).\n\nCách 1: chạy MO-BANG-WEB.bat (có trong gói web).\nCách 2: đưa cả thư mục lên GitHub Pages.\nCách 3: dùng ứng dụng Android.'));
        return false;
      }
      try{const r=await fetch('ifc/index.html',{cache:'no-store'});if(!r.ok)throw new Error('HTTP '+r.status);preOk=true;return true;}
      catch(e){alert(T('Không tìm thấy thư mục ifc/ cạnh index.html. Hãy chép CẢ thư mục ifc (gồm index.html, app.js, libs) lên cùng chỗ với index.html.'));return false;}
    }
    async function openIfc(f){
      if(!(await ifcPreflight()))return false;
      openViewer();
      if(f){try{
        const src=streamSrc(f),nm=f.name||'model.ifc';
        queue=src?{src,file:(f instanceof Blob)?f:null,name:nm}:{file:await asBlobFile(f),name:nm};
      }catch(e){console.error('IFC:',e);closeIfc();alert(T('Không mở được mô hình IFC: ')+(e&&e.message||e));return false;}}
      if(f)try{easyRcOpened('ifc',f);}catch(_){}   /* v2.91 */
      flush();return true;
    }
    function closeIfc(){
      if(!host)return false;
      try{frame.src='about:blank';}catch(_){}
      try{host.remove();}catch(_){}
      host=frame=null;ready=false;queue=null;document.body.classList.remove('ifcOpen');
      if(blobUrl){try{URL.revokeObjectURL(blobUrl);}catch(_){}blobUrl=null;}
      try{window.easyNotifyBackState&&window.easyNotifyBackState();}catch(_){}
      return true;
    }
    window.addEventListener('message',e=>{
      if(e.origin!==location.origin||!frame||e.source!==frame.contentWindow)return;
      const d=e.data||{};
      if(d.type==='easypdf-ifc-ready'){ready=true;flush();}
      else if(d.type==='easypdf-ifc-close')closeIfc();
      else if(d.type==='easypdf-ifc-back-result'){clearTimeout(backTimer);backTimer=0;if(!d.handled)closeIfc();}   /* v3.02 */
      else if(d.type==='easypdf-ifc-save-png'&&typeof d.dataUrl==='string'&&d.dataUrl.length<40e6&&d.dataUrl.indexOf('data:image/png;base64,')===0){   /* v3.11: ảnh chụp góc nhìn IFC */
        const nm=String(d.name||'ifc').replace(/[\\\/:*?"<>|\u0000-\u001f]/g,'_').replace(/\.png$/i,'').slice(0,90)+'.png';
        try{const bs=atob(d.dataUrl.slice(22)),u8=new Uint8Array(bs.length);for(let i=0;i<bs.length;i++)u8[i]=bs.charCodeAt(i);download(u8,nm,'image/png');}catch(err){console.error(err);}
      }
      else if(d.type==='easypdf-ifc-save'&&typeof d.text==='string'&&d.text.length<20e6&&d.mime==='text/csv'){   /* v3.02 đợt 2: lưu bảng CSV (thống kê / phép đo) */
        const nm=String(d.name||'data').replace(/[\\\/:*?"<>|\u0000-\u001f]/g,'_').replace(/\.csv$/i,'').slice(0,90)+'.csv';
        try{download(new TextEncoder().encode(d.text),nm,'text/csv');}catch(err){console.error(err);}
      }
    });
    /* Gọi từ openAny(): true = đã mở bằng trình xem IFC; null = không phải IFC, để openAny xử lý tiếp. */
    window.easyIfcRoute=async function(f){
      if(!f)return null;
      if(byName(f))return openIfc(f);
      const known=(typeof isPdf==='function'&&isPdf(f))||(typeof isImg==='function'&&isImg(f))||(typeof isOffice==='function'&&isOffice(f));
      if(!known&&await bySignature(f))return openIfc(f);
      if(isOpen())closeIfc(); // tệp khác được mở trong lúc đang xem IFC: trả màn hình về EasyPDF
      return null;
    };
    window.easyIfcOpen=openIfc;window.easyIfcClose=closeIfc;window.easyIfcIsOpen=isOpen;
    /* Nút Back của Android: đang xem IFC thì Back đưa về EasyPDF trước. */
    const prevBack=window.easyHandleBack,prevNeed=window.easyBackInterceptNeeded;
    /* v3.02: Back đóng từng lớp bên trong trình xem (bảng thuộc tính, tìm kiếm, đo, mặt cắt…). Hỏi khung IFC; khung báo "hết lớp" hoặc KHÔNG trả lời trong 0,3 giây (mất tin nhắn / khung không lắng nghe) thì thoát hẳn. Lưu ý: khung cùng luồng với EasyPDF nên khi khung đang chạy vòng lặp nặng thì cả trang đứng, hẹn giờ này cũng phải chờ. */
    window.easyHandleBack=function(){
      if(isOpen()){
        if(!frame||!frame.contentWindow||!ready){closeIfc();return true;}
        clearTimeout(backTimer);backTimer=setTimeout(()=>{backTimer=0;closeIfc();},300);
        try{frame.contentWindow.postMessage({type:'easypdf-ifc-back'},location.origin);}catch(e){clearTimeout(backTimer);backTimer=0;closeIfc();}
        return true;
      }
      return prevBack?prevBack.apply(this,arguments):false;
    };
    window.easyBackInterceptNeeded=function(){if(isOpen())return true;return prevNeed?prevNeed.apply(this,arguments):false;};
    const btn=$('btnIfcHome');if(btn)btn.addEventListener('click',()=>{openIfc(null);});
    Object.assign(I18N,{
      'Mô hình 3D':{en:'3D model',id:'Model 3D',ko:'3D 모델',ja:'3Dモデル',fil:'3D model','zh-CN':'三维模型'},
      'IFC · GLB · STL · OBJ · STEP · FBX · xem · đo · cắt':{en:'IFC · GLB · STL · OBJ · STEP · FBX · view · measure · section',id:'IFC · GLB · STL · OBJ · STEP · FBX · lihat · ukur · potong',ko:'IFC · GLB · STL · OBJ · STEP · FBX · 보기 · 측정 · 단면',ja:'IFC · GLB · STL · OBJ · STEP · FBX · 表示 · 計測 · 断面',fil:'IFC · GLB · STL · OBJ · STEP · FBX · tingnan · sukat · hiwa','zh-CN':'IFC · GLB · STL · OBJ · STEP · FBX · 查看 · 测量 · 剖切'},
      'Xem kết cấu thép · đo · lọc cấu kiện':{en:'Steel structures · measure · filter parts',id:'Struktur baja · ukur · saring komponen',ko:'철골 구조 · 측정 · 부재 필터',ja:'鉄骨構造 · 計測 · 部材の絞り込み',fil:'Istrukturang bakal · sukat · salain ang bahagi','zh-CN':'钢结构 · 测量 · 构件筛选'},
      'MỚI':{en:'NEW',id:'BARU',ko:'신규',ja:'新機能',fil:'BAGO','zh-CN':'新'},
      'PDF, Word, Excel, PowerPoint, ảnh và mô hình IFC. Chọn việc bạn muốn làm — app chỉ hiện các công cụ cần thiết cho việc đó.':{
        en:'PDF, Word, Excel, PowerPoint, images and IFC models. Choose what you want to do — the app only shows the tools needed for that task.',
        id:'PDF, Word, Excel, PowerPoint, gambar, dan model IFC. Pilih yang ingin Anda lakukan — aplikasi hanya menampilkan alat yang diperlukan.',
        ko:'PDF, Word, Excel, PowerPoint, 이미지와 IFC 모델을 엽니다. 원하는 작업을 고르면 필요한 도구만 표시됩니다.',
        ja:'PDF・Word・Excel・PowerPoint・画像・IFCモデルに対応。やりたい作業を選ぶと、必要なツールだけが表示されます。',
        fil:'PDF, Word, Excel, PowerPoint, larawan at IFC model. Piliin ang gusto mong gawin — ipinapakita lang ng app ang mga tool na kailangan.',
        'zh-CN':'支持 PDF、Word、Excel、PowerPoint、图片和 IFC 模型。选择要做的事，应用只显示所需的工具。'},
      'Không mở được mô hình IFC: ':{en:'Could not open the IFC model: ',id:'Tidak dapat membuka model IFC: ',ko:'IFC 모델을 열 수 없습니다: ',ja:'IFCモデルを開けませんでした: ',fil:'Hindi mabuksan ang IFC model: ','zh-CN':'无法打开 IFC 模型：'}
    });
    try{i18nApply();}catch(_){}
  })();
  /* ================= HẾT MÔ HÌNH IFC 3D ================= */
  /* v2.90: bản dịch cho phần mở tệp nặng */
  Object.assign(I18N,{
    'Chế độ xem nhẹ':{en:'Lite view',id:'Tampilan ringan',ko:'가벼운 보기',ja:'軽量表示',fil:'Lite view','zh-CN':'轻量查看'},
    'Tắt':{en:'Turn off',id:'Matikan',ko:'끄기',ja:'オフ',fil:'I-off','zh-CN':'关闭'},
    'Ẩn':{en:'Hide',id:'Sembunyikan',ko:'숨기기',ja:'隠す',fil:'Itago','zh-CN':'隐藏'},
    'Đang bật vì:':{en:'On because: ',id:'Aktif karena: ',ko:'켜진 이유: ',ja:'有効の理由: ',fil:'Naka-on dahil: ','zh-CN':'已开启，原因：'},
    'lần trước tệp này làm app dừng':{en:'this file stopped the app last time',id:'file ini menghentikan aplikasi sebelumnya',ko:'지난번 이 파일이 앱을 멈추게 함',ja:'前回このファイルでアプリが停止',fil:'huminto ang app sa file na ito noong huli','zh-CN':'上次此文件导致应用停止'},
    'tệp dung lượng lớn':{en:'large file',id:'file besar',ko:'대용량 파일',ja:'大容量ファイル',fil:'malaking file','zh-CN':'大文件'},
    'tài liệu rất nhiều trang':{en:'very many pages',id:'halaman sangat banyak',ko:'페이지가 매우 많음',ja:'ページ数が非常に多い',fil:'napakaraming pahina','zh-CN':'页数非常多'},
    'Mở lại tệp ở chế độ thường? Nếu máy thiếu bộ nhớ, app có thể bị dừng như lần trước.':{en:'Reopen the file in normal mode? If the device runs low on memory, the app may stop again.',id:'Buka ulang file dalam mode normal? Jika memori perangkat kurang, aplikasi bisa berhenti lagi.',ko:'일반 모드로 다시 열까요? 메모리가 부족하면 앱이 다시 멈출 수 있습니다.',ja:'通常モードで開き直しますか？メモリ不足だと再びアプリが停止する可能性があります。',fil:'Buksan muli sa normal na mode? Kapag kulang ang memory, maaaring huminto muli ang app.','zh-CN':'以普通模式重新打开文件？如果设备内存不足，应用可能再次停止。'},
    'Lần trước EasyPDF bị dừng khi đang mở tệp này (thường do thiếu bộ nhớ). Lần mở tới sẽ dùng chế độ xem nhẹ:':{en:'Last time EasyPDF stopped while opening this file (usually low memory). Next time it opens in lite view: ',id:'Sebelumnya EasyPDF berhenti saat membuka file ini (biasanya memori kurang). Berikutnya dibuka dalam tampilan ringan: ',ko:'지난번 이 파일을 여는 중 EasyPDF가 멈췄습니다(대개 메모리 부족). 다음에는 가벼운 보기로 엽니다: ',ja:'前回このファイルを開く途中でEasyPDFが停止しました（主にメモリ不足）。次回は軽量表示で開きます: ',fil:'Huminto ang EasyPDF habang binubuksan ang file na ito (karaniwang kulang ang memory). Sa susunod, bubuksan sa lite view: ','zh-CN':'上次打开此文件时 EasyPDF 停止（通常因内存不足）。下次将以轻量模式打开：'},
    'Đang mở ở chế độ xem nhẹ vì lần trước tệp này làm EasyPDF dừng. Ảnh quét quá lớn có thể không hiển thị.':{en:'Opened in lite view because this file stopped EasyPDF last time. Very large scanned images may not be shown.',id:'Dibuka dalam tampilan ringan karena file ini menghentikan EasyPDF sebelumnya. Gambar pindaian yang sangat besar mungkin tidak tampil.',ko:'지난번 이 파일로 EasyPDF가 멈춰 가벼운 보기로 열었습니다. 매우 큰 스캔 이미지는 표시되지 않을 수 있습니다.',ja:'前回このファイルでEasyPDFが停止したため軽量表示で開きました。非常に大きなスキャン画像は表示されない場合があります。',fil:'Binuksan sa lite view dahil huminto ang EasyPDF sa file na ito noong huli. Maaaring hindi lumabas ang napakalaking scan.','zh-CN':'由于上次此文件导致 EasyPDF 停止，已以轻量模式打开。过大的扫描图像可能不显示。'},
    'Không đọc được tệp theo từng phần, và tệp quá lớn để nạp toàn bộ vào bộ nhớ của máy này.':{en:'The file could not be read in parts, and it is too large to load entirely into this device\'s memory.',id:'File tidak dapat dibaca per bagian dan terlalu besar untuk dimuat seluruhnya ke memori perangkat ini.',ko:'파일을 부분적으로 읽을 수 없고, 이 기기 메모리에 전체를 올리기에는 너무 큽니다.',ja:'ファイルを分割して読めず、この端末のメモリに全体を読み込むには大きすぎます。',fil:'Hindi mabasa nang paisa-isang bahagi ang file, at masyadong malaki para i-load nang buo sa memory ng device.','zh-CN':'无法分段读取该文件，且文件太大，无法完整载入本设备内存。'},
    'Không đọc được một phần tệp gốc (tệp có thể đã bị xoá, di chuyển hoặc mất quyền đọc). Hãy mở lại tệp.':{en:'Part of the original file could not be read (it may have been deleted, moved, or access was lost). Please reopen the file.',id:'Sebagian file asli tidak dapat dibaca (mungkin dihapus, dipindah, atau akses hilang). Buka ulang file.',ko:'원본 파일 일부를 읽을 수 없습니다(삭제·이동되었거나 권한이 사라졌을 수 있음). 파일을 다시 여세요.',ja:'元ファイルの一部を読めません（削除・移動、またはアクセス権の喪失）。ファイルを開き直してください。',fil:'Hindi mabasa ang bahagi ng orihinal na file (maaaring nabura, nailipat, o nawala ang access). Buksan muli ang file.','zh-CN':'无法读取原文件的一部分（可能已删除、移动或失去访问权限）。请重新打开文件。'}
  });
  /* v2.91: bản dịch cho lịch sử xem */
  Object.assign(I18N,{
    'Gần đây':{en:'Recent',id:'Terbaru',ko:'최근',ja:'最近',fil:'Kamakailan','zh-CN':'最近'},
    'Lịch sử xem đang tắt':{en:'Viewing history is off',id:'Riwayat dimatikan',ko:'열람 기록이 꺼져 있음',ja:'閲覧履歴はオフです',fil:'Naka-off ang history','zh-CN':'浏览历史已关闭'},
    'Bật':{en:'Turn on',id:'Aktifkan',ko:'켜기',ja:'オン',fil:'I-on','zh-CN':'开启'},
    'Xóa tất cả':{en:'Clear all',id:'Hapus semua',ko:'모두 삭제',ja:'すべて削除',fil:'Burahin lahat','zh-CN':'全部清除'},
    'Xóa khỏi lịch sử':{en:'Remove from history',id:'Hapus dari riwayat',ko:'기록에서 삭제',ja:'履歴から削除',fil:'Alisin sa history','zh-CN':'从历史中移除'},
    'Xem thêm':{en:'Show more',id:'Lihat lainnya',ko:'더 보기',ja:'もっと見る',fil:'Magpakita pa','zh-CN':'查看更多'},
    'Thu gọn':{en:'Show less',id:'Ciutkan',ko:'접기',ja:'閉じる',fil:'Paliitin','zh-CN':'收起'},
    'Vừa xong':{en:'Just now',id:'Baru saja',ko:'방금',ja:'たった今',fil:'Kani-kanina lang','zh-CN':'刚刚'},
    '# phút trước':{en:'# min ago',id:'# mnt lalu',ko:'#분 전',ja:'#分前',fil:'# min ang nakalipas','zh-CN':'#分钟前'},
    '# giờ trước':{en:'# h ago',id:'# jam lalu',ko:'#시간 전',ja:'#時間前',fil:'# oras ang nakalipas','zh-CN':'#小时前'},
    '# ngày trước':{en:'# d ago',id:'# hari lalu',ko:'#일 전',ja:'#日前',fil:'# araw ang nakalipas','zh-CN':'#天前'},
    'Tiếp tục từ trang':{en:'Resumed at page',id:'Dilanjutkan dari halaman',ko:'이어서 보기: 페이지',ja:'続きから: ページ',fil:'Ipinagpatuloy sa pahina','zh-CN':'继续阅读：第'},
    'Về trang 1':{en:'Go to page 1',id:'Ke halaman 1',ko:'1페이지로',ja:'1ページへ',fil:'Pumunta sa pahina 1','zh-CN':'回到第 1 页'},
    'Xóa toàn bộ lịch sử xem? Tệp gốc không bị ảnh hưởng.':{en:'Clear the whole viewing history? Original files are not affected.',id:'Hapus seluruh riwayat? File asli tidak terpengaruh.',ko:'열람 기록을 모두 삭제할까요? 원본 파일은 영향이 없습니다.',ja:'閲覧履歴をすべて削除しますか？元のファイルには影響しません。',fil:'Burahin ang buong history? Hindi apektado ang orihinal na file.','zh-CN':'清除全部浏览历史？原文件不受影响。'},
    'Tắt lịch sử xem? Danh sách hiện có sẽ được xóa.':{en:'Turn off viewing history? The current list will be cleared.',id:'Matikan riwayat? Daftar saat ini akan dihapus.',ko:'열람 기록을 끌까요? 현재 목록이 삭제됩니다.',ja:'閲覧履歴をオフにしますか？現在の一覧は削除されます。',fil:'I-off ang history? Mabubura ang kasalukuyang listahan.','zh-CN':'关闭浏览历史？当前列表将被清除。'},
    'Chọn lại tệp “':{en:'Pick the file again: “',id:'Pilih ulang file: “',ko:'파일을 다시 선택: “',ja:'もう一度選択: “',fil:'Piliin muli ang file: “','zh-CN':'请重新选择文件：“'},
    '” — EasyPDF sẽ tiếp tục từ chỗ bạn đã xem.':{en:'” — EasyPDF will resume where you stopped.',id:'” — EasyPDF akan melanjutkan dari terakhir dilihat.',ko:'” — EasyPDF가 보던 곳부터 이어서 엽니다.',ja:'” — 前回の続きから開きます。',fil:'” — magpapatuloy ang EasyPDF kung saan ka huminto.','zh-CN':'” — EasyPDF 将从上次位置继续。'}
  });
  easyRcInit();   /* v2.91: nạp lịch sử và vẽ danh sách ở màn hình chính */
  /* ================= v2.93: MÃ QR — tạo · đọc · in nhãn cấu kiện =================
     - Tạo: văn bản/link hoặc mẫu "Cấu kiện" → PNG / SVG / chia sẻ / CHÈN THẲNG vào trang PDF đang xem (dùng ảnh chèn có sẵn: kéo, đổi cỡ, lưu như ảnh).
     - Đọc: từ một trang PDF, cả tài liệu, hoặc ảnh trong máy. Không cần camera. "Quét kỹ" cắt bản vẽ khổ lớn thành nhiều mảnh kết xuất độ nét cao.
       KHÔNG tự mở liên kết: luôn hiện nội dung, hỏi lại trước khi mở.
     - In nhãn: danh sách mã (dán hoặc nhập từ Excel/CSV) → PDF lưới nhãn A4 (QR + mã + mô tả). Mỗi tờ là ảnh 200/300 dpi; ô QR căn đúng pixel nên in ra sắc nét.
     Thư viện nạp lười từ tệp riêng (như Word/Excel): qrcode.js (MIT, tạo) và jsqr.js (Apache-2.0, đọc). Chạy hoàn toàn ngoại tuyến. */
  (function(){
    'use strict';
    const $q=id=>document.getElementById(id);
    const t=s=>T(s);
    const fmt=(s,o)=>t(s).replace(/\{(\w+)\}/g,(m,k)=>o[k]!==undefined?o[k]:m);
    const yieldUi=()=>new Promise(r=>setTimeout(r,0));
    const MAX_LABELS=2000;

    /* ---------- Bản dịch (vi → en, id, ko, ja, fil, zh-CN) ---------- */
    const QI=[
      ['Mã QR','QR code','Kode QR','QR 코드','QRコード','QR code','二维码'],
      ['Tạo','Create','Buat','만들기','作成','Gumawa','生成'],
      ['Đọc','Scan','Baca','읽기','読み取り','Basahin','读取'],
      ['In nhãn','Print labels','Cetak label','라벨 인쇄','ラベル印刷','I-print ang label','打印标签'],
      ['Văn bản / link','Text / link','Teks / tautan','텍스트 / 링크','テキスト / リンク','Teksto / link','文本 / 链接'],
      ['Cấu kiện','Member','Komponen','부재','部材','Bahagi','构件'],
      ['Nhập văn bản hoặc đường link…','Enter text or a link…','Masukkan teks atau tautan…','텍스트나 링크를 입력하세요…','テキストまたはリンクを入力…','Maglagay ng teksto o link…','输入文本或链接…'],
      ['Mã cấu kiện','Member ID','Kode komponen','부재 코드','部材コード','Code ng bahagi','构件编号'],
      ['Dự án','Project','Proyek','프로젝트','プロジェクト','Proyekto','项目'],
      ['Ghi chú','Note','Catatan','메모','メモ','Tala','备注'],
      ['Mức chịu hỏng','Error correction','Koreksi kesalahan','오류 정정','誤り訂正','Pagwawasto ng error','纠错级别'],
      ['Q/H: mã to hơn nhưng bền hơn khi in lên bản vẽ hoặc bị bẩn, xước.','Q/H: larger code but more robust when printed on drawings or when dirty or scratched.','Q/H: kode lebih besar tetapi lebih tahan saat dicetak pada gambar atau kotor/tergores.','Q/H: 코드는 커지지만 도면 인쇄나 오염·긁힘에 더 강합니다.','Q/H: コードは大きくなりますが、図面への印刷や汚れ・傷に強くなります。','Q/H: mas malaki ang code pero mas matibay kapag naka-print sa drawing o marumi/gasgas.','Q/H：码更大，但打印在图纸上或有污渍、划痕时更可靠。'],
      ['Kích thước (mm)','Size (mm)','Ukuran (mm)','크기 (mm)','サイズ (mm)','Laki (mm)','尺寸 (mm)'],
      ['Lưu PNG','Save PNG','Simpan PNG','PNG 저장','PNG保存','I-save ang PNG','保存 PNG'],
      ['Lưu SVG','Save SVG','Simpan SVG','SVG 저장','SVG保存','I-save ang SVG','保存 SVG'],
      ['Chia sẻ','Share','Bagikan','공유','共有','Ibahagi','分享'],
      ['Chèn vào PDF','Insert into PDF','Sisipkan ke PDF','PDF에 삽입','PDFに挿入','Ilagay sa PDF','插入 PDF'],
      ['Sao chép nội dung','Copy content','Salin isi','내용 복사','内容をコピー','Kopyahin ang nilalaman','复制内容'],
      ['Mở một PDF để chèn mã vào trang.','Open a PDF to insert the code into a page.','Buka PDF untuk menyisipkan kode ke halaman.','코드를 페이지에 삽입하려면 PDF를 여세요.','コードをページに挿入するにはPDFを開いてください。','Magbukas ng PDF para ilagay ang code sa pahina.','请先打开 PDF，再把二维码插入页面。'],
      ['Nội dung quá dài cho mã QR (tối đa khoảng {n} byte ở mức này).','Content is too long for a QR code (about {n} bytes max at this level).','Isi terlalu panjang untuk kode QR (maks. sekitar {n} byte pada tingkat ini).','QR 코드에 넣기에는 내용이 너무 깁니다(이 수준에서 최대 약 {n}바이트).','QRコードには長すぎます（このレベルでは最大約{n}バイト）。','Masyadong mahaba para sa QR code (humigit-kumulang {n} byte ang max sa antas na ito).','内容太长，无法生成二维码（此级别最多约 {n} 字节）。'],
      ['Phiên bản {v} · {n}×{n} ô','Version {v} · {n}×{n} modules','Versi {v} · {n}×{n} modul','버전 {v} · {n}×{n} 모듈','バージョン {v} · {n}×{n} モジュール','Bersyon {v} · {n}×{n} module','版本 {v} · {n}×{n} 模块'],
      ['Đã chèn mã QR vào trang — kéo để di chuyển, kéo ô vuông để đổi cỡ.','QR code inserted into the page — drag to move, drag the squares to resize.','Kode QR disisipkan ke halaman — seret untuk memindah, seret kotak untuk mengubah ukuran.','QR 코드를 페이지에 삽입했습니다. 끌어서 이동하고 사각형을 끌어 크기를 조절하세요.','QRコードをページに挿入しました。ドラッグで移動、四角をドラッグでサイズ変更。','Nailagay ang QR code sa pahina — i-drag para ilipat, i-drag ang mga parisukat para baguhin ang laki.','已将二维码插入页面——拖动可移动，拖动方块可调整大小。'],
      ['Trang','Page','Halaman','페이지','ページ','Pahina','页面'],
      ['Đọc trang này','Scan this page','Baca halaman ini','이 페이지 읽기','このページを読む','Basahin ang pahinang ito','读取本页'],
      ['Đọc cả tài liệu','Scan all pages','Baca semua halaman','전체 문서 읽기','全ページを読む','Basahin ang lahat ng pahina','读取全部页面'],
      ['Chọn ảnh…','Choose image…','Pilih gambar…','이미지 선택…','画像を選択…','Pumili ng larawan…','选择图片…'],
      ['Quét kỹ (bản vẽ khổ lớn, chậm hơn)','Deep scan (large drawings, slower)','Pindai mendalam (gambar besar, lebih lambat)','정밀 스캔(대형 도면, 느림)','詳細スキャン（大判図面、低速）','Malalim na pag-scan (malalaking drawing, mas mabagal)','精细扫描（大幅图纸，较慢）'],
      ['Đang đọc trang {a}/{b}…','Scanning page {a}/{b}…','Membaca halaman {a}/{b}…','{a}/{b} 페이지 읽는 중…','{a}/{b} ページを読み取り中…','Binabasa ang pahina {a}/{b}…','正在读取第 {a}/{b} 页…'],
      ['Đang đọc ảnh…','Reading image…','Membaca gambar…','이미지 읽는 중…','画像を読み取り中…','Binabasa ang larawan…','正在读取图片…'],
      ['Đang quét kỹ trang {a}/{b} — mảnh {c}/{d}…','Deep-scanning page {a}/{b} — tile {c}/{d}…','Pemindaian mendalam halaman {a}/{b} — kotak {c}/{d}…','{a}/{b} 페이지 정밀 스캔 — 조각 {c}/{d}…','{a}/{b} ページを詳細スキャン中 — タイル {c}/{d}…','Malalim na pag-scan sa pahina {a}/{b} — tile {c}/{d}…','正在精细扫描第 {a}/{b} 页——分块 {c}/{d}…'],
      ['Không tìm thấy mã QR. Thử bật “Quét kỹ” hoặc dùng ảnh gần và rõ hơn.','No QR code found. Try “Deep scan” or use a closer, clearer image.','Kode QR tidak ditemukan. Coba “Pindai mendalam” atau gunakan gambar yang lebih dekat dan jelas.','QR 코드를 찾지 못했습니다. “정밀 스캔”을 켜거나 더 가깝고 선명한 이미지를 사용하세요.','QRコードが見つかりません。「詳細スキャン」を試すか、より近く鮮明な画像を使ってください。','Walang nakitang QR code. Subukan ang “Malalim na pag-scan” o gumamit ng mas malapit at malinaw na larawan.','未找到二维码。请尝试“精细扫描”，或使用更近、更清晰的图片。'],
      ['Tìm thấy {n} mã QR.','Found {n} QR code(s).','Ditemukan {n} kode QR.','QR 코드 {n}개를 찾았습니다.','QRコードを{n}個見つけました。','Nakakita ng {n} QR code.','找到 {n} 个二维码。'],
      ['Đã dừng.','Stopped.','Dihentikan.','중지되었습니다.','停止しました。','Itinigil.','已停止。'],
      ['Dừng','Stop','Berhenti','중지','停止','Ihinto','停止'],
      ['Sao chép','Copy','Salin','복사','コピー','Kopyahin','复制'],
      ['Đã sao chép.','Copied.','Disalin.','복사했습니다.','コピーしました。','Nakopya.','已复制。'],
      ['Mở liên kết','Open link','Buka tautan','링크 열기','リンクを開く','Buksan ang link','打开链接'],
      ['Mở liên kết này?','Open this link?','Buka tautan ini?','이 링크를 열까요?','このリンクを開きますか？','Buksan ang link na ito?','打开此链接？'],
      ['+ Nhãn','+ Label','+ Label','+ 라벨','+ ラベル','+ Label','+ 标签'],
      ['Đã thêm vào danh sách in nhãn.','Added to the label list.','Ditambahkan ke daftar label.','라벨 목록에 추가했습니다.','ラベル一覧に追加しました。','Naidagdag sa listahan ng label.','已添加到标签列表。'],
      ['Mỗi dòng một nhãn. Thêm mô tả sau dấu | (hoặc Tab): MÃ | mô tả','One label per line. Add a description after | (or Tab): CODE | description','Satu label per baris. Tambahkan deskripsi setelah | (atau Tab): KODE | deskripsi','한 줄에 라벨 하나. | (또는 Tab) 뒤에 설명 추가: 코드 | 설명','1行に1ラベル。| (またはTab) の後に説明を追加: コード | 説明','Isang label bawat linya. Magdagdag ng paglalarawan pagkatapos ng | (o Tab): CODE | paglalarawan','每行一个标签。在 |（或 Tab）后添加说明：编号 | 说明'],
      ['Nhập từ Excel / CSV…','Import from Excel / CSV…','Impor dari Excel / CSV…','Excel / CSV에서 가져오기…','Excel / CSV から取り込み…','Mag-import mula sa Excel / CSV…','从 Excel / CSV 导入…'],
      ['Cột mã','Code column','Kolom kode','코드 열','コード列','Column ng code','编号列'],
      ['Cột mô tả','Description column','Kolom deskripsi','설명 열','説明列','Column ng paglalarawan','说明列'],
      ['(không có)','(none)','(tidak ada)','(없음)','(なし)','(wala)','(无)'],
      ['Dòng đầu là tiêu đề','First row is a header','Baris pertama adalah header','첫 행은 제목','1行目は見出し','Header ang unang row','首行为标题'],
      ['Áp dụng','Apply','Terapkan','적용','適用','Ilapat','应用'],
      ['Đã nhập {n} dòng.','Imported {n} rows.','Diimpor {n} baris.','{n}행을 가져왔습니다.','{n}行を取り込みました。','Na-import ang {n} row.','已导入 {n} 行。'],
      ['Không đọc được file Excel/CSV này.','Could not read this Excel/CSV file.','Tidak dapat membaca file Excel/CSV ini.','이 Excel/CSV 파일을 읽을 수 없습니다.','このExcel/CSVファイルを読み取れません。','Hindi mabasa ang Excel/CSV file na ito.','无法读取此 Excel/CSV 文件。'],
      ['Tiêu đề nhãn','Label heading','Judul label','라벨 제목','ラベル見出し','Pamagat ng label','标签标题'],
      ['VD: DDC · GBIA','e.g. DDC · GBIA','mis. DDC · GBIA','예: DDC · GBIA','例: DDC · GBIA','hal. DDC · GBIA','例如：DDC · GBIA'],
      ['Tiền tố nội dung QR','QR content prefix','Awalan isi QR','QR 내용 접두어','QR内容の接頭辞','Prefix ng nilalaman ng QR','二维码内容前缀'],
      ['Nội dung QR','QR content','Isi QR','QR 내용','QR内容','Nilalaman ng QR','二维码内容'],
      ['Chỉ mã','Code only','Kode saja','코드만','コードのみ','Code lang','仅编号'],
      ['Mã + mô tả','Code + description','Kode + deskripsi','코드 + 설명','コード + 説明','Code + paglalarawan','编号 + 说明'],
      ['Giấy','Paper','Kertas','용지','用紙','Papel','纸张'],
      ['A4 dọc','A4 portrait','A4 potret','A4 세로','A4 縦','A4 portrait','A4 纵向'],
      ['A4 ngang','A4 landscape','A4 lanskap','A4 가로','A4 横','A4 landscape','A4 横向'],
      ['Cỡ nhãn','Label size','Ukuran label','라벨 크기','ラベルサイズ','Laki ng label','标签尺寸'],
      ['Tuỳ chọn','Custom','Kustom','사용자 지정','カスタム','Custom','自定义'],
      ['Rộng (mm)','Width (mm)','Lebar (mm)','너비 (mm)','幅 (mm)','Lapad (mm)','宽 (mm)'],
      ['Cao (mm)','Height (mm)','Tinggi (mm)','높이 (mm)','高さ (mm)','Taas (mm)','高 (mm)'],
      ['Số bản mỗi nhãn','Copies per label','Salinan per label','라벨당 매수','ラベルごとの枚数','Kopya bawat label','每个标签份数'],
      ['Chất lượng in','Print quality','Kualitas cetak','인쇄 품질','印刷品質','Kalidad ng pag-print','打印质量'],
      ['300 dpi (khuyến nghị)','300 dpi (recommended)','300 dpi (disarankan)','300 dpi (권장)','300 dpi（推奨）','300 dpi (inirerekomenda)','300 dpi（推荐）'],
      ['200 dpi (nhẹ)','200 dpi (light)','200 dpi (ringan)','200 dpi (가벼움)','200 dpi（軽量）','200 dpi (magaan)','200 dpi（较轻）'],
      ['Viền nhãn','Label border','Garis tepi label','라벨 테두리','ラベルの枠線','Border ng label','标签边框'],
      ['{n} nhãn · {c} nhãn/tờ · {p} tờ','{n} labels · {c} per sheet · {p} sheet(s)','{n} label · {c} per lembar · {p} lembar','라벨 {n}개 · 장당 {c}개 · {p}장','{n}ラベル · 1枚{c}個 · {p}枚','{n} label · {c} bawat sheet · {p} sheet','{n} 个标签 · 每张 {c} 个 · 共 {p} 张'],
      ['Cỡ nhãn không vừa trang giấy.','The label size does not fit on the paper.','Ukuran label tidak muat pada kertas.','라벨 크기가 용지에 맞지 않습니다.','ラベルサイズが用紙に収まりません。','Hindi kasya ang laki ng label sa papel.','标签尺寸超出纸张范围。'],
      ['Chưa có nhãn nào — nhập danh sách mã ở trên.','No labels yet — enter the list of codes above.','Belum ada label — masukkan daftar kode di atas.','아직 라벨이 없습니다. 위에 코드 목록을 입력하세요.','ラベルがありません。上にコード一覧を入力してください。','Wala pang label — ilagay ang listahan ng code sa itaas.','还没有标签——请在上方输入编号列表。'],
      ['Tối đa {n} nhãn mỗi lần.','At most {n} labels at a time.','Maksimal {n} label sekali jalan.','한 번에 최대 {n}개 라벨.','一度に最大{n}ラベルまで。','Hanggang {n} label bawat beses.','每次最多 {n} 个标签。'],
      ['Xem trước tờ 1','Preview of sheet 1','Pratinjau lembar 1','1번 장 미리보기','1枚目のプレビュー','Preview ng sheet 1','第 1 张预览'],
      ['Tạo PDF nhãn','Create label PDF','Buat PDF label','라벨 PDF 만들기','ラベルPDFを作成','Gumawa ng label PDF','生成标签 PDF'],
      ['Xem trong EasyPDF','View in EasyPDF','Lihat di EasyPDF','EasyPDF에서 보기','EasyPDFで表示','Tingnan sa EasyPDF','在 EasyPDF 中查看'],
      ['Chia sẻ PDF','Share PDF','Bagikan PDF','PDF 공유','PDFを共有','Ibahagi ang PDF','分享 PDF'],
      ['Đang tạo tờ {a}/{b}…','Creating sheet {a}/{b}…','Membuat lembar {a}/{b}…','{a}/{b}장 생성 중…','{a}/{b} 枚目を作成中…','Ginagawa ang sheet {a}/{b}…','正在生成第 {a}/{b} 张…'],
      ['Đã tạo PDF nhãn ({n} nhãn, {p} tờ).','Label PDF created ({n} labels, {p} sheet(s)).','PDF label dibuat ({n} label, {p} lembar).','라벨 PDF 생성 완료(라벨 {n}개, {p}장).','ラベルPDFを作成しました（{n}ラベル、{p}枚）。','Nagawa ang label PDF ({n} label, {p} sheet).','已生成标签 PDF（{n} 个标签，{p} 张）。'],
      ['Không đọc được ảnh này.','Could not read this image.','Tidak dapat membaca gambar ini.','이 이미지를 읽을 수 없습니다.','この画像を読み取れません。','Hindi mabasa ang larawang ito.','无法读取此图片。'],
      ['Thiếu thư viện QR ngoại tuyến: ','Missing offline QR library: ','Pustaka QR offline tidak ada: ','오프라인 QR 라이브러리가 없습니다: ','オフラインQRライブラリがありません: ','Kulang ang offline na QR library: ','缺少离线二维码库：'],
      ['Không tải được thư viện QR ','Could not load the QR library ','Tidak dapat memuat pustaka QR ','QR 라이브러리를 불러올 수 없습니다: ','QRライブラリを読み込めません: ','Hindi ma-load ang QR library ','无法加载二维码库 '],
      ['Tạo · đọc · in nhãn cấu kiện','Create · scan · print member labels','Buat · baca · cetak label komponen','만들기 · 읽기 · 부재 라벨 인쇄','作成 · 読み取り · 部材ラベル印刷','Gumawa · magbasa · mag-print ng label ng bahagi','生成 · 读取 · 打印构件标签'],
      ['Kiểu dáng & logo','Style & logo','Gaya & logo','스타일 및 로고','スタイルとロゴ','Istilo at logo','样式与徽标'],
      ['Mẫu nhanh','Quick styles','Gaya cepat','빠른 스타일','クイックスタイル','Mabilis na istilo','快速样式'],
      ['Dạng ô','Module shape','Bentuk modul','모듈 모양','モジュールの形','Hugis ng module','模块形状'],
      ['Dạng mắt định vị','Eye shape','Bentuk mata penanda','위치 감지 패턴 모양','ファインダーパターンの形','Hugis ng eye','定位点形状'],
      ['Màu mã','Code colour','Warna kode','코드 색상','コードの色','Kulay ng code','码颜色'],
      ['Màu nền','Background','Latar belakang','배경색','背景色','Background','背景色'],
      ['Nền trong suốt','Transparent background','Latar transparan','투명 배경','透明な背景','Transparent na background','透明背景'],
      ['Chuyển màu','Gradient','Gradasi','그라데이션','グラデーション','Gradient','渐变'],
      ['Màu thứ hai','Second colour','Warna kedua','두 번째 색','2番目の色','Pangalawang kulay','第二种颜色'],
      ['Hướng','Direction','Arah','방향','方向','Direksyon','方向'],
      ['Màu mắt định vị riêng','Separate eye colour','Warna mata terpisah','위치 패턴 별도 색','ファインダーを別の色に','Hiwalay na kulay ng eye','定位点单独配色'],
      ['Màu mắt','Eye colour','Warna mata','패턴 색상','ファインダーの色','Kulay ng eye','定位点颜色'],
      ['Logo ở giữa','Centre logo','Logo di tengah','중앙 로고','中央のロゴ','Logo sa gitna','中心徽标'],
      ['Chọn ảnh logo…','Choose logo image…','Pilih gambar logo…','로고 이미지 선택…','ロゴ画像を選択…','Pumili ng logo…','选择徽标图片…'],
      ['Xóa logo','Remove logo','Hapus logo','로고 삭제','ロゴを削除','Alisin ang logo','移除徽标'],
      ['Hoặc chữ làm logo','Or text as logo','Atau teks sebagai logo','또는 텍스트 로고','または文字ロゴ','O teksto bilang logo','或用文字作徽标'],
      ['Cỡ logo','Logo size','Ukuran logo','로고 크기','ロゴのサイズ','Laki ng logo','徽标大小'],
      ['Nền sau logo','Logo backing','Alas logo','로고 배경판','ロゴの下地','Backing ng logo','徽标底板'],
      ['Khung','Frame','Bingkai','프레임','フレーム','Frame','边框'],
      ['Không khung','No frame','Tanpa bingkai','프레임 없음','フレームなし','Walang frame','无边框'],
      ['Viền bo góc','Rounded border','Garis tepi bulat','둥근 테두리','角丸の枠','Bilugang border','圆角边框'],
      ['Viền + dòng chữ','Border + caption','Garis tepi + teks','테두리 + 문구','枠 + キャプション','Border + caption','边框 + 文字'],
      ['Dòng chữ dưới mã','Caption under code','Teks di bawah kode','코드 아래 문구','コード下の文字','Caption sa ilalim','码下文字'],
      ['Bo góc','Rounded','Bulat','둥글게','角丸','Bilugan','圆角'],
      ['Tròn','Circle','Lingkaran','원형','円','Bilog','圆形'],
      ['Vuông','Square','Persegi','사각형','四角','Parisukat','方形'],
      ['Không','None','Tidak ada','없음','なし','Wala','无'],
      ['Cổ điển','Classic','Klasik','클래식','クラシック','Klasiko','经典'],
      ['Xanh đậm','Deep blue','Biru tua','진한 파랑','ディープブルー','Madilim na asul','深蓝'],
      ['Chấm tím','Violet dots','Titik ungu','보라 점','紫のドット','Lilang tuldok','紫色圆点'],
      ['Cam thanh dọc','Orange bars','Batang oranye','주황 막대','オレンジの縦棒','Orange na bar','橙色竖条'],
      ['Rừng xanh','Forest green','Hijau hutan','숲 초록','フォレストグリーン','Berdeng gubat','森林绿'],
      ['Đen trên vàng','Black on yellow','Hitam di atas kuning','노랑 위 검정','黄色に黒','Itim sa dilaw','黄底黑码'],
      ['Vuông tách','Spaced squares','Persegi berjarak','띄운 사각형','間隔つき四角','May pagitang parisukat','分离方块'],
      ['Chấm tròn','Round dots','Titik bulat','둥근 점','丸ドット','Bilog na tuldok','圆点'],
      ['Kim cương','Diamonds','Berlian','다이아몬드','ひし形','Diamante','菱形'],
      ['Thanh dọc','Vertical bars','Batang vertikal','세로 막대','縦棒','Patayong bar','竖条'],
      ['Thanh ngang','Horizontal bars','Batang horizontal','가로 막대','横棒','Pahalang na bar','横条'],
      ['Lá','Leaf','Daun','잎','リーフ','Dahon','叶形'],
      ['✓ Quét được','✓ Scans OK','✓ Dapat dipindai','✓ 스캔 가능','✓ 読み取りOK','✓ Nababasa','✓ 可扫描'],
      ['⚠ Khó quét — thử tăng độ tương phản, giảm cỡ logo hoặc đổi dạng ô.','⚠ Hard to scan — try more contrast, a smaller logo or another module shape.','⚠ Sulit dipindai — coba kontras lebih tinggi, logo lebih kecil atau bentuk modul lain.','⚠ 스캔이 어렵습니다 — 대비를 높이거나 로고를 줄이거나 모양을 바꾸세요.','⚠ 読み取りにくい — コントラストを上げる、ロゴを小さくする、形を変えてください。','⚠ Mahirap i-scan — dagdagan ang contrast, paliitin ang logo o palitan ang hugis.','⚠ 不易扫描——请提高对比度、缩小徽标或更换形状。'],
      ['Độ tương phản thấp giữa màu mã và màu nền — dễ không quét được.','Low contrast between code and background — it may not scan.','Kontras rendah antara kode dan latar — mungkin tidak terbaca.','코드와 배경의 대비가 낮아 스캔되지 않을 수 있습니다.','コードと背景のコントラストが低く、読み取れない可能性があります。','Mababa ang contrast ng code at background — maaaring hindi ma-scan.','码与背景对比度过低——可能无法扫描。'],
      ['Mã sáng trên nền tối: một số máy quét không đọc được. Nên dùng mã tối trên nền sáng.','Light code on dark: some scanners cannot read it. Prefer dark code on a light background.','Kode terang di latar gelap: sebagian pemindai tidak dapat membacanya. Gunakan kode gelap di latar terang.','어두운 배경의 밝은 코드는 일부 스캐너가 읽지 못합니다. 밝은 배경의 어두운 코드를 권장합니다.','暗い背景に明るいコード: 読み取れない端末があります。明るい背景に暗いコードを推奨。','Maliwanag na code sa madilim: may mga scanner na hindi makabasa. Mas mainam ang madilim na code sa maliwanag.','深色背景上的浅色码：部分扫描器无法识别。建议浅底深码。'],
      ['Đã tự dùng mức sửa lỗi H để chừa chỗ cho logo.','Error correction H is used automatically to leave room for the logo.','Koreksi kesalahan H digunakan otomatis untuk memberi ruang bagi logo.','로고 공간을 위해 오류 정정 H를 자동으로 사용합니다.','ロゴの場所を確保するため誤り訂正Hを自動で使用しています。','Awtomatikong gamit ang error correction H para magkasya ang logo.','已自动使用 H 级纠错，为徽标留出空间。'],
      ['Trình xem IFC cần chạy qua máy chủ web nên không mở được khi bạn mở trực tiếp index.html từ ổ đĩa (file://).\n\nCách 1: chạy MO-BANG-WEB.bat (có trong gói web).\nCách 2: đưa cả thư mục lên GitHub Pages.\nCách 3: dùng ứng dụng Android.','The IFC viewer needs a web server, so it cannot open when index.html is opened straight from disk (file://).\n\nOption 1: run MO-BANG-WEB.bat (in the web package).\nOption 2: upload the whole folder to GitHub Pages.\nOption 3: use the Android app.','Penampil IFC memerlukan server web sehingga tidak dapat dibuka saat index.html dibuka langsung dari disk (file://).\n\nCara 1: jalankan MO-BANG-WEB.bat.\nCara 2: unggah seluruh folder ke GitHub Pages.\nCara 3: gunakan aplikasi Android.','IFC 뷰어는 웹 서버가 필요하여 index.html을 디스크에서 직접 열면(file://) 실행되지 않습니다.\n\n방법 1: MO-BANG-WEB.bat 실행.\n방법 2: 폴더 전체를 GitHub Pages에 올리기.\n방법 3: Android 앱 사용.','IFCビューアはWebサーバーが必要なため、index.htmlをディスクから直接開く(file://)と動作しません。\n\n方法1: MO-BANG-WEB.bat を実行。\n方法2: フォルダ全体をGitHub Pagesに置く。\n方法3: Androidアプリを使う。','Kailangan ng web server ang IFC viewer kaya hindi ito bubukas kapag direktang binuksan ang index.html mula sa disk (file://).\n\nOpsyon 1: patakbuhin ang MO-BANG-WEB.bat.\nOpsyon 2: i-upload ang buong folder sa GitHub Pages.\nOpsyon 3: gamitin ang Android app.','IFC 查看器需要 Web 服务器，因此直接从磁盘打开 index.html（file://）时无法使用。\n\n方法 1：运行 MO-BANG-WEB.bat。\n方法 2：把整个文件夹上传到 GitHub Pages。\n方法 3：使用 Android 应用。'],
      ['Không tìm thấy thư mục ifc/ cạnh index.html. Hãy chép CẢ thư mục ifc (gồm index.html, app.js, libs) lên cùng chỗ với index.html.','The ifc/ folder was not found next to index.html. Copy the WHOLE ifc folder (index.html, app.js, libs) to the same place as index.html.','Folder ifc/ tidak ditemukan di samping index.html. Salin SELURUH folder ifc (index.html, app.js, libs) ke tempat yang sama dengan index.html.','index.html 옆에서 ifc/ 폴더를 찾을 수 없습니다. ifc 폴더 전체(index.html, app.js, libs)를 index.html과 같은 위치에 복사하세요.','index.htmlと同じ場所にifc/フォルダが見つかりません。ifcフォルダ全体(index.html、app.js、libs)を同じ場所にコピーしてください。','Hindi nakita ang ifc/ folder sa tabi ng index.html. Kopyahin ang BUONG ifc folder (index.html, app.js, libs) sa parehong lugar ng index.html.','在 index.html 旁边找不到 ifc/ 文件夹。请把整个 ifc 文件夹（index.html、app.js、libs）复制到与 index.html 相同的位置。'],
      ['Phát triển bởi','Developed by','Dikembangkan oleh','개발','開発','Binuo ng','开发者'],
      ['Mở trang web AnLAB Software Studio','Open the AnLAB Software Studio website','Buka situs web AnLAB Software Studio','AnLAB Software Studio 웹사이트 열기','AnLAB Software Studio のウェブサイトを開く','Buksan ang website ng AnLAB Software Studio','打开 AnLAB Software Studio 网站'],
      ['Hãy mở một PDF hoặc chọn ảnh.','Open a PDF or choose an image.','Buka PDF atau pilih gambar.','PDF를 열거나 이미지를 선택하세요.','PDFを開くか画像を選択してください。','Magbukas ng PDF o pumili ng larawan.','请先打开 PDF 或选择图片。'],
      ['Quét bằng camera','Scan with camera','Pindai dengan kamera','카메라로 스캔','カメラでスキャン','I-scan gamit ang camera','用相机扫描'],
      ['Đưa mã QR vào khung. Camera chỉ dùng để đọc mã ngay trên máy, không lưu ảnh và không gửi đi.','Point the camera at a QR code. The camera is used only to read codes on this device; no images are saved or sent.','Arahkan kamera ke kode QR. Kamera hanya dipakai membaca kode di perangkat ini; gambar tidak disimpan atau dikirim.','QR 코드를 프레임에 맞추세요. 카메라는 이 기기에서 코드를 읽는 데만 사용되며 이미지는 저장하거나 전송되지 않습니다.','QRコードを枠に合わせてください。カメラはこの端末でコードを読み取るためだけに使われ、画像は保存・送信されません。','Ituon ang camera sa QR code. Ginagamit lang ang camera para basahin ang code sa device na ito; walang larawang sine-save o ipinapadala.','请将二维码对准取景框。相机仅用于在本机读取二维码，不会保存或上传图像。'],
      ['Đang bật camera…','Starting camera…','Menyalakan kamera…','카메라 시작 중…','カメラを起動中…','Binubuksan ang camera…','正在启动相机…'],
      ['Chưa được cấp quyền camera. Hãy cho phép camera cho Easy PDF rồi thử lại.','Camera permission was not granted. Allow camera access for Easy PDF and try again.','Izin kamera belum diberikan. Izinkan akses kamera untuk Easy PDF lalu coba lagi.','카메라 권한이 허용되지 않았습니다. Easy PDF에 카메라를 허용한 후 다시 시도하세요.','カメラの権限が許可されていません。Easy PDFにカメラを許可してからもう一度お試しください。','Hindi pinayagan ang camera. Payagan ang Easy PDF na gumamit ng camera at subukan muli.','未授予相机权限。请允许 Easy PDF 使用相机后重试。'],
      ['Không tìm thấy camera trên thiết bị này.','No camera was found on this device.','Kamera tidak ditemukan di perangkat ini.','이 기기에서 카메라를 찾을 수 없습니다.','この端末にカメラが見つかりません。','Walang nakitang camera sa device na ito.','此设备上未找到相机。'],
      ['Không bật được camera (có thể đang được ứng dụng khác dùng).','Could not start the camera (it may be in use by another app).','Tidak dapat menyalakan kamera (mungkin sedang dipakai aplikasi lain).','카메라를 시작할 수 없습니다(다른 앱에서 사용 중일 수 있음).','カメラを起動できません（他のアプリが使用中の可能性があります）。','Hindi mabuksan ang camera (maaaring ginagamit ng ibang app).','无法启动相机（可能正被其他应用占用）。'],
      ['Thiết bị hoặc trình duyệt này không hỗ trợ quét bằng camera.','This device or browser does not support camera scanning.','Perangkat atau peramban ini tidak mendukung pemindaian dengan kamera.','이 기기 또는 브라우저는 카메라 스캔을 지원하지 않습니다.','この端末またはブラウザはカメラでのスキャンに対応していません。','Hindi sinusuportahan ng device o browser na ito ang pag-scan gamit ang camera.','此设备或浏览器不支持相机扫描。'],
      ['Đèn','Light','Lampu','조명','ライト','Ilaw','手电筒'],
      ['Camera','Camera','Kamera','카메라','カメラ','Camera','相机']
    ];
    (function(){
      const o={};QI.forEach(r=>{o[r[0]]={en:r[1],id:r[2],ko:r[3],ja:r[4],fil:r[5],'zh-CN':r[6]};});
      try{Object.assign(I18N,o);}catch(_){}
    })();

    /* ---------- Cấu hình ghi nhớ ---------- */
    const CFG_KEY='easy_qr_cfg_v1';
    const PRESETS=[['63.5x38.1','63,5 × 38,1 mm',63.5,38.1],['63.5x33.9','63,5 × 33,9 mm',63.5,33.9],['99.1x38.1','99,1 × 38,1 mm',99.1,38.1],['99.1x67.7','99,1 × 67,7 mm',99.1,67.7],['70x37','70 × 37 mm',70,37],['100x50','100 × 50 mm',100,50],['50x30','50 × 30 mm',50,30],['40x25','40 × 25 mm',40,25],['custom','',0,0]];
    const cfg=Object.assign({kind:'text',ecc:'Q',mm:25,lt:'',lp:'',lmode:'code',lecc:'Q',paper:'p',preset:'63.5x38.1',lw:63.5,lh:38.1,copies:1,dpi:300,border:true,deep:false},(()=>{try{return LS.json(CFG_KEY,{})||{};}catch(_){return {};}})());
    function saveCfg(){try{LS.set(CFG_KEY,JSON.stringify(cfg));}catch(_){}}

    /* ---------- Nạp thư viện lười ---------- */
    const libP={};
    function loadLib(file,get,inlineId){
      if(get())return Promise.resolve(get());
      if(libP[file])return libP[file];
      const p=(async()=>{
        /* v2.94: thư viện nhúng sẵn trong index.html (chỉ cần một tệp); không có thì mới nạp tệp riêng */
        const blk=inlineId&&document.getElementById(inlineId);let code=blk&&blk.textContent&&blk.textContent.trim().length>1000?blk.textContent:null;
        if(!code){
          let r;try{r=await fetch(file,{cache:'force-cache'});}catch(e){throw new Error(t('Thiếu thư viện QR ngoại tuyến: ')+file);}
          if(!r.ok)throw new Error(t('Không tải được thư viện QR ')+file+' (HTTP '+r.status+')');
          code=await r.text();
        }
        const sc=document.createElement('script');sc.text=code;document.head.appendChild(sc);sc.remove();
        if(!get())throw new Error(t('Không nạp được thư viện ')+file);
        return get();
      })();
      libP[file]=p;p.catch(()=>{delete libP[file];});
      return p;
    }
    const libGen=()=>loadLib('qrcode.js',()=>window.qrcode,'libQr');
    const libScan=()=>loadLib('jsqr.js',()=>window.jsQR,'libJsqr');

    /* ---------- Tạo ma trận QR (UTF-8) ---------- */
    const BYTE_CAP={L:2953,M:2331,Q:1663,H:1273};
    async function makeMatrix(text,ecc){
      const g=await libGen();
      ecc=BYTE_CAP[ecc]?ecc:'Q';
      const bytes=new TextEncoder().encode(String(text));
      if(bytes.length>BYTE_CAP[ecc])throw new Error(fmt('Nội dung quá dài cho mã QR (tối đa khoảng {n} byte ở mức này).',{n:BYTE_CAP[ecc]}));
      g.stringToBytes=s=>Array.from(new TextEncoder().encode(s));
      const q=g(0,ecc);q.addData(String(text),'Byte');q.make();
      const n=q.getModuleCount(),rows=[];
      for(let r=0;r<n;r++){const a=new Uint8Array(n);for(let c=0;c<n;c++)a[c]=q.isDark(r,c)?1:0;rows.push(a);}
      return {n,rows,ver:(n-17)/4};
    }
    /* Vẽ ma trận: mỗi ô là số nguyên pixel → cạnh sắc nét khi in. (x,y) = góc trên-trái của cả ký hiệu kể cả vùng trắng quanh. */
    function drawMatrix(ctx,m,x,y,mp,quiet,fg,bg){
      const tot=(m.n+2*quiet)*mp;
      if(bg){ctx.fillStyle=bg;ctx.fillRect(x,y,tot,tot);}
      ctx.fillStyle=fg||'#000';
      for(let r=0;r<m.n;r++){
        const row=m.rows[r];let c=0;
        while(c<m.n){
          if(row[c]){let e=c;while(e<m.n&&row[e])e++;ctx.fillRect(x+(quiet+c)*mp,y+(quiet+r)*mp,(e-c)*mp,mp);c=e;}
          else c++;
        }
      }
      return tot;
    }
    function matrixCanvas(m,targetPx,quiet){
      const mp=Math.max(2,Math.ceil(targetPx/(m.n+2*quiet)));
      const cv=document.createElement('canvas');cv.width=cv.height=(m.n+2*quiet)*mp;
      drawMatrix(cv.getContext('2d'),m,0,0,mp,quiet,'#000','#fff');
      return cv;
    }
    function matrixSvg(m,quiet,mm){
      const size=m.n+2*quiet;let d='';
      for(let r=0;r<m.n;r++){
        const row=m.rows[r];let c=0;
        while(c<m.n){
          if(row[c]){let e=c;while(e<m.n&&row[e])e++;d+='M'+(quiet+c)+' '+(quiet+r)+'h'+(e-c)+'v1h-'+(e-c)+'z';c=e;}
          else c++;
        }
      }
      return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+size+' '+size+'"'+(mm?' width="'+mm+'mm" height="'+mm+'mm"':'')+' shape-rendering="crispEdges"><rect width="'+size+'" height="'+size+'" fill="#fff"/><path d="'+d+'" fill="#000"/></svg>';
    }
    const canvasPng=async cv=>{const b=await new Promise(r=>cv.toBlob(r,'image/png'));return new Uint8Array(await b.arrayBuffer());};

    /* ---------- Lưu / chia sẻ / sao chép ---------- */
    function copyText(s){
      const done=()=>showNotice(t('Đã sao chép.'),1800);
      if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(s).then(done,()=>fallbackCopy(s,done));}
      else fallbackCopy(s,done);
    }
    function fallbackCopy(s,done){
      try{const ta=document.createElement('textarea');ta.value=s;ta.style.cssText='position:fixed;left:-9999px;top:0';document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();done();}catch(_){}
    }
    async function shareBytes(bytes,name,mime){
      const saver=window.AndroidSaver;
      if(saver&&typeof saver.shareBase64==='function'){saver.shareBase64('data:'+mime+';base64,'+easyU8ToBase64(bytes),name,mime);return;}
      try{
        const file=new File([bytes],name,{type:mime});
        if(navigator.share&&(!navigator.canShare||navigator.canShare({files:[file]}))){await navigator.share({files:[file],title:name});return;}
      }catch(e){if(e&&e.name==='AbortError')return;}
      download(bytes,name,mime);
    }
    const slug=s=>(String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').replace(/[^A-Za-z0-9._-]+/g,'_').replace(/^_+|_+$/g,'').slice(0,28))||'QR';
    const stamp=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return d.getFullYear()+p(d.getMonth()+1)+p(d.getDate())+'-'+p(d.getHours())+p(d.getMinutes());};

    /* ================= GIAO DIỆN ================= */
    let built=false,curTab='make',curM=null,prevSeq=0,prevTimer=0,cancelFlag=false,busy=false,labelBytes=null,labelName='';
    const val=id=>{const e=$q(id);return e?e.value:'';};
    const hasPdf=()=>typeof pdfDoc!=='undefined'&&!!pdfDoc;

    function build(){
      if(built)return;built=true;
      const eccOpts=['L','M','Q','H'].map(k=>'<option value="'+k+'">'+k+' ('+({L:7,M:15,Q:25,H:30})[k]+'%)</option>').join('');
      const presetOpts=PRESETS.map(p=>p[0]==='custom'?'<option value="custom" data-vi="Tuỳ chọn"></option>':'<option value="'+p[0]+'">'+p[1]+'</option>').join('');
      const root=document.createElement('div');root.id='qrPanel';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');
      root.innerHTML=
'<div class="qrBox">'+
 '<div class="qrHead"><b data-vi="Mã QR"></b><div class="qrTabs" role="tablist">'+
   '<button type="button" data-tab="make" data-vi="Tạo"></button><button type="button" data-tab="read" data-vi="Đọc"></button><button type="button" data-tab="label" data-vi="In nhãn"></button></div>'+
   '<button type="button" class="qrX" id="qrClose" aria-label="Close">✕</button></div>'+
 '<div class="qrBody">'+
  /* --- Tạo --- */
  '<section data-pane="make">'+
   '<div class="qrR1">'+
   '<div class="qrSeg"><button type="button" data-kind="text" data-vi="Văn bản / link"></button><button type="button" data-kind="part" data-vi="Cấu kiện"></button></div>'+
   '<div data-kindbox="text"><textarea id="qrText" rows="3" maxlength="2400" data-ph="Nhập văn bản hoặc đường link…"></textarea></div>'+
   '<div data-kindbox="part" class="qrGrid" hidden>'+
     '<label><span><span data-vi="Mã cấu kiện"></span><i class="req"> *</i></span><input type="text" id="qrPCode" autocomplete="off"></label>'+
     '<label><span data-vi="Dự án"></span><input type="text" id="qrPPrj" autocomplete="off"></label>'+
     '<label><span>Rev</span><input type="text" id="qrPRev" autocomplete="off"></label>'+
     '<label><span data-vi="Ghi chú"></span><input type="text" id="qrPNote" autocomplete="off"></label></div>'+
   '<div class="qrGrid"><label><span data-vi="Mức chịu hỏng"></span><select id="qrEcc">'+eccOpts+'</select></label>'+
     '<label><span data-vi="Kích thước (mm)"></span><input type="number" id="qrMm" min="10" max="300" step="1"></label></div>'+
   '<div class="qrHint" data-vi="Q/H: mã to hơn nhưng bền hơn khi in lên bản vẽ hoặc bị bẩn, xước."></div>'+
   '</div><div class="qrL">'+
   '<div class="qrPrev"><canvas id="qrCv" width="2" height="2"></canvas><div class="qrInfo" id="qrInfo"></div><div class="qrScan" id="qrScan"></div></div>'+
   '<div class="qrActs"><button type="button" class="qrBtn primary" id="qrIns" data-vi="Chèn vào PDF"></button>'+
     '<button type="button" class="qrBtn" id="qrPng" data-vi="Lưu PNG"></button><button type="button" class="qrBtn" id="qrSvg" data-vi="Lưu SVG"></button>'+
     '<button type="button" class="qrBtn" id="qrShare" data-vi="Chia sẻ"></button><button type="button" class="qrBtn" id="qrCopy" data-vi="Sao chép nội dung"></button></div>'+
   '<div class="qrHint" id="qrInsHint"></div>'+
   '</div><div class="qrR2">'+
   '<details class="qrSty" id="qrSty" open><summary data-vi="Kiểu dáng & logo"></summary>'+
     '<div class="qrLab" data-vi="Mẫu nhanh"></div><div class="qrTiles" id="qrPresets"></div>'+
     '<div class="qrLab" data-vi="Dạng ô"></div><div class="qrTiles" id="qrMods"></div>'+
     '<div class="qrLab" data-vi="Dạng mắt định vị"></div><div class="qrTiles" id="qrEyes"></div>'+
     '<div class="qrLab" data-vi="Hình dạng mã"></div><div class="qrTiles" id="qrShapes"></div>'+
     '<div class="qrGrid three"><label><span data-vi="Màu mã"></span><input type="color" id="qrFg"></label><label><span data-vi="Màu nền"></span><input type="color" id="qrBg"></label>'+
       '<label class="chk"><input type="checkbox" id="qrTransp"><span data-vi="Nền trong suốt"></span></label></div>'+
     '<div class="qrGrid three"><label class="chk"><input type="checkbox" id="qrGrad"><span data-vi="Chuyển màu"></span></label>'+
       '<label id="qrFg2Box"><span data-vi="Màu thứ hai"></span><input type="color" id="qrFg2"></label>'+
       '<label id="qrGAngBox"><span data-vi="Hướng"></span><select id="qrGAng"><option value="0">→</option><option value="45">↘</option><option value="90">↓</option><option value="135">↙</option></select></label></div>'+
     '<div class="qrGrid" id="qrOutBox"><label class="chk"><input type="checkbox" id="qrOutTr"><span data-vi="Ngoài hình trong suốt"></span></label><label id="qrOutColBox"><span data-vi="Màu ngoài hình"></span><input type="color" id="qrOutCol"></label></div>'+
     '<div class="qrGrid"><label class="chk"><input type="checkbox" id="qrEyeOn"><span data-vi="Màu mắt định vị riêng"></span></label>'+
       '<label id="qrEyeColBox"><span data-vi="Màu mắt"></span><input type="color" id="qrEyeCol"></label></div>'+
     '<div class="qrLab" data-vi="Logo ở giữa"></div>'+
     '<div class="qrActs"><button type="button" class="qrBtn" id="qrLogoBtn" data-vi="Chọn ảnh logo…"></button><button type="button" class="qrBtn" id="qrLogoClr" data-vi="Xóa logo"></button></div>'+
     '<input type="file" id="qrLogoInput" accept="image/*" hidden>'+
     '<div class="qrGrid"><label><span data-vi="Hoặc chữ làm logo"></span><input type="text" id="qrLogoText" maxlength="4" placeholder="DDC" autocomplete="off"></label>'+
       '<label><span data-vi="Cỡ logo"></span><input type="range" id="qrLogoSize" min="10" max="30" step="1"></label></div>'+
     '<div class="qrGrid"><label><span data-vi="Nền sau logo"></span><select id="qrPlate"><option value="round" data-vi="Bo góc"></option><option value="circle" data-vi="Tròn"></option><option value="square" data-vi="Vuông"></option><option value="none" data-vi="Không"></option></select></label></div>'+
     '<div class="qrGrid"><label><span data-vi="Khung"></span><select id="qrFrame"><option value="none" data-vi="Không khung"></option><option value="border" data-vi="Viền bo góc"></option><option value="caption" data-vi="Viền + dòng chữ"></option></select></label>'+
       '<label id="qrCapBox"><span data-vi="Dòng chữ dưới mã"></span><input type="text" id="qrCap" maxlength="24" autocomplete="off"></label></div>'+
     '<div class="qrHint" id="qrStyHint"></div>'+
   '</details>'+
   '</div>'+
  '</section>'+
  /* --- Đọc --- */
  '<section data-pane="read" hidden>'+
   '<div class="qrActs"><button type="button" class="qrBtn primary" id="qrCam" data-vi="Quét bằng camera"></button></div>'+
   '<div class="qrRow"><label><span data-vi="Trang"></span><input type="number" id="qrPage" min="1" step="1"></label>'+
     '<button type="button" class="qrBtn primary" id="qrReadPage" data-vi="Đọc trang này"></button>'+
     '<button type="button" class="qrBtn" id="qrReadAll" data-vi="Đọc cả tài liệu"></button></div>'+
   '<div class="qrActs"><button type="button" class="qrBtn" id="qrReadImg" data-vi="Chọn ảnh…"></button><button type="button" class="qrBtn" id="qrStop" data-vi="Dừng" hidden></button></div>'+
   '<label class="chk"><input type="checkbox" id="qrDeep"><span data-vi="Quét kỹ (bản vẽ khổ lớn, chậm hơn)"></span></label>'+
   '<div class="qrStatus" id="qrReadStatus"></div><div class="qrRes" id="qrResults"></div>'+
   '<input type="file" id="qrImgInput" accept="image/*" hidden>'+
  '</section>'+
  /* --- In nhãn --- */
  '<section data-pane="label" hidden>'+
   '<div class="qrHint" data-vi="Mỗi dòng một nhãn. Thêm mô tả sau dấu | (hoặc Tab): MÃ | mô tả"></div>'+
   '<textarea id="qrList" rows="6" spellcheck="false"></textarea>'+
   '<div class="qrActs"><button type="button" class="qrBtn" id="qrXlsBtn" data-vi="Nhập từ Excel / CSV…"></button></div>'+
   '<input type="file" id="qrXlsInput" accept=".xlsx,.xls,.xlsm,.csv,.txt" hidden>'+
   '<div class="qrMap" id="qrXlsMap" hidden><div class="qrGrid three">'+
     '<label><span data-vi="Cột mã"></span><select id="qrColCode"></select></label>'+
     '<label><span data-vi="Cột mô tả"></span><select id="qrColDesc"></select></label>'+
     '<label class="chk" style="align-self:end"><input type="checkbox" id="qrHdr"><span data-vi="Dòng đầu là tiêu đề"></span></label></div>'+
     '<button type="button" class="qrBtn" id="qrXlsApply" data-vi="Áp dụng"></button></div>'+
   '<div class="qrGrid">'+
     '<label><span data-vi="Tiêu đề nhãn"></span><input type="text" id="qrLTitle" data-ph="VD: DDC · GBIA" autocomplete="off"></label>'+
     '<label><span data-vi="Tiền tố nội dung QR"></span><input type="text" id="qrLPrefix" autocomplete="off"></label>'+
     '<label><span data-vi="Nội dung QR"></span><select id="qrLMode"><option value="code" data-vi="Chỉ mã"></option><option value="both" data-vi="Mã + mô tả"></option></select></label>'+
     '<label><span data-vi="Mức chịu hỏng"></span><select id="qrLEcc">'+eccOpts+'</select></label>'+
     '<label><span data-vi="Giấy"></span><select id="qrPaper"><option value="p" data-vi="A4 dọc"></option><option value="l" data-vi="A4 ngang"></option></select></label>'+
     '<label><span data-vi="Cỡ nhãn"></span><select id="qrPreset">'+presetOpts+'</select></label>'+
     '<label><span data-vi="Rộng (mm)"></span><input type="number" id="qrLw" min="15" max="200" step="0.5"></label>'+
     '<label><span data-vi="Cao (mm)"></span><input type="number" id="qrLh" min="15" max="200" step="0.5"></label>'+
     '<label><span data-vi="Số bản mỗi nhãn"></span><input type="number" id="qrCopies" min="1" max="50" step="1"></label>'+
     '<label><span data-vi="Chất lượng in"></span><select id="qrDpi"><option value="300" data-vi="300 dpi (khuyến nghị)"></option><option value="200" data-vi="200 dpi (nhẹ)"></option></select></label>'+
     '<label class="chk"><input type="checkbox" id="qrBorder"><span data-vi="Viền nhãn"></span></label></div>'+
   '<div class="qrInfo" id="qrLblInfo"></div>'+
   '<div class="qrPrev"><canvas id="qrLblCv" width="2" height="2"></canvas><div class="qrInfo" data-vi="Xem trước tờ 1"></div></div>'+
   '<div class="qrSticky"><div class="qrStatus" id="qrLblStatus"></div><div class="qrActs"><button type="button" class="qrBtn primary" id="qrLblSave" data-vi="Tạo PDF nhãn"></button>'+
     '<button type="button" class="qrBtn" id="qrLblView" data-vi="Xem trong EasyPDF"></button>'+
     '<button type="button" class="qrBtn" id="qrLblShare" data-vi="Chia sẻ PDF"></button></div></div>'+
  '</section>'+
 '</div></div>';
      document.body.appendChild(root);
      wire();applyCfgToUi();applyLang();
    }
    function applyLang(){
      const root=$q('qrPanel');if(!root)return;
      root.querySelectorAll('[data-vi]').forEach(e=>{e.textContent=t(e.getAttribute('data-vi'));});
      root.querySelectorAll('[data-ph]').forEach(e=>{e.placeholder=t(e.getAttribute('data-ph'));});
      const cl=$q('qrClose');if(cl)cl.setAttribute('aria-label',t('Đóng'));
    }
    window.easyQrRerender=function(){try{applyLang();updateInsHint();updateLabelInfo();}catch(_){}};

    function applyCfgToUi(){
      $q('qrEcc').value=cfg.ecc;$q('qrMm').value=cfg.mm;$q('qrDeep').checked=!!cfg.deep;
      $q('qrLTitle').value=cfg.lt;$q('qrLPrefix').value=cfg.lp;$q('qrLMode').value=cfg.lmode;$q('qrLEcc').value=cfg.lecc;
      $q('qrPaper').value=cfg.paper;$q('qrPreset').value=cfg.preset;$q('qrLw').value=cfg.lw;$q('qrLh').value=cfg.lh;
      $q('qrCopies').value=cfg.copies;$q('qrDpi').value=String(cfg.dpi);$q('qrBorder').checked=!!cfg.border;
      setKind(cfg.kind);syncPresetFields();applyStyleToUi();
    }
    function setKind(k){
      cfg.kind=k==='part'?'part':'text';
      document.querySelectorAll('#qrPanel .qrSeg button').forEach(b=>b.classList.toggle('on',b.dataset.kind===cfg.kind));
      document.querySelectorAll('#qrPanel [data-kindbox]').forEach(b=>{b.hidden=b.dataset.kindbox!==cfg.kind;});
    }
    function setTab(tab){
      curTab=tab;
      document.querySelectorAll('#qrPanel .qrTabs button').forEach(b=>b.classList.toggle('on',b.dataset.tab===tab));
      document.querySelectorAll('#qrPanel section[data-pane]').forEach(s=>{s.hidden=s.dataset.pane!==tab;});
      const pn=$q('qrPanel');if(pn)pn.classList.toggle('wide',tab==='make');
      if(tab==='make')schedulePreview();
      if(tab==='read')syncReadUi();
      if(tab==='label'){updateLabelInfo();}
    }
    function isOpen(){const p=$q('qrPanel');return !!(p&&p.classList.contains('open'));}
    function open(tab){
      build();$q('qrPanel').classList.add('open');applyLang();
      try{document.body.classList.add('qrOpen');}catch(_){}
      setTab(tab||curTab);
    }
    function close(){
      const p=$q('qrPanel');if(p)p.classList.remove('open');
      try{document.body.classList.remove('qrOpen');}catch(_){}
      cancelFlag=true;camStop();
    }

    function wire(){
      $q('qrClose').onclick=close;
      $q('qrPanel').addEventListener('mousedown',e=>{if(e.target===$q('qrPanel'))close();});
      document.addEventListener('keydown',e=>{if(e.key==='Escape'&&isOpen())close();});
      document.querySelectorAll('#qrPanel .qrTabs button').forEach(b=>b.onclick=()=>setTab(b.dataset.tab));
      document.querySelectorAll('#qrPanel .qrSeg button').forEach(b=>b.onclick=()=>{setKind(b.dataset.kind);saveCfg();schedulePreview();});
      ['qrText','qrPCode','qrPPrj','qrPRev','qrPNote'].forEach(id=>$q(id).addEventListener('input',schedulePreview));
      $q('qrEcc').onchange=()=>{cfg.ecc=$q('qrEcc').value;saveCfg();schedulePreview();};
      $q('qrMm').oninput=()=>{cfg.mm=Math.max(10,Math.min(300,+$q('qrMm').value||25));saveCfg();};
      $q('qrPng').onclick=savePng;$q('qrSvg').onclick=saveSvg;$q('qrShare').onclick=shareQr;$q('qrCopy').onclick=()=>{const s=currentText();if(s)copyText(s);};
      $q('qrIns').onclick=insertToPdf;
      ['qrFg','qrBg','qrFg2','qrEyeCol','qrOutCol'].forEach(id=>$q(id).addEventListener('input',stFromUi));
      ['qrTransp','qrGrad','qrEyeOn','qrGAng','qrPlate','qrFrame','qrOutTr'].forEach(id=>$q(id).addEventListener('change',stFromUi));
      ['qrLogoText','qrLogoSize','qrCap'].forEach(id=>$q(id).addEventListener('input',stFromUi));
      $q('qrLogoBtn').onclick=()=>$q('qrLogoInput').click();
      $q('qrLogoInput').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(f)await pickLogo(f);};
      $q('qrLogoClr').onclick=()=>{logoImg=null;cfg.st.logoText='';saveCfg();applyStyleToUi();schedulePreview();};
      /* đọc */
      $q('qrReadPage').onclick=()=>readPdf(false);$q('qrReadAll').onclick=()=>readPdf(true);
      $q('qrCam').onclick=camStart;
      $q('qrReadImg').onclick=()=>$q('qrImgInput').click();
      $q('qrImgInput').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(f)await readImage(f);};
      $q('qrStop').onclick=()=>{cancelFlag=true;};
      $q('qrDeep').onchange=()=>{cfg.deep=$q('qrDeep').checked;saveCfg();};
      /* nhãn */
      $q('qrXlsBtn').onclick=()=>$q('qrXlsInput').click();
      $q('qrXlsInput').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(f)await importSheet(f);};
      $q('qrXlsApply').onclick=applySheet;
      $q('qrList').addEventListener('input',()=>{updateLabelInfo();});
      ['qrLTitle','qrLPrefix'].forEach(id=>$q(id).addEventListener('input',()=>{readLabelCfg();updateLabelInfo();}));
      ['qrLMode','qrLEcc','qrPaper','qrDpi','qrBorder','qrLw','qrLh','qrCopies'].forEach(id=>$q(id).addEventListener('change',()=>{readLabelCfg();updateLabelInfo();}));
      ['qrLw','qrLh','qrCopies'].forEach(id=>$q(id).addEventListener('input',()=>{readLabelCfg();updateLabelInfo();}));
      $q('qrPreset').onchange=()=>{
        const p=PRESETS.find(x=>x[0]===$q('qrPreset').value);
        if(p&&p[0]!=='custom'){$q('qrLw').value=p[2];$q('qrLh').value=p[3];}
        syncPresetFields();readLabelCfg();updateLabelInfo();
      };
      $q('qrLblSave').onclick=()=>labelAction('save');$q('qrLblView').onclick=()=>labelAction('view');$q('qrLblShare').onclick=()=>labelAction('share');
    }
    function syncPresetFields(){const c=$q('qrPreset').value==='custom';$q('qrLw').disabled=!c;$q('qrLh').disabled=!c;}

    /* ================= KIỂU DÁNG & LOGO (v2.94) =================
       Mã được dựng từ các ĐƯỜNG VẼ (path) rồi tô lên canvas (PNG) hoặc xuất SVG: cùng một hình, hai cách xuất.
       Luôn tự kiểm tra bằng bộ đọc: hiện "Quét được" hay "Khó quét" sau mỗi lần đổi kiểu. Có logo → tự dùng mức sửa lỗi H. */
    const ST_DEF={preset:'classic',fg:'#000000',bg:'#ffffff',transparent:false,grad:false,fg2:'#1d4ed8',gangle:45,eyeOn:false,eyeCol:'#e63329',mod:'square',eye:'square',frame:'none',cap:'QUÉT MÃ',logoSize:22,plate:'round',logoText:'',shape:'square',out:'#ffffff',outTr:true};
    cfg.st=Object.assign({},ST_DEF,cfg.st||{});
    let logoImg=null;
    const ST_PRESETS=[
      ['classic','Cổ điển',{fg:'#000000',bg:'#ffffff',grad:false,eyeOn:false,mod:'square',eye:'square',transparent:false}],
      ['navy','Xanh đậm',{fg:'#0f2a56',bg:'#ffffff',grad:false,eyeOn:true,eyeCol:'#e63329',mod:'rounded',eye:'rounded',transparent:false}],
      ['violet','Chấm tím',{fg:'#5b21b6',bg:'#faf5ff',grad:false,eyeOn:true,eyeCol:'#be185d',mod:'dots',eye:'circle',transparent:false}],
      ['grad','Chuyển màu',{fg:'#0ea5e9',fg2:'#7c3aed',gangle:45,grad:true,bg:'#ffffff',eyeOn:false,mod:'rounded',eye:'rounded',transparent:false}],
      ['orange','Cam thanh dọc',{fg:'#c2410c',bg:'#fff7ed',grad:false,eyeOn:true,eyeCol:'#7c2d12',mod:'vbars',eye:'leaf',transparent:false}],
      ['forest','Rừng xanh',{fg:'#14532d',bg:'#f0fdf4',grad:false,eyeOn:false,mod:'diamond',eye:'square',transparent:false}],
      ['yellow','Đen trên vàng',{fg:'#111111',bg:'#fde047',grad:false,eyeOn:false,mod:'gap',eye:'square',transparent:false}]
    ];
    const ST_MODS=[['square','Vuông'],['gap','Vuông tách'],['rounded','Bo góc'],['dots','Chấm tròn'],['diamond','Kim cương'],['vbars','Thanh dọc'],['hbars','Thanh ngang']];
    const ST_EYES=[['square','Vuông'],['rounded','Bo góc'],['circle','Tròn'],['leaf','Lá']];
    const ST_SHAPES=[['square','Vuông'],['circle','Tròn'],['diamond','Hình thoi']];
    const f2=x=>+(+x).toFixed(2);
    const P_sq=(x,y,w,h)=>'M'+f2(x)+' '+f2(y)+'h'+f2(w)+'v'+f2(h)+'h'+f2(-w)+'Z';
    const P_circ=(cx,cy,r)=>'M'+f2(cx-r)+' '+f2(cy)+'a'+f2(r)+' '+f2(r)+' 0 1 0 '+f2(2*r)+' 0a'+f2(r)+' '+f2(r)+' 0 1 0 '+f2(-2*r)+' 0Z';
    const P_rr=(x,y,w,h,a,b,c,d)=>'M'+f2(x+a)+' '+f2(y)+'H'+f2(x+w-b)+'A'+f2(b)+' '+f2(b)+' 0 0 1 '+f2(x+w)+' '+f2(y+b)+'V'+f2(y+h-c)+'A'+f2(c)+' '+f2(c)+' 0 0 1 '+f2(x+w-c)+' '+f2(y+h)+'H'+f2(x+d)+'A'+f2(d)+' '+f2(d)+' 0 0 1 '+f2(x)+' '+f2(y+h-d)+'V'+f2(y+a)+'A'+f2(a)+' '+f2(a)+' 0 0 1 '+f2(x+a)+' '+f2(y)+'Z';
    function eyePath(x,y,s,kind){
      const S=7*s;
      if(kind==='circle')return P_circ(x+S/2,y+S/2,S/2)+P_circ(x+S/2,y+S/2,S/2-s)+P_circ(x+S/2,y+S/2,1.5*s);
      if(kind==='rounded')return P_rr(x,y,S,S,1.9*s,1.9*s,1.9*s,1.9*s)+P_rr(x+s,y+s,5*s,5*s,1.1*s,1.1*s,1.1*s,1.1*s)+P_rr(x+2*s,y+2*s,3*s,3*s,.8*s,.8*s,.8*s,.8*s);
      if(kind==='leaf')return P_rr(x,y,S,S,2.6*s,.4*s,2.6*s,.4*s)+P_rr(x+s,y+s,5*s,5*s,1.6*s,.2*s,1.6*s,.2*s)+P_rr(x+2*s,y+2*s,3*s,3*s,1.2*s,.2*s,1.2*s,.2*s);
      return P_sq(x,y,S,S)+P_sq(x+s,y+s,5*s,5*s)+P_sq(x+2*s,y+2*s,3*s,3*s);
    }
    function qrPaths(m,st,mp,quiet,plate){
      const n=m.n,Q=quiet*mp;let body='',eyes='';
      const inEye=(r,c)=>(r<7&&c<7)||(r<7&&c>=n-7)||(r>=n-7&&c<7);
      const masked=(r,c)=>{
        if(!plate)return false;const cx=Q+(c+.5)*mp,cy=Q+(r+.5)*mp,h=plate.s/2+mp*.6;
        if(plate.shape==='circle'){const dx=cx-plate.cx,dy=cy-plate.cy;return dx*dx+dy*dy<=h*h;}
        return Math.abs(cx-plate.cx)<=h&&Math.abs(cy-plate.cy)<=h;
      };
      const on=(r,c)=>r>=0&&c>=0&&r<n&&c<n&&m.rows[r][c]===1&&!inEye(r,c)&&!masked(r,c);
      const mod=st.mod;
      if(mod==='vbars'||mod==='hbars'){
        const v=mod==='vbars',R=.42*mp;
        for(let a=0;a<n;a++){let b=0;while(b<n){
          const hit=v?on(b,a):on(a,b);
          if(!hit){b++;continue;}
          let e=b;while(e<n&&(v?on(e,a):on(a,e)))e++;
          const len=(e-b)*mp;body+=v?P_rr(Q+a*mp+.05*mp,Q+b*mp,.9*mp,len,R,R,R,R):P_rr(Q+b*mp,Q+a*mp+.05*mp,len,.9*mp,R,R,R,R);
          b=e;}}
      }else{
        for(let r=0;r<n;r++)for(let c=0;c<n;c++){
          if(!on(r,c))continue;const x=Q+c*mp,y=Q+r*mp;
          if(mod==='dots')body+=P_circ(x+mp/2,y+mp/2,.52*mp);
          else if(mod==='diamond'){const cx=x+mp/2,cy=y+mp/2,d=.78*mp;body+='M'+f2(cx)+' '+f2(cy-d)+'L'+f2(cx+d)+' '+f2(cy)+'L'+f2(cx)+' '+f2(cy+d)+'L'+f2(cx-d)+' '+f2(cy)+'Z';}
          else if(mod==='gap')body+=P_sq(x+.07*mp,y+.07*mp,.86*mp,.86*mp);
          else if(mod==='rounded'){
            const R=.5*mp,up=on(r-1,c),dn=on(r+1,c),lf=on(r,c-1),rt=on(r,c+1);
            body+=P_rr(x,y,mp,mp,(!up&&!lf)?R:0,(!up&&!rt)?R:0,(!dn&&!rt)?R:0,(!dn&&!lf)?R:0);
          }else body+=P_sq(x,y,mp,mp);
        }
      }
      [[0,0],[0,n-7],[n-7,0]].forEach(([r,c])=>{eyes+=eyePath(Q+c*mp,Q+r*mp,mp,st.eye);});
      return {body,eyes};
    }
    function badgeCanvas(text,color){
      const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');
      x.fillStyle=color;x.beginPath();if(x.roundRect)x.roundRect(8,8,240,240,48);else x.rect(8,8,240,240);x.fill();
      x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';
      let fs=150;x.font='800 '+fs+'px "Segoe UI",Roboto,Arial,sans-serif';while(fs>40&&x.measureText(text).width>200){fs-=8;x.font='800 '+fs+'px "Segoe UI",Roboto,Arial,sans-serif';}
      x.fillText(text,128,136);return c;
    }
    const logoSrcFor=st=>logoImg||(st&&st.logoText?badgeCanvas(st.logoText,st.fg):null);   // logo ảnh (chọn từ máy) hoặc logo chữ trong kiểu đang vẽ
    const logoSrc=()=>logoSrcFor(cfg.st);
    const effEcc=()=>(logoImg||cfg.st.logoText)?'H':cfg.ecc;
    function gradPoints(size,ang){const a=ang*Math.PI/180,cx=size/2,cy=size/2,d=size/2;return [cx-Math.cos(a)*d,cy-Math.sin(a)*d,cx+Math.cos(a)*d,cy+Math.sin(a)*d];}
    function frameGeom(st,mp,size){
      if(st.frame==='none')return {pad:0,capH:0,W:size,H:size};
      const pad=Math.round(mp*1.6),capH=st.frame==='caption'?Math.round(mp*5.2):0;
      return {pad,capH,W:size+2*pad,H:size+2*pad+capH};
    }
    function plateOf(st,size,side){const src=logoSrcFor(st);return src?{cx:size/2,cy:size/2,s:side*st.logoSize/100,shape:st.plate==='none'?'square':st.plate}:null;}
    /* Hình dạng ngoài: 'circle' = mã vuông nằm trọn trong huy hiệu tròn (không cắt mã, giữ nguyên 3 mắt định vị);
       'diamond' = xoay cả mã 45° (QR đọc được ở mọi góc xoay). Ngoài hình để trong suốt (PNG) hoặc tô màu. */
    function renderStyled(m,st,target){
      if(st.shape!=='circle'&&st.shape!=='diamond')return renderPlain(m,st,target);
      const n=m.n,R2=Math.SQRT2,mp=Math.max(2,Math.ceil(target/(st.shape==='circle'?R2*n+6:R2*(n+6)))),side=n*mp;
      const inner=renderPlain(m,Object.assign({},st,{frame:'none',_nb:true}),mp*(n+8)),size=inner.width;
      const D=st.shape==='circle'?Math.ceil(2*(side/R2+3*mp)):Math.ceil((side+6*mp)*R2);
      const cv=document.createElement('canvas');cv.width=cv.height=D;const x=cv.getContext('2d');x.imageSmoothingQuality='high';
      if(!st.outTr){x.fillStyle=st.out||'#ffffff';x.fillRect(0,0,D,D);}
      if(!st.transparent){x.fillStyle=st.bg;x.beginPath();
        if(st.shape==='circle')x.arc(D/2,D/2,D/2,0,Math.PI*2);else{x.moveTo(D/2,0);x.lineTo(D,D/2);x.lineTo(D/2,D);x.lineTo(0,D/2);x.closePath();}
        x.fill();}
      if(st.shape==='circle')x.drawImage(inner,(D-size)/2,(D-size)/2);
      else{x.save();x.translate(D/2,D/2);x.rotate(Math.PI/4);x.drawImage(inner,-size/2,-size/2);x.restore();}
      return cv;
    }
    function renderPlain(m,st,target){
      const q=4,mp=Math.max(2,Math.ceil(target/(m.n+2*q))),side=m.n*mp,Q=q*mp,size=side+2*Q,fg=frameGeom(st,mp,size);
      const src=logoSrcFor(st),plate=plateOf(st,size,side),P=qrPaths(m,st,mp,q,plate);
      const cv=document.createElement('canvas');cv.width=fg.W;cv.height=fg.H;const x=cv.getContext('2d');
      const bgc=(st.transparent||st._nb)?null:st.bg;
      if(bgc){x.fillStyle=bgc;x.fillRect(0,0,fg.W,fg.H);}
      if(st.frame!=='none'){
        x.strokeStyle=st.fg;x.lineWidth=mp*.55;x.beginPath();const bx=mp*.3,by=mp*.3,bw=fg.W-mp*.6,bh=fg.H-mp*.6,r=mp*2.2;
        if(x.roundRect)x.roundRect(bx,by,bw,bh,r);else x.rect(bx,by,bw,bh);x.stroke();
        if(st.frame==='caption'){
          const ch=fg.capH-mp*.4,cy0=fg.H-ch-mp*.3-mp*.3;x.fillStyle=st.fg;x.beginPath();
          if(x.roundRect)x.roundRect(mp*.3,cy0,bw,ch+mp*.3,[0,0,r,r]);else x.rect(mp*.3,cy0,bw,ch+mp*.3);x.fill();
          x.fillStyle=(st.transparent||!st.bg)?'#ffffff':st.bg;x.textAlign='center';x.textBaseline='middle';
          let fs=mp*2.6;x.font='800 '+fs+'px "Segoe UI",Roboto,Arial,sans-serif';const t=(st.cap||'').slice(0,24);
          while(fs>mp&&x.measureText(t).width>bw-mp*2){fs-=2;x.font='800 '+fs+'px "Segoe UI",Roboto,Arial,sans-serif';}
          x.fillText(t,fg.W/2,cy0+(ch+mp*.3)/2+fs*.04);
        }
      }
      x.save();x.translate(fg.pad,fg.pad);
      let fill=st.fg;if(st.grad){const g=gradPoints(size,st.gangle),gr=x.createLinearGradient(g[0],g[1],g[2],g[3]);gr.addColorStop(0,st.fg);gr.addColorStop(1,st.fg2);fill=gr;}
      x.fillStyle=fill;x.fill(new Path2D(P.body));
      x.fillStyle=st.eyeOn?st.eyeCol:fill;x.fill(new Path2D(P.eyes),'evenodd');
      if(src){
        const s=plate.s,px=plate.cx-s/2,py=plate.cy-s/2;
        if(st.plate!=='none'){
          x.fillStyle=st.transparent?'#ffffff':st.bg;x.beginPath();
          if(st.plate==='circle')x.arc(plate.cx,plate.cy,s/2,0,Math.PI*2);else if(st.plate==='round'&&x.roundRect)x.roundRect(px,py,s,s,s*.22);else x.rect(px,py,s,s);
          x.fill();
        }
        const pad=st.plate==='none'?0:s*.12,iw=src.width||src.naturalWidth,ih=src.height||src.naturalHeight,k=Math.min((s-2*pad)/iw,(s-2*pad)/ih);
        x.save();if(st.plate==='circle'){x.beginPath();x.arc(plate.cx,plate.cy,s/2-pad*.4,0,Math.PI*2);x.clip();}
        x.imageSmoothingQuality='high';x.drawImage(src,plate.cx-iw*k/2,plate.cy-ih*k/2,iw*k,ih*k);x.restore();
      }
      x.restore();return cv;
    }
    function renderSvg(m,st,widthMm){
      if(st.shape!=='circle'&&st.shape!=='diamond')return renderSvgPlain(m,st,widthMm);
      const n=m.n,mp=10,side=n*mp,R2=Math.SQRT2,size=side+8*mp,full=renderSvgPlain(m,Object.assign({},st,{frame:'none',_nb:true}),null);
      const body=full.slice(full.indexOf('>')+1,full.lastIndexOf('</svg>')),D=st.shape==='circle'?2*(side/R2+3*mp):(side+6*mp)*R2,h=D/2;
      let d='<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 '+f2(D)+' '+f2(D)+'"'+(widthMm?' width="'+widthMm+'mm" height="'+widthMm+'mm"':'')+' shape-rendering="geometricPrecision">';
      if(!st.outTr)d+='<rect width="'+f2(D)+'" height="'+f2(D)+'" fill="'+(st.out||'#ffffff')+'"/>';
      if(!st.transparent)d+=st.shape==='circle'?'<circle cx="'+f2(h)+'" cy="'+f2(h)+'" r="'+f2(h)+'" fill="'+st.bg+'"/>':'<polygon points="'+f2(h)+',0 '+f2(D)+','+f2(h)+' '+f2(h)+','+f2(D)+' 0,'+f2(h)+'" fill="'+st.bg+'"/>';
      d+='<g transform="'+(st.shape==='circle'?'translate('+f2(h-size/2)+' '+f2(h-size/2)+')':'translate('+f2(h)+' '+f2(h)+') rotate(45) translate('+f2(-size/2)+' '+f2(-size/2)+')')+'">'+body+'</g></svg>';
      return d;
    }
    function renderSvgPlain(m,st,widthMm){
      const q=4,mp=10,side=m.n*mp,Q=q*mp,size=side+2*Q,fg=frameGeom(st,mp,size),src=logoSrcFor(st),plate=plateOf(st,size,side),P=qrPaths(m,st,mp,q,plate);
      const bgc=(st.transparent||st._nb)?null:st.bg;let d='';
      const wmm=widthMm?(' width="'+widthMm+'mm" height="'+f2(widthMm*fg.H/fg.W)+'mm"'):'';
      d+='<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 '+fg.W+' '+fg.H+'"'+wmm+' shape-rendering="geometricPrecision">';
      if(st.grad){const g=gradPoints(size,st.gangle);d+='<defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="'+f2(g[0])+'" y1="'+f2(g[1])+'" x2="'+f2(g[2])+'" y2="'+f2(g[3])+'"><stop offset="0" stop-color="'+st.fg+'"/><stop offset="1" stop-color="'+st.fg2+'"/></linearGradient></defs>';}
      if(bgc)d+='<rect width="'+fg.W+'" height="'+fg.H+'" fill="'+bgc+'"/>';
      if(st.frame!=='none'){
        const r=mp*2.2,bw=fg.W-mp*.6,bh=fg.H-mp*.6;
        d+='<rect x="'+f2(mp*.3)+'" y="'+f2(mp*.3)+'" width="'+f2(bw)+'" height="'+f2(bh)+'" rx="'+f2(r)+'" fill="none" stroke="'+st.fg+'" stroke-width="'+f2(mp*.55)+'"/>';
        if(st.frame==='caption'){
          const ch=fg.capH-mp*.4,cy0=fg.H-ch-mp*.6,esc=String(st.cap||'').slice(0,24).replace(/[<&>"]/g,'');
          d+='<path d="'+P_rr(mp*.3,cy0,bw,ch+mp*.3,0,0,r,r)+'" fill="'+st.fg+'"/><text x="'+f2(fg.W/2)+'" y="'+f2(cy0+(ch+mp*.3)/2)+'" text-anchor="middle" dominant-baseline="central" font-family="Segoe UI,Roboto,Arial,sans-serif" font-weight="800" font-size="'+f2(mp*2.6)+'" fill="'+((st.transparent||!st.bg)?'#ffffff':st.bg)+'">'+esc+'</text>';
        }
      }
      const fill=st.grad?'url(#g)':st.fg;
      d+='<g transform="translate('+fg.pad+' '+fg.pad+')"><path d="'+P.body+'" fill="'+fill+'"/><path d="'+P.eyes+'" fill="'+(st.eyeOn?st.eyeCol:fill)+'" fill-rule="evenodd"/>';
      if(src){
        const s=plate.s,px=plate.cx-s/2,py=plate.cy-s/2,pad=st.plate==='none'?0:s*.12,iw=src.width||src.naturalWidth,ih=src.height||src.naturalHeight,k=Math.min((s-2*pad)/iw,(s-2*pad)/ih),pf=st.transparent?'#ffffff':st.bg;
        if(st.plate==='circle')d+='<circle cx="'+f2(plate.cx)+'" cy="'+f2(plate.cy)+'" r="'+f2(s/2)+'" fill="'+pf+'"/>';
        else if(st.plate!=='none')d+='<rect x="'+f2(px)+'" y="'+f2(py)+'" width="'+f2(s)+'" height="'+f2(s)+'" rx="'+(st.plate==='round'?f2(s*.22):0)+'" fill="'+pf+'"/>';
        const c=document.createElement('canvas');c.width=iw;c.height=ih;c.getContext('2d').drawImage(src,0,0);
        d+='<image x="'+f2(plate.cx-iw*k/2)+'" y="'+f2(plate.cy-ih*k/2)+'" width="'+f2(iw*k)+'" height="'+f2(ih*k)+'" href="'+c.toDataURL('image/png')+'" xlink:href="'+c.toDataURL('image/png')+'"/>';
      }
      return d+'</g></svg>';
    }
    /* Kiểm tra quét: dựng ra ảnh ~460 px (nền trong suốt thì lót trắng) rồi cho bộ đọc đọc thử */
    async function verifyStyled(m,text){
      const cv=renderStyled(m,cfg.st,460),w=document.createElement('canvas');w.width=cv.width;w.height=cv.height;const x=w.getContext('2d');
      x.fillStyle='#ffffff';x.fillRect(0,0,w.width,w.height);x.drawImage(cv,0,0);
      const f=await scanCanvas(w,{scales:[1,0.7],invert:true,tiles:false});return f[0]===text;
    }
    const lum=h=>{const c=hex2=>{const v=parseInt(hex2,16)/255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4);};h=h.replace('#','');return 0.2126*c(h.slice(0,2))+0.7152*c(h.slice(2,4))+0.0722*c(h.slice(4,6));};
    const contrast=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05);};
    function styleHints(){
      const st=cfg.st,h=[],bg=st.transparent?'#ffffff':st.bg,cols=st.grad?[st.fg,st.fg2]:[st.fg];
      const worst=Math.min(...cols.map(c=>contrast(c,bg)));
      if(worst<3)h.push(t('Độ tương phản thấp giữa màu mã và màu nền — dễ không quét được.'));
      else if(cols.some(c=>lum(c)>lum(bg)))h.push(t('Mã sáng trên nền tối: một số máy quét không đọc được. Nên dùng mã tối trên nền sáng.'));
      if(logoSrc())h.push(t('Đã tự dùng mức sửa lỗi H để chừa chỗ cho logo.'));
      if(st.shape!=='square')h.push(t('Hình tròn/hình thoi: mã chỉ chiếm khoảng 70% cạnh ảnh nên các ô nhỏ hơn — nên chọn mức sửa lỗi Q hoặc H và đặt ảnh đủ lớn. PNG nền trong suốt dùng làm ảnh đại diện được (hình thoi vừa khít khung tròn).'));
      return h;
    }
    let demoM=null;
    async function refreshTiles(){
      try{
        if(!demoM)demoM=await makeMatrix('EasyPDF','Q');
        const mk=(host,list,apply,sel)=>{
          const el=$q(host);if(!el)return;el.textContent='';
          list.forEach(it=>{
            const b=document.createElement('button');b.type='button';b.className='qrTile'+(sel(it)?' on':'');
            const c=renderStyled(demoM,apply(it),84);c.style.cssText='width:44px;height:44px;image-rendering:auto';
            const l=document.createElement('span');l.textContent=t(it[1]);b.appendChild(c);b.appendChild(l);
            b.onclick=()=>pickStyle(host,it);el.appendChild(b);
          });
        };
        const base=Object.assign({},cfg.st,{frame:'none',logoText:'',shape:'square'});
        const savedLogo=logoImg;logoImg=null;      // ô mẫu không vẽ logo
        mk('qrPresets',ST_PRESETS,it=>Object.assign({},ST_DEF,it[2],{mod:it[2].mod,eye:it[2].eye}),it=>cfg.st.preset===it[0]);
        mk('qrMods',ST_MODS,it=>Object.assign({},base,{mod:it[0]}),it=>cfg.st.mod===it[0]);
        mk('qrEyes',ST_EYES,it=>Object.assign({},base,{eye:it[0]}),it=>cfg.st.eye===it[0]);
        mk('qrShapes',ST_SHAPES,it=>Object.assign({},base,{shape:it[0]}),it=>cfg.st.shape===it[0]);
        logoImg=savedLogo;
      }catch(e){console.warn('QR: ô mẫu',e);}
    }
    function pickStyle(host,it){
      if(host==='qrPresets'){Object.assign(cfg.st,ST_DEF,{logoSize:cfg.st.logoSize,plate:cfg.st.plate,logoText:cfg.st.logoText,frame:cfg.st.frame,cap:cfg.st.cap,shape:cfg.st.shape,out:cfg.st.out,outTr:cfg.st.outTr},it[2],{preset:it[0]});}
      else if(host==='qrMods'){cfg.st.mod=it[0];cfg.st.preset='custom';}
      else if(host==='qrShapes'){cfg.st.shape=it[0];if(it[0]!=='square')cfg.st.frame='none';}
      else cfg.st.eye=it[0],cfg.st.preset='custom';
      saveCfg();applyStyleToUi();schedulePreview();
    }
    function applyStyleToUi(){
      const st=cfg.st;if(!$q('qrFg'))return;
      $q('qrFg').value=st.fg;$q('qrBg').value=st.bg;$q('qrTransp').checked=!!st.transparent;$q('qrGrad').checked=!!st.grad;$q('qrFg2').value=st.fg2;$q('qrGAng').value=String(st.gangle);
      $q('qrEyeOn').checked=!!st.eyeOn;$q('qrEyeCol').value=st.eyeCol;$q('qrLogoText').value=st.logoText||'';$q('qrLogoSize').value=st.logoSize;$q('qrPlate').value=st.plate;$q('qrFrame').value=st.frame;{const dk=window.stampDefaultKey&&stampDefaultKey(st.cap);if(dk)st.cap=stampTr(dk);}$q('qrCap').value=st.cap;$q('qrFrame').disabled=st.shape!=='square';
      $q('qrOutTr').checked=!!st.outTr;$q('qrOutCol').value=st.out;$q('qrOutBox').style.display=st.shape==='square'?'none':'';$q('qrOutColBox').style.display=st.outTr?'none':'';
      $q('qrBg').disabled=!!st.transparent;
      $q('qrFg2Box').style.display=$q('qrGAngBox').style.display=st.grad?'':'none';$q('qrEyeColBox').style.display=st.eyeOn?'':'none';$q('qrCapBox').style.display=st.frame==='caption'?'':'none';
      refreshTiles();
    }
    function stFromUi(){
      const st=cfg.st;
      st.fg=$q('qrFg').value;st.bg=$q('qrBg').value;st.transparent=$q('qrTransp').checked;st.grad=$q('qrGrad').checked;st.fg2=$q('qrFg2').value;st.gangle=+$q('qrGAng').value;
      st.eyeOn=$q('qrEyeOn').checked;st.eyeCol=$q('qrEyeCol').value;st.logoText=$q('qrLogoText').value.trim().slice(0,4);st.logoSize=Math.max(10,Math.min(30,+$q('qrLogoSize').value||22));
      st.plate=$q('qrPlate').value;st.frame=st.shape==='square'?$q('qrFrame').value:'none';st.cap=$q('qrCap').value||'';st.outTr=$q('qrOutTr').checked;st.out=$q('qrOutCol').value;st.preset='custom';
      saveCfg();applyStyleToUi();schedulePreview();
    }
    async function pickLogo(file){
      try{
        const bmp=await loadBitmap(file),w0=bmp.width||bmp.naturalWidth,h0=bmp.height||bmp.naturalHeight,k=Math.min(1,512/Math.max(w0,h0));
        const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w0*k));c.height=Math.max(1,Math.round(h0*k));c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);
        try{if(bmp.close)bmp.close();}catch(_){}
        logoImg=c;cfg.st.logoText='';applyStyleToUi();schedulePreview();
      }catch(e){showNotice(t('Không đọc được ảnh này.'),3000);}
    }

    /* ---------- Tab Tạo ---------- */
    function currentText(){
      if(cfg.kind==='part'){
        const code=val('qrPCode').trim();if(!code)return '';
        const L=[code],prj=val('qrPPrj').trim(),rev=val('qrPRev').trim(),note=val('qrPNote').trim();
        if(prj)L.push('PRJ: '+prj);if(rev)L.push('REV: '+rev);if(note)L.push('NOTE: '+note);
        return L.join('\n');
      }
      return val('qrText').replace(/\r\n/g,'\n');
    }
    function schedulePreview(){clearTimeout(prevTimer);prevTimer=setTimeout(updatePreview,110);}
    function setMakeButtons(on){['qrPng','qrSvg','qrShare','qrCopy'].forEach(id=>{$q(id).disabled=!on;});updateInsHint();}
    function updateInsHint(){
      const b=$q('qrIns'),h=$q('qrInsHint');if(!b)return;
      const pdf=hasPdf();b.disabled=!(curM&&pdf);
      h.textContent=pdf?'':t('Mở một PDF để chèn mã vào trang.');
    }
    async function updatePreview(){
      const seq=++prevSeq,text=currentText(),cv=$q('qrCv'),info=$q('qrInfo'),badge=$q('qrScan');
      if(!text){curM=null;cv.width=cv.height=2;info.textContent='';info.classList.remove('err');badge.textContent='';badge.className='qrScan';setMakeButtons(false);return;}
      try{
        const m=await makeMatrix(text,effEcc());if(seq!==prevSeq)return;
        curM=m;const pv=renderStyled(m,cfg.st,300);cv.width=pv.width;cv.height=pv.height;cv.getContext('2d').drawImage(pv,0,0);
        cv.style.width=Math.min(280,pv.width)+'px';cv.classList.toggle('transp',!!cfg.st.transparent||(cfg.st.shape!=='square'&&!!cfg.st.outTr));
        info.textContent=fmt('Phiên bản {v} · {n}×{n} ô',{v:m.ver,n:m.n})+(effEcc()!==cfg.ecc?' · H':'');info.classList.remove('err');setMakeButtons(true);
        $q('qrStyHint').textContent=styleHints().join(' ');
        badge.className='qrScan';badge.textContent='…';
        const ok=await verifyStyled(m,text);if(seq!==prevSeq)return;
        badge.className='qrScan '+(ok?'ok':'bad');badge.textContent=ok?t('✓ Quét được'):t('⚠ Khó quét — thử tăng độ tương phản, giảm cỡ logo hoặc đổi dạng ô.');
      }catch(e){if(seq!==prevSeq)return;curM=null;cv.width=cv.height=2;info.textContent=e&&e.message||String(e);info.classList.add('err');badge.textContent='';badge.className='qrScan';setMakeButtons(false);}
    }
    const fileSlug=()=>'QR_'+slug(currentText().split('\n')[0]);
    async function savePng(){if(!curM)return;download(await canvasPng(renderStyled(curM,cfg.st,1024)),fileSlug()+'.png','image/png');}
    function saveSvg(){if(!curM)return;download(new TextEncoder().encode(renderSvg(curM,cfg.st,cfg.mm)),fileSlug()+'.svg','image/svg+xml');}
    async function shareQr(){if(!curM)return;await shareBytes(await canvasPng(renderStyled(curM,cfg.st,1024)),fileSlug()+'.png','image/png');}
    async function insertToPdf(){
      if(!curM||!hasPdf()||typeof window.insertImageNow!=='function')return;
      const cv=renderStyled(curM,cfg.st,1024),im=new Image();
      await new Promise((res,rej)=>{im.onload=res;im.onerror=rej;im.src=cv.toDataURL('image/png');});
      close();
      if(!window.insertImageNow(im,null))return;
      try{
        const box=pageBoxInView(),vp=vpages[+box.dataset.idx],a=vp.anns[vp.anns.length-1];
        const sc=+box.dataset.scale||1,pw=box.offsetWidth/sc,ph=box.offsetHeight/sc;
        const w=Math.min(cfg.mm/25.4*72,Math.min(pw,ph)*0.9);
        const hh=w*cv.height/cv.width;a.w=w;a.h=hh;a.x=(pw-w)/2;a.y=(ph-hh)/2;
        redrawOverlay(box);selectImg(box,vp,a);
        showNotice(t('Đã chèn mã QR vào trang — kéo để di chuyển, kéo ô vuông để đổi cỡ.'),5000);
      }catch(e){console.warn('QR: chỉnh cỡ lỗi',e);}
    }

    /* ---------- Tab Đọc ---------- */
    function syncReadUi(){
      const pdf=hasPdf();
      $q('qrReadPage').disabled=!pdf;$q('qrReadAll').disabled=!pdf;$q('qrPage').disabled=!pdf;
      if(pdf){
        $q('qrPage').max=pdfDoc.numPages;
        let cur=1;try{if(typeof rcViewPage==='function')cur=rcViewPage()+1;}catch(_){}
        $q('qrPage').value=Math.max(1,Math.min(pdfDoc.numPages,cur));
      }else $q('qrPage').value='';
      if(!$q('qrResults').children.length&&!$q('qrReadStatus').textContent)setStatus(pdf?'':t('Hãy mở một PDF hoặc chọn ảnh.'));
    }
    function setStatus(msg,err){const s=$q('qrReadStatus');s.textContent=msg||'';s.classList.toggle('err',!!err);}
    function setBusy(on){busy=on;cancelFlag=false;$q('qrStop').hidden=!on;['qrReadPage','qrReadAll','qrReadImg','qrCam'].forEach(id=>{const e=$q(id);if(e)e.disabled=on||(id!=='qrReadImg'&&id!=='qrCam'&&!hasPdf());});}

    function maskRect(id,loc){
      const xs=[loc.topLeftCorner.x,loc.topRightCorner.x,loc.bottomLeftCorner.x,loc.bottomRightCorner.x],ys=[loc.topLeftCorner.y,loc.topRightCorner.y,loc.bottomLeftCorner.y,loc.bottomRightCorner.y];
      const pad=6,x0=Math.max(0,Math.floor(Math.min(...xs))-pad),x1=Math.min(id.width-1,Math.ceil(Math.max(...xs))+pad),y0=Math.max(0,Math.floor(Math.min(...ys))-pad),y1=Math.min(id.height-1,Math.ceil(Math.max(...ys))+pad);
      const d=id.data;
      for(let y=y0;y<=y1;y++){let i=(y*id.width+x0)*4;for(let x=x0;x<=x1;x++,i+=4){d[i]=d[i+1]=d[i+2]=255;d[i+3]=255;}}
    }
    function scanData(id,invert,max){
      const texts=[],sizes=[];
      for(let k=0;k<(max||12);k++){
        const r=window.jsQR(id.data,id.width,id.height,{inversionAttempts:invert?'attemptBoth':'dontInvert'});
        if(!r)break;
        let txt=r.data;
        if(!txt&&r.binaryData&&r.binaryData.length){try{txt=new TextDecoder('utf-8').decode(Uint8Array.from(r.binaryData));}catch(_){}}
        if(txt){texts.push(txt);const L=r.location,dx=L.topRightCorner.x-L.topLeftCorner.x,dy=L.topRightCorner.y-L.topLeftCorner.y;sizes.push(Math.hypot(dx,dy));}
        maskRect(id,r.location);
      }
      return {texts,sizes};
    }
    /* Quét một canvas. jsQR đọc rất tốt khi trong khung chỉ có MỘT mã, nhưng dễ bỏ sót khi có nhiều mã (tờ nhãn, bản vẽ nhiều QR).
       Cách làm: (1) quét cả ảnh, mã đọc được thì tô trắng; (2) nếu ảnh lớn, quét thêm bằng CỬA SỔ TRƯỢT cỡ ~1,25–1,8 lần cạnh mã
       (cỡ mã đoán từ lần đọc đầu; chưa có thì thử 300/450/200/700/1000 px), bước nhảy 1/3 cửa sổ; cửa sổ gần như trắng (ít mực) bị bỏ qua;
       có trần thời gian để máy yếu không bị treo; (3) thử nhiều tỉ lệ thu nhỏ: ảnh quá nét/nhiễu đôi khi chỉ đọc được sau khi thu nhỏ. */
    function cropData(id,x,y,w,h){
      const out=new ImageData(w,h),W=id.width,d=id.data,o=out.data;
      for(let r=0;r<h;r++)o.set(d.subarray(((y+r)*W+x)*4,((y+r)*W+x+w)*4),r*w*4);
      return out;
    }
    function darkIntegral(id){
      const W=id.width,H=id.height,d=id.data,I=new Uint32Array((W+1)*(H+1));
      for(let y=0;y<H;y++){let row=0,i=y*W*4;const base=(y+1)*(W+1),prev=y*(W+1);
        for(let x=0;x<W;x++,i+=4){if((d[i]*3+d[i+1]*6+d[i+2])<1400)row++;I[base+x+1]=I[prev+x+1]+row;}}
      return (x,y,w,h)=>{const s=W+1;return I[(y+h)*s+x+w]-I[y*s+x+w]-I[(y+h)*s+x]+I[y*s+x];};
    }
    async function scanCanvas(cv,opt){
      opt=opt||{};await libScan();
      const res=[],t0=performance.now(),budget=opt.budget||9000;let qrSize=0;
      const add=o=>o.texts.forEach((x,i)=>{if(!res.includes(x))res.push(x);const z=o.sizes[i];if(z&&(!qrSize||z<qrSize))qrSize=z;});
      for(const sc of (opt.scales||[1])){
        let c=cv;
        if(sc!==1){c=document.createElement('canvas');c.width=Math.max(60,Math.round(cv.width*sc));c.height=Math.max(60,Math.round(cv.height*sc));const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(cv,0,0,c.width,c.height);}
        const W=c.width,H=c.height,inv=!!opt.invert,full=c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H);
        add(scanData(full,inv,opt.max));
        if(opt.tiles!==false&&(W>1100||H>1100)){
          const dark=darkIntegral(full);                 // `full` đã được tô trắng ở các mã đọc được → cửa sổ trùng mã cũ bị bỏ qua
          const sweep=async(w,frac)=>{
            const st=Math.max(50,Math.round(w*frac));
            for(let y=0;y<H;y+=st){
              for(let x=0;x<W;x+=st){
                const ww=Math.min(w,W-x),hh=Math.min(w,H-y);if(ww<w*0.5||hh<w*0.5)continue;
                if(dark(x,y,ww,hh)<0.05*ww*hh)continue;
                add(scanData(cropData(full,x,y,ww,hh),inv,opt.max));
              }
              if(cancelFlag||performance.now()-t0>budget)return false;
              await yieldUi();
            }
            return true;
          };
          const refine=async()=>{for(const m of [1.5,1.8,1.25]){const w=Math.round(qrSize*m);if(w<80)continue;if(!(await sweep(w,0.34)))return false;}return true;};
          if(qrSize)await refine();
          else{
            for(const w of [300,450,200,700,1000]){
              if(w>Math.max(W,H)&&w!==300)continue;
              if(!(await sweep(w,0.5)))break;
              if(qrSize){await refine();break;}
            }
          }
        }
        if(res.length)break;
        await yieldUi();if(cancelFlag||performance.now()-t0>budget)break;
      }
      return res;
    }
    async function renderPdfPage(n,scale,tile){
      const page=await pdfDoc.getPage(n);
      const vp=page.getViewport({scale,offsetX:tile?-tile.x:0,offsetY:tile?-tile.y:0});
      const cv=document.createElement('canvas');cv.width=tile?tile.w:Math.ceil(vp.width);cv.height=tile?tile.h:Math.ceil(vp.height);
      await page.render({canvasContext:cv.getContext('2d'),viewport:vp,background:'#ffffff'}).promise;
      return cv;
    }
    async function scanPdfPage(n,deep,prog){
      const page=await pdfDoc.getPage(n),v1=page.getViewport({scale:1}),long=Math.max(v1.width,v1.height);
      const fastScale=Math.min(3,Math.max(0.6,2800/long));
      let cv=await renderPdfPage(n,fastScale);
      const found=await scanCanvas(cv,{scales:[1,0.6]});
      cv.width=cv.height=0;
      if(!deep)return found;
      /* Quét kỹ: chia trang thành các mảnh ~1800px ở độ nét cao (tối đa 36 mảnh), chồng nhau 15%. */
      const TILE=1800,OV=0.15,STEP=Math.round(TILE*(1-OV));
      let sc=3;const maxTiles=36;
      const tilesAt=s=>Math.ceil(v1.width*s/STEP)*Math.ceil(v1.height*s/STEP);
      while(sc>fastScale*1.2&&tilesAt(sc)>maxTiles)sc*=0.9;
      if(sc<=fastScale*1.2)return found;
      const W=Math.ceil(v1.width*sc),H=Math.ceil(v1.height*sc),tiles=[];
      for(let y=0;y<H;y+=STEP)for(let x=0;x<W;x+=STEP)tiles.push({x,y,w:Math.min(TILE,W-x),h:Math.min(TILE,H-y)});
      let i=0;
      for(const tl of tiles){
        if(cancelFlag)break;i++;
        if(prog)prog(i,tiles.length);
        if(tl.w<40||tl.h<40)continue;
        const tc=await renderPdfPage(n,sc,tl);
        const f=await scanCanvas(tc,{scales:[1],tiles:false});
        tc.width=tc.height=0;
        f.forEach(x=>{if(!found.includes(x))found.push(x);});
        await yieldUi();
      }
      return found;
    }
    async function readPdf(all){
      if(busy||!hasPdf())return;
      const total=pdfDoc.numPages;let pages;
      if(all)pages=Array.from({length:total},(_,i)=>i+1);
      else{const n=Math.max(1,Math.min(total,Math.round(+$q('qrPage').value)||1));pages=[n];}
      clearResults();setBusy(true);const deep=$q('qrDeep').checked;let count=0;
      try{
        for(let i=0;i<pages.length;i++){
          if(cancelFlag)break;
          const n=pages[i];
          setStatus(fmt('Đang đọc trang {a}/{b}…',{a:n,b:total}));await yieldUi();
          const f=await scanPdfPage(n,deep,(c,d)=>setStatus(fmt('Đang quét kỹ trang {a}/{b} — mảnh {c}/{d}…',{a:n,b:total,c,d})));
          f.forEach(x=>{addResult(x,t('Trang')+' '+n);count++;});
        }
        setStatus(cancelFlag?t('Đã dừng.'):(count?fmt('Tìm thấy {n} mã QR.',{n:count}):t('Không tìm thấy mã QR. Thử bật “Quét kỹ” hoặc dùng ảnh gần và rõ hơn.')));
      }catch(e){console.error(e);setStatus(e&&e.message||String(e),true);}
      finally{setBusy(false);}
    }
    async function loadBitmap(file){
      if(window.createImageBitmap){try{return await createImageBitmap(file);}catch(_){}}
      return await new Promise((res,rej)=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{URL.revokeObjectURL(u);res(im);};im.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('img'));};im.src=u;});
    }
    async function readImage(file){
      if(busy)return;clearResults();setBusy(true);setStatus(t('Đang đọc ảnh…'));
      try{
        let bmp;try{bmp=await loadBitmap(file);}catch(_){throw new Error(t('Không đọc được ảnh này.'));}
        const w0=bmp.width||bmp.naturalWidth,h0=bmp.height||bmp.naturalHeight,k=Math.min(1,2600/Math.max(w0,h0));
        const cv=document.createElement('canvas');cv.width=Math.max(1,Math.round(w0*k));cv.height=Math.max(1,Math.round(h0*k));
        const cx=cv.getContext('2d');cx.fillStyle='#fff';cx.fillRect(0,0,cv.width,cv.height);cx.drawImage(bmp,0,0,cv.width,cv.height);
        try{if(bmp.close)bmp.close();}catch(_){}
        const f=await scanCanvas(cv,{invert:true,scales:[1,0.7,0.5,0.35]});
        f.forEach(x=>addResult(x,t('Mã QR')));
        setStatus(f.length?fmt('Tìm thấy {n} mã QR.',{n:f.length}):t('Không tìm thấy mã QR. Thử bật “Quét kỹ” hoặc dùng ảnh gần và rõ hơn.'));
      }catch(e){setStatus(e&&e.message||String(e),true);}
      finally{setBusy(false);}
    }
    function clearResults(){$q('qrResults').textContent='';}
    const isLink=s=>/^https?:\/\/\S+$/i.test(String(s).trim());
    function addResult(text,srcLabel){
      const box=document.createElement('div');box.className='qrItem';
      const s=document.createElement('div');s.className='src';s.textContent=srcLabel;
      const pre=document.createElement('pre');pre.textContent=text;
      const acts=document.createElement('div');acts.className='acts';
      const mk=(label,fn)=>{const b=document.createElement('button');b.type='button';b.className='qrBtn';b.textContent=label;b.onclick=fn;acts.appendChild(b);return b;};
      mk(t('Sao chép'),()=>copyText(text));
      if(isLink(text))mk(t('Mở liên kết'),()=>{
        if(!confirm(t('Mở liên kết này?')+'\n\n'+text))return;
        const a=document.createElement('a');a.href=text.trim();a.target='_blank';a.rel='noopener noreferrer';document.body.appendChild(a);a.click();a.remove();
      });
      mk(t('+ Nhãn'),()=>{const L=$q('qrList');L.value=(L.value&&!/\n$/.test(L.value)?L.value+'\n':L.value)+String(text).split('\n')[0];showNotice(t('Đã thêm vào danh sách in nhãn.'),2200);});
      box.appendChild(s);box.appendChild(pre);box.appendChild(acts);$q('qrResults').appendChild(box);
    }

    /* ---------- Quét bằng camera (v2.97) ----------
       - Chỉ chạy khi người dùng bấm nút; hỏi quyền camera lúc đó (Android: hộp hỏi quyền của hệ thống).
       - Đọc ngay trên máy bằng jsQR; KHÔNG lưu ảnh, KHÔNG gửi đi đâu. Thấy mã đầu tiên thì dừng camera, hiện kết quả.
       - Không tự mở liên kết (bấm "Mở liên kết" còn hỏi xác nhận như các cách đọc khác).
       - Camera luôn được tắt khi: đóng bảng QR, bấm Back, app xuống nền, lỗi. */
    let camStream=null,camRaf=0,camLayer=null,camVideo=null,camStarting=false,camTick=0,camCv=null,camLast=0,camTorchOn=false;
    const camIsOpen=()=>!!camLayer&&camLayer.classList.contains('open');
    function camMsg(m,err){if(!camLayer)return;const e=camLayer.querySelector('.cmMsg');e.textContent=m||'';e.classList.toggle('err',!!err);}
    function camBuild(){
      if(camLayer)return;
      camLayer=document.createElement('div');camLayer.id='qrCamLayer';camLayer.setAttribute('role','dialog');
      camLayer.innerHTML='<video class="cmVid" playsinline muted autoplay></video><div class="cmFrame"></div>'+
        '<div class="cmTop"><button type="button" class="cmBtn" id="qrCamTorch" hidden></button><button type="button" class="cmBtn cmClose" id="qrCamClose"></button></div>'+
        '<div class="cmMsg" role="status"></div>';
      document.body.appendChild(camLayer);
      camVideo=camLayer.querySelector('video');camVideo.muted=true;
      $q('qrCamClose').onclick=()=>camStop();
      $q('qrCamTorch').onclick=()=>camTorch();
    }
    function camStop(){
      if(camRaf){try{cancelAnimationFrame(camRaf);}catch(_){}camRaf=0;}
      const st=camStream;camStream=null;
      if(st){try{st.getTracks().forEach(x=>x.stop());}catch(_){}}
      if(camVideo){try{camVideo.pause();}catch(_){}try{camVideo.srcObject=null;}catch(_){}}
      if(camLayer)camLayer.classList.remove('open');
      camTorchOn=false;
    }
    async function camTorch(){
      try{
        const tr=camStream&&camStream.getVideoTracks()[0];if(!tr)return;
        camTorchOn=!camTorchOn;await tr.applyConstraints({advanced:[{torch:camTorchOn}]});
      }catch(e){camTorchOn=false;}
    }
    async function camStart(){
      if(busy||camIsOpen()||camStarting)return;
      if(!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)){setStatus(t('Thiết bị hoặc trình duyệt này không hỗ trợ quét bằng camera.'),true);return;}
      camStarting=true;
      try{
        await libScan();
        camBuild();clearResults();setStatus('');
        $q('qrCamClose').textContent=t('Đóng');$q('qrCamTorch').textContent='🔦 '+t('Đèn');$q('qrCamTorch').hidden=true;
        camLayer.classList.add('open');camMsg(t('Đang bật camera…'));
        let st;
        try{st=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}}});}
        catch(e){
          if(e&&(e.name==='OverconstrainedError'||e.name==='ConstraintNotSatisfiedError'))st=await navigator.mediaDevices.getUserMedia({audio:false,video:true});
          else throw e;
        }
        if(!camIsOpen()){try{st.getTracks().forEach(x=>x.stop());}catch(_){}return;}   // người dùng đã đóng trong lúc chờ cấp quyền
        camStream=st;camVideo.srcObject=st;
        try{await camVideo.play();}catch(_){}
        try{const tr=st.getVideoTracks()[0],cap=tr&&tr.getCapabilities?tr.getCapabilities():null;if(cap&&cap.torch)$q('qrCamTorch').hidden=false;}catch(_){}
        camMsg(t('Đưa mã QR vào khung. Camera chỉ dùng để đọc mã ngay trên máy, không lưu ảnh và không gửi đi.'));
        camTick=0;camLast=0;camLoop();
      }catch(e){
        const n=e&&e.name;camStop();
        setStatus(n==='NotAllowedError'||n==='SecurityError'?t('Chưa được cấp quyền camera. Hãy cho phép camera cho Easy PDF rồi thử lại.')
          :(n==='NotFoundError'||n==='DevicesNotFoundError')?t('Không tìm thấy camera trên thiết bị này.')
          :t('Không bật được camera (có thể đang được ứng dụng khác dùng).'),true);
      }finally{camStarting=false;}
    }
    function camLoop(){
      if(!camStream)return;
      camRaf=requestAnimationFrame(()=>{
        if(!camStream)return;
        const v=camVideo,now=performance.now();
        if(v.readyState>=2&&v.videoWidth>0&&now-camLast>110){
          camLast=now;
          try{
            const k=Math.min(1,800/Math.max(v.videoWidth,v.videoHeight));
            const w=Math.max(1,Math.round(v.videoWidth*k)),h=Math.max(1,Math.round(v.videoHeight*k));
            if(!camCv)camCv=document.createElement('canvas');
            if(camCv.width!==w||camCv.height!==h){camCv.width=w;camCv.height=h;}
            const cx=camCv.getContext('2d',{willReadFrequently:true});
            cx.drawImage(v,0,0,w,h);
            const id=cx.getImageData(0,0,w,h);camTick++;
            const r=window.jsQR(id.data,w,h,{inversionAttempts:camTick%3===0?'attemptBoth':'dontInvert'});
            let txt=r&&r.data;
            if(r&&!txt&&r.binaryData&&r.binaryData.length){try{txt=new TextDecoder('utf-8').decode(Uint8Array.from(r.binaryData));}catch(_){}}
            if(txt){camFound(txt);return;}
          }catch(e){console.warn('QR camera:',e);}
        }
        camLoop();
      });
    }
    function camFound(txt){
      try{if(navigator.vibrate)navigator.vibrate(60);}catch(_){}
      camStop();clearResults();addResult(txt,t('Camera'));
      setStatus(fmt('Tìm thấy {n} mã QR.',{n:1}));
    }
    document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')camStop();});
    window.addEventListener('pagehide',()=>camStop());

    /* ---------- Tab In nhãn ---------- */
    function parseList(text){
      const out=[];
      String(text||'').split(/\r?\n/).forEach(line=>{
        const l=line.trim();if(!l)return;
        const m=l.match(/^([^|\t]*)[|\t]\s*(.*)$/);
        const code=(m?m[1]:l).trim(),desc=(m?m[2]:'').trim();
        if(code)out.push({code,desc});
      });
      return out;
    }
    function readLabelCfg(){
      cfg.lt=val('qrLTitle');cfg.lp=val('qrLPrefix');cfg.lmode=val('qrLMode');cfg.lecc=val('qrLEcc');cfg.paper=val('qrPaper');cfg.preset=val('qrPreset');
      cfg.lw=Math.max(15,Math.min(200,+val('qrLw')||70));cfg.lh=Math.max(15,Math.min(200,+val('qrLh')||37));
      cfg.copies=Math.max(1,Math.min(50,Math.round(+val('qrCopies')||1)));cfg.dpi=(+val('qrDpi')===200)?200:300;cfg.border=$q('qrBorder').checked;saveCfg();
    }
    function labelItems(c){
      const base=parseList(val('qrList')),out=[];
      for(const it of base){
        const text=(c.lp||'')+it.code+(c.lmode==='both'&&it.desc?'\n'+it.desc:'');
        for(let k=0;k<c.copies;k++)out.push({code:it.code,desc:it.desc,text});
      }
      return out;
    }
    function layout(c){
      const W=c.paper==='l'?297:210,H=c.paper==='l'?210:297,m=4.5,g=1.5;
      const cols=Math.floor((W-2*m+g)/(c.lw+g)),rows=Math.floor((H-2*m+g)/(c.lh+g));
      return {W,H,m,g,cols:Math.max(0,cols),rows:Math.max(0,rows),per:Math.max(0,cols)*Math.max(0,rows)};
    }
    let lblSeq=0,lblTimer=0;
    function updateLabelInfo(){
      if(!$q('qrLblInfo'))return;
      clearTimeout(lblTimer);lblTimer=setTimeout(renderLabelPreview,140);
    }
    async function renderLabelPreview(){
      const seq=++lblSeq,c=Object.assign({},cfg),L=layout(c),info=$q('qrLblInfo'),cv=$q('qrLblCv');
      const items=labelItems(c);
      const dis=!items.length||L.per<1;['qrLblSave','qrLblView','qrLblShare'].forEach(id=>{$q(id).disabled=dis;});
      if(L.per<1){info.textContent=t('Cỡ nhãn không vừa trang giấy.');info.classList.add('err');cv.width=cv.height=2;return;}
      info.classList.remove('err');
      if(!items.length){info.textContent=t('Chưa có nhãn nào — nhập danh sách mã ở trên.');cv.width=cv.height=2;return;}
      info.textContent=fmt('{n} nhãn · {c} nhãn/tờ · {p} tờ',{n:items.length,c:L.per,p:Math.ceil(items.length/L.per)});
      try{
        const slice=items.slice(0,L.per),ms=await Promise.all(slice.map(it=>makeMatrix(it.text,c.lecc)));if(seq!==lblSeq)return;
        const sheet=drawSheet(c,L,slice,ms,70);cv.width=sheet.width;cv.height=sheet.height;cv.getContext('2d').drawImage(sheet,0,0);
      }catch(e){info.textContent=e&&e.message||String(e);info.classList.add('err');}
    }
    function fitText(ctx,s,maxW){
      if(ctx.measureText(s).width<=maxW)return s;
      let lo=0,hi=s.length;
      while(lo<hi){const mid=(lo+hi+1)>>1;if(ctx.measureText(s.slice(0,mid)+'…').width<=maxW)lo=mid;else hi=mid-1;}
      return s.slice(0,lo)+'…';
    }
    function wrapText(ctx,s,maxW,maxLines){
      const words=String(s).split(/\s+/).filter(Boolean),lines=[];let cur='';
      for(const w of words){
        const test=cur?cur+' '+w:w;
        if(ctx.measureText(test).width<=maxW){cur=test;continue;}
        if(cur){lines.push(cur);cur='';}
        let rest=w;
        while(ctx.measureText(rest).width>maxW&&rest.length>1){let k=rest.length-1;while(k>1&&ctx.measureText(rest.slice(0,k)).width>maxW)k--;lines.push(rest.slice(0,k));rest=rest.slice(k);}
        cur=rest;
      }
      if(cur)lines.push(cur);
      if(lines.length>maxLines){lines.length=maxLines;lines[maxLines-1]=fitText(ctx,lines[maxLines-1].replace(/…$/,'')+'…',maxW);}
      return lines;
    }
    const FAM='"Segoe UI",Roboto,Arial,"Noto Sans","Helvetica Neue",sans-serif';
    function drawOneLabel(ctx,x,y,w,h,it,m,c,k){
      if(c.border){ctx.strokeStyle='#9aa3af';ctx.lineWidth=Math.max(1,0.15*k);ctx.strokeRect(x+0.5,y+0.5,w-1,h-1);}
      const pad=Math.max(1.6*k,Math.min(w,h)*0.05),horiz=w>=1.5*h;
      let qs,qx,qy,tx,ty,tw,th;
      if(horiz){qs=h-2*pad;qx=x+pad;qy=y+pad;tx=qx+qs+pad*0.8;ty=y+pad;tw=x+w-pad-tx;th=h-2*pad;}
      else{qs=Math.min(w-2*pad,h*0.62);qx=x+(w-qs)/2;qy=y+pad;tx=x+pad;ty=qy+qs+pad*0.4;tw=w-2*pad;th=y+h-pad-ty;}
      const quiet=2,mp=Math.max(1,Math.floor(qs/(m.n+2*quiet))),tot=mp*(m.n+2*quiet);
      drawMatrix(ctx,m,Math.round(qx+(qs-tot)/2),Math.round(qy+(qs-tot)/2),mp,quiet,'#000','#fff');
      /* chữ: tiêu đề nhỏ, mã lớn (tự co), mô tả tối đa 3 dòng; cả khối căn giữa theo chiều dọc */
      const unit=horiz?h:h*0.9;ctx.textBaseline='top';ctx.textAlign=horiz?'left':'center';
      const cx=horiz?tx:tx+tw/2;
      const blocks=[];
      if(c.lt){const fs=Math.max(6*k/3,unit*0.11);ctx.font='600 '+fs+'px '+FAM;blocks.push({s:fitText(ctx,c.lt,tw),fs,font:ctx.font,color:'#555',gap:fs*0.35});}
      let fs=unit*(horiz?0.30:0.22);const minFs=unit*0.11;
      ctx.font='bold '+fs+'px '+FAM;while(fs>minFs&&ctx.measureText(it.code).width>tw){fs*=0.92;ctx.font='bold '+fs+'px '+FAM;}
      const codeLines=ctx.measureText(it.code).width>tw?wrapText(ctx,it.code,tw,2):[it.code];
      codeLines.forEach((ln,i)=>blocks.push({s:ln,fs,font:'bold '+fs+'px '+FAM,color:'#000',gap:i===codeLines.length-1?fs*0.3:fs*0.05}));
      if(it.desc){
        const dfs=Math.max(5*k/3,unit*0.115);ctx.font=dfs+'px '+FAM;
        let used=blocks.reduce((a,b)=>a+b.fs*1.12+b.gap,0);
        const maxLines=Math.max(1,Math.min(3,Math.floor((th-used)/(dfs*1.2))));
        wrapText(ctx,it.desc,tw,maxLines).forEach(ln=>blocks.push({s:ln,fs:dfs,font:dfs+'px '+FAM,color:'#333',gap:dfs*0.1}));
      }
      let totalH=blocks.reduce((a,b)=>a+b.fs*1.12+b.gap,0),cy=ty+Math.max(0,(th-totalH)/2);
      for(const b of blocks){ctx.font=b.font;ctx.fillStyle=b.color;ctx.fillText(b.s,cx,cy);cy+=b.fs*1.12+b.gap;}
    }
    function drawSheet(c,L,slice,ms,dpi){
      const k=dpi/25.4,cv=document.createElement('canvas');cv.width=Math.round(L.W*k);cv.height=Math.round(L.H*k);
      const ctx=cv.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,cv.width,cv.height);
      const gridW=L.cols*c.lw+(L.cols-1)*L.g,gridH=L.rows*c.lh+(L.rows-1)*L.g,x0=(L.W-gridW)/2,y0=(L.H-gridH)/2;
      slice.forEach((it,i)=>{
        const col=i%L.cols,row=Math.floor(i/L.cols);
        drawOneLabel(ctx,Math.round((x0+col*(c.lw+L.g))*k),Math.round((y0+row*(c.lh+L.g))*k),Math.round(c.lw*k),Math.round(c.lh*k),it,ms[i],c,k);
      });
      return cv;
    }
    async function buildLabelPdf(c,items,onProgress){
      const L=layout(c);if(L.per<1)throw new Error(t('Cỡ nhãn không vừa trang giấy.'));
      const pages=Math.ceil(items.length/L.per),pdf=await PDFLib.PDFDocument.create();
      for(let p=0;p<pages;p++){
        if(onProgress)onProgress(p+1,pages);await yieldUi();
        const slice=items.slice(p*L.per,(p+1)*L.per),ms=await Promise.all(slice.map(it=>makeMatrix(it.text,c.lecc)));
        const cv=drawSheet(c,L,slice,ms,c.dpi),png=await pdf.embedPng(await canvasPng(cv));
        const pg=pdf.addPage([L.W/25.4*72,L.H/25.4*72]);pg.drawImage(png,{x:0,y:0,width:pg.getWidth(),height:pg.getHeight()});
        cv.width=cv.height=0;
      }
      pdf.setTitle('Nhan QR');pdf.setProducer('EasyPDF');
      return {bytes:await pdf.save(),pages,per:L.per};
    }
    function lblStatus(msg,err){const s=$q('qrLblStatus');s.textContent=msg||'';s.classList.toggle('err',!!err);}
    async function labelAction(kind){
      if(busy)return;readLabelCfg();
      const c=Object.assign({},cfg),items=labelItems(c);
      if(!items.length){lblStatus(t('Chưa có nhãn nào — nhập danh sách mã ở trên.'),true);return;}
      if(items.length>MAX_LABELS){lblStatus(fmt('Tối đa {n} nhãn mỗi lần.',{n:MAX_LABELS}),true);return;}
      busy=true;['qrLblSave','qrLblView','qrLblShare'].forEach(id=>{$q(id).disabled=true;});
      try{
        const r=await buildLabelPdf(c,items,(a,b)=>lblStatus(fmt('Đang tạo tờ {a}/{b}…',{a,b})));
        labelBytes=r.bytes;labelName='Nhan_QR_'+items.length+'_nhan_'+stamp()+'.pdf';
        lblStatus(fmt('Đã tạo PDF nhãn ({n} nhãn, {p} tờ).',{n:items.length,p:r.pages}));
        if(kind==='save')download(labelBytes,labelName,'application/pdf');
        else if(kind==='share')await shareBytes(labelBytes,labelName,'application/pdf');
        else if(kind==='view'){close();await openAny(new File([labelBytes],labelName,{type:'application/pdf'}));}
      }catch(e){console.error(e);lblStatus(e&&e.message||String(e),true);}
      finally{busy=false;updateLabelInfo();}
    }
    /* Nhập từ Excel / CSV */
    let sheetRows=null;
    async function importSheet(file){
      try{
        const X=await loadLib('xlsx.js',()=>window.XLSX,null);let wb;   /* nạp lười khi bấm nhập; không tải lúc mở app */
        if(/\.(csv|txt)$/i.test(file.name)){wb=X.read(new TextDecoder('utf-8').decode(await file.arrayBuffer()).replace(/^\uFEFF/,''),{type:'string'});}
        else wb=X.read(await file.arrayBuffer(),{type:'array'});
        const ws=wb.Sheets[wb.SheetNames[0]];
        sheetRows=X.utils.sheet_to_json(ws,{header:1,raw:false,defval:''}).filter(r=>r.some(v=>String(v).trim()!==''));
        if(!sheetRows.length)throw new Error('empty');
        const cols=Math.max(...sheetRows.slice(0,50).map(r=>r.length)),first=sheetRows[0];
        const colName=i=>{let s='',n=i+1;while(n>0){s=String.fromCharCode(65+(n-1)%26)+s;n=Math.floor((n-1)/26);}return s;};
        const mkOpt=(i)=>'<option value="'+i+'">'+colName(i)+(String(first[i]||'').trim()?': '+String(first[i]).trim().slice(0,18).replace(/[<&>"]/g,''):'')+'</option>';
        let o='';for(let i=0;i<cols;i++)o+=mkOpt(i);
        $q('qrColCode').innerHTML=o;$q('qrColDesc').innerHTML='<option value="-1">'+t('(không có)')+'</option>'+o;
        $q('qrColDesc').value=cols>1?'1':'-1';
        $q('qrHdr').checked=sheetRows.length>1&&first.every(v=>isNaN(parseFloat(v))||String(v).trim()==='')&&first.some(v=>String(v).trim()!=='')&&/[A-Za-zÀ-ỹ]{3,}/.test(String(first[0]||''))&&/(ma|mã|code|id|stt|tên|ten|name|mô tả|mo ta|desc)/i.test(first.map(String).join(' '));
        $q('qrXlsMap').hidden=false;applySheet();
      }catch(e){console.warn('QR: nhập Excel lỗi',e);lblStatus(t('Không đọc được file Excel/CSV này.'),true);}
    }
    function applySheet(){
      if(!sheetRows)return;
      const ci=+$q('qrColCode').value,di=+$q('qrColDesc').value,skip=$q('qrHdr').checked?1:0,lines=[];
      sheetRows.slice(skip).forEach(r=>{
        const code=String(r[ci]===undefined?'':r[ci]).trim().replace(/[|\t\r\n]+/g,' '),desc=di>=0?String(r[di]===undefined?'':r[di]).trim().replace(/[|\t\r\n]+/g,' '):'';
        if(code)lines.push(desc?code+' | '+desc:code);
      });
      $q('qrList').value=lines.join('\n');
      lblStatus(fmt('Đã nhập {n} dòng.',{n:lines.length}));updateLabelInfo();
    }

    /* ---------- Điểm vào ---------- */
    document.addEventListener('click',e=>{
      const b=e.target&&e.target.closest?e.target.closest('#btnQrHome,#tabQr'):null;
      if(b){e.stopPropagation();open('make');}
    },true);
    /* Nút Back của Android: đóng bảng QR trước */
    const prevBack=window.easyHandleBack,prevNeed=window.easyBackInterceptNeeded;
    window.easyHandleBack=function(){if(camIsOpen()){camStop();return true;}if(isOpen()){close();return true;}return prevBack?prevBack.apply(this,arguments):false;};
    window.easyBackInterceptNeeded=function(){if(isOpen()||camIsOpen())return true;return prevNeed?prevNeed.apply(this,arguments):false;};
    window.easyQrOpen=open;
    window.easyQr={open,close,isOpen,makeMatrix,matrixCanvas,matrixSvg,renderStyled,renderSvg,ST_DEF,ST_PRESETS,verifyStyled,setLogo:c=>{logoImg=c;},scanCanvas,scanPdfPage,readImage,buildLabelPdf,parseList,layout,labelItems,cfg,_state:()=>({curM,curTab,busy})};
    try{if(window.easyOxFid)easyOxFid.i18n();if(window.easyOwFid)easyOwFid.i18n();if(window.easyDocFid)easyDocFid.i18n();}catch(_){}   /* v2.94: bản dịch của Excel giống bản gốc (I18N bị nạp lại ở module giữa) */
    try{i18nApply();}catch(_){}
  })();