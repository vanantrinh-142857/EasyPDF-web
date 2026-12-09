

  /* ================== v3.14: CHẾ ĐỘ ĐỌC PDF (xếp chữ lại theo bề ngang màn hình) ==================
     Nút 📖 trên thanh PDF (điện thoại). Chữ lấy từ lớp chữ của PDF (pdf.js getTextContent), gom thành dòng → đoạn, đổ ra HTML:
     phóng to bằng nút A−/A+ hoặc CHỤM HAI NGÓN = tăng cỡ chữ, chữ tự xuống dòng, không phải vuốt ngang.
     • Hai cột: tìm khe trắng dọc giữa trang, đọc cột trái trước.   • Vùng giống bảng (≥3 cột chữ thẳng hàng) → giữ dạng ảnh cắt từ trang.
     • Trang scan (không có lớp chữ) → hiện ảnh trang + nút "Nhận dạng chữ" (Tesseract tiếng Việt, chạy ngoại tuyến, nạp khi cần).
     Chỉ để ĐỌC: không sửa, không ghi gì vào PDF. */
  (function(){
    const U=(vi,en)=>{if(typeof LANG!=='string')return en;if(LANG==='vi')return vi;try{const k=String(vi).replace(/\u00a0/g,' ').replace(/\s+/g,' ').trim(),e=I18N[k];if(LANG==='pt'&&typeof I18N_PT!=='undefined'&&I18N_PT[k])return I18N_PT[k];if(e){const v=(LANG==='hi'?(e.hi||I18N_HI[k]):null)||e[LANG]||e.en;if(v)return v;}}catch(_){}return en;};   /* v3.22: tra bảng dịch 8 ngôn ngữ (I18N) trước; chưa có mới dùng bản tiếng Anh viết kèm */
    const VER=(document.querySelector('script[src*="app-01.js"]')||{src:''}).src.split('?')[1]||'';
    const css=document.createElement('style');css.id='rd314css';
    css.textContent=`
#mobileRead{font-size:19px}
#rdView{position:fixed;inset:0;z-index:2147481000;display:none;flex-direction:column;background:var(--rdbg,#fff);color:var(--rdfg,#111827)}
#rdView.show{display:flex}
#rdView.sepia{--rdbg:#f6efdc;--rdfg:#3b2f1e;--rdmut:#7c6a4d;--rdline:#e2d6b8}
#rdView.dark{--rdbg:#111418;--rdfg:#e5e7eb;--rdmut:#94a3b8;--rdline:#2a313b}
#rdBar{display:flex;align-items:center;gap:5px;box-sizing:border-box;width:100%;padding:calc(6px + env(safe-area-inset-top)) 8px 6px;border-bottom:1px solid var(--rdline,#e5e7eb)}
#rdBar button{flex:0 0 auto;height:42px;width:44px;min-width:0;padding:0;border:1px solid var(--rdline,#e5e7eb);border-radius:11px;background:transparent;color:inherit;font:600 15px/1 system-ui,sans-serif}
#rdTitle{flex:1;min-width:0;font:600 13px/1.2 system-ui,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--rdmut,#64748b)}
#rdBody{flex:1;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;padding:10px 16px calc(40px + env(safe-area-inset-bottom));font-size:var(--rdfs,17px);line-height:1.62;font-family:system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans",sans-serif;touch-action:pan-y;overflow-wrap:anywhere}
.rdPage{min-height:120px;padding:6px 0 14px;border-bottom:1px dashed var(--rdline,#e5e7eb)}
.rdNo{font:600 11px/1 system-ui,sans-serif;color:var(--rdmut,#94a3b8);text-align:center;margin:10px 0 12px;letter-spacing:.04em}
.rdPage p{margin:0 0 .75em}
.rdPage h3{margin:.9em 0 .5em;font-size:1.18em;line-height:1.3}
.rdPage .c{text-align:center}
.rdPage .li{padding-left:1.2em;text-indent:-1.2em}
.rdImg{margin:.4em 0 1em;overflow-x:auto;border:1px solid var(--rdline,#e5e7eb);border-radius:8px;background:#fff}
.rdImg img{display:block;width:100%;height:auto}
.rdImg.big img{width:auto;max-width:none}
.rdNote{font:12.5px/1.45 system-ui,sans-serif;color:var(--rdmut,#64748b);margin:.2em 0 .7em}
.rdOcr{display:inline-flex;align-items:center;gap:6px;margin:.2em 0 1em;padding:10px 14px;border:0;border-radius:12px;background:#2563eb;color:#fff;font:700 14px/1 system-ui,sans-serif}
.rdOcr[disabled]{opacity:.6}
.rdWait{color:var(--rdmut,#94a3b8);font:13px/1.4 system-ui,sans-serif;text-align:center;padding:26px 0}`;
    document.head.appendChild(css);

    const S={open:false,fs:17,theme:'',doc:null,io:null,ocr:null,ocrBusy:false};
    try{S.fs=Math.max(13,Math.min(40,+(localStorage.getItem('rd_fs')||17)));S.theme=localStorage.getItem('rd_theme')||'';}catch(_){}
    const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;};
    const say=(m,ms)=>{try{showNotice(m,ms||2500);}catch(_){}};

    /* ---------- dựng dòng / cột / đoạn từ lớp chữ ---------- */
    function linesOf(items,vp){
      const its=[];
      for(const it of items){
        const s=it.str;if(!s||!s.trim())continue;
        const t=it.transform,fs=Math.hypot(t[2],t[3])||it.height||10;
        if(Math.abs(t[1])>Math.abs(t[0])*0.3)continue;                       // chữ xoay: bỏ
        its.push({s:s.normalize('NFC'),x:t[4],y:vp.height-t[5],w:it.width||s.length*fs*0.5,fs});
      }
      its.sort((a,b)=>a.y-b.y||a.x-b.x);
      const lines=[];
      for(const it of its){
        let L=null;
        for(let k=lines.length-1;k>=0&&k>=lines.length-6;k--){if(Math.abs(lines[k].y-it.y)<Math.max(lines[k].fs,it.fs)*0.45){L=lines[k];break;}}
        if(!L){L={y:it.y,fs:it.fs,its:[]};lines.push(L);}
        L.its.push(it);if(it.fs>L.fs)L.fs=it.fs;
      }
      for(const L of lines){
        L.its.sort((a,b)=>a.x-b.x);
        const segs=[];let cur=null;
        for(const it of L.its){
          if(cur&&it.x-(cur.x+cur.w)>L.fs*2.2){segs.push(cur);cur=null;}
          if(!cur)cur={x:it.x,w:it.w,s:it.s,fs:it.fs};
          else{const gap=it.x-(cur.x+cur.w);cur.s+=((gap>L.fs*0.22&&!/\s$/.test(cur.s)&&!/^\s/.test(it.s))?' ':'')+it.s;cur.w=it.x+it.w-cur.x;if(it.fs>cur.fs)cur.fs=it.fs;}
        }
        if(cur)segs.push(cur);
        L.segs=segs;L.x0=segs[0].x;L.x1=segs[segs.length-1].x+segs[segs.length-1].w;
      }
      return lines;
    }
    function gutter(lines,W){                                                   // khe trắng dọc chia 2 cột (nếu có)
      if(lines.length<10)return null;
      const N=120,cover=new Uint16Array(N);let n=0;
      for(const L of lines){n++;for(const sg of L.segs){const a=Math.max(0,Math.floor(sg.x/W*N)),b=Math.min(N-1,Math.floor((sg.x+sg.w)/W*N));for(let k=a;k<=b;k++)cover[k]++;}}
      let best=null;
      for(let k=Math.floor(N*0.3);k<Math.floor(N*0.7);k++){
        if(cover[k]>n*0.08)continue;
        let a=k,b=k;while(a>0&&cover[a-1]<=n*0.08)a--;while(b<N-1&&cover[b+1]<=n*0.08)b++;
        if(!best||b-a>best.b-best.a)best={a,b};k=b;
      }
      if(!best||best.b-best.a<1)return null;
      const gx=(best.a+best.b+1)/2/N*W;let l=0,r=0;
      for(const L of lines){if(L.x1<gx)l++;else if(L.x0>gx)r++;else if(L.segs.some(sg=>sg.x+sg.w<gx)&&L.segs.some(sg=>sg.x>gx)){l++;r++;}}
      return (l>=6&&r>=6)?gx:null;
    }
    const BUL=/^(\s*)([•\-–—·▪■□○●◦✓✔➢➤►]|\(?\d{1,2}[.)]|\(?[a-zđ][.)]|[IVX]{1,4}\.)\s+/;
    function paragraphs(lines,W,body){
      const out=[];let cur=null;
      const left=Math.min(...lines.map(l=>l.x0)),right=Math.max(...lines.map(l=>l.x1)),width=Math.max(1,right-left);
      const flush=()=>{if(cur){out.push(cur);cur=null;}};
      for(let i=0;i<lines.length;i++){
        const L=lines[i],txt=L.segs.map(s=>s.s).join('  ').replace(/\s+/g,' ').trim();if(!txt)continue;
        const prev=i?lines[i-1]:null,gap=prev?L.y-prev.y:0;
        const head=L.fs>=body*1.22&&txt.length<140;
        const center=Math.abs((L.x0+L.x1)/2-(left+right)/2)<width*0.04&&(L.x1-L.x0)<width*0.8&&L.x0-left>width*0.08;
        const bullet=BUL.test(txt);
        let brk=!cur||head||cur.head||bullet||center!==cur.center;
        if(!brk&&prev){
          if(gap>Math.max(prev.fs,L.fs)*1.75)brk=true;                                   // cách dòng lớn
          else if(Math.abs(L.fs-prev.fs)>prev.fs*0.14)brk=true;                         // đổi cỡ chữ
          else if(prev.x1<right-width*0.14&&/[.:;!?…”"»)]$/.test(cur.t))brk=true;       // dòng trước ngắn và đã hết câu
          else if(L.x0-left>L.fs*1.4&&prev.x0-left<L.fs*0.6&&/[.:;!?…”"»]$/.test(cur.t))brk=true; // thụt đầu dòng
        }
        if(brk){flush();cur={t:txt,head,center,bullet};}
        else cur.t+=(/[-‐]$/.test(cur.t)&&/^[a-zà-ỹ]/.test(txt)?'':' ')+txt;
      }
      flush();return out;
    }
    function tableRuns(lines){                                                   // các đoạn dòng liên tiếp trông như bảng
      const runs=[];let a=-1;
      for(let i=0;i<=lines.length;i++){
        const tab=i<lines.length&&lines[i].segs.length>=3;
        if(tab&&a<0)a=i;
        if(!tab&&a>=0){
          let b=i-1;
          // nới: dòng 2 cột kẹp giữa hai dòng bảng vẫn thuộc bảng
          while(b+2<lines.length&&lines[b+1].segs.length>=2&&lines[b+2].segs.length>=3){b+=2;while(b+1<lines.length&&lines[b+1].segs.length>=3)b++;}
          // dòng tiêu đề bảng nằm ngay trên (các ô tiêu đề sát nhau nên chưa được nhận là ≥3 cột) → gộp vào bảng
          if(b-a+1>=3&&a>0){const h=lines[a-1],f=lines[a],x0=Math.min(...lines.slice(a,b+1).map(l=>l.x0)),x1=Math.max(...lines.slice(a,b+1).map(l=>l.x1));
            if(f.y-h.y<Math.max(h.fs,f.fs)*2.6&&h.x0>=x0-(x1-x0)*0.08&&h.x1<=x1+(x1-x0)*0.08&&(h.x1-h.x0)>(x1-x0)*0.55)a--;}
          if(b-a+1>=3)runs.push([a,b]);
          i=b;a=-1;
        }
      }
      return runs;
    }
    async function pageCanvas(page,targetW){
      const v1=page.getViewport({scale:1}),sc=Math.min(3,targetW/v1.width),vp=page.getViewport({scale:sc});
      const cv=document.createElement('canvas');cv.width=Math.round(vp.width);cv.height=Math.round(vp.height);
      await page.render({canvasContext:cv.getContext('2d'),viewport:vp}).promise;return {cv,sc};
    }
    function imgBox(cv,x,y,w,h,note){
      const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));
      c.getContext('2d').drawImage(cv,Math.round(x),Math.round(y),c.width,c.height,0,0,c.width,c.height);
      const box=el('div','rdImg'),im=new Image();im.src=c.toDataURL('image/jpeg',0.86);im.alt='';box.appendChild(im);
      box.onclick=()=>box.classList.toggle('big');
      const f=document.createDocumentFragment();f.appendChild(box);if(note)f.appendChild(el('div','rdNote',note));return f;
    }
    function putParas(host,ps){
      for(const p of ps){const e=el(p.head?'h3':'p',(p.center?'c ':'')+(p.bullet?'li':''),p.t);host.appendChild(e);}
    }
    async function buildPage(n,host){
      const doc=S.doc;if(!doc)return;
      const page=await doc.getPage(n),vp=page.getViewport({scale:1});
      const tc=await page.getTextContent();
      if(S.doc!==doc)return;
      host.textContent='';host.appendChild(el('div','rdNo',U('— Trang ','— Page ')+n+' / '+doc.numPages+' —'));
      const lines=linesOf(tc.items,vp),chars=lines.reduce((a,l)=>a+l.segs.reduce((b,s)=>b+s.s.length,0),0);
      if(chars<25){                                                              // trang scan / chỉ có hình
        const {cv}=await pageCanvas(page,Math.min(1500,Math.max(900,innerWidth*2.2)));
        host._cv=cv;
        host.appendChild(imgBox(cv,0,0,cv.width,cv.height,U('Trang này là ảnh (scan), không có lớp chữ. Chạm ảnh để phóng to.','This page is an image (scan) with no text layer. Tap the image to enlarge.')));
        const b=el('button','rdOcr',U('🔤 Nhận dạng chữ để đọc (ngoại tuyến)','🔤 Recognise text to read (offline)'));b.type='button';b.onclick=()=>ocrPage(n,host,b);host.appendChild(b);
        return;
      }
      const fsAll=[];for(const l of lines)for(const s of l.segs)for(let k=0;k<Math.min(40,s.s.length);k+=8)fsAll.push(l.fs);
      fsAll.sort((a,b)=>a-b);const body=fsAll[fsAll.length>>1]||10;
      // bỏ số trang lẻ loi ở mép trên / dưới
      const keep=lines.filter(l=>{const t=l.segs.map(s=>s.s).join(' ').trim();return !((l.y<vp.height*0.06||l.y>vp.height*0.94)&&/^(trang|page)?\s*[-–]?\s*\d{1,4}\s*([/|]\s*\d{1,4})?\s*[-–]?$/i.test(t));});
      const runs=tableRuns(keep);let shot=null;
      const emitText=(arr)=>{
        if(!arr.length)return;
        const gx=gutter(arr,vp.width);
        if(gx==null){putParas(host,paragraphs(arr,vp.width,body));return;}
        // hai cột: gom vùng liên tiếp; dòng vắt qua khe (tiêu đề) cắt vùng
        let reg=[];
        const flushReg=()=>{if(!reg.length)return;const Lc=[],Rc=[];
          for(const l of reg){const ls=l.segs.filter(s=>s.x+s.w/2<gx),rs=l.segs.filter(s=>s.x+s.w/2>=gx);
            if(ls.length)Lc.push({y:l.y,fs:Math.max(...ls.map(s=>s.fs)),segs:ls,x0:ls[0].x,x1:ls[ls.length-1].x+ls[ls.length-1].w});
            if(rs.length)Rc.push({y:l.y,fs:Math.max(...rs.map(s=>s.fs)),segs:rs,x0:rs[0].x,x1:rs[rs.length-1].x+rs[rs.length-1].w});}
          if(Lc.length)putParas(host,paragraphs(Lc,vp.width,body));if(Rc.length)putParas(host,paragraphs(Rc,vp.width,body));reg=[];};
        for(const l of arr){const cross=l.segs.some(s=>s.x<gx-4&&s.x+s.w>gx+4);if(cross){flushReg();putParas(host,paragraphs([l],vp.width,body));}else reg.push(l);}
        flushReg();
      };
      let pos=0;
      for(const [a,b] of runs){
        emitText(keep.slice(pos,a));
        if(!shot)shot=await pageCanvas(page,Math.min(1600,Math.max(1000,innerWidth*2.4)));
        const xs=keep.slice(a,b+1),x0=Math.min(...xs.map(l=>l.x0)),x1=Math.max(...xs.map(l=>l.x1));
        const y0=keep[a].y-keep[a].fs*1.5,y1=keep[b].y+keep[b].fs*0.9,k=shot.sc,pad=6;
        const X=Math.max(0,(x0-pad)*k),Y=Math.max(0,(y0-pad)*k),Wd=Math.min(shot.cv.width-X,(x1-x0+2*pad)*k),Hd=Math.min(shot.cv.height-Y,(y1-y0+2*pad)*k);
        host.appendChild(imgBox(shot.cv,X,Y,Wd,Hd,U('Bảng giữ nguyên dạng ảnh. Chạm để phóng to rồi kéo ngang.','Table kept as an image. Tap to enlarge, then drag sideways.')));
        pos=b+1;
      }
      emitText(keep.slice(pos));
    }

    /* ---------- OCR ngoại tuyến cho trang scan (Tesseract, nạp khi bấm) ---------- */
    async function ocrEngine(progress){
      if(S.ocr)return S.ocr;
      const q=VER?('?'+VER):'';
      if(!window.Tesseract)await new Promise((res,rej)=>{const s=document.createElement('script');s.src='ocr-lib.js'+q;s.onload=res;s.onerror=()=>rej(new Error(U('Thiếu bộ nhận dạng chữ (ocr-lib.js).','OCR engine missing (ocr-lib.js).')));document.head.appendChild(s);});
      const blobUrl=async(u)=>{const r=await fetch(u+q);if(!r.ok)throw new Error(u+' HTTP '+r.status);return URL.createObjectURL(new Blob([await r.arrayBuffer()],{type:'text/javascript'}));};
      const w=await blobUrl('ocr-worker.js'),c=await blobUrl('ocr-core.js');
      const base=location.href.replace(/[?#].*$/,'').replace(/\/[^/]*$/,'');
      const make=window.Tesseract.createWorker('vie',1,{workerPath:w,corePath:c+'#core.js',langPath:base,gzip:true,cacheMethod:'none',workerBlobURL:true,logger:(m)=>{try{progress&&progress(m);}catch(_){}} ,errorHandler:(e)=>console.warn('OCR:',e)});
      S.ocr=await Promise.race([make,new Promise((_,rej)=>setTimeout(()=>rej(new Error(U('Bộ nhận dạng chữ không khởi động được trên máy này.','The OCR engine could not start on this device.'))),90000))]);
      return S.ocr;
    }
    async function ocrPage(n,host,btn){
      if(S.ocrBusy){say(U('Đang nhận dạng trang khác, chờ chút…','Another page is being recognised…'));return;}
      S.ocrBusy=true;btn.disabled=true;const t0=btn.textContent;
      try{
        btn.textContent=U('⏳ Đang nạp bộ nhận dạng…','⏳ Loading the OCR engine…');
        const worker=await ocrEngine((m)=>{if(m.status==='recognizing text')btn.textContent=U('⏳ Đang nhận dạng… ','⏳ Recognising… ')+Math.round((m.progress||0)*100)+'%';});
        btn.textContent=U('⏳ Đang nhận dạng… 0%','⏳ Recognising… 0%');
        let cv=host._cv;if(!cv){const page=await S.doc.getPage(n);cv=(await pageCanvas(page,1500)).cv;}
        const r=await worker.recognize(cv);
        const raw=String(r&&r.data&&r.data.text||'').normalize('NFC');
        const ps=[];let cur='';
        for(let ln of raw.split('\n')){
          ln=ln.replace(/[|¦]+\s*$/,'').replace(/^\s*[|¦]+/,'').replace(/\s+/g,' ').trim();
          if(!ln||/^[|_\-–—=.:;,'`~\s]+$/.test(ln)){if(cur){ps.push(cur);cur='';}continue;}
          if(cur&&(BUL.test(ln)||/[.:;!?]$/.test(cur)&&/^[A-ZÀ-Ỹ0-9\-•(]/.test(ln)&&cur.length<60)){ps.push(cur);cur=ln;}
          else cur=cur?cur+' '+ln:ln;
          if(/[.:;!?]$/.test(cur)&&cur.length>220){ps.push(cur);cur='';}
        }
        if(cur)ps.push(cur);
        if(!ps.length){btn.textContent=t0;btn.disabled=false;say(U('Không nhận ra chữ trên trang này.','No text recognised on this page.'),3500);return;}
        const wrap=el('div');wrap.appendChild(el('div','rdNote',U('Chữ do máy nhận dạng (độ tin cậy ','Machine-recognised text (confidence ')+Math.round(r.data.confidence||0)+'%). '+U('Có thể sai dấu, sai số — số liệu và bảng hãy đối chiếu ảnh trang ở trên.','Accents and digits may be wrong — check figures and tables against the page image above.')));
        for(const t of ps)wrap.appendChild(el('p',BUL.test(t)?'li':'',t));
        btn.replaceWith(wrap);
      }catch(e){console.warn('OCR:',e);btn.textContent=t0;btn.disabled=false;say('⚠️ '+(e&&e.message||e),5000);}
      finally{S.ocrBusy=false;}
    }

    /* ---------- khung giao diện ---------- */
    function view(){
      let v=document.getElementById('rdView');if(v)return v;
      v=el('div');v.id='rdView';
      v.innerHTML='<div id="rdBar"><button type="button" id="rdBack" aria-label="'+U('Quay lại','Back')+'">←</button><span id="rdTitle"></span><button type="button" id="rdMinus" aria-label="A-">A−</button><button type="button" id="rdPlus" aria-label="A+">A+</button><button type="button" id="rdTheme" aria-label="Theme" style="font-size:12px">'+U('Nền','Bg')+'</button></div><div id="rdBody"></div>';
      document.body.appendChild(v);
      const body=v.querySelector('#rdBody');
      const setFs=(f,quiet)=>{S.fs=Math.max(13,Math.min(40,Math.round(f*2)/2));body.style.setProperty('--rdfs',S.fs+'px');try{localStorage.setItem('rd_fs',S.fs);}catch(_){}if(!quiet)say(U('Cỡ chữ ','Text size ')+S.fs,900);};
      S.setFs=setFs;
      v.querySelector('#rdBack').onclick=close;
      v.querySelector('#rdMinus').onclick=()=>keepPos(()=>setFs(S.fs-2));
      v.querySelector('#rdPlus').onclick=()=>keepPos(()=>setFs(S.fs+2));
      v.querySelector('#rdTheme').onclick=()=>{S.theme=S.theme===''?'sepia':S.theme==='sepia'?'dark':'';v.classList.toggle('sepia',S.theme==='sepia');v.classList.toggle('dark',S.theme==='dark');try{localStorage.setItem('rd_theme',S.theme);}catch(_){}};
      /* chụm hai ngón = đổi cỡ chữ (chữ xếp lại, không phóng trang) */
      let d0=0,f0=0;const dist=(e)=>Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);
      body.addEventListener('touchstart',e=>{if(e.touches.length===2){d0=dist(e);f0=S.fs;}},{passive:true});
      body.addEventListener('touchmove',e=>{if(e.touches.length===2&&d0>0){e.preventDefault();const f=f0*dist(e)/d0;if(Math.abs(f-S.fs)>=0.5)keepPos(()=>setFs(f,true));}},{passive:false});
      body.addEventListener('touchend',e=>{if(e.touches.length<2&&d0>0){d0=0;say(U('Cỡ chữ ','Text size ')+S.fs,900);}},{passive:true});
      return v;
    }
    function keepPos(fn){                                                        // giữ đoạn đang đọc ở nguyên vị trí khi đổi cỡ chữ
      const body=document.getElementById('rdBody'),top=body.getBoundingClientRect().top+8;let anchor=null,off=0;
      for(const p of body.querySelectorAll('.rdPage p,.rdPage h3,.rdImg,.rdNo')){const r=p.getBoundingClientRect();if(r.bottom>top){anchor=p;off=r.top-top;break;}}
      fn();
      if(anchor){const r=anchor.getBoundingClientRect();body.scrollTop+=r.top-top-off;}
    }
    function curPdfPage(){
      const pa=document.getElementById('pageArea'),n=S.doc?S.doc.numPages:1;if(!pa)return 1;
      const mid=pa.getBoundingClientRect().top+pa.clientHeight*0.3;let best=null;
      pa.querySelectorAll('[data-page],[data-p],.pg').forEach(e=>{const r=e.getBoundingClientRect();if(r.height>40&&r.top<=mid&&r.bottom>=mid&&!best)best=e;});
      const v=best&&(+best.dataset.page||+best.dataset.p);if(v>0&&v<=n)return v;
      return Math.max(1,Math.min(n,1+Math.floor((pa.scrollTop+pa.clientHeight*0.3)/Math.max(1,pa.scrollHeight)*n)));
    }
    function open(){
      if(typeof pdfDoc==='undefined'||!pdfDoc){say(U('Hãy mở một file PDF trước.','Open a PDF first.'));return;}
      const v=view(),body=v.querySelector('#rdBody');S.doc=pdfDoc;S.open=true;
      v.classList.toggle('sepia',S.theme==='sepia');v.classList.toggle('dark',S.theme==='dark');
      body.style.setProperty('--rdfs',S.fs+'px');body.textContent='';
      v.querySelector('#rdTitle').textContent=(document.getElementById('mobileDocTitle')||{}).textContent||'';
      const start=curPdfPage();
      if(S.io)S.io.disconnect();
      S.io=new IntersectionObserver((ents)=>{for(const en of ents){if(!en.isIntersecting)continue;const h=en.target;if(h._st)continue;h._st=1;buildPage(+h.dataset.n,h).catch(e=>{console.warn('đọc:',e);h.textContent='';h.appendChild(el('div','rdWait','⚠️ '+(e&&e.message||e)));});}},{root:body,rootMargin:'900px 0px'});
      let first=null;
      for(let n=1;n<=S.doc.numPages;n++){const h=el('div','rdPage');h.dataset.n=n;h.appendChild(el('div','rdWait',U('Trang ','Page ')+n+'…'));body.appendChild(h);if(n===start)first=h;S.io.observe(h);}
      v.classList.add('show');
      if(first)requestAnimationFrame(()=>{body.scrollTop=first.offsetTop-body.offsetTop;});
      say(U('Chế độ đọc: chụm hai ngón hoặc A−/A+ để đổi cỡ chữ.','Reading mode: pinch or use A−/A+ to change text size.'),3500);
    }
    function close(){
      const v=document.getElementById('rdView');if(!v||!S.open)return false;
      const body=v.querySelector('#rdBody'),top=body.getBoundingClientRect().top+20;let n=1;
      for(const h of body.querySelectorAll('.rdPage')){if(h.getBoundingClientRect().bottom>top){n=+h.dataset.n;break;}}
      v.classList.remove('show');S.open=false;if(S.io){S.io.disconnect();S.io=null;}body.textContent='';
      try{const pa=document.getElementById('pageArea');let tgt=null;pa.querySelectorAll('[data-page],[data-p]').forEach(e=>{if(!tgt&&(+e.dataset.page===n||+e.dataset.p===n))tgt=e;});
        if(tgt)tgt.scrollIntoView({block:'start'});else pa.scrollTop=(n-1)/Math.max(1,S.doc.numPages)*pa.scrollHeight;}catch(_){}
      return true;
    }
    window.easyReadOpen=open;window.easyReadClose=close;window.__easyRead={S,linesOf,paragraphs,gutter,tableRuns};

    /* nút trên thanh PDF (điện thoại) */
    try{
      const bar=document.getElementById('mobileTopbar'),ref=document.getElementById('mobileSearch');
      if(bar&&ref&&!document.getElementById('mobileRead')){
        const b=document.createElement('button');b.id='mobileRead';b.type='button';b.textContent='📖';b.title=U('Chế độ đọc (chữ xếp gọn theo màn hình)','Reading mode (text reflows to the screen)');b.setAttribute('aria-label',b.title);
        b.setAttribute('data-vititle','Chế độ đọc (chữ xếp gọn theo màn hình)');b.setAttribute('data-viaria-label','Chế độ đọc (chữ xếp gọn theo màn hình)');   /* 3.26: khoá tiếng Việt cho bộ dịch chung */
        window.easyReadRetitle=function(){const x=document.getElementById('mobileRead'),k='Chế độ đọc (chữ xếp gọn theo màn hình)';if(x){const v=window.easyT?easyT(k):U(k,'Reading mode (text reflows to the screen)');x.title=v;x.setAttribute('aria-label',v);}};   /* 3.26: setLang gọi lại để dịch theo ngôn ngữ mới */
        b.onclick=open;bar.insertBefore(b,ref);
      }
    }catch(_){}
    /* nút Back: đóng lớp đọc / slide toàn màn hình trước */
    const prevBack=window.easyHandleBack;
    window.easyHandleBack=function(){
      if(close())return true;
      if(window.easyPptFullClose&&window.easyPptFullClose())return true;
      return prevBack?prevBack.apply(this,arguments):false;
    };
    const prevNeed=window.easyBackInterceptNeeded;
    if(typeof prevNeed==='function')window.easyBackInterceptNeeded=function(){const f=document.getElementById('opFull');return S.open||!!(f&&f.classList.contains('show'))||prevNeed.apply(this,arguments);};
  })();

  /* ================== v3.15: BỐ CỤC — thông báo không che thanh công cụ, thanh trên Office gọn, vùng chạm ================== */
  try{
    I18N['📍 Đang tra tên địa điểm…']={en:'📍 Looking up the place name…'};
    I18N['📍 Không tra được tên địa điểm (cần mạng và dịch vụ định vị của máy) — đang dùng toạ độ.']={en:'📍 Could not look up the place name (needs internet and the phone location service) — showing coordinates.'};
    I18N['Tạm không hiện tên địa điểm — mở lại camera để được hỏi lại, hoặc bật trong Cài đặt camera.']={en:'Place name is off for now — reopen the camera to be asked again, or turn it on in camera settings.'};
  }catch(_){}
  (function(){
    const css=document.createElement('style');css.id='lay315css';
    css.textContent=`
@media (max-width:520px){
  body.officeon #ovBar{flex:0 1 auto!important;min-width:0;overflow-x:auto;scrollbar-width:none}
  body.officeon #ovBar::-webkit-scrollbar{display:none}
}
@media (max-width:420px){
  body.officeon #ovKind,body.officeon #ovEditFlag{display:none!important}
  body.officeon #ovName{max-width:22vw}
}
body.owpill #easyShareBtn{bottom:calc(138px + env(safe-area-inset-bottom))!important}
#ovDoc.oxfid .oxfb{overflow:visible!important}
#ovDoc.oxfid .oxfb::after{content:'';position:absolute;left:-14px;right:-14px;top:-14px;bottom:-14px}
#ovTabs button{min-height:40px}
#ecZoom{position:relative}
#ecZoom::after{content:'';position:absolute;left:-8px;right:-8px;top:-12px;bottom:-12px}`;
    document.head.appendChild(css);
    /* thông báo: đặt ngay dưới thanh công cụ đang hiện (hoặc dưới thanh của lớp toàn màn hình), z-index trên mọi lớp */
    /* v3.16: WebView Android không có navigator.share → dựng lại bằng cầu nối Android, để MỌI nút Chia sẻ trong app dùng được
       (ảnh đã chụp, PDF, mã QR, ảnh đã sửa…). Tệp đã lưu trong Download/EasyPDF: chia sẻ đúng tệp đó theo tên (shareNamed);
       chưa lưu: lưu rồi chia sẻ (shareLast). Chỉ có chữ/liên kết: shareText. */
    try{
      const S=window.AndroidSaver;
      if(S&&typeof S.shareLast==='function'&&typeof navigator.share!=='function'){
        const fail=(m)=>{const e=new Error(m||'share');e.name='NotSupportedError';return e;};
        const share=async function(d){
          d=d||{};const f=d.files&&d.files[0],title=String(d.title||'');
          if(f){
            if(typeof S.shareNamed==='function'){let r='none';try{r=S.shareNamed(String(f.name||''),String(f.type||''),title);}catch(_){}if(r==='ok')return;}
            const u8=new Uint8Array(await f.arrayBuffer());let res=null;
            window.__easyNoShareOffer=1;try{res=download(u8,f.name||'file',f.type||'application/octet-stream');}finally{window.__easyNoShareOffer=0;}
            if(res&&res.confirmed&&S.shareLast(title)==='ok')return;
            throw fail('share-file');
          }
          const text=[d.title,d.text,d.url].filter(Boolean).join('\n');
          if(text&&typeof S.shareText==='function'&&S.shareText(text,title)==='ok')return;
          throw fail('share-text');
        };
        Object.defineProperty(navigator,'share',{value:share,configurable:true,writable:true});
        Object.defineProperty(navigator,'canShare',{value:function(d){return !!d&&(!!(d.files&&d.files.length)||(typeof S.shareText==='function'&&!!(d.text||d.url||d.title)));},configurable:true,writable:true});
      }
    }catch(e){console.warn('share polyfill:',e);}
    window.easyPlaceNotice=function(b){
      try{
        const vis=(e)=>{if(!e)return false;const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.height>0&&s.display!=='none'&&s.visibility!=='hidden';};
        const q=(id,cls)=>{const e=document.getElementById(id);return e&&e.classList.contains(cls);};
        let top=10;const bars=[];
        if(q('rdView','show'))bars.push('#rdBar');
        else if(q('opFull','show')){}
        else if(q('ecCam','open'))bars.push('#ecCam .ecTop');
        else bars.push('#mobileTopbar','header','#oxTop');
        for(const sel of bars){const e=document.querySelector(sel);if(vis(e)){const r=e.getBoundingClientRect();if(r.top<80&&r.bottom<220)top=Math.max(top,Math.round(r.bottom)+8);}}
        b.style.top=top+'px';b.style.setProperty('z-index','2147483200','important');
      }catch(_){}
    };
  })();
