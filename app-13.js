
  /* ================= v3.10: ĐẾM VẬT THỂ HIỆN TRƯỜNG =================
     Trong Sửa ảnh (tab "Đếm", mở từ lưới Tất cả hoặc nút 🔢 Đếm ở màn Ảnh đã chụp của Camera hiện trường).
     ① Chạm để đếm · ② Tự tìm hình tròn (đầu ống, thép tròn, bu lông — Hough theo hướng gradient) · ③ Theo mẫu (so khớp NCC nhiều cỡ/góc).
     Chạy hoàn toàn trên máy (Web Worker), không gửi ảnh đi đâu. Kết quả luôn để người dùng sửa: chạm chấm sai để bỏ, chạm chỗ thiếu để thêm.
     Điểm đếm là PE.marks kiểu 'cnt' → hoàn tác/làm lại, cắt/xoay/lật, lưu ảnh, chèn PDF dùng lại sẵn. */
  (function(){
    const R=[
['Đếm vật thể','Count objects','Hitung objek','Bilangin ang mga bagay','वस्तुएँ गिनें','물체 세기','物体を数える','清点物体'],
['Chạm, tự tìm hình tròn, theo mẫu','Tap, auto-find circles, by sample','Ketuk, cari lingkaran otomatis, sesuai contoh','Tap, awtomatikong bilog, ayon sa sample','टैप, गोले स्वतः खोजें, नमूने से','탭, 원 자동 찾기, 견본 기준','タップ・円の自動検出・見本で検索','点选、自动找圆、按样本'],
['vật thể','objects','objek','bagay','वस्तुएँ','개','個','个'],
['Cách đếm','Counting method','Cara menghitung','Paraan ng pagbilang','गिनने का तरीका','세는 방법','数え方','清点方式'],
['👆 Chạm để đếm','👆 Tap to count','👆 Ketuk untuk menghitung','👆 Tap para bilangin','👆 गिनने के लिए टैप करें','👆 탭하여 세기','👆 タップで数える','👆 点选计数'],
['⭕ Tự tìm hình tròn','⭕ Auto-find circles','⭕ Cari lingkaran otomatis','⭕ Awtomatikong hanapin ang bilog','⭕ गोले स्वतः खोजें','⭕ 원 자동 찾기','⭕ 円を自動検出','⭕ 自动找圆'],
['🔍 Theo mẫu','🔍 By sample','🔍 Sesuai contoh','🔍 Ayon sa sample','🔍 नमूने से','🔍 견본 기준','🔍 見本で検索','🔍 按样本'],
['⬚ Khoanh 1 vật mẫu','⬚ Box one sample','⬚ Kotakkan 1 contoh','⬚ I-box ang 1 sample','⬚ एक नमूना घेरें','⬚ 견본 1개 지정','⬚ 見本を1つ囲む','⬚ 框选1个样本'],
['▭ Giới hạn vùng đếm','▭ Limit counting area','▭ Batasi area hitung','▭ Limitahan ang lugar','▭ गिनती क्षेत्र सीमित करें','▭ 셀 영역 제한','▭ 数える範囲を限定','▭ 限定清点区域'],
['Độ nhạy','Sensitivity','Sensitivitas','Sensitivity','संवेदनशीलता','민감도','感度','灵敏度'],
['↻ Tìm lại','↻ Search again','↻ Cari ulang','↻ Hanapin muli','↻ फिर से खोजें','↻ 다시 찾기','↻ 再検索','↻ 重新查找'],
['✕ Bỏ kết quả tự động','✕ Remove auto results','✕ Hapus hasil otomatis','✕ Alisin ang awtomatikong resulta','✕ स्वचालित परिणाम हटाएँ','✕ 자동 결과 지우기','✕ 自動結果を削除','✕ 清除自动结果'],
['Nhóm','Groups','Grup','Grupo','समूह','그룹','グループ','分组'],
['+ Nhóm','+ Group','+ Grup','+ Grupo','+ समूह','+ 그룹','+ グループ','+ 分组'],
['Hiện số thứ tự','Show numbers','Tampilkan nomor','Ipakita ang numero','क्रमांक दिखाएँ','번호 표시','番号を表示','显示序号'],
['Ghi tổng lên ảnh','Print total on photo','Cetak total di foto','I-print ang kabuuan sa larawan','फ़ोटो पर कुल लिखें','사진에 합계 표시','写真に合計を記入','在照片上标注总数'],
['Cỡ chấm','Dot size','Ukuran titik','Laki ng tuldok','बिंदु का आकार','점 크기','点の大きさ','圆点大小'],
['⬇ Xuất CSV','⬇ Export CSV','⬇ Ekspor CSV','⬇ I-export ang CSV','⬇ CSV निर्यात करें','⬇ CSV 내보내기','⬇ CSVを書き出す','⬇ 导出 CSV'],
['🗑 Xoá tất cả','🗑 Clear all','🗑 Hapus semua','🗑 Burahin lahat','🗑 सब हटाएँ','🗑 모두 지우기','🗑 すべて削除','🗑 全部清除'],
['Chạm chấm sai để bỏ · chạm chỗ thiếu để thêm · 2 ngón để phóng to','Tap a wrong dot to remove · tap a missed object to add · pinch to zoom','Ketuk titik salah untuk menghapus · ketuk yang terlewat untuk menambah · cubit untuk zoom','I-tap ang maling tuldok para alisin · i-tap ang nakaligtaan para idagdag · pinch para mag-zoom','गलत बिंदु हटाने के लिए टैप करें · छूटी वस्तु जोड़ने के लिए टैप करें · ज़ूम के लिए पिंच करें','잘못된 점은 탭해 지우기 · 빠진 곳은 탭해 추가 · 두 손가락으로 확대','誤った点はタップで削除 · 漏れはタップで追加 · 2本指で拡大','点错误圆点删除 · 点漏数处添加 · 双指缩放'],
['Chạm vào từng vật để đếm. Chạm lại chấm để bỏ.','Tap each object to count it. Tap a dot again to remove it.','Ketuk setiap objek untuk menghitung. Ketuk titik lagi untuk menghapus.','I-tap ang bawat bagay para bilangin. I-tap muli ang tuldok para alisin.','गिनने के लिए हर वस्तु पर टैप करें। हटाने के लिए बिंदु पर फिर टैप करें।','각 물체를 탭해 세세요. 점을 다시 탭하면 지워집니다.','物体を1つずつタップして数えます。点をもう一度タップすると消えます。','逐个点选物体计数，再点圆点即可删除。'],
['Bấm “Khoanh 1 vật mẫu”, kéo khung quanh MỘT đầu ống / thanh tròn / bu lông. App tìm các vòng tròn cùng cỡ.','Tap “Box one sample” and drag a box around ONE pipe end / round bar / bolt. The app finds circles of the same size.','Ketuk “Kotakkan 1 contoh” lalu tarik kotak di sekitar SATU ujung pipa / besi bulat / baut. Aplikasi mencari lingkaran seukuran.','I-tap ang “I-box ang 1 sample” at i-drag ang kahon sa ISANG dulo ng tubo / bilog na bakal / bolt. Hahanapin ng app ang mga bilog na kapareho ang laki.','“एक नमूना घेरें” दबाएँ और एक पाइप सिरे / गोल छड़ / बोल्ट के चारों ओर बॉक्स खींचें। ऐप समान आकार के गोले खोजता है।','“견본 1개 지정”을 누르고 파이프 끝 / 원형 봉 / 볼트 하나를 상자로 감싸세요. 같은 크기의 원을 찾습니다.','「見本を1つ囲む」を押し、パイプ端・丸鋼・ボルトを1つ枠で囲みます。同じ大きさの円を探します。','点“框选1个样本”，框住一个管端/圆钢/螺栓，应用会查找同尺寸的圆。'],
['Bấm “Khoanh 1 vật mẫu”, kéo khung sát quanh MỘT vật. App tìm các vùng giống mẫu (cùng cỡ, có xoay).','Tap “Box one sample” and drag a tight box around ONE object. The app finds areas that look like it (same size, rotated too).','Ketuk “Kotakkan 1 contoh” lalu tarik kotak rapat di sekitar SATU objek. Aplikasi mencari area yang mirip (ukuran sama, termasuk diputar).','I-tap ang “I-box ang 1 sample” at i-drag ang masikip na kahon sa ISANG bagay. Hahanapin ng app ang kahawig (parehong laki, pati naka-rotate).','“एक नमूना घेरें” दबाएँ और एक वस्तु के चारों ओर सटा बॉक्स खींचें। ऐप मिलते-जुलते क्षेत्र खोजता है (समान आकार, घुमे हुए भी)।','“견본 1개 지정”을 누르고 물체 하나를 꼭 맞게 감싸세요. 비슷한 영역(같은 크기, 회전 포함)을 찾습니다.','「見本を1つ囲む」を押し、物体を1つぴったり囲みます。似た領域（同じ大きさ・回転も）を探します。','点“框选1个样本”，紧贴框住一个物体，应用会查找相似区域（同尺寸，含旋转）。'],
['Kéo khung quanh MỘT vật mẫu','Drag a box around ONE sample','Tarik kotak di sekitar SATU contoh','I-drag ang kahon sa ISANG sample','एक नमूने के चारों ओर बॉक्स खींचें','견본 하나를 상자로 감싸세요','見本を1つ枠で囲んでください','框住一个样本'],
['Kéo khung quanh vùng cần đếm','Drag a box around the area to count','Tarik kotak di sekitar area yang dihitung','I-drag ang kahon sa lugar na bibilangin','गिनती वाले क्षेत्र के चारों ओर बॉक्स खींचें','셀 영역을 상자로 감싸세요','数える範囲を枠で囲んでください','框住要清点的区域'],
['Đang tìm…','Searching…','Mencari…','Hinahanap…','खोज रहे हैं…','찾는 중…','検索中…','正在查找…'],
['Tìm thấy # vật — kiểm tra rồi chạm để sửa.','Found # objects — check them and tap to fix.','Ditemukan # objek — periksa lalu ketuk untuk memperbaiki.','Nakita ang # bagay — suriin at i-tap para ayusin.','# वस्तुएँ मिलीं — जाँचें और सुधारने के लिए टैप करें।','#개 찾음 — 확인 후 탭하여 고치세요.','#個見つかりました — 確認してタップで修正してください。','找到 # 个 — 请检查并点选修正。'],
['Không tìm thấy — thử khoanh mẫu sát hơn hoặc tăng độ nhạy.','Nothing found — box the sample more tightly or raise the sensitivity.','Tidak ditemukan — kotakkan contoh lebih rapat atau naikkan sensitivitas.','Walang nakita — i-box nang mas masikip o taasan ang sensitivity.','कुछ नहीं मिला — नमूना और सटा घेरें या संवेदनशीलता बढ़ाएँ।','찾지 못했습니다 — 견본을 더 꼭 맞게 지정하거나 민감도를 높이세요.','見つかりません — 見本をもっとぴったり囲むか感度を上げてください。','未找到 — 请更紧贴地框选样本或提高灵敏度。'],
['Vật quá nhỏ trong ảnh — hãy chụp gần hơn.','Objects are too small in the photo — take it closer.','Objek terlalu kecil di foto — ambil lebih dekat.','Masyadong maliit ang bagay sa larawan — kumuha nang mas malapit.','फ़ोटो में वस्तुएँ बहुत छोटी हैं — और पास से लें।','사진 속 물체가 너무 작습니다 — 더 가까이 찍으세요.','写真の物体が小さすぎます — もっと近くで撮ってください。','照片中的物体太小 — 请靠近拍摄。'],
['Tên nhóm (vd: Ø114, Thép V50):','Group name (e.g. Ø114, Angle 50):','Nama grup (mis. Ø114, Siku 50):','Pangalan ng grupo (hal. Ø114, Angle 50):','समूह का नाम (जैसे Ø114, एंगल 50):','그룹 이름 (예: Ø114, 앵글 50):','グループ名（例: Ø114、山形鋼50）:','分组名称（如 Ø114、角钢50）：'],
['Xoá toàn bộ điểm đếm?','Clear all count points?','Hapus semua titik hitungan?','Burahin lahat ng count point?','सभी गिनती बिंदु हटाएँ?','모든 카운트 점을 지울까요?','カウント点をすべて削除しますか？','清除所有计数点？'],
['Tổng','Total','Total','Kabuuan','कुल','합계','合計','合计'],
['Tệp','File','Berkas','File','फ़ाइल','파일','ファイル','文件'],
['Ngày','Date','Tanggal','Petsa','तारीख','날짜','日付','日期'],
['Số lượng','Quantity','Jumlah','Dami','संख्या','수량','数量','数量'],
['🔢 Đếm','🔢 Count','🔢 Hitung','🔢 Bilang','🔢 गिनें','🔢 세기','🔢 数える','🔢 计数'],
['Không chạy được bộ tìm tự động: ','Auto-search failed: ','Pencarian otomatis gagal: ','Nabigo ang awtomatikong paghahanap: ','स्वचालित खोज विफल: ','자동 찾기 실패: ','自動検索に失敗しました: ','自动查找失败：']
    ];
    try{for(const r of R){const o=I18N[r[0]]||(I18N[r[0]]={});o.en=r[1];o.id=r[2];o.fil=r[3];o.ko=r[5];o.ja=r[6];o['zh-CN']=r[7];if(typeof I18N_HI!=='undefined')I18N_HI[r[0]]=r[4];}}catch(_){}

    const COLORS=['#e53935','#1e88e5','#43a047','#fb8c00','#8e24aa','#00acc1','#c0a000','#6d4c41'];
    const M=pe$('photoModal'),cv=pe$('photoCanvas');if(!M||!cv)return;
    const S0=()=>({groups:[{name:'A',color:COLORS[0]}],g:0,mode:'tap',nums:true,sum:true,size:100,sens:50,stage:'',box:null,roi:null,drag:null,cands:null,rejected:new Set(),baseRef:null,busy:false,sampleScore:1});
    // trạng thái theo ảnh: đổi ảnh / cắt / xoay (PE.base đổi) → bỏ khung mẫu & kết quả tạm, giữ nhóm và tuỳ chọn
    const st=()=>{if(!PE.cnt||PE.cnt.baseRef!==PE.base){const o=PE.cnt;PE.cnt=S0();PE.cnt.baseRef=PE.base;
        if(o){PE.cnt.groups=o.groups;PE.cnt.mode=o.mode;PE.cnt.nums=o.nums;PE.cnt.sum=o.sum;PE.cnt.size=o.size;PE.cnt.sens=o.sens;PE.cnt.g=o.g;}}return PE.cnt;};
    const BW=()=>PE.base?(PE.base.naturalWidth||PE.base.width):1,BH=()=>PE.base?(PE.base.naturalHeight||PE.base.height):1;
    const defR=()=>Math.max(6,Math.min(BW(),BH())*0.011);
    const cnts=()=>PE.marks.filter(m=>m.type==='cnt');
    function counts(){const S=st(),c=S.groups.map(()=>0);for(const m of cnts())if(c[m.g]!=null)c[m.g]++;else c[0]++;return c;}

    /* ---------- vẽ điểm đếm + bảng tổng (gọi sau peDrawMarks gốc) ---------- */
    function drawCount(ctx,s){
      const list=cnts(),S=PE.cnt,live=ctx.canvas===cv;
      if(!list.length&&!(live&&S&&(S.drag||S.box||S.roi)))return;
      const groups=(S&&S.groups)||[{name:'A',color:COLORS[0]}],size=(S?S.size:100)/100,nums=!S||S.nums!==false;
      const idx=new Map();ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';
      for(const m of list){
        const n=(idx.get(m.g)||0)+1;idx.set(m.g,n);
        const col=(groups[m.g]&&groups[m.g].color)||COLORS[m.g%COLORS.length],r=Math.max(2.5,(m.r||defR())*size*s);
        ctx.beginPath();ctx.arc(m.x*s,m.y*s,r,0,Math.PI*2);ctx.fillStyle=col;ctx.globalAlpha=.88;ctx.fill();ctx.globalAlpha=1;
        ctx.lineWidth=Math.max(1,r*.16);ctx.strokeStyle='#fff';ctx.stroke();
        if(nums&&r>=5){ctx.fillStyle='#fff';ctx.font='800 '+Math.round(r*(n>99?.82:1.02))+'px "Segoe UI",Arial,sans-serif';ctx.fillText(String(n),m.x*s,m.y*s+r*.04);}
      }
      // bảng tổng
      if(list.length&&(!S||S.sum!==false)){
        const W=ctx.canvas.width,H=ctx.canvas.height,fs=Math.max(12,Math.min(W,H)*0.032),pad=fs*.45;
        const c=new Array(groups.length).fill(0);for(const m of list)c[m.g]!=null?c[m.g]++:c[0]++;
        const lines=[];groups.forEach((g,i)=>{if(c[i])lines.push({t:g.name+': '+c[i],col:g.color});});
        if(lines.length===1){const gi=c.findIndex(v=>v>0),nm=groups[gi].name;lines[0].t=(nm==='A'?T('Tổng'):nm)+': '+list.length;}
        else lines.push({t:T('Tổng')+': '+list.length,col:'#ffffff'});
        ctx.textAlign='left';ctx.textBaseline='top';ctx.font='800 '+Math.round(fs)+'px "Segoe UI",Arial,sans-serif';
        const tw=Math.max(...lines.map(l=>ctx.measureText(l.t).width)),bw=tw+pad*2+fs*.9,bh=lines.length*fs*1.25+pad*1.6,x0=W-bw-fs*.6,y0=fs*.6;
        ctx.fillStyle='rgba(12,18,30,.78)';if(ctx.roundRect){ctx.beginPath();ctx.roundRect(x0,y0,bw,bh,fs*.35);ctx.fill();}else ctx.fillRect(x0,y0,bw,bh);
        lines.forEach((l,i)=>{const y=y0+pad*.8+i*fs*1.25;ctx.fillStyle=l.col;ctx.beginPath();ctx.arc(x0+pad+fs*.3,y+fs*.52,fs*.3,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff';ctx.fillText(l.t,x0+pad+fs*.85,y);});
      }
      // khung đang khoanh (chỉ trên màn hình, không in vào ảnh lưu)
      if(live&&S){
        const box=(b,col)=>{if(!b)return;ctx.save();ctx.setLineDash([6,4]);ctx.lineWidth=2;ctx.strokeStyle=col;ctx.strokeRect(Math.min(b.x1,b.x2)*s,Math.min(b.y1,b.y2)*s,Math.abs(b.x2-b.x1)*s,Math.abs(b.y2-b.y1)*s);ctx.restore();};
        box(S.roi,'#22d3ee');box(S.box,'#facc15');box(S.drag,S.stage==='roi'?'#22d3ee':'#facc15');
      }
      ctx.restore();
    }
    const _pdm=window.peDrawMarks||peDrawMarks;
    peDrawMarks=function(ctx,scale){_pdm(ctx,scale);try{drawCount(ctx,scale||1);}catch(e){console.warn('count draw',e);}};
    window.peDrawMarks=peDrawMarks;

    /* ---------- bảng điều khiển ---------- */
    const css=document.createElement('style');
    css.textContent='#peCountGroup .peCntTot{display:flex;align-items:baseline;gap:8px;padding:10px 12px;border-radius:14px;background:linear-gradient(100deg,#6c4bf4,#2f6bff);color:#fff}'
      +'#peCountGroup .peCntTot b{font-size:30px;line-height:1}#peCountGroup .peCntTot span{font-size:13px;opacity:.9}'
      +'#peCntGroups .peChip i{display:inline-block;width:10px;height:10px;border-radius:99px;margin-right:6px;vertical-align:middle}'
      +'#peCntGroups .peChip em{font-style:normal;opacity:.7;margin-left:6px}'
      +'.peCntSw{display:flex;align-items:center;gap:10px;font-size:13px;font-weight:600;color:var(--ink)}.peCntSw span{flex:1}'
      +'#peCntPill{position:absolute;left:12px;top:12px;z-index:8;display:none;align-items:center;gap:8px;padding:8px 12px;border-radius:99px;border:0;background:linear-gradient(100deg,#6c4bf4,#2f6bff);color:#fff;font:800 15px/1 "Segoe UI",Roboto,sans-serif;box-shadow:0 6px 18px rgba(30,40,120,.35);cursor:pointer}'
      +'#photoModal:not(.viewer-mode).pe-count #peCntPill{display:flex}#photoModal.pe-open #peCntPill{display:none!important}'
      +'.peBig.t9{background:#e8f6ee}.peBig.t9 b{color:#12724c}'
      +'#photoModal.pe-count #photoCanvas{cursor:crosshair}';
    document.head.appendChild(css);
    const scroll=M.querySelector('.peSideScroll');if(!scroll)return;
    const grp=document.createElement('div');grp.className='peGroup';grp.id='peCountGroup';grp.dataset.tab='count';
    grp.innerHTML='<div class="peCntTot"><b id="peCntTotal">0</b><span>vật thể</span></div>'
      +'<span class="peLbl">Cách đếm</span><div class="peChips" id="peCntModes"><button type="button" class="peChip" data-m="tap">👆 Chạm để đếm</button><button type="button" class="peChip" data-m="circle">⭕ Tự tìm hình tròn</button><button type="button" class="peChip" data-m="tpl">🔍 Theo mẫu</button></div>'
      +'<div class="peNote" id="peCntHint"></div>'
      +'<div id="peCntAuto"><div class="peGrid2"><button type="button" class="peTile" id="peCntSample">⬚ Khoanh 1 vật mẫu</button><button type="button" class="peTile" id="peCntRoi">▭ Giới hạn vùng đếm</button></div>'
      +'<div class="peRangeRow" style="margin-top:8px"><span>Độ nhạy</span><input type="range" id="peCntSens" min="0" max="100" value="50"><span class="peRangeVal" id="peCntSensVal">50</span></div>'
      +'<div class="peGrid2" style="margin-top:8px"><button type="button" class="peTile" id="peCntRerun">↻ Tìm lại</button><button type="button" class="peTile" id="peCntClearAuto">✕ Bỏ kết quả tự động</button></div></div>'
      +'<span class="peLbl">Nhóm</span><div class="peChips" id="peCntGroups"></div>'
      +'<label class="peCntSw"><span>Hiện số thứ tự</span><input type="checkbox" id="peCntNums" checked></label>'
      +'<label class="peCntSw"><span>Ghi tổng lên ảnh</span><input type="checkbox" id="peCntSum" checked></label>'
      +'<div class="peRangeRow"><span>Cỡ chấm</span><input type="range" id="peCntSize" min="30" max="300" value="100"><span class="peRangeVal" id="peCntSizeVal">100%</span></div>'
      +'<div class="peGrid2"><button type="button" class="peTile" id="peCntCsv">⬇ Xuất CSV</button><button type="button" class="peTile" id="peCntClear">🗑 Xoá tất cả</button></div>'
      +'<div class="peNote">Chạm chấm sai để bỏ · chạm chỗ thiếu để thêm · 2 ngón để phóng to</div>';
    scroll.appendChild(grp);
    const pill=document.createElement('button');pill.type='button';pill.id='peCntPill';pill.className='peNew';pill.innerHTML='🔢 <span id="peCntPillN">0</span> ⌃';
    (M.querySelector('.peStage')||M.querySelector('.peBody')||M).appendChild(pill);
    pill.addEventListener('click',()=>{if(window.peUiGoto)peUiGoto('count');});
    const HINT={tap:'Chạm vào từng vật để đếm. Chạm lại chấm để bỏ.',circle:'Bấm “Khoanh 1 vật mẫu”, kéo khung quanh MỘT đầu ống / thanh tròn / bu lông. App tìm các vòng tròn cùng cỡ.',tpl:'Bấm “Khoanh 1 vật mẫu”, kéo khung sát quanh MỘT vật. App tìm các vùng giống mẫu (cùng cỡ, có xoay).'};
    function refresh(){
      const S=st(),c=counts(),tot=c.reduce((a,b)=>a+b,0);
      pe$('peCntTotal').textContent=tot;pe$('peCntPillN').textContent=tot;
      grp.querySelectorAll('#peCntModes [data-m]').forEach(b=>b.classList.toggle('on',b.dataset.m===S.mode));
      pe$('peCntHint').textContent=T(HINT[S.mode]);
      pe$('peCntAuto').style.display=S.mode==='tap'?'none':'';
      const gb=pe$('peCntGroups');gb.textContent='';
      S.groups.forEach((g,i)=>{const b=document.createElement('button');b.type='button';b.className='peChip'+(i===S.g?' on':'');b.innerHTML='<i style="background:'+g.color+'"></i>'+esc(g.name)+'<em>'+c[i]+'</em>';
        b.onclick=()=>{S.g=i;refresh();};gb.appendChild(b);});
      const add=document.createElement('button');add.type='button';add.className='peChip';add.textContent=T('+ Nhóm');add.onclick=addGroup;gb.appendChild(add);
      pe$('peCntNums').checked=S.nums!==false;pe$('peCntSum').checked=S.sum!==false;
      pe$('peCntSize').value=S.size;pe$('peCntSizeVal').textContent=S.size+'%';pe$('peCntSens').value=S.sens;pe$('peCntSensVal').textContent=S.sens;
      M.classList.toggle('pe-count',PE.tool==='count'&&PE.mode==='edit');
    }
    const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    function addGroup(){const S=st(),n=(prompt(T('Tên nhóm (vd: Ø114, Thép V50):'),String.fromCharCode(65+S.groups.length))||'').trim();if(!n)return;
      S.groups.push({name:n.slice(0,24),color:COLORS[S.groups.length%COLORS.length]});S.g=S.groups.length-1;refresh();peRender(false);}
    window.peCountSync=refresh;
    const say=t=>{const m=pe$('peMsg');if(m)m.textContent=t;};
    grp.querySelectorAll('#peCntModes [data-m]').forEach(b=>b.addEventListener('click',()=>{const S=st();S.mode=b.dataset.m;S.stage='';refresh();}));
    pe$('peCntNums').addEventListener('change',e=>{st().nums=e.target.checked;peRender(false);});
    pe$('peCntSum').addEventListener('change',e=>{st().sum=e.target.checked;peRender(false);});
    pe$('peCntSize').addEventListener('input',e=>{st().size=+e.target.value;pe$('peCntSizeVal').textContent=e.target.value+'%';peRender(false);});
    pe$('peCntSens').addEventListener('input',e=>{const S=st();S.sens=+e.target.value;pe$('peCntSensVal').textContent=e.target.value;applyCands(false);});
    pe$('peCntSample').addEventListener('click',()=>{const S=st();S.stage='sample';if(window.peUiClose)peUiClose();say(T('Kéo khung quanh MỘT vật mẫu'));});
    pe$('peCntRoi').addEventListener('click',()=>{const S=st();S.stage='roi';if(window.peUiClose)peUiClose();say(T('Kéo khung quanh vùng cần đếm'));});
    pe$('peCntRerun').addEventListener('click',()=>{const S=st();if(S.box)detect();else pe$('peCntSample').click();});
    pe$('peCntClearAuto').addEventListener('click',()=>{const S=st();PE.marks=PE.marks.filter(m=>!(m.type==='cnt'&&m.auto));S.cands=null;S.box=null;peRender(false);refresh();});
    pe$('peCntClear').addEventListener('click',()=>{if(!cnts().length)return;if(!confirm(T('Xoá toàn bộ điểm đếm?')))return;const S=st();PE.marks=PE.marks.filter(m=>m.type!=='cnt');S.cands=null;S.box=null;S.roi=null;S.rejected.clear();peRender(false);refresh();});
    pe$('peCntCsv').addEventListener('click',exportCsv);

    /* ---------- chạm / khoanh trên ảnh ---------- */
    let down=null;
    cv.addEventListener('pointerdown',e=>{
      if(PE.mode!=='edit'||PE.tool!=='count'||(e.button!=null&&e.button>0))return;
      e.stopImmediatePropagation();e.preventDefault();
      if(down){down=null;const S=st();S.drag=null;peRender(false);return;}   // ngón thứ hai: nhường cho phóng to / kéo ảnh
      const p=pePoint(e),S=st();down={id:e.pointerId,x:p.x,y:p.y,cx:e.clientX,cy:e.clientY,moved:false};
      if(S.stage==='sample'||S.stage==='roi')S.drag={x1:p.x,y1:p.y,x2:p.x,y2:p.y};
      try{cv.setPointerCapture(e.pointerId);}catch(_){}
    },true);
    cv.addEventListener('pointermove',e=>{
      if(!down||e.pointerId!==down.id||PE.tool!=='count')return;e.stopImmediatePropagation();
      if(Math.hypot(e.clientX-down.cx,e.clientY-down.cy)>8)down.moved=true;
      const S=st();if(S.drag){const p=pePoint(e);S.drag.x2=p.x;S.drag.y2=p.y;peRender(false);}
    },true);
    const up=e=>{
      if(!down||e.pointerId!==down.id||PE.tool!=='count')return;e.stopImmediatePropagation();
      const d=down;down=null;const S=st();
      if(e.type==='pointercancel'){S.drag=null;peRender(false);return;}
      if(S.drag){
        const b=S.drag;S.drag=null;const x1=Math.min(b.x1,b.x2),x2=Math.max(b.x1,b.x2),y1=Math.min(b.y1,b.y2),y2=Math.max(b.y1,b.y2);
        if(x2-x1>=4&&y2-y1>=4){
          if(S.stage==='sample'){S.box={x1,y1,x2,y2};S.stage='';detect();}
          else{S.roi={x1,y1,x2,y2};S.stage='';applyCands(false);}
        }
        peRender(false);return;
      }
      if(d.moved)return;
      tap(d.x,d.y);
    };
    cv.addEventListener('pointerup',up,true);cv.addEventListener('pointercancel',up,true);
    function tap(x,y){
      const S=st();let best=-1,bd=Infinity;const size=S.size/100;
      PE.marks.forEach((m,i)=>{if(m.type!=='cnt')return;const d=Math.hypot(m.x-x,m.y-y),lim=Math.max((m.r||defR())*size*1.25,defR()*.9);if(d<lim&&d<bd){bd=d;best=i;}});
      if(best>=0){const m=PE.marks[best];if(m.auto)S.rejected.add(key(m.x,m.y));PE.marks.splice(best,1);}
      else{const r=S.lastR||defR();PE.marks.push({type:'cnt',x,y,g:S.g,r});}
      PE.redo=[];peRender(false);refresh();try{window.peUiSync&&peUiSync();}catch(_){}
    }
    const key=(x,y)=>Math.round(x/6)+','+Math.round(y/6);

    /* ---------- tìm tự động (Web Worker) ---------- */
    let worker=null,jobId=0;
    function getWorker(){
      if(worker)return worker;
      const url=URL.createObjectURL(new Blob(['('+workerMain.toString()+')()'],{type:'text/javascript'}));
      worker=new Worker(url);return worker;
    }
    function detect(){
      const S=st();if(!PE.base||!S.box||S.busy)return;
      const W=BW(),H=BH(),bw=S.box.x2-S.box.x1,bh=S.box.y2-S.box.y1,R0=Math.min(bw,bh)/2,maxSide=Math.max(W,H);
      // hệ số thu: vật mẫu ~14 px bán kính (tròn) hoặc ~40 px cạnh (mẫu); ảnh không quá 2400 px, không nhỏ hơn 1400 px nếu ảnh đủ lớn
      let k=S.mode==='circle'?Math.min(1,Math.max(1400/maxSide,Math.min(2400/maxSide,14/R0))):Math.min(1,Math.max(1200/maxSide,Math.min(2000/maxSide,40/Math.max(bw,bh))));
      if(R0*k<3.5){say(T('Vật quá nhỏ trong ảnh — hãy chụp gần hơn.'));}
      const w=Math.max(16,Math.round(W*k)),h=Math.max(16,Math.round(H*k));
      const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(PE.base,0,0,w,h);
      const id=x.getImageData(0,0,w,h).data,gray=new Uint8Array(w*h);for(let i=0,j=0;i<gray.length;i++,j+=4)gray[i]=(id[j]*77+id[j+1]*150+id[j+2]*29)>>8;
      c.width=c.height=1;
      S.busy=true;say(T('Đang tìm…'));const my=++jobId,t0=performance.now();
      let wk;try{wk=getWorker();}catch(e){S.busy=false;say(T('Không chạy được bộ tìm tự động: ')+(e.message||e));return;}
      wk.onmessage=ev=>{
        const d=ev.data;if(d.id!==my)return;S.busy=false;
        if(!d.ok){say(T('Không chạy được bộ tìm tự động: ')+d.err);return;}
        S.cands=d.cands.map(q=>({x:q.x/k,y:q.y/k,r:q.r/k,s:q.s}));S.sampleScore=d.sampleScore||1;S.minDist=d.minDist/k;S.lastR=Math.max(defR()*.5,R0*.55);
        S.ms=Math.round(performance.now()-t0);
        applyCands(true);
      };
      wk.onerror=e=>{S.busy=false;say(T('Không chạy được bộ tìm tự động: ')+(e.message||'worker'));};
      wk.postMessage({id:my,mode:S.mode,w,h,gray,box:{x1:S.box.x1*k,y1:S.box.y1*k,x2:S.box.x2*k,y2:S.box.y2*k}},[gray.buffer]);
    }
    // lọc theo độ nhạy + vùng đếm, bỏ trùng với điểm tay, thay kết quả tự động của nhóm đang chọn
    function applyCands(announce){
      const S=st();if(!S.cands)return;
      const sens=S.sens/100,base=S.mode==='circle'?Math.max(.18,S.sampleScore):1;
      const thr=S.mode==='circle'?base*(0.95-0.6*sens):(0.9-0.42*sens);   /* theo mẫu: độ nhạy 50 ≈ ngưỡng NCC 0,69 (thử: 54/54 thép góc, không dư) */
      const roi=S.roi,manual=PE.marks.filter(m=>m.type==='cnt'&&!m.auto),md=S.minDist||defR()*2;
      PE.marks=PE.marks.filter(m=>!(m.type==='cnt'&&m.auto&&m.g===S.g));
      const others=PE.marks.filter(m=>m.type==='cnt');
      let n=0;
      for(const q of S.cands){
        if(q.s<thr)continue;
        if(roi&&(q.x<roi.x1||q.x>roi.x2||q.y<roi.y1||q.y>roi.y2))continue;
        if(S.rejected.has(key(q.x,q.y)))continue;
        if(others.some(m=>Math.hypot(m.x-q.x,m.y-q.y)<md*.6))continue;
        PE.marks.push({type:'cnt',x:q.x,y:q.y,g:S.g,r:Math.max(defR()*.45,q.r*.55),auto:true});n++;
      }
      void manual;
      PE.redo=[];peRender(false);refresh();
      if(announce)say(n?T('Tìm thấy # vật — kiểm tra rồi chạm để sửa.').replace('#',n):T('Không tìm thấy — thử khoanh mẫu sát hơn hoặc tăng độ nhạy.'));
    }

    /* Mã chạy trong Worker (tự đủ, không dùng biến ngoài) */
    function workerMain(){
      self.onmessage=ev=>{const d=ev.data;try{const r=d.mode==='circle'?circles(d):tpl(d);self.postMessage(Object.assign({ok:true,id:d.id},r));}catch(e){self.postMessage({ok:false,id:d.id,err:String(e&&e.message||e)});}};
      function blur(src,w,h){const a=new Float32Array(w*h),b=new Float32Array(w*h);for(let i=0;i<a.length;i++)a[i]=src[i];
        for(let p=0;p<2;p++){for(let y=0;y<h;y++){const o=y*w;for(let x=0;x<w;x++){const l=x>0?a[o+x-1]:a[o+x],r=x<w-1?a[o+x+1]:a[o+x];b[o+x]=(l+a[o+x]+r)/3;}}
          for(let y=0;y<h;y++){const o=y*w,u=y>0?o-w:o,dn=y<h-1?o+w:o;for(let x=0;x<w;x++)a[o+x]=(b[u+x]+b[o+x]+b[dn+x])/3;}}return a;}
      function resize(src,w,h,W,H){const o=new Float32Array(W*H),fx=w/W,fy=h/H;
        for(let y=0;y<H;y++){const y0=Math.floor(y*fy),y1=Math.min(h,Math.max(y0+1,Math.floor((y+1)*fy)));for(let x=0;x<W;x++){const x0=Math.floor(x*fx),x1=Math.min(w,Math.max(x0+1,Math.floor((x+1)*fx)));let s=0,n=0;for(let yy=y0;yy<y1;yy++)for(let xx=x0;xx<x1;xx++){s+=src[yy*w+xx];n++;}o[y*W+x]=n?s/n:0;}}return o;}
      /* ② Hough theo hướng gradient: mỗi điểm biên bỏ phiếu cho tâm nằm trên pháp tuyến ở khoảng bán kính mẫu */
      function circles(d){
        let {w,h,box}=d,g=blur(d.gray,w,h);
        let R0=Math.max(2,Math.min(box.x2-box.x1,box.y2-box.y1)/2),sc=1;
        if(R0>22){sc=16/R0;const W=Math.max(16,Math.round(w*sc)),H=Math.max(16,Math.round(h*sc));g=resize(g,w,h,W,H);w=W;h=H;R0*=sc;box={x1:box.x1*sc,y1:box.y1*sc,x2:box.x2*sc,y2:box.y2*sc};}
        const rmin=Math.max(2,Math.floor(R0*.72)),rmax=Math.max(rmin+1,Math.ceil(R0*1.3)),N=w*h;
        const gx=new Float32Array(N),gy=new Float32Array(N),mag=new Float32Array(N);let mx=0;
        for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x,a=g[i-w-1],b=g[i-w],c=g[i-w+1],e=g[i-1],f=g[i+1],p=g[i+w-1],q=g[i+w],r=g[i+w+1];
          const sx=(c+2*f+r)-(a+2*e+p),sy=(p+2*q+r)-(a+2*b+c);gx[i]=sx;gy[i]=sy;const m=Math.hypot(sx,sy);mag[i]=m;if(m>mx)mx=m;}
        const hist=new Uint32Array(1024),k=1023/(mx||1);for(let i=0;i<N;i++)hist[(mag[i]*k)|0]++;
        let acc=0,thr=mx;for(let t=1023;t>=0;t--){acc+=hist[t];if(acc>N*.14){thr=t/k;break;}}thr=Math.max(thr,mx*.05);
        const A=new Float32Array(N);
        for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x,m=mag[i];if(m<thr)continue;const ux=gx[i]/m,uy=gy[i]/m;
          for(let s=-1;s<=1;s+=2)for(let r=rmin;r<=rmax;r++){const cx=Math.round(x+s*ux*r),cy=Math.round(y+s*uy*r);if(cx<0||cy<0||cx>=w||cy>=h)continue;A[cy*w+cx]+=1;}}
        const B=new Float32Array(N);let bmax=0;
        for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x,v=A[i-w-1]+A[i-w]+A[i-w+1]+A[i-1]+A[i]+A[i+1]+A[i+w-1]+A[i+w]+A[i+w+1];B[i]=v;if(v>bmax)bmax=v;}
        const rad=Math.max(2,Math.round(R0*.55)),floor=bmax*.08,peaks=[];
        for(let y=rad;y<h-rad;y++)for(let x=rad;x<w-rad;x++){const i=y*w+x,v=B[i];if(v<floor)continue;let ok=true;
          for(let dy=-rad;dy<=rad&&ok;dy++){const o=i+dy*w;for(let dx=-rad;dx<=rad;dx++){const j=o+dx;if(j===i)continue;if(B[j]>v||(B[j]===v&&j<i)){ok=false;break;}}}
          if(ok)peaks.push({x,y});}
        // kiểm chứng: tỉ lệ điểm trên vòng có biên mạnh & gradient hướng tâm/ra ngoài
        const NS=40,cosT=new Float32Array(NS),sinT=new Float32Array(NS);for(let t=0;t<NS;t++){cosT[t]=Math.cos(t*2*Math.PI/NS);sinT[t]=Math.sin(t*2*Math.PI/NS);}
        function score(cx,cy){let best=0,br=R0;for(let r=rmin;r<=rmax;r++){let hit=0;for(let t=0;t<NS;t++){const x=Math.round(cx+cosT[t]*r),y=Math.round(cy+sinT[t]*r);if(x<1||y<1||x>=w-1||y>=h-1)continue;
            let okp=false;for(let dd=-1;dd<=1&&!okp;dd++){const xx=Math.round(cx+cosT[t]*(r+dd)),yy=Math.round(cy+sinT[t]*(r+dd)),i=yy*w+xx,m=mag[i];if(m<thr)continue;const al=Math.abs((gx[i]*cosT[t]+gy[i]*sinT[t])/m);if(al>.6)okp=true;}
            if(okp)hit++;}const f=hit/NS;if(f>best){best=f;br=r;}}return [best,br];}
        let out=[];for(const p of peaks){const [s,r]=score(p.x,p.y);if(s>=.12)out.push({x:p.x,y:p.y,r,s});}
        out.sort((a,b)=>b.s-a.s);const minDist=R0*1.2,kept=[];
        for(const c of out){if(kept.some(q=>(q.x-c.x)**2+(q.y-c.y)**2<minDist*minDist))continue;kept.push(c);}
        // điểm số của chính vật mẫu → hiệu chỉnh ngưỡng
        const bx=(box.x1+box.x2)/2,by=(box.y1+box.y2)/2;let ss=0;for(const c of kept){if((c.x-bx)**2+(c.y-by)**2<(R0*.8)**2){ss=Math.max(ss,c.s);}}
        if(!ss)ss=score(Math.round(bx),Math.round(by))[0];
        return {cands:kept.map(c=>({x:c.x/sc,y:c.y/sc,r:c.r/sc,s:c.s})),sampleScore:ss||.5,minDist:minDist/sc};
      }
      /* ③ So khớp mẫu (NCC) trên ảnh thu nhỏ — 3 cỡ × 4 hướng (0°, 90°, 180°, 270°) */
      function tpl(d){
        const {w,h,box}=d,g=blur(d.gray,w,h),bw=box.x2-box.x1,bh=box.y2-box.y1;
        const f=Math.min(1,18/Math.max(bw,bh)),W=Math.max(8,Math.round(w*f)),H=Math.max(8,Math.round(h*f)),I=resize(g,w,h,W,H);
        const tx=Math.round(box.x1*f),ty=Math.round(box.y1*f),tw=Math.max(4,Math.round(bw*f)),th=Math.max(4,Math.round(bh*f));
        const T0=new Float32Array(tw*th);for(let y=0;y<th;y++)for(let x=0;x<tw;x++)T0[y*tw+x]=I[Math.min(H-1,ty+y)*W+Math.min(W-1,tx+x)];
        const rot=(t,a,b)=>{const o=new Float32Array(a*b);for(let y=0;y<b;y++)for(let x=0;x<a;x++)o[x*b+(b-1-y)]=t[y*a+x];return o;}; // 90° → kích thước b×a
        const tpls=[{t:T0,w:tw,h:th}];let cur={t:T0,w:tw,h:th};for(let k=0;k<3;k++){cur={t:rot(cur.t,cur.w,cur.h),w:cur.h,h:cur.w};tpls.push(cur);}
        const res=[];
        for(const s of [0.85,1,1.18]){
          const Ws=Math.max(8,Math.round(W/s)),Hs=Math.max(8,Math.round(H/s)),J=s===1?I:resize(I,W,H,Ws,Hs);
          // ảnh tích phân cho tổng và tổng bình phương
          const S1=new Float64Array((Ws+1)*(Hs+1)),S2=new Float64Array((Ws+1)*(Hs+1));
          for(let y=0;y<Hs;y++){let r1=0,r2=0;for(let x=0;x<Ws;x++){const v=J[y*Ws+x];r1+=v;r2+=v*v;const i=(y+1)*(Ws+1)+x+1;S1[i]=S1[i-Ws-1]+r1;S2[i]=S2[i-Ws-1]+r2;}}
          for(const tp of tpls){
            const n=tp.w*tp.h;let m=0;for(let i=0;i<n;i++)m+=tp.t[i];m/=n;const tc=new Float32Array(n);let tn=0;for(let i=0;i<n;i++){tc[i]=tp.t[i]-m;tn+=tc[i]*tc[i];}tn=Math.sqrt(tn)||1;
            const mw=Ws-tp.w,mh=Hs-tp.h;if(mw<1||mh<1)continue;const map=new Float32Array(mw*mh);
            for(let y=0;y<mh;y++)for(let x=0;x<mw;x++){
              const a=y*(Ws+1)+x,b=a+tp.w,c=a+tp.h*(Ws+1),e=c+tp.w,sum=S1[e]-S1[b]-S1[c]+S1[a],sq=S2[e]-S2[b]-S2[c]+S2[a];
              const v=sq-sum*sum/n;if(v<1e-6){map[y*mw+x]=0;continue;}
              let num=0;for(let yy=0;yy<tp.h;yy++){const o=(y+yy)*Ws+x,to=yy*tp.w;for(let xx=0;xx<tp.w;xx++)num+=tc[to+xx]*J[o+xx];}
              map[y*mw+x]=num/(Math.sqrt(v)*tn);}
            const rad=Math.max(1,Math.round(Math.min(tp.w,tp.h)*.45));
            for(let y=0;y<mh;y++)for(let x=0;x<mw;x++){const v=map[y*mw+x];if(v<.35)continue;let ok=true;
              for(let dy=-rad;dy<=rad&&ok;dy++){const yy=y+dy;if(yy<0||yy>=mh)continue;for(let dx=-rad;dx<=rad;dx++){const xx=x+dx;if(xx<0||xx>=mw||(!dx&&!dy))continue;const u=map[yy*mw+xx];if(u>v||(u===v&&(yy*mw+xx)<(y*mw+x))){ok=false;break;}}}
              if(ok)res.push({x:(x+tp.w/2)*s/f,y:(y+tp.h/2)*s/f,r:Math.min(tp.w,tp.h)*s/f/2,s:v});}
          }
        }
        res.sort((a,b)=>b.s-a.s);const minDist=Math.min(bw,bh)*.6,kept=[];
        for(const c of res){if(kept.some(q=>(q.x-c.x)**2+(q.y-c.y)**2<minDist*minDist))continue;kept.push(c);}
        return {cands:kept,sampleScore:1,minDist};
      }
    }

    /* ---------- CSV ---------- */
    function exportCsv(){
      const S=st(),c=counts(),name=(PE.baseFile&&PE.baseFile.name)||'anh',base=name.replace(/\.[^.]+$/,'');
      const d=new Date(),z=n=>String(n).padStart(2,'0'),ds=z(d.getDate())+'/'+z(d.getMonth()+1)+'/'+d.getFullYear()+' '+z(d.getHours())+':'+z(d.getMinutes());
      const rows=[[T('Tệp'),name],[T('Ngày'),ds],[],[T('Nhóm'),T('Số lượng')]];S.groups.forEach((g,i)=>rows.push([g.name,c[i]]));rows.push([T('Tổng'),c.reduce((a,b)=>a+b,0)]);
      const csv='﻿'+rows.map(r=>r.map(v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"').join(',')).join('\r\n');
      try{download(new TextEncoder().encode(csv),base+'_dem.csv','text/csv');}catch(e){console.error(e);}
    }

    /* ---------- móc vào trình sửa ảnh ---------- */
    const _open=window.photoOpenFile;
    if(typeof _open==='function'){const w=async function(){const r=await _open.apply(this,arguments);try{PE.cnt=null;refresh();}catch(_){}return r;};photoOpenFile=w;window.photoOpenFile=w;}
    window.peCountOpen=()=>{if(window.peUiGoto)peUiGoto('count');refresh();};
    refresh();
    try{i18nApply();}catch(_){}
  })();

  /* ================= v3.10: TEM THÔNG TIN DÙNG CHUNG (Camera hiện trường ↔ Sửa ảnh) =================
     - Trình sửa ảnh vẽ tem bằng đúng bộ vẽ của Camera (kiểu tem, logo, tên đơn vị lấy từ cài đặt Camera) → chỉ còn MỘT kiểu tem.
     - Ngày giờ / vị trí / ghi chú vẫn theo TỪNG ẢNH (EXIF, GPS, ô nhập trong tab Thông tin).
     - Ảnh chụp bằng Camera hiện trường (EXIF Software = "Easy PDF Camera" hoặc tên EasyPDF_IMG_*) đã có tem:
       tự tắt tem của trình sửa để không in hai lần.
     - Ảnh thường: mặc định KHÔNG chèn tem; người dùng bật một lần là app nhớ. Chỉ vẽ tem ở chế độ sửa và khi lưu (không vẽ lúc xem ảnh). */
  (function(){
    const R=[
['Chèn tem thông tin lên ảnh','Add info stamp to photo','Tambahkan stempel info ke foto','Lagyan ng info stamp ang larawan','फ़ोटो पर जानकारी स्टैम्प लगाएँ','사진에 정보 스탬프 넣기','写真に情報スタンプを入れる','在照片上添加信息水印'],
['Kiểu tem, logo và tên đơn vị dùng chung với Camera hiện trường.','Stamp style, logo and unit name are shared with the Site camera.','Gaya stempel, logo, dan nama unit sama dengan Kamera lapangan.','Ang istilo ng stamp, logo at pangalan ng unit ay kapareho ng Site camera.','स्टैम्प शैली, लोगो और इकाई का नाम साइट कैमरा के साथ साझा हैं।','스탬프 스타일, 로고, 단위명은 현장 카메라와 공유됩니다.','スタンプの形式・ロゴ・部署名は現場カメラと共通です。','水印样式、徽标和单位名称与现场相机共用。'],
['Ảnh này chụp bằng Camera hiện trường và đã có tem. Tem của trình sửa đang tắt để không in hai lần.','This photo was taken with the Site camera and already has a stamp. The editor stamp is off so it is not printed twice.','Foto ini diambil dengan Kamera lapangan dan sudah memiliki stempel. Stempel editor dimatikan agar tidak tercetak dua kali.','Kinuha ang larawang ito gamit ang Site camera at may stamp na. Naka-off ang stamp ng editor para hindi ma-print nang dalawang beses.','यह फ़ोटो साइट कैमरा से ली गई है और इस पर पहले से स्टैम्प है। संपादक का स्टैम्प बंद है ताकि यह दो बार न छपे।','이 사진은 현장 카메라로 찍어 이미 스탬프가 있습니다. 두 번 찍히지 않도록 편집기 스탬프를 껐습니다.','この写真は現場カメラで撮影され、すでにスタンプがあります。二重にならないよう編集画面のスタンプはオフです。','此照片由现场相机拍摄，已带水印。编辑器水印已关闭，避免重复。'],
['🎨 Kiểu tem, logo & tên đơn vị','🎨 Stamp style, logo & unit name','🎨 Gaya stempel, logo & nama unit','🎨 Istilo ng stamp, logo at pangalan ng unit','🎨 स्टैम्प शैली, लोगो और इकाई का नाम','🎨 스탬프 스타일, 로고 및 단위명','🎨 スタンプ形式・ロゴ・部署名','🎨 水印样式、徽标和单位名称'],
['Ngày giờ, vị trí, logo, ghi chú','Date/time, location, logo, notes','Tanggal/jam, lokasi, logo, catatan','Petsa/oras, lokasyon, logo, tala','तारीख/समय, स्थान, लोगो, नोट्स','날짜/시간, 위치, 로고, 메모','日時・位置・ロゴ・メモ','日期时间、位置、徽标、备注'],
['Lưu ▾','Save ▾','Simpan ▾','I-save ▾','सहेजें ▾','저장 ▾','保存 ▾','保存 ▾']
    ];
    try{for(const r of R){const o=I18N[r[0]]||(I18N[r[0]]={});o.en=r[1];o.id=r[2];o.fil=r[3];o.ko=r[5];o.ja=r[6];o['zh-CN']=r[7];if(typeof I18N_HI!=='undefined')I18N_HI[r[0]]=r[4];}}catch(_){}

    const cam=()=>window.__easyCam||null;
    let logoTried='';
    function ensureLogo(c){
      const cfg=c.cfg(),key=cfg.logo?(cfg.logo.length+':'+cfg.logo.slice(-48)):'';
      if(!key||c.EC.logoImg||logoTried===key||!c.loadLogo)return;
      logoTried=key;c.loadLogo().then(()=>{if(PE.base&&c.EC.logoImg)peRender(false);}).catch(()=>{});
    }
    /* gọi từ peRender (chế độ sửa) và peFinalCanvas (khi lưu) */
    window.peDrawInfoStamp=function(ctx,W,H){
      if(!pe$('peTmOn')?.checked)return;
      const c=cam();if(!c||typeof c.drawStamp!=='function')return;
      ensureLogo(c);
      const cfg=Object.assign({},c.cfg(),{auto:true});
      let d=null;if(pe$('peDateOn')?.checked&&pe$('peDate')?.value){d=new Date(pe$('peDate').value);if(isNaN(d))d=null;}
      const lOn=!!pe$('peLocOn')?.checked;
      cfg.showDate=!!d;cfg.showLoc=lOn;cfg.note=(pe$('peNote')?.value||'').trim();
      try{c.drawStamp(ctx,W,H,{date:d||new Date(),loc:lOn?(pe$('peLoc')?.value||'').trim():''},cfg);}catch(e){console.warn('stamp',e);}
    };

    const css=document.createElement('style');css.id='peStampCss';
    css.textContent=
      '#photoModal:not(.viewer-mode) .peSideScroll>.peGroup{flex:none}'   /* sửa lỗi tiêu đề mục trong tab Thông tin bị cắt chữ */
     +'#peStampCard .peSwRow{display:flex;align-items:center;gap:10px;font-weight:700;font-size:14px;color:var(--ink);cursor:pointer}'
     +'#peStampCard .peSwRow>span{flex:1}#peStampCard small{display:block;font-size:11.5px;color:var(--mu);font-weight:500;margin-top:3px;line-height:1.35}'
     +'#peStampCard .peCamNote{display:none;font-size:12px;line-height:1.4;color:#7a4b00;background:#fff4dc;border-radius:10px;padding:8px 10px}'
     +'#peStampCard.cam .peCamNote{display:block}'
     +'#peStampStyle{height:42px;border-radius:12px;border:1.5px solid var(--ln);background:#fff;font-weight:700;font-size:13px;color:var(--pu);cursor:pointer;font-family:inherit}'
     +'#photoModal:not(.viewer-mode) .peSide .peGroup.peStampOff{opacity:.55}'
     +'@media (max-width:480px){'
       +'#photoModal:not(.viewer-mode) .peHead{gap:6px;padding:8px}'
       +'#photoModal:not(.viewer-mode) .peHead .peBack{width:36px;height:36px}'
       +'#photoModal:not(.viewer-mode) .peHead b{font-size:15px}'
       +'.peNewHead{gap:4px}.peHB{width:34px;height:36px;font-size:16px}'
       +'.peSaveBtn{height:36px;padding:0 11px}.peSaveBtn .ic{display:none}'
     +'}';
    document.head.appendChild(css);

    const scroll=document.querySelector('#photoModal .peSideScroll'),tmOn=pe$('peTmOn');
    if(!scroll||!tmOn)return;
    const grp=id=>{const e=pe$(id);return e?e.closest('.peGroup'):null;};
    const card=document.createElement('div');card.className='peGroup';card.id='peStampCard';card.dataset.tab='info';
    card.innerHTML='<label class="peSwRow"><span>Chèn tem thông tin lên ảnh<small>Kiểu tem, logo và tên đơn vị dùng chung với Camera hiện trường.</small></span></label>'
      +'<div class="peCamNote">Ảnh này chụp bằng Camera hiện trường và đã có tem. Tem của trình sửa đang tắt để không in hai lần.</div>'
      +'<button type="button" id="peStampStyle">🎨 Kiểu tem, logo &amp; tên đơn vị</button>';
    card.querySelector('.peSwRow').appendChild(tmOn);
    /* bỏ các phần trùng lặp: font/màu riêng và tem Timemark riêng (nay dùng chung kiểu tem của Camera); ẩn các ô "vị trí trên ảnh" vì bố cục tem cố định */
    [grp('peStampFont'),pe$('peTimemarkGroup')].forEach(g=>{if(g){g.dataset.tab='none';g.classList.remove('on');}});
    ['peDatePos','peLocPos','peNotePos','peLocPreset'].forEach(id=>{const l=pe$(id)?.closest('label');if(l)l.style.display='none';});
    const gDate=grp('peDateOn'),gLoc=grp('peLocOn'),gNote=grp('peNote');
    scroll.insertBefore(card,gDate||scroll.firstChild);
    function refresh(){
      card.classList.toggle('cam',!!PE.camStamped&&!tmOn.checked);
      [gDate,gLoc,gNote].forEach(g=>g&&g.classList.toggle('peStampOff',!tmOn.checked));
    }
    tmOn.addEventListener('change',()=>{refresh();peRender(false);});
    pe$('peStampStyle').addEventListener('click',()=>{const c=cam();if(c&&c.openSettings)c.openSettings();});
    const es=document.getElementById('ecSet');
    if(es)new MutationObserver(()=>{if(!es.classList.contains('open')&&PE.base){logoTried='';peRender(false);}}).observe(es,{attributes:true,attributeFilter:['class']});
    const _o=window.photoOpenFile;
    if(typeof _o==='function'){
      const w=async function(){const r=await _o.apply(this,arguments);try{refresh();}catch(_){}return r;};
      photoOpenFile=w;window.photoOpenFile=w;
    }
    refresh();
    try{i18nApply();}catch(_){}
  })();

  /* ================== v3.14: OFFICE TRÊN ĐIỆN THOẠI — dễ nhìn hơn + nội dung còn thiếu ==================
     (1) Excel: cột ẩn không còn đội chiều cao dòng · tô màu có điều kiện (so sánh giá trị / chứa chữ) · ô công thức chưa có giá trị
     (2) Word: nút Thẻ/Bảng ngay tại bảng · nút cỡ chữ A−/A+ · công thức toán (OMML)
     (3) PowerPoint: ghi chú thuyết trình · xem slide toàn màn hình (tự xoay ngang)
     Các hàm easy* bên dưới được gọi từ móc nhỏ trong bộ dựng Word / Excel / PowerPoint. Tất cả chỉ là CHẾ ĐỘ XEM — không ghi gì vào tệp. */
  (function(){
    const U=(vi,en)=>{if(typeof LANG!=='string')return en;if(LANG==='vi')return vi;try{const k=String(vi).replace(/\u00a0/g,' ').replace(/\s+/g,' ').trim(),e=I18N[k];if(LANG==='pt'&&typeof I18N_PT!=='undefined'&&I18N_PT[k])return I18N_PT[k];if(e){const v=(LANG==='hi'?(e.hi||I18N_HI[k]):null)||e[LANG]||e.en;if(v)return v;}}catch(_){}return en;};   /* v3.22: tra bảng dịch 8 ngôn ngữ (I18N) trước; chưa có mới dùng bản tiếng Anh viết kèm */
    const css=document.createElement('style');css.id='v314css';
    css.textContent=`
#ovDoc td.oxhc,#ovDoc th.oxhc{font-size:0!important;line-height:0!important;padding:0!important;overflow:hidden!important;white-space:nowrap!important;border-left:0!important;border-right:0!important}
#ovDoc td.oxhc>*,#ovDoc th.oxhc>*{display:none!important}
#ovDoc td.oxnof{color:#94a3b8!important;font-style:italic;text-align:center!important}
#oxHint{top:auto!important;bottom:calc(96px + env(safe-area-inset-bottom))}
@media (max-width:520px){body.officeon #langBtn,body.officeon #btnOpen{display:none!important}}
.owTblBtn{display:inline-flex;align-items:center;gap:6px;margin:6px 0 4px;padding:7px 12px;border:1px solid #c7d2fe;border-radius:16px;background:#eef2ff;color:#3730a3;font:600 12.5px/1 system-ui,sans-serif}
.owfBody{zoom:var(--owtz,1)}
#owSizePill{position:fixed;left:10px;bottom:calc(86px + env(safe-area-inset-bottom));z-index:60;display:none;gap:0;border-radius:22px;overflow:hidden;box-shadow:0 4px 14px rgba(0,0,0,.25);border:1px solid #cbd5e1;background:#fff}
#owSizePill button{width:46px;height:42px;border:0;background:#fff;color:#0f172a;font:700 15px/1 system-ui,sans-serif}
#owSizePill button+button{border-left:1px solid #e2e8f0}
.owMath{display:inline-flex;align-items:center;vertical-align:middle;font-family:"Cambria Math","STIX Two Math","Latin Modern Math",Cambria,serif;white-space:nowrap;gap:.08em}
.owMath .mf{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;margin:0 .15em}
.owMath .mf>span:first-child{border-bottom:1px solid currentColor;padding:0 .25em .05em}
.owMath .mf>span:last-child{padding:.05em .25em 0}
.owMath .ms{display:inline-flex;flex-direction:column;font-size:.7em;line-height:1.05;vertical-align:middle;margin-left:.05em}
.owMath sup,.owMath sub{font-size:.7em}
.owMath .mr{border-top:1px solid currentColor;padding:0 .15em;margin-left:-.05em}
.owMath .mn{display:inline-flex;flex-direction:column;align-items:center;font-size:.7em;line-height:1;margin:0 .1em}
.owMath .mn>b{font-size:2em;font-weight:400;line-height:1}
.owMath .mm{display:inline-grid;gap:.15em .6em;vertical-align:middle;margin:0 .2em}
.owMathBlock{display:block;text-align:center;margin:.4em 0;overflow-x:auto}
.opNotes{width:100%;max-width:100%;box-sizing:border-box;margin:-6px 0 0;padding:0 6px;font:13.5px/1.5 system-ui,sans-serif;color:#334155}
.opNotes summary{color:#2563eb;font-weight:600;padding:6px 0;list-style:none}
.opNotes summary::-webkit-details-marker{display:none}
.opNotes div{white-space:pre-wrap;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:10px 12px;margin-bottom:6px}
#opFull{position:fixed;inset:0;z-index:2147482000;background:#000;display:none;overflow:hidden;touch-action:none}
#opFull.show{display:block}
#opFullStage{position:absolute;left:50%;top:50%;transform-origin:center center}
#opFull .ctl{position:absolute;z-index:2;border:0;border-radius:50%;width:46px;height:46px;background:rgba(255,255,255,.16);color:#fff;font:700 20px/1 system-ui,sans-serif}
#opFullX{right:12px;top:calc(12px + env(safe-area-inset-top))}
#opFullP{left:12px;bottom:calc(16px + env(safe-area-inset-bottom))}
#opFullN{right:12px;bottom:calc(16px + env(safe-area-inset-bottom))}
#opFullC{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(28px + env(safe-area-inset-bottom));color:#fff;font:600 13px/1 system-ui,sans-serif;background:rgba(0,0,0,.45);padding:6px 12px;border-radius:14px;z-index:2}
#ovDoc.op .opSlide{cursor:zoom-in}`;
    document.head.appendChild(css);

    /* ---------- Excel: cột ẩn ---------- */
    window.easyXlsxHiddenCol=function(td){td.classList.add('oxhc');};

    /* ---------- Excel: tô màu có điều kiện (cellIs, containsText/notContainsText/beginsWith/endsWith) ---------- */
    const IDX=['000000','FFFFFF','FF0000','00FF00','0000FF','FFFF00','FF00FF','00FFFF','000000','FFFFFF','FF0000','00FF00','0000FF','FFFF00','FF00FF','00FFFF','800000','008000','000080','808000','800080','008080','C0C0C0','808080','9999FF','993366','FFFFCC','CCFFFF','660066','FF8080','0066CC','CCCCFF','000080','FF00FF','FFFF00','00FFFF','800080','800000','008080','0000FF','00CCFF','CCFFFF','CCFFCC','FFFF99','99CCFF','FF99CC','CC99FF','FFCC99','3366FF','33CCCC','99CC00','FFCC00','FF9900','FF6600','666699','969696','003366','339966','003300','333300','993300','993366','333399','333333'];
    const kidL=(n,nm)=>{if(!n)return null;for(const c of n.children)if(c.localName===nm)return c;return null;};
    const kidsL=(n,nm)=>n?[...n.children].filter(c=>c.localName===nm):[];
    function clr(el,theme){
      if(!el)return null;
      const rgb=el.getAttribute('rgb');if(rgb)return '#'+rgb.slice(-6);
      const ix=el.getAttribute('indexed');if(ix!==null&&IDX[+ix])return '#'+IDX[+ix];
      const th=el.getAttribute('theme');
      if(th!==null&&theme){const arr=theme.colors||theme.clr||theme.list||(Array.isArray(theme)?theme:null);const v=arr&&arr[+th];if(typeof v==='string')return /^#/.test(v)?v:'#'+v;}
      return null;
    }
    window.easyXlsxCFParse=function(root){
      const out=[];
      try{
        kidsL(root,'conditionalFormatting').forEach(cf=>{
          const sqref=(cf.getAttribute('sqref')||'').trim().split(/\s+/).filter(Boolean);
          kidsL(cf,'cfRule').forEach(r=>{
            const type=r.getAttribute('type'),dxf=r.getAttribute('dxfId');if(dxf===null)return;
            out.push({sqref,type,op:r.getAttribute('operator'),text:r.getAttribute('text'),dxf:+dxf,pr:+(r.getAttribute('priority')||0),stop:r.getAttribute('stopIfTrue')==='1',f:kidsL(r,'formula').map(f=>f.textContent)});
          });
        });
        out.sort((a,b)=>a.pr-b.pr);
      }catch(e){console.warn('CF parse:',e);}
      return out;
    };
    async function dxfs(meta){
      if(meta._dxf)return meta._dxf;
      const list=[];
      try{
        const f=meta.zip.file('xl/styles.xml');
        if(f){
          const d=new DOMParser().parseFromString(await f.async('string'),'application/xml'),box=kidL(d.documentElement,'dxfs');
          kidsL(box,'dxf').forEach(x=>{
            const o={},font=kidL(x,'font'),fill=kidL(x,'fill'),pf=fill&&kidL(fill,'patternFill');
            if(font){const c=clr(kidL(font,'color'),meta.theme);if(c)o.color=c;const b=kidL(font,'b');if(b&&b.getAttribute('val')!=='0')o.bold=true;}
            if(pf&&pf.getAttribute('patternType')!=='none'){const c=clr(kidL(pf,'bgColor'),meta.theme)||clr(kidL(pf,'fgColor'),meta.theme);if(c)o.bg=c;}
            list.push(o);
          });
        }
      }catch(e){console.warn('dxf:',e);}
      return (meta._dxf=list);
    }
    const lit=(s)=>{s=String(s==null?'':s).trim();const q=/^"(.*)"$/.exec(s);if(q)return {v:q[1].replace(/""/g,'"'),ok:true};if(/^-?\d+(\.\d+)?$/.test(s))return {v:+s,ok:true};return {ok:false};};
    window.easyXlsxCFApply=async function(meta,sh,ws,table){
      if(!sh||!sh.cf||!sh.cf.length||!window.XLSX)return 0;
      const X=window.XLSX,D=await dxfs(meta);let n=0,unsup=0;const done=new Map();
      for(const r of sh.cf){
        const st=D[r.dxf];if(!st||(!st.bg&&!st.color&&!st.bold))continue;
        let test=null;
        if(r.type==='cellIs'){
          const a=lit(r.f[0]),b=lit(r.f[1]);if(!a.ok||((r.op==='between'||r.op==='notBetween')&&!b.ok)){unsup++;continue;}
          const cmp=(v)=>{if(typeof a.v==='number'){const x=typeof v==='number'?v:parseFloat(v);if(!isFinite(x))return null;return x;}return String(v==null?'':v).toLowerCase();};
          const A=typeof a.v==='number'?a.v:String(a.v).toLowerCase(),B=b.ok?(typeof b.v==='number'?b.v:String(b.v).toLowerCase()):null;
          test=(v)=>{const x=cmp(v);if(x===null)return false;switch(r.op){case 'equal':return x===A;case 'notEqual':return x!==A;case 'greaterThan':return x>A;case 'lessThan':return x<A;case 'greaterThanOrEqual':return x>=A;case 'lessThanOrEqual':return x<=A;case 'between':return x>=A&&x<=B;case 'notBetween':return x<A||x>B;}return false;};
        }else if(r.type==='containsText'||r.type==='notContainsText'||r.type==='beginsWith'||r.type==='endsWith'){
          const t=String(r.text==null?'':r.text).toLowerCase();if(!t){unsup++;continue;}
          test=(v)=>{const s=String(v==null?'':v).toLowerCase();return r.type==='containsText'?s.includes(t):r.type==='notContainsText'?!s.includes(t):r.type==='beginsWith'?s.startsWith(t):s.endsWith(t);};
        }else{unsup++;continue;}
        for(const ref of r.sqref){
          let rg;try{rg=X.utils.decode_range(ref);}catch(_){continue;}
          const maxR=Math.min(rg.e.r,rg.s.r+5000),maxC=Math.min(rg.e.c,rg.s.c+300);
          for(let R=rg.s.r;R<=maxR;R++)for(let C=rg.s.c;C<=maxC;C++){
            const addr=X.utils.encode_cell({r:R,c:C}),c=ws[addr];if(!c||c.v==null||c.v==='')continue;
            const d=done.get(addr);if(d&&d.stop)continue;
            if(!test(c.t==='n'?c.v:(c.w!=null&&c.t!=='n'?c.w:c.v)))continue;
            const td=document.getElementById('sjs-'+addr);if(!td||!table.contains(td))continue;
            const cur=d||{};
            if(st.bg&&!cur.bg){td.style.setProperty('background-color',st.bg,'important');cur.bg=1;}
            if(st.color&&!cur.color){td.style.setProperty('color',st.color,'important');cur.color=1;}
            if(st.bold)td.style.fontWeight='700';
            if(r.stop)cur.stop=1;done.set(addr,cur);n++;
          }
        }
      }
      sh._cfUnsup=unsup;return n;
    };
    /* ---------- Excel: ô công thức chưa có giá trị lưu sẵn ---------- */
    window.easyXlsxNoValue=function(ws,table){
      let n=0;
      try{for(const k in ws){if(k[0]==='!')continue;const c=ws[k];if(!c||!c.f)continue;if(c.v!==undefined&&c.v!==null)continue;   /* v3.19: công thức trả về "" (vd IFERROR(...,"")) là ô trống hợp lệ — không đánh ƒ */const td=document.getElementById('sjs-'+k);if(!td||!table.contains(td)||td.textContent.trim())continue;td.textContent='ƒ';td.classList.add('oxnof');td.title=U('Ô công thức — tệp chưa lưu sẵn kết quả (mở bằng Excel rồi lưu lại để có số).','Formula cell — the file stores no cached result (open and save it in Excel).');if(++n>20000)break;}}catch(e){}
      return n;
    };

    /* ---------- Word: công thức toán (OMML → HTML) ---------- */
    const mk=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;};
    function omKids(n,out){for(const c of n.children){const e=om(c);if(e)out.appendChild(e);}return out;}
    const part=(n,nm)=>{const k=kidL(n,nm);return k?omKids(k,mk('span')):mk('span');};
    const prVal=(n,pr,nm)=>{const p=kidL(n,pr),k=p&&kidL(p,nm);return k?(k.getAttribute('m:val')||k.getAttribute('val')):null;};
    function om(n){
      switch(n.localName){
        case 'r':{let t='';for(const c of n.children)if(c.localName==='t')t+=c.textContent;return t?mk('span',null,t):null;}
        case 'f':{const f=mk('span','mf');f.appendChild(part(n,'num'));f.appendChild(part(n,'den'));return f;}
        case 'sSup':{const s=mk('span');s.appendChild(part(n,'e'));const u=mk('sup');u.appendChild(part(n,'sup'));s.appendChild(u);return s;}
        case 'sSub':{const s=mk('span');s.appendChild(part(n,'e'));const u=mk('sub');u.appendChild(part(n,'sub'));s.appendChild(u);return s;}
        case 'sSubSup':{const s=mk('span');s.appendChild(part(n,'e'));const b=mk('span','ms');b.appendChild(part(n,'sup'));b.appendChild(part(n,'sub'));s.appendChild(b);return s;}
        case 'sPre':{const s=mk('span');const b=mk('span','ms');b.appendChild(part(n,'sup'));b.appendChild(part(n,'sub'));s.appendChild(b);s.appendChild(part(n,'e'));return s;}
        case 'rad':{const s=mk('span');const dg=kidL(n,'deg');if(dg&&dg.textContent.trim()&&prVal(n,'radPr','degHide')!=='1'){const u=mk('sup');omKids(dg,u);s.appendChild(u);}s.appendChild(mk('span',null,'√'));const e=part(n,'e');e.className='mr';s.appendChild(e);return s;}
        case 'nary':{const s=mk('span'),ch=prVal(n,'naryPr','chr')||'∫';const b=mk('span','mn');b.appendChild(part(n,'sup'));b.appendChild(mk('b',null,ch));b.appendChild(part(n,'sub'));s.appendChild(b);s.appendChild(part(n,'e'));return s;}
        case 'd':{const s=mk('span'),bg=prVal(n,'dPr','begChr'),en=prVal(n,'dPr','endChr'),sep=prVal(n,'dPr','sepChr')||'|';s.appendChild(mk('span',null,bg===null?'(':bg));kidsL(n,'e').forEach((e,i)=>{if(i)s.appendChild(mk('span',null,sep));omKids(e,s);});s.appendChild(mk('span',null,en===null?')':en));return s;}
        case 'func':{const s=mk('span');s.appendChild(part(n,'fName'));s.appendChild(mk('span',null,' '));s.appendChild(part(n,'e'));return s;}
        case 'limLow':{const s=mk('span','mn');s.style.fontSize='1em';s.appendChild(part(n,'e'));const l=part(n,'lim');l.style.fontSize='.7em';s.appendChild(l);return s;}
        case 'limUpp':{const s=mk('span','mn');s.style.fontSize='1em';const l=part(n,'lim');l.style.fontSize='.7em';s.appendChild(l);s.appendChild(part(n,'e'));return s;}
        case 'bar':{const e=part(n,'e');e.style.borderTop='1px solid currentColor';return e;}
        case 'acc':{const s=mk('span','mn');s.style.fontSize='1em';s.appendChild(mk('span',null,prVal(n,'accPr','chr')||'^'));s.appendChild(part(n,'e'));return s;}
        case 'm':{const rows=kidsL(n,'mr'),g=mk('span','mm');const cols=Math.max(1,...rows.map(r=>kidsL(r,'e').length));g.style.gridTemplateColumns='repeat('+cols+',auto)';rows.forEach(r=>kidsL(r,'e').forEach(e=>g.appendChild(omKids(e,mk('span')))));return g;}
        case 'eqArr':{const g=mk('span','mm');g.style.gridTemplateColumns='auto';kidsL(n,'e').forEach(e=>g.appendChild(omKids(e,mk('span'))));return g;}
        case 'oMath':case 'e':case 'box':case 'borderBox':case 'groupChr':case 'phant':case 'num':case 'den':case 'sub':case 'sup':case 'deg':case 'lim':case 'fName':return omKids(n,mk('span'));
        default:if(/Pr$/.test(n.localName))return null;{const t=n.textContent;return t?mk('span',null,t):null;}
      }
    }
    window.easyOmml=function(n){
      try{
        if(n.localName==='oMathPara'){const b=mk('span','owMathBlock');kidsL(n,'oMath').forEach(m=>{const s=mk('span','owMath');omKids(m,s);b.appendChild(s);});return b;}
        const s=mk('span','owMath');omKids(n,s);return s;
      }catch(e){return mk('span',null,n.textContent||'');}
    };

    /* ---------- Word: nút Thẻ/Bảng tại bảng + nút cỡ chữ ---------- */
    let owtz=1;
    function pill(){
      let p=document.getElementById('owSizePill');
      if(!p){
        p=document.createElement('div');p.id='owSizePill';
        p.innerHTML='<button type="button" data-d="-1" aria-label="A-">A−</button><button type="button" data-d="1" aria-label="A+">A+</button>';
        p.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;owtz=Math.max(0.7,Math.min(2.4,+(owtz+(+b.dataset.d)*0.15).toFixed(2)));const d=document.getElementById('ovDoc');if(d)d.style.setProperty('--owtz',owtz);try{showNotice(U('Cỡ chữ ','Text size ')+Math.round(owtz*100)+'%',1200);}catch(_){}});
        document.body.appendChild(p);
      }
      return p;
    }
    function syncOffice(){
      const d=document.getElementById('ovDoc');if(!d)return;
      const on=document.body.classList.contains('officeon'),word=on&&d.classList.contains('ow'),mob=matchMedia('(max-width:860px)').matches||matchMedia('(pointer:coarse)').matches;
      const pillOn=word&&mob&&!d.isContentEditable&&!d.querySelector('[contenteditable=true]');pill().style.display=pillOn?'flex':'none';document.body.classList.toggle('owpill',!!pillOn);
      if(!word){document.body.classList.remove('owpill');if(owtz!==1){owtz=1;d.style.removeProperty('--owtz');}return;}
      const cards=d.classList.contains('cards');
      d.querySelectorAll('table.owCardT').forEach(tb=>{
        let b=tb.previousElementSibling;
        if(!b||!b.classList||!b.classList.contains('owTblBtn')){b=document.createElement('button');b.type='button';b.className='owTblBtn';b.contentEditable='false';
          b.onclick=()=>{const g=document.getElementById('ovCards');if(!g)return;const y=tb.getBoundingClientRect().top;g.click();requestAnimationFrame(()=>{const body=document.getElementById('ovBody');if(body){const t2=(tb.previousElementSibling||tb).getBoundingClientRect().top;body.scrollTop+=t2-Math.max(80,Math.min(y,300));}});};
          tb.parentNode.insertBefore(b,tb);}
        const txt=cards?U('▦ Xem dạng bảng','▦ Table view'):U('☰ Xem dạng thẻ (dễ đọc)','☰ Card view (easier to read)');
        if(b.textContent!==txt)b.textContent=txt;
      });
    }
    let syncT=0;const kick=()=>{clearTimeout(syncT);syncT=setTimeout(syncOffice,180);};
    try{
      const d=document.getElementById('ovDoc');
      if(d){new MutationObserver(kick).observe(d,{childList:true,subtree:false,attributes:true,attributeFilter:['class']});}
      new MutationObserver(kick).observe(document.body,{attributes:true,attributeFilter:['class']});
    }catch(_){}
    window.easyOfficeSync=syncOffice;

    /* ---------- PowerPoint: ghi chú ---------- */
    window.easyPptNotes=function(doc){
      try{
        if(!doc)return '';
        const out=[];
        for(const sp of doc.getElementsByTagNameNS('*','sp')){
          const ph=sp.getElementsByTagNameNS('*','ph')[0],ty=ph&&ph.getAttribute('type');
          if(ty!=='body')continue;
          for(const p of sp.getElementsByTagNameNS('*','p')){let t='';for(const x of p.getElementsByTagNameNS('*','t'))t+=x.textContent;out.push(t);}
        }
        return out.join('\n').replace(/\n{3,}/g,'\n\n').trim();
      }catch(e){return '';}
    };
    window.easyPptNotesEl=function(text){
      const d=document.createElement('details');d.className='opNotes';
      const s=document.createElement('summary');s.textContent=U('📝 Ghi chú thuyết trình','📝 Speaker notes');
      const b=document.createElement('div');b.textContent=text;d.appendChild(s);d.appendChild(b);return d;
    };

    /* ---------- PowerPoint: xem slide toàn màn hình ---------- */
    const full={i:0,list:[]};
    function fullDraw(){
      const st=document.getElementById('opFullStage');st.textContent='';
      const src=full.list[full.i];if(!src)return;
      const inner=src.querySelector('.opInner');if(!inner)return;
      const w=inner.offsetWidth||1280,h=inner.offsetHeight||720,W=innerWidth,H=innerHeight;
      const rot=(H>W)&&(w>h);                                   // máy đang dọc, slide ngang → xoay 90°
      const k=rot?Math.min(H/w,W/h):Math.min(W/w,H/h);
      const c=inner.cloneNode(true);c.style.transform='none';c.style.position='absolute';c.style.left='0';c.style.top='0';
      const box=document.createElement('div');box.className='opSlide';box.style.cssText='position:absolute;width:'+w+'px;height:'+h+'px;left:'+(-w/2)+'px;top:'+(-h/2)+'px;border:0;border-radius:0;margin:0;overflow:hidden;background:'+(getComputedStyle(src).backgroundColor||'#fff')+';font-size:'+getComputedStyle(src).fontSize+';line-height:'+getComputedStyle(src).lineHeight+';color:'+getComputedStyle(src).color;
      box.appendChild(c);st.appendChild(box);
      st.style.transform='rotate('+(rot?90:0)+'deg) scale('+k+')';
      document.getElementById('opFullC').textContent=(full.i+1)+' / '+full.list.length;
    }
    function fullOpen(slide){
      const d=document.getElementById('ovDoc');full.list=[...d.querySelectorAll('.opSlide')];full.i=Math.max(0,full.list.indexOf(slide));
      let f=document.getElementById('opFull');
      if(!f){
        f=document.createElement('div');f.id='opFull';
        f.innerHTML='<div id="opFullStage"></div><button class="ctl" id="opFullX" type="button" aria-label="Close">✕</button><button class="ctl" id="opFullP" type="button" aria-label="Prev">‹</button><button class="ctl" id="opFullN" type="button" aria-label="Next">›</button><div id="opFullC"></div>';
        document.body.appendChild(f);
        const go=(dlt)=>{full.i=Math.max(0,Math.min(full.list.length-1,full.i+dlt));fullDraw();};
        f.querySelector('#opFullX').onclick=fullClose;f.querySelector('#opFullP').onclick=()=>go(-1);f.querySelector('#opFullN').onclick=()=>go(1);
        let sx=0,sy=0,st=0;
        f.addEventListener('pointerdown',e=>{sx=e.clientX;sy=e.clientY;st=Date.now();});
        f.addEventListener('pointerup',e=>{if(e.target.closest('.ctl'))return;const dx=e.clientX-sx,dy=e.clientY-sy,rot=innerHeight>innerWidth;const mv=rot?dy:dx;if(Math.abs(mv)>50&&Date.now()-st<700)go(mv<0?1:-1);});
        addEventListener('resize',()=>{if(f.classList.contains('show'))fullDraw();});
      }
      f.classList.add('show');fullDraw();
      try{showNotice(U('Vuốt để chuyển slide · ✕ để thoát','Swipe to change slide · ✕ to exit'),2200);}catch(_){}
    }
    function fullClose(){const f=document.getElementById('opFull');if(f){f.classList.remove('show');document.getElementById('opFullStage').textContent='';}}
    window.easyPptFullClose=()=>{const f=document.getElementById('opFull');if(f&&f.classList.contains('show')){fullClose();return true;}return false;};
    document.addEventListener('click',e=>{
      const s=e.target.closest&&e.target.closest('#ovDoc.op .opSlide');if(!s)return;
      const d=document.getElementById('ovDoc');if(d.isContentEditable||d.querySelector('[contenteditable=true]')||(typeof ofEditing!=='undefined'&&ofEditing))return;
      if(e.target.closest('a[href]'))return;
      fullOpen(s);
    });
  })();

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

  /* >>>>> MODULE 3.18 (sinh từ modules-3.18/, đừng sửa tay ở đây) >>>>> */
  /* ================= v3.18: MODULE xlsbin — ĐỌC ĐỊNH DẠNG EXCEL NHỊ PHÂN (.xlsb BIFF12, .xls BIFF8) =================
     Trách nhiệm: đổi phần nhị phân (kiểu ô, cột, dòng, ô gộp, ghim, bảng) thành XML cùng dạng với .xlsx,
     để bộ dựng "Bản gốc" (v2.94) dùng chung một đường. Logic thuần: vào Uint8Array, ra chuỗi/đối tượng; không đụng DOM.
     API: EasyXlsBin.xlsbWorkbook(u8) · xlsbStyles(u8) · xlsbSheet(u8) · xlsbTable(u8) · xls(u8Workbook)  */
  (function(G){
    'use strict';
    const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'');
    const colName=c=>{let s='',n=c+1;while(n>0){s=String.fromCharCode(65+(n-1)%26)+s;n=Math.floor((n-1)/26);}return s;};
    const HZ=['','left','center','right','fill','justify','centerContinuous','distributed'];
    const VT=['top','center','bottom','justify','distributed'];
    const DG=['','thin','medium','dashed','dotted','thick','double','hair','mediumDashed','dashDot','mediumDashDot','dashDotDot','mediumDashDotDot','slantDashDot'];
    const hex2=v=>(v<16?'0':'')+v.toString(16).toUpperCase();
    function alignXml(hz,vt,wrap,indent,rot){
      let a='<alignment vertical="'+(VT[vt]||'bottom')+'"';
      if(HZ[hz])a+=' horizontal="'+HZ[hz]+'"';
      if(wrap)a+=' wrapText="1"';
      if(indent)a+=' indent="'+indent+'"';
      if(rot)a+=' textRotation="'+rot+'"';
      return a+'/>';
    }
    function fontXml(f){
      return '<font>'+(f.b?'<b/>':'')+(f.i?'<i/>':'')+(f.strike?'<strike/>':'')+(f.u?'<u val="single"/>':'')+'<sz val="'+f.sz+'"/>'+(f.color||'')+'<name val="'+esc(f.name||'Arial')+'"/></font>';
    }
    function stylesXml(fonts,fills,borders,xfs){
      return '<styleSheet><fonts>'+fonts.join('')+'</fonts><fills>'+fills.join('')+'</fills><borders>'+borders.join('')+'</borders><cellXfs>'+xfs.join('')+'</cellXfs></styleSheet>';
    }
    /* phần đầu/cuối XML của một trang tính, dùng chung cho .xlsb và .xls */
    function sheetXml(o){
      let x='<worksheet xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">';
      x+='<sheetViews><sheetView'+(o.grid===false?' showGridLines="0"':'')+'>'+((o.xSplit||o.ySplit)?'<pane'+(o.xSplit?' xSplit="'+o.xSplit+'"':'')+(o.ySplit?' ySplit="'+o.ySplit+'"':'')+' state="frozen"/>':'')+'</sheetView></sheetViews>';
      x+='<sheetFormatPr defaultRowHeight="'+(o.defRow||15)+'"'+(o.defCol?' defaultColWidth="'+o.defCol+'"':'')+'/>';
      if(o.cols.length)x+='<cols>'+o.cols.join('')+'</cols>';
      x+='<sheetData>'+o.rows.join('')+'</sheetData>';
      if(o.af)x+='<autoFilter ref="'+o.af+'"/>';
      if(o.merges.length)x+='<mergeCells>'+o.merges.map(m=>'<mergeCell ref="'+m+'"/>').join('')+'</mergeCells>';
      if(o.drawing)x+='<drawing r:id="'+esc(o.drawing)+'"/>';
      if(o.tables&&o.tables.length)x+='<tableParts>'+o.tables.map(t=>'<tablePart r:id="'+esc(t)+'"/>').join('')+'</tableParts>';
      return x+'</worksheet>';
    }
    const rangeRef=(r1,r2,c1,c2)=>colName(c1)+(r1+1)+((r1===r2&&c1===c2)?'':':'+colName(c2)+(r2+1));

    /* ---------------- BIFF12 (.xlsb) ---------------- */
    function recs12(u8,fn){
      const n=u8.length;let p=0;
      while(p<n){
        let id=u8[p++];if(id&0x80)id=(id&0x7F)|((u8[p++]&0x7F)<<7);
        let len=0,sh=0;for(let k=0;k<4;k++){const b=u8[p++];len|=(b&0x7F)<<sh;sh+=7;if(!(b&0x80))break;}
        if(p+len>n)break;
        if(fn(id,p,len)===false)return;
        p+=len;
      }
    }
    const DVc=new WeakMap();
    const dv=u8=>{let d=DVc.get(u8);if(!d){d=new DataView(u8.buffer,u8.byteOffset,u8.byteLength);DVc.set(u8,d);}return d;};
    function wstr(u8,p){   /* XLWideString: cch(4) + UTF-16LE; cch=0xFFFFFFFF là chuỗi rỗng (nullable) */
      const d=dv(u8),cch=d.getUint32(p,true);if(cch===0xFFFFFFFF)return {s:'',n:4};
      let s='';const m=Math.min(cch,(u8.length-p-4)>>1);for(let i=0;i<m;i++)s+=String.fromCharCode(d.getUint16(p+4+i*2,true));
      return {s,n:4+cch*2};
    }
    function color12(u8,p,tag){   /* BrtColor 8 byte → <tag rgb|theme|indexed> */
      const t=u8[p]>>1,ix=u8[p+1],d=dv(u8),tint=d.getInt16(p+2,true);
      const tn=tint?' tint="'+(tint/32767).toFixed(5)+'"':'';
      if(t===2)return '<'+tag+' rgb="FF'+hex2(u8[p+4])+hex2(u8[p+5])+hex2(u8[p+6])+'"/>';
      if(t===3)return '<'+tag+' theme="'+ix+'"'+tn+'/>';
      if(t===1)return '<'+tag+' indexed="'+ix+'"/>';
      return '';
    }
    function xlsbWorkbook(u8){
      const out=[];
      recs12(u8,(id,p)=>{
        if(id===156){const d=dv(u8),st=d.getUint32(p,true),a=wstr(u8,p+8),b=wstr(u8,p+8+a.n);out.push({name:b.s,rid:a.s,state:st===1?'hidden':st===2?'veryHidden':'visible'});}
      });
      return out;
    }
    function xlsbStyles(u8){
      const fonts=[],fills=[],borders=[],xfs=[];let inCell=false,sec='';
      recs12(u8,(id,p,len)=>{
        const d=dv(u8);
        if(id===611)sec='f';else if(id===612)sec='';
        else if(id===603)sec='l';else if(id===604)sec='';
        else if(id===613)sec='b';else if(id===614)sec='';
        else if(id===617)inCell=true;else if(id===618)inCell=false;
        else if(id===43&&sec==='f'){
          const g=d.getUint16(p+2,true);
          fonts.push(fontXml({sz:d.getUint16(p,true)/20,i:g&2,strike:g&8,b:d.getUint16(p+4,true)>=600,u:u8[p+8]!==0,color:color12(u8,p+12,'color'),name:wstr(u8,p+21).s}));
        }
        else if(id===45&&sec==='l'){
          const fls=d.getUint32(p,true);
          fills.push(fls===1?'<fill><patternFill patternType="solid">'+color12(u8,p+4,'fgColor')+'</patternFill></fill>':'<fill><patternFill patternType="'+(fls?'pattern':'none')+'"/></fill>');
        }
        else if(id===46&&sec==='b'){
          const side=(name,q)=>{const st=DG[d.getUint16(q,true)];return st?'<'+name+' style="'+st+'">'+color12(u8,q+2,'color')+'</'+name+'>':'';};
          borders.push('<border>'+side('top',p+1)+side('bottom',p+11)+side('left',p+21)+side('right',p+31)+'</border>');
        }
        else if(id===47&&inCell){
          const b=u8[p+12];
          xfs.push('<xf fontId="'+d.getUint16(p+4,true)+'" fillId="'+d.getUint16(p+6,true)+'" borderId="'+d.getUint16(p+8,true)+'">'+alignXml(b&7,(b>>3)&7,b&0x40,u8[p+11],u8[p+10])+'</xf>');
        }
      });
      return stylesXml(fonts,fills,borders,xfs);
    }
    function xlsbSheet(u8){
      const o={cols:[],rows:[],merges:[],tables:[],grid:true,xSplit:0,ySplit:0,defRow:15,defCol:0,drawing:'',af:''};
      let row='',rn=0,cells=[],seenView=false,inFilter=0;
      const flush=()=>{if(row){o.rows.push(row+'>'+cells.join('')+'</row>');row='';cells=[];}};
      recs12(u8,(id,p,len)=>{
        const d=dv(u8);
        if(id===0){   /* BrtRowHdr */
          flush();rn=d.getUint32(p,true)+1;const ix=d.getUint32(p+4,true),ht=d.getUint16(p+8,true)/20,f=u8[p+11];
          row='<row r="'+rn+'" ht="'+ht+'"'+((f&0x20)?' customHeight="1"':'')+((f&0x10)?' hidden="1"':'')+((f&0x40)&&ix?' s="'+ix+'" customFormat="1"':'');
        }
        else if(id>=1&&id<=11){   /* các loại ô: cột(4) + iStyleRef(3) */
          const c=d.getUint32(p,true),s=d.getUint32(p+4,true)&0xFFFFFF;
          if(s&&row)cells.push('<c r="'+colName(c)+rn+'" s="'+s+'"/>');
        }
        else if(id===60){   /* BrtColInfo */
          const f=d.getUint16(p+16,true);
          o.cols.push('<col min="'+(d.getUint32(p,true)+1)+'" max="'+(d.getUint32(p+4,true)+1)+'" width="'+(d.getUint32(p+8,true)/256)+'"'+((f&1)?' hidden="1"':'')+' style="'+(d.getUint32(p+12,true)&0xFFFF)+'"/>');
        }
        else if(id===176)o.merges.push(rangeRef(d.getUint32(p,true),d.getUint32(p+4,true),d.getUint32(p+8,true),d.getUint32(p+12,true)));
        else if(id===485){const g=d.getUint32(p,true);if(g!==0xFFFFFFFF&&g>0)o.defCol=g/256;const h=d.getUint16(p+6,true);if(h)o.defRow=h/20;}
        else if(id===137&&!seenView){seenView=true;o.grid=!!(d.getUint16(p,true)&4);}
        else if(id===151&&!o.xSplit&&!o.ySplit){if(u8[p+28]&1){o.xSplit=Math.round(d.getFloat64(p,true));o.ySplit=Math.round(d.getFloat64(p+8,true));}}
        else if(id===161){if(!inFilter&&!o.af&&len>=16)o.af=rangeRef(d.getUint32(p,true),d.getUint32(p+4,true),d.getUint32(p+8,true),d.getUint32(p+12,true));}
        else if(id===550)o.drawing=wstr(u8,p).s;
        else if(id===661)o.tables.push(wstr(u8,p).s);
        else if(id===146)flush();   /* BrtEndSheetData */
      });
      flush();
      return sheetXml(o);
    }
    /* BrtBeginList: vùng bảng + số dòng tiêu đề */
    function xlsbTable(u8){
      let t=null;
      recs12(u8,(id,p,len)=>{
        if(id===343&&len>=28){const d=dv(u8);t={ref:rangeRef(d.getUint32(p,true),d.getUint32(p+4,true),d.getUint32(p+8,true),d.getUint32(p+12,true)),hdr:d.getUint32(p+24,true)};return false;}
      });
      return t;
    }

    /* ---------------- BIFF8 (.xls) ---------------- */
    const PAL0=['000000','FFFFFF','FF0000','00FF00','0000FF','FFFF00','FF00FF','00FFFF','000000','FFFFFF','FF0000','00FF00','0000FF','FFFF00','FF00FF','00FFFF','800000','008000','000080','808000','800080','008080','C0C0C0','808080','9999FF','993366','FFFFCC','CCFFFF','660066','FF8080','0066CC','CCCCFF','000080','FF00FF','FFFF00','00FFFF','800080','800000','008080','0000FF','00CCFF','CCFFFF','CCFFCC','FFFF99','99CCFF','FF99CC','CC99FF','FFCC99','3366FF','33CCCC','99CC00','FFCC00','FF9900','FF6600','666699','969696','003366','339966','003300','333300','993300','993366','333399','333333'];
    function xls(u8){
      const d=dv(u8),n=u8.length;
      if(n<8||d.getUint16(0,true)!==0x0809||d.getUint16(4,true)!==0x0600)return null;   /* chỉ BIFF8 (Excel 97–2003) */
      const pal=PAL0.slice(),fonts=[],xfRaw=[],bounds=[];let p=0,enc=false;
      const icv=(i,tag,auto)=>{if(i===64||i===0x7FFF||i>=65)return auto?'<'+tag+' rgb="FF'+auto+'"/>':'';return pal[i]?'<'+tag+' rgb="FF'+pal[i]+'"/>':'';};
      const sstr=(q,cch,fl)=>{let s='';if(fl&1){for(let i=0;i<cch&&q+i*2+1<n;i++)s+=String.fromCharCode(d.getUint16(q+i*2,true));}else{for(let i=0;i<cch&&q+i<n;i++)s+=String.fromCharCode(u8[q+i]);}return s;};
      /* phần chung của workbook */
      while(p+4<=n){
        const id=d.getUint16(p,true),len=d.getUint16(p+2,true),q=p+4;p=q+len;if(p>n)break;
        if(id===0x000A)break;
        if(id===0x002F){enc=true;break;}
        if(id===0x0031&&len>=16){const g=d.getUint16(q+2,true);
          fonts.push({sz:d.getUint16(q,true)/20,i:g&2,strike:g&8,b:d.getUint16(q+6,true)>=600,u:u8[q+10]!==0,ci:d.getUint16(q+4,true),name:sstr(q+16,u8[q+14],u8[q+15])});
          if(fonts.length===4)fonts.push(fonts[0]);   /* chỉ số phông 4 không tồn tại trong BIFF */
        }
        else if(id===0x00E0&&len>=20)xfRaw.push(q);
        else if(id===0x0092){const c=d.getUint16(q,true);for(let i=0;i<c&&i<56;i++)pal[8+i]=hex2(u8[q+2+i*4])+hex2(u8[q+3+i*4])+hex2(u8[q+4+i*4]);}
        else if(id===0x0085)bounds.push({pos:d.getUint32(q,true),state:(u8[q+4]&3)===1?'hidden':(u8[q+4]&3)===2?'veryHidden':'visible',kind:u8[q+5],name:sstr(q+8,u8[q+6],u8[q+7])});
      }
      if(enc||!xfRaw.length)return null;
      const fontX=fonts.map(f=>fontXml({sz:f.sz,i:f.i,strike:f.strike,b:f.b,u:f.u,name:f.name,color:icv(f.ci,'color','')}));
      const fills=[],borders=[],xfs=[];
      xfRaw.forEach(q=>{
        const al=u8[q+6],b1=d.getUint32(q+10,true),b2=d.getUint32(q+14,true),fc=d.getUint16(q+18,true),fls=(b2>>>26)&0x3F;
        fills.push(fls===1?'<fill><patternFill patternType="solid">'+icv(fc&0x7F,'fgColor','FFFFFF')+'</patternFill></fill>':'<fill><patternFill patternType="'+(fls?'pattern':'none')+'"/></fill>');
        const side=(name,dg,ci)=>DG[dg]?'<'+name+' style="'+DG[dg]+'">'+icv(ci,'color','000000')+'</'+name+'>':'';
        borders.push('<border>'+side('left',b1&15,(b1>>>16)&0x7F)+side('right',(b1>>>4)&15,(b1>>>23)&0x7F)+side('top',(b1>>>8)&15,b2&0x7F)+side('bottom',(b1>>>12)&15,(b2>>>7)&0x7F)+'</border>');
        const k=xfs.length;
        xfs.push('<xf fontId="'+Math.min(d.getUint16(q,true),Math.max(0,fontX.length-1))+'" fillId="'+k+'" borderId="'+k+'">'+alignXml(al&7,(al>>4)&7,al&8,u8[q+8]&15,u8[q+7])+'</xf>');
      });
      /* từng trang tính */
      const sheets=bounds.map(b=>{
        const o={cols:[],rows:[],merges:[],tables:[],grid:true,xSplit:0,ySplit:0,defRow:12.75,defCol:0,drawing:'',af:''};
        if(b.kind!==0)return {name:b.name,state:b.state,xml:sheetXml(o)};
        const rowAttr=new Map(),rowCells=new Map();let frozen=false,pane=null;
        const cell=(r,c,x)=>{if(!x)return;let a=rowCells.get(r);if(!a){a=[];rowCells.set(r,a);}a.push('<c r="'+colName(c)+(r+1)+'" s="'+x+'"/>');};
        let p=b.pos,depth=0;
        while(p+4<=n){
          const id=d.getUint16(p,true),len=d.getUint16(p+2,true),q=p+4;p=q+len;if(p>n)break;
          if(id===0x0809){depth++;continue;}
          if(id===0x000A){if(--depth<=0)break;continue;}
          if(depth>1)continue;   /* biểu đồ nhúng */
          switch(id){
            case 0x0208:{const f=d.getUint16(q+12,true),ix=d.getUint16(q+14,true)&0xFFF,ht=(d.getUint16(q+6,true)&0x7FFF)/20;
              rowAttr.set(d.getUint16(q,true),' ht="'+ht+'"'+((f&0x40)?' customHeight="1"':'')+((f&0x20)?' hidden="1"':'')+((f&0x80)&&ix?' s="'+ix+'" customFormat="1"':''));break;}
            case 0x00FD:case 0x0203:case 0x027E:case 0x0201:case 0x0205:case 0x0006:case 0x0204:case 0x00D6:
              cell(d.getUint16(q,true),d.getUint16(q+2,true),d.getUint16(q+4,true));break;
            case 0x00BD:{const r=d.getUint16(q,true),c0=d.getUint16(q+2,true),k=(len-6)/6;for(let i=0;i<k;i++)cell(r,c0+i,d.getUint16(q+4+i*6,true));break;}
            case 0x00BE:{const r=d.getUint16(q,true),c0=d.getUint16(q+2,true),k=(len-6)/2;for(let i=0;i<k;i++)cell(r,c0+i,d.getUint16(q+4+i*2,true));break;}
            case 0x007D:{const f=d.getUint16(q+8,true);o.cols.push('<col min="'+(d.getUint16(q,true)+1)+'" max="'+(Math.min(255,d.getUint16(q+2,true))+1)+'" width="'+(d.getUint16(q+4,true)/256)+'"'+((f&1)?' hidden="1"':'')+' style="'+d.getUint16(q+6,true)+'"/>');break;}
            case 0x00E5:{const c=d.getUint16(q,true);for(let i=0;i<c;i++){const z=q+2+i*8;o.merges.push(rangeRef(d.getUint16(z,true),d.getUint16(z+2,true),d.getUint16(z+4,true),d.getUint16(z+6,true)));}break;}
            case 0x0225:o.defRow=d.getUint16(q+2,true)/20;break;
            case 0x0055:{const w=d.getUint16(q,true);if(w&&w!==8)o.defCol=w+0.71;break;}
            case 0x023E:{const g=d.getUint16(q,true);o.grid=!!(g&2);frozen=!!(g&8);break;}
            case 0x0041:pane={x:d.getUint16(q,true),y:d.getUint16(q+2,true)};break;
            case 0x009D:o.afCount=d.getUint16(q,true);break;
          }
        }
        if(frozen&&pane){o.xSplit=pane.x;o.ySplit=pane.y;}
        const keys=new Set([...rowAttr.keys(),...rowCells.keys()]);
        [...keys].sort((a,b)=>a-b).forEach(r=>{o.rows.push('<row r="'+(r+1)+'"'+(rowAttr.get(r)||'')+'>'+(rowCells.get(r)||[]).join('')+'</row>');});
        return {name:b.name,state:b.state,xml:sheetXml(o)};
      });
      return {styles:stylesXml(fontX,fills,borders,xfs),sheets};
    }
    G.EasyXlsBin={xlsbWorkbook,xlsbStyles,xlsbSheet,xlsbTable,xls};
  })(typeof window!=='undefined'?window:globalThis);