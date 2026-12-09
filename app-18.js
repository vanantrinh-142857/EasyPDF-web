
  /* ================= HẾT v3.26 MODULE i18n ================= */
  /* <<<<< HẾT MODULE 3.26 <<<<< */
  /* >>>>> MODULE 3.27 (sinh từ modules-3.27/, đừng sửa tay ở đây) >>>>> */
  /* ================= v3.27 MODULE ink — tách chữ ký / con dấu kiểu máy scan =================
     Thay cho removePaperInk cũ (giữ màu ảnh chụp → mực nhạt, nét mảnh bán trong suốt → mờ khi đặt lên PDF trắng).
     1) Ước lượng màu giấy TỪNG VÙNG (lưới khối, lấy phần sáng nhất) → khử bóng/ánh sáng lệch.
     2) Độ phủ mực = độ tối so với giấy / độ tối lõi nét (bách phân vị 85) → lõi nét đặc 100 %.
     3) Màu mực = phản xạ tách khỏi giấy rồi tăng độ đậm (mũ 1,5) → xanh ra xanh mực, đỏ ra đỏ dấu, đen ra đen.
     Chỉ tính toán, dùng chung cho Chỉnh ảnh (✍️ Chữ ký) và ảnh chèn trong PDF. */
  (function(G){
    const clamp=(v,a,b)=>v<a?a:(v>b?b:v);
    const yieldUi=()=>new Promise(r=>setTimeout(r,0));
    async function paperMap(d,W,H){
      const B=Math.max(24,Math.round(Math.max(W,H)/28)),GX=Math.ceil(W/B),GY=Math.ceil(H/B);
      const gr=new Float32Array(GX*GY*3),hist=new Uint32Array(256);
      for(let gy=0;gy<GY;gy++){for(let gx=0;gx<GX;gx++){
        hist.fill(0);let n=0;const x0=gx*B,y0=gy*B,x1=Math.min(W,x0+B),y1=Math.min(H,y0+B);
        for(let y=y0;y<y1;y+=2)for(let x=x0;x<x1;x+=2){const q=(y*W+x)*4;hist[(d[q]*77+d[q+1]*150+d[q+2]*29)>>8]++;n++;}
        let acc=0,thr=255;for(let v=255;v>=0;v--){acc+=hist[v];if(acc>=n*0.25){thr=v;break;}}   /* 25 % điểm sáng nhất = giấy */
        let r=0,g=0,b=0,c=0;
        for(let y=y0;y<y1;y+=2)for(let x=x0;x<x1;x+=2){const q=(y*W+x)*4;if(((d[q]*77+d[q+1]*150+d[q+2]*29)>>8)>=thr){r+=d[q];g+=d[q+1];b+=d[q+2];c++;}}
        const k=(gy*GX+gx)*3;gr[k]=r/c;gr[k+1]=g/c;gr[k+2]=b/c;}
        if((gy&7)===0)await yieldUi();}
      /* khối bị mực phủ kín (dấu đặc) tối hơn hẳn láng giềng → lấy lớn nhất 3×3 cho phần sáng */
      const sm=new Float32Array(gr.length);
      for(let gy=0;gy<GY;gy++)for(let gx=0;gx<GX;gx++){
        const L=[];for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const x=gx+i,y=gy+j;if(x<0||y<0||x>=GX||y>=GY)continue;const k=(y*GX+x)*3;L.push([gr[k]+gr[k+1]+gr[k+2],k]);}
        L.sort((a,b)=>b[0]-a[0]);const top=L.slice(0,Math.max(1,Math.ceil(L.length/3)));
        const o=(gy*GX+gx)*3;for(let c=0;c<3;c++){let s=0;top.forEach(t=>{s+=gr[t[1]+c];});sm[o+c]=s/top.length;}}
      return {B,GX,GY,g:sm};
    }
    function paperAt(P,x,y,o){
      const fx=clamp((x+.5)/P.B-.5,0,P.GX-1),fy=clamp((y+.5)/P.B-.5,0,P.GY-1),x0=fx|0,y0=fy|0,x1=Math.min(P.GX-1,x0+1),y1=Math.min(P.GY-1,y0+1),tx=fx-x0,ty=fy-y0,g=P.g;
      for(let c=0;c<3;c++){const a=g[(y0*P.GX+x0)*3+c],b=g[(y0*P.GX+x1)*3+c],e=g[(y1*P.GX+x0)*3+c],f=g[(y1*P.GX+x1)*3+c];
        o[c]=Math.max(30,(a*(1-tx)+b*tx)*(1-ty)+(e*(1-tx)+f*tx)*ty);}
    }
    /* d: RGBA (sửa tại chỗ). opt.strong: bỏ thêm vệt mờ. Trả về {core, inkColor} để kiểm thử. */
    async function inkExtract(d,W,H,opt){
      opt=opt||{};const N=W*H,P=await paperMap(d,W,H),pc=[0,0,0];
      const D=new Float32Array(N),R=new Float32Array(N*3);
      for(let y=0;y<H;y++){for(let x=0;x<W;x++){const i=y*W+x,q=i*4;paperAt(P,x,y,pc);
        const r=Math.min(1,d[q]/pc[0]),g=Math.min(1,d[q+1]/pc[1]),b=Math.min(1,d[q+2]/pc[2]);
        R[i*3]=r;R[i*3+1]=g;R[i*3+2]=b;
        D[i]=Math.max(1-(.299*r+.587*g+.114*b),(1-Math.min(r,g,b))*.85);}   /* màu đỏ/xanh tươi: tính cả kênh tối nhất */
        if((y&63)===0)await yieldUi();}
      /* độ tối của lõi nét: bách phân vị 85 trong các điểm chắc chắn là mực */
      const hist=new Uint32Array(101);let n=0;
      for(let i=0;i<N;i++){const v=D[i];if(v>.12){hist[Math.min(100,Math.round(v*100))]++;n++;}}
      let core=.45;if(n>50){let acc=0;for(let v=0;v<=100;v++){acc+=hist[v];if(acc>=n*.85){core=v/100;break;}}}
      core=clamp(core,.18,.9);
      const t0=opt.strong?.2:.14,t1=.62;let cr=0,cg=0,cb=0,cn=0;
      for(let i=0;i<N;i++){const q=i*4,oa=d[q+3];if(!oa){continue;}
        const cov=clamp(D[i]/core,0,1);let t=clamp((cov-t0)/(t1-t0),0,1);t=t*t*(3-2*t);
        const a=Math.round(oa*t);d[q+3]=a;if(!a)continue;
        const k=Math.max(cov,.35);       /* tách màu mực khỏi giấy theo độ phủ */
        for(let c=0;c<3;c++){const rr=clamp(1-(1-R[i*3+c])/k,0,1);d[q+c]=Math.round(255*Math.pow(rr,1.5));}
        if(cov>.9){cr+=d[q];cg+=d[q+1];cb+=d[q+2];cn++;}}
      return {core,inkColor:cn?[cr/cn|0,cg/cn|0,cb/cn|0]:null};
    }
    G.easyInk={inkExtract,paperMap};
  })(window);
  /* ================= HẾT v3.27 MODULE ink ================= */
  /* ================= v3.27 MODULE fix — mở tệp ngay, máy tính chỉ ở màn hình chính, cắt ảnh, ảnh JPEG xoay =================
     Phụ thuộc: easyOpenIncoming, easyCalcUi (calc321), showNotice, T, I18N/I18N_HI/I18N_PT. Không sửa logic module khác. */
  (function(G){
    const $=id=>document.getElementById(id),H=document.documentElement;
    const tr=s=>{try{return T(s);}catch(_){return s;}};
    const LSg=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:v;}catch(_){return d;}};
    const LSs=(k,v)=>{try{localStorage.setItem(k,v);}catch(_){}};
    /* ---- chuỗi mới, 9 ngôn ngữ ---- */
    const Q=[
      ['Nút máy tính bỏ túi','Calculator button','Tombol kalkulator','계산기 버튼','電卓ボタン','计算器按钮','Button ng calculator','कैलकुलेटर बटन','Botão da calculadora'],
      ['Hiện máy tính ở mọi màn hình','Show calculator on every screen','Tampilkan kalkulator di semua layar','모든 화면에 계산기 표시','すべての画面に電卓を表示','在所有界面显示计算器','Ipakita ang calculator sa bawat screen','हर स्क्रीन पर कैलकुलेटर दिखाएँ','Mostrar a calculadora em todas as telas'],
      ['Ẩn','Hide','Sembunyikan','숨기기','隠す','隐藏','Itago','छिपाएँ','Ocultar'],
      ['Đã ẩn nút máy tính. Bật lại trong ⚙️ Cài đặt.','Calculator button hidden. Turn it back on in ⚙️ Settings.','Tombol kalkulator disembunyikan. Aktifkan lagi di ⚙️ Pengaturan.','계산기 버튼을 숨겼습니다. ⚙️ 설정에서 다시 켤 수 있습니다.','電卓ボタンを非表示にしました。⚙️ 設定で再表示できます。','已隐藏计算器按钮。可在 ⚙️ 设置中重新开启。','Nakatago na ang button ng calculator. Buksan ulit sa ⚙️ Settings.','कैलकुलेटर बटन छिपा दिया गया। ⚙️ सेटिंग्स में फिर से चालू करें।','Botão da calculadora oculto. Ative de novo em ⚙️ Configurações.'],
      ['Cắt ảnh','Crop image','Pangkas gambar','이미지 자르기','画像を切り抜く','裁剪图片','I-crop ang larawan','छवि क्रॉप करें','Recortar imagem'],
      ['✂\u00a0 Cắt ảnh','✂\u00a0 Crop image','✂\u00a0 Pangkas gambar','✂\u00a0 이미지 자르기','✂\u00a0 画像を切り抜く','✂\u00a0 裁剪图片','✂\u00a0 I-crop ang larawan','✂\u00a0 छवि क्रॉप करें','✂\u00a0 Recortar imagem'],
      ['Kéo các góc hoặc cạnh để chọn phần giữ lại.','Drag the corners or edges to choose the part to keep.','Seret sudut atau tepi untuk memilih bagian yang disimpan.','모서리나 가장자리를 끌어 남길 부분을 고르세요.','角や辺をドラッグして残す部分を選びます。','拖动角或边选择要保留的部分。','I-drag ang mga sulok o gilid para piliin ang itatabi.','रखने वाला भाग चुनने के लिए कोने या किनारे खींचें।','Arraste os cantos ou bordas para escolher a parte a manter.'],
      ['Huỷ','Cancel','Batal','취소','キャンセル','取消','Kanselahin','रद्द करें','Cancelar'],
      ['Đặt lại','Reset','Atur ulang','재설정','リセット','重置','I-reset','रीसेट','Redefinir'],
      ['Cắt','Crop','Pangkas','자르기','切り抜く','裁剪','I-crop','क्रॉप','Recortar'],
      ['Đang mở tệp…','Opening file…','Membuka berkas…','파일 여는 중…','ファイルを開いています…','正在打开文件…','Binubuksan ang file…','फ़ाइल खुल रही है…','Abrindo arquivo…']
    ];
    const QL=['en','id','ko','ja','zh-CN','fil','hi','pt'];
    try{Q.forEach(r=>{const o={};QL.forEach((l,i)=>{o[l]=r[i+1];});I18N[r[0]]=Object.assign(I18N[r[0]]||{},o);if(typeof I18N_HI!=='undefined')I18N_HI[r[0]]=r[7];if(typeof I18N_PT!=='undefined')I18N_PT[r[0]]=r[8];});}catch(_){}

    const css=document.createElement('style');
    css.textContent=
      'html.eclOff #eclFab,html.eclOff #eclRing,html.eclOff #eclPanel{display:none!important}'+
      '#eclRing .eclOffBtn{left:182px;top:182px;width:58px!important;height:46px!important;margin:-23px 0 0 -29px!important;background:#fde8e8!important;color:#b3261e!important;border:1px solid #f3b4b4!important}'+
      '.vpage.epImgSel,.vpage.epImgSel *{touch-action:none!important}'+
      '#epCrop{position:fixed;inset:0;z-index:2147483640;background:#0f1724;display:flex;flex-direction:column;touch-action:none;user-select:none;-webkit-user-select:none}'+
      '#epCrop .epcBar{display:flex;align-items:center;gap:8px;padding:10px;padding-top:calc(10px + env(safe-area-inset-top,0px));color:#fff;font:600 14px system-ui,sans-serif}'+
      '#epCrop .epcBar span{flex:1;font-weight:500;font-size:13px;color:#c9d6ea}'+
      '#epCrop .epcBar button{border:0;border-radius:10px;padding:9px 14px;font:700 14px system-ui,sans-serif;background:#2b3a52;color:#fff}'+
      '#epCrop .epcBar button.pri{background:#e53935}'+
      '#epCrop .epcSt{position:relative;flex:1;overflow:hidden;margin:8px}'+
      '#epCrop canvas{position:absolute;left:0;top:0;max-width:none!important;max-height:none!important}'+
      '#epCrop .epcBx{position:absolute;box-shadow:0 0 0 9999px rgba(0,0,0,.58);outline:2px solid #fff}'+
      '#epCrop .epcBx i{position:absolute;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;background:#fff;border:3px solid #e53935;box-sizing:border-box}'+
      '#epCrop .epcBx::before,#epCrop .epcBx::after{content:"";position:absolute;inset:33.3% 0;border-top:1px solid rgba(255,255,255,.45);border-bottom:1px solid rgba(255,255,255,.45);pointer-events:none}'+
      '#epCrop .epcBx::after{inset:0 33.3%;border:0;border-left:1px solid rgba(255,255,255,.45);border-right:1px solid rgba(255,255,255,.45)}';
    document.head.appendChild(css);

    /* ================= 1) Mở tệp ngay khi khởi động (không hiện màn hình chính) =================
       Đầu trang (<head>) đã hỏi AndroidSaver.pendingOpen() và che màn hình bằng lớp epBoot. */
    function bootDone(){H.classList.remove('epBoot','epOpening');}
    G.easyBootDone=bootDone;
    const sameKey=d=>{try{d=typeof d==='string'?JSON.parse(d):d;}catch(_){return '';}return d?String(d.name||'')+'|'+(+d.size||0):'';};
    let lastKey='',lastAt=0;
    const rawOpen=G.easyOpenIncoming;
    if(typeof rawOpen==='function'){
      /* cùng một tệp (tên + cỡ) đến lần 2 trong 5 s (pendingOpen lúc khởi động + Android đẩy lại sau khi tải trang) → bỏ qua đúng một lần */
      G.easyOpenIncoming=function(d){const k=sameKey(d),now=Date.now();if(k&&k===lastKey&&now-lastAt<5000){lastKey='';return Promise.resolve(false);}lastKey=k;lastAt=now;return rawOpen.apply(this,arguments);};   /* v3.33: chỉ chặn MỘT lần đẩy lại trong 5 s sau khi mở (không chặn các lần mở hợp lệ sau đó) */
    }
    const bootP=G.__epBootOpen;G.__epBootOpen=null;
    if(bootP&&typeof rawOpen==='function'){
      lastKey=sameKey(bootP);lastAt=Date.now();          /* Android đẩy lại cùng tệp sau khi tải trang → bỏ qua */
      const t0=Date.now(),fin=()=>setTimeout(bootDone,250);
      const shown=()=>{const b=document.body.classList,dz=$('dropzone'),pm=$('photoModal');
        return b.contains('hasdoc')||b.contains('officeon')||(pm&&pm.style.display==='flex')||(dz&&getComputedStyle(dz).display==='none');};
      const poll=setInterval(()=>{if(!H.classList.contains('epBoot')){clearInterval(poll);return;}if(shown()||Date.now()-t0>25000){clearInterval(poll);fin();}},200);
      if(!G.__easyIncomingConsumed){try{Promise.resolve(rawOpen(bootP)).then(fin,fin);}catch(_){bootDone();}}
    }else requestAnimationFrame(()=>requestAnimationFrame(bootDone));

    /* ================= 2) Máy tính bỏ túi: mặc định chỉ ở màn hình chính ================= */
    const VK='ecl_vis';            /* 'home' (mặc định) · 'all' · 'off' */
    const vis=()=>{const v=LSg(VK,'home');return v==='all'||v==='off'?v:'home';};
    function onHome(){
      if(H.classList.contains('epBoot'))return false;
      const dz=$('dropzone');if(!dz||dz.offsetParent===null||getComputedStyle(dz).display==='none')return false;
      const b=document.body.classList;if(b.contains('hasdoc')||b.contains('officeon'))return false;
      let seen=0;
      for(const [fx,fy] of [[.5,.3],[.5,.55],[.2,.45],[.8,.7]]){
        const e=document.elementFromPoint(innerWidth*fx,innerHeight*fy);if(!e)continue;
        if(e.closest('#eclPanel,#eclRing,#eclFab,#topNotice'))continue;
        if(!(dz.contains(e)||e.closest('[id^="hm4"],[class*="hm4"]')))return false;seen++;
      }
      return seen>0;
    }
    function syncCalc(){
      const v=vis(),show=v==='all'||(v==='home'&&onHome());
      const was=!H.classList.contains('eclOff');H.classList.toggle('eclOff',!show);
      if(!show&&was&&G.easyCalcUi){try{const s=easyCalcUi.state();if(s.open)easyCalcUi.close();if(s.ring)easyCalcUi.hideRing();}catch(_){}}
    }
    G.easyCalcVis={get:vis,set:v=>{LSs(VK,v);syncCalc();},sync:syncCalc,onHome};
    setInterval(syncCalc,400);document.addEventListener('click',()=>setTimeout(syncCalc,60),true);syncCalc();
    /* nút "Ẩn" trên vòng chọn */
    const ring=$('eclRing');
    if(ring)try{new MutationObserver(()=>{
      if(!ring.classList.contains('show')||ring.querySelector('.eclOffBtn'))return;
      const b=document.createElement('button');b.type='button';b.className='eclOffBtn';b.innerHTML='<b>✕</b><span></span>';b.lastChild.textContent=tr('Ẩn');
      b.onclick=e=>{e.stopPropagation();
        try{const st=G.easyCalcUi&&easyCalcUi.state();if(st&&Date.now()-(st.ringAt||0)<450)return;}catch(_){}   /* vòng chọn bung ra ngay dưới ngón tay (nút nổi ở góc dưới phải) → bỏ qua chính cú chạm mở vòng, kẻo tự bấm "Ẩn" */
        G.easyCalcVis.set('off');try{easyCalcUi.hideRing();}catch(_){}
        try{showNotice(tr('Đã ẩn nút máy tính. Bật lại trong ⚙️ Cài đặt.'),4200);}catch(_){}};
      ring.appendChild(b);
    }).observe(ring,{attributes:true,attributeFilter:['class']});}catch(_){}
    /* hai dòng trong ⚙️ Cài đặt của màn hình chính */
    function calcRows(sh){
      const tour=sh.querySelector('[data-set="tour"]');if(!tour||sh.querySelector('[data-ecl]'))return;
      const mk=(k,ic)=>{const r=document.createElement('button');r.type='button';r.className='row';r.dataset.ecl=k;r.innerHTML='<span class="ic">'+ic+'</span><span class="tx"></span><b></b>';return r;};
      const r1=mk('on','🧮'),r2=mk('all','🖥️');
      const paint=()=>{const v=vis();r1.children[1].textContent=tr('Nút máy tính bỏ túi');r1.children[2].textContent=tr(v==='off'?'Tắt':'Bật');
        r2.children[1].textContent=tr('Hiện máy tính ở mọi màn hình');r2.children[2].textContent=v==='all'?'☑':'☐';r2.style.opacity=v==='off'?'.45':'';};
      r1.onclick=e=>{e.stopPropagation();G.easyCalcVis.set(vis()==='off'?'home':'off');paint();};
      r2.onclick=e=>{e.stopPropagation();const v=vis();if(v==='off')return;G.easyCalcVis.set(v==='all'?'home':'all');paint();};
      tour.insertAdjacentElement('afterend',r2);tour.insertAdjacentElement('afterend',r1);paint();
    }
    try{new MutationObserver(()=>{const sh=$('hm4Sheet');if(sh)calcRows(sh);}).observe(document.body,{childList:true,subtree:true});}catch(_){}

    /* ================= 3) Cắt ảnh đã chèn vào PDF (cả mã QR) ================= */
    function cropUi(el){
      return new Promise(res=>{
        const NW=el.naturalWidth||el.width,NH=el.naturalHeight||el.height;if(!NW||!NH){res(null);return;}
        const m=document.createElement('div');m.id='epCrop';
        m.innerHTML='<div class="epcBar"><button type="button" data-k="x"></button><span></span><button type="button" data-k="r"></button><button type="button" class="pri" data-k="ok"></button></div><div class="epcSt"><canvas></canvas><div class="epcBx">'+['nw','n','ne','e','se','s','sw','w'].map(h=>'<i data-h="'+h+'"></i>').join('')+'</div></div>';
        const bs=m.querySelectorAll('.epcBar button');bs[0].textContent=tr('Huỷ');bs[1].textContent=tr('Đặt lại');bs[2].textContent=tr('Cắt');m.querySelector('.epcBar span').textContent=tr('Kéo các góc hoặc cạnh để chọn phần giữ lại.');
        (document.fullscreenElement||document.body).appendChild(m);   /* Chỉnh ảnh chạy toàn màn hình: lớp nằm ngoài phần tử toàn màn hình sẽ không hiện */
        const st=m.querySelector('.epcSt'),cv=m.querySelector('canvas'),bx=m.querySelector('.epcBx');
        let k=1,ox=0,oy=0,B={x:0,y:0,w:NW,h:NH};
        function layout(){const W=st.clientWidth,Hh=st.clientHeight;k=Math.min((W-44)/NW,(Hh-44)/NH);const dw=NW*k,dh=NH*k;   /* chừa lề 22 px để ô tròn ở mép vẫn nắm được */ox=(W-dw)/2;oy=(Hh-dh)/2;
          const dpr=Math.min(2,G.devicePixelRatio||1);cv.width=Math.round(dw*dpr);cv.height=Math.round(dh*dpr);cv.style.width=dw+'px';cv.style.height=dh+'px';cv.style.left=ox+'px';cv.style.top=oy+'px';
          const c=cv.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,cv.width,cv.height);c.drawImage(el,0,0,cv.width,cv.height);paint();}
        function paint(){bx.style.left=(ox+B.x*k)+'px';bx.style.top=(oy+B.y*k)+'px';bx.style.width=(B.w*k)+'px';bx.style.height=(B.h*k)+'px';
          const P={nw:[0,0],n:[.5,0],ne:[1,0],e:[1,.5],se:[1,1],s:[.5,1],sw:[0,1],w:[0,.5]};bx.querySelectorAll('i').forEach(i=>{const p=P[i.dataset.h];i.style.left=(p[0]*100)+'%';i.style.top=(p[1]*100)+'%';});}
        let d=null;const MIN=Math.max(8,Math.min(NW,NH)*.03);
        st.addEventListener('pointerdown',e=>{const h=e.target.dataset&&e.target.dataset.h;const r=st.getBoundingClientRect(),px=(e.clientX-r.left-ox)/k,py=(e.clientY-r.top-oy)/k;
          const inBox=px>=B.x&&px<=B.x+B.w&&py>=B.y&&py<=B.y+B.h;if(!h&&!inBox)return;d={h:h||'move',px,py,b:{...B}};try{st.setPointerCapture(e.pointerId);}catch(_){}e.preventDefault();});
        st.addEventListener('pointermove',e=>{if(!d)return;const r=st.getBoundingClientRect(),px=(e.clientX-r.left-ox)/k,py=(e.clientY-r.top-oy)/k,dx=px-d.px,dy=py-d.py,b=d.b;
          let x1=b.x,y1=b.y,x2=b.x+b.w,y2=b.y+b.h;
          if(d.h==='move'){const nx=Math.max(0,Math.min(NW-b.w,b.x+dx)),ny=Math.max(0,Math.min(NH-b.h,b.y+dy));B={x:nx,y:ny,w:b.w,h:b.h};paint();return;}
          if(d.h.includes('w'))x1=Math.max(0,Math.min(x2-MIN,b.x+dx));if(d.h.includes('e'))x2=Math.min(NW,Math.max(x1+MIN,b.x+b.w+dx));
          if(d.h.includes('n'))y1=Math.max(0,Math.min(y2-MIN,b.y+dy));if(d.h.includes('s'))y2=Math.min(NH,Math.max(y1+MIN,b.y+b.h+dy));
          B={x:x1,y:y1,w:x2-x1,h:y2-y1};paint();});
        const up=()=>{d=null;};st.addEventListener('pointerup',up);st.addEventListener('pointercancel',up);
        const done=v=>{G.removeEventListener('resize',layout);m.remove();res(v);};
        m.querySelector('.epcBar').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const kk=b.dataset.k;
          if(kk==='x')done(null);else if(kk==='r'){B={x:0,y:0,w:NW,h:NH};paint();}
          else done({x:Math.round(B.x),y:Math.round(B.y),w:Math.max(1,Math.round(B.w)),h:Math.max(1,Math.round(B.h)),NW,NH});});
        G.addEventListener('resize',layout);requestAnimationFrame(layout);
        G.__epCropBack=()=>done(null);
      });
    }
    G.easyCropAnn=async function(a,snap,commit){
      if(!a||!a.el)return false;
      const r=await cropUi(a.el);G.__epCropBack=null;if(!r||(r.x===0&&r.y===0&&r.w===r.NW&&r.h===r.NH))return false;
      const c=document.createElement('canvas');c.width=r.w;c.height=r.h;const x=c.getContext('2d');
      const png=!!a._bgCut||/^data:image\/png/i.test(a.durl||'');
      if(!png){x.fillStyle='#fff';x.fillRect(0,0,r.w,r.h);}
      x.drawImage(a.el,r.x,r.y,r.w,r.h,0,0,r.w,r.h);
      const durl=png?c.toDataURL('image/png'):c.toDataURL('image/jpeg',.92);c.width=c.height=1;
      const el=new Image();await new Promise((ok,no)=>{el.onload=ok;el.onerror=no;el.src=durl;});
      const before=snap();
      const nw=a.w*r.w/r.NW,nh=a.h*r.h/r.NH;
      if(!a.rot){a.x+=a.w*r.x/r.NW;a.y+=a.h*r.y/r.NH;}else{const cx=a.x+a.w/2,cy=a.y+a.h/2;a.x=cx-nw/2;a.y=cy-nh/2;}
      a.w=nw;a.h=nh;a.el=el;a.durl=durl;a._srcFile=null;
      delete a._orig;delete a._origKey;delete a._origAssetSig;delete a._durlKey;
      commit(before);return true;
    };
    /* ---- Cắt "ảnh con" trong Chỉnh ảnh (lớp ảnh chèn lên ảnh chính) ---- */
    const alphaOf=el=>{try{const c=document.createElement('canvas');c.width=c.height=48;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(el,0,0,48,48);const d=x.getImageData(0,0,48,48).data;for(let i=3;i<d.length;i+=4)if(d[i]<250)return true;}catch(_){return true;}return false;};
    const loadUrl=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u;});
    G.easyCropLayer=async function(){
      const a=(typeof peCurrentLayer==='function')?peCurrentLayer():null;
      if(!a||!a.img){alert(tr('Hãy chọn một ảnh con trước.'));return false;}
      const r=await cropUi(a.img);G.__epCropBack=null;
      if(!r||(r.x===0&&r.y===0&&r.w===r.NW&&r.h===r.NH))return false;
      const f={x0:r.x/r.NW,y0:r.y/r.NH,x1:(r.x+r.w)/r.NW,y1:(r.y+r.h)/r.NH};
      const bake=(src,asPng)=>{const W=src.naturalWidth||src.width,H=src.naturalHeight||src.height,sx=Math.round(f.x0*W),sy=Math.round(f.y0*H),sw=Math.max(1,Math.round((f.x1-f.x0)*W)),sh=Math.max(1,Math.round((f.y1-f.y0)*H));
        const c=document.createElement('canvas');c.width=sw;c.height=sh;const x=c.getContext('2d');if(!asPng){x.fillStyle='#fff';x.fillRect(0,0,sw,sh);}x.drawImage(src,sx,sy,sw,sh,0,0,sw,sh);
        const u=asPng?c.toDataURL('image/png'):c.toDataURL('image/jpeg',.92);c.width=c.height=1;return u;};
      try{
        const png=!!a._processed||alphaOf(a.img),durl=bake(a.img,png),el=await loadUrl(durl);
        let orig=null;if(a._orig){const oi=await loadUrl(a._orig);orig=bake(oi,/^data:image\/png/i.test(a._orig));}
        /* giữ nguyên vị trí phần còn lại: tâm vùng cắt (toạ độ cục bộ) xoay quanh tâm cũ theo góc xoay của ảnh con */
        const cx=a.x+a.w/2,cy=a.y+a.h/2,dx=a.x+a.w*(f.x0+f.x1)/2-cx,dy=a.y+a.h*(f.y0+f.y1)/2-cy,rad=(a.rot||0)*Math.PI/180;
        const pcx=cx+dx*Math.cos(rad)-dy*Math.sin(rad),pcy=cy+dx*Math.sin(rad)+dy*Math.cos(rad);
        a.w*=(f.x1-f.x0);a.h*=(f.y1-f.y0);a.x=pcx-a.w/2;a.y=pcy-a.h/2;
        a.img=el;if(orig)a._orig=orig;if(a._processed)a._processed=durl;a._srcFile=null;
        peRender();const m=pe$('peMsg');if(m)m.textContent=tr('Đã cắt ảnh.');return true;
      }catch(e){console.error(e);alert(tr('Không đọc được ảnh này. Hãy dùng PNG/JPG.'));return false;}
    };
    try{
      const rb=$('peRot');
      if(rb&&!$('peCrop')){const b=document.createElement('button');b.className='sm';b.id='peCrop';b.type='button';b.textContent='✂ '+tr('Cắt ảnh');
        rb.insertAdjacentElement('afterend',b);b.addEventListener('click',()=>G.easyCropLayer());setInterval(()=>{b.textContent='✂ '+tr('Cắt ảnh');},2500);}
    }catch(_){}
    /* Back của Android: đang ở màn cắt → huỷ */
    const pb=G.easyHandleBack;
    G.easyHandleBack=function(){if(G.__epCropBack){G.__epCropBack();return true;}const og=$('oxGuide');if(og){og.remove();document.body.classList.remove('oxGuideOn');return true;}   /* hướng dẫn Excel đang mở → Back đóng nó trước */return pb?pb.apply(this,arguments):false;};
    /* nhãn mục "Cắt ảnh" theo ngôn ngữ hiện tại mỗi lần menu ảnh mở */
    const im=$('imgMenu');
    if(im)try{new MutationObserver(()=>{const b=im.querySelector('[data-c="crop"]');if(b)b.textContent='✂\u00a0 '+tr('Cắt ảnh');}).observe(im,{attributes:true,attributeFilter:['style']});}catch(_){}

    /* ================= 4) Ảnh → PDF: không đổi sang PNG (tệp phình 6–30 lần) ================= */
    G.easyImgToJpgBytes=async function(src){
      let bmp=null,w,h;
      try{bmp=await createImageBitmap(new Blob([src.bytes],{type:src.mime||'application/octet-stream'}),{imageOrientation:'from-image'});w=bmp.width;h=bmp.height;}
      catch(_){bmp=await new Promise((ok,no)=>{const x=new Image();x.onload=()=>ok(x);x.onerror=()=>no(new Error('decode'));x.src=src.imgUrl;});w=bmp.naturalWidth;h=bmp.naturalHeight;}
      const s=Math.min(1,8000/Math.max(w,h)),W=Math.max(1,Math.round(w*s)),Hh=Math.max(1,Math.round(h*s));   /* trần 8000 px: ảnh 64–108 MP không vượt bộ nhớ canvas của điện thoại */
      const c=document.createElement('canvas');c.width=W;c.height=Hh;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,Hh);x.drawImage(bmp,0,0,W,Hh);
      const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.92));c.width=c.height=1;try{bmp.close&&bmp.close();}catch(_){}
      if(!blob)throw new Error('canvas');return new Uint8Array(await blob.arrayBuffer());
    };
    /* khổ trang khi gộp ảnh: 'img' = theo kích thước ảnh (mặc định) · 'a4' = vừa trang A4 (dọc/ngang theo ảnh, lề 20 pt) */
    G.easyImgPage=function(doc,img,MAX){
      const rot=img._epRot||0,sw=Math.abs(rot)===90,a4=LSg('ep_imgpage','img')==='a4';
      let w=sw?img.height:img.width,h=sw?img.width:img.height,PW,PH,k;
      if(a4){const land=w>h,mg=20;PW=land?841.89:595.28;PH=land?595.28:841.89;k=Math.min((PW-2*mg)/w,(PH-2*mg)/h);}
      else{k=Math.min(1,MAX/Math.max(w,h));PW=w*k;PH=h*k;}
      w*=k;h*=k;const ox=(PW-w)/2,oy=(PH-h)/2;
      const p=doc.addPage([PW,PH]);
      if(!rot)p.drawImage(img,{x:ox,y:oy,width:w,height:h});
      else{const o=rot===-90?{x:0,y:h}:rot===90?{x:w,y:0}:{x:w,y:h};p.drawImage(img,{x:ox+o.x,y:oy+o.y,width:img.width*k,height:img.height*k,rotate:PDFLib.degrees(rot)});}
      return p;
    };
    /* ô chọn khổ trang ngay trên nút "Gộp tất cả" */
    try{
      const tx=[['Khổ trang cho ảnh','Page size for images','Ukuran halaman untuk gambar','이미지 페이지 크기','画像のページサイズ','图片页面大小','Laki ng pahina para sa larawan','इमेज के लिए पेज आकार','Tamanho da página das imagens'],
        ['Theo kích thước ảnh','Match image size','Sesuai ukuran gambar','이미지 크기에 맞춤','画像サイズに合わせる','与图片大小一致','Ayon sa laki ng larawan','इमेज के आकार के अनुसार','Conforme o tamanho da imagem'],
        ['A4 (vừa trang)','A4 (fit page)','A4 (pas halaman)','A4 (페이지에 맞춤)','A4（ページに合わせる）','A4（适合页面）','A4 (pasok sa pahina)','A4 (पेज में फिट)','A4 (ajustar à página)']];
      const QL2=['en','id','ko','ja','zh-CN','fil','hi','pt'];
      tx.forEach(r=>{const o={};QL2.forEach((l,i)=>{o[l]=r[i+1];});I18N[r[0]]=Object.assign(I18N[r[0]]||{},o);if(typeof I18N_HI!=='undefined')I18N_HI[r[0]]=r[7];if(typeof I18N_PT!=='undefined')I18N_PT[r[0]]=r[8];});
      const btn=$('btnMergeAll');
      if(btn&&!$('epImgPg')){
        const w=document.createElement('label');w.id='epImgPg';w.style.cssText='display:flex;align-items:center;gap:8px;margin:0 0 8px;font:600 13px system-ui,sans-serif;color:#33465f';
        w.innerHTML='<span></span><select style="flex:1;padding:8px;border-radius:8px;border:1px solid #c6d3e6;font:600 13px system-ui,sans-serif"><option value="img"></option><option value="a4"></option></select>';
        const sel=w.querySelector('select'),paint=()=>{w.children[0].textContent=tr('Khổ trang cho ảnh');sel.options[0].textContent=tr('Theo kích thước ảnh');sel.options[1].textContent=tr('A4 (vừa trang)');sel.value=LSg('ep_imgpage','img')==='a4'?'a4':'img';};
        sel.addEventListener('change',()=>LSs('ep_imgpage',sel.value));paint();
        btn.parentNode.insertBefore(w,btn);
        setInterval(paint,2500);   /* đổi ngôn ngữ giữa chừng */
      }
    }catch(_){}
  })(window);
  /* ================= HẾT v3.27 MODULE fix ================= */
  /* ================= v3.33 MODULE stab — gói "Stability" nhỏ theo bản rà soát 3.32 =================
     Bản dịch cho các chuỗi mới + nhãn "Công thức chưa tính lại" (EP-11). Các sửa còn lại nằm trực tiếp trong app/index.html (chú thích v3.33). */
  (function(G){
    try{
      const TR=[
        ['Không thể gộp đầy đủ tài liệu.','The document could not be merged completely.','Dokumen tidak dapat digabung sepenuhnya.','문서를 완전히 병합할 수 없습니다.','文書を完全には結合できませんでした。','无法完整合并文档。','Hindi ganap na naisama ang dokumento.','दस्तावेज़ पूरी तरह मर्ज नहीं हो सका।','Não foi possível mesclar o documento por completo.'],
        ['Thành công','Succeeded','Berhasil','성공','成功','成功','Matagumpay','सफल','Concluídas'],
        ['Trang lỗi','Failed pages','Halaman gagal','실패한 페이지','失敗したページ','失败页面','Mga pahinang nabigo','विफल पृष्ठ','Páginas com erro'],
        ['OK = vẫn xuất bản THIẾU trang · Hủy = không xuất','OK = export the INCOMPLETE file · Cancel = do not export','OK = tetap ekspor file TIDAK LENGKAP · Batal = jangan ekspor','확인 = 불완전한 파일 내보내기 · 취소 = 내보내지 않음','OK = 不完全なファイルを出力 · キャンセル = 出力しない','确定 = 仍导出不完整文件 · 取消 = 不导出','OK = i-export ang HINDI KUMPLETONG file · Kanselahin = huwag i-export','ठीक = अधूरी फ़ाइल निर्यात करें · रद्द = निर्यात न करें','OK = exportar o arquivo INCOMPLETO · Cancelar = não exportar'],
        ['Đã hủy xuất — chưa gộp được trang lỗi.','Export cancelled — the failed pages were not merged.','Ekspor dibatalkan — halaman gagal belum tergabung.','내보내기 취소 — 실패한 페이지가 병합되지 않았습니다.','出力を取り消しました — 失敗したページは結合されていません。','已取消导出 — 失败页面未合并。','Nakansela ang pag-export — hindi naisama ang mga pahinang nabigo.','निर्यात रद्द — विफल पृष्ठ मर्ज नहीं हुए।','Exportação cancelada — as páginas com erro não foram mescladas.'],
        ['⚠ Bảng có CÔNG THỨC nhưng app KHÔNG tính lại công thức: PDF sẽ in giá trị đã lưu trong tệp, có thể là giá trị CŨ sau khi bạn sửa số liệu.\n\nOK = vẫn xuất PDF · Hủy = không xuất (hãy mở bằng Excel để tính lại).','⚠ This sheet has FORMULAS, but the app does NOT recalculate them: the PDF will print the values saved in the file, which may be OLD after your edits.\n\nOK = export the PDF anyway · Cancel = do not export (open it in Excel to recalculate).','⚠ Lembar ini memiliki RUMUS, tetapi aplikasi TIDAK menghitung ulang: PDF akan mencetak nilai yang tersimpan di file, yang bisa LAMA setelah Anda mengedit.\n\nOK = tetap ekspor PDF · Batal = jangan ekspor (buka di Excel untuk menghitung ulang).','⚠ 이 시트에는 수식이 있지만 앱은 다시 계산하지 않습니다. PDF에는 파일에 저장된 값이 인쇄되며 수정 후에는 이전 값일 수 있습니다.\n\n확인 = 그래도 PDF 내보내기 · 취소 = 내보내지 않음 (Excel에서 열어 다시 계산).','⚠ このシートには数式がありますが、アプリは再計算しません。PDFにはファイルに保存された値が印刷され、編集後は古い値の可能性があります。\n\nOK = それでもPDFを出力 · キャンセル = 出力しない (Excelで開いて再計算)。','⚠ 此工作表含有公式，但应用不会重新计算：PDF 将打印文件中保存的值，编辑后可能是旧值。\n\n确定 = 仍导出 PDF · 取消 = 不导出（请用 Excel 打开重新计算）。','⚠ May FORMULA ang sheet na ito pero HINDI ito kinukwenta muli ng app: ipi-print ng PDF ang mga value na naka-save sa file, na maaaring LUMA matapos mong i-edit.\n\nOK = i-export pa rin ang PDF · Kanselahin = huwag i-export (buksan sa Excel para i-recalculate).','⚠ इस शीट में सूत्र हैं, लेकिन ऐप उन्हें दोबारा नहीं गिनता: PDF में फ़ाइल में सहेजे मान छपेंगे, जो आपके संपादन के बाद पुराने हो सकते हैं।\n\nठीक = फिर भी PDF निर्यात करें · रद्द = निर्यात न करें (Excel में खोलकर दोबारा गिनें)।','⚠ Esta planilha tem FÓRMULAS, mas o app NÃO as recalcula: o PDF imprimirá os valores salvos no arquivo, que podem estar DESATUALIZADOS após suas edições.\n\nOK = exportar o PDF mesmo assim · Cancelar = não exportar (abra no Excel para recalcular).'],
        ['Công thức chưa tính lại','Formulas not recalculated','Rumus belum dihitung ulang','수식이 다시 계산되지 않음','数式は再計算されていません','公式未重新计算','Hindi pa na-recalculate ang formula','सूत्र दोबारा नहीं गिने गए','Fórmulas não recalculadas'],
        ['Bạn đã sửa dữ liệu, nhưng EasyPDF không tính lại công thức. Giá trị công thức trong bảng và trong PDF xuất ra có thể là giá trị cũ. Hãy mở file bằng Excel để tính lại.','You edited the data, but EasyPDF does not recalculate formulas. Formula values on screen and in an exported PDF may be old. Open the file in Excel to recalculate.','Anda mengubah data, tetapi EasyPDF tidak menghitung ulang rumus. Nilai rumus di layar dan di PDF hasil ekspor bisa lama. Buka file di Excel untuk menghitung ulang.','데이터를 수정했지만 EasyPDF는 수식을 다시 계산하지 않습니다. 화면과 내보낸 PDF의 수식 값이 이전 값일 수 있습니다. Excel에서 열어 다시 계산하세요.','データを編集しましたが、EasyPDFは数式を再計算しません。画面や出力PDFの数式の値は古い可能性があります。Excelで開いて再計算してください。','你编辑了数据，但 EasyPDF 不会重新计算公式。屏幕和导出 PDF 中的公式值可能是旧值。请用 Excel 打开重新计算。','Na-edit mo ang data, pero hindi nire-recalculate ng EasyPDF ang mga formula. Maaaring luma ang mga value ng formula sa screen at sa na-export na PDF. Buksan sa Excel para i-recalculate.','आपने डेटा बदला, लेकिन EasyPDF सूत्रों को दोबारा नहीं गिनता। स्क्रीन और निर्यात PDF में सूत्र के मान पुराने हो सकते हैं। दोबारा गिनने के लिए Excel में खोलें।','Você editou os dados, mas o EasyPDF não recalcula fórmulas. Os valores das fórmulas na tela e no PDF exportado podem estar desatualizados. Abra no Excel para recalcular.'],
        ['Giá trị không hợp lệ. Nhập số dương, ví dụ 7825 hoặc 7825,5.','Invalid value. Enter a positive number, e.g. 7825 or 7825.5.','Nilai tidak valid. Masukkan angka positif, mis. 7825 atau 7825,5.','잘못된 값입니다. 7825 또는 7825.5 같은 양수를 입력하세요.','無効な値です。7825 や 7825.5 のような正の数を入力してください。','数值无效。请输入正数，例如 7825 或 7825.5。','Hindi wasto ang value. Maglagay ng positibong numero, hal. 7825 o 7825.5.','अमान्य मान। धनात्मक संख्या दर्ज करें, जैसे 7825 या 7825.5।','Valor inválido. Digite um número positivo, ex.: 7825 ou 7825,5.'],
        ['Chỉ hiệu chuẩn trang này?\n(OK = chỉ trang này · Hủy = áp dụng cho TẤT CẢ các trang cùng tỉ lệ)','Calibrate this page only?\n(OK = this page only · Cancel = apply to ALL pages with the same scale)','Kalibrasi halaman ini saja?\n(OK = hanya halaman ini · Batal = terapkan ke SEMUA halaman dengan skala sama)','이 페이지만 보정할까요?\n(확인 = 이 페이지만 · 취소 = 같은 축척의 모든 페이지에 적용)','このページだけ校正しますか？\n(OK = このページのみ · キャンセル = 同じ縮尺のすべてのページに適用)','仅校准此页？\n(确定 = 仅此页 · 取消 = 应用于所有相同比例的页面)','I-calibrate lang ba ang pahinang ito?\n(OK = pahinang ito lang · Kanselahin = ilapat sa LAHAT ng pahina na may parehong scale)','केवल इसी पृष्ठ को कैलिब्रेट करें?\n(ठीक = केवल यह पृष्ठ · रद्द = समान पैमाने वाले सभी पृष्ठों पर लागू)','Calibrar apenas esta página?\n(OK = só esta página · Cancelar = aplicar a TODAS as páginas com a mesma escala)']
      ];
      const QL=['en','id','ko','ja','zh-CN','fil','hi','pt'];
      TR.forEach(r=>{const o={};QL.forEach((l,i)=>{o[l]=r[i+1];});I18N[r[0]]=Object.assign(I18N[r[0]]||{},o);if(typeof I18N_HI!=='undefined')I18N_HI[r[0]]=r[7];if(typeof I18N_PT!=='undefined')I18N_PT[r[0]]=r[8];});
    }catch(_){}
    /* ---- EP-11: nhãn liên tục khi đã sửa dữ liệu mà bảng có công thức ---- */
    try{
      const chip=document.createElement('div');chip.id='oxStaleChip';
      chip.style.cssText='position:fixed;left:10px;bottom:84px;z-index:35;display:none;padding:6px 11px;border-radius:14px;background:#fff4d6;color:#7a4b00;border:1px solid #f0c36a;font:600 12px Roboto,system-ui,sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.12)';
      const st=document.createElement('style');st.textContent='body:not(.officeon) #oxStaleChip{display:none!important}';document.head.appendChild(st);
      document.body.appendChild(chip);
      let cWb=null,cHas=false;const has=()=>{if(oxWb!==cWb){cWb=oxWb;cHas=oxWorkbookHasFormulas();}return cHas;};
      const upd=()=>{try{const on=officeOpen&&$('ovDoc').classList.contains('ox')&&oxEdits.size>0&&has();chip.style.display=on?'block':'none';if(on)chip.textContent='⚠ '+T('Công thức chưa tính lại');}catch(e){console.warn('Nhãn công thức (upd):',e);chip.style.display='none';}};
      chip.addEventListener('click',()=>showNotice(T('Bạn đã sửa dữ liệu, nhưng EasyPDF không tính lại công thức. Giá trị công thức trong bảng và trong PDF xuất ra có thể là giá trị cũ. Hãy mở file bằng Excel để tính lại.'),7000));
      ['set','delete','clear'].forEach(m=>{const f=oxEdits[m];oxEdits[m]=function(){const r=f.apply(this,arguments);upd();return r;};});
      /* ngoài ra cập nhật mỗi khi app đồng bộ trạng thái công thức (sau khi chốt ô, đổi sheet, mở/đóng) */
      try{if(typeof oxSyncCalcState==='function'){const f0=oxSyncCalcState;oxSyncCalcState=function(){const r=f0.apply(this,arguments);upd();return r;};}}catch(_){}
      try{if(typeof commitActiveOfficeEdit==='function'){const f1=commitActiveOfficeEdit;commitActiveOfficeEdit=function(){const r=f1.apply(this,arguments);setTimeout(upd,0);return r;};}}catch(_){}
    }catch(e){console.warn('Nhãn công thức:',e);}
  })(window);
  /* ================= HẾT v3.33 MODULE stab ================= */
  /* ================= v3.27 MODULE print — Word/Excel → PDF bằng bộ in của Android (cách A) =================
     Dựng HTML in từ chính phần đang xem (giữ nguyên định dạng) + thiết lập trang của TỆP (khổ giấy, chiều ngang, lề, co vừa chiều rộng,
     hàng tiêu đề lặp, vùng in) → AndroidPrint.printHtml → hộp thoại in của Android → "Lưu thành PDF": chữ vector, chọn/tìm được, nét ở mọi mức phóng to.
     Không có AndroidPrint (trình duyệt / APK cũ) → ofExportPdf dùng đường ảnh cũ. */
  (function(G){
    const tr=s=>{try{return T(s);}catch(_){return s;}};
    try{
      const TR=[['Theo tệp','From file','Sesuai berkas','파일 설정대로','ファイルの設定どおり','按文件设置','Ayon sa file','फ़ाइल के अनुसार','Conforme o arquivo'],
        ['Trái','Left','Kiri','왼쪽','左','左','Kaliwa','बायाँ','Esquerda'],['Trên','Top','Atas','위','上','上','Itaas','ऊपर','Superior'],
        ['Phải','Right','Kanan','오른쪽','右','右','Kanan','दायाँ','Direita'],['Dưới','Bottom','Bawah','아래','下','下','Ibaba','नीचे','Inferior'],
        ['Lề từng cạnh (mm)','Margin per side (mm)','Margin tiap sisi (mm)','면별 여백 (mm)','辺ごとの余白 (mm)','各边页边距 (mm)','Margin bawat gilid (mm)','प्रत्येक ओर का मार्जिन (मिमी)','Margem de cada lado (mm)'],
      ['Chọn “Lưu thành PDF” ở hộp thoại in.','Choose “Save as PDF” in the print dialog.','Pilih “Simpan sebagai PDF” di dialog cetak.','인쇄 대화상자에서 “PDF로 저장”을 선택하세요.','印刷ダイアログで「PDFに保存」を選択してください。','在打印对话框中选择“另存为 PDF”。','Piliin ang “I-save bilang PDF” sa print dialog.','प्रिंट डायलॉग में “PDF के रूप में सहेजें” चुनें।','Escolha “Salvar como PDF” na caixa de impressão.']];
      const QL=['en','id','ko','ja','zh-CN','fil','hi','pt'];
      TR.forEach(r=>{const o={};QL.forEach((l,i)=>{o[l]=r[i+1];});I18N[r[0]]=Object.assign(I18N[r[0]]||{},o);if(typeof I18N_HI!=='undefined')I18N_HI[r[0]]=r[7];if(typeof I18N_PT!=='undefined')I18N_PT[r[0]]=r[8];});
    }catch(_){}
    const PX=96/25.4;                       /* px / mm */
    const MM=tw=>tw/1440*25.4;              /* twip → mm */
    const PAPER_MM={A4:[210,297],A3:[297,420],A5:[148,210],Letter:[215.9,279.4]};
    const XL_PAPER={1:'Letter',9:'A4',8:'A3',11:'A5'};
    const parseXml=s=>new DOMParser().parseFromString(s,'application/xml');
    const attr=(e,n)=>e?e.getAttribute(n):null;
    const truthy=v=>v==='1'||v==='true';
    /* ---- thiết lập trang trong tệp .xlsx/.xlsm ---- */
    async function xlsxPageSetup(file,idx){
      try{
        if(!file||!/\.(xlsx|xlsm)$/i.test(file.name||'')||typeof JSZip==='undefined')return null;
        const zip=await JSZip.loadAsync(await file.arrayBuffer());
        const wd=parseXml(await zip.file('xl/workbook.xml').async('string')),rd=parseXml(await zip.file('xl/_rels/workbook.xml.rels').async('string'));
        const sh=wd.getElementsByTagName('sheet')[idx];if(!sh)return null;
        const rid=sh.getAttribute('r:id')||sh.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id');
        const rel=[...rd.getElementsByTagName('Relationship')].find(r=>r.getAttribute('Id')===rid);if(!rel)return null;
        let t=rel.getAttribute('Target');t=t.charAt(0)==='/'?t.slice(1):'xl/'+t.replace(/^\.\//,'');
        const sx=parseXml(await zip.file(t).async('string')),q=n=>sx.getElementsByTagName(n)[0];
        const ps=q('pageSetup'),pm=q('pageMargins'),po=q('printOptions'),sp=q('pageSetUpPr');
        return {orient:attr(ps,'orientation'),paper:XL_PAPER[+attr(ps,'paperSize')]||'A4',scale:+attr(ps,'scale')||100,
          fitPage:truthy(attr(sp,'fitToPage')),fitW:attr(ps,'fitToWidth')==null?1:+attr(ps,'fitToWidth'),fitH:attr(ps,'fitToHeight')==null?1:+attr(ps,'fitToHeight'),
          m:pm?{l:+attr(pm,'left'),r:+attr(pm,'right'),t:+attr(pm,'top'),b:+attr(pm,'bottom')}:null,hCenter:truthy(attr(po,'horizontalCentered'))};
      }catch(e){console.warn('Đọc thiết lập trang Excel:',e);return null;}
    }
    /* ---- thiết lập trang trong tệp .docx ---- */
    async function docxPageSetup(file){
      try{
        if(!file||!/\.docx$/i.test(file.name||'')||typeof JSZip==='undefined')return null;
        const zip=await JSZip.loadAsync(await file.arrayBuffer()),dx=parseXml(await zip.file('word/document.xml').async('string'));
        const ss=dx.getElementsByTagName('w:sectPr');const s=ss[ss.length-1];if(!s)return null;
        const sz=s.getElementsByTagName('w:pgSz')[0],mg=s.getElementsByTagName('w:pgMar')[0];if(!sz)return null;
        const w=+attr(sz,'w:w'),h=+attr(sz,'w:h'),land=attr(sz,'w:orient')==='landscape'||w>h,lo=Math.min(w,h);
        let paper='A4',best=1e9;for(const k in PAPER_MM){const d=Math.abs(lo-PAPER_MM[k][0]/25.4*1440);if(d<best){best=d;paper=k;}}
        return {paper,landscape:land,m:mg?{t:MM(+attr(mg,'w:top')),r:MM(+attr(mg,'w:right')),b:MM(+attr(mg,'w:bottom')),l:MM(+attr(mg,'w:left'))}:null};
      }catch(e){console.warn('Đọc thiết lập trang Word:',e);return null;}
    }
    /* ---- phông thay thế cùng độ rộng chữ (Android không có sẵn Times/Arial/Calibri/Cambria): nhúng vào HTML in nếu tài liệu dùng ---- */
    const FONT_MAP=[['Times New Roman','serif'],['Times','serif',/\btimes\b(?!\s+new)/i],['Arial','sans'],['Helvetica','sans'],['Calibri','carlito'],['Cambria','caladea'],
      ['Courier New','mono'],['Courier','mono',/\bcourier\b(?!\s+new)/i],['Liberation Serif','serif'],['Liberation Sans','sans']];
    const FONT_ST=[['r',400,'normal'],['b',700,'normal'],['i',400,'italic'],['bi',700,'italic']];
    const fontCache={};
    async function fontB64(file,st){
      const k=file+'-'+st;if(fontCache[k]!==undefined)return fontCache[k];
      try{const r=await fetch('fonts/'+k+'.woff2',{cache:'force-cache'});if(!r.ok)throw new Error('http '+r.status);
        const b=new Uint8Array(await r.arrayBuffer());let t='';for(let i=0;i<b.length;i+=0x8000)t+=String.fromCharCode.apply(null,b.subarray(i,i+0x8000));return (fontCache[k]=btoa(t));}
      catch(_){return (fontCache[k]=null);}
    }
    async function fontsCss(text){
      let css='';const done=new Set();
      for(const [name,file,re] of FONT_MAP){
        if(!(re||new RegExp('\\b'+name.replace(/ /g,'\\s+')+'\\b','i')).test(text)||done.has(name))continue;done.add(name);
        for(const [st,w,fs] of FONT_ST){if(file==='mono'&&(st==='i'||st==='bi'))continue;const b=await fontB64(file,st);if(!b)continue;
          css+='@font-face{font-family:"'+name+'";font-weight:'+w+';font-style:'+fs+';src:url(data:font/woff2;base64,'+b+') format("woff2")}\n';}
      }
      return css;
    }
    /* chỉ nhúng phông mà NỘI DUNG dùng: thân HTML (style trong dòng) + các lớp định dạng ô .xfN của Excel — không tính CSS giao diện của khung xem */
    const withFonts=async html=>{
      const bi=html.indexOf('<body>'),xf=(html.slice(0,bi).match(/[^{}]*\.xf\d+[^{}]*\{[^}]*\}/g)||[]).join('');
      const f=await fontsCss(html.slice(bi)+xf);return f?html.replace('</style></head>','</style><style>'+f+'</style></head>'):html;};
    /* ---- tiện ích ---- */
    function cssForOv(){
      const keep=[];
      for(const ss of document.styleSheets){let rules;try{rules=ss.cssRules;}catch(_){continue;}
        for(const r of rules){if(r.type===1&&/ovDoc|\.xf\d|\.owf|\.ow[^a-z]|\.ox/.test(r.selectorText||''))keep.push(r.cssText);}}
      return keep.join('\n');
    }
    async function inlineImages(root){
      for(const im of root.querySelectorAll('img')){
        const s=im.getAttribute('src')||'';if(!/^blob:/i.test(s))continue;
        try{const b=await (await fetch(s)).blob();const u=await new Promise((ok,no)=>{const f=new FileReader();f.onload=()=>ok(f.result);f.onerror=no;f.readAsDataURL(b);});im.setAttribute('src',u);}catch(_){}
      }
    }
    const esc=s=>String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
    const colIdx=s=>{let n=0;for(const c of s.toUpperCase())n=n*26+c.charCodeAt(0)-64;return n;};
    /* "'Sheet 1'!$5:$5,$A:$B" → {rows:[5,5]} */
    const refRows=ref=>{const m=/\$(\d+):\$(\d+)/.exec(ref||'');return m?[+m[1],+m[2]]:null;};
    const refArea=ref=>{const m=/\$([A-Z]+)\$(\d+):\$([A-Z]+)\$(\d+)/i.exec(ref||'');return m?{c1:colIdx(m[1]),r1:+m[2],c2:colIdx(m[3]),r2:+m[4]}:null;};
    /* ---- dựng HTML in ---- */
    const BASE_CSS='html,body{margin:0;padding:0;background:#fff}'+
      '#ovDoc{position:static!important;display:block!important;overflow:visible!important;height:auto!important;max-height:none!important;width:auto!important;max-width:none!important;border:0!important;border-radius:0!important;box-shadow:none!important;margin:0!important;padding:0!important;background:#fff!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}'+
      '#ovDoc td,#ovDoc th{position:static!important}'+
      '#ovDoc [data-ox-clip]{max-height:none!important;overflow:visible!important}';   /* khung xem cắt chữ theo chiều cao hàng → khi in để hàng tự cao theo nội dung */
    async function buildSheetHtml(doc,ov){ov=ov||{};
      const names=(oxWb&&oxWb.Workbook&&oxWb.Workbook.Names)||[],sn=oxWb.SheetNames[oxIdx],ws=oxWb.Sheets[sn]||{};
      const setup=await xlsxPageSetup(oxSourceFile,oxIdx)||{},mine=names.filter(n=>n.Sheet===oxIdx||n.Sheet==null);
      const tit=refRows((mine.find(n=>/Print_Titles/.test(n.Name))||{}).Ref),area=refArea((mine.find(n=>/Print_Area/.test(n.Name))||{}).Ref);
      const r0=(()=>{const m=/^[A-Z]+(\d+)/i.exec(ws['!ref']||'A1');return m?+m[1]:1;})();
      const src=doc.querySelector('table');if(!src)return null;
      const root=document.createElement('div');root.innerHTML=doc.innerHTML;
      root.querySelectorAll('.oxcolbar,.oxrowbar,.oxrowbar2,title').forEach(e=>e.remove());
      const table=root.querySelector('table');table.style.marginLeft='0';
      await inlineImages(root);
      const cg=table.querySelector('colgroup'),rows=[...table.rows];
      /* độ rộng cột THẬT trong tệp (màn hình điện thoại đang co cột lại → chữ xuống dòng, bảng dài thêm trang) */
      let natW0=0;
      if(cg){const cols=ws['!cols']||[],c0m=/^([A-Z]+)/i.exec(ws['!ref']||'A1'),cs=c0m?colIdx(c0m[1])-1:0,drop=new Set();
        [...cg.children].forEach((col,i)=>{
          const sc=cs+i+1,c=cols[cs+i];let w=c&&(c.wpx||(c.wch?Math.round(c.wch*7+5):(c.width?Math.round(c.width*7+5):0)));
          if(area&&(sc<area.c1||sc>area.c2)){drop.add(i);return;}                         /* vùng in: cột nằm ngoài sẽ bị xoá */
          if(c&&c.hidden){drop.add(i);return;}                                              /* cột ẩn: không in */
          if(!w)w=parseFloat(col.style.width)||64;
          col.style.width=w+'px';natW0+=w;});
        if(drop.size){   /* xoá ô + cột bị loại, giữ đúng ô gộp (colspan giảm theo số cột còn lại; rowspan được theo dõi) */
          const occ=[];
          rows.forEach((tr,ri)=>{occ[ri]=occ[ri]||[];let ci=0;
            [...tr.cells].forEach(td=>{while(occ[ri][ci])ci++;const cspan=td.colSpan||1,rspan=td.rowSpan||1;
              for(let r=0;r<rspan;r++){occ[ri+r]=occ[ri+r]||[];for(let c2=0;c2<cspan;c2++)occ[ri+r][ci+c2]=true;}
              let keep=0;for(let c2=ci;c2<ci+cspan;c2++)if(!drop.has(c2))keep++;
              if(!keep)td.remove();else td.colSpan=keep;ci+=cspan;});});
          [...cg.children].forEach((col,i)=>{if(drop.has(i))col.remove();});}
        if(natW0>0){table.style.width=natW0+'px';table.style.minWidth='0';}}

      let a=0,z=rows.length-1;                                   /* vùng in (theo hàng) */
      if(area){a=Math.max(0,area.r1-r0);z=Math.min(rows.length-1,area.r2-r0);}
      const mk=()=>{const t=table.cloneNode(false);if(cg)t.appendChild(cg.cloneNode(true));return t;};
      const parts=[];let top=null,bodyStart=a;
      if(tit&&tit[0]-r0>=a&&tit[1]-r0<=z){                         /* hàng tiêu đề lặp: phần trên (nếu có) + bảng có <thead> */
        const t1=tit[0]-r0,t2=tit[1]-r0;
        if(t1>a){top=mk();const tb=document.createElement('tbody');rows.slice(a,t1).forEach(r=>tb.appendChild(r.cloneNode(true)));top.appendChild(tb);}
        const t=mk(),th=document.createElement('thead'),tb=document.createElement('tbody');
        rows.slice(t1,t2+1).forEach(r=>th.appendChild(r.cloneNode(true)));rows.slice(t2+1,z+1).forEach(r=>tb.appendChild(r.cloneNode(true)));
        t.appendChild(th);t.appendChild(tb);if(top)parts.push(top);parts.push(t);
      }else{const t=mk(),tb=document.createElement('tbody');rows.slice(a,z+1).forEach(r=>tb.appendChild(r.cloneNode(true)));t.appendChild(tb);parts.push(t);}
      /* khổ giấy, hướng, lề, co giãn: mặc định theo TỆP; ov (hộp thoại) ghi đè */
      const fileM=setup.m?{l:setup.m.l*25.4,r:setup.m.r*25.4,t:setup.m.t*25.4,b:setup.m.b*25.4}:{l:10,r:10,t:10,b:10};
      const filePaper=setup.paper||'A4',fileLand=setup.orient?setup.orient==='landscape':false;
      const paper=ov.paper||filePaper,land=ov.orient==='land'?true:ov.orient==='port'?false:fileLand,m=ov.m||fileM;
      const pw=(land?PAPER_MM[paper][1]:PAPER_MM[paper][0]),availPx=Math.max(50,(pw-m.l-m.r)*PX);
      const natW=natW0||parseFloat(src.style.width)||src.offsetWidth||availPx;
      let zoom=1;
      if(ov.scale==='width')zoom=Math.min(1,availPx/natW);
      else if(ov.scale==='pct')zoom=Math.max(.25,Math.min(1,(ov.pct||100)/100));
      else if(setup.fitPage&&setup.fitW>0)zoom=Math.min(1,availPx/natW);
      else if(!setup.fitPage&&setup.scale&&setup.scale!==100)zoom=setup.scale/100;
      else if(!setup.paper)zoom=Math.min(1,availPx/natW);        /* tệp không có thiết lập: co vừa chiều rộng, không phóng to */
      const css=BASE_CSS+'#ovDoc table{margin:0 '+(setup.hCenter?'auto':'0')+'!important;zoom:'+zoom+';table-layout:fixed}'+
        '#ovDoc tr{break-inside:avoid;page-break-inside:avoid}#ovDoc thead{display:table-header-group}#ovDoc table+table{margin-top:0!important}';
      let html='<!doctype html><html><head><meta charset="utf-8"><style>'+cssForOv()+'\n'+css+'</style></head><body><div id="ovDoc" class="'+esc(doc.className)+'">'+parts.map(p=>p.outerHTML).join('')+'</div></body></html>';
      html=await withFonts(html);
      return {html,paper,landscape:land,m,file:{paper:filePaper,landscape:fileLand,m:fileM,sheet:true,fit:!!(setup.fitPage||!setup.paper)},info:{zoom,titles:tit,area,setup}};
    }
    async function buildWordHtml(doc,ov){
      ov=ov||{};
      const setup=await docxPageSetup(wordSourceFile)||{};
      const root=document.createElement('div');root.innerHTML=doc.innerHTML;
      root.querySelectorAll('.owTblBtn,title').forEach(e=>e.remove());
      await inlineImages(root);
      const fileM=setup.m||{l:25.4,r:25.4,t:25.4,b:25.4},filePaper=setup.paper||'A4',fileLand=!!setup.landscape;
      const paper=ov.paper||filePaper,land=ov.orient==='land'?true:ov.orient==='port'?false:fileLand,m=ov.m||fileM;
      const css=BASE_CSS+'#ovDoc .owfPage{width:auto!important;max-width:none!important;min-height:0!important;margin:0!important;border:0!important;box-shadow:none!important;box-sizing:border-box;padding:0!important}'+
        '#ovDoc tr{break-inside:avoid;page-break-inside:avoid}#ovDoc p,#ovDoc li{orphans:2;widows:2}#ovDoc img{max-width:100%;height:auto;break-inside:avoid}';
      let html='<!doctype html><html><head><meta charset="utf-8"><style>'+cssForOv()+'\n'+css+'</style></head><body><div id="ovDoc" class="'+esc(doc.className)+'">'+root.innerHTML+'</div></body></html>';
      html=await withFonts(html);
      return {html,paper,landscape:land,m,file:{paper:filePaper,landscape:fileLand,m:fileM,sheet:false},info:{setup}};
    }
    G.easyPrintBuild=async function(doc,isSheet,ov){return isSheet?buildSheetHtml(doc,ov):buildWordHtml(doc,ov);};
    /* ---- hộp thoại tuỳ chọn in (khổ giấy, hướng, lề từng cạnh, co giãn) ---- */
    const OPT_KEY='ep_print_opt';
    const loadOpt=()=>{try{return JSON.parse(localStorage.getItem(OPT_KEY)||'{}')||{};}catch(_){return {};}};
    const saveOpt=o=>{try{localStorage.setItem(OPT_KEY,JSON.stringify(o));}catch(_){}};
    const r1=v=>Math.round(v*10)/10;
    /* trả về ov (ghi đè) hoặc null nếu bấm Đóng */
    function printDialog(file){
      return new Promise(res=>{
        const sv=loadOpt(),ov=document.createElement('div');ov.id='epPrintDlg';
        ov.style.cssText='position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483644;background:rgba(15,23,36,.55);display:flex;align-items:flex-end;justify-content:center;font:600 14px Roboto,system-ui,sans-serif';
        const box=document.createElement('div');box.style.cssText='background:#fff;width:min(100vw,460px);max-height:92vh;overflow:auto;border-radius:18px 18px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom,0px));box-sizing:border-box;color:#1b2b4b';
        const lab='display:flex;flex-direction:column;gap:4px;flex:1;min-width:0;font-size:12px;color:#51627a',sel='padding:10px 8px;border-radius:10px;border:1px solid #c6d3e6;font:600 14px Roboto,system-ui,sans-serif;background:#fff;color:#1b2b4b;min-width:0;width:100%;box-sizing:border-box';
        const opt=(v,t)=>'<option value="'+v+'">'+esc(tr(t))+'</option>';
        const num=(id)=>'<label style="'+lab+'"><span class="t"></span><input id="'+id+'" type="number" min="0" max="50" step="0.5" inputmode="decimal" style="'+sel+'"></label>';
        box.innerHTML='<h3 style="margin:0 0 12px;font-size:17px">'+esc(tr('Xuất PDF'))+'</h3>'+
          '<div style="display:flex;gap:10px;margin-bottom:10px"><label style="'+lab+'"><span>'+esc(tr('Khổ giấy'))+'</span><select id="epPpPaper" style="'+sel+'">'+['A4','A3','A5','Letter'].map(k=>'<option value="'+k+'">'+k+(k===file.paper?' · '+esc(tr('Theo tệp')):'')+'</option>').join('')+'</select></label>'+
          '<label style="'+lab+'"><span>'+esc(tr('Hướng'))+'</span><select id="epPpOri" style="'+sel+'">'+opt('file','Theo tệp')+opt('port','Dọc')+opt('land','Ngang')+'</select></label></div>'+
          '<div style="margin-bottom:10px"><label style="'+lab+'"><span>'+esc(tr('Lề'))+'</span><select id="epPpMar" style="'+sel+'">'+opt('file','Theo tệp')+opt('5','Hẹp (5 mm)')+opt('10','Thường (10 mm)')+opt('20','Rộng (20 mm)')+opt('c','Nhập mm…')+'</select></label></div>'+
          '<div id="epPpCus" style="display:none;margin-bottom:10px"><div style="font-size:12px;color:#51627a;margin-bottom:4px">'+esc(tr('Lề từng cạnh (mm)'))+'</div><div style="display:flex;gap:8px">'+num('epPpL')+num('epPpT')+num('epPpR')+num('epPpB')+'</div></div>'+
          (file.sheet?'<div style="display:flex;gap:10px;margin-bottom:10px"><label style="'+lab+'"><span>'+esc(tr('Co giãn'))+'</span><select id="epPpSc" style="'+sel+'">'+opt('file','Theo tệp')+opt('width','Vừa chiều ngang')+opt('pct','Tỉ lệ %')+'</select></label>'+
            '<label id="epPpPctW" style="'+lab+';display:none"><span>%</span><input id="epPpPct" type="number" min="25" max="100" step="5" inputmode="numeric" style="'+sel+'"></label></div>':'')+
          '<div style="display:flex;gap:10px;margin-top:14px"><button type="button" id="epPpNo" style="flex:1;border:0;border-radius:12px;padding:13px;background:#e9eef6;color:#1b2b4b;font:700 15px Roboto,system-ui,sans-serif">'+esc(tr('Đóng'))+'</button>'+
          '<button type="button" id="epPpGo" style="flex:1.4;border:0;border-radius:12px;padding:13px;background:#e53935;color:#fff;font:700 15px Roboto,system-ui,sans-serif">'+esc(tr('Xuất PDF'))+'</button></div>';
        ov.appendChild(box);document.body.appendChild(ov);
        const $$=id=>box.querySelector('#'+id),names={epPpL:'Trái',epPpT:'Trên',epPpR:'Phải',epPpB:'Dưới'};
        Object.keys(names).forEach(k=>{$$(k).previousElementSibling.textContent=tr(names[k]);});
        const fm=file.m,fill=m=>{$$('epPpL').value=r1(m.l);$$('epPpT').value=r1(m.t);$$('epPpR').value=r1(m.r);$$('epPpB').value=r1(m.b);};
        $$('epPpPaper').value=file.paper;$$('epPpOri').value='file';
        $$('epPpMar').value=sv.m||'file';
        fill(sv.m==='c'&&sv.c?sv.c:fm);
        if(file.sheet){$$('epPpSc').value=sv.s||'file';$$('epPpPct').value=sv.pct||100;}
        const sync=()=>{
          const m=$$('epPpMar').value;$$('epPpCus').style.display=m==='c'?'':'none';
          if(m!=='c'){const v=m==='file'?fm:{l:+m,t:+m,r:+m,b:+m};fill(v);}
          if(file.sheet)$$('epPpPctW').style.display=$$('epPpSc').value==='pct'?'':'none';
        };
        $$('epPpMar').addEventListener('change',()=>{if($$('epPpMar').value==='c')fill(fm);sync();});
        if(file.sheet)$$('epPpSc').addEventListener('change',sync);
        sync();if(sv.m==='c'&&sv.c)fill(sv.c);
        const done=v=>{try{ov.remove();}catch(_){}G.__epPrintBack=null;res(v);};
        G.__epPrintBack=()=>done(null);
        ov.addEventListener('click',e=>{if(e.target===ov)done(null);});
        $$('epPpNo').addEventListener('click',()=>done(null));
        $$('epPpGo').addEventListener('click',()=>{
          const clamp=v=>Math.max(0,Math.min(50,isFinite(+v)?+v:0)),mSel=$$('epPpMar').value;
          const m={l:clamp($$('epPpL').value),t:clamp($$('epPpT').value),r:clamp($$('epPpR').value),b:clamp($$('epPpB').value)};
          const o={paper:$$('epPpPaper').value,orient:$$('epPpOri').value==='file'?null:$$('epPpOri').value,m:mSel==='file'?null:m};
          if(file.sheet){const sc=$$('epPpSc').value;o.scale=sc==='file'?null:sc;if(sc==='pct')o.pct=Math.max(25,Math.min(100,+$$('epPpPct').value||100));}
          saveOpt({m:mSel,c:m,s:file.sheet?$$('epPpSc').value:sv.s,pct:file.sheet?(+$$('epPpPct').value||100):sv.pct});
          done(o);
        });
      });
    }
    /* Back của Android khi đang mở hộp thoại → đóng */
    const pbk=G.easyHandleBack;
    G.easyHandleBack=function(){if(G.__epPrintBack){G.__epPrintBack();return true;}return pbk?pbk.apply(this,arguments):false;};
    G.easyPrintDialog=printDialog;
    /* true = đã xử lý (giao cho bộ in của Android, hoặc người dùng bấm Đóng) */
    G.easyPrintDoc=async function(doc,isSheet,base){
      const A=G.AndroidPrint;if(!A||(typeof A.printHtml4!=='function'&&typeof A.printHtml!=='function'))return false;
      try{
        const d0=await easyPrintBuild(doc,isSheet,{});if(!d0)return false;
        const ov=await printDialog(d0.file);if(!ov)return true;
        const r=await easyPrintBuild(doc,isSheet,ov);if(!r)return false;
        showNotice(tr('Chọn “Lưu thành PDF” ở hộp thoại in.'),7000);
        const T10=v=>Math.round(v*10);
        /* 4.1: lề TRÁI/PHẢI đặt bằng CSS (padding của body) nên luôn đúng dù bộ in bỏ qua lề tối thiểu; bộ in chỉ nhận lề trái/phải = 0 để không bị cộng đôi.
           Lề TRÊN/DƯỚI: vừa khai trong @page vừa báo cho bộ in (nơi nào áp dụng thì dùng, không cộng dồn). */
        const mm=v=>(Math.round(Math.max(0,+v||0)*10)/10)+'mm';
        r.html=r.html.replace('</head>','<style>@page{margin:'+mm(r.m.t)+' 0 '+mm(r.m.b)+' 0}html,body{margin:0!important}body{box-sizing:border-box;padding:0 '+mm(r.m.r)+' 0 '+mm(r.m.l)+'!important}</style></head>');
        if(typeof A.printHtml4==='function')A.printHtml4(r.html,String(base||'EasyPDF'),r.paper,!!r.landscape,0,T10(r.m.t),0,T10(r.m.b));
        else A.printHtml(r.html,String(base||'EasyPDF'),r.paper,!!r.landscape,0);   /* APK cũ: lề do CSS lo */
        return true;
      }catch(e){console.error('In bằng Android lỗi, dùng đường ảnh:',e);return false;}
    };
  })(window);
  /* ================= HẾT v3.27 MODULE print ================= */
  /* ================= v3.26: MODULE emf — DỰNG ẢNH EMF (Enhanced Metafile) BẰNG CANVAS =================
     Trình duyệt / WebView không hiển thị được .emf; Word hay lưu bảng Excel, sơ đồ, biểu đồ dán vào dưới dạng EMF → trước đây bị MẤT (ảnh hỏng/trống).
     Bộ dựng này phát lại các bản ghi GDI cần thiết:
       đối tượng: bút (CREATEPEN/EXTCREATEPEN), cọ (CREATEBRUSHINDIRECT), phông (EXTCREATEFONTINDIRECTW), đối tượng có sẵn (stock), SELECT/DELETE
       trạng thái: SAVEDC/RESTOREDC, màu chữ/nền, chế độ nền, căn chữ, kiểu ánh xạ + cửa sổ/khung nhìn, phép biến đổi thế giới, cắt (INTERSECTCLIPRECT)
       vẽ: MOVETOEX/LINETO, RECTANGLE, ROUNDRECT, ELLIPSE, POLYGON/POLYLINE (16/32 bit), POLYBEZIER(TO) 16, POLYPOLYGON/POLYPOLYLINE 16,
           đường dẫn (BEGINPATH/ENDPATH/FILLPATH/STROKEPATH/STROKEANDFILLPATH/CLOSEFIGURE), BITBLT (ô tô PATCOPY/BLACKNESS/WHITENESS và ảnh DIB), STRETCHDIBITS, EXTTEXTOUTW
     Chưa hỗ trợ: EMF+ (chỉ phát phần EMF dự phòng), ALPHABLEND, hiệu ứng phức tạp, phối cảnh.
     API: emfRender(u8, widthPx) → canvas   (null nếu không phải EMF)   emfToPngUrl(u8, widthPx) → Promise<blob URL>   emfSize(u8) → {w,h,ratio} */
  (function(G){
    'use strict';
    const I32=(b,p)=>b[p]|(b[p+1]<<8)|(b[p+2]<<16)|(b[p+3]<<24),U32=(b,p)=>I32(b,p)>>>0,I16=(b,p)=>((b[p]|(b[p+1]<<8))<<16)>>16,U16=(b,p)=>b[p]|(b[p+1]<<8);
    const F32=(b,p)=>new DataView(b.buffer,b.byteOffset+p,4).getFloat32(0,true);
    const rgb=c=>'rgb('+(c&255)+','+((c>>>8)&255)+','+((c>>>16)&255)+')';
    function emfSize(u){
      if(!u||u.length<88||U32(u,0)!==1||U32(u,40)!==0x464D4520)return null;
      const bl=I32(u,8),bt=I32(u,12),br=I32(u,16),bb=I32(u,20),fl=I32(u,24),ft=I32(u,28),fr=I32(u,32),fb=I32(u,36);
      const w=br-bl+1,h=bb-bt+1,fw=fr-fl,fh=fb-ft;
      return{bl,bt,w:Math.max(1,w),h:Math.max(1,h),ratio:(fw>0&&fh>0)?fw/fh:w/h,devW:I32(u,72),devH:I32(u,76),mmW:I32(u,80),mmH:I32(u,84)};
    }
    const STOCK={0:{k:'brush',c:'#fff'},1:{k:'brush',c:'#c0c0c0'},2:{k:'brush',c:'#808080'},3:{k:'brush',c:'#404040'},4:{k:'brush',c:'#000'},5:{k:'brush',c:null},
      6:{k:'pen',c:'#fff',w:1},7:{k:'pen',c:'#000',w:1},8:{k:'pen',c:null,w:0},10:{k:'font'},11:{k:'font'},12:{k:'font'},13:{k:'font'},14:{k:'font'},16:{k:'font'},17:{k:'font'},18:{k:'brush',c:'#fff'},19:{k:'pen',c:'#000',w:1}};
    function emfRender(u,widthPx){
      const sz=emfSize(u);if(!sz)return null;
      const S=Math.max(.1,widthPx/sz.w),cw=Math.max(1,Math.round(sz.w*S)),ch=Math.max(1,Math.round(sz.h*S));
      const cv=document.createElement('canvas');cv.width=cw;cv.height=ch;
      const ctx=cv.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,cw,ch);
      ctx.setTransform(S,0,0,S,-sz.bl*S,-sz.bt*S);
      const objs=[];
      const newDC=()=>({wo:[0,0],we:[1,1],vo:[0,0],ve:[1,1],map:1,wt:[1,0,0,1,0,0],pen:{c:'#000',w:1,style:0},brush:{c:'#fff'},font:{h:-16,face:'Times New Roman',weight:400,it:false,ul:false},
        tc:'#000',bc:'#fff',bm:2,ta:0,pos:[0,0],clip:[],fillMode:1,path:null,pathOpen:false});
      let dc=newDC();const stack=[];
      const lg2dev=(x,y)=>{
        const a=dc.wt;let X=a[0]*x+a[2]*y+a[4],Y=a[1]*x+a[3]*y+a[5];
        if(dc.map===7||dc.map===8){X=(X-dc.wo[0])*dc.ve[0]/(dc.we[0]||1)+dc.vo[0];Y=(Y-dc.wo[1])*dc.ve[1]/(dc.we[1]||1)+dc.vo[1];}
        else if(dc.map!==1){X=(X-dc.wo[0])+dc.vo[0];Y=(Y-dc.wo[1])+dc.vo[1];}
        else{X=X-dc.wo[0]+dc.vo[0];Y=Y-dc.wo[1]+dc.vo[1];}
        return[X,Y];
      };
      const scX=()=>{const a=dc.wt;const s=Math.hypot(a[0],a[1]);return((dc.map===7||dc.map===8)?Math.abs(dc.ve[0]/(dc.we[0]||1)):1)*s;};
      const scY=()=>{const a=dc.wt;const s=Math.hypot(a[2],a[3]);return((dc.map===7||dc.map===8)?Math.abs(dc.ve[1]/(dc.we[1]||1)):1)*s;};
      const withClip=fn=>{ctx.save();for(const r of dc.clip){ctx.beginPath();ctx.rect(r[0],r[1],r[2]-r[0],r[3]-r[1]);ctx.clip();}fn();ctx.restore();};
      const penOn=()=>dc.pen&&dc.pen.c&&dc.pen.style!==5;
      const applyPen=()=>{const w=Math.max(1,(dc.pen.w||0)*(scX()+scY())/2);ctx.lineWidth=w;ctx.strokeStyle=dc.pen.c;ctx.lineJoin='miter';ctx.lineCap='butt';
        const st=dc.pen.style&15;ctx.setLineDash(st===1?[w*3,w]:st===2?[w,w]:st===3?[w*3,w,w,w]:st===4?[w*3,w,w,w,w,w]:[]);};
      const fillPath=()=>{if(dc.brush&&dc.brush.c){ctx.fillStyle=dc.brush.c;ctx.fill(dc.fillMode===2?'nonzero':'evenodd');}};
      const strokePath=()=>{if(penOn()){applyPen();ctx.stroke();}};
      const polyPts=(b,p,n,s16,mapPt)=>{const pts=[];for(let i=0;i<n;i++){const x=s16?I16(b,p+i*4):I32(b,p+i*8),y=s16?I16(b,p+i*4+2):I32(b,p+i*8+4);pts.push(lg2dev(x,y));}return pts;};
      const drawPoly=(pts,closed,fill)=>{if(pts.length<1)return;withClip(()=>{ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i][0],pts[i][1]);if(closed)ctx.closePath();if(fill&&closed)fillPath();strokePath();});};
      const rectDev=(l,t,r,b2)=>{const p=lg2dev(l,t),q=lg2dev(r,b2);return[Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1])];};
      function dib(b,offBmi,cbBmi,offBits,cbBits){
        try{
          const h=offBmi;const hs=U32(b,h),bw=I32(b,h+4),bh0=I32(b,h+8),bpp=U16(b,h+14),comp=U32(b,h+16),used=U32(b,h+32);
          const bh=Math.abs(bh0),top=bh0>0;if(bw<=0||bh<=0||bw*bh>3e7)return null;
          const out=document.createElement('canvas');out.width=bw;out.height=bh;const c2=out.getContext('2d'),img=c2.createImageData(bw,bh),d=img.data;
          const palN=bpp<=8?(used||(1<<bpp)):0,pal=[];for(let i=0;i<palN;i++){const q=h+hs+i*4;pal.push([b[q+2],b[q+1],b[q]]);}
          const rowB=((bw*bpp+31)>>5)<<2,base=offBits;
          for(let y=0;y<bh;y++){const sy=top?bh-1-y:y,ro=base+sy*rowB;
            for(let x=0;x<bw;x++){let r,g,bl,a=255;
              if(bpp===32){const q=ro+x*4;bl=b[q];g=b[q+1];r=b[q+2];a=comp===3?b[q+3]:255;}
              else if(bpp===24){const q=ro+x*3;bl=b[q];g=b[q+1];r=b[q+2];}
              else if(bpp===8){const c=pal[b[ro+x]]||[0,0,0];r=c[0];g=c[1];bl=c[2];}
              else if(bpp===4){const v=b[ro+(x>>1)],i=(x&1)?(v&15):(v>>4),c=pal[i]||[0,0,0];r=c[0];g=c[1];bl=c[2];}
              else if(bpp===1){const v=(b[ro+(x>>3)]>>(7-(x&7)))&1,c=pal[v]||[v?255:0,v?255:0,v?255:0];r=c[0];g=c[1];bl=c[2];}
              else return null;
              const o=(y*bw+x)*4;d[o]=r;d[o+1]=g;d[o+2]=bl;d[o+3]=a;}}
          c2.putImageData(img,0,0);return out;
        }catch(_){return null;}
      }
      let p=0,guard=0;
      while(p+8<=u.length&&guard++<400000){
        const t=U32(u,p),sz2=U32(u,p+4);if(sz2<8||p+sz2>u.length+3)break;const q=p+8;
        try{switch(t){
          case 14:p=u.length;break;
          case 9:dc.we=[I32(u,q),I32(u,q+4)];break;case 10:dc.wo=[I32(u,q),I32(u,q+4)];break;
          case 11:dc.ve=[I32(u,q),I32(u,q+4)];break;case 12:dc.vo=[I32(u,q),I32(u,q+4)];break;
          case 17:dc.map=U32(u,q);break;
          case 18:dc.bm=U32(u,q);break;case 22:dc.ta=U32(u,q);break;case 24:dc.tc=rgb(U32(u,q));break;case 25:dc.bc=rgb(U32(u,q));break;
          case 19:dc.fillMode=U32(u,q);break;
          case 33:stack.push(JSON.parse(JSON.stringify(dc)));break;
          case 34:{let n=I32(u,q);if(n>0)n=-n;if(n===0)n=-1;for(let k=0;k<-n;k++){const s=stack.pop();if(s)dc=s;}break;}
          case 35:{dc.wt=[F32(u,q),F32(u,q+4),F32(u,q+8),F32(u,q+12),F32(u,q+16),F32(u,q+20)];break;}
          case 36:{const m=[F32(u,q),F32(u,q+4),F32(u,q+8),F32(u,q+12),F32(u,q+16),F32(u,q+20)],mode=U32(u,q+24),a=dc.wt;
            const mul=(A,B)=>[A[0]*B[0]+A[1]*B[2],A[0]*B[1]+A[1]*B[3],A[2]*B[0]+A[3]*B[2],A[2]*B[1]+A[3]*B[3],A[4]*B[0]+A[5]*B[2]+B[4],A[4]*B[1]+A[5]*B[3]+B[5]];
            dc.wt=mode===1?[1,0,0,1,0,0]:mode===2?mul(m,a):mode===3?mul(a,m):mode===4?m:a;break;}
          case 27:dc.pos=[I32(u,q),I32(u,q+4)];break;
          case 54:{const a=lg2dev(dc.pos[0],dc.pos[1]),b2=lg2dev(I32(u,q),I32(u,q+4));dc.pos=[I32(u,q),I32(u,q+4)];
            if(dc.path)dc.path.push(['L',b2]);else if(penOn())withClip(()=>{ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b2[0],b2[1]);strokePath();});break;}
          case 30:{const r=rectDev(I32(u,q),I32(u,q+4),I32(u,q+8),I32(u,q+12));dc.clip=dc.clip.concat([r]);break;}
          case 38:{const ih=U32(u,q),st=U32(u,q+4),w=I32(u,q+8);objs[ih]={k:'pen',c:(st&15)===5?null:rgb(U32(u,q+16)),w,style:st&15};break;}
          case 95:{const ih=U32(u,q),pst=U32(u,q+28),w=U32(u,q+32),col=U32(u,q+40);objs[ih]={k:'pen',c:(pst&15)===5?null:rgb(col),w,style:pst&15};break;}
          case 39:{const ih=U32(u,q),st=U32(u,q+4),col=U32(u,q+8);objs[ih]={k:'brush',c:(st===1)?null:rgb(col),style:st};break;}
          case 82:{const ih=U32(u,q);const o=q+4;let face='';for(let i=0;i<32;i++){const ch=U16(u,o+28+i*2);if(!ch)break;face+=String.fromCharCode(ch);}
            objs[ih]={k:'font',h:I32(u,o),weight:I32(u,o+16),it:!!u[o+20],ul:!!u[o+21],so:!!u[o+22],face:face||'Times New Roman'};break;}
          case 37:{const ih=U32(u,q);let o;if(ih&0x80000000)o=STOCK[ih&0x7fffffff];else o=objs[ih];
            if(o){if(o.k==='pen')dc.pen={c:o.c,w:o.w,style:o.style||0};else if(o.k==='brush')dc.brush={c:o.c};else if(o.k==='font'&&o.face)dc.font=o;}break;}
          case 40:{objs[U32(u,q)]=null;break;}
          case 43:{const r=rectDev(I32(u,q),I32(u,q+4),I32(u,q+8),I32(u,q+12));withClip(()=>{ctx.beginPath();ctx.rect(r[0],r[1],r[2]-r[0],r[3]-r[1]);fillPath();strokePath();});break;}
          case 44:{const r=rectDev(I32(u,q),I32(u,q+4),I32(u,q+8),I32(u,q+12)),cx=I32(u,q+16)*scX()/2,cy=I32(u,q+20)*scY()/2;
            withClip(()=>{ctx.beginPath();if(ctx.roundRect)ctx.roundRect(r[0],r[1],r[2]-r[0],r[3]-r[1],[Math.abs(cx)]);else ctx.rect(r[0],r[1],r[2]-r[0],r[3]-r[1]);fillPath();strokePath();});break;}
          case 42:{const r=rectDev(I32(u,q),I32(u,q+4),I32(u,q+8),I32(u,q+12));withClip(()=>{ctx.beginPath();ctx.ellipse((r[0]+r[2])/2,(r[1]+r[3])/2,(r[2]-r[0])/2,(r[3]-r[1])/2,0,0,Math.PI*2);fillPath();strokePath();});break;}
          case 3:{const n=U32(u,q+16);drawPoly(polyPts(u,q+20,n,false),true,true);break;}
          case 4:{const n=U32(u,q+16);drawPoly(polyPts(u,q+20,n,false),false,false);break;}
          case 86:{const n=U32(u,q+16);drawPoly(polyPts(u,q+20,n,true),true,true);break;}
          case 87:{const n=U32(u,q+16);drawPoly(polyPts(u,q+20,n,true),false,false);break;}
          case 91:case 92:{const np=U32(u,q+16),tot=U32(u,q+20);let o=q+24;const cnts=[];for(let i=0;i<np;i++){cnts.push(U32(u,o));o+=4;}
            const polys=[];for(const c of cnts){polys.push(polyPts(u,o,c,true));o+=c*4;}
            withClip(()=>{ctx.beginPath();for(const pl of polys){if(!pl.length)continue;ctx.moveTo(pl[0][0],pl[0][1]);for(let i=1;i<pl.length;i++)ctx.lineTo(pl[i][0],pl[i][1]);if(t===91)ctx.closePath();}if(t===91)fillPath();strokePath();});break;}
          case 85:case 88:{const n=U32(u,q+16),pts=polyPts(u,q+20,n,true);
            withClip(()=>{ctx.beginPath();let i=0;if(t===85){ctx.moveTo(pts[0][0],pts[0][1]);i=1;}else{const s=lg2dev(dc.pos[0],dc.pos[1]);ctx.moveTo(s[0],s[1]);}
              for(;i+2<pts.length+(t===85?0:0);i+=3)ctx.bezierCurveTo(pts[i][0],pts[i][1],pts[i+1][0],pts[i+1][1],pts[i+2][0],pts[i+2][1]);fillPath();strokePath();});
            if(pts.length)dc.pos=[0,0];break;}
          case 59:dc.path=[];break;case 60:{break;}
          case 61:if(dc.path)dc.path.push(['Z']);break;
          case 62:case 63:case 64:{
            if(dc.path){withClip(()=>{ctx.beginPath();for(const s of dc.path){if(s[0]==='M')ctx.moveTo(s[1][0],s[1][1]);else if(s[0]==='L')ctx.lineTo(s[1][0],s[1][1]);else if(s[0]==='Z')ctx.closePath();}
              if(t===62||t===63)fillPath();if(t===63||t===64)strokePath();});}dc.path=null;break;}
          case 76:{ /* BITBLT */
            const xD=I32(u,q+16),yD=I32(u,q+20),cx=I32(u,q+24),cy=I32(u,q+28),rop=U32(u,q+32),offBmi=U32(u,q+76),cbBmi=U32(u,q+80),offBits=U32(u,q+84),cbBits=U32(u,q+88);
            const r=rectDev(xD,yD,xD+cx,yD+cy);
            if(cbBmi>0&&cbBits>0){const im=dib(u,p+offBmi,cbBmi,p+offBits,cbBits);if(im)withClip(()=>{ctx.imageSmoothingEnabled=true;ctx.drawImage(im,r[0],r[1],r[2]-r[0],r[3]-r[1]);});}
            else if(rop===0x00F00021||rop===0x005A0049||rop===0x00A50065){if(dc.brush&&dc.brush.c)withClip(()=>{ctx.fillStyle=dc.brush.c;ctx.fillRect(r[0],r[1],r[2]-r[0],r[3]-r[1]);});}
            else if(rop===0x00000042)withClip(()=>{ctx.fillStyle='#000';ctx.fillRect(r[0],r[1],r[2]-r[0],r[3]-r[1]);});
            else if(rop===0x00FF0062)withClip(()=>{ctx.fillStyle='#fff';ctx.fillRect(r[0],r[1],r[2]-r[0],r[3]-r[1]);});
            break;}
          case 81:{ /* STRETCHDIBITS */
            const xD=I32(u,q+16),yD=I32(u,q+20),xS=I32(u,q+24),yS=I32(u,q+28),cxS=I32(u,q+32),cyS=I32(u,q+36),offBmi=U32(u,q+40),cbBmi=U32(u,q+44),offBits=U32(u,q+48),cbBits=U32(u,q+52),cxD=I32(u,q+68),cyD=I32(u,q+72);
            const im=dib(u,p+offBmi,cbBmi,p+offBits,cbBits);const r=rectDev(xD,yD,xD+cxD,yD+cyD);
            if(im)withClip(()=>{ctx.imageSmoothingEnabled=true;ctx.drawImage(im,xS,yS,cxS||im.width,cyS||im.height,r[0],r[1],r[2]-r[0],r[3]-r[1]);});break;}
          case 84:{ /* EXTTEXTOUTW */
            const rx=I32(u,q+28),ry=I32(u,q+32),n=U32(u,q+36),offS=U32(u,q+40),opt=U32(u,q+44),rl=I32(u,q+48),rt=I32(u,q+52),rr=I32(u,q+56),rb=I32(u,q+60),offDx=U32(u,q+64);
            let s='';for(let i=0;i<n;i++)s+=String.fromCharCode(U16(u,p+offS+i*2));
            if(!s.trim()&&!(opt&2))break;
            const f=dc.font,fh=Math.abs(f.h||16)*scY(),a=lg2dev(rx,ry);
            let dxSum=0;if(offDx&&n>0){for(let i=0;i<n;i++)dxSum+=I32(u,p+offDx+i*4);dxSum*=scX();}
            withClip(()=>{
              if((opt&2)&&(rr>rl)){const r=rectDev(rl,rt,rr,rb);ctx.fillStyle=dc.bc;ctx.fillRect(r[0],r[1],r[2]-r[0],r[3]-r[1]);}
              if(opt&4){const r=rectDev(rl,rt,rr,rb);ctx.beginPath();ctx.rect(r[0],r[1],r[2]-r[0],r[3]-r[1]);ctx.clip();}
              ctx.font=(f.it?'italic ':'')+(f.weight>=600?'bold ':'')+Math.max(1,fh)+'px "'+f.face.replace(/"/g,'')+'","Liberation Serif","Times New Roman",serif';
              ctx.fillStyle=dc.tc;
              const al=dc.ta&6,vb=dc.ta&24;
              ctx.textBaseline=vb===24?'alphabetic':vb===8?'bottom':'top';
              ctx.textAlign='left';
              const mw=ctx.measureText(s).width;let x=a[0];
              const tw=dxSum>0?dxSum:mw;
              if(al===6)x-=tw/2;else if(al===2)x-=tw;
              ctx.save();ctx.translate(x,a[1]);
              if(dxSum>0&&mw>0&&Math.abs(dxSum/mw-1)>0.02&&Math.abs(dxSum/mw-1)<0.6)ctx.scale(dxSum/mw,1);
              ctx.fillText(s,0,0);
              if(f.ul){const uw=dxSum>0?dxSum:mw;ctx.fillRect(0,fh*(vb===24?0.12:0.95),uw,Math.max(1,fh/16));}
              ctx.restore();
            });break;}
          default:break;
        }}catch(e){}
        p+=sz2;
      }
      return cv;
    }
    async function emfToPngUrl(u,widthPx){
      const cv=emfRender(u,widthPx);if(!cv)return null;
      const blob=await new Promise(r=>cv.toBlob(r,'image/png'));if(!blob)return null;
      return URL.createObjectURL(blob);
    }
    G.emfRender=emfRender;G.emfSize=emfSize;G.emfToPngUrl=emfToPngUrl;
  })(typeof window!=='undefined'?window:globalThis);
  /* ================= HẾT v3.26 MODULE emf ================= */
  /* ================= v3.27 MODULE emfplus — DỰNG EMF+ (GDI+) BẰNG CANVAS =================
     EMF+ là phần mở rộng của EMF dùng bộ vẽ GDI+: màu trong suốt (alpha), khử răng cưa, tô chuyển sắc, đường dẫn/Bézier, phép biến đổi, chữ Unicode.
     Phát lại các bản ghi: đối tượng (cọ đặc/hatch/chuyển sắc tuyến tính, bút, đường dẫn, phông, định dạng chữ, ảnh điểm ảnh thô), Clear, Fill/Draw Rects·Polygon·Lines·Ellipse·Pie·Arc·Path·Beziers·
     Curves·ClosedCurves, DrawString, DrawImage(Points) với ảnh bitmap thô, Save/Restore, Begin/EndContainer, World/Page transform, Clip (rect/path/region đơn giản).
     Chưa hỗ trợ: cọ Texture/PathGradient (xấp xỉ bằng màu đặc), ảnh nén PNG/JPEG và metafile lồng nhau (cần giải mã bất đồng bộ), vùng cắt phức hợp, bản ghi TS/driver string.
     Dùng khi tệp có bản ghi VẼ EMF+ và không dùng EmfPlusGetDC (Excel hay dùng GetDC: phần vẽ thật nằm ở bản ghi GDI → bộ dựng EMF cũ lo).
     API: emfplusInfo(u8) → {has,draw,getdc,dual,dpiX,dpiY}   emfplusRender(u8, widthPx) → canvas | null */
  (function(G){
    'use strict';
    const U16=(b,p)=>b[p]|(b[p+1]<<8),I16=(b,p)=>((b[p]|(b[p+1]<<8))<<16)>>16,U32=(b,p)=>((b[p]|(b[p+1]<<8)|(b[p+2]<<16)|(b[p+3]<<24))>>>0),I32=(b,p)=>(b[p]|(b[p+1]<<8)|(b[p+2]<<16)|(b[p+3]<<24));
    const F32=(b,p)=>new DataView(b.buffer,b.byteOffset+p,4).getFloat32(0,true);
    const argb=v=>'rgba('+((v>>>16)&255)+','+((v>>>8)&255)+','+(v&255)+','+((v>>>24)/255).toFixed(4)+')';
    const utf16=(b,p,n)=>{let s='';for(let i=0;i<n;i++)s+=String.fromCharCode(U16(b,p+i*2));return s;};
    function emfplusInfo(u){
      const r={has:false,draw:false,getdc:false,dual:false,dpiX:96,dpiY:96};
      let p=0;
      while(p+8<=u.length){
        const t=U32(u,p),s=U32(u,p+4);if(s<8||p+s>u.length)break;
        if(t===70&&s>=16&&U32(u,p+12)===0x2B464D45){
          let q=p+16;const end=p+s;
          while(q+12<=end){const rt=U16(u,q),fl=U16(u,q+2),sz=U32(u,q+4);if(sz<12||q+sz>end)break;
            if(rt===0x4001){r.has=true;r.dual=!!(fl&1);r.dpiX=U32(u,q+20)||96;r.dpiY=U32(u,q+24)||96;}
            else if(rt===0x4004)r.getdc=true;
            else if((rt>=0x4009&&rt<=0x401C)||rt===0x4036||rt===0x4037)r.draw=true;
            q+=sz;}
        }
        if(t===14)break;p+=s;
      }
      return r;
    }
    const mul=(a,b)=>[a[0]*b[0]+a[1]*b[2],a[0]*b[1]+a[1]*b[3],a[2]*b[0]+a[3]*b[2],a[2]*b[1]+a[3]*b[3],a[4]*b[0]+a[5]*b[2]+b[4],a[4]*b[1]+a[5]*b[3]+b[5]];
    function emfplusRender(u,widthPx){
      const info=emfplusInfo(u);if(!info.has||!info.draw||info.getdc)return null;
      const sz=G.emfSize&&G.emfSize(u);if(!sz)return null;
      const S=Math.max(.1,widthPx/sz.w),cw=Math.max(1,Math.round(sz.w*S)),ch=Math.max(1,Math.round(sz.h*S));
      if(cw*ch>3e7)return null;
      const cv=document.createElement('canvas');cv.width=cw;cv.height=ch;
      const ctx=cv.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,cw,ch);
      const dpi=info.dpiX,unitPx=un=>({0:1,1:1,2:1,3:dpi/72,4:dpi,5:dpi/300,6:dpi/25.4}[un]||1);
      let W=[1,0,0,1,0,0],unit=2,pscale=1,clips=[];
      const stack={},objs={},cont={};
      const pk=()=>unitPx(unit)*pscale;
      const canvasM=()=>{const k=S*pk();return [k*W[0],k*W[1],k*W[2],k*W[3],k*W[4]-S*sz.bl,k*W[5]-S*sz.bt];};
      const setT=()=>{const m=canvasM();ctx.setTransform(m[0],m[1],m[2],m[3],m[4],m[5]);};
      const addClip=(path,mode)=>{
        const m=canvasM(),pth=new Path2D();pth.addPath(path,new DOMMatrix([m[0],m[1],m[2],m[3],m[4],m[5]]));
        if(mode===0)clips=[pth];else if(mode===1)clips.push(pth);else if(mode===2)clips=[pth];   /* hợp/xor/loại trừ: xấp xỉ */
      };
      const draw=fn=>{ctx.save();ctx.setTransform(1,0,0,1,0,0);for(const c of clips)ctx.clip(c);setT();try{fn();}finally{ctx.restore();}};
      /* ---- đối tượng ---- */
      function readBrush(b,p){
        const type=U32(b,p+4),o={type};p+=8;
        if(type===0)o.color=argb(U32(b,p));
        else if(type===1){const st=U32(b,p),fg=U32(b,p+4),bg=U32(b,p+8);o.color=argb((fg&0x00FFFFFF)|(((fg>>>24)+(bg>>>24))>>1<<24));o.hatch=st;}
        else if(type===4){
          const fl=U32(b,p);const rc=[F32(b,p+8),F32(b,p+12),F32(b,p+16),F32(b,p+20)],c1=U32(b,p+24),c2=U32(b,p+28);let q=p+40;
          o.rect=rc;o.c1=argb(c1);o.c2=argb(c2);o.tr=null;o.stops=null;
          if(fl&2){o.tr=[F32(b,q),F32(b,q+4),F32(b,q+8),F32(b,q+12),F32(b,q+16),F32(b,q+20)];q+=24;}
          if(fl&4){const n=U32(b,q);q+=4;const pos=[],cols=[];for(let i=0;i<n;i++)pos.push(F32(b,q+i*4));q+=n*4;for(let i=0;i<n;i++)cols.push(argb(U32(b,q+i*4)));o.stops=pos.map((x,i)=>[x,cols[i]]);}
          else if(fl&8){const n=U32(b,q);q+=4;const pos=[],fac=[];for(let i=0;i<n;i++)pos.push(F32(b,q+i*4));q+=n*4;for(let i=0;i<n;i++)fac.push(F32(b,q+i*4));o.blend=pos.map((x,i)=>[x,fac[i]]);}
          o.color=o.c1;
        }
        else if(type===3){const fl=U32(b,p);o.color=argb(U32(b,p+8));}   /* PathGradient: lấy màu tâm */
        else o.color='rgba(128,128,128,.5)';
        return o;
      }
      function brushStyle(br){
        if(!br)return null;
        if(br.type===4&&br.rect){
          const [x,y,w,h]=br.rect;let x1=x,y1=y,x2=x+w,y2=y;
          if(br.tr){const t=br.tr,f=(px,py)=>[px*t[0]+py*t[2]+t[4],px*t[1]+py*t[3]+t[5]];[x1,y1]=f(x1,y1);[x2,y2]=f(x2,y2);}
          const g=ctx.createLinearGradient(x1,y1,x2,y2);
          if(br.stops)br.stops.forEach(s=>{try{g.addColorStop(Math.max(0,Math.min(1,s[0])),s[1]);}catch(_){}});
          else{g.addColorStop(0,br.c1);g.addColorStop(1,br.c2);}
          return g;
        }
        return br.color;
      }
      const brushOf=(id,isColor)=>isColor?{type:0,color:argb(id>>>0)}:objs[id&255];
      function readPath(b,p){
        const n=U32(b,p+4),fl=U32(b,p+8);p+=12;const pts=[];const comp=!!(fl&0x4000);
        for(let i=0;i<n;i++){if(comp){pts.push([I16(b,p),I16(b,p+2)]);p+=4;}else{pts.push([F32(b,p),F32(b,p+4)]);p+=8;}}
        const types=[];for(let i=0;i<n;i++)types.push(b[p+i]);
        const path=new Path2D();let i=0,start=null;
        while(i<n){const t=types[i]&7;
          if(t===0){path.moveTo(pts[i][0],pts[i][1]);start=pts[i];i++;}
          else if(t===1){path.lineTo(pts[i][0],pts[i][1]);if(types[i]&0x80)path.closePath();i++;}
          else if(t===3){if(i+2<n){path.bezierCurveTo(pts[i][0],pts[i][1],pts[i+1][0],pts[i+1][1],pts[i+2][0],pts[i+2][1]);if(types[i+2]&0x80)path.closePath();}i+=3;}
          else i++;}
        return path;
      }
      function readPen(b,p){
        const fl=U32(b,p+8),w=F32(b,p+16);let q=p+20;const o={w,cap:'butt',join:'miter',dash:null,miter:10,offset:0};
        if(fl&1)q+=24;
        if(fl&2){o.cap=['butt','square','round'][U32(b,q)]||'butt';q+=4;}
        if(fl&4)q+=4;
        if(fl&8){o.join=['miter','bevel','round','miter'][U32(b,q)]||'miter';q+=4;}
        if(fl&0x10){o.miter=F32(b,q);q+=4;}
        let ls=0;if(fl&0x20){ls=U32(b,q);q+=4;}
        if(fl&0x40)q+=4;
        if(fl&0x80){o.offset=F32(b,q);q+=4;}
        if(fl&0x100){const n=U32(b,q);q+=4;o.dash=[];for(let i=0;i<n;i++)o.dash.push(F32(b,q+i*4));q+=n*4;}
        if(fl&0x200)q+=4;
        if(fl&0x400){const n=U32(b,q);q+=4+n*4;}
        if(fl&0x800){const n=U32(b,q);q+=4+n;}
        if(fl&0x1000){const n=U32(b,q);q+=4+n;}
        if(!o.dash&&ls){o.ls=ls;}
        o.brush=readBrush(b,q);return o;
      }
      function applyPen(pen){
        const k=S*pk()*Math.hypot(W[0],W[1])||1;let w=pen.w;if(!(w>0))w=1/k;
        ctx.lineWidth=w;ctx.lineCap=pen.cap;ctx.lineJoin=pen.join;ctx.miterLimit=pen.miter||10;ctx.strokeStyle=brushStyle(pen.brush)||'#000';
        let d=pen.dash;if(!d&&pen.ls)d=[[],[3,1],[1,1],[3,1,1,1],[3,1,1,1,1,1]][pen.ls===5?0:pen.ls]||[];
        ctx.setLineDash(d?d.map(x=>x*w):[]);ctx.lineDashOffset=(pen.offset||0)*w;
      }
      const strokeWith=(pen,path)=>{if(!pen)return;applyPen(pen);ctx.stroke(path);};
      const fillWith=(br,path,rule)=>{const s=brushStyle(br);if(!s)return;ctx.fillStyle=s;ctx.fill(path,rule||'evenodd');};
      /* ảnh bitmap điểm ảnh thô → canvas */
      function readImage(b,p,len){
        const type=U32(b,p+4);
        if(type===1){const w=I32(b,p+8),h=I32(b,p+12),stride=I32(b,p+16),fmt=U32(b,p+20),bt=U32(b,p+24);
          if(bt!==0||w<=0||h<=0||w*h>2e7)return null;
          const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),id=x.createImageData(w,h),d=id.data,base=p+28;
          const bpp=(fmt>>8)&255;
          for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++){const o=base+yy*stride+xx*(bpp>>3),q=(yy*w+xx)*4;
            if(bpp===32){d[q]=b[o+2];d[q+1]=b[o+1];d[q+2]=b[o];d[q+3]=(fmt&0x40000)?b[o+3]:255;}
            else if(bpp===24){d[q]=b[o+2];d[q+1]=b[o+1];d[q+2]=b[o];d[q+3]=255;}
            else return null;}
          x.putImageData(id,0,0);return c;}
        return null;
      }
      /* ---- phát lại ---- */
      let p=0,ok=true;
      const rects=(b,q,n,comp)=>{const a=[];for(let i=0;i<n;i++){if(comp){a.push([I16(b,q),I16(b,q+2),I16(b,q+4),I16(b,q+6)]);q+=8;}else{a.push([F32(b,q),F32(b,q+4),F32(b,q+8),F32(b,q+12)]);q+=16;}}return a;};
      const points=(b,q,n,comp)=>{const a=[];for(let i=0;i<n;i++){if(comp){a.push([I16(b,q),I16(b,q+2)]);q+=4;}else{a.push([F32(b,q),F32(b,q+4)]);q+=8;}}return a;};
      const polyPath=(pts,close)=>{const pa=new Path2D();pts.forEach((t,i)=>i?pa.lineTo(t[0],t[1]):pa.moveTo(t[0],t[1]));if(close)pa.closePath();return pa;};
      const splinePath=(pts,tension,close)=>{   /* spline Cardinal → Bézier */
        const pa=new Path2D(),n=pts.length;if(n<2){return pa;}const T=tension/3;pa.moveTo(pts[0][0],pts[0][1]);
        const P=i=>pts[close?((i%n)+n)%n:Math.max(0,Math.min(n-1,i))];const m=close?n:n-1;
        for(let i=0;i<m;i++){const p0=P(i-1),p1=P(i),p2=P(i+1),p3=P(i+2);
          pa.bezierCurveTo(p1[0]+T*(p2[0]-p0[0]),p1[1]+T*(p2[1]-p0[1]),p2[0]-T*(p3[0]-p1[0]),p2[1]-T*(p3[1]-p1[1]),p2[0],p2[1]);}
        if(close)pa.closePath();return pa;};
      const ellipse=(r)=>{const pa=new Path2D();pa.ellipse(r[0]+r[2]/2,r[1]+r[3]/2,Math.abs(r[2]/2),Math.abs(r[3]/2),0,0,Math.PI*2);return pa;};
      const pieArc=(r,st,sw,pie)=>{const pa=new Path2D(),cx=r[0]+r[2]/2,cy=r[1]+r[3]/2,rx=Math.abs(r[2]/2),ry=Math.abs(r[3]/2),a0=st*Math.PI/180,a1=(st+sw)*Math.PI/180;
        if(pie)pa.moveTo(cx,cy);pa.ellipse(cx,cy,rx,ry,0,a0,a1,sw<0);if(pie)pa.closePath();return pa;};
      while(p+8<=u.length&&ok){
        const t=U32(u,p),s=U32(u,p+4);if(s<8||p+s>u.length)break;
        if(t===70&&s>=16&&U32(u,p+12)===0x2B464D45){
          let q=p+16;const end=p+s;
          while(q+12<=end){
            const rt=U16(u,q),fl=U16(u,q+2),sz2=U32(u,q+4);if(sz2<12||q+sz2>end)break;const d=q+12,comp=!!(fl&0x4000),sBit=!!(fl&0x8000);
            try{switch(rt){
              case 0x4008:{const id=fl&255,ty=(fl>>8)&127;
                if(ty===1)objs[id]=readBrush(u,d);else if(ty===2)objs[id]=readPen(u,d);else if(ty===3)objs[id]=readPath(u,d);
                else if(ty===5)objs[id]={img:readImage(u,d,sz2-12)};
                else if(ty===6){const n=U32(u,d+20);objs[id]={font:{em:F32(u,d+4),unit:U32(u,d+8),style:U32(u,d+12),name:utf16(u,d+24,n)}};}
                else if(ty===7){objs[id]={fmt:{align:U32(u,d+12),line:U32(u,d+16)}};}
                else if(ty===4){objs[id]={region:true};}
                break;}
              case 0x4009:ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cw,ch);ctx.fillStyle=argb(U32(u,d));ctx.fillRect(0,0,cw,ch);ctx.restore();break;
              case 0x400A:{const br=brushOf(U32(u,d),sBit),n=U32(u,d+4),rs=rects(u,d+8,n,comp);draw(()=>rs.forEach(r=>{const pa=new Path2D();pa.rect(r[0],r[1],r[2],r[3]);fillWith(br,pa);}));break;}
              case 0x400B:{const pen=objs[fl&255],n=U32(u,d),rs=rects(u,d+4,n,comp);draw(()=>rs.forEach(r=>{const pa=new Path2D();pa.rect(r[0],r[1],r[2],r[3]);strokeWith(pen,pa);}));break;}
              case 0x400C:{const br=brushOf(U32(u,d),sBit),n=U32(u,d+4),pts=points(u,d+8,n,comp);draw(()=>fillWith(br,polyPath(pts,true)));break;}
              case 0x400D:{const pen=objs[fl&255],n=U32(u,d),pts=points(u,d+4,n,comp);draw(()=>strokeWith(pen,polyPath(pts,!!(fl&0x2000))));break;}
              case 0x400E:{const br=brushOf(U32(u,d),sBit),r=rects(u,d+4,1,comp)[0];draw(()=>fillWith(br,ellipse(r)));break;}
              case 0x400F:{const pen=objs[fl&255],r=rects(u,d,1,comp)[0];draw(()=>strokeWith(pen,ellipse(r)));break;}
              case 0x4010:{const br=brushOf(U32(u,d),sBit),st=F32(u,d+4),sw=F32(u,d+8),r=rects(u,d+12,1,comp)[0];draw(()=>fillWith(br,pieArc(r,st,sw,true)));break;}
              case 0x4011:{const pen=objs[fl&255],st=F32(u,d),sw=F32(u,d+4),r=rects(u,d+8,1,comp)[0];draw(()=>strokeWith(pen,pieArc(r,st,sw,true)));break;}
              case 0x4012:{const pen=objs[fl&255],st=F32(u,d),sw=F32(u,d+4),r=rects(u,d+8,1,comp)[0];draw(()=>strokeWith(pen,pieArc(r,st,sw,false)));break;}
              case 0x4014:{const br=brushOf(U32(u,d),sBit),pa=objs[fl&255];if(pa instanceof Path2D)draw(()=>fillWith(br,pa));break;}
              case 0x4015:{const pen=objs[U32(u,d)&255],pa=objs[fl&255];if(pa instanceof Path2D)draw(()=>strokeWith(pen,pa));break;}
              case 0x4037:{const pen=objs[U32(u,d)&255],br=objs[U32(u,d+4)&255],pa=objs[fl&255];if(pa instanceof Path2D)draw(()=>{fillWith(br,pa);strokeWith(pen,pa);});break;}
              case 0x4016:{const br=brushOf(U32(u,d),sBit),tn=F32(u,d+4),n=U32(u,d+8),pts=points(u,d+12,n,comp);draw(()=>fillWith(br,splinePath(pts,tn,true)));break;}
              case 0x4017:{const pen=objs[fl&255],tn=F32(u,d),n=U32(u,d+4),pts=points(u,d+8,n,comp);draw(()=>strokeWith(pen,splinePath(pts,tn,true)));break;}
              case 0x4018:{const pen=objs[fl&255],tn=F32(u,d),n=U32(u,d+12),pts=points(u,d+16,n,comp);draw(()=>strokeWith(pen,splinePath(pts,tn,false)));break;}
              case 0x4019:{const pen=objs[fl&255],n=U32(u,d),pts=points(u,d+4,n,comp),pa=new Path2D();pa.moveTo(pts[0][0],pts[0][1]);for(let i=1;i+2<n;i+=3)pa.bezierCurveTo(pts[i][0],pts[i][1],pts[i+1][0],pts[i+1][1],pts[i+2][0],pts[i+2][1]);draw(()=>strokeWith(pen,pa));break;}
              case 0x401C:{
                const br=brushOf(U32(u,d),sBit),fo=objs[fl&255],fm=objs[U32(u,d+4)&255],n=U32(u,d+8),r=[F32(u,d+12),F32(u,d+16),F32(u,d+20),F32(u,d+24)],str=utf16(u,d+28,n);
                if(!fo||!fo.font)break;const f=fo.font,devPx=f.em*unitPx(f.unit===0?unit:f.unit),px=devPx/pk();
                draw(()=>{ctx.font=((f.style&2)?'italic ':'')+((f.style&1)?'bold ':'')+Math.max(.5,px)+'px "'+f.name+'",Arial,"Liberation Sans",sans-serif';
                  ctx.fillStyle=brushStyle(br)||'#000';ctx.textBaseline='top';
                  const al=fm&&fm.fmt?fm.fmt.align:0,ln=fm&&fm.fmt?fm.fmt.line:0;
                  const lines=str.split(/\r?\n/);ctx.textAlign=al===1?'center':al===2?'right':'left';
                  const tx=al===1?r[0]+r[2]/2:al===2?r[0]+r[2]:r[0],lh=px*1.2,th=lh*lines.length;
                  let ty=ln===1?r[1]+(r[3]-th)/2:ln===2?r[1]+r[3]-th:r[1];
                  lines.forEach((L,i)=>ctx.fillText(L,tx,ty+i*lh));});
                break;}
              case 0x401A:case 0x401B:{
                const im=objs[fl&255];if(!im||!im.img)break;
                const sr=[F32(u,d+8),F32(u,d+12),F32(u,d+16),F32(u,d+20)];
                if(rt===0x401A){const r=rects(u,d+24,1,comp)[0];draw(()=>ctx.drawImage(im.img,sr[0],sr[1],sr[2],sr[3],r[0],r[1],r[2],r[3]));}
                else{const n=U32(u,d+24),pt=points(u,d+28,Math.min(3,n),comp);if(pt.length>=3)draw(()=>{ctx.save();ctx.transform((pt[1][0]-pt[0][0])/sr[2],(pt[1][1]-pt[0][1])/sr[2],(pt[2][0]-pt[0][0])/sr[3],(pt[2][1]-pt[0][1])/sr[3],pt[0][0],pt[0][1]);ctx.drawImage(im.img,sr[0],sr[1],sr[2],sr[3],0,0,sr[2],sr[3]);ctx.restore();});}
                break;}
              case 0x4025:stack[U32(u,d)]={W:W.slice(),unit,pscale,clips:clips.slice()};break;
              case 0x4026:{const st=stack[U32(u,d)];if(st){W=st.W;unit=st.unit;pscale=st.pscale;clips=st.clips;}break;}
              case 0x4027:{cont[U32(u,d+32)]={W:W.slice(),unit,pscale,clips:clips.slice()};
                const dr=rects(u,d,1,false)[0],sr=rects(u,d+16,1,false)[0];
                if(sr[2]&&sr[3])W=mul([dr[2]/sr[2],0,0,dr[3]/sr[3],dr[0]-sr[0]*dr[2]/sr[2],dr[1]-sr[1]*dr[3]/sr[3]],W);break;}
              case 0x4028:cont[U32(u,d)]={W:W.slice(),unit,pscale,clips:clips.slice()};break;
              case 0x4029:{const st=cont[U32(u,d)];if(st){W=st.W;unit=st.unit;pscale=st.pscale;clips=st.clips;}break;}
              case 0x402A:W=[F32(u,d),F32(u,d+4),F32(u,d+8),F32(u,d+12),F32(u,d+16),F32(u,d+20)];break;
              case 0x402B:W=[1,0,0,1,0,0];break;
              case 0x402C:{const M=[F32(u,d),F32(u,d+4),F32(u,d+8),F32(u,d+12),F32(u,d+16),F32(u,d+20)];W=(fl&0x2000)?mul(W,M):mul(M,W);break;}
              case 0x402D:{const M=[1,0,0,1,F32(u,d),F32(u,d+4)];W=(fl&0x2000)?mul(W,M):mul(M,W);break;}
              case 0x402E:{const M=[F32(u,d),0,0,F32(u,d+4),0,0];W=(fl&0x2000)?mul(W,M):mul(M,W);break;}
              case 0x402F:{const a=F32(u,d)*Math.PI/180,M=[Math.cos(a),Math.sin(a),-Math.sin(a),Math.cos(a),0,0];W=(fl&0x2000)?mul(W,M):mul(M,W);break;}
              case 0x4030:unit=fl&255;pscale=F32(u,d)||1;break;
              case 0x4031:clips=[];break;
              case 0x4032:{const r=rects(u,d,1,comp)[0],pa=new Path2D();pa.rect(r[0],r[1],r[2],r[3]);addClip(pa,(fl>>8)&15);break;}
              case 0x4033:{const pa=objs[fl&255];if(pa instanceof Path2D)addClip(pa,(fl>>8)&15);break;}
              case 0x4034:break;   /* vùng cắt phức hợp: bỏ qua */
              default:break;}}catch(e){console.warn('EMF+ 0x'+rt.toString(16),e);}
            q+=sz2;}
        }
        if(t===14)break;p+=s;
      }
      return cv;
    }
    G.emfplusInfo=emfplusInfo;G.emfplusRender=emfplusRender;
  })(window);
  /* ================= HẾT v3.27 MODULE emfplus ================= */
  /* ================= v3.27 MODULE wmf — DỰNG ẢNH WMF (Windows Metafile) BẰNG CANVAS =================
     Công thức MathType / Equation Editor trong Word được lưu dưới dạng WMF (+ OLE) → trước đây hiện khung "Hình vector (EMF/WMF) — mở bằng Word để xem".
     Phát lại các bản ghi GDI: bút/cọ/phông, chọn/xoá đối tượng, SAVEDC/RESTOREDC, màu chữ/nền, căn chữ, cửa sổ/khung nhìn, đường thẳng/đa giác/hình chữ nhật/elip,
     TEXTOUT/EXTTEXTOUT (có bảng đổi phông Symbol → Unicode cho dấu toán học). Ảnh bitmap nhúng trong WMF do metafileBitmap xử lý trước.
     API: wmfRender(u8, widthPx) → canvas | null    wmfSize(u8) → {w,h,inch}     easyMetaPng(u8, maxW?) → data:image/png | null (tự nhận EMF/WMF) */
  (function(G){
    'use strict';
    const I16=(b,p)=>((b[p]|(b[p+1]<<8))<<16)>>16,U16=(b,p)=>b[p]|(b[p+1]<<8),U32=(b,p)=>(b[p]|(b[p+1]<<8)|(b[p+2]<<16)|(b[p+3]<<24))>>>0;
    const rgb=c=>'rgb('+(c&255)+','+((c>>>8)&255)+','+((c>>>16)&255)+')';
    /* Adobe Symbol → Unicode */
    const SYM={};
    (function(){
      const a=' !∀#∃%&∋()∗+,−./0123456789:;<=>?≅ΑΒΧΔΕΦΓΗΙϑΚΛΜΝΟΠΘΡΣΤΥςΩΞΨΖ[∴]⊥_\u203Eαβχδεφγηιϕκλμνοπθρστυϖωξψζ{|}∼';
      for(let i=0;i<a.length;i++)SYM[0x20+i]=a[i];
      const b='€ϒ′≤⁄∞ƒ♣♦♥♠↔←↑→↓°±″≥×∝∂•÷≠≡≈…⏐⎯↵ℵℑℜ℘⊗⊕∅∩∪⊃⊇⊄⊂⊆∈∉∠∇®©™∏√⋅¬∧∨⇔⇐⇑⇒⇓◊〈®©™∑⎛⎜⎝⎡⎢⎣⎧⎨⎩⎪ 〉∫⌠⎮⌡⎞⎟⎠⎤⎥⎦⎫⎬⎭';
      const idx=[];for(let i=0xA0;i<=0xFE;i++)idx.push(i);
      let k=0;for(const ch of b){while(k<idx.length&&idx[k]===0xF0&&ch!==' '&&false)k++;SYM[idx[k++]]=ch;}
      SYM[0xF0]=' ';
    })();
    function wmfSize(u){
      if(!u||u.length<40)return null;
      if(U32(u,0)===0x9AC6CDD7){const l=I16(u,6),t=I16(u,8),r=I16(u,10),b=I16(u,12),inch=U16(u,14)||1440;return{w:Math.max(1,Math.abs(r-l)),h:Math.max(1,Math.abs(b-t)),l:Math.min(l,r),t:Math.min(t,b),inch,placeable:true,start:22};}
      if(U16(u,0)<=2&&U16(u,2)===9)return{w:0,h:0,l:0,t:0,inch:1440,placeable:false,start:0};
      return null;
    }
    function wmfRender(u,widthPx){
      const sz=wmfSize(u);if(!sz)return null;
      const hdr=sz.start+U16(u,sz.start+2)*2;
      /* 1) quét trước để lấy cửa sổ (không có đầu placeable thì dùng cửa sổ làm khung) */
      let wo=[0,0],we=[0,0],p=hdr;
      while(p+6<=u.length){const n=U32(u,p)*2,fn=U16(u,p+4);if(n<6||p+n>u.length)break;
        if(fn===0x020B){wo=[I16(u,p+8),I16(u,p+6)];}else if(fn===0x020C){we=[I16(u,p+8),I16(u,p+6)];}
        if(fn===0)break;p+=n;}
      let bw=sz.w,bh=sz.h,bl=sz.l,bt=sz.t;
      if(!sz.placeable){if(!we[0]||!we[1])return null;bw=Math.abs(we[0]);bh=Math.abs(we[1]);bl=Math.min(wo[0],wo[0]+we[0]);bt=Math.min(wo[1],wo[1]+we[1]);}
      const S=Math.max(.05,widthPx/bw),cw=Math.max(1,Math.round(bw*S)),ch=Math.max(1,Math.round(bh*S));
      if(cw*ch>3e7)return null;
      const cv=document.createElement('canvas');cv.width=cw;cv.height=ch;
      const ctx=cv.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,cw,ch);
      /* trạng thái GDI */
      const newDC=()=>({wo:[0,0],we:[0,0],vo:[0,0],ve:[0,0],pen:{c:'#000',w:1,style:0},brush:{c:'#fff',style:0},font:{h:-16,face:'Times New Roman',weight:400,it:false,ul:false,so:false,cs:0},tc:'#000',bc:'#fff',bm:2,ta:0,pos:[0,0],fillMode:1});
      let dc=newDC();dc.wo=wo.slice();dc.we=we.slice();const stack=[],objs=[];
      const addObj=o=>{let i=0;while(objs[i]&&objs[i].k!=='free')i++;objs[i]=o;};
      const tx=x=>{const e=dc.we[0]||bw;return (x-dc.wo[0])*(sz.placeable||!dc.we[0]?cw/(dc.we[0]||bw):cw/dc.we[0])+(dc.we[0]<0?cw:0)-(sz.placeable&&dc.we[0]?0:0);};
      /* ánh xạ logic → ảnh: dùng cửa sổ hiện tại; nếu chưa có thì dùng khung placeable */
      const X=x=>{const e=dc.we[0]||(sz.placeable?bw:0)||1,o=(dc.we[0]?dc.wo[0]:bl);return (x-o)*cw/e+(e<0?cw:0)-(sz.placeable&&!dc.we[0]?0:0);};
      const Y=y=>{const e=dc.we[1]||(sz.placeable?bh:0)||1,o=(dc.we[1]?dc.wo[1]:bt);return (y-o)*ch/e+(e<0?ch:0);};
      const sx=()=>Math.abs(cw/(dc.we[0]||bw||1)),sy=()=>Math.abs(ch/(dc.we[1]||bh||1));
      const penOn=()=>dc.pen&&dc.pen.c&&dc.pen.style!==5;
      const applyPen=()=>{const w=Math.max(1,(dc.pen.w||0)*(sx()+sy())/2);ctx.lineWidth=w;ctx.strokeStyle=dc.pen.c;ctx.lineJoin='miter';ctx.lineCap='butt';
        const st=dc.pen.style&15;ctx.setLineDash(st===1?[w*3,w]:st===2?[w,w]:st===3?[w*3,w,w,w]:st===4?[w*3,w,w,w,w,w]:[]);};
      const brushOn=()=>dc.brush&&dc.brush.c&&dc.brush.style!==1;
      const strokeFill=(close)=>{if(close&&brushOn()){ctx.fillStyle=dc.brush.c;ctx.fill(dc.fillMode===2?'nonzero':'evenodd');}if(penOn()){applyPen();ctx.stroke();}};
      const pts=(p0,n)=>{const a=[];for(let i=0;i<n;i++)a.push([X(I16(u,p0+i*4)),Y(I16(u,p0+i*4+2))]);return a;};
      const poly=(a,close)=>{if(a.length<1)return;ctx.beginPath();ctx.moveTo(a[0][0],a[0][1]);for(let i=1;i<a.length;i++)ctx.lineTo(a[i][0],a[i][1]);if(close)ctx.closePath();strokeFill(close);};
      const decode=(bytes,font)=>{
        const sym=font.cs===2||/^(symbol|mt extra|mt symbol|mathematica|wingdings)/i.test(font.face);let s='';
        const isSym=/^symbol|^mt symbol/i.test(font.face)||font.cs===2&&!/mt extra/i.test(font.face);
        for(const c of bytes){if(isSym&&SYM[c]!==undefined)s+=SYM[c];else if(c>=0x80&&c<0xA0){s+=String.fromCharCode([8364,129,8218,402,8222,8230,8224,8225,710,8240,352,8249,338,141,381,143,144,8216,8217,8220,8221,8226,8211,8212,732,8482,353,8250,339,157,382,376][c-0x80]||c);}else s+=String.fromCharCode(c);}
        return s;};
      const fontCss=(f)=>{const px=Math.max(1,Math.abs(f.h)*sy());
        let fam=f.face||'Times New Roman';
        const generic=/times|symbol|mt extra|cambria|georgia|serif/i.test(fam)?'"Times New Roman","Liberation Serif",Times,serif':'Arial,"Liberation Sans",Helvetica,sans-serif';
        if(/^(symbol|mt extra|mt symbol)/i.test(fam))fam='"Times New Roman","Liberation Serif",Times,serif'; else fam='"'+fam+'",'+generic;
        return (f.it?'italic ':'')+(f.weight>=600?'bold ':'')+px.toFixed(2)+'px '+fam;};
      const drawText=(x,y,bytes,dxs)=>{
        const f=dc.font,str=decode(bytes,f);if(!str)return;
        const upd=!!(dc.ta&1);if(upd){x=dc.pos[0];y=dc.pos[1];}
        ctx.save();ctx.font=fontCss(f);ctx.fillStyle=dc.tc;ctx.textBaseline='alphabetic';
        const px=Math.abs(f.h)*sy(),asc=px*.89,al=dc.ta&6;let X0=X(x),Y0=Y(y);
        const base=(dc.ta&24)===24?0:((dc.ta&8)?-px*.22:asc);          // baseline | bottom | top
        const w=ctx.measureText(str).width;
        if(al===6)X0-=w/2;else if(al===2)X0-=w;
        if(f.esc){ctx.translate(X0,Y0);ctx.rotate(-f.esc*Math.PI/1800);X0=0;Y0=0;}
        if(dxs&&dxs.length>=str.length&&dxs.every(d=>d>=0)){let cx=X0;for(let i=0;i<str.length;i++){ctx.fillText(str[i],cx,Y0+base);cx+=dxs[i]*sx();}}
        else ctx.fillText(str,X0,Y0+base);
        if(f.ul){ctx.fillRect(X0,Y0+base+px*.1,w,Math.max(1,px*.05));}
        ctx.restore();
        if(upd){let adv=0;if(dxs&&dxs.length>=str.length)adv=dxs.slice(0,str.length).reduce((a,b)=>a+b,0);else adv=w/(sx()||1);dc.pos=[dc.pos[0]+adv,dc.pos[1]];}};
      p=hdr;
      while(p+6<=u.length){
        const n=U32(u,p)*2,fn=U16(u,p+4);if(n<6||p+n>u.length)break;const q=p+6;
        try{switch(fn){
          case 0x020B:dc.wo=[I16(u,q+2),I16(u,q)];break;
          case 0x020C:dc.we=[I16(u,q+2),I16(u,q)];break;
          case 0x020D:dc.vo=[I16(u,q+2),I16(u,q)];break;
          case 0x020E:dc.ve=[I16(u,q+2),I16(u,q)];break;
          case 0x0102:dc.bm=U16(u,q);break;
          case 0x0201:dc.bc=rgb(U32(u,q));break;
          case 0x0209:dc.tc=rgb(U32(u,q));break;
          case 0x012E:dc.ta=U16(u,q);break;
          case 0x0106:dc.fillMode=U16(u,q);break;
          case 0x001E:stack.push(JSON.parse(JSON.stringify(dc)));break;
          case 0x0127:{const k=I16(u,q);if(stack.length){const t=k<0?stack.length+k:stack.length-1;const s=stack[Math.max(0,Math.min(stack.length-1,t))];stack.length=Math.max(0,Math.min(stack.length-1,t));dc=s;}break;}
          case 0x02FC:{const st=U16(u,q),c=U32(u,q+2);addObj({k:'brush',c:st===1?null:rgb(c),style:st});break;}
          case 0x02FA:{const st=U16(u,q)&15,w=I16(u,q+2),c=U32(u,q+6);addObj({k:'pen',c:st===5?null:rgb(c),w:w||1,style:st});break;}
          case 0x02FB:{const h=I16(u,q),esc=I16(u,q+4),wt=I16(u,q+8),it=u[q+10],ul=u[q+11],cs=u[q+13];let face='';for(let i=q+18;i<p+n&&u[i];i++)face+=String.fromCharCode(u[i]);
            addObj({k:'font',h,esc,weight:wt||400,it:!!it,ul:!!ul,cs,face});break;}
          case 0x00F7:case 0x0142:addObj({k:'misc'});break;case 0x0234:break;
          case 0x012D:{const o=objs[U16(u,q)];if(o){if(o.k==='brush')dc.brush=o;else if(o.k==='pen')dc.pen=o;else if(o.k==='font')dc.font=o;}break;}
          case 0x01F0:{const i=U16(u,q);if(objs[i])objs[i]={k:'free'};break;}
          case 0x0214:dc.pos=[I16(u,q+2),I16(u,q)];break;
          case 0x0213:{const x=I16(u,q+2),y=I16(u,q);if(penOn()){ctx.beginPath();ctx.moveTo(X(dc.pos[0]),Y(dc.pos[1]));ctx.lineTo(X(x),Y(y));applyPen();ctx.stroke();}dc.pos=[x,y];break;}
          case 0x0325:poly(pts(q+2,U16(u,q)),false);break;
          case 0x0324:poly(pts(q+2,U16(u,q)),true);break;
          case 0x0538:{const np=U16(u,q);let o=q+2+np*2;for(let i=0;i<np;i++){const c=U16(u,q+2+i*2);poly(pts(o,c),true);o+=c*4;}break;}
          case 0x041B:{const b=I16(u,q),r=I16(u,q+2),t=I16(u,q+4),l=I16(u,q+6);ctx.beginPath();ctx.rect(Math.min(X(l),X(r)),Math.min(Y(t),Y(b)),Math.abs(X(r)-X(l)),Math.abs(Y(b)-Y(t)));strokeFill(true);break;}
          case 0x061C:{const b=I16(u,q+4),r=I16(u,q+6),t=I16(u,q+8),l=I16(u,q+10);ctx.beginPath();ctx.rect(Math.min(X(l),X(r)),Math.min(Y(t),Y(b)),Math.abs(X(r)-X(l)),Math.abs(Y(b)-Y(t)));strokeFill(true);break;}
          case 0x0418:{const b=I16(u,q),r=I16(u,q+2),t=I16(u,q+4),l=I16(u,q+6);ctx.beginPath();ctx.ellipse((X(l)+X(r))/2,(Y(t)+Y(b))/2,Math.abs(X(r)-X(l))/2,Math.abs(Y(b)-Y(t))/2,0,0,Math.PI*2);strokeFill(true);break;}
          case 0x0521:{const len=U16(u,q),bytes=u.subarray(q+2,q+2+len),o=q+2+((len+1)&~1),y=I16(u,o),x=I16(u,o+2);drawText(x,y,bytes);break;}
          case 0x0A32:{const y=I16(u,q),x=I16(u,q+2),len=I16(u,q+4),opt=U16(u,q+6);let o=q+8;if(opt&6)o+=8;const bytes=u.subarray(o,o+len);o+=(len+1)&~1;
            const dxs=[];if(o+len*2<=p+n)for(let i=0;i<len;i++)dxs.push(I16(u,o+i*2));drawText(x,y,bytes,dxs);break;}
          default:break;}}catch(e){}
        if(fn===0)break;p+=n;
      }
      return cv;
    }
    function isEmf(u){return u&&u.length>88&&U32(u,0)===1&&U32(u,40)===0x464D4520;}
    /* tự nhận EMF/WMF → PNG data URL; maxW = độ rộng ảnh tối đa (điểm ảnh) */
    function easyMetaPng(u8,maxW){
      try{
        let c=null;
        if(isEmf(u8)){const s=G.emfSize&&emfSize(u8);if(!s||!G.emfRender)return null;const w=Math.min(maxW||1600,Math.max(200,Math.round(s.w)));const W2=Math.min(maxW||1600,Math.max(w,600));
          c=(G.emfplusRender&&emfplusRender(u8,W2))||emfRender(u8,W2);}   /* EMF+ có lệnh vẽ → bộ dựng GDI+; còn lại (kể cả EMF+ dùng GetDC) → bộ dựng GDI */
        else{const s=wmfSize(u8);if(!s)return null;const px=Math.max(24,s.w/s.inch*96*4);c=wmfRender(u8,Math.min(maxW||1600,Math.max(120,px)));}
        if(!c)return null;const url=c.toDataURL('image/png');c.width=c.height=1;return url;
      }catch(e){console.warn('Dựng EMF/WMF lỗi:',e);return null;}
    }
    /* kích thước hiển thị (px ở 96 dpi) theo khung của chính tệp EMF/WMF */
    function easyMetaInfo(u8){
      try{
        if(isEmf(u8)){const s=emfSize(u8);if(!s)return null;const k=(s.mmW&&s.devW)?(s.mmW/s.devW)/25.4*96:96/96;return{w:Math.max(1,Math.round(s.w*k)),h:Math.max(1,Math.round(s.h*k))};}
        const s=wmfSize(u8);return s?{w:Math.max(1,Math.round(s.w/s.inch*96)),h:Math.max(1,Math.round(s.h/s.inch*96))}:null;
      }catch(_){return null;}
    }
    /* tuỳ chọn mammoth: ảnh EMF/WMF → PNG đúng cỡ (chế độ Sửa Word); ảnh khác giữ như mặc định */
    function easyMammothOpts(m){
      return {convertImage:m.images.imgElement(function(im){
        return im.read('base64').then(function(b64){
          let ct=im.contentType||'';
          if(!/^image\//i.test(ct)){try{const bin0=atob(b64.slice(0,400)),u0=new Uint8Array(bin0.length);for(let i=0;i<bin0.length;i++)u0[i]=bin0.charCodeAt(i);const sn=easySniffImg(u0);if(sn)ct={png:'image/png',jpg:'image/jpeg',gif:'image/gif',bmp:'image/bmp',webp:'image/webp',emf:'image/x-emf',wmf:'image/x-wmf',svg:'image/svg+xml'}[sn]||ct;}catch(_){}}
          if(/(x-)?(wmf|emf)|metafile/i.test(ct)){
            try{const bin=atob(b64),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
              const d=easyMetaPng(u),inf=easyMetaInfo(u);
              if(d)return {src:d,style:inf?('width:'+inf.w+'px;height:'+inf.h+'px;vertical-align:middle'):'vertical-align:middle',alt:''};}catch(e){console.warn(e);}
          }
          return {src:'data:'+ct+';base64,'+b64};
        });
      })};
    }
    /* nhận dạng loại ảnh theo NỘI DUNG (Word đôi khi lưu ảnh với đuôi lạ như .tmp) → trả về đuôi chuẩn hoặc '' */
    function easySniffImg(u){
      try{
        if(!u||u.length<12)return '';
        if(u[0]===0x89&&u[1]===0x50&&u[2]===0x4E&&u[3]===0x47)return 'png';
        if(u[0]===0xFF&&u[1]===0xD8&&u[2]===0xFF)return 'jpg';
        if(u[0]===0x47&&u[1]===0x49&&u[2]===0x46&&u[3]===0x38)return 'gif';
        if(u[0]===0x42&&u[1]===0x4D&&u.length>30)return 'bmp';
        if(u[0]===0x52&&u[1]===0x49&&u[2]===0x46&&u[3]===0x46&&u[8]===0x57&&u[9]===0x45&&u[10]===0x42&&u[11]===0x50)return 'webp';
        if((u[0]===0x49&&u[1]===0x49&&u[2]===0x2A&&u[3]===0)||(u[0]===0x4D&&u[1]===0x4D&&u[2]===0&&u[3]===0x2A))return 'tif';
        if(isEmf(u))return 'emf';
        if(U32(u,0)===0x9AC6CDD7||(U16(u,0)<=2&&U16(u,2)===9&&u.length>40))return 'wmf';
        if(u[0]===0x1F&&u[1]===0x8B)return 'gz';
        const h=String.fromCharCode.apply(null,u.subarray(0,Math.min(200,u.length)));if(/<svg[\s>]/i.test(h)||(/^\s*<\?xml/i.test(h)&&/<svg/i.test(h)))return 'svg';
      }catch(_){}
      return '';
    }
    G.easySniffImg=easySniffImg;
    G.wmfRender=wmfRender;G.wmfSize=wmfSize;G.easyMetaPng=easyMetaPng;G.easyMetaInfo=easyMetaInfo;G.easyMammothOpts=easyMammothOpts;
  })(window);