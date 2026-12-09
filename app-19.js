
  /* ================= HẾT v3.27 MODULE wmf ================= */
  /* ================= v3.36 MODULE meas — bắt điểm vào hình học vector của PDF khi Hiệu chuẩn/Đo =================
     Lấy đỉnh (đầu mút đoạn, góc, điểm cuối cung) từ danh sách lệnh vẽ của trang (pdf.js getOperatorList), đổi sang toạ độ
     chú thích (khung nhìn tỷ lệ 1 có tính xoay) rồi tra theo lưới. KHÔNG bắt giao điểm/điểm giữa/chữ (chưa làm).
     API: window.easySnap = {prefetch(vp), find(vp,x,y,radius), on}. Chỉ hoạt động với công cụ calib / dist / area. */
  (function(G){
    try{
      const TR=[['Áp dụng tỷ lệ này cho:','Apply this scale to:','Terapkan skala ini ke:','이 축척을 적용할 대상:','この縮尺を適用する範囲:','将此比例应用于：','Ilapat ang scale na ito sa:','यह स्केल लागू करें:','Aplicar esta escala a:'],
      ['chỉ trang này','this page only','halaman ini saja','이 페이지만','このページのみ','仅此页','pahinang ito lang','केवल यह पृष्ठ','apenas esta página'],
      ['tất cả các trang','all pages','semua halaman','모든 페이지','すべてのページ','所有页面','lahat ng pahina','सभी पृष्ठ','todas as páginas'],
      ['một VÙNG trên trang này (kéo khung bao view ngay sau đó)','one AREA of this page (drag a box around the view next)','satu AREA di halaman ini (seret kotak di sekitar tampilan sesudahnya)','이 페이지의 한 영역 (다음에 뷰 주위로 상자를 끌기)','このページの一部の領域（次にビューを囲む枠をドラッグ）','此页中的一个区域（接着拖框围住该视图）','isang BAHAGI ng pahinang ito (mag-drag ng kahon sa paligid ng view pagkatapos)','इस पृष्ठ का एक क्षेत्र (इसके बाद व्यू के चारों ओर बॉक्स खींचें)','uma ÁREA desta página (arraste uma caixa em volta da vista em seguida)'],
      ['chỉ trang này và xoá các vùng tỷ lệ cũ','this page only and remove old scale areas','halaman ini saja dan hapus area skala lama','이 페이지만, 기존 축척 영역 삭제','このページのみ・既存の縮尺領域を削除','仅此页并删除旧的比例区域','pahinang ito lang at alisin ang mga lumang scale area','केवल यह पृष्ठ और पुराने स्केल क्षेत्र हटाएँ','apenas esta página e remover áreas de escala antigas'],
      ['Kéo khung bao quanh view dùng tỷ lệ này.','Drag a box around the view that uses this scale.','Seret kotak di sekitar tampilan yang memakai skala ini.','이 축척을 쓰는 뷰 주위로 상자를 끄세요.','この縮尺を使うビューを囲む枠をドラッグしてください。','拖框围住使用此比例的视图。','Mag-drag ng kahon sa paligid ng view na gumagamit ng scale na ito.','इस स्केल वाले व्यू के चारों ओर बॉक्स खींचें।','Arraste uma caixa em volta da vista que usa esta escala.'],
      ['Đã đặt vùng tỷ lệ: 1 pt = # mm','Scale area set: 1 pt = # mm','Area skala ditetapkan: 1 pt = # mm','축척 영역 설정됨: 1 pt = # mm','縮尺領域を設定しました: 1 pt = # mm','已设置比例区域：1 pt = # mm','Naitakda ang scale area: 1 pt = # mm','स्केल क्षेत्र सेट: 1 pt = # mm','Área de escala definida: 1 pt = # mm'],
      ['Vùng tỷ lệ phải nằm trên đúng trang vừa hiệu chuẩn.','The scale area must be on the page you just calibrated.','Area skala harus berada di halaman yang baru dikalibrasi.','축척 영역은 방금 보정한 페이지에 있어야 합니다.','縮尺領域は直前に校正したページ上に置いてください。','比例区域必须位于刚校准的页面上。','Dapat nasa pahinang kaka-calibrate lang ang scale area.','स्केल क्षेत्र उसी पृष्ठ पर होना चाहिए जिसे अभी कैलिब्रेट किया।','A área de escala deve estar na página que acabou de calibrar.'],
      ['Che vĩnh viễn không xoá thông tin tài liệu (#).','Permanent redaction does not remove document information (#).','Sensor permanen tidak menghapus informasi dokumen (#).','영구 가림은 문서 정보(#)를 삭제하지 않습니다.','完全な墨消しでは文書情報（#）は削除されません。','永久遮盖不会删除文档信息（#）。','Hindi inaalis ng permanenteng redaction ang impormasyon ng dokumento (#).','स्थायी रूप से छिपाने से दस्तावेज़ की जानकारी (#) नहीं हटती।','A ocultação permanente não remove as informações do documento (#).'],
      ['OK = xoá thông tin này khỏi bản xuất · Hủy = giữ nguyên','OK = remove this information from the export · Cancel = keep it','OK = hapus informasi ini dari hasil ekspor · Batal = biarkan','확인 = 내보낸 파일에서 이 정보 삭제 · 취소 = 그대로 유지','OK = 書き出すファイルからこの情報を削除 · キャンセル = そのまま残す','确定 = 从导出文件中删除这些信息 · 取消 = 保留','OK = alisin ang impormasyong ito sa export · Kanselahin = panatilihin','OK = निर्यात फ़ाइल से यह जानकारी हटाएँ · रद्द करें = रहने दें','OK = remover estas informações da exportação · Cancelar = manter'],
      ['chưa hiệu chuẩn','not calibrated','belum dikalibrasi','보정 안 됨','未校正','未校准','hindi pa na-calibrate','अंशांकित नहीं','não calibrado']];
      const QL=['en','id','ko','ja','zh-CN','fil','hi','pt'];
      TR.forEach(r=>{const o={};QL.forEach((l,i)=>{o[l]=r[i+1];});I18N[r[0]]=Object.assign(I18N[r[0]]||{},o);if(typeof I18N_HI!=='undefined')I18N_HI[r[0]]=r[7];if(typeof I18N_PT!=='undefined')I18N_PT[r[0]]=r[8];});
    }catch(_){}
    const MAXPTS=400000,CELL=24,MAXPAGES=12,store=new WeakMap();
    const mul=(m1,m2)=>[m1[0]*m2[0]+m1[1]*m2[2],m1[0]*m2[1]+m1[1]*m2[3],m1[2]*m2[0]+m1[3]*m2[2],m1[2]*m2[1]+m1[3]*m2[3],m1[4]*m2[0]+m1[5]*m2[2]+m2[4],m1[4]*m2[1]+m1[5]*m2[3]+m2[5]];
    const app=(m,x,y)=>[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]];
    function extract(ol,vt){
      /* v3.36+: thêm ĐIỂM GIỮA của mọi đoạn thẳng (lineTo, cạnh chữ nhật, closePath). Đỉnh: out; điểm giữa: mid. */
      const O=pdfjsLib.OPS,out=[],mid=[];let ctm=[1,0,0,1,0,0];const st=[];let cx=null,cy=null,sx=null,sy=null;
      const tf=(x,y)=>{const u=app(ctm,x,y);return app(vt,u[0],u[1]);};
      const push=(x,y)=>{if(out.length>=MAXPTS*2)return;const v=tf(x,y);out.push(v[0],v[1]);};
      const seg=(x0,y0,x1,y1)=>{if(x0===null||mid.length>=MAXPTS*2)return;const v=tf((x0+x1)/2,(y0+y1)/2);mid.push(v[0],v[1]);};
      for(let i=0;i<ol.fnArray.length;i++){
        const f=ol.fnArray[i],a=ol.argsArray[i];
        if(f===O.save)st.push(ctm.slice());
        else if(f===O.restore){if(st.length)ctm=st.pop();}
        else if(f===O.transform&&a&&a.length>=6)ctm=mul(a,ctm);
        else if(f===O.paintFormXObjectBegin){st.push(ctm.slice());if(a&&a[0]&&a[0].length>=6)ctm=mul(a[0],ctm);}
        else if(f===O.paintFormXObjectEnd){if(st.length)ctm=st.pop();}
        else if(f===O.constructPath&&a&&Array.isArray(a[0])&&a[1]){
          const ops=a[0],c=a[1];let k=0;
          for(const op of ops){
            if(op===O.moveTo){push(c[k],c[k+1]);cx=sx=c[k];cy=sy=c[k+1];k+=2;}
            else if(op===O.lineTo){push(c[k],c[k+1]);seg(cx,cy,c[k],c[k+1]);cx=c[k];cy=c[k+1];k+=2;}
            else if(op===O.curveTo){push(c[k+4],c[k+5]);cx=c[k+4];cy=c[k+5];k+=6;}
            else if(op===O.curveTo2||op===O.curveTo3){push(c[k+2],c[k+3]);cx=c[k+2];cy=c[k+3];k+=4;}
            else if(op===O.rectangle){const x=c[k],y=c[k+1],w=c[k+2],h=c[k+3];push(x,y);push(x+w,y);push(x+w,y+h);push(x,y+h);
              seg(x,y,x+w,y);seg(x+w,y,x+w,y+h);seg(x+w,y+h,x,y+h);seg(x,y+h,x,y);cx=sx=x;cy=sy=y;k+=4;}
            else if(op===O.closePath){if(cx!==null&&(cx!==sx||cy!==sy))seg(cx,cy,sx,sy);cx=sx;cy=sy;}
            else{k=c.length;}   /* lệnh lạ: dừng để khỏi lệch */
          }
        }
      }
      return {out,mid};
    }
    function build(E){
      const grid=new Map(),seen=new Set();
      /* đỉnh trước, điểm giữa sau: điểm giữa trùng đỉnh thì bỏ (giữ loại đỉnh). Mỗi mục: x, y, loại (0 đỉnh · 1 điểm giữa) */
      [[E.out,0],[E.mid,1]].forEach(([arr,ty])=>{
        for(let i=0;i<arr.length;i+=2){
          const x=arr[i],y=arr[i+1];if(!isFinite(x)||!isFinite(y))continue;
          const key=Math.round(x*4)+','+Math.round(y*4);if(seen.has(key))continue;seen.add(key);
          const g=Math.floor(x/CELL)+','+Math.floor(y/CELL);let L=grid.get(g);if(!L){L=[];grid.set(g,L);}L.push(x,y,ty);
        }
      });
      return {grid,n:seen.size};
    }
    const keyOf=vp=>vp.p+'|'+(vp.rot||0);
    function entry(vp){let m=store.get(pdfDoc);if(!m){m=new Map();store.set(pdfDoc,m);}return m;}
    function prefetch(vp){
      try{
        if(!pdfDoc||!vp)return null;const m=entry(vp),k=keyOf(vp);if(m.has(k)){const e0=m.get(k);m.delete(k);m.set(k,e0);return e0.p||null;}   /* chạm → đưa về cuối (mới dùng) */
        const doc=pdfDoc,e={ready:false,data:null};
        e.p=(async()=>{
          const page=await doc.getPage(vp.p);
          const rot=(((page.rotate||0)+(vp.rot||0))%360+360)%360;
          const vt=page.getViewport({scale:1,rotation:rot}).transform;
          const ol=await page.getOperatorList();
          const d=build(extract(ol,vt));
          if(doc===pdfDoc){e.data=d;e.ready=true;}
        })().catch(err=>{e.ready=true;e.data=null;try{easyWarn('easySnap.prefetch',err);}catch(_){}});
        m.set(k,e);while(m.size>MAXPAGES){m.delete(m.keys().next().value);}   /* LRU: Map giữ thứ tự chèn */
        return e.p;
      }catch(_){return null;}
    }
    function find(vp,x,y,r){
      try{
        const m=pdfDoc&&store.get(pdfDoc),e=m&&vp&&m.get(keyOf(vp));if(!e||!e.ready||!e.data)return null;
        const g=e.data.grid,cx=Math.floor(x/CELL),cy=Math.floor(y/CELL),n=Math.ceil(r/CELL);let best=null,bd=r*r;
        for(let i=cx-n;i<=cx+n;i++)for(let j=cy-n;j<=cy+n;j++){
          const L=g.get(i+','+j);if(!L)continue;
          for(let t=0;t<L.length;t+=3){const dx=L[t]-x,dy=L[t+1]-y,d=(dx*dx+dy*dy)*(L[t+2]?1.6:1);   /* ưu tiên đỉnh hơn điểm giữa */
            if(d<=bd){bd=d;best=[L[t],L[t+1],L[t+2]];}}
        }
        return best;
      }catch(_){return null;}
    }
    /* chỉ báo điểm bắt (DOM cố định, không bắt sự kiện chuột) */
    let mark=null,markT=0;
    function showMark(box,x,y,ty){
      try{
        if(!mark){mark=document.createElement('div');mark.style.cssText='position:fixed;width:14px;height:14px;margin:-7px 0 0 -7px;border:2px solid #e8590c;border-radius:50%;background:rgba(232,89,12,.18);pointer-events:none;z-index:60;display:none';document.body.appendChild(mark);}
        const r=box.getBoundingClientRect(),s=+box.dataset.scale||1;mark.style.left=(r.left+x*s)+'px';mark.style.top=(r.top+y*s)+'px';mark.style.display='block';
        mark.style.borderRadius=ty?'2px':'50%';   /* vuông = điểm giữa · tròn = đỉnh */
        clearTimeout(markT);markT=setTimeout(hideMark,1200);   /* con trỏ rời trang (chuột) thì không còn pointermove → tự ẩn */
      }catch(_){}
    }
    const hideMark=()=>{if(mark)mark.style.display='none';};
    ['pointerup','pointercancel'].forEach(t=>document.addEventListener(t,hideMark,true));
    G.easySnap={on:true,prefetch,find,
      /* dùng trong sự kiện con trỏ: trả [x,y] đã bắt (hoặc nguyên gốc) */
      apply(vp,box,x,y){
        try{
          if(!G.easySnap.on||!(tool==='calib'||tool==='dist'||tool==='area'))return[x,y];
          const s=+box.dataset.scale||1;prefetch(vp);const r=find(vp,x,y,12/s);
          if(r){showMark(box,r[0],r[1],r[2]);return [r[0],r[1]];}hideMark();return[x,y];
        }catch(_){return[x,y];}
      },
      prefetchVisible(){try{document.querySelectorAll('.vpage[data-r="1"]').forEach(b=>{const v=vpages[+b.dataset.idx];if(v)prefetch(v);});}catch(_){}}
    };
    try{const st0=setTool;setTool=function(t){const r=st0.apply(this,arguments);if(t==='calib'||t==='dist'||t==='area')G.easySnap.prefetchVisible();else hideMark();return r;};}catch(_){}
  })(window);
  /* ================= HẾT v3.36 MODULE meas ================= */
  /* ================= v4.0 MODULE save — bản dịch cho lưu bản mới qua native Android ================= */
  (function(){
    try{
      const TR=[['Đã lưu bản mới: Download/EasyPDF/','Saved as a new file: Download/EasyPDF/','Disimpan sebagai berkas baru: Download/EasyPDF/','새 파일로 저장됨: Download/EasyPDF/','新しいファイルとして保存しました: Download/EasyPDF/','已另存为新文件：Download/EasyPDF/','Na-save bilang bagong file: Download/EasyPDF/','नई फ़ाइल के रूप में सहेजा गया: Download/EasyPDF/','Salvo como novo arquivo: Download/EasyPDF/'],
        ['Đã lưu bản mới vào Download/EasyPDF: ','Saved a new copy to Download/EasyPDF: ','Salinan baru disimpan ke Download/EasyPDF: ','Download/EasyPDF에 새 사본을 저장했습니다: ','Download/EasyPDF に新しいコピーを保存しました: ','已将新副本保存到 Download/EasyPDF：','Na-save ang bagong kopya sa Download/EasyPDF: ','Download/EasyPDF में नई प्रति सहेजी गई: ','Nova cópia salva em Download/EasyPDF: ']];
      const QL=['en','id','ko','ja','zh-CN','fil','hi','pt'];
      TR.forEach(r=>{const o={};QL.forEach((l,i)=>{o[l]=r[i+1];});I18N[r[0]]=Object.assign(I18N[r[0]]||{},o);if(typeof I18N_HI!=='undefined')I18N_HI[r[0]]=r[7];if(typeof I18N_PT!=='undefined')I18N_PT[r[0]]=r[8];});
    }catch(_){}
  })();
  /* ================= HẾT v4.0 MODULE save ================= */
  /* <<<<< HẾT MODULE 3.27 <<<<< */
