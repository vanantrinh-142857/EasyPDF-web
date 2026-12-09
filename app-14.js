
  /* ================= HẾT v3.18 MODULE xlsbin ================= */
  /* ================= v3.18: MODULE xlfmt — SỬA CHỮ HIỂN THỊ CỦA SỐ =================
     SheetJS coi thẻ vùng miền "[$-409]" trong định dạng số là ký hiệu tiền tệ rỗng và in ra "$" (0 → "$0").
     Module này bỏ thẻ đó rồi định dạng lại chữ hiển thị (c.w); KHÔNG đổi c.z nên khi lưu định dạng gốc còn nguyên.
     API: easyXlsFixFormats(XLSX, workbook) → số ô đã sửa */
  (function(G){
    'use strict';
    G.easyXlsFixFormats=function(X,wb){
      let n=0;const memo=new Map();
      if(!X||!wb||!wb.Sheets)return 0;
      for(const name of wb.SheetNames||[]){
        const ws=wb.Sheets[name];if(!ws)continue;
        for(const k in ws){
          if(k.charCodeAt(0)===33)continue;const c=ws[k];
          if(!c||(c.t!=='n'&&c.t!=='s')||typeof c.z!=='string'||c.z.indexOf('[$-')<0)continue;   /* v4.0: thêm ô CHỮ (SheetJS 0.20.3 in '#NUM!' cho định dạng [$-409]@; bản 0.18.5 in '$Green') */
          let z=memo.get(c.z);if(z===undefined){z=c.z.replace(/\[\$-[0-9A-Fa-f]+\]/g,'')||'General';memo.set(c.z,z);}
          if(z===c.z)continue;
          try{let w=X.SSF.format(z,c.v);if(c.t==='s'&&/^#(NUM!|VALUE!|N\/A|NAME\?|REF!|DIV\/0!|NULL!)$/.test(w)&&!/^#/.test(String(c.v)))w=String(c.v);c.w=w;n++;}catch(_){if(c.t==='s'){c.w=String(c.v);n++;}}
        }
      }
      return n;
    };
  })(typeof window!=='undefined'?window:globalThis);
  /* ================= HẾT v3.18 MODULE xlfmt ================= */
  /* ================= v3.18: MODULE oxview — BẢNG GỌN & DẠNG THẺ =================
     Trách nhiệm: tìm ĐÚNG bảng dữ liệu trong trang tính (bảng Excel định nghĩa → vùng lọc → dòng ghim → đoán → người dùng chỉ định),
     rồi gắn lớp cho bảng HTML đang hiển thị: dòng tiêu đề, dòng dữ liệu, phần ngoài bảng, cột trống, cột khoá.
     Trước 3.18 hai chế độ này coi cả trang là một bảng có tiêu đề ở dòng 1 nên biểu mẫu + bảng bị trộn vào nhau.
     API: EasyOxViewLogic.detect / analyze (thuần, kiểm thử bằng Node) · easyOxView.build(ctx) (DOM) */
  (function(G){
    'use strict';
    const has=(X,ws,r,c)=>{const x=ws[X.utils.encode_cell({r,c})];return !!(x&&x.v!=null&&String(x.v).trim()!=='');};
    /* Danh sách vùng bảng, vùng nên dùng đứng đầu. ov = dòng tiêu đề người dùng chỉ định (0-based) hoặc null */
    function detect(X,ws,sh,ref,ov){
      const regs=[];
      const add=(hr,r1,c0,c1,src)=>{
        if(hr<ref.s.r||hr>ref.e.r)return;c0=Math.max(c0,ref.s.c);c1=Math.min(c1,ref.e.c);r1=Math.min(r1,ref.e.r);if(c1<c0)return;
        if(regs.some(g=>g.hr===hr&&g.c0===c0&&g.c1===c1))return;
        regs.push({hr,r1,c0,c1,src});
      };
      if(ov!=null&&ov>=0)add(ov,ref.e.r,ref.s.c,ref.e.c,'user');
      else{
        ((sh&&sh.tables)||[]).forEach(t=>{try{const g=X.utils.decode_range(t.ref);if(t.hdr>0)add(g.s.r+t.hdr-1,g.e.r,g.s.c,g.e.c,'table');}catch(_){}});
        const af=(sh&&sh.af)||(ws['!autofilter']&&ws['!autofilter'].ref);
        if(af){try{const g=X.utils.decode_range(af);add(g.s.r,ref.e.r,g.s.c,g.e.c,'filter');}catch(_){}}
        regs.sort((a,b)=>(b.r1-b.hr)*(b.c1-b.c0+1)-(a.r1-a.hr)*(a.c1-a.c0+1));
        if(!regs.length){
          const y=sh?(sh._y!==undefined?sh._y:((sh.view&&sh.view.ySplit)||0)):0;
          if(y>0&&y-1<=ref.e.r){let n=0;for(let c=ref.s.c;c<=ref.e.c;c++)if(has(X,ws,y-1,c))n++;if(n>=2)add(y-1,ref.e.r,ref.s.c,ref.e.c,'freeze');}
        }
        if(!regs.length){   /* đoán: dòng đầu tiên gần đủ cột, phần lớn là chữ, và ngay dưới còn dữ liệu */
          const lim=Math.min(ref.e.r,ref.s.r+60),cnt=[],str=[];let mx=0;
          for(let r=ref.s.r;r<=lim;r++){let n=0,s=0;for(let c=ref.s.c;c<=ref.e.c;c++){const x=ws[X.utils.encode_cell({r,c})];if(x&&x.v!=null&&String(x.v).trim()!==''){n++;if(x.t==='s')s++;}}cnt.push(n);str.push(s);if(n>mx)mx=n;}
          const need=Math.max(3,Math.ceil(mx*0.7));
          for(let i=0;i<cnt.length-1;i++){if(cnt[i]>=need&&str[i]>=cnt[i]*0.7&&cnt[i+1]>=need*0.5){add(ref.s.r+i,ref.e.r,ref.s.c,ref.e.c,'guess');break;}}
        }
      }
      /* bảng không phủ hết chiều ngang → thêm lựa chọn "mọi cột" dùng chung dòng tiêu đề */
      if(regs.length&&(regs[0].c0>ref.s.c||regs[0].c1<ref.e.c))add(regs[0].hr,ref.e.r,ref.s.c,ref.e.c,'all');
      return regs;
    }
    /* Nhãn cột, cột trống, cột khoá, dòng dữ liệu cuối của một vùng */
    function analyze(X,ws,g){
      const labels={},filled={},text={},merges=ws['!merges']||[];
      for(let c=g.c0;c<=g.c1;c++){
        let x=ws[X.utils.encode_cell({r:g.hr,c})];
        if(!(x&&x.v!=null&&String(x.v).trim()!=='')){const m=merges.find(m=>g.hr>=m.s.r&&g.hr<=m.e.r&&c>=m.s.c&&c<=m.e.c);x=m?ws[X.utils.encode_cell(m.s)]:null;}
        const t=x&&x.v!=null?String(x.w!=null?x.w:x.v).replace(/\s+/g,' ').trim():'';
        labels[c]=t||X.utils.encode_col(c);filled[c]=0;text[c]=0;
      }
      let last=g.hr,rows=0;
      for(let r=g.hr+1;r<=g.r1;r++){
        let any=false;
        for(let c=g.c0;c<=g.c1;c++){const x=ws[X.utils.encode_cell({r,c})];if(x&&x.v!=null&&String(x.v).trim()!==''){any=true;filled[c]++;if(x.t==='s'&&String(x.v).length<=40)text[c]++;}}
        if(any){last=r;rows++;}
      }
      const empty=new Set();let key=null,keyAny=null;
      for(let c=g.c0;c<=g.c1;c++){
        if(!filled[c]){empty.add(c);continue;}
        if(keyAny===null&&filled[c]>=rows*0.6)keyAny=c;
        if(key===null&&filled[c]>=rows*0.6&&text[c]>=filled[c]*0.6)key=c;
      }
      return {labels,empty,key:key!==null?key:keyAny,last,rows};
    }
    G.EasyOxViewLogic={detect,analyze};
    if(typeof document==='undefined')return;

    /* ---------------- phần giao diện ---------------- */
    const Q=[
      ['Bảng','Table','Tabel','표','表','Talaan','表格'],
      ['Mọi cột','All columns','Semua kolom','모든 열','すべての列','Lahat ng column','所有列'],
      ['Ngoài bảng: # dòng','Outside the table: # rows','Di luar tabel: # baris','표 밖: #행','表の外: #行','Labas ng talaan: # hilera','表格外：# 行'],
      ['Tiêu đề: dòng #','Header: row #','Judul: baris #','머리글: #행','見出し: #行目','Header: hilera #','标题：第 # 行'],
      ['Chạm vào dòng chứa tên cột','Tap the row that holds the column names','Ketuk baris yang berisi nama kolom','열 이름이 있는 행을 누르세요','列名のある行をタップ','I-tap ang hilerang may pangalan ng column','点按包含列名的那一行'],
      ['Tự động','Auto','Otomatis','자동','自動','Awtomatiko','自动'],
      ['Huỷ','Cancel','Batal','취소','キャンセル','Kanselahin','取消'],
      ['Cột','Columns','Kolom','열','列','Mga column','列'],
      ['Xong','Done','Selesai','완료','完了','Tapos','完成'],
      ['Bảng gọn: # dòng dữ liệu · tiêu đề ở dòng $ · ẩn % cột trống.','Compact: # data rows · header in row $ · % empty columns hidden.','Ringkas: # baris data · judul di baris $ · % kolom kosong disembunyikan.','간단히: 데이터 #행 · 머리글 $행 · 빈 열 %개 숨김.','簡易表示: データ#行 · 見出しは$行目 · 空の列%件を非表示。','Compact: # hilera ng data · header sa hilera $ · % walang-lamang column ang nakatago.','简洁：# 行数据 · 标题在第 $ 行 · 已隐藏 % 个空列。'],
      ['Dạng thẻ: # thẻ · tên cột lấy từ dòng $.','Cards: # cards · column names from row $.','Kartu: # kartu · nama kolom dari baris $.','카드: #장 · 열 이름은 $행.','カード: #枚 · 列名は$行目。','Card: # card · pangalan ng column mula sa hilera $.','卡片：# 张 · 列名取自第 $ 行。'],
      ['Chưa tìm thấy dòng tiêu đề — bấm "Tiêu đề" để chỉ dòng chứa tên cột.','No header row found — tap "Header" to point at the row with the column names.','Baris judul belum ditemukan — ketuk "Judul" untuk menunjuk baris nama kolom.','머리글 행을 찾지 못했습니다 — "머리글"을 눌러 열 이름 행을 지정하세요.','見出し行が見つかりません —「見出し」をタップして列名の行を指定してください。','Walang nakitang header — i-tap ang "Header" para ituro ang hilera ng pangalan ng column.','未找到标题行 — 点“标题”指定列名所在的行。'],
      ['Tiêu đề','Header','Judul','머리글','見出し','Header','标题'],
      ['Tệp không kèm định dạng ô (.csv hoặc Excel đời rất cũ): chỉ hiện độ rộng cột, chiều cao dòng, ô gộp.','This file carries no cell formatting (.csv or a very old Excel): only column widths, row heights and merged cells are shown.','Berkas ini tanpa format sel (.csv atau Excel sangat lama): hanya lebar kolom, tinggi baris, dan sel gabungan.','셀 서식이 없는 파일(.csv 또는 아주 오래된 Excel): 열 너비·행 높이·병합 셀만 표시합니다.','セル書式のないファイル（.csv または非常に古い Excel）: 列幅・行の高さ・結合セルのみ表示。','Walang format ng cell ang file (.csv o napakalumang Excel): lapad, taas at merged cell lang ang ipinapakita.','此文件不含单元格格式（.csv 或很旧的 Excel）：仅显示列宽、行高、合并单元格。']
    ];
    const i18n=()=>{const o={};Q.forEach(r=>{o[r[0]]={en:r[1],id:r[2],ko:r[3],ja:r[4],fil:r[5],'zh-CN':r[6]};});try{Object.assign(I18N,o);}catch(_){}};
    i18n();
    try{if(G.easyOxFid){const old=easyOxFid.i18n;easyOxFid.i18n=()=>{try{old&&old();}catch(_){}i18n();};}}catch(_){}

    const css=document.createElement('style');css.id='oxview318css';
    css.textContent=`
#ovDoc.ox .oxvbar{position:sticky;left:0;z-index:5;display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:6px 8px;width:min(100%,100vw);box-sizing:border-box;background:#f4f7fb;border-bottom:1px solid #dbe4ee}
#ovDoc.ox .oxvbar button{border:1px solid #c5d2e0;background:#fff;color:#1b2b3a;border-radius:16px;padding:5px 11px;font-size:12px;font-weight:700;line-height:1.3;min-height:30px;height:auto;width:auto;cursor:pointer;white-space:nowrap}
#ovDoc.ox .oxvbar button.on{background:#0e4c92;border-color:#0e4c92;color:#fff}
#ovDoc.ox .oxvbar .oxvhint{font-size:12.5px;font-weight:700;color:#9a3412;flex:1 1 100%}
#ovDoc.ox .oxvcols{display:none;flex:1 1 100%;flex-wrap:wrap;gap:4px 6px;max-height:38vh;overflow:auto;padding:4px 0}
#ovDoc.ox .oxvcols.open{display:flex}
#ovDoc.ox .oxvcols label{display:flex;align-items:center;gap:5px;font-size:12px;border:1px solid #d5e0ea;border-radius:8px;padding:4px 8px;background:#fff;max-width:46vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#ovDoc.ox.oxv td.oxoff,#ovDoc.ox.oxv th.oxoff{display:none!important}
#ovDoc.ox.oxv tr.oxempty{display:none!important}
#ovDoc.ox.oxv:not(.oxpick) table.oxprehide tr.oxout{display:none!important}
#ovDoc.ox.oxv.oxpick tr{cursor:pointer}
#ovDoc.ox.oxv.oxpick tr.oxempty{display:none!important}
#ovDoc.ox.oxv:not(.oxcard):not(.oxfid) tr:first-child:not(.oxhdr) td{position:static;background:none;font-weight:400}
#ovDoc.ox.oxv:not(.oxcard):not(.oxfid) tr.oxout td{background:#fbf7ef;color:#57534e}
#ovDoc.ox.oxv:not(.oxcard):not(.oxfid):not(.oxpick) tr.oxhdr td{position:sticky;top:0;z-index:3;background:var(--head-bg,#e8eef5);font-weight:700;vertical-align:bottom}
#ovDoc.ox.oxv:not(.oxcard):not(.oxfid):not(.oxpick) tr.oxdata td.oxkey{position:sticky;left:0;z-index:2;background:#fff;font-weight:700;box-shadow:1px 0 0 #c5d2e0;max-width:40vw}
#ovDoc.ox.oxv:not(.oxcard):not(.oxfid):not(.oxpick) tr.oxdata:nth-child(even) td.oxkey{background:var(--row-alt,#f6f8fb)}
#ovDoc.ox.oxv:not(.oxcard):not(.oxfid):not(.oxpick) tr.oxhdr td.oxkey{left:0;z-index:4;box-shadow:1px 0 0 #c5d2e0;max-width:40vw}
#ovDoc.ox.oxv:not(.oxcard):not(.oxfid) td{max-width:min(62vw,360px)}
#ovDoc.ox.oxv:not(.oxcard):not(.oxfid) td.oxnum{text-align:right;white-space:nowrap}
#ovDoc.ox.oxcard.oxv:not(.oxpick) tr.oxdata{display:flex;flex-direction:column;padding:6px 14px 8px}
#ovDoc.ox.oxcard.oxv:not(.oxpick) tr.oxdata td{display:grid;grid-template-columns:minmax(86px,36%) 1fr;column-gap:10px;align-items:baseline;padding:4px 0;border-bottom:1px solid #eef2f6;font-size:calc(var(--ovz,1)*13.5px);line-height:1.4}
#ovDoc.ox.oxcard.oxv:not(.oxpick) tr.oxdata td:last-child{border-bottom:none}
#ovDoc.ox.oxcard.oxv:not(.oxpick) tr.oxdata td[data-oxl]::before{content:attr(data-oxl);display:block;margin:0;font-size:11px;font-weight:700;letter-spacing:0;text-transform:none;color:#5b6b7f;overflow-wrap:anywhere}
#ovDoc.ox.oxcard.oxv:not(.oxpick) tr.oxdata td.oxkey{order:-1;display:block;font-size:calc(var(--ovz,1)*16px);font-weight:800;color:#0e4c92;padding:2px 0 6px;border-bottom:2px solid #dbe4ee}
#ovDoc.ox.oxcard.oxv:not(.oxpick) tr.oxdata td.oxkey[data-oxl]::before{font-size:10px;text-transform:uppercase;letter-spacing:.5px;color:#0f766e}
#ovDoc.ox.oxcard.oxv tr.oxout{margin:0 10px;padding:2px 4px;background:#fbf7ef;border-radius:8px}
#ovDoc.ox.oxcard.oxv tr.oxout td:not(.oxe){display:inline-block;margin-right:10px;padding:1px 0;font-size:12.5px;color:#57534e}
#ovDoc.ox.oxcard.oxv tr.oxout td::before{display:none!important}
#ovDoc.ox.oxcard.oxv.oxpick tr{margin:6px 10px 0;background:#fff;border:1px solid #cdd7e2;border-radius:10px;padding:6px 10px}
#ovDoc.ox.oxcard.oxv.oxpick tr.oxhdr{display:block;border-color:#0e4c92}
#ovDoc.ox.oxcard.oxv.oxpick td:not(.oxe){display:inline-block;margin-right:10px;padding:1px 0}
#ovDoc.ox.oxcard.oxv.oxpick td::before{display:none!important}
`;
    document.head.appendChild(css);

    const KEY='easy_ox_hdr_v1';
    const S={pick:{},cols:{},pre:{},picking:false,colsOpen:false};   /* nhớ trong phiên: vùng đang chọn, cột bị ẩn, mở phần ngoài bảng */
    const ovGet=k=>{try{const m=JSON.parse(LS.get(KEY,'')||'{}');return m[k]===undefined?null:m[k];}catch(_){return null;}};
    const ovSet=(k,v)=>{try{let m={};try{m=JSON.parse(LS.get(KEY,'')||'{}')||{};}catch(_){}
      if(v===null)delete m[k];else m[k]=v;const ks=Object.keys(m);if(ks.length>60)delete m[ks[0]];LS.set(KEY,JSON.stringify(m));}catch(_){}};
    const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;};
    const redraw=()=>{try{oxShowSheet(oxIdx);}catch(_){}};

    function build(ctx){
      const X=G.XLSX,{doc,table,ws,sh,md,name,file}=ctx;if(!X||!ws||!table)return false;
      const sk=file+'|'+name,ref=(typeof oxShownRef!=='undefined'&&oxShownRef)||X.utils.decode_range(ws['!ref']||'A1');
      const ov=ovGet(sk),regs=detect(X,ws,sh,ref,ov);
      let pi=S.pick[sk]||0;if(pi>=regs.length)pi=0;
      const g=regs[pi]||null,an=g?analyze(X,ws,g):null;
      doc.classList.add('oxv');doc.classList.toggle('oxpick',S.picking);
      const hidC=new Set(),hidR=new Set();
      if(sh){(sh.cols||[]).forEach(c=>{if(c.hidden)for(let k=c.min;k<=c.max&&k<=ref.e.c+1;k++)hidC.add(k-1);});if(sh.rows&&sh.rows.forEach)sh.rows.forEach((v,k)=>{if(v&&v.hidden)hidR.add(k-1);});}
      const userHide=S.cols[sk+'|'+pi]||(S.cols[sk+'|'+pi]=new Set());
      const offCol=c=>hidC.has(c)||(g?(c<g.c0||c>g.c1||an.empty.has(c)||userHide.has(c)):false);
      const trs=[...table.rows].filter(r=>!r.classList.contains('oxrowpics'));
      let nOut=0,nData=0;
      trs.forEach((tr,k)=>{
        const r=ref.s.r+k;let n=0;
        tr.classList.remove('oxhdr','oxtitle','oxempty','oxdata','oxhas','oxout');
        const isHdr=g&&r===g.hr,inData=g?(r>g.hr&&r<=an.last):true;
        [...tr.cells].forEach(td=>{
          const m=(td.id||'').match(/^sjs-(.+)$/),txt=(td.textContent||'').trim();
          const blank=x=>x&&((x.nodeType===3&&!/\S/.test(x.nodeValue))||(x.nodeType===1&&x.tagName==='BR'));
          while(blank(td.firstChild))td.removeChild(td.firstChild);while(blank(td.lastChild))td.removeChild(td.lastChild);
          td.classList.remove('oxoff','oxkey','oxnum');td.classList.toggle('oxe',txt==='');
          if(!m)return;
          const a=X.utils.decode_cell(m[1]),span=+td.getAttribute('colspan')||1;
          let off=true;for(let q=0;q<span;q++)if(!offCol(a.c+q)){off=false;break;}
          if((isHdr||inData)&&off){td.classList.add('oxoff');return;}
          if(txt!=='')n++;
          if(isHdr||inData){
            if(g&&a.c===an.key)td.classList.add('oxkey');
            const cell=ws[m[1]];if(inData&&cell&&(cell.t==='n'||cell.t==='d'))td.classList.add('oxnum');
            td.setAttribute('data-oxl',g?an.labels[a.c]:X.utils.encode_col(a.c));
          }else td.removeAttribute('data-oxl');
        });
        if(hidR.has(r)||n===0)tr.classList.add('oxempty');
        else if(isHdr)tr.classList.add('oxhdr');
        else if(inData){tr.classList.add('oxdata');nData++;}
        else{tr.classList.add('oxout');nOut++;}
        const nx=tr.nextElementSibling;
        if(nx&&nx.classList.contains('oxrowpics')){nx.classList.remove('oxempty','oxout');if(tr.classList.contains('oxdata'))tr.classList.add('oxhas');else if(tr.classList.contains('oxout'))nx.classList.add('oxout');else nx.classList.add('oxempty');}
      });
      table.classList.toggle('oxprehide',!S.pre[sk]);

      /* thanh điều khiển */
      doc.querySelectorAll('.oxvbar').forEach(e=>e.remove());
      const bar=el('div','oxvbar');
      if(S.picking){
        bar.appendChild(el('div','oxvhint','👆 '+T('Chạm vào dòng chứa tên cột')));
        const bA=el('button','',T('Tự động'));bA.type='button';bA.onclick=()=>{ovSet(sk,null);S.picking=false;S.pick[sk]=0;redraw();};
        const bC=el('button','',T('Huỷ'));bC.type='button';bC.onclick=()=>{S.picking=false;redraw();};
        bar.appendChild(bA);bar.appendChild(bC);
      }else{
        const many=regs.length>1;
        if(many)regs.forEach((q,i)=>{const lab=q.src==='all'?T('Mọi cột'):T('Bảng')+' '+X.utils.encode_col(q.c0)+'–'+X.utils.encode_col(q.c1);const b=el('button',i===pi?'on':'',lab);b.type='button';b.onclick=()=>{S.pick[sk]=i;S.colsOpen=false;redraw();};bar.appendChild(b);});
        const bH=el('button','','✎ '+(g?T('Tiêu đề: dòng #').replace('#',g.hr+1):T('Tiêu đề')));bH.type='button';bH.onclick=()=>{S.picking=true;redraw();};bar.appendChild(bH);
        if(nOut){const bO=el('button',S.pre[sk]?'on':'',(S.pre[sk]?'▾ ':'▸ ')+T('Ngoài bảng: # dòng').replace('#',nOut));bO.type='button';bO.onclick=()=>{S.pre[sk]=!S.pre[sk];redraw();};bar.appendChild(bO);}
        if(g){
          const bK=el('button',S.colsOpen?'on':'','☰ '+T('Cột'));bK.type='button';bar.appendChild(bK);
          const box=el('div','oxvcols'+(S.colsOpen?' open':''));
          for(let c=g.c0;c<=g.c1;c++){
            if(hidC.has(c)||an.empty.has(c))continue;
            const lb=el('label'),cb=el('input');cb.type='checkbox';cb.checked=!userHide.has(c);cb.disabled=c===an.key;
            cb.onchange=()=>{if(cb.checked)userHide.delete(c);else userHide.add(c);redraw();};
            lb.appendChild(cb);lb.appendChild(document.createTextNode(an.labels[c]));box.appendChild(lb);
          }
          bK.onclick=()=>{S.colsOpen=!S.colsOpen;box.classList.toggle('open',S.colsOpen);bK.classList.toggle('on',S.colsOpen);};
          bar.appendChild(box);
        }
      }
      table.parentNode.insertBefore(bar,table);
      /* dòng thông báo */
      const mm=document.getElementById('ovMsg');
      if(mm&&!/^Tệp lớn|^Bảng lớn|^Large/.test(mm.textContent)){
        let nEmpty=0;if(g)an.empty.forEach(c=>{if(!hidC.has(c))nEmpty++;});
        mm.textContent=!g?T('Chưa tìm thấy dòng tiêu đề — bấm "Tiêu đề" để chỉ dòng chứa tên cột.')
          :md==='card'?T('Dạng thẻ: # thẻ · tên cột lấy từ dòng $.').replace('#',nData).replace('$',g.hr+1)
          :T('Bảng gọn: # dòng dữ liệu · tiêu đề ở dòng $ · ẩn % cột trống.').replace('#',nData).replace('$',g.hr+1).replace('%',nEmpty);
      }
      return true;
    }
    /* chế độ chọn dòng tiêu đề: chạm một dòng bất kỳ */
    document.addEventListener('click',ev=>{
      if(!S.picking)return;
      const td=ev.target&&ev.target.closest?ev.target.closest('#ovDoc.ox.oxv td'):null;if(!td)return;
      const m=(td.id||'').match(/^sjs-(.+)$/);if(!m)return;
      ev.stopPropagation();ev.preventDefault();
      try{const r=G.XLSX.utils.decode_cell(m[1]).r,nm=oxWb.SheetNames[oxIdx],fk=((oxSourceFile&&oxSourceFile.name)||'')+'|'+nm;ovSet(fk,r);S.pick[fk]=0;}catch(_){}
      S.picking=false;redraw();
    },true);
    G.easyOxView={build,reset:()=>{S.picking=false;S.colsOpen=false;}};
  })(typeof window!=='undefined'?window:globalThis);
  /* ================= HẾT v3.18 MODULE oxview ================= */
  /* <<<<< HẾT MODULE 3.18 <<<<< */
  /* >>>>> MODULE 3.19 (sinh từ modules-3.19/, đừng sửa tay ở đây) >>>>> */
  /* ================= v3.19: MODULE oxsize — KÉO ĐỔI CỠ CỘT / DÒNG, NHẤN GIỮ ĐỂ VỪA CHỮ ("Bản gốc") =================
     - Kéo mép PHẢI tiêu đề cột (A, B, C…) sang ngang → đổi bề rộng; kéo mép DƯỚI số dòng theo dọc → đổi chiều cao.
     - Nhấn giữ tiêu đề cột → bề rộng vừa chữ dài nhất trong cột; nhấn giữ số dòng → chiều cao vừa nội dung dòng.
       Đang chọn nhiều cột/dòng và nhấn giữ một cái trong số đó → áp cho cả vùng chọn.
     - Chỉ đổi cách XEM (ghi đè trong bộ nhớ của trang tính đang mở); không ghi vào tệp. "Trả cỡ ô về như tệp" ở menu ⋮.
     API: easyOxSize.has() · easyOxSize.reset()   Phụ thuộc: oxGridApi (lưới v3.06), oxFidRezoom (v2.94), XLSX */
  (function(G){
    'use strict';
    const EDGE=16,HOLD=550,MOVE=8;
    const css=document.createElement('style');
    css.textContent=
      '#ovDoc.oxfid .oxch,#ovDoc.oxfid .oxrh{position:relative}\n'+
      '#ovDoc.oxfid .oxch::after{content:"";position:absolute;right:-1px;top:4px;bottom:4px;width:3px;border-radius:2px;background:transparent}\n'+
      '#ovDoc.oxfid .oxch.on::after{background:#0b57d0}\n'+
      '#ovDoc.oxfid .oxrh.on::after{content:"";position:absolute;left:4px;right:4px;bottom:-1px;height:3px;border-radius:2px;background:#0b57d0}\n'+
      '#ovDoc .oxcorner .oxpin{display:flex;align-items:center;justify-content:center;height:100%;font-size:14px;cursor:pointer}\n'+
      '#oxSzLine{position:fixed;z-index:99990;background:#0b57d0;pointer-events:none;display:none}\n'+
      '#oxSzTip{position:fixed;z-index:99991;display:none;pointer-events:none;background:rgba(32,33,36,.92);color:#fff;border-radius:10px;padding:6px 10px;font:600 13px/1.3 Roboto,Arial,sans-serif;white-space:nowrap}\n';
    document.head.appendChild(css);
    const Q=[
      ['Bỏ ghim dòng/cột','Unfreeze rows/columns'],['Trả cỡ ô về như tệp','Restore cell sizes from file'],
      ['Đã bỏ ghim.','Unfrozen.'],['Cột # vừa chữ','Column # fitted'],['Dòng # vừa nội dung','Row # fitted'],
      ['ký tự','chars'],['Đã trả cỡ ô về như tệp.','Cell sizes restored from the file.']
    ];
    try{Q.forEach(r=>{I18N[r[0]]=Object.assign(I18N[r[0]]||{},{en:r[1]});});}catch(_){}

    const api=()=>G.oxGridApi&&G.oxGridApi.ctx();
    const X=()=>G.XLSX;
    let line,tip;
    function ui(){if(!line){line=document.createElement('div');line.id='oxSzLine';tip=document.createElement('div');tip.id='oxSzTip';document.body.appendChild(line);document.body.appendChild(tip);}}
    function hideUi(){if(line){line.style.display='none';tip.style.display='none';}}

    /* ---- ghi đè kích thước trong đối tượng trang tính (sh) ---- */
    function setColPx(sh,c,px){
      if(!sh._cols0)sh._cols0=sh.cols.slice();
      const old=sh.cols.find(x=>c+1>=x.min&&c+1<=x.max)||null;
      sh.cols=sh.cols.filter(x=>!(x._ov&&x.min===c+1));
      sh.cols.unshift({min:c+1,max:c+1,px:Math.max(4,Math.round(px)),w:null,hidden:false,s:old?old.s:0,_ov:1});
    }
    function setRowPt(sh,rn,pt){
      if(!sh._rows0)sh._rows0=new Map(sh.rows);
      const old=sh.rows.get(rn);
      sh.rows.set(rn,Object.assign({},old||{s:0,hidden:false},{ht:Math.max(3,Math.round(pt*4)/4),hidden:false}));
    }
    function has(){const c=api();return !!(c&&c.sh&&(c.sh._cols0||c.sh._rows0));}
    function reset(){
      const c=api();if(!c||!c.sh)return;const sh=c.sh;
      if(sh._cols0){sh.cols=sh._cols0;delete sh._cols0;}
      if(sh._rows0){sh.rows=sh._rows0;delete sh._rows0;}
      redraw(c,null).then(()=>{try{showNotice(T('Đã trả cỡ ô về như tệp.'),2200);}catch(_){}});
    }
    /* tháo phần tử chữ tràn / cắt chữ đã dựng (v3.18) để lần dựng lại tính theo kích thước mới */
    function unwrap(td){
      if(!td._oxd)return;delete td._oxd;
      const d=td.querySelector(':scope>div.oxsp,:scope>div[data-ox-clip]');
      if(d){while(d.firstChild)td.insertBefore(d.firstChild,d);d.remove();const d2=td.querySelector(':scope>div.oxsp,:scope>div[data-ox-clip]');if(d2){while(d2.firstChild)td.insertBefore(d2.firstChild,d2);d2.remove();}}
      td.classList.remove('oxsr','oxhash','oxcl');delete td.dataset.oxspill;delete td.dataset.oxfull;
      if(td.classList.contains('oxhash')===false&&td.dataset.oxh!==undefined)delete td.dataset.oxh;
      if(/calc\(var\(--oxz/.test(td.style.fontSize))td.style.fontSize='';
    }
    async function redraw(c,rows){
      const doc=c.doc,sl=doc.scrollLeft,st=doc.scrollTop;
      (rows?rows.flatMap(k=>c.trs[k]?[...c.trs[k].cells]:[]):[...c.table.querySelectorAll('td')]).forEach(unwrap);
      if(G.oxFidRezoom)await G.oxFidRezoom();
      doc.scrollLeft=sl;doc.scrollTop=st;
    }

    /* ---- vừa chữ ---- */
    const fontCache=new Map();let cv;
    function textW(td,txt){
      if(!cv)cv=document.createElement('canvas').getContext('2d');
      const k=td.className+'|'+td.style.fontSize;let f=fontCache.get(k);
      if(!f){const cs=getComputedStyle(td);f=cs.fontStyle+' '+cs.fontWeight+' '+cs.fontSize+' '+cs.fontFamily;fontCache.set(k,f);}
      cv.font=f;return cv.measureText(txt).width;
    }
    function fitCol(c,cc){
      const x=X(),Z=c.Z||1;let best=0;
      for(let k=0;k<c.trs.length;k++){
        const r=c.ref.s.r+k,a=x.utils.encode_cell({r,c:cc}),td=document.getElementById('sjs-'+a);
        if(!td||(+td.getAttribute('colspan')||1)>1||!c.rowH[k])continue;
        const cell=c.ws[a];if(!cell||cell.v==null||cell.v==='')continue;
        const s=String(cell.w!=null?cell.w:cell.v);
        s.split('\n').forEach(t=>{const w=textW(td,t)/Z;if(w>best)best=w;});
      }
      if(!best)return null;
      return Math.min(1600,best+10);
    }
    function fitRow(c,k){
      const tr=c.trs[k];if(!tr||!c.rowH[k])return null;
      const Z=c.Z||1,clips=[...tr.querySelectorAll('div[data-ox-clip]')],old=tr.style.height;
      clips.forEach(d=>{d._mh=d.style.maxHeight;d.style.maxHeight='none';});
      tr.style.height='auto';
      let h=0;[...tr.cells].forEach(td=>{if((+td.getAttribute('rowspan')||1)>1)return;if(!(td.textContent||'').trim())return;h=Math.max(h,td.scrollHeight);});
      tr.style.height=old;clips.forEach(d=>{d.style.maxHeight=d._mh;});
      if(!h)return c.sh.defRow||15;
      return (h+2)/Z*72/96;
    }
    function selCols(c,cc){const R=G.oxGridApi.sel&&G.oxGridApi.sel();return (R&&cc>=R.c1&&cc<=R.c2&&R.r1<=c.ref.s.r&&R.r2>=c.ref.e.r&&R.c2>R.c1)?range(R.c1,R.c2):[cc];}
    function selRows(c,rr){const R=G.oxGridApi.sel&&G.oxGridApi.sel();return (R&&rr>=R.r1&&rr<=R.r2&&R.c1<=c.ref.s.c&&R.c2>=c.ref.e.c&&R.r2>R.r1)?range(R.r1,R.r2):[rr];}
    const range=(a,b)=>{const o=[];for(let i=a;i<=b&&o.length<500;i++)o.push(i);return o;};
    async function autoFit(h){
      const c=api();if(!c)return;
      try{navigator.vibrate&&navigator.vibrate(18);}catch(_){}
      if(h.classList.contains('oxch')){
        const list=selCols(c,+h.dataset.c);let n=0;
        list.forEach(cc=>{const px=fitCol(c,cc);if(px){setColPx(c.sh,cc,px);n++;}});
        if(n)await redraw(c,null);
        try{showNotice(T('Cột # vừa chữ').replace('#',list.length>1?X().utils.encode_col(list[0])+'–'+X().utils.encode_col(list[list.length-1]):X().utils.encode_col(list[0])),1600);}catch(_){}
      }else{
        const list=selRows(c,c.ref.s.r+(+h.dataset.k));const ks=[];
        list.forEach(rr=>{const k=rr-c.ref.s.r,pt=fitRow(c,k);if(pt){setRowPt(c.sh,rr+1,pt);ks.push(k);}});
        if(ks.length)await redraw(c,ks);
        try{showNotice(T('Dòng # vừa nội dung').replace('#',list.length>1?(list[0]+1)+'–'+(list[list.length-1]+1):String(list[0]+1)),1600);}catch(_){}
      }
    }

    /* ---- cử chỉ trên thanh tiêu đề ---- */
    let g=null,swallow=0;
    function edgeOf(h,x,y){
      const b=h.getBoundingClientRect();
      if(h.classList.contains('oxch')){const z=Math.min(EDGE,b.width/3);return x>=b.right-z&&x<=b.right+6?'col':null;}
      const z=Math.min(EDGE,b.height/3);return y>=b.bottom-z&&y<=b.bottom+6?'row':null;
    }
    function start(e,pt){
      const h=e.target.closest&&e.target.closest('#ovDoc.oxfid .oxch,#ovDoc.oxfid .oxrh');if(!h)return false;
      if(document.body.classList.contains('editing')&&false)return false;
      const c=api();if(!c)return false;
      const kind=edgeOf(h,pt.clientX,pt.clientY);
      g={h,kind,x0:pt.clientX,y0:pt.clientY,moved:false,c,timer:0};
      if(kind){
        const b=h.getBoundingClientRect();g.b=b;ui();
        if(kind==='col'){g.base=b.width;line.style.cssText='display:block;width:2px;top:'+c.doc.getBoundingClientRect().top+'px;height:'+c.doc.clientHeight+'px;left:'+(b.right-1)+'px';}
        else{g.base=b.height;line.style.cssText='display:block;height:2px;left:'+c.doc.getBoundingClientRect().left+'px;width:'+c.doc.clientWidth+'px;top:'+(b.bottom-1)+'px';}
        tipShow(pt,g.base);
        return true;
      }
      g.timer=setTimeout(()=>{if(g&&!g.moved){const h0=g.h;g=null;swallow=Date.now();autoFit(h0);}},HOLD);
      return false;   /* không chặn cuộn: chỉ nhấn giữ đứng yên mới là "vừa chữ" */
    }
    function tipShow(pt,sz){
      const c=g.c,Z=c.Z||1;let s;
      if(g.kind==='col'){const px=sz/Z;s=X().utils.encode_col(+g.h.dataset.c)+': '+(Math.max(0,(px-5)/7)).toFixed(1).replace('.',',')+' '+T('ký tự')+' · '+Math.round(px)+' px';}
      else{const pt2=sz/Z*72/96;s=(c.ref.s.r+(+g.h.dataset.k)+1)+': '+pt2.toFixed(1).replace('.',',')+' pt';}
      tip.textContent=s;tip.style.display='block';
      tip.style.left=Math.min(innerWidth-tip.offsetWidth-6,Math.max(6,pt.clientX-tip.offsetWidth/2))+'px';
      tip.style.top=Math.max(6,pt.clientY-58)+'px';
    }
    function move(pt){
      if(!g)return false;
      const dx=pt.clientX-g.x0,dy=pt.clientY-g.y0;
      if(Math.abs(dx)>MOVE||Math.abs(dy)>MOVE){g.moved=true;clearTimeout(g.timer);}
      if(!g.kind)return false;
      const Z=g.c.Z||1,min=4*Z;
      if(g.kind==='col'){g.sz=Math.max(min,g.base+dx);line.style.left=(g.b.left+g.sz-1)+'px';}
      else{g.sz=Math.max(min,g.base+dy);line.style.top=(g.b.top+g.sz-1)+'px';}
      tipShow(pt,g.sz);return true;
    }
    async function end(){
      if(!g)return;const s=g;g=null;clearTimeout(s.timer);
      if(!s.kind)return;
      hideUi();swallow=Date.now();
      if(!s.moved||s.sz==null)return;
      const c=s.c,Z=c.Z||1;
      if(s.kind==='col'){const cc=+s.h.dataset.c;selCols(c,cc).forEach(x=>setColPx(c.sh,x,s.sz/Z));await redraw(c,null);}
      else{const rr=c.ref.s.r+(+s.h.dataset.k),ks=selRows(c,rr);ks.forEach(x=>setRowPt(c.sh,x+1,s.sz/Z*72/96));await redraw(c,ks.map(x=>x-c.ref.s.r));}
    }
    document.addEventListener('touchstart',e=>{if(e.touches.length!==1){if(g){clearTimeout(g.timer);if(g.kind)hideUi();g=null;}return;}if(start(e,e.touches[0])){e.preventDefault();e.stopPropagation();}},{capture:true,passive:false});
    document.addEventListener('touchmove',e=>{if(g&&g.kind){e.preventDefault();e.stopPropagation();}if(e.touches[0])move(e.touches[0]);},{capture:true,passive:false});
    document.addEventListener('touchend',e=>{if(g&&g.kind){e.preventDefault();}end();},{capture:true,passive:false});
    document.addEventListener('touchcancel',()=>{if(g){clearTimeout(g.timer);hideUi();g=null;}},true);
    document.addEventListener('mousedown',e=>{if(e.button!==0||e.sourceCapabilities&&e.sourceCapabilities.firesTouchEvents)return;if(start(e,e)){e.preventDefault();e.stopPropagation();}},true);
    document.addEventListener('mousemove',e=>{if(g&&g.kind)move(e);},true);
    document.addEventListener('mouseup',()=>{if(g)end();},true);
    /* nuốt cú chạm ngay sau khi kéo / nhấn giữ (không để nó chọn cả cột); chạm 📌 ở góc = bỏ ghim */
    document.addEventListener('click',e=>{
      if(Date.now()-swallow<450&&e.target.closest&&e.target.closest('#ovDoc .oxch,#ovDoc .oxrh')){e.stopPropagation();e.preventDefault();return;}
      const p=e.target.closest&&e.target.closest('#ovDoc .oxcorner');
      if(p&&G.oxGridApi&&G.oxGridApi.isFrozen()){e.stopPropagation();e.preventDefault();G.oxGridApi.toggleFreeze();try{showNotice(T('Đã bỏ ghim.'),1600);}catch(_){}}
    },true);
    G.easyOxSize={has,reset};
  })(window);
  /* ================= HẾT v3.19 MODULE oxsize ================= */
  /* <<<<< HẾT MODULE 3.19 <<<<< */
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
  /* >>>>> MODULE 3.21 (sinh từ modules-3.21/, đừng sửa tay ở đây) >>>>> */
  /* ================= v3.21: MODULE xlhtml — "EXCEL" THỰC CHẤT LÀ BẢNG HTML (.xls do Tekla / SAP / web xuất) =================
     Nhiều phần mềm xuất báo cáo thành trang HTML rồi đặt đuôi .xls. Excel vẫn mở được: mọi <table> xếp chồng vào MỘT trang tính,
     kiểu ô lấy từ CSS (<style>, class, style=…) và các thuộc tính mso-*. SheetJS thì tách mỗi bảng thành một sheet và bỏ hết kiểu ô.
     Module này đọc tệp theo đúng cách Excel hiểu, rồi xuất ra:
       - workbook SheetJS một trang tính (số/chữ đúng kiểu, định dạng số, ô gộp, độ rộng cột) → EasyXlsHtml.workbook(X, doc)
       - XML kiểu ô + XML trang tính cùng dạng .xlsx để bộ dựng "Bản gốc" (v2.94) dùng chung một đường → EasyXlsHtml.xml(doc, measure)
     Logic thuần (không đụng DOM, chạy được trong Node). Trình duyệt KHÔNG được dùng để phân tích HTML: tệp thật hay thiếu </style>, </head>…
     API: EasyXlsHtml.sniff(u8) · decode(u8) · parse(text, {name}) · workbook(X, doc) · xml(doc, measure) */
  (function(G){
    'use strict';
    const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'');
    const colName=c=>{let s='',n=c+1;while(n>0){s=String.fromCharCode(65+(n-1)%26)+s;n=Math.floor((n-1)/26);}return s;};
    const NAMED={black:'000000',white:'FFFFFF',red:'FF0000',blue:'0000FF',green:'008000',lime:'00FF00',yellow:'FFFF00',gray:'808080',grey:'808080',silver:'C0C0C0',navy:'000080',maroon:'800000',olive:'808000',
      purple:'800080',teal:'008080',aqua:'00FFFF',cyan:'00FFFF',fuchsia:'FF00FF',magenta:'FF00FF',orange:'FFA500',brown:'A52A2A',pink:'FFC0CB',darkblue:'00008B',darkred:'8B0000',darkgreen:'006400',
      lightgrey:'D3D3D3',lightgray:'D3D3D3',windowtext:'000000',window:'FFFFFF',gold:'FFD700',violet:'EE82EE',indigo:'4B0082'};
    function color(v){
      if(!v)return null;v=String(v).trim().toLowerCase().replace(/\s*!important$/,'');
      let m=/^#([0-9a-f]{6})$/.exec(v);if(m)return m[1].toUpperCase();
      m=/^#([0-9a-f])([0-9a-f])([0-9a-f])$/.exec(v);if(m)return (m[1]+m[1]+m[2]+m[2]+m[3]+m[3]).toUpperCase();
      m=/^rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)$/.exec(v);if(m)return [m[1],m[2],m[3]].map(x=>('0'+Math.min(255,+x).toString(16)).slice(-2)).join('').toUpperCase();
      return NAMED[v]||null;
    }
    /* độ dài CSS → điểm (pt) */
    function pt(v){
      const m=/^(-?\d*\.?\d+)\s*(pt|px|in|cm|mm|em)?$/i.exec(String(v||'').trim());if(!m)return null;
      const n=parseFloat(m[1]),u=(m[2]||'px').toLowerCase();
      return u==='pt'?n:u==='px'?n*0.75:u==='in'?n*72:u==='cm'?n*28.3465:u==='mm'?n*2.83465:n*10;
    }
    function decls(text){
      const o={};
      String(text||'').split(';').forEach(d=>{
        let i=d.indexOf(':');if(i<0)i=d.indexOf('=');      /* tệp thật có cả kiểu viết sai "font-style=bold" */
        if(i<0)return;const k=d.slice(0,i).trim().toLowerCase();let v=d.slice(i+1).trim();
        if(k)o[k]=v;
      });
      return o;
    }
    /* mso-number-format:"0\.00 " → 0.00 (kèm dấu cách cuối);  general → General */
    function numFmt(v){
      if(v==null)return null;v=String(v).trim();
      if(/^(["']?)general\1$/i.test(v))return 'General';
      if((v[0]==='"'&&v[v.length-1]==='"')||(v[0]==="'"&&v[v.length-1]==="'"))v=v.slice(1,-1);
      v=v.replace(/\\([0-9A-Fa-f]{4})/g,(_,h)=>String.fromCharCode(parseInt(h,16))).replace(/\\(.)/g,'$1').replace(/^\[ENG\]/i,'');
      if(v==='@'||/^text$/i.test(v))return '@';
      return v||null;
    }
    const BSTYLE={solid:1,dashed:1,dotted:1,double:1,none:1,hidden:1,'dot-dash':1,'dot-dot-dash':1,hairline:1,groove:1,ridge:1,inset:1,outset:1};
    /* một giá trị viền CSS → {w,st,col}; thuộc tính nào không ghi thì undefined (giữ của luật trước, đúng như Excel xử lý "border:1.0pt") */
    function border(v){
      const o={};
      String(v||'').trim().split(/\s+/).forEach(t=>{
        const l=t.toLowerCase();if(!l)return;
        if(BSTYLE[l])o.st=(l==='hidden')?'none':l;
        else if(pt(l)!==null&&/\d/.test(l))o.w=pt(l);
        else if(l==='thin')o.w=0.5;else if(l==='medium')o.w=1.5;else if(l==='thick')o.w=2.5;
        else{const c=color(l);if(c)o.col=c;}
      });
      return o;
    }
    const SIDES=['top','right','bottom','left'];
    /* áp một bộ khai báo CSS lên kiểu ô đang dựng */
    function apply(st,d){
      for(const k in d){
        const v=d[k],l=String(v).toLowerCase().replace(/\s*!important$/,'');
        if(k==='color'){const c=color(l);if(c)st.color=c;}
        else if(k==='background'||k==='background-color'){const c=color(l.split(/\s+/)[0]);if(c)st.bg=c;else if(/^(none|transparent|auto)$/.test(l))st.bg=null;}
        else if(k==='font-weight')st.b=(l==='bold'||l==='bolder'||parseInt(l,10)>=600);
        else if(k==='font-style'){if(l==='italic'||l==='oblique')st.i=true;else if(l==='normal')st.i=false;}   /* "font-style=bold" (sai) → Excel bỏ qua */
        else if(k==='font-size'){const p=pt(l);if(p>0)st.sz=Math.round(p*10)/10;}
        else if(k==='font-family'){const n=String(v).split(',')[0].trim().replace(/^["']|["']$/g,'');if(n)st.name=n;}
        else if(k==='text-decoration'){st.u=/underline/.test(l);st.strike=/line-through/.test(l);}
        else if(k==='text-align'){if(/^(left|center|right|justify)$/.test(l))st.hz=l;else if(l==='general')st.hz='';}
        else if(k==='vertical-align'){st.vt=({top:'top',middle:'center',center:'center',bottom:'bottom',baseline:'bottom'})[l]||st.vt;}
        else if(k==='white-space')st.wrap=!/nowrap/.test(l);
        else if(k==='mso-number-format'){const f=numFmt(v);if(f)st.z=f;}
        else if(k==='border'){const b=border(v);SIDES.forEach(s=>{st.bd[s]=Object.assign({},st.bd[s],b);});}
        else if(/^border-(top|right|bottom|left)$/.test(k)){const s=k.slice(7);st.bd[s]=Object.assign({},st.bd[s],border(v));}
        else if(k==='border-color'){const c=color(l);if(c)SIDES.forEach(s=>{st.bd[s]=Object.assign({},st.bd[s],{col:c});});}
        else if(k==='border-style'){if(BSTYLE[l])SIDES.forEach(s=>{st.bd[s]=Object.assign({},st.bd[s],{st:l});});}
        else if(k==='border-width'){const p=pt(l);if(p!==null)SIDES.forEach(s=>{st.bd[s]=Object.assign({},st.bd[s],{w:p});});}
      }
    }
    const blank=()=>({color:null,bg:null,b:false,i:false,u:false,strike:false,sz:10,name:'Arial',hz:'',vt:'bottom',wrap:false,z:'General',bd:{top:{},right:{},bottom:{},left:{}}});
    const clone=s=>{const o=Object.assign({},s);o.bd={top:Object.assign({},s.bd.top),right:Object.assign({},s.bd.right),bottom:Object.assign({},s.bd.bottom),left:Object.assign({},s.bd.left)};return o;};
    /* viền CSS → tên nét của Excel */
    function edge(b){
      if(!b||!b.st||b.st==='none')return null;
      const w=b.w==null?0.5:b.w;if(w<=0)return null;
      let s;
      if(b.st==='double')s='double';
      else if(b.st==='dotted')s='dotted';
      else if(b.st==='dashed')s=w>=1?'mediumDashed':'dashed';
      else if(b.st==='dot-dash')s=w>=1?'mediumDashDot':'dashDot';
      else if(b.st==='dot-dot-dash')s=w>=1?'mediumDashDotDot':'dashDotDot';
      else if(b.st==='hairline')s='hair';
      else s=w>=2?'thick':w>=1?'medium':'thin';
      return {s,c:b.col||'000000'};
    }
    const ENT={nbsp:' ',amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",copy:'©',reg:'®',deg:'°',plusmn:'±',micro:'µ',times:'×',divide:'÷',ndash:'–',mdash:'—',hellip:'…',bull:'•',middot:'·',euro:'€',sup2:'²',sup3:'³',frac12:'½',oslash:'ø',Oslash:'Ø',phi:'φ',Phi:'Φ',Delta:'Δ',delta:'δ'};
    const unent=s=>s.replace(/&(#x[0-9a-f]+|#\d+|[a-z0-9]+);/gi,(m,e)=>{
      if(e[0]==='#'){const n=(e[1]==='x'||e[1]==='X')?parseInt(e.slice(2),16):parseInt(e.slice(1),10);return n>0&&n<0x110000?String.fromCodePoint(n):m;}
      return ENT[e]!==undefined?ENT[e]:(ENT[e.toLowerCase()]!==undefined?ENT[e.toLowerCase()]:m);
    });
    function attrs(t){
      const o={};const re=/([a-zA-Z_:][\w:.-]*)\s*(?:=\s*("([^"]*)"|'([^']*)'|[^\s"'>\/]+))?/g;let m;
      while((m=re.exec(t)))o[m[1].toLowerCase()]=m[3]!==undefined?m[3]:m[4]!==undefined?m[4]:m[2]!==undefined?m[2]:'';
      return o;
    }
    /* Excel coi chữ số "trần" là số. Chỉ khoảng trắng ASCII bị cắt; &nbsp; là ký tự thật nên có nó thì ô là chữ. */
    const NUM=/^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/,NUM_T=/^[+-]?\d{1,3}(?:,\d{3})+(?:\.\d+)?$/,PCT=/^[+-]?(?:\d+\.?\d*|\.\d+)%$/;

    function sniff(u8){
      if(!u8||u8.length<8)return false;
      if(u8[0]===0xD0&&u8[1]===0xCF)return false;if(u8[0]===0x50&&u8[1]===0x4B)return false;if(u8[0]===0x09&&u8[1]===0x08)return false;
      let i=0;if(u8[0]===0xEF&&u8[1]===0xBB&&u8[2]===0xBF)i=3;
      while(i<u8.length&&i<4096&&(u8[i]===0x20||u8[i]===0x09||u8[i]===0x0A||u8[i]===0x0D))i++;
      if(u8[i]!==0x3C)return false;                                   /* phải mở đầu bằng "<" */
      let s='';const n=Math.min(u8.length,65536);for(let k=i;k<n;k++)s+=String.fromCharCode(u8[k]);
      if(/<\?mso-application|<Workbook[\s>]|urn:schemas-microsoft-com:office:spreadsheet/i.test(s.slice(0,2000)))return false;   /* SpreadsheetML 2003: để SheetJS đọc */
      if(/<table[\s>]/i.test(s))return true;
      if(/<html[\s>]|<!doctype\s+html/i.test(s)){let t='';for(let k=n;k<u8.length&&k<n+4e6;k++)t+=String.fromCharCode(u8[k]);return /<table[\s>]/i.test(t);}
      return false;
    }
    /* UTF-8 hợp lệ thì dùng UTF-8; không thì theo <meta charset>, mặc định windows-1252 (đúng như Excel đoán) */
    function decode(u8){
      let head='';for(let k=0;k<Math.min(u8.length,4096);k++)head+=String.fromCharCode(u8[k]);
      const m=/charset\s*=\s*["']?\s*([\w-]+)/i.exec(head.replace(/mso-font-charset[^;]*;?/gi,''));
      const want=m?m[1].toLowerCase():'';
      if(!want||want==='utf-8'||want==='utf8'){try{return new TextDecoder('utf-8',{fatal:true}).decode(u8);}catch(_){}}
      for(const enc of [want&&want!=='utf-8'&&want!=='utf8'?want:null,'windows-1252']){if(!enc)continue;try{return new TextDecoder(enc).decode(u8);}catch(_){}}
      let s='';for(let k=0;k<u8.length;k++)s+=String.fromCharCode(u8[k]);return s;
    }

    function parse(text,opt){
      opt=opt||{};
      /* ---- luật CSS trong <style> (tệp thật hay thiếu </style>: lấy tới thẻ <table> đầu tiên) ---- */
      const rules={},order=[];
      const so=/<style[^>]*>/i.exec(text);
      if(so){
        let end=text.search(/<\/style\s*>/i);const ft=text.search(/<table[\s>]/i);
        if(end<0||(ft>=0&&end>ft))end=ft<0?text.length:ft;
        const css=text.slice(so.index+so[0].length,end).replace(/<!--|-->/g,'').replace(/\/\*[\s\S]*?\*\//g,'');
        const re=/([^{}]*)\{([^{}]*)\}/g;let m;
        while((m=re.exec(css))){
          const d=decls(m[2]);
          m[1].split(',').forEach(sel=>{sel=sel.trim().toLowerCase().replace(/^.*\s/,'');if(!sel||sel[0]==='@')return;
            if(!rules[sel]){rules[sel]={};order.push(sel);}Object.assign(rules[sel],d);});
        }
      }
      const cache=new Map();
      /* kiểu gốc của một lớp, theo chuỗi mso-style-parent (vd .title → style0) */
      function styleOf(sel,seen){
        sel=sel.toLowerCase();if(cache.has(sel))return clone(cache.get(sel));
        const r=rules[sel]||rules['.'+sel];seen=seen||{};
        let st=blank();
        if(r&&!seen[sel]){seen[sel]=1;const par=r['mso-style-parent'];if(par){const p=String(par).trim().toLowerCase();if(rules[p]||rules['.'+p])st=styleOf(rules[p]?p:'.'+p,seen);}apply(st,r);}
        cache.set(sel,clone(st));return st;
      }
      const baseTd=styleOf('td'),baseTh=(()=>{const s=rules.th?styleOf('th'):clone(baseTd);if(!rules.th){s.b=true;s.hz=s.hz||'center';}return s;})();

      /* ---- duyệt thẻ: table / tr / td / th ---- */
      const grid=[],cellStyle=[],merges=[],styles=[],styleIx=new Map();let maxC=0;
      const sid=st=>{const k=JSON.stringify(st);let i=styleIx.get(k);if(i===undefined){i=styles.length;styles.push(st);styleIx.set(k,i);}return i;};
      const occ=new Map();        /* ô bị chiếm bởi rowspan/colspan */
      const tagRe=/<(\/?)(table|tr|td|th)\b([^>]*)>/gi;let m,row=-1,col=0,tblCount=0,inTable=0,trAttr={},tblBase=0,cellOpen=null,lastEnd=0,rowOpen=false;
      function closeCell(upto){
        if(!cellOpen)return;
        const c=cellOpen;cellOpen=null;
        let raw=text.slice(c.from,upto);
        const st=c.st;
        if(/<(b|strong)\b/i.test(raw))st.b=true;if(/<(i|em)\b/i.test(raw))st.i=true;if(/<u\b/i.test(raw))st.u=true;
        const fc=/<font\b[^>]*\bcolor\s*=\s*["']?([#\w]+)/i.exec(raw);if(fc){const cc=color(fc[1]);if(cc)st.color=cc;}
        raw=raw.replace(/<br\s*\/?>/gi,'\n').replace(/<\/(p|div)\s*>/gi,'\n').replace(/<[^>]*>/g,'');
        let v=unent(raw).replace(/\r/g,'').replace(/[ \t\f\v]*\n[ \t\f\v]*/g,'\n').replace(/[ \t\f\v]+/g,' ').replace(/^[ \n]+|[ \n]+$/g,'');
        let cell=null;
        if(c.a['x:num']!==undefined&&c.a['x:num']!==''&&isFinite(+c.a['x:num']))cell={t:'n',v:+c.a['x:num']};
        else if(v!==''){
          if(c.a['x:str']===undefined&&st.z!=='@'&&NUM.test(v))cell={t:'n',v:parseFloat(v)};
          else if(c.a['x:str']===undefined&&st.z!=='@'&&NUM_T.test(v))cell={t:'n',v:parseFloat(v.replace(/,/g,''))};
          else if(c.a['x:str']===undefined&&st.z!=='@'&&PCT.test(v)){cell={t:'n',v:parseFloat(v)/100};if(st.z==='General')st.z='0%';}
          else cell={t:'s',v:v};
        }
        const s=sid(st);
        for(let r=c.r;r<c.r+c.rs;r++)for(let k=c.c;k<c.c+c.cs;k++){
          if(!grid[r]){grid[r]=[];cellStyle[r]=[];}
          cellStyle[r][k]=s;if(r===c.r&&k===c.c&&cell)grid[r][k]=cell;
        }
        if(c.merge&&(c.cs>1||c.rs>1))merges.push({r1:c.r,c1:c.c,r2:c.r+c.rs-1,c2:c.c+c.cs-1});
        if(c.c+c.cs>maxC)maxC=c.c+c.cs;
      }
      const sepRows=[];
      while((m=tagRe.exec(text))){
        const close=m[1]==='/',tag=m[2].toLowerCase(),selfClose=/\/\s*$/.test(m[3]);
        if(tag==='table'){
          closeCell(m.index);
          if(!close){inTable++;if(inTable===1){if(tblCount>0){row++;sepRows.push(row);}tblCount++;}}   /* Excel chèn 1 dòng trống (gộp ngang) giữa hai bảng */
          else if(inTable>0)inTable--;
          rowOpen=false;continue;
        }
        if(!inTable)continue;
        if(tag==='tr'){
          closeCell(m.index);
          if(!close){row++;col=0;rowOpen=true;trAttr=attrs(m[3]);if(!grid[row]){grid[row]=[];cellStyle[row]=[];}}
          else rowOpen=false;
          continue;
        }
        if(close){closeCell(m.index);continue;}
        /* <td> / <th> mở */
        closeCell(m.index);
        if(!rowOpen){row++;col=0;rowOpen=true;trAttr={};if(!grid[row]){grid[row]=[];cellStyle[row]=[];}}
        while(occ.get(row+','+col))col++;
        const a=attrs(m[3].replace(/\/\s*$/,''));
        const cs=Math.max(1,Math.min(1000,parseInt(a.colspan,10)||1)),rs=Math.max(1,Math.min(5000,parseInt(a.rowspan,10)||1));
        let st=clone(tag==='th'?baseTh:baseTd);
        if(trAttr.bgcolor){const c=color(trAttr.bgcolor);if(c)st.bg=c;}
        (a.class||'').split(/\s+/).forEach(cl=>{if(!cl)return;const k='.'+cl.toLowerCase(),r=rules[k]||rules[tag+k];
          if(r){const par=r['mso-style-parent'];if(par){const p=String(par).trim().toLowerCase(),pr=rules[p]||rules['.'+p];if(pr)apply(st,pr);}apply(st,r);}});
        if(a.bgcolor){const c=color(a.bgcolor);if(c)st.bg=c;}
        const inl=decls(a.style);apply(st,inl);
        if(a.align&&inl['text-align']===undefined&&!/text-align/.test(JSON.stringify(rules['.'+String(a.class||'').toLowerCase()]||{}))){const al=a.align.toLowerCase();if(/^(left|center|right)$/.test(al)&&!st.hz)st.hz=al;}
        const ignoreSpan=/colspan/i.test(inl['mso-ignore']||'');
        for(let r=row;r<row+rs;r++)for(let k=col;k<col+cs;k++)if(r!==row||k!==col)occ.set(r+','+k,1);
        occ.set(row+','+col,1);
        cellOpen={r:row,c:col,cs,rs,a,st,from:m.index+m[0].length,merge:!ignoreSpan};
        if(selfClose)closeCell(m.index+m[0].length);
        col+=cs;
      }
      closeCell(text.length);
      const nRows=grid.length,nCols=Math.max(maxC,1);
      /* dòng ngăn giữa hai bảng: gộp ngang hết bề rộng, không viền (như Excel) */
      const sepStyle=sid(blank());
      sepRows.forEach(r=>{if(r<nRows){if(!cellStyle[r]){cellStyle[r]=[];grid[r]=[];}for(let k=0;k<nCols;k++)cellStyle[r][k]=sepStyle;if(nCols>1)merges.push({r1:r,c1:0,r2:r,c2:nCols-1});}});
      let name=String(opt.name||'Sheet1').replace(/\.[a-z0-9]+$/i,'').replace(/[\\\/?*\[\]:]/g,' ').slice(0,31).trim()||'Sheet1';
      return {name,rows:nRows,cols:nCols,grid,cellStyle,styles,merges,tables:tblCount};
    }

    /* bề rộng cột (px) vừa chữ dài nhất — Excel tự giãn cột khi mở bảng HTML. measure(text, kiểu) → px; không có thì ước lượng theo số ký tự */
    function colWidths(doc,measure){
      if(doc._w)return doc._w;
      const w=new Array(doc.cols).fill(0),inMerge=new Set();
      doc.merges.forEach(g=>{if(g.c2>g.c1)for(let r=g.r1;r<=g.r2;r++)for(let c=g.c1;c<=g.c2;c++)inMerge.add(r+','+c);});
      const est=(t,st)=>t.length*(st.sz||10)*(st.b?0.78:0.72);
      for(let r=0;r<doc.rows;r++){const row=doc.grid[r];if(!row)continue;
        for(let c=0;c<doc.cols;c++){const cell=row[c];if(!cell||inMerge.has(r+','+c))continue;
          const st=doc.styles[doc.cellStyle[r][c]]||blank(),t=cell.w!==undefined?cell.w:String(cell.v);
          const ms=Object.assign({},st,{name:shown(st.name)});let px=0;t.split('\n').forEach(line=>{let p=0;try{p=measure?measure(line,ms):est(line,st);}catch(_){p=est(line,st);}if(p>px)px=p;});
          if(px>w[c])w[c]=px;}}
      return (doc._w=w.map(p=>p>0?Math.min(1800,Math.ceil(p)+10):64));          /* +10 px lề hai bên; cột trống = 64 px mặc định */
    }

    function workbook(X,doc){
      const ws={},fmt=(z,v)=>{try{return X.SSF.format(z||'General',v);}catch(_){return String(v);}};
      for(let r=0;r<doc.rows;r++){const row=doc.grid[r];if(!row)continue;
        for(let c=0;c<doc.cols;c++){const cell=row[c];if(!cell)continue;
          const st=doc.styles[doc.cellStyle[r][c]]||{},o={t:cell.t,v:cell.v};
          if(cell.t==='n'){o.z=st.z&&st.z!=='@'?st.z:'General';o.w=fmt(o.z,cell.v);}else o.w=cell.v;
          cell.w=o.w;ws[colName(c)+(r+1)]=o;}}
      ws['!ref']='A1:'+colName(Math.max(0,doc.cols-1))+Math.max(1,doc.rows);
      if(doc.merges.length)ws['!merges']=doc.merges.map(g=>({s:{r:g.r1,c:g.c1},e:{r:g.r2,c:g.c2}}));
      const wb=X.utils.book_new();X.utils.book_append_sheet(wb,ws,doc.name);
      return wb;
    }

    /* Phông không có trên máy (vd "Bookman Old") thì Excel thay bằng Arial → làm theo, để chữ và bề rộng cột giống bản gốc */
    const KNOWN=/^(arial|times new roman|calibri|cambria|tahoma|verdana|courier new|segoe ui|georgia|consolas|helvetica|roboto|carlito|bookman old style|century gothic|garamond|trebuchet ms|comic sans ms|symbol|wingdings)$/i;
    const shown=n=>KNOWN.test(String(n||'').trim())?String(n).trim():'Arial';
    function xml(doc,measure){
      const fonts=[],fills=[],borders=[],xfs=[];
      doc.styles.forEach(st=>{
        fonts.push('<font>'+(st.b?'<b/>':'')+(st.i?'<i/>':'')+(st.strike?'<strike/>':'')+(st.u?'<u val="single"/>':'')+'<sz val="'+(st.sz||10)+'"/>'+(st.color?'<color rgb="FF'+st.color+'"/>':'')+'<name val="'+esc(shown(st.name))+'"/></font>');
        /* ô không tô nền → nền trắng (Excel tắt đường lưới và để trắng; tránh luật xen kẽ màu dòng của app) */
        fills.push('<fill><patternFill patternType="solid"><fgColor rgb="FF'+(st.bg||'FFFFFF')+'"/></patternFill></fill>');
        const side=n=>{const e=edge(st.bd[n]);return e?'<'+n+' style="'+e.s+'"><color rgb="FF'+e.c+'"/></'+n+'>':'';};
        borders.push('<border>'+side('left')+side('right')+side('top')+side('bottom')+'</border>');
        const k=xfs.length;
        xfs.push('<xf fontId="'+k+'" fillId="'+k+'" borderId="'+k+'"><alignment vertical="'+(st.vt||'bottom')+'"'+(st.hz?' horizontal="'+st.hz+'"':'')+(st.wrap?' wrapText="1"':'')+'/></xf>');
      });
      /* kiểu 0 của .xlsx là kiểu mặc định → đẩy mọi chỉ số lên 1 */
      const def='<font><sz val="10"/><name val="Arial"/></font>';
      const styles='<styleSheet><fonts>'+def+fonts.join('')+'</fonts><fills><fill><patternFill patternType="none"/></fill>'+fills.join('')+'</fills><borders><border/>'+borders.join('')+'</borders><cellXfs><xf fontId="0" fillId="0" borderId="0"/>'+
        xfs.map(x=>x.replace(/fontId="(\d+)" fillId="(\d+)" borderId="(\d+)"/,(_,a,b,c)=>'fontId="'+(+a+1)+'" fillId="'+(+b+1)+'" borderId="'+(+c+1)+'"')).join('')+'</cellXfs></styleSheet>';
      const w=colWidths(doc,measure);
      let x='<worksheet xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheetViews><sheetView showGridLines="0"></sheetView></sheetViews><sheetFormatPr defaultRowHeight="12.75"/>';
      x+='<cols>'+w.map((px,i)=>'<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+(Math.max(1,(px-5)/7)).toFixed(3)+'" customWidth="1"/>').join('')+'</cols><sheetData>';
      for(let r=0;r<doc.rows;r++){
        const cs=doc.cellStyle[r];if(!cs){x+='<row r="'+(r+1)+'"/>';continue;}
        let c='';for(let k=0;k<doc.cols;k++)if(cs[k]!==undefined)c+='<c r="'+colName(k)+(r+1)+'" s="'+(cs[k]+1)+'"/>';
        x+='<row r="'+(r+1)+'">'+c+'</row>';
      }
      x+='</sheetData>';
      if(doc.merges.length)x+='<mergeCells>'+doc.merges.map(g=>'<mergeCell ref="'+colName(g.c1)+(g.r1+1)+':'+colName(g.c2)+(g.r2+1)+'"/>').join('')+'</mergeCells>';
      return {styles,sheet:x+'</worksheet>',widths:w};
    }
    G.EasyXlsHtml={sniff,decode,parse,workbook,xml,colWidths};
  })(typeof window!=='undefined'?window:globalThis);
  /* ================= HẾT v3.21 MODULE xlhtml ================= */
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
  /* ================= v4.3.2: MODULE xlfast — MỞ EXCEL NHANH =================
     Tệp xuất từ Google Sheets / LibreOffice hay khai báo hàng chục nghìn ô RỖNG chỉ mang định dạng (1.000 dòng × 26 cột mỗi sheet).
     SheetJS tạo một đối tượng cho từng ô đó ở MỌI sheet, bảng HTML vẽ hết chúng → điện thoại mở file mất hàng chục giây.
     Module này (chỉ .xlsx/.xlsm/.xltx/.xltm ≤ 25 MB):
       1) bỏ các ô KHÔNG có giá trị/công thức khỏi bản XML đưa cho SheetJS (chỉ khi bỏ được nhiều) → đọc nhanh hơn nhiều lần
       2) tính VÙNG DÙNG THẬT từng sheet: ô có giá trị, ô có nền/viền, ô gộp, ảnh/hình vẽ → oxShowSheet chỉ dựng vùng này
       3) giữ gói zip đã giải nén + XML sheet đã bỏ các dòng trống ở cuối cho kiểu "Bản gốc" (khỏi giải nén và phân tích lại)
     Tệp gốc KHÔNG đổi: lưu vẫn vá trên tệp gốc (oxPatchOriginalXlsx).
     API: easyXlFast.prep(u8,file) → {u8, ext:{tên sheet: {r,c} | null}} | null · easyXlFast.zip(file) · easyXlFast.sheetXml(file,path) */
  (function(G){
    'use strict';
    const MAXF=25*1024*1024,MIN_STRIP=0.3,PAD_R=3,EMU=9525;
    const P='(?:[A-Za-z_][\\w.-]*:)?';
    let last=null;   // {file, zip, xml:{path: XML đã bỏ dòng trống cuối}}
    const ent=s=>String(s).replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&amp;/g,'&');
    const RA={};const att=(a,n)=>{const re=RA[n]||(RA[n]=new RegExp('(?:^|\\s)'+n+'="([^"]*)"'));const m=re.exec(a);return m?m[1]:null;};
    function cellRC(ref){const m=/^\$?([A-Z]{1,3})\$?(\d+)$/.exec(ref||'');if(!m)return null;let c=0;for(let i=0;i<m[1].length;i++)c=c*26+m[1].charCodeAt(i)-64;return {r:+m[2]-1,c:c-1};}
    function relsOf(s,base){
      const out={},dir=base.slice(0,base.lastIndexOf('/')+1);
      (s.match(new RegExp('<'+P+'Relationship\\s[^>]*>','g'))||[]).forEach(t=>{
        const id=att(t,'Id'),tg=att(t,'Target');if(!id||!tg)return;
        let p=tg[0]==='/'?tg.slice(1):dir+tg;const parts=[];p.split('/').forEach(x=>{if(x==='..')parts.pop();else if(x&&x!=='.')parts.push(x);});
        out[id]={target:parts.join('/'),type:att(t,'Type')||''};});
      return out;
    }
    const relsPath=p=>{const i=p.lastIndexOf('/');return p.slice(0,i+1)+'_rels/'+p.slice(i+1)+'.rels';};
    /* kiểu ô "nhìn thấy được" khi ô rỗng: nền (không phải trắng) hoặc có viền */
    function visibleXf(st){
      const sec=n=>{const m=new RegExp('<'+P+n+'\\b[^>]*>([\\s\\S]*?)</'+P+n+'>').exec(st);return m?m[1]:'';};
      const items=(s,n)=>s.match(new RegExp('<'+P+n+'\\b(?:[^>]*\\/>|[^>]*>[\\s\\S]*?</'+P+n+'>)','g'))||[];
      const fillVis=items(sec('fills'),'fill').map(f=>{const pt=/patternType="([^"]+)"/.exec(f);if(!pt||pt[1]==='none')return /gradientFill/.test(f);
        const fg=/<(?:\w+:)?fgColor\s([^>]*)\/?>/.exec(f),a=fg?fg[1]:'';
        if(pt[1]==='solid'&&(/rgb="(?:FF)?FFFFFF"/i.test(a)||(/theme="0"/.test(a)&&!/tint=/.test(a))))return false;   // nền trắng = như không tô
        return true;});
      const bdVis=items(sec('borders'),'border').map(b=>/\sstyle="(?!none")/.test(b));
      return items(sec('cellXfs'),'xf').map(x=>{const fi=+(att(x,'fillId')||0),bi=+(att(x,'borderId')||0);return !!(fillVis[fi]||bdVis[bi]);});
    }
    /* phạm vi ảnh/hình vẽ (ước lượng theo cỡ ô mặc định khi neo một ô) */
    function drawExt(s){
      let r=-1,c=-1;const up=(rr,cc)=>{if(rr>r)r=rr;if(cc>c)c=cc;};
      const num=(t,n)=>{const m=new RegExp('<'+P+n+'>\\s*(\\d+)\\s*</'+P+n+'>').exec(t);return m?+m[1]:0;};
      (s.match(new RegExp('<'+P+'(twoCellAnchor|oneCellAnchor|absoluteAnchor)\\b[\\s\\S]*?</'+P+'\\1>','g'))||[]).forEach(a=>{
        const to=new RegExp('<'+P+'to>([\\s\\S]*?)</'+P+'to>').exec(a),fr=new RegExp('<'+P+'from>([\\s\\S]*?)</'+P+'from>').exec(a),ex=new RegExp('<'+P+'ext\\s[^>]*cx="(\\d+)"[^>]*cy="(\\d+)"').exec(a);
        if(to){up(num(to[1],'row'),num(to[1],'col'));return;}
        const r0=fr?num(fr[1],'row'):0,c0=fr?num(fr[1],'col'):0;
        if(ex)up(r0+Math.ceil(+ex[2]/EMU/20),c0+Math.ceil(+ex[1]/EMU/64));else up(r0,c0);
      });
      return r<0?null:{r,c};
    }
    /* Giải nén bằng bộ zip có sẵn của SheetJS (đồng bộ, nhanh) thay cho JSZip (chia nhỏ theo nhịp → chậm hơn nhiều lần).
       Bọc lại thành giao diện kiểu JSZip — file(p).async('string'|'uint8array') — cho kiểu "Bản gốc" dùng chung. */
    const dec=new TextDecoder(),enc=new TextEncoder();
    function zipOf(X,cfb){
      const ent=p=>X.CFB.find(cfb,'/'+p);
      return {cfb,ent,file:p=>{const e=ent(p);if(!e||!e.content)return null;
        return {async:t=>Promise.resolve(t==='string'?dec.decode(e.content):(e.content instanceof Uint8Array?e.content:new Uint8Array(e.content)))};}};
    }
    async function prep(u8,file){
      last=null;const X=G.XLSX;
      if(!u8||u8.length>MAXF||u8[0]!==0x50||u8[1]!==0x4B||!X||!X.CFB)return null;
      const zip=zipOf(X,X.CFB.read(u8,{type:'array'})),wf=zip.file('xl/workbook.xml');if(!wf)return null;   // .xlsb (workbook.bin) → để như cũ
      const wbx=await wf.async('string'),wrf=zip.file(relsPath('xl/workbook.xml')),rels=wrf?relsOf(await wrf.async('string'),'xl/workbook.xml'):{};
      const stf=zip.file('xl/styles.xml'),vis=stf?visibleXf(await stf.async('string')):[];
      const ext={},strip={},xml={};let total=0,removed=0;
      const reC=new RegExp('<('+P+')c\\s([^>]*?)(?:\\/>|>([\\s\\S]*?)</\\1c>)','g'),reM=new RegExp('<'+P+'mergeCell\\s[^>]*ref="([^"]+)"','g');
      const reRow=new RegExp('<('+P+')row\\b([^>]*?)(?:\\/>|>[\\s\\S]*?</\\1row>)','g');
      for(const t of wbx.match(new RegExp('<'+P+'sheet\\s[^>]*>','g'))||[]){
        const name=ent(att(t,'name')||''),rid=(/\sr:id="([^"]+)"/.exec(t)||/\s[\w]+:id="([^"]+)"/.exec(t)||[])[1],rel=rid&&rels[rid];
        if(!name||!rel||!/worksheet/i.test(rel.type))continue;
        const f=zip.file(rel.target);if(!f)continue;
        const ee=zip.ent(rel.target);if(ee&&ee.content&&ee.content.length>60e6){last=null;return null;}   // XML sheet khổng lồ → để đường cũ lo, không phân tích thêm
        const s=await f.async('string');total+=s.length;
        let r=-1,c=-1;const up=p=>{if(p){if(p.r>r)r=p.r;if(p.c>c)c=p.c;}};
        const out=s.replace(reC,(m,pf,a,body)=>{
          const val=body!==undefined&&/<(?:\w+:)?(?:v|f|is)[\s>]/.test(body);
          if(val){up(cellRC(att(a,'r')));return m;}
          const st=+(att(a,'s')||0);if(vis[st])up(cellRC(att(a,'r')));
          return '';
        });
        let mm;reM.lastIndex=0;while((mm=reM.exec(s)))up(cellRC(mm[1].split(':').pop()));
        const rf=zip.file(relsPath(rel.target));
        if(rf){const sr=relsOf(await rf.async('string'),rel.target);for(const k in sr){if(!/\/drawing$/.test(sr[k].type))continue;const de=zip.ent(sr[k].target);if(de&&de.content&&de.content.length<8e6)up(drawExt(dec.decode(de.content)));}}   // hình vẽ quá lớn (hàng chục MB XML) → bỏ qua, khỏi treo
        ext[name]=r<0?null:{r,c};
        if(s.length-out.length>s.length*MIN_STRIP){strip[rel.target]=out;removed+=s.length-out.length;}
        /* "Bản gốc": bỏ các DÒNG nằm hẳn dưới vùng dùng thật (chỉ khi dòng nào cũng ghi số r) */
        const keep=(r<0?30:r+PAD_R)+3;let ok=true;
        const cut=s.replace(reRow,(m,pf,a)=>{const n=att(a,'r');if(n===null){ok=false;return m;}return +n>keep?'':m;});
        if(ok&&cut.length<s.length)xml[rel.target]=cut;
      }
      last={file,zip,xml};
      let outU8=u8;
      if(removed>total*MIN_STRIP){   // đáng làm: gói lại (không nén) cho SheetJS, rồi trả nội dung gốc cho kiểu "Bản gốc"
        const orig=[];
        for(const p in strip){const e=zip.ent(p);if(!e)continue;orig.push([e,e.content,e.size]);e.content=enc.encode(strip[p]);e.size=e.content.length;}
        try{const o=X.CFB.write(zip.cfb,{fileType:'zip',type:'array',compression:false});outU8=o instanceof Uint8Array?o:new Uint8Array(o);}
        finally{orig.forEach(([e,c,s])=>{e.content=c;e.size=s;});}
      }
      return {u8:outU8,ext};
    }
    G.easyXlFast={prep,
      zip:file=>last&&last.file===file?last.zip:null,
      sheetXml:(file,p)=>last&&last.file===file&&last.xml[p]!==undefined?last.xml[p]:null,
      reset:()=>{last=null;}};
  })(typeof window!=='undefined'?window:globalThis);
  /* ================= HẾT v4.3.2 MODULE xlfast ================= */