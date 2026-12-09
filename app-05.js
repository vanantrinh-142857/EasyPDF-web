

  /* ================== ĐỌC POWERPOINT (.pptx) ==================
     .pptx là tệp ZIP chứa XML. App đã có JSZip nên tự đọc, không thêm thư viện.
     Dựng được: kích thước slide, hộp chữ (cỡ/đậm/nghiêng/màu/căn lề), bảng,
     ảnh, màu nền hình; vị trí thiếu thì kế thừa từ slideLayout. ================== */
  const EMU=9525;                                  // 1 px ở 96dpi
  function xmlOf(txt){return new DOMParser().parseFromString(txt,'application/xml');}
  function tagAll(el,name){return [...el.getElementsByTagName('*')].filter(n=>n.localName===name);}
  function tag1(el,name){const a=tagAll(el,name);return a.length?a[0]:null;}
  function attr(el,n){return el?(el.getAttribute(n)||el.getAttribute('a:'+n)||null):null;}
  function relMap(doc){
    const m={};
    if(!doc||!doc.documentElement)return m;
    tagAll(doc.documentElement,'Relationship').forEach(r=>{
      m[r.getAttribute('Id')]={target:r.getAttribute('Target'),type:r.getAttribute('Type')||'',mode:r.getAttribute('TargetMode')||''};
    });
    return m;
  }
  function resolvePath(base,target){
    if(!target)return null;
    if(target.startsWith('/'))return target.slice(1);
    const parts=base.split('/');parts.pop();
    target.split('/').forEach(p=>{
      if(p==='..')parts.pop();
      else if(p!=='.')parts.push(p);
    });
    return parts.join('/');
  }
  function relsPathOf(p){const a=p.split('/'),f=a.pop();return (a.length?a.join('/')+'/':'')+'_rels/'+f+'.rels';}
  function pxEsc(v){return String(v==null?'':v).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));}
  function pxTypeface(v){
    const s=String(v||'').trim();
    return s&&s.length<=80&&/^[\p{L}\p{N} _.,+\-()]+$/u.test(s)?s:'';
  }
  function kid(el,name){
    if(!el)return null;
    for(const c of el.children)if(c.localName===name)return c;
    return null;
  }
  function kids(el,name){return el?[...el.children].filter(c=>c.localName===name):[];}
  const num=(v,d)=>{const n=Number(v);return v!=null&&v!==''&&Number.isFinite(n)?n:d;};
  const f2=v=>(Math.round(v*100)/100);

  /* ================= v2.87: MÀU =================
     Màu theo theme của tệp (clrScheme + clrMap), các phép lumMod/lumOff/tint/shade/alpha,
     và phClr (màu "giữ chỗ" của p:style -> fillRef/lnRef/effectRef). */
  let pxTheme=null,pxPhClr=null,pxClrMapOv=null;
  const PX_PRST={black:'000000',white:'FFFFFF',red:'FF0000',green:'008000',blue:'0000FF',yellow:'FFFF00',gray:'808080',grey:'808080',orange:'FFA500',lime:'00FF00',cyan:'00FFFF',magenta:'FF00FF',navy:'000080',maroon:'800000',purple:'800080',silver:'C0C0C0',teal:'008080',olive:'808000',dkGray:'A9A9A9',ltGray:'D3D3D3',dkRed:'8B0000',dkBlue:'00008B',dkGreen:'006400',ltBlue:'ADD8E6',gold:'FFD700',brown:'A52A2A',pink:'FFC0CB',indigo:'4B0082',violet:'EE82EE',darkGray:'A9A9A9',lightGray:'D3D3D3'};
  function pxRgb(h){return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)];}
  function pxHex(r,g,b){const f=v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0');return (f(r)+f(g)+f(b)).toUpperCase();}
  function pxHsl(r,g,b){
    const R=r/255,G=g/255,B=b/255,mx=Math.max(R,G,B),mn=Math.min(R,G,B);
    let h=0,s=0;const l=(mx+mn)/2,d=mx-mn;
    if(d){s=l>0.5?d/(2-mx-mn):d/(mx+mn);
      h=mx===R?((G-B)/d+(G<B?6:0)):mx===G?((B-R)/d+2):((R-G)/d+4);h/=6;}
    return [h,s,l];
  }
  function pxFromHsl(h,s,l){
    if(!s)return [l*255,l*255,l*255];
    const q=(p,qq,t)=>{if(t<0)t+=1;if(t>1)t-=1;return t<1/6?p+(qq-p)*6*t:t<1/2?qq:t<2/3?p+(qq-p)*(2/3-t)*6:p;};
    const qq=l<0.5?l*(1+s):l+s-l*s,p=2*l-qq;
    return [q(p,qq,h+1/3)*255,q(p,qq,h)*255,q(p,qq,h-1/3)*255];
  }
  /* trả về {hex,a} sau khi áp các phép biến đổi con */
  function pxMods(hex,node){
    let [r,g,b]=pxRgb(hex),a=1;
    for(const m of node.children){
      const v=num(m.getAttribute('val'),NaN)/100000;
      const nm=m.localName;
      if(nm==='alpha'){if(isFinite(v))a=v;continue;}
      if(nm==='alphaMod'){if(isFinite(v))a*=v;continue;}
      if(nm==='alphaOff'){if(isFinite(v))a+=v;continue;}
      if(nm==='gray'){const y=0.3*r+0.59*g+0.11*b;r=g=b=y;continue;}
      if(nm==='inv'){r=255-r;g=255-g;b=255-b;continue;}
      if(nm==='comp'){let [h,s,l]=pxHsl(r,g,b);h=(h+0.5)%1;[r,g,b]=pxFromHsl(h,s,l);continue;}
      if(!isFinite(v))continue;
      if(/^(lumMod|lumOff|satMod|satOff|hueMod|hueOff|lum|sat|hue)$/.test(nm)){
        let [h,s,l]=pxHsl(r,g,b);
        const raw=num(m.getAttribute('val'),0);
        if(nm==='lumMod')l*=v;else if(nm==='lumOff')l+=v;else if(nm==='lum')l=v;
        else if(nm==='satMod')s*=v;else if(nm==='satOff')s+=v;else if(nm==='sat')s=v;
        else if(nm==='hueMod')h=(h*v)%1;else if(nm==='hueOff')h=((h+raw/21600000)%1+1)%1;else if(nm==='hue')h=raw/21600000;
        l=Math.max(0,Math.min(1,l));s=Math.max(0,Math.min(1,s));
        [r,g,b]=pxFromHsl(h,s,l);
      }else if(nm==='tint'||nm==='shade'){
        /* PowerPoint áp tint/shade trong không gian tuyến tính (scRGB), không phải sRGB */
        const lin=c=>{c/=255;return c<=0.04045?c/12.92:Math.pow((c+0.055)/1.055,2.4);};
        const srg=c=>{c=Math.max(0,Math.min(1,c));return 255*(c<=0.0031308?c*12.92:1.055*Math.pow(c,1/2.4)-0.055);};
        const f=nm==='tint'?(c=>srg(lin(c)*v+(1-v))):(c=>srg(lin(c)*v));
        r=f(r);g=f(g);b=f(b);
      }
    }
    return {hex:pxHex(r,g,b),a:Math.max(0,Math.min(1,a))};
  }
  function pxScheme(v){
    if(v==='phClr')return pxPhClr;
    const map=Object.assign({},(pxTheme&&pxTheme.map)||{},pxClrMapOv||{});
    const k=map[v]||v;
    if(pxTheme&&pxTheme.clr[k])return pxTheme.clr[k];
    const D={dk1:'000000',lt1:'FFFFFF',dk2:'44546A',lt2:'E7E6E6',accent1:'4472C4',accent2:'ED7D31',accent3:'A5A5A5',accent4:'FFC000',accent5:'5B9BD5',accent6:'70AD47',hlink:'0563C1',folHlink:'954F72'};
    const kk=k==='tx1'?'dk1':k==='bg1'?'lt1':k==='tx2'?'dk2':k==='bg2'?'lt2':k;
    return D[kk]||null;
  }
  /* nút màu -> {hex:'RRGGBB',a} */
  function pxClrA(c){
    if(!c)return null;
    const n=c.localName,v=c.getAttribute('val')||'';let hex=null;
    if(n==='srgbClr'){if(/^[0-9A-Fa-f]{6}$/.test(v))hex=v;}
    else if(n==='scrgbClr'){const p=x=>Math.round(255*Math.max(0,Math.min(1,num(c.getAttribute(x),0)/100000)));hex=pxHex(p('r'),p('g'),p('b'));}
    else if(n==='hslClr'){const rgb=pxFromHsl(num(c.getAttribute('hue'),0)/21600000,num(c.getAttribute('sat'),0)/100000,num(c.getAttribute('lum'),0)/100000);hex=pxHex(...rgb);}
    else if(n==='sysClr'){const lc=c.getAttribute('lastClr')||'';hex=/^[0-9A-Fa-f]{6}$/.test(lc)?lc:(v==='windowText'?'000000':v==='window'?'FFFFFF':null);}
    else if(n==='prstClr')hex=PX_PRST[v]||null;
    else if(n==='schemeClr')hex=pxScheme(v);
    if(!hex||!/^[0-9A-Fa-f]{6}$/.test(hex))return null;
    return pxMods(hex.toUpperCase(),c);
  }
  const PX_CLRN=/^(srgbClr|schemeClr|sysClr|prstClr|scrgbClr|hslClr)$/;
  function clrChild(el){if(!el)return null;for(const c of el.children)if(PX_CLRN.test(c.localName))return c;return null;}
  function cssOf(ca,mulA){
    if(!ca)return null;
    const a=ca.a*(mulA==null?1:mulA);
    if(a>=0.999)return '#'+ca.hex;
    const [r,g,b]=pxRgb(ca.hex);
    return 'rgba('+r+','+g+','+b+','+Math.max(0,a).toFixed(3)+')';
  }
  /* srgb(el): màu đặc (không alpha) của màu đầu tiên tìm thấy trong el — giữ cho mã cũ */
  function srgb(el){
    if(!el)return null;
    const c=clrChild(el)||[...el.getElementsByTagName('*')].find(n=>PX_CLRN.test(n.localName));
    const ca=c&&pxClrA(c);
    return ca?'#'+ca.hex:null;
  }
  function colorOf(fillEl){
    if(!fillEl)return null;
    const c=clrChild(fillEl)||[...fillEl.getElementsByTagName('*')].find(n=>PX_CLRN.test(n.localName));
    return cssOf(c&&pxClrA(c));
  }
  /* ================= v2.87: TÔ NỀN =================
     Trả về mô tả tô: {k:'solid',c} | {k:'grad',stops,ang,path} | {k:'img',url,tile} | null */
  const FILL_TAGS=/^(noFill|solidFill|gradFill|blipFill|pattFill|grpFill)$/;
  function fillNode(spPr){if(!spPr)return null;for(const c of spPr.children)if(FILL_TAGS.test(c.localName))return c;return null;}
  function withPh(clrEl,fn){const keep=pxPhClr;try{const ca=clrEl&&pxClrA(clrChild(clrEl));if(ca)pxPhClr=ca.hex;return fn();}finally{pxPhClr=keep;}}
  async function fillSpecOf(fn,ctx){
    if(!fn)return null;
    const t=fn.localName;
    if(t==='noFill')return null;
    if(t==='solidFill'){const c=cssOf(pxClrA(clrChild(fn)));return c?{k:'solid',c}:null;}
    if(t==='gradFill'){
      const gl=kid(fn,'gsLst');
      const stops=kids(gl,'gs').map(g=>({p:num(g.getAttribute('pos'),0)/1000,c:cssOf(pxClrA(clrChild(g)))||'#ffffff'}))
        .sort((a,b)=>a.p-b.p);
      if(!stops.length)return null;
      const lin=kid(fn,'lin'),path=kid(fn,'path');
      return {k:'grad',stops,ang:lin?num(lin.getAttribute('ang'),0)/60000:90,path:path?(path.getAttribute('path')||'circle'):null};
    }
    if(t==='pattFill'){
      const fg=cssOf(pxClrA(clrChild(kid(fn,'fgClr')))),bg=cssOf(pxClrA(clrChild(kid(fn,'bgClr'))));
      return fg||bg?{k:'patt',fg:fg||'#000',bg:bg||'#fff',prst:fn.getAttribute('prst')||''}:null;
    }
    if(t==='blipFill'){
      const blip=kid(fn,'blip');
      const rid=blip&&(blip.getAttribute('r:embed')||blip.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','embed'));
      const rel=rid&&ctx&&ctx.rels[rid];
      if(!rel)return null;
      const url=await ctx.img(resolvePath(ctx.path,rel.target));
      if(!url)return null;
      const am=blip&&kid(blip,'alphaModFix');
      return {k:'img',url,tile:!!kid(fn,'tile'),op:am?num(am.getAttribute('amt'),100000)/100000:1};
    }
    if(t==='grpFill')return ctx&&ctx.grpFill||null;
    return null;
  }
  /* fillRef / bgRef idx -> kiểu tô của theme, thay phClr bằng màu kèm theo */
  async function styleFill(ref,ctx){
    if(!ref)return null;
    const idx=num(ref.getAttribute('idx'),0);
    if(!idx)return null;
    const lst=idx>=1001?(pxTheme&&pxTheme.bgFill):(pxTheme&&pxTheme.fill);
    const node=lst&&lst[(idx>=1001?idx-1001:idx-1)];
    if(!node){const c=colorOf(ref);return c?{k:'solid',c}:null;}
    const keep=pxPhClr;
    const ca=pxClrA(clrChild(ref));if(ca)pxPhClr=ca.hex;
    try{return await fillSpecOf(node,ctx);}finally{pxPhClr=keep;}
  }
  function gradCss(g){
    const st=g.stops.map(s=>s.c+' '+f2(s.p)+'%').join(',');
    if(g.path)return 'radial-gradient(circle at 50% 50%,'+st+')';
    return 'linear-gradient('+f2(g.ang+90)+'deg,'+st+')';
  }
  function fillCss(fs){
    if(!fs)return '';
    if(fs.k==='solid')return 'background:'+fs.c;
    if(fs.k==='grad')return 'background:'+gradCss(fs);
    if(fs.k==='patt')return 'background:'+fs.bg+';background-image:repeating-linear-gradient(45deg,'+fs.fg+' 0 1.2px,transparent 1.2px 5px)';
    if(fs.k==='img')return 'background-image:url("'+fs.url+'");background-size:'+(fs.tile?'auto':'100% 100%')+';background-repeat:'+(fs.tile?'repeat':'no-repeat');
    return '';
  }
  let svgSeq=0;
  /* đưa kiểu tô vào SVG: trả về {fill, defs} */
  function svgPaint(fs,W,H){
    if(!fs)return {fill:'none',defs:''};
    if(fs.k==='solid')return {fill:fs.c,defs:''};
    const id='pg'+(++svgSeq);
    if(fs.k==='grad'){
      const st=fs.stops.map(s=>'<stop offset="'+f2(s.p)+'%" stop-color="'+s.c+'"/>').join('');
      if(fs.path)return {fill:'url(#'+id+')',defs:'<radialGradient id="'+id+'" cx="50%" cy="50%" r="70%">'+st+'</radialGradient>'};
      const a=fs.ang*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
      /* góc theo khung thật (không theo hình vuông 0..1) như PowerPoint */
      const dx=c*W,dy=s*H,len=Math.abs(c)*W+Math.abs(s)*H||1;
      const ux=dx/Math.hypot(dx,dy)||1,uy=dy/Math.hypot(dx,dy)||0;
      const half=(Math.abs(ux)*W+Math.abs(uy)*H)/2;
      const x1=W/2-ux*half,y1=H/2-uy*half,x2=W/2+ux*half,y2=H/2+uy*half;
      void len;
      return {fill:'url(#'+id+')',defs:'<linearGradient id="'+id+'" gradientUnits="userSpaceOnUse" x1="'+f2(x1)+'" y1="'+f2(y1)+'" x2="'+f2(x2)+'" y2="'+f2(y2)+'">'+st+'</linearGradient>'};
    }
    if(fs.k==='patt')return {fill:'url(#'+id+')',defs:'<pattern id="'+id+'" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="'+fs.bg+'"/><path d="M0,6 L6,0" stroke="'+fs.fg+'" stroke-width="1.2"/></pattern>'};
    if(fs.k==='img')return {fill:'url(#'+id+')',defs:'<pattern id="'+id+'" patternUnits="userSpaceOnUse" width="'+f2(W)+'" height="'+f2(H)+'"><image href="'+fs.url+'" x="0" y="0" width="'+f2(W)+'" height="'+f2(H)+'" preserveAspectRatio="none"'+(fs.op<1?' opacity="'+fs.op+'"':'')+'/></pattern>'};
    return {fill:'none',defs:''};
  }
  /* ================= v2.87: VIỀN =================
     <a:ln> KHÔNG có màu nghĩa là "theo p:style"; không có style thì KHÔNG có viền.
     (Bản cũ tự vẽ viền xám #44546a -> khung xám quanh mọi ô chữ của file pptxgenjs.) */
  function lineOf(spPr,nd,inh){
    let ln=spPr&&kid(spPr,'ln');
    const lnInh=inh&&kid(inh,'ln');
    const st=nd&&kid(nd,'style'),lr=st&&kid(st,'lnRef');
    const lidx=lr?num(lr.getAttribute('idx'),0):0;
    const pick=(n)=>{if(!n)return undefined;if(kid(n,'noFill'))return null;
      const sf=kid(n,'solidFill');if(sf)return colorOf(sf);
      const gf=kid(n,'gradFill');if(gf){const g=tagAll(gf,'gs')[0];return g?colorOf(g):undefined;}
      return undefined;};
    let col=pick(ln);
    if(col===undefined)col=pick(lnInh);
    if(col===null)return null;
    if(col===undefined){
      if(lr&&lidx>0){
        const tl=pxTheme&&pxTheme.lnNodes&&pxTheme.lnNodes[lidx-1];
        col=withPh(lr,()=>{const c=tl&&pick(tl);return c===undefined?colorOf(lr):c;});
        if(!col)return null;
      }else return null;
    }
    let w=ln&&ln.getAttribute('w')!=null?num(ln.getAttribute('w'),0)/EMU:(lnInh&&lnInh.getAttribute('w')!=null?num(lnInh.getAttribute('w'),0)/EMU:null);
    if(w==null){const tw=pxTheme&&pxTheme.ln&&lidx>0?pxTheme.ln[lidx-1]:null;w=tw!=null?tw:1;}
    if(w<=0)w=0.75;
    w=Math.max(0.5,w);
    const L=ln||lnInh;
    const d=L&&kid(L,'prstDash');
    const dv=d?d.getAttribute('val'):'';
    const dash=!dv||dv==='solid'?'':
      dv==='sysDot'?f2(w)+' '+f2(w):
      dv==='sysDash'?f2(w*3)+' '+f2(w):
      dv==='dot'?f2(w)+' '+f2(w*3):
      dv==='dashDot'||dv==='sysDashDot'?f2(w*4)+' '+f2(w*3)+' '+f2(w)+' '+f2(w*3):
      dv==='lgDash'?f2(w*8)+' '+f2(w*3):
      /lgDashDot/.test(dv)?f2(w*8)+' '+f2(w*3)+' '+f2(w)+' '+f2(w*3):
      f2(w*4)+' '+f2(w*3);
    const he=L&&kid(L,'headEnd'),te=L&&kid(L,'tailEnd');
    const arr=e=>{const t=e&&e.getAttribute('type');if(!t||t==='none')return null;
      const sz=v=>v==='sm'?2:v==='lg'?5:3;return {t,w:sz(e.getAttribute('w')),l:sz(e.getAttribute('len'))};};
    const cap=L&&L.getAttribute('cap');
    return {col,w,dash,head:arr(he),tail:arr(te),cap:cap==='rnd'?'round':cap==='sq'?'square':'butt',join:L&&kid(L,'miter')?'miter':kid(L||spPr,'bevel')?'bevel':'round'};
  }
  /* bóng đổ ngoài (outerShdw) — từ effectLst hoặc effectRef của theme */
  function shadowOf(spPr,nd){
    let eff=spPr&&kid(spPr,'effectLst');
    let node=eff&&kid(eff,'outerShdw');
    if(spPr&&eff&&!node)return null;                  // effectLst rỗng = tắt hiệu ứng
    let ref=null;
    if(!node){
      const st=nd&&kid(nd,'style');ref=st&&kid(st,'effectRef');
      const idx=ref?num(ref.getAttribute('idx'),0):0;
      const e=idx>0&&pxTheme&&pxTheme.eff?pxTheme.eff[idx-1]:null;
      node=e&&kid(e,'outerShdw');
      if(!node)return null;
    }
    const go=()=>{
      const dist=num(node.getAttribute('dist'),0)/EMU,dir=num(node.getAttribute('dir'),0)/60000*Math.PI/180;
      const blur=num(node.getAttribute('blurRad'),0)/EMU;
      const col=cssOf(pxClrA(clrChild(node)))||'rgba(0,0,0,.35)';
      return {dx:f2(dist*Math.cos(dir)),dy:f2(dist*Math.sin(dir)),blur:f2(blur),col};
    };
    return ref?withPh(ref,go):go();
  }
  /* ================= v2.87: HÌNH HỌC =================
     custGeom -> đường dẫn SVG (có arcTo); prstGeom -> bộ hình dựng sẵn theo đúng tham số adj. */
  function customPaths(cg,W,H){
    const out=[];
    const pl=kid(cg,'pathLst');
    for(const p of kids(pl,'path')){
      const pw=num(p.getAttribute('w'),0),ph=num(p.getAttribute('h'),0);
      const sx=pw?W/pw:1/EMU,sy=ph?H/ph:1/EMU;
      let cx=0,cy=0,d='';
      const P=n=>{const q=kid(n,'pt')||n;return [num(q.getAttribute('x'),0)*sx,num(q.getAttribute('y'),0)*sy];};
      for(const c of p.children){
        const t=c.localName;
        if(t==='moveTo'){[cx,cy]=P(c);d+='M'+f2(cx)+','+f2(cy)+' ';}
        else if(t==='lnTo'){[cx,cy]=P(c);d+='L'+f2(cx)+','+f2(cy)+' ';}
        else if(t==='cubicBezTo'||t==='quadBezTo'){
          const ps=kids(c,'pt').map(x=>[num(x.getAttribute('x'),0)*sx,num(x.getAttribute('y'),0)*sy]);
          if(ps.length===3||ps.length===2){d+=(ps.length===3?'C':'Q')+ps.map(q=>f2(q[0])+','+f2(q[1])).join(' ')+' ';[cx,cy]=ps[ps.length-1];}
        }else if(t==='arcTo'){
          const wr=num(c.getAttribute('wR'),0)*sx,hr=num(c.getAttribute('hR'),0)*sy;
          const st=num(c.getAttribute('stAng'),0)/60000*Math.PI/180,sw=num(c.getAttribute('swAng'),0)/60000*Math.PI/180;
          if(wr>0&&hr>0){
            const ox=cx-wr*Math.cos(st),oy=cy-hr*Math.sin(st);
            const ex=ox+wr*Math.cos(st+sw),ey=oy+hr*Math.sin(st+sw);
            d+='A'+f2(wr)+','+f2(hr)+' 0 '+(Math.abs(sw)>Math.PI?1:0)+','+(sw>0?1:0)+' '+f2(ex)+','+f2(ey)+' ';
            cx=ex;cy=ey;
          }
        }else if(t==='close')d+='Z ';
      }
      if(d.trim())out.push({d:d.trim(),nofill:p.getAttribute('fill')==='none',nostroke:p.getAttribute('stroke')==='false'});
    }
    return out;
  }
  function wedgePath(w,h,a1,a2){
    const dx=w*a1/100000,dy=h*a2/100000,xp=w/2+dx,yp=h/2+dy;
    const dq=dx*h/w,dz=Math.abs(dy)-Math.abs(dq);
    const x1=w*(dx>0?7:2)/12,x2=w*(dx>0?10:5)/12,y1=h*(dy>0?7:2)/12,y2=h*(dy>0?10:5)/12;
    const tip=f2(xp)+','+f2(yp);
    let d='M0,0 ';
    if(dz>0&&dy<0)d+='L'+x1+',0 L'+tip+' L'+x2+',0 ';
    d+='L'+w+',0 ';
    if(dz<=0&&dx>0)d+='L'+w+','+y1+' L'+tip+' L'+w+','+y2+' ';
    d+='L'+w+','+h+' ';
    if(dz>0&&dy>0)d+='L'+x2+','+h+' L'+tip+' L'+x1+','+h+' ';
    d+='L0,'+h+' ';
    if(dz<=0&&dx<0)d+='L0,'+y2+' L'+tip+' L0,'+y1+' ';
    return d+'Z';
  }
  const poly=pts=>'M'+pts.map(p=>f2(p[0])+','+f2(p[1])).join(' L')+' Z';
  function rrPath(x,y,w,h,r){            // chữ nhật bo 4 góc (r có thể là mảng [tl,tr,br,bl])
    const R=Array.isArray(r)?r:[r,r,r,r];const m=Math.min(w,h)/2;const [a,b,c,d]=R.map(v=>Math.max(0,Math.min(m,v)));
    return 'M'+f2(x+a)+','+f2(y)+' H'+f2(x+w-b)+(b?' A'+f2(b)+','+f2(b)+' 0 0 1 '+f2(x+w)+','+f2(y+b):'')+
      ' V'+f2(y+h-c)+(c?' A'+f2(c)+','+f2(c)+' 0 0 1 '+f2(x+w-c)+','+f2(y+h):'')+
      ' H'+f2(x+d)+(d?' A'+f2(d)+','+f2(d)+' 0 0 1 '+f2(x)+','+f2(y+h-d):'')+
      ' V'+f2(y+a)+(a?' A'+f2(a)+','+f2(a)+' 0 0 1 '+f2(x+a)+','+f2(y):'')+' Z';
  }
  function ellPath(cx,cy,rx,ry){return 'M'+f2(cx-rx)+','+f2(cy)+' A'+f2(rx)+','+f2(ry)+' 0 1,0 '+f2(cx+rx)+','+f2(cy)+' A'+f2(rx)+','+f2(ry)+' 0 1,0 '+f2(cx-rx)+','+f2(cy)+' Z';}
  function arcPt(cx,cy,rx,ry,deg){const a=deg*Math.PI/180;return [cx+rx*Math.cos(a),cy+ry*Math.sin(a)];}
  function starPts(n,w,h,inner){
    const pts=[];for(let i=0;i<n*2;i++){const a=-Math.PI/2+i*Math.PI/n,r=i%2?inner:1;pts.push([w/2+w/2*r*Math.cos(a),h/2+h/2*r*Math.sin(a)]);}
    return pts;
  }
  /* trả về mảng {d,nofill,evenodd} */
  function presetPaths(prst,W,H,adj){
    const w=W,h=H,ss=Math.min(w,h);adj=adj||{};
    const A=(k,d)=>adj[k]!=null?adj[k]:d;
    const one=(d,o)=>[Object.assign({d},o||{})];
    switch(prst){
      case 'rect':case 'flowChartProcess':case 'textBox':return one('M0,0 H'+f2(w)+' V'+f2(h)+' H0 Z');
      case 'roundRect':return one(rrPath(0,0,w,h,ss*A('adj',16667)/100000));
      case 'flowChartAlternateProcess':return one(rrPath(0,0,w,h,ss*0.1667));
      case 'flowChartTerminator':return one(rrPath(0,0,w,h,ss/2));
      case 'round1Rect':return one(rrPath(0,0,w,h,[0,ss*A('adj',16667)/100000,0,0]));
      case 'round2SameRect':{const a=ss*A('adj1',16667)/100000,b=ss*A('adj2',0)/100000;return one(rrPath(0,0,w,h,[a,a,b,b]));}
      case 'round2DiagRect':{const a=ss*A('adj1',16667)/100000,b=ss*A('adj2',0)/100000;return one(rrPath(0,0,w,h,[a,b,a,b]));}
      case 'snip1Rect':{const x=ss*A('adj',16667)/100000;return one(poly([[0,0],[w-x,0],[w,x],[w,h],[0,h]]));}
      case 'snip2SameRect':{const a=ss*A('adj1',16667)/100000,b=ss*A('adj2',0)/100000;return one(poly([[a,0],[w-a,0],[w,a],[w,h-b],[w-b,h],[b,h],[0,h-b],[0,a]]));}
      case 'snip2DiagRect':{const a=ss*A('adj1',0)/100000,b=ss*A('adj2',16667)/100000;return one(poly([[a,0],[w-b,0],[w,b],[w,h-a],[w-a,h],[b,h],[0,h-b],[0,a]]));}
      case 'snipRoundRect':{const a=ss*A('adj1',16667)/100000,b=ss*A('adj2',16667)/100000;return one('M'+f2(a)+',0 H'+f2(w-b)+' L'+f2(w)+','+f2(b)+' V'+f2(h)+' H0 V'+f2(a)+' A'+f2(a)+','+f2(a)+' 0 0 1 '+f2(a)+',0 Z');}
      case 'plaque':{const x=ss*A('adj',16667)/100000;return one('M'+f2(x)+',0 H'+f2(w-x)+' A'+f2(x)+','+f2(x)+' 0 0 0 '+f2(w)+','+f2(x)+' V'+f2(h-x)+' A'+f2(x)+','+f2(x)+' 0 0 0 '+f2(w-x)+','+f2(h)+' H'+f2(x)+' A'+f2(x)+','+f2(x)+' 0 0 0 0,'+f2(h-x)+' V'+f2(x)+' A'+f2(x)+','+f2(x)+' 0 0 0 '+f2(x)+',0 Z');}
      case 'ellipse':case 'flowChartConnector':case 'cloud':case 'flowChartOnlineStorage':return one(ellPath(w/2,h/2,w/2,h/2));
      case 'triangle':case 'flowChartExtract':{const x=w*A('adj',50000)/100000;return one(poly([[x,0],[w,h],[0,h]]));}
      case 'flowChartMerge':return one(poly([[0,0],[w,0],[w/2,h]]));
      case 'rtTriangle':return one(poly([[0,0],[0,h],[w,h]]));
      case 'diamond':case 'flowChartDecision':return one(poly([[w/2,0],[w,h/2],[w/2,h],[0,h/2]]));
      case 'parallelogram':case 'flowChartInputOutput':{const x=prst==='parallelogram'?ss*A('adj',25000)/100000:w*0.2;return one(poly([[x,0],[w,0],[w-x,h],[0,h]]));}
      case 'trapezoid':{const x=ss*A('adj',25000)/100000;return one(poly([[0,h],[x,0],[w-x,0],[w,h]]));}
      case 'flowChartManualOperation':return one(poly([[0,0],[w,0],[w*0.8,h],[w*0.2,h]]));
      case 'flowChartManualInput':return one(poly([[0,h*0.2],[w,0],[w,h],[0,h]]));
      case 'pentagon':return one(poly([[w/2,0],[w,h*0.382],[w*0.81,h],[w*0.19,h],[0,h*0.382]]));
      case 'hexagon':{const x=ss*A('adj',25000)/100000;return one(poly([[0,h/2],[x,0],[w-x,0],[w,h/2],[w-x,h],[x,h]]));}
      case 'flowChartPreparation':{const x=w*0.2;return one(poly([[0,h/2],[x,0],[w-x,0],[w,h/2],[w-x,h],[x,h]]));}
      case 'heptagon':case 'decagon':case 'dodecagon':{const n=prst==='heptagon'?7:prst==='decagon'?10:12;const pts=[];for(let i=0;i<n;i++){const a=-Math.PI/2+i*2*Math.PI/n;pts.push([w/2+w/2*Math.cos(a),h/2+h/2*Math.sin(a)]);}return one(poly(pts));}
      case 'octagon':{const x=ss*A('adj',29289)/100000;return one(poly([[x,0],[w-x,0],[w,x],[w,h-x],[w-x,h],[x,h],[0,h-x],[0,x]]));}
      case 'homePlate':{const x=w-ss*A('adj',50000)/100000;return one(poly([[0,0],[x,0],[w,h/2],[x,h],[0,h]]));}
      case 'chevron':{const x=ss*A('adj',50000)/100000;return one(poly([[0,0],[w-x,0],[w,h/2],[w-x,h],[0,h],[x,h/2]]));}
      case 'rightArrow':case 'leftArrow':{
        const dy=h*A('adj1',50000)/200000,hd=Math.min(w,ss*A('adj2',50000)/100000),y1=h/2-dy,y2=h/2+dy;
        if(prst==='rightArrow'){const x=w-hd;return one(poly([[0,y1],[x,y1],[x,0],[w,h/2],[x,h],[x,y2],[0,y2]]));}
        return one(poly([[w,y1],[hd,y1],[hd,0],[0,h/2],[hd,h],[hd,y2],[w,y2]]));}
      case 'upArrow':case 'downArrow':{
        const dx=w*A('adj1',50000)/200000,hd=Math.min(h,ss*A('adj2',50000)/100000),x1=w/2-dx,x2=w/2+dx;
        if(prst==='downArrow'){const y=h-hd;return one(poly([[x1,0],[x1,y],[0,y],[w/2,h],[w,y],[x2,y],[x2,0]]));}
        return one(poly([[x1,h],[x1,hd],[0,hd],[w/2,0],[w,hd],[x2,hd],[x2,h]]));}
      case 'leftRightArrow':{const dy=h*A('adj1',50000)/200000,hd=Math.min(w/2,ss*A('adj2',50000)/100000),y1=h/2-dy,y2=h/2+dy;
        return one(poly([[0,h/2],[hd,0],[hd,y1],[w-hd,y1],[w-hd,0],[w,h/2],[w-hd,h],[w-hd,y2],[hd,y2],[hd,h]]));}
      case 'upDownArrow':{const dx=w*A('adj1',50000)/200000,hd=Math.min(h/2,ss*A('adj2',50000)/100000),x1=w/2-dx,x2=w/2+dx;
        return one(poly([[w/2,0],[w,hd],[x2,hd],[x2,h-hd],[w,h-hd],[w/2,h],[0,h-hd],[x1,h-hd],[x1,hd],[0,hd]]));}
      case 'notchedRightArrow':{const dy=h*A('adj1',50000)/200000,hd=Math.min(w,ss*A('adj2',50000)/100000),y1=h/2-dy,y2=h/2+dy,x=w-hd,n=dy*hd/(h/2||1);
        return one(poly([[0,y1],[x,y1],[x,0],[w,h/2],[x,h],[x,y2],[0,y2],[n,h/2]]));}
      case 'stripedRightArrow':{const dy=h*A('adj1',50000)/200000,hd=Math.min(w,ss*A('adj2',50000)/100000),y1=h/2-dy,y2=h/2+dy,x=w-hd,u=ss/32;
        return [{d:poly([[0,y1],[u,y1],[u,y2],[0,y2]])},{d:poly([[u*2,y1],[u*4,y1],[u*4,y2],[u*2,y2]])},{d:poly([[u*5,y1],[x,y1],[x,0],[w,h/2],[x,h],[x,y2],[u*5,y2]])}];}
      case 'plus':case 'flowChartOr':{const x=ss*A('adj',25000)/100000;
        if(prst==='flowChartOr')return [{d:ellPath(w/2,h/2,w/2,h/2)},{d:'M'+f2(w/2)+',0 V'+f2(h)+' M0,'+f2(h/2)+' H'+f2(w),nofill:true}];
        return one(poly([[x,0],[w-x,0],[w-x,x],[w,x],[w,h-x],[w-x,h-x],[w-x,h],[x,h],[x,h-x],[0,h-x],[0,x],[x,x]]));}
      case 'mathPlus':{const t=ss*0.2353/2;return one(poly([[w/2-t,h*0.12],[w/2+t,h*0.12],[w/2+t,h/2-t],[w*0.88,h/2-t],[w*0.88,h/2+t],[w/2+t,h/2+t],[w/2+t,h*0.88],[w/2-t,h*0.88],[w/2-t,h/2+t],[w*0.12,h/2+t],[w*0.12,h/2-t],[w/2-t,h/2-t]]));}
      case 'mathMinus':{const t=ss*0.2353/2;return one(poly([[w*0.12,h/2-t],[w*0.88,h/2-t],[w*0.88,h/2+t],[w*0.12,h/2+t]]));}
      case 'star4':return one(poly(starPts(4,w,h,A('adj',12500)/50000)));
      case 'star5':return one(poly(starPts(5,w,h,0.382)));
      case 'star6':return one(poly(starPts(6,w,h,0.577)));
      case 'star7':case 'star8':case 'star10':case 'star12':case 'star16':case 'star24':case 'star32':{const n=+prst.slice(4);return one(poly(starPts(n,w,h,0.75)));}
      case 'donut':{const r=ss*A('adj',25000)/100000;return [{d:ellPath(w/2,h/2,w/2,h/2)+' '+ellPath(w/2,h/2,Math.max(0,w/2-r),Math.max(0,h/2-r)),evenodd:true}];}
      case 'noSmoking':{const r=ss*A('adj',18750)/100000;return [{d:ellPath(w/2,h/2,w/2,h/2)+' '+ellPath(w/2,h/2,Math.max(0,w/2-r),Math.max(0,h/2-r)),evenodd:true},{d:'M'+f2(w*0.2)+','+f2(h*0.2)+' L'+f2(w*0.8)+','+f2(h*0.8),nofill:true}];}
      case 'frame':{const x=ss*A('adj1',12500)/100000;return [{d:'M0,0 H'+f2(w)+' V'+f2(h)+' H0 Z M'+f2(x)+','+f2(x)+' V'+f2(h-x)+' H'+f2(w-x)+' V'+f2(x)+' Z',evenodd:true}];}
      case 'halfFrame':{const a=ss*A('adj1',33333)/100000,b=ss*A('adj2',33333)/100000;return one(poly([[0,0],[w,0],[Math.max(b,w-a),a],[b,a],[b,Math.max(a,h-b)],[0,h]]));}
      case 'corner':{const a=ss*A('adj1',50000)/100000,b=ss*A('adj2',50000)/100000;return one(poly([[0,0],[b,0],[b,h-a],[w,h-a],[w,h],[0,h]]));}
      case 'can':case 'flowChartMagneticDisk':{const r=Math.min(h/2,ss*A('adj',25000)/200000);
        return [{d:'M0,'+f2(r)+' A'+f2(w/2)+','+f2(r)+' 0 0,0 '+f2(w)+','+f2(r)+' V'+f2(h-r)+' A'+f2(w/2)+','+f2(r)+' 0 0,1 0,'+f2(h-r)+' Z'},{d:'M0,'+f2(r)+' A'+f2(w/2)+','+f2(r)+' 0 0,1 '+f2(w)+','+f2(r),nofill:true}];}
      case 'cube':{const d=ss*A('adj',25000)/100000;return [{d:poly([[0,d],[w-d,d],[w-d,h],[0,h]])},{d:poly([[0,d],[d,0],[w,0],[w-d,d]]),shade:0.8},{d:poly([[w-d,d],[w,0],[w,h-d],[w-d,h]]),shade:0.6}];}
      case 'bevel':{const d=ss*A('adj',12500)/100000;return [{d:'M0,0 H'+f2(w)+' V'+f2(h)+' H0 Z'},{d:poly([[d,d],[w-d,d],[w-d,h-d],[d,h-d]]),nofill:true}];}
      case 'pie':{const a1=A('adj1',0)/60000,a2=A('adj2',16200000)/60000;let sw=((a2-a1)%360+360)%360||360;
        const [x1,y1]=arcPt(w/2,h/2,w/2,h/2,a1),[x2,y2]=arcPt(w/2,h/2,w/2,h/2,a1+sw);
        return one('M'+f2(w/2)+','+f2(h/2)+' L'+f2(x1)+','+f2(y1)+' A'+f2(w/2)+','+f2(h/2)+' 0 '+(sw>180?1:0)+',1 '+f2(x2)+','+f2(y2)+' Z');}
      case 'chord':{const a1=A('adj1',2700000)/60000,a2=A('adj2',16200000)/60000;let sw=((a2-a1)%360+360)%360;
        const [x1,y1]=arcPt(w/2,h/2,w/2,h/2,a1),[x2,y2]=arcPt(w/2,h/2,w/2,h/2,a1+sw);
        return one('M'+f2(x1)+','+f2(y1)+' A'+f2(w/2)+','+f2(h/2)+' 0 '+(sw>180?1:0)+',1 '+f2(x2)+','+f2(y2)+' Z');}
      case 'arc':{const a1=A('adj1',16200000)/60000,a2=A('adj2',0)/60000;let sw=((a2-a1)%360+360)%360;
        const [x1,y1]=arcPt(w/2,h/2,w/2,h/2,a1),[x2,y2]=arcPt(w/2,h/2,w/2,h/2,a1+sw);
        return one('M'+f2(x1)+','+f2(y1)+' A'+f2(w/2)+','+f2(h/2)+' 0 '+(sw>180?1:0)+',1 '+f2(x2)+','+f2(y2),{nofill:true});}
      case 'blockArc':{const a1=A('adj1',10800000)/60000,a2=A('adj2',0)/60000,t=ss*A('adj3',25000)/100000;let sw=((a2-a1)%360+360)%360;
        const rx=w/2,ry=h/2,ix=Math.max(0,rx-t),iy=Math.max(0,ry-t);
        const [x1,y1]=arcPt(w/2,h/2,rx,ry,a1),[x2,y2]=arcPt(w/2,h/2,rx,ry,a1+sw),[x3,y3]=arcPt(w/2,h/2,ix,iy,a1+sw),[x4,y4]=arcPt(w/2,h/2,ix,iy,a1);
        return one('M'+f2(x1)+','+f2(y1)+' A'+f2(rx)+','+f2(ry)+' 0 '+(sw>180?1:0)+',1 '+f2(x2)+','+f2(y2)+' L'+f2(x3)+','+f2(y3)+' A'+f2(ix)+','+f2(iy)+' 0 '+(sw>180?1:0)+',0 '+f2(x4)+','+f2(y4)+' Z');}
      case 'teardrop':return one('M0,'+f2(h/2)+' A'+f2(w/2)+','+f2(h/2)+' 0 0,1 '+f2(w/2)+',0 H'+f2(w)+' V'+f2(h/2)+' A'+f2(w/2)+','+f2(h/2)+' 0 1,1 0,'+f2(h/2)+' Z');
      case 'heart':return one('M'+f2(w/2)+','+f2(h*0.25)+' C'+f2(w/2)+','+f2(-h*0.1)+' '+f2(-w*0.15)+','+f2(h*0.05)+' '+f2(w*0.05)+','+f2(h*0.45)+' L'+f2(w/2)+','+f2(h)+' L'+f2(w*0.95)+','+f2(h*0.45)+' C'+f2(w*1.15)+','+f2(h*0.05)+' '+f2(w/2)+','+f2(-h*0.1)+' '+f2(w/2)+','+f2(h*0.25)+' Z');
      case 'flowChartDocument':return one('M0,0 H'+f2(w)+' V'+f2(h*0.83)+' C'+f2(w*0.75)+','+f2(h*0.65)+' '+f2(w*0.5)+','+f2(h*1.05)+' 0,'+f2(h*0.9)+' Z');
      case 'flowChartPredefinedProcess':return [{d:'M0,0 H'+f2(w)+' V'+f2(h)+' H0 Z'},{d:'M'+f2(w/8)+',0 V'+f2(h)+' M'+f2(w*7/8)+',0 V'+f2(h),nofill:true}];
      case 'flowChartInternalStorage':return [{d:'M0,0 H'+f2(w)+' V'+f2(h)+' H0 Z'},{d:'M'+f2(w/8)+',0 V'+f2(h)+' M0,'+f2(h/8)+' H'+f2(w),nofill:true}];
      case 'flowChartPunchedCard':return one(poly([[w*0.2,0],[w,0],[w,h],[0,h],[0,h*0.2]]));
      case 'flowChartDelay':return one('M0,0 H'+f2(w/2)+' A'+f2(w/2)+','+f2(h/2)+' 0 0,1 '+f2(w/2)+','+f2(h)+' H0 Z');
      case 'flowChartOffpageConnector':return one(poly([[0,0],[w,0],[w,h*0.8],[w/2,h],[0,h*0.8]]));
      case 'wedgeRectCallout':case 'wedgeRoundRectCallout':
        return one(wedgePath(w,h,A('adj1',-20833),A('adj2',62500)));
      case 'wedgeEllipseCallout':{const tx=w/2+w*A('adj1',-20833)/100000,ty=h/2+h*A('adj2',62500)/100000;
        const ang=Math.atan2((ty-h/2)/h,(tx-w/2)/w)*180/Math.PI,[x1,y1]=arcPt(w/2,h/2,w/2,h/2,ang-10),[x2,y2]=arcPt(w/2,h/2,w/2,h/2,ang+10);
        return one('M'+f2(x2)+','+f2(y2)+' A'+f2(w/2)+','+f2(h/2)+' 0 1,1 '+f2(x1)+','+f2(y1)+' L'+f2(tx)+','+f2(ty)+' Z');}
      case 'leftBracket':return one('M'+f2(w)+',0 Q0,0 0,'+f2(Math.min(h/2,w))+' V'+f2(h-Math.min(h/2,w))+' Q0,'+f2(h)+' '+f2(w)+','+f2(h),{nofill:true});
      case 'rightBracket':return one('M0,0 Q'+f2(w)+',0 '+f2(w)+','+f2(Math.min(h/2,w))+' V'+f2(h-Math.min(h/2,w))+' Q'+f2(w)+','+f2(h)+' 0,'+f2(h),{nofill:true});
      case 'leftBrace':return one('M'+f2(w)+',0 Q'+f2(w/2)+',0 '+f2(w/2)+','+f2(h*0.1)+' V'+f2(h*0.4)+' Q'+f2(w/2)+','+f2(h/2)+' 0,'+f2(h/2)+' Q'+f2(w/2)+','+f2(h/2)+' '+f2(w/2)+','+f2(h*0.6)+' V'+f2(h*0.9)+' Q'+f2(w/2)+','+f2(h)+' '+f2(w)+','+f2(h),{nofill:true});
      case 'rightBrace':return one('M0,0 Q'+f2(w/2)+',0 '+f2(w/2)+','+f2(h*0.1)+' V'+f2(h*0.4)+' Q'+f2(w/2)+','+f2(h/2)+' '+f2(w)+','+f2(h/2)+' Q'+f2(w/2)+','+f2(h/2)+' '+f2(w/2)+','+f2(h*0.6)+' V'+f2(h*0.9)+' Q'+f2(w/2)+','+f2(h)+' 0,'+f2(h),{nofill:true});
      case 'bracketPair':{const r=ss*A('adj',16667)/100000;return [{d:'M'+f2(r)+','+f2(h)+' A'+f2(r)+','+f2(r)+' 0 0,1 0,'+f2(h-r)+' V'+f2(r)+' A'+f2(r)+','+f2(r)+' 0 0,1 '+f2(r)+',0 M'+f2(w-r)+',0 A'+f2(r)+','+f2(r)+' 0 0,1 '+f2(w)+','+f2(r)+' V'+f2(h-r)+' A'+f2(r)+','+f2(r)+' 0 0,1 '+f2(w-r)+','+f2(h),nofill:true}];}
      case 'line':case 'straightConnector1':return one('M0,0 L'+f2(w)+','+f2(h),{nofill:true});
      case 'bentConnector2':return one('M0,0 L'+f2(w)+',0 L'+f2(w)+','+f2(h),{nofill:true});
      case 'bentConnector3':{const x=w*A('adj1',50000)/100000;return one('M0,0 L'+f2(x)+',0 L'+f2(x)+','+f2(h)+' L'+f2(w)+','+f2(h),{nofill:true});}
      case 'bentConnector4':{const x=w*A('adj1',50000)/100000,y=h*A('adj2',50000)/100000;return one('M0,0 L'+f2(x)+',0 L'+f2(x)+','+f2(y)+' L'+f2(w)+','+f2(y)+' L'+f2(w)+','+f2(h),{nofill:true});}
      case 'curvedConnector2':return one('M0,0 Q'+f2(w)+',0 '+f2(w)+','+f2(h),{nofill:true});
      case 'curvedConnector3':case 'curvedConnector4':case 'curvedConnector5':{const x=w*A('adj1',50000)/100000;return one('M0,0 C'+f2(x)+',0 '+f2(x)+','+f2(h)+' '+f2(w)+','+f2(h),{nofill:true});}
      case 'actionButtonBlank':return one('M0,0 H'+f2(w)+' V'+f2(h)+' H0 Z');
      default:return null;
    }
  }
  /* ================= v2.87: VẼ HÌNH BẰNG SVG ================= */
  function avAdj(pg){
    const adj={};
    const av=pg&&kid(pg,'avLst');
    if(av)kids(av,'gd').forEach(gd=>{const m=/val\s+(-?\d+)/.exec(gd.getAttribute('fmla')||'');if(m)adj[gd.getAttribute('name')]=+m[1];});
    return adj;
  }
  function markerSvg(id,col,end,w){
    const t=end.t;
    const vb='viewBox="0 0 10 10" refY="5" markerUnits="strokeWidth" markerWidth="'+end.l+'" markerHeight="'+end.w+'" orient="auto-start-reverse"';
    if(t==='oval')return '<marker id="'+id+'" '+vb+' refX="5"><circle cx="5" cy="5" r="4.5" fill="'+col+'"/></marker>';
    if(t==='diamond')return '<marker id="'+id+'" '+vb+' refX="5"><path d="M0,5 L5,0 L10,5 L5,10 Z" fill="'+col+'"/></marker>';
    if(t==='arrow')return '<marker id="'+id+'" '+vb+' refX="8"><path d="M1,1 L9,5 L1,9" fill="none" stroke="'+col+'" stroke-width="'+f2(Math.max(1,10/Math.max(end.w,1)*0.45))+'"/></marker>';
    if(t==='stealth')return '<marker id="'+id+'" '+vb+' refX="8"><path d="M0,0 L10,5 L0,10 L3,5 Z" fill="'+col+'"/></marker>';
    return '<marker id="'+id+'" '+vb+' refX="8"><path d="M0,0 L10,5 L0,10 Z" fill="'+col+'"/></marker>';
  }
  function geomOf(spPr,inh,W,H){
    const cg=kid(spPr,'custGeom')||(!kid(spPr,'prstGeom')&&kid(inh,'custGeom'));
    const pg=kid(spPr,'prstGeom')||(!cg&&kid(inh,'prstGeom'));
    if(cg){const p=customPaths(cg,W,H);if(p.length)return {paths:p,prst:'cust'};}
    const prst=pg?pg.getAttribute('prst'):'rect';
    return {paths:presetPaths(prst,W,H,avAdj(pg))||presetPaths('rect',W,H,{}),prst};
  }
  async function shapeSvg(nd,box,ctx,inh){
    const spPr=kid(nd,'spPr');
    if(!spPr&&!inh)return '';
    const W=Math.max(1,box.w),H=Math.max(1,box.h);
    const fn=fillNode(spPr)||fillNode(inh);
    let fs=null;
    if(fn)fs=await fillSpecOf(fn,ctx);
    else{const st=kid(nd,'style');fs=await styleFill(st&&kid(st,'fillRef'),ctx);}
    const line=lineOf(spPr,nd,inh);
    const g=geomOf(spPr,inh,W,H);
    if(!fs&&!line)return '';
    const lineOnly=/^(line|straightConnector1|bentConnector\d|curvedConnector\d|arc|leftBracket|rightBracket|leftBrace|rightBrace|bracketPair)$/.test(g.prst);
    let defs='',mk='';
    const pt=svgPaint(lineOnly?null:fs,W,H);defs+=pt.defs;
    const sh=shadowOf(spPr,nd);
    let flt='';
    if(sh){const id='sh'+(++svgSeq);
      defs+='<filter id="'+id+'" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="'+sh.dx+'" dy="'+sh.dy+'" stdDeviation="'+f2(sh.blur/2)+'" flood-color="'+sh.col+'"/></filter>';
      flt=' filter="url(#'+id+')"';}
    if(line&&(line.head||line.tail)){
      if(line.head){const id='ar'+(++svgSeq);defs+=markerSvg(id,line.col,line.head,line.w);mk+=' marker-start="url(#'+id+')"';}
      if(line.tail){const id='ar'+(++svgSeq);defs+=markerSvg(id,line.col,line.tail,line.w);mk+=' marker-end="url(#'+id+')"';}
    }
    const strokeA=line?' stroke="'+line.col+'" stroke-width="'+f2(line.w)+'"'+(line.dash?' stroke-dasharray="'+line.dash+'"':'')+
      ' stroke-linejoin="'+line.join+'" stroke-linecap="'+(line.dash?'butt':line.cap)+'"':'';
    const body=g.paths.map(p=>{
      const fill=(p.nofill||lineOnly)?'none':pt.fill;
      let s='<path d="'+p.d+'" fill="'+fill+'"'+(p.evenodd?' fill-rule="evenodd"':'')+
        (line&&!p.nostroke?strokeA+(p.nofill||lineOnly?mk:''):'')+'/>';
      if(p.shade&&fill!=='none')s+='<path d="'+p.d+'" fill="#000" fill-opacity="'+f2(1-p.shade)+'" stroke="none"/>';
      return s;
    }).join('');
    /* mũi tên của hình có nền (vd. cung) chỉ đặt ở đường viền đầu tiên */
    /* đường kẻ (cao/rộng ~0): nới vùng vẽ ra mỗi phía để nét và mũi tên không bị cắt,
       kể cả khi xuất PDF (html2canvas cần vùng SVG có kích thước thật) */
    const pad=line?((lineOnly||W<6||H<6)?Math.max(6,line.w*6):Math.ceil(line.w+1)):(sh?Math.ceil(Math.abs(sh.dx)+Math.abs(sh.dy)+sh.blur*1.5):0);
    /* SVG nằm trong một khung div đã nới — html2canvas (xuất PDF) định vị div đúng, còn SVG lệch âm thì không */
    return '<div class="opGeo" style="left:'+f2(-pad)+'px;top:'+f2(-pad)+'px;width:'+f2(W+2*pad)+'px;height:'+f2(H+2*pad)+'px">'+
      '<svg width="'+f2(W+2*pad)+'" height="'+f2(H+2*pad)+'" viewBox="'+f2(-pad)+' '+f2(-pad)+' '+f2(W+2*pad)+' '+f2(H+2*pad)+'" preserveAspectRatio="none" style="display:block;overflow:visible">'+
      (defs?'<defs>'+defs+'</defs>':'')+'<g'+flt+'>'+body+'</g></svg></div>';
  }

  /* ================= v2.87: CHỮ =================
     Kiểu chữ được kế thừa theo chuỗi: run -> lstStyle của hình -> (màu fontRef) -> placeholder
     của layout -> placeholder của master -> titleStyle/bodyStyle/otherStyle của master
     -> defaultTextStyle của presentation. Bản cũ chỉ lấy cỡ chữ, nên tiêu đề mất màu,
     nội dung mất gạch đầu dòng và thụt lề. */
  function spcOf(el){
    if(!el)return null;
    const pts=kid(el,'spcPts'),pct=kid(el,'spcPct');
    if(pts)return {pt:num(pts.getAttribute('val'),0)/100};
    if(pct)return {pct:num(pct.getAttribute('val'),0)/100000};
    return null;
  }
  const WD_MAP={'§':'■','ü':'✓','Ø':'➢','q':'❑','v':'❖','n':'■','l':'●','o':'○','à':'➔','è':'➔','Ü':'➤','ð':'⇨','ê':'➔','ä':'➤','Ö':'➧','w':'◆','u':'◆','p':'□','':'■','':'✓','':'➢','':'❖','':'●','':'•','':'○'};
  function themeFace(face){
    if(!face)return '';
    if(face[0]==='+'){
      const f=pxTheme&&pxTheme.fonts;if(!f)return '';
      return /^\+mj/.test(face)?f.mj||'':f.mn||'';
    }
    return face;
  }
  function fontCss(face){
    const f=pxTypeface(themeFace(face));
    if(!f)return '';
    return 'font-family:&quot;'+pxEsc(f)+'&quot;,Roboto,&quot;Liberation Sans&quot;,Arial,&quot;Noto Sans&quot;,sans-serif';
  }
  /* tc: {lst:[lstStyle...], fontRef, ovr:{col,b}, sn, scale, lnRed} */
  function txHtml(sp,tc){
    tc=tc||{};
    const tb=kid(sp,'txBody')||tag1(sp,'txBody');
    if(!tb)return '';
    const own=kid(tb,'lstStyle');
    const lst=[own].concat(tc.lst||[]);
    const scale=tc.scale||1,lnRed=tc.lnRed||0;
    let out='';
    const autoN={};
    const roman=n=>{const v=[[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']];let r='';for(const[a,b]of v)while(n>=a){r+=b;n-=a;}return r;};
    const numTxt=(t,n)=>{
      const base=/alphaLc/.test(t)?String.fromCharCode(96+((n-1)%26)+1):/alphaUc/.test(t)?String.fromCharCode(64+((n-1)%26)+1)
                :/romanLc/.test(t)?roman(n).toLowerCase():/romanUc/.test(t)?roman(n):String(n);
      return /ParenBoth/.test(t)?'('+base+')':/ParenR/.test(t)?base+')':/Period/.test(t)?base+'.':/Plain/.test(t)?base:base+'.';
    };
    for(const p of kids(tb,'p')){
      const pPr=kid(p,'pPr');
      const lvl=Math.max(0,Math.min(8,num(pPr&&pPr.getAttribute('lvl'),0)));
      const lv=lst.map(l=>l&&kid(l,'lvl'+(lvl+1)+'pPr'));
      const pch=[pPr].concat(lv).filter(Boolean);
      const pa=n=>{for(const e of pch){const v=e.getAttribute(n);if(v!=null)return v;}return null;};
      const pk=n=>{for(const e of pch){const v=kid(e,n);if(v)return v;}return null;};
      /* chuỗi thuộc tính chữ: phần tử XML hoặc đối tượng {col,b} chèn vào đúng thứ bậc */
      const base=[];
      if(pPr&&kid(pPr,'defRPr'))base.push(kid(pPr,'defRPr'));
      if(lv[0]&&kid(lv[0],'defRPr'))base.push(kid(lv[0],'defRPr'));
      if(tc.ovr)base.push(tc.ovr);
      if(tc.fontRef)base.push({col:tc.fontRef});
      lv.slice(1).forEach(e=>{if(e&&kid(e,'defRPr'))base.push(kid(e,'defRPr'));});
      const rp=(ch,n)=>{for(const e of ch){if(!e)continue;if(e.getAttribute){const v=e.getAttribute(n);if(v!=null)return v;}else if(n==='b'&&e.b!=null)return e.b?'1':'0';}return null;};
      const rcol=ch=>{for(const e of ch){if(!e)continue;
        if(!e.getAttribute){if(e.col)return e.col;continue;}
        const sf=kid(e,'solidFill');if(sf)return colorOf(sf);
        const gf=kid(e,'gradFill');if(gf){const g=tagAll(gf,'gs')[0];if(g)return colorOf(g);}
        if(kid(e,'noFill'))return 'transparent';}
        return null;};
      const rface=ch=>{for(const e of ch){if(e&&e.getAttribute){const l=kid(e,'latin')||kid(e,'ea')||kid(e,'cs');if(l&&l.getAttribute('typeface'))return l.getAttribute('typeface');}}return '';};
      const runs=[...p.children].filter(c=>c.localName==='r'||c.localName==='fld'||c.localName==='br');
      let inner='',firstSz=null,firstCol=null;
      const szOf=ch=>{const v=num(rp(ch,'sz'),NaN);return isFinite(v)&&v>0&&v<=400000?v/100:18;};
      for(const r of runs){
        const rPr=kid(r,'rPr');
        const ch=[rPr].concat(base);
        const sz=szOf(ch)*scale;
        if(r.localName==='br'){inner+='<br>';if(firstSz==null)firstSz=sz;continue;}
        const t=kid(r,'t');
        let txt=t?(t.textContent||''):'';
        if(r.localName==='fld'){
          const ft=r.getAttribute('type')||'';
          if(/slidenum/i.test(ft)&&tc.sn!=null)txt=String(tc.sn);
        }
        if(!txt)continue;
        const st=['font-size:'+f2(sz)+'pt'];
        if(firstSz==null)firstSz=sz;
        if(rp(ch,'b')==='1'||rp(ch,'b')==='true')st.push('font-weight:700');else st.push('font-weight:400');
        if(rp(ch,'i')==='1'||rp(ch,'i')==='true')st.push('font-style:italic');
        const u=rp(ch,'u'),sk=rp(ch,'strike');
        const hl=rPr&&kid(rPr,'hlinkClick');
        const dec=[];if((u&&u!=='none')||hl)dec.push('underline');if(sk&&sk!=='noStrike')dec.push('line-through');
        if(dec.length)st.push('text-decoration:'+dec.join(' '));
        let col=rcol(ch);
        if(hl&&!(rPr&&kid(rPr,'solidFill'))){const h=pxScheme('hlink');if(h)col='#'+h;}
        if(col)st.push('color:'+col);
        if(firstCol==null)firstCol=col;
        const face=fontCss(rface(ch));if(face)st.push(face);
        const spc=num(rp(ch,'spc'),0);if(spc)st.push('letter-spacing:'+f2(spc/100)+'pt');
        const cap=rp(ch,'cap');if(cap==='all')st.push('text-transform:uppercase');else if(cap==='small')st.push('font-variant:small-caps');
        const bl=num(rp(ch,'baseline'),0);
        if(bl){st[0]='font-size:'+f2(sz*0.7)+'pt';st.push('vertical-align:'+(bl>0?'super':'sub'));}
        const hi=rPr&&kid(rPr,'highlight');const hc=hi&&colorOf(hi);if(hc)st.push('background:'+hc);
        inner+='<span style="'+st.join(';')+'">'+pxEsc(txt).replace(/\t/g,'&emsp;').replace(/\v/g,'<br>')+'</span>';
      }
      const hasTxt=inner.replace(/<[^>]+>/g,'').length>0;
      if(!hasTxt){
        const ep=kid(p,'endParaRPr');
        firstSz=szOf([ep].concat(base))*scale;
        inner='&nbsp;';
      }
      const ps=['font-size:'+f2(firstSz||18)+'pt'];
      const algn=pa('algn');
      if(algn==='ctr')ps.push('text-align:center');
      else if(algn==='r')ps.push('text-align:right');
      else if(algn==='just'||algn==='dist')ps.push('text-align:justify');
      else ps.push('text-align:left');
      const marL=num(pa('marL'),0)/EMU,ind=num(pa('indent'),0)/EMU;
      if(marL)ps.push('padding-left:'+f2(marL)+'px');
      if(ind)ps.push('text-indent:'+f2(ind)+'px');
      const ls=spcOf(pk('lnSpc'));
      if(ls&&ls.pct)ps.push('line-height:'+(1.2*Math.max(0.3,ls.pct-lnRed)).toFixed(3));
      else if(ls&&ls.pt)ps.push('line-height:'+f2(ls.pt*scale)+'pt');
      else if(lnRed)ps.push('line-height:'+(1.2*(1-lnRed)).toFixed(3));
      const sb=spcOf(pk('spcBef')),sa=spcOf(pk('spcAft'));
      if(sb)ps.push('margin-top:'+(sb.pt!=null?f2(sb.pt*scale)+'pt':f2(sb.pct*1.2)+'em'));
      if(sa)ps.push('margin-bottom:'+(sa.pt!=null?f2(sa.pt*scale)+'pt':f2(sa.pct*1.2)+'em'));
      /* gạch đầu dòng: phần tử gần nhất trong chuỗi có khai bu* quyết định */
      let bullet='';
      let bu=null;
      for(const e of pch){for(const c of e.children){if(/^(buNone|buChar|buAutoNum|buBlip)$/.test(c.localName)){bu=c;break;}}if(bu)break;}
      if(hasTxt&&bu&&bu.localName!=='buNone'){
        let btxt='';
        if(bu.localName==='buChar'){
          btxt=bu.getAttribute('char')||'•';
          const bf=pk('buFont');const bff=bf&&bf.getAttribute('typeface')||'';
          if(/wingding|symbol|webding/i.test(bff)||WD_MAP[btxt]&&/[-]/.test(btxt))btxt=WD_MAP[btxt]||'•';
        }else if(bu.localName==='buAutoNum'){
          const t=bu.getAttribute('type')||'arabicPeriod';
          const start=num(bu.getAttribute('startAt'),1);
          autoN[lvl]=(autoN[lvl]==null?start:autoN[lvl]+1);
          btxt=numTxt(t,autoN[lvl]);
        }else btxt='•';
        const bc=pk('buClr'),bcol=bc?colorOf(bc):firstCol;
        const bs=pk('buSzPct'),bsz=pk('buSzPts');
        const bpt=bsz?num(bsz.getAttribute('val'),0)/100:(firstSz||18)*(bs?num(bs.getAttribute('val'),100000)/100000:1);
        const bw=ind<0?-ind:0;
        bullet='<span style="display:inline-block;text-indent:0;'+(bw?'width:'+f2(bw)+'px;':'margin-right:0.4em;')+
          'font-size:'+f2(bpt)+'pt;'+(bcol?'color:'+bcol+';':'')+'font-weight:400;font-style:normal">'+pxEsc(btxt)+'</span>';
      }
      if(!(bu&&bu.localName==='buAutoNum'))delete autoN[lvl];
      out+='<p style="'+ps.join(';')+'">'+bullet+inner+'</p>';
    }
    return out;
  }
  /* Thuộc tính khung chữ (bodyPr) — gộp slide > layout > master */
  function bodyOf(nd,inh){
    const bp=kid(kid(nd,'txBody'),'bodyPr');
    const g=(a,d)=>{const v=bp&&bp.getAttribute(a);if(v!=null)return v;for(const e of (inh||[])){const w=e&&e.getAttribute(a);if(w!=null)return w;}return d;};
    const emu=v=>num(v,0)/EMU;
    const bps=[bp].concat(inh||[]).filter(Boolean);
    let na=null,sp=false;
    for(const e of bps){const a=kid(e,'normAutofit'),s=kid(e,'spAutoFit'),n=kid(e,'noAutofit');if(a||s||n){na=a;sp=!!s;break;}}
    return {anchor:g('anchor','t'),wrap:g('wrap','square'),vert:g('vert','horz'),
            l:emu(g('lIns',91440)),r:emu(g('rIns',91440)),t:emu(g('tIns',45720)),b:emu(g('bIns',45720)),
            scale:na?num(na.getAttribute('fontScale'),100000)/100000:1,
            lnRed:na?num(na.getAttribute('lnSpcReduction'),0)/100000:0,autofit:!!na,spAuto:sp};
  }

  /* ================= v2.87: BẢNG =================
     Bề rộng cột (gridCol), chiều cao hàng, màu ô, viền từng cạnh, lề ô, căn dọc,
     gộp ô, và kiểu bảng (tableStyleId) — kể cả kiểu dựng sẵn "Medium Style 2". */
  let pxTblStyles={};
  function bdrOf(ln){
    if(!ln)return undefined;
    if(kid(ln,'noFill'))return null;
    const sf=kid(ln,'solidFill');
    const col=sf?colorOf(sf):null;
    if(!col)return undefined;
    const w=Math.max(0.5,num(ln.getAttribute('w'),12700)/EMU);
    const d=kid(ln,'prstDash'),dv=d&&d.getAttribute('val')||'solid';
    return {w,col,st:/dot/i.test(dv)&&!/dash/i.test(dv)?'dotted':dv!=='solid'?'dashed':'solid'};
  }
  function parseTblStyle(ts){
    const o={};
    for(const part of ts.children){
      const nm=part.localName,P={};
      const tx=kid(part,'tcTxStyle');
      if(tx){if(tx.getAttribute('b')==='on')P.b=true;if(tx.getAttribute('b')==='off')P.b=false;
        const c=clrChild(tx);if(c)P.col=cssOf(pxClrA(c));
        else{const fr=kid(tx,'fontRef');if(fr&&clrChild(fr))P.col=cssOf(pxClrA(clrChild(fr)));}}
      const tcs=kid(part,'tcStyle');
      if(tcs){
        const fl=kid(tcs,'fill');const fn=fl&&fillNode(fl);
        if(fn){if(fn.localName==='solidFill')P.fill=colorOf(fn);else if(fn.localName==='noFill')P.fill=null;}
        const bd=kid(tcs,'tcBdr');
        if(bd){P.bdr={};for(const e of bd.children){const ln=kid(e,'ln');const b=ln?bdrOf(ln):undefined;if(b!==undefined)P.bdr[e.localName]=b;}}
      }
      o[nm]=P;
    }
    return o;
  }
  const PX_MS2={'{5C22544A-7EE6-4342-B048-85BDC9FD1C3A}':'accent1','{21E4AEA4-8DFA-4A89-87EB-49C32662AFE8}':'accent2','{F5AB1C69-6EDB-4FF4-983F-18BD219EF322}':'accent3','{00A15C55-8517-42AA-B614-E9B94910E393}':'accent4','{7DF18680-E054-41AD-8BC1-D1AEF772440D}':'accent5','{93296810-A885-4BE3-A3E7-6D5BEEA58F35}':'accent6','{073A0DAA-6AF3-43AB-8588-CEC1D06C72B9}':'dk1'};
  function builtinTblStyle(id){
    if(id==='{2D5ABB26-0587-4C30-8999-92F81FD0307C}')return {};
    const black={w:1,col:'#000000',st:'solid'};
    if(id==='{5940675A-B579-460E-94D1-54222C63F5DA}')return {wholeTbl:{bdr:{left:black,right:black,top:black,bottom:black,insideH:black,insideV:black}}};
    const ac=PX_MS2[id]||'accent1';
    const hx=pxScheme(ac)||'4472C4';
    const tint=v=>{const r=pxMods(hx,{children:[{localName:'tint',getAttribute:()=>String(v)}]});return '#'+r.hex;};
    const lt='#'+(pxScheme('lt1')||'FFFFFF'),dk='#'+(pxScheme('dk1')||'000000');
    const wb={w:1.33,col:lt,st:'solid'};
    return {wholeTbl:{fill:tint(20000),col:dk,bdr:{left:wb,right:wb,top:wb,bottom:wb,insideH:wb,insideV:wb}},
      band1H:{fill:tint(40000)},band1V:{fill:tint(40000)},
      firstRow:{fill:'#'+hx,col:lt,b:true,bdr:{bottom:{w:4,col:lt,st:'solid'}}},
      lastRow:{fill:'#'+hx,col:lt,b:true,bdr:{top:{w:4,col:lt,st:'solid'}}},
      firstCol:{fill:'#'+hx,col:lt,b:true},lastCol:{fill:'#'+hx,col:lt,b:true}};
  }
  function tblHtml(gf,tc){
    const tbl=tag1(gf,'tbl');
    if(!tbl)return null;
    const pr=kid(tbl,'tblPr');
    const flag=n=>pr&&(pr.getAttribute(n)==='1'||pr.getAttribute(n)==='true');
    const sid=pr&&kid(pr,'tableStyleId');
    const sidv=sid?(sid.textContent||'').trim():'';
    const TS=sidv?(pxTblStyles[sidv]||builtinTblStyle(sidv)):{};
    const tblFillN=pr&&fillNode(pr);
    const tblFill=tblFillN&&tblFillN.localName==='solidFill'?colorOf(tblFillN):null;
    const cols=kids(kid(tbl,'tblGrid'),'gridCol').map(g=>num(g.getAttribute('w'),0)/EMU);
    const rows=kids(tbl,'tr');
    const nR=rows.length,nC=cols.length||Math.max(1,...rows.map(r=>kids(r,'tc').length));
    let html='<table style="table-layout:fixed;border-collapse:collapse;width:'+(cols.length?f2(cols.reduce((a,b)=>a+b,0))+'px':'100%')+';height:auto">';
    if(cols.length)html+='<colgroup>'+cols.map(w=>'<col style="width:'+f2(w)+'px">').join('')+'</colgroup>';
    const css=b=>b?f2(b.w)+'px '+b.st+' '+b.col:'none';
    rows.forEach((tr,ri)=>{
      html+='<tr style="height:'+f2(num(tr.getAttribute('h'),0)/EMU)+'px">';
      let ci=0;
      kids(tr,'tc').forEach(tcEl=>{
        const myC=ci;ci++;
        if(tcEl.getAttribute('hMerge')==='1'||tcEl.getAttribute('vMerge')==='1')return;
        const span=Math.max(1,Math.min(1000,num(tcEl.getAttribute('gridSpan'),1)|0));
        const rspan=Math.max(1,Math.min(1000,num(tcEl.getAttribute('rowSpan'),1)|0));
        /* các phần của kiểu bảng áp theo thứ bậc thấp -> cao */
        const parts=['wholeTbl'];
        const hdr=flag('firstRow')?1:0;
        if(flag('bandRow')&&!(hdr&&ri===0)&&!(flag('lastRow')&&ri===nR-1))parts.push(((ri-hdr)%2===0)?'band1H':'band2H');
        if(flag('bandCol'))parts.push((((myC-(flag('firstCol')?1:0))%2)===0)?'band1V':'band2V');
        if(flag('lastCol')&&myC+span-1===nC-1)parts.push('lastCol');
        if(flag('firstCol')&&myC===0)parts.push('firstCol');
        if(flag('lastRow')&&ri+rspan-1===nR-1)parts.push('lastRow');
        if(hdr&&ri===0)parts.push('firstRow');
        let fill=tblFill,col=null,b=null;const bd={};
        const lastR=ri+rspan-1===nR-1,lastC=myC+span-1===nC-1;
        for(const k of parts){const P=TS[k];if(!P)continue;
          if(P.fill!==undefined)fill=P.fill;if(P.col)col=P.col;if(P.b!=null)b=P.b;
          if(P.bdr){
            const B=P.bdr,set=(side,v)=>{if(v!==undefined)bd[side]=v;};
            set('l',myC===0?B.left:B.insideV);set('r',lastC?B.right:B.insideV);
            set('t',ri===0?B.top:B.insideH);set('b',lastR?B.bottom:B.insideH);
            if(k!=='wholeTbl'){set('l',B.left);set('r',B.right);set('t',B.top);set('b',B.bottom);}
          }}
        const tcPr=kid(tcEl,'tcPr');
        if(tcPr){
          const fn=fillNode(tcPr);
          if(fn){if(fn.localName==='noFill')fill=null;else if(fn.localName==='solidFill')fill=colorOf(fn);
            else if(fn.localName==='gradFill'){const g=tagAll(fn,'gs')[0];if(g)fill=colorOf(g);}}
          [['l','lnL'],['r','lnR'],['t','lnT'],['b','lnB']].forEach(([s,n])=>{const v=bdrOf(kid(tcPr,n));if(v!==undefined)bd[s]=v;});
        }
        const mar=(n,d)=>num(tcPr&&tcPr.getAttribute(n),d)/EMU;
        const an=tcPr&&tcPr.getAttribute('anchor');
        const st=['padding:'+f2(mar('marT',45720))+'px '+f2(mar('marR',91440))+'px '+f2(mar('marB',45720))+'px '+f2(mar('marL',91440))+'px',
          'vertical-align:'+(an==='ctr'?'middle':an==='b'?'bottom':'top'),
          'background:'+(fill||'transparent'),
          'border-left:'+css(bd.l),'border-right:'+css(bd.r),'border-top:'+css(bd.t),'border-bottom:'+css(bd.b),'overflow:hidden'];
        const ovr=(col||b!=null)?{col,b}:null;
        html+='<td'+(span>1?' colspan="'+span+'"':'')+(rspan>1?' rowspan="'+rspan+'"':'')+' style="'+st.join(';')+'">'+
          (txHtml(tcEl,Object.assign({},tc,{ovr}))||'')+'</td>';
      });
      html+='</tr>';
    });
    return html+'</table>';
  }

  /* ================= v2.87: BIỂU ĐỒ (cột/thanh, đường, vùng, tròn/vành khuyên) ================= */
  function chartSvg(cdoc,W,H){
    const root=cdoc.documentElement;
    const chart=tag1(root,'chart');if(!chart)return '';
    const plot=kid(chart,'plotArea');if(!plot)return '';
    const kinds=/^(barChart|bar3DChart|lineChart|line3DChart|pieChart|pie3DChart|doughnutChart|areaChart|area3DChart|scatterChart|radarChart)$/;
    const groups=[...plot.children].filter(c=>kinds.test(c.localName));
    if(!groups.length)return '';
    const txt=el=>el?tagAll(el,'t').map(t=>t.textContent).join('')||(tag1(el,'v')?tag1(el,'v').textContent:''):'';
    const cache=el=>{if(!el)return [];const c=tag1(el,'strCache')||tag1(el,'numCache')||tag1(el,'strLit')||tag1(el,'numLit');if(!c)return [];
      const pc=kid(c,'ptCount'),cnt=pc?num(pc.getAttribute('val'),0):0;const a=new Array(cnt).fill(null);
      kids(c,'pt').forEach(p=>{const i=num(p.getAttribute('idx'),0);const v=kid(p,'v');a[i]=v?v.textContent:null;});return a;};
    const fmtC=(()=>{const f=tag1(plot,'numFmt');return f?f.getAttribute('formatCode')||'':'';})();
    const fmt=v=>{if(v==null||!isFinite(v))return '';if(/%/.test(fmtC))return (v*100).toFixed(/0\.0/.test(fmtC)?1:0)+'%';
      const r=Math.abs(v)>=100?Math.round(v):Math.round(v*100)/100;return String(r).replace('.',',');};
    const accent=i=>'#'+(pxScheme('accent'+(i%6+1))||'4472C4');
    const tp=kid(root,'txPr'),dr=tp&&tagAll(tp,'defRPr').find(e=>e.getAttribute('sz'));
    const fs=Math.max(7,Math.min(40,(dr?num(dr.getAttribute('sz'),1000)/100:10)*4/3));
    let title='';const tEl=kid(chart,'title');
    const atd=kid(chart,'autoTitleDeleted');
    if(tEl)title=txt(kid(tEl,'tx'))||'';
    const g0=groups[0],kind=g0.localName;
    const sers=[];
    groups.forEach(g=>kids(g,'ser').forEach(s=>{
      const sp=kid(s,'spPr');const fn=sp&&fillNode(sp);
      let col=fn&&fn.localName==='solidFill'?colorOf(fn):null;
      const ln=sp&&kid(sp,'ln');if(!col&&ln&&kid(ln,'solidFill'))col=colorOf(kid(ln,'solidFill'));
      const vals=cache(kid(s,'val')||kid(s,'yVal')).map(v=>v==null?null:Number(v));
      const cats=cache(kid(s,'cat')||kid(s,'xVal'));
      const dpt={};kids(s,'dPt').forEach(d=>{const i=num(kid(d,'idx')&&kid(d,'idx').getAttribute('val'),-1);const f=kid(d,'spPr')&&fillNode(kid(d,'spPr'));if(f&&f.localName==='solidFill')dpt[i]=colorOf(f);});
      const dl=kid(s,'dLbls')||kid(g,'dLbls');
      const showV=!!(dl&&kid(dl,'showVal')&&kid(dl,'showVal').getAttribute('val')!=='0');
      const showP=!!(dl&&kid(dl,'showPercent')&&kid(dl,'showPercent').getAttribute('val')!=='0');
      sers.push({name:txt(kid(s,'tx')),col:col||accent(sers.length),vals,cats,dpt,showV,showP,kind:g.localName,g});
    }));
    if(!sers.length)return '';
    if(!title&&!(atd&&atd.getAttribute('val')!=='0')&&sers.length===1&&(tEl||atd))title=sers[0].name;
    const leg=kid(chart,'legend');
    const legPos=leg&&kid(leg,'legendPos')?kid(leg,'legendPos').getAttribute('val'):'r';
    let s='';
    const pad=8;let top=pad,bottom=H-pad,left=pad,right=W-pad;
    if(title){s+='<text x="'+f2(W/2)+'" y="'+f2(top+fs*1.1)+'" text-anchor="middle" font-size="'+f2(fs*1.2)+'" font-weight="700" fill="#404040">'+pxEsc(title)+'</text>';top+=fs*1.8;}
    const isPie=/pie|doughnut/i.test(kind);
    const cats=(sers[0].cats.length?sers[0].cats:sers[0].vals.map((_,i)=>String(i+1)));
    const legItems=isPie?cats.map((c,i)=>({n:c,c:sers[0].dpt[i]||accent(i)})):sers.map(x=>({n:x.name,c:x.col}));
    if(leg&&legItems.length){
      if(legPos==='r'||legPos==='l'){
        const lw=Math.min(W*0.35,Math.max(...legItems.map(i=>String(i.n||'').length))*fs*0.6+fs*1.6);
        const x0=legPos==='r'?right-lw:left;
        legItems.forEach((it,i)=>{const y=top+(bottom-top)/2-(legItems.length*fs*1.4)/2+i*fs*1.4;
          s+='<rect x="'+f2(x0)+'" y="'+f2(y)+'" width="'+f2(fs*0.8)+'" height="'+f2(fs*0.8)+'" fill="'+it.c+'"/><text x="'+f2(x0+fs*1.1)+'" y="'+f2(y+fs*0.75)+'" font-size="'+f2(fs)+'" fill="#404040">'+pxEsc(it.n||'')+'</text>';});
        if(legPos==='r')right-=lw+pad;else left+=lw+pad;
      }else{
        const y=legPos==='t'?top+fs:bottom-fs*0.3;let x=0;const items=legItems.map(it=>{const w=fs*1.3+String(it.n||'').length*fs*0.58+fs;const o={it,x,w};x+=w;return o;});
        const x0=Math.max(left,(W-x)/2);
        items.forEach(o=>{s+='<rect x="'+f2(x0+o.x)+'" y="'+f2(y-fs*0.75)+'" width="'+f2(fs*0.8)+'" height="'+f2(fs*0.8)+'" fill="'+o.it.c+'"/><text x="'+f2(x0+o.x+fs*1.1)+'" y="'+f2(y)+'" font-size="'+f2(fs)+'" fill="#404040">'+pxEsc(o.it.n||'')+'</text>';});
        if(legPos==='t')top+=fs*1.8;else bottom-=fs*1.8;
      }
    }
    if(isPie){
      const S=sers[0],vals=S.vals.map(v=>Math.max(0,v||0)),tot=vals.reduce((a,b)=>a+b,0)||1;
      const cx=(left+right)/2,cy=(top+bottom)/2,R=Math.max(10,Math.min(right-left,bottom-top)/2-4);
      const hole=/doughnut/.test(kind)?R*Math.max(0.1,Math.min(0.9,num(tag1(S.g,'holeSize')&&tag1(S.g,'holeSize').getAttribute('val'),50)/100)):0;
      const fa=tag1(S.g,'firstSliceAng');let a=(fa?num(fa.getAttribute('val'),0):0)-90;
      vals.forEach((v,i)=>{const sw=v/tot*360;if(sw<=0)return;
        const col=S.dpt[i]||accent(i);
        const [x1,y1]=arcPt(cx,cy,R,R,a),[x2,y2]=arcPt(cx,cy,R,R,a+Math.min(sw,359.99));
        let d='M'+f2(cx)+','+f2(cy)+' L'+f2(x1)+','+f2(y1)+' A'+f2(R)+','+f2(R)+' 0 '+(sw>180?1:0)+',1 '+f2(x2)+','+f2(y2)+' Z';
        if(hole){const [x3,y3]=arcPt(cx,cy,hole,hole,a+Math.min(sw,359.99)),[x4,y4]=arcPt(cx,cy,hole,hole,a);
          d='M'+f2(x1)+','+f2(y1)+' A'+f2(R)+','+f2(R)+' 0 '+(sw>180?1:0)+',1 '+f2(x2)+','+f2(y2)+' L'+f2(x3)+','+f2(y3)+' A'+f2(hole)+','+f2(hole)+' 0 '+(sw>180?1:0)+',0 '+f2(x4)+','+f2(y4)+' Z';}
        s+='<path d="'+d+'" fill="'+col+'" stroke="#fff" stroke-width="1"/>';
        if(S.showV||S.showP){const [lx,ly]=arcPt(cx,cy,(R+hole)/2||R*0.6,(R+hole)/2||R*0.6,a+sw/2);
          s+='<text x="'+f2(lx)+'" y="'+f2(ly+fs*0.35)+'" text-anchor="middle" font-size="'+f2(fs)+'" fill="#fff" font-weight="700">'+pxEsc(S.showP?Math.round(v/tot*100)+'%':fmt(v))+'</text>';}
        a+=sw;});
      return '<svg class="opGeo" viewBox="0 0 '+f2(W)+' '+f2(H)+'" preserveAspectRatio="none" font-family="Roboto,Arial,sans-serif">'+s+'</svg>';
    }
    const bdEl=tag1(g0,'barDir');const horiz=/bar/i.test(kind)&&bdEl&&bdEl.getAttribute('val')==='bar';
    const grpEl=tag1(g0,'grouping');const grouping=grpEl?grpEl.getAttribute('val'):'clustered';
    const stacked=/stacked/i.test(grouping),pct=/percent/i.test(grouping);
    const n=Math.max(...sers.map(x=>x.vals.length),cats.length,1);
    let mn=0,mx=0;
    for(let i=0;i<n;i++){
      if(stacked){let p=0,q=0;sers.forEach(x=>{const v=x.vals[i]||0;if(v>=0)p+=v;else q+=v;});mx=Math.max(mx,p);mn=Math.min(mn,q);}
      else sers.forEach(x=>{const v=x.vals[i];if(v!=null&&isFinite(v)){mx=Math.max(mx,v);mn=Math.min(mn,v);}});
    }
    if(pct){mn=0;mx=1;}
    if(mx===mn)mx=mn+1;
    const rough=(mx-mn)/5,mag=Math.pow(10,Math.floor(Math.log10(rough))),st=[1,2,2.5,5,10].map(k=>k*mag).find(k=>k>=rough)||rough;
    const vmin=Math.floor(mn/st)*st,vmax=Math.ceil(mx/st)*st;
    const labW=Math.max(...[vmin,vmax].map(v=>fmt(pct?v:v).length))*fs*0.6+6;
    const catW=horiz?Math.min(W*0.3,Math.max(...cats.map(c=>String(c||'').length))*fs*0.58+8):0;
    left+=horiz?catW:labW;bottom-=fs*1.6;
    const pw=Math.max(10,right-left),ph=Math.max(10,bottom-top);
    const V=v=>horiz?left+(v-vmin)/(vmax-vmin)*pw:bottom-(v-vmin)/(vmax-vmin)*ph;
    for(let v=vmin;v<=vmax+st/2;v+=st){
      const p=V(v);
      s+=horiz?'<line x1="'+f2(p)+'" y1="'+f2(top)+'" x2="'+f2(p)+'" y2="'+f2(bottom)+'" stroke="#d9d9d9" stroke-width="0.8"/><text x="'+f2(p)+'" y="'+f2(bottom+fs*1.2)+'" text-anchor="middle" font-size="'+f2(fs)+'" fill="#595959">'+pxEsc(pct?Math.round(v*100)+'%':fmt(v))+'</text>'
        :'<line x1="'+f2(left)+'" y1="'+f2(p)+'" x2="'+f2(right)+'" y2="'+f2(p)+'" stroke="#d9d9d9" stroke-width="0.8"/><text x="'+f2(left-4)+'" y="'+f2(p+fs*0.35)+'" text-anchor="end" font-size="'+f2(fs)+'" fill="#595959">'+pxEsc(pct?Math.round(v*100)+'%':fmt(v))+'</text>';
    }
    const band=(horiz?ph:pw)/n;
    cats.forEach((c,i)=>{const m=(horiz?top:left)+band*(i+0.5);
      s+=horiz?'<text x="'+f2(left-4)+'" y="'+f2(m+fs*0.35)+'" text-anchor="end" font-size="'+f2(fs)+'" fill="#595959">'+pxEsc(c||'')+'</text>'
        :'<text x="'+f2(m)+'" y="'+f2(bottom+fs*1.2)+'" text-anchor="middle" font-size="'+f2(fs)+'" fill="#595959">'+pxEsc(c||'')+'</text>';});
    const barS=sers.filter(x=>/bar/i.test(x.kind)),lineS=sers.filter(x=>/line|scatter|radar/i.test(x.kind)),areaS=sers.filter(x=>/area/i.test(x.kind));
    const gw=tag1(g0,'gapWidth');const gap=gw?num(gw.getAttribute('val'),150)/100:1.5;
    const z=V(Math.max(vmin,Math.min(vmax,0)));
    areaS.forEach(x=>{const pts=x.vals.map((v,i)=>{const m=(horiz?top:left)+band*(i+0.5);return horiz?[V(v||0),m]:[m,V(v||0)];});
      if(!pts.length)return;const zz=horiz?'':'';void zz;
      s+='<path d="M'+f2(pts[0][0])+','+f2(z)+' L'+pts.map(p=>f2(p[0])+','+f2(p[1])).join(' L')+' L'+f2(pts[pts.length-1][0])+','+f2(z)+' Z" fill="'+x.col+'" fill-opacity="0.85"/>';});
    if(barS.length){
      const inner=band/(1+gap);const bw=stacked?inner:inner/barS.length;
      const tots=[];for(let i=0;i<n;i++)tots[i]=barS.reduce((a,x)=>a+Math.abs(x.vals[i]||0),0)||1;
      const accP=[],accN=[];
      barS.forEach((x,si)=>{x.vals.forEach((v0,i)=>{if(v0==null)return;let v=pct?v0/tots[i]:v0;
        let a0=0;if(stacked){if(v>=0){a0=accP[i]||0;accP[i]=a0+v;}else{a0=accN[i]||0;accN[i]=a0+v;}}
        const p0=V(a0),p1=V(a0+v);
        const o=(horiz?top:left)+band*i+(band-inner)/2+(stacked?0:bw*si);
        const col=x.dpt[i]||x.col;
        if(horiz)s+='<rect x="'+f2(Math.min(p0,p1))+'" y="'+f2(o)+'" width="'+f2(Math.abs(p1-p0))+'" height="'+f2(bw)+'" fill="'+col+'"/>';
        else s+='<rect x="'+f2(o)+'" y="'+f2(Math.min(p0,p1))+'" width="'+f2(bw)+'" height="'+f2(Math.abs(p1-p0))+'" fill="'+col+'"/>';
        if(x.showV){const lbl=pxEsc(pct?Math.round(v*100)+'%':fmt(v0));
          s+=horiz?'<text x="'+f2(Math.max(p0,p1)+3)+'" y="'+f2(o+bw/2+fs*0.35)+'" font-size="'+f2(fs)+'" fill="#404040">'+lbl+'</text>'
            :'<text x="'+f2(o+bw/2)+'" y="'+f2(Math.min(p0,p1)-3)+'" text-anchor="middle" font-size="'+f2(fs)+'" fill="#404040">'+lbl+'</text>';}
      });});
    }
    lineS.forEach(x=>{const pts=x.vals.map((v,i)=>v==null?null:[(left+band*(i+0.5)),V(v)]).filter(Boolean);
      if(!pts.length)return;
      s+='<polyline points="'+pts.map(p=>f2(p[0])+','+f2(p[1])).join(' ')+'" fill="none" stroke="'+x.col+'" stroke-width="2.2" stroke-linejoin="round"/>';
      pts.forEach((p,i)=>{s+='<circle cx="'+f2(p[0])+'" cy="'+f2(p[1])+'" r="3" fill="'+x.col+'"/>';
        if(x.showV)s+='<text x="'+f2(p[0])+'" y="'+f2(p[1]-6)+'" text-anchor="middle" font-size="'+f2(fs)+'" fill="#404040">'+pxEsc(fmt(x.vals.filter(v=>v!=null)[i]))+'</text>';});});
    s+=horiz?'<line x1="'+f2(z)+'" y1="'+f2(top)+'" x2="'+f2(z)+'" y2="'+f2(bottom)+'" stroke="#8c8c8c"/>':'<line x1="'+f2(left)+'" y1="'+f2(z)+'" x2="'+f2(right)+'" y2="'+f2(z)+'" stroke="#8c8c8c"/>';
    return '<svg class="opGeo" viewBox="0 0 '+f2(W)+' '+f2(H)+'" preserveAspectRatio="none" font-family="Roboto,Arial,sans-serif">'+s+'</svg>';
  }
  /* Mammoth dựng bảng nhưng BỎ bề rộng cột, nên mọi cột chia đều -> nhìn lệch so
     với bản gốc. Đọc w:tblGrid trong word/document.xml rồi gắn <colgroup> theo
     đúng thứ tự bảng để lấy lại tỉ lệ cột. */
  async function applyDocxColWidths(buf,root){
    try{
      const zip=await JSZip.loadAsync(buf);
      const f=zip.file('word/document.xml');
      if(!f)return;
      const xml=await f.async('string');
      const doc=new DOMParser().parseFromString(xml,'application/xml');
      const tbls=[...doc.getElementsByTagName('*')].filter(n=>n.localName==='tbl');
      const wAttr=n=>+(n.getAttribute('w:w')||n.getAttribute('w')||0);
      const grids=tbls.map(t=>{
        const g=[...t.getElementsByTagName('*')].find(n=>n.localName==='tblGrid');
        let cols=g?[...g.getElementsByTagName('*')].filter(n=>n.localName==='gridCol')
          .map(wAttr).filter(x=>x>0):[];
        /* Lưới chia đều thường là do bề rộng thật nằm ở từng ô (tcW) — lấy từ hàng đầu. */
        const uniform=cols.length>1&&cols.every(x=>x===cols[0]);
        if(!cols.length||uniform){
          const tr=[...t.getElementsByTagName('*')].find(n=>n.localName==='tr');
          if(tr){
            const tcs=[...tr.children].filter(n=>n.localName==='tc');
            const w=tcs.map(tc=>{
              const pr=[...tc.children].find(n=>n.localName==='tcPr');
              const tcW=pr&&[...pr.children].find(n=>n.localName==='tcW');
              return tcW?wAttr(tcW):0;
            });
            if(w.length&&w.every(x=>x>0)&&!w.every(x=>x===w[0]))cols=w;
          }
        }
        return cols.length?cols:null;
      });
      const tables=root.querySelectorAll('table');
      tables.forEach((tb,i)=>{
        const rows=[...tb.rows];
        const maxTd=Math.max(0,...rows.map(r=>[...r.cells].reduce((a,c)=>a+(+c.getAttribute('colspan')||1),0)));
        if(maxTd<1)return;
        /* độ rộng gốc của Word chỉ là GỢI Ý (35%); phần còn lại chia theo lượng chữ thật của cột */
        const wt=Array(maxTd).fill(6);
        rows.forEach(r=>{let k=0;[...r.cells].forEach(c=>{
          const sp=+c.getAttribute('colspan')||1;
          if(sp===1){
            const t=(c.textContent||'').replace(/\s+/g,' ').trim();
            const longest=t?Math.max(...t.split(' ').map(x=>x.length)):0;
            wt[k]=Math.max(wt[k],Math.min(t.length,60),Math.min(longest+2,24));
          }
          k+=sp;
        });});
        const wsum=wt.reduce((a,b)=>a+b,0)||1;
        const og=grids[i];
        const osum=og&&og.length===maxTd?og.reduce((a,b)=>a+b,0):0;
        const cg=document.createElement('colgroup');
        for(let k=0;k<maxTd;k++){
          const share=osum?0.35*og[k]/osum+0.65*wt[k]/wsum:wt[k]/wsum;
          const c=document.createElement('col');
          c.style.width=(share*100).toFixed(3)+'%';
          cg.appendChild(c);
        }
        tb.insertBefore(cg,tb.firstChild);
        tb.style.minWidth=(maxTd*9)+'ch';
      });
    }catch(e){console.warn('Bề rộng cột Word:',e);}
  }

  /* ---------- v2.85: xem bảng Word dạng thẻ ---------- */
  function owSyncCards(){
    const d=$('ovDoc'),b=$('ovCards');if(!b)return;
    let ok=false;
    if(d.classList.contains('ow')){
      d.querySelectorAll('table').forEach(tb=>{
        const rows=[...tb.rows];if(rows.length<2)return;
        const heads=[...rows[0].cells].map(c=>(c.textContent||'').replace(/\s+/g,' ').trim().slice(0,40));
        if(heads.length<3)return;
        tb.classList.add('owCardT');ok=true;
        rows.slice(1).forEach(r=>[...r.cells].forEach((c,k)=>c.setAttribute('data-label',heads[k]||'')));
      });
    }
    b.style.display=ok?'':'none';b.classList.remove('primary');
    b.title=b.ariaLabel=T('Xem dạng thẻ');
  }
  function ofCardsOff(){const d=$('ovDoc');if(d)d.classList.remove('cards');const b=$('ovCards');if(b){b.classList.remove('primary');b.title=T('Xem dạng thẻ');}}
  $('ovCards').onclick=()=>{
    if(ofEditing){showNotice(T('Tắt chế độ sửa để xem dạng thẻ.'),2600);return;}
    const d=$('ovDoc'),on=!d.classList.contains('cards');
    d.classList.toggle('cards',on);
    $('ovCards').classList.toggle('primary',on);
    $('ovCards').title=on?T('Xem dạng bảng'):T('Xem dạng thẻ');
    $('ovBody').scrollTop=0;
  };

  let opBlobUrls=[];
  function opFreeBlobs(){try{opBlobUrls.forEach(u=>URL.revokeObjectURL(u));}catch(_){}opBlobUrls=[];}
  function xfrmIn(pr){
    const xf=kid(pr,'xfrm');
    if(!xf)return null;
    const off=kid(xf,'off'),ext=kid(xf,'ext');
    if(!off||!ext)return null;
    return {x:num(off.getAttribute('x'),0)/EMU,y:num(off.getAttribute('y'),0)/EMU,
            w:num(ext.getAttribute('cx'),0)/EMU,h:num(ext.getAttribute('cy'),0)/EMU,
            rot:num(xf.getAttribute('rot'),0)/60000,
            fh:xf.getAttribute('flipH')==='1',fv:xf.getAttribute('flipV')==='1'};
  }
  function xfrmOf(sp){return xfrmIn(kid(sp,'spPr')||kid(sp,'grpSpPr')||sp);}
  function grpTransform(g){
    const pr=kid(g,'grpSpPr');
    const xf=kid(pr,'xfrm');
    if(!xf)return null;
    const off=kid(xf,'off'),ext=kid(xf,'ext'),cOff=kid(xf,'chOff'),cExt=kid(xf,'chExt');
    if(!off||!ext||!cOff||!cExt)return null;
    const cw=num(cExt.getAttribute('cx'),0)||1,ch=num(cExt.getAttribute('cy'),0)||1;
    return {ox:num(off.getAttribute('x'),0)/EMU,oy:num(off.getAttribute('y'),0)/EMU,
            sx:num(ext.getAttribute('cx'),0)/cw||1,sy:num(ext.getAttribute('cy'),0)/ch||1,
            cx:num(cOff.getAttribute('x'),0)/EMU,cy:num(cOff.getAttribute('y'),0)/EMU,
            rot:num(xf.getAttribute('rot'),0)/60000};
  }
  function applyT(box,t){
    if(!t)return box;
    return {x:t.ox+(box.x-t.cx)*t.sx,y:t.oy+(box.y-t.cy)*t.sy,
            w:box.w*t.sx,h:box.h*t.sy,
            rot:(box.rot||0)+(t.rot||0),fh:box.fh,fv:box.fv};
  }
  function phOf(sp){
    const nv=sp&&sp.firstElementChild;
    const nvPr=nv&&kid(nv,'nvPr');
    const ph=nvPr&&kid(nvPr,'ph');
    if(!ph)return null;
    return {type:ph.getAttribute('type')||'obj',idx:ph.getAttribute('idx')};
  }
  function isHidden(nd){const nv=nd.firstElementChild;const c=nv&&kid(nv,'cNvPr');return !!(c&&(c.getAttribute('hidden')==='1'||c.getAttribute('hidden')==='true'));}
  const phMasterType=t=>t==='ctrTitle'?'title':(t==='subTitle'||t==='obj'||t==='body'||!t||t==='tbl'||t==='chart'||t==='pic'||t==='clipArt'||t==='dgm'||t==='media')?'body':t;

  async function pptxRender(buf,zipIn){
    opFreeBlobs();
    const zip=zipIn||await JSZip.loadAsync(buf);
    const rd=async p=>{const f=p&&zip.file(p);return f?await f.async('string'):null;};
    const rdXml=async p=>{const s=await rd(p);return s?xmlOf(s):null;};
    const pres=await rdXml('ppt/presentation.xml');
    if(!pres)throw new Error('Không đọc được ppt/presentation.xml.');
    const sz=tag1(pres.documentElement,'sldSz');
    const SW=sz?num(sz.getAttribute('cx'),9144000)/EMU:960,SH=sz?num(sz.getAttribute('cy'),5143500)/EMU:540;
    const presRels=relMap(await rdXml('ppt/_rels/presentation.xml.rels'));
    const defTx=kid(pres.documentElement,'defaultTextStyle');
    /* ---- ảnh: Blob URL, có bộ nhớ đệm ---- */
    const imgCache={};
    async function img(zpath){
      if(!zpath)return null;
      if(imgCache[zpath]!==undefined)return imgCache[zpath];
      const f=zip.file(zpath);
      if(!f)return imgCache[zpath]=null;
      const ext=(zpath.split('.').pop()||'png').toLowerCase();
      if(/^(emf|wmf)$/.test(ext))return imgCache[zpath]=null;        // trình duyệt không vẽ được EMF/WMF
      const mime=ext==='jpg'||ext==='jpeg'?'image/jpeg':ext==='gif'?'image/gif':ext==='svg'?'image/svg+xml':
                 ext==='bmp'?'image/bmp':ext==='webp'?'image/webp':ext==='tif'||ext==='tiff'?'image/tiff':'image/png';
      try{
        const blob=await f.async('blob');
        const u=URL.createObjectURL(new Blob([blob],{type:mime}));
        opBlobUrls.push(u);
        return imgCache[zpath]=u;
      }catch(_){
        return imgCache[zpath]='data:'+mime+';base64,'+(await f.async('base64'));
      }
    }
    /* ---- theme theo từng master ---- */
    const themeCache={};
    async function loadTheme(thPath,map){
      const key=thPath+'|'+JSON.stringify(map);
      if(themeCache[key])return themeCache[key];
      const th={clr:{},map,ln:[],lnNodes:[],fill:[],bgFill:[],eff:[],fonts:{}};
      const td=await rdXml(thPath);
      if(td){
        const r=td.documentElement;
        const cs=tag1(r,'clrScheme');
        if(cs)[...cs.children].forEach(c=>{
          const col=c.firstElementChild;if(!col)return;
          const h=col.localName==='srgbClr'?col.getAttribute('val'):(col.getAttribute('lastClr')||'');
          if(/^[0-9A-Fa-f]{6}$/.test(h||''))th.clr[c.localName]=h.toUpperCase();
        });
        const fsch=tag1(r,'fontScheme');
        if(fsch){const mj=kid(kid(fsch,'majorFont'),'latin'),mn=kid(kid(fsch,'minorFont'),'latin');
          th.fonts.mj=mj&&mj.getAttribute('typeface')||'';th.fonts.mn=mn&&mn.getAttribute('typeface')||'';}
        const fmt=tag1(r,'fmtScheme');
        if(fmt){
          th.fill=[...(kid(fmt,'fillStyleLst')||{children:[]}).children];
          th.bgFill=[...(kid(fmt,'bgFillStyleLst')||{children:[]}).children];
          th.lnNodes=kids(kid(fmt,'lnStyleLst'),'ln');
          th.ln=th.lnNodes.map(n=>num(n.getAttribute('w'),9525)/EMU);
          th.eff=kids(kid(fmt,'effectStyleLst'),'effectStyle').map(e=>kid(e,'effectLst'));
        }
      }
      return themeCache[key]=th;
    }
    /* ---- bảng kiểu bảng (tableStyles.xml) ---- */
    pxTblStyles={};
    /* ---- bộ đệm layout/master ---- */
    const layerCache={};
    async function layer(path){
      if(!path)return null;
      if(layerCache[path]!==undefined)return layerCache[path];
      const doc=await rdXml(path);
      if(!doc)return layerCache[path]=null;
      const root=doc.documentElement;
      const rels=relMap(await rdXml(relsPathOf(path)));
      const cSld=kid(root,'cSld');
      const tree=cSld&&kid(cSld,'spTree');
      const byIdx={},byType={};
      if(tree)tagAll(tree,'sp').concat(tagAll(tree,'pic')).forEach(sp=>{
        const ph=phOf(sp);if(!ph)return;
        if(ph.idx!=null&&!(ph.idx in byIdx))byIdx[ph.idx]=sp;
        if(!(ph.type in byType))byType[ph.type]=sp;
      });
      const om=tag1(root,'overrideClrMapping');
      const ovr={};if(om)[...om.attributes].forEach(a=>{ovr[a.name]=a.value;});
      return layerCache[path]={path,doc,root,rels,cSld,tree,byIdx,byType,
        bg:cSld&&kid(cSld,'bg'),showMaster:root.getAttribute('showMasterSp')!=='0',
        clrOvr:om?ovr:null,txStyles:kid(root,'txStyles')};
    }
    async function bgSpec(L,ctx){
      if(!L||!L.bg)return undefined;
      const bgPr=kid(L.bg,'bgPr'),bgRef=kid(L.bg,'bgRef');
      if(bgPr){const fn=fillNode(bgPr);return fn?await fillSpecOf(fn,{rels:L.rels,path:L.path,img}):null;}
      if(bgRef)return await styleFill(bgRef,{rels:L.rels,path:L.path,img});
      return undefined;
    }
    const order=tagAll(pres.documentElement,'sldId')
      .map(n=>n.getAttribute('r:id')||n.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id'))
      .map(id=>presRels[id]&&resolvePath('ppt/presentation.xml',presRels[id].target))
      .filter(Boolean);
    if(!order.length)throw new Error('Không tìm thấy slide nào trong tệp.');
    const wrap=document.createElement('div');
    wrap.className='opWrap';

    for(let i=0;i<order.length;i++){
      const S=await layer(order[i]);
      if(!S||!S.tree)continue;
      const layRel=Object.values(S.rels).find(r=>/\/slideLayout$/.test(r.type));
      const L=layRel?await layer(resolvePath(S.path,layRel.target)):null;
      const mRel=L&&Object.values(L.rels).find(r=>/\/slideMaster$/.test(r.type));
      const M=mRel?await layer(resolvePath(L.path,mRel.target)):null;
      /* theme của master này + clrMap (+ ghi đè của slide/layout) */
      const map={};
      const cm=M&&kid(M.root,'clrMap');
      if(cm)[...cm.attributes].forEach(a=>{map[a.name]=a.value;});
      let thPath='ppt/theme/theme1.xml';
      const tr=M&&Object.values(M.rels).find(r=>/\/theme$/.test(r.type));
      if(tr)thPath=resolvePath(M.path,tr.target);
      try{pxTheme=await loadTheme(thPath,map);}catch(e){console.warn('Theme PowerPoint:',e);pxTheme=null;}
      pxClrMapOv=(S.clrOvr||(L&&L.clrOvr))||null;
      if(i===0||!Object.keys(pxTblStyles).length){
        try{const ts=await rdXml('ppt/tableStyles.xml');
          if(ts)kids(ts.documentElement,'tblStyle').forEach(t=>{pxTblStyles[t.getAttribute('styleId')]=parseTblStyle(t);});}catch(_){}
      }
      const txSt=M&&M.txStyles;
      const mStyle=t=>txSt?kid(txSt,t==='title'?'titleStyle':t==='body'?'bodyStyle':'otherStyle'):null;

      const div=document.createElement('div');
      div.className='opSlide';
      div.style.width=SW+'px';div.style.height=SH+'px';
      div.dataset.sw=SW;div.dataset.sh=SH;
      const inner=document.createElement('div');
      inner.className='opInner';
      inner.style.width=SW+'px';inner.style.height=SH+'px';
      /* NỀN: slide -> layout -> master; màu, gradient, ẢNH, hoa văn, bgRef theme */
      let bg;
      for(const X of [S,L,M]){bg=await bgSpec(X);if(bg!==undefined)break;}
      if(bg){const bgEl=document.createElement('div');bgEl.className='opBg';bgEl.setAttribute('style','position:absolute;inset:0;'+fillCss(bg)+(bg.op&&bg.op<1?';opacity:'+bg.op:''));inner.appendChild(bgEl);}
      else div.style.background='#fff';

      const walk=async(parent,t,ctx)=>{
        for(let nd of [...parent.children]){
          let ln=nd.localName;
          if(ln==='AlternateContent'){               // mc:AlternateContent -> dùng nhánh Fallback (chuẩn) nếu có
            const fb=kid(nd,'Fallback')||kid(nd,'Choice');
            if(fb)await walk(fb,t,ctx);
            continue;
          }
          if(isHidden(nd))continue;
          if(ln==='grpSp'){
            const gt=grpTransform(nd);
            const gfn=fillNode(kid(nd,'grpSpPr'));
            const gctx=Object.assign({},ctx,{grpFill:gfn&&gfn.localName!=='grpFill'?await fillSpecOf(gfn,ctx):ctx.grpFill});
            await walk(nd,t&&gt?{ox:t.ox+(gt.ox-t.cx)*t.sx,oy:t.oy+(gt.oy-t.cy)*t.sy,
                                 sx:gt.sx*t.sx,sy:gt.sy*t.sy,cx:gt.cx,cy:gt.cy,
                                 rot:(gt.rot||0)+(t.rot||0)}:(gt||t),gctx);
            continue;
          }
          if(ln!=='sp'&&ln!=='pic'&&ln!=='graphicFrame'&&ln!=='cxnSp')continue;
          const ph=phOf(nd);
          if(ph&&ctx.skipPh)continue;                 // giữ chỗ của layout/master không hiện trên slide
          /* kế thừa từ placeholder của layout rồi master */
          let lay=null,mas=null;
          if(ph&&ctx.isSlide){
            lay=L?((ph.idx!=null&&L.byIdx[ph.idx])||L.byType[ph.type]||(ph.type==='obj'?L.byType.body:null)):null;
            const mt=phMasterType(lay?phOf(lay).type:ph.type);
            mas=M?(M.byType[mt]||(mt==='title'?M.byType.ctrTitle:mt==='body'?(M.byType.obj||null):null)):null;
          }
          let box=xfrmOf(nd)||(lay&&xfrmOf(lay))||(mas&&xfrmOf(mas));
          if(!box)continue;
          box=applyT(box,t);
          const el=document.createElement('div');
          el.className='opShape';
          el.style.left=f2(box.x)+'px';el.style.top=f2(box.y)+'px';
          el.style.width=f2(Math.max(1,box.w))+'px';el.style.height=f2(Math.max(1,box.h))+'px';
          const tf=[];
          if(box.rot)tf.push('rotate('+f2(box.rot)+'deg)');
          if(box.fh)tf.push('scaleX(-1)');
          if(box.fv)tf.push('scaleY(-1)');
          if(tf.length)el.style.transform=tf.join(' ');
          const inhSp=[lay,mas].map(x=>x&&kid(x,'spPr')).find(x=>x&&(fillNode(x)||kid(x,'ln')))||null;
          if(ln==='cxnSp'){
            const cg=await shapeSvg(nd,box,ctx,null);
            if(cg){el.innerHTML=cg;inner.appendChild(el);}
            continue;
          }
          if(ln==='pic'){
            el.classList.add('opPic');
            const bf=kid(nd,'blipFill');
            const blip=bf&&kid(bf,'blip');
            const rid=blip&&(blip.getAttribute('r:embed')||blip.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','embed'));
            const rel=rid&&ctx.rels[rid];
            const u=rel&&rel.mode!=='External'?await img(resolvePath(ctx.path,rel.target)):null;
            if(!u)continue;
            const sr=kid(bf,'srcRect');
            const f=a=>sr&&sr.getAttribute(a)?num(sr.getAttribute(a),0)/100000:0;
            const cl=f('l'),ct=f('t'),cr=f('r'),cb=f('b');
            const kw=1-cl-cr,kh=1-ct-cb;
            let st='width:100%;height:100%;object-fit:fill;position:absolute;left:0;top:0;max-width:none';
            if(sr&&kw>0.01&&kh>0.01&&(cl||ct||cr||cb)){
              const iw=box.w/kw,ih=box.h/kh;
              st='position:absolute;max-width:none;object-fit:fill;width:'+f2(iw)+'px;height:'+f2(ih)+'px;left:'+f2(-cl*iw)+'px;top:'+f2(-ct*ih)+'px';
            }
            const am=blip&&kid(blip,'alphaModFix');
            if(am)st+=';opacity:'+(num(am.getAttribute('amt'),100000)/100000).toFixed(3);
            const spPr=kid(nd,'spPr');
            const pg=kid(spPr,'prstGeom'),prst=pg&&pg.getAttribute('prst');
            if(prst==='ellipse')el.style.borderRadius='50%';
            else if(prst==='roundRect'){const a=avAdj(pg);el.style.borderRadius=f2(Math.min(box.w,box.h)*(a.adj!=null?a.adj:16667)/100000)+'px';}
            const sh=shadowOf(spPr,nd);
            if(sh)el.style.filter='drop-shadow('+sh.dx+'px '+sh.dy+'px '+f2(sh.blur/2)+'px '+sh.col+')';
            let html='<img loading="lazy" decoding="async" src="'+u+'" style="'+st+'">';
            const line=lineOf(spPr,nd,null);
            if(line){el.style.overflow='visible';
              html='<div style="position:absolute;inset:0;overflow:hidden;border-radius:inherit">'+html+'</div>';
              /* viền ảnh: dựng bằng SVG riêng theo hình học của ảnh */
              const g=geomOf(spPr,null,Math.max(1,box.w),Math.max(1,box.h));
              html+='<svg class="opGeo" viewBox="0 0 '+f2(Math.max(1,box.w))+' '+f2(Math.max(1,box.h))+'" preserveAspectRatio="none">'+
                g.paths.map(p=>'<path d="'+p.d+'" fill="none" stroke="'+line.col+'" stroke-width="'+f2(line.w)+'"'+(line.dash?' stroke-dasharray="'+line.dash+'"':'')+'/>').join('')+'</svg>';}
            el.innerHTML=html;
            inner.appendChild(el);
            continue;
          }
          if(ln==='graphicFrame'){
            const gd=tag1(nd,'graphicData');
            const uri=gd&&gd.getAttribute('uri')||'';
            if(/\/table$/.test(uri)){
              const tb=tblHtml(nd,{lst:[defTx,mStyle('other')],sn:i+1});
              if(!tb)continue;
              el.classList.add('opTbl');
              el.style.height='auto';el.style.minHeight=f2(box.h)+'px';
              el.innerHTML=tb;
            }else if(/\/chart$/.test(uri)){
              const c=tag1(gd,'chart');
              const rid=c&&(c.getAttribute('r:id')||c.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id'));
              const rel=rid&&ctx.rels[rid];
              const cdoc=rel&&await rdXml(resolvePath(ctx.path,rel.target));
              const svg=cdoc?chartSvg(cdoc,Math.max(1,box.w),Math.max(1,box.h)):'';
              if(!svg)continue;
              el.innerHTML=svg;
            }else if(/\/diagram$/.test(uri)){
              /* SmartArt: vẽ bản dựng sẵn drawingN.xml (PowerPoint lưu kèm) */
              const rIds=tag1(gd,'relIds');
              const dmId=rIds&&(rIds.getAttribute('r:dm')||rIds.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','dm'));
              let drw=null;
              const dmRel=dmId&&ctx.rels[dmId];
              const dm=dmRel&&await rdXml(resolvePath(ctx.path,dmRel.target));
              const ext=dm&&tag1(dm.documentElement,'dataModelExt');
              const dr=ext&&ctx.rels[ext.getAttribute('relId')];
              if(dr)drw=resolvePath(ctx.path,dr.target);
              if(!drw){const c=Object.values(ctx.rels).filter(r=>/diagramDrawing$/.test(r.type));if(c.length===1)drw=resolvePath(ctx.path,c[0].target);}
              const ddoc=drw&&await rdXml(drw);
              const dtree=ddoc&&tag1(ddoc.documentElement,'spTree');
              if(dtree){
                const drels=relMap(await rdXml(relsPathOf(drw)));
                await walk(dtree,{ox:box.x,oy:box.y,sx:1,sy:1,cx:0,cy:0,rot:0},Object.assign({},ctx,{rels:drels,path:drw,isSlide:false,skipPh:false}));
              }
              continue;
            }else{
              /* OLE/khác: dùng ảnh xem trước nếu có */
              const blip=tag1(nd,'blip');
              const rid=blip&&(blip.getAttribute('r:embed')||blip.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','embed'));
              const rel=rid&&ctx.rels[rid];
              const u=rel&&await img(resolvePath(ctx.path,rel.target));
              if(!u)continue;
              el.classList.add('opPic');
              el.innerHTML='<img src="'+u+'" style="width:100%;height:100%;object-fit:fill;position:absolute;left:0;top:0;max-width:none">';
            }
            inner.appendChild(el);
            continue;
          }
          /* ---- p:sp: hình + chữ ---- */
          const geo=await shapeSvg(nd,box,ctx,inhSp);
          const pt=ph?ph.type:null;
          const mt=pt?phMasterType(lay?phOf(lay).type:pt):null;
          const lst=[];
          if(ph&&ctx.isSlide){
            if(lay)lst.push(kid(kid(lay,'txBody'),'lstStyle'));
            if(mas)lst.push(kid(kid(mas,'txBody'),'lstStyle'));
            lst.push(mStyle(mt==='title'?'title':mt==='body'?'body':'other'));
          }else if(ph&&ctx.master){
            lst.push(mStyle(mt==='title'?'title':mt==='body'?'body':'other'));
          }
          lst.push(defTx);
          if(!ph)lst.push(mStyle('other'));
          const st=kid(nd,'style'),fr=st&&kid(st,'fontRef');
          const fontRef=fr?colorOf(fr):null;
          const bps=[lay,mas].map(x=>x&&kid(kid(x,'txBody'),'bodyPr'));
          const bd=bodyOf(nd,bps);
          const html=txHtml(nd,{lst,fontRef,sn:i+1,scale:bd.scale,lnRed:bd.lnRed});
          const hasText=html&&html.replace(/<[^>]+>|&nbsp;|\s/g,'').length>0;
          if(!geo&&!hasText)continue;
          let txh='';
          if(hasText){
            let vst='';
            if(bd.vert==='vert'||bd.vert==='eaVert'||bd.vert==='wordArtVert'||bd.vert==='mongolianVert')vst=';writing-mode:vertical-rl';
            else if(bd.vert==='vert270')vst=';writing-mode:vertical-rl;transform:rotate(180deg)';
            const txStyle='padding:'+f2(bd.t)+'px '+f2(bd.r)+'px '+f2(bd.b)+'px '+f2(bd.l)+'px;justify-content:'+
                    (bd.anchor==='ctr'?'center':bd.anchor==='b'?'flex-end':'flex-start')+
                    (bd.wrap==='none'?';white-space:nowrap':'')+vst+
                    (box.fh||box.fv?';transform:'+(box.fh?'scaleX(-1) ':'')+(box.fv?'scaleY(-1)':''):'');
            txh='<div class="opTx"'+(bd.autofit?' data-fit="1"':'')+' style="'+txStyle+'">'+html+'</div>';
          }
          el.innerHTML=(geo||'')+txh;
          inner.appendChild(el);
        }
      };
      /* thứ tự lớp: hình của master -> hình của layout -> slide */
      const slideShowsMaster=S.showMaster;
      if(M&&M.tree&&slideShowsMaster&&(!L||L.showMaster))await walk(M.tree,null,{rels:M.rels,path:M.path,img,skipPh:true,master:true});
      if(L&&L.tree&&slideShowsMaster)await walk(L.tree,null,{rels:L.rels,path:L.path,img,skipPh:true});
      await walk(S.tree,null,{rels:S.rels,path:S.path,img,isSlide:true});
      div.appendChild(inner);
      wrap.appendChild(div);
      const cap=document.createElement('div');
      cap.className='opCap';cap.textContent=(i+1)+' / '+order.length;
      wrap.appendChild(cap);
      try{   /* v3.14: ghi chú thuyết trình */
        const nRel=window.easyPptNotes&&Object.values(S.rels).find(r=>/\/notesSlide$/.test(r.type));
        if(nRel){const nTxt=easyPptNotes(await rdXml(resolvePath(S.path,nRel.target)));if(nTxt)wrap.appendChild(easyPptNotesEl(nTxt));}
      }catch(_){}
      if(i%3===2){
        showNotice(T('Đang dựng slide # / $').replace('#',i+1).replace('$',order.length),30000);
        await new Promise(r=>setTimeout(r,0));
      }
    }
    pxClrMapOv=null;
    return {wrap,SW,SH,count:order.length};
  }
  /* Slide vẽ theo pixel gốc -> thu phóng cho vừa bề ngang khung xem */
  function opFit(){
    const doc=$('ovDoc');
    if(!doc.classList.contains('op'))return;
    const w=parseFloat(doc.dataset.sw||'960');
    const avail=Math.max(200,$('ovBody').clientWidth-28);
    const z=parseFloat(getComputedStyle(doc).getPropertyValue('--ovz'))||1;
    const k=Math.min(3,(avail/w)*z);
    doc.querySelectorAll('.opSlide').forEach(sl=>{
      const sw=parseFloat(sl.dataset.sw||w),sh=parseFloat(sl.dataset.sh||sw*0.5625);
      sl.style.width=(sw*k)+'px';          // khung ngoài mang kích thước thật sau khi phóng
      sl.style.height=(sh*k)+'px';
      const inner=sl.querySelector('.opInner');
      if(inner)inner.style.transform='scale('+k+')';
    });
  }
  window.opFit=opFit;
  /* Bù sai lệch do thay phông (Aptos/Arial -> Roboto): hộp chữ tràn vừa phải thì thu
     chữ cho vừa khung, như "Shrink text on overflow" của PowerPoint. Phải chạy SAU khi
     slide đã gắn vào trang (cần bố cục thật). Tràn quá 40% thì giữ nguyên — có thể là chủ ý. */
  async function opFitText(root){
    try{ if(document.fonts&&document.fonts.ready)await document.fonts.ready; }catch(_){}
    const fits=t=>t.scrollHeight<=t.clientHeight+2&&t.scrollWidth<=t.clientWidth+2;
    const boxes=[...root.querySelectorAll('.opTx')];
    let n=0;
    for(const t of boxes){
      if(!t.clientHeight||!t.clientWidth||fits(t))continue;
      /* Tìm nhị phân mức thu NHỎ NHẤT còn vừa: câu một dòng bị phông thay thế bẻ
         thành hai thì chiều cao nhảy gấp đôi, tính theo tỉ lệ sẽ thu quá tay. */
      t.style.zoom='0.6';
      if(!fits(t)){t.style.zoom='';t.dataset.over='1';continue;}
      let lo=0.6,hi=1;
      for(let i=0;i<7;i++){
        const mid=(lo+hi)/2;
        t.style.zoom=mid.toFixed(3);
        if(fits(t))lo=mid;else hi=mid;
      }
      t.style.zoom=lo.toFixed(3);
      if(++n%40===0)await new Promise(r=>setTimeout(r,0));   // nhường luồng giao diện
    }
  }
  window.opFitText=opFitText;

  /* ---------- Xuất PDF v2.85: màn hình chỉnh + xem trước, dựng ảnh trang rồi ghép bằng pdf-lib ---------- */
  const OFP_PAPER={A4:[595.28,841.89],A3:[841.89,1190.55],A5:[419.53,595.28],Letter:[612,792]};
  const OFP_DEF={paper:'A4',orient:'auto',mSel:'10',mm:10,scale:'width',pct:100,num:true,q:'std'};
  let ofp=null,ofpEstT=0;
  const ofpWord=()=>{const w=T('Trang');return /^[\x20-\x7e]+$/.test(w)?w:'Page';};   // chân trang dùng phông chuẩn PDF: chỉ ASCII
  function ofpStage(doc,isSheet){
    const stage=document.createElement('div');
    stage.style.cssText='position:fixed;left:-10000px;top:0;background:#fff;z-index:-1;padding:0;margin:0;overflow:visible';
    const clone=doc.cloneNode(true);
    clone.removeAttribute('contenteditable');
    clone.querySelectorAll('[contenteditable]').forEach(e=>e.removeAttribute('contenteditable'));
    clone.classList.remove('cards');
    /* Dòng tiêu đề bảng đang để "dính" khi cuộn — lúc dựng ảnh phải trả về bình thường */
    clone.querySelectorAll('tr:first-child td,tr:first-child th').forEach(td=>{td.style.position='static';});
    clone.style.setProperty('--ovz',1);
    clone.style.maxHeight='none';clone.style.overflow='visible';
    clone.style.height='auto';clone.style.margin='0';
    if(isSheet){clone.style.width='max-content';clone.style.border='none';clone.style.borderRadius='0';
      /* v3.27: bỏ thanh chữ cột A,B,C / số hàng của màn hình (không in như Excel mặc định) — trước đây chúng chồng lên cột cuối làm cụt chữ */
      clone.querySelectorAll('.oxcolbar,.oxrowbar,.oxrowbar2').forEach(e=>e.remove());const tb=clone.querySelector('table');if(tb)tb.style.marginLeft='0';}
    else{clone.style.width='794px';clone.style.maxWidth='794px';clone.style.boxShadow='none';
      clone.querySelectorAll('.owTblBtn').forEach(e=>e.remove());}   /* v3.27: nút "Xem dạng thẻ" chỉ để xem trên màn hình, không đưa vào PDF */
    stage.appendChild(clone);
    return {stage,clone};
  }
  async function ofpRender(doc,isSheet,q){
    const H2C=await officeLib('h2c');
    const {stage,clone}=ofpStage(doc,isSheet);
    try{
      document.body.appendChild(stage);
      await new Promise(res=>setTimeout(res,60));
      const cw=Math.max(320,clone.scrollWidth),ch=Math.max(100,clone.scrollHeight);
      /* chất lượng quyết định độ phân giải; vẫn giữ trần điểm ảnh để máy yếu không hết bộ nhớ */
      const cap={light:1.25,std:2,print:3}[q]||2;   /* v3.27 */
      let scale=Math.min(cap,14000/ch,14000/cw,Math.sqrt(26e6/(cw*ch)));
      if(!Number.isFinite(scale)||scale<=0)scale=.5;
      /* v3.27: bộ chụp (html2canvas) dàn lại chữ trong khung riêng nên bảng/đoạn văn có thể cao hơn bản đo ở đây → trước đây phần dư bị cắt mất (mất các hàng cuối).
         Nay KHÔNG ép chiều cao; đo chiều cao và chỗ ngắt trang ngay trong bản dựng của chính bộ chụp (onclone). */
      let bk=[],h2cH=0;
      const canvas=await H2C(clone,{scale,backgroundColor:'#ffffff',useCORS:true,logging:false,windowWidth:cw,width:cw,
        onclone:(d,el)=>{try{const t0=el.getBoundingClientRect().top;h2cH=Math.round(el.getBoundingClientRect().height);
          bk=[...new Set([...el.querySelectorAll('tr,p,li,h1,h2,h3,h4,h5,h6,img,table,pre,blockquote')].filter(e=>!e.closest('td,th')).map(e=>Math.round(e.getBoundingClientRect().bottom-t0)))].sort((x,y)=>x-y);}catch(_){}}});   /* chỗ ngắt trang hợp lệ: mép dưới dòng/hàng (không nằm trong ô bảng) */
      const ch2=Math.max(100,Math.round(canvas.height/scale));bk=bk.filter(y=>y>0&&y<ch2);
      return {canvas,cw,ch:ch2,isSheet,bk};
    }finally{stage.remove();}
  }
  function ofpLoad(){
    try{return Object.assign({},OFP_DEF,JSON.parse(LS.get('ccpdf_ofp','{}')||'{}'));}catch(_){return Object.assign({},OFP_DEF);}
  }
  function ofpApplyForm(o){
    $('ofpPaper').value=OFP_PAPER[o.paper]?o.paper:'A4';
    $('ofpOrient').value=['auto','port','land'].includes(o.orient)?o.orient:'auto';
    $('ofpMargin').value=['5','10','20','c'].includes(String(o.mSel))?String(o.mSel):'10';
    $('ofpMm').value=o.mm;
    $('ofpScale').value=['width','page','pct'].includes(o.scale)?o.scale:'width';
    $('ofpPct').value=o.pct;
    $('ofpNum').checked=!!o.num;
    $('ofpQual').value=['light','std','print'].includes(o.q)?o.q:'std';
    ofpSyncVis();
  }
  function ofpSyncVis(){
    $('ofpMm').style.display=$('ofpMargin').value==='c'?'':'none';
    $('ofpPct').style.display=$('ofpScale').value==='pct'?'':'none';
  }
  function ofpOpts(){
    const mSel=$('ofpMargin').value;
    let mm=mSel==='c'?parseFloat($('ofpMm').value):parseFloat(mSel);
    if(!Number.isFinite(mm))mm=10;
    mm=Math.max(0,Math.min(50,mm));
    let pct=parseFloat($('ofpPct').value);
    if(!Number.isFinite(pct))pct=100;
    pct=Math.max(25,Math.min(100,pct));
    return {paper:$('ofpPaper').value,orient:$('ofpOrient').value,mSel,mm,scale:$('ofpScale').value,pct,
            num:$('ofpNum').checked,q:$('ofpQual').value};
  }
  function ofpLayout(r,o){
    let [PW,PH]=OFP_PAPER[o.paper]||OFP_PAPER.A4;
    const land=o.orient==='land'||(o.orient==='auto'&&r.isSheet&&r.cw>r.ch*0.9);
    if(land){const t=PW;PW=PH;PH=t;}
    const M=o.mm*72/25.4,foot=o.num?12:0;
    const availW=Math.max(50,PW-2*M),availH=Math.max(50,PH-2*M-foot);
    const cwid=r.canvas.width,chei=r.canvas.height;
    const wPt=o.scale==='page'?cwid*Math.min(availW/cwid,availH/chei):availW*(o.scale==='pct'?o.pct:100)/100;
    const pxPerPt=cwid/wPt;
    const sliceH=Math.max(50,Math.round(availH*pxPerPt));
    /* v3.27: cắt ở mép dưới dòng/hàng gần nhất (không cắt ngang chữ hay hàng bảng); không có chỗ hợp lệ trong 60 % cuối trang thì cắt cứng */
    const kk=chei/(r.ch||chei),bks=(r.bk||[]).map(y=>Math.round(y*kk)),breaks=[0];
    for(let s=0;s<chei-1;){const lim=s+sliceH;if(lim>=chei-1){breaks.push(chei);break;}let e=lim;for(const y of bks){if(y>s+sliceH*.4&&y<=lim)e=y;}breaks.push(e);s=e;}
    const pages=Math.max(1,breaks.length-1);
    return {PW,PH,M,foot,availW,availH,wPt,pxPerPt,sliceH,pages,land,breaks};
  }
  function ofpCut(r,L,i){
    const y0=L.breaks?L.breaks[i]:i*L.sliceH,h=Math.max(1,(L.breaks?L.breaks[i+1]:Math.min(r.canvas.height,y0+L.sliceH))-y0);
    const c=document.createElement('canvas');c.width=r.canvas.width;c.height=h;
    const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,h);
    x.drawImage(r.canvas,0,y0,r.canvas.width,h,0,0,r.canvas.width,h);
    return {c,h};
  }
  function ofpDraw(){
    if(!ofp||!ofp.r)return;
    const o=ofpOpts(),L=ofpLayout(ofp.r,o);ofp.L=L;
    ofp.idx=Math.max(0,Math.min(L.pages-1,ofp.idx));
    const cv=$('ofpCv'),W=Math.round(Math.min(240,340*L.PW/L.PH)),H=Math.round(W*L.PH/L.PW),S=2;
    cv.style.width=W+'px';cv.style.height=H+'px';cv.width=W*S;cv.height=H*S;
    const x=cv.getContext('2d'),k=cv.width/L.PW;
    x.fillStyle='#fff';x.fillRect(0,0,cv.width,cv.height);
    const {c,h}=ofpCut(ofp.r,L,ofp.idx);
    x.drawImage(c,(L.M+(L.availW-L.wPt)/2)*k,L.M*k,L.wPt*k,h/L.pxPerPt*k);
    c.width=c.height=1;
    if(o.num){x.fillStyle='#555';x.font=(8*k)+'px sans-serif';x.textAlign='center';
      x.fillText(ofpWord()+' '+(ofp.idx+1)+'/'+L.pages,cv.width/2,(L.PH-L.M-3)*k);}
    $('ofpPg').textContent=(ofp.idx+1)+' / '+L.pages;
    $('ofpPrev').disabled=ofp.idx<=0;$('ofpNext').disabled=ofp.idx>=L.pages-1;
    $('ofpInfo').textContent=L.pages+' '+T('trang')+' · '+o.paper+' '+(L.land?T('Ngang'):T('Dọc'));
    clearTimeout(ofpEstT);
    ofpEstT=setTimeout(()=>{      // ước lượng dung lượng từ một trang mẫu
      if(!ofp||!ofp.r||ofp.L!==L)return;
      const e=ofpCut(ofp.r,L,Math.min(ofp.idx,L.pages-1));
      const url=o.q==='print'?e.c.toDataURL('image/png'):e.c.toDataURL('image/jpeg',o.q==='light'?.7:.9);
      e.c.width=e.c.height=1;
      const kb=Math.round(url.length*0.75/1024*L.pages);
      $('ofpInfo').textContent=L.pages+' '+T('trang')+' · '+o.paper+' '+(L.land?T('Ngang'):T('Dọc'))+' · ≈ '+(kb>=1024?(kb/1024).toFixed(1)+' MB':kb+' KB');
    },250);
  }
  async function ofpRerender(){
    if(!ofp)return;
    const tok=++ofp.tok,q=ofpOpts().q;
    $('ofpGo').disabled=true;$('ofpInfo').textContent=T('Đang dựng bản xem trước…');
    try{
      const r=await ofpRender(ofp.doc,ofp.isSheet,q);
      if(!ofp||tok!==ofp.tok){r.canvas.width=r.canvas.height=1;return;}
      if(ofp.r){ofp.r.canvas.width=ofp.r.canvas.height=1;}
      ofp.r=r;ofp.idx=0;ofpDraw();$('ofpGo').disabled=false;
    }catch(e){
      console.error(e);ofpClose();
      alert(T('Không xuất được PDF: ')+(e&&e.message||e)+'\nTài liệu quá dài hoặc quá rộng có thể vượt bộ nhớ máy.');
    }
  }
  function ofpClose(){
    clearTimeout(ofpEstT);
    $('mOfPdf').style.display='none';
    if(ofp){ofp.tok++;if(ofp.r)ofp.r.canvas.width=ofp.r.canvas.height=1;}
    ofp=null;hideNotice();
  }
  async function ofpExport(){
    if(!ofp||!ofp.r)return;
    const o=ofpOpts();
    try{LS.set('ccpdf_ofp',JSON.stringify(o));}catch(_){}
    const r=ofp.r,L=ofpLayout(r,o),base=ofp.base;
    $('ofpGo').disabled=true;
    try{
      showNotice(T('Đang ghép file PDF…'),60000);
      const pdf=await PDFLib.PDFDocument.create();
      const font=o.num?await pdf.embedFont(PDFLib.StandardFonts.Helvetica):null;
      const word=ofpWord();
      for(let i=0;i<L.pages;i++){
        const {c,h}=ofpCut(r,L,i);
        const img=o.q==='print'?await pdf.embedPng(c.toDataURL('image/png'))
                               :await pdf.embedJpg(c.toDataURL('image/jpeg',o.q==='light'?.7:.9));
        const pg=pdf.addPage([L.PW,L.PH]);
        const drawH=h/L.pxPerPt;
        pg.drawImage(img,{x:L.M+(L.availW-L.wPt)/2,y:L.PH-L.M-drawH,width:L.wPt,height:drawH});
        if(o.num){
          const t=word+' '+(i+1)+'/'+L.pages,tw=font.widthOfTextAtSize(t,8);
          pg.drawText(t,{x:(L.PW-tw)/2,y:L.M+3,size:8,font,color:PDFLib.rgb(.35,.35,.35)});
        }
        c.width=c.height=1;
        if(L.pages>3&&i%3===0)await new Promise(res=>setTimeout(res,0));
      }
      const bytes=await pdf.save();
      hideNotice();
      download(bytes,base+'.pdf','application/pdf');
      const pages=L.pages;
      ofpClose();
      showNotice(T('Đã xuất "')+base+'.pdf" — '+pages+' '+T('trang')+' '+o.paper+(L.land?' '+T('Ngang'):'')+'.',4200);
    }catch(e){
      hideNotice();console.error(e);$('ofpGo').disabled=false;
      alert(T('Không xuất được PDF: ')+(e&&e.message||e)+'\nTài liệu quá dài hoặc quá rộng có thể vượt bộ nhớ máy.');
    }
  }
  $('mOfPdf').addEventListener('change',e=>{
    if(!ofp)return;
    ofpSyncVis();
    if(e.target.id==='ofpQual')ofpRerender();else ofpDraw();
  });
  $('mOfPdf').addEventListener('input',e=>{
    if(ofp&&(e.target.id==='ofpMm'||e.target.id==='ofpPct'))ofpDraw();
  });
  $('ofpPrev').onclick=()=>{if(ofp){ofp.idx--;ofpDraw();}};
  $('ofpNext').onclick=()=>{if(ofp){ofp.idx++;ofpDraw();}};
  $('ofpCancel').onclick=ofpClose;
  $('ofpGo').onclick=ofpExport;

  /* PowerPoint: mỗi slide một trang PDF, đúng tỉ lệ slide gốc (không qua màn hình chỉnh) */
  async function ofExportDeck(doc,base){
    let stage=null;
    try{
      showNotice(T('Đang dựng trang… (tài liệu dài có thể mất một lúc)'),60000);
      const H2C=await officeLib('h2c');
      const st=ofpStage(doc,false);stage=st.stage;const clone=st.clone;
      document.body.appendChild(stage);
      await new Promise(res=>setTimeout(res,60));
      const slides=[...clone.querySelectorAll('.opSlide')];
      slides.forEach(sl=>{
        const iw=sl.dataset.sw,ih=sl.dataset.sh;
        sl.style.width=iw+'px';sl.style.height=ih+'px';
        const inn=sl.querySelector('.opInner');
        if(inn)inn.style.transform='none';
      });
      const sw=parseFloat(slides[0].dataset.sw),sh=parseFloat(slides[0].dataset.sh);
      const PWs=841.89,PHs=Math.round(PWs*sh/sw);
      const pdfD=await PDFLib.PDFDocument.create();
      for(let i=0;i<slides.length;i++){
        const cv=await H2C(slides[i],{scale:Math.min(2,1600/sw),backgroundColor:'#ffffff',
                                      logging:false,width:sw,height:sh,windowWidth:sw});
        const im=await pdfD.embedPng(cv.toDataURL('image/png'));
        const pg=pdfD.addPage([PWs,PHs]);
        pg.drawImage(im,{x:0,y:0,width:PWs,height:PHs});
        if(i%3===2)await new Promise(res=>setTimeout(res,0));
      }
      const by=await pdfD.save();
      hideNotice();
      download(by,base+'.pdf','application/pdf');
      showNotice(T('Đã xuất "')+base+'.pdf" — '+slides.length+' '+T('slide')+'.',4200);
    }catch(e){
      hideNotice();console.error(e);
      alert(T('Không xuất được PDF: ')+(e&&e.message||e)+'\nTài liệu quá dài hoặc quá rộng có thể vượt bộ nhớ máy.');
    }finally{
      if(stage&&stage.parentNode)stage.remove();
    }
  }

  async function ofExportPdf(){
    const doc=$('ovDoc');
    if(!officeOpen||!doc.innerHTML.trim()){alert(T('Chưa mở tài liệu nào.'));return;}
    if(doc.classList.contains('ox')&&!commitActiveOfficeEdit()){showNotice(T('Chưa thể chốt ô đang nhập nên chưa xuất PDF.'),3500);return;}
    const base=($('ovName').textContent||'tai-lieu').replace(/\.(doc|docx|xls|xlsx|xlsm|xlsb|xlt|xlw|csv|txt)$/i,'');
    const isSheet=doc.classList.contains('ox');
    const isDeck=doc.classList.contains('op');
    if(isSheet){
      const sn=(oxWb&&oxWb.SheetNames&&oxWb.SheetNames[oxIdx])||T('sheet hiện tại');
      const detail=oxCapped?T(' Sheet đang bị giới hạn hiển thị, nên phần ngoài vùng đang xem KHÔNG có trong PDF.'):(oxWb&&oxWb.SheetNames.length>1?T(' Chỉ sheet đang mở được xuất; các sheet khác không có trong PDF.'):'');
      if(!confirm(T('Xuất PDF từ Excel hiện xuất đúng SHEET/VÙNG ĐANG HIỂN THỊ: ')+sn+'.'+detail+T(' Tiếp tục?')))return;
    }
    if(isSheet&&typeof oxEdits!=='undefined'&&oxEdits&&oxEdits.size>0&&oxWorkbookHasFormulas()&&!confirm(T('⚠ Bảng có CÔNG THỨC nhưng app KHÔNG tính lại công thức: PDF sẽ in giá trị đã lưu trong tệp, có thể là giá trị CŨ sau khi bạn sửa số liệu.\n\nOK = vẫn xuất PDF · Hủy = không xuất (hãy mở bằng Excel để tính lại).')))return;   /* v3.33 */
    if(isDeck){await ofExportDeck(doc,base);return;}
    if(window.easyPrintDoc&&window.AndroidPrint&&await easyPrintDoc(doc,isSheet,base))return;   /* v3.27: bộ in của Android → PDF vector (không có thì dùng đường ảnh bên dưới) */
    if(ofp)return;                                   // đang mở màn hình chỉnh
    ofp={doc,isSheet,base,r:null,L:null,idx:0,tok:0};
    ofpApplyForm(ofpLoad());
    $('ofpGo').disabled=true;$('ofpInfo').textContent=T('Đang dựng bản xem trước…');
    $('mOfPdf').style.display='flex';
    ofpRerender();
  }
  window.ofExportPdf=ofExportPdf;