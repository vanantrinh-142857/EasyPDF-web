
  /* >>>>> MODULE 3.20 (sinh từ modules-3.20/, đừng sửa tay ở đây) >>>>> */
  /* ================= v3.20: MODULE cad — BẢN VẼ CAD (DWG / DXF) =================
     Trình xem CAD (thư mục assets/cad/) chạy trong một <iframe> phủ toàn màn hình, giống trình xem IFC:
     - bộ đọc DWG/DXF (acad-ts, MIT, ~1,4 MB) chỉ tải khi mở bản vẽ; đóng lại là gỡ iframe → trả RAM;
     - hai bên nói chuyện qua postMessage cùng nguồn gốc:
         iframe → EasyPDF : easypdf-cad-ready | easypdf-cad-close | easypdf-cad-back-result | easypdf-cad-save-png
         EasyPDF → iframe : easypdf-cad-open {file,name} | easypdf-cad-back
     Lối vào: ô "Bản vẽ CAD" ở màn hình chính, "Mở file", "Mở bằng" của Android, "Gần đây".
     Gắn vào đường mở tệp bằng cách bọc window.easyIfcRoute (openAny gọi hàm này trước mọi loại tệp khác). */
  (function(){
    const FRAME_URL='cad/index.html?embed=1&v=337';   /* v= đổi mỗi bản → WebView không dùng trình xem cũ trong bộ đệm */
    const CAD_MIMES=['image/vnd.dwg','image/x-dwg','application/acad','application/x-acad','application/dwg','application/x-dwg','application/autocad_dwg','image/vnd.dxf','image/x-dxf','application/dxf','application/x-dxf'];
    let host=null,frame=null,ready=false,queue=null,backTimer=0;
    const isOpen=()=>!!host;
    function byName(f){const n=String(f&&f.name||'').toLowerCase(),t=String(f&&f.type||'').toLowerCase();return /\.(dwg|dxf)$/.test(n)||CAD_MIMES.includes(t);}
    async function bySignature(f){
      try{let b=f.slice(0,64);if(b&&typeof b.then==='function')b=await b;const s=await b.text();
        return /^AC10[1-3]\d/.test(s)||/^\s*0\r?\n\s*SECTION\r?\n/.test(s)||s.startsWith('AutoCAD Binary DXF');}catch(_){return false;}
    }
    async function asBlobFile(f){
      if(f instanceof Blob)return f;
      const buf=await f.arrayBuffer();return new File([buf],f.name||'drawing.dwg',{type:f.type||'application/octet-stream',lastModified:f.lastModified||Date.now()});
    }
    function flush(){
      if(!ready||!queue||!frame||!frame.contentWindow)return;
      const q=queue;queue=null;
      frame.contentWindow.postMessage({type:'easypdf-cad-open',file:q.file,name:q.name},location.origin);
    }
    function openViewer(){
      if(host)return;
      if(!document.getElementById('cadHostCss')){
        const st=document.createElement('style');st.id='cadHostCss';
        st.textContent='#cadHost{position:fixed;inset:0;z-index:2147483000;background:#20242c}#cadHost iframe{display:block;width:100%;height:100%;border:0}';
        document.head.appendChild(st);
      }
      const lang=(typeof LANG==='string'&&LANG)?LANG:'vi';   /* v3.22: truyền đúng mã trong 8 ngôn ngữ (trước đây chỉ vi / en) */
      host=document.createElement('div');host.id='cadHost';host.setAttribute('role','dialog');host.setAttribute('aria-label',T('Bản vẽ CAD'));
      frame=document.createElement('iframe');frame.title=T('Bản vẽ CAD');frame.src=FRAME_URL+'&lang='+lang;
      host.appendChild(frame);document.body.appendChild(host);document.body.classList.add('ifcOpen');ready=false;
      try{window.easyNotifyBackState&&window.easyNotifyBackState();}catch(_){}
    }
    let preOk=false;
    async function preflight(){
      if(preOk)return true;
      if(location.protocol==='file:'&&!window.AndroidSaver){
        alert(T('Trình xem CAD cần chạy qua máy chủ web nên không mở được khi bạn mở trực tiếp index.html từ ổ đĩa (file://). Hãy dùng ứng dụng Android hoặc chạy qua máy chủ web.'));
        return false;
      }
      try{const r=await fetch('cad/index.html',{cache:'no-store'});if(!r.ok)throw new Error('HTTP '+r.status);preOk=true;return true;}
      catch(e){alert(T('Không tìm thấy thư mục cad/ cạnh index.html. Hãy chép CẢ thư mục cad (gồm index.html, cad.js, libs) lên cùng chỗ với index.html.'));return false;}
    }
    async function openCad(f){
      if(!(await preflight()))return false;
      try{if(window.easyIfcIsOpen&&window.easyIfcIsOpen())window.easyIfcClose();}catch(_){}
      openViewer();
      if(f){
        try{queue={file:await asBlobFile(f),name:f.name||'drawing.dwg'};}
        catch(e){console.error('CAD:',e);closeCad();alert(T('Không mở được bản vẽ CAD: ')+(e&&e.message||e));return false;}
        try{easyRcOpened('cad',f);}catch(_){}
      }
      flush();return true;
    }
    function closeCad(){
      if(!host)return false;
      try{frame.src='about:blank';}catch(_){}
      try{host.remove();}catch(_){}
      host=frame=null;ready=false;queue=null;curFile=null;document.body.classList.remove('ifcOpen');
      try{window.easyNotifyBackState&&window.easyNotifyBackState();}catch(_){}
      return true;
    }
    /* v3.22: nút Trang chủ của trình xem CAD — đóng trình xem, rồi nếu còn tài liệu đang mở thì bấm đúng nút "Đóng" của app (app tự hỏi khi chưa lưu) */
    function goHome(){
      closeCad();
      try{if(window.easyIfcIsOpen&&window.easyIfcIsOpen())window.easyIfcClose();}catch(_){}
      try{if((typeof pdfDoc!=='undefined'&&pdfDoc)||(typeof officeOpen!=='undefined'&&officeOpen)){const b=document.getElementById('btnClose');if(b&&!b.disabled)b.click();}}catch(_){}
    }
    window.addEventListener('message',e=>{
      if(e.origin!==location.origin||!frame||e.source!==frame.contentWindow)return;
      const d=e.data||{};
      if(d.type==='easypdf-cad-ready'){ready=true;flush();}
      else if(d.type==='easypdf-cad-close')closeCad();
      else if(d.type==='easypdf-cad-home')goHome();
      else if(d.type==='easypdf-cad-back-result'){clearTimeout(backTimer);backTimer=0;if(!d.handled)closeCad();}
      /* v3.26: lưu tệp xuất (PDF / PNG / CSV), mở PDF vừa xuất trong Easy PDF, Sổ ghi chú gắn vị trí */
      else if(d.type==='easypdf-cad-save-file'&&d.bytes instanceof ArrayBuffer&&d.bytes.byteLength<300e6){
        const nm=String(d.name||'cad').replace(/[\\\/:*?"<>|\u0000-\u001f]/g,'_').slice(0,120),mime=/^(application\/pdf|image\/png|text\/csv)$/.test(d.mime)?d.mime:'application/octet-stream';
        try{download(new Uint8Array(d.bytes),nm,mime);}catch(err){console.error(err);}
      }
      else if(d.type==='easypdf-cad-open-pdf'&&d.bytes instanceof ArrayBuffer){
        const nm=String(d.name||'cad.pdf').replace(/[\\\/:*?"<>|\u0000-\u001f]/g,'_').slice(0,120);
        try{openAny(new File([d.bytes],nm,{type:'application/pdf'}));}catch(err){console.error(err);}
      }
      else if(d.type==='easypdf-cad-pins-req'&&d.file){
        curFile={name:String(d.file.name||''),size:+d.file.size||0};
        if(window.easyNotes){easyNotes.pinsFor(curFile).then(pushPins);try{easyNotes.docOpened('cad',curFile);}catch(_){}}
      }
      else if(d.type==='easypdf-cad-note-new'&&window.easyNotes)easyNotes.newFromCad(d);
      else if(d.type==='easypdf-cad-note-open'&&window.easyNotes&&typeof d.id==='string')easyNotes.openNote(d.id);
      else if(d.type==='easypdf-cad-save-png'&&typeof d.dataUrl==='string'&&d.dataUrl.length<40e6&&d.dataUrl.indexOf('data:image/png;base64,')===0){
        const nm=String(d.name||'cad').replace(/[\\\/:*?"<>|\u0000-\u001f]/g,'_').replace(/\.png$/i,'').slice(0,90)+'.png';
        try{const bs=atob(d.dataUrl.slice(22)),u8=new Uint8Array(bs.length);for(let i=0;i<bs.length;i++)u8[i]=bs.charCodeAt(i);download(u8,nm,'image/png');}catch(err){console.error(err);}
      }
    });
    /* openAny() gọi easyIfcRoute trước tiên: chen CAD vào đây. true/false = CAD đã nhận tệp; còn lại chuyển cho trình IFC như cũ. */
    const prevRoute=window.easyIfcRoute;
    window.easyIfcRoute=async function(f){
      if(f){
        if(byName(f))return openCad(f);
        const known=(typeof isPdf==='function'&&isPdf(f))||(typeof isImg==='function'&&isImg(f))||(typeof isOffice==='function'&&isOffice(f));
        if(!known&&await bySignature(f))return openCad(f);
        if(isOpen())closeCad();   /* tệp khác được mở trong lúc đang xem CAD: trả màn hình về EasyPDF */
      }
      return prevRoute?prevRoute.apply(this,arguments):null;
    };
    let curFile=null;
    function pushPins(pins){if(frame&&ready)try{frame.contentWindow.postMessage({type:'easypdf-cad-pins',pins:pins||[]},location.origin);}catch(_){}}
    window.easyCadCurrent=()=>(isOpen()&&ready?curFile:null);
    window.easyCadPushPins=pushPins;
    window.easyCadGoto=(sp,x,y)=>{if(frame&&ready)frame.contentWindow.postMessage({type:'easypdf-cad-goto',sp,x,y},location.origin);};
    window.easyCadOpen=openCad;window.easyCadClose=closeCad;window.easyCadIsOpen=isOpen;
    /* Nút Back của Android: đóng từng lớp trong trình xem (bảng layer, chế độ đo) rồi mới thoát. */
    const prevBack=window.easyHandleBack,prevNeed=window.easyBackInterceptNeeded;
    window.easyHandleBack=function(){
      if(isOpen()){
        if(!frame||!frame.contentWindow||!ready){closeCad();return true;}
        clearTimeout(backTimer);backTimer=setTimeout(()=>{backTimer=0;closeCad();},300);
        try{frame.contentWindow.postMessage({type:'easypdf-cad-back'},location.origin);}catch(e){clearTimeout(backTimer);backTimer=0;closeCad();}
        return true;
      }
      return prevBack?prevBack.apply(this,arguments):false;
    };
    window.easyBackInterceptNeeded=function(){if(isOpen())return true;return prevNeed?prevNeed.apply(this,arguments):false;};
    const btn=document.getElementById('btnCadHome');if(btn)btn.addEventListener('click',()=>{openCad(null);});
    Object.assign(I18N,{
      'Bản vẽ CAD':{en:'CAD drawing',id:'Gambar CAD',ko:'CAD 도면',ja:'CAD図面',fil:'CAD drawing',hi:'CAD ड्रॉइंग','zh-CN':'CAD 图纸'},
      'DWG · DXF · xem · layer · đo':{en:'DWG · DXF · view · layers · measure',id:'DWG · DXF · lihat · layer · ukur',ko:'DWG · DXF · 보기 · 레이어 · 측정',ja:'DWG · DXF · 表示 · レイヤー · 計測',fil:'DWG · DXF · tingnan · layer · sukat',hi:'DWG · DXF · देखें · लेयर · माप','zh-CN':'DWG · DXF · 查看 · 图层 · 测量'},
      'Không mở được bản vẽ CAD: ':{en:'Could not open the CAD drawing: ',id:'Tidak dapat membuka gambar CAD: ',ko:'CAD 도면을 열 수 없습니다: ',ja:'CAD図面を開けませんでした: ',fil:'Hindi mabuksan ang CAD drawing: ',hi:'CAD ड्रॉइंग नहीं खुल सकी: ','zh-CN':'无法打开 CAD 图纸：'},
      'Trình xem CAD cần chạy qua máy chủ web nên không mở được khi bạn mở trực tiếp index.html từ ổ đĩa (file://). Hãy dùng ứng dụng Android hoặc chạy qua máy chủ web.':{en:'The CAD viewer needs a web server and cannot run when index.html is opened directly from disk (file://). Use the Android app or serve it over HTTP.'},
      'Không tìm thấy thư mục cad/ cạnh index.html. Hãy chép CẢ thư mục cad (gồm index.html, cad.js, libs) lên cùng chỗ với index.html.':{en:'The cad/ folder was not found next to index.html. Copy the WHOLE cad folder (index.html, cad.js, libs) to the same place as index.html.'}
    });
    try{i18nApply();}catch(_){}
  })();
  /* ================= HẾT v3.20 MODULE cad ================= */
  /* <<<<< HẾT MODULE 3.20 <<<<< */
  /* ================= v3.21: MODULE calc — MÁY TÍNH NỔI (nút nổi → vòng chọn → bảng máy tính) =================
     - Nút tròn nổi luôn có mặt (màn hình chính, PDF, Excel, mô hình 3D, bản vẽ CAD), kéo được tới chỗ khác, nhớ vị trí.
     - Chạm nút → vòng chọn: Cơ bản · Khoa học · Hình học · Đổi đơn vị · Lịch sử.
     - Bảng máy tính: ô CÔNG THỨC sửa được (con trỏ, chèn, xoá), kết quả hiện ngay khi gõ, bộ nhớ MC/MR/M+/M−/MS, lịch sử, ghim, thu gọn, kéo đi.
     Phần tính toán là logic thuần (EasyCalc.evaluate / convert / SHAPES — chạy được trong Node); phần giao diện chỉ dựng khi có document.
     Không dùng eval: biểu thức được phân tích bằng bộ phân tích đệ quy riêng. */
  (function(G){
    'use strict';
    /* ---------- 1. Tính biểu thức ---------- */
    const FN={sin:1,cos:1,tan:1,asin:1,acos:1,atan:1,log:1,ln:1,sqrt:1,cbrt:1,abs:1,exp:1};
    function tokenize(s){
      s=String(s).replace(/\s+/g,'').replace(/[×·]/g,'*').replace(/[÷:]/g,'/').replace(/[−–]/g,'-').replace(/,/g,'.')
        .replace(/π/g,'pi').replace(/ʸ√/g,'@').replace(/√/g,'sqrt').replace(/∛/g,'cbrt').replace(/²/g,'^2').replace(/³/g,'^3').toLowerCase();
      const out=[];let i=0;
      while(i<s.length){
        const c=s[i];let m;
        if((m=/^(\d+\.?\d*(e[+-]?\d+)?|\.\d+(e[+-]?\d+)?)/.exec(s.slice(i)))){out.push({t:'n',v:parseFloat(m[0])});i+=m[0].length;}
        else if((m=/^[a-z]+/.exec(s.slice(i)))){
          let w=m[0];
          /* tách tên dính liền: "sinpi", "2pie"… → khớp tên dài nhất đứng đầu */
          const names=['asin','acos','atan','sqrt','cbrt','sin','cos','tan','log','abs','exp','ln','pi','e'];
          const k=names.find(n=>w.startsWith(n));if(!k)throw new Error('?');
          out.push(k==='pi'||k==='e'?{t:'n',v:k==='pi'?Math.PI:Math.E}:{t:'f',v:k});i+=k.length;
        }
        else if('+-*/^()!%@'.indexOf(c)>=0){out.push({t:c});i++;}
        else throw new Error('?');
      }
      return out;
    }
    function fact(n){if(n<0||n!==Math.floor(n)||n>170)throw new Error('!');let r=1;for(let i=2;i<=n;i++)r*=i;return r;}
    function evaluate(expr,opt){
      const deg=!opt||opt.deg!==false,tk=tokenize(expr);let p=0;
      if(!tk.length)throw new Error('empty');
      const peek=()=>tk[p],eat=t=>{if(tk[p]&&tk[p].t===t){p++;return true;}return false;};
      const toRad=x=>deg?x*Math.PI/180:x,fromRad=x=>deg?x*180/Math.PI:x;
      function call(f,x){
        switch(f){
          case 'sin':return Math.sin(toRad(x));case 'cos':return Math.cos(toRad(x));
          case 'tan':{const c=Math.cos(toRad(x));if(Math.abs(c)<1e-15)throw new Error('tan');return Math.sin(toRad(x))/c;}
          case 'asin':return fromRad(Math.asin(x));case 'acos':return fromRad(Math.acos(x));case 'atan':return fromRad(Math.atan(x));
          case 'log':return Math.log10(x);case 'ln':return Math.log(x);case 'sqrt':return Math.sqrt(x);case 'cbrt':return Math.cbrt(x);
          case 'abs':return Math.abs(x);case 'exp':return Math.exp(x);
        }
        throw new Error('fn');
      }
      function primary(){
        const t=peek();if(!t)throw new Error('end');
        if(t.t==='n'){p++;return t.v;}
        if(t.t==='f'){p++;return call(t.v,unary());}          /* sin30, √144, sin(30) đều được */
        if(t.t==='('){p++;const v=add().v;eat(')');return v;}   /* thiếu ")" ở cuối thì tự đóng — để hiện kết quả ngay khi đang gõ */
        throw new Error('syntax');
      }
      function postfix(){
        let v=primary(),pct=false;
        for(;;){if(eat('!')){v=fact(v);pct=false;}else if(eat('%')){v=v/100;pct=true;}else break;}
        return {v,pct};
      }
      function power(){const b=postfix();if(eat('^')){const e=unary();return {v:Math.pow(b.v,e),pct:false};}
        if(eat('@')){const r=unary(),n=b.v;if(n===0)throw new Error('root');return {v:(r<0&&Number.isInteger(n)&&n%2!==0)?-Math.pow(-r,1/n):Math.pow(r,1/n),pct:false};}   /* n ʸ√ x = căn bậc n của x (kiểu Casio: chỉ số đứng trước) */
        return b;}
      function unary(){if(eat('-'))return -unary();if(eat('+'))return unary();return power().v;}
      function unaryP(){if(eat('-')){const u=unaryP();return {v:-u.v,pct:u.pct};}if(eat('+'))return unaryP();return power();}
      function mul(){
        let a=unaryP(),single=true;
        for(;;){
          const t=peek();
          if(eat('*')){a={v:a.v*unary(),pct:false};single=false;}
          else if(eat('/')){const d=unary();if(d===0)throw new Error('div0');a={v:a.v/d,pct:false};single=false;}
          else if(t&&(t.t==='n'||t.t==='f'||t.t==='(')){a={v:a.v*power().v,pct:false};single=false;}   /* nhân ngầm: 2π, 3(4+5), 2√9 */
          else break;
        }
        return {v:a.v,pct:single&&a.pct};
      }
      function add(){
        let a=mul();
        for(;;){
          if(eat('+')){const b=mul();a={v:b.pct?a.v+a.v*b.v:a.v+b.v,pct:false};}          /* 200 + 10% = 220 như máy tính cầm tay */
          else if(eat('-')){const b=mul();a={v:b.pct?a.v-a.v*b.v:a.v-b.v,pct:false};}
          else break;
        }
        return a;
      }
      const r=add().v;
      if(p<tk.length)throw new Error('syntax');
      if(typeof r!=='number'||isNaN(r))throw new Error('nan');
      return r===0?0:parseFloat(r.toPrecision(12));
    }
    /* số → chữ: tối đa 12 chữ số có nghĩa, bỏ số 0 thừa; dec = ký tự thập phân */
    function fmt(v,dec){
      if(!isFinite(v))return '∞';
      const a=Math.abs(v);let s;
      if(a!==0&&(a>=1e15||a<1e-9))s=v.toExponential(8).replace(/\.?0+e/,'e');
      else s=String(parseFloat(v.toPrecision(12)));
      return dec===','?s.replace('.',','):s;
    }

    /* ---------- 2. Đổi đơn vị (hệ số quy về đơn vị gốc của nhóm) ---------- */
    const UNITS={
      len:{name:'Chiều dài',u:{mm:1e-3,cm:1e-2,m:1,km:1e3,inch:0.0254,ft:0.3048,'ft-in':0.3048,yd:0.9144,mile:1609.344}},
      area:{name:'Diện tích',u:{'mm²':1e-6,'cm²':1e-4,'m²':1,ha:1e4,'km²':1e6,'in²':0.00064516,'ft²':0.09290304}},
      vol:{name:'Thể tích',u:{'mm³':1e-9,'cm³':1e-6,'lít':1e-3,'m³':1,'in³':1.6387064e-5,'ft³':0.028316846592,'gal (US)':0.003785411784}},
      mass:{name:'Khối lượng',u:{g:1e-3,kg:1,'tấn':1e3,lb:0.45359237,oz:0.028349523125}},
      force:{name:'Lực',u:{N:1,kN:1e3,kgf:9.80665,'tấn lực':9806.65,lbf:4.4482216152605,kip:4448.2216152605}},
      press:{name:'Áp suất / ứng suất',u:{Pa:1,kPa:1e3,MPa:1e6,'N/mm²':1e6,bar:1e5,'kgf/cm²':98066.5,psi:6894.757293168,ksi:6894757.293168}},
      torque:{name:'Mô-men',u:{'N·m':1,'kN·m':1e3,'kgf·m':9.80665,'lbf·ft':1.3558179483314}},
      angle:{name:'Góc',u:{'độ':Math.PI/180,rad:1,grad:Math.PI/200}},
      temp:{name:'Nhiệt độ',u:{'°C':1,'°F':1,K:1}},
      speed:{name:'Tốc độ',u:{'m/s':1,'km/h':1/3.6,'mm/phút':1/60000,'m/phút':1/60,mph:0.44704}}
    };
    function convert(group,v,from,to){
      const g=UNITS[group];if(!g||g.u[from]===undefined||g.u[to]===undefined)throw new Error('unit');
      if(group==='temp'){const k=from==='°C'?v+273.15:from==='°F'?(v-32)*5/9+273.15:v;return to==='°C'?k-273.15:to==='°F'?(k-273.15)*9/5+32:k;}
      return parseFloat((v*g.u[from]/g.u[to]).toPrecision(12));
    }

    /* ---------- 3. Hình học + khối lượng thép (đầu vào cùng một đơn vị dài; trả [nhãn, giá trị, bậc: 1 dài · 2 diện tích · 3 thể tích · 'kg']) ---------- */
    const PI=Math.PI,RHO=7850;      /* kg/m³ — thép cacbon */
    const SHAPES=[
      {id:'rect',name:'Hình chữ nhật',f:[['L','Chiều dài (L)'],['W','Chiều rộng (W)']],fx:'S = L × W',calc:v=>[['Diện tích',v.L*v.W,2],['Chu vi',2*(v.L+v.W),1],['Đường chéo',Math.hypot(v.L,v.W),1]]},
      {id:'circle',name:'Hình tròn',f:[['D','Đường kính (D)']],fx:'S = π × D² / 4',calc:v=>[['Diện tích',PI*v.D*v.D/4,2],['Chu vi',PI*v.D,1]]},
      {id:'tri',name:'Tam giác (đáy, cao)',f:[['B','Đáy (b)'],['H','Chiều cao (h)']],fx:'S = b × h / 2',calc:v=>[['Diện tích',v.B*v.H/2,2]]},
      {id:'tri3',name:'Tam giác (3 cạnh)',f:[['A','Cạnh a'],['B','Cạnh b'],['C','Cạnh c']],fx:'S = √(p(p−a)(p−b)(p−c))',calc:v=>{const p=(v.A+v.B+v.C)/2,q=p*(p-v.A)*(p-v.B)*(p-v.C);if(q<0)throw new Error('tri');return [['Diện tích',Math.sqrt(q),2],['Chu vi',2*p,1]];}},
      {id:'trap',name:'Hình thang',f:[['A','Đáy lớn (a)'],['B','Đáy nhỏ (b)'],['H','Chiều cao (h)']],fx:'S = (a + b) × h / 2',calc:v=>[['Diện tích',(v.A+v.B)*v.H/2,2]]},
      {id:'box',name:'Hình hộp',f:[['L','Dài (L)'],['W','Rộng (W)'],['H','Cao (H)']],fx:'V = L × W × H',calc:v=>[['Thể tích',v.L*v.W*v.H,3],['Diện tích bề mặt',2*(v.L*v.W+v.L*v.H+v.W*v.H),2]]},
      {id:'cyl',name:'Hình trụ',f:[['D','Đường kính (D)'],['H','Chiều cao (H)']],fx:'V = π × D² / 4 × H',calc:v=>[['Thể tích',PI*v.D*v.D/4*v.H,3],['Diện tích xung quanh',PI*v.D*v.H,2]]},
      {id:'sphere',name:'Hình cầu',f:[['D','Đường kính (D)']],fx:'V = π × D³ / 6',calc:v=>[['Thể tích',PI*Math.pow(v.D,3)/6,3],['Diện tích bề mặt',PI*v.D*v.D,2]]},
      {id:'plate',name:'Khối lượng thép tấm',f:[['L','Dài (L)'],['W','Rộng (W)'],['T','Dày (t)']],fx:'m = L × W × t × 7850 kg/m³',calc:v=>[['Khối lượng',v.L*v.W*v.T,'kg'],['Diện tích 1 mặt',v.L*v.W,2]]},
      {id:'bar',name:'Khối lượng thép tròn đặc',f:[['D','Đường kính (D)'],['L','Chiều dài (L)']],fx:'m = π × D² / 4 × L × 7850 kg/m³',calc:v=>[['Khối lượng',PI*v.D*v.D/4*v.L,'kg']]},
      {id:'pipe',name:'Khối lượng thép ống',f:[['D','Đường kính ngoài (D)'],['T','Dày (t)'],['L','Chiều dài (L)']],fx:'m = π × (D − t) × t × L × 7850 kg/m³',calc:v=>{if(v.T*2>v.D)throw new Error('pipe');return [['Khối lượng',PI*(v.D-v.T)*v.T*v.L,'kg']];}}
    ];
    const LEN_M={mm:1e-3,cm:1e-2,m:1};
    /* kết quả hình học: quy về đơn vị dễ đọc. unit = mm | cm | m */
    function shapeResult(shape,vals,unit){
      const k=LEN_M[unit]||1;
      return shape.calc(vals).map(r=>{
        const lab=r[0],val=r[1],ord=r[2];
        if(ord==='kg')return {label:lab,value:val*k*k*k*RHO,unit:'kg'};
        if(ord===1)return {label:lab,value:val,unit:unit};
        if(ord===2)return unit==='m'?{label:lab,value:val,unit:'m²'}:{label:lab,value:val*k*k,unit:'m²',alt:{value:val,unit:unit+'²'}};
        return unit==='m'?{label:lab,value:val,unit:'m³'}:{label:lab,value:val*k*k*k,unit:'m³',alt:{value:val,unit:unit+'³'}};
      });
    }
    /* feet-inch: 18'-6 9/16" ↔ mét. Số trơn không có ' hay " = feet thập phân. Làm tròn 1/16 inch. */
    function fmtFtIn(m){
      const s16=Math.round(Math.abs(m)/0.0254*16),sign=(m<0&&s16>0)?'-':'',ft=Math.floor(s16/192),r=s16-ft*192,w=Math.floor(r/16);let n=r%16,d=16;
      while(n&&n%2===0){n/=2;d/=2;}
      return sign+ft+"'-"+w+(n?' '+n+'/'+d:'')+'"';
    }
    function parseFtIn(s){
      s=String(s==null?'':s).trim().replace(/[′’]/g,"'").replace(/[″”]/g,'"').replace(/,/g,'.');
      if(!s)return null;
      let neg=false;if(/^[-−–]/.test(s)){neg=true;s=s.replace(/^[-−–]\s*/,'');}
      if(!/['"\/]/.test(s)){const n=Number(s);return isNaN(n)?null:(neg?-n:n)*0.3048;}
      let ft=0,rest=s;const i=s.indexOf("'");
      if(i>=0){const f=s.slice(0,i).trim();ft=f===''?0:Number(f);if(isNaN(ft))return null;rest=s.slice(i+1);}
      rest=rest.replace(/^[\s-]+/,'').replace(/"\s*$/,'').trim();
      let inch=0;
      if(rest){
        const m=/^(?:(\d+(?:\.\d+)?)(?:\s+|(?=$)))?(?:(\d+)\s*\/\s*(\d+))?$/.exec(rest);
        if(!m||(m[1]===undefined&&m[2]===undefined))return null;
        inch=(m[1]!==undefined?Number(m[1]):0)+(m[2]!==undefined?(Number(m[3])?Number(m[2])/Number(m[3]):NaN):0);
        if(isNaN(inch))return null;
      }
      const v=(ft*12+inch)*0.0254;return neg?-v:v;
    }
    G.EasyCalc={evaluate,fmt,convert,UNITS,SHAPES,shapeResult,fmtFtIn,parseFtIn};
    if(typeof document==='undefined')return;

    /* ---------- 4. Giao diện ---------- */
    const tr=s=>{try{return typeof T==='function'?T(s):s;}catch(_){return s;}};
    const DEC=()=>{try{return (typeof LANG==='string'&&LANG!=='vi'&&LANG!=='pt')?'.':',';}catch(_){return ',';}};   /* v3.26: pt-BR dùng dấu phẩy thập phân như vi */
    const lsGet=(k,d)=>{try{const v=localStorage.getItem(k);return v===null?d:JSON.parse(v);}catch(_){return d;}};
    const lsSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(_){}};
    const S={mode:'basic',deg:lsGet('ecl_deg',true),mem:lsGet('ecl_mem',0),hist:lsGet('ecl_hist',[]),pin:lsGet('ecl_pin',false),open:false,ring:false,
      ans:lsGet('ecl_ans',0),shift:false,tabs:false,shape:lsGet('ecl_shape','rect'),lenU:lsGet('ecl_lenu','mm'),grp:lsGet('ecl_grp','len'),uf:null,ut:null,just:false};
    const ICON='<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4.5" y="2.5" width="15" height="19" rx="3"/><rect x="7.5" y="5.5" width="9" height="4" rx="1"/><path d="M8 13h.01M12 13h.01M16 13h.01M8 17h.01M12 17h.01M16 17h.01"/></svg>';
    const css=document.createElement('style');css.id='eclCss';
    css.textContent=`
#eclPanel button,#eclRing button{all:unset;box-sizing:border-box;cursor:pointer;-webkit-tap-highlight-color:transparent}
#eclFab{position:fixed;z-index:2147483600;width:54px;height:54px;border-radius:50%;border:3px solid rgba(255,255,255,.75);background:#1d6fe8;color:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 6px 18px rgba(20,60,140,.45);cursor:pointer;touch-action:none;padding:0;opacity:.92;-webkit-tap-highlight-color:transparent;transition:none!important;min-height:0;margin:0}
#eclFab.on{opacity:1;box-shadow:0 0 0 6px rgba(29,111,232,.22),0 6px 18px rgba(20,60,140,.45)}
#eclRing{position:fixed;z-index:2147483590;width:236px;height:236px;border-radius:50%;background:radial-gradient(circle,#f4f8ff 0,#e6eefc 62%,#d6e3f8 100%);border:1px solid #c3d4f0;box-shadow:0 12px 34px rgba(20,50,110,.35);display:none}
#eclRing.show{display:block}
#eclRing button{position:absolute;width:74px;height:58px;margin:-29px 0 0 -37px;text-align:center;color:#1b2b4b;font:600 11.5px/1.2 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;border-radius:14px;cursor:pointer;padding:0}
#eclRing button b{font:700 19px/1 system-ui,sans-serif;color:#1d6fe8}
#eclRing button:active{background:#d3e2fb}
#eclPanel{position:fixed;z-index:2147483595;width:min(372px,calc(100vw - 12px));max-height:calc(100vh - 16px);display:none;flex-direction:column;background:#f6f9ff;border:1px solid #b9cdf0;border-radius:18px;box-shadow:0 16px 44px rgba(15,40,95,.4);overflow:hidden;font:14px/1.3 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#17233d;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}
#eclPanel.show{display:flex}
#eclHead{display:flex;align-items:center;gap:8px;padding:9px 8px 9px 12px;background:#1d6fe8;color:#fff;touch-action:none;cursor:move}
#eclHead span{flex:1;font-weight:700;font-size:15.5px}
#eclHead button{width:34px;height:32px;border-radius:9px;color:#fff;font-size:17px;text-align:center;line-height:32px}
#eclHead button.on{background:rgba(255,255,255,.28)}
#eclTabs{display:flex;gap:5px;padding:8px 8px 0}
#eclTabs button{flex:1 1 auto;min-width:0;padding:7px 2px;text-align:center;border:1px solid #c6d6f2;border-radius:10px;background:#fff;color:#27406e;font:600 12px/1.1 inherit;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#eclTabs button.on{background:#1d6fe8;border-color:#1d6fe8;color:#fff}
#eclBody{padding:8px;overflow:auto}
#eclPanel .eclDisp{background:#fff;border:1px solid #c6d6f2;border-radius:12px;padding:8px 10px;margin-bottom:8px}
#eclPanel .eclDisp input{width:100%;border:0;outline:0;background:transparent;font:500 19px/1.3 system-ui,sans-serif;color:#17233d;padding:0;user-select:text;-webkit-user-select:text}
#eclPanel .eclRes{text-align:right;font:700 26px/1.25 system-ui,sans-serif;color:#1d6fe8;min-height:33px;word-break:break-all}
#eclPanel .eclRes.dim{color:#8fa6cf}
#eclPanel .eclKeys{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}
#eclPanel .eclKeys button{height:44px;border:1px solid #c9d8f1;border-radius:11px;background:#fff;color:#17233d;font:600 17px/1 system-ui,sans-serif;display:flex;align-items:center;justify-content:center;text-align:center}
#eclPanel .eclKeys button:active{background:#dfeafc}
#eclPanel .eclKeys button.fn{font-size:14px;color:#2b4a84;background:#eef4ff}
#eclPanel .eclKeys button.op{color:#1d6fe8;background:#e8f0ff;font-size:20px}
#eclPanel .eclKeys button.eq{background:#1d6fe8;border-color:#1d6fe8;color:#fff;font-size:22px}
#eclPanel .eclKeys button.clr{color:#d92d20;background:#fdecea;border-color:#f6c9c4}
#eclPanel .eclKeys button.on{background:#1d6fe8;color:#fff;border-color:#1d6fe8}
#eclPanel .eclKeys.sci{margin-bottom:6px}
#eclPanel .eclKeys.sci button{height:36px;font-size:13.5px}
#eclPanel .eclRow{display:flex;align-items:center;gap:8px;margin-bottom:8px}
#eclPanel .eclRow label{flex:1;font-size:13px;color:#33496f}
#eclPanel .eclRow input,#eclPanel .eclRow select,#eclPanel .eclSel{font:500 15px/1.2 system-ui,sans-serif;color:#17233d;background:#fff;border:1px solid #c6d6f2;border-radius:10px;padding:8px 9px;min-width:0}
#eclPanel .eclRow input{width:130px;text-align:right;user-select:text;-webkit-user-select:text}
#eclPanel .eclSel{width:100%;margin-bottom:8px}
#eclPanel .eclOut{background:#e8f0ff;border:1px solid #c6d6f2;border-radius:12px;padding:9px 11px;margin-top:2px}
#eclPanel .eclOut div{display:flex;justify-content:space-between;gap:10px;padding:2px 0;font-size:13.5px}
#eclPanel .eclOut div b{color:#1d6fe8;font-size:16px;text-align:right}
#eclPanel .eclOut small{display:block;color:#5d7299;font-size:12px;margin-bottom:4px}
#eclPanel .eclHist{max-height:300px;overflow:auto}
#eclPanel .eclHist button{display:block;width:100%;box-sizing:border-box;text-align:left;background:#fff;border:1px solid #d5e1f5;border-radius:10px;padding:7px 10px;margin-bottom:6px;cursor:pointer;font:inherit;color:#17233d}
#eclPanel .eclHist button b{display:block;color:#1d6fe8;font-size:16px}
#eclPanel .eclNote{color:#5d7299;font-size:12.5px;padding:6px 2px}
#eclPanel .eclLink{color:#d92d20;font:600 13px/1 inherit;padding:8px 4px;cursor:pointer}
#eclPanel .eclKeys.main button{height:50px;flex-direction:column;gap:2px;padding-top:3px}
#eclPanel .eclKeys.main button .sl{font:700 9.5px/1 system-ui,sans-serif;color:#c2410c;letter-spacing:.2px;min-height:10px;white-space:nowrap}
#eclPanel .eclKeys.main button .mk{font:600 17px/1 system-ui,sans-serif}
#eclPanel .eclKeys.main button.fn .mk{font-size:15px}
#eclPanel .eclKeys.main button.op .mk{font-size:20px}
#eclPanel .eclKeys.main button.eq{height:50px}
#eclPanel .eclKeys.main button.eq .mk{font-size:22px}
#eclPanel .eclKeys.main button.sh{background:#fde68a;border-color:#f5c518;color:#7c4a03}
#eclPanel .eclKeys.main button.sh .mk{font-size:14px;font-weight:800}
#eclPanel .eclKeys.main button.sh.on{background:#facc15;box-shadow:0 0 0 3px rgba(250,204,21,.45)}
#eclPanel.sh .eclKeys.main button .sl:not(:empty){background:#d97706;color:#fff;border-radius:6px;padding:2px 4px;min-height:0;font-size:10px}
#eclPanel.sh .eclKeys.main button .mk{opacity:.4}
#eclPanel.sh .eclKeys.main button:not([data-s]){opacity:.4}
#eclPanel.sh .eclKeys.main button.sh,#eclPanel.sh .eclKeys.main button.eq{opacity:1}
#eclPanel .eclInd{display:flex;gap:5px;min-height:16px;margin-bottom:2px}
#eclPanel .eclInd i{font:700 10px/1 system-ui,sans-serif;font-style:normal;background:#e3ebfa;color:#5d7299;border-radius:5px;padding:3px 5px}
#eclPanel .eclInd i.s{background:#facc15;color:#7c4a03}
@media (max-height:640px){#eclPanel .eclKeys.main button{height:42px}.eclRes{font-size:22px}}
`;
    document.head.appendChild(css);
    const el=(tag,attrs,html)=>{const e=document.createElement(tag);if(attrs)for(const k in attrs)e.setAttribute(k,attrs[k]);if(html!==undefined)e.innerHTML=html;return e;};
    const fab=el('button',{id:'eclFab',type:'button','aria-label':tr('Máy tính')},ICON);
    const ring=el('div',{id:'eclRing'});
    const panel=el('div',{id:'eclPanel',role:'dialog','aria-label':tr('Máy tính')});
    panel.innerHTML='<div id="eclHead"><span></span><button data-a="pin">📌</button><button data-a="min">—</button><button data-a="close">✕</button></div><div id="eclTabs"></div><div id="eclBody"></div>';
    function labelAria(){   /* nhãn đọc màn hình theo ngôn ngữ hiện tại (đặt lại mỗi lần mở / đổi chế độ) */
      fab.setAttribute('aria-label',tr('Máy tính'));panel.setAttribute('aria-label',tr('Máy tính'));
      const h=panel.querySelector('#eclHead');h.querySelector('[data-a=pin]').setAttribute('aria-label',tr('Ghim bảng máy tính'));h.querySelector('[data-a=min]').setAttribute('aria-label',tr('Thu gọn'));h.querySelector('[data-a=close]').setAttribute('aria-label',tr('Đóng'));
    }
    document.body.appendChild(ring);document.body.appendChild(panel);document.body.appendChild(fab);
    const head=panel.querySelector('#eclHead'),tabs=panel.querySelector('#eclTabs'),body=panel.querySelector('#eclBody');
    /* [id, nhãn trong vòng chọn, biểu tượng, nhãn thẻ]. Chế độ "Khoa học" đã gộp vào phím SHIFT (kiểu Casio) — 'sci' cũ được coi là 'basic'. */
    const MODES=[['basic','Cơ bản','▦','Tính'],['geo','Hình học','◺','Hình'],['unit','Đổi đơn vị','⇄','Đổi đơn vị'],['hist','Lịch sử','🕘','Lịch sử']];
    let inp=null,resEl=null;

    /* --- vị trí nút nổi + kéo --- */
    const vw=()=>window.innerWidth,vh=()=>window.innerHeight;
    function placeFab(x,y){x=Math.max(4,Math.min(vw()-58,x));y=Math.max(4,Math.min(vh()-58,y));fab.style.left=x+'px';fab.style.top=y+'px';return [x,y];}
    function fabHome(){const p=lsGet('ecl_fab',null);if(p&&isFinite(p[0])&&isFinite(p[1]))placeFab(p[0]*vw(),p[1]*vh());else placeFab(vw()-66,vh()*0.62);}
    function drag(handle,target,onTap,onEnd){
      let d=null;
      handle.addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('button')&&e.target!==handle&&handle!==fab)return;
        const r=target.getBoundingClientRect();d={x:e.clientX,y:e.clientY,l:r.left,t:r.top,moved:false};try{handle.setPointerCapture(e.pointerId);}catch(_){}e.preventDefault();});
      handle.addEventListener('pointermove',e=>{if(!d)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;if(!d.moved&&Math.abs(dx)+Math.abs(dy)<8)return;d.moved=true;
        const w=target.offsetWidth,h=target.offsetHeight;target.style.left=Math.max(2,Math.min(vw()-w-2,d.l+dx))+'px';target.style.top=Math.max(2,Math.min(vh()-Math.min(h,60)-2,d.t+dy))+'px';target.style.right='auto';target.style.bottom='auto';});
      const end=e=>{if(!d)return;const m=d.moved;d=null;if(m){if(onEnd)onEnd();}else if(e.type==='pointerup'&&onTap)onTap(e);};
      handle.addEventListener('pointerup',end);handle.addEventListener('pointercancel',end);
    }
    /* lưu theo giá trị style (không đo bằng getBoundingClientRect: app có transition cho button nên lúc thả tay nút còn đang trượt) */
    drag(fab,fab,()=>toggleRing(),()=>{const l=parseFloat(fab.style.left),t=parseFloat(fab.style.top);if(isFinite(l)&&isFinite(t))lsSet('ecl_fab',[l/vw(),t/vh()]);hideRing();});
    drag(head,panel,null,null);

    /* --- vòng chọn --- */
    function buildRing(){
      ring.innerHTML='';const n=MODES.length,R=84;
      MODES.forEach((m,i)=>{const a=-Math.PI/2+i*2*Math.PI/n,b=el('button',{type:'button'});
        b.style.left=(118+R*Math.cos(a))+'px';b.style.top=(118+R*Math.sin(a))+'px';
        b.innerHTML='<b></b><span></span>';b.firstChild.textContent=m[2];b.lastChild.textContent=tr(m[1]);
        b.onclick=()=>{if(Date.now()-(S.ringAt||0)<350)return;hideRing();openPanel(m[0]);};ring.appendChild(b);});   /* 350 ms đầu: bỏ qua chính cú chạm vừa mở vòng (vòng bung ra ngay dưới ngón tay) */
    }
    function toggleRing(){if(S.ring)hideRing();else showRing();}
    function showRing(){
      buildRing();const r=fab.getBoundingClientRect(),cx=Math.max(122,Math.min(vw()-122,r.left+27)),cy=Math.max(122,Math.min(vh()-122,r.top+27));
      ring.style.left=(cx-118)+'px';ring.style.top=(cy-118)+'px';ring.classList.add('show');fab.classList.add('on');S.ring=true;S.ringAt=Date.now();
      placeFab(cx-27,cy-27);notifyBack();
    }
    function hideRing(){if(!S.ring)return;ring.classList.remove('show');fab.classList.remove('on');S.ring=false;const p=lsGet('ecl_fab',null);if(p)placeFab(p[0]*vw(),p[1]*vh());else fabHome();notifyBack();}

    /* --- bảng máy tính --- */
    function openPanel(mode){
      S.open=true;panel.classList.add('show');fab.style.display='none';   /* bảng mở: ẩn nút nổi kẻo đè lên phím — đổi chế độ bằng các thẻ trên bảng */
      if(!panel.style.left){const w=Math.min(372,vw()-12);panel.style.left=Math.max(6,vw()-w-6)+'px';panel.style.top=Math.max(8,vh()-Math.min(vh()-16,560)-8)+'px';}
      setMode(mode||S.mode);
      notifyBack();
    }
    function closePanel(){S.open=false;panel.classList.remove('show');fab.style.display='';notifyBack();}
    /* giữ bảng nằm trọn trong màn hình (mỗi chế độ cao thấp khác nhau) */
    function fitPanel(){if(!S.open)return;const r=panel.getBoundingClientRect();let l=r.left,t=r.top;if(r.right>vw()-2)l=vw()-r.width-4;if(r.bottom>vh()-2)t=vh()-r.height-6;panel.style.left=Math.max(2,l)+'px';panel.style.top=Math.max(4,t)+'px';}
    function setMode(m){
      if(m==='sci')m='basic';
      S.mode=m;S.shift=false;panel.classList.remove('sh');labelAria();
      const cur=MODES.find(x=>x[0]===m)||MODES[0];
      head.querySelector('span').textContent=tr('Máy tính')+(m==='basic'?'':' · '+tr(cur[1]));head.querySelector('[data-a=pin]').classList.toggle('on',!!S.pin);
      /* thanh thẻ chỉ hiện ở Hình / Đổi đơn vị / Lịch sử (hoặc khi bấm MODE); ở "Tính" bàn phím gọn một khối */
      tabs.innerHTML='';tabs.style.display=(m==='basic'&&!S.tabs)?'none':'flex';
      MODES.forEach(x=>{const b=el('button',{type:'button'});b.textContent=x[0]==='hist'?'🕘':tr(x[3]);b.title=tr(x[1]);if(x[0]==='hist')b.style.flex='0 0 40px';
        b.classList.toggle('on',x[0]===m);b.onclick=()=>{if(x[0]==='basic')S.tabs=false;setMode(x[0]);};tabs.appendChild(b);});
      const keep=inp?inp.value:(S.expr||'');
      if(m==='basic')buildCalc(false,keep);else if(m==='geo')buildGeo();else if(m==='unit')buildUnit();else buildHist();
      fitPanel();
    }
    head.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a;
      if(a==='close'||a==='min')closePanel();else if(a==='pin'){S.pin=!S.pin;lsSet('ecl_pin',S.pin);b.classList.toggle('on',S.pin);}});
    /* không ghim: chạm ra ngoài thì thu gọn (trên khung 3D/CAD là iframe nên phải bấm — hoặc ghim để giữ luôn) */
    document.addEventListener('pointerdown',e=>{
      if(S.ring&&!ring.contains(e.target)&&!fab.contains(e.target))hideRing();
      if(S.open&&!S.pin&&!panel.contains(e.target)&&!fab.contains(e.target)&&!ring.contains(e.target))closePanel();
    },true);

    /* Bàn phím một khối kiểu Casio. [nhãn, lớp, mã phím, nhãn SHIFT, mã khi bấm SHIFT trước]. Mã bắt đầu bằng '@' = chuyển chế độ.
       Hàng không có mã SHIFT: bấm SHIFT rồi bấm phím đó chỉ tắt SHIFT. */
    const KEYS=[['SHIFT','sh','shift'],['◀','fn','left'],['▶','fn','right'],['MODE','fn','mode','SETUP','setup'],['M+','fn','m+','M−','m-'],
      ['x²','fn','²','x³','³'],['xʸ','fn','^','ʸ√x','ʸ√'],['√','fn','√(','∛','∛('],['log','fn','log(','10ˣ','10^'],['ln','fn','ln(','eˣ','e^'],
      ['(','fn','(','|x|','abs('],[')','fn',')','n!','!'],['sin','fn','sin(','sin⁻¹','asin('],['cos','fn','cos(','cos⁻¹','acos('],['tan','fn','tan(','tan⁻¹','atan('],
      ['7','','7','CONV','@unit'],['8','','8','#geo','@geo'],['9','','9','#hist','@hist'],['DEL','clr','bs','MR','mr'],['AC','clr','c','MC','mc'],
      ['4','','4'],['5','','5'],['6','','6'],['×','op','×','1/x','inv'],['÷','op','÷','%','%'],
      ['1','','1'],['2','','2'],['3','','3'],['+','op','+','MS','ms'],['−','op','−','±','neg'],
      ['0','','0'],[',','','dec'],['×10ˣ','fn','x10','π','π'],['Ans','fn','ans','e','e'],['=','eq','=','=','=']];
    function press(b){
      let k=b.dataset.k;
      if(k==='shift'){S.shift=!S.shift;degPaint();return;}
      if(S.shift){const s=b.dataset.s;S.shift=false;if(!s){degPaint();return;}k=s;if(k[0]==='@'){degPaint();setMode(k.slice(1));return;}}
      key(k);
    }
    function buildCalc(sci,keep){
      body.innerHTML='<div class="eclDisp"><div class="eclInd"><i class="s">S</i><i class="d">DEG</i><i class="m">M</i></div><input type="text" inputmode="none" autocomplete="off" autocapitalize="off" spellcheck="false"><div class="eclRes dim"></div></div><div class="eclKeys main"></div>';
      inp=body.querySelector('input');resEl=body.querySelector('.eclRes');inp.value=keep||'';inp.placeholder=tr('Nhập công thức');inp.setAttribute('aria-label',tr('Nhập công thức'));
      const box=body.querySelector('.eclKeys.main');
      KEYS.forEach(k=>{const b=el('button',{type:'button','data-k':k[2]});if(k[4])b.setAttribute('data-s',k[4]);
        const sl=k[3]==='#geo'?tr('Hình').toUpperCase():k[3]==='#hist'?tr('Lịch sử').toUpperCase():(k[3]||'');
        const i=el('span',{class:'sl'});i.textContent=sl;const m=el('span',{class:'mk'});m.textContent=k[2]==='dec'?DEC():k[0];b.appendChild(i);b.appendChild(m);if(k[1])b.className=k[1];box.appendChild(b);});
      body.querySelectorAll('.eclKeys').forEach(g=>g.addEventListener('click',e=>{const b=e.target.closest('button');if(b)press(b);}));
      inp.addEventListener('input',()=>{S.just=false;live();});S.expr=inp.value;
      inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();key('=');}else if(e.key==='Escape'){e.preventDefault();key('c');}});
      degPaint();live();
    }
    function degPaint(){   /* vẽ lại chỉ báo S / DEG·RAD / M và trạng thái phím SHIFT */
      panel.classList.toggle('sh',!!S.shift);
      const sb=body.querySelector('[data-k=shift]');if(sb)sb.classList.toggle('on',!!S.shift);
      const s=body.querySelector('.eclInd .s'),d=body.querySelector('.eclInd .d'),m=body.querySelector('.eclInd .m');
      if(s)s.style.display=S.shift?'':'none';if(d)d.textContent=S.deg?'DEG':'RAD';if(m)m.style.display=S.mem?'':'none';
    }
    function ins(t){
      const a=inp.selectionStart==null?inp.value.length:inp.selectionStart,b=inp.selectionEnd==null?a:inp.selectionEnd;
      inp.value=inp.value.slice(0,a)+t+inp.value.slice(b);const p=a+t.length;try{inp.setSelectionRange(p,p);}catch(_){}
    }
    function calcNow(){try{return evaluate(inp.value,{deg:S.deg});}catch(_){return null;}}
    function live(){
      const v=inp.value.trim()?calcNow():null;
      S.expr=inp.value;
      if(v===null){resEl.textContent=inp.value.trim()?'…':'';resEl.classList.add('dim');}
      else{resEl.textContent='= '+fmt(v,DEC());resEl.classList.toggle('dim',!S.just);}
      return v;
    }
    function pushHist(expr,v){
      S.hist=S.hist.filter(h=>h.e!==expr);S.hist.unshift({e:expr,r:fmt(v,DEC())});if(S.hist.length>60)S.hist.length=60;lsSet('ecl_hist',S.hist);
    }
    function key(k){
      if(!inp)return;const isOp=/^([+−×÷^]|ʸ√|x10)$/.test(k);
      /* vừa bấm "=" xong: gõ số → phép tính mới; gõ phép toán → tính tiếp từ kết quả */
      if(S.just&&!/^(m[+\-s]|mr|mc|left|right|deg|rad|mode|setup|=)$/.test(k)){
        const v=calcNow();S.just=false;
        if(isOp||k==='²'||k==='³'||k==='!'||k==='%'||k==='inv'||k==='neg'){inp.value=v===null?'':fmt(v,DEC());}
        else if(k!=='bs')inp.value='';
        try{inp.setSelectionRange(inp.value.length,inp.value.length);}catch(_){}
      }
      const cur=()=>{const v=calcNow();return v===null?0:v;};
      switch(k){
        case 'c':inp.value='';break;
        case 'bs':{const a=inp.selectionStart==null?inp.value.length:inp.selectionStart,b=inp.selectionEnd==null?a:inp.selectionEnd;
          if(a!==b){inp.value=inp.value.slice(0,a)+inp.value.slice(b);try{inp.setSelectionRange(a,a);}catch(_){}}
          else if(a>0){const m=/(ʸ√|×10\^|e\^|10\^|asin\(|acos\(|atan\(|sin\(|cos\(|tan\(|log\(|ln\(|abs\(|√\(|∛\()$/.exec(inp.value.slice(0,a)),n=m?m[0].length:1;inp.value=inp.value.slice(0,a-n)+inp.value.slice(a);try{inp.setSelectionRange(a-n,a-n);}catch(_){}}
          break;}
        case 'left':{const a=Math.max(0,(inp.selectionStart||0)-1);try{inp.setSelectionRange(a,a);}catch(_){}break;}
        case 'right':{const a=Math.min(inp.value.length,(inp.selectionStart==null?inp.value.length:inp.selectionStart)+1);try{inp.setSelectionRange(a,a);}catch(_){}break;}
        case 'dec':ins(DEC());break;
        case 'mode':S.tabs=!S.tabs;tabs.style.display=S.tabs?'flex':'none';fitPanel();break;   /* MODE: hiện / ẩn thanh thẻ Tính · Hình · Đổi đơn vị · Lịch sử */
        case 'setup':S.deg=!S.deg;lsSet('ecl_deg',S.deg);break;                                   /* SHIFT + MODE (SETUP): Deg ⇄ Rad */
        case 'x10':ins('×10^');break;
        case 'ans':ins(fmt(S.ans||0,DEC()).replace(/^-/,'−'));break;
        case 'deg':S.deg=true;lsSet('ecl_deg',true);break;
        case 'rad':S.deg=false;lsSet('ecl_deg',false);break;
        case 'inv':if(inp.value.trim()){inp.value='1÷('+inp.value+')';try{inp.setSelectionRange(inp.value.length,inp.value.length);}catch(_){}}break;
        case 'neg':if(inp.value.trim()){inp.value=/^−\((.*)\)$/.test(inp.value)?inp.value.replace(/^−\((.*)\)$/,'$1'):'−('+inp.value+')';try{inp.setSelectionRange(inp.value.length,inp.value.length);}catch(_){}}else ins('−');break;
        case 'mc':S.mem=0;lsSet('ecl_mem',0);break;
        case 'mr':ins(fmt(S.mem,DEC()).replace(/^-/,'−'));break;
        case 'ms':S.mem=cur();lsSet('ecl_mem',S.mem);break;
        case 'm+':S.mem=parseFloat((S.mem+cur()).toPrecision(12));lsSet('ecl_mem',S.mem);break;
        case 'm-':S.mem=parseFloat((S.mem-cur()).toPrecision(12));lsSet('ecl_mem',S.mem);break;
        case '=':{const v=live();if(v!==null){pushHist(inp.value,v);S.ans=v;lsSet('ecl_ans',v);S.just=true;resEl.classList.remove('dim');}degPaint();return;}
        default:ins(k);
      }
      degPaint();live();
      if(!('ontouchstart' in window))try{inp.focus();}catch(_){}
    }

    /* hệ Mỹ? — theo cài đặt "Đơn vị đo" của khung 3D (ifc_u_*), nếu chưa chỉnh thì theo nút đơn vị của CAD (cad_unit); cùng nguồn gốc nên đọc được từ localStorage */
    function usSys(){
      try{const US=/^(in|ft|ftin)$/,l=localStorage.getItem('ifc_u_len')||'auto',c=localStorage.getItem('cad_unit')||'auto',m=localStorage.getItem('ifc_u_mass')||'kg';
        return US.test(l)||(l==='auto'&&US.test(c))||m==='lb';}catch(_){return false;}
    }
    function numOf(s){s=String(s||'').trim();if(!s)return NaN;try{return evaluate(s,{deg:S.deg});}catch(_){return NaN;}}
    function buildGeo(){
      inp=null;const sh=SHAPES.find(s=>s.id===S.shape)||SHAPES[0];
      body.innerHTML='<select class="eclSel" id="eclShape"></select><div class="eclRow"><label></label><select id="eclLenU"><option>mm</option><option>cm</option><option>m</option></select></div><div id="eclFields"></div><div class="eclOut"><small></small><div id="eclGeoOut"></div></div>';
      const sel=body.querySelector('#eclShape');SHAPES.forEach(s=>{const o=el('option',{value:s.id});o.textContent=tr(s.name);sel.appendChild(o);});sel.value=sh.id;
      body.querySelector('.eclRow label').textContent=tr('Đơn vị kích thước');const lu=body.querySelector('#eclLenU');lu.value=S.lenU;
      body.querySelector('.eclOut small').textContent=sh.fx;
      const box=body.querySelector('#eclFields'),vals=lsGet('ecl_geo_'+sh.id,{});
      sh.f.forEach(f=>{const r=el('div',{class:'eclRow'});r.innerHTML='<label></label><input type="text" inputmode="decimal" autocomplete="off">';r.firstChild.textContent=tr(f[1]);const i=r.lastChild;i.dataset.k=f[0];i.value=vals[f[0]]||'';i.addEventListener('input',run);box.appendChild(r);});
      sel.onchange=()=>{S.shape=sel.value;lsSet('ecl_shape',S.shape);buildGeo();};
      lu.onchange=()=>{S.lenU=lu.value;lsSet('ecl_lenu',S.lenU);run();};
      function run(){
        const v={},raw={};let okAll=true;box.querySelectorAll('input').forEach(i=>{raw[i.dataset.k]=i.value;const n=numOf(i.value);if(!(n>0))okAll=false;v[i.dataset.k]=n;});
        lsSet('ecl_geo_'+sh.id,raw);const out=body.querySelector('#eclGeoOut');out.innerHTML='';
        if(!okAll){const d=el('div');d.textContent=tr('Nhập đủ các kích thước (số dương)');d.style.color='#5d7299';out.appendChild(d);return;}
        let res;try{res=shapeResult(sh,v,S.lenU);}catch(_){const d=el('div');d.textContent=tr('Kích thước không hợp lệ');d.style.color='#d92d20';out.appendChild(d);return;}
        res.forEach(r=>{const d=el('div');d.innerHTML='<span></span><b></b>';d.firstChild.textContent=tr(r.label);
          d.lastChild.textContent=fmt(parseFloat(r.value.toPrecision(8)),DEC())+' '+r.unit+(r.alt?'  ('+fmt(parseFloat(r.alt.value.toPrecision(8)),DEC())+' '+r.alt.unit+')':'');out.appendChild(d);});
      }
      run();
    }
    function buildUnit(){
      inp=null;
      body.innerHTML='<select class="eclSel" id="eclGrp"></select><div class="eclRow"><select id="eclUF" style="flex:1"></select><button type="button" id="eclSwap" style="flex:0 0 44px;height:38px;text-align:center;border:1px solid #c6d6f2;border-radius:10px;background:#fff;color:#1d6fe8;font:700 18px/36px system-ui,sans-serif">⇄</button><select id="eclUT" style="flex:1"></select></div><div class="eclDisp"><input type="text" inputmode="decimal" autocomplete="off" id="eclUV"><div class="eclRes dim"></div></div><div class="eclNote" id="eclUHint"></div>';
      const g=body.querySelector('#eclGrp'),uf=body.querySelector('#eclUF'),ut=body.querySelector('#eclUT'),uv=body.querySelector('#eclUV'),out=body.querySelector('.eclRes');
      Object.keys(UNITS).forEach(k=>{const o=el('option',{value:k});o.textContent=tr(UNITS[k].name);g.appendChild(o);});g.value=UNITS[S.grp]?S.grp:'len';
      uv.placeholder=tr('Nhập giá trị');uv.value=lsGet('ecl_uv','');
      function fill(){
        const us=Object.keys(UNITS[g.value].u);[uf,ut].forEach(s=>{s.innerHTML='';us.forEach(u=>{const o=el('option',{value:u});o.textContent=tr(u);s.appendChild(o);});   /* tên đơn vị hiển thị qua bộ dịch, khoá chuyển đổi giữ nguyên */});
        const sv=lsGet('ecl_u_'+g.value,null);uf.value=sv&&us.includes(sv[0])?sv[0]:us[0];ut.value=sv&&us.includes(sv[1])?sv[1]:us[Math.min(2,us.length-1)];
        /* chưa chọn lần nào: theo hệ đơn vị của mục "Đơn vị đo" (3D) / nút đơn vị (CAD) — hệ Mỹ thì ft-in → mm, lb → kg */
        if(!sv&&usSys()){if(g.value==='len'){uf.value='ft-in';ut.value='mm';}else if(g.value==='mass'){uf.value='lb';ut.value='kg';}}
      }
      function hint(){
        const h=body.querySelector('#eclUHint');h.innerHTML='';
        if(g.value!=='len'&&g.value!=='mass')return;
        const a=el('div');a.textContent=tr(usSys()?'Hệ đơn vị: Mỹ · theo mục "Đơn vị đo" của app':'Hệ đơn vị: Mét · theo mục "Đơn vị đo" của app');h.appendChild(a);
        if(g.value==='len'&&(uf.value==='ft-in'||ut.value==='ft-in')){const b=el('div');b.textContent=tr('Gợi ý: ô nhập hiểu cả kiểu feet-inch như 18\'-6 9/16"');h.appendChild(b);}
      }
      function run(){
        lsSet('ecl_u_'+g.value,[uf.value,ut.value]);lsSet('ecl_uv',uv.value);hint();
        uv.setAttribute('inputmode',g.value==='len'&&uf.value==='ft-in'?'text':'decimal');
        if(g.value==='len'&&(uf.value==='ft-in'||ut.value==='ft-in')){   /* feet-inch: 18'-6 9/16" ↔ mét */
          let m;
          if(uf.value==='ft-in'){m=parseFtIn(uv.value);if(m===null){out.textContent=uv.value.trim()?'…':'';out.classList.add('dim');return;}}
          else{const q=numOf(uv.value);if(isNaN(q)){out.textContent='';out.classList.add('dim');return;}m=q*UNITS.len.u[uf.value];}
          out.textContent='= '+(ut.value==='ft-in'?fmtFtIn(m):fmt(parseFloat((m/UNITS.len.u[ut.value]).toPrecision(10)),DEC())+' '+tr(ut.value));out.classList.remove('dim');return;
        }
        const n=numOf(uv.value);
        if(isNaN(n)){out.textContent='';out.classList.add('dim');return;}
        let r;try{r=convert(g.value,n,uf.value,ut.value);}catch(_){out.textContent='…';return;}
        out.textContent='= '+fmt(parseFloat(r.toPrecision(10)),DEC())+' '+tr(ut.value);out.classList.remove('dim');
      }
      g.onchange=()=>{S.grp=g.value;lsSet('ecl_grp',S.grp);fill();run();};uf.onchange=ut.onchange=run;uv.addEventListener('input',run);
      body.querySelector('#eclSwap').onclick=()=>{const a=uf.value;uf.value=ut.value;ut.value=a;run();};
      fill();run();
    }
    function buildHist(){
      inp=null;body.innerHTML='<div class="eclHist"></div>';const box=body.firstChild;
      if(!S.hist.length){const n=el('div',{class:'eclNote'});n.textContent=tr('Chưa có phép tính nào. Bấm "=" để lưu vào lịch sử.');box.appendChild(n);return;}
      S.hist.forEach(h=>{const b=el('button',{type:'button'});b.innerHTML='<span></span><b></b>';b.firstChild.textContent=h.e;b.lastChild.textContent='= '+h.r;
        b.onclick=()=>{setMode('basic');inp.value=h.e;try{inp.setSelectionRange(h.e.length,h.e.length);}catch(_){}live();};box.appendChild(b);});
      const c=el('button',{type:'button',class:'eclLink'});c.textContent='🗑 '+tr('Xoá lịch sử');c.onclick=()=>{S.hist=[];lsSet('ecl_hist',[]);buildHist();};body.appendChild(c);
    }

    /* --- nút Back của Android: đóng vòng chọn / bảng máy tính trước --- */
    function notifyBack(){try{window.easyNotifyBackState&&window.easyNotifyBackState();}catch(_){}}
    const prevBack=window.easyHandleBack,prevNeed=window.easyBackInterceptNeeded;
    window.easyHandleBack=function(){if(S.ring){hideRing();return true;}if(S.open){closePanel();return true;}return prevBack?prevBack.apply(this,arguments):false;};
    window.easyBackInterceptNeeded=function(){if(S.ring||S.open)return true;return prevNeed?prevNeed.apply(this,arguments):false;};
    window.addEventListener('resize',()=>{if(!S.ring)fabHome();fitPanel();});
    try{if(typeof I18N==='object'&&I18N)Object.assign(I18N,{
      'Máy tính':{en:'Calculator',id:'Kalkulator',ko:'계산기',ja:'電卓',fil:'Calculator',hi:'कैलकुलेटर','zh-CN':'计算器'},
      'Cơ bản':{en:'Standard',id:'Dasar',ko:'기본',ja:'標準',fil:'Basic',hi:'सामान्य','zh-CN':'标准'},
      'Khoa học':{en:'Scientific',id:'Ilmiah',ko:'공학용',ja:'関数',fil:'Scientific',hi:'वैज्ञानिक','zh-CN':'科学'},
      'Hình học':{en:'Geometry',id:'Geometri',ko:'도형',ja:'図形',fil:'Geometry',hi:'ज्यामिति','zh-CN':'几何'},
      'Đổi đơn vị':{en:'Units',id:'Satuan',ko:'단위 변환',ja:'単位変換',fil:'Units',hi:'इकाई','zh-CN':'单位换算'},
      'Lịch sử':{en:'History',id:'Riwayat',ko:'기록',ja:'履歴',fil:'History',hi:'इतिहास','zh-CN':'历史'},
      'Nhập công thức':{en:'Enter an expression'},'Nhập giá trị':{en:'Enter a value'},'Đơn vị kích thước':{en:'Dimension unit'},
      'Nhập đủ các kích thước (số dương)':{en:'Enter all dimensions (positive numbers)'},'Kích thước không hợp lệ':{en:'Invalid dimensions'},
      'Chưa có phép tính nào. Bấm "=" để lưu vào lịch sử.':{en:'No calculations yet. Press "=" to save one.'},'Xoá lịch sử':{en:'Clear history'},
      'Chiều dài':{en:'Length'},'Diện tích':{en:'Area'},'Thể tích':{en:'Volume'},'Khối lượng':{en:'Mass'},'Lực':{en:'Force'},'Áp suất / ứng suất':{en:'Pressure / stress'},'Mô-men':{en:'Torque'},'Góc':{en:'Angle'},'Nhiệt độ':{en:'Temperature'},'Tốc độ':{en:'Speed'},
      'Hình chữ nhật':{en:'Rectangle'},'Hình tròn':{en:'Circle'},'Tam giác (đáy, cao)':{en:'Triangle (base, height)'},'Tam giác (3 cạnh)':{en:'Triangle (3 sides)'},'Hình thang':{en:'Trapezoid'},'Hình hộp':{en:'Box'},'Hình trụ':{en:'Cylinder'},'Hình cầu':{en:'Sphere'},
      'Khối lượng thép tấm':{en:'Steel plate weight'},'Khối lượng thép tròn đặc':{en:'Steel round bar weight'},'Khối lượng thép ống':{en:'Steel pipe weight'},
      'Chiều dài (L)':{en:'Length (L)'},'Chiều rộng (W)':{en:'Width (W)'},'Đường kính (D)':{en:'Diameter (D)'},'Đáy (b)':{en:'Base (b)'},'Chiều cao (h)':{en:'Height (h)'},'Cạnh a':{en:'Side a'},'Cạnh b':{en:'Side b'},'Cạnh c':{en:'Side c'},
      'Đáy lớn (a)':{en:'Long base (a)'},'Đáy nhỏ (b)':{en:'Short base (b)'},'Dài (L)':{en:'Length (L)'},'Rộng (W)':{en:'Width (W)'},'Cao (H)':{en:'Height (H)'},'Chiều cao (H)':{en:'Height (H)'},'Dày (t)':{en:'Thickness (t)'},'Đường kính ngoài (D)':{en:'Outer diameter (D)'},
      'Chu vi':{en:'Perimeter'},'Đường chéo':{en:'Diagonal'},'Diện tích bề mặt':{en:'Surface area'},'Diện tích xung quanh':{en:'Lateral area'},'Diện tích 1 mặt':{en:'Area of one face'}
    });}catch(_){}
    fabHome();
    /* v3.25: ẩn nút + vòng chọn + bảng máy tính ở màn Scan tài liệu, camera Scan và Chụp ảnh hiện trường (camera / xem lại / cài đặt).
       CSS :has() ẩn ngay lập tức (WebView mới); vòng kiểm 0,3 giây dùng cho WebView cũ và để đóng bảng / vòng chọn đang mở. */
    const HIDE_ON='#scanPanel.open,#scCam.open,#ecCam.open,#ecRev.open,#ecSet.open,#notesPanel.open';
    { const st=document.createElement('style');
      st.textContent='html.eclHideHere #eclFab,html.eclHideHere #eclPanel,html.eclHideHere #eclRing{display:none!important}'+
        '@supports selector(:has(a)){body:has(#scanPanel.open,#scCam.open,#ecCam.open,#ecRev.open,#ecSet.open,#notesPanel.open) :is(#eclFab,#eclPanel,#eclRing){display:none!important}}';
      document.head.appendChild(st); }
    function syncHide(){
      const on=!!document.querySelector(HIDE_ON);document.documentElement.classList.toggle('eclHideHere',on);
      if(on){if(S.open)closePanel();if(S.ring)hideRing();}
    }
    setInterval(syncHide,300);document.addEventListener('click',()=>setTimeout(syncHide,0),true);syncHide();
    G.easyCalcUi={open:openPanel,close:closePanel,key,press:(k)=>{const b=body.querySelector('[data-k="'+k+'"]');if(b)press(b);},state:()=>S,showRing,hideRing};
  })(typeof window!=='undefined'?window:globalThis);