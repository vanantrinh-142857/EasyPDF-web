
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
  })(window);
  /* ================= HẾT v3.33 MODULE stab ================= */