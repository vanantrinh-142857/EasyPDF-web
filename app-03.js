
  /* ================= v3.09: CHỌN VÙNG XOÁ / GIỮ (chế độ chữ ký, con dấu, ảnh xoá nền) =================
     Chạm vào ảnh → tự bắt vùng liền kề cùng màu (độ nhạy chỉnh được). Đỏ = sẽ xoá, xanh = giữ nguyên (khôi phục từ ảnh gốc).
     Cọ để tô tay, "Di chuyển" + nút +/- để phóng to xử lý chi tiết. Trả về data URL PNG (nền trong suốt) hoặc null nếu huỷ. */
  function easyRegionEditor(srcEl,baseEl){
    return new Promise(resolve=>{
      const SW=srcEl&&(srcEl.naturalWidth||srcEl.width),SH=srcEl&&(srcEl.naturalHeight||srcEl.height);
      if(!SW||!SH){resolve(null);return;}
      const cap=Math.min(getSmartImageCap(srcEl),2400),kk=Math.min(1,cap/Math.max(SW,SH));
      const W=Math.max(1,Math.round(SW*kk)),H=Math.max(1,Math.round(SH*kk)),N=W*H;
      const mkc=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c;};
      const sc=mkc(),sx=sc.getContext('2d',{willReadFrequently:true});sx.drawImage(srcEl,0,0,W,H);
      const S=sx.getImageData(0,0,W,H).data;
      let B;
      if(baseEl){const bc=mkc(),bx=bc.getContext('2d',{willReadFrequently:true});bx.drawImage(baseEl,0,0,W,H);B=bx.getImageData(0,0,W,H).data;}
      else B=new Uint8ClampedArray(S);
      const M=new Uint8Array(N);                 // 0 = để nguyên · 1 = xoá · 2 = giữ
      const hist=[];
      if(!document.getElementById('rgEdCss')){
        const st=document.createElement('style');st.id='rgEdCss';
        st.textContent='.rgEd{position:fixed;inset:0;z-index:1300;background:#171a21;color:#eef1f6;display:flex;flex-direction:column;font:14px/1.3 system-ui,Segoe UI,Roboto,sans-serif}'
        +'.rgTop{display:flex;align-items:center;gap:10px;padding:8px 12px;background:#10131a;border-bottom:1px solid #2a2f3a}.rgTop b{font-size:15px}.rgHint{flex:1;font-size:12px;opacity:.75}'
        +'.rgTop button{background:#2a2f3a;color:#fff;border:0;border-radius:8px;width:34px;height:34px;font-size:16px;cursor:pointer}'
        +'.rgStage{flex:1;min-height:0;overflow:auto;display:flex;padding:10px;touch-action:none}.rgWrap{margin:auto;line-height:0}'
        +'.rgView{display:block;touch-action:none;cursor:crosshair;background-color:#fff;background-image:linear-gradient(45deg,#d7dbe2 25%,transparent 25%,transparent 75%,#d7dbe2 75%),linear-gradient(45deg,#d7dbe2 25%,transparent 25%,transparent 75%,#d7dbe2 75%);background-size:16px 16px;background-position:0 0,8px 8px;box-shadow:0 0 0 1px #3a4150}'
        +'.rgBar{display:flex;flex-direction:column;gap:6px;padding:8px 10px calc(8px + env(safe-area-inset-bottom));background:#10131a;border-top:1px solid #2a2f3a}'
        +'.rgRow{display:flex;flex-wrap:wrap;align-items:center;gap:6px}.rgRow label{display:flex;align-items:center;gap:6px;font-size:12px}.rgRow input[type=range]{width:110px}'
        +'.rgBar button{background:#262b36;color:#eef1f6;border:1px solid #3a4150;border-radius:8px;padding:8px 10px;min-height:38px;font-size:13px;cursor:pointer}'
        +'.rgBar button.on{background:#1f6feb;border-color:#58a6ff;color:#fff}.rgBar button.rgOk{background:#238636;border-color:#2ea043;color:#fff;font-weight:600}'
        +'.rgBar button.rgDanger.on{background:#da3633;border-color:#f85149}.rgBar button.rgKeep.on{background:#238636;border-color:#2ea043}.rgSp{flex:1}.rgZv{min-width:44px;text-align:center;font-size:12px}';
        document.head.appendChild(st);
      }
      const root=document.createElement('div');root.className='rgEd';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');
      root.innerHTML='<div class="rgTop"><b></b><span class="rgHint"></span><button type="button" class="rgX" aria-label="✕">✕</button></div>'
        +'<div class="rgStage"><div class="rgWrap"><canvas class="rgView"></canvas></div></div>'
        +'<div class="rgBar">'
        +'<div class="rgRow"><button type="button" class="rgDanger on" data-a="erase"></button><button type="button" class="rgKeep" data-a="keep"></button><button type="button" data-a="clear"></button></div>'
        +'<div class="rgRow"><button type="button" class="on" data-t="auto"></button><button type="button" data-t="brush"></button><button type="button" data-t="pan"></button></div>'
        +'<div class="rgRow"><label><span class="rgLT"></span><input type="range" class="rgTol" min="6" max="70" value="26"></label><label><span class="rgLB"></span><input type="range" class="rgBr" min="6" max="90" value="28"></label>'
        +'<button type="button" data-z="-">−</button><span class="rgZv">100%</span><button type="button" data-z="+">+</button></div>'
        +'<div class="rgRow"><button type="button" class="rgUndo"></button><button type="button" class="rgReset"></button><span class="rgSp"></span><button type="button" class="rgCancel"></button><button type="button" class="rgOk"></button></div>'
        +'</div>';
      const q=s=>root.querySelector(s),qa=s=>[...root.querySelectorAll(s)];
      q('.rgTop b').textContent=T('Chọn vùng xoá / giữ');
      q('.rgHint').textContent=T('Chạm vào vùng để tự bắt vùng chọn theo màu. Đỏ = sẽ xoá, xanh = giữ nguyên. Dùng Cọ để tô tay.');
      const lab={'erase':'🧽 Xoá vùng','keep':'🛡 Giữ vùng','clear':'↺ Bỏ đánh dấu','auto':'👆 Chạm tự chọn','brush':'🖌 Cọ','pan':'✋ Di chuyển'};
      qa('[data-a]').forEach(b=>b.textContent=T(lab[b.dataset.a]));qa('[data-t]').forEach(b=>b.textContent=T(lab[b.dataset.t]));
      q('.rgLT').textContent=T('Độ nhạy');q('.rgLB').textContent=T('Cỡ cọ');
      q('.rgUndo').textContent=T('↶ Hoàn tác');q('.rgReset').textContent=T('Đặt lại');q('.rgCancel').textContent=T('Huỷ');q('.rgOk').textContent=T('✓ Áp dụng');
      const view=q('.rgView'),stage=q('.rgStage'),vctx=view.getContext('2d');
      view.width=W;view.height=H;
      const pc=mkc(),pctx=pc.getContext('2d'),oc=mkc(),octx=oc.getContext('2d');
      const PI=pctx.createImageData(W,H),OI=octx.createImageData(W,H),P=PI.data,O=OI.data;
      let act='erase',tool='auto',zoom=1,done=false;
      const px=i=>{const m=M[i],q4=i*4;
        if(m===1){P[q4]=S[q4];P[q4+1]=S[q4+1];P[q4+2]=S[q4+2];P[q4+3]=0;O[q4]=255;O[q4+1]=60;O[q4+2]=60;O[q4+3]=120;}
        else if(m===2){P[q4]=S[q4];P[q4+1]=S[q4+1];P[q4+2]=S[q4+2];P[q4+3]=255;O[q4]=30;O[q4+1]=200;O[q4+2]=90;O[q4+3]=80;}
        else{P[q4]=B[q4];P[q4+1]=B[q4+1];P[q4+2]=B[q4+2];P[q4+3]=B[q4+3];O[q4]=O[q4+1]=O[q4+2]=O[q4+3]=0;}};
      for(let i=0;i<N;i++)px(i);
      const draw=()=>{pctx.putImageData(PI,0,0);octx.putImageData(OI,0,0);vctx.clearRect(0,0,W,H);vctx.drawImage(pc,0,0);vctx.drawImage(oc,0,0);};
      const fit=()=>{
        const aw=Math.max(80,stage.clientWidth-20),ah=Math.max(80,stage.clientHeight-20),f=Math.min(aw/W,ah/H);
        view.style.width=Math.max(40,Math.round(W*f*zoom))+'px';view.style.height=Math.max(40,Math.round(H*f*zoom))+'px';
        q('.rgZv').textContent=Math.round(zoom*100)+'%';
      };
      const close=v=>{if(done)return;done=true;window.removeEventListener('resize',fit);document.removeEventListener('keydown',onKey,true);root.remove();resolve(v);};
      const onKey=e=>{if(e.key==='Escape'){e.stopPropagation();close(null);}};
      document.addEventListener('keydown',onKey,true);window.addEventListener('resize',fit);
      document.body.appendChild(root);fit();draw();
      const val=()=>act==='erase'?1:act==='keep'?2:0;
      const refreshRect=(x0,y0,x1,y1)=>{x0=Math.max(0,x0|0);y0=Math.max(0,y0|0);x1=Math.min(W-1,Math.ceil(x1));y1=Math.min(H-1,Math.ceil(y1));
        for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)px(y*W+x);draw();};
      const commit=(idx,prev)=>{if(!idx.length)return;hist.push({idx,prev});if(hist.length>40)hist.shift();};
      function setIdx(idx,v){   // gán v cho danh sách điểm ảnh, ghi lại để hoàn tác
        const prev=new Uint8Array(idx.length);let x0=W,y0=H,x1=0,y1=0;
        for(let j=0;j<idx.length;j++){const i=idx[j];prev[j]=M[i];M[i]=v;const x=i%W,y=(i/W)|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
        commit(idx,prev);refreshRect(x0,y0,x1,y1);
      }
      function grow(sx0,sy0,tol){
        let r=0,g=0,b=0,n=0;
        for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const xx=sx0+dx,yy=sy0+dy;if(xx<0||yy<0||xx>=W||yy>=H)continue;const q4=(yy*W+xx)*4;if(S[q4+3]<20)continue;r+=S[q4];g+=S[q4+1];b+=S[q4+2];n++;}
        if(!n)return null;const ref=[r/n,g/n,b/n];
        const seen=new Uint8Array(N),qu=new Uint32Array(N);let head=0,tail=0;
        const ok=(to,from)=>{const t4=to*4;if(S[t4+3]<20)return false;if(bgDistRGB(S[t4],S[t4+1],S[t4+2],ref)>tol)return false;
          const f4=from*4;return bgDistRGB(S[t4],S[t4+1],S[t4+2],[S[f4],S[f4+1],S[f4+2]])<=tol*0.65;};
        const s=sy0*W+sx0;seen[s]=1;qu[tail++]=s;
        while(head<tail){const i=qu[head++],x=i%W,y=(i/W)|0;
          if(x>0&&!seen[i-1]&&ok(i-1,i)){seen[i-1]=1;qu[tail++]=i-1;}
          if(x<W-1&&!seen[i+1]&&ok(i+1,i)){seen[i+1]=1;qu[tail++]=i+1;}
          if(y>0&&!seen[i-W]&&ok(i-W,i)){seen[i-W]=1;qu[tail++]=i-W;}
          if(y<H-1&&!seen[i+W]&&ok(i+W,i)){seen[i+W]=1;qu[tail++]=i+W;}}
        return qu.slice(0,tail);
      }
      const toImg=e=>{const r=view.getBoundingClientRect();return{x:Math.min(W-1,Math.max(0,Math.floor((e.clientX-r.left)*W/r.width))),y:Math.min(H-1,Math.max(0,Math.floor((e.clientY-r.top)*H/r.height))),k:W/r.width};};
      let drag=null;
      const brushAt=(p,rad)=>{   // tô một hình tròn
        const x0=Math.max(0,Math.floor(p.x-rad)),x1=Math.min(W-1,Math.ceil(p.x+rad)),y0=Math.max(0,Math.floor(p.y-rad)),y1=Math.min(H-1,Math.ceil(p.y+rad)),v=val(),r2=rad*rad;
        for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const dx=x-p.x,dy=y-p.y;if(dx*dx+dy*dy>r2)continue;const i=y*W+x;if(M[i]!==v&&!drag.seen.has(i)){drag.seen.add(i);drag.idx.push(i);drag.prev.push(M[i]);M[i]=v;}}
        refreshRect(x0,y0,x1,y1);
      };
      view.addEventListener('pointerdown',e=>{
        e.preventDefault();try{view.setPointerCapture(e.pointerId);}catch(_){}
        const p=toImg(e);
        drag={t:tool,sx:e.clientX,sy:e.clientY,moved:false,idx:[],prev:[],seen:new Set(),lx:p.x,ly:p.y,scL:stage.scrollLeft,scT:stage.scrollTop};
        if(tool==='brush'){const rad=Math.max(1,(+q('.rgBr').value)*p.k/2);drag.rad=rad;brushAt(p,rad);}
      });
      view.addEventListener('pointermove',e=>{
        if(!drag)return;const p=toImg(e);
        if(drag.t==='pan'){stage.scrollLeft=drag.scL-(e.clientX-drag.sx);stage.scrollTop=drag.scT-(e.clientY-drag.sy);return;}
        if(Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)>6)drag.moved=true;
        if(drag.t==='brush'){const n=Math.max(1,Math.ceil(Math.hypot(p.x-drag.lx,p.y-drag.ly)/Math.max(1,drag.rad/2)));
          for(let s2=1;s2<=n;s2++)brushAt({x:drag.lx+(p.x-drag.lx)*s2/n,y:drag.ly+(p.y-drag.ly)*s2/n},drag.rad);drag.lx=p.x;drag.ly=p.y;}
      });
      const end=e=>{
        if(!drag)return;const d=drag;drag=null;
        if(d.t==='brush'){if(d.idx.length)commit(Int32Array.from(d.idx),Uint8Array.from(d.prev));return;}
        if(d.t==='auto'&&!d.moved){
          const p=toImg(e),reg=grow(p.x,p.y,+q('.rgTol').value);
          if(!reg||!reg.length){showNotice(T('Không bắt được vùng tại điểm này — thử chỉnh độ nhạy.'),2500);return;}
          if(reg.length>N*0.9&&val()===1)showNotice(T('Vùng chọn rất lớn — kiểm tra lại trước khi áp dụng.'),3500);
          setIdx(reg,val());
        }
      };
      view.addEventListener('pointerup',end);view.addEventListener('pointercancel',()=>{drag=null;});
      qa('[data-a]').forEach(b=>b.addEventListener('click',()=>{act=b.dataset.a;qa('[data-a]').forEach(x=>x.classList.toggle('on',x===b));}));
      qa('[data-t]').forEach(b=>b.addEventListener('click',()=>{tool=b.dataset.t;qa('[data-t]').forEach(x=>x.classList.toggle('on',x===b));view.style.cursor=tool==='pan'?'grab':'crosshair';}));
      qa('[data-z]').forEach(b=>b.addEventListener('click',()=>{zoom=Math.max(1,Math.min(8,zoom*(b.dataset.z==='+'?1.5:1/1.5)));if(zoom<1.05)zoom=1;fit();}));
      q('.rgUndo').addEventListener('click',()=>{
        const h=hist.pop();if(!h)return;let x0=W,y0=H,x1=0,y1=0;
        for(let j=0;j<h.idx.length;j++){const i=h.idx[j];M[i]=h.prev[j];const x=i%W,y=(i/W)|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
        refreshRect(x0,y0,x1,y1);
      });
      q('.rgReset').addEventListener('click',()=>{M.fill(0);hist.length=0;for(let i=0;i<N;i++)px(i);draw();});
      q('.rgCancel').addEventListener('click',()=>close(null));q('.rgX').addEventListener('click',()=>close(null));
      q('.rgOk').addEventListener('click',async()=>{
        if(!hist.length){close(null);return;}
        const out=mkc(),octx2=out.getContext('2d'),OD=octx2.createImageData(W,H),D=OD.data;
        for(let i=0;i<N;i++){const q4=i*4,m=M[i];
          if(m===1){D[q4]=S[q4];D[q4+1]=S[q4+1];D[q4+2]=S[q4+2];D[q4+3]=0;}
          else if(m===2){D[q4]=S[q4];D[q4+1]=S[q4+1];D[q4+2]=S[q4+2];D[q4+3]=255;}
          else{D[q4]=B[q4];D[q4+1]=B[q4+1];D[q4+2]=B[q4+2];D[q4+3]=B[q4+3];}}
        octx2.putImageData(OD,0,0);
        const blob=await new Promise(r=>out.toBlob(r,'image/png'));out.width=out.height=1;
        if(!blob){showNotice(T('Ảnh quá lớn, không thể tạo PNG.'),3500);return;}
        close(await blobToDataUrl(blob));
      });
    });
  }
  window.easyRegionEditor=easyRegionEditor;
  async function applyRegionEdit(){
    if(!imgSel)return false;
    const a=imgSel.ann,box=imgSel.box,vp=imgSel.vp,before=snapshotAnnState(a);
    try{
      if(!a._orig)await ensureAnnOriginalData(a);
      if(!a._orig){if(a._srcFile)a._orig=await fileToDataUrl(a._srcFile);else a._orig=a.durl||imgToDurl(a.el,1600);}
      const src=new Image();await new Promise((res,rej)=>{src.onload=res;src.onerror=rej;src.src=a._orig;});
      const durl=await easyRegionEditor(src,(a._bgCut&&a.el)?a.el:null);
      if(!durl)return false;
      const el=new Image();await new Promise((res,rej)=>{el.onload=res;el.onerror=rej;el.src=durl;});
      a.durl=durl;a.el=el;pushAnnStateUndo(vp,a,before,'image-region-edit');redrawOverlay(box);markDirty();a._bgCut=true;
      $('annoMsg').textContent=T('Đã áp dụng vùng xoá / giữ.');return true;
    }catch(e){console.error(e);$('annoMsg').textContent=T('Không áp dụng được vùng chọn.');return false;}
  }
  async function applyRemoveBg(mode='auto',strong=false){
    if(!imgSel)return;
    const a=imgSel.ann,box=imgSel.box,vp=imgSel.vp,before=snapshotAnnState(a);
    $('annoMsg').textContent=T(mode==='ink'?'Đang tách chữ ký / con dấu…':'Đang xoá nền ảnh…');
    try{
      // P0: nếu còn File gốc trong RAM thì giữ nguyên bytes gốc làm nguồn restore/processing.
      // Chỉ fallback về durl khi annotation được khôi phục từ session cũ hoặc ảnh không có File nguồn.
      if(!a._orig)await ensureAnnOriginalData(a);
      if(!a._orig){
        if(a._srcFile)a._orig=await fileToDataUrl(a._srcFile);
        else a._orig=a.durl||imgToDurl(a.el,1600);
      }
      const src=new Image();
      await new Promise((res,rej)=>{src.onload=res;src.onerror=rej;src.src=a._orig;});
      const durl=await smartRemoveBg(src,mode,strong);
      const el=new Image();await new Promise((res,rej)=>{el.onload=res;el.onerror=rej;el.src=durl;});
      a.durl=durl;a.el=el;
      pushAnnStateUndo(vp,a,before,'image-remove-bg');
      redrawOverlay(box);markDirty();a._bgCut=true;
      $('annoMsg').textContent=T(mode==='ink'?'Đã tách nền giấy của chữ ký / con dấu.':'Đã xoá nền thông minh (chuột phải → Khôi phục nền nếu cần).');
      return true;
    }catch(e){console.error(e);$('annoMsg').textContent=T('Không xoá được nền của ảnh này.');return false;}
  }
  /* ---- v2.88: lưu ảnh (đã xoá nền) ra máy ----
     Giữ đúng góc xoay và tỉ lệ khung đang hiển thị trên trang; độ phân giải lấy theo ảnh nguồn
     (không theo cỡ hiển thị), có giới hạn cạnh/điểm ảnh để máy yếu không hết bộ nhớ. PNG giữ nền trong suốt. */
  function easyRotatedImageCanvas(img,w,h,rot){
    const nw=img.naturalWidth||img.width||1,nh=img.naturalHeight||img.height||1;
    w=Math.max(1e-6,+w||nw);h=Math.max(1e-6,+h||nh);
    const k=Math.max(nw/w,nh/h);let W=w*k,H=h*k;
    const deg=(((+rot||0)%360)+360)%360,ang=deg*Math.PI/180;
    const c=Math.abs(Math.cos(ang)),sn=Math.abs(Math.sin(ang));
    let CW=W*c+H*sn,CH=W*sn+H*c;
    const mobile=(typeof bgIsMobile==='function')&&bgIsMobile(),maxSide=mobile?6000:10000,maxPx=mobile?24e6:48e6;
    const lim=Math.min(1,maxSide/Math.max(CW,CH),Math.sqrt(maxPx/Math.max(1,CW*CH)));
    W*=lim;H*=lim;CW*=lim;CH*=lim;
    const cv=document.createElement('canvas');cv.width=Math.max(1,Math.round(CW));cv.height=Math.max(1,Math.round(CH));
    const ctx=cv.getContext('2d');ctx.imageSmoothingEnabled=true;try{ctx.imageSmoothingQuality='high';}catch(_){}
    ctx.translate(cv.width/2,cv.height/2);if(deg)ctx.rotate(ang);ctx.drawImage(img,-W/2,-H/2,W,H);
    return cv;
  }
  window.easyRotatedImageCanvas=easyRotatedImageCanvas;
  function easySafeStem(n,fb){return String(n||fb||'anh').replace(/\.[a-z0-9]{2,5}$/i,'').replace(/[\\/:*?"<>|\u0000-\u001f]+/g,'_').trim().slice(0,80)||fb||'anh';}
  window.easySafeStem=easySafeStem;
  async function saveAnnImagePng(a){
    try{
      if(!a||!a.el){showNotice(T('Chạm chọn ảnh trên trang trước, rồi bấm lại.'),3000);return false;}
      const el=a.el;
      if(!(el.naturalWidth||el.width))await new Promise(r=>{el.addEventListener('load',r,{once:true});el.addEventListener('error',r,{once:true});});
      const cv=easyRotatedImageCanvas(el,a.w,a.h,a.rot);
      const blob=await new Promise(r=>cv.toBlob(r,'image/png'));cv.width=cv.height=1;
      if(!blob)throw new Error('Không tạo được PNG.');
      const cut=!!(a._bgCut||a._origKey||a._orig);
      const name=easySafeStem(baseName,'anh')+(cut?'_anh_xoanen':'_anh')+'.png';
      download(new Uint8Array(await blob.arrayBuffer()),name,'image/png');
      $('annoMsg').textContent=T(cut?'Đã lưu ảnh đã xoá nền (PNG nền trong suốt).':'Đã lưu ảnh (PNG).');
      return true;
    }catch(e){console.error(e);showNotice(T('Không lưu được ảnh này.'),3500);return false;}
  }
  window.easySaveSelectedImage=()=>imgSel?saveAnnImagePng(imgSel.ann):false;
  $('imgMenu').addEventListener('click',async ev=>{
    const b=ev.target.closest('button[data-c]');if(!b||!imgSel)return;
    const c=b.dataset.c,a=imgSel.ann,box=imgSel.box,vp=imgSel.vp;
    hideImgMenu();
    if(c==='bg')await applyRemoveBg('auto',false);
    else if(c==='bg2')await applyRemoveBg('auto',true);
    else if(c==='bgInk')await applyRemoveBg('ink',false);
    else if(c==='region')await applyRegionEdit();
    else if(c==='save')await saveAnnImagePng(a);
    else if(c==='restore'){
      const orig=await ensureAnnOriginalData(a);if(!orig)return;const before=snapshotAnnState(a);
      const el=new Image();
      el.onload=()=>{a.el=el;a.durl=orig;delete a._orig;delete a._origKey;delete a._origAssetSig;delete a._bgCut;pushAnnStateUndo(vp,a,before,'image-restore-bg');redrawOverlay(box);markDirty();};
      el.src=orig;
    }
    else if(c==='crop'){if(window.easyCropAnn)await easyCropAnn(a,()=>snapshotAnnState(a),before=>{pushAnnStateUndo(vp,a,before,'image-crop');redrawOverlay(box);markDirty();});}
    else if(c==='crop'){if(window.easyCropAnn)await easyCropAnn(a,()=>snapshotAnnState(a),before=>{pushAnnStateUndo(vp,a,before,'image-crop');redrawOverlay(box);markDirty();});}
    else if(c==='crop'){if(window.easyCropAnn)await easyCropAnn(a,()=>snapshotAnnState(a),before=>{pushAnnStateUndo(vp,a,before,'image-crop');redrawOverlay(box);markDirty();});}
    else if(c==='crop'){if(window.easyCropAnn)await easyCropAnn(a,()=>snapshotAnnState(a),before=>{pushAnnStateUndo(vp,a,before,'image-crop');redrawOverlay(box);markDirty();});}
    else if(c==='rl'){const before=snapshotAnnState(a);a.rot=(((a.rot||0)-90)%360+360)%360;pushAnnStateUndo(vp,a,before,'image-rotate');redrawOverlay(box);markDirty();}
    else if(c==='rr'){const before=snapshotAnnState(a);a.rot=(((a.rot||0)+90)%360+360)%360;pushAnnStateUndo(vp,a,before,'image-rotate');redrawOverlay(box);markDirty();}
    else if(c==='reset'){
      const before=snapshotAnnState(a);a.rot=0;
      if(a.el){const ar=(a.el.naturalHeight||a.el.height)/(a.el.naturalWidth||a.el.width)||1;a.h=a.w*ar;}
      pushAnnStateUndo(vp,a,before,'image-reset');redrawOverlay(box);markDirty();
    }
    else if(c==='front'){
      const i=vp.anns.indexOf(a);if(i>=0){pushUndo({op:'annOrder',vp,a,i,label:'image-front'});vp.anns.splice(i,1);vp.anns.push(a);}redrawOverlay(box);markDirty();
    }
    else if(c==='del'){
      const i=vp.anns.indexOf(a);if(i>=0){pushUndo({vp,a,op:'erase',i,label:'image-delete'});vp.anns.splice(i,1);}clearImgSel();redrawOverlay(box);markDirty();
    }
  });

  function eraseAt(vp,x,y,box){
    const anns=vp.anns||[],segDist=(px,py,x1,y1,x2,y2)=>{
      const dx=x2-x1,dy=y2-y1,l2=dx*dx+dy*dy;if(!l2)return Math.hypot(px-x1,py-y1);
      let t=((px-x1)*dx+(py-y1)*dy)/l2;t=Math.max(0,Math.min(1,t));
      return Math.hypot(px-(x1+t*dx),py-(y1+t*dy));
    };
    for(let i=anns.length-1;i>=0;i--){
      const a=anns[i],pad=8;let hit=false;
      if(a.t==='note'){hit=x>=a.x-pad&&x<=a.x+26+pad&&y>=a.y-pad&&y<=a.y+26+pad;}
      else if(a.t==='pen'||a.t==='wob'){
        const pts=a.pts||[],r=Math.max(pad,(a.w||2)/2+5);
        for(let j=1;j<pts.length&&!hit;j++)hit=segDist(x,y,pts[j-1][0],pts[j-1][1],pts[j][0],pts[j][1])<=r;
      }else if(a.t==='line'||a.t==='arrow'||a.t==='meas'){
        hit=segDist(x,y,a.x1,a.y1,a.x2,a.y2)<=Math.max(pad,(a.w||2)/2+5);
      }else if(a.t==='cloud'){
        /* v2.71: tẩy cloud cũng chỉ ăn ở dải viền, không ăn cả ruột. */
        const x1=Math.min(a.x1,a.x2),y1=Math.min(a.y1,a.y2),x2=Math.max(a.x1,a.x2),y2=Math.max(a.y1,a.y2),e=CLOUD_EDGE+2;
        const outer=x>=x1-e&&x<=x2+e&&y>=y1-e&&y<=y2+e;
        const inner=x>x1+e&&x<x2-e&&y>y1+e&&y<y2-e;
        hit=outer&&!inner;
      }else if(a.t==='img'){
        const q=toLocal(a,x,y);hit=q[0]>=a.x-pad&&q[0]<=a.x+a.w+pad&&q[1]>=a.y-pad&&q[1]<=a.y+a.h+pad;
      }else{
        let x1,y1,x2,y2;
        if(a.t==='text'){const lines=String(a.text||'').split('\n');x1=a.x;y1=a.y;x2=a.x+Math.max(1,...lines.map(l=>l.length))*a.fs*.62;y2=a.y+Math.max(1,lines.length)*a.fs*1.3;}
        else if(a.t==='area'){const xs=(a.pts||[]).map(p=>p[0]),ys=(a.pts||[]).map(p=>p[1]);if(xs.length){x1=Math.min(...xs);x2=Math.max(...xs);y1=Math.min(...ys);y2=Math.max(...ys);}}
        else if(a.t==='stamp'){x1=a.x;y1=a.y;x2=a.x+String(a.text||'').length*(a.fs||15)*.75+20;y2=a.y+(a.fs||15)*2.5;}
        else if(a.x1!==undefined){x1=Math.min(a.x1,a.x2);x2=Math.max(a.x1,a.x2);y1=Math.min(a.y1,a.y2);y2=Math.max(a.y1,a.y2);}
        if(x1!==undefined)hit=x>=x1-pad&&x<=x2+pad&&y>=y1-pad&&y<=y2+pad;
      }
      if(hit){
        if(curHL&&curHL.ann===a&&typeof closeHLNote==='function')closeHLNote();
        pushUndo({vp,a,op:'erase',i});
        anns.splice(i,1);redrawOverlay(box);renderNotes(box);markDirty();return true;
      }
    }
    return false;
  }

  function samplePageColor(box,x,y){
    try{
      const cv=box.querySelector('canvas:not(.anno)');
      const k=(+box.dataset.scale)*(+box.dataset.dpr||1);
      const px=Math.round(x*k),py=Math.round(y*k),R=7;
      const x0=Math.max(0,px-R),y0=Math.max(0,py-R);
      const w=Math.max(1,Math.min(cv.width-x0,R*2+1)),h=Math.max(1,Math.min(cv.height-y0,R*2+1));
      const d=cv.getContext('2d').getImageData(x0,y0,w,h).data;
      const arr=[];
      for(let i=0;i<d.length;i+=4)arr.push([d[i],d[i+1],d[i+2],d[i]*.299+d[i+1]*.587+d[i+2]*.114]);
      arr.sort((a,b)=>b[3]-a[3]);
      const top=arr.slice(0,Math.max(1,Math.floor(arr.length*.3)));
      const m=top[Math.floor(top.length/2)];
      return 'rgb('+m[0]+','+m[1]+','+m[2]+')';
    }catch(_){return '#ffffff';}
  }

  const whiteoutTextWarned=new Set();
  function warnWhiteoutIfText(box,vp){
    if(!vp||whiteoutTextWarned.has(vp.p))return;
    const warn=()=>{
      if(whiteoutTextWarned.has(vp.p))return;whiteoutTextWarned.add(vp.p);
      showNotice(T('⚠ Tẩy vùng/Bút tẩy chỉ che hình ảnh. Trang này có chữ thật; nếu cần xóa thông tin khỏi PDF hãy dùng “Che vĩnh viễn”.'),6500);
    };
    const tl=box&&box.querySelector('.textLayer');
    if(tl&&String(tl.textContent||'').trim()){warn();return;}
    try{getTC(vp.p).then(tc=>{if(tc&&tc.items&&tc.items.some(it=>String(it.str||'').trim()))warn();}).catch(()=>{});}catch(_){}
  }

  function bindAnnoEvents(ov,box){
    const runTapTool=(tap)=>{
      if(!tap||annoPinchLock)return;
      const {vp,x,y,t}=tap;
      if(t==='text'){
        if(MOBILE_ENV()){
          if(!pdfTextPlaceReady||!String(pendingPdfText||'').trim()){openPdfTextComposer();return;}
          const a={t:'text',x,y,text:String(pendingPdfText).trim(),c:annoColor(),fs:annoFont()};
          vp.anns=vp.anns||[];vp.anns.push(a);pushUndo({vp,a});redrawOverlay(box);markDirty();
          pendingPdfText='';pdfTextPlaceReady=false;document.body.classList.remove('pdf-text-place-ready');
          const p=$('pdfTextComposer'),inp=$('pdfTextComposerInput');if(p)p.classList.remove('open');if(inp)inp.value='';
          setTool('cursor');
          try{showNotice(T('Đã đặt chữ vào PDF.'),1800);}catch(_){ }
          return;
        }
        openTextEditor(box,vp,x,y);return;
      }
      if(t==='note'){
        openPdfNoteComposer({mode:'create',...tap,box});return;
      }
      if(t==='stamp'){
        if(!pendStamp){toggleStampPanel(true);return;}
        let a;
        if(pendStamp.durl){
          const el=new Image();el.src=pendStamp.durl;
          const w=170,h=170*(pendStamp.h/pendStamp.w||0.4);
          a={t:'img',x,y,w,h,el,durl:pendStamp.durl};
        }else a={t:'stamp',x,y,text:pendStamp.text,date:new Date().toLocaleDateString({vi:'vi-VN',en:'en-GB',id:'id-ID',fil:'fil-PH',hi:'hi-IN',pt:'pt-BR',ko:'ko-KR',ja:'ja-JP','zh-CN':'zh-CN'}[LANG]||'en-GB'),c:annoColor(),fs:15};
        vp.anns=vp.anns||[];vp.anns.push(a);pushUndo({vp,a});redrawOverlay(box);markDirty();
      }
    };

    ov.addEventListener('pointerdown',ev=>{
      if(tool==='cursor'||tool==='lens'||tool==='pan'||annoPinchLock)return;
      const vp=vpages[+box.dataset.idx],s=+box.dataset.scale;
      const rr=ov.getBoundingClientRect();
      let x=(ev.clientX-rr.left)/s,y=(ev.clientY-rr.top)/s;
      if(window.easySnap)[x,y]=easySnap.apply(vp,box,x,y);   /* v3.36: bắt điểm vector khi calib/dist/area */
      vp.anns=vp.anns||[];
      if(tool==='wo'||tool==='wob')warnWhiteoutIfText(box,vp);

      /* Text/Note/Stamp trên cảm ứng chỉ kích hoạt khi pointerup của một TAP thật.
         Như vậy ngón thứ nhất của thao tác pinch không thể mở bàn phím/tạo ghi chú. */
      if(ev.pointerType==='touch'&&(tool==='text'||tool==='note'||tool==='stamp')){
        ev.preventDefault();
        pendingAnnoTap={pointerId:ev.pointerId,box,vp,x,y,t:tool,cx:ev.clientX,cy:ev.clientY,moved:false};
        try{ov.setPointerCapture(ev.pointerId);}catch(_){ }
        return;
      }

      ev.preventDefault();
      if(tool==='text'||tool==='note'||tool==='stamp'){runTapTool({vp,x,y,t:tool});return;}
      if(tool==='eraser'){
        try{ov.setPointerCapture(ev.pointerId);}catch(_){ }
        eraseAt(vp,x,y,box);drawing={box,vp,ann:{t:'__eraser'},pointerId:ev.pointerId};return;
      }
      if(tool==='area'){
        if(areaDraw&&areaDraw.box===box){
          const fp=areaDraw.ann.pts[0];
          if(areaDraw.ann.pts.length>=3&&Math.hypot(x-fp[0],y-fp[1])<10/s)return finishArea();
          areaDraw.ann.pts.push([x,y]);redrawOverlay(box,{...areaDraw.ann,_open:true});
        }else areaDraw={box,vp,ann:{t:'area',pts:[[x,y]],c:annoColor(),w:annoWidth()}};
        return;
      }
      try{ov.setPointerCapture(ev.pointerId);}catch(_){ }
      if(tool==='img'){
        if(!pendImg){$('annoMsg').textContent=T('Chưa chọn ảnh — bấm nút 🖼️ để chọn file ảnh trước.');drawing=null;return;}
        drawing={box,vp,ann:{t:'img',x,y,w:0,h:0,el:pendImg,_srcFile:pendImgFile||null},pointerId:ev.pointerId};return;
      }
      if(tool==='pen')drawing={box,vp,ann:{t:'pen',pts:[[x,y]],c:annoColor(),w:annoWidth()},pointerId:ev.pointerId};
      else if(tool==='wob')drawing={box,vp,ann:{t:'wob',pts:[[x,y]],c:samplePageColor(box,x,y),w:Math.max(10,annoWidth()*4)},pointerId:ev.pointerId};
      else if(tool==='wo')drawing={box,vp,ann:{t:'wo',x1:x,y1:y,x2:x,y2:y,c:samplePageColor(box,x,y)},pointerId:ev.pointerId};
      else if(tool==='calib'||tool==='dist')drawing={box,vp,ann:{t:tool==='calib'?'calib':'meas',x1:x,y1:y,x2:x,y2:y,c:annoColor(),w:annoWidth()},pointerId:ev.pointerId};
      else drawing={box,vp,ann:{t:tool,x1:x,y1:y,x2:x,y2:y,c:annoColor(),w:tool==='cloud'?Math.max(2.2,annoWidth()):annoWidth()},pointerId:ev.pointerId};
    });

    ov.addEventListener('pointermove',ev=>{
      if(pendingAnnoTap&&pendingAnnoTap.box===box&&pendingAnnoTap.pointerId===ev.pointerId){
        if(Math.hypot(ev.clientX-pendingAnnoTap.cx,ev.clientY-pendingAnnoTap.cy)>8)pendingAnnoTap.moved=true;
        return;
      }
      if(annoPinchLock)return;
      if(areaDraw&&areaDraw.box===box&&!drawing){
        const s=+box.dataset.scale,rr=ov.getBoundingClientRect();
        const sp=window.easySnap?easySnap.apply(areaDraw.vp,box,(ev.clientX-rr.left)/s,(ev.clientY-rr.top)/s):[(ev.clientX-rr.left)/s,(ev.clientY-rr.top)/s];
        redrawOverlay(box,{...areaDraw.ann,pts:[...areaDraw.ann.pts,sp],_open:true});
        return;
      }
      if(!drawing||drawing.box!==box||drawing.pointerId!==ev.pointerId)return;
      const s=+box.dataset.scale,rr=ov.getBoundingClientRect(),a=drawing.ann;
      let x=(ev.clientX-rr.left)/s,y=(ev.clientY-rr.top)/s;
      if(window.easySnap&&(a.t==='calib'||a.t==='meas'))[x,y]=easySnap.apply(drawing.vp,box,x,y);   /* v3.36 */
      if(a.t==='__eraser'){eraseAt(drawing.vp,x,y,box);return;}
      if(a.t==='pen'||a.t==='wob'){
        const events=(ev.getCoalescedEvents?ev.getCoalescedEvents():[ev]);
        for(const pe of events){
          const px=(pe.clientX-rr.left)/s,py=(pe.clientY-rr.top)/s,last=a.pts[a.pts.length-1];
          if(!last||Math.hypot(px-last[0],py-last[1])>.25)a.pts.push([px,py]);
        }
      }else if(a.t==='calib'){a.x2=x;a.y2=y;}
      else if(a.t==='img'){a.w=x-a.x;a.h=y-a.y;}
      else{a.x2=x;a.y2=y;}
      redrawOverlay(box,a);
    });

    const finish=(ev)=>{
      if(annoPinchLock){
        if(drawing&&drawing.box===box){drawing=null;redrawOverlay(box);}
        return;
      }
      if(!drawing||drawing.box!==box||(ev&&drawing.pointerId!==undefined&&drawing.pointerId!==ev.pointerId))return;
      const vp=drawing.vp,ann=drawing.ann;drawing=null;
      if(ann.t==='__eraser'){redrawOverlay(box);renderNotes(box);return;}
      if(ann.t==='img'){
        if(Math.abs(ann.w)<8||Math.abs(ann.h)<8){ann.w=200;ann.h=200*((ann.el&&(ann.el.naturalHeight||ann.el.height))/(ann.el&&(ann.el.naturalWidth||ann.el.width))||1);}
        else{if(ann.w<0){ann.x+=ann.w;ann.w=-ann.w;}if(ann.h<0){ann.y+=ann.h;ann.h=-ann.h;}}
        if(!ann.durl)try{ann.durl=imgToDurl(ann.el);}catch(_){}
      }
      if((ann.t==='pen'||ann.t==='wob')&&ann.pts.length<2){redrawOverlay(box);return;}
      if(ann.x1!==undefined&&Math.abs(ann.x2-ann.x1)<2&&Math.abs(ann.y2-ann.y1)<2){redrawOverlay(box);return;}
      if(ann.t==='calib'){
        redrawOverlay(box);
        const len=Math.hypot(ann.x2-ann.x1,ann.y2-ann.y1);
        const inp=prompt(T('Chiều dài THẬT của đoạn vừa kéo (mm):\nVí dụ nhịp 7825 → nhập 7825'));
        if(inp===null)return;
        const okNum=/^\s*\d+([.,]\d+)?\s*$/.test(String(inp)),mm=okNum?parseFloat(String(inp).replace(',','.')):NaN;
        if(!isFinite(mm)||mm<=0||!(len>0)){showNotice(T('Giá trị không hợp lệ. Nhập số dương, ví dụ 7825 hoặc 7825,5.'),4200);return;}   /* v3.33: nhập nghiêm ngặt */
        const sc=mm/len;
        /* v3.36+: chọn phạm vi — trang này / mọi trang / một VÙNG (bản vẽ nhiều view khác tỷ lệ) / trang này + xoá vùng cũ */
        const ch=prompt(T('Áp dụng tỷ lệ này cho:')+'\n1 = '+T('chỉ trang này')+'\n2 = '+T('tất cả các trang')+'\n3 = '+T('một VÙNG trên trang này (kéo khung bao view ngay sau đó)')+'\n4 = '+T('chỉ trang này và xoá các vùng tỷ lệ cũ'),'1');
        if(ch===null)return;
        const c=String(ch).trim();
        if(c==='3'){easyZonePending={vp,mm:sc};setTool('szone');$('annoMsg').textContent=T('Kéo khung bao quanh view dùng tỷ lệ này.');showNotice(T('Kéo khung bao quanh view dùng tỷ lệ này.'),4200);return;}
        if(!/^[124]$/.test(c)){showNotice(T('Giá trị không hợp lệ. Nhập số dương, ví dụ 7825 hoặc 7825,5.'),4200);return;}
        vp.scaleMM=sc;
        if(c==='2')vpages.forEach(v2=>v2.scaleMM=sc);
        if(c==='4')vp.scaleZones=[];
        $('annoMsg').textContent=T('Đã hiệu chuẩn: 1 pt = # mm — dùng 📏 để đo.').replace('#',vp.scaleMM.toFixed(3));
        setTool('dist');markDirty();return;
      }
      if(ann.t==='szone'){   /* v3.36+: khung vùng tỷ lệ — KHÔNG phải chú thích, lưu ở vp.scaleZones */
        const z=easyZonePending;
        if(!z||z.vp!==vp){showNotice(T('Vùng tỷ lệ phải nằm trên đúng trang vừa hiệu chuẩn.'),4200);redrawOverlay(box);return;}
        easyZonePending=null;
        vp.scaleZones=(vp.scaleZones||[]).concat([{x1:Math.min(ann.x1,ann.x2),y1:Math.min(ann.y1,ann.y2),x2:Math.max(ann.x1,ann.x2),y2:Math.max(ann.y1,ann.y2),mm:z.mm}]);
        $('annoMsg').textContent=T('Đã đặt vùng tỷ lệ: 1 pt = # mm').replace('#',z.mm.toFixed(3));
        setTool('dist');redrawOverlay(box);markDirty();return;
      }
      if(ann.t==='cloud')normalizeCloud(ann);
      vp.anns.push(ann);pushUndo({vp,a:ann});redrawOverlay(box);markDirty();
      if(ann.t==='cloud'){
        setTool('cursor');selectCloud(box,vp,ann);
        try{window.setPdfQuickEditActive(true);}catch(_){}
        $('annoMsg').textContent=T('Đã tạo Mây sửa đổi. Kéo 4 ô vuông xanh để chỉnh kích thước; kéo trong khung để di chuyển.');
        showNotice(T('☁ Đã tạo Mây sửa đổi — công cụ đã tự tắt. Chạm/kéo khung để chỉnh lại.'),3600);
        return;
      }
      if(ann.t==='img'){
        pendImg=null;pendImgFile=null;setTool('cursor');selectImg(box,vp,ann);
        const cb=$('commentBar');if(cb){cb.classList.remove('open');cb.classList.remove('advanced');}
        try{if(window.mobileCloseLayers)window.mobileCloseLayers();}catch(_){}
        $('annoMsg').textContent=T('Ảnh đã được chèn. Kéo ảnh để di chuyển; kéo các điểm xanh để đổi kích thước; dùng bảng chỉnh ảnh để xoay/xoá nền/xoá ảnh.');
        showNotice(T('Ảnh đã được chèn — chế độ chèn ảnh đã tự tắt.'),3500);setTimeout(showImgMenuForSelection,0);
      }
    };

    ov.addEventListener('pointerup',ev=>{
      if(pendingAnnoTap&&pendingAnnoTap.box===box&&pendingAnnoTap.pointerId===ev.pointerId){
        const tap=pendingAnnoTap;pendingAnnoTap=null;
        if(!annoPinchLock&&!tap.moved&&tool===tap.t)runTapTool(tap);
        return;
      }
      finish(ev);
    });
    ov.addEventListener('pointercancel',ev=>{
      if(pendingAnnoTap&&pendingAnnoTap.pointerId===ev.pointerId)pendingAnnoTap=null;
      /* pointercancel do pinch/system gesture KHÔNG được commit nét. Chỉ giữ nét khi
         đây là cancel đơn lẻ không liên quan pinch. */
      if(annoPinchLock){if(drawing&&drawing.box===box){drawing=null;redrawOverlay(box);}return;}
      if(drawing&&drawing.box===box&&(drawing.ann.t==='pen'||drawing.ann.t==='wob'||drawing.ann.t==='__eraser'))finish(ev);
      else if(drawing&&drawing.box===box){drawing=null;redrawOverlay(box);}
    });
  }

  function capturePageStateEntry(states,label){
    return {op:'pageState',states:(states||[]).map(st=>({vp:st.vp,rot:st.vp.rot||0,annStates:(st.vp.anns||[]).map(a=>({a,s:snapshotAnnState(a)})),zones:(st.vp.scaleZones||[]).map(z=>({...z}))})),label:label||''};
  }
  function applyHistoryEntry(it,targetStack){
    if(!it)return;
    if(it.op==='vpages'){
      Array.prototype.push.call(targetStack,{op:'vpages',before:vpages.slice(),sel:[...vSel],anchor:vAnchor,label:it.label});
      vpages=it.before.slice();vSel.clear();(it.sel||[]).forEach(i=>vSel.add(i));vAnchor=it.anchor??-1;
      refreshAfterEdit();pdfStructureDirty=true;markDirty();return;
    }
    if(it.op==='pageState'){
      Array.prototype.push.call(targetStack,capturePageStateEntry(it.states,it.label));
      (it.states||[]).forEach(st=>{st.vp.rot=st.rot;st.vp._w=null;st.vp._h=null;(st.annStates||[]).forEach(q=>restoreAnnState(q.a,q.s));if(st.zones)st.vp.scaleZones=st.zones.map(z=>({...z}));});
      refreshAfterEdit();markDirty();return;
    }
    if(it.op==='annState'){
      Array.prototype.push.call(targetStack,{op:'annState',vp:it.vp,a:it.a,before:snapshotAnnState(it.a),label:it.label});
      restoreAnnState(it.a,it.before);
      const idx=vpages.indexOf(it.vp),box=document.querySelector(`.vpage[data-idx="${idx}"]`);
      if(box){redrawOverlay(box);renderNotes(box);}markDirty();return;
    }
    if(it.op==='annOrder'){
      const arr=it.vp.anns=it.vp.anns||[],cur=arr.indexOf(it.a);
      Array.prototype.push.call(targetStack,{op:'annOrder',vp:it.vp,a:it.a,i:cur,label:it.label});
      if(cur>=0)arr.splice(cur,1);arr.splice(Math.max(0,Math.min(it.i,arr.length)),0,it.a);
      const idx=vpages.indexOf(it.vp),box=document.querySelector(`.vpage[data-idx="${idx}"]`);if(box)redrawOverlay(box);markDirty();return;
    }
    if(it.op==='erase'||it.op==='restoreRemoved'){
      const arr=it.vp.anns=it.vp.anns||[],at=Math.max(0,Math.min(Number.isInteger(it.i)?it.i:arr.length,arr.length));
      Array.prototype.push.call(targetStack,{op:'removeExisting',vp:it.vp,a:it.a,i:at});
      if(!arr.includes(it.a))arr.splice(at,0,it.a);
    }else if(it.op==='removeExisting'||!it.op){
      const arr=it.vp.anns=it.vp.anns||[],i=arr.indexOf(it.a);
      Array.prototype.push.call(targetStack,{op:'restoreRemoved',vp:it.vp,a:it.a,i:i>=0?i:(it.i||arr.length)});
      if(i>=0)arr.splice(i,1);
    }
    if(it.vp){
      const idx=vpages.indexOf(it.vp),box=document.querySelector(`.vpage[data-idx="${idx}"]`);
      if(box){redrawOverlay(box);renderNotes(box);}
    }
    markDirty();
  }
  function doUndo(){const it=undoStack.pop();if(!it)return;applyHistoryEntry(it,redoStack);updateHistoryButtons();}
  function doRedo(){const it=redoStack.pop();if(!it)return;applyHistoryEntry(it,undoStack);updateHistoryButtons();}
  $('annoUndo').onclick=doUndo;$('annoRedo').onclick=doRedo;updateHistoryButtons();


  /* ===== nhúng chú thích vào PDF khi xuất ===== */
  function pdfVisibleBox(page){
    /* v2.74: pdf.js render theo vùng nhìn hiệu lực. CropBox vượt MediaBox phải lấy giao,
       không dùng nguyên CropBox vì sẽ làm lệch chú thích/ảnh/che vĩnh viễn. */
    let crop=null,media=null;
    try{crop=page.getCropBox?.()||null;}catch(_){}
    try{media=page.getMediaBox?.()||null;}catch(_){}
    const valid=b=>b&&Number.isFinite(b.x)&&Number.isFinite(b.y)&&b.width>0&&b.height>0;
    if(valid(crop)&&valid(media)){
      const x1=Math.max(crop.x,media.x),y1=Math.max(crop.y,media.y);
      const x2=Math.min(crop.x+crop.width,media.x+media.width),y2=Math.min(crop.y+crop.height,media.y+media.height);
      if(x2>x1&&y2>y1)return{x:x1,y:y1,width:x2-x1,height:y2-y1};
      return media; // v2.74: giao rỗng -> fallback MediaBox như renderer, không dùng CropBox ngoài trang.
    }
    if(valid(crop))return crop;if(valid(media))return media;
    return {x:0,y:0,width:page.getWidth(),height:page.getHeight()};
  }
  function viewToPdf(vx,vy,R,b){
    const x=b.x||0,y=b.y||0,w=b.width,h=b.height;
    if(R===90)return{x:x+vy,y:y+vx};
    if(R===180)return{x:x+w-vx,y:y+vy};
    if(R===270)return{x:x+w-vy,y:y+h-vx};
    return{x:x+vx,y:y+h-vy};
  }
  function addNoteAnnot(doc,page,vx,vy,text,R,w,h){
    const b=pdfVisibleBox(page),p=viewToPdf(vx,vy,R,b);
    const x1=Math.max(b.x,Math.min(b.x+b.width-22,p.x)),y1=Math.max(b.y,Math.min(b.y+b.height-22,p.y-22));
    const d=doc.context.obj({
      Type:PDFLib.PDFName.of('Annot'),Subtype:PDFLib.PDFName.of('Text'),
      Rect:[x1,y1,x1+22,y1+22],
      Contents:PDFLib.PDFHexString.fromText(text),
      T:PDFLib.PDFHexString.fromText('Ghi chú'),
      Name:PDFLib.PDFName.of('Comment'),C:[1,.82,.2],F:4
    });
    const ref=doc.context.register(d);
    let annots=page.node.lookup(PDFLib.PDFName.of('Annots'));
    if(!annots){annots=doc.context.obj([]);page.node.set(PDFLib.PDFName.of('Annots'),annots);}
    annots.push(ref);
  }
  /* v2.66 P2 — Không raster toàn bộ trang chỉ vì có một chú thích nhỏ.
     Mỗi annotation được raster trong bounding-box riêng, vẫn giữ đúng thứ tự lớp.
     Điều này giảm mạnh canvas tạm, RAM và kích thước PNG nhúng vào PDF. */
  function annRasterBounds(a,vp,W,H){
    let x1=0,y1=0,x2=W,y2=H,pad=6;
    const pts=a&&a.pts||[];
    const lineBox=()=>{x1=Math.min(a.x1,a.x2);y1=Math.min(a.y1,a.y2);x2=Math.max(a.x1,a.x2);y2=Math.max(a.y1,a.y2);};
    if(!a)return null;
    if(a.t==='pen'||a.t==='wob'||a.t==='area'){
      if(!pts.length)return null;
      x1=Math.min(...pts.map(q=>q[0]));y1=Math.min(...pts.map(q=>q[1]));x2=Math.max(...pts.map(q=>q[0]));y2=Math.max(...pts.map(q=>q[1]));
      pad=a.t==='area'?90:Math.max(8,(a.w||2)/2+7);
    }else if(a.t==='line'||a.t==='arrow'||a.t==='rect'||a.t==='ellipse'||a.t==='hl'||a.t==='wo'||a.t==='redact'||a.t==='cloud'||a.t==='meas'){
      lineBox();
      if(a.t==='arrow')pad=24+3*(a.w||2);
      else if(a.t==='cloud')pad=22;
      else if(a.t==='meas')pad=90;
      else if(a.t==='hl')pad=(a.note&&String(a.note).trim())?12:3;
      else pad=Math.max(5,(a.w||2)+4);
    }else if(a.t==='text'){
      const lines=String(a.text||'').split('\n'),fs=Math.max(8,a.fs||16);
      x1=a.x;y1=a.y;x2=a.x+Math.max(1,...lines.map(t=>t.length))*fs*.72+8;y2=a.y+Math.max(1,lines.length)*fs*1.32+6;pad=4;
    }else if(a.t==='stamp'){
      const fs=Math.max(8,a.fs||15),tw=Math.max(1,String(a.text||'').length)*fs*.76;
      x1=a.x;y1=a.y;x2=a.x+tw+fs*1.4;y2=a.y+fs*(a.date?2.5:1.85);pad=5;
    }else if(a.t==='img'){
      const cx=a.x+a.w/2,cy=a.y+a.h/2,ang=(a.rot||0)*Math.PI/180,c=Math.cos(ang),sn=Math.sin(ang);
      const cs=[[-a.w/2,-a.h/2],[a.w/2,-a.h/2],[a.w/2,a.h/2],[-a.w/2,a.h/2]].map(([dx,dy])=>[cx+dx*c-dy*sn,cy+dx*sn+dy*c]);
      x1=Math.min(...cs.map(q=>q[0]));y1=Math.min(...cs.map(q=>q[1]));x2=Math.max(...cs.map(q=>q[0]));y2=Math.max(...cs.map(q=>q[1]));pad=4;
    }else return{x:0,y:0,w:W,h:H};
    x1=Math.max(0,Math.floor(x1-pad));y1=Math.max(0,Math.floor(y1-pad));x2=Math.min(W,Math.ceil(x2+pad));y2=Math.min(H,Math.ceil(y2+pad));
    if(!(x2>x1&&y2>y1))return null;
    return{x:x1,y:y1,w:x2-x1,h:y2-y1};
  }
  function annRasterScale(b){
    const maxPx=MOBILE_ENV()?6e6:12e6,maxSide=MOBILE_ENV()?6144:9000;
    let k=Math.min(3,Math.sqrt(maxPx/Math.max(1,b.w*b.h)),maxSide/Math.max(1,b.w,b.h));
    return Math.max(1,Number.isFinite(k)?k:3);
  }
  function drawRasterCropOnPage(page,png,b,R,w,h){
    const c=pdfVisibleBox(page),o={width:b.w,height:b.h};
    if(R===90)page.drawImage(png,{...o,x:c.x+b.y+b.h,y:c.y+b.x,rotate:PDFLib.degrees(90)});
    else if(R===180)page.drawImage(png,{...o,x:c.x+c.width-b.x,y:c.y+b.y+b.h,rotate:PDFLib.degrees(180)});
    else if(R===270)page.drawImage(png,{...o,x:c.x+c.width-b.y-b.h,y:c.y+c.height-b.x,rotate:PDFLib.degrees(270)});
    else page.drawImage(png,{...o,x:c.x+b.x,y:c.y+c.height-b.y-b.h});
  }
  async function stampRasterAnnotation(doc,page,a,vp,R,w,h,W,H){
    const b=annRasterBounds(a,vp,W,H);if(!b)return;
    const k=annRasterScale(b),cv=document.createElement('canvas');
    cv.width=Math.max(1,Math.ceil(b.w*k));cv.height=Math.max(1,Math.ceil(b.h*k));
    const ctx=cv.getContext('2d');ctx.translate(-b.x*k,-b.y*k);drawAnns(ctx,[a],k,null,vp);
    const png=await doc.embedPng(await canvasToPngBytes(cv));drawRasterCropOnPage(page,png,b,R,w,h);
    cv.width=cv.height=1;
  }
  async function stampFinishOverlay(doc,page,R,w,h,W,H,n,total){
    if(!finishOn())return;
    const maxPx=MOBILE_ENV()?7e6:12e6,maxSide=MOBILE_ENV()?7000:10000;
    let k=Math.min(2,Math.sqrt(maxPx/Math.max(1,W*H)),maxSide/Math.max(W,H));k=Math.max(.8,Number.isFinite(k)?k:1.5);
    const cv=document.createElement('canvas');cv.width=Math.max(1,Math.round(W*k));cv.height=Math.max(1,Math.round(H*k));
    drawFinish(cv.getContext('2d'),k,W,H,n,total);const png=await doc.embedPng(await canvasToPngBytes(cv));
    const c=pdfVisibleBox(page);
    if(R===90)page.drawImage(png,{x:c.x+c.width,y:c.y,width:W,height:H,rotate:PDFLib.degrees(90)});
    else if(R===180)page.drawImage(png,{x:c.x+c.width,y:c.y+c.height,width:W,height:H,rotate:PDFLib.degrees(180)});
    else if(R===270)page.drawImage(png,{x:c.x,y:c.y+c.height,width:W,height:H,rotate:PDFLib.degrees(270)});
    else page.drawImage(png,{x:c.x,y:c.y,width:W,height:H});
    cv.width=cv.height=1;
  }
  async function stampAnnotations(doc,page,vp,n,total){
    const anns=vp.anns||[];
    const R=((page.getRotation().angle||0)%360+360)%360;
    const w=page.getWidth(),h=page.getHeight(),cb=pdfVisibleBox(page);
    const W=(R===90||R===270)?cb.height:cb.width,H=(R===90||R===270)?cb.width:cb.height;
    const drawable=anns.filter(a=>a.t!=='note');
    /* Whiteout/bút tẩy luôn nằm dưới các annotation khác, giống drawAnns(). */
    const isWO=a=>a.t==='wo'||a.t==='wob';
    const ordered=[...drawable.filter(isWO),...drawable.filter(a=>!isWO(a))];
    for(const a of ordered)await stampRasterAnnotation(doc,page,a,vp,R,w,h,W,H);
    await stampFinishOverlay(doc,page,R,w,h,W,H,n,total);
    for(const a of anns){
      if(a.t==='note'&&a.text)addNoteAnnot(doc,page,a.x,a.y,a.text,R,w,h);
      else if(a.t==='hl'&&a.note&&String(a.note).trim()){
        const hx=Math.max(a.x1,a.x2),hy=Math.min(a.y1,a.y2);
        addNoteAnnot(doc,page,hx,hy,String(a.note).trim(),R,w,h);
      }
    }
  }


  /* ========== PHIÊN LÀM VIỆC / TÌM KIẾM / CON DẤU / IN / NÉN / SO SÁNH ========== */
  let areaDraw=null,pendStamp=null,textCache={},saveTimer=null;
  /* v2.71: phiên được ghi SAU khi Lưu chứa chú thích đã nung vào file -> khôi phục vào
     chính file đó sẽ nhân đôi. Đánh dấu để cảnh báo rõ thay vì hỏi chung chung. */
  let sessionBaked=false;
  function newDocFinish(){return {num:{on:false,fmt:'Trang {n}/{total}',pos:'bc',start:1},
                 wm:{on:false,text:'BẢN SAO KHÔNG KIỂM SOÁT',op:.14,color:'#e63329'}};}
  let docFinish=newDocFinish();
  function finishOn(){return docFinish.num.on||docFinish.wm.on;}

  function finishArea(){
    if(!areaDraw)return;
    const {box,vp,ann}=areaDraw;areaDraw=null;
    if(ann.pts.length<3){redrawOverlay(box);return;}
    vp.anns=vp.anns||[];vp.anns.push(ann);pushUndo({vp,a:ann});
    redrawOverlay(box);markDirty();
  }
  document.addEventListener('dblclick',e=>{if(areaDraw&&tool==='area')finishArea();});

  function imgToDurl(el,cap=1600){
    const k=Math.min(1,cap/Math.max(el.naturalWidth||el.width,el.naturalHeight||el.height));
    const cv=document.createElement('canvas');
    cv.width=Math.max(1,Math.round((el.naturalWidth||el.width)*k));
    cv.height=Math.max(1,Math.round((el.naturalHeight||el.height)*k));
    cv.getContext('2d').drawImage(el,0,0,cv.width,cv.height);
    return cv.toDataURL('image/png');
  }

  function drawFinish(ctx,scale,W,H,n,total){
    if(docFinish.wm.on&&docFinish.wm.text){
      ctx.save();ctx.globalAlpha=+docFinish.wm.op;ctx.fillStyle=docFinish.wm.color;
      ctx.translate(W*scale/2,H*scale/2);ctx.rotate(-Math.atan2(H,W));
      const fs=Math.max(18,(W*scale*1.55)/Math.max(6,docFinish.wm.text.length));
      ctx.font='bold '+fs+'px "Segoe UI",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.fillText(docFinish.wm.text,0,0);ctx.restore();
    }
    if(docFinish.num.on&&n){
      ctx.save();ctx.fillStyle='#333';const fs=10*scale;
      ctx.font=fs+'px "Segoe UI",sans-serif';ctx.textBaseline='bottom';
      const st=+docFinish.num.start||1;
      const t=docFinish.num.fmt.replace('{n}',n+st-1).replace('{total}',total+st-1);
      if(docFinish.num.pos==='br'){ctx.textAlign='right';ctx.fillText(t,(W-16)*scale,(H-9)*scale);}
      else{ctx.textAlign='center';ctx.fillText(t,W*scale/2,(H-9)*scale);}
      ctx.restore();
    }
  }

  // Trang PDF -> trang ảnh 200dpi (dự phòng khi pdf-lib không xử lý được cấu trúc file)
  async function rasterPdfPage(out,pjs,pageIndex,K=250/72,q=.9){
    const page=await pjs.getPage(pageIndex+1);
    const rot=(page.rotate||0)%360;
    let v=page.getViewport({scale:K,rotation:rot});
    {const MAXPX=36e6,MAXSIDE=12000,px=v.width*v.height,mx=Math.max(v.width,v.height);   /* 4.1: trần RAM/canvas (≈144 MB RGBA) — trang khổ lớn tự giảm DPI */
     const f=Math.min(1,Math.sqrt(MAXPX/px),MAXSIDE/mx);if(f<1){K=K*f;v=page.getViewport({scale:K,rotation:rot});}}
    const cv=document.createElement('canvas');cv.width=Math.floor(v.width);cv.height=Math.floor(v.height);
    const ctx=cv.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,cv.width,cv.height);
    await page.render({canvasContext:ctx,viewport:v,annotationMode:(pdfjsLib.AnnotationMode&&pdfjsLib.AnnotationMode.ENABLE_STORAGE)||undefined}).promise;
    const jb=await new Promise(r=>cv.toBlob(r,'image/jpeg',q));
    if(!jb)throw new Error('Trang quá lớn.');
    const img=await out.embedJpg(new Uint8Array(await jb.arrayBuffer()));
    const W=v.width/K,H=v.height/K;
    const p=out.addPage([W,H]);
    p.drawImage(img,{x:0,y:0,width:W,height:H});
    cv.width=1;cv.height=1;
    try{page.cleanup();}catch(_){}
  }

  /* ----- v2.48 RenderBudget: làm phẳng redact ở >=200 dpi, tile nếu trang lớn ----- */
  function flattenBudget(){return {dpi:200,maxPx:MOBILE_ENV()?10e6:18e6,maxSide:MOBILE_ENV()?8192:12000};}
  async function addFlattenedPageBudgeted(out,vp,n,total){
    const page=await pdfDoc.getPage(vp.p),rot=(((page.rotate||0)+vp.rot)%360+360)%360,b=flattenBudget();
    const k=b.dpi/72,v=page.getViewport({scale:k,rotation:rot}),W=v.width/k,H=v.height/k;
    const p=out.addPage([W,H]);
    const px=v.width*v.height,needTile=px>b.maxPx||Math.max(v.width,v.height)>b.maxSide;
    const tileW=needTile?Math.max(256,Math.min(v.width,b.maxSide,Math.floor(Math.sqrt(b.maxPx)))):v.width;
    const tileH=needTile?Math.max(256,Math.min(v.height,b.maxSide,Math.floor(b.maxPx/Math.max(1,tileW)))):v.height;
    const overlap=needTile?2:0; // chồng mép 2 px để PDF viewer không hiện đường hairline giữa các tile
    for(let y0=0;y0<v.height;y0+=tileH){
      const h=Math.min(tileH+overlap,v.height-y0);
      for(let x0=0;x0<v.width;x0+=tileW){
        const w=Math.min(tileW+overlap,v.width-x0),cv=document.createElement('canvas');cv.width=Math.max(1,Math.ceil(w));cv.height=Math.max(1,Math.ceil(h));
        const ctx=cv.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,cv.width,cv.height);
        const task=page.render({canvasContext:ctx,viewport:v,transform:[1,0,0,1,-x0,-y0],annotationMode:(pdfjsLib.AnnotationMode&&pdfjsLib.AnnotationMode.ENABLE_STORAGE)||undefined});await task.promise;
        ctx.save();ctx.translate(-x0,-y0);
        drawAnns(ctx,(vp.anns||[]).filter(a=>a.t!=='note'),k,null,vp);
        (vp.anns||[]).forEach(a=>{if(a.t==='note')drawNoteIcon(ctx,a.x,a.y,k);});
        drawFinish(ctx,k,v.width/k,v.height/k,n,total);ctx.restore();
        const jb=await new Promise(r=>cv.toBlob(r,'image/jpeg',.96));if(!jb)throw new Error(T('Trang quá lớn khi làm phẳng.'));
        const img=await out.embedJpg(new Uint8Array(await jb.arrayBuffer())),pw=w/k,ph=h/k,px0=x0/k,py=H-(y0+h)/k;
        p.drawImage(img,{x:px0,y:py,width:pw,height:ph});cv.width=cv.height=1;
      }
    }
    for(const a of (vp.anns||[])){
      if(a.t==='note'&&a.text)addNoteAnnot(out,p,a.x,a.y,a.text,0,W,H);
      else if(a.t==='hl'&&a.note&&String(a.note).trim())addNoteAnnot(out,p,Math.max(a.x1,a.x2),Math.min(a.y1,a.y2),String(a.note).trim(),0,W,H);
    }
    try{page.cleanup();}catch(_){}
    if(needTile)showNotice(T('Trang khổ lớn đã được làm phẳng theo từng dải ở 200 dpi để tránh hết bộ nhớ.'),3500);
    return p;
  }

  /* ----- render đầy đủ 1 trang (nền + chú thích + đánh số/watermark) ----- */
  async function renderFullPage(vp,k,n,total){
    const page=await pdfDoc.getPage(vp.p);
    const rot=(((page.rotate||0)+vp.rot)%360+360)%360,base=page.getViewport({scale:1,rotation:rot});
    const maxPx=MOBILE_ENV()?16e6:26e6,maxSide=MOBILE_ENV()?10000:14000;
    let rk=Math.min(k,Math.sqrt(maxPx/Math.max(1,base.width*base.height)),maxSide/Math.max(base.width,base.height));
    rk=Math.max(.5,Number.isFinite(rk)?rk:k);
    const v=page.getViewport({scale:rk,rotation:rot});
    const cv=document.createElement('canvas');cv.width=v.width;cv.height=v.height;cv._easyScale=rk;
    const ctx=cv.getContext('2d');
    ctx.fillStyle='#fff';ctx.fillRect(0,0,cv.width,cv.height);
    await page.render({canvasContext:ctx,viewport:v,annotationMode:(pdfjsLib.AnnotationMode&&pdfjsLib.AnnotationMode.ENABLE_STORAGE)||undefined}).promise;
    drawAnns(ctx,(vp.anns||[]).filter(a=>a.t!=='note'),rk,null,vp);
    (vp.anns||[]).forEach(a=>{if(a.t==='note')drawNoteIcon(ctx,a.x,a.y,rk);});
    drawFinish(ctx,rk,v.width/rk,v.height/rk,n,total);
    return cv;
  }

  /* ----- phiên làm việc (autosave + file .json) ----- */
  function docFP(){return docFingerprint||baseName+'|'+(originalBytes?originalBytes.length:(srcRef&&srcRef.size)||0);}
  const SESSION_DB='easypdf_state_v230',SESSION_STORE='sessions',SESSION_ASSET_STORE='assets';
  const SESSION_TTL_MS=30*24*60*60*1000,SESSION_MAX_ITEMS=16,SESSION_MAX_CHARS=12*1024*1024;
  let sessionDbPromise=null,sessionPruned=false;
  function dataUrlToBlobLocal(durl){
    try{
      const s=String(durl||''),m=s.match(/^data:([^;,]*)(;base64)?,([\s\S]*)$/);if(!m)return null;
      const mime=m[1]||'application/octet-stream',raw=m[2]?atob(m[3]):decodeURIComponent(m[3]);
      const u8=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)u8[i]=raw.charCodeAt(i)&255;
      return new Blob([u8],{type:mime});
    }catch(e){console.warn('DataURL -> Blob:',e);return null;}
  }
  async function sessionDeleteAssetsForFp(fp,db0){
    const db=db0||await sessionDB();if(!db||!db.objectStoreNames.contains(SESSION_ASSET_STORE))return;
    const prefix=String(fp)+'|';
    try{await new Promise(ok=>{
      const tx=db.transaction(SESSION_ASSET_STORE,'readwrite'),st=tx.objectStore(SESSION_ASSET_STORE);
      const range=IDBKeyRange.bound(prefix,prefix+'\uffff'),q=st.openCursor(range);
      q.onsuccess=()=>{const c=q.result;if(!c)return;c.delete();c.continue();};tx.oncomplete=ok;tx.onerror=ok;
    });}catch(_){ }
  }
  async function sessionGcAssetsForFp(fp,keep){
    const db=await sessionDB();if(!db||!db.objectStoreNames.contains(SESSION_ASSET_STORE))return;
    const ks=new Set((keep||[]).filter(Boolean)),prefix=String(fp)+'|';
    try{await new Promise(ok=>{
      const tx=db.transaction(SESSION_ASSET_STORE,'readwrite'),st=tx.objectStore(SESSION_ASSET_STORE),q=st.openCursor(IDBKeyRange.bound(prefix,prefix+'\uffff'));
      q.onsuccess=()=>{const c=q.result;if(!c)return;if(!ks.has(String(c.key)))c.delete();c.continue();};tx.oncomplete=ok;tx.onerror=ok;
    });}catch(_){}
  }
  async function sessionPrune(db){
    if(!db||sessionPruned)return;sessionPruned=true;
    try{
      const rows=await new Promise((ok,bad)=>{
        const tx=db.transaction(SESSION_STORE,'readonly'),st=tx.objectStore(SESSION_STORE),items=[];
        const q=st.openCursor();q.onsuccess=()=>{const c=q.result;if(!c){ok(items);return;}const sv=String(c.value||'');let ts=0;try{ts=+JSON.parse(sv).ts||0;}catch(_){}items.push({key:c.key,s:sv,ts});c.continue();};q.onerror=()=>bad(q.error);
      });
      const now=Date.now(),keep=rows.filter(x=>x.ts&&now-x.ts<=SESSION_TTL_MS).sort((a,b)=>b.ts-a.ts);
      let chars=0;const keepKeys=new Set();
      for(const x of keep){if(keepKeys.size>=SESSION_MAX_ITEMS||chars+x.s.length>SESSION_MAX_CHARS)continue;keepKeys.add(String(x.key));chars+=x.s.length;}
      const dels=rows.filter(x=>!keepKeys.has(String(x.key))).map(x=>x.key);
      if(dels.length){
        await new Promise(ok=>{const tx=db.transaction(SESSION_STORE,'readwrite'),st=tx.objectStore(SESSION_STORE);dels.forEach(k=>st.delete(k));tx.oncomplete=ok;tx.onerror=ok;});
        for(const k of dels)await sessionDeleteAssetsForFp(k,db);
      }
    }catch(e){console.warn('Session prune:',e);}
  }
  function sessionDB(){
    if(!('indexedDB' in window))return Promise.resolve(null);
    if(sessionDbPromise)return sessionDbPromise;
    sessionDbPromise=new Promise(resolve=>{
      try{
        /* v2.66: DB version 2 thêm object store binary cho ảnh annotation. */
        const q=indexedDB.open(SESSION_DB,2);
        q.onupgradeneeded=()=>{
          if(!q.result.objectStoreNames.contains(SESSION_STORE))q.result.createObjectStore(SESSION_STORE);
          if(!q.result.objectStoreNames.contains(SESSION_ASSET_STORE))q.result.createObjectStore(SESSION_ASSET_STORE);
        };
        q.onsuccess=()=>{const db=q.result;resolve(db);setTimeout(()=>sessionPrune(db),0);};q.onerror=()=>resolve(null);
      }catch(_){resolve(null);}
    });
    return sessionDbPromise;
  }
  async function sessionAssetPut(key,blob){
    const db=await sessionDB();if(!db||!blob||!db.objectStoreNames.contains(SESSION_ASSET_STORE))return false;
    try{await new Promise((ok,bad)=>{const tx=db.transaction(SESSION_ASSET_STORE,'readwrite');tx.objectStore(SESSION_ASSET_STORE).put(blob,key);tx.oncomplete=ok;tx.onerror=()=>bad(tx.error);});return true;}catch(e){console.warn('Lưu asset phiên:',e);return false;}
  }
  async function sessionAssetGetDataUrl(key){
    if(!key)return null;const db=await sessionDB();if(!db||!db.objectStoreNames.contains(SESSION_ASSET_STORE))return null;
    try{const blob=await new Promise((ok,bad)=>{const tx=db.transaction(SESSION_ASSET_STORE,'readonly'),q=tx.objectStore(SESSION_ASSET_STORE).get(key);q.onsuccess=()=>ok(q.result||null);q.onerror=()=>bad(q.error);});return blob?await blobToDataUrl(blob):null;}catch(e){console.warn('Đọc asset phiên:',e);return null;}
  }
  async function sessionAssetGetBlob(key){
    if(!key)return null;const db=await sessionDB();if(!db||!db.objectStoreNames.contains(SESSION_ASSET_STORE))return null;
    try{return await new Promise((ok,bad)=>{const tx=db.transaction(SESSION_ASSET_STORE,'readonly'),q=tx.objectStore(SESSION_ASSET_STORE).get(key);q.onsuccess=()=>ok(q.result||null);q.onerror=()=>bad(q.error);});}catch(e){console.warn('Đọc Blob phiên:',e);return null;}
  }
  let lastWorkingPdfBytesRef=null;
  async function persistWorkingPdf(fp){
    if(!workingPdfDirty)return null;
    try{
      const bytes=await getOriginalBytes();if(!bytes)return null;
      /* v2.77: nền không đổi kể từ lần ghi trước => dùng lại key (khỏi ghi lại cả tệp PDF mỗi lần
         tự lưu). Nền đổi => key MỚI theo revision; key cũ chỉ bị dọn sau khi JSON mới đã ghi. */
      if(lastWorkingPdfKey&&lastWorkingPdfBytesRef===bytes&&String(lastWorkingPdfKey).startsWith(String(fp)+'|'))return lastWorkingPdfKey;
      const key=sessionAssetRevKey(fp,'__working_pdf__','base');
      if(await sessionAssetPut(key,new Blob([bytes],{type:'application/pdf'}))){lastWorkingPdfBytesRef=bytes;return key;}
      return null;
    }catch(e){console.warn('Lưu working PDF:',e);return null;}
  }
  function annAssetId(a){
    if(!a._assetId)a._assetId=(window.crypto&&typeof window.crypto.randomUUID==='function')?window.crypto.randomUUID():('a'+Date.now().toString(36)+Math.random().toString(36).slice(2));
    return a._assetId;
  }
  function annDataSig(v){
    /* v2.77: chữ ký cũ (độ dài + 28 ký tự đầu/cuối) có thể trùng giữa hai ảnh cùng kích thước
       vì phần đầu base64 là header. Lấy thêm 96 mẫu rải đều + băm FNV-1a toàn chuỗi. */
    v=String(v||'');let h=0x811c9dc5;
    for(let i=0;i<v.length;i++){h^=v.charCodeAt(i);h=Math.imul(h,0x01000193);}
    let smp='';const n=v.length;if(n)for(let k=0;k<96;k++)smp+=v.charCodeAt(Math.floor(k*(n-1)/95)).toString(36);
    return n+'|'+(h>>>0).toString(36)+'|'+smp.length+'|'+v.slice(-28);
  }
  let sessionAssetSeq=0;
  function sessionAssetRevKey(fp,id,slot){return String(fp)+'|'+id+'|'+slot+'|r'+Date.now().toString(36)+'.'+(++sessionAssetSeq).toString(36);}
  async function persistAnnDataUrl(fp,a,field,keyProp,sigProp,slot){
    /* v2.77: trả true = JSON có thể tham chiếu key; false = phải giữ dữ liệu inline.
       - key mang revision riêng: không ghi đè asset mà phiên cũ đang tham chiếu;
       - ghi hỏng => XOÁ key cũ khỏi đối tượng để serAnn giữ ảnh MỚI inline,
         không bao giờ để JSON trỏ về ảnh trước khi chỉnh. */
    const val=a&&a[field];if(typeof val!=='string'||!val.startsWith('data:'))return true;
    const sig=annDataSig(val);
    if(a[keyProp]&&a[sigProp]===sig&&String(a[keyProp]).startsWith(String(fp)+'|'))return true;
    const blob=dataUrlToBlobLocal(val);
    if(blob){
      const key=sessionAssetRevKey(fp,annAssetId(a),slot);
      if(await sessionAssetPut(key,blob)){a[keyProp]=key;a[sigProp]=sig;return true;}
    }
    delete a[keyProp];delete a[sigProp];
    return false;
  }
  async function prepareSessionAssets(fp){
    let inlineFallback=0;
    for(const vp of vpages)for(const a of (vp.anns||[]))if(a&&a.t==='img'){
      if(!(await persistAnnDataUrl(fp,a,'durl','_durlKey','_durlAssetSig','current')))inlineFallback++;
      if(!(await persistAnnDataUrl(fp,a,'_orig','_origKey','_origAssetSig','original')))inlineFallback++;
    }
    return {inlineFallback};
  }
  function invalidateSessionImageAssetKeys(){
    for(const vp of vpages)for(const a of (vp.anns||[]))if(a&&a.t==='img'){
      delete a._durlKey;delete a._origKey;delete a._durlAssetSig;delete a._origAssetSig;
    }
  }
  async function ensureAnnOriginalData(a){
    if(!a)return null;if(a._orig)return a._orig;
    if(a._origKey){const v=await sessionAssetGetDataUrl(a._origKey);if(v){a._orig=v;return v;}}
    return null;
  }
  async function sessionClearAll(){
    const db=await sessionDB();
    if(db)try{await new Promise(ok=>{
      const stores=[SESSION_STORE];if(db.objectStoreNames.contains(SESSION_ASSET_STORE))stores.push(SESSION_ASSET_STORE);
      const tx=db.transaction(stores,'readwrite');tx.objectStore(SESSION_STORE).clear();if(stores.length>1)tx.objectStore(SESSION_ASSET_STORE).clear();tx.oncomplete=ok;tx.onerror=ok;
    });}catch(e){easyWarn('sessionClearAll',e);}
    LS.keys().filter(k=>k.startsWith('ccpdf_s_')).forEach(k=>LS.remove(k));return true;
  }
  window.easyClearSavedSessions=sessionClearAll;
  async function sessionSet(fp,json){
    const db=await sessionDB();
    if(db)try{await new Promise((ok,bad)=>{const tx=db.transaction(SESSION_STORE,'readwrite');tx.objectStore(SESSION_STORE).put(json,fp);tx.oncomplete=ok;tx.onerror=()=>bad(tx.error);});return true;}catch(e){console.warn('IndexedDB autosave lỗi:',e);}
    if(json.length<4500000&&LS.set('ccpdf_s_'+fp,json))return true;return false;
  }
  async function sessionGet(fp){
    const db=await sessionDB();
    if(db)try{const v=await new Promise((ok,bad)=>{const tx=db.transaction(SESSION_STORE,'readonly');const q=tx.objectStore(SESSION_STORE).get(fp);q.onsuccess=()=>ok(q.result||null);q.onerror=()=>bad(q.error);});if(v)return v;}catch(e){easyWarn('sessionGet',e);}
    return LS.get('ccpdf_s_'+fp,null);
  }
  async function sessionDel(fp){
    const db=await sessionDB();if(db)try{await new Promise(ok=>{const tx=db.transaction(SESSION_STORE,'readwrite');tx.objectStore(SESSION_STORE).delete(fp);tx.oncomplete=ok;tx.onerror=ok;});}catch(e){easyWarn('sessionDel',e);}
    if(db)await sessionDeleteAssetsForFp(fp,db);LS.remove('ccpdf_s_'+fp);
  }
  function serAnn(a){
    const o={...a};delete o.el;delete o._srcFile;delete o._durlAssetSig;delete o._origAssetSig;
    /* Khi binary đã vào IndexedDB, JSON chỉ giữ key thay vì chuỗi base64 rất lớn. */
    if(o._durlKey)delete o.durl;if(o._origKey)delete o._orig;return o;
  }
  async function revAnn(a){
    const o={...a};
    if(o.t==='img'){
      if(!o.durl&&o._durlKey)o.durl=await sessionAssetGetDataUrl(o._durlKey);
      if(o.durl){
        const el=new Image();await new Promise(res=>{el.onload=res;el.onerror=res;el.src=o.durl;});o.el=el;
      }
    }
    return o;
  }
  let lastWorkingPdfKey=null;
  function serializeSession(){
    return{v:5,fp:docFP(),ts:Date.now(),baked:sessionBaked?1:0,docFinish,workingPdfKey:lastWorkingPdfKey||null,forms:[...pdfFormValues.entries()],
      om:omItems.map(it=>({t:it.t,lv:it.lv|0,li:omResolveIndex(it)})).filter(e=>e.li>=0),omT:omTouched?1:0,
      vpages:vpages.map(vp=>({p:vp.p,rot:vp.rot||0,scaleMM:vp.scaleMM||null,scaleZones:(vp.scaleZones&&vp.scaleZones.length)?vp.scaleZones.map(z=>({...z})):undefined,anns:(vp.anns||[]).map(serAnn)}))};
  }
  async function applySession(s){
    /* v2.77: kiểm tra toàn bộ TRƯỚC, chỉ ghi vào editor khi phiên đầy đủ và khớp nền.
       Trả {ok,reason,missing}. Không lọc bỏ trang lệch nền rồi áp phần còn lại nữa. */
    if(!s||!Array.isArray(s.vpages)||!s.vpages.length)return {ok:false,reason:'empty'};
    if(s.vpages.some(e=>!(e&&e.p>=1&&e.p<=numPages)))return {ok:false,reason:'base-mismatch'};
    const restored=[];let missing=0;
    for(const e of s.vpages){
      const anns=[];
      for(const a of (e.anns||[])){const r=await revAnn(a);if(r&&r.t==='img'&&!r.durl){missing++;continue;}anns.push(r);}
      restored.push({p:e.p,rot:e.rot||0,scaleMM:e.scaleMM||null,scaleZones:Array.isArray(e.scaleZones)?e.scaleZones.filter(z=>z&&isFinite(z.mm)&&z.mm>0).map(z=>({x1:+z.x1,y1:+z.y1,x2:+z.x2,y2:+z.y2,mm:+z.mm})):undefined,anns});
    }
    if(missing&&!confirm(T('Phiên phục hồi thiếu # ảnh chèn (dữ liệu ảnh không còn đọc được).\n\nOK = khôi phục phần còn lại, bỏ các ảnh thiếu.\nHuỷ = không khôi phục, giữ nguyên tài liệu và bản ghi phục hồi.').replace('#',missing)))return {ok:false,reason:'missing-assets',missing};
    docFinish=Object.assign(docFinish,s.docFinish||{});pdfFormValues.clear();for(const it of (s.forms||[]))if(Array.isArray(it)&&it.length===2)pdfFormValues.set(it[0],it[1]);
    vpages=restored;
    omItems=(s.om||[]).map(e=>({t:e.t||'',lv:Math.min(2,e.lv|0),li:e.li,oid:null}));
    omItems.forEach(it=>{if(vpages[it.li])it.oid=omOid(vpages[it.li]);});omTouched=!!s.omT||omItems.length>0;sessionBaked=!!s.baked;vSel.clear();vAnchor=-1;return {ok:true,missing};
  }

  /* v3.34 (EP-02): tự lưu chạy MỘT lần tại một thời điểm. Lượt gọi đến khi đang có lượt chạy thì chờ lượt đó xong rồi
     chạy lại (gom thành một lượt mới nhất). Lượt đang chạy bỏ ghi nếu tài liệu đã bị đóng/thay (pdfDocId đổi). */
  let sessionWriteP=null,sessionNextP=null;
  async function writeSessionNow(){
    if(sessionWriteP){   /* mọi lời gọi đến trong lúc đang ghi dùng CHUNG một lượt kế tiếp (gom lại) */
      if(!sessionNextP){const cur=sessionWriteP;sessionNextP=(async()=>{try{await cur;}catch(_){}sessionNextP=null;return writeSessionNow();})();}
      return sessionNextP;
    }
    const p=writeSessionOnce();sessionWriteP=p;
    try{return await p;}finally{if(sessionWriteP===p)sessionWriteP=null;}
  }
  async function writeSessionOnce(){
    if(!pdfDoc||!sessionDirty)return true;
    /* v2.77: không chụp phiên giữa chừng một giao dịch lưu (nền có thể đang được thay). */
    if(easySaving){if(!saveTimer)saveTimer=setTimeout(()=>{saveTimer=null;writeSessionNow();},900);return false;}
    const wid=pdfDocId,stale=()=>pdfDocId!==wid||!pdfDoc;   /* v3.34: tài liệu đã đổi giữa chừng → không ghi phiên của tài liệu cũ */
    try{
      const fp=docFP();await prepareSessionAssets(fp);
      if(stale())return false;
      /* v2.76: khi nền PDF đã đổi (chèn/xoá trang, rebase sau Save) thì PDF nền là THÀNH PHẦN
         BẮT BUỘC của phiên. Ghi hụt nó mà vẫn báo thành công sẽ tạo phiên phục hồi thiếu trang,
         và tệ hơn là GC bên dưới xoá mất bản phục hồi cũ còn dùng được. */
      const needWorking=!!workingPdfDirty;
      const wkey=await persistWorkingPdf(fp);
      if(stale())return false;
      if(needWorking&&!wkey){
        showNotice(T('Không lưu được bản PDF nền của phiên làm việc — phiên phục hồi sẽ thiếu trang nên EasyPDF không ghi đè bản cũ. Hãy bấm "Lưu PDF" để giữ kết quả.'),6000);
        return false;
      }
      if(wkey)lastWorkingPdfKey=wkey;
      const j=JSON.stringify(serializeSession()),ok=await sessionSet(fp,j);
      if(stale())return ok;   /* đã ghi đúng dữ liệu của tài liệu cũ; bỏ bước GC vì 'keep' lúc này thuộc tài liệu mới */
      if(ok){
        const keep=[lastWorkingPdfKey];
        for(const vp of vpages)for(const a of (vp.anns||[]))if(a&&a.t==='img'){keep.push(a._durlKey,a._origKey);}
        await sessionGcAssetsForFp(fp,keep);
      }else showNotice(T('Không thể tự lưu phiên làm việc — bộ nhớ trình duyệt không khả dụng.'),3500);
      return ok;
    }catch(e){console.warn('Autosave lỗi:',e);return false;}
  }
  function cancelAutosave(){clearTimeout(saveTimer);saveTimer=null;}
  async function flushAutosave(){cancelAutosave();return await writeSessionNow();}
  function markDirty(){pdfRevision++;sessionDirty=true;syncDirtyUI();cancelAutosave();saveTimer=setTimeout(()=>{saveTimer=null;writeSessionNow();},900);}
  async function restoreWorkingPdfFromSession(s){
    if(!s||!s.workingPdfKey)return false;
    let blob=null;try{blob=await sessionAssetGetBlob(s.workingPdfKey);}catch(e){easyWarn('restoreWorkingPdfFromSession.blob',e);}
    if(!blob)return false;
    let bytes,nd;
    try{bytes=new Uint8Array(await blob.arrayBuffer());nd=await loadPdfJsWithPassword({data:bytes.slice(0),isEvalSupported:false});}
    catch(e){console.warn('Đọc PDF nền của phiên:',e);return false;}
    /* v2.77: nền phải khớp mọi trang mà phiên tham chiếu; không khớp thì bỏ, KHÔNG thay pdfDoc. */
    if((s.vpages||[]).some(e=>!(e&&e.p>=1&&e.p<=nd.numPages))){try{await nd.destroy();}catch(_){}return false;}
    /* Không huỷ PDF cũ ở đây: tryRestoreSession sẽ huỷ sau khi áp phiên thành công, hoặc hoàn lại nếu bị huỷ giữa chừng. */
    pdfDoc=nd;originalBytes=bytes;srcRef=null;numPages=nd.numPages;
    lastWorkingPdfKey=s.workingPdfKey;lastWorkingPdfBytesRef=bytes;
    workingPdfDirty=true;textCache={};return true;
  }
  async function tryRestoreSession(){
    try{
      const fp0=docFP();let j=await sessionGet(fp0),lg=null;
      if(!j){lg=window.easyFpLegacy?easyFpLegacy(fp0):null;if(lg)j=await sessionGet(lg);}   /* v3.33: phiên lưu bằng dấu vân cũ */
      if(!j)return;const s=JSON.parse(j);
      if(s.fp&&s.fp!==fp0&&s.fp!==lg)return;
      const nAnns=(s.vpages||[]).reduce((t,e)=>t+(e.anns?e.anns.length:0),0),nOm=(s.om&&s.om.length)||0,hasWorking=!!s.workingPdfKey;
      if(!nAnns&&!s.docFinish&&!nOm&&!hasWorking)return;
      const warn=s.baked?('\n'+T('⚠ Phiên này được ghi SAU khi đã Lưu. Nếu file đang mở chính là file vừa lưu thì chú thích đã nằm sẵn trong file — khôi phục sẽ làm chúng bị nhân đôi.')):'';
      if(confirm(T('Tìm thấy phiên làm việc trước của file này (# chú thích$, lưu &).')
            .replace('#',nAnns).replace('$',nOm?', '+nOm+' '+T('mục mục lục'):'')
            .replace('&',new Date(s.ts).toLocaleString())+warn+'\n'+T('Khôi phục?'))){
        const snap={pdfDoc,originalBytes,srcRef,numPages,lastWorkingPdfKey,lastWorkingPdfBytesRef,workingPdfDirty,textCache};
        if(hasWorking&&!(await restoreWorkingPdfFromSession(s))){
          alert(T('Phiên phục hồi KHÔNG đầy đủ: thiếu hoặc hỏng bản PDF nền đã chỉnh sửa (trang chèn/xoá, nền sau khi Lưu).\n\nEasyPDF giữ nguyên PDF đang mở và KHÔNG áp phiên, để tránh đặt chú thích lên sai nền. Bản ghi phục hồi được giữ lại.'));
          return;
        }
        const r=await applySession(s);
        if(!r||!r.ok){
          if(hasWorking&&snap.pdfDoc&&pdfDoc!==snap.pdfDoc){
            /* Hoàn lại PDF đang mở: phiên không được áp nên không được để lại nền mới. */
            const nd2=pdfDoc;
            pdfDoc=snap.pdfDoc;originalBytes=snap.originalBytes;srcRef=snap.srcRef;numPages=snap.numPages;
            lastWorkingPdfKey=snap.lastWorkingPdfKey;lastWorkingPdfBytesRef=snap.lastWorkingPdfBytesRef;workingPdfDirty=snap.workingPdfDirty;textCache=snap.textCache;
            try{await nd2.destroy();}catch(_){}
          }
          if(r&&r.reason==='base-mismatch')alert(T('Phiên phục hồi không khớp số trang của tệp đang mở nên không được áp. Tài liệu và bản ghi phục hồi được giữ nguyên.'));
          return;
        }
        if(hasWorking&&snap.pdfDoc&&snap.pdfDoc!==pdfDoc){try{await snap.pdfDoc.destroy();}catch(_){}}
        pdfRevision++;sessionDirty=true;syncDirtyUI();
      }
    }catch(e){console.warn('Khôi phục phiên lỗi:',e);}
  }

  /* ----- con dấu & chữ ký ----- */
  const STAMP_TEXTS=['ĐÃ KIỂM TRA','ĐÃ PHÊ DUYỆT','FOR CONSTRUCTION','CONTROLLED COPY','KHÔNG ĐẠT'];
  /* v3.09: chữ con dấu có sẵn (và chữ đóng dấu mờ "BẢN SAO KHÔNG KIỂM SOÁT", chú thích QR) theo ngôn ngữ giao diện.
     Chữ đã đóng lên tài liệu là nội dung tài liệu: đổi ngôn ngữ sau đó KHÔNG làm đổi con dấu đã đặt. */
  const STAMP_L10N={
    'ĐÃ KIỂM TRA':{en:'CHECKED',id:'SUDAH DIPERIKSA',fil:'NASURI NA',hi:'जाँचा गया',ko:'검토 완료',ja:'確認済み','zh-CN':'已检查'},
    'ĐÃ PHÊ DUYỆT':{en:'APPROVED',id:'DISETUJUI',fil:'INAPRUBAHAN',hi:'स्वीकृत',ko:'승인됨',ja:'承認済み','zh-CN':'已批准'},
    'FOR CONSTRUCTION':{en:'FOR CONSTRUCTION',id:'UNTUK KONSTRUKSI',fil:'PARA SA KONSTRUKSIYON',hi:'निर्माण हेतु',ko:'시공용',ja:'施工用','zh-CN':'用于施工'},
    'CONTROLLED COPY':{en:'CONTROLLED COPY',id:'SALINAN TERKENDALI',fil:'KONTROLADONG KOPYA',hi:'नियंत्रित प्रति',ko:'관리 사본',ja:'管理コピー','zh-CN':'受控副本'},
    'KHÔNG ĐẠT':{en:'REJECTED',id:'TIDAK LULUS',fil:'HINDI PUMASA',hi:'अस्वीकृत',ko:'불합격',ja:'不合格','zh-CN':'不合格'},
    'BẢN SAO KHÔNG KIỂM SOÁT':{en:'UNCONTROLLED COPY',id:'SALINAN TIDAK TERKENDALI',fil:'HINDI KONTROLADONG KOPYA',hi:'अनियंत्रित प्रति',ko:'비관리 사본',ja:'管理外コピー','zh-CN':'非受控副本'},
    'QUÉT MÃ':{en:'SCAN ME',id:'PINDAI KODE',fil:'I-SCAN ANG CODE',hi:'स्कैन करें',ko:'스캔하세요',ja:'スキャン','zh-CN':'扫码'}
  };
  function stampTr(vi){const r=STAMP_L10N[vi];if(LANG==='pt'&&I18N_PT[normT(vi)])return I18N_PT[normT(vi)];if(!r||LANG==='vi')return vi;return r[LANG]||r.en||vi;}
  /* Chữ có phải bản mặc định (bất kỳ ngôn ngữ nào) của chuỗi gốc vi không? → trả về khoá vi, hoặc null nếu người dùng đã tự sửa */
  function stampDefaultKey(text){for(const k of Object.keys(STAMP_L10N)){if(text===k)return k;const r=STAMP_L10N[k];for(const l in r)if(r[l]===text)return k;}return null;}
  window.stampTr=stampTr;window.stampDefaultKey=stampDefaultKey;
  function getSigs(){return LS.json('ccpdf_sigs',[]);}
  function setSigs(v){if(!LS.set('ccpdf_sigs',JSON.stringify(v)))alert(T('Không lưu được chữ ký (bộ nhớ trình duyệt bị chặn/đầy).'));}
  function buildStampPanel(){
    const p=$('stampPanel');p.innerHTML='';
    STAMP_TEXTS.forEach(t0=>{
      const t=stampTr(t0);   // chữ hiển thị trên nút và đóng lên trang theo ngôn ngữ đang dùng
      const b=document.createElement('button');b.textContent='🏷 '+t;
      b.onclick=()=>{pendStamp={text:t};toggleStampPanel(false);setTool('stamp');$('annoMsg').textContent=T('Con dấu "#" — click vào trang để đóng dấu.').replace('#',t);};
      p.appendChild(b);
    });
    const bc=document.createElement('button');bc.textContent=T('🏷 Nội dung khác…');
    bc.onclick=()=>{const t=prompt(T('Nội dung con dấu:'));if(t&&t.trim()){pendStamp={text:t.trim().toUpperCase()};toggleStampPanel(false);setTool('stamp');$('annoMsg').textContent=T('Click vào trang để đóng dấu.');}};
    p.appendChild(bc);
    p.appendChild(document.createElement('hr'));
    getSigs().forEach((s,i)=>{
      const row=document.createElement('div');row.className='sig';
      const b=document.createElement('button');
      b.innerHTML=`<img src="${s.durl}" alt=""> ${esc(s.name)}`;
      b.onclick=()=>{
        const im=new Image();
        im.onload=()=>{pendStamp={durl:s.durl,w:im.naturalWidth,h:im.naturalHeight};toggleStampPanel(false);setTool('stamp');$('annoMsg').textContent=T('Click vào trang để đặt chữ ký/dấu.');};
        im.src=s.durl;
      };
      const d=document.createElement('button');d.className='del';d.textContent='✕';
      d.onclick=ev=>{ev.stopPropagation();const arr=getSigs();arr.splice(i,1);setSigs(arr);buildStampPanel();};
      row.appendChild(b);row.appendChild(d);p.appendChild(row);
    });
    const add=document.createElement('button');add.textContent=T('＋ Thêm chữ ký / mộc từ file ảnh…');
    add.onclick=()=>$('sigInput').click();
    p.appendChild(add);
  }
  function toggleStampPanel(show){
    const p=$('stampPanel');
    if(show===undefined)show=p.style.display!=='flex';
    if(show){
      buildStampPanel();
      const btn=document.querySelector('.tool[data-tool="stamp"]').getBoundingClientRect();
      p.style.left=Math.min(btn.left,innerWidth-280)+'px';p.style.top=(btn.bottom+6)+'px';
      p.style.position='fixed';p.style.display='flex';
    }else p.style.display='none';
  }
  $('sigInput').onchange=e=>{
    const f=e.target.files[0];e.target.value='';if(!f)return;
    const im=new Image();
    im.onload=()=>{
      const durl=imgToDurl(im,600);
      const name=prompt(T('Tên gợi nhớ (VD: Chữ ký An, Mộc QA):'),f.name.replace(/\.[^.]+$/,''))||T('Chữ ký');
      const arr=getSigs();arr.push({name,durl});setSigs(arr);buildStampPanel();
    };
    im.src=URL.createObjectURL(f);
  };

  /* ----- menu Thêm ----- */
  function toggleMore(show){
    const p=$('morePanel');
    if(show===undefined)show=p.style.display!=='flex';
    if(show){
      const btn=$('btnMore').getBoundingClientRect();
      p.style.position='fixed';p.style.left=Math.min(btn.left,innerWidth-280)+'px';p.style.top=(btn.bottom+6)+'px';
      p.style.display='flex';
    }else p.style.display='none';
  }
  $('btnMore').onclick=ev=>{ev.stopPropagation();toggleStampPanel(false);$('helpPanel').style.display='none';toggleMore();};
  $('btnHelp').onclick=ev=>{
    ev.stopPropagation();toggleMore(false);toggleStampPanel(false);
    const p=$('helpPanel');
    if(p.style.display==='flex'){p.style.display='none';return;}
    const r=$('btnHelp').getBoundingClientRect();
    p.style.position='fixed';p.style.left=Math.min(r.left,innerWidth-360)+'px';p.style.top=(r.bottom+6)+'px';
    p.style.display='flex';
  };
  $('btnFull').onclick=()=>{
    if(document.fullscreenElement)document.exitFullscreen();
    else document.documentElement.requestFullscreen().catch(()=>{});
  };
  document.addEventListener('fullscreenchange',()=>{$('btnFull').textContent=document.fullscreenElement?'🗗':'⛶';});
  window.addEventListener('click',e=>{
    if(!e.target.closest('#morePanel,#btnMore'))toggleMore(false);
    if(!e.target.closest('#stampPanel,.tool[data-tool="stamp"]'))toggleStampPanel(false);
    if(!e.target.closest('#helpPanel,#btnHelp'))$('helpPanel').style.display='none';
  });
  $('morePanel').addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b)return;
    toggleMore(false);
    const c=b.dataset.mcmd;
    if(!pdfDoc&&!['photo','defaultapp','clearsessions'].includes(c)){alert(T('Hãy mở một file PDF trước.'));return;}
    if(c==='insimg'){
      pendImg=null;pendImgFile=null;setTool('img');$('annoImgInput').click();
    }
    else if(c==='photo'){if(typeof photoOpenEditor==='function')photoOpenEditor();}
    else if(c==='defaultapp'){if(typeof easyRequestDefaultFileHandler==='function')easyRequestDefaultFileHandler();}
    else if(c==='finish')openFinish();
    else if(c==='print')$('mPrint').style.display='flex';
    else if(c==='compress')$('mCompress').style.display='flex';
    else if(c==='clearsessions'){
      if(confirm(T('Xóa toàn bộ phiên tự lưu cũ trên thiết bị này?'))){sessionClearAll().then(()=>showNotice(T('Đã xóa các phiên tự lưu.'),3500));}
    }
  });

  /* ----- đánh số trang & watermark ----- */
  function openFinish(){
    $('fNumOn').checked=docFinish.num.on;$('fNumFmt').value=docFinish.num.fmt;
    $('fNumPos').value=docFinish.num.pos;$('fNumStart').value=docFinish.num.start;
    /* Chữ đóng dấu mặc định theo ngôn ngữ hiện tại (nếu người dùng chưa tự sửa) */
    {const k=stampDefaultKey(docFinish.wm.text);if(k)docFinish.wm.text=stampTr(k);}
    $('fWmOn').checked=docFinish.wm.on;$('fWmText').value=docFinish.wm.text;
    $('fWmOp').value=String(docFinish.wm.op);$('fWmColor').value=docFinish.wm.color;
    $('mFinish').style.display='flex';
  }
  $('fCancel').onclick=()=>$('mFinish').style.display='none';
  $('fApply').onclick=()=>{
    docFinish.num={on:$('fNumOn').checked,fmt:$('fNumFmt').value,pos:$('fNumPos').value,start:+$('fNumStart').value||1};
    docFinish.wm={on:$('fWmOn').checked,text:$('fWmText').value.trim(),op:+$('fWmOp').value,color:$('fWmColor').value};
    $('mFinish').style.display='none';
    document.querySelectorAll('.vpage').forEach(b=>{if(b.dataset.r==='1')redrawOverlay(b);});
    buildThumbBar();markDirty();
    $('annoMsg').textContent=T('Đã áp dụng — đánh số/watermark sẽ nhúng khi Lưu/Xuất/In.');
  };

  /* ----- nén PDF ----- */
  $('cCancel').onclick=()=>$('mCompress').style.display='none';
  $('cGo').onclick=async()=>{
    $('mCompress').style.display='none';
    const[dpi,q]=document.querySelector('input[name=cq]:checked').value.split('|').map(Number);
    busy($('btnSaveEdited'),true,'Đang nén...');
    try{
      const out=await PDFLib.PDFDocument.create();
      const k=dpi/72;
      for(let i=0;i<vpages.length;i++){
        const vp=vpages[i];
        const cv=await renderFullPage(vp,k,i+1,vpages.length);
        const jb=await new Promise(r=>cv.toBlob(r,'image/jpeg',q));
        if(!jb)throw new Error('Trang '+(i+1)+' quá lớn.');
        const img=await out.embedJpg(new Uint8Array(await jb.arrayBuffer()));
        const rk=cv._easyScale||k,W=cv.width/rk,H=cv.height/rk;
        const p=out.addPage([W,H]);
        p.drawImage(img,{x:0,y:0,width:W,height:H});
        for(const a of (vp.anns||[]))if(a.t==='note'&&a.text)addNoteAnnot(out,p,a.x,a.y,a.text,0,W,H);
        $('annoMsg').textContent=T('Đang nén trang #/$…').replace('#',i+1).replace('$',vpages.length);
      }
      const bytes=await out.save();
      download(bytes,`${baseName}_nen_${dpi}dpi.pdf`);
      $('annoMsg').textContent=T('Đã nén xong: # MB (gốc $ MB).').replace('#',(bytes.length/1048576).toFixed(2)).replace('$',(((originalBytes&&originalBytes.length)||(srcRef&&srcRef.size)||0)/1048576).toFixed(2));
    }catch(e){console.error(e);alert(T('Lỗi khi nén: ')+(e.message||e));}
    busy($('btnSaveEdited'),false);
  };

  /* ----- in (Ctrl+P) ----- */
  $('pCancel').onclick=()=>$('mPrint').style.display='none';
  $('pGo').onclick=async()=>{
    $('mPrint').style.display='none';
    const range=$('pRange').value,two=$('pLayout').value==='2';
    if(range==='sel'&&!vSel.size){alert(T('Bạn đã chọn “Các trang đang chọn” nhưng chưa chọn trang nào.'));return;}
    const idxs=range==='sel'?[...vSel].sort((a,b)=>a-b):vpages.map((_,i)=>i);
    /* v2.71: bản in là ảnh nhúng dataURL; tài liệu dài rất dễ hết RAM (nhất là trên điện thoại). */
    if(idxs.length>60&&!confirm(T('Bản in sẽ dựng # trang thành ảnh và có thể chiếm rất nhiều bộ nhớ. Nên in theo từng phần (chọn trang rồi in “Các trang đang chọn”). Vẫn in tất cả?').replace('#',idxs.length)))return;
    busy($('btnSaveEdited'),true,T('Chuẩn bị in...'));
    try{
      const imgs=[];
      for(let k=0;k<idxs.length;k++){
        const cv=await renderFullPage(vpages[idxs[k]],150/72,k+1,idxs.length);
        imgs.push(cv.toDataURL('image/jpeg',.85));
        $('annoMsg').textContent=T('Đang dựng bản in #/$…').replace('#',k+1).replace('$',idxs.length);
      }
      let body='';
      if(two){for(let i=0;i<imgs.length;i+=2)body+=`<div class="two"><img src="${imgs[i]}">${imgs[i+1]?`<img src="${imgs[i+1]}">`:''}</div>`;}
      else body=imgs.map(s=>`<div class="pg"><img src="${s}"></div>`).join('');
      const fr=document.createElement('iframe');
      fr.style.cssText='position:fixed;right:0;bottom:0;width:1px;height:1px;border:0;visibility:hidden';
      document.body.appendChild(fr);
      const d=fr.contentDocument;
      d.open();
      d.write(`<html><head><style>@page{margin:8mm}body{margin:0}
        .pg{page-break-after:always;display:flex;align-items:center;justify-content:center;height:96vh}
        .pg img{max-width:100%;max-height:100%}
        .two{page-break-after:always;display:grid;grid-template-rows:1fr 1fr;gap:4mm;height:96vh}
        .two img{max-width:100%;max-height:100%;margin:auto}
</style></head><body>${body}</body></html>`);
      d.close();
      imgs.length=0;body='';   // v2.71: nhả chuỗi dataURL ngay, iframe đã giữ bản của nó
      /* chờ mọi ảnh giải mã xong (tối đa 8 giây) rồi mới in, tránh trang trắng */
      const imgsReady=Promise.all([...d.images].map(im=>(im.decode?im.decode():Promise.resolve()).catch(()=>{})));
      Promise.race([imgsReady,new Promise(r=>setTimeout(r,8000))]).then(()=>new Promise(r=>setTimeout(r,150))).then(()=>{try{fr.contentWindow.focus();fr.contentWindow.print();}catch(e){alert(T('Không mở được hộp thoại in: ')+e);}
        setTimeout(()=>fr.remove(),60000);});
      $('annoMsg').textContent=T('Đã mở hộp thoại in.');
    }catch(e){console.error(e);alert(T('Lỗi khi in: ')+(e.message||e));}
    busy($('btnSaveEdited'),false);
  };
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey&&(e.key==='p'||e.key==='P')&&pdfDoc&&$('viewWrap').style.display!=='none'){e.preventDefault();$('mPrint').style.display='flex';}
    if(e.ctrlKey&&(e.key==='f'||e.key==='F')&&pdfDoc&&$('viewWrap').style.display!=='none'){e.preventDefault();openSearch();}
  });

  /* ----- tìm kiếm văn bản ----- */
  let searchMatches=[],searchPos=-1;
  /* v3.34 (EP-16): bộ đệm chữ có giới hạn theo byte (LRU), gộp các lời gọi đang chạy cho cùng một trang, và KHÔNG ghi
     kết quả của tài liệu cũ vào bộ đệm của tài liệu mới (nơi khác gán textCache={} khi đổi tài liệu → đó là mã thế hệ). */
  const TC_MAX_BYTES=24*1048576,tcMeta=new WeakMap();
  function tcInfo(){let m=tcMeta.get(textCache);if(!m){m={order:[],bytes:0,size:{},pend:{}};tcMeta.set(textCache,m);}return m;}
  function tcBytes(tc){let n=64;try{for(const it of tc.items)n+=48+((it&&it.str)?it.str.length*2:0);}catch(_){}return n;}
  async function getTC(p){
    const cache=textCache,m=tcInfo(),doc=pdfDoc;
    if(cache[p]){const k=m.order.indexOf(p);if(k>=0&&k<m.order.length-1){m.order.splice(k,1);m.order.push(p);}return cache[p];}
    if(m.pend[p])return m.pend[p];
    const job=(async()=>{
      const tc=await(await doc.getPage(p)).getTextContent();
      if(cache!==textCache||doc!==pdfDoc)return tc;   /* tài liệu đã đổi trong lúc chờ: trả cho người gọi nhưng không lưu */
      const b=tcBytes(tc);cache[p]=tc;m.size[p]=b;m.bytes+=b;m.order.push(p);
      while(m.bytes>TC_MAX_BYTES&&m.order.length>1){const q=m.order.shift();m.bytes-=m.size[q]||0;delete m.size[q];delete cache[q];}
      return tc;
    })();
    m.pend[p]=job;
    try{return await job;}finally{if(m.pend[p]===job)delete m.pend[p];}
  }
  function openSearch(){$('searchBar').style.display='flex';$('searchInput').focus();$('searchInput').select();}
  function closeSearch(){
    ++searchSeq;clearTimeout(searchTimer);searchTimer=null;   /* v3.33: đóng thanh tìm = huỷ lượt tìm đang chạy/hẹn giờ */
    $('searchBar').style.display='none';
    vpages.forEach(vp=>delete vp._search);
    document.querySelectorAll('.vpage').forEach(b=>{if(b.dataset.r==='1')redrawOverlay(b);});
    searchMatches=[];searchPos=-1;$('searchCount').textContent='0/0';
  }
  $('btnSearch').onclick=openSearch;
  $('searchClose').onclick=closeSearch;
  function makeSearchStream(items,spaced){
    let text='',map=[];
    /* v3.33: (1) ký tự có chữ thường dài >1 đơn vị (İ→i̇) thêm đủ phần tử vào bản đồ; (2) chuẩn hoá NFC từng item (tiếng Việt tổ hợp/dựng sẵn) mà vẫn giữ ánh xạ về ký tự nguồn */
    const push=(ch,m)=>{const lc=ch.toLowerCase();text+=lc;for(let k=0;k<lc.length;k++)map.push(m);};
    items.forEach((it,ii)=>{
      const raw=String(it.str||'');
      if(spaced&&ii&&text&&!/\s$/.test(text)&&raw&&!/^\s/.test(raw))push(' ',null);
      const nf=raw.normalize('NFC');
      if(nf===raw){for(let ci=0;ci<raw.length;ci++)push(raw[ci],{ii,ci});}
      else{let src=0;for(const c of nf){let n=1;while(src+n<=raw.length&&raw.slice(src,src+n).normalize('NFC')!==c&&n<8)n++;for(let k=0;k<c.length;k++)push(c[k],{ii,ci:src});src+=n;}}
    });
    return {text,map};
  }
  function searchPartsFromMap(map,start,len){
    const by=new Map();
    for(let k=start;k<start+len;k++){const m=map[k];if(!m)continue;let a=by.get(m.ii);if(!a){a={ii:m.ii,start:m.ci,end:m.ci+1};by.set(m.ii,a);}else{a.start=Math.min(a.start,m.ci);a.end=Math.max(a.end,m.ci+1);}}
    return [...by.values()].sort((a,b)=>a.ii-b.ii).map(a=>({ii:a.ii,start:a.start,len:Math.max(1,a.end-a.start)}));
  }
  let searchSeq=0;
  async function runSearch(){
    const my=++searchSeq;   /* mỗi lần tìm có một mã; lượt cũ gặp mã khác sẽ tự dừng */
    const q=$('searchInput').value.trim().toLowerCase().normalize('NFC');
    vpages.forEach(vp=>delete vp._search);searchMatches=[];searchPos=-1;
    if(!q){$('searchCount').textContent='0/0';return;}
    $('searchCount').textContent='…';
    const found=[];
    for(let i=0;i<vpages.length;i++){
      if(my!==searchSeq)return;
      try{
        const tc=await getTC(vpages[i].p),seen=new Set();
        if(my!==searchSeq)return;
        for(const spaced of [false,true]){
          const st=makeSearchStream(tc.items,spaced);let pos=0;
          while(st.text&&(pos=st.text.indexOf(q,pos))>=0){
            const parts=searchPartsFromMap(st.map,pos,q.length);
            if(parts.length){const key=parts.map(x=>x.ii+':'+x.start+':'+x.len).join('|');if(!seen.has(key)){seen.add(key);found.push({vi:i,parts});}}
            pos+=Math.max(1,q.length);
          }
        }
      }catch(_){}
    }
    if(my!==searchSeq)return;
    searchMatches=found;
    if(!searchMatches.length){$('searchCount').textContent='0/0';showNotice(T('Không tìm thấy. Nếu đây là PDF scan không có lớp chữ, hãy dùng OCR trước khi tìm.'),3200);return;}
    gotoMatch(0);
  }
  async function gotoMatch(pos){
    if(!searchMatches.length)return;
    searchPos=((pos%searchMatches.length)+searchMatches.length)%searchMatches.length;
    const m=searchMatches[searchPos];$('searchCount').textContent=(searchPos+1)+'/'+searchMatches.length;
    vpages.forEach(vp=>delete vp._search);
    const vp=vpages[m.vi],page=await pdfDoc.getPage(vp.p),rot=(((page.rotate||0)+vp.rot)%360+360)%360,view=page.getViewport({scale:1,rotation:rot}),tc=await getTC(vp.p);
    const rows=[];
    searchMatches.filter(x=>x.vi===m.vi).forEach(x=>x.parts.forEach(part=>{
      const it=tc.items[part.ii];if(!it)return;const t=pdfjsLib.Util.transform(view.transform,it.transform),hh=Math.hypot(t[2],t[3])||10,L=(it.str||'').length||1;
      rows.push({x:t[4]+it.width*part.start/L,y:t[5]-hh,w:Math.max(3,it.width*part.len/L),h:hh*1.18,cur:x===m});
    }));
    vp._search=rows;
    const box=document.querySelector(`.vpage[data-idx="${m.vi}"]`);if(box){box.scrollIntoView({behavior:'smooth',block:'center'});if(box.dataset.r==='1')redrawOverlay(box);}
    const tb=document.querySelector(`.tcard[data-idx="${m.vi}"]`);if(tb)tb.scrollIntoView({block:'nearest'});
  }
  function drawSearchRects(ctx,vp,s){
    if(!vp._search)return;
    ctx.save();
    vp._search.forEach(r=>{
      ctx.globalAlpha=r.cur?.55:.32;ctx.fillStyle='#ffb100';
      ctx.fillRect(r.x*s,r.y*s,r.w*s,r.h*s);
      if(r.cur){ctx.globalAlpha=1;ctx.strokeStyle='#ff6a00';ctx.lineWidth=1.5*s;ctx.strokeRect(r.x*s,r.y*s,r.w*s,r.h*s);}
    });
    ctx.restore();
  }
  $('searchInput').addEventListener('keydown',e=>{
    e.stopPropagation();
    if(e.key==='Enter')e.shiftKey?gotoMatch(searchPos-1):(searchMatches.length?gotoMatch(searchPos+1):runSearch());
    if(e.key==='Escape')closeSearch();
  });
  let searchTimer=null;
  $('searchInput').addEventListener('input',()=>{clearTimeout(searchTimer);searchTimer=setTimeout(runSearch,450);});
  $('searchPrev').onclick=()=>gotoMatch(searchPos-1);
  $('searchNext').onclick=()=>gotoMatch(searchPos+1);

  /* ----- so sánh 2 bản vẽ ----- */

  /* ----- Dịch cả đoạn khi quét chọn văn bản ----- */
  let chipText='';
  function hideTransChip(){$('transChip').style.display='none';}
  function showTransChip(x,y,text){
    chipText=text;
    const c=$('transChip');
    c.style.display='block';
    c.style.left=Math.min(x+8,innerWidth-130)+'px';
    c.style.top=Math.min(y+12,innerHeight-42)+'px';
  }
  $('pageArea').addEventListener('mouseup',e=>{
    if(tool!=='cursor')return;
    setTimeout(()=>{
      const sel=window.getSelection();
      const t=sel?String(sel).trim().replace(/\s+/g,' '):'';
      if(t&&t.split(' ').length>=2&&t.length>=6&&e.target.closest('.textLayer')){
        showTransChip(e.clientX,e.clientY,t);
      }else hideTransChip();
    },10);
  });
  async function translateText(text){if(OFFLINE_ONLY)return '';
    if(text.length>6000)text=text.slice(0,6000);
    const parts=[];let cur='';
    text.split(/(?<=[.!?;:\n])\s+/).forEach(s=>{
      if((cur+' '+s).length>1600){if(cur)parts.push(cur);cur=s;}
      else cur=cur?cur+' '+s:s;
    });
    if(cur)parts.push(cur);
    let out='';
    for(const p of parts){
      const ctl=new AbortController();const tm=setTimeout(()=>ctl.abort(),8000);
      const r=await fetch('https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl='+transTarget()+'&dt=t&q='+encodeURIComponent(p),{signal:ctl.signal});
      const j=await r.json();clearTimeout(tm);
      out+=(j[0]||[]).map(seg=>seg&&seg[0]||'').join('')+' ';
    }
    return out.trim();
  }
  function copyText(t,btn){
    const done=()=>{btn.textContent=T('✓ Đã copy');};
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(done,()=>fallback());
    else fallback();
    function fallback(){
      const ta=document.createElement('textarea');ta.value=t;document.body.appendChild(ta);
      ta.select();try{document.execCommand('copy');done();}catch(_){}ta.remove();
    }
  }
  function showTranslation(x,y,orig,trans,src){
    const pop=$('dictPop');
    pop.innerHTML=`<span class="dw">${T('Bản dịch')}</span><button class="dcopy">📋 Copy</button>
      <div class="dd">${esc(trans)}</div>
      <div class="dsrc">${src} · ${orig.split(' ').length} từ</div>`;
    const b=pop.querySelector('.dcopy');
    if(b)b.onclick=ev=>{ev.stopPropagation();copyText(trans,b);};
    pop.style.display='block';
    const r=pop.getBoundingClientRect();
    pop.style.left=Math.max(6,Math.min(x+10,innerWidth-r.width-10))+'px';
    pop.style.top=Math.max(6,Math.min(y+14,innerHeight-r.height-10))+'px';
  }
  $('transChip').addEventListener('click',async e=>{
    e.stopPropagation();
    const text=chipText;hideTransChip();
    if(!text)return;
    const my=++dictSeq;
    const x=e.clientX,y=e.clientY;
    showTranslation(x,y,text,'Đang dịch '+text.split(' ').length+' từ…','');
    try{
      const t=await translateText(text);
      if(my!==dictSeq)return;
      showTranslation(x,y,text,t||'(không có kết quả)','Google Dịch (online)');
    }catch(err){
      if(my!==dictSeq)return;
      showTranslation(x,y,text,'Không dịch được — tính năng dịch đoạn cần kết nối internet. (Tra từ đơn bằng nháy đúp vẫn hoạt động offline.)','');
    }
  });


  /* ========== DỊCH ĐOẠN VĂN (quét chọn cả đoạn) ========== */
  let lastSelText='',selTransXY={x:0,y:0};
  function normalizeSel(raw){
    // PDF xuống dòng giữa câu -> nối lại; giữ ngắt đoạn khi có dòng trống
    return raw.replace(/\r/g,'')
      .replace(/-\n(?=[a-zà-ỹ])/g,'')      // nối từ bị gạch nối cuối dòng
      .replace(/\n{2,}/g,'\u241E')         // đánh dấu ngắt đoạn tạm
      .replace(/\n/g,' ')
      .replace(/\u241E/g,'\n\n')
      .replace(/[ \t]{2,}/g,' ')
      .trim();
  }
  function onSelectionChange(){
    if(!pdfDoc||$('viewWrap').style.display==='none'||tool!=='cursor'){$('selTrans').style.display='none';return;}
    const sel=window.getSelection();
    const raw=sel?String(sel):'';
    const text=normalizeSel(raw);
    const wordCount=(text.match(/[A-Za-zÀ-ỹ]+/g)||[]).length;
    if(wordCount<2||!sel.rangeCount){$('selTrans').style.display='none';return;}
    // chỉ hiện khi vùng chọn nằm trong lớp text của trang
    const anc=sel.anchorNode&&(sel.anchorNode.nodeType===1?sel.anchorNode:sel.anchorNode.parentElement);
    if(!anc||!anc.closest('.textLayer')){$('selTrans').style.display='none';return;}
    lastSelText=text;
    try{
      const r=sel.getRangeAt(0).getBoundingClientRect();
      selTransXY={x:r.left+r.width/2,y:r.bottom};
      const b=$('selTrans');b.style.display='block';
      const bw=b.offsetWidth||110;
      b.style.left=Math.max(6,Math.min(selTransXY.x-bw/2,innerWidth-bw-6))+'px';
      b.style.top=Math.min(selTransXY.y+8,innerHeight-44)+'px';
    }catch(_){$('selTrans').style.display='none';}
  }
  document.addEventListener('selectionchange',()=>{clearTimeout(window.__selT);window.__selT=setTimeout(onSelectionChange,180);});

  async function gTranslate(text,tl){if(OFFLINE_ONLY)return '';
    tl=tl||transTarget();
    // chia nhỏ để không vượt giới hạn URL
    const chunks=[];let buf='';
    for(const part of text.split(/(\n\n)/)){
      if((buf+part).length>1500&&buf){chunks.push(buf);buf='';}
      buf+=part;
    }
    if(buf)chunks.push(buf);
    let out='';
    for(const c of chunks){
      if(c==='\n\n'){out+='\n\n';continue;}
      const ctl=new AbortController();const t=setTimeout(()=>ctl.abort(),8000);
      const r=await fetch('https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl='+tl+'&dt=t&q='+encodeURIComponent(c),{signal:ctl.signal});
      const j=await r.json();clearTimeout(t);
      if(j&&j[0])out+=j[0].map(x=>x[0]).join('');
    }
    return out.trim();
  }
  function splitParas(text){return text.split(/\n\n+/).map(s=>s.trim()).filter(Boolean);}

  async function doTranslate(text){if(OFFLINE_ONLY){showNotice(T('Bản điện thoại chỉ chạy ngoại tuyến — chức năng dịch trực tuyến đã được bỏ.'),4500);return;}
    const box=$('transBox');box.style.display='flex';
    document.body.classList.add('transopen');
    syncTransLangSel();
    positionTransBox();
    const body=$('transBody');body.innerHTML='';
    $('transMsg').textContent=T('Đang dịch…');
    const paras=splitParas(text);
    const segs=paras.map(p=>{
      const seg=document.createElement('div');seg.className='seg';
      seg.innerHTML=`<div class="lbl">${T('Bản gốc')}</div><div class="en">${esc(p)}</div><div class="lbl" style="margin-top:6px">${transLangName()}</div><div class="vi">…</div>`;
      body.appendChild(seg);return seg;
    });
    try{
      let allVi=[];
      for(let i=0;i<paras.length;i++){
        const vi=await gTranslate(paras[i]);
        segs[i].querySelector('.vi').textContent=vi||T('(không dịch được đoạn này)');
        allVi.push(vi);
      }
      box.dataset.vi=allVi.join('\n\n');
      $('transMsg').textContent=T('Dịch bằng Google Dịch (cần mạng). Bản dịch máy chỉ để tham khảo.');
    }catch(e){
      console.error(e);
      $('transMsg').textContent=T('Không kết nối được dịch vụ dịch. Kiểm tra mạng rồi thử lại.');
      segs.forEach(s=>{if(s.querySelector('.vi').textContent==='…')s.querySelector('.vi').textContent='—';});
    }
  }
  function positionTransBox(){
    const box=$('transBox');
    const w=box.offsetWidth||520,h=Math.min(box.offsetHeight||360,innerHeight*0.8);
    box.style.left=Math.max(8,Math.min(selTransXY.x-w/2,innerWidth-w-8))+'px';
    let top=selTransXY.y+12;
    if(top+h>innerHeight-8)top=Math.max(8,selTransXY.y-h-12);
    box.style.top=top+'px';
  }
  $('selTrans').onclick=()=>{$('selTrans').style.display='none';doTranslate(lastSelText);};
  $('transClose').onclick=()=>{hideTransBox();};

  $('transCopy').onclick=()=>{
    const t=$('transBox').dataset.vi||'';
    if(!t)return;
    navigator.clipboard?.writeText(t).then(()=>{$('transMsg').textContent=T('Đã chép bản dịch vào clipboard.');},()=>{});
  };
  window.addEventListener('click',e=>{
    if(!e.target.closest('#transBox,#selTrans'))hideTransBox();
  });
  window.addEventListener('keydown',e=>{if(e.key==='Escape')hideTransBox();});

  /* ========== GỘP THEO TRANG ========== */
  let srcSeq=0,pageSeq=0,mObserver=null,selKey=null;
  const sources={};      // id -> {type:'pdf'|'image', name, bytes, mime?, libDoc?, pjsDoc?, imgType?, imgUrl?}
  let mpages=[];         // [{key, srcId, pageIndex(-1 nếu ảnh)}]

  function isPdf(f){return f.type==='application/pdf'||/\.pdf$/i.test(f.name);}
  function isImg(f){return (f.type&&f.type.startsWith('image/'))||/\.(png|jpe?g|jpe|jfif|gif|webp|bmp|avif|svg|ico|heic|heif|tiff?)$/i.test(f.name);}

  async function addFiles(fileList, afterKey){
    const arr=[...fileList].filter(f=>isPdf(f)||isImg(f));
    if(!arr.length){alert(T('Chỉ hỗ trợ file PDF hoặc ảnh (PNG/JPG/WEBP/GIF/BMP/TIFF/HEIC).'));return;}
    const news=[];
    for(const f of arr){
      const bytes=new Uint8Array(await f.arrayBuffer());const id='s'+(srcSeq++);
      if(isImg(f)){
        const tiff=isTiffBytes(bytes)||f.type==='image/tiff'||/\.tiff?$/i.test(f.name);
        const imgType=tiff?'tiff':((f.type==='image/png'||/\.png$/i.test(f.name))?'png':((f.type==='image/jpeg'||/\.jpe?g$/i.test(f.name))?'jpg':'other'));
        const url=tiff?null:URL.createObjectURL(new Blob([bytes],{type:f.type||'image/png'}));
        sources[id]={type:'image',name:f.name,bytes,mime:f.type||'',imgType,imgUrl:url};
        if(tiff){
          let pages=1;
          try{pages=Math.max(1,UTIF.decode(tiffBuf(bytes)).length);}
          catch(e){console.error(e);alert(T('Không đọc được TIFF')+' "'+f.name+'": '+(e.message||e));continue;}
          for(let i=0;i<pages;i++)news.push({key:'p'+(pageSeq++),srcId:id,pageIndex:i});
        }else{
          news.push({key:'p'+(pageSeq++),srcId:id,pageIndex:-1});
        }
      }else{
        try{
          const li={encrypted:false},pjsDoc=await loadPdfJsWithPassword({data:bytes.slice(0),isEvalSupported:false},li);
          let libDoc=null;
          try{libDoc=await PDFLib.PDFDocument.load(bytes,PDF_OPTS);}
          catch(e2){console.warn('pdf-lib không đọc được, sẽ gộp dạng ảnh:',f.name,e2);}
          sources[id]={type:'pdf',name:f.name,bytes,libDoc,pjsDoc};
          for(let i=0;i<pjsDoc.numPages;i++) news.push({key:'p'+(pageSeq++),srcId:id,pageIndex:i});
          if(!libDoc)$('mergeMsg').textContent=T('"#" có cấu trúc đặc biệt — sẽ được gộp ở dạng ảnh 200dpi.').replace('#',f.name);
        }catch(e){console.error(e);alert(T('Không đọc được')+' "'+f.name+'": '+(e.message||e));}
      }
    }
    if(!news.length){renderMerge();return;}
    let at=mpages.length;
    if(afterKey){const idx=mpages.findIndex(p=>p.key===afterKey);if(idx>=0)at=idx+1;}
    mpages.splice(at,0,...news);
    selKey=news[news.length-1].key;
    renderMerge();
    $('mergeMsg').textContent=T('Đã thêm # trang.').replace('#',news.length);
  }

  function renderMerge(){
    const grid=$('mGrid');grid.innerHTML='';if(mObserver)mObserver.disconnect();
    mObserver=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){renderMThumb(e.target);mObserver.unobserve(e.target);}}),{root:grid,rootMargin:'250px'});

    if(!mpages.length){
      const e=document.createElement('div');e.className='mempty';
      e.innerHTML=`<div class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 5v14M5 12h14"/></svg></div>
        <div><h2 style="font-size:18px;color:var(--text)">Thêm các trang để gộp</h2>
        <p style="margin-top:6px">Kéo thả nhiều file PDF/ảnh vào đây hoặc nhấn “Thêm PDF / ảnh”.</p></div>`;
      e.onclick=()=>$('mergeInput').click();grid.appendChild(e);
    }else{
      mpages.forEach((pg,i)=>{
        const src=sources[pg.srcId];const isImage=src.type==='image';
        const c=document.createElement('div');c.className='pcard'+(selKey===pg.key?' sel':'');
        c.dataset.key=pg.key;c.dataset.r='0';c.draggable=true;
        const label=isImage?'ẢNH':'PDF';
        c.innerHTML=`<span class="ph">${isImage?T('Đang tải ảnh…'):T('Trang…')}</span>
          <span class="badge">${label}</span>
          <span class="num">${i+1}</span>
          <span class="src">${esc(src.name)}</span>
          <span class="pctl">
            <button data-act="prev" title="Lùi lên">◀</button>
            <button data-act="next" title="Đẩy xuống">▶</button>
            <button data-act="del" title="Xóa">✕</button>
          </span>`;
        // chọn làm điểm chèn
        c.addEventListener('click',ev=>{if(ev.target.closest('.pctl'))return;selKey=(selKey===pg.key?null:pg.key);renderMerge();});
        c.querySelector('[data-act=prev]').onclick=ev=>{ev.stopPropagation();movePage(i,i-1);};
        c.querySelector('[data-act=next]').onclick=ev=>{ev.stopPropagation();movePage(i,i+1);};
        c.querySelector('[data-act=del]').onclick=ev=>{ev.stopPropagation();if(selKey===pg.key)selKey=null;mpages.splice(i,1);renderMerge();};
        // kéo sắp xếp
        c.addEventListener('dragstart',ev=>{c.classList.add('dragging');ev.dataTransfer.effectAllowed='move';ev.dataTransfer.setData('text/plain',pg.key);});
        c.addEventListener('dragend',()=>c.classList.remove('dragging'));
        c.addEventListener('dragover',ev=>{ev.preventDefault();if(!ev.dataTransfer.types.includes('Files'))c.classList.add('over');});
        c.addEventListener('dragleave',()=>c.classList.remove('over'));
        c.addEventListener('drop',ev=>{
          c.classList.remove('over');
          if(ev.dataTransfer.files.length)return; // file để handler lưới xử lý
          ev.preventDefault();ev.stopPropagation();
          const from=ev.dataTransfer.getData('text/plain');if(from&&from!==pg.key)reorder(from,pg.key);
        });
        grid.appendChild(c);mObserver.observe(c);
      });
    }
    $('mPageCount').textContent=mpages.length;
    $('btnMergeAll').disabled=mpages.length<1;
  }

  async function renderMThumb(card){
    if(card.dataset.r==='1')return;card.dataset.r='1';
    const pg=mpages.find(p=>p.key===card.dataset.key);if(!pg)return;const src=sources[pg.srcId];
    try{
      const ph=card.querySelector('.ph');
      if(src.type==='image'&&src.imgType==='tiff'){
        const full=tiffPageToCanvas(src,Math.max(0,pg.pageIndex));
        const k=Math.min(1,420/Math.max(full.width,full.height));
        const cv=document.createElement('canvas');
        cv.width=Math.max(1,Math.round(full.width*k));cv.height=Math.max(1,Math.round(full.height*k));
        cv.getContext('2d').drawImage(full,0,0,cv.width,cv.height);
        if(ph)ph.remove();card.insertBefore(cv,card.firstChild);
      }else if(src.type==='image'){
        const img=document.createElement('img');img.src=src.imgUrl;img.alt='';
        img.onerror=()=>{img.remove();const w=document.createElement('span');w.className='ph';w.textContent=T('Không xem trước được');card.insertBefore(w,card.firstChild);};
        if(ph)ph.remove();card.insertBefore(img,card.firstChild);
      }else{
        const page=await src.pjsDoc.getPage(pg.pageIndex+1);const base=page.getViewport({scale:1});const v=page.getViewport({scale:300/base.width*DPR()});
        const cv=document.createElement('canvas');cv.width=v.width;cv.height=v.height;
        await page.render({canvasContext:cv.getContext('2d'),viewport:v}).promise;
        if(ph)ph.remove();card.insertBefore(cv,card.firstChild);
      }
    }catch(e){console.error(e);const p2=card.querySelector('.ph');if(p2)p2.textContent=T('Không xem trước được');}
  }

  function movePage(from,to){if(to<0||to>=mpages.length)return;const[it]=mpages.splice(from,1);mpages.splice(to,0,it);renderMerge();}
  function reorder(fromKey,toKey){
    const fi=mpages.findIndex(p=>p.key===fromKey);const ti=mpages.findIndex(p=>p.key===toKey);
    if(fi<0||ti<0||fi===ti)return;const[it]=mpages.splice(fi,1);const ni=mpages.findIndex(p=>p.key===toKey)+(fi<ti?1:0);   /* kéo xuống: chèn SAU trang đích */
    mpages.splice(ni,0,it);renderMerge();
  }

  // lưới gộp: nhận file thả vào để CHÈN sau trang đang chọn (hoặc sau trang được thả lên)
  const mGrid=$('mGrid');
  mGrid.addEventListener('dragover',e=>{if(e.dataTransfer.types.includes('Files')){e.preventDefault();mGrid.classList.add('dropping');}});
  mGrid.addEventListener('dragleave',e=>{if(!mGrid.contains(e.relatedTarget))mGrid.classList.remove('dropping');});
  mGrid.addEventListener('drop',e=>{
    if(!e.dataTransfer.files.length)return;
    e.preventDefault();mGrid.classList.remove('dropping');
    const card=e.target.closest('.pcard');
    const afterKey=card?card.dataset.key:selKey; // ưu tiên trang được thả lên, nếu không thì trang đang chọn
    addFiles(e.dataTransfer.files,afterKey);
  });

  $('addMerge').onclick=()=>$('mergeInput').click();
  $('clearMerge').onclick=()=>{Object.values(sources).forEach(s=>{if(s.imgUrl)URL.revokeObjectURL(s.imgUrl);if(s.pjsDoc)try{s.pjsDoc.destroy();}catch(_){}});for(const k in sources)delete sources[k];mpages=[];selKey=null;$('mergeMsg').textContent='';renderMerge();};
  $('mergeInput').onchange=async e=>{const fs=[...e.target.files];e.target.value='';await addFiles(fs,selKey);};