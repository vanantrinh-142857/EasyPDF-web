

  /* ---------- Nút tròn của chế độ Word/Excel ---------- */
  const OF_PAGES_W=[
    {name:'Định dạng',tiles:[
      ['edit','✎','Bật/tắt sửa'],['bold','𝐁','Đậm'],['italic','𝐼','Nghiêng'],
      ['under','U̲','Gạch chân'],['font','🅵','Phông chữ'],['size','🔠','Cỡ chữ'],
      ['color','🎨','Màu chữ'],['undo','↶','Hoàn tác'],['redo','↷','Làm lại']]},
    {name:'Bố cục & lưu',tiles:[
      ['left','⬅','Căn trái'],['center','↔','Căn giữa'],['right','➡','Căn phải'],
      ['ul','•','Gạch đầu dòng'],['zin','A+','Chữ to'],['zout','A−','Chữ nhỏ'],
      ['save','💾','Lưu tài liệu'],['pdf','📄','Xuất PDF'],['close','✕','Đóng']]}
  ];
  const OF_PAGES_X=[
    {name:'Sửa bảng',tiles:[
      ['edit','✎','Bật/tắt sửa'],['rowa','⬇','Thêm dòng dưới'],['rowb','⬆','Thêm dòng trên'],
      ['rowd','🗑','Xóa dòng'],['undo','↶','Hoàn tác'],['redo','↷','Làm lại'],
      ['zin','A+','Chữ to'],['zout','A−','Chữ nhỏ'],['save','💾','Lưu tài liệu']]},
    {name:'Cột & tệp',tiles:[
      ['cola','➡','Thêm cột'],['cold','🗑','Xóa cột'],['pdf','📄','Xuất PDF'],
      ['open','📂','Mở file khác'],['close','✕','Đóng']]}
  ];
  const OF_PAGES_P=[
    {name:'Xem',tiles:[
      ['zin','A+','Chữ to'],['zout','A−','Chữ nhỏ'],['pdf','📄','Xuất PDF'],
      ['open','📂','Mở file khác'],['close','✕','Đóng']]}
  ];
  function ofBuildMenu(kind){
    const pages=(kind==='op')?OF_PAGES_P:(kind==='ow')?OF_PAGES_W:OF_PAGES_X;
    const wrap=$('ofPages');wrap.innerHTML='';
    pages.forEach(p=>{
      const d=document.createElement('div');
      d.className='ofPage';d.dataset.name=p.name;
      p.tiles.forEach(([a,ic,lb])=>{
        const b=document.createElement('button');
        b.dataset.oa=a;b.innerHTML='<i>'+ic+'</i>'+T(lb);b.title=T(lb);
        d.appendChild(b);
      });
      wrap.appendChild(d);
    });
    const dots=$('ofDots');dots.innerHTML='';
    pages.forEach(()=>dots.appendChild(document.createElement('span')));
    ofSync(0);
  }
  function ofIdx(){const w=$('ofPages');return Math.max(0,Math.round(w.scrollLeft/(w.clientWidth||234)));}
  function ofGo(i,sm){
    const w=$('ofPages'),n=w.querySelectorAll('.ofPage').length;
    i=Math.max(0,Math.min(n-1,i));
    w.scrollTo({left:i*(w.clientWidth||234),behavior:sm?'smooth':'auto'});
    ofSync(i);
  }
  function ofSync(i){
    if(i==null)i=ofIdx();
    const pages=[...$('ofPages').querySelectorAll('.ofPage')];
    [...$('ofDots').children].forEach((d,k)=>d.classList.toggle('on',k===i));
    $('ofName').textContent=pages[i]?T(pages[i].dataset.name||''):'';
    LS.set('ccpdf_ofpage',String(i));
    const eb=$('ofPages').querySelector('button[data-oa="edit"]');
    if(eb)eb.classList.toggle('cur',ofEditing);
  }
  $('ofPages').addEventListener('scroll',()=>{clearTimeout($('ofPages')._t);$('ofPages')._t=setTimeout(()=>ofSync(),80)});
  $('ofPrev').onclick=e=>{e.stopPropagation();ofGo(ofIdx()-1,true);};
  $('ofNext').onclick=e=>{e.stopPropagation();ofGo(ofIdx()+1,true);};
  $('ofMenu').addEventListener('click',e=>{
    const b=e.target.closest('button[data-oa]');if(!b)return;
    const a=b.dataset.oa;
    const keep=['bold','italic','under','left','center','right','ul','zin','zout','undo','redo','rowa','rowb','cola'].includes(a);
    if(a==='edit')ofSetEdit(!ofEditing);
    else if(a==='bold')ofCmd('bold');
    else if(a==='italic')ofCmd('italic');
    else if(a==='under')ofCmd('underline');
    else if(a==='font')ofPickFont();
    else if(a==='size')ofPickSize();
    else if(a==='color')ofPickColor();
    else if(a==='undo')ofCmd('undo');
    else if(a==='redo')ofCmd('redo');
    else if(a==='left')ofCmd('justifyLeft');
    else if(a==='center')ofCmd('justifyCenter');
    else if(a==='right')ofCmd('justifyRight');
    else if(a==='ul')ofCmd('insertUnorderedList');
    else if(a==='zin')ovSetZoom(.15);
    else if(a==='zout')ovSetZoom(-.15);
    else if(a==='rowa')oxAddRow(true);
    else if(a==='rowb')oxAddRow(false);
    else if(a==='rowd')oxDelRow();
    else if(a==='cola')oxAddCol();
    else if(a==='cold')oxDelCol();
    else if(a==='save')ofSave();
    else if(a==='pdf')ofExportPdf();
    else if(a==='open')$('btnOpen').click();
    else if(a==='close')closeOffice();
    ofSync();
    if(!keep)$('ofMenu').classList.remove('open');
  });
  /* Kéo thả nút tròn + mở menu */
  (function(){
    const b=$('ofBtn'),m=$('ofMenu');
    let sx=0,sy=0,ox=0,oy=0,moved=false,down=false;
    function place(){
      const p=String(LS.get('ccpdf_ofpos','')).split(',');
      if(p.length===2){b.style.left=p[0]+'px';b.style.top=p[1]+'px';b.style.right='auto';}
      else{b.style.right='16px';b.style.top='62%';}
    }
    place();
    b.addEventListener('pointerdown',e=>{
      down=true;moved=false;sx=e.clientX;sy=e.clientY;
      const r=b.getBoundingClientRect();ox=r.left;oy=r.top;
      b.setPointerCapture(e.pointerId);
    });
    b.addEventListener('pointermove',e=>{
      if(!down)return;
      const dx=e.clientX-sx,dy=e.clientY-sy;
      if(Math.abs(dx)+Math.abs(dy)>6)moved=true;
      if(moved){
        b.style.left=Math.max(4,Math.min(innerWidth-56,ox+dx))+'px';
        b.style.top=Math.max(60,Math.min(innerHeight-60,oy+dy))+'px';
        b.style.right='auto';
      }
    });
    b.addEventListener('pointerup',e=>{
      down=false;
      if(moved){
        const r=b.getBoundingClientRect();
        const snapX=(r.left+26<innerWidth/2)?4:innerWidth-56;
        b.style.left=snapX+'px';
        LS.set('ccpdf_ofpos',snapX+','+Math.round(r.top));
        return;
      }
      if(m.classList.contains('open')){m.classList.remove('open');return;}
      const cls=$('ovDoc').className;
      ofBuildMenu(cls.indexOf('op')>=0?'op':cls.indexOf('ow')>=0?'ow':'ox');
      m.style.visibility='hidden';m.classList.add('open');
      const r=b.getBoundingClientRect(),mw=m.offsetWidth,mh=m.offsetHeight;
      let L=r.left+26-mw/2,T=r.top-mh-10;
      if(T<58)T=Math.min(innerHeight-mh-8,r.bottom+10);
      L=Math.max(8,Math.min(innerWidth-mw-8,L));
      m.style.left=L+'px';m.style.top=T+'px';m.style.visibility='';
      const last=parseInt(LS.get('ccpdf_ofpage','0'),10)||0;
      ofGo(last,false);
    });
    window.addEventListener('click',e=>{
      if(!e.target.closest('#ofMenu,#ofBtn'))m.classList.remove('open');
    });
  })();
  /* --- Chụm hai ngón phóng to/thu nhỏ, cách làm giống hệt bên PDF:
         lúc đang chụm chỉ scale bằng CSS (mượt, không dựng lại),
         thả tay mới đổi cỡ chữ thật và neo lại đúng chỗ vừa chụm. --- */
  (function(){
    const bd0=$('ovBody'),doc=$('ovDoc');
    const bd=()=>doc.classList.contains('ox')?doc:bd0;   // Excel cuộn trong bảng, Word cuộn ở khung ngoài
    let g=null;
    const dist=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
    const curZ=()=>parseFloat(getComputedStyle(doc).getPropertyValue('--ovz'))||1;
    function begin(e){
      const t=[e.touches[0],e.touches[1]];
      const sc=bd();
      const r=sc.getBoundingClientRect();
      const mx=(t[0].clientX+t[1].clientX)/2-r.left;
      const my=(t[0].clientY+t[1].clientY)/2-r.top;
      const fx=sc.scrollLeft+mx,fy=sc.scrollTop+my;
      doc.style.transformOrigin=(fx-doc.offsetLeft)+'px '+(fy-doc.offsetTop)+'px';
      doc.style.willChange='transform';
      g={d:dist(t),z:curZ(),k:1,mx,my,
         rx:fx/Math.max(1,sc.scrollWidth),ry:fy/Math.max(1,sc.scrollHeight)};
    }
    function commit(){
      if(!g)return;
      const {z,k,mx,my,rx,ry}=g;g=null;
      doc.style.transform='';doc.style.transformOrigin='';doc.style.willChange='';
      const nz=Math.max(.6,Math.min(3,z*k));
      if(Math.abs(nz-z)<.01)return;
      doc.style.setProperty('--ovz',nz);
      if(doc.classList.contains('op'))opFit();
      const sc=bd();
      const ap=()=>{
        sc.scrollLeft=Math.max(0,rx*sc.scrollWidth-mx);
        sc.scrollTop=Math.max(0,ry*sc.scrollHeight-my);
      };
      ap();requestAnimationFrame(()=>{ap();requestAnimationFrame(ap);});
      setTimeout(ap,120);
    }
    bd0.addEventListener('touchstart',e=>{
      if(!officeOpen)return;
      if(e.touches.length===2){if(g)commit();begin(e);}
      else if(g&&e.touches.length>2)commit();
    },{passive:true});
    bd0.addEventListener('touchmove',e=>{
      if(!g)return;
      if(e.touches.length!==2){commit();return;}
      e.preventDefault();
      const raw=dist([e.touches[0],e.touches[1]])/(g.d||1);
      g.k=Math.max(.6/g.z,Math.min(3/g.z,raw));
      doc.style.transform='scale('+g.k+')';
    },{passive:false});
    ['touchend','touchcancel'].forEach(ev=>bd0.addEventListener(ev,e=>{
      if(g&&e.touches.length<2)commit();
    },{passive:true}));
  })();
  /* Các nhãn do mã tạo ra (không nằm trong markup nên bộ dịch không quét được)
     phải đặt lại mỗi khi người dùng đổi ngôn ngữ. */
  window.ofSync=ofSync;
  window.retitleDyn=function(){
    const mb=$('moreBtn');
    if(mb){mb.title=T('Các chức năng khác');
           mb.innerHTML='⋯ <span style="font-size:11px">'+T('Khác')+'</span>';}
    const bk=$('btnBack');
    if(bk)bk.title=T('Quay lại — đóng bảng đang mở, hoặc về vị trí trước khi nhảy trang');
    if($('ofMenu').classList.contains('open')){
      const c=$('ovDoc').className;
      ofBuildMenu(c.indexOf('op')>=0?'op':c.indexOf('ow')>=0?'ow':'ox');
    }
    if(window.fmSyncName)fmSyncName();
  };
  window.ofSetEdit=ofSetEdit;window.ofSave=ofSave;window.docxBuild=docxBuild;
  /* ================== HẾT KHỐI SỬA TÀI LIỆU ================== */

  /* ================= v2.94: EXCEL GIỐNG BẢN GỐC =================
     SheetJS (bản miễn phí) chỉ trả về giá trị ô: không có màu/viền/đậm/căn lề, không có ảnh, hình vẽ, chiều cao dòng.
     Module này đọc thẳng XML trong tệp .xlsx/.xlsm (JSZip đã có sẵn) rồi dựng lại lên bảng đang hiển thị:
       - kiểu ô (phông, cỡ, đậm/nghiêng/gạch chân, màu chữ, màu nền, viền, căn lề, xuống dòng, thụt lề), ô gộp
       - độ rộng cột, chiều cao dòng, dòng/cột/sheet ẩn, đường lưới, ghim dòng đầu (nếu không chiếm quá nhiều màn hình)
       - ẢNH (twoCellAnchor / oneCellAnchor / absoluteAnchor, cắt xén, xoay) và HÌNH VẼ (chữ nhật, bo góc, elip, ô chú thích, đường/mũi tên)
         đặt đúng vị trí theo ô; biểu đồ/nhóm hình chưa dựng được thì hiện khung và báo rõ, không im lặng bỏ mất
     Có nút "Giống bản gốc / Bảng gọn" để quay về kiểu bảng cũ. Chỉ chạy với .xlsx/.xlsm; .xls/.xlsb không có XML nên giữ kiểu cũ. */
  (function(){
    'use strict';
    const NS_R='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
    const MODE_KEY='easy_xlsx_mode_v3';   // 'card' | 'compact' | 'orig'. Chưa chọn: ≤600px (điện thoại) → card; ≤900px → compact; còn lại → orig
    const EMU=9525;
    const isXlsx=()=>/^(xlsx|xlsm|xltx|xltm|xlam|xlsb|xls|xlt|xla|xlw)$/.test(oxSourceExt||'');   /* v3.18: + .xlsb/.xls (module xlsbin) và mẫu .xltx/.xltm */
    const mode=()=>{let m='';try{m=LS.get(MODE_KEY,'');}catch(_){}
      if(m!=='card'&&m!=='compact'&&m!=='orig')m='orig';      /* v3.06: mặc định "Bản gốc" (có tiêu đề cột/dòng, ghim, phóng to) */
      return m;};     // .xls/.csv không có XML → không dựng được "bản gốc"
    const fidOn=()=>mode()==='orig';
    const Q=[
      ['Dạng','View','Tampilan','보기','表示','Tingnan','视图'],
      ['Thẻ','Cards','Kartu','카드','カード','Mga card','卡片'],
      ['Bảng gọn','Compact table','Tabel ringkas','간단한 표','簡易表','Compact na table','简洁表格'],
      ['Bản gốc','Original','Asli','원본','オリジナル','Orihinal','原样'],
      ['Dạng thẻ: mỗi dòng là một thẻ; # ảnh nằm trong thẻ. Chạm ô nhiều chữ để đọc đầy đủ.','Cards: each row is a card; # picture(s) are inside the card. Tap a long cell to read it in full.','Kartu: setiap baris adalah kartu; # gambar ada di dalam kartu. Ketuk sel panjang untuk membaca penuh.','카드: 행마다 카드 하나, 그림 #개는 카드 안에 있습니다. 긴 셀을 눌러 전체를 읽으세요.','カード: 1行が1枚のカード、画像#点はカード内。長いセルをタップで全文表示。','Card: bawat hilera ay isang card; # larawan ang nasa loob. I-tap ang mahabang cell para mabasa nang buo.','卡片：每行一张卡片，# 张图片在卡片内。点按长单元格可阅读全文。'],
      ['Dạng thẻ: mỗi dòng là một thẻ.','Cards: each row is a card.','Kartu: setiap baris adalah kartu.','카드: 행마다 카드 하나.','カード: 1行が1枚のカード。','Card: bawat hilera ay isang card.','卡片：每行一张卡片。'],
      ['Nội dung ô','Cell content','Isi sel','셀 내용','セルの内容','Nilalaman ng cell','单元格内容'],
      ['Sao chép','Copy','Salin','복사','コピー','Kopyahin','复制'],
      ['Đóng','Close','Tutup','닫기','閉じる','Isara','关闭'],
      ['Dạng gọn: chữ tự xuống dòng; # ảnh nằm ngay dưới dòng của nó. Chạm ô nhiều chữ để đọc đầy đủ.','Compact: text wraps; # picture(s) sit right under their row. Tap a long cell to read it in full.','Ringkas: teks membungkus; # gambar berada di bawah barisnya. Ketuk sel panjang untuk membaca penuh.','간단히 보기: 글자가 줄바꿈되고 그림 #개가 해당 행 아래에 있습니다. 긴 셀을 눌러 전체를 읽으세요.','簡易表示: 文字を折り返し、画像#点は各行の下に表示。長いセルをタップで全文表示。','Compact: nagbabalot ang teksto; # larawan ang nasa ilalim ng hilera. I-tap ang mahabang cell para mabasa nang buo.','简洁显示：文字自动换行，# 张图片显示在所属行下方。点按长单元格可阅读全文。'],
      ['Chưa hiển thị được: {list}','Not shown yet: {list}','Belum dapat ditampilkan: {list}','아직 표시할 수 없음: {list}','未対応: {list}','Hindi pa maipakita: {list}','暂不能显示：{list}'],
      ['biểu đồ','charts','bagan','차트','グラフ','chart','图表'],
      ['nhóm hình','shape groups','grup bentuk','도형 그룹','図形グループ','grupo ng hugis','形状组'],
      ['Dạng gọn: chữ tự xuống dòng.','Compact: text wraps.','Ringkas: teks membungkus.','간단히 보기: 글자 줄바꿈.','簡易表示: 文字を折り返し。','Compact: nagbabalot ang teksto.','简洁显示：文字自动换行。'],
      ['Bố cục như file gốc: # ảnh, # hình vẽ, # biểu đồ.','Original layout: # pictures, # shapes, # charts.','Tata letak asli: # gambar, # bentuk, # bagan.','원본 레이아웃: 그림 #개, 도형 #개, 차트 #개.','元のレイアウト: 画像#点、図形#点、グラフ#点。','Orihinal na layout: # larawan, # hugis, # chart.','原始版式：# 张图片，# 个形状，# 个图表。'],
      ['Bố cục như file gốc: # ảnh, # hình vẽ.','Original layout: # pictures, # shapes.','Tata letak asli: # gambar, # bentuk.','원본 레이아웃: 그림 #개, 도형 #개.','元のレイアウト: 画像#点、図形#点。','Orihinal na layout: # larawan, # hugis.','原始版式：# 张图片，# 个形状。']
    ];
    const i18nAssign=()=>{const o={};Q.forEach(r=>{o[r[0]]={en:r[1],id:r[2],ko:r[3],ja:r[4],fil:r[5],'zh-CN':r[6]};});try{Object.assign(I18N,o);}catch(_){}};
    i18nAssign();   // I18N còn bị nạp lại ở module sau → module cuối (QR) gọi lại easyOxFid.i18n()

    /* ---------- XML tiện ích ---------- */
    const xml=s=>new DOMParser().parseFromString(s,'application/xml');
    const kids=(el,name)=>el?[...el.childNodes].filter(n=>n.nodeType===1&&n.localName===name):[];
    const kid=(el,name)=>kids(el,name)[0]||null;
    const all=(el,name)=>el?[...el.getElementsByTagNameNS('*',name)]:[];
    const attr=(el,n,d)=>{const v=el&&el.getAttribute(n);return v===null||v===undefined?d:v;};
    const num=(v,d)=>{const x=parseFloat(v);return isFinite(x)?x:d;};
    function resolvePath(base,target){
      if(!target)return '';
      if(target[0]==='/')return target.slice(1);
      const parts=base.split('/');parts.pop();
      target.split('/').forEach(t=>{if(t==='..')parts.pop();else if(t&&t!=='.')parts.push(t);});
      return parts.join('/');
    }
    const relsPath=p=>{const i=p.lastIndexOf('/');return p.slice(0,i+1)+'_rels/'+p.slice(i+1)+'.rels';};
    async function readRels(zip,p){
      const f=zip.file(relsPath(p));if(!f)return {};
      const d=xml(await f.async('string')),out={};
      all(d,'Relationship').forEach(r=>{out[r.getAttribute('Id')]={type:r.getAttribute('Type')||'',target:resolvePath(p,r.getAttribute('Target')),mode:r.getAttribute('TargetMode')};});
      return out;
    }

    /* ---------- Màu ---------- */
    const INDEXED=['000000','FFFFFF','FF0000','00FF00','0000FF','FFFF00','FF00FF','00FFFF','000000','FFFFFF','FF0000','00FF00','0000FF','FFFF00','FF00FF','00FFFF','800000','008000','000080','808000','800080','008080','C0C0C0','808080','9999FF','993366','FFFFCC','CCFFFF','660066','FF8080','0066CC','CCCCFF','000080','FF00FF','FFFF00','00FFFF','800080','800000','008080','0000FF','00CCFF','CCFFFF','CCFFCC','FFFF99','99CCFF','FF99CC','CC99FF','FFCC99','3366FF','33CCCC','99CC00','FFCC00','FF9900','FF6600','666699','969696','003366','339966','003300','333300','993300','993366','333399','333333'];
    const hex2rgb=h=>[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)];
    const rgb2hex=c=>c.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('').toUpperCase();
    function rgb2hls(c){
      const r=c[0]/255,g=c[1]/255,b=c[2]/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2;let h=0,s=0;
      if(mx!==mn){const d=mx-mn;s=l>0.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;h/=6;}
      return [h,l,s];
    }
    function hls2rgb(h,l,s){
      if(s===0)return [l*255,l*255,l*255];
      const q=l<0.5?l*(1+s):l+s-l*s,p=2*l-q,f=t=>{if(t<0)t+=1;if(t>1)t-=1;return t<1/6?p+(q-p)*6*t:t<1/2?q:t<2/3?p+(q-p)*(2/3-t)*6:p;};
      return [f(h+1/3)*255,f(h)*255,f(h-1/3)*255];
    }
    function tintHex(hex,tint){
      if(!tint)return hex;const [h,l,s]=rgb2hls(hex2rgb(hex));
      const L=tint<0?l*(1+tint):l*(1-tint)+tint;return rgb2hex(hls2rgb(h,Math.max(0,Math.min(1,L)),s));
    }
    const THEME_ORDER=['lt1','dk1','lt2','dk2','accent1','accent2','accent3','accent4','accent5','accent6','hlink','folHlink'];
    const SCHEME_ALIAS={bg1:'lt1',tx1:'dk1',bg2:'lt2',tx2:'dk2'};
    function parseTheme(doc){
      const t={};if(!doc)return t;
      const cs=all(doc,'clrScheme')[0];if(!cs)return t;
      [...cs.childNodes].filter(n=>n.nodeType===1).forEach(n=>{
        const c=n.firstElementChild;if(!c)return;
        t[n.localName]=(c.localName==='sysClr'?attr(c,'lastClr','000000'):attr(c,'val','000000')).toUpperCase();
      });
      return t;
    }
    /* Màu trong styles.xml (rgb / theme+tint / indexed). Trả '#RRGGBB' hoặc null */
    function sheetColor(node,theme){
      if(!node)return null;
      const rgb=node.getAttribute('rgb');
      if(rgb)return '#'+rgb.slice(-6).toUpperCase();
      const th=node.getAttribute('theme');
      if(th!==null){const k=THEME_ORDER[+th],base=theme[k]||(k==='lt1'?'FFFFFF':'000000');return '#'+tintHex(base,num(node.getAttribute('tint'),0));}
      const ix=node.getAttribute('indexed');
      if(ix!==null){const i=+ix;return i>=64?(i===64?'#000000':'#FFFFFF'):'#'+INDEXED[i];}
      return null;
    }
    /* Màu DrawingML (srgbClr / schemeClr + lumMod, lumOff, shade, tint, alpha). Trả {hex,alpha} hoặc null */
    function drawColor(parent,theme){
      if(!parent)return null;
      const c=[...parent.childNodes].find(n=>n.nodeType===1&&/^(srgbClr|schemeClr|sysClr|prstClr)$/.test(n.localName));
      if(!c)return null;
      let hex;
      if(c.localName==='srgbClr')hex=attr(c,'val','000000').toUpperCase();
      else if(c.localName==='sysClr')hex=attr(c,'lastClr','000000').toUpperCase();
      else if(c.localName==='prstClr')hex=({black:'000000',white:'FFFFFF',red:'FF0000',green:'008000',blue:'0000FF',yellow:'FFFF00'})[attr(c,'val','black')]||'000000';
      else{const n=attr(c,'val','tx1');hex=theme[SCHEME_ALIAS[n]||n]||'000000';}
      let alpha=1;
      [...c.childNodes].filter(n=>n.nodeType===1).forEach(m=>{
        const v=num(m.getAttribute('val'),100000)/100000,nm=m.localName;
        if(nm==='alpha')alpha=v;
        else if(nm==='shade'){hex=rgb2hex(hex2rgb(hex).map(x=>x*v));}
        else if(nm==='tint'){hex=rgb2hex(hex2rgb(hex).map(x=>x*v+255*(1-v)));}
        else if(nm==='lumMod'||nm==='lumOff'){
          const [h,l,s]=rgb2hls(hex2rgb(hex));
          const L=nm==='lumMod'?l*v:l+v;hex=rgb2hex(hls2rgb(h,Math.max(0,Math.min(1,L)),s));
        }
      });
      return {hex:'#'+hex,alpha};
    }

    /* ---------- styles.xml → CSS ---------- */
    function borderCss(b,theme){
      if(!b)return '';const st=b.getAttribute('style');if(!st)return '';
      const col=sheetColor(kid(b,'color'),theme)||'#000000';
      const w={thin:1,hair:1,medium:2,thick:3,double:3,dotted:1,dashed:1,dashDot:1,dashDotDot:1,mediumDashed:2,mediumDashDot:2,mediumDashDotDot:2,slantDashDot:2}[st]||1;
      const sty=/dotted|hair/.test(st)?'dotted':/dash|Dash/.test(st)?'dashed':st==='double'?'double':'solid';
      return w+'px '+sty+' '+col;
    }
    function parseStyles(doc,theme){
      const fonts=kids(kid(doc.documentElement,'fonts'),'font');
      const fills=kids(kid(doc.documentElement,'fills'),'fill'),borders=kids(kid(doc.documentElement,'borders'),'border'),xfs=kids(kid(doc.documentElement,'cellXfs'),'xf');
      const out={xf:[],css:''};
      xfs.forEach((xf,i)=>{
        const f=fonts[+attr(xf,'fontId',0)],fl=fills[+attr(xf,'fillId',0)],bd=borders[+attr(xf,'borderId',0)],al=kid(xf,'alignment');
        const p=[];
        if(f){
          const fn=kid(f,'name'),sz=kid(f,'sz'),u=kid(f,'u'),b=kid(f,'b'),it=kid(f,'i'),st=kid(f,'strike'),col=sheetColor(kid(f,'color'),theme);
          if(fn&&fn.getAttribute('val'))p.push('font-family:"'+fn.getAttribute('val').replace(/["\\]/g,'')+'",Carlito,Calibri,Roboto,Arial,sans-serif');
          if(sz)p.push('font-size:calc(var(--oxz,1)*'+num(sz.getAttribute('val'),11)+'pt)');
          if(b&&b.getAttribute('val')!=='0')p.push('font-weight:700');
          if(it&&it.getAttribute('val')!=='0')p.push('font-style:italic');
          const td=[];if(u&&u.getAttribute('val')!=='none')td.push('underline');if(st&&st.getAttribute('val')!=='0')td.push('line-through');
          if(td.length)p.push('text-decoration:'+td.join(' '));
          if(col)p.push('color:'+col);
        }
        const pf=fl&&kid(fl,'patternFill');
        if(pf&&attr(pf,'patternType','none')==='solid'){const c=sheetColor(kid(pf,'fgColor'),theme);if(c)p.push('background-color:'+c);}
        if(bd){['left','right','top','bottom'].forEach(s=>{const c=borderCss(kid(bd,s),theme);if(c)p.push('border-'+s+':'+c);});}
        let hz='';
        if(al){
          hz=attr(al,'horizontal','');const vt=attr(al,'vertical','bottom'),wrap=attr(al,'wrapText','0')==='1'||attr(al,'wrapText','')==='true';
          if(hz&&hz!=='general')p.push('text-align:'+({left:'left',center:'center',centerContinuous:'center',right:'right',justify:'justify',distributed:'justify',fill:'left'})[hz]);
          p.push('vertical-align:'+({top:'top',center:'middle',bottom:'bottom',justify:'top',distributed:'middle'})[vt]);
          if(wrap)p.push('white-space:pre-wrap;word-break:break-word');
          const ind=num(attr(al,'indent',0),0);if(ind)p.push('padding-left:calc(var(--oxz,1)*'+(3+ind*9)+'px)');
          if(attr(al,'textRotation','0')==='90')p.push('writing-mode:vertical-rl;transform:rotate(180deg)');
        }else p.push('vertical-align:bottom');
        out.xf[i]={hz:hz&&hz!=='general',al:(hz==='general'?'':hz)||'',wrap:/white-space:pre-wrap/.test(p.join(';')),css:p.join(';')};
        out.css+='#ovDoc.ox.oxfid tr td.xf'+i+'{'+p.join(';')+'}\n';   // độ ưu tiên cao hơn luật xen kẽ màu dòng của app

        /* viền riêng từng cạnh để ghép ô gộp */
        out.xf[i].bd={};['left','right','top','bottom'].forEach(s=>{out.xf[i].bd[s]=bd?borderCss(kid(bd,s),theme):'';});
      });
      return out;
    }
    const widthPx=w=>Math.floor(((256*w+Math.floor(128/7))/256)*7);

    /* ---------- Đọc sheet XML ---------- */
    function parseSheet(doc){
      const root=doc.documentElement,out={cols:[],rows:new Map(),cellS:new Map(),merges:[],view:{grid:true,ySplit:0,xSplit:0},defRow:15,defCol:null,drawingRid:null};
      const sf=kid(root,'sheetFormatPr');if(sf){out.defRow=num(sf.getAttribute('defaultRowHeight'),15);out.defCol=sf.getAttribute('defaultColWidth')?num(sf.getAttribute('defaultColWidth'),null):null;}
      const sv=kid(kid(root,'sheetViews'),'sheetView');
      if(sv){out.view.grid=attr(sv,'showGridLines','1')!=='0';const pn=kid(sv,'pane');if(pn&&attr(pn,'state','')==='frozen'){out.view.ySplit=num(pn.getAttribute('ySplit'),0);out.view.xSplit=num(pn.getAttribute('xSplit'),0);}}
      kids(kid(root,'cols'),'col').forEach(c=>out.cols.push({min:+c.getAttribute('min'),max:+c.getAttribute('max'),w:c.getAttribute('width')===null?null:num(c.getAttribute('width'),8.43),hidden:attr(c,'hidden','0')==='1'||attr(c,'hidden','')==='true',s:c.getAttribute('style')===null?0:+c.getAttribute('style')}));
      kids(kid(root,'sheetData'),'row').forEach(r=>{
        const n=+r.getAttribute('r'),cust=attr(r,'customHeight','0')==='1';
        out.rows.set(n,{ht:r.getAttribute('ht')===null?null:num(r.getAttribute('ht'),null),custom:cust,hidden:attr(r,'hidden','0')==='1',s:attr(r,'customFormat','0')==='1'?+attr(r,'s',0):0});
        kids(r,'c').forEach(c=>{const s=+attr(c,'s',0);if(s>0)out.cellS.set(c.getAttribute('r'),s);});
      });
      kids(kid(root,'mergeCells'),'mergeCell').forEach(m=>out.merges.push(m.getAttribute('ref')));
      const dr=kid(root,'drawing');if(dr)out.drawingRid=dr.getAttributeNS(NS_R,'id');
      out.tblRids=kids(kid(root,'tableParts'),'tablePart').map(t=>t.getAttributeNS(NS_R,'id'));const afe=kid(root,'autoFilter');out.af=afe?afe.getAttribute('ref'):null;   /* v3.18 */
      out.cf=window.easyXlsxCFParse?easyXlsxCFParse(root):[];   /* v3.14: tô màu có điều kiện */
      return out;
    }

    /* ---------- Bộ nhớ đệm theo workbook ---------- */
    let cache=null,metaSeq=0;
    async function getMeta(){   /* v3.18: nhận dạng theo NỘI DUNG tệp (zip XML / zip nhị phân .xlsb / CFB .xls); không đọc được → null (dùng bố cục SheetJS) */
      if(cache&&cache.file===oxSourceFile)return cache.metaP;
      const file=oxSourceFile,p=(async()=>{
        const u8=new Uint8Array(await file.arrayBuffer()),B=window.EasyXlsBin;
        const meta={id:++metaSeq,zip:null,sheets:{},theme:{},styles:{xf:[],css:''},blobs:{},sheetCache:{}};
        if(oxWb&&oxWb.__html&&window.EasyXlsHtml){   /* v3.21: bảng HTML đuôi .xls → XML kiểu ô cùng dạng .xlsx */
          const mc=document.createElement('canvas').getContext('2d');
          const r=EasyXlsHtml.xml(oxWb.__html,(t,st)=>{mc.font=(st.i?'italic ':'')+(st.b?'bold ':'')+((st.sz||10)*96/72)+'px "'+String(st.name||'Arial').replace(/"/g,'')+'",'+DEF_FAM;return mc.measureText(t).width;});
          const virt={'#html/0':r.sheet};
          meta.sheets[oxWb.SheetNames[0]]={path:'#html/0',state:'visible'};
          meta.zip={file:q=>virt[q]!==undefined?{async:()=>Promise.resolve(virt[q])}:null};
          meta.styles=parseStyles(xml(r.styles),{});
          return meta;
        }
        if(u8[0]===0xD0&&u8[1]===0xCF){
          const X=window.XLSX;let st=null;
          try{const cfb=X.CFB.read(u8,{type:'array'}),e=X.CFB.find(cfb,'Workbook')||X.CFB.find(cfb,'Book');st=e&&e.content;}catch(_){}
          const r=st&&B?B.xls(st instanceof Uint8Array?st:new Uint8Array(st)):null;
          if(!r)return null;
          const virt={},names=(oxWb&&oxWb.SheetNames&&oxWb.SheetNames.length===r.sheets.length)?oxWb.SheetNames:null;
          r.sheets.forEach((s,i)=>{virt['#xls/'+i]=s.xml;meta.sheets[names?names[i]:s.name]={path:'#xls/'+i,state:s.state};});
          meta.zip={file:q=>virt[q]!==undefined?{async:()=>Promise.resolve(virt[q])}:null};
          meta.styles=parseStyles(xml(r.styles),{});
          return meta;
        }
        if(!(u8[0]===0x50&&u8[1]===0x4B))return null;
        const zip=(window.easyXlFast&&easyXlFast.zip(file))||await JSZip.loadAsync(u8);meta.zip=zip;   /* v4.3.2: dùng lại JSZip của module xlfast */
        const bin=!zip.file('xl/workbook.xml')&&!!zip.file('xl/workbook.bin')&&!!B,wbPath=bin?'xl/workbook.bin':'xl/workbook.xml';
        if(!zip.file(wbPath))return null;
        const rels=await readRels(zip,wbPath);
        if(bin)B.xlsbWorkbook(await zip.file(wbPath).async('uint8array')).forEach(s=>{const rel=rels[s.rid];if(rel)meta.sheets[s.name]={path:rel.target,state:s.state};});
        else all(xml(await zip.file(wbPath).async('string')),'sheet').forEach(s=>{const rid=s.getAttributeNS(NS_R,'id'),rel=rels[rid];if(rel)meta.sheets[s.getAttribute('name')]={path:rel.target,state:attr(s,'state','visible')};});
        const th=zip.file('xl/theme/theme1.xml');meta.theme=parseTheme(th?xml(await th.async('string')):null);
        const st=zip.file(bin?'xl/styles.bin':'xl/styles.xml');
        if(st)meta.styles=parseStyles(xml(bin?B.xlsbStyles(await st.async('uint8array')):await st.async('string')),meta.theme);
        return meta;
      })();
      cache={file,metaP:p};return p;
    }
    async function getSheet(meta,name){
      if(meta.sheetCache[name])return meta.sheetCache[name];
      const si=meta.sheets[name];if(!si)return null;
      const f=meta.zip.file(si.path);if(!f)return null;
      const bin=/\.bin$/i.test(si.path);
      const cut=!bin&&window.easyXlFast?easyXlFast.sheetXml(oxSourceFile,si.path):null;   /* v4.3.2: XML đã bỏ các dòng trống ở cuối */
      const sh=parseSheet(xml(bin?window.EasyXlsBin.xlsbSheet(await f.async('uint8array')):(cut!==null?cut:await f.async('string'))));
      const rels=await readRels(meta.zip,si.path);
      sh.drawingPath=sh.drawingRid&&rels[sh.drawingRid]?rels[sh.drawingRid].target:null;
      sh.tables=[];   /* v3.18: bảng do Excel định nghĩa (vùng + số dòng tiêu đề) — dùng cho Bảng gọn / Dạng thẻ */
      for(const rid of sh.tblRids||[]){
        const rel=rels[rid],tf=rel&&meta.zip.file(rel.target);if(!tf)continue;
        try{
          if(/\.bin$/i.test(rel.target)){const t=window.EasyXlsBin.xlsbTable(await tf.async('uint8array'));if(t)sh.tables.push(t);}
          else{const te=xml(await tf.async('string')).documentElement,r=te.getAttribute('ref');if(r)sh.tables.push({ref:r,hdr:+attr(te,'headerRowCount',1)});}
        }catch(_){}
      }
      meta.sheetCache[name]=sh;return sh;
    }
    async function mediaUrl(meta,path){
      if(meta.blobs[path])return meta.blobs[path];
      const f=meta.zip.file(path);if(!f)return null;
      const ext=(path.match(/\.([a-z0-9]+)$/i)||[,''])[1].toLowerCase();
      const type={png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',gif:'image/gif',bmp:'image/bmp',webp:'image/webp',svg:'image/svg+xml',tif:'image/tiff',tiff:'image/tiff'}[ext]||'application/octet-stream';
      const blob=new Blob([await f.async('uint8array')],{type});
      return (meta.blobs[path]=URL.createObjectURL(blob));
    }

    /* ---------- Áp kiểu lên bảng ---------- */
    const colName=c=>{let s='',n=c+1;while(n>0){s=String.fromCharCode(65+(n-1)%26)+s;n=Math.floor((n-1)/26);}return s;};
    function curZoom(){const v=parseFloat($('ovDoc').style.getPropertyValue('--oxz'));return isFinite(v)&&v>0?v:1;}   /* v3.06: đọc từ style trực tiếp — getComputedStyle ép tính lại style cả bảng (rất chậm với bảng lớn) */
    /* v3.18: đo bề rộng chữ thật (canvas) theo phông của kiểu ô — thay cho ước lượng "số ký tự × 0,56" */
    const DEF_FAM='Carlito,Calibri,Roboto,Arial,sans-serif',DEF_F={pt:11,px:11*96/72,css:(11*96/72)+'px '+DEF_FAM};
    function fontOf(x){
      if(!x)return DEF_F;if(x._f)return x._f;
      const css=x.css||'',m=/font-size:calc\(var\(--oxz,1\)\*([\d.]+)pt\)/.exec(css),pt=m?+m[1]:11,fm=/font-family:([^;]+)/.exec(css);
      return (x._f={pt,px:pt*96/72,css:(/font-style:italic/.test(css)?'italic ':'')+(/font-weight:700/.test(css)?'700 ':'')+(pt*96/72)+'px '+(fm?fm[1]:DEF_FAM)});
    }
    let mctx=null,mfont='';
    function measure(F,t){if(!mctx)mctx=document.createElement('canvas').getContext('2d');if(mfont!==F.css){mctx.font=F.css;mfont=F.css;}return mctx.measureText(t).width;}
    let token=0;
    async function apply(idx){
      const my=++token,doc=$('ovDoc'),X=window.XLSX;
      if(!X||!oxWb)return;
      const table=doc.querySelector('table');if(!table)return;
      ensureButton();
      const md=mode();
      doc.classList.toggle('oxcard',md==='card');
      if(md!=='orig'){
        doc.classList.remove('oxfid');const o=doc.querySelector('.oxov');if(o)o.remove();try{if(window.oxGridOff)oxGridOff();}catch(_){}
        let sh2=null;
        if(isXlsx()&&oxSourceFile){try{const meta=await getMeta();sh2=meta?await getSheet(meta,oxWb.SheetNames[idx]):null;if(my===token&&sh2&&doc.contains(table))await compactPictures(my,doc,table,meta,sh2,idx,md);}catch(e){console.warn('Excel gọn: không dựng được ảnh',e);}}
        if(!sh2){const mm=$('ovMsg');if(mm&&!mm.textContent)mm.textContent=md==='card'?T('Dạng thẻ: mỗi dòng là một thẻ.'):T('Dạng gọn: chữ tự xuống dòng.');}
        if(my!==token||!doc.contains(table))return;
        /* v3.18: module oxview — tìm đúng bảng dữ liệu, dòng tiêu đề, cột khoá rồi mới dựng Bảng gọn / Dạng thẻ */
        let done=false;try{if(window.easyOxView)done=easyOxView.build({doc,table,ws:oxWb.Sheets[oxWb.SheetNames[idx]],sh:sh2,md,name:oxWb.SheetNames[idx],file:(oxSourceFile&&oxSourceFile.name)||''});}catch(e){console.warn('Excel gọn/thẻ:',e);}
        if(!done&&md==='card')buildCards(table);
        return;
      }
      let meta,sh;const name=oxWb.SheetNames[idx];
      if(isXlsx()&&oxSourceFile){try{meta=await getMeta();sh=meta?await getSheet(meta,name):null;}catch(e){console.warn('Excel gốc: không đọc được kiểu ô',e);meta=null;sh=null;}}
      if(!meta||!sh){meta=SYN_META;sh=synthSheet(oxWb.Sheets[name]);}   /* .csv, Excel 5/95, tệp hỏng phần kiểu ô — bố cục từ SheetJS (độ rộng, chiều cao, ô gộp) */
      if(my!==token||!sh||!doc.contains(table))return;
      /* CSS kiểu ô (một lần mỗi workbook) */
      let st=document.getElementById('oxfidCss');if(!st){st=document.createElement('style');st.id='oxfidCss';document.head.appendChild(st);}
      if(st.dataset.k!==String(meta.id)){st.textContent=BASE_CSS+meta.styles.css;st.dataset.k=String(meta.id);}
      doc.classList.add('oxfid');
      const ws=oxWb.Sheets[name],ref=oxShownRef||X.utils.decode_range(ws['!ref']||'A1'),r0=ref.s.r,c0=ref.s.c;
      let Z=curZoom();
      const oxzFileName=(oxSourceFile&&oxSourceFile.name)||($('ovName')&&$('ovName').textContent)||'';
      if(!doc.dataset.oxzSet||doc.dataset.oxzSheet!==name+'|'+oxzFileName){      // zoom ban đầu: vừa chiều ngang (tối thiểu 25%)
        doc.dataset.oxzSet='1';doc.dataset.oxzSheet=name+'|'+oxzFileName;
        let tot=0;for(let c=c0;c<=ref.e.c;c++)tot+=colW(sh,c);
        Z=Math.max(0.25,Math.min(1,(doc.clientWidth-44)/Math.max(1,tot)));if(window.oxGridZ0)   /* v4.3.2: trừ cột số dòng (40px) → vừa khít bề ngang */Z=oxGridZ0(Z,name);doc.style.setProperty('--oxz',Z.toFixed(3));
      }
      /* cột */
      const widths=[],wB=[];let totalW=0;
      for(let c=c0;c<=ref.e.c;c++){const hid=colHidden(sh,c),b=hid?0:colW(sh,c),w=Math.round(b*Z);wB.push(b);widths.push(w);totalW+=w;}
      let cg=table.querySelector('colgroup');if(cg)cg.remove();
      cg=document.createElement('colgroup');widths.forEach(w=>{const e=document.createElement('col');e.style.width=w+'px';if(!w)e.style.visibility='collapse';cg.appendChild(e);});
      table.insertBefore(cg,table.firstChild);
      table.style.tableLayout='fixed';table.style.width=totalW+'px';table.style.minWidth='0';
      /* dòng */
      const trs=[...table.rows],rowH=[],rowB=[];
      trs.forEach((tr,k)=>{
        const rn=r0+k+1,info=sh.rows.get(rn);
        if(info&&info.hidden){tr.style.display='none';rowH.push(0);rowB.push(0);return;}
        const ht=info&&info.ht!==null?info.ht:sh.defRow,px=Math.max(1,Math.round(ht*96/72*Z));
        tr.style.height=px+'px';rowH.push(px);rowB.push(ht*96/72);tr.dataset.oxh=px;
      });
      /* v3.18: ô gộp theo dòng — chặn chữ tràn */
      const mrow=new Map();let mcnt=0;
      (sh.merges||[]).forEach(m=>{try{const g=X.utils.decode_range(m);for(let r=g.s.r;r<=g.e.r&&mcnt<40000;r++,mcnt++){let a=mrow.get(r);if(!a){a=[];mrow.set(r,a);}a.push(g.s.c,g.e.c);}}catch(_){}});
      const claimed=new Set();   /* ô trống đã có chữ của ô khác tràn vào — hai ô không tràn chồng lên nhau */
      const blocked=(r,c)=>{if(claimed.has(r+':'+c))return true;const a=mrow.get(r);if(!a)return false;for(let i=0;i<a.length;i+=2)if(c>=a[i]&&c<=a[i+1])return true;return false;};
      /* ô */
      const merges=new Map();
      (sh.merges||[]).forEach(m=>{try{const rg=X.utils.decode_range(m);merges.set(X.utils.encode_cell(rg.s),rg);}catch(_){}});
      const xfs=meta.styles.xf;
      table.querySelectorAll('td,th').forEach(td=>{
        const m=(td.id||'').match(/^sjs-(.+)$/);if(!m)return;
        const addr=m[1],cell=X.utils.decode_cell(addr);
        if(!widths[cell.c-c0]&&window.easyXlsxHiddenCol)easyXlsxHiddenCol(td);   /* v3.14: ô của cột ẩn không đội chiều cao dòng */
        const info=sh.rows.get(cell.r+1);let s=sh.cellS.get(addr);
        if(s===undefined){s=(info&&info.s)||0;if(!s){const ci=colInfo(sh,cell.c);s=ci?ci.s:0;}}
        if(s>0&&xfs[s])td.classList.add('xf'+s);
        const x=xfs[s],c=ws[addr];
        if(c&&(c.t==='n'||c.t==='d')&&!(x&&x.hz))td.style.textAlign='right';
        else if(c&&c.t==='b'&&!(x&&x.hz))td.style.textAlign='center';
        /* ô gộp: lấy viền phải/dưới từ ô góc đối diện */
        const rg=merges.get(addr);
        if(rg&&x){
          const sTR=sh.cellS.get(colName(rg.e.c)+(rg.s.r+1)),sBL=sh.cellS.get(colName(rg.s.c)+(rg.e.r+1)),sBR=sh.cellS.get(colName(rg.e.c)+(rg.e.r+1));
          const rb=(xfs[sTR]||xfs[sBR]||{bd:{}}).bd.right,bb=(xfs[sBL]||xfs[sBR]||{bd:{}}).bd.bottom;
          if(rb)td.style.borderRight=rb;if(bb)td.style.borderBottom=bb;
        }
        if(td._oxd)return;td._oxd=1;   /* v3.18: mọi kích thước dưới đây nhân với --oxz bằng calc() → zoom lại không phải tính lại */
        if(td.firstElementChild)td.querySelectorAll('span[style*="font-size"]').forEach(sp=>{const q=/^([\d.]+)(pt|px)$/.exec(sp.style.fontSize);if(q)sp.style.fontSize='calc(var(--oxz,1)*'+q[1]+q[2]+')';});   /* v4.3.2: chữ nhiều kiểu (rich text) của SheetJS ghi cỡ cố định → co giãn theo zoom như các ô khác */
        const wrap=!!(x&&x.wrap),rs=+td.getAttribute('rowspan')||1,span=rg?rg.e.c-rg.s.c+1:(+td.getAttribute('colspan')||1),ci=cell.c-c0,F=fontOf(x);
        /* chiều cao dòng trong tệp là cố định: ô xuống dòng (hoặc chữ cao hơn dòng) bị cắt chứ không đội dòng lên — nếu không, số dòng và mọi ô phía dưới lệch chỗ */
        let hB=0,clipped=false,fixedH=true;for(let k=0;k<rs;k++){hB+=rowB[cell.r-r0+k]||0;const ri=sh.rows.get(cell.r+k+1);if(!ri||ri.ht===null)fixedH=false;}   /* tệp không ghi chiều cao dòng (Excel tự co giãn) → để dòng giãn theo chữ như Excel */
        if(fixedH&&hB>0&&td.firstChild&&(wrap||F.px*1.2>hB-1||(c&&c.t==='s'&&String(c.v).indexOf('\n')>=0))){   /* chữ có xuống dòng tay (Alt+Enter) mà ô không bật Wrap: vẫn không được đội dòng */
          const d=document.createElement('div');d.dataset.oxClip='1';d.style.cssText='max-height:calc(var(--oxz,1)*'+Math.max(3,hB-2).toFixed(1)+'px);overflow:hidden';while(td.firstChild)d.appendChild(td.firstChild);td.appendChild(d);clipped=true;
        }
        if(!c||c.v==null||c.v===''||wrap)return;
        const txt=String(c.w!=null?c.w:c.v).split('\n').reduce((a,b)=>b.length>a.length?b:a,'');
        let own=0;for(let q=0;q<span;q++)own+=wB[ci+q]||0;
        const av=own-6;
        if(txt.length*F.px<=av)return;   /* chắc chắn vừa (mỗi ký tự không rộng quá 1em) → khỏi đo */
        const need=measure(F,txt);
        if(need<=av)return;
        /* SỐ / NGÀY không bao giờ tràn sang ô khác: Excel làm tròn (định dạng General) hoặc hiện ### — chữ gốc vẫn nằm trong ô để sửa, tìm, sao chép */
        if(c.t==='n'||c.t==='d'){
          let alt=null;
          if(c.t==='n'&&typeof c.v==='number'&&(!c.z||c.z==='General')){for(let p=10;p>=1;p--){const s2=String(+c.v.toPrecision(p));if(s2.length<txt.length&&measure(F,s2)<=av){alt=s2;break;}}}
          if(alt===null){
            if(need<=av*1.12){td.style.fontSize='calc(var(--oxz,1)*'+(F.pt*av/need).toFixed(2)+'pt)';return;}
            alt='#'.repeat(Math.max(1,Math.floor(av/Math.max(1,measure(F,'#')))));
          }
          td.dataset.oxh=alt;td.dataset.oxfull=txt;td.classList.add('oxhash');
          const cm=/(?:^|;)color:(#[0-9A-Fa-f]{6})/.exec((x&&x.css)||'');if(cm)td.style.setProperty('--oxc',cm[1]);
          return;
        }
        const al=(x&&x.al)||'left';
        if(clipped||span>1||rs>1||c.t==='b'||c.t==='e'||!/^(left|right|center|centerContinuous)$/.test(al)){td.classList.add('oxcl');return;}
        /* CHỮ: tràn qua các ô TRỐNG kế bên, dừng (cắt) tại ô có dữ liệu / ô gộp đầu tiên — đúng cách Excel hiển thị */
        const extra=need-av,rr=cell.r,row1=rr+1;
        const scan=(dir,want)=>{
          let got=0,k=cell.c+dir;const cross=[];
          while(got<want){
            if(k>ref.e.c){got=want;break;}
            if(k<c0)break;
            const nb=ws[colName(k)+row1];if((nb&&nb.v!=null&&nb.v!=='')||blocked(rr,k))break;
            got+=wB[k-c0]||0;cross.push(k);k+=dir;
          }
          return {got:Math.min(got,want),cross};
        };
        const scanC=(dir,want)=>{const r2=scan(dir,want);cross.push(...r2.cross);return r2;};
        let L=0,R=0,hide=[];const cross=[];
        if(al==='left'){const b=scanC(1,extra);R=b.got;hide=[cell.c].concat(b.cross.slice(0,-1));}
        else if(al==='right'){const a=scanC(-1,extra);L=a.got;hide=a.cross;}
        else{const a=scanC(-1,extra/2),b=scanC(1,extra/2);L=a.got;R=b.got;hide=a.cross.concat(b.cross.length?[cell.c].concat(b.cross.slice(0,-1)):[]);}
        const d=document.createElement('div');d.className='oxsp'+(al==='right'?' oxspR':al==='left'?'':' oxspC');
        d.style.cssText='width:calc(var(--oxz,1)*'+(av+L+R).toFixed(1)+'px)'+(L?';margin-left:calc(var(--oxz,1)*-'+L.toFixed(1)+'px)':'')+((al!=='left'&&al!=='right'&&L!==R)?';padding-'+(L>R?'left':'right')+':calc(var(--oxz,1)*'+Math.abs(L-R).toFixed(1)+'px)':'');
        while(td.firstChild)d.appendChild(td.firstChild);td.appendChild(d);
        if(L+R>0){td.dataset.oxspill='1';hide.concat(cross).forEach(k=>claimed.add(rr+':'+k));}
        if(L+R>0)hide.forEach(k=>{const e=k===cell.c?td:document.getElementById('sjs-'+colName(k)+row1);if(e)e.classList.add('oxsr');});
      });
      doc.classList.toggle('oxnogrid',!sh.view.grid);
      try{if(window.easyXlsxCFApply)await easyXlsxCFApply(meta,sh,ws,table);if(window.easyXlsxNoValue)easyXlsxNoValue(ws,table);}catch(e){console.warn('Excel CF:',e);}   /* v3.14 */
      try{if(window.oxGridPre)oxGridPre({doc,table,sh,ref,widths,trs,rowH,Z,ws,name,isX:meta!==SYN_META});}catch(e){console.warn('Lưới Excel:',e);}   /* v3.06 */
      /* ghim dòng đầu nếu không chiếm quá 35% chiều cao khung */
      if(sh.view.ySplit>0){
        const n=Math.min(sh.view.ySplit,trs.length);let top=0,tot=rowH.slice(0,n).reduce((a,b)=>a+b,0);
        if(tot<doc.clientHeight*0.35){
          for(let k=0;k<n;k++){[...trs[k].cells].forEach(td=>{td.style.position='sticky';td.style.top=top+'px';td.style.zIndex=3;if(!td.style.backgroundColor&&!/xf\d+/.test(td.className))td.style.backgroundColor='#fff';});top+=rowH[k];}
        }
      }
      await drawObjects(my,doc,table,meta,sh,ref,widths,trs,Z);
    }
    /* ---------- Kiểu gọn: ảnh nằm dưới dòng của nó, chữ chú thích hiện thành thẻ ---------- */
    async function compactPictures(my,doc,table,meta,sh,idx,md){
      const X=window.XLSX,ws=oxWb.Sheets[oxWb.SheetNames[idx]],ref=X.utils.decode_range(ws['!ref']||'A1');
      table.querySelectorAll('tr.oxrowpics').forEach(r=>r.remove());
      const msg=$('ovMsg');
      if(!sh.drawingPath){if(msg)msg.textContent=md==='card'?T('Dạng thẻ: mỗi dòng là một thẻ.'):T('Dạng gọn: chữ tự xuống dòng.');return;}
      const df=meta.zip.file(sh.drawingPath);if(!df)return;
      const dtx=await df.async('string');if(dtx.length>8e6)return;   /* v4.3.2: hình vẽ quá nặng → bỏ hình, vẫn hiện bảng */
      const d=xml(dtx),rels=await readRels(meta.zip,sh.drawingPath);if(my!==token)return;
      const byRow=new Map();let nPic=0;const add=(r,o)=>{if(!byRow.has(r))byRow.set(r,{pics:[],chips:[]});const g=byRow.get(r);if(o.pic)g.pics.push(o);else g.chips.push(o);};
      for(const a of [...d.documentElement.childNodes].filter(n=>n.nodeType===1&&/Anchor$/.test(n.localName))){
        const fr=kid(a,'from');if(!fr)continue;const row=num(kid(fr,'row').textContent,0),col=num(kid(fr,'col').textContent,0),coff=num(kid(fr,'colOff').textContent,0),pic=kid(a,'pic'),sp=kid(a,'sp');
        if(pic){const blip=all(pic,'blip')[0],rel=blip&&rels[blip.getAttributeNS(NS_R,'embed')];if(!rel)continue;const url=await mediaUrl(meta,rel.target);if(url){add(row,{pic:true,url,x:col*1e9+coff});nPic++;}}
        else if(sp){const txt=all(sp,'t').map(t=>t.textContent).join('').trim();if(txt)add(row,{pic:false,text:txt});}
        else if(kid(a,'graphicFrame')){const ex=kid(a,'ext'),to=kid(a,'to');let w=480,h=290;if(ex){w=num(ex.getAttribute('cx'),4572000)/EMU;h=num(ex.getAttribute('cy'),2743200)/EMU;}else if(to){const tc=num(kid(to,'col').textContent,col+6),tr=num(kid(to,'row').textContent,row+15);w=Math.max(240,(tc-col)*64);h=Math.max(160,(tr-row)*20);}
          const svg=await chartSvg(meta,rels,kid(a,'graphicFrame'),Math.min(640,w),Math.min(400,h));if(svg){add(row,{pic:true,url:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg),x:col*1e9+coff});nPic++;}}
        if(my!==token)return;
      }
      const trs=[...table.rows];
      [...byRow.keys()].sort((a,b)=>b-a).forEach(r=>{
        const tr=trs[r-ref.s.r]||trs[trs.length-1];if(!tr)return;const g=byRow.get(r),n=Math.max(1,[...tr.cells].reduce((a,c)=>a+(+c.getAttribute('colspan')||1),0));
        const nt=document.createElement('tr');nt.className='oxrowpics';const td=document.createElement('td');td.colSpan=n;
        const box=document.createElement('div');box.className='oxstrip';
        g.pics.sort((a,b)=>a.x-b.x).forEach(p=>{const im=document.createElement('img');im.src=p.url;im.alt='';im.loading='lazy';im.onclick=ev=>{ev.stopPropagation();openLightbox(p.url);};box.appendChild(im);});
        g.chips.forEach(c=>{const s=document.createElement('div');s.className='oxchip';s.textContent='💬 '+c.text;box.appendChild(s);});
        td.appendChild(box);nt.appendChild(td);tr.after(nt);
      });
      if(msg)msg.textContent=nPic?(md==='card'?T('Dạng thẻ: mỗi dòng là một thẻ; # ảnh nằm trong thẻ. Chạm ô nhiều chữ để đọc đầy đủ.'):T('Dạng gọn: chữ tự xuống dòng; # ảnh nằm ngay dưới dòng của nó. Chạm ô nhiều chữ để đọc đầy đủ.')).replace('#',nPic):(md==='card'?T('Dạng thẻ: mỗi dòng là một thẻ.'):T('Dạng gọn: chữ tự xuống dòng.'));
    }
    /* ---------- Dạng thẻ (điện thoại): mỗi dòng Excel là một thẻ, nhãn cột nhỏ phía trên giá trị ---------- */
    function buildCards(table){
      const X=window.XLSX,trs=[...table.rows].filter(r=>!r.classList.contains('oxrowpics'));
      const cnt=trs.map(tr=>[...tr.cells].filter(td=>(td.textContent||'').trim()!=='').length);
      const mx=Math.max(0,...cnt.slice(0,60));
      let hdr=-1;const need=Math.max(3,Math.ceil(mx*0.7));
      for(let i=0;i<Math.min(trs.length,40);i++){if(cnt[i]>=need){hdr=i;break;}}
      const labels={};
      if(hdr>=0)[...trs[hdr].cells].forEach(td=>{const m=(td.id||'').match(/^sjs-(.+)$/);if(!m)return;const c=X.utils.decode_cell(m[1]).c,span=+td.getAttribute('colspan')||1,t=(td.textContent||'').replace(/\s+/g,' ').trim();for(let k=0;k<span;k++)if(t&&labels[c+k]===undefined)labels[c+k]=t;});
      let last=null;
      table.querySelectorAll('tr').forEach(tr=>{tr.classList.remove('oxhdr','oxtitle','oxempty','oxdata','oxhas');});
      trs.forEach((tr,i)=>{
        const n=cnt[i];
        if(i===hdr)tr.classList.add('oxhdr');
        else if(n===0)tr.classList.add('oxempty');
        else if(hdr>=0&&i<hdr)tr.classList.add('oxtitle');
        else{tr.classList.add('oxdata');last=tr;}
        [...tr.cells].forEach(td=>{
          const m=(td.id||'').match(/^sjs-(.+)$/),txt=(td.textContent||'').trim();
          /* bỏ dòng trống đầu/cuối ô (Excel căn đáy ô; SheetJS đổi "\n" thành <br>) */
          const blank=n=>n&&((n.nodeType===3&&!/\S/.test(n.nodeValue))||(n.nodeType===1&&n.tagName==='BR'));
          while(blank(td.firstChild))td.removeChild(td.firstChild);while(blank(td.lastChild))td.removeChild(td.lastChild);
          if(td.firstChild&&td.firstChild.nodeType===3)td.firstChild.nodeValue=td.firstChild.nodeValue.replace(/^\s+/,'');
          td.classList.toggle('oxe',txt==='');
          if(m){const c=X.utils.decode_cell(m[1]).c;td.setAttribute('data-oxl',labels[c]!==undefined?labels[c]:(hdr>=0?'':(typeof easyOxFid!=='undefined'?easyOxFid.colName(c):'')));}
        });
        const nx=tr.nextElementSibling;if(nx&&nx.classList.contains('oxrowpics')&&tr.classList.contains('oxdata'))tr.classList.add('oxhas');
      });
    }
    /* ---------- Chạm ô nhiều chữ → khung đọc đầy đủ; chạm ảnh → xem toàn màn hình ---------- */
    function openLightbox(url){
      let lb=document.getElementById('oxLightbox');
      if(!lb){lb=document.createElement('div');lb.id='oxLightbox';lb.innerHTML='<button class="x" type="button">✕</button><img alt="">';document.body.appendChild(lb);
        lb.querySelector('.x').onclick=ev=>{ev.stopPropagation();lb.classList.remove('open','full');};
        lb.querySelector('img').onclick=()=>lb.classList.toggle('full');}
      lb.querySelector('img').src=url;lb.classList.remove('full');lb.classList.add('open');
    }
    function openCellSheet(addr,text){
      let sh=document.getElementById('oxCellSheet');
      if(!sh){sh=document.createElement('div');sh.id='oxCellSheet';
        sh.innerHTML='<div class="box"><div class="hd"><span></span><button type="button" data-a="copy"></button><button type="button" data-a="close"></button></div><pre></pre></div>';
        document.body.appendChild(sh);
        sh.addEventListener('click',ev=>{const a=ev.target&&ev.target.dataset&&ev.target.dataset.a;
          if(ev.target===sh||a==='close'){sh.classList.remove('open');return;}
          if(a==='copy'){const t=sh.querySelector('pre').textContent;if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).catch(()=>{});else{const x=document.createElement('textarea');x.value=t;document.body.appendChild(x);x.select();try{document.execCommand('copy');}catch(_){}x.remove();}showNotice(T('Đã sao chép.'),1500);}});}
      sh.querySelector('.hd span').textContent=T('Nội dung ô')+(addr?' · '+addr:'');
      sh.querySelector('[data-a=copy]').textContent=T('Sao chép');sh.querySelector('[data-a=close]').textContent=T('Đóng');
      sh.querySelector('pre').textContent=text;sh.classList.add('open');
    }
    document.addEventListener('click',ev=>{
      try{
        const td=ev.target&&ev.target.closest?ev.target.closest('#ovDoc.ox td'):null;
        if(!td||td.closest('tr.oxrowpics'))return;
        if(typeof ofEditing!=='undefined'&&ofEditing)return;
        const text=(td.innerText||'').trim();if(!text)return;
        if($('ovDoc').classList.contains('oxcard'))return;     // dạng thẻ: chữ đã hiện đủ
        const cut=td.querySelector(':scope>div[style*="max-height"]'),sp=td.querySelector(':scope>div.oxsp'),clipped=td.classList.contains('oxhash')||(cut?(cut.scrollHeight>cut.clientHeight+3||cut.scrollWidth>cut.clientWidth+3):false)||(sp?sp.scrollWidth>sp.clientWidth+3:(td.scrollHeight>td.clientHeight+3||td.scrollWidth>td.clientWidth+3));
        if(clipped||text.length>=240){const m=(td.id||'').match(/^sjs-(.+)$/);openCellSheet(m?m[1]:'',text);}
      }catch(_){}
    },false);
    /* ---------- v3.06: .xls/.xlsb/.csv — bố cục từ SheetJS (không có XML kiểu ô → chưa có màu/viền) ---------- */
    const SYN_META={id:'syn',styles:{xf:[],css:''},blobs:{}};
    const synCache=new WeakMap();
    function synthSheet(ws){
      const sh={cols:[],rows:new Map(),cellS:new Map(),merges:[],view:{grid:true,ySplit:0,xSplit:0},defRow:15,defCol:null,drawingPath:null};
      if(!ws)return sh;
      const X=window.XLSX,rg=oxShownRef||X.utils.decode_range(ws['!ref']||'A1'),key=rg.e.r+':'+rg.e.c,old=synCache.get(ws);
      if(old&&old.key===key)return old.sh;
      const given=new Set();
      (ws['!cols']||[]).forEach((c,i)=>{if(!c)return;const px=c.wpx!=null?c.wpx:(c.wch!=null?widthPx(c.wch):(c.width!=null?widthPx(c.width):null));
        if(px!=null||c.hidden){sh.cols.push({min:i+1,max:i+1,w:null,px:px,hidden:!!c.hidden,s:0});if(px!=null)given.add(i);}});
      (ws['!rows']||[]).forEach((r,i)=>{if(!r)return;const ht=r.hpt!=null?r.hpt:(r.hpx!=null?r.hpx*72/96:null);sh.rows.set(i+1,{ht:ht,custom:ht!==null,hidden:!!r.hidden,s:0});});
      (ws['!merges']||[]).forEach(m=>{try{sh.merges.push(X.utils.encode_range(m));}catch(_){}});
      const inMerge=new Set();(ws['!merges']||[]).forEach(m=>{if(m.e.c>m.s.c)for(let r=m.s.r;r<=m.e.r;r++)inMerge.add(r+':'+m.s.c);});
      const mx={};const lastR=Math.min(rg.e.r,rg.s.r+400);
      for(let r=rg.s.r;r<=lastR;r++)for(let c=rg.s.c;c<=rg.e.c;c++){
        if(given.has(c)||inMerge.has(r+':'+c))continue;const cell=ws[X.utils.encode_cell({r,c})];if(!cell||cell.v==null)continue;
        const t=String(cell.w!=null?cell.w:cell.v);let n=0;for(const ch of t.split('\n')[0])n+=/[ᄀ-ᇿ⺀-꓏가-힣豈-﫿＀-￯]/.test(ch)?2:1;
        if(!mx[c]||n>mx[c])mx[c]=n;
      }
      Object.keys(mx).forEach(c=>{sh.cols.push({min:+c+1,max:+c+1,w:null,px:Math.round(Math.max(48,Math.min(320,mx[c]*7.4+14))),hidden:false,s:0});});
      synCache.set(ws,{key,sh});return sh;
    }
    const colInfo=(sh,c)=>sh.cols.find(x=>c+1>=x.min&&c+1<=x.max)||null;
    const colHidden=(sh,c)=>{const i=colInfo(sh,c);return !!(i&&i.hidden);};
    const colW=(sh,c)=>{const i=colInfo(sh,c);if(i&&i.px!=null)return i.px;const w=i&&i.w!==null?i.w:(sh.defCol!==null?sh.defCol:8.43);return widthPx(w);};

    /* ---------- Ảnh & hình vẽ ---------- */
    async function drawObjects(my,doc,table,meta,sh,ref,widths,trs,Z){
      let ov=doc.querySelector('.oxov');if(ov)ov.remove();
      if(!sh.drawingPath){const mm=$('ovMsg');if(mm&&/^Bố cục|^Original layout/.test(mm.textContent))mm.textContent='';return;}
      const df=meta.zip.file(sh.drawingPath);if(!df)return;
      const dtx=await df.async('string');if(dtx.length>8e6)return;   /* v4.3.2: tệp có hình vẽ nặng hàng chục MB XML (đã gặp tệp 40 MB, treo máy) → bỏ hình, vẫn hiện bảng */
      const d=xml(dtx),rels=await readRels(meta.zip,sh.drawingPath);
      if(my!==token||!doc.contains(table))return;
      ov=document.createElement('div');ov.className='oxov';doc.appendChild(ov);
      const colLeft=[0];widths.forEach((w,i)=>colLeft.push(colLeft[i]+w));
      const tTop=table.offsetTop,tLeft=table.offsetLeft;
      const rowTop=k=>{const tr=trs[k];if(!tr){const l=trs[trs.length-1];return l?l.offsetTop+l.offsetHeight:0;}return tr.offsetTop;};
      /* vị trí ô kể cả NGOÀI vùng dữ liệu (biểu đồ/ảnh thường đặt bên phải hoặc bên dưới bảng): cột/dòng thiếu tính theo độ rộng/chiều cao trong file */
      const colX=c=>{const ci=c-ref.s.c;if(ci<=0)return 0;if(ci<=widths.length)return colLeft[ci];let x=colLeft[widths.length];for(let k=ref.e.c+1;k<c;k++)x+=colHidden(sh,k)?0:Math.round(colW(sh,k)*Z);return x;};
      const rowY=r=>{const ri=r-ref.s.r;if(ri<=0)return 0;if(ri<trs.length)return rowTop(ri);const l=trs[trs.length-1];let y=l?l.offsetTop+l.offsetHeight:0;
        for(let k=ref.s.r+trs.length;k<r;k++){const info=sh.rows.get(k+1);y+=info&&info.hidden?0:Math.round(((info&&info.ht!==null)?info.ht:sh.defRow)*96/72*Z);}return y;};
      const cellPos=(col,row,cox,roy)=>({x:tLeft+colX(col)+cox*Z/EMU,y:tTop+rowY(row)+roy*Z/EMU});
      const off=e=>({col:num(kid(e,'col').textContent,0),row:num(kid(e,'row').textContent,0),cox:num(kid(e,'colOff').textContent,0),roy:num(kid(e,'rowOff').textContent,0)});
      let nPic=0,nShape=0,nChart=0;const unsup={chart:0,group:0};let z=1;
      for(const a of [...d.documentElement.childNodes].filter(n=>n.nodeType===1)){
        const kind=a.localName;if(!/Anchor$/.test(kind))continue;
        let box=null;
        if(kind==='twoCellAnchor'){
          const f=off(kid(a,'from')),t=off(kid(a,'to')),p1=cellPos(f.col,f.row,f.cox,f.roy),p2=cellPos(t.col,t.row,t.cox,t.roy);
          box={x:p1.x,y:p1.y,w:Math.max(2,p2.x-p1.x),h:Math.max(2,p2.y-p1.y)};
        }else if(kind==='oneCellAnchor'){
          const f=off(kid(a,'from')),e=kid(a,'ext'),p1=cellPos(f.col,f.row,f.cox,f.roy);
          box={x:p1.x,y:p1.y,w:num(e.getAttribute('cx'),0)*Z/EMU,h:num(e.getAttribute('cy'),0)*Z/EMU};
        }else if(kind==='absoluteAnchor'){
          const p=kid(a,'pos'),e=kid(a,'ext');box={x:tLeft+num(p.getAttribute('x'),0)*Z/EMU,y:tTop+num(p.getAttribute('y'),0)*Z/EMU,w:num(e.getAttribute('cx'),0)*Z/EMU,h:num(e.getAttribute('cy'),0)*Z/EMU};
        }
        if(!box)continue;
        const pic=kid(a,'pic'),sp=kid(a,'sp')||kid(a,'cxnSp'),gf=kid(a,'graphicFrame'),gr=kid(a,'grpSp');
        let el=null;
        if(pic){el=await buildPicture(meta,rels,pic,box);if(el)nPic++;}
        else if(sp){el=buildShape(meta,sp,box,Z);if(el)nShape++;}
        else if(gf){
          const svg=await chartSvg(meta,rels,gf,box.w,box.h);
          if(svg){el=document.createElement('div');el.className='oxshape oxchart';el.style.cssText='left:'+box.x+'px;top:'+box.y+'px;width:'+box.w+'px;height:'+box.h+'px';el.innerHTML=svg;const s=el.firstChild;if(s){s.setAttribute('width','100%');s.setAttribute('height','100%');}nChart++;}
          else{unsup.chart++;el=placeholder(box,'📊');}
        }
        else if(gr){el=await buildGroup(meta,rels,gr,box,Z,0);if(el)nShape++;else{unsup.group++;el=placeholder(box,'▧');}}
        if(el){el.style.zIndex=String(z++);ov.appendChild(el);}
        if(my!==token)return;
      }
      const msg=$('ovMsg');
      if(msg){
        const un=[];if(unsup.chart)un.push(unsup.chart+' '+T('biểu đồ'));if(unsup.group)un.push(unsup.group+' '+T('nhóm hình'));
        let t=nChart?T('Bố cục như file gốc: # ảnh, # hình vẽ, # biểu đồ.').replace('#',nPic).replace('#',nShape).replace('#',nChart):(nPic||nShape)?T('Bố cục như file gốc: # ảnh, # hình vẽ.').replace('#',nPic).replace('#',nShape):'';
        if(un.length)t+=(t?' · ':'')+T('Chưa hiển thị được: {list}').replace('{list}',un.join(', '));
        if(!/^Tệp lớn|^Bảng lớn/.test(msg.textContent)||t)msg.textContent=t||msg.textContent;
      }
    }
    /* v3.06: biểu đồ xuất từ Google Sheets/LibreOffice thường không lưu sẵn số liệu (numCache rỗng) → đọc số từ các ô theo công thức tham chiếu */
    function fillChartCache(cdoc){
      if(!oxWb)return;const x=window.XLSX,CNS='http://schemas.openxmlformats.org/drawingml/2006/chart';
      ['numRef','strRef'].forEach(tag=>all(cdoc,tag).forEach(ref=>{
        const fe=kid(ref,'f');if(!fe)return;
        const ce=kid(ref,tag==='numRef'?'numCache':'strCache');
        if(ce&&all(ce,'pt').length)return;
        const m=/^(?:'((?:[^']|'')+)'|([^'!]+))!\$?([A-Z]+)\$?(\d+)(?::\$?([A-Z]+)\$?(\d+))?$/.exec(fe.textContent.trim());if(!m)return;
        const sn=(m[1]?m[1].replace(/''/g,"'"):m[2]),ws=oxWb.Sheets[sn];if(!ws)return;
        const a=x.utils.decode_cell(m[3]+m[4]),b=m[5]?x.utils.decode_cell(m[5]+m[6]):a,vals=[];
        for(let r=a.r;r<=b.r;r++)for(let c=a.c;c<=b.c;c++){const cell=ws[x.utils.encode_cell({r,c})];vals.push(cell&&cell.v!==undefined&&cell.v!==''?(tag==='numRef'?cell.v:(cell.w!==undefined?cell.w:cell.v)):null);}
        if(ce)ref.removeChild(ce);
        const nc=cdoc.createElementNS(CNS,'c:'+(tag==='numRef'?'numCache':'strCache'));
        const fc=cdoc.createElementNS(CNS,'c:formatCode');fc.textContent='General';if(tag==='numRef')nc.appendChild(fc);
        const pc=cdoc.createElementNS(CNS,'c:ptCount');pc.setAttribute('val',String(vals.length));nc.appendChild(pc);
        vals.forEach((v,i)=>{if(v===null)return;const pt=cdoc.createElementNS(CNS,'c:pt');pt.setAttribute('idx',String(i));const ve=cdoc.createElementNS(CNS,'c:v');ve.textContent=String(v);pt.appendChild(ve);nc.appendChild(pt);});
        ref.appendChild(nc);
      }));
    }
    window.oxFillChartCache=fillChartCache;
    async function chartSvg(meta,rels,gf,w,h){
      try{
        const c=all(gf,'chart')[0],rid=c&&c.getAttributeNS(NS_R,'id'),rel=rid&&rels[rid];if(!rel||!window.easyChartSvg)return null;
        const f=meta.zip.file(rel.target);if(!f)return null;
        const cdoc=xml(await f.async('string'));
        try{fillChartCache(cdoc);}catch(_){}
        const svg=easyChartSvg(cdoc,Math.round(w),Math.round(h),meta.theme);
        return svg&&/NaN|undefined/.test(svg)?null:svg;   /* v3.06: vẽ hỏng (NaN) → hiện khung giữ chỗ và báo "chưa hiển thị được" */
      }catch(_){return null;}
    }
    function placeholder(box,icon){
      const e=document.createElement('div');e.className='oxph';
      e.style.cssText='left:'+box.x+'px;top:'+box.y+'px;width:'+box.w+'px;height:'+box.h+'px';e.textContent=icon;return e;
    }
    async function buildPicture(meta,rels,pic,box){
      const blip=all(pic,'blip')[0];if(!blip)return null;
      const rid=blip.getAttributeNS(NS_R,'embed'),rel=rels[rid];if(!rel)return null;
      const url=await mediaUrl(meta,rel.target);if(!url)return null;
      const xf=all(pic,'xfrm')[0],rot=xf?num(xf.getAttribute('rot'),0)/60000:0,fh=xf&&xf.getAttribute('flipH')==='1',fv=xf&&xf.getAttribute('flipV')==='1';
      const sr=all(pic,'srcRect')[0];
      const wrap=document.createElement('div');wrap.className='oxpic';
      wrap.style.cssText='left:'+box.x+'px;top:'+box.y+'px;width:'+box.w+'px;height:'+box.h+'px;overflow:hidden'+((rot||fh||fv)?';transform:rotate('+rot+'deg)'+(fh?' scaleX(-1)':'')+(fv?' scaleY(-1)':''):'');
      const im=document.createElement('img');im.decoding='async';im.loading='lazy';im.alt='';im.src=url;
      if(sr){
        const l=num(sr.getAttribute('l'),0)/100000,t=num(sr.getAttribute('t'),0)/100000,r=num(sr.getAttribute('r'),0)/100000,b=num(sr.getAttribute('b'),0)/100000;
        const fw=1-l-r,fh2=1-t-b;
        if(fw>0.01&&fh2>0.01)im.style.cssText='position:absolute;width:'+(100/fw)+'%;height:'+(100/fh2)+'%;left:'+(-l/fw*100)+'%;top:'+(-t/fh2*100)+'%';
      }else im.style.cssText='width:100%;height:100%;display:block';
      wrap.appendChild(im);return wrap;
    }
    /* v4.3.2: nhóm hình (bìa có khung + góc trang trí): dựng đệ quy; toạ độ con quy đổi theo chOff/chExt → ô chứa; lật/xoay của nhóm áp lên cả ô chứa */
    async function buildGroup(meta,rels,gr,box,Z,depth){
      const pr=kid(gr,'grpSpPr'),xf=pr&&kid(pr,'xfrm');if(!xf||depth>6)return null;
      const co=kid(xf,'chOff'),ce=kid(xf,'chExt');if(!co||!ce)return null;
      const ox=num(co.getAttribute('x'),0),oy=num(co.getAttribute('y'),0),cw=Math.max(1,num(ce.getAttribute('cx'),1)),ch=Math.max(1,num(ce.getAttribute('cy'),1));
      const rot=num(xf.getAttribute('rot'),0)/60000,fh=xf.getAttribute('flipH')==='1',fv=xf.getAttribute('flipV')==='1';
      const W=Math.max(1,box.w),H=Math.max(1,box.h),wrap=document.createElement('div');wrap.className='oxgrp';
      wrap.style.cssText='left:'+box.x+'px;top:'+box.y+'px;width:'+W+'px;height:'+H+'px'+((rot||fh||fv)?';transform:rotate('+rot+'deg)'+(fh?' scaleX(-1)':'')+(fv?' scaleY(-1)':''):'');
      let z=1,n=0;
      for(const c of [...gr.childNodes].filter(k=>k.nodeType===1)){
        const nm=c.localName;if(!/^(sp|cxnSp|pic|grpSp)$/.test(nm))continue;
        const sx=nm==='grpSp'?kid(kid(c,'grpSpPr')||c,'xfrm'):(kid(c,'spPr')?kid(kid(c,'spPr'),'xfrm'):kid(kid(c,'grpSpPr')||c,'xfrm')),o=sx&&kid(sx,'off'),e=sx&&kid(sx,'ext');
        if(!o||!e)continue;
        const b={x:(num(o.getAttribute('x'),0)-ox)/cw*W,y:(num(o.getAttribute('y'),0)-oy)/ch*H,w:num(e.getAttribute('cx'),0)/cw*W,h:num(e.getAttribute('cy'),0)/ch*H};
        let el=null;
        try{el=nm==='grpSp'?await buildGroup(meta,rels,c,b,Z,depth+1):nm==='pic'?await buildPicture(meta,rels,c,b):buildShape(meta,c,b,Z);}catch(_){el=null;}
        if(el){el.style.zIndex=String(z++);wrap.appendChild(el);n++;}
      }
      return n?wrap:null;
    }
    function buildShape(meta,sp,box,Z){
      const theme=meta.theme,isCx=sp.localName==='cxnSp';
      const spPr=kid(sp,'spPr'),geom=spPr&&kid(spPr,'prstGeom'),prst=geom?attr(geom,'prst','rect'):'rect',style=kid(sp,'style');
      const xf=spPr&&kid(spPr,'xfrm'),fh=xf&&xf.getAttribute('flipH')==='1',fv=xf&&xf.getAttribute('flipV')==='1',rot=xf?num(xf.getAttribute('rot'),0)/60000:0;
      /* nền */
      let fill=null,fa=1;
      if(spPr&&kid(spPr,'noFill'))fill=null;
      else if(spPr&&kid(spPr,'solidFill')){const c=drawColor(kid(spPr,'solidFill'),theme);if(c){fill=c.hex;fa=c.alpha;}}
      else if(style){const fr=kid(style,'fillRef');if(fr&&num(fr.getAttribute('idx'),0)>0){const c=drawColor(fr,theme);if(c){fill=c.hex;fa=c.alpha;}}}
      /* viền */
      let stroke=null,sw=1,dash='';
      const ln=spPr&&kid(spPr,'ln');
      if(ln&&kid(ln,'noFill'))stroke=null;
      else{
        if(ln&&kid(ln,'solidFill')){const c=drawColor(kid(ln,'solidFill'),theme);if(c)stroke=c.hex;}
        else if(style){const lr=kid(style,'lnRef');if(lr&&num(lr.getAttribute('idx'),0)>0){const c=drawColor(lr,theme);if(c)stroke=c.hex;sw=[0,0.75,1.5,2.25][Math.min(3,+lr.getAttribute('idx'))]*96/72;}}
        if(ln&&ln.getAttribute('w'))sw=num(ln.getAttribute('w'),9525)/EMU;
        const pd=ln&&kid(ln,'prstDash');if(pd&&/dash|dot/i.test(attr(pd,'val','')))dash=' stroke-dasharray="6 4"';
      }
      sw*=Z;
      const W=Math.max(1,box.w),H=Math.max(1,box.h);
      const flipCss=(fh||fv)&&!(prst==='line'||prst==='straightConnector1'||isCx)?';transform:scale('+(fh?-1:1)+','+(fv?-1:1)+')':'';   /* v4.3.2: lật ngang/dọc hình (góc trang trí bìa) — chỉ lật nét vẽ, chữ giữ nguyên */
      let svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'" style="position:absolute;left:0;top:0;overflow:visible'+flipCss+'">';
      const f=fill?' fill="'+fill+'" fill-opacity="'+fa+'"':' fill="none"',s=stroke?' stroke="'+stroke+'" stroke-width="'+Math.max(0.5,sw)+'"'+dash:' stroke="none"';
      const av={};all(geom||spPr||sp,'gd').forEach(g=>{const m=String(g.getAttribute('fmla')||'').match(/val\s+(-?\d+)/);if(m)av[g.getAttribute('name')]=+m[1];});
      const arrow=(ln)=>{const t=ln&&kid(ln,'tailEnd'),h=ln&&kid(ln,'headEnd');return {tail:t&&attr(t,'type','none')!=='none',head:h&&attr(h,'type','none')!=='none'};};
      if(prst==='line'||prst==='straightConnector1'||isCx){
        const a=arrow(ln),x1=fh?W:0,y1=fv?H:0,x2=fh?0:W,y2=fv?0:H,col=stroke||'#000',ww=Math.max(1,sw);
        const mk=(window.__oxMarkSeq=(window.__oxMarkSeq||0)+1),mid='oxm'+mk,nid='oxn'+mk;   /* id riêng cho mỗi mũi tên, tránh trùng id khiến đầu mũi tên lấy sai màu */
        svg+='<defs><marker id="'+mid+'" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="'+col+'"/></marker><marker id="'+nid+'" markerWidth="8" markerHeight="8" refX="1" refY="4" orient="auto-start-reverse"><path d="M0,0 L8,4 L0,8 z" fill="'+col+'"/></marker></defs>';
        svg+='<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+col+'" stroke-width="'+ww+'"'+dash+(a.tail?' marker-end="url(#'+mid+')"':'')+(a.head?' marker-start="url(#'+nid+')"':'')+'/>';
      }else if(prst==='ellipse'){
        svg+='<ellipse cx="'+W/2+'" cy="'+H/2+'" rx="'+W/2+'" ry="'+H/2+'"'+f+s+'/>';
      }else if(prst==='roundRect'){
        const r=Math.min(W,H)*Math.min(50000,av.adj===undefined?16667:av.adj)/100000;
        svg+='<rect x="0" y="0" width="'+W+'" height="'+H+'" rx="'+r+'" ry="'+r+'"'+f+s+'/>';
      }else if(/^wedge(Round)?RectCallout$|^wedgeEllipseCallout$/.test(prst)){
        const dx=(av.adj1===undefined?-20833:av.adj1)/100000*W,dy=(av.adj2===undefined?62500:av.adj2)/100000*H,tx=W/2+dx,ty=H/2+dy;
        const horiz=Math.abs(dx/W)>Math.abs(dy/H);let pts;
        if(horiz){const y1=dy>0?H*7/12:H*2/12,y2=dy>0?H*10/12:H*5/12;
          /* đuôi chèn vào cạnh trái/phải */
          if(dx>0)pts=[[0,0],[W,0],[W,y1],[tx,ty],[W,y2],[W,H],[0,H]];else pts=[[0,0],[W,0],[W,H],[0,H],[0,y2],[tx,ty],[0,y1]];}
        else{const x1=dx>0?W*7/12:W*2/12,x2=dx>0?W*10/12:W*5/12;
          if(dy>0)pts=[[0,0],[W,0],[W,H],[x2,H],[tx,ty],[x1,H],[0,H]];else pts=[[0,0],[x1,0],[tx,ty],[x2,0],[W,0],[W,H],[0,H]];}
        svg+='<polygon points="'+pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ')+'"'+f+s+' stroke-linejoin="miter"/>';
      }else if(prst==='frame'){
        /* v4.3.2: khung viền (bìa) — hình chữ nhật rỗng ở giữa; trước đây vẽ đặc nên che hết chữ và bảng bên dưới */
        const ss=Math.min(W,H),a=Math.min(ss/2,ss*(av.adj1===undefined?12500:av.adj1)/100000);
        svg+='<path fill-rule="evenodd" d="M0,0H'+W+'V'+H+'H0Z M'+a+','+a+'V'+(H-a)+'H'+(W-a)+'V'+a+'Z"'+f+s+'/>';
      }else if(prst==='halfFrame'){
        const ss=Math.min(W,H),y1=Math.min(H,ss*(av.adj1===undefined?33333:av.adj1)/100000),x1=Math.min(W,ss*(av.adj2===undefined?33333:av.adj2)/100000),
          x2=W-y1*(W-x1)/Math.max(1,H-y1),y2=H-x1*(H-y1)/Math.max(1,W-x1);
        svg+='<polygon points="0,0 '+W+',0 '+x2.toFixed(1)+','+y1.toFixed(1)+' '+x1.toFixed(1)+','+y1.toFixed(1)+' '+x1.toFixed(1)+','+y2.toFixed(1)+' 0,'+H+'"'+f+s+'/>';
      }else{
        svg+='<rect x="0" y="0" width="'+W+'" height="'+H+'"'+f+s+'/>';
      }
      svg+='</svg>';
      const wrap=document.createElement('div');wrap.className='oxshape';
      wrap.style.cssText='left:'+box.x+'px;top:'+box.y+'px;width:'+W+'px;height:'+H+'px'+((rot||fh||fv)&&!/line|Connector|cxn/.test(prst+isCx)?';transform:rotate('+rot+'deg)':'');
      wrap.innerHTML=svg;
      /* chữ trong hình */
      const tb=kid(sp,'txBody');
      if(tb){
        const paras=kids(tb,'p'),txt=paras.map(p=>all(p,'t').map(t=>t.textContent).join('')).join('').trim();
        if(txt){
          const bp=kid(tb,'bodyPr'),anchor=attr(bp,'anchor','t'),fontRef=style&&kid(style,'fontRef'),defC=fontRef?drawColor(fontRef,theme):null;
          const ins=(n,d)=>num(attr(bp,n,d),d)/EMU;
          const t=document.createElement('div');t.className='oxtxt';
          t.style.cssText='padding:'+ins('tIns',45720)*Z+'px '+ins('rIns',91440)*Z+'px '+ins('bIns',45720)*Z+'px '+ins('lIns',91440)*Z+'px;justify-content:'+({t:'flex-start',ctr:'center',b:'flex-end'})[anchor];
          paras.forEach(p=>{
            const pp=kid(p,'pPr'),d=document.createElement('div');d.style.textAlign=({l:'left',ctr:'center',r:'right',just:'justify'})[attr(pp,'algn','l')]||'left';
            const runs=kids(p,'r');
            if(!runs.length){d.innerHTML='&nbsp;';const ep=kid(p,'endParaRPr');if(ep&&ep.getAttribute('sz'))d.style.fontSize='calc(var(--oxz,1)*'+num(ep.getAttribute('sz'),1100)/100+'pt)';}   /* v4.3.2: dòng trống cao theo cỡ chữ của dòng (không phải cỡ mặc định) */
            runs.forEach(r=>{
              const rp=kid(r,'rPr'),sp2=document.createElement('span');sp2.textContent=(kid(r,'t')||{}).textContent||'';
              const sz=rp&&rp.getAttribute('sz')?num(rp.getAttribute('sz'),1100)/100:11;
              const col=rp&&kid(rp,'solidFill')?drawColor(kid(rp,'solidFill'),theme):defC;
              const lat=rp&&kid(rp,'latin'),tf=lat?String(lat.getAttribute('typeface')||'').replace(/[^\w \-]/g,''):'';
              sp2.style.cssText=(tf&&!/^\+/.test(tf)?'font-family:"'+tf+'",'+(/Times|Georgia|Garamond|Cambria|Book|Palatino/i.test(tf)?'serif':'sans-serif')+';':'')+'font-size:calc(var(--oxz,1)*'+sz+'pt);'+(col?'color:'+col.hex+';':'color:#000;')+(rp&&rp.getAttribute('b')==='1'?'font-weight:700;':'')+(rp&&rp.getAttribute('i')==='1'?'font-style:italic;':'')+(rp&&rp.getAttribute('u')&&rp.getAttribute('u')!=='none'?'text-decoration:underline;':'');
              d.appendChild(sp2);
            });
            t.appendChild(d);
          });
          wrap.appendChild(t);
        }
      }
      return wrap;
    }

    /* ---------- CSS nền, nút bật/tắt, móc vào app ---------- */
    const BASE_CSS=
      '#ovDoc.ox.oxfid{position:relative}\n'+
      '#ovDoc.ox.oxfid tr:first-child td:not([class*="xf"]){position:static;background:none;font-weight:400}\n'+
      '#ovDoc.ox.oxfid tr:first-child td{position:static;font-weight:400}\n'+
      '#ovDoc.ox.oxfid tr:nth-child(even) td:not([class*="xf"]){background:none}\n'+
      '#ovDoc.oxfid td,#ovDoc.oxfid th{padding:0 calc(var(--oxz,1)*3px);border:1px solid #d9d9d9;white-space:nowrap;text-overflow:clip;line-height:1.2;vertical-align:bottom;font-family:Carlito,Calibri,Roboto,Arial,sans-serif;font-size:calc(var(--oxz,1)*11pt);color:#000}\n'+
      '#ovDoc.oxfid td.oxcl,#ovDoc.oxfid th.oxcl{overflow:hidden}\n'+
      '#ovDoc.oxfid td>.oxsp{overflow:hidden;white-space:nowrap;box-sizing:border-box;display:flex}\n'+
      '#ovDoc.oxfid td>.oxsp.oxspR{justify-content:flex-end}#ovDoc.oxfid td>.oxsp.oxspC{justify-content:center}\n'+   /* hết chỗ: căn phải thì cắt bên trái, căn giữa thì cắt hai bên — như Excel */   /* v3.18: khung chữ tràn — rộng đúng tới ô có dữ liệu kế tiếp */
      '#ovDoc.oxfid td.oxsr{border-right-color:transparent}\n'+
      '#ovDoc.oxfid td.oxhash{position:relative;overflow:hidden}\n'+
      'body:not(.editing) #ovDoc.oxfid td.oxhash{color:transparent!important}\n'+
      'body:not(.editing) #ovDoc.oxfid td.oxhash::after{content:attr(data-oxh);position:absolute;inset:0;padding:0 calc(var(--oxz,1)*3px);display:flex;align-items:flex-end;justify-content:flex-end;color:var(--oxc,#000);white-space:nowrap}\n'+   /* v3.06: chỉ ô tràn chữ mới cắt — overflow:hidden trên mọi ô khiến bảng 40 nghìn ô mất ~10 giây để dựng */
      '#ovDoc.oxfid.oxnogrid td,#ovDoc.oxfid.oxnogrid th{border-color:transparent;border-style:none}\n'+   /* viền trong suốt 1px của ô kế bên thắng viền đen của ô này (cùng độ rộng, ô trái/trên ưu tiên) → mất nét trái/trên của bảng; dùng none để viền thật luôn thắng */
      '#ovDoc.oxfid,#ovDoc.oxfid table,#ovDoc.oxfid td,#ovDoc.oxfid th{-webkit-text-size-adjust:100%;text-size-adjust:100%}\n'+   /* v3.06: Chrome Android tự phóng chữ trong ô nhiều dòng → chữ vượt chiều cao dòng */
      '#ovDoc.oxfid table{border-collapse:collapse;background:#fff}\n'+
      '#ovDoc.oxfid .oxov{position:absolute;left:0;top:0;width:0;height:0;pointer-events:none;z-index:4}\n'+
      '#ovDoc.oxfid .oxpic,#ovDoc.oxfid .oxshape,#ovDoc.oxfid .oxph,#ovDoc.oxfid .oxgrp{position:absolute;box-sizing:border-box}\n'+
      '#ovDoc.oxfid .oxpic img{max-width:none}\n'+
      '#ovDoc.oxfid .oxtxt{position:absolute;inset:0;display:flex;flex-direction:column;box-sizing:border-box;overflow:visible;line-height:1.15;font-family:Carlito,Calibri,Roboto,Arial,sans-serif}\n'+
      '#ovDoc.oxfid .oxph{border:1.5px dashed #94a3b8;background:rgba(148,163,184,.12);display:flex;align-items:center;justify-content:center;font-size:28px;color:#64748b}\n'+
      '#oxFidBtn{margin-left:8px;white-space:nowrap}\n';
    function ensureButton(){
      if($('oxFidBtn'))return;const bar=$('oxFormulaBar');if(!bar)return;
      const b=document.createElement('button');b.id='oxFidBtn';b.type='button';b.className='sm';
      b.onclick=()=>{
        const order=['orig','compact','card'],cur=mode(),nx=order[(order.indexOf(cur)+1)%order.length];
        try{LS.set(MODE_KEY,nx);}catch(_){}refreshButton();try{oxShowSheet(oxIdx);}catch(_){}};
      bar.appendChild(b);refreshButton();
    }
    function refreshButton(){const b=$('oxFidBtn');if(!b)return;b.textContent='◐ '+T('Dạng')+': '+({card:T('Thẻ'),compact:T('Bảng gọn'),orig:T('Bản gốc')})[mode()];b.style.display='';}
    window.oxFidApply=idx=>{try{const q=apply(idx).catch(e=>console.warn('Excel gốc:',e));window.__oxApplyP=q;return q;}catch(e){console.warn(e);}};   /* v3.24: trả promise — oxShowSheet chờ dựng xong mới hiện bảng */
    window.oxFidRezoom=()=>{try{const q=apply(oxIdx).catch(()=>{});window.__oxApplyP=q;return q;}catch(_){return Promise.resolve();}};   /* v3.24: nhớ lần dựng mới nhất */
    window.oxFidOn=fidOn;
    window.oxFidResetCache=()=>{try{if(cache){cache.metaP.then(m=>Object.values(m.blobs).forEach(u=>{try{URL.revokeObjectURL(u);}catch(_){}})).catch(()=>{});}}catch(_){}cache=null;token++;};
    window.easyOxFid={apply,fidOn,mode,colName,tintHex,parseTheme,widthPx,i18n:()=>{i18nAssign();if(window.oxGridI18n)oxGridI18n();}};
  })();
  /* ================= HẾT v2.94 EXCEL GIỐNG BẢN GỐC ================= */
  /* ================= v3.06: EXCEL TRÊN ĐIỆN THOẠI =================
     Bổ sung cho kiểu "Bản gốc" (v2.94). KHÔNG thay bảng đang dùng để sửa/lưu — mọi thứ dưới đây nằm NGOÀI bảng:
       - tiêu đề cột A/B/C và số dòng dính mép; ghim dòng/cột (theo file, hoặc chạm một ô rồi bấm Ghim)
       - phóng to/thu nhỏ bằng hai ngón và nút −/+/Vừa; nhớ mức phóng theo từng file
       - chọn ô/vùng (kéo hoặc chạm đầu-cuối; chạm tiêu đề cột/dòng chọn cả cột/dòng), thanh trạng thái Đếm/Tổng/TB
       - tìm (không phân biệt dấu tiếng Việt) hoặc nhập địa chỉ ô (D23), tô sáng dòng tìm thấy
       - chạm đúp một ô để sửa */
  (function(){
    'use strict';
    const GW=40,CH=22,ZS=[0.15,0.25,0.35,0.5,0.6,0.75,1,1.25,1.5,2,3];
    const S={name:'',fr:{},rng:null,anc:null,rangeMode:false,hits:[],hi:-1,ctx:null,fz:[],mk:[],hitTd:[],chEl:[],rhEl:[],fzH:0,fzW:0,lastTd:null,lastT:0,drag:null,rangeHint:false};
    const MSG_TAP='Chạm một ô trước: sẽ ghim các dòng phía trên và cột bên trái ô đó (tính từ dòng/cột đang ở mép màn hình).';
    const Q=[
      ['Tìm','Find','Cari','찾기','検索','Hanapin','查找'],
      ['Ghim','Freeze','Sematkan','고정','固定','I-freeze','冻结'],
      ['Bỏ ghim','Unfreeze','Lepas','해제','解除','Alisin','取消'],
      ['Vùng','Range','Rentang','범위','範囲','Saklaw','区域'],
      ['Vừa','Fit','Pas','맞춤','全体','Fit','适应'],
      ['Tìm mã, chữ… hoặc nhập ô (vd D23)','Find text, code… or type a cell (e.g. D23)','Cari teks, kode… atau ketik sel (mis. D23)','검색어 또는 셀 입력 (예: D23)','文字・コード、またはセル (例: D23)','Maghanap o mag-type ng cell (hal. D23)','查找文字… 或输入单元格 (如 D23)'],
      ['Không thấy','Not found','Tidak ditemukan','없음','見つかりません','Walang nakita','未找到'],
      ['Chạm một ô trước: sẽ ghim các dòng phía trên và cột bên trái ô đó (tính từ dòng/cột đang ở mép màn hình).','Tap a cell first: the rows above and the columns to its left (from the screen edge) will be frozen.','Ketuk sel dulu: baris di atas dan kolom di kirinya akan disematkan.','먼저 셀을 탭하세요: 위쪽 행과 왼쪽 열이 고정됩니다.','先にセルをタップ: その上の行と左の列を固定します。','Mag-tap muna ng cell: ifi-freeze ang mga row sa itaas at column sa kaliwa.','请先点一个单元格:其上方的行和左侧的列将被冻结。'],
      ['Vùng ghim quá lớn so với màn hình.','The frozen area is too large for the screen.','Area sematan terlalu besar untuk layar.','고정 영역이 화면에 비해 너무 큽니다.','固定範囲が画面に対して大きすぎます。','Masyadong malaki ang frozen na area para sa screen.','冻结区域相对屏幕过大。'],
      ['Chọn vùng: kéo ngón tay qua các ô, hoặc chạm ô đầu rồi ô cuối. Bấm "Vùng" lần nữa để cuộn lại.','Range: drag across cells, or tap the first then the last cell. Tap "Range" again to scroll.','Rentang: seret melintasi sel, atau ketuk sel pertama lalu terakhir. Ketuk "Rentang" lagi untuk menggulir.','범위: 셀 위로 드래그하거나 첫 셀과 마지막 셀을 탭하세요. 다시 누르면 스크롤됩니다.','範囲: セルをなぞるか、最初と最後のセルをタップ。もう一度押すとスクロールに戻ります。','Saklaw: i-drag sa mga cell, o i-tap ang una at huling cell. I-tap muli para mag-scroll.','区域:在单元格上拖动,或依次点首尾单元格。再按一次恢复滚动。'],
      ['Tổng','Sum','Jumlah','합계','合計','Kabuuan','合计'],
      ['Đếm','Count','Hitung','개수','個数','Bilang','计数'],
      ['TB','Avg','Rata','평균','平均','Avg','平均'],
      ['Dạng .xls/.xlsb/.csv: hiển thị độ rộng cột, chiều cao dòng, ô gộp; chưa có màu và viền. Khi sửa sẽ lưu thành file .xlsx mới.','.xls/.xlsb/.csv: column widths, row heights and merged cells are shown; colours and borders are not. Editing saves a NEW .xlsx file.','.xls/.xlsb/.csv: lebar kolom, tinggi baris, sel gabungan ditampilkan; warna dan border belum. Hasil edit disimpan sebagai file .xlsx BARU.','.xls/.xlsb/.csv: 열 너비·행 높이·병합 셀을 표시하며 색과 테두리는 아직 없습니다. 수정하면 새 .xlsx로 저장됩니다.','.xls/.xlsb/.csv: 列幅・行高・結合セルを表示(色と罫線は未対応)。編集すると新しい .xlsx で保存されます。','.xls/.xlsb/.csv: ipinapakita ang lapad, taas at merged cell; wala pang kulay at border. Sa pag-edit, magse-save ng BAGONG .xlsx.','.xls/.xlsb/.csv:显示列宽、行高、合并单元格;暂无颜色和边框。编辑后将另存为新的 .xlsx。'],
      ['Lọc cột','Filter column','Filter kolom','열 필터','列をフィルター','I-filter ang column','筛选列'],
      ['Chọn tất cả','Select all','Pilih semua','모두 선택','すべて選択','Piliin lahat','全选'],
      ['Bỏ chọn tất cả','Clear all','Hapus semua','모두 해제','すべて解除','Alisin lahat','全不选'],
      ['Áp dụng','Apply','Terapkan','적용','適用','Ilapat','应用'],
      ['Xóa lọc','Clear filter','Hapus filter','필터 해제','フィルター解除','Alisin ang filter','清除筛选'],
      ['Dòng nút lọc…','Filter row…','Baris filter…','필터 행…','フィルター行…','Hilera ng filter…','筛选行…'],
      ['Đặt nút lọc ▾ ở dòng tiêu đề nào?','Which row should the ▾ filter buttons sit on?','Di baris mana tombol filter ▾ ditempatkan?','▾ 필터 버튼을 어느 행에 둘까요?','▾ フィルターボタンを置く行は?','Aling hilera ilalagay ang ▾ filter?','▾ 筛选按钮放在哪一行?'],
      ['Dòng','Row','Baris','행','行','Hilera','行'],
      ['Dùng dòng này','Use this row','Pakai baris ini','이 행 사용','この行を使う','Gamitin ang hilerang ito','使用此行'],
      ['Đã đặt nút lọc ở dòng','Filter buttons moved to row','Tombol filter dipindah ke baris','필터 버튼을 이동한 행','フィルターボタンを移動した行','Inilipat ang filter sa hilera','筛选按钮已移到行'],
      ['(Trống)','(Blanks)','(Kosong)','(비어 있음)','(空白)','(Walang laman)','(空白)'],
      ['Đang lọc','Filtered','Terfilter','필터링됨','絞り込み中','Naka-filter','已筛选'],
      ['dòng','rows','baris','행','行','hilera','行'],
      ['Tìm trong danh sách…','Search list…','Cari daftar…','목록 검색…','リスト内検索…','Maghanap sa listahan…','在列表中搜索…'],
      ['Chọn giá trị','Choose a value','Pilih nilai','값 선택','値を選択','Pumili ng halaga','选择值'],
      ['Nhập tay','Type manually','Ketik manual','직접 입력','手入力','Mano-manong i-type','手动输入'],
      ['Đã ghim','Frozen','Disematkan','고정됨','固定済み','Naka-freeze','已冻结']
    ];
    function i18n(){const o={};Q.forEach(r=>{o[r[0]]={en:r[1],id:r[2],ko:r[3],ja:r[4],fil:r[5],'zh-CN':r[6]};});try{Object.assign(I18N,o);}catch(_){}}
    i18n();window.oxGridI18n=i18n;

    const X=()=>window.XLSX;
    const cn=c=>easyOxFid.colName(c);
    const el=(t,c)=>{const e=document.createElement(t);if(c)e.className=c;return e;};
    const addrOf=td=>{const m=td&&/^sjs-(.+)$/.exec(td.id||'');return m?m[1]:null;};
    const sheetKey=name=>(($('ovName')||{}).textContent||'')+'|'+name;
    const zKey=name=>'easy_oxz_'+sheetKey(name);
    const curZ=()=>{const v=parseFloat($('ovDoc').style.getPropertyValue('--oxz'));return isFinite(v)&&v>0?v:1;};
    const fmt=n=>n.toLocaleString(undefined,{maximumFractionDigits:3});
    const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d');

    /* vùng có dữ liệu thật (bỏ phần trống do định dạng ở cuối) — dùng khi bảng khai báo quá lớn */
    window.oxGridUsed=(ws)=>{let mr=-1,mc=-1;const x=X();
      for(const k in ws){if(k.charCodeAt(0)===33)continue;const c=ws[k];if(!c||c.v===undefined||c.v==='')continue;const p=x.utils.decode_cell(k);if(p.r>mr)mr=p.r;if(p.c>mc)mc=p.c;}
      return mr<0?null:{r:mr,c:mc};};
    /* mức phóng ban đầu: đã nhớ theo file → dùng; điện thoại → không nhỏ hơn 75% để đọc được */
    window.oxGridZ0=(Z,name)=>{let v=NaN;try{v=parseFloat(LS.get(zKey(name),''));}catch(_){}
      if(v>0.1&&v<=3)return v;return window.innerWidth<=600?Math.max(.35,Z):Z;};   /* v4.3.2: điện thoại mở vừa khít vùng có dữ liệu (trước: tối thiểu 75% → chỉ thấy vài cột) */

    /* ---------- CSS ---------- */
    const CSS=
      '#ovDoc.oxfid .oxcolbar{position:sticky;top:0;z-index:8;display:flex;height:'+CH+'px;background:#f1f3f4;border-bottom:1px solid #c4c7c5;box-sizing:border-box;user-select:none;-webkit-user-select:none}\n'+
      '#ovDoc.oxfid .oxcorner{position:sticky;left:0;z-index:9;flex:0 0 '+GW+'px;background:#e8eaed;border-right:1px solid #c4c7c5;box-sizing:border-box}\n'+
      '#ovDoc.oxfid .oxch{flex:0 0 auto;box-sizing:border-box;border-right:1px solid #dadce0;font:600 11px/'+(CH-1)+'px Roboto,Arial,sans-serif;color:#5f6368;text-align:center;overflow:hidden;background:#f1f3f4;white-space:nowrap}\n'+
      '#ovDoc.oxfid .oxch.on{background:#d3e3fd;color:#0b57d0;box-shadow:inset 0 -2px 0 #0b57d0}\n'+
      '#ovDoc.oxfid .oxch.fz{position:sticky;z-index:9}\n'+
      '#ovDoc.oxfid .oxrowbar,#ovDoc.oxfid .oxrowbar2{position:sticky;left:0;height:0;width:'+GW+'px;z-index:7}\n'+
      '#ovDoc.oxfid .oxrowbar2{top:'+CH+'px;z-index:8}\n'+
      '#ovDoc.oxfid .oxrh{position:absolute;left:0;width:'+GW+'px;box-sizing:border-box;border-bottom:1px solid #dadce0;border-right:1px solid #c4c7c5;background:#f1f3f4;font:600 11px Roboto,Arial,sans-serif;color:#5f6368;display:flex;align-items:center;justify-content:center;overflow:hidden;user-select:none;-webkit-user-select:none}\n'+
      '#ovDoc.oxfid .oxrh.on{background:#d3e3fd;color:#0b57d0;box-shadow:inset -2px 0 0 #0b57d0}\n'+
      '#ovDoc.oxfid .oxrh.hid{visibility:hidden}\n'+
      '#ovDoc.oxfid td.oxsel{outline:2px solid #0b57d0;outline-offset:-2px}\n'+
      '#ovDoc.oxfid td.oxin{box-shadow:inset 0 0 0 9999px rgba(11,87,208,.13)}\n'+
      '#ovDoc.oxfid td.oxhit{box-shadow:inset 0 0 0 9999px rgba(255,214,0,.5)}\n'+
      '#ovDoc.oxfid td.oxcur{outline:3px solid #f59e0b;outline-offset:-3px;box-shadow:inset 0 0 0 9999px rgba(255,214,0,.7)}\n'+
      '#oxBand{position:absolute;left:0;pointer-events:none;z-index:6;background:rgba(245,158,11,.14);border-top:1px solid rgba(245,158,11,.75);border-bottom:1px solid rgba(245,158,11,.75);box-sizing:border-box}\n'+
      '#oxDock{display:none;flex:0 0 auto;background:#fff;border-top:1px solid var(--line,#d9e2ec);padding-bottom:env(safe-area-inset-bottom)}\n'+
      '#oxStat{display:none;padding:5px 12px;font:600 12.5px Roboto,Arial,sans-serif;color:#0b57d0;background:#eef3fd;border-bottom:1px solid #d3e3fd;white-space:nowrap;overflow-x:auto}\n'+
      '#oxFind{display:none;align-items:center;gap:6px;padding:6px 8px;border-bottom:1px solid var(--line,#d9e2ec)}\n'+
      '#oxFind input{flex:1;min-width:0;height:36px;border:1px solid #c4c7c5;border-radius:18px;padding:0 14px;font-size:15px;background:#fff}\n'+
      '#oxFind button{flex:0 0 auto;width:36px;height:36px;border-radius:50%;border:1px solid #c4c7c5;background:#fff;font-size:14px;padding:0}\n'+
      '#oxFindN{flex:0 0 auto;font:600 12px Roboto,Arial,sans-serif;color:#5f6368;min-width:38px;text-align:center}\n'+
      '#oxBar{display:flex;align-items:stretch;justify-content:space-between;gap:2px;padding:4px 6px}\n'+
      '#oxBar button{flex:1 1 0;min-width:0;height:44px;border:0;border-radius:10px;background:transparent;font-size:11px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;color:#3c4043;padding:0}\n'+
      '#oxBar button b{font-size:17px;line-height:1;font-weight:400}\n'+
      '#oxBar button.on{background:#d3e3fd;color:#0b57d0}\n'+
      '#oxBar button.oxzv{flex:0 0 52px;font-weight:700;font-size:12px}\n';
    function ensureCss(){if($('oxgridCss'))return;const s=document.createElement('style');s.id='oxgridCss';s.textContent=CSS+CSS2+(typeof CSS3==='string'?CSS3:'');document.head.appendChild(s);}

    /* ---------- Thanh công cụ dưới đáy ---------- */
    function ensureDock(){
      ensureCss();
      let d=$('oxDock');
      if(!d){
        const ov=$('officeView');if(!ov)return null;
        d=el('div');d.id='oxDock';
        d.innerHTML='<div id="oxFltInfo"></div><div id="oxStat"></div>'+
          '<div id="oxFind"><input id="oxFindIn" type="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false">'+
          '<button type="button" data-a="fprev" aria-label="Prev">▲</button><button type="button" data-a="fnext" aria-label="Next">▼</button><span id="oxFindN"></span><button type="button" data-a="fclose" aria-label="Close">✕</button></div>'+
          '<div id="oxBar">'+
          '<button type="button" data-a="find"><b>🔍</b><span data-l="Tìm"></span></button>'+
          '<button type="button" data-a="freeze"><b>📌</b><span data-l="Ghim" id="oxFzL"></span></button>'+
          '<button type="button" data-a="range"><b>▦</b><span data-l="Vùng"></span></button>'+
          '<button type="button" data-a="fit"><b>⤢</b><span data-l="Vừa"></span></button>'+
          '<button type="button" data-a="zout"><b>−</b></button>'+
          '<button type="button" data-a="zreset" class="oxzv" id="oxZ">100%</button>'+
          '<button type="button" data-a="zin"><b>+</b></button></div>';
        ov.appendChild(d);
        d.addEventListener('click',onDock);
        $('oxFindIn').addEventListener('input',()=>{clearTimeout(S.ft);S.ft=setTimeout(()=>runSearch($('oxFindIn').value),220);});
        $('oxFindIn').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();stepHit(e.shiftKey?-1:1);}});
        new MutationObserver(()=>{const dk=$('oxDock');if(dk)dk.style.display=$('ovDoc').classList.contains('oxfid')?'block':'none';}).observe($('ovDoc'),{attributes:true,attributeFilter:['class']});
        bindDoc($('ovDoc'));
      }
      d.style.display=$('ovDoc').classList.contains('oxfid')?'block':'none';
      d.querySelectorAll('[data-l]').forEach(s=>{s.textContent=T(s.dataset.l);});
      $('oxFindIn').placeholder=T('Tìm mã, chữ… hoặc nhập ô (vd D23)');
      return d;
    }
    window.oxGridOff=()=>{const d=$('oxDock');if(d)d.style.display='none';};

    function onDock(e){
      const b=e.target.closest&&e.target.closest('button');if(!b)return;
      const a=b.dataset.a,c=S.ctx;if(!c)return;
      if(a==='find'){const f=$('oxFind');const on=f.style.display!=='flex';f.style.display=on?'flex':'none';if(on)$('oxFindIn').focus();else closeFind();}
      else if(a==='fclose')closeFind();
      else if(a==='fnext')stepHit(1);
      else if(a==='fprev')stepHit(-1);
      else if(a==='freeze')toggleFreeze();
      else if(a==='range'){S.rangeMode=!S.rangeMode;b.classList.toggle('on',S.rangeMode);c.doc.style.touchAction=S.rangeMode?'none':'';
        if(S.rangeMode&&!S.rangeHint){S.rangeHint=true;showNotice(T('Chọn vùng: kéo ngón tay qua các ô, hoặc chạm ô đầu rồi ô cuối. Bấm "Vùng" lần nữa để cuộn lại.'),5200);}}
      else if(a==='fit')fitWidth();
      else if(a==='fltclear')window.oxGridClearFlt();
      else if(a==='zout'){const z=curZ(),n=[...ZS].reverse().find(v=>v<z-.01);if(n)zoomAbout(n);}
      else if(a==='zin'){const z=curZ(),n=ZS.find(v=>v>z+.01);if(n)zoomAbout(n);}
      else if(a==='zreset')zoomAbout(1);
    }

    /* ---------- Dựng tiêu đề cột/dòng và ghim (gọi từ apply() của kiểu "Bản gốc") ---------- */
    window.oxGridPre=function(c){
      const {doc,table,sh,ref,widths,trs,rowH}=c;
      ensureDock();
      S.ctx=c;
      const key=sheetKey(c.name);
      if(S.name!==key){S.name=key;S.anc=null;S.rng=null;S.hits=[];S.hi=-1;S.hitTd=[];S.mk=[];}
      if(sh._y===undefined){sh._y=sh.view.ySplit||0;sh._x=sh.view.xSplit||0;}
      sh.view.ySplit=0;                       // tắt cách ghim cũ: module này ghim cả dòng lẫn cột
      doc.querySelectorAll('.oxcolbar,.oxrowbar,.oxrowbar2,#oxBand').forEach(e=>e.remove());
      if(!c.isX){const m=$('ovMsg');if(m&&!m.textContent)m.textContent=T('Tệp không kèm định dạng ô (.csv hoặc Excel đời rất cũ): chỉ hiện độ rộng cột, chiều cao dòng, ô gộp.');}
      const totalW=widths.reduce((a,b)=>a+b,0);
      table.style.marginLeft=GW+'px';
      const cb=el('div','oxcolbar');cb.style.width=(GW+totalW)+'px';
      const corner=el('div','oxcorner');cb.appendChild(corner);
      S.chEl=[];
      widths.forEach((w,i)=>{const h=el('div','oxch');h.style.flex='0 0 '+w+'px';h.dataset.c=String(ref.s.c+i);h.textContent=w>=14?cn(ref.s.c+i):'';if(!w)h.style.display='none';cb.appendChild(h);S.chEl[i]=h;});
      const rb=el('div','oxrowbar'),rb2=el('div','oxrowbar2');
      doc.insertBefore(cb,table);doc.insertBefore(rb,table);doc.insertBefore(rb2,table);
      S.rhEl=[];
      const frag=document.createDocumentFragment();
      trs.forEach((tr,k)=>{
        if(!rowH[k])return;
        const hh=tr.offsetHeight,d=el('div','oxrh');d.dataset.k=String(k);d.style.top=tr.offsetTop+'px';d.style.height=hh+'px';
        d.style.fontSize=Math.max(6,Math.min(11,hh-2))+'px';d.textContent=hh>=6?String(ref.s.r+k+1):'';   /* v4.3.2: dòng thấp vẫn có số */frag.appendChild(d);S.rhEl[k]=[d];
      });
      rb.appendChild(frag);
      const user=S.fr[key];   // undefined: theo file · null: đã bỏ ghim · {r,c}: ghim theo ô người dùng chọn
      const want=user===undefined?{rs:ref.s.r,r:sh._y,cs:ref.s.c,c:sh._x}:(user||{r:0,c:0});
      S.fileFz=want;
      applyFreeze(c,want);
      corner.innerHTML=isFrozen()?'<span class="oxpin" title="'+T('Bỏ ghim dòng/cột')+'">📌</span>':'';   /* v3.19 */
      buildFilters(c);
      mark();updateZ();
      try{uiSync();if(window.__oxHint&&isUiOn()){window.__oxHint=false;if(window.easyOxGuide)easyOxGuide.maybe();}   /* v4.3.2: bỏ lời nhắc nổi đè lên bảng (chế độ xem nằm trong ⋮) */   /* v3.26: lần đầu → bảng hướng dẫn (đã gồm mẹo chế độ xem) */}catch(_){}
    };

    function clearFreeze(){
      S.fz.forEach(td=>{td.style.position='';td.style.top='';td.style.left='';td.style.zIndex='';if(td.dataset.oxbg){td.style.backgroundColor='';delete td.dataset.oxbg;}});
      S.fz=[];S.fzH=0;S.fzW=0;
      document.querySelectorAll('#ovDoc .oxfzbg').forEach(e=>e.remove());
      document.querySelectorAll('#ovDoc .oxch.fz').forEach(h=>{h.classList.remove('fz');h.style.left='';});
      document.querySelectorAll('#ovDoc .oxrh.hid').forEach(e=>e.classList.remove('hid'));
      const r2=document.querySelector('#ovDoc .oxrowbar2');if(r2){r2.textContent='';r2.style.top='';}
      S.rhEl.forEach(a=>{if(a&&a.length>1)a.length=1;});
    }
    /* fr = {rs,r,cs,c}: ghim các dòng rs..r-1 và cột cs..c-1 (chỉ số tuyệt đối). Dòng/cột phía trước rs/cs vẫn cuộn đi như Excel */
    function applyFreeze(c,fr){
      clearFreeze();
      const {doc,table,ref,widths,trs,rowH}=c,x=X();
      const k0=Math.max(0,Math.min((fr.rs!=null?fr.rs:ref.s.r)-ref.s.r,trs.length)),i0=Math.max(0,Math.min((fr.cs!=null?fr.cs:ref.s.c)-ref.s.c,widths.length));
      const nr=Math.max(k0,Math.min((fr.r||0)-ref.s.r,trs.length)),nc=Math.max(i0,Math.min((fr.c||0)-ref.s.c,widths.length));
      if(nr===k0&&nc===i0)return true;
      const rowTop=[0];for(let k=0;k<trs.length;k++)rowTop.push(rowTop[k]+(rowH[k]||0));
      const colLeft=[0];for(let i=0;i<widths.length;i++)colLeft.push(colLeft[i]+widths[i]);
      const fh=rowTop[nr]-rowTop[k0],fw=colLeft[nc]-colLeft[i0];
      if(fh>doc.clientHeight*.45||fw>(doc.clientWidth-GW)*.6)return false;
      S.fzH=fh;S.fzW=fw;
      const jobs=[];
      trs.forEach((tr,k)=>{
        const rowFz=k>=k0&&k<nr;
        [...tr.cells].forEach(td=>{
          const a=addrOf(td);if(!a)return;
          const p=x.utils.decode_cell(a),ci=p.c-ref.s.c,colFz=ci>=i0&&ci<nc;
          if(rowFz||colFz)jobs.push({td,k,ci,rowFz,colFz});
        });
      });
      const bgs=jobs.map(j=>getComputedStyle(j.td).backgroundColor);      // đọc hết trước…
      jobs.forEach((j,n)=>{                                                  // …rồi mới ghi
        const td=j.td;td.style.position='sticky';
        if(j.rowFz)td.style.top=(CH+rowTop[j.k]-rowTop[k0])+'px';
        if(j.colFz)td.style.left=(GW+colLeft[j.ci]-colLeft[i0])+'px';
        td.style.zIndex=j.rowFz&&j.colFz?6:(j.rowFz?4:3)+(td.dataset.oxspill?1:0);   /* v3.18: ô có chữ tràn nằm trên ô bên cạnh (dòng/cột ghim có nền đặc) */
        if(bgs[n]==='rgba(0, 0, 0, 0)'||bgs[n]==='transparent'){td.style.backgroundColor='#fff';td.dataset.oxbg='1';}
        S.fz.push(td);
      });
      /* v3.19: nền đặc phía sau dải ghim — với border-collapse, viền giữa các ô sticky không che được chữ của dòng cuộn bên dưới (lộ thành vệt chữ cắt ngang). Lớp này nằm dưới ô ghim, trên ô thường */
      const bgc=doc.classList.contains('oxnogrid')?'#fff':'#e2e3e3',tw=colLeft[widths.length],th=rowTop[trs.length];
      if(fh){const d=el('div','oxfzbg');d.style.cssText='position:sticky;top:'+CH+'px;z-index:3;pointer-events:none;background:'+bgc+';height:'+fh+'px;width:'+tw+'px;margin-left:'+GW+'px;margin-top:'+rowTop[k0]+'px;margin-bottom:'+(-(rowTop[k0]+fh))+'px';doc.insertBefore(d,table);}
      if(fw){const d=el('div','oxfzbg');d.style.cssText='position:sticky;left:'+GW+'px;z-index:3;pointer-events:none;background:'+bgc+';width:'+fw+'px;height:'+th+'px;margin-left:'+(GW+colLeft[i0])+'px;margin-bottom:'+(-th)+'px';doc.insertBefore(d,table);}
      for(let i=i0;i<nc;i++){const h=S.chEl[i];if(h){h.classList.add('fz');h.style.left=(GW+colLeft[i]-colLeft[i0])+'px';}}
      const rb2=doc.querySelector('.oxrowbar2');rb2.style.top=(CH-rowTop[k0])+'px';
      for(let k=k0;k<nr;k++){const o=S.rhEl[k]&&S.rhEl[k][0];if(!o)continue;o.classList.add('hid');const d=o.cloneNode(true);d.classList.remove('hid');d.style.top=rowTop[k]+'px';rb2.appendChild(d);S.rhEl[k].push(d);}
      return true;
    }
    function isFrozen(){return !!(S.fzH||S.fzW);}
    window.oxGridApi={ctx:()=>S.ctx,isFrozen,toggleFreeze:()=>toggleFreeze(),sel:()=>S.rng};   /* v3.19: cho module oxsize / menu ⋮ */
    function toggleFreeze(){
      const c=S.ctx;if(!c)return;const key=S.name;
      if(isFrozen()){S.fr[key]=null;applyFreeze(c,{r:0,c:0});mark();syncFzBtn();return;}
      const a=S.anc;if(!a){showNotice(T(MSG_TAP),4200);return;}
      const p=X().utils.decode_cell(a),doc=c.doc;
      const rowTop=[0];for(let k=0;k<c.trs.length;k++)rowTop.push(rowTop[k]+(c.rowH[k]||0));
      const colLeft=[0];for(let i=0;i<c.widths.length;i++)colLeft.push(colLeft[i]+c.widths[i]);
      let k0=0;while(k0<c.trs.length&&rowTop[k0]<doc.scrollTop-2)k0++;
      let i0=0;while(i0<c.widths.length&&colLeft[i0]<doc.scrollLeft-2)i0++;
      const fr={rs:c.ref.s.r+k0,r:p.r,cs:c.ref.s.c+i0,c:p.c};
      if(fr.r<=fr.rs&&fr.c<=fr.cs){showNotice(T(MSG_TAP),4200);return;}
      if(!applyFreeze(c,fr)){applyFreeze(c,{r:0,c:0});showNotice(T('Vùng ghim quá lớn so với màn hình.'),3800);return;}
      S.fr[key]=fr;mark();syncFzBtn();
    }
    function syncFzBtn(){const cr=document.querySelector('#ovDoc .oxcorner');if(cr&&!!cr.querySelector('.oxpin')!==isFrozen())cr.innerHTML=isFrozen()?'<span class="oxpin" title="'+T('Bỏ ghim dòng/cột')+'">📌</span>':'';const b=document.querySelector('#oxBar [data-a=freeze]'),l=$('oxFzL');if(!b)return;b.classList.toggle('on',isFrozen());if(l)l.textContent=T(isFrozen()?'Bỏ ghim':'Ghim');}

    /* ---------- Chọn ô / vùng / thanh trạng thái ---------- */
    function clearMarks(){
      S.mk.forEach(t=>t.classList.remove('oxsel','oxin'));S.mk=[];
      document.querySelectorAll('#ovDoc .oxch.on,#ovDoc .oxrh.on').forEach(e=>e.classList.remove('on'));
    }
    function mark(){
      clearMarks();syncFzBtn();
      const c=S.ctx;if(!c){return;}
      const x=X();let r1,c1,r2,c2;
      if(S.rng){r1=S.rng.r1;c1=S.rng.c1;r2=S.rng.r2;c2=S.rng.c2;}
      else if(S.anc){const p=x.utils.decode_cell(S.anc);r1=r2=p.r;c1=c2=p.c;}
      else{updateStat();return;}
      const single=r1===r2&&c1===c2;let n=0;
      for(let r=r1;r<=r2&&n<20000;r++)for(let cc=c1;cc<=c2&&n<20000;cc++){
        const td=document.getElementById('sjs-'+x.utils.encode_cell({r,c:cc}));
        if(td){td.classList.add(single||(r===r1&&cc===c1)?'oxsel':'oxin');S.mk.push(td);n++;}
      }
      for(let cc=c1;cc<=c2;cc++){const h=S.chEl[cc-c.ref.s.c];if(h)h.classList.add('on');}
      for(let r=r1;r<=r2;r++){const a=S.rhEl[r-c.ref.s.r];if(a)a.forEach(e=>e.classList.add('on'));}
      updateStat();
    }
    function updateStat(){
      const el=$('oxStat');if(!el)return;
      if(!S.rng){el.style.display='none';el.textContent='';return;}
      const c=S.ctx,x=X(),R=S.rng;let cnt=0,num=0,sum=0,seen=0;
      for(let r=R.r1;r<=R.r2&&seen<150000;r++)for(let cc=R.c1;cc<=R.c2&&seen<150000;cc++){
        seen++;const cell=c.ws[x.utils.encode_cell({r,c:cc})];if(!cell||cell.v===undefined||cell.v==='')continue;
        cnt++;if(cell.t==='n'&&isFinite(cell.v)){sum+=cell.v;num++;}
      }
      const lab=x.utils.encode_range({s:{r:R.r1,c:R.c1},e:{r:R.r2,c:R.c2}});
      el.textContent=lab+'  ·  '+T('Đếm')+' '+cnt+(num?'  ·  '+T('Tổng')+' '+fmt(sum)+'  ·  '+T('TB')+' '+fmt(sum/num):'');
      el.style.display='block';
    }
    const cellAt=(td)=>{const a=addrOf(td);return a?X().utils.decode_cell(a):null;};
    function headerTap(h){
      const c=S.ctx,r=c.ref,x=X();
      if(h.classList.contains('oxch')){const cc=+h.dataset.c;S.anc=x.utils.encode_cell({r:r.s.r,c:cc});S.rng={r1:r.s.r,r2:r.e.r,c1:cc,c2:cc};}
      else if(h.classList.contains('oxrh')){const k=+h.dataset.k,rr=r.s.r+k;S.anc=x.utils.encode_cell({r:rr,c:r.s.c});S.rng={r1:rr,r2:rr,c1:r.s.c,c2:r.e.c};}
      else{S.anc=x.utils.encode_cell(r.s);S.rng={r1:r.s.r,r2:r.e.r,c1:r.s.c,c2:r.e.c};}
      mark();
    }
    function setRange(p1,p2){S.rng={r1:Math.min(p1.r,p2.r),r2:Math.max(p1.r,p2.r),c1:Math.min(p1.c,p2.c),c2:Math.max(p1.c,p2.c)};mark();}
    function bindDoc(doc){
      doc.addEventListener('click',e=>{
        if(!doc.classList.contains('oxfid'))return;
        const h=e.target.closest&&e.target.closest('.oxch,.oxrh,.oxcorner');
        if(h){headerTap(h);return;}
        const td=e.target.closest&&e.target.closest('td');if(!td||!doc.contains(td))return;
        const p=cellAt(td);if(!p)return;
        if(S.rangeMode){
          if(S.dragMoved){S.dragMoved=false;return;}
          if(S.anc&&!S.rng&&S.anc!==addrOf(td)){setRange(X().utils.decode_cell(S.anc),p);}
          else{S.anc=addrOf(td);S.rng=null;mark();}
          return;
        }
        S.rng=null;S.anc=addrOf(td);mark();
        const now=Date.now();
        if(S.lastTd===td&&now-S.lastT<380){S.lastT=0;editCell(td);}else{S.lastTd=td;S.lastT=now;}
      });
      doc.addEventListener('pointerdown',e=>{
        if(!S.rangeMode||!doc.classList.contains('oxfid'))return;
        const td=e.target.closest&&e.target.closest('td');if(!td)return;
        const p=cellAt(td);if(!p)return;S.drag=p;S.dragMoved=false;
      });
      doc.addEventListener('pointermove',e=>{
        if(!S.drag||!S.rangeMode)return;
        const t=document.elementFromPoint(e.clientX,e.clientY),td=t&&t.closest&&t.closest('#ovDoc td');if(!td)return;
        const p=cellAt(td);if(!p)return;
        if(p.r!==S.drag.r||p.c!==S.drag.c||S.dragMoved){S.dragMoved=true;S.anc=X().utils.encode_cell(S.drag);setRange(S.drag,p);}
      });
      const up=()=>{S.drag=null;};doc.addEventListener('pointerup',up);doc.addEventListener('pointercancel',up);
      bindPinch(doc);
    }
    async function editCell(td){
      try{
        if(!ofEditing){ofSetEdit(true);if(!ofEditing)return;}
        let o=null;try{o=await dvOptions(td);}catch(_){}
        if(o&&o.length){showDV(td,o);return;}
        setTimeout(()=>{try{td.focus();}catch(_){}},40);
      }catch(_){}
    }

    /* ---------- Phóng to/thu nhỏ ---------- */
    function updateZ(){const z=$('oxZ');if(z)z.textContent=Math.round(curZ()*100)+'%';}
    async function zoomAbout(z,cx,cy){
      const doc=$('ovDoc'),c=S.ctx;if(!doc||!c)return;
      z=Math.max(.15,Math.min(3,z));const old=curZ();if(Math.abs(z-old)<.004)return;
      if(cx===undefined){cx=doc.clientWidth/2;cy=doc.clientHeight/2;}
      const ratio=z/old,tx=doc.scrollLeft+cx-GW,ty=doc.scrollTop+cy-CH;
      doc.style.setProperty('--oxz',z.toFixed(3));
      await window.oxFidRezoom();
      doc.scrollLeft=Math.max(0,tx*ratio+GW-cx);doc.scrollTop=Math.max(0,ty*ratio+CH-cy);
      try{LS.set(zKey(c.name),z.toFixed(3));}catch(_){}
      updateZ();
    }
    function fitWidth(){
      const c=S.ctx;if(!c)return;const tot=c.widths.reduce((a,b)=>a+b,0)/curZ();
      zoomAbout((c.doc.clientWidth-GW-6)/Math.max(1,tot),0,0);
    }
    function bindPinch(doc){
      let p=null;
      const kids=()=>[...doc.children].filter(k=>k.id!=='oxBand');
      const dist=(a,b)=>Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
      doc.addEventListener('touchstart',e=>{
        if(e.touches.length===2&&doc.classList.contains('oxfid')){
          const a=e.touches[0],b=e.touches[1],r=doc.getBoundingClientRect();
          p={d0:dist(a,b)||1,z0:curZ(),cx:(a.clientX+b.clientX)/2-r.left,cy:(a.clientY+b.clientY)/2-r.top,f:1};
        }
      },{passive:true});
      doc.addEventListener('touchmove',e=>{
        if(!p||e.touches.length!==2)return;
        e.preventDefault();
        let f=dist(e.touches[0],e.touches[1])/p.d0;f=Math.max(.15/p.z0,Math.min(3/p.z0,f));p.f=f;
        const ox=doc.scrollLeft+p.cx,oy=doc.scrollTop+p.cy;
        kids().forEach(k=>{k.style.transformOrigin=(ox-k.offsetLeft)+'px '+(oy-k.offsetTop)+'px';k.style.transform='scale('+f+')';});
      },{passive:false});
      const end=e=>{
        if(!p)return;if(e.touches&&e.touches.length>=2)return;
        const q=p;p=null;kids().forEach(k=>{k.style.transform='';k.style.transformOrigin='';});
        if(Math.abs(q.f-1)>.03)zoomAbout(q.z0*q.f,q.cx,q.cy);
      };
      doc.addEventListener('touchend',end);doc.addEventListener('touchcancel',end);
    }

    /* ---------- Tìm kiếm / nhập địa chỉ ô ---------- */
    function clearHits(){S.hitTd.forEach(t=>t.classList.remove('oxhit','oxcur'));S.hitTd=[];const b=$('oxBand');if(b)b.remove();}
    function closeFind(){const f=$('oxFind');if(f)f.style.display='none';clearHits();S.hits=[];S.hi=-1;const n=$('oxFindN');if(n)n.textContent='';}
    function runSearch(v){
      clearHits();S.hits=[];S.hi=-1;const c=S.ctx,nEl=$('oxFindN');if(!c||!nEl)return;
      v=(v||'').trim();if(!v){nEl.textContent='';return;}
      const x=X(),q=norm(v),R=c.ref,out=[];
      for(const k in c.ws){
        if(k.charCodeAt(0)===33)continue;const cell=c.ws[k];if(!cell||cell.v===undefined)continue;
        const t=cell.w!=null?cell.w:cell.v;if(norm(t).indexOf(q)<0)continue;
        const p=x.utils.decode_cell(k);if(p.r<R.s.r||p.r>R.e.r||p.c<R.s.c||p.c>R.e.c)continue;
        if(!(c.widths[p.c-R.s.c]>0)||!(c.rowH[p.r-R.s.r]>0))continue;      // bỏ ô nằm trong cột/dòng đang ẩn
        out.push(p);if(out.length>=5000)break;
      }
      out.sort((a,b)=>a.r-b.r||a.c-b.c);
      if(!out.length&&/^[a-z]{1,3}\d{1,7}$/i.test(v)){
        const p=x.utils.decode_cell(v.toUpperCase());
        if(p.r>=R.s.r&&p.r<=R.e.r&&p.c>=R.s.c&&p.c<=R.e.c&&c.widths[p.c-R.s.c]>0&&c.rowH[p.r-R.s.r]>0){S.hits=[p];S.hi=0;gotoHit(true);nEl.textContent='1/1';return;}
      }
      S.hits=out;
      if(!out.length){nEl.textContent=T('Không thấy');return;}
      for(let i=0;i<out.length&&i<1500;i++){const td=document.getElementById('sjs-'+x.utils.encode_cell(out[i]));if(td){td.classList.add('oxhit');S.hitTd.push(td);}}
      S.hi=0;gotoHit(true);
    }
    function stepHit(d){if(!S.hits.length)return;S.hi=(S.hi+d+S.hits.length)%S.hits.length;gotoHit(false);}
    function gotoHit(){
      const c=S.ctx,x=X(),p=S.hits[S.hi];if(!c||!p)return;
      const a=x.utils.encode_cell(p),td=document.getElementById('sjs-'+a),nEl=$('oxFindN');
      if(nEl)nEl.textContent=(S.hi+1)+'/'+S.hits.length;
      S.hitTd.forEach(t=>t.classList.remove('oxcur'));
      if(!td)return;
      td.classList.add('oxcur');if(S.hitTd.indexOf(td)<0)S.hitTd.push(td);
      S.rng=null;S.anc=a;mark();
      try{oxSetSelectedCell(td);}catch(_){}
      const doc=c.doc;let b=$('oxBand');if(!b){b=el('div');b.id='oxBand';doc.appendChild(b);}
      const tr=td.parentElement;b.style.top=(c.table.offsetTop+tr.offsetTop)+'px';b.style.height=tr.offsetHeight+'px';b.style.width=Math.max(doc.scrollWidth,doc.clientWidth)+'px';
      const dr=doc.getBoundingClientRect(),tb=td.getBoundingClientRect(),topPad=CH+S.fzH,leftPad=GW+S.fzW;
      const dy=tb.top-(dr.top+topPad+(doc.clientHeight-topPad)*.35);
      let dx=0;if(tb.left<dr.left+leftPad||tb.right>dr.right)dx=tb.left-(dr.left+leftPad+24);
      doc.scrollTo({top:Math.max(0,doc.scrollTop+dy),left:Math.max(0,doc.scrollLeft+dx),behavior:'auto'});
    }

    /* ---------- Đợt 4: lọc dữ liệu (chỉ để xem — không đổi file) + danh sách chọn (data validation) ---------- */
    const CSS2=
      '#ovDoc.oxfid .oxfl{position:absolute;left:0;top:0;width:0;height:0;z-index:6}\n'+
      '#ovDoc.oxfid .oxfb{position:absolute;box-sizing:border-box;width:17px;height:17px;min-width:0;min-height:0;max-width:17px;margin:0;padding:0;border:1px solid #8a8d91;border-radius:3px;background:#fff;color:#444;font:700 10px/15px Arial,sans-serif;text-align:center;cursor:pointer;touch-action:manipulation;box-shadow:none;display:block;overflow:hidden}\n'+
      '#ovDoc.oxfid .oxfb.on{background:#0b57d0;border-color:#0b57d0;color:#fff}\n'+
      '#ovDoc tr.oxfh{display:none}\n'+
      '#oxFltInfo{display:none;align-items:center;gap:8px;padding:5px 10px;background:#fff4d6;border-top:1px solid #e6cf8a;font:600 12px Roboto,Arial,sans-serif;color:#5b4500}\n'+
      '#oxFltInfo button{margin-left:auto;border:1px solid #b99a3a;background:#fff;border-radius:14px;padding:3px 10px;font:600 12px Roboto,Arial,sans-serif;color:#5b4500}\n'+
      '#oxFS,#oxDV{position:fixed;left:0;right:0;bottom:0;z-index:100000;display:none;flex-direction:column;max-height:72vh;background:#fff;border-radius:16px 16px 0 0;box-shadow:0 -6px 24px rgba(0,0,0,.3);font-family:Roboto,Arial,sans-serif;color:#202124}\n'+
      '#oxFS .h,#oxDV .h{display:flex;align-items:center;padding:12px 14px 6px;font-weight:700;font-size:15px}\n'+
      '#oxFS .h span,#oxDV .h span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n'+
      '#oxFS .h button,#oxDV .h button{border:0;background:none;font-size:20px;color:#5f6368}\n'+
      '#oxFS input[type=search]{margin:0 14px 6px;padding:9px 12px;border:1px solid #c4c7c5;border-radius:10px;font-size:15px}\n'+
      '#oxFS .t{display:flex;gap:8px;padding:0 14px 6px}\n'+
      '#oxFS .t button,#oxFS .f button,#oxDV .f button{border:1px solid #c4c7c5;background:#f6f8fc;border-radius:18px;padding:7px 14px;font-size:14px;color:#0b57d0;font-weight:600}\n'+
      '#oxFS .l,#oxDV .l{overflow:auto;flex:1 1 auto;border-top:1px solid #eee;-webkit-overflow-scrolling:touch}\n'+
      '#oxFS .l label{display:flex;align-items:center;gap:10px;padding:10px 14px;border-bottom:1px solid #f1f1f1;font-size:15px}\n'+
      '#oxFS .l label i{margin-left:auto;font-style:normal;color:#80868b;font-size:12px}\n'+
      '#oxFS .l input{width:20px;height:20px;flex:none}\n'+
      '#oxFS .f,#oxDV .f{display:flex;gap:8px;justify-content:flex-end;padding:10px 14px;border-top:1px solid #eee}\n'+
      '#oxFS .f .go{background:#0b57d0;color:#fff;border-color:#0b57d0}\n'+
      '#oxDV .l div{padding:13px 16px;border-bottom:1px solid #f1f1f1;font-size:16px}\n';
    S.flt={};S.afr=null;S.dv=null;S.vaf={};
    const fltOn=()=>{const f=S.flt[S.name]||{};return Object.keys(f).filter(k=>f[k]&&f[k].size);};
    function cellTxt(r,col){const td=document.getElementById('sjs-'+X().utils.encode_cell({r,c:col}));return td?td.textContent.replace(/\s+/g,' ').trim():'';}
    function reposRows(c){
      c.trs.forEach((tr,k)=>{const a=S.rhEl[k];if(!a)return;const h=tr.classList.contains('oxfh');
        a.forEach(d=>{if(h)d.style.display='none';else{d.style.display='';if(d.parentElement&&d.parentElement.classList.contains('oxrowbar')){d.style.top=tr.offsetTop+'px';d.style.height=tr.offsetHeight+'px';}}});});
    }
    function applyFlt(){
      const c=S.ctx,r=S.afr;if(!c||!r)return;
      const f=S.flt[S.name]||{},cols=fltOn();let tot=0,vis=0;
      for(let rr=r.s.r+1;rr<=r.e.r;rr++){
        const k=rr-c.ref.s.r,tr=c.trs[k];if(!tr||!c.rowH[k])continue;
        let hid=false;for(const col of cols){if(f[col].has(cellTxt(rr,+col))){hid=true;break;}}
        tr.classList.toggle('oxfh',hid);tot++;if(!hid)vis++;
      }
      reposRows(c);
      c.doc.querySelectorAll('.oxfb').forEach(b=>b.classList.toggle('on',cols.indexOf(b.dataset.c)>=0));
      const i=$('oxFltInfo');
      if(i){if(cols.length){i.style.display='flex';i.innerHTML='<span>▼ '+T('Đang lọc')+': '+vis+'/'+tot+' '+T('dòng')+'</span><button type="button" data-a="fltclear">'+T('Xóa lọc')+'</button>';}else{i.style.display='none';i.textContent='';}}
      mark();
    }
    function buildFilters(c){
      const doc=c.doc;doc.querySelectorAll('.oxfl').forEach(e=>e.remove());S.afr=null;
      const af=(S.vaf&&S.vaf[S.name])||(c.ws&&c.ws['!autofilter']&&c.ws['!autofilter'].ref);if(!af){const i=$('oxFltInfo');if(i)i.style.display='none';return;}
      let r;try{r=X().utils.decode_range(af);}catch(_){return;}
      S.afr=r;const layer=el('div','oxfl');doc.appendChild(layer);
      const items=[];
      const place=()=>{const lr=layer.getBoundingClientRect();items.forEach(it=>{const tr=it.td.getBoundingClientRect();it.b.style.left=Math.round(tr.right-lr.left-19)+'px';it.b.style.top=Math.round(Math.max(tr.top-lr.top,tr.bottom-lr.top-18))+'px';});};   /* v3.14: đặt theo vị trí thật của ô tiêu đề (trước đây lệch xuống dòng dưới) */
      for(let col=r.s.c;col<=r.e.c;col++){
        const td=document.getElementById('sjs-'+X().utils.encode_cell({r:r.s.r,c:col}));
        if(!td||td.offsetWidth<26||!td.offsetHeight)continue;
        const b=el('button','oxfb');b.type='button';b.dataset.c=String(col);b.textContent='▾';
        items.push({b,td});layer.appendChild(b);
      }
      place();
      /* v4.3.6: dòng tiêu đề được ghim (sticky) đứng yên khi cuộn còn lớp nút cuộn theo nội dung → nút trôi khỏi tiêu đề. Ô ghim → đặt lại nút theo vị trí thật mỗi lần cuộn; font tải xong làm đổi chiều cao dòng → đặt lại */
      if(doc._oxFltS){doc.removeEventListener('scroll',doc._oxFltS);doc._oxFltS=null;}
      if(items.some(it=>it.td.style.position==='sticky')){doc._oxFltS=()=>{if(layer.isConnected)place();};doc.addEventListener('scroll',doc._oxFltS,{passive:true});}
      try{if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{if(layer.isConnected)place();});}catch(_){}
      layer.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.oxfb');if(!b)return;e.stopPropagation();openFlt(+b.dataset.c);});
      if(fltOn().length)applyFlt();
    }
    function ensureFS(){
      let d=$('oxFS');if(d)return d;
      d=el('div');d.id='oxFS';
      d.innerHTML='<div class="h"><span id="oxFST"></span><button type="button" data-x="close" aria-label="Close">✕</button></div>'+
        '<input type="search" id="oxFSQ" autocomplete="off"><div class="t"><button type="button" data-x="all"></button><button type="button" data-x="none"></button><button type="button" data-x="row" style="margin-left:auto"></button></div>'+
        '<div class="l" id="oxFSL"></div><div class="f"><button type="button" data-x="clr"></button><button type="button" data-x="ok" class="go"></button></div>';
      document.body.appendChild(d);return d;
    }
    function openFlt(col){
      const c=S.ctx,r=S.afr;if(!c||!r)return;
      const d=ensureFS(),f=(S.flt[S.name]||(S.flt[S.name]={}));
      const hid=new Set(f[col]||[]),cnt=new Map(),srt=new Map();
      for(let rr=r.s.r+1;rr<=r.e.r;rr++){const k=rr-c.ref.s.r;if(!c.trs[k]||!c.rowH[k])continue;const v=cellTxt(rr,col);cnt.set(v,(cnt.get(v)||0)+1);if(!srt.has(v)){const t2=document.getElementById('sjs-'+X().utils.encode_cell({r:rr,c:col})),n2=t2&&parseFloat(t2.getAttribute('data-v'));srt.set(v,isFinite(n2)?n2:NaN);}}
      const vals=[...cnt.keys()].sort((a,b)=>{if(a===''||b==='')return a===''?1:-1;const na=srt.has(a)&&isFinite(srt.get(a))?srt.get(a):parseFloat(a),nb=srt.has(b)&&isFinite(srt.get(b))?srt.get(b):parseFloat(b);if(isFinite(na)&&isFinite(nb)&&na!==nb)return na-nb;return a.localeCompare(b,undefined,{numeric:true,sensitivity:'base'});});
      const head=cellTxt(r.s.r,col)||cn(col);
      $('oxFST').textContent=T('Lọc cột')+' · '+head;
      d.querySelector('[data-x=all]').textContent=T('Chọn tất cả');d.querySelector('[data-x=none]').textContent=T('Bỏ chọn tất cả');
      d.querySelector('[data-x=clr]').textContent=T('Xóa lọc');d.querySelector('[data-x=ok]').textContent=T('Áp dụng');d.querySelector('[data-x=row]').textContent=T('Dòng nút lọc…');
      $('oxFSQ').placeholder=T('Tìm trong danh sách…');$('oxFSQ').value='';
      const L=$('oxFSL');L.textContent='';
      const frag=document.createDocumentFragment(),shown=vals.slice(0,600);
      shown.forEach(v=>{const lb=el('label');lb.dataset.n=norm(v);const cb=el('input');cb.type='checkbox';cb.checked=!hid.has(v);cb.dataset.v=v;
        const sp=el('span');sp.textContent=v===''?T('(Trống)'):v;const n=el('i');n.textContent=String(cnt.get(v));lb.append(cb,sp,n);frag.appendChild(lb);});
      L.appendChild(frag);
      d.dataset.col=String(col);d.style.display='flex';
      d.onclick=e=>{
        const b=e.target.closest&&e.target.closest('button');if(!b)return;const x=b.dataset.x;
        const boxes=[...L.querySelectorAll('label')].filter(l=>l.style.display!=='none').map(l=>l.firstChild);
        if(x==='close'){d.style.display='none';}
        else if(x==='row'){d.style.display='none';pickFilterRow();}
        else if(x==='all')boxes.forEach(b2=>b2.checked=true);
        else if(x==='none')boxes.forEach(b2=>b2.checked=false);
        else if(x==='clr'||x==='ok'){
          const set=new Set();
          if(x==='ok'){L.querySelectorAll('input').forEach(i=>{if(!i.checked)set.add(i.dataset.v);});
            if(vals.length>shown.length)vals.slice(shown.length).forEach(v=>{if(hid.has(v))set.add(v);});}
          if(set.size)f[col]=set;else delete f[col];
          d.style.display='none';applyFlt();
        }
      };
      $('oxFSQ').oninput=()=>{const q=norm($('oxFSQ').value.trim());L.querySelectorAll('label').forEach(l=>{l.style.display=!q||l.dataset.n.indexOf(q)>=0?'':'none';});};
    }
    /* v4.3.6: chọn dòng gắn nút lọc ▾ (bảng có nhiều dòng tiêu đề: nhóm trên, tên cột dưới) */
    function pickFilterRow(){
      const c=S.ctx,r=S.afr;if(!c||!r)return;const x=X();
      const rows=[];const last=Math.min(r.e.r-1,r.s.r+12);
      for(let rr=Math.max(c.ref.s.r,r.s.r-8);rr<=last;rr++){const k=rr-c.ref.s.r;if(!c.trs[k]||!c.rowH[k])continue;
        let t='';for(let cc=r.s.c;cc<=r.e.c&&t.length<44;cc++){const v=cellTxt(rr,cc);if(v)t+=(t?' · ':'')+v;}
        rows.push({rr,t:t.slice(0,44)});}
      const esc=v=>String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;');
      const body='<div class="fm wd"><div style="font-size:14px;margin-bottom:6px">'+esc(T('Đặt nút lọc ▾ ở dòng tiêu đề nào?'))+'</div>'+
        rows.map(o=>'<button type="button" class="wide'+(o.rr===r.s.r?' pri':'')+'" data-fr="'+o.rr+'" style="text-align:left;margin:3px 0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(T('Dòng'))+' '+(o.rr+1)+(o.t?' — '+esc(o.t):'')+'</button>').join('')+'</div>';
      openSh(T('Dòng nút lọc…'),body,e=>{
        const b=e.target.closest('[data-fr]');if(!b)return;const nr=+b.dataset.fr;closeSh();
        if(nr===r.s.r)return;
        S.flt[S.name]={};applyFlt();                        /* bỏ lọc cũ (hiện lại mọi dòng) rồi dời nút */
        S.vaf[S.name]=x.utils.encode_range({s:{r:nr,c:r.s.c},e:{r:r.e.r,c:r.e.c}});
        buildFilters(c);
        showNotice(T('Đã đặt nút lọc ở dòng')+' '+(nr+1),2200);
      });
    }
    window.oxGridClearFlt=()=>{S.flt[S.name]={};applyFlt();};

    /* danh sách chọn (data validation, dạng list) — đọc từ XML của file xlsx/xlsm gốc */
    async function dvLoad(){
      if(!oxSourceFile||!/^(xlsx|xlsm)$/i.test(oxSourceExt||''))return null;
      if(S.dv&&S.dv.file===oxSourceFile)return S.dv;
      const zip=await JSZip.loadAsync(await oxSourceFile.arrayBuffer());
      const P=t=>new DOMParser().parseFromString(t,'application/xml');
      const wb=P(await zip.file('xl/workbook.xml').async('string')),rl=P(await zip.file('xl/_rels/workbook.xml.rels').async('string'));
      const rels={};[...rl.getElementsByTagName('Relationship')].forEach(r=>{rels[r.getAttribute('Id')]=r.getAttribute('Target');});
      const names={};[...wb.getElementsByTagName('definedName')].forEach(n=>{names[n.getAttribute('name')]=n.textContent;});
      const sheets={};
      for(const sh of [...wb.getElementsByTagName('sheet')]){
        let t=rels[sh.getAttribute('r:id')||sh.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id')];if(!t)continue;
        t=t.replace(/^\//,'');if(!/^xl\//.test(t))t='xl/'+t;
        const f=zip.file(t);if(!f)continue;
        const x=await f.async('string');if(x.indexOf('dataValidation')<0){sheets[sh.getAttribute('name')]=[];continue;}
        const doc=P(x);
        sheets[sh.getAttribute('name')]=[...doc.getElementsByTagName('dataValidation')].filter(v=>v.getAttribute('type')==='list').map(v=>{
          const f1=v.getElementsByTagName('formula1')[0];return {sq:(v.getAttribute('sqref')||'').split(/\s+/).filter(Boolean),f:f1?f1.textContent:''};});
      }
      S.dv={file:oxSourceFile,names,sheets};return S.dv;
    }
    function dvResolve(f,names,depth){
      f=String(f||'').trim();if(!f)return null;
      if(f[0]==='"')return f.slice(1,f.lastIndexOf('"')).replace(/""/g,'"').split(',').map(v=>v.trim());
      if(names[f]&&!depth)return dvResolve(names[f],names,1);
      const m=/^(?:'?([^'!]+)'?!)?\$?([A-Z]+)\$?(\d+)(?::\$?([A-Z]+)\$?(\d+))?$/.exec(f);if(!m)return null;
      const x=X(),sn=m[1]||oxWb.SheetNames[oxIdx],ws=oxWb.Sheets[sn];if(!ws)return null;
      const a=x.utils.decode_cell(m[2]+m[3]),b=m[4]?x.utils.decode_cell(m[4]+m[5]):a,out=[];
      for(let r=a.r;r<=b.r&&out.length<300;r++)for(let c2=a.c;c2<=b.c&&out.length<300;c2++){const cell=ws[x.utils.encode_cell({r,c:c2})];if(cell&&cell.v!==undefined&&cell.v!=='')out.push(String(cell.w!==undefined?cell.w:cell.v));}
      return out;
    }
    async function dvOptions(td){
      const dv=await dvLoad();if(!dv)return null;
      const list=dv.sheets[oxWb.SheetNames[oxIdx]]||[];if(!list.length)return null;
      const a=addrOf(td);if(!a)return null;const x=X(),p=x.utils.decode_cell(a);
      for(const v of list){for(const sq of v.sq){const rg=x.utils.decode_range(sq);
        if(p.r>=rg.s.r&&p.r<=rg.e.r&&p.c>=rg.s.c&&p.c<=rg.e.c){const o=dvResolve(v.f,dv.names,0);if(o&&o.length)return o;}}}
      return null;
    }
    function showDV(td,opts){
      let d=$('oxDV');
      if(!d){d=el('div');d.id='oxDV';d.innerHTML='<div class="h"><span></span><button type="button" data-x="close" aria-label="Close">✕</button></div><div class="l"></div><div class="f"><button type="button" data-x="type"></button></div>';document.body.appendChild(d);}
      d.querySelector('.h span').textContent=T('Chọn giá trị')+' · '+(addrOf(td)||'');d.querySelector('[data-x=type]').textContent=T('Nhập tay');
      const L=d.querySelector('.l');L.textContent='';const cur=td.textContent.trim();
      opts.forEach(o=>{const r=el('div');r.textContent=o;if(o===cur)r.style.cssText='background:#e8f0fe;font-weight:700';r.dataset.v=o;L.appendChild(r);});
      d.style.display='flex';
      const focus=sel=>{d.style.display='none';try{td.focus();if(sel){const g=getSelection(),rg=document.createRange();rg.selectNodeContents(td);g.removeAllRanges();g.addRange(rg);}}catch(_){}};
      d.onclick=e=>{
        const row=e.target.closest&&e.target.closest('[data-v]');
        if(row){const v=row.dataset.v;focus(true);try{document.execCommand('insertText',false,v);}catch(_){td.textContent=v;td.dispatchEvent(new Event('input',{bubbles:true}));}setTimeout(()=>{try{td.blur();}catch(_){}},60);return;}
        const b=e.target.closest&&e.target.closest('button');if(!b)return;
        if(b.dataset.x==='type')focus(false);else d.style.display='none';
      };
    }

    /* ================= Giao diện Excel gọn trên điện thoại (thanh trên, chip sheet, nút nổi, bảng công cụ) =================
       Chỉ bật khi: đang mở file Excel và màn hình ≤ 720px. Không đổi logic mở/sửa/lưu — chỉ khoác giao diện và gọi lại các hàm có sẵn. */
    const UL=[];const U=(vi,en)=>{UL.push([vi,en]);return vi;};
    const UI=new Proxy({
      view:U('Xem gốc','Original view'),compact:U('Bảng gọn','Compact'),card:U('Dạng thẻ','Cards'),
      done:U('Xong','Done'),editing:U('Đang sửa','Editing'),search:U('Tìm kiếm','Search'),more:U('Thêm','More'),
      save:U('Lưu','Save'),edit:U('Chỉnh sửa','Edit'),fn:U('Hàm (fx)','Functions (fx)'),filter:U('Lọc','Filter'),
      find:U('Tìm kiếm','Find'),range:U('Chọn vùng','Select range'),
      tools:U('Chỉnh sửa','Edit'),cellEdit:U('Sửa ô','Edit cell'),fmt:U('Định dạng','Format'),ins:U('Chèn','Insert'),
      chart:U('Biểu đồ','Chart'),sort:U('Sắp xếp','Sort'),copy:U('Sao chép','Copy'),cut:U('Cắt','Cut'),paste:U('Dán','Paste'),del:U('Xóa','Clear'),
      soon:U('Sắp có','Soon'),soonMsg:U('Tính năng này sẽ có ở bản sau.','This feature is coming in a later version.'),
      tapFirst:U('Chạm một ô trước.','Tap a cell first.'),sheets:U('Chọn sheet','Choose sheet'),
      saveAs:U('Lưu thành…','Save as…'),pdf:U('Xuất PDF','Export PDF'),open:U('Mở file khác','Open another file'),close:U('Đóng tài liệu','Close document'),
      freeze:U('Ghim dòng/cột','Freeze rows/columns'),fit:U('Vừa chiều rộng','Fit width'),
      copied:U('Đã sao chép','Copied'),pasted:U('Đã dán','Pasted'),cleared:U('Đã xóa nội dung','Cleared'),nothing:U('Không có gì để dán.','Nothing to paste.'),
      sumBelow:U('Công thức đã đặt ở ô dưới vùng chọn.','The formula was placed below the selection.'),
      pickFn:U('Chọn hàm','Choose a function'),noCell:U('Không có ô để đặt công thức.','No cell available for the formula.'),
      mode:U('Chế độ xem','View mode'),hint:U('Đang mở ở Bản gốc. Muốn chuyển chế độ xem, nhấn vào ⋮ → Chế độ xem.','Opened in Original view. To switch view mode, tap ⋮ → View mode.'),zoom:U('Thu phóng','Zoom'),filterOff:U('Tắt bộ lọc','Turn off filter'),
      info:U('Thông tin tệp','File info'),shown:U('Vùng đang hiển thị','Shown range'),sheetN:U('Trang tính','Sheet'),   /* v4.3.2 */
      /* v4.3.4: Định dạng / Sắp xếp / Chèn / Biểu đồ */
      fmtColor:U('Màu chữ','Text color'),fmtFill:U('Màu nền','Fill color'),fmtBorders:U('Viền','Borders'),fmtNum:U('Kiểu số','Number format'),fmtNone:U('Không','None'),
      fmtAll:U('Tất cả','All'),fmtOuter:U('Ngoài','Outer'),fmtBottom:U('Dưới','Bottom'),fmtNoBorder:U('Bỏ viền','No border'),fmtClear:U('Xóa định dạng','Clear formatting'),
      fmtDone:U('Đã định dạng','Formatted'),fmtOnlyX:U('Tính năng này chỉ dùng cho file .xlsx / .xlsm.','This feature works only for .xlsx / .xlsm files.'),
      nfGeneral:U('Chung','General'),nfNumber:U('Số 1,234','Number 1,234'),nfNumber2:U('Số 2 lẻ','Number 0.00'),nfDate:U('Ngày','Date'),nfText:U('Văn bản','Text'),
      soRange:U('Vùng dữ liệu','Data range'),soBy:U('Sắp xếp theo','Sort by'),soHdr:U('Dòng đầu là tiêu đề','First row is a header'),soAZ:U('A → Z (tăng dần)','A → Z (ascending)'),soZA:U('Z → A (giảm dần)','Z → A (descending)'),
      soBusy:U('Đang xử lý…','Working…'),soDone:U('Đã sắp xếp','Sorted'),colN:U('Cột','Column'),opFail:U('Không thực hiện được: ','Could not do it: '),
      chRange:U('Vùng dữ liệu','Data range'),chTitle:U('Tiêu đề biểu đồ (có thể để trống)','Chart title (optional)'),chType:U('Kiểu biểu đồ','Chart type'),chCol:U('Cột','Column'),chBar:U('Thanh ngang','Bar'),chLine:U('Đường','Line'),chPie:U('Tròn','Pie'),chHdr:U('Dòng đầu là tiêu đề dãy','First row holds series names'),chCat:U('Cột đầu là nhãn trục','First column holds labels'),chMake:U('Tạo biểu đồ','Create chart'),chDone:U('Đã tạo biểu đồ','Chart created'),chNeed:U('Chọn vùng gồm ít nhất 1 cột số liệu','Select a range with at least one numeric column'),
      insRowA:U('Chèn # dòng phía trên','Insert # row(s) above'),insRowB:U('Chèn # dòng phía dưới','Insert # row(s) below'),insColL:U('Chèn # cột bên trái','Insert # column(s) left'),insColR:U('Chèn # cột bên phải','Insert # column(s) right'),
      delRow:U('Xóa # dòng','Delete # row(s)'),delCol:U('Xóa # cột','Delete # column(s)'),delAsk:U('Xóa vùng đã chọn? Công thức đang tham chiếu vùng bị xóa sẽ báo #REF! như Excel.','Delete the selection? Formulas that refer to deleted cells will show #REF! as in Excel.'),
      insDone:U('Đã chèn','Inserted'),delDone:U('Đã xóa','Deleted'),
      undo:U('HOÀN TÁC','UNDO'),undone:U('Đã hoàn tác','Undone'),undoStale:U('Không hoàn tác được vì đã có thay đổi khác sau đó.','Cannot undo: other changes were made afterwards.'),
      soExpandT:U('Bạn chỉ chọn một phần dữ liệu.','You selected only part of the data.'),soExpandD:U('Các cột bên cạnh cũng có dữ liệu. Sắp xếp riêng vùng này sẽ làm lệch dữ liệu giữa các cột.','Neighbouring columns also hold data. Sorting this range alone will misalign rows.'),soExpandB:U('Mở rộng vùng','Expand to'),soOnly:U('Chỉ vùng đã chọn','Only the selection'),
      chCols:U('Cột số liệu','Data columns'),chNum:U('số','numbers'),chDate:U('ngày','date'),chText:U('chữ','text'),
    },{get:(o,k)=>typeof o[k]==='string'?T(o[k]):o[k]});   /* v3.27 */
    UL.forEach(r=>{Q.push([r[0],r[1],r[1],r[1],r[1],r[1],r[1]]);});i18n();
    const CSS3=`
body.oxui>header,body.oxui #mobileTopbar{display:none!important}
body.oxui #officeView{background:#fff}
body.oxui #ovTabsWrap:not([style*="none"]){display:flex!important;flex-wrap:nowrap!important;align-items:center;gap:6px;padding:8px 10px;background:#fff;border-bottom:none}
body.oxui #ovTabs{flex:1 1 0;min-width:0;display:flex;flex-wrap:nowrap;overflow-x:auto;gap:8px;padding:0}
body.oxui #ovTabs button{border:none;background:#e9f0fa;color:#1f2a3c;border-radius:18px;padding:8px 14px;font-size:14px;font-weight:600;min-height:0;white-space:nowrap}
body.oxui #ovTabs button.on{background:#e53935;color:#fff}
#oxTabMore{display:none;flex:none;width:34px;height:34px;border:none;border-radius:50%;background:#f1f4f9;color:#3b4a5e;font-size:15px;padding:0}
body.oxui #oxTabMore{display:block}
body.oxui #oxFormulaBar{display:none!important}
body.oxui.editing #oxFormulaBar{display:flex!important}
body.oxui #ofMenu{display:none!important}
body.oxui #oxFidBtn{display:none}
body.oxui #ovBody{background:#fff}
body.oxui #ovMsg{font-size:11px;padding:2px 10px;color:#7b8794}
#oxTop{display:none}
body.oxui #oxTop{display:flex;align-items:center;gap:8px;padding:8px 8px 6px 4px;background:#fff;font-family:Roboto,Arial,sans-serif}
#oxTop button{width:42px;height:42px;border:none;background:transparent;border-radius:50%;padding:0;display:flex;align-items:center;justify-content:center;color:#202124}
#oxTop .xi{flex:none;width:34px;height:34px;border-radius:8px;background:#1d7a45;display:flex;align-items:center;justify-content:center;color:#fff;font:700 20px Arial,sans-serif}
#oxTop .nm{flex:1;min-width:0;font-size:19px;font-weight:600;color:#202124;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#oxTop .dn{width:auto;padding:0 14px;height:36px;border-radius:18px;background:#e53935;color:#fff;font-size:14px;font-weight:700;display:none}
body.oxui.editing #oxTop .dn{display:flex}
body.oxui.editing #oxTop [data-u=search]{display:none}
body.oxui #oxDock{background:#fff;border-top:none}
body.oxui #oxBar{display:none!important;align-items:center;justify-content:space-between;padding:8px 12px 10px;gap:10px;background:#fff;border-top:none}
body.oxui #oxBar button[data-a=find],body.oxui #oxBar button[data-a=freeze],body.oxui #oxBar button[data-a=range],body.oxui #oxBar button[data-a=fit]{display:none}
body.oxui #oxBar button{flex:none}
body.oxui #oxBar button[data-a=view]{display:flex;flex-direction:row;white-space:nowrap;width:auto;align-items:center;gap:8px;height:44px;padding:0 16px;border:1px solid #d6dbe3;border-radius:22px;background:#fff;font:600 15px Roboto,Arial,sans-serif;color:#202124}
body.oxui #oxBar button[data-a=zout],body.oxui #oxBar button[data-a=zin],body.oxui #oxBar button[data-a=zreset]{height:44px;background:#fff;border:none;font:600 16px Roboto,Arial,sans-serif;color:#202124;border-radius:0;min-width:42px}
body.oxui #oxBar .zp{display:flex;align-items:center;border:1px solid #d6dbe3;border-radius:22px;background:#fff;overflow:hidden;margin-left:auto}
body.oxui #oxBar button b{font-size:22px}
body.oxui #oxStat{background:#f4f7fb}
body.oxui #ofBtn{left:auto!important;top:auto!important;right:16px!important;bottom:var(--oxfab,84px)!important;width:58px;height:58px;box-shadow:0 6px 16px rgba(229,57,53,.45)}
body.oxui.oxdial #ofBtn{visibility:hidden}
#oxHint{position:fixed;left:50%;top:84px;transform:translateX(-50%);max-width:86vw;z-index:99999;display:none;background:rgba(32,33,36,.92);color:#fff;border-radius:14px;padding:11px 16px;font:500 14px/1.4 Roboto,Arial,sans-serif;text-align:center;box-shadow:0 4px 16px rgba(0,0,0,.3);transition:opacity .8s ease;pointer-events:none}
#oxSc{position:fixed;inset:0;z-index:99990;background:rgba(15,23,42,.35);display:none}
#oxDial{position:fixed;inset:0;z-index:99991;display:none;font-family:Roboto,Arial,sans-serif;background:rgba(235,240,248,.62);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}
#oxDial .di{position:absolute;display:flex;align-items:center;gap:10px;transform:translateY(-50%);animation:oxpop .18s ease-out both}
#oxDial .di span{background:#fff;border-radius:18px;padding:7px 14px;font-size:14px;font-weight:600;color:#202124;box-shadow:0 2px 8px rgba(0,0,0,.15);white-space:nowrap}
#oxDial .di i{width:48px;height:48px;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center;color:#1565c0;box-shadow:0 2px 8px rgba(0,0,0,.18);flex:none}
#oxDial .dx{position:absolute;width:58px;height:58px;border-radius:50%;background:#e53935;border:none;color:#fff;font-size:26px;box-shadow:0 6px 16px rgba(229,57,53,.45);display:flex;align-items:center;justify-content:center}
@keyframes oxpop{from{opacity:0;transform:translateY(-50%) scale(.7)}to{opacity:1;transform:translateY(-50%) scale(1)}}
#oxSh{position:fixed;left:0;right:0;bottom:0;z-index:99995;display:none;flex-direction:column;max-height:78vh;background:#fff;border-radius:20px 20px 0 0;box-shadow:0 -8px 28px rgba(0,0,0,.28);font-family:Roboto,Arial,sans-serif;color:#202124}
#oxSh .gr{width:44px;height:4px;border-radius:2px;background:#d0d5dd;margin:8px auto 0}
#oxSh .h{display:flex;align-items:center;padding:10px 16px 8px;font-size:18px;font-weight:700}
#oxSh .h span{flex:1}
#oxSh .h button{border:none;background:none;font-size:22px;color:#5f6368;width:40px;height:40px}
#oxSh .bd{overflow:auto;padding:4px 12px 14px;-webkit-overflow-scrolling:touch}
#oxSh .tg{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
#oxSh .tg button{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;height:84px;border:1px solid #e1e5eb;border-radius:12px;background:#fff;font-size:13px;font-weight:500;color:#202124;padding:4px}
#oxSh .tg button svg{color:#1565c0}
#oxSh .tg button.soon{opacity:.5}
#oxUndoBar{position:fixed;left:12px;right:12px;bottom:64px;z-index:100000;background:#323232;color:#fff;border-radius:12px;padding:10px 8px 10px 16px;display:flex;align-items:center;gap:8px;font-size:15px;box-shadow:0 4px 16px rgba(0,0,0,.3)}
#oxUndoBar span{flex:1}#oxUndoBar button{background:none;border:0;color:#8ab4f8;font-weight:700;font-size:14px;padding:8px 10px;min-height:40px}
#oxSh .fm .xp{background:#fef7e0;border:1px solid #f9ab00;border-radius:12px;padding:10px 12px;margin:2px 2px 8px;font-size:14px;line-height:1.45}
#oxSh .fm .xp .fr{margin-top:8px}#oxSh .fm .xp button.pri{background:#1a73e8;border-color:#1a73e8;color:#fff}
#oxSh .fm .ck{display:flex;flex-wrap:wrap;gap:6px;margin:4px 2px 8px}
#oxSh .fm.wd .ck label{display:flex;align-items:center;gap:6px;border:1px solid #dadce0;border-radius:18px;padding:6px 12px;font-size:14px;margin:0}
#oxSh .fm.wd .ck label.on{border-color:#1a73e8;background:#e8f0fe}#oxSh .fm.wd .ck label.off{color:#80868b}
#oxSh .fm .fr button.pri,#oxSh .fm>button.pri{background:#1a73e8;border-color:#1a73e8;color:#fff}
#oxSh .fm .fl{font-size:12px;color:#5f6368;margin:10px 2px 4px}
#oxSh .fm .fr{display:flex;flex-wrap:wrap;gap:6px}
#oxSh .fm .fr button{min-width:42px;height:38px;padding:0 10px;border:1px solid #dadce0;border-radius:10px;background:#fff;font-size:14px;color:#202124}
#oxSh .fm .fr button.on{background:#e8f0fe;border-color:#1a73e8;color:#1a73e8}
#oxSh .fm .fr button.sw{min-width:34px;width:34px;height:34px;padding:0;border-radius:50%}
#oxSh .fm .fr button.wide{flex:1}
#oxSh .fm.wd label{display:flex;align-items:center;gap:8px;margin:8px 2px;font-size:14px}
#oxSh .fm.wd select,#oxSh .fm.wd input[type=text]{height:38px;border:1px solid #dadce0;border-radius:8px;padding:0 8px;font-size:14px;flex:1;min-width:0}
#oxSh .tg button.soon::after{content:attr(data-soon);position:absolute;top:4px;right:4px;font-size:9px;background:#eceff4;color:#5f6368;border-radius:8px;padding:1px 5px}
#oxSh .tg button.dg,#oxSh .tg button.dg svg{color:#d93025}
#oxSh .zm{display:flex;align-items:center;justify-content:center;gap:28px;padding:8px 0 12px}
#oxSh .zm button{width:64px;height:52px;border:1px solid #d6dbe3;border-radius:26px;background:#fff;font-size:28px;color:#202124;padding:0}
#oxSh .zm b{font-size:22px;min-width:76px;text-align:center}
#oxSh .sep{height:1px;background:#e8ebf0;margin:10px 0}
#oxSh .ls button{display:flex;align-items:center;gap:14px;width:100%;border:none;background:none;text-align:left;padding:14px 8px;font-size:16px;color:#202124;border-bottom:1px solid #f0f2f5}
#oxSh .ls button.on{color:#e53935;font-weight:700}
#oxSh .ls button svg{color:#5f6368;flex:none}
#oxSh .inf{padding:4px 8px 10px;font-size:15px;line-height:1.55;color:#202124}
#oxSh .inf p{margin:0 0 8px}#oxSh .inf small{color:#5f6368}
/* v4.3.2: GIAO DIỆN B — thanh trên gọn 44px, dải tab sheet ở đáy, bảng sát mép; khi đọc/cuộn → toàn màn hình (body.oxfull) */
body.oxui #oxTop{height:44px;padding:0 2px;gap:0;box-sizing:border-box;border-bottom:1px solid #e3e6ea}
body.oxui #oxTop button{width:40px;height:40px}
body.oxui #oxTop .dn{width:auto;height:32px;padding:0 12px;margin:0 4px;font-size:13px;white-space:nowrap;border-radius:16px}
body.oxui #oxTop .xi{width:22px;height:22px;border-radius:5px;font-size:13px;margin:0 8px 0 2px}
body.oxui #oxTop .nm{font-size:15px}
body.oxui.editing #oxTop [data-u=edit]{display:none}
body.oxui #ovTabsWrap{order:5}
body.oxui #ovTabsWrap:not([style*="none"]){padding:0;height:40px;gap:0;align-items:stretch;background:#f1f3f4;border-top:1px solid #dadce0;box-sizing:border-box}
body.oxui #oxTabMore{order:-1;width:44px;height:auto;border-radius:0;background:#f1f3f4;border-right:1px solid #dadce0;color:#3c4043;display:flex;align-items:center;justify-content:center}
body.oxui #ovTabs{gap:0;scrollbar-width:none}
body.oxui #ovTabs::-webkit-scrollbar{display:none}
body.oxui #ovTabs button{border-radius:0;background:transparent;color:#5f6368;padding:0 14px;font-size:13.5px;font-weight:500;border-right:1px solid #e0e3e7}
body.oxui #ovTabs button.on{background:#fff;color:#c62828;font-weight:700;box-shadow:inset 0 -3px 0 #e53935}
body.oxui #ovBody.oxmode{padding:0}
body.oxui #ovDoc.ox{border:0;border-radius:0;padding-bottom:56px;box-sizing:border-box}   /* chừa chỗ cho 3 nút nổi ở đáy khi cuộn tới dòng cuối */
body.oxui #ovMsg,body.oxui #ofBtn{display:none!important}
body.oxui.oxfull:not(.editing) #oxTop,body.oxui.oxfull:not(.editing) #ovTabsWrap{display:none!important}
#oxPills{display:none;position:fixed;left:12px;right:12px;bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:80;justify-content:space-between;align-items:center;pointer-events:none}
body.oxui.oxfull.oxpills:not(.editing):not(.oxdial) #oxPills{display:flex}   /* mặc định ẩn hẳn; chỉ hiện khi chạm vào màn hình (xem bindFull) */
body.oxui.oxfull.oxpills:not(.editing):not(.oxdial) #oxTop{display:flex!important;position:fixed;top:0;left:0;right:0;z-index:80;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.18)}
#oxPills>button{pointer-events:auto;display:flex;align-items:center;gap:6px;height:36px;padding:0 4px;border:0;border-radius:18px;background:rgba(32,33,36,.78);color:#fff;font:600 13.5px Roboto,Arial,sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.25);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px)}
#oxPills .pb{width:36px;padding:0;justify-content:center}
#oxPills .ps{max-width:66vw;min-width:0}
#oxPills .ps b{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600}
#oxPills .ps small{font-weight:400;opacity:.75;white-space:nowrap}
#oxPills .ps i{font-style:normal;font-size:20px;line-height:36px;padding:0 9px;flex:none}
`;
    function ic(name){
      const P={
        save:'<path d="M5 3h11l3 3v15H5z"/><path d="M8 3v5h7V3M8 21v-7h8v7"/>',
        pencil:'<path d="M4 20l1-4L16.5 4.5a2 2 0 0 1 3 3L8 19z"/><path d="M14 7l3 3"/>',
        filter:'<path d="M3 4h18l-7 8v7l-4 2v-9z"/>',
        plus:'<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M12 8v8M8 12h8"/>',
        search:'<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
        fmt:'<path d="M6 20L12 4l6 16M8.5 14h7"/><path d="M5 22h14" stroke="#e53935"/>',
        chart:'<path d="M5 20V10M12 20V4M19 20v-7"/>',
        sort:'<path d="M7 4v16M4 17l3 3 3-3M17 20V4M14 7l3-3 3 3"/>',
        copy:'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a1 1 0 0 1 1-1h10"/>',
        cut:'<circle cx="6" cy="18" r="3"/><circle cx="18" cy="18" r="3"/><path d="M8 16L18 4M16 16L6 4"/>',
        paste:'<rect x="6" y="5" width="12" height="16" rx="2"/><path d="M9 5V3h6v2M9 11h6M9 15h6"/>',
        trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6"/>',
        range:'<rect x="4" y="4" width="16" height="16"/><path d="M4 12h16M12 4v16"/>',
        freeze:'<path d="M12 3v18M3 12h18"/><rect x="4" y="4" width="16" height="16" rx="2"/>',
        fit:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
        pdf:'<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4"/>',
        open:'<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
        close:'<path d="M18 6L6 18M6 6l12 12"/>',
        eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
        back:'<path d="M15 5l-7 7 7 7"/>',
        dots:'<circle cx="12" cy="5" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="12" cy="19" r="1.6"/>',
        saveas:'<path d="M5 3h11l3 3v7"/><path d="M5 3v18h8"/><path d="M17 15v6M14 18h6"/>',
        list:'<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',   /* v4.3.2 */
        info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
      };
      if(name==='fx')return '<svg width="26" height="26" viewBox="0 0 24 24"><text x="12" y="17" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="17" fill="currentColor">fx</text></svg>';
      return '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+(P[name]||'')+'</svg>';
    }
    const isUiOn=()=>document.body.classList.contains('officeon')&&$('ovDoc').classList.contains('ox')&&(window.matchMedia?matchMedia('(max-width:720px)').matches:innerWidth<=720);
    function uiSync(){
      const on=isUiOn(),was=document.body.classList.contains('oxui');if(was!==on)document.body.classList.toggle('oxui',on);
      if(!on){closeSh();closeDial();setFull(false);return;}
      ensureCss();   /* v3.24 */
      buildTop();buildTabMore();ensurePills();   /* v4.3.2: bỏ placeFab — giao diện B không còn nút bút nổi (placeFab ép dàn trang cả trang mỗi lần gọi) */
      if(!was){setFull(false);armFull(3500);}   /* v4.3.2: vừa mở file → hiện thanh vài giây rồi vào chế độ toàn màn hình */
      const n=$('oxTopNm');if(n)n.textContent=($('ovName')||{}).textContent||'';
      const b=document.querySelector('#oxBar [data-a=view] em');if(b)b.textContent=({card:UI.card,compact:UI.compact,orig:UI.view})[modeNow()];
    }
    const modeNow=()=>{let v='orig';try{v=LS.get('easy_xlsx_mode_v3','orig')||'orig';}catch(_){}return v==='card'||v==='compact'?v:'orig';};
    function placeFab(){const d=$('oxDock');if(!d)return;const h=d.offsetHeight||70,ad=$('mobileAdSlot');let off=h+14;
      try{const r=d.getBoundingClientRect();if(r.height>0)off=Math.max(60,innerHeight-r.top+14);}catch(_){ }
      document.body.style.setProperty('--oxfab',Math.round(off)+'px');}
    function buildTop(){
      let t=$('oxTop');
      if(!t){const ov=$('officeView');if(!ov)return;t=el('div');t.id='oxTop';
        t.innerHTML='<button type="button" data-u="back" aria-label="'+T('Quay lại')+'">'+ic('back')+'</button><span class="xi">X</span><span class="nm" id="oxTopNm"></span>'+
          '<button type="button" class="dn" data-u="done">✓ '+UI.done+'</button><button type="button" data-u="edit" aria-label="'+UI.edit+'">'+ic('pencil')+'</button><button type="button" data-u="search" aria-label="'+T('Tìm kiếm')+'">'+ic('search')+'</button><button type="button" data-u="more" aria-label="'+T('Thêm')+'">'+ic('dots')+'</button>';
        ov.insertBefore(t,ov.firstChild);
        t.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const u=b.dataset.u;
          if(u==='back')closeOffice();else if(u==='done')ofSetEdit(false);else if(u==='edit')openTools();else if(u==='search')clickDock('find');else if(u==='more')openMore();});   /* v4.3.2: ✎ thay nút bút nổi */
      }
      const d=t.querySelector('.dn');if(d)d.innerHTML='✓ '+UI.done;
      // nút chế độ xem + khung zoom trong thanh dưới
      const bar=$('oxBar');
      if(bar&&!bar.querySelector('[data-a=view]')){
        const v=el('button');v.type='button';v.dataset.a='view';v.innerHTML=ic('eye').replace('width="26" height="26"','width="20" height="20"')+'<em style="font-style:normal"></em><span style="font-size:11px">▾</span>';
        bar.insertBefore(v,bar.firstChild);
        const zp=el('div','zp');['zout','zreset','zin'].forEach(a=>{const b=bar.querySelector('[data-a='+a+']');if(b)zp.appendChild(b);});bar.appendChild(zp);
      }
    }
    function showHint(){
      let h=$('oxHint');if(!h){h=el('div');h.id='oxHint';document.body.appendChild(h);}
      h.textContent=T(UI.hint);h.style.opacity='0';h.style.display='block';
      requestAnimationFrame(()=>{h.style.opacity='1';});
      clearTimeout(h._t);h._t=setTimeout(()=>{h.style.opacity='0';h._t=setTimeout(()=>{h.style.display='none';},900);},4500);
    }
    function clickDock(a){const b=document.querySelector('#oxBar [data-a='+a+']');if(b)b.click();}
    function buildTabMore(){
      const w=$('ovTabsWrap');if(!w||$('oxTabMore'))return;
      const b=el('button');b.id='oxTabMore';b.type='button';b.innerHTML=ic('list').replace('width="26" height="26"','width="20" height="20"');b.setAttribute('aria-label',UI.sheets);w.appendChild(b);   /* v4.3.2: ☰ danh sách sheet */
      $('ovTabs').addEventListener('click',()=>{if(document.body.classList.contains('oxui'))armFull(3000);});   /* v4.3.2: chọn tab ở dải đáy → vài giây sau ẩn thanh */
      b.addEventListener('click',()=>{const tabs=[...$('ovTabs').children];
        openSh(UI.sheets,'<div class="ls">'+tabs.map((t,i)=>'<button type="button" data-i="'+i+'" class="'+(t.classList.contains('on')?'on':'')+'">'+ic('range')+'<span>'+esc2(t.textContent)+'</span></button>').join('')+'</div>',e=>{
          const x=e.target.closest('[data-i]');if(!x)return;closeSh();const t=$('ovTabs').children[+x.dataset.i];if(t)t.click();});});
    }
    const esc2=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
    /* bảng trượt dùng chung */
    function ensureSh(){
      let sc=$('oxSc'),sh=$('oxSh');
      if(!sc){sc=el('div');sc.id='oxSc';document.body.appendChild(sc);sc.addEventListener('click',()=>{closeSh();closeDial();});}
      if(!sh){sh=el('div');sh.id='oxSh';sh.innerHTML='<div class="gr"></div><div class="h"><span id="oxShT"></span><button type="button" data-x="x" aria-label="Close">✕</button></div><div class="bd" id="oxShB"></div>';document.body.appendChild(sh);
        sh.addEventListener('click',e=>{if(e.target.closest('[data-x=x]')){closeSh();return;}if(sh._h)sh._h(e);});}
      return sh;
    }
    function openSh(title,html,handler){const sh=ensureSh();$('oxShT').textContent=title;$('oxShB').innerHTML=html;sh._h=handler;sh.style.display='flex';$('oxSc').style.display='block';}
    function closeSh(){const sh=$('oxSh');if(sh)sh.style.display='none';const sc=$('oxSc');if(sc&&!document.body.classList.contains('oxdial'))sc.style.display='none';}
    /* menu ⋮ */
    function openMore(){
      const fz=!!(window.oxGridApi&&oxGridApi.isFrozen()),it=[['edit','pencil',UI.edit],['find','search',UI.find],['mode','eye',UI.mode],['save','save',UI.save],['saveas','saveas',UI.saveAs],['pdf','pdf',UI.pdf],['open','open',UI.open],['freeze','freeze',fz?T('Bỏ ghim dòng/cột'):UI.freeze],['range','range',UI.range],['fit','fit',UI.fit]].concat(window.easyOxSize&&easyOxSize.has()?[['sizereset','fit',T('Trả cỡ ô về như tệp')]]:[]).concat([['info','info',UI.info],['close','close',UI.close]]);
      openSh(UI.more,'<div class="ls">'+it.map(r=>'<button type="button" data-m="'+r[0]+'">'+ic(r[1])+'<span>'+r[2]+'</span></button>').join('')+'</div>',e=>{
        const b=e.target.closest('[data-m]');if(!b)return;const m=b.dataset.m;if(m!=='mode')closeSh();
        if(m==='mode'){openViewMode();return;}if(m==='info'){openInfo();return;}if(m==='edit'){openTools();return;}if(m==='find'){setFull(false);clickDock('find');return;}   /* v4.3.2 */
        if(m==='save'||m==='saveas')$('ovSave').click();else if(m==='pdf')$('ovPdf').click();else if(m==='open')$('btnOpen').click();
        else if(m==='freeze')clickDock('freeze');else if(m==='sizereset'){if(window.easyOxSize)easyOxSize.reset();}else if(m==='range')clickDock('range');else if(m==='fit')clickDock('fit');else if(m==='close')closeOffice();});
    }
    function openViewMode(){
      const cur=modeNow(),it=[['orig',UI.view],['compact',UI.compact],['card',UI.card]];
      openSh(UI.mode,'<div class="ls">'+it.map(r=>'<button type="button" data-v="'+r[0]+'" class="'+(r[0]===cur?'on':'')+'">'+ic('eye')+'<span>'+r[1]+'</span></button>').join('')+'</div>',e=>{
        const b=e.target.closest('[data-v]');if(!b)return;closeSh();try{LS.set('easy_xlsx_mode_v3',b.dataset.v);}catch(_){}
        try{oxShowSheet(oxIdx);}catch(_){}setTimeout(uiSync,300);});
    }
    /* ---------- v4.3.2: GIAO DIỆN B — đọc toàn màn hình ----------
       Mở file: thanh trên + dải tab hiện ~3,5 s rồi ẩn; cuộn bảng → ẩn; chạm bảng (không kéo) → hiện lại.
       Khi ẩn: 3 nút nổi ở đáy — ← về trang chủ · ‹ tên sheet ▾ k/n › · ⋮. Đang sửa / đang tìm / thanh trạng thái vùng chọn → không ẩn. */
    const FULL={t:0,x:0,y:0,px:0,py:0};
    const visTabs=()=>[...$('ovTabs').children].filter(b=>b.style.display!=='none');
    function ensurePills(){
      let p=$('oxPills');
      if(!p){p=el('div');p.id='oxPills';const sm=s=>s.replace('width="26" height="26"','width="20" height="20"');
        p.innerHTML='<button type="button" class="pb" data-p="back" aria-label="'+T('Quay lại')+'">'+sm(ic('back'))+'</button>'+
          '<button type="button" class="ps" data-p="sheet" aria-label="'+UI.sheets+'"><i data-p="prev">‹</i><b></b><span>▾</span><small></small><i data-p="next">›</i></button>'+
          '<button type="button" class="pb" data-p="more" aria-label="'+UI.more+'">'+sm(ic('dots'))+'</button>';
        document.body.appendChild(p);
        p.addEventListener('click',e=>{const t=e.target.closest('[data-p]');if(!t)return;e.stopPropagation();const a=t.dataset.p;
          showPills(4000);   /* thao tác trên nút → gia hạn thời gian hiện */
          if(a==='back')closeOffice();else if(a==='more')openMore();
          else if(a==='prev'||a==='next'){const v=visTabs(),k=v.findIndex(b=>b.classList.contains('on')),n=v[k+(a==='next'?1:-1)];if(n){n.click();clearTimeout(FULL.t);setTimeout(syncPills,0);}}
          else{const b=$('oxTabMore');if(b)b.click();}});
      }
      syncPills();return p;
    }
    function syncPills(){
      const p=$('oxPills');if(!p)return;const v=visTabs(),k=v.findIndex(b=>b.classList.contains('on')),many=v.length>1;
      p.querySelector('.ps b').textContent=k>=0?v[k].textContent:(($('ovName')||{}).textContent||'');
      p.querySelector('.ps small').textContent=many?(k+1)+'/'+v.length:'';
      p.querySelectorAll('.ps i').forEach(i=>{i.style.visibility=many?'':'hidden';});
    }
    function setFull(on){
      const b=document.body;
      if(on&&(b.classList.contains('editing')||!b.classList.contains('oxui')))on=false;
      if(on){const f=$('oxFind'),st=$('oxStat');if((f&&f.style.display==='flex')||(st&&st.style.display&&st.style.display!=='none'))on=false;}
      if(b.classList.contains('oxfull')!==on)b.classList.toggle('oxfull',on);
      hidePills();   /* vào/ra toàn màn hình đều bắt đầu với 3 nút ẩn */
      if(on)syncPills();
    }
    /* 3 nút nổi ở đáy: ẩn mặc định, hiện 4 s khi chạm đúp (bất kỳ đâu) hoặc chạm vào dải sát đáy màn hình */
    const PL={t:0,w:0,x:0,y:0};
    function showPills(ms){const b=document.body;if(!b.classList.contains('oxfull'))return;syncPills();b.classList.add('oxpills');clearTimeout(PL.t);PL.t=setTimeout(hidePills,ms||4000);}
    function hidePills(){clearTimeout(PL.t);if(document.body.classList.contains('oxpills'))document.body.classList.remove('oxpills');}
    function armFull(ms){clearTimeout(FULL.t);FULL.t=setTimeout(()=>setFull(true),ms);}
    window.oxSetFull=setFull;   // phục vụ kiểm thử
    (function bindFull(){
      const d=$('ovDoc');if(!d)return;
      d.addEventListener('scroll',()=>{if(!document.body.classList.contains('oxui')||document.body.classList.contains('oxfull'))return;
        if(Math.abs(d.scrollTop-FULL.y)+Math.abs(d.scrollLeft-FULL.x)>12){clearTimeout(FULL.t);setFull(true);}},{passive:true});
      d.addEventListener('pointerdown',e=>{FULL.x=d.scrollLeft;FULL.y=d.scrollTop;FULL.px=e.clientX;FULL.py=e.clientY;},{passive:true});
      d.addEventListener('click',e=>{const b=document.body;if(!b.classList.contains('oxfull'))return;
        if(Math.abs(e.clientX-FULL.px)+Math.abs(e.clientY-FULL.py)>10)return;
        /* v4.3.2: chạm vào màn hình (toàn màn hình) → hiện 3 nút đáy + thanh trên (phủ lên, không đẩy bảng); chạm lần nữa hoặc 4 s sau → ẩn */
        if(b.classList.contains('oxpills')){hidePills();return;}
        clearTimeout(FULL.t);showPills(4000);});
    })();
    function openInfo(){
      const v=visTabs(),k=v.findIndex(b=>b.classList.contains('on')),X0=X(),rg=typeof oxShownRef!=='undefined'&&oxShownRef&&X0?X0.utils.encode_range(oxShownRef):'';
      const msg=(($('ovMsg')||{}).textContent||'').trim();
      openSh(UI.info,'<div class="inf"><p><b>'+esc2(($('ovName')||{}).textContent||'')+'</b><br><small>'+esc2(($('ovKind')||{}).textContent||'')+'</small></p>'+
        '<p>'+UI.sheetN+': '+(k+1)+'/'+v.length+' — '+esc2(k>=0?v[k].textContent:'')+(rg?'<br>'+UI.shown+': '+rg:'')+'</p>'+(msg?'<p><small>'+esc2(msg)+'</small></p>':'')+'</div>',()=>{});
    }
    /* nút nổi → vòng cung */
    const DIAL=[['save','save',UI.save],['edit','pencil',UI.edit],['fn','fx',UI.fn],['filter','filter',UI.filter],['find','search',UI.find],['mode','eye',UI.mode],['zoom','fit',UI.zoom]];
    function openDial(){
      ensureSh();let d=$('oxDial');if(!d){d=el('div');d.id='oxDial';document.body.appendChild(d);d.addEventListener('click',e=>{const b=e.target.closest('[data-d]');if(!b){closeDial();return;}const a=b.dataset.d;closeDial();dialAct(a);});}
      const fb=$('ofBtn').getBoundingClientRect(),cx=fb.left+fb.width/2,cy=fb.top+fb.height/2,R=Math.min(150,cx-70);
      d.innerHTML='<button type="button" class="dx" style="left:'+(cx-29)+'px;top:'+(cy-29)+'px" aria-label="Close">✕</button>'+DIAL.map((r,i)=>{
        const y=cy-64-i*56,x=cx+24-Math.pow(i,1.6)*4;
        return '<div class="di" data-d="'+r[0]+'" style="right:'+(innerWidth-x)+'px;top:'+y+'px;animation-delay:'+(i*25)+'ms"><span>'+r[2]+'</span><i>'+ic(r[1])+'</i></div>';}).join('');
      d.style.display='block';document.body.classList.add('oxdial');
    }
    function closeDial(){const d=$('oxDial');if(d)d.style.display='none';if(document.body.classList.contains('oxdial'))document.body.classList.remove('oxdial');}
    function dialAct(a){
      if(a==='save')$('ovSave').click();else if(a==='edit')openTools();else if(a==='fn')openFn();else if(a==='filter')toolFilter();
      else if(a==='find')clickDock('find');else if(a==='range')clickDock('range');else if(a==='mode')openViewMode();else if(a==='zoom')openZoom();
    }
    function openZoom(){
      const pct=()=>(($('oxZ')||{}).textContent||'').trim();
      const h='<div class="zm"><button type="button" data-z="zout">−</button><b id="oxZv">'+pct()+'</b><button type="button" data-z="zin">+</button></div><div class="ls"><button type="button" data-z="zreset">'+ic('fit')+'<span>100%</span></button><button type="button" data-z="fit">'+ic('fit')+'<span>'+UI.fit+'</span></button><button type="button" data-z="freeze">'+ic('freeze')+'<span>'+UI.freeze+'</span></button></div>';
      openSh(UI.zoom,h,e=>{const b=e.target.closest('[data-z]');if(!b)return;clickDock(b.dataset.z);setTimeout(()=>{const v=$('oxZv');if(v)v.textContent=pct();},120);});
    }
    /* bảng công cụ chỉnh sửa */
    const TOOLS=[['cell','pencil',UI.cellEdit],['fmt','fmt',UI.fmt],['fn','fx',UI.fn],['ins','plus',UI.ins],['chart','chart',UI.chart],['filter','filter',UI.filter],['sort','sort',UI.sort],['find','search',UI.find],['copy','copy',UI.copy],['cut','cut',UI.cut],['paste','paste',UI.paste],['del','trash',UI.del,0,1]];
    function openTools(){
      const g=TOOLS.map((r,i)=>(i===8?'</div><div class="sep"></div><div class="tg">':'')+'<button type="button" data-t="'+r[0]+'" class="'+(r[3]?'soon ':'')+(r[4]?'dg':'')+'" data-soon="'+UI.soon+'">'+ic(r[1])+'<span>'+r[2]+'</span></button>').join('');
      openSh(UI.tools,'<div class="tg">'+g+'</div>',e=>{const b=e.target.closest('[data-t]');if(!b)return;const t=b.dataset.t;
        if(b.classList.contains('soon')){showNotice(UI.soonMsg,2400);return;}
        closeSh();toolAct(t);});
    }
    function selTds(){
      const x=X(),out=[];
      if(S.rng){for(let r=S.rng.r1;r<=S.rng.r2;r++)for(let c=S.rng.c1;c<=S.rng.c2;c++){const td=document.getElementById('sjs-'+x.utils.encode_cell({r,c}));if(td)out.push({r,c,td});}}
      else if(S.anc){const p=x.utils.decode_cell(S.anc),td=document.getElementById('sjs-'+S.anc);if(td)out.push({r:p.r,c:p.c,td});}
      return out;
    }
    function needEdit(){if(ofEditing)return true;ofSetEdit(true);return !!ofEditing;}
    function putCell(td,text){if(!selectCellForEditing(td))return false;const ok=oxApplyCellEdit(td,text);oxActiveEdit=null;return ok!==false;}
    function toolAct(t){
      if(t==='cell'){const s=selTds();if(!s.length){showNotice(UI.tapFirst,2200);return;}editCell(s[0].td);}
      else if(t==='fmt')openFmt();
      else if(t==='sort')openSort();
      else if(t==='chart')openChart();
      else if(t==='ins')openIns();
      else if(t==='fn')openFn();else if(t==='filter')toolFilter();else if(t==='find')clickDock('find');
      else if(t==='copy'||t==='cut'){
        const s=selTds();if(!s.length){showNotice(UI.tapFirst,2200);return;}
        const rows={};s.forEach(o=>{(rows[o.r]=rows[o.r]||[]).push(o.td.textContent.replace(/ /g,'').trim());});
        const txt=Object.keys(rows).sort((a,b)=>a-b).map(k=>rows[k].join('\t')).join('\n');S.clip=txt;
        try{navigator.clipboard&&navigator.clipboard.writeText(txt).catch(()=>{});}catch(_){}
        if(t==='cut'){if(!needEdit())return;s.forEach(o=>putCell(o.td,''));}
        showNotice(UI.copied+' ('+s.length+')',1800);
      }
      else if(t==='paste'){
        const s=selTds();if(!s.length){showNotice(UI.tapFirst,2200);return;}
        const go=txt=>{if(!txt){showNotice(UI.nothing,2200);return;}if(!needEdit())return;
          const x=X(),p=x.utils.decode_cell(S.rng?x.utils.encode_cell({r:S.rng.r1,c:S.rng.c1}):S.anc);let n=0;
          txt.replace(/\r/g,'').split('\n').forEach((line,i)=>line.split('\t').forEach((v,j)=>{const td=document.getElementById('sjs-'+x.utils.encode_cell({r:p.r+i,c:p.c+j}));if(td&&putCell(td,v))n++;}));
          showNotice(UI.pasted+' ('+n+')',1800);};
        if(S.clip!=null)go(S.clip);else{try{navigator.clipboard.readText().then(go,()=>go(''));}catch(_){go('');}}
      }
      else if(t==='del'){
        const s=selTds();if(!s.length){showNotice(UI.tapFirst,2200);return;}if(!needEdit())return;
        s.forEach(o=>putCell(o.td,''));showNotice(UI.cleared+' ('+s.length+')',1800);
      }
    }
    /* ===== v4.3.4: ĐỊNH DẠNG ô — áp ngay lên giao diện, ghi vào styles.xml khi Lưu (app-04: oxSetFormat/oxPatchFormats) ===== */
    const FMT_COL=['000000','7F7F7F','C00000','ED7D31','FFC000','00B050','0070C0','7030A0','FFFFFF'],FMT_FILL=['FFFF00','FFE699','F8CBAD','C6E0B4','BDD7EE','D9D2E9','D9D9D9','FFFFFF'];
    const fmtNF=()=>[['General',UI.nfGeneral],['#,##0',UI.nfNumber],['#,##0.00',UI.nfNumber2],['0%','0%'],['0.00%','0.00%'],['dd/mm/yyyy',UI.nfDate],['@',UI.nfText]];   /* dựng lúc mở bảng để đúng ngôn ngữ đang chọn */
    function fmtTargets(){const s=selTds();if(!s.length){showNotice(UI.tapFirst,2200);return null;}if(!oxXlsxPreserveOk()){showNotice(UI.fmtOnlyX,3200);return null;}if(!needEdit())return null;return s;}
    function fmtApply(spec,borderMode){
      const s=fmtTargets();if(!s)return;
      let r1=1e9,r2=-1,c1=1e9,c2=-1;s.forEach(o=>{r1=Math.min(r1,o.r);r2=Math.max(r2,o.r);c1=Math.min(c1,o.c);c2=Math.max(c2,o.c);});
      s.forEach(o=>{
        const sp={...spec};
        if(borderMode==='all')sp.bd={l:true,r:true,t:true,b:true};
        else if(borderMode==='none')sp.bd={l:false,r:false,t:false,b:false};
        else if(borderMode==='outer'){sp.bd={};if(o.c===c1)sp.bd.l=true;if(o.c===c2)sp.bd.r=true;if(o.r===r1)sp.bd.t=true;if(o.r===r2)sp.bd.b=true;}
        else if(borderMode==='bottom'){sp.bd={};if(o.r===r2)sp.bd.b=true;}
        oxSetFormat(o.r,o.c,sp,o.td);
      });
      showNotice(UI.fmtDone+' ('+s.length+')',1400);
    }
    function openFmt(){
      const s0=selTds();const td0=s0.length?s0[0].td:null,cs=td0?getComputedStyle(td0):null;
      const isB=cs&&parseInt(cs.fontWeight,10)>=600,isI=cs&&cs.fontStyle==='italic',isU=cs&&/underline/.test(cs.textDecorationLine||cs.textDecoration||'');
      const ha0=cs?(cs.textAlign==='start'?'left':cs.textAlign==='end'?'right':cs.textAlign):'',wrap0=!!(cs&&/pre-wrap|pre-line|break-spaces/.test(cs.whiteSpace));
      const on=(c)=>c?' on':'';
      const sw=(kind,list)=>list.map(h=>'<button type="button" class="sw" data-fm="'+kind+'" data-v="'+h+'" style="background:#'+h+'"></button>').join('');
      const h='<div class="fm"><div class="fr">'+
        '<button type="button" data-fm="b" class="'+(isB?'on':'')+'"><b>B</b></button><button type="button" data-fm="i" class="'+(isI?'on':'')+'"><i>I</i></button><button type="button" data-fm="u" class="'+(isU?'on':'')+'"><u>U</u></button>'+
        '<button type="button" data-fm="ha" data-v="left" class="'+on(ha0==='left')+'">⇤</button><button type="button" data-fm="ha" data-v="center" class="'+on(ha0==='center')+'">↔</button><button type="button" data-fm="ha" data-v="right" class="'+on(ha0==='right')+'">⇥</button><button type="button" data-fm="wrap" class="'+on(wrap0)+'">↵</button></div>'+
        '<div class="fl">'+UI.fmtColor+'</div><div class="fr">'+sw('color',FMT_COL)+'</div>'+
        '<div class="fl">'+UI.fmtFill+'</div><div class="fr">'+sw('fill',FMT_FILL)+'<button type="button" data-fm="fill" data-v="none">'+UI.fmtNone+'</button></div>'+
        '<div class="fl">'+UI.fmtBorders+'</div><div class="fr"><button type="button" data-fm="bd" data-v="all">'+UI.fmtAll+'</button><button type="button" data-fm="bd" data-v="outer">'+UI.fmtOuter+'</button><button type="button" data-fm="bd" data-v="bottom">'+UI.fmtBottom+'</button><button type="button" data-fm="bd" data-v="none">'+UI.fmtNoBorder+'</button></div>'+
        '<div class="fl">'+UI.fmtNum+'</div><div class="fr">'+fmtNF().map(f=>'<button type="button" data-fm="nf" data-v="'+f[0]+'">'+f[1]+'</button>').join('')+'</div>'+
        '<div class="fr"><button type="button" data-fm="reset" class="wide">'+UI.fmtClear+'</button></div></div>';
      const st={b:!!isB,i:!!isI,u:!!isU,wrap:wrap0};
      openSh(UI.fmt,h,e=>{
        const b=e.target.closest('[data-fm]');if(!b)return;const k=b.dataset.fm,v=b.dataset.v;
        if(k==='b'||k==='i'||k==='u'){st[k]=!st[k];b.classList.toggle('on',st[k]);fmtApply({[k]:st[k]});}
        else if(k==='wrap'){st.wrap=!st.wrap;b.classList.toggle('on',st.wrap);fmtApply({wrap:st.wrap});}
        else if(k==='ha'){[].forEach.call(document.querySelectorAll('#oxSh [data-fm=ha]'),x=>x.classList.toggle('on',x===b));fmtApply({ha:v});}
        else if(k==='color')fmtApply({color:v});
        else if(k==='fill')fmtApply({fill:v});
        else if(k==='bd')fmtApply({},v);
        else if(k==='nf')fmtApply({nf:v});
        else if(k==='reset')fmtApply({reset:true});
      });
    }
    /* ===== v4.3.4: SẮP XẾP — hoán vị ô trong XML file gốc rồi nạp lại (app-04: oxSortApply) ===== */
    /* undoOp: ảnh chụp trước thao tác gần nhất {bytes, anc, rng, sheet, name}; dùng cho nút HOÀN TÁC */
    let undoOp=null;
    async function runOp(fn,okMsg,opt){
      opt=opt||{};
      showNotice(UI.soBusy,30000);
      const keep={anc:S.anc,rng:S.rng&&{...S.rng},sheet:oxIdx};
      let before=null;try{before=await oxMaterialize();}catch(_){}
      try{
        const r=await fn();hideNotice();
        if(r!==false){
          restoreSel(keep);
          if(before)undoOp={bytes:before,keep,doc:officeDocumentId,rev:officeRevision};
          if(opt.after)try{opt.after();}catch(_){}
          showUndoNotice(okMsg);
        }
      }
      catch(e){hideNotice();console.error(e);alert(UI.opFail+(e&&e.message||e));}
    }
    /* sau khi nạp lại bảng: chọn lại đúng ô cũ (không để mất ô đang chọn) */
    function restoreSel(k){
      try{
        if(!k||!k.anc||oxIdx!==k.sheet)return;
        const td=document.getElementById('sjs-'+k.anc);if(!td)return;
        S.anc=k.anc;S.rng=k.rng||null;mark();
        try{oxSetSelectedCell(td);}catch(_){}
      }catch(_){}
    }
    let undoTimer=0;
    function hideUndoBar(){clearTimeout(undoTimer);const b=document.getElementById('oxUndoBar');if(b)b.remove();}
    function showUndoNotice(msg){
      hideUndoBar();
      const b=document.createElement('div');b.id='oxUndoBar';
      b.innerHTML='<span></span><button type="button">'+esc2u(UI.undo)+'</button>';
      b.firstChild.textContent=msg;
      b.lastChild.onclick=()=>{hideUndoBar();doUndoOp();};
      document.body.appendChild(b);
      undoTimer=setTimeout(hideUndoBar,8000);
    }
    const esc2u=v=>String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;');
    async function doUndoOp(){
      const u=undoOp;if(!u)return;undoOp=null;hideUndoBar();
      if(u.doc!==officeDocumentId||u.rev!==officeRevision){showNotice(UI.undoStale,3800);return;}   /* đã có sửa đổi khác sau thao tác → hoàn tác sẽ làm mất chúng, nên từ chối */
      try{
        showNotice(UI.soBusy,30000);
        /* ảnh chụp là byte đã gồm mọi sửa đổi chờ trước đó → nạp lại thay cho trạng thái hiện tại */
        oxEdits.clear();oxFmts.clear();
        await oxReloadBytes(u.bytes,{sheet:u.keep.sheet,edit:true});
        restoreSel(u.keep);hideNotice();showNotice(UI.undone,2000);
      }catch(e){hideNotice();console.error(e);alert(UI.opFail+(e&&e.message||e));}
    }
    function openSort(){
      const s=selTds();if(!s.length){showNotice(UI.tapFirst,2200);return;}
      if(!oxXlsxPreserveOk()){showNotice(UI.fmtOnlyX,3200);return;}
      const x=X(),ws=oxWb.Sheets[oxWb.SheetNames[oxIdx]],multi=S.rng&&(S.rng.r2>S.rng.r1||S.rng.c2>S.rng.c1),p=x.utils.decode_cell(S.anc||x.utils.encode_cell({r:s[0].r,c:s[0].c}));
      let g=multi?{r1:S.rng.r1,r2:S.rng.r2,c1:S.rng.c1,c2:S.rng.c2}:oxCurrentRegion(ws,p.r,p.c);
      const esc2=v=>String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
      const rt=q=>x.utils.encode_range({s:{r:q.r1,c:q.c1},e:{r:q.r2,c:q.c2}});
      /* như Excel: chỉ chọn một phần mà quanh đó còn dữ liệu → hỏi có mở rộng vùng không */
      let reg=null;if(multi){const rr=oxCurrentRegion(ws,g.r1,g.c1);if(rr.r1<=g.r1&&rr.r2>=g.r2&&rr.c1<=g.c1&&rr.c2>=g.c2&&(rr.r1<g.r1||rr.r2>g.r2||rr.c1<g.c1||rr.c2>g.c2))reg=rr;}
      const render=()=>{
        const colLabels=(hdr)=>{let o='';for(let c=g.c1;c<=g.c2;c++){const h=hdr?ws[x.utils.encode_cell({r:g.r1,c})]:null,t=h&&h.v!=null?String(h.w!=null?h.w:h.v):'';o+='<option value="'+c+'"'+(c===Math.min(Math.max(p.c,g.c1),g.c2)?' selected':'')+'>'+esc2((t?t+' ('+x.utils.encode_col(c)+')':UI.colN+' '+x.utils.encode_col(c)))+'</option>';}return o;};
        const hdr0=oxDetectHeader(ws,g);
        const xp=reg?'<div class="xp"><b>⚠ '+UI.soExpandT+' ('+rt(g)+')</b><br>'+UI.soExpandD+'<div class="fr"><button type="button" class="wide pri" data-xp="1">'+UI.soExpandB+' '+rt(reg)+'</button><button type="button" class="wide" data-xp="0">'+UI.soOnly+'</button></div></div>':'';
        openSh(UI.sort,'<div class="fm wd">'+xp+'<label>'+UI.soRange+': <b>'+rt(g)+'</b></label><label>'+UI.soBy+' <select id="oxSoK">'+colLabels(hdr0)+'</select></label>'+
          '<label><input type="checkbox" id="oxSoH"'+(hdr0?' checked':'')+'> '+UI.soHdr+'</label>'+
          '<div class="fr"><button type="button" class="wide" data-so="1">'+UI.soAZ+'</button><button type="button" class="wide" data-so="0">'+UI.soZA+'</button></div></div>',e=>{
            const xb=e.target.closest('[data-xp]');
            if(xb){if(xb.dataset.xp==='1')g=reg;reg=null;render();return;}
            const b=e.target.closest('[data-so]');if(!b)return;
            const keyC=+$('oxSoK').value,hdr=$('oxSoH').checked,asc=b.dataset.so==='1';
            if(!needEdit())return;closeSh();
            runOp(async()=>{const bytes=await oxSortApply({...g,keyC,asc,hdr});return oxReloadBytes(bytes,{sheet:oxIdx,edit:true});},UI.soDone);
          });
        const hb=$('oxSoH');if(hb)hb.onchange=()=>{$('oxSoK').innerHTML=colLabels(hb.checked);};
      };
      render();
    }    /* ===== v4.3.4: CHÈN / XÓA dòng, cột — dịch lại công thức, ô gộp, hình, biểu đồ… như Excel (app-04: oxStructApply) ===== */
    function openIns(){
      const s=selTds();if(!s.length){showNotice(UI.tapFirst,2200);return;}
      if(!oxXlsxPreserveOk()){showNotice(UI.fmtOnlyX,3200);return;}
      const x=X(),p=x.utils.decode_cell(S.anc||x.utils.encode_cell({r:s[0].r,c:s[0].c}));
      const r1=S.rng?S.rng.r1:p.r,r2=S.rng?S.rng.r2:p.r,c1=S.rng?S.rng.c1:p.c,c2=S.rng?S.rng.c2:p.c,nr=r2-r1+1,nc=c2-c1+1;
      const row=(k,txt,n)=>'<button type="button" data-in="'+k+'"><span>'+txt.replace('#',n)+'</span></button>';
      openSh(UI.ins,'<div class="ls">'+row('ra',UI.insRowA,nr)+row('rb',UI.insRowB,nr)+row('cl',UI.insColL,nc)+row('cr',UI.insColR,nc)+row('rd',UI.delRow,nr)+row('cd',UI.delCol,nc)+'</div>',e=>{
        const b=e.target.closest('[data-in]');if(!b)return;const k=b.dataset.in;
        const isRow=k[0]==='r',del=k[1]==='d',n=isRow?nr:nc;let at=isRow?r1:c1;if(k==='rb')at=r2+1;if(k==='cr')at=c2+1;
        if(del&&!confirm(UI.delAsk))return;
        if(!needEdit())return;closeSh();
        runOp(async()=>{const bytes=await oxStructApply({kind:isRow?'row':'col',op:del?'del':'ins',at,n});return oxReloadBytes(bytes,{sheet:oxIdx,edit:true});},del?UI.delDone:UI.insDone);
      });
    }
    /* ===== v4.3.5: BIỂU ĐỒ — tạo biểu đồ thật trong file (app-04: oxChartApply) ===== */
    function openChart(){
      const s=selTds();if(!s.length){showNotice(UI.tapFirst,2200);return;}
      if(!oxXlsxPreserveOk()){showNotice(UI.fmtOnlyX,3200);return;}
      const x=X(),ws=oxWb.Sheets[oxWb.SheetNames[oxIdx]],multi=S.rng&&(S.rng.r2>S.rng.r1||S.rng.c2>S.rng.c1),p=x.utils.decode_cell(S.anc||x.utils.encode_cell({r:s[0].r,c:s[0].c}));
      const g=multi?{r1:S.rng.r1,r2:S.rng.r2,c1:S.rng.c1,c2:S.rng.c2}:oxCurrentRegion(ws,p.r,p.c);
      const rangeTxt=x.utils.encode_range({s:{r:g.r1,c:g.c1},e:{r:g.r2,c:g.c2}}),gs=oxChartGuess(ws,g);
      const esc2=v=>String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
      const at=(r,c)=>ws[x.utils.encode_cell({r,c})];
      /* phân loại cột: số / ngày / chữ (theo dữ liệu, bỏ dòng tiêu đề nếu có) */
      const kindOf=(c,hdr)=>{let n=0,num=0,dt=0;for(let r=g.r1+(hdr?1:0);r<=g.r2;r++){const k=at(r,c);if(!k||k.v==null||k.v==='')continue;n++;if(k.t==='n'||k.t==='d'){const z=String(k.z||'').replace(/"[^"]*"|\[[^\]]*\]/g,'');if(k.t==='d'||(/[dmy]/i.test(z)&&!/^0|#/.test(z)))dt++;else num++;}}
        return n&&num/n>=0.5?'num':(n&&dt/n>=0.5?'date':'text');};
      const tb=(k,t,on)=>'<button type="button" class="wide'+(on?' on':'')+'" data-ct="'+k+'">'+t+'</button>';
      const colsHtml=(hdr,cat)=>{let o='';for(let c=g.c1+(cat?1:0);c<=g.c2;c++){const h=hdr?at(g.r1,c):null,t=h&&h.v!=null?String(h.w!=null?h.w:h.v):UI.colN+' '+x.utils.encode_col(c),k=kindOf(c,hdr),ok=k==='num';
        o+='<label class="'+(ok?'on':'off')+'"><input type="checkbox" data-cc="'+c+'"'+(ok?' checked':'')+'> '+esc2(t)+' <small>('+x.utils.encode_col(c)+(ok?'':' · '+(k==='date'?UI.chDate:UI.chText))+')</small></label>';}return o;};
      openSh(UI.chart,'<div class="fm wd"><label>'+UI.chRange+': <b>'+rangeTxt+'</b></label>'+
        '<label><input type="checkbox" id="oxChH"'+(gs.hdr?' checked':'')+'> '+UI.chHdr+'</label>'+
        '<label><input type="checkbox" id="oxChC"'+(gs.catCol?' checked':'')+'> '+UI.chCat+'</label>'+
        '<label>'+UI.chCols+'</label><div class="ck" id="oxChK">'+colsHtml(gs.hdr,gs.catCol)+'</div>'+
        '<label>'+UI.chType+'</label><div class="fr" id="oxChT">'+tb('col',UI.chCol,1)+tb('bar',UI.chBar)+tb('line',UI.chLine)+tb('pie',UI.chPie)+'</div>'+
        '<label><input type="text" id="oxChN" placeholder="'+UI.chTitle+'"></label>'+
        '<div class="fr"><button type="button" class="wide pri" data-mk="1">'+UI.chMake+'</button></div></div>',e=>{
          const t=e.target.closest('[data-ct]');
          if(t){[].forEach.call($('oxChT').children,b=>b.classList.toggle('on',b===t));return;}
          const cc=e.target.closest('[data-cc]');if(cc){cc.parentNode.classList.toggle('on',cc.checked);return;}
          if(!e.target.closest('[data-mk]'))return;
          const on=$('oxChT').querySelector('.on'),type=on?on.dataset.ct:'col',hdr=$('oxChH').checked,catCol=$('oxChC').checked,title=$('oxChN').value.trim();
          const cols=[].map.call($('oxChK').querySelectorAll('[data-cc]:checked'),i=>+i.dataset.cc);
          if(!cols.length||g.r2-g.r1+1-(hdr?1:0)<1){showNotice(UI.chNeed,3000);return;}
          if(!needEdit())return;closeSh();
          runOp(async()=>{const bytes=await oxChartApply({...g,type,title,hdr,catCol,cols});return oxReloadBytes(bytes,{sheet:oxIdx,edit:true});},UI.chDone,{after:()=>{   /* tự cuộn tới biểu đồ vừa tạo */
            let n=0;const go=()=>{const all=document.querySelectorAll('#ovDoc svg');const sv=all[all.length-1];if(sv){sv.scrollIntoView({block:'center',inline:'start',behavior:'smooth'});return;}if(++n<10)setTimeout(go,300);};setTimeout(go,300);}});
        });
      /* đổi dòng tiêu đề / cột nhãn → dựng lại danh sách cột */
      const re=()=>{$('oxChK').innerHTML=colsHtml($('oxChH').checked,$('oxChC').checked);};
      $('oxChH').onchange=re;$('oxChC').onchange=re;
    }    /* Hàm (fx) */
    const FN=[['SUM','Tổng','Sum'],['AVERAGE','Trung bình','Average'],['COUNT','Đếm số','Count'],['MAX','Lớn nhất','Max'],['MIN','Nhỏ nhất','Min'],['IF','Nếu','If'],['ROUND','Làm tròn','Round'],['VLOOKUP','Dò tìm dọc','Vertical lookup'],['TODAY','Hôm nay','Today'],['CONCATENATE','Nối chuỗi','Join text']];
    function openFn(){
      openSh(UI.pickFn,'<div class="ls">'+FN.map(f=>'<button type="button" data-f="'+f[0]+'">'+ic('fx')+'<span><b>'+f[0]+'</b> · '+(LANG==='vi'?f[1]:(LANG==='pt'&&I18N_PT[normT(f[1])])||f[2])+'</span></button>').join('')+'</div>',e=>{
        const b=e.target.closest('[data-f]');if(!b)return;closeSh();insertFn(b.dataset.f);});
    }
    function insertFn(fn){
      const s=selTds();if(!s.length){showNotice(UI.tapFirst,2200);return;}if(!needEdit())return;
      const x=X();
      if(S.rng&&(S.rng.r2>S.rng.r1||S.rng.c2>S.rng.c1)&&/^(SUM|AVERAGE|COUNT|MAX|MIN)$/.test(fn)){
        const rg=x.utils.encode_range({s:{r:S.rng.r1,c:S.rng.c1},e:{r:S.rng.r2,c:S.rng.c2}});
        const col=S.rng.c2>S.rng.c1&&S.rng.r2===S.rng.r1?null:1;
        const dest=col?{r:S.rng.r2+1,c:S.rng.c1}:{r:S.rng.r1,c:S.rng.c2+1};
        const td=document.getElementById('sjs-'+x.utils.encode_cell(dest));
        if(!td){showNotice(UI.noCell,2600);return;}
        if(putCell(td,'='+fn+'('+rg+')')){S.anc=x.utils.encode_cell(dest);S.rng=null;mark();showNotice(UI.sumBelow,2600);}
        return;
      }
      const td=s[0].td;if(!selectCellForEditing(td))return;
      const fi=$('oxFormulaInput');fi.readOnly=false;fi.value='='+fn+'()';
      try{fi.dispatchEvent(new Event('input',{bubbles:true}));}catch(_){}
      fi.focus();try{fi.setSelectionRange(fi.value.length-1,fi.value.length-1);}catch(_){}
    }
    /* Lọc: dùng bộ lọc của file; nếu sheet không có thì tạo bộ lọc xem trên vùng dữ liệu (chỉ để xem, không ghi vào file) */
    function toolFilter(){
      const c=S.ctx;if(!c)return;
      const x=X(),a=S.anc?x.utils.decode_cell(S.anc):null;
      if(!S.afr){
        const hr=a?a.r:c.ref.s.r;
        S.vaf[S.name]=x.utils.encode_range({s:{r:hr,c:c.ref.s.c},e:{r:c.ref.e.r,c:c.ref.e.c}});
        buildFilters(c);
        if(!S.afr){showNotice(UI.tapFirst,2200);return;}
      }
      const col=a&&a.c>=S.afr.s.c&&a.c<=S.afr.e.c?a.c:null;
      const hdr=document.getElementById('sjs-'+x.utils.encode_cell({r:S.afr.s.r,c:col!==null?col:S.afr.s.c}));
      if(col!==null)openFlt(col);
      else{const b=c.doc.querySelector('.oxfb');if(b){b.scrollIntoView({block:'center',inline:'center'});showNotice(UI.filter+': ▾',2200);}}
    }
    /* gắn vào các thành phần có sẵn */
    document.addEventListener('click',e=>{
      if(!document.body.classList.contains('oxui'))return;
      const b=e.target.closest&&e.target.closest('#oxBar [data-a=view]');if(b){e.stopPropagation();openViewMode();return;}
      const f=e.target.closest&&e.target.closest('#ofBtn');if(f){e.stopPropagation();e.preventDefault();openDial();}
    },true);
    try{
      new MutationObserver(uiSync).observe(document.body,{attributes:true,attributeFilter:['class']});
      new MutationObserver(uiSync).observe($('ovDoc'),{attributes:true,attributeFilter:['class']});
      new MutationObserver(()=>{const n=$('oxTopNm');if(n)n.textContent=$('ovName').textContent;}).observe($('ovName'),{childList:true,characterData:true,subtree:true});
      addEventListener('resize',()=>{uiSync();});
    }catch(_){}
    window.oxUiSync=uiSync;
    window.oxGridState=S;   // phục vụ kiểm thử
  })();