
  /* ================= HẾT v3.06 EXCEL TRÊN ĐIỆN THOẠI ================= */
  /* ================= v2.94: WORD GIỐNG BẢN GỐC =================
     mammoth chỉ giữ "ý nghĩa" văn bản (đề mục, đậm/nghiêng, bảng, ảnh PNG/JPEG cỡ gốc) nên mất màu chữ, cỡ chữ, font, căn lề,
     tô nền ô, header/footer, hộp chữ, ảnh EMF/WMF/TIFF, kích thước ảnh. Module này tự đọc XML trong .docx (JSZip có sẵn):
       - kiểu chữ & đoạn theo styles.xml (kế thừa basedOn, docDefaults, font theme), đánh số/gạch đầu dòng theo numbering.xml
       - bảng: độ rộng cột, ô gộp ngang/dọc, viền (ô > bảng > kiểu bảng), tô nền, căn dọc
       - ảnh đúng kích thước đặt trong Word; ảnh nổi (anchor) trôi trái/phải; TIFF giải mã bằng UTIF có sẵn;
         EMF/WMF: lấy ảnh bitmap nhúng bên trong nếu có, còn hình vector thì hiện khung đúng cỡ + ghi chú (không còn biểu tượng ảnh hỏng)
       - hộp chữ / hình (wps, VML), header & footer của section, chú thích cuối trang, ngắt trang, trường (PAGE...)
     Máy rộng: hiện như trang giấy (khổ & lề theo file). Điện thoại: chữ tự chảy theo màn hình, giữ nguyên định dạng.
     Bấm "Sửa": chuyển về bản HTML cơ bản (mammoth) như trước để luồng lưu DOCX không đổi. */
  (function(){
    'use strict';
    const NS_R='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
    const EMU=9525,TW=1/15;                 // EMU→px ; twip→px (1px = 15 twip ở 96dpi)
    const Q=[
      ['Bản xem giống file gốc (màu, cỡ chữ, bảng, ảnh, header/footer). Bấm Sửa sẽ chuyển sang chế độ sửa cơ bản.','Original-look view (colours, font sizes, tables, pictures, header/footer). Edit switches to basic editing.','Tampilan seperti aslinya (warna, ukuran huruf, tabel, gambar, header/footer). Edit beralih ke penyuntingan dasar.','원본 모양 보기(색, 글자 크기, 표, 그림, 머리글/바닥글). 편집 시 기본 편집으로 전환됩니다.','元のレイアウトで表示(色・文字サイズ・表・画像・ヘッダー/フッター)。編集すると基本編集に切り替わります。','Orihinal na itsura (kulay, laki ng titik, table, larawan, header/footer). Ang Edit ay lilipat sa basic na pag-edit.','原样显示（颜色、字号、表格、图片、页眉页脚）。点“编辑”将切换为基础编辑。'],
      ['Chưa hiển thị được: {list}','Not shown yet: {list}','Belum dapat ditampilkan: {list}','아직 표시할 수 없음: {list}','未対応: {list}','Hindi pa maipakita: {list}','暂不能显示：{list}'],
      ['biểu đồ','charts','bagan','차트','グラフ','chart','图表'],
      ['SmartArt','SmartArt','SmartArt','SmartArt','SmartArt','SmartArt','SmartArt'],
      ['hình vector EMF/WMF','EMF/WMF vector drawings','gambar vektor EMF/WMF','EMF/WMF 벡터 그림','EMF/WMFベクター図','EMF/WMF vector drawing','EMF/WMF 矢量图'],
      ['Hình vector (EMF/WMF) — mở bằng Word để xem','Vector drawing (EMF/WMF) — open in Word to view','Gambar vektor (EMF/WMF) — buka di Word','벡터 그림(EMF/WMF) — Word에서 보기','ベクター図(EMF/WMF) — Wordで表示','Vector drawing (EMF/WMF) — buksan sa Word','矢量图（EMF/WMF）——请用 Word 查看'],
      ['Biểu đồ — mở bằng Word để xem','Chart — open in Word to view','Bagan — buka di Word','차트 — Word에서 보기','グラフ — Wordで表示','Chart — buksan sa Word','图表——请用 Word 查看'],
      ['Chú thích','Notes','Catatan','주석','注','Mga tala','注释'],
      ['Đang chuyển sang chế độ sửa cơ bản…','Switching to basic editing…','Beralih ke penyuntingan dasar…','기본 편집으로 전환 중…','基本編集に切り替え中…','Lumilipat sa basic na pag-edit…','正在切换到基础编辑…']
    ];
    const i18nAssign=()=>{const o={};Q.forEach(r=>{o[r[0]]={en:r[1],id:r[2],ko:r[3],ja:r[4],fil:r[5],'zh-CN':r[6]};});try{Object.assign(I18N,o);}catch(_){}};
    i18nAssign();

    /* ---------- XML ---------- */
    const xml=s=>new DOMParser().parseFromString(s,'application/xml');
    const el=n=>n&&n.nodeType===1;
    const kids=(e,name)=>e?[...e.childNodes].filter(n=>el(n)&&(!name||n.localName===name)):[];
    const kid=(e,name)=>{if(!e)return null;for(const n of e.childNodes)if(el(n)&&n.localName===name)return n;return null;};
    const all=(e,name)=>e?[...e.getElementsByTagNameNS('*',name)]:[];
    const wv=(e,a,d)=>{if(!e)return d;const v=e.getAttribute('w:'+a);return v===null?d:v;};
    const on=(e)=>{if(!e)return undefined;const v=e.getAttribute('w:val');return !(v==='0'||v==='false'||v==='off'||v==='none');};
    const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
    function resolvePath(base,target){
      if(!target)return '';if(/^[a-z]+:/i.test(target))return target;if(target[0]==='/')return target.slice(1);
      const parts=base.split('/');parts.pop();target.split('/').forEach(t=>{if(t==='..')parts.pop();else if(t&&t!=='.')parts.push(t);});return parts.join('/');
    }
    async function readRels(zip,p){
      const i=p.lastIndexOf('/'),rp=p.slice(0,i+1)+'_rels/'+p.slice(i+1)+'.rels',f=zip.file(rp),out={};if(!f)return out;
      all(xml(await f.async('string')),'Relationship').forEach(r=>{out[r.getAttribute('Id')]={target:r.getAttribute('TargetMode')==='External'?r.getAttribute('Target'):resolvePath(p,r.getAttribute('Target')),type:r.getAttribute('Type')||'',ext:r.getAttribute('TargetMode')==='External'};});
      return out;
    }

    /* ---------- Màu ---------- */
    const HL={yellow:'#ffff00',green:'#00ff00',cyan:'#00ffff',magenta:'#ff00ff',blue:'#0000ff',red:'#ff0000',darkBlue:'#000080',darkCyan:'#008080',darkGreen:'#008000',darkMagenta:'#800080',darkRed:'#800000',darkYellow:'#808000',darkGray:'#808080',lightGray:'#c0c0c0',black:'#000000',white:'#ffffff'};
    const THEMEMAP={text1:'dk1',text2:'dk2',background1:'lt1',background2:'lt2',dark1:'dk1',dark2:'dk2',light1:'lt1',light2:'lt2',accent1:'accent1',accent2:'accent2',accent3:'accent3',accent4:'accent4',accent5:'accent5',accent6:'accent6',hyperlink:'hlink',followedHyperlink:'folHlink'};
    function shade(hex,f,dark){const c=[0,2,4].map(i=>parseInt(hex.slice(i,i+2),16));return '#'+c.map(v=>Math.round(dark?v*f:v+(255-v)*(1-f)).toString(16).padStart(2,'0')).join('');}
    function colorOf(e,th){
      if(!e)return null;const tc=e.getAttribute('w:themeColor'),v=e.getAttribute('w:val');
      if(tc&&th[THEMEMAP[tc]]){let h=th[THEMEMAP[tc]].toLowerCase();const s=e.getAttribute('w:themeShade'),t=e.getAttribute('w:themeTint');
        if(s)h=shade(h,parseInt(s,16)/255,true).slice(1);else if(t)h=shade(h,parseInt(t,16)/255,false).slice(1);return '#'+h;}
      if(!v||v==='auto')return null;return /^[0-9a-f]{6}$/i.test(v)?'#'+v:null;
    }
    function parseTheme(d){
      const t={major:'Calibri Light',minor:'Calibri'};if(!d)return t;
      const cs=all(d,'clrScheme')[0];if(cs)kids(cs).forEach(n=>{const c=n.firstElementChild;if(c)t[n.localName]=(c.localName==='sysClr'?c.getAttribute('lastClr'):c.getAttribute('val'))||'000000';});
      const mj=all(d,'majorFont')[0],mn=all(d,'minorFont')[0],lat=x=>{const l=x&&kid(x,'latin');return l&&l.getAttribute('typeface');};
      if(lat(mj))t.major=lat(mj);if(lat(mn))t.minor=lat(mn);return t;
    }

    /* ---------- Thuộc tính chữ / đoạn ---------- */
    function rPr(e,th){
      const o={};if(!e)return o;
      for(const n of kids(e)){
        switch(n.localName){
          case 'b':o.b=on(n);break;case 'i':o.i=on(n);break;case 'strike':o.s=on(n);break;case 'dstrike':o.s=on(n);break;
          case 'u':o.u=wv(n,'val','single')!=='none';break;case 'caps':o.caps=on(n);break;case 'smallCaps':o.sc=on(n);break;case 'vanish':o.hide=on(n);break;
          case 'color':{const c=colorOf(n,th);if(c)o.color=c;break;}
          case 'sz':o.sz=+wv(n,'val',22)/2;break;
          case 'highlight':{const v=wv(n,'val','');if(HL[v])o.hl=HL[v];break;}
          case 'shd':{const f=wv(n,'fill','');if(/^[0-9a-f]{6}$/i.test(f))o.shd='#'+f;break;}
          case 'vertAlign':o.va=wv(n,'val','');break;
          case 'rFonts':{const a=n.getAttribute('w:ascii')||n.getAttribute('w:hAnsi'),at=n.getAttribute('w:asciiTheme')||n.getAttribute('w:hAnsiTheme');if(a)o.font=a;else if(at)o.font=/major/i.test(at)?th.major:th.minor;break;}
          case 'rStyle':o.rStyle=wv(n,'val','');break;
        }
      }
      return o;
    }
    function borderOf(n){if(!n)return null;const v=wv(n,'val','single');if(v==='nil'||v==='none')return 'none';const sz=Math.max(1,Math.round(+wv(n,'sz',4)/8*96/72)),c=wv(n,'color','auto');
      return sz+'px '+(/double/.test(v)?'double':/dot/.test(v)?'dotted':/dash/.test(v)?'dashed':'solid')+' '+(/^[0-9a-f]{6}$/i.test(c)?'#'+c:'#000');}
    function pPr(e,th){
      const o={};if(!e)return o;
      for(const n of kids(e)){
        switch(n.localName){
          case 'pStyle':o.style=wv(n,'val','');break;
          case 'jc':o.jc=wv(n,'val','left');break;
          case 'spacing':{const b=n.getAttribute('w:before'),a=n.getAttribute('w:after'),l=n.getAttribute('w:line');if(b!==null)o.before=+b;if(a!==null)o.after=+a;if(l!==null){o.line=+l;o.lineRule=wv(n,'lineRule','auto');}
            if(n.getAttribute('w:beforeAutospacing')==='1')o.before=280;if(n.getAttribute('w:afterAutospacing')==='1')o.after=280;break;}
          case 'ind':{const l=n.getAttribute('w:left')||n.getAttribute('w:start'),r=n.getAttribute('w:right')||n.getAttribute('w:end'),f=n.getAttribute('w:firstLine'),h=n.getAttribute('w:hanging');
            if(l!==null)o.indL=+l;if(r!==null)o.indR=+r;if(f!==null){o.first=+f;o.hang=0;}if(h!==null){o.hang=+h;o.first=0;}break;}
          case 'numPr':{const id=kid(n,'numId'),lv=kid(n,'ilvl');if(id)o.numId=wv(id,'val','0');if(lv)o.ilvl=+wv(lv,'val',0);break;}
          case 'shd':{const f=wv(n,'fill','');if(/^[0-9a-f]{6}$/i.test(f))o.shd='#'+f;break;}
          case 'outlineLvl':o.outline=+wv(n,'val',9);break;
          case 'pageBreakBefore':o.pbb=on(n);break;
          case 'pBdr':{o.bdr={};['top','left','bottom','right'].forEach(s=>{const b=borderOf(kid(n,s));if(b)o.bdr[s]=b;});break;}
          case 'rPr':o.markR=rPr(n,th);break;
        }
      }
      return o;
    }
    const merge=(...os)=>Object.assign({},...os.filter(Boolean));

    /* ---------- styles.xml ---------- */
    function parseStyles(d,th){
      const st={byId:{},defR:{sz:11,font:th.minor},defP:{after:0,line:240,lineRule:'auto'},defPara:null,defTable:null};
      if(!d)return st;
      const dd=all(d,'docDefaults')[0];
      if(dd){const r=all(dd,'rPrDefault')[0],p=all(dd,'pPrDefault')[0];st.defR=merge(st.defR,rPr(r&&kid(r,'rPr'),th));st.defP=merge(st.defP,pPr(p&&kid(p,'pPr'),th));}
      all(d,'style').forEach(s=>{
        const id=s.getAttribute('w:styleId'),type=s.getAttribute('w:type');
        const o={type,name:wv(kid(s,'name'),'val',''),based:wv(kid(s,'basedOn'),'val',null),p:pPr(kid(s,'pPr'),th),r:rPr(kid(s,'rPr'),th),tblPr:kid(s,'tblPr'),tcPr:kid(s,'tcPr')};
        st.byId[id]=o;if(s.getAttribute('w:default')==='1'){if(type==='paragraph')st.defPara=id;if(type==='table')st.defTable=id;}
      });
      return st;
    }
    function chain(st,id){const out=[];let g=0;while(id&&st.byId[id]&&g++<20){out.unshift(st.byId[id]);id=st.byId[id].based;}return out;}
    function styleP(st,id){return merge(...chain(st,id).map(s=>s.p));}
    function styleR(st,id){return merge(...chain(st,id).map(s=>s.r));}

    /* ---------- numbering.xml ---------- */
    function parseNumbering(d,th){
      const abs={},nums={};if(!d)return {abs,nums};
      all(d,'abstractNum').forEach(a=>{const lv={};kids(a,'lvl').forEach(l=>{lv[+l.getAttribute('w:ilvl')]={fmt:wv(kid(l,'numFmt'),'val','decimal'),text:wv(kid(l,'lvlText'),'val',''),start:+wv(kid(l,'start'),'val',1),p:pPr(kid(l,'pPr'),th),r:rPr(kid(l,'rPr'),th)};});abs[a.getAttribute('w:abstractNumId')]=lv;});
      all(d,'num').forEach(n=>{const ov={};kids(n,'lvlOverride').forEach(o=>{const so=kid(o,'startOverride');if(so)ov[+o.getAttribute('w:ilvl')]=+wv(so,'val',1);});nums[n.getAttribute('w:numId')]={abs:wv(kid(n,'abstractNumId'),'val',''),ov};});
      return {abs,nums};
    }
    const ROMAN=n=>{let r='',v=[[1000,'m'],[900,'cm'],[500,'d'],[400,'cd'],[100,'c'],[90,'xc'],[50,'l'],[40,'xl'],[10,'x'],[9,'ix'],[5,'v'],[4,'iv'],[1,'i']];for(const [a,b] of v)while(n>=a){r+=b;n-=a;}return r;};
    const ALPHA=n=>{let s='';while(n>0){s=String.fromCharCode(97+(n-1)%26)+s;n=Math.floor((n-1)/26);}return s;};
    function fmtNum(n,f){switch(f){case 'lowerLetter':return ALPHA(n);case 'upperLetter':return ALPHA(n).toUpperCase();case 'lowerRoman':return ROMAN(n);case 'upperRoman':return ROMAN(n).toUpperCase();case 'decimalZero':return (n<10?'0':'')+n;case 'none':return '';default:return String(n);}}
    const BULLET={'\uf0b7':'•','\uf0a7':'▪','\uf0d8':'➢','\uf0fc':'✓','\uf076':'❖','\uf0a8':'◆','\uf06e':'■','\uf0e8':'➔','o':'◦','§':'▪','':'•'};

    /* ---------- Ảnh: TIFF, EMF/WMF có bitmap nhúng ---------- */
    function dibToCanvas(u8,off,maxLen){
      const dv=new DataView(u8.buffer,u8.byteOffset+off,Math.min(maxLen,u8.length-off));
      const hs=dv.getUint32(0,true);if(hs<12||hs>124)return null;
      let w,h,bpp,comp=0,clrUsed=0;
      if(hs===12){w=dv.getUint16(4,true);h=dv.getInt16(6,true);bpp=dv.getUint16(10,true);}
      else{w=dv.getInt32(4,true);h=dv.getInt32(8,true);bpp=dv.getUint16(14,true);comp=dv.getUint32(16,true);clrUsed=dv.getUint32(32,true);}
      if(!(w>0&&w<12000&&Math.abs(h)>0&&Math.abs(h)<12000))return null;
      if(comp!==0&&comp!==3)return null;
      const top=h<0,H=Math.abs(h),pal=[],ncol=bpp<=8?(clrUsed||1<<bpp):0,ps=hs===12?3:4;
      let p=hs+(comp===3&&hs===40?12:0);
      for(let i=0;i<ncol;i++){pal.push([dv.getUint8(p+i*ps+2),dv.getUint8(p+i*ps+1),dv.getUint8(p+i*ps)]);}
      p+=ncol*ps;
      const stride=Math.floor((w*bpp+31)/32)*4;if(p+stride*H>dv.byteLength)return null;
      const cv=document.createElement('canvas');cv.width=w;cv.height=H;const cx=cv.getContext('2d'),img=cx.createImageData(w,H),o=img.data;
      for(let y=0;y<H;y++){
        const row=p+(top?y:H-1-y)*stride;
        for(let x=0;x<w;x++){
          let r,g,b,i=(y*w+x)*4;
          if(bpp===24){const q=row+x*3;b=dv.getUint8(q);g=dv.getUint8(q+1);r=dv.getUint8(q+2);}
          else if(bpp===32){const q=row+x*4;b=dv.getUint8(q);g=dv.getUint8(q+1);r=dv.getUint8(q+2);}
          else if(bpp===16){const v=dv.getUint16(row+x*2,true);r=((v>>10)&31)*8;g=((v>>5)&31)*8;b=(v&31)*8;}
          else{const bit=x*bpp,byte=dv.getUint8(row+(bit>>3)),idx=(byte>>(8-bpp-(bit&7)))&((1<<bpp)-1),c=pal[idx]||[0,0,0];r=c[0];g=c[1];b=c[2];}
          o[i]=r;o[i+1]=g;o[i+2]=b;o[i+3]=255;
        }
      }
      cx.putImageData(img,0,0);return cv;
    }
    function metafileBitmap(u8){
      try{
        const dv=new DataView(u8.buffer,u8.byteOffset,u8.length);let best=null;
        if(u8.length>88&&dv.getUint32(0,true)===1&&dv.getUint32(40,true)===0x464D4520){          // EMF
          let p=0;
          while(p+8<=u8.length){
            const type=dv.getUint32(p,true),size=dv.getUint32(p+4,true);if(size<8||p+size>u8.length)break;
            let bmi=-1,bits=-1;
            if(type===81&&size>=80){bmi=dv.getUint32(p+48,true);bits=dv.getUint32(p+56,true);}            // STRETCHDIBITS
            else if((type===76||type===77)&&size>=100){bmi=dv.getUint32(p+84,true);bits=dv.getUint32(p+92,true);}  // BITBLT / STRETCHBLT
            if(bmi>0&&bits>0){const c=dibToCanvas(u8,p+bmi,size-bmi);if(c&&(!best||c.width*c.height>best.width*best.height))best=c;}
            if(type===14)break;p+=size;
          }
        }else{                                                                                    // WMF (có thể có đầu "placeable")
          let p=dv.getUint32(0,true)===0x9AC6CDD7?22:0;const hsz=dv.getUint16(p+2,true)*2;p+=hsz;
          while(p+6<=u8.length){
            const size=dv.getUint32(p,true)*2,fn=dv.getUint16(p+4,true);if(size<6||p+size>u8.length)break;
            let off=-1;if(fn===0x0F43)off=p+6+22;else if(fn===0x0B41)off=p+6+20;else if(fn===0x0941)off=p+6+16;
            if(off>0){const c=dibToCanvas(u8,off,size-(off-p));if(c&&(!best||c.width*c.height>best.width*best.height))best=c;}
            if(fn===0)break;p+=size;
          }
        }
        return best;
      }catch(_){return null;}
    }
    async function imageUrl(ctx,path){
      if(ctx.img[path]!==undefined)return ctx.img[path];
      const f=ctx.zip.file(path);if(!f)return (ctx.img[path]=null);
      const u8=await f.async('uint8array');let ext=(path.match(/\.([a-z0-9]+)$/i)||[,''])[1].toLowerCase();
      {const sn=window.easySniffImg?easySniffImg(u8):'';if(sn&&sn!=='gz')ext=sn;else if(sn==='gz'&&/^(emz|wmz)$/.test(ext)){}}   /* v3.27: nhận loại ảnh theo nội dung (đuôi .tmp…) */
      let url=null,kind='img';
      try{
        if(/^(png|jpe?g|gif|bmp|webp|svg)$/.test(ext)){
          const mime={png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',gif:'image/gif',bmp:'image/bmp',webp:'image/webp',svg:'image/svg+xml'}[ext];
          url='data:'+mime+';base64,'+easyU8ToBase64(u8);
        }else if(/^tiff?$/.test(ext)&&window.UTIF){
          const ab=u8.buffer.slice(u8.byteOffset,u8.byteOffset+u8.length),ifds=UTIF.decode(ab);UTIF.decodeImage(ab,ifds[0],ifds);
          const rgba=UTIF.toRGBA8(ifds[0]),cv=document.createElement('canvas');cv.width=ifds[0].width;cv.height=ifds[0].height;
          const id=cv.getContext('2d').createImageData(cv.width,cv.height);id.data.set(rgba);cv.getContext('2d').putImageData(id,0,0);url=cv.toDataURL('image/png');
        }else if(/^(emf|wmf|emz|wmz)$/.test(ext)){
          const z=/z$/.test(ext);let m8=u8;if(z){try{m8=window.pako?pako.ungzip(u8):null;}catch(_){m8=null;}}
          const c=z?null:metafileBitmap(u8);
          if(c){url=c.toDataURL('image/png');kind='meta-bitmap';}
          else{const d=m8&&window.easyMetaPng?easyMetaPng(m8):null;   /* v3.27: tự vẽ EMF/WMF (công thức MathType, bảng Excel dán vào…) thay cho khung giả */
            if(d){url=d;kind='meta-render';}else{kind='vector';}}
        }
      }catch(e){console.warn('Word: ảnh lỗi',path,e);}
      return (ctx.img[path]={url,kind});
    }

    /* ---------- Dựng HTML ---------- */
    function runCss(r){
      const c=[];
      if(r.b)c.push('font-weight:700');if(r.i)c.push('font-style:italic');
      const td=[];if(r.u)td.push('underline');if(r.s)td.push('line-through');if(td.length)c.push('text-decoration:'+td.join(' '));
      if(r.color)c.push('color:'+r.color);
      if(r.sz)c.push('font-size:'+(r.va==='superscript'||r.va==='subscript'?r.sz*0.66:r.sz)+'pt');
      if(r.hl)c.push('background:'+r.hl);else if(r.shd)c.push('background:'+r.shd);
      if(r.font)c.push('font-family:"'+r.font.replace(/["\\]/g,'')+'",'+fontFallback(r.font));
      if(r.va==='superscript')c.push('vertical-align:super');else if(r.va==='subscript')c.push('vertical-align:sub');
      if(r.caps)c.push('text-transform:uppercase');if(r.sc)c.push('font-variant:small-caps');
      return c.join(';');
    }
    function fontFallback(f){
      if(/times|cambria|georgia|garamond|serif|vni-times/i.test(f))return '"Liberation Serif","Noto Serif",Georgia,serif';
      if(/courier|consol|mono/i.test(f))return '"Liberation Mono",monospace';
      return 'Carlito,"Liberation Sans",Arial,Roboto,sans-serif';
    }
    function paraCss(p,pxPt){
      const c=[];
      const before=p.before!==undefined?p.before:0,after=p.after!==undefined?p.after:0;
      c.push('margin:'+(before/20)+'pt 0 '+(after/20)+'pt 0');
      if(p.line){if(p.lineRule==='auto')c.push('line-height:'+Math.max(0.8,(p.line/240)*1.15).toFixed(3));else if(p.lineRule==='exact'||p.lineRule==='atLeast')c.push((p.lineRule==='exact'?'line-height:':'min-height:')+(p.line/20)+'pt');}
      const jc=p.jc;if(jc)c.push('text-align:'+({center:'center',right:'right',end:'right',both:'justify',distribute:'justify',left:'left',start:'left'})[jc]||'left');
      const L=(p.indL||0)/20,R=(p.indR||0)/20;if(L)c.push('padding-left:'+L+'pt');if(R)c.push('padding-right:'+R+'pt');
      if(p.first)c.push('text-indent:'+(p.first/20)+'pt');else if(p.hang)c.push('text-indent:-'+(p.hang/20)+'pt');
      if(p.shd)c.push('background:'+p.shd);
      if(p.bdr)Object.keys(p.bdr).forEach(s=>{if(p.bdr[s]!=='none')c.push('border-'+s+':'+p.bdr[s]+';padding-'+s+':2pt');});
      return c.join(';');
    }
    function makeCtx(base){return Object.assign({counters:{},footnotes:[],unsup:{chart:0,smart:0,vector:0},fld:0},base);}

    async function renderBlocks(ctx,container,parent){
      for(const n of kids(container)){
        const t=n.localName;
        if(t==='p')parent.appendChild(await renderPara(ctx,n));
        else if(t==='tbl')parent.appendChild(await renderTable(ctx,n));
        else if(t==='sdt'){const c=kid(n,'sdtContent');if(c)await renderBlocks(ctx,c,parent);}
        else if(t==='customXml'||t==='smartTag')await renderBlocks(ctx,n,parent);
        else if(t==='AlternateContent'){const ch=kid(n,'Choice')||kid(n,'Fallback');if(ch)await renderBlocks(ctx,ch,parent);}
      }
    }
    async function renderPara(ctx,p){
      const st=ctx.styles,own=pPr(kid(p,'pPr'),ctx.theme),sid=own.style||st.defPara;
      const sp=styleP(st,sid),sr=styleR(st,sid);
      const P=merge(st.defP,sp,own);
      const s=st.byId[sid],nm=(s&&s.name||'').toLowerCase();
      let tag='p';const hm=nm.match(/^heading\s*(\d)/)||(/^title$/.test(nm)?[0,'1']:null);const ol=P.outline!==undefined&&P.outline<6?P.outline+1:null;
      if(hm)tag='h'+Math.min(6,+hm[1]);else if(ol)tag='h'+ol;
      const e=document.createElement(tag);e.className='owfP';
      const baseR=merge(st.defR,sr);
      e.style.cssText=paraCss(P)+';'+runCss(baseR);
      if(P.pbb){const pb=document.createElement('div');pb.className='owfPb';ctx.pending=pb;}
      /* đánh số */
      if(P.numId&&P.numId!=='0'&&ctx.num.nums[P.numId]){
        const nd=ctx.num.nums[P.numId],lv=ctx.num.abs[nd.abs],ilvl=P.ilvl||0,L=lv&&lv[ilvl];
        if(L){
          const key=nd.abs,cnt=ctx.counters[key]||(ctx.counters[key]=[]);
          for(let k=0;k<=ilvl;k++)if(cnt[k]===undefined)cnt[k]=((lv[k]&&(nd.ov[k]!==undefined?nd.ov[k]:lv[k].start))||1)-(k===ilvl?1:0);
          cnt[ilvl]++;cnt.length=ilvl+1;
          let txt=L.fmt==='bullet'?(BULLET[L.text]||(/[\uf000-\uf0ff]/.test(L.text)?'•':L.text||'•')):L.text.replace(/%(\d)/g,(m,d)=>{const k=+d-1;return fmtNum(cnt[k]===undefined?1:cnt[k],(lv[k]||{}).fmt);});
          const ind=merge(L.p,own);const left=(ind.indL!==undefined?ind.indL:(L.p.indL||0))/20,hang=(ind.hang!==undefined?ind.hang:(L.p.hang||360))/20;
          e.style.paddingLeft=left+'pt';e.style.textIndent='-'+hang+'pt';
          const mk=document.createElement('span');mk.className='owfNum';mk.textContent=txt;mk.style.cssText='display:inline-block;min-width:'+hang+'pt;text-indent:0;'+runCss(merge(baseR,L.r,{font:L.fmt==='bullet'?null:L.r.font}));
          e.appendChild(mk);
        }
      }
      await renderInline(ctx,p,e,baseR);
      if(!e.textContent.replace(/\u00a0/g,' ').trim()&&!e.querySelector('img,.owfBox,.owfPh,br'))e.innerHTML+='&nbsp;';
      if(ctx.pending){const w=document.createElement('div');w.appendChild(ctx.pending);ctx.pending=null;w.appendChild(e);return w;}
      return e;
    }
    async function renderInline(ctx,node,out,baseR){
      for(const n of kids(node)){
        const t=n.localName;
        if(t==='r')await renderRun(ctx,n,out,baseR);
        else if(t==='oMath'||t==='oMathPara'){if(window.easyOmml)out.appendChild(easyOmml(n));}   /* v3.14: công thức toán */
        else if(t==='hyperlink'){
          const rid=n.getAttributeNS(NS_R,'id'),rel=rid&&ctx.rels[rid],a=document.createElement('a');
          if(rel&&rel.ext&&/^(https?:|mailto:)/i.test(rel.target)){a.href=rel.target;a.target='_blank';a.rel='noopener noreferrer';}
          a.className='owfA';await renderInline(ctx,n,a,baseR);out.appendChild(a);
        }
        else if(t==='ins'||t==='moveTo'||t==='smartTag'||t==='customXml'||t==='fldSimple'||t==='dir'||t==='bdo')await renderInline(ctx,n,out,baseR);
        else if(t==='sdt'){const c=kid(n,'sdtContent');if(c)await renderInline(ctx,c,out,baseR);}
        else if(t==='AlternateContent'){const ch=kid(n,'Choice')||kid(n,'Fallback');if(ch)await renderInline(ctx,ch,out,baseR);}
      }
    }
    async function renderRun(ctx,r,out,baseR){
      const own=rPr(kid(r,'rPr'),ctx.theme),cs=own.rStyle?styleR(ctx.styles,own.rStyle):null,R=merge(baseR,cs,own);
      if(R.hide)return;
      let span=null;const css=runCss(R);
      const text=s=>{if(ctx.fld===1)return;if(!span){span=document.createElement('span');if(css)span.style.cssText=css;out.appendChild(span);}span.appendChild(document.createTextNode(s));};
      for(const n of kids(r)){
        switch(n.localName){
          case 't':text(n.textContent);break;
          case 'tab':if(ctx.fld!==1){const tb=document.createElement('span');tb.className='owfTab';out.appendChild(tb);span=null;}break;
          case 'br':if(ctx.fld!==1){if(n.getAttribute('w:type')==='page'){const pb=document.createElement('div');pb.className='owfPb';out.appendChild(pb);}else out.appendChild(document.createElement('br'));span=null;}break;
          case 'cr':out.appendChild(document.createElement('br'));span=null;break;
          case 'noBreakHyphen':text('‑');break;
          case 'sym':{const ch=n.getAttribute('w:char')||'';const c=String.fromCharCode(parseInt(ch,16)||0x2022);text(BULLET[c]||(/[\uf000-\uf0ff]/.test(c)?'•':c));break;}
          case 'fldChar':{const ty=n.getAttribute('w:fldCharType');if(ty==='begin')ctx.fld=1;else if(ty==='separate')ctx.fld=2;else if(ty==='end')ctx.fld=0;break;}
          case 'instrText':break;
          case 'footnoteReference':case 'endnoteReference':{
            const id=n.getAttribute('w:id'),k=ctx.footnotes.length+1;ctx.footnotes.push({id,end:n.localName==='endnoteReference'});
            const sup=document.createElement('sup');sup.className='owfFnRef';sup.textContent=String(k);out.appendChild(sup);span=null;break;}
          case 'drawing':{const e=await renderDrawing(ctx,n);if(e){out.appendChild(e);span=null;}break;}
          case 'pict':case 'object':{const e=await renderVml(ctx,n);if(e){out.appendChild(e);span=null;}break;}
          case 'AlternateContent':{const ch=kid(n,'Choice')||kid(n,'Fallback');if(ch){const tmp=document.createElement('span');for(const c of kids(ch)){if(c.localName==='drawing'){const e=await renderDrawing(ctx,c);if(e)tmp.appendChild(e);}else if(c.localName==='pict'){const e=await renderVml(ctx,c);if(e)tmp.appendChild(e);}}if(tmp.childNodes.length){out.appendChild(tmp);span=null;}}break;}
        }
      }
    }
    function placeholder(w,h,label){
      const d=document.createElement('span');d.className='owfPh';d.style.width=Math.max(60,w)+'px';d.style.height=Math.max(40,h)+'px';d.textContent=label;return d;
    }
    async function renderDrawing(ctx,dr){
      const inl=kid(dr,'inline'),anc=kid(dr,'anchor'),box=inl||anc;if(!box)return null;
      const ext=kid(box,'extent'),w=ext?Math.round(+ext.getAttribute('cx')/EMU):200,h=ext?Math.round(+ext.getAttribute('cy')/EMU):150;
      const gd=all(box,'graphicData')[0],uri=gd&&gd.getAttribute('uri')||'';
      let e=null;
      if(/picture/.test(uri)){
        const blip=all(gd,'blip')[0],rid=blip&&(blip.getAttributeNS(NS_R,'embed')||blip.getAttributeNS(NS_R,'link')),rel=rid&&ctx.rels[rid];
        if(rel&&!rel.ext){const im=await imageUrl(ctx,rel.target);e=imgEl(ctx,im,w,h);}
      }else if(/wordprocessingShape/.test(uri)){e=await renderWps(ctx,kid(gd,'wsp')||all(gd,'wsp')[0],w,h);}
      else if(/wordprocessingGroup/.test(uri)){
        const g=document.createElement('span');g.className='owfBox owfGrp';g.style.width=w+'px';
        for(const c of all(gd,'wsp'))if(!c.closest||true){const b=await renderWps(ctx,c,null,null);if(b)g.appendChild(b);}
        for(const pic of all(gd,'pic')){const blip=all(pic,'blip')[0],rid=blip&&blip.getAttributeNS(NS_R,'embed'),rel=rid&&ctx.rels[rid];if(rel){const x=all(pic,'ext')[0];const im=await imageUrl(ctx,rel.target);const ee=imgEl(ctx,im,x?+x.getAttribute('cx')/EMU:w,x?+x.getAttribute('cy')/EMU:h);if(ee)g.appendChild(ee);}}
        e=g.childNodes.length?g:null;
      }else if(/chart/.test(uri)){
        let svg=null;try{const c=all(gd,'chart')[0],rid=c&&c.getAttributeNS(NS_R,'id'),rel=rid&&ctx.rels[rid],f=rel&&ctx.zip.file(rel.target);if(f&&window.easyChartSvg)svg=easyChartSvg(xml(await f.async('string')),w,h,ctx.theme);}catch(_){}
        if(svg){e=document.createElement('span');e.className='owfChart';e.style.cssText='display:inline-block;max-width:100%;width:'+w+'px;aspect-ratio:'+w+' / '+h;e.innerHTML=svg;const s=e.firstChild;if(s){s.setAttribute('width','100%');s.setAttribute('height','100%');}}
        else{ctx.unsup.chart++;e=placeholder(w,h,'📊 '+T('Biểu đồ — mở bằng Word để xem'));}
      }
      else if(/diagram/.test(uri)){ctx.unsup.smart++;e=placeholder(w,h,'▧ SmartArt');}
      if(!e)return null;
      if(anc){
        const ph=kid(anc,'positionH'),al=ph&&kid(ph,'align'),off=ph&&kid(ph,'posOffset');
        const wrapNone=!!kid(anc,'wrapNone'),wrapTB=!!kid(anc,'wrapTopAndBottom');
        let side=al?al.textContent:(off&&+off.textContent/EMU>ctx.pageInner/2-w/2?'right':'left');
        const wr=document.createElement('span');wr.className='owfFloat';
        if(wrapTB||side==='center'){wr.style.cssText='display:block;text-align:'+(side==='center'?'center':side==='right'?'right':'left')+';margin:4pt 0';}
        else{wr.style.cssText='float:'+(side==='right'||side==='outside'?'right':'left')+';margin:'+(side==='right'?'2pt 0 4pt 9pt':'2pt 9pt 4pt 0');}
        if(wrapNone&&anc.getAttribute('behindDoc')==='1')wr.style.opacity='.95';
        wr.appendChild(e);return wr;
      }
      return e;
    }
    function imgEl(ctx,im,w,h){
      if(!im)return null;
      if(im.kind==='vector'||!im.url){ctx.unsup.vector++;return placeholder(w,h,'⬚ '+T('Hình vector (EMF/WMF) — mở bằng Word để xem'));}
      const i=document.createElement('img');i.src=im.url;i.alt='';i.className='owfImg';i.style.width=Math.round(w)+'px';if(im.kind==='meta-render')i.style.verticalAlign='middle';   /* v3.27: công thức/hình vector căn giữa dòng chữ */i.style.aspectRatio=Math.max(1,w)+' / '+Math.max(1,h);
      return i;
    }
    async function renderWps(ctx,wsp,w,h){
      if(!wsp)return null;
      const sp=kid(wsp,'spPr'),xf=sp&&kid(sp,'xfrm'),xe=xf&&kid(xf,'ext');
      if(w===null&&xe){w=+xe.getAttribute('cx')/EMU;h=+xe.getAttribute('cy')/EMU;}
      const box=document.createElement('span');box.className='owfBox';box.style.width=Math.round(w||200)+'px';box.style.minHeight=Math.round(h||40)+'px';
      const fill=sp&&kid(sp,'solidFill'),ln=sp&&kid(sp,'ln'),nofill=sp&&kid(sp,'noFill');
      const clr=x=>{const c=x&&(kid(x,'srgbClr'));if(c)return '#'+c.getAttribute('val');const s=x&&kid(x,'schemeClr');if(s){const v=s.getAttribute('val');return '#'+(ctx.theme[{tx1:'dk1',bg1:'lt1',tx2:'dk2',bg2:'lt2'}[v]||v]||'000000');}return null;};
      const st=kid(wsp,'style');
      let bg=fill?clr(fill):null;if(!bg&&!nofill&&st){const fr=kid(st,'fillRef');if(fr&&+fr.getAttribute('idx')>0)bg=clr(fr);}
      let bd=null;if(ln&&kid(ln,'noFill'))bd='none';else if(ln&&kid(ln,'solidFill'))bd=clr(kid(ln,'solidFill'));else if(st){const lr=kid(st,'lnRef');if(lr&&+lr.getAttribute('idx')>0)bd=clr(lr);}
      if(bg)box.style.background=bg;box.style.border=bd==='none'?'none':'1px solid '+(bd||'#444');
      const geom=sp&&kid(sp,'prstGeom');if(geom&&/round/.test(geom.getAttribute('prst')||''))box.style.borderRadius='10px';if(geom&&geom.getAttribute('prst')==='ellipse')box.style.borderRadius='50%';
      const tx=all(wsp,'txbxContent')[0];
      if(tx){const inner=document.createElement('span');inner.className='owfBoxIn';const fr=document.createElement('div');await renderBlocks(ctx,tx,fr);inner.appendChild(fr);box.appendChild(inner);}
      return box;
    }
    async function renderVml(ctx,pict){
      const shape=all(pict,'shape')[0]||all(pict,'rect')[0]||all(pict,'roundrect')[0];
      const style=(shape&&shape.getAttribute('style'))||'',num=k=>{const m=style.match(new RegExp(k+'\\s*:\\s*([\\d.]+)(pt|in|px|cm|mm)?'));if(!m)return null;const v=+m[1],u=m[2]||'px';return v*({pt:96/72,in:96,px:1,cm:96/2.54,mm:96/25.4})[u];};
      const w=num('width')||200,h=num('height')||120;
      const id=all(pict,'imagedata')[0];
      if(id){const rid=id.getAttributeNS(NS_R,'id')||id.getAttribute('r:id'),rel=rid&&ctx.rels[rid];if(rel&&!rel.ext){const im=await imageUrl(ctx,rel.target);return imgEl(ctx,im,w,h);}}
      const tx=all(pict,'txbxContent')[0];
      if(tx){const box=document.createElement('span');box.className='owfBox';box.style.width=Math.round(w)+'px';const fc=shape&&shape.getAttribute('fillcolor');if(fc&&/^#?[0-9a-f]{6}$/i.test(fc))box.style.background=fc[0]==='#'?fc:'#'+fc;
        const inner=document.createElement('span');inner.className='owfBoxIn';const fr=document.createElement('div');await renderBlocks(ctx,tx,fr);inner.appendChild(fr);box.appendChild(inner);return box;}
      return null;
    }

    /* ---------- Bảng ---------- */
    function tblBorders(n){const o={};if(!n)return o;['top','left','bottom','right','insideH','insideV','start','end'].forEach(s=>{const b=borderOf(kid(n,s));if(b)o[s==='start'?'left':s==='end'?'right':s]=b;});return o;}
    async function renderTable(ctx,tbl){
      const pr=kid(tbl,'tblPr'),sid=wv(pr&&kid(pr,'tblStyle'),'val',ctx.styles.defTable);
      let B={};chain(ctx.styles,sid).forEach(s=>{if(s.tblPr)B=merge(B,tblBorders(kid(s.tblPr,'tblBorders')));});
      B=merge(B,tblBorders(pr&&kid(pr,'tblBorders')));
      const styleRun=merge(...chain(ctx.styles,sid).map(s=>s.r)),styleP2=merge(...chain(ctx.styles,sid).map(s=>s.p));
      const grid=kids(kid(tbl,'tblGrid'),'gridCol').map(g=>+g.getAttribute('w:w')*TW);
      const wrap=document.createElement('div');wrap.className='owfTblWrap';
      const t=document.createElement('table');t.className='owfTbl';
      const jc=wv(pr&&kid(pr,'jc'),'val','');if(jc==='center')t.style.margin='4pt auto';else if(jc==='right'||jc==='end')t.style.marginLeft='auto';
      if(grid.length){const tot=grid.reduce((a,b)=>a+b,0)||1,cg=document.createElement('colgroup');grid.forEach(w=>{const c=document.createElement('col');c.style.width=(w/tot*100).toFixed(3)+'%';cg.appendChild(c);});t.appendChild(cg);t.style.width=Math.round(tot)+'px';}   // cột theo tỉ lệ → điện thoại co bảng vừa màn hình
      const rows=kids(tbl,'tr'),tb=document.createElement('tbody');t.appendChild(tb);
      const open=[];               // ô đang gộp dọc theo cột lưới
      const nR=rows.length;
      for(let ri=0;ri<nR;ri++){
        const tr=document.createElement('tr'),trPr=kid(rows[ri],'trPr'),th=trPr&&kid(trPr,'trHeight');
        if(th)tr.style.height=Math.round(+th.getAttribute('w:val')*TW)+'px';
        let col=0;
        for(const tc of kids(rows[ri]).flatMap(n=>n.localName==='sdt'?kids(kid(n,'sdtContent'),'tc'):[n]).filter(n=>n.localName==='tc')){
          const tcPr=kid(tc,'tcPr'),span=+wv(tcPr&&kid(tcPr,'gridSpan'),'val',1),vm=tcPr&&kid(tcPr,'vMerge');
          if(vm&&wv(vm,'val','continue')!=='restart'){const o=open[col];if(o){o.rowSpan=(o.rowSpan||1)+1;}col+=span;continue;}
          const td=document.createElement('td');if(span>1)td.colSpan=span;
          const cb=tblBorders(tcPr&&kid(tcPr,'tcBorders')),isTop=ri===0,isBot=ri===nR-1;
          const pick=(s,inner,edge)=>cb[s]||(edge?B[s]:B[inner])||'';
          const css=[];
          [['top',isTop,'insideH'],['bottom',isBot,'insideH']].forEach(([s,edge,inner])=>{const v=pick(s,inner,edge);if(v)css.push('border-'+s+':'+v);});
          const firstCol=col===0,lastCol=col+span>=Math.max(grid.length,1);
          [['left',firstCol,'insideV'],['right',lastCol,'insideV']].forEach(([s,edge,inner])=>{const v=pick(s,inner,edge);if(v)css.push('border-'+s+':'+v);});
          const shd=tcPr&&kid(tcPr,'shd'),fill=shd&&shd.getAttribute('w:fill');if(fill&&/^[0-9a-f]{6}$/i.test(fill))css.push('background:#'+fill);
          const va=wv(tcPr&&kid(tcPr,'vAlign'),'val','');if(va)css.push('vertical-align:'+({center:'middle',bottom:'bottom',top:'top'})[va]);
          td.style.cssText=css.join(';');
          const sub=makeCtx(Object.assign({},ctx,{styles:Object.assign({},ctx.styles,{defP:merge(ctx.styles.defP,styleP2,{after:styleP2.after!==undefined?styleP2.after:0}),defR:merge(ctx.styles.defR,styleRun)})}));
          sub.counters=ctx.counters;sub.footnotes=ctx.footnotes;sub.unsup=ctx.unsup;
          await renderBlocks(sub,tc,td);
          tr.appendChild(td);
          for(let k=0;k<span;k++)open[col+k]=vm?td:null;
          col+=span;
        }
        tb.appendChild(tr);
      }
      wrap.appendChild(t);return wrap;
    }

    /* ---------- Toàn tài liệu ---------- */
    async function renderDocx(buf){
      const zip=await JSZip.loadAsync(buf);
      const docPath=(()=>{const ct=zip.file('[Content_Types].xml');return 'word/document.xml';})();
      const f=zip.file(docPath);if(!f)throw new Error('Không có word/document.xml');
      const th=parseTheme(zip.file('word/theme/theme1.xml')?xml(await zip.file('word/theme/theme1.xml').async('string')):null);
      const styles=parseStyles(zip.file('word/styles.xml')?xml(await zip.file('word/styles.xml').async('string')):null,th);
      const num=parseNumbering(zip.file('word/numbering.xml')?xml(await zip.file('word/numbering.xml').async('string')):null,th);
      const doc=xml(await f.async('string')),body=all(doc,'body')[0],rels=await readRels(zip,docPath);
      const sect=kid(body,'sectPr')||all(body,'sectPr').pop();
      const pg=sect&&kid(sect,'pgSz'),mar=sect&&kid(sect,'pgMar');
      const pageW=pg?+pg.getAttribute('w:w')*TW:816,mL=mar?+mar.getAttribute('w:left')*TW:96,mR=mar?+mar.getAttribute('w:right')*TW:96,mT=mar?+mar.getAttribute('w:top')*TW:96,mB=mar?+mar.getAttribute('w:bottom')*TW:96;
      const ctx=makeCtx({zip,theme:th,styles,num,rels,img:{},pageInner:pageW-mL-mR});
      const page=document.createElement('div');page.className='owfPage';
      page.style.setProperty('--pw',Math.round(pageW)+'px');page.style.setProperty('--pad',Math.round(mT)+'px '+Math.round(mR)+'px '+Math.round(mB)+'px '+Math.round(mL)+'px');
      page.style.fontFamily='"'+(styles.defR.font||th.minor)+'",'+fontFallback(styles.defR.font||th.minor);page.style.fontSize=(styles.defR.sz||11)+'pt';
      /* header / footer */
      const hf=async(kind)=>{
        if(!sect)return null;const refs=kids(sect,kind+'Reference');const titlePg=!!kid(sect,'titlePg');
        const ref=(titlePg&&refs.find(r=>r.getAttribute('w:type')==='first'))||refs.find(r=>r.getAttribute('w:type')==='default')||refs[0];
        if(!ref)return null;const rel=rels[ref.getAttributeNS(NS_R,'id')];if(!rel)return null;const hfF=zip.file(rel.target);if(!hfF)return null;
        const d=xml(await hfF.async('string')),box=document.createElement('div');box.className=kind==='header'?'owfHdr':'owfFtr';
        const hctx=makeCtx(Object.assign({},ctx,{rels:await readRels(zip,rel.target)}));hctx.unsup=ctx.unsup;hctx.img=ctx.img;
        await renderBlocks(hctx,d.documentElement,box);
        return box.textContent.trim()||box.querySelector('img,.owfBox')?box:null;
      };
      const H=await hf('header');if(H)page.appendChild(H);
      const main=document.createElement('div');main.className='owfBody';await renderBlocks(ctx,body,main);page.appendChild(main);
      /* chú thích cuối trang */
      if(ctx.footnotes.length){
        const parts={};for(const k of ['footnotes','endnotes']){const ff=zip.file('word/'+k+'.xml');if(ff)parts[k]=xml(await ff.async('string'));}
        const box=document.createElement('div');box.className='owfNotes';const h=document.createElement('div');h.className='owfNotesH';h.textContent=T('Chú thích');box.appendChild(h);
        let i=0;for(const fn of ctx.footnotes){i++;const d=parts[fn.end?'endnotes':'footnotes'];if(!d)continue;const node=all(d,fn.end?'endnote':'footnote').find(x=>x.getAttribute('w:id')===fn.id);if(!node)continue;
          const row=document.createElement('div');row.className='owfNote';const n=document.createElement('sup');n.textContent=String(i);row.appendChild(n);
          const sctx=makeCtx(Object.assign({},ctx));sctx.footnotes=[];await renderBlocks(sctx,node,row);row.querySelectorAll('.owfFnRef').forEach(x=>x.remove());box.appendChild(row);}
        page.appendChild(box);
      }
      const F=await hf('footer');if(F)page.appendChild(F);
      return {page,unsup:ctx.unsup};
    }

    /* ---------- Gắn vào app ---------- */
    let basicHtml=null,lastBuf=null,seq=0;
    async function owFidRender(buf){
      const my=++seq,doc=$('ovDoc');if(!doc||!doc.classList.contains('ow'))return;
      lastBuf=buf;if(typeof ofEditing!=='undefined'&&ofEditing)return;
      if(basicHtml===null||doc.dataset.owfDoc!==String(officeDocumentId))basicHtml=doc.innerHTML;
      let r;try{r=await renderDocx(buf.slice?buf.slice(0):buf);}catch(e){console.warn('Word gốc: không dựng được, giữ bản cơ bản',e);return;}
      if(my!==seq||!doc.classList.contains('ow')||(typeof ofEditing!=='undefined'&&ofEditing))return;
      doc.innerHTML='';doc.appendChild(r.page);doc.classList.add('owfid');doc.dataset.owfDoc=String(officeDocumentId);
      const un=[];if(r.unsup.chart)un.push(r.unsup.chart+' '+T('biểu đồ'));if(r.unsup.smart)un.push(r.unsup.smart+' '+T('SmartArt'));if(r.unsup.vector)un.push(r.unsup.vector+' '+T('hình vector EMF/WMF'));
      const m=$('ovMsg');if(m)m.textContent=T('Bản xem giống file gốc (màu, cỡ chữ, bảng, ảnh, header/footer). Bấm Sửa sẽ chuyển sang chế độ sửa cơ bản.')+(un.length?' '+T('Chưa hiển thị được: {list}').replace('{list}',un.join(', ')):'');
      try{if(typeof owSyncCards==='function')owSyncCards();}catch(_){}
    }
    function owFidToBasic(){
      const doc=$('ovDoc');if(!doc||!doc.classList.contains('owfid'))return;
      seq++;doc.classList.remove('owfid');if(basicHtml!==null)doc.innerHTML=basicHtml;
      try{if(typeof owSyncCards==='function')owSyncCards();}catch(_){}
    }
    function owFidBack(){
      const doc=$('ovDoc');
      if(!doc||!doc.classList.contains('ow')||!lastBuf||(typeof ofDirty!=='undefined'&&ofDirty))return;
      owFidRender(lastBuf);
    }
    window.owFidRender=owFidRender;window.owFidToBasic=owFidToBasic;window.owFidBack=owFidBack;
    window.owFidReset=()=>{basicHtml=null;lastBuf=null;seq++;};
    window.easyOwFid={renderDocx,metafileBitmap,dibToCanvas,i18n:i18nAssign};
  })();
  /* ================= HẾT v2.94 WORD GIỐNG BẢN GỐC ================= */
  /* ================= v2.94: BIỂU ĐỒ TRONG WORD / EXCEL =================
     Vẽ lại biểu đồ từ số liệu ĐÃ LƯU SẴN trong file (c:numCache / c:strCache) — không cần tính lại công thức.
     Hỗ trợ: cột, thanh ngang (gộp / chồng / chồng 100%), đường, vùng, tròn, vành khuyên, phân tán. Loại khác → trả null (nơi gọi hiện khung). */
  (function(){
    'use strict';
    const all=(e,n)=>e?[...e.getElementsByTagNameNS('*',n)]:[];
    const kid=(e,n)=>{if(!e)return null;for(const c of e.childNodes)if(c.nodeType===1&&c.localName===n)return c;return null;};
    const kids=(e,n)=>e?[...e.childNodes].filter(c=>c.nodeType===1&&(!n||c.localName===n)):[];
    const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
    const PAL=['#4472C4','#ED7D31','#A5A5A5','#FFC000','#5B9BD5','#70AD47','#264478','#9E480E','#636363','#997300'];
    function cache(ref){
      if(!ref)return [];
      const c=all(ref,'strCache')[0]||all(ref,'numCache')[0]||all(ref,'strLit')[0]||all(ref,'numLit')[0];
      if(!c)return [];const n=+(kid(kid(c,'ptCount')||c,'')?0:0)||0;
      const pts=kids(c,'pt'),cnt=kid(c,'ptCount'),N=cnt?+cnt.getAttribute('val'):pts.length,out=new Array(N).fill(null);
      pts.forEach(p=>{const i=+p.getAttribute('idx'),v=kid(p,'v');if(v&&i<N)out[i]=v.textContent;});
      return out;
    }
    function colorOf(sp,theme,i){
      const f=sp&&(kid(sp,'solidFill')||(kid(sp,'ln')&&kid(kid(sp,'ln'),'solidFill')));
      const s=f&&kid(f,'srgbClr');if(s)return '#'+s.getAttribute('val');
      const sc=f&&kid(f,'schemeClr');if(sc&&theme){const v=sc.getAttribute('val');if(theme[v])return '#'+theme[v];}
      if(theme&&theme['accent'+(i%6+1)])return '#'+theme['accent'+(i%6+1)];
      return PAL[i%PAL.length];
    }
    function nice(max,min){
      if(max===min){max=max+1;min=min-1;}
      const span=max-min,step0=Math.pow(10,Math.floor(Math.log10(span/5))),steps=[1,2,2.5,5,10].map(k=>k*step0),step=steps.find(s=>span/s<=6)||steps[steps.length-1];
      return {lo:Math.floor(min/step)*step,hi:Math.ceil(max/step)*step,step};
    }
    const fmt=v=>{const a=Math.abs(v);return a>=1e6?(v/1e6).toFixed(a>=1e7?0:1)+'M':a>=1e4?(v/1e3).toFixed(0)+'k':(+v.toFixed(2)).toLocaleString();};
    /* v3.06: trục ngày (serial Excel) → mmm-yy */
    const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    function dateCats(a){
      if(!a.length||!a.every(c=>c!==null&&/^\d+(\.\d+)?$/.test(String(c))&&+c>=20000&&+c<=90000))return a;
      return a.map(c=>{const d=new Date(Math.round((+c-25569)*864e5));return MON[d.getUTCMonth()]+'-'+String(d.getUTCFullYear()).slice(2);});
    }
    /* v3.06: nhãn số liệu (showVal + numFmt) và bố cục tay của khung chú thích / vùng vẽ */
    function dlOf(s,g){
      const d=kid(s,'dLbls')||kid(g,'dLbls');if(!d)return null;
      const sv=kid(d,'showVal');if(!sv||sv.getAttribute('val')==='0')return null;
      const nf=kid(d,'numFmt'),ps=kid(d,'dLblPos');
      return {code:nf?nf.getAttribute('formatCode')||'':'',pos:ps?ps.getAttribute('val'):''};
    }
    function fmtL(v,code,dflt){
      if(v==null||!isFinite(v))return '';
      if(/;;/.test(code||'')&&v<=0)return '';
      if(/#,##0\.0/.test(code||''))return (+v.toFixed(1)).toLocaleString('en-US',{minimumFractionDigits:1});
      if(/#,##0|^0$/.test(code||''))return Math.round(v).toLocaleString('en-US');
      return dflt(v);
    }
    function manLay(el){
      const m=el&&all(el,'manualLayout')[0];if(!m)return null;
      const g=n=>{const e=kid(m,n);return e?+e.getAttribute('val'):NaN;};
      const r={x:g('x'),y:g('y'),w:g('w'),h:g('h')};
      return isFinite(r.x)&&isFinite(r.y)&&isFinite(r.w)&&isFinite(r.h)?r:null;
    }
    function render(doc,W,H,theme){
      const plot=all(doc,'plotArea')[0];if(!plot)return null;
      const group=kids(plot).find(n=>/Chart$/.test(n.localName));if(!group)return null;
      const kind=group.localName.replace(/3D/,'');
      if(!/^(barChart|lineChart|areaChart|pieChart|doughnutChart|scatterChart)$/.test(kind))return null;
      const sers=kids(group,'ser').map((s,i)=>{
        const name=(cache(kid(s,'tx'))[0])||((kid(kid(s,'tx'),'v')||{}).textContent)||('Series '+(i+1));
        const cats=cache(kid(s,'cat')||kid(s,'xVal')),vals=cache(kid(s,'val')||kid(s,'yVal')).map(v=>v===null||v===''||!isFinite(+v)?null:+v);
        return {name,cats,vals,lbl:dlOf(s,group),color:colorOf(kid(s,'spPr'),theme,i),dpts:kids(s,'dPt').map(d=>({i:+(kid(d,'idx')||{getAttribute:()=>0}).getAttribute('val'),c:colorOf(kid(d,'spPr'),theme,+(kid(d,'idx')||{getAttribute:()=>0}).getAttribute('val'))}))};
      }).filter(s=>s.vals.length);
      if(!sers.length)return null;
      /* v3.06: biểu đồ kết hợp (cột + đường/vùng) — các nhóm sau vẽ trên trục phụ bên phải */
      const xs=[];
      if(kind==='barChart')kids(plot).filter(n=>/^(lineChart|areaChart)$/.test(n.localName)).forEach(g=>kids(g,'ser').forEach((s,i)=>{
        const vals=cache(kid(s,'val')).map(v=>v===null||v===''||!isFinite(+v)?null:+v);if(!vals.length)return;
        const nm=(cache(kid(s,'tx'))[0])||('Series '+(sers.length+xs.length+1));
        const lnE=kid(kid(s,'spPr'),'ln'),lw=lnE&&lnE.getAttribute('w')?Math.max(1.5,+lnE.getAttribute('w')/12700*4/3):2.2;
        xs.push({name:nm,vals,lw,lbl:dlOf(s,g),color:colorOf(kid(s,'spPr'),theme,sers.length+xs.length)});}));
      const titleEl=kid(all(doc,'chart')[0],'title'),title=titleEl?all(titleEl,'t').map(t=>t.textContent).join(''):(kid(all(doc,'chart')[0],'autoTitleDeleted')?'':(sers.length===1&&/pie|doughnut/.test(kind)?sers[0].name:''));
      const hasLegend=!!kid(all(doc,'chart')[0],'legend');
      const fs=Math.max(9,Math.min(13,W/40)),padT=title?fs*2.2:fs*.8,legH=hasLegend?fs*2:0;
      let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'" font-family="Segoe UI,Roboto,Arial,sans-serif" font-size="'+fs+'"><rect width="'+W+'" height="'+H+'" fill="#fff" stroke="#d9d9d9"/>';
      if(title)svg+='<text x="'+W/2+'" y="'+fs*1.5+'" text-anchor="middle" font-weight="700" font-size="'+(fs*1.15)+'" fill="#333">'+esc(title)+'</text>';
      const legendItems=[];let manLeg=null;
      if(kind==='pieChart'||kind==='doughnutChart'){
        const s=sers[0],vals=s.vals.map(v=>Math.max(0,v||0)),tot=vals.reduce((a,b)=>a+b,0)||1;
        const cx=W/2,cy=padT+(H-padT-legH)/2,r=Math.max(10,Math.min(W*.42,(H-padT-legH)/2-fs)),hole=kind==='doughnutChart'?r*.5:0;
        let a0=-Math.PI/2;
        vals.forEach((v,i)=>{
          const a1=a0+v/tot*Math.PI*2,large=a1-a0>Math.PI?1:0,c=(s.dpts.find(d=>d.i===i)||{}).c||colorOf(null,theme,i);
          const p=(a,rr)=>[cx+rr*Math.cos(a),cy+rr*Math.sin(a)];const [x0,y0]=p(a0,r),[x1,y1]=p(a1,r);
          let d;if(v/tot>=0.9999)d='M'+(cx-r)+' '+cy+'a'+r+' '+r+' 0 1 0 '+2*r+' 0a'+r+' '+r+' 0 1 0 '+(-2*r)+' 0Z';
          else if(hole){const [x2,y2]=p(a1,hole),[x3,y3]=p(a0,hole);d='M'+x0+' '+y0+'A'+r+' '+r+' 0 '+large+' 1 '+x1+' '+y1+'L'+x2+' '+y2+'A'+hole+' '+hole+' 0 '+large+' 0 '+x3+' '+y3+'Z';}
          else d='M'+cx+' '+cy+'L'+x0+' '+y0+'A'+r+' '+r+' 0 '+large+' 1 '+x1+' '+y1+'Z';
          svg+='<path d="'+d+'" fill="'+c+'" stroke="#fff" stroke-width="1"/>';
          if(v/tot>0.04){const [lx,ly]=p((a0+a1)/2,hole?(r+hole)/2:r*.65);svg+='<text x="'+lx+'" y="'+ly+'" text-anchor="middle" dominant-baseline="central" fill="#fff" font-weight="700">'+Math.round(v/tot*100)+'%</text>';}
          legendItems.push([s.cats[i]!==undefined&&s.cats[i]!==null?s.cats[i]:String(i+1),c]);a0=a1;
        });
      }else{
        const horiz=kind==='barChart'&&((kid(group,'barDir')||{getAttribute:()=>'col'}).getAttribute('val')==='bar');
        const grouping=(kid(group,'grouping')||{getAttribute:()=>'clustered'}).getAttribute('val');
        const stacked=/stacked/i.test(grouping)&&kind!=='scatterChart',pct=grouping==='percentStacked';
        const n=Math.max(...sers.map(s=>s.vals.length)),cats=dateCats(sers[0].cats.length?sers[0].cats:Array.from({length:n},(_,i)=>String(i+1)));
        const tot=i=>sers.reduce((a,s)=>a+Math.abs(s.vals[i]||0),0)||1;
        let lo=0,hi=0;
        for(let i=0;i<n;i++){
          if(stacked){let p=0,m=0;sers.forEach(s=>{const v=pct?(s.vals[i]||0)/tot(i)*100:(s.vals[i]||0);if(v>=0)p+=v;else m+=v;});hi=Math.max(hi,p);lo=Math.min(lo,m);}
          else sers.forEach(s=>{const v=s.vals[i];if(v!=null&&isFinite(v)){hi=Math.max(hi,v);lo=Math.min(lo,v);}});
        }
        if(kind==='lineChart'||kind==='scatterChart'){const all2=sers.flatMap(s=>s.vals.filter(v=>v!==null));if(all2.length&&Math.min(...all2)>0&&!stacked)lo=Math.min(...all2)*0.9;}
        const ax=nice(hi,lo);{const vx=all(plot,'valAx')[0],sc=vx&&kid(vx,'scaling'),mxE=sc&&kid(sc,'max'),mnE=sc&&kid(sc,'min');if(mxE&&isFinite(+mxE.getAttribute('val'))&&+mxE.getAttribute('val')>ax.lo)ax.hi=+mxE.getAttribute('val');if(mnE&&isFinite(+mnE.getAttribute('val'))&&+mnE.getAttribute('val')<ax.hi)ax.lo=+mnE.getAttribute('val');}
        let labW=fs*Math.max(3.2,String(fmt(ax.hi)).length*0.65+1),L=horiz?Math.min(W*.3,fs*0.62*Math.max(...cats.map(c=>String(c||'').length))+fs):labW,R=xs.length?labW:fs,T=padT,B=H-legH-(horiz?fs*1.6:fs*2.2);
        if(xs.length&&!horiz){
          const pl=manLay(kid(plot,'layout')),lg=manLay(kid(kid(all(doc,'chart')[0],'legend'),'layout'));
          if(pl){L=W*pl.x;T=H*pl.y;R=W-W*(pl.x+pl.w);B=T+H*pl.h;}
          if(lg&&hasLegend)manLeg=lg;
        }
        const pw=W-L-R,ph=B-T,val2=v=>horiz?L+(v-ax.lo)/(ax.hi-ax.lo)*pw:B-(v-ax.lo)/(ax.hi-ax.lo)*ph;
        for(let v=ax.lo;v<=ax.hi+1e-9;v+=ax.step){
          if(horiz){const x=val2(v);svg+='<line x1="'+x+'" y1="'+T+'" x2="'+x+'" y2="'+B+'" stroke="#e5e5e5"/><text x="'+x+'" y="'+(B+fs*1.2)+'" text-anchor="middle" fill="#595959">'+fmt(v)+(pct?'%':'')+'</text>';}
          else{const y=val2(v);svg+='<line x1="'+L+'" y1="'+y+'" x2="'+(W-R)+'" y2="'+y+'" stroke="#e5e5e5"/><text x="'+(L-fs*.4)+'" y="'+y+'" text-anchor="end" dominant-baseline="central" fill="#595959">'+fmt(v)+(pct?'%':'')+'</text>';}
        }
        const band=(horiz?ph:pw)/n,base=val2(Math.max(ax.lo,Math.min(0,ax.hi)));
        const every=Math.max(1,Math.ceil(n/Math.max(1,Math.floor((horiz?ph:pw)/(fs*(horiz?1.4:4))))));
        cats.forEach((c,i)=>{if(i%every)return;const c0=String(c===null?'':c),mx=horiz?24:Math.max(4,Math.min(14,Math.floor(band*every/(fs*.58)))),t=esc(c0.length>mx?c0.slice(0,mx-1)+'…':c0);
          if(horiz)svg+='<text x="'+(L-fs*.4)+'" y="'+(T+band*(i+.5))+'" text-anchor="end" dominant-baseline="central" fill="#595959">'+t+'</text>';
          else svg+='<text x="'+(L+band*(i+.5))+'" y="'+(B+fs*1.3)+'" text-anchor="middle" fill="#595959">'+t+'</text>';});
        svg+='<line x1="'+(horiz?base:L)+'" y1="'+(horiz?T:base)+'" x2="'+(horiz?base:W-R)+'" y2="'+(horiz?B:base)+'" stroke="#8c8c8c"/>';
        if(kind==='barChart'){
          let gap=band*0.25,inner=band-gap,bw=stacked?inner:inner/sers.length,stp=bw;
          {const gwE=kid(group,'gapWidth'),ovE=kid(group,'overlap');
           if(gwE&&!stacked){const ov=ovE?+ovE.getAttribute('val')/100:0;inner=band/(1+(+gwE.getAttribute('val'))/100);gap=band-inner;bw=inner/(1+(sers.length-1)*(1-ov));stp=bw*(1-ov);}}
          for(let i=0;i<n;i++){let pos=0,neg=0;
            sers.forEach((s,k)=>{let v=s.vals[i];if(v==null)return;if(pct)v=v/tot(i)*100;
              let v0,v1;if(stacked){if(v>=0){v0=pos;v1=pos+v;pos=v1;}else{v0=neg;v1=neg+v;neg=v1;}}else{v0=0;v1=v;}
              const a=val2(v0),b=val2(v1),off=(horiz?T:L)+band*i+gap/2+(stacked?0:stp*k);
              const c=(s.dpts.find(d=>d.i===i)||{}).c||s.color;
              svg+=horiz?'<rect x="'+Math.min(a,b)+'" y="'+off+'" width="'+Math.abs(b-a)+'" height="'+bw+'" fill="'+c+'"/>':'<rect x="'+off+'" y="'+Math.min(a,b)+'" width="'+bw+'" height="'+Math.abs(b-a)+'" fill="'+c+'"/>';
              if(s.lbl&&!horiz&&!stacked){const t=fmtL(v,s.lbl.code,xs.length?(q=>Math.round(q).toLocaleString('en-US')):fmt);if(t)svg+='<text x="'+(off+bw/2)+'" y="'+(Math.min(a,b)-fs*.3)+'" text-anchor="middle" font-size="'+(fs*.8)+'" font-weight="700" fill="#333">'+esc(t)+'</text>';}
            });}
        }else{
          const cum=new Array(n).fill(0);
          sers.forEach(s=>{
            const pts=[];for(let i=0;i<n;i++){let v=s.vals[i];if(v==null)continue;if(pct)v=v/tot(i)*100;if(stacked){cum[i]+=v;v=cum[i];}pts.push([L+band*(i+.5),val2(v)]);}
            if(!pts.length)return;
            if(kind==='areaChart')svg+='<path d="M'+pts[0][0]+' '+base+'L'+pts.map(p=>p.join(' ')).join('L')+'L'+pts[pts.length-1][0]+' '+base+'Z" fill="'+s.color+'" fill-opacity=".55" stroke="'+s.color+'"/>';
            else{svg+='<polyline points="'+pts.map(p=>p.join(',')).join(' ')+'" fill="none" stroke="'+s.color+'" stroke-width="2.2"/>';pts.forEach(p=>{svg+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+(fs*.28)+'" fill="'+s.color+'"/>';});}
          });
        }
        if(xs.length&&!horiz){
          const all2=xs.flatMap(s=>s.vals.filter(v=>v!==null&&isFinite(v)));
          if(all2.length){const a2=nice(Math.max(0,...all2),Math.min(0,...all2)),v2=v=>B-(v-a2.lo)/(a2.hi-a2.lo)*ph;
            for(let v=a2.lo;v<=a2.hi+1e-9;v+=a2.step)svg+='<text x="'+(W-R+fs*.4)+'" y="'+v2(v)+'" text-anchor="start" dominant-baseline="central" fill="#595959">'+fmt(v)+'</text>';
            xs.forEach(s=>{const pts=[];s.vals.forEach((v,i)=>{if(v!==null&&isFinite(v))pts.push([L+band*(i+.5),v2(v)]);});
              if(!pts.length)return;
              svg+='<polyline points="'+pts.map(p=>p.join(',')).join(' ')+'" fill="none" stroke="'+s.color+'" stroke-width="'+s.lw+'" stroke-linejoin="round"/>';
              pts.forEach(p=>{svg+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+(fs*.3)+'" fill="'+s.color+'"/>';});
              if(s.lbl){let j=0;s.vals.forEach((v,i)=>{if(v===null||!isFinite(v))return;const p=pts[j++],t=fmtL(v,s.lbl.code,xs.length?(q=>Math.round(q).toLocaleString('en-US')):fmt);if(!t)return;
                const right=s.lbl.pos==='r';svg+='<text x="'+(right?p[0]+fs*.6:p[0])+'" y="'+(right?p[1]:p[1]-fs*.7)+'" text-anchor="'+(right?'start':'middle')+'" dominant-baseline="central" font-size="'+(fs*.85)+'" font-weight="700" fill="'+s.color+'">'+esc(t)+'</text>';});}});}
        }
        sers.forEach(s=>legendItems.push([s.name,s.color]));xs.forEach(s=>legendItems.push([s.name,s.color]));
      }
      if(hasLegend&&legendItems.length&&xs.length&&manLeg){
        const rh=Math.min(fs*1.5,H*manLeg.h/legendItems.length);
        legendItems.slice(0,12).forEach((it,i)=>{const y=H*manLeg.y+rh*(i+.5);
          svg+='<rect x="'+(W*manLeg.x)+'" y="'+(y-fs*.4)+'" width="'+fs*.8+'" height="'+fs*.8+'" fill="'+it[1]+'"/><text x="'+(W*manLeg.x+fs*1.1)+'" y="'+y+'" dominant-baseline="central" fill="#404040">'+esc(String(it[0]).slice(0,28))+'</text>';});
      }else if(hasLegend&&legendItems.length){
        const items=legendItems.slice(0,12),w=items.map(it=>fs*1.6+String(it[0]).length*fs*.58),tw=w.reduce((a,b)=>a+b,0);let x=Math.max(4,(W-tw)/2);const y=H-legH/2;
        items.forEach((it,i)=>{svg+='<rect x="'+x+'" y="'+(y-fs*.4)+'" width="'+fs*.8+'" height="'+fs*.8+'" fill="'+it[1]+'"/><text x="'+(x+fs*1.1)+'" y="'+y+'" dominant-baseline="central" fill="#404040">'+esc(String(it[0]).slice(0,28))+'</text>';x+=w[i];});
      }
      return svg+'</svg>';
    }
    /* doc: XML biểu đồ đã parse; W,H: kích thước khung (px); theme: {accent1:'4472C4',...} */
    window.easyChartSvg=function(doc,W,H,theme){try{return render(doc,Math.max(120,W),Math.max(90,H),theme||null);}catch(e){console.warn('Biểu đồ:',e);return null;}};
  })();
  /* ================= HẾT v2.94 BIỂU ĐỒ ================= */
  /* ================= v2.96: WORD 97–2003 (.doc) — ẢNH, ĐẦU/CHÂN TRANG, Ô TÍCH =================
     Bộ đọc cũ (legacyDocToText) chỉ lấy chữ + bảng của phần thân. Module này đọc thêm, hoàn toàn ngoại tuyến:
       - ẢNH NHÚNG: ký tự 0x01 + thuộc tính chữ (CHPX, sprmCPicLocation 0x6A03) trỏ tới PICF trong luồng "Data";
         BLIP: JPEG, PNG, DIB, TIFF (UTIF), EMF/WMF (giải nén zlib → lấy ảnh bitmap nhúng nếu có, còn lại hiện khung ghi chú)
       - ĐẦU TRANG / CHÂN TRANG của phần đầu (PlcfHdd) kể cả ảnh logo trong đó
       - TRƯỜNG (field): ẩn mã lệnh (trước đây hiện chữ thô "FORMCHECKBOX"), giữ kết quả; ô tích → ☐
     Chưa làm: ảnh/hình TRÔI (neo OfficeArt), hộp chữ, định dạng chữ (màu/cỡ). Nếu parse lỗi → quay về bộ đọc cũ. */
  (function(){
    'use strict';
    const FREE=0xFFFFFFFF,END=0xFFFFFFFE;
    const Q=[
      ['Đang xem file DOC cũ ở chế độ tương thích: có ảnh nhúng, đầu/chân trang và ô tích. Hình trôi, hộp chữ và định dạng chữ được đơn giản hóa. Khi sửa, app sẽ lưu thành DOCX.','Viewing an old DOC in compatibility mode: embedded pictures, header/footer and checkboxes are shown. Floating shapes, text boxes and text formatting are simplified. Editing saves as DOCX.','Melihat DOC lama dalam mode kompatibilitas: gambar tersemat, header/footer, dan kotak centang ditampilkan. Bentuk mengambang, kotak teks, dan format teks disederhanakan. Saat diedit, disimpan sebagai DOCX.','이전 DOC를 호환 모드로 보고 있습니다. 포함된 그림, 머리글/바닥글, 확인란이 표시됩니다. 떠 있는 도형, 텍스트 상자, 글꼴 서식은 단순화됩니다. 편집하면 DOCX로 저장됩니다.','古いDOCを互換モードで表示中: 埋め込み画像、ヘッダー/フッター、チェックボックスを表示します。浮動図形、テキストボックス、文字書式は簡略化されます。編集するとDOCXで保存されます。','Tinitingnan ang lumang DOC sa compatibility mode: ipinapakita ang mga naka-embed na larawan, header/footer at checkbox. Pinasimple ang floating shapes, text box at format ng teksto. Ang pag-edit ay magse-save bilang DOCX.','以兼容模式查看旧版 DOC：显示嵌入图片、页眉页脚和复选框；浮动形状、文本框和文字格式会被简化。编辑后将另存为 DOCX。'],
      ['Hình vector (EMF/WMF) — mở bằng Word để xem','Vector drawing (EMF/WMF) — open in Word to view','Gambar vektor (EMF/WMF) — buka di Word','벡터 그림(EMF/WMF) — Word에서 보기','ベクター図(EMF/WMF) — Wordで表示','Vector drawing (EMF/WMF) — buksan sa Word','矢量图（EMF/WMF）——请用 Word 查看']
    ];
    const i18nAssign=()=>{const o={};Q.forEach(r=>{o[r[0]]={en:r[1],id:r[2],ko:r[3],ja:r[4],fil:r[5],'zh-CN':r[6]};});try{Object.assign(I18N,o);}catch(_){}};
    i18nAssign();

    /* ---------- OLE2 / CFB ---------- */
    function openCfb(b){
      const SIG=[0xD0,0xCF,0x11,0xE0,0xA1,0xB1,0x1A,0xE1];
      if(b.length<512)return null;for(let i=0;i<8;i++)if(b[i]!==SIG[i])return null;
      const dv=new DataView(b.buffer,b.byteOffset,b.byteLength);
      const ss=1<<dv.getUint16(30,true),mss=1<<dv.getUint16(32,true);
      if((ss!==512&&ss!==4096)||mss!==64)return null;
      const dirStart=dv.getUint32(48,true),miniCut=dv.getUint32(56,true),miniFatStart=dv.getUint32(60,true),miniFatCount=dv.getUint32(64,true),difStart=dv.getUint32(68,true),difCount=dv.getUint32(72,true);
      const soff=s=>(s+1)*ss,fatLoc=[];
      for(let i=0;i<109;i++){const x=dv.getUint32(76+i*4,true);if(x===FREE||x===END)break;fatLoc.push(x);}
      let ds=difStart,g=difCount+8;const per=ss/4-1;
      while(ds!==END&&ds!==FREE&&g-->0){const o=soff(ds);if(o+ss>b.length)break;for(let i=0;i<per;i++){const x=dv.getUint32(o+i*4,true);if(x!==FREE&&x!==END)fatLoc.push(x);}ds=dv.getUint32(o+per*4,true);}
      const fat=new Uint32Array(fatLoc.length*(ss/4));let fi=0;
      for(const sid of fatLoc){const o=soff(sid);for(let i=0;i<ss/4;i++)fat[fi++]=(o+i*4+4<=b.length)?dv.getUint32(o+i*4,true):FREE;}
      const join=(parts,size)=>{let tot=0;parts.forEach(p=>tot+=p.length);const n=size!=null?Math.min(tot,size):tot,out=new Uint8Array(n);let at=0;for(const p of parts){if(at>=n)break;const q=p.subarray(0,Math.min(p.length,n-at));out.set(q,at);at+=q.length;}return out;};
      const chain=(start,size)=>{const parts=[];let sid=start,gg=fat.length+8,tot=0;while(sid!==END&&sid!==FREE&&gg-->0&&sid<fat.length){const o=soff(sid);if(o>=b.length)break;const p=b.subarray(o,Math.min(o+ss,b.length));parts.push(p);tot+=p.length;sid=fat[sid];if(size!=null&&tot>=size)break;}return join(parts,size);};
      const dir=chain(dirStart,null);if(!dir.length)return null;
      const dd=new DataView(dir.buffer,dir.byteOffset,dir.byteLength),by={};let root=null;
      for(let i=0;i<Math.floor(dir.length/128);i++){
        const o=i*128,t=dir[o+66];if(t!==1&&t!==2&&t!==5)continue;
        const nl=dd.getUint16(o+64,true);let name='';for(let c=0;c<Math.max(0,(nl>>1)-1);c++)name+=String.fromCharCode(dd.getUint16(o+c*2,true));
        const e={name,type:t,start:dd.getUint32(o+116,true),size:dd.getUint32(o+120,true)};if(t===5)root=e;else if(t===2&&!by[name])by[name]=e;
      }
      if(!root)return null;
      const mini=chain(root.start,root.size),mfb=(miniFatCount&&miniFatStart!==END)?chain(miniFatStart,null):new Uint8Array(0),mf=new Uint32Array(mfb.length>>2),md=new DataView(mfb.buffer,mfb.byteOffset,mfb.byteLength);
      for(let i=0;i<mf.length;i++)mf[i]=md.getUint32(i*4,true);
      const mchain=(start,size)=>{const parts=[];let sid=start,gg=mf.length+8,tot=0;while(sid!==END&&sid!==FREE&&gg-->0){const o=sid*mss;if(o>=mini.length)break;const p=mini.subarray(o,Math.min(o+mss,mini.length));parts.push(p);tot+=p.length;sid=mf[sid];if(size!=null&&tot>=size)break;}return join(parts,size);};
      return {stream:name=>{const e=by[name];if(!e)return null;return e.size>=miniCut?chain(e.start,e.size):mchain(e.start,e.size);}};
    }

    /* ---------- DIB → PNG, zlib, ảnh ---------- */
    async function inflate(u8){
      if(typeof DecompressionStream==='undefined')return null;
      const run=async(fmt,data)=>{const ds=new DecompressionStream(fmt),w=ds.writable.getWriter();w.write(data).catch(()=>{});w.close().catch(()=>{});return new Uint8Array(await new Response(ds.readable).arrayBuffer());};
      try{return await run('deflate',u8);}catch(_){try{return await run('deflate-raw',u8.subarray(2));}catch(__){return null;}}
    }
    const b64=u8=>easyU8ToBase64(u8);
    async function imgToSrc(b){
      try{
        if(b.kind==='png')return 'data:image/png;base64,'+b64(b.bytes);
        if(b.kind==='jpeg')return 'data:image/jpeg;base64,'+b64(b.bytes);
        if(b.kind==='dib'){const O=window.easyOwFid;const c=O&&O.dibToCanvas?O.dibToCanvas(b.bytes,0,b.bytes.length):null;return c?c.toDataURL('image/png'):null;}
        if(b.kind==='tiff'&&window.UTIF){const u8=b.bytes,ab=u8.buffer.slice(u8.byteOffset,u8.byteOffset+u8.length),ifds=UTIF.decode(ab);UTIF.decodeImage(ab,ifds[0],ifds);const rgba=UTIF.toRGBA8(ifds[0]),cv=document.createElement('canvas');cv.width=ifds[0].width;cv.height=ifds[0].height;const id=cv.getContext('2d').createImageData(cv.width,cv.height);id.data.set(rgba);cv.getContext('2d').putImageData(id,0,0);return cv.toDataURL('image/png');}
        if(b.kind==='emf'||b.kind==='wmf'){
          let u8=b.bytes;if(b.comp===0)u8=await inflate(u8);
          const O=window.easyOwFid,c=u8&&O&&O.metafileBitmap?O.metafileBitmap(u8):null;return c?c.toDataURL('image/png'):null;
        }
      }catch(e){console.warn('DOC: ảnh lỗi',e);}
      return null;
    }

    /* ---------- OfficeArt: tìm BLIP đầu tiên ---------- */
    function readBlip(buf,p,type,inst,len){
      const nUid=(inst&1)?2:1,start=p+8;
      if(type===0xF01A||type===0xF01B||type===0xF01C){
        const h=start+16*nUid;if(h+34>buf.length)return null;
        const dv=new DataView(buf.buffer,buf.byteOffset,buf.byteLength),cbSave=dv.getUint32(h+28,true),comp=buf[h+32];
        const d0=h+34,d1=Math.min(buf.length,d0+cbSave);if(d1<=d0)return null;
        return {kind:type===0xF01A?'emf':type===0xF01B?'wmf':'pict',bytes:buf.subarray(d0,d1),comp};
      }
      const d0=start+16*nUid+1,d1=Math.min(buf.length,p+8+len);if(d1<=d0)return null;
      const kind={0xF01D:'jpeg',0xF02A:'jpeg',0xF01E:'png',0xF01F:'dib',0xF029:'tiff'}[type];
      return kind?{kind,bytes:buf.subarray(d0,d1)}:null;
    }
    function firstBlip(buf,start,end){
      const dv=new DataView(buf.buffer,buf.byteOffset,buf.byteLength);let p=start,guard=0;
      while(p+8<=end&&guard++<400){
        const vi=dv.getUint16(p,true),type=dv.getUint16(p+2,true),len=dv.getUint32(p+4,true);
        if(len>end-p-8+8&&type<0xF000)break;
        if(type>=0xF018&&type<=0xF117){const r=readBlip(buf,p,type,vi>>4,len);if(r)return r;}
        else if(type===0xF007){const cb=buf[p+8+33],inner=p+8+36+cb;if(inner+8<=p+8+len){const r=firstBlip(buf,inner,Math.min(end,p+8+len));if(r)return r;}}
        else if((vi&0xF)===0xF){const r=firstBlip(buf,p+8,Math.min(end,p+8+len));if(r)return r;}
        p+=8+len;
      }
      return null;
    }

    /* ---------- Đọc tài liệu ---------- */
    const CP1252=[0x20AC,0x0081,0x201A,0x0192,0x201E,0x2026,0x2020,0x2021,0x02C6,0x2030,0x0160,0x2039,0x0152,0x008D,0x017D,0x008F,0x0090,0x2018,0x2019,0x201C,0x201D,0x2022,0x2013,0x2014,0x02DC,0x2122,0x0161,0x203A,0x0153,0x009D,0x017E,0x0178];
    const dec8=x=>x>=0x80&&x<=0x9F?String.fromCharCode(CP1252[x-0x80]):String.fromCharCode(x);
    async function legacyDocFull(input){
      const b=input instanceof Uint8Array?input:new Uint8Array(input);
      const cfb=openCfb(b);if(!cfb)return null;
      const wd=cfb.stream('WordDocument');if(!wd||wd.length<0x200)return null;
      const wv=new DataView(wd.buffer,wd.byteOffset,wd.byteLength);
      if(wv.getUint16(0,true)!==0xA5EC||wv.getUint16(2,true)<0x00C1)return null;
      const flags=wv.getUint16(10,true);if(flags&0x0100)return null;
      const tb=cfb.stream((flags&0x0200)?'1Table':'0Table')||cfb.stream((flags&0x0200)?'0Table':'1Table');if(!tb)return null;
      const data=cfb.stream('Data')||new Uint8Array(0);
      const tdv=new DataView(tb.buffer,tb.byteOffset,tb.byteLength),ddv=new DataView(data.buffer,data.byteOffset,data.byteLength);
      let p=0x20;const csw=wv.getUint16(p,true);p+=2+csw*2;const cslw=wv.getUint16(p,true);p+=2;const lw=p;p+=cslw*4;p+=2;const fcLcb=p;
      const ccpText=wv.getUint32(lw+12,true),ccpFtn=wv.getUint32(lw+16,true);
      const pair=i=>[wv.getUint32(fcLcb+i*8,true),wv.getUint32(fcLcb+i*8+4,true)];
      /* bảng mảnh văn bản (Clx) */
      const [fcClx,lcbClx]=pair(33);if(!lcbClx||fcClx>=tb.length)return null;
      let q=fcClx;const end=fcClx+lcbClx;
      while(q<end&&tb[q]===0x01){const n=tb[q+1]|(tb[q+2]<<8);q+=3+n;}
      if(q+5>end||tb[q]!==0x02)return null;
      const plcLen=tdv.getUint32(q+1,true),plc=q+5,n=Math.floor((plcLen-4)/12),cps=[];
      for(let i=0;i<=n;i++)cps.push(tdv.getUint32(plc+i*4,true));
      const pcd=plc+(n+1)*4,pieces=[];
      for(let i=0;i<n;i++){const raw=tdv.getUint32(pcd+i*8+2,true),comp=!!(raw&0x40000000);let fc=raw&0x3FFFFFFF;if(comp)fc>>=1;pieces.push({a:cps[i],z:cps[i+1],fc,comp});}
      const forEachChar=(a,z,cb)=>{
        for(const pc of pieces){
          const s=Math.max(a,pc.a),e=Math.min(z,pc.z);if(e<=s)continue;
          for(let cp=s;cp<e;cp++){
            const k=cp-pc.a;let code,boff;
            if(pc.comp){boff=pc.fc+k;if(boff>=wd.length)return;code=dec8(wd[boff]).charCodeAt(0);}
            else{boff=pc.fc+k*2;if(boff+1>=wd.length)return;code=wv.getUint16(boff,true);}
            cb(cp,code,boff);
          }
        }
      };
      /* CHPX → vị trí ảnh trong luồng Data */
      const [fcBte,lcbBte]=pair(12),nBte=lcbBte>=8?Math.floor((lcbBte-4)/8):0;
      const picLoc=boff=>{
        if(!nBte)return null;
        let lo=0,hi=nBte-1,bin=-1;
        while(lo<=hi){const mid=(lo+hi)>>1,f0=tdv.getUint32(fcBte+mid*4,true),f1=tdv.getUint32(fcBte+(mid+1)*4,true);if(boff<f0)hi=mid-1;else if(boff>=f1)lo=mid+1;else{bin=mid;break;}}
        if(bin<0)return null;
        const pn=tdv.getUint32(fcBte+(nBte+1)*4+bin*4,true)&0x3FFFFF,off=pn*512;if(off+512>wd.length)return null;
        const crun=wd[off+511];
        for(let j=0;j<crun;j++){
          const r0=wv.getUint32(off+j*4,true),r1=wv.getUint32(off+(j+1)*4,true);
          if(boff<r0||boff>=r1)continue;
          const bb=wd[off+(crun+1)*4+j];if(!bb)return null;
          const o=off+bb*2,cb=wd[o];let i=o+1;const e2=Math.min(wd.length,o+1+cb);
          while(i+2<=e2){
            const op=wd[i]|(wd[i+1]<<8),spra=op>>13;i+=2;let len;
            switch(spra){case 0:case 1:len=1;break;case 2:case 4:case 5:len=2;break;case 3:len=4;break;case 6:len=(wd[i]||0)+1;break;default:len=3;}
            if(op===0x6A03&&i+4<=e2)return wv.getUint32(i,true);
            i+=len;
          }
          return null;
        }
        return null;
      };
      /* trạng thái ô tích: FFDATA trong luồng Data (sprmCFData → cùng sprm 0x6A03 trỏ tới FFDATA) */
      const ffState=off=>{
        try{
          if(off==null||off<0||off+16>data.length)return null;
          if(ddv.getUint32(off,true)!==0xFFFFFFFF){const cbh=ddv.getUint16(off+4,true);if(cbh!==0x44)return null;off+=cbh;}   // đầu mục PICF 68 byte đứng trước FFDATA
          if(off+12>data.length||ddv.getUint32(off,true)!==0xFFFFFFFF)return null;
          const bits=ddv.getUint16(off+4,true),iType=bits&3,iRes=(bits>>2)&0x1F;
          if(iType!==1)return null;
          if(iRes===1)return true;if(iRes===0)return false;
          /* iRes=0x19 (25): dùng giá trị mặc định wDef — với ô tích/danh sách thả, wDef nằm NGAY SAU xstzName (xstzTextDef chỉ có ở ô nhập chữ) */
          let q=off+10;const n=ddv.getUint16(q,true);q+=2+n*2+2;
          return q+2<=data.length?ddv.getUint16(q,true)===1:null;
        }catch(_){return null;}
      };
      /* vị trí FFDATA có thể gắn ở ký tự bắt đầu / 0x01 trong phần lệnh / phân cách / kết thúc tuỳ phần mềm tạo file → thử lần lượt, lấy vị trí đầu tiên cho dữ liệu hợp lệ */
      const fieldTick=f=>{for(const c of f.c){const r=ffState(c);if(r!==null)return r;}return false;};
      /* ảnh PICF trong Data */
      const pics=[],picAt=new Map(),unsup={vector:0};
      const readPic=off=>{
        if(picAt.has(off))return picAt.get(off);
        let r=-1;
        try{
          if(off>=0&&off+0x44<=data.length){
            const lcb=ddv.getUint32(off,true),cbh=ddv.getUint16(off+4,true),mm=ddv.getUint16(off+6,true);
            if(cbh>=0x44&&lcb>=cbh&&off+lcb<=data.length+1){
              let pp=off+cbh;if(mm===0x66)pp+=1+data[pp];
              const bl=firstBlip(data,pp,Math.min(data.length,off+lcb));
              if(bl){
                const wtw=ddv.getUint16(off+28,true)*ddv.getUint16(off+32,true)/1000,htw=ddv.getUint16(off+30,true)*ddv.getUint16(off+34,true)/1000;
                pics.push({blip:bl,w:wtw/15,h:htw/15,src:undefined});r=pics.length-1;
              }
            }
          }
        }catch(e){console.warn('DOC: PICF lỗi',e);}
        picAt.set(off,r);return r;
      };
      /* văn bản (có xử lý trường + ảnh) */
      const textOf=(a,z)=>{
        let out='';const st=[];
        forEachChar(a,z,(cp,code,boff)=>{
          const top=st[st.length-1];
          if(code===0x13){st.push({ph:0,ins:'',chk:false,b:boff,c:[picLoc(boff)]});return;}
          if(code===0x14){if(top){top.ph=1;top.chk=/^\s*FORMCHECKBOX\b/i.test(top.ins);if(top.chk)top.c.push(picLoc(boff));if(top.chk)top.c.push(picLoc(boff));   /* dữ liệu ô tích (FFDATA) gắn với ký tự NGĂN CÁCH 0x14 */top.pg=/^\s*PAGE\b/i.test(top.ins);if(top.pg)out+='1';}return;}   // PAGE: kết quả lưu sẵn là trang lúc Word lưu (vd 6) → xem liền mạch nên ghi 1
          if(code===0x15){const f=st.pop();if(f&&(f.chk||/^\s*FORMCHECKBOX\b/i.test(f.ins))){f.c.push(picLoc(boff));out+=fieldTick(f)?'☒':'☐';}return;}
          if(top&&top.ph===0){if(code>=32)top.ins+=String.fromCharCode(code);else if(code===0x01)top.c.push(picLoc(boff));return;}   // mã lệnh của trường → không hiện; ký tự 0x01 trong phần lệnh mang vị trí FFDATA (trạng thái ô tích)
          if(top&&(top.chk||top.pg))return;
          if(code===0x01){const loc=picLoc(boff);if(loc!=null){const k=readPic(loc);if(k>=0)out+='\uE000'+k+'\uE001';}return;}
          if(code===13||code===11||code===12)out+='\n';else if(code===9)out+='\t';else if(code===7)out+='\u0007';
          else if(code===0x1E)out+='-';else if(code===0)return;
          else if(code>=32||code>=0xA0)out+=String.fromCharCode(code);
        });
        return out.replace(/\r/g,'').replace(/\n{4,}/g,'\n\n\n').replace(/^\n+|\n+$/g,m=>m.length>0?'':'');
      };
      const main=textOf(0,ccpText);
      /* đầu trang / chân trang của phần đầu: PlcfHdd, chuyện thứ 6.. (6 chuyện đầu là dấu ngăn chú thích) */
      const [fcHdd,lcbHdd]=pair(11),hcps=[];
      for(let i=0;i<Math.floor(lcbHdd/4)&&fcHdd+i*4+4<=tb.length;i++)hcps.push(tdv.getUint32(fcHdd+i*4,true));
      const base=ccpText+ccpFtn;
      const story=k=>{if(k+1>=hcps.length)return '';const a=base+hcps[k],z=base+hcps[k+1];return z-a>1?textOf(a,z-1):'';};
      const pick=(...ks)=>{for(const k of ks){const t=story(k);if(t&&t.replace(/[\s\u0007]/g,'')!=='')return t;}return '';};
      const hdrText=pick(10,7,6),ftrText=pick(11,9,8);
      /* chuyển ảnh sang src (bất đồng bộ), rồi dựng HTML */
      for(const pc of pics)pc.src=await imgToSrc(pc.blip);
      const html=t=>{
        let h=legacyDocHtml(t);
        h=h.replace(/\uE000(\d+)\uE001/g,(m,i)=>{
          const pc=pics[+i];if(!pc)return '';
          if(!pc.src){unsup.vector++;return '<span class="owdPh">⬚ '+T('Hình vector (EMF/WMF) — mở bằng Word để xem')+'</span>';}
          const w=pc.w>8?Math.round(pc.w):0;
          return '<img class="owdPic" alt="" src="'+pc.src+'"'+(w?' style="width:'+w+'px"':'')+'>';
        });
        return h;
      };
      const hh=hdrText?html(hdrText):'',fh=ftrText?html(ftrText):'',mh=html(main||T('(Tài liệu trống)'));
      const out=(hh?'<div class="owdHdr" data-owd-hf="1" contenteditable="false">'+hh+'</div>':'')+mh+(fh?'<div class="owdFtr" data-owd-hf="1" contenteditable="false">'+fh+'</div>':'');
      return {html:out,pics:pics.filter(x=>x.src).length,vector:unsup.vector,header:!!hh,footer:!!fh};
    }
    window.legacyDocFull=legacyDocFull;
    window.easyDocFid={i18n:i18nAssign,openCfb};
  })();
  /* ================= HẾT v2.96 .doc ================= */
  /* ===== mở / kéo thả file ===== */
  $('btnOpen').onclick=openViaPicker;
  $('btnBrowse').onclick=e=>{e.stopPropagation();window.__easyHomeAction='';openViaPicker();};
  $('btnPhotoHome').onclick=e=>{e.stopPropagation();if(typeof photoOpenEditor==='function')photoOpenEditor();};
  /* v3.26: Gộp file + Tách trang gộp vào MỘT ô ở màn hình chính → hộp chọn nhỏ (dựng lại mỗi lần mở để theo ngôn ngữ hiện tại) */
  const easyMergeSplitPick=()=>{
    let o=$('mgPick');
    if(!o){
      o=document.createElement('div');o.id='mgPick';document.body.appendChild(o);
      o.addEventListener('click',ev=>{
        const b=ev.target.closest('button[data-k]');o.style.display='none';if(!b)return;
        if(b.dataset.k==='merge'){showTab('merge');$('addMerge').click();}
        else if(b.dataset.k==='compress'){if(window.easyCompress)easyCompress.open();}
        else{window.__easyHomeAction='split';openViaPicker();}
      });
    }
    o.innerHTML='<div class="mgBox" role="dialog" aria-modal="true"><div class="mgTit">'+T('Gộp, tách & nén')+'</div>'
      +'<button type="button" data-k="merge"><span>🔗</span><b>'+T('Gộp file')+'</b></button>'
      +'<button type="button" data-k="split"><span>✂️</span><b>'+T('Tách trang')+'</b></button>'
      +'<button type="button" data-k="compress"><span><svg class="ecIc"><use href="#icCompress"></use></svg></span><b>'+T('Nén PDF / ảnh')+'</b></button></div>';
    o.style.display='flex';
  };
  $('btnMergeHome').onclick=e=>{e.stopPropagation();easyMergeSplitPick();};
  $('dropzone').onclick=openViaPicker;
  $('fileInput').onchange=async e=>{
    const f=e.target.files&&e.target.files[0];e.target.value='';if(!f)return;
    try{await openAny(f);}
    catch(err){console.error('Open selected file:',err);alert(T('Không mở được tệp đã chọn: ')+(err&&err.message||err));}
  };
  ['dragenter','dragover'].forEach(ev=>$('dropzone').addEventListener(ev,e=>{e.preventDefault();$('dropzone').classList.add('drag');}));
  ['dragleave','drop'].forEach(ev=>$('dropzone').addEventListener(ev,e=>{e.preventDefault();$('dropzone').classList.remove('drag');}));
  // Thả ảnh vào ô mở file → tự chuyển sang tab Gộp thay vì báo lỗi
  $('dropzone').addEventListener('drop',e=>{
    const files=[...e.dataTransfer.files];if(!files.length)return;
    const pdf=files.find(isPdf);
    if(pdf){Promise.resolve(openAny(pdf)).catch(err=>{console.error(err);alert(T('Không mở được tệp: ')+(err&&err.message||err));});return;}   /* loadFile tự đặt lại fileHandle khi mở thành công */
    const off=files.find(isOffice);
    if(off){Promise.resolve(openAny(off)).catch(err=>{console.error(err);alert(T('Không mở được tệp: ')+(err&&err.message||err));});return;}
    const imgs=files.filter(isImg);
    if(imgs.length){
      if(!pdfDoc&&imgs.length>1&&confirm(T('Xem # ảnh này dạng lướt? (Bỏ qua = ghép thành PDF)').replace('#',imgs.length))){
        galSet(imgs,imgs[0]);photoOpenFile(imgs[0],{mode:'view',keepList:true});return;
      }
      showTab('merge');addFiles(imgs,selKey);return;
    }
    loadFile(files[0]); // sẽ hiện thông báo định dạng không hỗ trợ
  });
  // Chặn trình duyệt tự mở file khi thả trượt ra ngoài vùng nhận

  /* ================== TÍNH NĂNG XEM TRÊN ĐIỆN THOẠI (v2.9) ================== */
  /* --- Ngôn ngữ đích của tính năng dịch: theo lựa chọn của người dùng --- */
  function transTarget(){
    {const v=LS.get('ccpdf_translang',null);if(v)return v;}
    const l=(typeof LANG!=='undefined'&&LANG)||'vi';
    return l==='en'?'vi':l;               // giao diện tiếng Anh: mặc định dịch sang tiếng Việt
  }
  const TRANS_NAMES={vi:'Tiếng Việt',en:'English',id:'Bahasa Indonesia',ko:'한국어',ja:'日本語',fil:'Filipino',hi:'हिन्दी','zh-CN':'中文',th:'ไทย'};
  function transLangName(){return TRANS_NAMES[transTarget()]||transTarget().toUpperCase();}
  function syncTransLangSel(){const el=$('transLang');if(el)el.value=transTarget();}
  function hideTransBox(){$('transBox').style.display='none';document.body.classList.remove('transopen');}
  window.refreshTransChips=function(){
    const n=transLangName();
    const a=$('selTrans');if(a)a.textContent=T('🌐 Dịch → ')+n;
    const c=$('transChip');if(c)c.textContent=T('🌐 Dịch → ')+n;
  };
  (function(){
    const el=$('transLang');if(!el)return;
    el.value=transTarget();
    el.onchange=()=>{
      LS.set('ccpdf_translang',el.value);
      refreshTransChips();
      if($('transBox').style.display==='flex'&&typeof lastSelText==='string'&&lastSelText)doTranslate(lastSelText);
    };
  })();

  /* --- Zoom tiện dụng: vừa ngang / cả trang / neo giữa màn hình --- */
  /* Ngón tay to hơn con trỏ chuột: nới vùng bắt của các điểm điều khiển */
  window.TOUCH_SLOP=0;
  document.addEventListener('pointerdown',e=>{window.TOUCH_SLOP=(e.pointerType==='touch')?9:0;},true);
  function fitWidthZoom(){
    const pa=$('pageArea'),b=pa.querySelector('.vpage');
    if(!b||!b.offsetWidth)return vZoom;
    return Math.max(.3,Math.min(4,vZoom*(pa.clientWidth-14)/b.offsetWidth));
  }
  function fitPageZoom(){
    const pa=$('pageArea'),b=pa.querySelector('.vpage');
    if(!b||!b.offsetWidth)return vZoom;
    return Math.max(.3,Math.min(4,vZoom*Math.min((pa.clientWidth-14)/b.offsetWidth,(pa.clientHeight-14)/b.offsetHeight)));
  }
  /* --- Neo zoom theo TRANG dưới điểm chạm: không phụ thuộc các trang khác đo lại
         kích thước sớm hay muộn, nên vị trí không bị trôi sang trang khác --- */
  let zaSeq=0,zaSelf=0;
  (function(){
    const pa=$('pageArea');
    ['touchstart','pointerdown','wheel'].forEach(ev=>pa.addEventListener(ev,()=>{zaSeq++;},{passive:true}));
    pa.addEventListener('scroll',()=>{if(!zaSelf)zaSeq++;},{passive:true});  // người dùng tự cuộn -> nhường quyền
  })();
  function zaCapture(fx,fy,mx,my){
    const pa=$('pageArea');
    let aBox=null,bd=1e18;
    pa.querySelectorAll('.vpage').forEach(b=>{
      const t=b.offsetTop,h=b.offsetHeight;
      if(fy>=t&&fy<=t+h){if(bd>0){bd=0;aBox=b;}}
      else{const d=Math.min(Math.abs(fy-t),Math.abs(fy-(t+h)));if(d<bd){bd=d;aBox=b;}}
    });
    if(!aBox)return{idx:-1,fx,fy,mx,my,rx:.5,ry:0};
    return{idx:+aBox.dataset.idx,
      ry:(fy-aBox.offsetTop)/Math.max(1,aBox.offsetHeight),
      rx:(fx-aBox.offsetLeft)/Math.max(1,aBox.offsetWidth),
      fx,fy,mx,my};
  }
  function zaRun(st,K){
    const run=++zaSeq;
    const pa=$('pageArea');
    const apply=()=>{
      zaSelf++;
      const b=st.idx>=0?pa.querySelector('.vpage[data-idx="'+st.idx+'"]'):null;
      if(b){
        pa.scrollTop=Math.max(0,b.offsetTop+st.ry*b.offsetHeight-st.my);
        pa.scrollLeft=Math.max(0,b.offsetLeft+st.rx*b.offsetWidth-st.mx);
      }else{
        pa.scrollTop=Math.max(0,st.fy*K-st.my);
        pa.scrollLeft=Math.max(0,st.fx*K-st.mx);
      }
      requestAnimationFrame(()=>{requestAnimationFrame(()=>{zaSelf=Math.max(0,zaSelf-1);});});
    };
    apply();
    let stable=0,last='',t0=Date.now();
    (function tick(){
      if(run!==zaSeq)return;                       // có zoom mới / người dùng đã cuộn
      const b=st.idx>=0?pa.querySelector('.vpage[data-idx="'+st.idx+'"]'):null;
      const sig=b?(b.offsetTop+'x'+b.offsetWidth+'x'+b.offsetHeight):'-';
      if(sig===last)stable++;
      else{stable=0;last=sig;apply();}             // bố cục vừa đổi -> ghim lại đúng chỗ
      if(stable>=12||Date.now()-t0>1500)return;    // ổn định ~12 khung hình thì dừng
      requestAnimationFrame(tick);
    })();
  }
  function anchorZoomAt(nz,clientX,clientY){
    if(!pdfDoc)return;
    const pa=$('pageArea');
    nz=Math.max(.3,Math.min(4,nz));
    if(Math.abs(nz-vZoom)<.005)return;
    const r=pa.getBoundingClientRect();
    const mx=(clientX==null)?pa.clientWidth/2:(clientX-r.left);
    const my=(clientY==null)?pa.clientHeight/2:(clientY-r.top);
    const st=zaCapture(pa.scrollLeft+mx,pa.scrollTop+my,mx,my);
    const K=nz/vZoom;
    vZoom=nz;rerenderPages();
    zaRun(st,K);
  }
  function applyZoom(nz){anchorZoomAt(nz,null,null);}

  /* --- Nháy đúp (cảm ứng) để phóng to/thu về vừa ngang tại điểm chạm --- */
  (function(){
    const pa=$('pageArea');
    let lt=0,lx=0,ly=0,multi=false;
    pa.addEventListener('touchstart',e=>{if(e.touches.length>1)multi=true;},{passive:true});
    pa.addEventListener('touchend',e=>{
      if(e.touches.length===0){const wasMulti=multi;multi=false;if(wasMulti){lt=0;return;}}
      else if(multi)return;
      if(!pdfDoc||e.touches.length>0||e.changedTouches.length!==1)return;
      if(tool!=='cursor'&&tool!=='pan')return;
      const t=e.changedTouches[0],now=Date.now();
      const isDbl=(now-lt<320)&&Math.hypot(t.clientX-lx,t.clientY-ly)<28;
      lt=now;lx=t.clientX;ly=t.clientY;
      if(!isDbl)return;
      const sel=window.getSelection?String(window.getSelection()).trim():'';
      if(sel)return;
      lt=0;
      e.preventDefault();
      const fw=fitWidthZoom();
      const nz=(vZoom>fw*1.15)?fw:Math.min(4,Math.max(fw*2.2,vZoom*2));
      anchorZoomAt(nz,t.clientX,t.clientY);
    },{passive:false});
  })();

  /* --- Chỉ báo trang + thanh trượt nhảy nhanh tới trang --- */
  let ppCur=1,ppT=null;
  window.updatePagePill=function(best){
    if(best==null||best<0)return;
    ppCur=best+1;
    const n=(typeof vpages!=='undefined'&&vpages.length)||0;
    $('pagePill').textContent=ppCur+' / '+n;
    if($('pageJump').style.display==='flex'){$('pjRange').value=ppCur;$('pjLbl').textContent=ppCur+'/'+n;}
  };
  $('pageArea').addEventListener('scroll',()=>{
    if(!pdfDoc||!vpages||vpages.length<2)return;
    const p=$('pagePill');
    p.textContent=ppCur+' / '+vpages.length;
    p.classList.add('show');
    clearTimeout(ppT);ppT=setTimeout(()=>p.classList.remove('show'),1400);
  },{passive:true});
  function openPageJump(){
    if(!pdfDoc)return;
    const n=vpages.length,r=$('pjRange');
    r.min=1;r.max=n;r.value=ppCur;
    $('pjLbl').textContent=ppCur+'/'+n;
    $('pageJump').style.display='flex';
    $('pagePill').classList.remove('show');
  }
  $('pagePill').onclick=openPageJump;
  $('pjClose').onclick=()=>$('pageJump').style.display='none';
  $('pjRange').addEventListener('input',()=>{
    const v=+$('pjRange').value,n=vpages.length;
    $('pjLbl').textContent=v+'/'+n;
    const b=$('pageArea').querySelector('.vpage[data-idx="'+(v-1)+'"]');
    if(b)$('pageArea').scrollTop=Math.max(0,b.offsetTop-10);
  });

  /* --- Chế độ đọc toàn màn hình + giữ màn hình sáng --- */
  let __wl=null;
  async function reqWake(){try{if('wakeLock'in navigator)__wl=await navigator.wakeLock.request('screen');}catch(_){}}
  function relWake(){try{__wl&&__wl.release();}catch(_){}__wl=null;}
  document.addEventListener('visibilitychange',()=>{
    if(document.visibilityState==='visible'&&document.body.classList.contains('reading'))reqWake();
  });
  function toggleReading(on){
    const b=document.body;
    const want=(on===undefined)?!b.classList.contains('reading'):on;
    b.classList.toggle('reading',want);
    $('readExit').style.display=want?'flex':'none';
    if(want){try{document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen();}catch(_){ }reqWake();}
    else{try{document.fullscreenElement&&document.exitFullscreen();}catch(_){ }relWake();}
    if(pdfDoc)setTimeout(rerenderPages,80);
  }
  $('readExit').onclick=()=>toggleReading(false);
  $('btnFull').onclick=()=>toggleReading();

  /* --- EasyPDF v2.32 Quick Ball: compact, draggable, safe around top bar + ad slot --- */
  const FLOAT_KEY='ccpdf_float',FLOAT_POS='ccpdf_floatpos',FLOAT_V269_MIGRATE='ccpdf_float_v269_auto';
  function floatEnabled(){
    /* v2.70: lần đầu chạy bản mới, Nút nhanh được bật sẵn khi mở PDF.
       Sau lần này vẫn tôn trọng lựa chọn bật/tắt của người dùng. */
    if(LS.get(FLOAT_V269_MIGRATE,null)!=='1'){LS.set(FLOAT_V269_MIGRATE,'1');LS.set(FLOAT_KEY,'1');}
    const v=LS.get(FLOAT_KEY,null);return v==null?true:v==='1';
  }
  function floatIsMobile(){return !!(window.matchMedia&&matchMedia('(max-width:1024px)').matches);}
  function floatBounds(){
    const fb=$('floatBtn'),size=(fb&&fb.offsetWidth)||48,edge=8;
    let minY=edge,maxY=Math.max(edge,innerHeight-size-edge);
    if(floatIsMobile()&&document.body.classList.contains('hasdoc')){
      const tb=$('mobileTopbar');
      if(tb&&getComputedStyle(tb).display!=='none')minY=Math.max(minY,tb.getBoundingClientRect().bottom+edge);
      const ad=$('mobileAdSlot');
      if(ad&&getComputedStyle(ad).display!=='none')maxY=Math.min(maxY,ad.getBoundingClientRect().top-size-edge);
    }
    if(maxY<minY)maxY=minY;
    return {minY,maxY,size,edge};
  }
  function clampFloat(save){
    const fb=$('floatBtn');if(!fb)return;
    const b=floatBounds(),r=fb.getBoundingClientRect();
    const y=Math.max(b.minY,Math.min(b.maxY,isFinite(r.top)?r.top:b.minY+40));
    const side=(r.left+r.width/2<innerWidth/2)?'l':'r';
    fb.style.top=Math.round(y)+'px';
    fb.style[side==='l'?'left':'right']=b.edge+'px';
    fb.style[side==='l'?'right':'left']='auto';
    if(save)LS.set(FLOAT_POS,JSON.stringify({t:Math.round(y),side}));
    try{positionQuickExitEdit();}catch(_){}
  }
  let floatIdleTimer=0;
  function floatWake(){
    const fb=$('floatBtn');if(!fb)return;
    fb.classList.remove('idle');clearTimeout(floatIdleTimer);
    if(!$('floatMenu')?.classList.contains('open'))floatIdleTimer=setTimeout(()=>fb.classList.add('idle'),2200);
  }
  function closeFloatMenu(){
    const m=$('floatMenu'),fb=$('floatBtn');if(m)m.classList.remove('open');
    if(fb){fb.classList.remove('menuOpen');fb.setAttribute('aria-expanded','false');}
    floatWake();try{syncQuickExitEditUI();}catch(_){}
  }
  function syncFloatInfo(){
    const p=$('floatPageInfo'),z=$('floatZoomInfo');
    if(p){let cur=(typeof ppCur==='number'?ppCur:1),total=(typeof vpages!=='undefined'&&vpages.length)||1;p.textContent=cur+' / '+total;}
    if(z)z.textContent=$('zoomPct')?.textContent||Math.round((typeof vZoom==='number'?vZoom:1)*100)+'%';
  }

  /* v2.70 — trạng thái chỉnh sửa PDF độc lập với việc panel công cụ đang mở hay đã tự đóng.
     Nhờ vậy sau khi chọn Bút/Chữ/Tô sáng, nút “Thoát sửa” vẫn luôn sẵn để bấm một lần. */
  let pdfQuickEditActive=false;
  function positionQuickExitEdit(){
    const fb=$('floatBtn'),x=$('quickExitEdit');if(!fb||!x||x.style.display==='none')return;
    const r=fb.getBoundingClientRect(),gap=7,w=x.offsetWidth||88,h=x.offsetHeight||44;
    let left;
    if(r.left+r.width/2<innerWidth/2)left=r.right+gap;
    else left=r.left-w-gap;
    left=Math.max(6,Math.min(left,innerWidth-w-6));
    let top=r.top+(r.height-h)/2;
    top=Math.max(6,Math.min(top,innerHeight-h-6));
    x.style.left=Math.round(left)+'px';x.style.top=Math.round(top)+'px';
  }
  function syncQuickExitEditUI(){
    const x=$('quickExitEdit'),fb=$('floatBtn'),fm=$('floatMenu');if(!x)return;
    if(!pdfDoc)pdfQuickEditActive=false;
    const tab=document.body.dataset.mobileTab||'view';
    const quickVisible=!!fb&&getComputedStyle(fb).display!=='none';
    const show=pdfQuickEditActive&&!!pdfDoc&&tab==='view'&&!document.body.classList.contains('reading')&&quickVisible&&!(fm&&fm.classList.contains('open'));
    x.style.display=show?'flex':'none';
    if(show)requestAnimationFrame(positionQuickExitEdit);
    const eb=document.querySelector('#floatMenu [data-fa="edit"]');
    if(eb){const ic=eb.querySelector('i'),tx=eb.querySelector('span');if(ic)ic.textContent=pdfQuickEditActive?'✕':'✎';if(tx)tx.textContent=pdfQuickEditActive?T('Thoát sửa'):T('Sửa');eb.classList.toggle('cur',pdfQuickEditActive);}
    const nb=document.querySelector('#mobileNav [data-ma="edit"]');
    if(nb){
      nb.classList.toggle('hot',pdfQuickEditActive||$('commentBar')?.classList.contains('open'));
      const ni=nb.querySelector('.mi'),nt=nb.querySelector('span:last-child');
      if(ni)ni.textContent=pdfQuickEditActive?'✕':'✎';if(nt)nt.textContent=pdfQuickEditActive?T('Thoát'):T('Sửa');
      nb.setAttribute('aria-label',pdfQuickEditActive?T('Thoát chế độ chỉnh sửa'):T('Chỉnh sửa PDF'));
    }
  }
  window.setPdfQuickEditActive=function(on){pdfQuickEditActive=!!on;syncQuickExitEditUI();};
  window.syncQuickExitEditUI=syncQuickExitEditUI;
  window.exitPdfEditMode=function(){
    pdfQuickEditActive=false;
    /* Huỷ mọi thao tác/chờ đặt đang thuộc chế độ sửa nhưng không đụng tới nội dung đã lưu. */
    try{drawing=null;}catch(_){};try{areaDraw=null;}catch(_){};try{pendingAnnoTap=null;}catch(_){};
    try{annoPinchLock=false;annoTouchPointers.clear();document.body.classList.remove('anno-pinching');}catch(_){}
    try{closePdfTextComposer(true);}catch(_){try{$('pdfTextComposer')?.classList.remove('open','keyboard-open');}catch(__){}}
    try{closePdfNoteComposer(true);}catch(_){try{$('pdfNoteComposer')?.classList.remove('open','keyboard-open');}catch(__){}}
    try{if(typeof closeHLNote==='function')closeHLNote();}catch(_){}
    try{pendingPdfText='';pdfTextPlaceReady=false;document.body.classList.remove('pdf-text-place-ready');}catch(_){}
    try{pendImg=null;pendImgFile=null;pendStamp=null;}catch(_){}
    try{if(typeof clearImgSel==='function')clearImgSel();}catch(_){}
    try{if(typeof hideImgMenu==='function')hideImgMenu();}catch(_){}
    try{if(typeof toggleStampPanel==='function')toggleStampPanel(false);}catch(_){}
    try{if(typeof toggleMore==='function')toggleMore(false);}catch(_){}
    try{setTool('cursor');}catch(_){}
    const cb=$('commentBar');if(cb){cb.classList.remove('open','advanced');}
    const adv=$('mobileAnnoAdvanced');if(adv)adv.textContent=T('Công cụ nâng cao ▾');
    try{if(window.mobileCloseLayers)window.mobileCloseLayers();}catch(_){}
    $('mobileBackdrop')?.classList.remove('open');
    try{closeFloatMenu();}catch(_){}
    syncQuickExitEditUI();
    try{if(window.syncMobileUI)window.syncMobileUI();}catch(_){}
    try{showNotice(T('Đã thoát chế độ chỉnh sửa.'),1500);}catch(_){}
  };
  $('quickExitEdit').onclick=e=>{e.preventDefault();e.stopPropagation();window.exitPdfEditMode();};

  window.syncFloatUI=function(){
    const fb=$('floatBtn'),m=$('floatMenu');if(!fb)return;
    const tab=document.body.dataset.mobileTab||'view';
    const on=floatEnabled()&&!!pdfDoc&&tab==='view'&&!document.body.classList.contains('reading');
    fb.style.display=on?'flex':'none';
    if(!on&&m)m.classList.remove('open');
    const bf=$('btnFloat');if(bf)bf.classList.toggle('hot',floatEnabled());
    if(on){requestAnimationFrame(()=>{clampFloat(false);syncQuickExitEditUI();});floatWake();syncFloatInfo();}
    else syncQuickExitEditUI();
  };
  $('btnFloat').onclick=()=>{
    const nv=!floatEnabled();
    LS.set(FLOAT_KEY,nv?'1':'0');
    syncFloatUI();
    if(nv&&!pdfDoc&&typeof showNotice==='function')showNotice(T('Nút nổi sẽ hiện khi mở tài liệu PDF.'),3200);
  };
  (function(){
    const fb=$('floatBtn');let st=null;
    try{
      const p=LS.json(FLOAT_POS,null);
      if(p){fb.style.top=(Number(p.t)||120)+'px';fb.style[p.side==='l'?'left':'right']='8px';fb.style[p.side==='l'?'right':'left']='auto';}
    }catch(_){}
    fb.addEventListener('pointerdown',e=>{
      if(e.button!=null&&e.button!==0)return;
      e.preventDefault();floatWake();closeFloatMenu();
      try{fb.setPointerCapture(e.pointerId);}catch(_){}
      const r=fb.getBoundingClientRect();
      st={x:e.clientX,y:e.clientY,l:r.left,t:r.top,moved:false,t0:Date.now()};
      fb.style.transition='none';
    });
    fb.addEventListener('pointermove',e=>{
      if(!st)return;
      const dx=e.clientX-st.x,dy=e.clientY-st.y;
      if(Math.hypot(dx,dy)>7)st.moved=true;
      if(!st.moved)return;
      const b=floatBounds();
      fb.style.left=Math.max(b.edge,Math.min(innerWidth-b.size-b.edge,st.l+dx))+'px';
      fb.style.right='auto';
      fb.style.top=Math.max(b.minY,Math.min(b.maxY,st.t+dy))+'px';
      try{positionQuickExitEdit();}catch(_){}
    });
    fb.addEventListener('pointerup',()=>{
      if(!st)return;
      const wasTap=!st.moved&&Date.now()-st.t0<420;st=null;
      fb.style.transition='left .18s ease,right .18s ease,top .18s ease,opacity .22s ease,transform .18s ease';
      clampFloat(true);
      if(wasTap)setTimeout(toggleFloatMenu,0);else floatWake();
    });
    fb.addEventListener('pointercancel',()=>{st=null;clampFloat(true);floatWake();});
  })();
  function toggleFloatMenu(){
    const m=$('floatMenu'),fb=$('floatBtn');if(!m||!fb||!pdfDoc)return;
    if(m.classList.contains('open')){closeFloatMenu();return;}
    try{if(window.mobileCloseLayers)window.mobileCloseLayers();}catch(_){}
    // mobileCloseLayers also closes this menu; open it after all competing layers are gone.
    m.style.visibility='hidden';m.classList.add('open');fb.classList.add('menuOpen');fb.setAttribute('aria-expanded','true');
    syncFloatInfo();
    const r=fb.getBoundingClientRect(),b=floatBounds(),mw=m.offsetWidth,mh=m.offsetHeight;
    let left=(r.left+r.width/2<innerWidth/2)?r.right+8:r.left-mw-8;
    left=Math.max(6,Math.min(left,innerWidth-mw-6));
    let top=r.top+r.height/2-mh/2;
    const maxTop=Math.max(b.minY,Math.min(innerHeight-mh-6,(floatIsMobile()&&$('mobileAdSlot')&&getComputedStyle($('mobileAdSlot')).display!=='none')?$('mobileAdSlot').getBoundingClientRect().top-mh-6:innerHeight-mh-6));
    top=Math.max(b.minY,Math.min(top,maxTop));
    m.style.left=Math.round(left)+'px';m.style.top=Math.round(top)+'px';m.style.visibility='';
    floatWake();syncQuickExitEditUI();
  }
  $('floatClose').onclick=e=>{e.stopPropagation();closeFloatMenu();};
  document.addEventListener('pointerdown',e=>{
    const m=$('floatMenu');if(m&&m.classList.contains('open')&&!e.target.closest('#floatMenu,#floatBtn'))closeFloatMenu();
  },true);
  $('floatMenu').addEventListener('click',e=>{
    const b=e.target.closest('button[data-fa]');if(!b)return;
    const a=b.dataset.fa;
    if(a==='pages')document.querySelector('#mobileNav [data-ma="pages"]')?.click();
    else if(a==='find')$('mobileSearch')?.click();
    else if(a==='edit'){if(pdfQuickEditActive)window.exitPdfEditMode();else document.querySelector('#mobileNav [data-ma="edit"]')?.click();}
    else if(a==='zi'){$('zoomIn')?.click();setTimeout(syncFloatInfo,40);}
    else if(a==='zo'){$('zoomOut')?.click();setTimeout(syncFloatInfo,40);}
    else if(a==='imgbg'){
      if(!imgSel)showNotice(T('Chạm chọn ảnh trên trang trước, rồi bấm lại.'),3000);
      else setTimeout(showImgMenuForSelection,0);
    }
    else if(a==='imgsave'){
      /* v2.88: chưa xoá nền -> xoá nền thông minh trước; đã xoá nền -> lưu luôn bản hiện tại. */
      if(!imgSel)showNotice(T('Chạm chọn ảnh trên trang trước, rồi bấm lại.'),3000);
      else{const sel=imgSel;setTimeout(async()=>{
        const ann=sel.ann;if(!ann)return;
        if(!(ann._bgCut||ann._origKey||ann._orig)){const ok=await applyRemoveBg('auto',false);if(!ok)return;}
        await saveAnnImagePng(ann);
      },0);}
    }
    else if(a==='more'){if(window.mobileOpenSheet)window.mobileOpenSheet();else $('btnMore')?.click();}
    closeFloatMenu();
  });
  window.addEventListener('resize',()=>setTimeout(()=>{clampFloat(false);if($('floatMenu')?.classList.contains('open'))closeFloatMenu();},80));
  window.addEventListener('orientationchange',()=>setTimeout(()=>{clampFloat(false);closeFloatMenu();},220));
  syncFloatUI();
  refreshTransChips();
  /* ================== HẾT KHỐI TÍNH NĂNG ĐIỆN THOẠI ================== */


  /* ================== TẠO / SỬA MỤC LỤC (OUTLINE) — v2.10 ================== */
  let omItems=[],omTouched=false,omSeq=1;
  function omOid(vp){if(vp&&vp._omid==null)vp._omid=omSeq++;return vp?vp._omid:null;}
  function omReset(){omItems=[];omTouched=false;const b=$('omBox');if(b)b.style.display='none';document.body.classList.remove('omopen');}
  function omResolveIndex(it){
    if(!it)return -1;
    if(it.oid!=null){const i=vpages.findIndex(v=>v&&v._omid===it.oid);if(i>=0){it.li=i;return i;}}
    if(Number.isInteger(it.li)&&it.li>=0&&it.li<vpages.length){it.oid=omOid(vpages[it.li]);return it.li;}
    return -1;
  }
  async function omDestIndex(dest){
    try{
      let d=dest;
      if(typeof d==='string')d=await pdfDoc.getDestination(d);
      if(!Array.isArray(d)||!d[0])return -1;
      return await pdfDoc.getPageIndex(d[0]);
    }catch(_){return -1;}
  }
  async function omAutoImport(){
    if(!pdfDoc)return;
    try{
      const doc=pdfDoc;
      const ol=await doc.getOutline();
      if(!ol||!ol.length||doc!==pdfDoc)return;
      const list=[];
      async function walk(items,lv){
        for(const it of items){
          if(list.length>=400)return;
          const pi=await omDestIndex(it.dest);
          if(doc!==pdfDoc)return;
          if(pi>=0&&pi<vpages.length)list.push({t:it.title||'',lv:Math.min(2,lv),li:pi,oid:omOid(vpages[pi])});
          if(it.items&&it.items.length)await walk(it.items,lv+1);
        }
      }
      await walk(ol,0);
      if(doc!==pdfDoc)return;
      if(list.length&&!omItems.length){omItems=list;if($('omBox').style.display==='flex')omRender();}
    }catch(e){console.warn('Nhập mục lục:',e);}
  }
  function curViewPage(){
    const pa=$('pageArea');
    const mid=pa.scrollTop+pa.clientHeight*0.35;
    let best=0,bd=Infinity;
    pa.querySelectorAll('.vpage').forEach(b=>{const d=Math.abs(b.offsetTop-mid);if(d<bd){bd=d;best=+b.dataset.idx;}});
    return best;
  }
  function omGoto(i){
    const b=$('pageArea').querySelector('.vpage[data-idx="'+i+'"]');
    if(b)$('pageArea').scrollTop=Math.max(0,b.offsetTop-10);
  }
  function openOmBox(){
    if(!pdfDoc){alert(T('Mở một file PDF trước đã.'));return;}
    $('omBox').style.display='flex';
    document.body.classList.add('omopen');
    omRender();
  }
  window.openOmBox=openOmBox;
  function closeOmBox(){$('omBox').style.display='none';document.body.classList.remove('omopen');}
  function omChanged(){omTouched=true;markDirty();}
  function omRender(){
    const L=$('omList');if(!L)return;
    L.innerHTML='';
    if(!omItems.length){
      L.innerHTML='<div class="olMsg" style="padding:18px 10px">'+T('Chưa có mục nào. Cuộn tới trang cần đánh dấu rồi bấm ＋ Thêm trang hiện tại. Mỗi mục có 3 cấp (C1 → C3) để tạo cây mục lục.')+'</div>';
    }
    omItems.forEach((it,i)=>{
      const vi=omResolveIndex(it);
      const row=document.createElement('div');
      row.className='omRow'+(vi<0?' bad':'');
      row.style.marginLeft=(it.lv*18)+'px';
      row.innerHTML=
        '<button class="omLv" title="'+T('Đổi cấp mục (C1 → C2 → C3)')+'"></button>'+
        '<input class="omT" placeholder="Tiêu đề mục…">'+
        '<span class="omPw">Tr.<input class="omP" type="number" min="1"></span>'+
        '<button class="omCur" title="Gán trang đang xem">🎯</button>'+
        '<button class="omGo" title="Nhảy tới trang này">👁</button>'+
        '<button class="omUp" title="Chuyển lên">↑</button>'+
        '<button class="omDn" title="Chuyển xuống">↓</button>'+
        '<button class="omDel" title="Xóa mục">✕</button>';
      const q=sel=>row.querySelector(sel);
      q('.omLv').textContent='C'+(it.lv+1);
      q('.omT').value=it.t||'';
      q('.omP').max=vpages.length;
      q('.omP').value=vi>=0?vi+1:'';
      q('.omLv').onclick=()=>{it.lv=(it.lv+1)%3;omChanged();omRender();};
      q('.omT').oninput=e=>{it.t=e.target.value;omChanged();};
      q('.omT').onkeydown=e=>e.stopPropagation();
      q('.omP').onkeydown=e=>e.stopPropagation();
      q('.omP').onchange=e=>{
        const v=Math.round(+e.target.value);
        if(!(v>=1&&v<=vpages.length)){e.target.value=vi>=0?vi+1:'';return;}
        it.li=v-1;it.oid=omOid(vpages[v-1]);omChanged();omRender();
      };
      q('.omCur').onclick=()=>{const c=curViewPage();it.li=c;it.oid=omOid(vpages[c]);omChanged();omRender();};
      q('.omGo').onclick=()=>{const v=omResolveIndex(it);if(v>=0)omGoto(v);};
      q('.omUp').onclick=()=>{if(i>0){[omItems[i-1],omItems[i]]=[omItems[i],omItems[i-1]];omChanged();omRender();}};
      q('.omDn').onclick=()=>{if(i<omItems.length-1){[omItems[i+1],omItems[i]]=[omItems[i],omItems[i+1]];omChanged();omRender();}};
      q('.omDel').onclick=()=>{omItems.splice(i,1);omChanged();omRender();};
      L.appendChild(row);
    });
    $('omMsg').textContent=omItems.length?(T('Có # mục — sẽ ghi vào PDF khi bấm Lưu.').replace('#',omItems.length)):'';
  }
  function omAdd(child){
    if(!pdfDoc)return;
    const c=curViewPage();
    const sel=window.getSelection?String(window.getSelection()).trim():'';
    const t=(sel&&sel.length<=90)?sel:('Mục '+(omItems.length+1));
    let lv=0;
    if(omItems.length){lv=omItems[omItems.length-1].lv;if(child)lv=Math.min(2,lv+1);}
    omItems.push({t,lv,li:c,oid:omOid(vpages[c])});
    omChanged();omRender();
    const L=$('omList');L.scrollTop=L.scrollHeight;
    const inp=L.querySelector('.omRow:last-child .omT');
    if(inp){inp.focus();inp.select();}
  }
  async function writeOutlinePdf(out,idxs){
    if(!omItems.length)return;
    const flat=[];
    for(const it of omItems){
      const vi=omResolveIndex(it);if(vi<0)continue;
      const k=idxs.indexOf(vi);if(k<0)continue;
      flat.push({t:(it.t||'').trim()||('Trang '+(vi+1)),lv:it.lv|0,k});
    }
    if(!flat.length)return;
    let prev=-1;
    for(const f of flat){if(f.lv>prev+1)f.lv=prev+1;prev=f.lv;}
    const rootKids=[],stack=[{kids:rootKids,lv:-1}];
    for(const f of flat){
      while(stack.length>1&&stack[stack.length-1].lv>=f.lv)stack.pop();
      const node={t:f.t,k:f.k,lv:f.lv,kids:[]};
      stack[stack.length-1].kids.push(node);stack.push(node);
    }
    const ctx=out.context,N=PDFLib.PDFName,H=PDFLib.PDFHexString;
    const pages=out.getPages();
    const cnt=n=>n.kids.reduce((sm,c)=>sm+1+cnt(c),0);
    const rootRef=ctx.nextRef();
    function emit(nodes,parentRef){
      const refs=nodes.map(()=>ctx.nextRef());
      nodes.forEach((n,i)=>{
        const pg=pages[n.k];
        const d={Title:H.fromText(n.t),Parent:parentRef,
                 Dest:[pg.ref,N.of('XYZ'),null,pg.getSize().height,null]};
        if(i>0)d.Prev=refs[i-1];
        if(i<nodes.length-1)d.Next=refs[i+1];
        if(n.kids.length){
          const kr=emit(n.kids,refs[i]);
          d.First=kr[0];d.Last=kr[kr.length-1];d.Count=cnt(n);
        }
        ctx.assign(refs[i],ctx.obj(d));
      });
      return refs;
    }
    const top=emit(rootKids,rootRef);
    ctx.assign(rootRef,ctx.obj({Type:N.of('Outlines'),First:top[0],Last:top[top.length-1],
      Count:rootKids.reduce((sm,c)=>sm+1+cnt(c),0)}));
    out.catalog.set(N.of('Outlines'),rootRef);
    out.catalog.set(N.of('PageMode'),N.of('UseOutlines'));
  }
  $('olEditBtn').onclick=()=>openOmBox();
  $('omClose').onclick=closeOmBox;
  $('omAdd').onclick=()=>omAdd(false);
  $('omAddChild').onclick=()=>omAdd(true);
  $('omImport').onclick=async()=>{
    if(omItems.length&&!confirm(T('Thay danh sách hiện tại bằng mục lục đang nhúng trong file?')))return;
    omItems=[];
    await omAutoImport();
    omRender();
    if(!omItems.length)$('omMsg').textContent=T('File này chưa có mục lục nhúng sẵn — hãy tự thêm mục.');
  };
  $('omClear').onclick=()=>{
    if(!omItems.length)return;
    if(confirm(T('Xóa toàn bộ mục lục? (Sau khi lưu, file sẽ không còn mục lục)'))){omItems=[];omChanged();omRender();}
  };