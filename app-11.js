
  /* ================= HẾT v2.93 MÃ QR ================= */
  /* ================= v3.01: SCAN TÀI LIỆU — chụp / chọn ảnh → nắn phẳng → chỉnh → PDF =================
     - Hai cách nhập: chụp bằng camera (getUserMedia, đã có quyền CAMERA từ bản QR) hoặc chọn nhiều ảnh trong máy.
     - Mỗi trang: tự bắt 4 mép giấy (ngưỡng Otsu + thành phần liên thông lớn nhất, thử cả giấy sáng/giấy tối);
       4 góc kéo chỉnh tay được, có kính phóng đại khi kéo. Bắt sai thì khung mặc định 6% cách mép.
     - Nắn phẳng bằng phép biến đổi phối cảnh (homography 4 điểm, lấy mẫu song tuyến) → trang chữ nhật; gần khổ A4 thì giữ đúng tỉ lệ A4.
     - Chỉnh: độ sáng, tương phản, màu / xám / đen-trắng (ngưỡng thích nghi), xoay 90°, ghi chú chữ, bo cạnh.
     - Xuất PDF bằng pdf-lib (mỗi trang một ảnh JPEG). Chạy hoàn toàn trên máy, không gửi ảnh đi đâu.
     Bộ nhớ: mỗi trang chỉ giữ ảnh gốc dạng JPEG (blob) + ảnh thu nhỏ; chỉ trang đang sửa mới được giải mã thành canvas. */
(function(){
  'use strict';
  const $s=id=>document.getElementById(id);
  const t=s=>T(s);
  const fmt=(s,o)=>t(s).replace(/\{(\w+)\}/g,(m,k)=>o[k]!==undefined?o[k]:m);
  const yieldUi=()=>new Promise(r=>setTimeout(r,0));
  const MAX_SRC=4000,MAX_FLAT=2400,MAX_PREV=1100,MAX_PAGES=60,A4=Math.SQRT2,NOTE_FONT='"Segoe UI",Arial,sans-serif',SHARE_MAX=24*1048576,SHARP_MIN=0.75,LOW_RES=1600;   /* v3.25: nguồn 3000→4000px (ảnh 12 MP không bị thu nhỏ); trang < LOW_RES px cạnh dài → nhắc chụp gần hơn */

  /* ---------- Bản dịch (vi → en; ngôn ngữ khác rơi về English cho tới khi được dịch) ---------- */
  const SI=[
    ['Tạo mã QR','Create QR code'],['Scan tài liệu','Scan document'],['Chụp / chọn ảnh → PDF phẳng','Photo / pick images → flat PDF'],
    ['Chụp bằng camera','Scan with camera'],['Chụp trang giấy, tự bắt 4 góc','Photograph a page; corners are found automatically'],
    ['Chọn ảnh trong máy','Choose photos from device'],['Chọn nhiều ảnh, mỗi ảnh là một trang','Pick several photos, one page each'],
    ['Xuất PDF','Export PDF'],['Cắt khung','Crop frame'],['Chỉnh sửa','Adjust'],['Ghi chú','Notes'],
    ['Tự bắt lại','Auto-detect'],['Đặt lại khung','Reset frame'],
    ['Kéo 4 chấm tròn về đúng 4 góc tờ giấy. Kính phóng đại ở góc màn hình giúp bạn chỉnh chính xác.','Drag the 4 dots onto the 4 corners of the paper. The magnifier in the screen corner helps you place them exactly.'],
    ['Màu','Color'],['Xám','Gray'],['Đen trắng','Black & white'],['Độ sáng','Brightness'],['Tương phản','Contrast'],['Bo cạnh','Rounded corners'],
    ['Xoay 90°','Rotate 90°'],['Đặt lại','Reset'],
    ['Nhập nội dung ghi chú…','Enter note text…'],['Cỡ chữ','Text size'],['Thêm ghi chú','Add note'],['Xóa ghi chú','Delete note'],
    ['Bấm Thêm ghi chú rồi kéo ghi chú tới đúng vị trí trên trang.','Tap Add note, then drag the note to the right place on the page.'],
    ['Đang nắn phẳng trang…','Flattening page…'],['Khung bị chéo hoặc quá nhỏ — hãy kéo các góc lại cho đúng.','The frame is twisted or too small — drag the corners back into place.'],
    ['Đã tự bắt 4 góc tờ giấy — kéo các chấm nếu chưa đúng.','Paper corners detected — drag the dots if they are off.'],
    ['Chưa bắt được mép giấy — hãy kéo 4 chấm về đúng 4 góc.','Could not find the paper edges — drag the 4 dots to the corners.'],
    ['Trang {a}/{b}','Page {a}/{b}'],['Thêm trang','Add page'],['Xóa trang','Delete page'],['Thêm trang scan','Add scan pages'],['Hủy','Cancel'],
    ['Xuất PDF · {n} trang','Export PDF · {n} page(s)'],['Lưu vào máy','Save to device'],['Mở xem trong Easy PDF','Open in Easy PDF'],
    ['Đang tạo trang {a}/{b}…','Building page {a}/{b}…'],['Đã tạo PDF: {n} trang, {s}.','PDF ready: {n} page(s), {s}.'],
    ['Đang đọc ảnh {a}/{b}…','Reading image {a}/{b}…'],['Không mở được ảnh: {n}','Could not open image: {n}'],['Tối đa {n} trang mỗi lần scan.','At most {n} pages per scan.'],
    ['Bỏ các trang đang scan và thoát?','Discard the scanned pages and exit?'],
    ['Đưa tờ giấy vào khung rồi bấm nút chụp. Camera chỉ dùng trên máy, ảnh không gửi đi.','Place the paper in view and tap the shutter. The camera is used on-device only; images are not sent anywhere.'],
    ['Chụp','Capture'],['Chọn cách đưa trang giấy vào','Choose how to bring the page in'],['Chưa có trang nào','No pages yet'],['Ảnh đã bị xoay hoặc méo? Kéo khung hoặc bấm Tự bắt lại.','Tilted or skewed? Drag the frame or tap Auto-detect.'],
    ['Khôi phục','Restore'],['Về màn hình chính','Home screen'],['Bỏ bản nháp','Discard draft'],['Có {n} trang scan chưa xuất ({t}).','{n} unsaved scanned page(s) found ({t}).'],
    ['Ảnh có vẻ bị mờ — nên chụp lại trang này (giữ chắc tay, chạm màn hình để lấy nét).','This photo looks blurry — consider retaking it (hold steady, tap the screen to focus).'],
    ['Đã chụp: {n}','Captured: {n}'],['Xong','Done'],['Tự chụp: bật','Auto-capture: on'],['Tự chụp: tắt','Auto-capture: off'],['Giữ yên để tự chụp…','Hold still to auto-capture…'],
    ['Đã chụp trang {a}. Chụp tiếp hoặc bấm Xong.','Page {a} captured. Take another or tap Done.'],['Trang {a} hơi mờ — nên chụp lại.','Page {a} looks blurry — consider retaking.'],
    ['Tài liệu','Document'],['Làm sạch nền','Clean background'],['Mức thấp giữ nguyên nét mờ, chữ ký, dấu; mức cao cho nền trắng sạch hơn.','Low keeps faint marks, signatures and stamps; high gives a cleaner white background.'],
    ['Xoay trái','Rotate left'],['Xoay phải','Rotate right'],['Áp dụng cho tất cả','Apply to all pages'],['Đã áp dụng chỉnh sửa cho {n} trang.','Adjustments applied to {n} page(s).'],
    ['Xem 100%','View 100%'],['Đang tạo ảnh 100%…','Building 100% view…'],['Xem 100%: kéo để di chuyển.','100% view: drag to pan.'],
    ['Giữ ngón tay lên ảnh nhỏ rồi kéo để đổi thứ tự trang.','Press and hold a thumbnail, then drag to reorder pages.'],
    ['Tên tệp','File name'],['Khổ giấy','Paper size'],['Chất lượng','Quality'],['Tự động','Auto'],['Nhỏ','Small'],['Chuẩn','Standard'],['Cao','High'],
    ['Nhỏ ≈150 dpi · Chuẩn ≈200 dpi · Cao ≈250 dpi (khổ A4)','Small ≈150 dpi · Standard ≈200 dpi · High ≈250 dpi (A4)'],
    ['Tên gợi ý từ mã QR trên trang {n}.','Name suggested from the QR code on page {n}.'],
    ['PDF nặng {s} — chia sẻ trực tiếp dễ lỗi bộ nhớ. Hãy bấm Lưu vào máy rồi chia sẻ từ trình quản lý tệp.','The PDF is large ({s}) — sharing it directly may run out of memory. Use Save to device, then share from your file manager.']
  ];
  (function(){const o={};SI.forEach(r=>{o[r[0]]={en:r[1]};});try{Object.keys(o).forEach(k=>{I18N[k]=Object.assign({},I18N[k]||{},o[k]);});}catch(_){}})();

  /* ================= HÌNH HỌC / ẢNH ================= */
  const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  function polyArea(q){let a=0;for(let i=0;i<4;i++){const p=q[i],n=q[(i+1)%4];a+=p[0]*n[1]-n[0]*p[1];}return Math.abs(a)/2;}
  function isConvex(q){let s=0;for(let i=0;i<4;i++){const a=q[i],b=q[(i+1)%4],c=q[(i+2)%4],z=(b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]);if(Math.abs(z)<1e-6)return false;const g=z>0?1:-1;if(!s)s=g;else if(s!==g)return false;}return true;}
  function validQuad(q,w,h){return !!q&&isConvex(q)&&polyArea(q)>=0.01*w*h;}
  /* v3.02: luôn đưa 4 góc về thứ tự TL→TR→BR→BL theo chiều kim đồng hồ (sắp theo góc quanh trọng tâm) — chặn lỗi trang bị lật gương / xoay khi kéo chéo góc */
  function orderQuad(q){
    let cx=0,cy=0;q.forEach(p=>{cx+=p[0]/4;cy+=p[1]/4;});
    const s=q.map(p=>({p,a:Math.atan2(p[1]-cy,p[0]-cx)})).sort((u,v)=>u.a-v.a).map(o=>o.p);
    let k=0,best=Infinity;s.forEach((p,i)=>{const v=p[0]+p[1];if(v<best){best=v;k=i;}});
    return [s[k],s[(k+1)%4],s[(k+2)%4],s[(k+3)%4]];
  }
  const normQuad=q=>{const o=orderQuad(q);return isConvex(o)?o:q;};
  function anglesOk(q){
    for(let i=0;i<4;i++){
      const a=q[(i+3)%4],b=q[i],c=q[(i+1)%4],ux=a[0]-b[0],uy=a[1]-b[1],vx=c[0]-b[0],vy=c[1]-b[1];
      const ang=Math.atan2(Math.abs(ux*vy-uy*vx),ux*vx+uy*vy)*180/Math.PI;if(ang<45||ang>135)return false;
    }
    return true;
  }
  const defaultQuad=(w,h,m=0.06)=>[[w*m,h*m],[w*(1-m),h*m],[w*(1-m),h*(1-m)],[w*m,h*(1-m)]];
  const mkCanvas=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c;};
  function cloneCanvas(c){const o=mkCanvas(c.width,c.height);o.getContext('2d').drawImage(c,0,0);return o;}
  function scaleTo(c,maxLong){const k=Math.min(1,maxLong/Math.max(c.width,c.height));if(k>=1)return c;const o=mkCanvas(c.width*k,c.height*k),x=o.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(c,0,0,o.width,o.height);return o;}
  const freeCanvas=c=>{try{if(c){c.width=1;c.height=1;}}catch(_){}};
  const toBlob=(c,type,q)=>new Promise(r=>c.toBlob(r,type,q));

  /* Giải 8 ẩn của phép biến đổi phối cảnh bằng khử Gauss */
  function solve8(A,b){
    const n=8;for(let i=0;i<n;i++)A[i].push(b[i]);
    for(let c=0;c<n;c++){
      let p=c;for(let r=c+1;r<n;r++)if(Math.abs(A[r][c])>Math.abs(A[p][c]))p=r;
      const tmp=A[c];A[c]=A[p];A[p]=tmp;
      const d=A[c][c];if(Math.abs(d)<1e-12)return null;
      for(let k=c;k<=n;k++)A[c][k]/=d;
      for(let r=0;r<n;r++){if(r===c)continue;const f=A[r][c];if(f)for(let k=c;k<=n;k++)A[r][k]-=f*A[c][k];}
    }
    return A.map(r=>r[n]);
  }
  /* Tỉ lệ thật (rộng/cao) của tờ giấy từ 4 góc đã bị phối cảnh làm méo: mô hình camera lỗ kim, điểm chính ở tâm ảnh, điểm ảnh vuông
     (Zhang & He, "Whiteboard scanning"). Tiêu cự lấy từ chính 4 góc; nếu không xác định được (nhìn thẳng / số liệu nhiễu) thì dùng tiêu cự điển hình
     của điện thoại ≈ 0,8 × cạnh dài ảnh. Trả null khi kết quả vô lý → dùng độ dài cạnh. */
  function paperAspect(q,iw,ih){
    const u0=iw/2,v0=ih/2,long=Math.max(iw,ih);
    const m1=[q[0][0],q[0][1],1],m2=[q[1][0],q[1][1],1],m3=[q[3][0],q[3][1],1],m4=[q[2][0],q[2][1],1];
    const cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
    const d2=dt(cr(m2,m4),m3),d3=dt(cr(m3,m4),m2);if(Math.abs(d2)<1e-9||Math.abs(d3)<1e-9)return null;
    const k2=dt(cr(m1,m4),m3)/d2,k3=dt(cr(m1,m4),m2)/d3;
    const n2=[k2*m2[0]-m1[0],k2*m2[1]-m1[1],k2*m2[2]-m1[2]],n3=[k3*m3[0]-m1[0],k3*m3[1]-m1[1],k3*m3[2]-m1[2]];
    let f=0.8*long;const den=n2[2]*n3[2];
    if(Math.abs(den)>1e-4){
      const f2=-((n2[0]*n3[0]-(n2[0]*n3[2]+n2[2]*n3[0])*u0+n2[2]*n3[2]*u0*u0)+(n2[1]*n3[1]-(n2[1]*n3[2]+n2[2]*n3[1])*v0+n2[2]*n3[2]*v0*v0))/den;
      if(f2>0){const fe=Math.sqrt(f2);if(fe>=0.4*long&&fe<=2.0*long)f=fe;}
    }
    const A=n=>[(n[0]-u0*n[2])/f,(n[1]-v0*n[2])/f,n[2]],a2=A(n2),a3=A(n3),den2=dt(a3,a3);
    if(!(den2>0))return null;const r=Math.sqrt(dt(a2,a2)/den2);
    return (r>0.25&&r<4&&isFinite(r))?r:null;
  }
  /* Nắn phẳng: q = [TL,TR,BR,BL] theo toạ độ ảnh gốc → canvas chữ nhật (cạnh dài ≤ maxLong).
     v3.02: hình học (kích thước, ma trận phối cảnh) tính ở đây; vòng lặp từng điểm ảnh (warpKernel) chạy trong Web Worker để không đứng giao diện,
     nếu máy không cho dùng Worker thì chạy trên luồng chính theo từng khối và nhường giao diện giữa các khối. */
  /* up: cho phép phóng tới up lần (mức Cao = 300 dpi; mặc định 1 = không phóng) · mg: lề quanh trang (điểm ảnh) cho bước dò mép giấy */
  function warpGeom(sw,sh,q0,maxLong,up,mg){
    const q=normQuad(q0);mg=mg||0;
    let W=Math.max(dist(q[0],q[1]),dist(q[3],q[2])),H=Math.max(dist(q[0],q[3]),dist(q[1],q[2]));
    const ar=paperAspect(q,sw,sh);
    if(ar){const area=W*H;H=Math.sqrt(area/ar);W=ar*H;}           /* tỉ lệ thật của tờ giấy (chống co do chụp nghiêng) */
    const ratio=Math.max(W,H)/Math.max(1,Math.min(W,H));
    if(Math.abs(ratio-A4)/A4<0.06){if(H>=W)W=H/A4;else H=W/A4;}   /* gần khổ A4 → đúng tỉ lệ A4 */
    const k=Math.min(up||1,maxLong/Math.max(W,H));W=Math.max(2,Math.round(W*k));H=Math.max(2,Math.round(H*k));
    const dst=[[mg,mg],[W+mg,mg],[W+mg,H+mg],[mg,H+mg]],A=[],b=[];
    for(let i=0;i<4;i++){
      const u=dst[i][0],v=dst[i][1],x=q[i][0],y=q[i][1];
      A.push([u,v,1,0,0,0,-u*x,-v*x]);b.push(x);
      A.push([0,0,0,u,v,1,-u*y,-v*y]);b.push(y);
    }
    const h=solve8(A,b);if(!h)throw new Error('homography');
    return {W,H,h,k};
  }
  /* hàm thuần (không dùng biến ngoài) — được chép nguyên văn vào Worker bằng toString().
     v3.25: nội suy BẬC BA (Catmull–Rom) thay song tuyến (giữ ~92 % độ sắc biên thay vì ~71 %); G = lưới duỗi cong {gw,gh,dx,dy} (phần của W/H) hoặc null */
  function warpKernel(s,sw,sh,o,W,H,h,r0,r1,G){
    const h0=h[0],h1=h[1],h2=h[2],h3=h[3],h4=h[4],h5=h[5],h6=h[6],h7=h[7],mx=sw-1,my=sh-1,S4=sw*4;
    const gw=G?G.gw:0,gh=G?G.gh:0,gdx=G?G.dx:null,gdy=G?G.dy:null,gsx=G?(gw-1)/Math.max(1,W-1):0,gsy=G?(gh-1)/Math.max(1,H-1):0;
    const cw=[0,0,0,0],rw=[0,0,0,0],xi=[0,0,0,0],yi=[0,0,0,0];
    let p=r0*W*4;
    for(let y=r0;y<r1;y++){
      for(let x=0;x<W;x++){
        let u=x,v=y;
        if(gdx){const gu=x*gsx,gv=y*gsy;let i0=gu|0,j0=gv|0;if(i0>gw-2)i0=gw-2;if(j0>gh-2)j0=gh-2;const fu=gu-i0,fv=gv-j0,k=j0*gw+i0;
          u+=((gdx[k]*(1-fu)+gdx[k+1]*fu)*(1-fv)+(gdx[k+gw]*(1-fu)+gdx[k+gw+1]*fu)*fv)*W;
          v+=((gdy[k]*(1-fu)+gdy[k+1]*fu)*(1-fv)+(gdy[k+gw]*(1-fu)+gdy[k+gw+1]*fu)*fv)*H;}
        const den=h6*u+h7*v+1;let X=(h0*u+h1*v+h2)/den,Y=(h3*u+h4*v+h5)/den;
        if(X<0)X=0;else if(X>mx)X=mx;if(Y<0)Y=0;else if(Y>my)Y=my;
        const ix=Math.floor(X),iy=Math.floor(Y),tx=X-ix,ty=Y-iy;
        let t2=tx*tx,t3=t2*tx;cw[0]=(-t3+2*t2-tx)*0.5;cw[1]=(3*t3-5*t2+2)*0.5;cw[2]=(-3*t3+4*t2+tx)*0.5;cw[3]=(t3-t2)*0.5;
        t2=ty*ty;t3=t2*ty;rw[0]=(-t3+2*t2-ty)*0.5;rw[1]=(3*t3-5*t2+2)*0.5;rw[2]=(-3*t3+4*t2+ty)*0.5;rw[3]=(t3-t2)*0.5;
        for(let k=0;k<4;k++){let a=ix-1+k;xi[k]=(a<0?0:a>mx?mx:a)*4;a=iy-1+k;yi[k]=(a<0?0:a>my?my:a)*S4;}
        let r=0,g=0,b=0;
        for(let j=0;j<4;j++){const row=yi[j];let rr=0,gg=0,bb=0;for(let i=0;i<4;i++){const q=row+xi[i],wx=cw[i];rr+=s[q]*wx;gg+=s[q+1]*wx;bb+=s[q+2]*wx;}const wy=rw[j];r+=rr*wy;g+=gg*wy;b+=bb*wy;}
        o[p]=r;o[p+1]=g;o[p+2]=b;o[p+3]=255;p+=4;
      }
    }
  }
  function warp(src,q,maxLong,opt){   /* bản đồng bộ — dùng cho ảnh nhỏ (thumbnail) */
    opt=opt||{};const G=warpGeom(src.width,src.height,q,maxLong,opt.up),sw=src.width,sh=src.height;
    const s=src.getContext('2d',{willReadFrequently:true}).getImageData(0,0,sw,sh).data;
    const out=mkCanvas(G.W,G.H),ox=out.getContext('2d'),od=ox.createImageData(G.W,G.H);
    warpKernel(s,sw,sh,od.data,G.W,G.H,G.h,0,G.H,opt.grid||null);ox.putImageData(od,0,0);return out;
  }
  let warpWorker=null,warpBad=false,warpSeq=0;
  function getWarpWorker(){
    if(warpBad)return null;
    if(!warpWorker){
      try{
        const code='var K='+warpKernel.toString()+';self.onmessage=function(e){var m=e.data,o=new Uint8ClampedArray(m.W*m.H*4);K(new Uint8ClampedArray(m.s),m.sw,m.sh,o,m.W,m.H,m.h,0,m.H,m.G||null);self.postMessage({id:m.id,o:o.buffer},[o.buffer]);};';
        warpWorker=new Worker(URL.createObjectURL(new Blob([code],{type:'text/javascript'})));
      }catch(e){warpBad=true;warpWorker=null;}
    }
    return warpWorker;
  }
  function runWarpWorker(msg){
    return new Promise((res,rej)=>{
      const w=getWarpWorker();if(!w){rej(new Error('noworker'));return;}
      const id=++warpSeq;msg.id=id;
      const ok=e=>{if(e.data&&e.data.id===id){off();res(new Uint8ClampedArray(e.data.o));}};
      const bad=()=>{off();warpBad=true;try{w.terminate();}catch(_){}warpWorker=null;rej(new Error('worker'));};
      const off=()=>{w.removeEventListener('message',ok);w.removeEventListener('error',bad);};
      w.addEventListener('message',ok);w.addEventListener('error',bad);
      try{w.postMessage(msg,[msg.s]);}catch(e){bad();}
    });
  }
  async function warpAsync(src,q,maxLong,opt){
    opt=opt||{};
    { /* nội suy chỉ đúng khi tỉ lệ thu ≲ 1,5. Thu lớn hơn (ảnh 12 MP → trang 2480px) thì thu nhỏ có lọc trước. */
      const G0=warpGeom(src.width,src.height,q,maxLong,opt.up),qq=normQuad(q),per=dist(qq[0],qq[1])+dist(qq[1],qq[2])+dist(qq[2],qq[3])+dist(qq[3],qq[0]),ratio=per/(2*(G0.W+G0.H));
      if(ratio>1.5){
        const k=1.2/ratio,sm=mkCanvas(src.width*k,src.height*k),sx=sm.getContext('2d');sx.imageSmoothingQuality='high';sx.drawImage(src,0,0,sm.width,sm.height);
        const kx=sm.width/src.width,ky=sm.height/src.height;
        try{return await warpAsyncRaw(sm,q.map(p=>[p[0]*kx,p[1]*ky]),maxLong,Object.assign({},opt,{up:Math.max(opt.up||1,G0.k/Math.min(kx,ky))}));}finally{freeCanvas(sm);}
      }
    }
    return warpAsyncRaw(src,q,maxLong,opt);
  }
  async function warpAsyncRaw(src,q,maxLong,opt){
    opt=opt||{};const G=warpGeom(src.width,src.height,q,maxLong,opt.up),sw=src.width,sh=src.height,cx=src.getContext('2d',{willReadFrequently:true}),grid=opt.grid||null;
    let data=null;
    try{
      const img=cx.getImageData(0,0,sw,sh);
      data=await runWarpWorker({s:img.data.buffer,sw,sh,W:G.W,H:G.H,h:G.h,G:grid});
    }catch(e){
      const s=cx.getImageData(0,0,sw,sh).data;data=new Uint8ClampedArray(G.W*G.H*4);
      const rows=Math.max(8,Math.round(150000/G.W));
      for(let r=0;r<G.H;r+=rows){warpKernel(s,sw,sh,data,G.W,G.H,G.h,r,Math.min(G.H,r+rows),grid);await yieldUi();}
    }
    const out=mkCanvas(G.W,G.H);out.getContext('2d').putImageData(new ImageData(data,G.W,G.H),0,0);return out;
  }
  /* Thu nhỏ trước khi nắn để ảnh nhỏ (thumbnail) không bị răng cưa */
  function warpSmall(src,q,maxLong,grid){
    const sm=scaleTo(src,700),k=sm.width/src.width;
    const o=warp(sm,q.map(p=>[p[0]*k,p[1]*k]),maxLong,{grid:grid||null});if(sm!==src)freeCanvas(sm);return o;
  }
  /* ---------- v3.25: duỗi giấy cong (module EasyScanGeo) ----------
     Ảnh độ sáng của trang đã nắn 4 góc, ~1000px, có lề 5 % quanh trang để thấy mép giấy thật. Kết quả (lưới) lưu theo trang, gắn với khung 4 góc hiện tại. */
  function rectGray(src,q,long){
    const sm=scaleTo(src,Math.round(long*1.4)),k=sm.width/src.width,qs=q.map(p=>[p[0]*k,p[1]*k]);
    const G0=warpGeom(sm.width,sm.height,qs,long),mg=Math.round(0.05*Math.max(G0.W,G0.H)),G=warpGeom(sm.width,sm.height,qs,long,1,mg);
    const OW=G.W+2*mg,OH=G.H+2*mg,s=sm.getContext('2d',{willReadFrequently:true}).getImageData(0,0,sm.width,sm.height).data,o=new Uint8ClampedArray(OW*OH*4);
    warpKernel(s,sm.width,sm.height,o,OW,OH,G.h,0,OH,null);if(sm!==src)freeCanvas(sm);
    const g=new Float32Array(OW*OH);for(let i=0,p=0;i<g.length;i++,p+=4)g[i]=0.299*o[p]+0.587*o[p+1]+0.114*o[p+2];
    return {g,Wt:OW,Ht:OH,m:mg};
  }
  const quadKey=p=>p.quad.map(v=>Math.round(v[0])+','+Math.round(v[1])).join(';')+'|'+p.w+'x'+p.h;
  function geoGrid(p){return (p&&p.adj&&p.adj.dw&&p.geo&&p.geo.key===quadKey(p)&&p.geo.grid)?p.geo.grid:null;}
  function ensureGeo(p,src){
    if(!p||!p.adj.dw||!window.EasyScanGeo||!src)return false;
    const key=quadKey(p);if(p.geo&&p.geo.key===key)return false;
    try{const k=p.w/src.width,qs=p.quad.map(v=>[v[0]/k,v[1]/k]);if(!validQuad(qs,src.width,src.height))return false;
      const rg=rectGray(src,qs,1000),r=window.EasyScanGeo.analyze(rg.g,rg.Wt,rg.Ht,rg.m,window.__scanGeoOpt);p.geo={key,grid:r.grid,info:r.info};}
    catch(e){console.warn('scan: duỗi giấy lỗi',e);p.geo={key,grid:null,info:{err:String(e&&e.message||e)}};}
    saveDraftSoon();return !!(p.geo&&p.geo.grid);
  }
  /* ================= TỰ BẮT 4 GÓC GIẤY (v3.02) =================
     Ảnh thu nhỏ 320px → làm mờ → với vài ngưỡng (Otsu ± bước) × 2 cực (giấy sáng / giấy tối): nhị phân → lấp lỗ (chữ trên giấy không còn làm rỗng vùng giấy)
     → thành phần liên thông → bao lồi (convex hull) của đường viền → rút còn 4 đỉnh → khớp đường thẳng cho từng cạnh rồi lấy giao điểm làm góc (chính xác hơn,
     và không bị sai khi giấy xoay nghiêng ~45°). Mỗi ứng viên được chấm điểm theo diện tích × độ đặc × độ tương phản 4 cạnh; chọn điểm cao nhất. */
  function holesFilled(m,w,h){   /* 1 = điểm không thể nối ra mép ảnh qua các điểm 0 (tức là vật + lỗ bên trong nó) */
    const n=w*h,out=new Uint8Array(n),stack=new Int32Array(n);let sp=0;
    const push=p=>{if(!m[p]&&!out[p]){out[p]=2;stack[sp++]=p;}};
    for(let x=0;x<w;x++){push(x);push((h-1)*w+x);}for(let y=0;y<h;y++){push(y*w);push(y*w+w-1);}
    while(sp){const p=stack[--sp],x=p%w;if(x>0)push(p-1);if(x<w-1)push(p+1);if(p>=w)push(p-w);if(p<n-w)push(p+w);}
    for(let i=0;i<n;i++)out[i]=out[i]===2?0:1;return out;
  }
  function labelMask(m,w,h){
    const n=w*h,lab=new Int32Array(n),stack=new Int32Array(n),comps=[];let id=0;
    for(let s0=0;s0<n;s0++){
      if(!m[s0]||lab[s0])continue;
      id++;let sp=0,area=0,x0=w,y0=h,x1=0,y1=0;stack[sp++]=s0;lab[s0]=id;
      while(sp){
        const p=stack[--sp],x=p%w,y=(p-x)/w;area++;
        if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;
        if(x>0&&m[p-1]&&!lab[p-1]){lab[p-1]=id;stack[sp++]=p-1;}
        if(x<w-1&&m[p+1]&&!lab[p+1]){lab[p+1]=id;stack[sp++]=p+1;}
        if(y>0&&m[p-w]&&!lab[p-w]){lab[p-w]=id;stack[sp++]=p-w;}
        if(y<h-1&&m[p+w]&&!lab[p+w]){lab[p+w]=id;stack[sp++]=p+w;}
      }
      comps.push({id,area,x0,y0,x1,y1});
    }
    return {lab,comps};
  }
  function compBoundary(lab,id,c,w,h){
    const pts=[];
    for(let y=c.y0;y<=c.y1;y++)for(let x=c.x0;x<=c.x1;x++){
      const p=y*w+x;if(lab[p]!==id)continue;
      if(x===0||y===0||x===w-1||y===h-1||lab[p-1]!==id||lab[p+1]!==id||lab[p-w]!==id||lab[p+w]!==id)pts.push([x+0.5,y+0.5]);
    }
    return pts;
  }
  function hullOf(P){
    P=P.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
    const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
    const lo=[];for(const p of P){while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p);}
    const up=[];for(let i=P.length-1;i>=0;i--){const p=P[i];while(up.length>=2&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p);}
    up.pop();lo.pop();return lo.concat(up);
  }
  function hullToQuad(H){   /* bỏ dần đỉnh làm tăng diện tích ít nhất (Visvalingam) tới khi còn 4 đỉnh */
    H=H.slice();if(H.length<4)return null;
    while(H.length>4){
      let bi=0,ba=Infinity;
      for(let i=0;i<H.length;i++){const a=H[(i+H.length-1)%H.length],b=H[i],c=H[(i+1)%H.length],ar=Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))/2;if(ar<ba){ba=ar;bi=i;}}
      H.splice(bi,1);
    }
    return H;
  }
  function refineQuad(Q,P){   /* khớp đường thẳng (bình phương tối thiểu tổng) cho từng cạnh từ các điểm viền, rồi lấy giao điểm 2 cạnh kề */
    const lines=[];
    for(let i=0;i<4;i++){
      const a=Q[i],b=Q[(i+1)%4],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
      if(len<4){lines.push(null);continue;}
      const ux=dx/len,uy=dy/len,sel=[];
      for(const p of P){const rx=p[0]-a[0],ry=p[1]-a[1],t=(rx*ux+ry*uy)/len,dd=Math.abs(rx*uy-ry*ux);if(t>0.12&&t<0.88&&dd<=2.5)sel.push(p);}
      if(sel.length<10){lines.push({p:a,u:[ux,uy]});continue;}
      let mx=0,my=0;sel.forEach(p=>{mx+=p[0];my+=p[1];});mx/=sel.length;my/=sel.length;
      let sxx=0,syy=0,sxy=0;sel.forEach(p=>{const X=p[0]-mx,Y=p[1]-my;sxx+=X*X;syy+=Y*Y;sxy+=X*Y;});
      const th=0.5*Math.atan2(2*sxy,sxx-syy);let vx=Math.cos(th),vy=Math.sin(th);if(vx*ux+vy*uy<0){vx=-vx;vy=-vy;}
      lines.push({p:[mx,my],u:[vx,vy]});
    }
    return Q.map((v,i)=>{
      const L1=lines[(i+3)%4],L2=lines[i];if(!L1||!L2)return v;
      const cr=L1.u[0]*L2.u[1]-L1.u[1]*L2.u[0];if(Math.abs(cr)<0.2)return v;
      const rx=L2.p[0]-L1.p[0],ry=L2.p[1]-L1.p[1],s=(rx*L2.u[1]-ry*L2.u[0])/cr,X=[L1.p[0]+s*L1.u[0],L1.p[1]+s*L1.u[1]];
      return Math.hypot(X[0]-v[0],X[1]-v[1])<=10?X:v;
    });
  }
  /* Tương phản trong/ngoài dọc từng cạnh (trung vị) — cạnh thật của tờ giấy phải có tương phản gần suốt chiều dài. good = số cạnh đạt, q ∈ [0,1] */
  function edgeQuality(g,w,h,q){
    let cx=0,cy=0;q.forEach(p=>{cx+=p[0]/4;cy+=p[1]/4;});let good=0,sum=0;
    for(let i=0;i<4;i++){
      const a=q[i],b=q[(i+1)%4],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1;
      let nx=-dy/len,ny=dx/len;if((cx-a[0])*nx+(cy-a[1])*ny<0){nx=-nx;ny=-ny;}
      const cs=[];
      for(let k=1;k<=14;k++){
        const tt=k/15,px=a[0]+dx*tt,py=a[1]+dy*tt,ix=Math.round(px+nx*4),iy=Math.round(py+ny*4),ox=Math.round(px-nx*4),oy=Math.round(py-ny*4);
        if(ix<0||iy<0||ix>=w||iy>=h||ox<0||oy<0||ox>=w||oy>=h)continue;
        cs.push(Math.abs(g[iy*w+ix]-g[oy*w+ox]));
      }
      if(cs.length<4)continue;cs.sort((u,v)=>u-v);const m=cs[cs.length>>1];
      if(m>=5)good++;sum+=Math.min(m,40)/40;
    }
    return {good,q:sum/4};
  }
  function morph(a,w,h,r,mx){   /* giãn (max) / co (min) ảnh xám, cửa sổ vuông (2r+1) */
    const t=new Float32Array(a.length),o=new Float32Array(a.length);
    for(let y=0;y<h;y++){const row=y*w;for(let x=0;x<w;x++){let v=a[row+x];for(let k=Math.max(0,x-r),e=Math.min(w-1,x+r);k<=e;k++){const u=a[row+k];if(mx?u>v:u<v)v=u;}t[row+x]=v;}}
    for(let y=0;y<h;y++){for(let x=0;x<w;x++){let v=t[y*w+x];for(let k=Math.max(0,y-r),e=Math.min(h-1,y+r);k<=e;k++){const u=t[k*w+x];if(mx?u>v:u<v)v=u;}o[y*w+x]=v;}}
    return o;
  }
  function otsuOf(a,n){
    const hist=new Float64Array(256);for(let i=0;i<n;i++)hist[Math.min(255,Math.max(0,a[i]|0))]++;
    let sumAll=0;for(let i=0;i<256;i++)sumAll+=i*hist[i];
    let wB=0,sB=0,bestV=-1,thr=128;
    for(let i=0;i<256;i++){wB+=hist[i];if(!wB)continue;const wF=n-wB;if(!wF)break;sB+=i*hist[i];const mB=sB/wB,mF=(sumAll-sB)/wF,v=wB*wF*(mB-mF)*(mB-mF);if(v>bestV){bestV=v;thr=i;}}
    return thr;
  }
  function detectQuad(src,opt){
    const fast=!!(opt&&opt.fast);
    const W0=src.width,H0=src.height,k=Math.min(1,320/Math.max(W0,H0)),w=Math.max(8,Math.round(W0*k)),h=Math.max(8,Math.round(H0*k)),n=w*h;
    const c=mkCanvas(w,h),cx=c.getContext('2d',{willReadFrequently:true});cx.imageSmoothingQuality='high';cx.drawImage(src,0,0,w,h);
    const d=cx.getImageData(0,0,w,h).data;let g0=new Float32Array(n);
    for(let i=0,p=0;p<n;i+=4,p++)g0[p]=0.299*d[i]+0.587*d[i+1]+0.114*d[i+2];
    {   /* làm mờ hộp nhẹ (3×3) giảm nhiễu */
      const R=1,tmp=new Float32Array(n);
      for(let y=0;y<h;y++){let s=0;for(let x=-R;x<=R;x++)s+=g0[y*w+Math.min(w-1,Math.max(0,x))];for(let x=0;x<w;x++){tmp[y*w+x]=s/(2*R+1);s+=g0[y*w+Math.min(w-1,x+R+1)]-g0[y*w+Math.max(0,x-R)];}}
      for(let x=0;x<w;x++){let s=0;for(let y=-R;y<=R;y++)s+=tmp[Math.min(h-1,Math.max(0,y))*w+x];for(let y=0;y<h;y++){g0[y*w+x]=s/(2*R+1);s+=tmp[Math.min(h-1,y+R+1)*w+x]-tmp[Math.max(0,y-R)*w+x];}}
    }
    /* Giấy sáng: phép ĐÓNG (giãn rồi co) xoá nét tối mảnh (chữ, khung bản vẽ sát mép giấy) mà vẫn giữ nguyên mép giấy.
       Giấy tối: phép MỞ (co rồi giãn) xoá nét sáng mảnh. */
    const IMG={'1':morph(morph(g0,w,h,3,true),w,h,3,false),'-1':morph(morph(g0,w,h,3,false),w,h,3,true)};
    const THR={'1':otsuOf(IMG['1'],n),'-1':otsuOf(IMG['-1'],n)};
    const cand=(t,pol)=>{
      const g=IMG[pol>0?'1':'-1'];
      const on=new Uint8Array(n);for(let i=0;i<n;i++)on[i]=(pol>0?g[i]>t:g[i]<=t)?1:0;
      const m=holesFilled(on,w,h),L=labelMask(m,w,h);let best=null;
      for(const cp of L.comps){
        const frac=cp.area/n;if(frac<0.1||frac>0.97)continue;
        const P=compBoundary(L.lab,cp.id,cp,w,h);if(P.length<12)continue;
        let Q=hullToQuad(hullOf(P));if(!Q)continue;
        Q=orderQuad(refineQuad(Q,P));
        if(!isConvex(Q)||!anglesOk(Q))continue;
        const qa=polyArea(Q);if(qa<1)continue;const fill=Math.min(1,cp.area/qa);
        const e=edgeQuality(g0,w,h,Q);
        if(fill<0.85||e.good<3)continue;
        const score=(qa/n)*fill*fill*Math.pow(0.1+e.q,2);
        if(!best||score>best.score)best={score,Q,fill,q:e.q};
      }
      return best;
    };
    let best=null;const consider=b=>{if(b&&(!best||b.score>best.score))best=b;};
    for(const pol of [1,-1])consider(cand(THR[pol>0?'1':'-1'],pol));
    if(!fast){   /* thử thêm các ngưỡng khác (bóng đổ cắt đôi tờ giấy, giấy trắng trên bàn sáng) rồi chọn ứng viên điểm cao nhất */
      for(const off of [-12,12,-24,24,-36,36,-48,48,-60,60,-72,72]){for(const pol of [1,-1]){const t=THR[pol>0?'1':'-1']+off;if(t<12||t>243)continue;consider(cand(t,pol));}}
    }
    if(!best)return null;
    const q=best.Q.map(p=>[Math.min(W0,Math.max(0,p[0]/k)),Math.min(H0,Math.max(0,p[1]/k))]);
    return validQuad(q,W0,H0)?orderQuad(q):null;
  }
  /* Độ nét: tỉ số (độ dốc cạnh mạnh nhất) / (tương phản chữ–nền) trong vùng giấy, ảnh làm việc ≤1400px. ~1/σ của độ nhoè nét chữ.
     Trả null nếu trang gần như trắng (không đủ nét để đo) → không cảnh báo. */
  function sharpness(cv,quad){
    const k=Math.min(1,1400/Math.max(cv.width,cv.height)),w=Math.max(16,Math.round(cv.width*k)),h=Math.max(16,Math.round(cv.height*k)),n=w*h;
    const c=mkCanvas(w,h),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(cv,0,0,w,h);
    const d=x.getImageData(0,0,w,h).data,g=new Float32Array(n);
    for(let i=0,p=0;p<n;i+=4,p++)g[p]=0.299*d[i]+0.587*d[i+1]+0.114*d[i+2];
    let x0=Math.round(w*0.05),x1=Math.round(w*0.95),y0=Math.round(h*0.05),y1=Math.round(h*0.95);
    if(quad){let a=1e9,b=-1e9,e=1e9,f=-1e9;quad.forEach(p=>{a=Math.min(a,p[0]*k);b=Math.max(b,p[0]*k);e=Math.min(e,p[1]*k);f=Math.max(f,p[1]*k);});
      const mw=(b-a)*0.06,mh=(f-e)*0.06;x0=Math.max(1,Math.round(a+mw));x1=Math.min(w-2,Math.round(b-mw));y0=Math.max(1,Math.round(e+mh));y1=Math.min(h-2,Math.round(f-mh));}
    if(x1-x0<20||y1-y0<20)return null;
    const hist=new Uint32Array(256),mags=[];let cnt=0;
    for(let yy=y0;yy<=y1;yy+=1){for(let xx=x0;xx<=x1;xx+=1){const p=yy*w+xx;hist[g[p]|0]++;cnt++;
      const gx=g[p+1]-g[p-1],gy=g[p+w]-g[p-w];mags.push(Math.hypot(gx,gy));}}
    let acc=0,lo=0,hi=255;for(let v=0;v<256;v++){acc+=hist[v];if(acc>=cnt*0.01){lo=v;break;}}
    acc=0;for(let v=255;v>=0;v--){acc+=hist[v];if(acc>=cnt*0.5){hi=v;break;}}
    const contrast=hi-lo;if(contrast<40)return null;
    mags.sort((a,b)=>b-a);const top=Math.max(20,Math.round(mags.length*0.004));let s=0;for(let i=0;i<top;i++)s+=mags[i];
    return (s/top)/contrast;
  }

  /* ================= CHỈNH ẢNH: sáng · tương phản · màu/xám/đen-trắng ================= */
  /* v3.02: khử chiếu sáng không đều. Nền giấy (độ "trắng" cục bộ) ước lượng trên ảnh thu nhỏ: giãn (max) làm biến mất chữ/nét mảnh rồi làm mờ;
     có sàn = 60% mức trắng toàn trang để mảng đen lớn (khung tên, hình tô) không bị coi là bóng và bị xoá. Mức s ∈ [0,1] điều khiển độ mạnh. */
  function boxBlur(a,w,h,R){
    const t=new Float32Array(a.length),o=new Float32Array(a.length);
    for(let y=0;y<h;y++){const row=y*w;for(let x=0;x<w;x++){let s=0,k=0;for(let u=Math.max(0,x-R),e=Math.min(w-1,x+R);u<=e;u++){s+=a[row+u];k++;}t[row+x]=s/k;}}
    for(let x=0;x<w;x++){for(let y=0;y<h;y++){let s=0,k=0;for(let u=Math.max(0,y-R),e=Math.min(h-1,y+R);u<=e;u++){s+=t[u*w+x];k++;}o[y*w+x]=s/k;}}
    return o;
  }
  function paperBg(c){
    const k=Math.min(1,180/Math.max(c.width,c.height)),w=Math.max(4,Math.round(c.width*k)),h=Math.max(4,Math.round(c.height*k)),n=w*h;
    const sm=mkCanvas(w,h),sx=sm.getContext('2d',{willReadFrequently:true});sx.imageSmoothingQuality='high';sx.drawImage(c,0,0,w,h);
    const d=sx.getImageData(0,0,w,h).data,ch=[];
    for(let q=0;q<3;q++){
      let a=new Float32Array(n);for(let i=0,p=0;p<n;i+=4,p++)a[p]=d[i+q];
      a=boxBlur(morph(a,w,h,7,true),w,h,3);
      const srt=Float32Array.from(a).sort(),floor=srt[Math.floor(n*0.9)]*0.6;
      for(let p=0;p<n;p++)if(a[p]<floor)a[p]=floor;
      ch.push(a);
    }
    return {w,h,ch};
  }
  function flattenPaper(d,w,h,bg,s){
    const bw=bg.w,bh=bg.h,gx=new Float32Array(w),gi=new Int32Array(w),wh=1+0.15*s;
    for(let x=0;x<w;x++){const u=Math.min(bw-1.001,Math.max(0,(x+0.5)*bw/w-0.5));gi[x]=u|0;gx[x]=u-(u|0);}
    for(let y=0;y<h;y++){
      const v=Math.min(bh-1.001,Math.max(0,(y+0.5)*bh/h-0.5)),y0=v|0,fy=v-y0;
      for(let x=0;x<w;x++){
        const x0=gi[x],fx=gx[x],i00=y0*bw+x0,i01=i00+bw,w00=(1-fx)*(1-fy),w10=fx*(1-fy),w01=(1-fx)*fy,w11=fx*fy,p=(y*w+x)*4;
        for(let q=0;q<3;q++){
          const a=bg.ch[q],B=Math.max(1,a[i00]*w00+a[i00+1]*w10+a[i01]*w01+a[i01+1]*w11),v0=d[p+q],nv=Math.min(255,v0*255/B*wh);
          d[p+q]=v0+(nv-v0)*s;
        }
      }
    }
  }
  /* v3.25: trang mới (adj.v ≥ 2) — Tự động / Xám / Đen trắng do module EasyScanEnh làm (khử bóng + kéo giãn mức xám + làm nét);
     "Ảnh gốc" (color) và mọi trang của bản nháp cũ (không có adj.v) đi đường cũ bên dưới, hiển thị y như trước. */
  const isV2=a=>a.v>=2&&a.mode!=='color'&&a.mode!=='doc'&&!!window.EasyScanEnh;
  function bcLut(r,a){   /* Độ sáng / Tương phản (mục Nâng cao) áp sau bước làm rõ */
    if(!(a.b||a.c))return;const d=r.data,f=a.c>=0?1+a.c/50:1+a.c/100,off=a.b*1.28,L=new Uint8ClampedArray(256);for(let v=0;v<256;v++)L[v]=(v-128)*f+128+off;
    if(a.mode==='bw'){for(let i=0;i<d.length;i+=4){const v=L[d[i]]<128?0:255;d[i]=d[i+1]=d[i+2]=v;}}
    else for(let i=0;i<d.length;i+=4){d[i]=L[d[i]];d[i+1]=L[d[i+1]];d[i+2]=L[d[i+2]];}
  }
  function putResult(c,r){
    if(r.w===c.width&&r.h===c.height){c.getContext('2d').putImageData(new ImageData(r.data,r.w,r.h),0,0);return c;}
    const o=mkCanvas(r.w,r.h);o.getContext('2d').putImageData(new ImageData(r.data,r.w,r.h),0,0);freeCanvas(c);return o;
  }
  function applyAdjustV2(c,a,prep){
    let r;
    if(prep)r=window.EasyScanEnh.finish(prep,{mode:a.mode,k:a.k||0});
    else{const im=c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,c.width,c.height);r=window.EasyScanEnh.enhance(im.data,c.width,c.height,{mode:a.mode,k:a.k||0});}
    bcLut(r,a);return putResult(c,r);
  }
  async function applyAdjustV2Async(c,a){
    const im=c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,c.width,c.height);
    const r=await window.EasyScanEnh.enhanceAsync(im.data,c.width,c.height,{mode:a.mode,k:a.k||0});bcLut(r,a);return putResult(c,r);
  }
  /* trả về canvas kết quả (có thể là canvas mới) */
  function applyAdjust(c,a){if(isV2(a))return applyAdjustV2(c,a);applyAdjustOld(c,a);return c;}
  function applyAdjustOld(c,a){
    const isCol=a.mode==='color'||a.mode==='doc';
    if(isCol&&!a.b&&!a.c&&!a.flat)return;
    const w=c.width,h=c.height,x=c.getContext('2d',{willReadFrequently:true}),im=x.getImageData(0,0,w,h),d=im.data,n=w*h;
    const f=a.c>=0?1+a.c/50:1+a.c/100,off=a.b*1.28,L=new Uint8ClampedArray(256);
    for(let v=0;v<256;v++)L[v]=(v-128)*f+128+off;
    if(a.flat>0)flattenPaper(d,w,h,paperBg(c),a.flat/100);
    if(isCol){for(let i=0;i<n*4;i+=4){d[i]=L[d[i]];d[i+1]=L[d[i+1]];d[i+2]=L[d[i+2]];}}
    else{
      const g=new Uint8ClampedArray(n);
      for(let i=0,p=0;p<n;i+=4,p++)g[p]=L[(d[i]*77+d[i+1]*150+d[i+2]*29)>>8];
      if(a.mode==='gray'){for(let i=0,p=0;p<n;i+=4,p++){d[i]=d[i+1]=d[i+2]=g[p];}}
      else{   /* đen trắng kiểu bản scan: ngưỡng thích nghi theo trung bình cục bộ (ảnh tích phân) */
        const W1=w+1,I=new Uint32Array(W1*(h+1));
        for(let y=0;y<h;y++){let row=0;for(let x2=0;x2<w;x2++){row+=g[y*w+x2];I[(y+1)*W1+x2+1]=I[y*W1+x2+1]+row;}}
        const r=Math.max(8,Math.round(Math.min(w,h)/16));
        for(let y=0;y<h;y++){
          const y0=Math.max(0,y-r),y1=Math.min(h,y+r+1);
          for(let x2=0;x2<w;x2++){
            const x0=Math.max(0,x2-r),x1=Math.min(w,x2+r+1),cnt=(x1-x0)*(y1-y0);
            const mean=(I[y1*W1+x1]-I[y0*W1+x1]-I[y1*W1+x0]+I[y0*W1+x0])/cnt,p=y*w+x2,v=g[p]<mean*0.92?0:255;
            d[p*4]=d[p*4+1]=d[p*4+2]=v;
          }
        }
      }
    }
    x.putImageData(im,0,0);
  }
  function rotCanvas(c,rot){
    if(!rot)return cloneCanvas(c);
    const sw=rot%2,o=mkCanvas(sw?c.height:c.width,sw?c.width:c.height),x=o.getContext('2d');
    x.translate(o.width/2,o.height/2);x.rotate(rot*Math.PI/2);x.drawImage(c,-c.width/2,-c.height/2);return o;
  }
  const FRAME_M=0.02;
  function roundPath(x,l,tp,w,h,r){r=Math.min(r,w/2,h/2);x.beginPath();x.moveTo(l+r,tp);x.arcTo(l+w,tp,l+w,tp+h,r);x.arcTo(l+w,tp+h,l,tp+h,r);x.arcTo(l,tp+h,l,tp,r);x.arcTo(l,tp,l+w,tp,r);x.closePath();}
  /* Ghi chú: toạ độ chuẩn hoá (0..1) theo trang, cỡ chữ = tỉ lệ theo chiều rộng trang → độc lập độ phân giải */
  function noteFont(n,w){return '700 '+Math.max(8,Math.round(n.s*w))+'px '+NOTE_FONT;}
  function drawNotes(c,notes){
    if(!notes||!notes.length)return;const x=c.getContext('2d'),w=c.width,h=c.height;
    x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';
    for(const n of notes){
      x.font=noteFont(n,w);const px=n.x*w,py=n.y*h,fs=Math.max(8,Math.round(n.s*w));
      x.lineWidth=Math.max(2,fs*0.16);x.strokeStyle='rgba(255,255,255,.92)';x.strokeText(n.t,px,py);
      x.fillStyle=n.c;x.fillText(n.t,px,py);
    }
  }
  function frameRound(c,round){
    if(!round)return c;
    const w=c.width,h=c.height,o=mkCanvas(w,h),x=o.getContext('2d'),mx=w*FRAME_M,my=h*FRAME_M,iw=w-2*mx,ih=h-2*my,r=Math.min(w,h)*round/100*0.12;
    x.fillStyle='#fff';x.fillRect(0,0,w,h);
    x.save();roundPath(x,mx,my,iw,ih,r);x.clip();x.imageSmoothingQuality='high';x.drawImage(c,mx,my,iw,ih);x.restore();
    roundPath(x,mx,my,iw,ih,r);x.lineWidth=Math.max(1,w/600);x.strokeStyle='#b8c2ce';x.stroke();
    freeCanvas(c);return o;
  }
  /* base = trang đã nắn phẳng (canvas bất kỳ cỡ) → ảnh cuối cùng theo cài đặt của trang */
  function compose(base,page){
    let c=rotCanvas(base,page.adj.rot);c=applyAdjust(c,page.adj);drawNotes(c,page.notes);return frameRound(c,page.adj.round);
  }
  async function composeAsync(base,page){   /* trang cuối (cỡ lớn): bước làm rõ chạy trong Worker */
    let c=rotCanvas(base,page.adj.rot);c=isV2(page.adj)?await applyAdjustV2Async(c,page.adj):applyAdjust(c,page.adj);drawNotes(c,page.notes);return frameRound(c,page.adj.round);
  }
  const newAdj=()=>({mode:'auto',b:0,c:0,flat:0,rot:0,round:0,k:0,v:2,dw:1});   /* dw: duỗi giấy cong (trang mới bật sẵn) */   /* v3.25: mặc định Tự động; v=2 đánh dấu trang dùng cách xử lý mới (bản nháp cũ không có v → giữ cách cũ) */

  /* ================= TRẠNG THÁI ================= */
  const S={pages:[],cur:-1,tab:'crop',built:false,src:null,prev:null,prevOk:false,small:null,vAdj:null,vKey:'',L:null,drag:null,noteSel:-1,
           busy:false,over:false,seq:0,gen:0,rev:0,pdf:null,thumbTimer:0,prevId:0,
           draft:null,nameTouched:false,nameTok:0,thumbTok:0,sd:null,noClick:false,opt:{size:'auto',qual:'m'},zoom:{on:false,cv:null,key:'',cx:0,cy:0,t:0,busy:false}};
  const bump=()=>{S.rev++;saveDraftSoon();};
  /* ---------- bản nháp (IndexedDB): các trang scan chưa xuất được giữ lại, mở lại app vẫn khôi phục được ---------- */
  const DB_NAME='easypdf_scan',DB_STORE='draft',DRAFT_KEY='cur';
  function idbOpen(){return new Promise((res,rej)=>{try{const r=indexedDB.open(DB_NAME,1);r.onupgradeneeded=()=>{r.result.createObjectStore(DB_STORE);};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);}catch(e){rej(e);}});}
  async function idbDo(mode,fn){
    const db=await idbOpen();
    try{return await new Promise((res,rej)=>{const tx=db.transaction(DB_STORE,mode),rq=fn(tx.objectStore(DB_STORE));tx.oncomplete=()=>res(rq&&rq.result);tx.onerror=()=>rej(tx.error);tx.onabort=()=>rej(tx.error);});}
    finally{try{db.close();}catch(_){}}
  }
  let draftTimer=0;
  function saveDraftSoon(){clearTimeout(draftTimer);draftTimer=setTimeout(saveDraft,700);}
  async function saveDraft(){
    if(!S.pages.length)return clearDraft();
    try{
      const data={v:1,ts:Date.now(),seq:S.seq,cur:Math.max(0,S.cur),pages:S.pages.map(p=>({id:p.id,blob:p.blob,w:p.w,h:p.h,quad:p.quad,auto:p.auto,adj:p.adj,notes:p.notes,thumb:p.thumb,blur:!!p.blur,low:p.low||0,glare:p.glare||0,how:p.how||'',geo:p.geo||null}))};
      await idbDo('readwrite',st=>st.put(data,DRAFT_KEY));
    }catch(e){console.warn('scan: không lưu được bản nháp',e);}
  }
  async function clearDraft(){clearTimeout(draftTimer);try{await idbDo('readwrite',st=>st.delete(DRAFT_KEY));}catch(_){}}
  async function loadDraft(){try{return await idbDo('readonly',st=>st.get(DRAFT_KEY));}catch(_){return null;}}
  const pad2=n=>String(n).padStart(2,'0');
  async function checkDraft(){
    const box=$s('scDraft');if(!box||S.pages.length)return;
    const d=await loadDraft();
    if(!d||!d.pages||!d.pages.length||S.pages.length){box.hidden=true;S.draft=null;return;}
    S.draft=d;const dt=new Date(d.ts);
    $s('scDraftTxt').textContent=fmt('Có {n} trang scan chưa xuất ({t}).',{n:d.pages.length,t:pad2(dt.getHours())+':'+pad2(dt.getMinutes())+' '+pad2(dt.getDate())+'/'+pad2(dt.getMonth()+1)});
    box.hidden=false;
  }
  async function restoreDraft(){
    const d=S.draft;if(!d||S.pages.length)return;S.draft=null;$s('scDraft').hidden=true;
    S.pages=d.pages.map(p=>Object.assign({},p,{adj:Object.assign(newAdj(),{v:1,dw:0},p.adj),notes:p.notes||[]}));   /* bản nháp cũ: giữ cách xử lý cũ, không tự duỗi giấy */
    S.seq=Math.max(S.seq,d.seq||0,...S.pages.map(p=>p.id));bump();S.over=false;S.tab='crop';
    await gotoPage(Math.min(Math.max(0,d.cur||0),S.pages.length-1),false);
  }
  const page=()=>S.pages[S.cur]||null;
  const isOpen=()=>{const p=$s('scanPanel');return !!(p&&p.classList.contains('open'));};

  /* ---------- đọc ảnh ---------- */
  async function blobToCanvas(blob,maxLong){
    let bm=null;
    try{bm=await createImageBitmap(blob,{imageOrientation:'from-image'});}
    catch(_){try{bm=await createImageBitmap(blob);}catch(e2){
      bm=await new Promise((res,rej)=>{const u=URL.createObjectURL(blob),im=new Image();im.onload=()=>{res(im);setTimeout(()=>URL.revokeObjectURL(u),2000);};im.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('decode'));};im.src=u;});}}
    const iw=bm.width||bm.naturalWidth,ih=bm.height||bm.naturalHeight,k=Math.min(1,(maxLong||MAX_SRC)/Math.max(iw,ih));
    const c=mkCanvas(iw*k,ih*k),x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(bm,0,0,c.width,c.height);
    try{bm.close&&bm.close();}catch(_){}return c;
  }
  /* v3.25: tỉ lệ điểm cháy trắng (loá) trong vùng giấy — 0,2 %…30 % là loá cục bộ (cả trang cháy trắng là phơi sáng, không tính) */
  function glareOf(cv,q){
    const sm=scaleTo(cv,400),k=sm.width/cv.width,w=sm.width,h=sm.height,d=sm.getContext('2d',{willReadFrequently:true}).getImageData(0,0,w,h).data;
    const qq=q?q.map(p=>[p[0]*k,p[1]*k]):[[0,0],[w,0],[w,h],[0,h]];let x0=w,x1=0,y0=h,y1=0;qq.forEach(p=>{x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1]);});
    const inside=(x,y)=>{let s=0;for(let i=0;i<4;i++){const a=qq[i],b=qq[(i+1)%4],c=(b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]);if(c!==0){const g=c>0?1:-1;if(!s)s=g;else if(s!==g)return false;}}return true;};
    let n=0,hot=0;for(let y=Math.max(0,y0|0);y<Math.min(h,y1);y+=1)for(let x=Math.max(0,x0|0);x<Math.min(w,x1);x+=1){if(!inside(x+0.5,y+0.5))continue;n++;const p=(y*w+x)*4;if(d[p]>=250&&d[p+1]>=250&&d[p+2]>=250)hot++;}
    if(sm!==cv)freeCanvas(sm);const f=n?hot/n:0;return f>0.3?0:f;
  }
  function pageThumbFrom(page,base){
    const c=compose(base,page),o=scaleTo(c,150);const u=o.toDataURL('image/jpeg',0.72);if(o!==c)freeCanvas(o);freeCanvas(c);return u;
  }
  async function addCanvases(list,opt){
    if(S.busy){list.forEach(c=>freeCanvas(c&&c.cv?c.cv:c));busyMsg(t('Đang xử lý ảnh trước đó — hãy thêm lại sau giây lát.'),true);return;}   /* không lặng lẽ bỏ ảnh */
    S.busy=true;let first=-1;const g=S.gen;
    try{
      for(let i=0;i<list.length;i++){
        if(g!==S.gen){for(let k=i;k<list.length;k++)freeCanvas(list[k]&&list[k].cv?list[k].cv:list[k]);break;}
        if(S.pages.length>=MAX_PAGES){busyMsg(fmt('Tối đa {n} trang mỗi lần scan.',{n:MAX_PAGES}),true);break;}
        let cv=list[i],orig=null;if(cv&&cv.cv){orig=cv.blob||null;cv=cv.cv;}busyMsg(fmt('Đang đọc ảnh {a}/{b}…',{a:i+1,b:list.length}));await yieldUi();
        if(g!==S.gen){freeCanvas(cv);continue;}
        cv=scaleTo(cv,MAX_SRC);
        let q=null;try{q=detectQuad(cv);}catch(e){console.warn('scan: bắt góc lỗi',e);}
        const auto=!!q;if(!q)q=defaultQuad(cv.width,cv.height);
        let blur=false;try{const sp=sharpness(cv,auto?q:null);blur=sp!==null&&sp<SHARP_MIN;}catch(_){}
        /* v3.25: giữ nguyên tệp gốc (JPEG/PNG/WebP từ camera hoặc tệp) → bỏ một lần nén JPEG. Giải mã lại luôn qua blobToCanvas(…, MAX_SRC) nên cỡ không đổi. */
        const blob=(orig&&/^image\/(jpeg|png|webp)$/i.test(orig.type||''))?orig:await toBlob(cv,'image/jpeg',0.95);
        let glare=0;try{glare=glareOf(cv,auto?q:null);}catch(_){}
        if(g!==S.gen){freeCanvas(cv);continue;}
        const pg={id:++S.seq,blob,w:cv.width,h:cv.height,quad:q,auto,adj:newAdj(),notes:[],thumb:'',blur,low:0,glare:glare>0.002?1:0,how:(opt&&opt.how)||''};
        if(auto){const qq=normQuad(q),lg=Math.max(dist(qq[0],qq[1]),dist(qq[3],qq[2]),dist(qq[0],qq[3]),dist(qq[1],qq[2]));if(lg<LOW_RES)pg.low=Math.round(lg);}   /* v3.25 */
        const rj=(opt&&opt.replaceId!=null)?S.pages.findIndex(x=>x.id===opt.replaceId):-1;   /* v3.25: Chụp lại — giữ chỉnh sửa + ghi chú của trang cũ */
        if(rj>=0){pg.adj=S.pages[rj].adj;pg.notes=S.pages[rj].notes;}
        try{const base=warpSmall(cv,q,200);pg.thumb=pageThumbFrom(pg,base);freeCanvas(base);}catch(_){}
        freeCanvas(cv);
        if(rj>=0){S.pages[rj]=pg;if(first<0)first=rj;}
        else{S.pages.push(pg);if(first<0)first=S.pages.length-1;}
        bump();
      }
    }finally{S.busy=false;}
    if(g!==S.gen)return;
    busyMsg('');
    if(first>=0){
      if(opt&&opt.keepCam){if(S.cur<0)S.cur=first;}
      else{S.over=false;S.tab='crop';await gotoPage(first,true);}
    }else refreshChrome();
  }
  async function addFiles(files,opt){
    const cvs=[];const bad=[],g=S.gen;
    for(let i=0;i<files.length;i++){
      const f=files[i];busyMsg(fmt('Đang đọc ảnh {a}/{b}…',{a:i+1,b:files.length}));await yieldUi();
      if(g!==S.gen){cvs.forEach(c=>freeCanvas(c.cv));return;}
      try{const cv=await blobToCanvas(f,MAX_SRC);let blob=null;try{blob=new Blob([await f.arrayBuffer()],{type:f.type||''});}catch(_){}cvs.push({cv,blob});}catch(e){bad.push(f.name||('#'+(i+1)));}   /* chép tệp vào bộ nhớ: tệp tạm của camera có thể bị xoá sau đó */
    }
    if(g!==S.gen){cvs.forEach(c=>freeCanvas(c.cv));return;}
    if(bad.length)busyMsg(fmt('Không mở được ảnh: {n}',{n:bad.join(', ')}),true);
    if(cvs.length)await addCanvases(cvs,opt);
  }

  /* ================= GIAO DIỆN ================= */
  const TABS=[['crop','Cắt khung','crop'],['adj','Chỉnh sửa','sliders'],['note','Ghi chú','comment']];
  /* Bộ biểu tượng nét (stroke) dùng chung cho các màn hình Scan */
  const ICP={
    back:'<path d="M19 12H5M11 6l-6 6 6 6"/>',
    export:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M12 17v-6M9.5 13.5 12 11l2.5 2.5"/>',
    crop:'<path d="M6 2v14a2 2 0 0 0 2 2h14M2 6h14a2 2 0 0 1 2 2v14"/>',
    sliders:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/>',
    comment:'<path d="M5 5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-5 4v-4H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01"/>',
    wand:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5M8.5 11h5M11 8.5v5"/>',
    frame:'<path d="M4 9V5a1 1 0 0 1 1-1h4M15 4h4a1 1 0 0 1 1 1v4M20 15v4a1 1 0 0 1-1 1h-4M9 20H5a1 1 0 0 1-1-1v-4"/>',
    sun:'<circle cx="12" cy="12" r="3.8"/><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.3 5.3l1.7 1.7M17 17l1.7 1.7M5.3 18.7 7 17M17 7l1.7-1.7"/>',
    contrast:'<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17a8.5 8.5 0 0 0 0-17z" fill="currentColor"/>',
    corners:'<path d="M4 9V7a3 3 0 0 1 3-3h2M15 4h2a3 3 0 0 1 3 3v2M20 15v2a3 3 0 0 1-3 3h-2M9 20H7a3 3 0 0 1-3-3v-2"/>',
    rotate:'<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
    undo:'<path d="M4 11a8 8 0 1 1 2.3 5.7"/><path d="M4 4v7h7"/>',
    text:'<path d="M5 6V4.5h14V6M12 4.5V20M9 20h6"/>',
    plus:'<path d="M12 5v14M5 12h14"/>',
    trash:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/>',
    save:'<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19h14"/>',
    share:'<circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="M8.2 10.8l7.6-4.1M8.2 13.2l7.6 4.1"/>',
    open:'<path d="M14 3h7v7M21 3l-9 9M18 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5"/>',
    close:'<path d="M6 6l12 12M18 6 6 18"/>',
    camera:'<path d="M4 8h3l1.6-2.5h6.8L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.6"/>',
    sparkle:'<path d="M11 3l1.9 5.6L18.5 10.5l-5.6 1.9L11 18l-1.9-5.6L3.5 10.5l5.6-1.9z"/><path d="M19 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/>',
    layers:'<path d="M12 3.5l9 4.8-9 4.8-9-4.8z"/><path d="M3 12.6l9 4.8 9-4.8M3 16.8l9 4.8 9-4.8"/>',
    home:'<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v10h5v-6h3v6h5V10"/>',
    image:'<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.7"/><path d="M4 17l5-4.5 3.5 3L16 12l4 4"/>',
    phone:'<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><circle cx="12" cy="10" r="2.6"/><path d="M10.5 18.5h3"/>',
    bolt:'<path d="M13 2.5 5 13.5h6l-1 8 8-11h-6z"/>',
    wave:'<path d="M3 8c3-3 6 3 9 0s6-3 9 0M3 16c3-3 6 3 9 0s6-3 9 0"/>'
  };
  const ic=n=>'<svg class="scIc" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+ICP[n]+'</svg>';
  function build(){
    if(S.built)return;S.built=true;
    const root=document.createElement('div');root.id='scanPanel';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');
    root.innerHTML=
'<div class="scBox">'+
 '<div class="scHead"><button type="button" class="scIconBtn" id="scBack" aria-label="'+T('Quay lại')+'">'+ic('back')+'</button>'+
  '<button type="button" class="scIconBtn" id="scHome" aria-label="Home">'+ic('home')+'</button>'+
  '<div class="scTitle"><b data-vi="Scan tài liệu"></b><span id="scSub"></span></div>'+
  '<button type="button" class="scPdfBtn" id="scExport" disabled>'+ic('export')+'<span>PDF</span></button>'+
  '<button type="button" class="scPrimary" id="scSaveImg" disabled>'+ic('save')+'<span data-vi="Lưu ảnh"></span></button></div>'+
 '<div class="scChoose" id="scChoose">'+
  '<div class="scDraft" id="scDraft" hidden><span id="scDraftTxt"></span><button type="button" class="scBtn primary" id="scDraftYes"><span data-vi="Khôi phục"></span></button><button type="button" class="scBtn" id="scDraftNo"><span data-vi="Bỏ bản nháp"></span></button></div>'+
  '<p class="scLead" data-vi="Chọn cách đưa trang giấy vào"></p>'+
  '<div class="scCards">'+
   '<button type="button" class="scCard" id="scPickCam"><span class="ci cam">'+ic('camera')+'</span><span><b data-vi="Chụp bằng camera"></b><span class="cs" data-vi="Chụp trang giấy, tự bắt 4 góc"></span></span></button>'+
   '<button type="button" class="scCard" id="scPickNative"><span class="ci nat">'+ic('phone')+'</span><span><b data-vi="Camera của máy"></b><span class="cs" data-vi="Mở ứng dụng camera của điện thoại: ảnh nét nhất (tự lấy nét, HDR)."></span></span></button>'+
   '<button type="button" class="scCard" id="scPickFile"><span class="ci img">'+ic('image')+'</span><span><b data-vi="Chọn ảnh trong máy"></b><span class="cs" data-vi="Chọn nhiều ảnh, mỗi ảnh là một trang"></span></span></button>'+
  '</div><div class="scBusy" id="scBusy" role="status"></div>'+
  '<button type="button" class="scCancel" id="scChooseCancel" data-vi="Hủy" hidden></button>'+
 '</div>'+
 '<div class="scEdit" id="scEdit" hidden>'+
  '<div class="scStage" id="scStage"><canvas id="scCv"></canvas><div class="scMsg" id="scMsg" role="status" hidden></div></div>'+
  '<div class="scPanel">'+
  '<div class="scTabs" role="tablist">'+TABS.map(x=>'<button type="button" data-tab="'+x[0]+'">'+ic(x[2])+'<span data-vi="'+x[1]+'"></span></button>').join('')+'</div>'+
  '<div class="scTools">'+
   '<div class="scTool" data-tool="crop">'+
    '<div class="scRow"><button type="button" class="scBtn" id="scAuto">'+ic('wand')+'<span data-vi="Tự bắt lại"></span></button><button type="button" class="scBtn" id="scResetQ">'+ic('frame')+'<span data-vi="Đặt lại khung"></span></button><button type="button" class="scBtn warn" id="scRetake" hidden>'+ic('camera')+'<span data-vi="Chụp lại"></span></button></div>'+
    '<div class="scRow"><button type="button" class="scBtn tgl" id="scDw" aria-pressed="false">'+ic('wave')+'<span data-vi="Duỗi giấy cong"></span></button></div>'+
    '<p class="scHint" data-vi="Kéo 4 chấm tròn về đúng 4 góc tờ giấy. Kính phóng đại ở góc màn hình giúp bạn chỉnh chính xác."></p>'+
    '<p class="scHint" data-vi="Giữ ngón tay lên ảnh nhỏ rồi kéo để đổi thứ tự trang."></p></div>'+
   '<div class="scTool" data-tool="adj" hidden>'+
    '<div class="scRow"><div class="scSeg" id="scMode"><button type="button" data-m="auto" data-vi="Tự động"></button><button type="button" data-m="color" data-vi="Ảnh gốc"></button><button type="button" data-m="gray" data-vi="Xám"></button><button type="button" data-m="bw" data-vi="Đen trắng"></button></div></div>'+
    '<div class="scRow rng" id="scKRow"><span class="rl">'+ic('text')+'<span data-vi="Độ đậm chữ"></span></span><input id="scK" type="range" min="-50" max="50" value="0"/><span class="v" id="scKV">0</span></div>'+
    '<p class="scHint" id="scKHint" data-vi="Kéo sang phải nếu chữ còn nhạt, sang trái nếu nét bị đậm hoặc dính. Chạm đúp để về mặc định."></p>'+
    '<details class="scAdv" id="scAdv"><summary data-vi="Nâng cao"></summary>'+
    '<div class="scRow rng"><span class="rl">'+ic('sun')+'<span data-vi="Độ sáng"></span></span><input id="scBri" type="range" min="-100" max="100" value="0"/><span class="v" id="scBriV">0</span></div>'+
    '<div class="scRow rng"><span class="rl">'+ic('contrast')+'<span data-vi="Tương phản"></span></span><input id="scCon" type="range" min="-100" max="100" value="0"/><span class="v" id="scConV">0</span></div>'+
    '<div class="scRow rng" id="scFlatRow"><span class="rl">'+ic('sparkle')+'<span data-vi="Làm sạch nền"></span></span><input id="scFlat" type="range" min="0" max="100" value="0"/><span class="v" id="scFlatV">0</span></div>'+
    '<div class="scRow rng"><span class="rl">'+ic('corners')+'<span data-vi="Bo cạnh"></span></span><input id="scRnd" type="range" min="0" max="100" value="0"/><span class="v" id="scRndV">0</span></div>'+
    '</details>'+
    '<div class="scRow btns c3"><button type="button" class="scBtn" id="scRotL">'+ic('rotate')+'<span data-vi="Xoay trái"></span></button><button type="button" class="scBtn" id="scRot">'+ic('rotate')+'<span data-vi="Xoay phải"></span></button><button type="button" class="scBtn" id="scAdjReset">'+ic('undo')+'<span data-vi="Đặt lại"></span></button></div>'+
    '<div class="scRow btns c2"><button type="button" class="scBtn" id="scApplyAll">'+ic('layers')+'<span data-vi="Áp dụng cho tất cả"></span></button><button type="button" class="scBtn" id="scZoom">'+ic('wand')+'<span data-vi="Xem 100%"></span></button></div></div>'+
   '<div class="scTool" data-tool="note" hidden>'+
    '<div class="scRow"><input type="text" id="scNoteTxt" data-ph="Nhập nội dung ghi chú…" maxlength="120"/><input type="color" id="scNoteCol" value="#e63329"/></div>'+
    '<div class="scRow rng"><span class="rl">'+ic('text')+'<span data-vi="Cỡ chữ"></span></span><input id="scNoteSz" type="range" min="2" max="14" value="5"/><span class="v" id="scNoteSzV">5</span></div>'+
    '<div class="scRow"><button type="button" class="scBtn" id="scNoteAdd">'+ic('plus')+'<span data-vi="Thêm ghi chú"></span></button><button type="button" class="scBtn" id="scNoteDel" disabled>'+ic('trash')+'<span data-vi="Xóa ghi chú"></span></button></div>'+
    '<p class="scHint" data-vi="Bấm Thêm ghi chú rồi kéo ghi chú tới đúng vị trí trên trang."></p></div>'+
  '</div>'+
  '<div class="scStrip" id="scStrip"></div>'+
  '</div>'+
 '</div>'+
 '<div class="scSheetBack" id="scSheetBack" hidden><div class="scSheet" role="dialog" aria-modal="true">'+
  '<h4 id="scSheetTitle"></h4>'+
  '<div class="scField"><b data-vi="Tên tệp"></b><input type="text" id="scName" maxlength="60" autocomplete="off" spellcheck="false"/><span class="scHint" id="scNameHint"></span></div>'+
  '<div class="scField"><b data-vi="Khổ giấy"></b><div class="scSeg" id="scSize"><button type="button" data-v="auto" data-vi="Tự động"></button><button type="button" data-v="a4">A4</button><button type="button" data-v="a3">A3</button><button type="button" data-v="letter">Letter</button></div></div>'+
  '<div class="scField"><b data-vi="Chất lượng"></b><div class="scSeg" id="scQual"><button type="button" data-v="s" data-vi="Nhỏ"></button><button type="button" data-v="m" data-vi="Chuẩn"></button><button type="button" data-v="h" data-vi="Cao"></button></div><span class="scHint" data-vi="Nhỏ ≈150 dpi · Chuẩn ≈210 dpi · Cao 300 dpi (khổ A4; mức Cao phóng mịn khi ảnh chụp thiếu chi tiết)"></span></div>'+
  '<div class="scBusy" id="scSheetMsg" role="status"></div>'+
  '<button type="button" class="scBtn primary" id="scSave">'+ic('save')+'<span data-vi="Lưu vào máy"></span></button>'+
  '<button type="button" class="scBtn" id="scShare">'+ic('share')+'<span data-vi="Chia sẻ"></span></button>'+
  '<button type="button" class="scBtn" id="scView">'+ic('open')+'<span data-vi="Mở xem trong Easy PDF"></span></button>'+
  '<button type="button" class="scBtn" id="scSheetClose">'+ic('close')+'<span data-vi="Đóng"></span></button></div></div>'+
'</div>';
    document.body.appendChild(root);
    const fi=document.createElement('input');fi.type='file';fi.accept='image/*';fi.multiple=true;fi.id='scFile';fi.hidden=true;root.appendChild(fi);
    /* v3.25: "Camera của máy" — input capture: Android (EasyPDF ≥3.25) mở thẳng app camera gốc qua CamExt; trình duyệt điện thoại cũng mở camera */
    const fc=document.createElement('input');fc.type='file';fc.accept='image/*';fc.setAttribute('capture','environment');fc.id='scFileCam';fc.hidden=true;root.appendChild(fc);
    wire();applyLang();
  }
  function applyLang(){
    const root=$s('scanPanel');if(!root)return;
    root.querySelectorAll('[data-vi]').forEach(e=>{e.textContent=t(e.getAttribute('data-vi'));});
    root.querySelectorAll('[data-ph]').forEach(e=>{e.placeholder=t(e.getAttribute('data-ph'));});
    const cam=$s('scCam');if(cam){cam.querySelectorAll('[data-vi]').forEach(e=>{e.textContent=t(e.getAttribute('data-vi'));});}
    /* 3.26: nhãn dựng bằng mã — ghi KHOÁ tiếng Việt vào data-vi* (bộ dịch chung dùng làm gốc) + giá trị đã dịch; trước đây ghi cứng 'Home' / 'Capture' */
    const lab=(id,k,ti)=>{const e=$s(id);if(!e)return;const v=t(k);e.setAttribute('data-viaria-label',k);e.setAttribute('aria-label',v);if(ti){e.setAttribute('data-vititle',k);e.title=v;}};
    lab('scHome','Về màn hình chính',1);lab('scCamHome','Về màn hình chính',1);lab('scShutter','Chụp',0);
    refreshChrome();
  }
  window.easyScanRerender=function(){try{applyLang();}catch(_){}};

  function busyMsg(m,err){const e=$s('scBusy');if(e){e.textContent=m||'';e.classList.toggle('err',!!err);}}
  function stageMsg(m,err){const e=$s('scMsg');if(!e)return;e.hidden=!m;e.textContent=m||'';e.classList.toggle('err',!!err);}
  function open(){
    build();$s('scanPanel').classList.add('open');applyLang();
    if(!S.pages.length){S.over=false;}
    refreshChrome();checkDraft();
  }
  function discard(keepDraft){
    S.gen++;clearTimeout(draftTimer);
    S.pdf=null;S.pages.forEach(p=>{p.blob=null;});S.pages=[];S.cur=-1;freeCanvas(S.src);S.src=null;S.prev=null;S.small=null;S.vAdj=null;S.prevOk=false;S.rev++;S.over=false;busyMsg('');zoomOff();
    if(!keepDraft)clearDraft();
  }
  function close(force){
    const p=$s('scanPanel');if(!p)return;
    if(!force&&S.pages.length&&!confirm(t('Bỏ các trang đang scan và thoát?')))return;
    camStop();p.classList.remove('open');$s('scSheetBack').hidden=true;discard();refreshChrome();
  }
  /* v3.02: nút ⌂ — về Home ngay, GIỮ bản nháp (mở lại Scan sẽ có nút Khôi phục) */
  async function goHome(){
    const p=$s('scanPanel');if(!p)return;
    camStop();
    if(!S.pages.length){close(true);return;}
    S.gen++;                       // dừng việc nạp ảnh đang dở
    await saveDraft();             // lưu ngay, không chờ 0,7 giây
    p.classList.remove('open');$s('scSheetBack').hidden=true;discard(true);refreshChrome();
  }
  /* v3.02: Back theo từng lớp — camera → bảng xuất → màn thêm trang → Xem 100% → tab (ghi chú đang chọn, rồi về Cắt khung). Hết lớp mới trả false (thoát Scan). */
  function stepBack(){
    if(camIsOpen()){camStop();return true;}
    if(!$s('scSheetBack').hidden){$s('scSheetBack').hidden=true;return true;}
    if(S.over&&S.pages.length){S.over=false;refreshChrome();return true;}
    if(S.zoom.on){zoomOff();stageMsg('');syncControls();draw();return true;}
    if(S.pages.length&&S.tab!=='crop'){
      if(S.tab==='note'&&S.noteSel>=0){S.noteSel=-1;syncControls();draw();return true;}
      setTab('crop');return true;
    }
    return false;
  }
  function refreshChrome(){
    if(!S.built)return;
    const n=S.pages.length,showChoose=n===0||S.over;
    $s('scChoose').hidden=!showChoose;
    $s('scChooseCancel').hidden=!(n>0&&S.over);
    $s('scEdit').hidden=showChoose;
    $s('scExport').hidden=n===0;$s('scExport').disabled=n===0;$s('scSaveImg').hidden=n===0;$s('scSaveImg').disabled=n===0;
    $s('scSub').textContent=n?fmt('Trang {a}/{b}',{a:S.cur+1,b:n}):t('Chưa có trang nào');
    document.querySelectorAll('#scanPanel .scTabs button').forEach(b=>b.classList.toggle('on',b.dataset.tab===S.tab));
    document.querySelectorAll('#scanPanel .scTool').forEach(d=>{d.hidden=d.dataset.tool!==S.tab;});
    renderStrip();syncControls();requestAnimationFrame(()=>{fitCanvas();draw();});
  }
  function renderStrip(){
    const st=$s('scStrip');if(!st)return;st.innerHTML='';
    S.pages.forEach((p,i)=>{
      const b=document.createElement('button');b.type='button';b.className='scThumb'+(i===S.cur?' on':'');b.dataset.i=i;b.setAttribute('aria-label',fmt('Trang {a}/{b}',{a:i+1,b:S.pages.length}));
      const im=document.createElement('img');im.alt='';im.src=p.thumb||'';b.appendChild(im);
      const nn=document.createElement('i');nn.textContent=String(i+1);b.appendChild(nn);
      if(p.blur){const w=document.createElement('s');w.textContent='!';b.appendChild(w);}
      if(S.pages.length>1&&i===S.cur){const x=document.createElement('u');x.textContent='✕';x.setAttribute('role','button');x.setAttribute('aria-label',t('Xóa trang'));x.onclick=ev=>{ev.stopPropagation();deletePage(i);};b.appendChild(x);}
      b.onclick=()=>{if(S.noClick)return;if(i!==S.cur)gotoPage(i);};st.appendChild(b);
    });
    const a=document.createElement('button');a.type='button';a.className='scAdd';a.textContent='＋';a.setAttribute('aria-label',t('Thêm trang'));
    a.onclick=()=>{S.over=true;busyMsg('');refreshChrome();};st.appendChild(a);
    const cur=st.querySelector('.scThumb.on');if(cur&&cur.scrollIntoView){try{cur.scrollIntoView({block:'nearest',inline:'nearest'});}catch(_){}}
  }
  function syncControls(){
    const p=page();if(!p)return;const a=p.adj;
    document.querySelectorAll('#scMode button').forEach(b=>b.classList.toggle('on',b.dataset.m===a.mode));
    $s('scBri').value=a.b;$s('scBriV').textContent=a.b;$s('scCon').value=a.c;$s('scConV').textContent=a.c;$s('scRnd').value=a.round;$s('scRndV').textContent=a.round;
    $s('scNoteDel').disabled=S.noteSel<0;
    $s('scFlat').value=a.flat||0;$s('scFlatV').textContent=a.flat||0;$s('scZoom').classList.toggle('on',!!S.zoom.on);
    /* v3.25: "Độ đậm chữ" cho Tự động/Xám/Đen trắng của trang mới; "Làm sạch nền" chỉ còn ý nghĩa với Ảnh gốc và trang cũ */
    const v2=a.v>=2&&a.mode!=='color'&&a.mode!=='doc';
    $s('scKRow').hidden=!v2;$s('scKHint').hidden=!v2;$s('scK').value=a.k||0;$s('scKV').textContent=a.k||0;$s('scFlatRow').hidden=v2;
    $s('scRetake').hidden=!(p.blur||p.low||p.glare);$s('scDw').classList.toggle('on',!!p.adj.dw);$s('scDw').setAttribute('aria-pressed',p.adj.dw?'true':'false');
  }

  /* ---------- chuyển trang / chuyển tab ---------- */
  async function gotoPage(i,fresh){
    if(i<0||i>=S.pages.length)return;
    S.cur=i;S.noteSel=-1;S.drag=null;S.prevOk=false;S.vKey='';
    const p=S.pages[i];freeCanvas(S.src);S.src=null;zoomOff();
    refreshChrome();
    let loaded=null;
    try{loaded=await blobToCanvas(p.blob,MAX_SRC);}catch(e){stageMsg(String(e&&e.message||e),true);return;}
    if(S.cur!==i||!isOpen()){freeCanvas(loaded);return;}   /* trang đã đổi trong lúc giải mã: không để canvas cũ lọt vào S.src */
    S.src=loaded;
    if(!p.auto)stageMsg(t('Chưa bắt được mép giấy — hãy kéo 4 chấm về đúng 4 góc.'),true);
    else if(p.blur)stageMsg(t('Ảnh có vẻ bị mờ — nên chụp lại trang này (giữ chắc tay, chạm màn hình để lấy nét).'),true);
    else if(p.glare)stageMsg(t('Trang này có vùng lóa sáng — nên chụp lại (nghiêng máy, tắt đèn flash).'),true);
    else if(p.low)stageMsg(fmt('Ảnh trang này độ phân giải thấp ({w}px) — đưa máy lại gần hoặc dùng Camera của máy.',{w:p.low}),true);
    else if(fresh)stageMsg(t('Đã tự bắt 4 góc tờ giấy — kéo các chấm nếu chưa đúng.'));
    else stageMsg('');
    if(S.tab!=='crop')await ensurePrev();
    refreshChrome();
  }
  async function setTab(tab){
    if(S.tab===tab)return;S.tab=tab;S.noteSel=-1;if(tab!=='adj')zoomOff();
    if(tab!=='crop'){const ok=await ensurePrev();if(!ok){S.tab='crop';}else stageMsg('');}
    refreshChrome();
  }
  async function ensurePrev(){
    const p=page();if(!p||!S.src)return false;if(S.prevOk)return true;
    if(!validQuad(p.quad,S.src.width,S.src.height)){stageMsg(t('Khung bị chéo hoặc quá nhỏ — hãy kéo các góc lại cho đúng.'),true);return false;}
    stageMsg(t('Đang nắn phẳng trang…'));await yieldUi();
    const fresh=ensureGeo(p,S.src);
    let pv;try{pv=await warpAsync(S.src,p.quad,MAX_PREV,{grid:geoGrid(p)});}catch(e){stageMsg(String(e&&e.message||e),true);return false;}
    if(page()!==p||!S.src){freeCanvas(pv);return false;}
    S.prev=pv;S.prevId++;S.small=scaleTo(S.prev,200);S.prevOk=true;S.vKey='';stageMsg('');
    if(fresh){const m=t('Đã tự duỗi giấy cong / chỉnh nghiêng. Tắt ở thẻ Cắt khung nếu thấy sai.');setTimeout(()=>{stageMsg(m);setTimeout(()=>{const e=$s('scMsg');if(e&&e.textContent===m)stageMsg('');},3500);},0);}
    return true;
  }
  function deletePage(i){
    S.pages.splice(i,1);bump();
    if(!S.pages.length){S.cur=-1;freeCanvas(S.src);S.src=null;S.prevOk=false;S.over=false;refreshChrome();return;}
    gotoPage(Math.min(i,S.pages.length-1));
  }
  function updateThumbSoon(){
    clearTimeout(S.thumbTimer);
    S.thumbTimer=setTimeout(()=>{
      const p=page();if(!p)return;
      try{
        if(S.small&&S.prevOk)p.thumb=pageThumbFrom(p,S.small);
        else if(S.src){const base=warpSmall(S.src,p.quad,200,geoGrid(p));p.thumb=pageThumbFrom(p,base);freeCanvas(base);}
        const im=document.querySelector('#scStrip .scThumb.on img');if(im)im.src=p.thumb;
      }catch(_){}
    },220);
  }
  function touchPage(){bump();S.vKey='';updateThumbSoon();draw();}

  /* ================= VẼ KHUNG XEM ================= */
  const dprOf=()=>Math.min(2.5,window.devicePixelRatio||1);
  function fitCanvas(){
    const st=$s('scStage'),cv=$s('scCv');if(!st||!cv||!st.clientWidth)return;
    const d=dprOf(),w=st.clientWidth,h=st.clientHeight;
    if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d);}
  }
  function layout(iw,ih,pad){
    const st=$s('scStage'),cw=st.clientWidth,ch=st.clientHeight,sc=Math.max(0.01,Math.min((cw-2*pad)/iw,(ch-2*pad)/ih));
    return {sc,ox:(cw-iw*sc)/2,oy:(ch-ih*sc)/2,cw,ch,iw,ih};
  }
  /* ảnh đã xoay + chỉnh sáng/màu (lưu đệm theo khoá) rồi mới vẽ ghi chú + bo cạnh lên bản sao */
  function composeView(){
    const p=page();if(!p||!S.prev)return null;
    const key=[p.id,S.prevId,p.adj.rot,p.adj.mode,p.adj.b,p.adj.c,p.adj.flat,p.adj.k,p.adj.v].join('|');
    if(S.vKey!==key||!S.vAdj){
      let c=rotCanvas(S.prev,p.adj.rot);
      if(isV2(p.adj)){const pk=p.id+'|'+S.prevId+'|'+p.adj.rot;
        if(S.vPrepKey!==pk){const im=c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,c.width,c.height);S.vPrep=window.EasyScanEnh.prepare(im.data,c.width,c.height);S.vPrepKey=pk;}
        c=applyAdjustV2(c,p.adj,S.vPrep);}
      else c=applyAdjust(c,p.adj);
      freeCanvas(S.vAdj);S.vAdj=c;S.vKey=key;
    }
    const c=cloneCanvas(S.vAdj);drawNotes(c,p.notes);return frameRound(c,p.adj.round);
  }
  function draw(){
    const cv=$s('scCv');if(!cv||!isOpen())return;fitCanvas();
    const x=cv.getContext('2d'),d=dprOf();x.setTransform(d,0,0,d,0,0);
    const st=$s('scStage'),cw=st.clientWidth,ch=st.clientHeight;x.clearRect(0,0,cw,ch);
    const p=page();if(!p){S.L=null;return;}
    x.imageSmoothingQuality='high';
    if(S.zoom.on&&S.tab==='adj'){drawZoom(x,p,cw,ch);S.L=null;return;}
    if(S.tab==='crop'){
      if(!S.src)return;
      const L=layout(S.src.width,S.src.height,24);S.L=L;
      x.drawImage(S.src,L.ox,L.oy,L.iw*L.sc,L.ih*L.sc);
      const q=p.quad.map(pt=>[L.ox+pt[0]*L.sc,L.oy+pt[1]*L.sc]);
      x.save();x.beginPath();x.rect(L.ox,L.oy,L.iw*L.sc,L.ih*L.sc);x.moveTo(q[0][0],q[0][1]);for(let i=1;i<4;i++)x.lineTo(q[i][0],q[i][1]);x.closePath();x.fillStyle='rgba(8,15,25,.52)';x.fill('evenodd');x.restore();
      const ok=isConvex(p.quad);
      x.beginPath();x.moveTo(q[0][0],q[0][1]);for(let i=1;i<4;i++)x.lineTo(q[i][0],q[i][1]);x.closePath();x.lineWidth=2.5;x.strokeStyle=ok?'#22c55e':'#ef4444';x.stroke();
      for(let i=0;i<4;i++){x.beginPath();x.arc(q[i][0],q[i][1],13,0,Math.PI*2);x.fillStyle='rgba(255,255,255,.92)';x.fill();x.lineWidth=3;x.strokeStyle=ok?'#16a34a':'#dc2626';x.stroke();
        x.beginPath();x.arc(q[i][0],q[i][1],3,0,Math.PI*2);x.fillStyle=ok?'#16a34a':'#dc2626';x.fill();}
      if(S.drag&&S.drag.i!==undefined)drawLoupe(x,L,p.quad[S.drag.i],q[S.drag.i],cw);
    }else{
      const v=composeView();if(!v){S.L=null;return;}
      const L=layout(v.width,v.height,12);S.L=L;
      x.save();x.shadowColor='rgba(0,0,0,.45)';x.shadowBlur=14;x.drawImage(v,L.ox,L.oy,L.iw*L.sc,L.ih*L.sc);x.restore();
      if(S.tab==='note'&&S.noteSel>=0&&p.notes[S.noteSel]){const bb=noteBox(p.notes[S.noteSel],v.width,v.height);
        const bx=L.ox+bb.x*L.sc,by=L.oy+bb.y*L.sc;x.setLineDash([5,4]);x.lineWidth=1.8;x.strokeStyle='#2563eb';x.strokeRect(bx,by,bb.w*L.sc,bb.h*L.sc);x.setLineDash([]);}
      freeCanvas(v);
    }
  }
  /* Xem 100%: ảnh đúng độ phân giải xuất PDF, 1 điểm ảnh = 1 điểm ảnh màn hình, kéo để di chuyển */
  function zoomOff(){const z=S.zoom;z.on=false;clearTimeout(z.t);freeCanvas(z.cv);z.cv=null;z.key='';z.busy=false;}
  async function zoomBuild(){
    const z=S.zoom,p=page();if(!z.on||!p||!S.src||z.busy)return;
    const key=S.rev+'|'+p.id+'|'+S.opt.qual;if(z.key===key&&z.cv)return;
    z.busy=true;stageMsg(t('Đang tạo ảnh 100%…'));await yieldUi();
    let fin=null;
    try{fin=await renderFinal(p,QUAL[S.opt.qual]||QUAL.m,S.src);}
    catch(e){z.busy=false;stageMsg(String(e&&e.message||e),true);return;}
    z.busy=false;
    if(!z.on||page()!==p){freeCanvas(fin);return;}
    freeCanvas(z.cv);z.cv=fin;z.key=key;if(!z.cx&&!z.cy){z.cx=fin.width/2;z.cy=fin.height/2;}
    stageMsg(t('Xem 100%: kéo để di chuyển.'));draw();
  }
  function drawZoom(x,p,cw,ch){
    const z=S.zoom,key=S.rev+'|'+p.id+'|'+S.opt.qual;
    if(z.key!==key&&!z.busy){clearTimeout(z.t);z.t=setTimeout(zoomBuild,300);}
    if(!z.cv)return;
    const d=dprOf(),vw=Math.min(z.cv.width,cw*d),vh=Math.min(z.cv.height,ch*d);
    z.cx=Math.min(z.cv.width-vw/2,Math.max(vw/2,z.cx));z.cy=Math.min(z.cv.height-vh/2,Math.max(vh/2,z.cy));
    x.fillStyle='#fff';x.fillRect(0,0,cw,ch);
    x.drawImage(z.cv,z.cx-vw/2,z.cy-vh/2,vw,vh,(cw-vw/d)/2,(ch-vh/d)/2,vw/d,vh/d);
  }
  function drawLoupe(x,L,srcPt,cssPt,cw){
    const R=52,z=3,half=R/(L.sc*z),lx=cssPt[0]<cw/2?cw-R-10:R+10,ly=R+10;
    x.save();x.beginPath();x.arc(lx,ly,R,0,Math.PI*2);x.clip();x.fillStyle='#fff';x.fillRect(lx-R,ly-R,2*R,2*R);
    x.drawImage(S.src,srcPt[0]-half,srcPt[1]-half,2*half,2*half,lx-R,ly-R,2*R,2*R);
    x.restore();
    x.beginPath();x.arc(lx,ly,R,0,Math.PI*2);x.lineWidth=3;x.strokeStyle='#fff';x.stroke();
    x.beginPath();x.arc(lx,ly,R+1.5,0,Math.PI*2);x.lineWidth=1;x.strokeStyle='rgba(0,0,0,.45)';x.stroke();
    x.beginPath();x.moveTo(lx-10,ly);x.lineTo(lx+10,ly);x.moveTo(lx,ly-10);x.lineTo(lx,ly+10);x.lineWidth=1.5;x.strokeStyle='#ef4444';x.stroke();
  }
  /* khung bao của ghi chú trong toạ độ ảnh xem (có tính đến lề của bo cạnh) */
  let mctx=null;
  function noteBox(n,vw,vh){
    const p=page(),fr=p&&p.adj.round?FRAME_M:0,cw=vw*(1-2*fr),chh=vh*(1-2*fr),ox=vw*fr,oy=vh*fr;
    if(!mctx)mctx=mkCanvas(2,2).getContext('2d');
    mctx.font=noteFont(n,cw);const tw=mctx.measureText(n.t).width,fs=Math.max(8,Math.round(n.s*cw)),pad=fs*0.3;
    return {x:ox+n.x*cw-tw/2-pad,y:oy+n.y*chh-fs*0.65,w:tw+2*pad,h:fs*1.3};
  }

  /* ================= CỬ CHỈ ================= */
  function ptrPos(e){const r=$s('scCv').getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];}
  function onDown(e){
    const p=page();
    if(p&&S.zoom.on&&S.tab==='adj'){e.preventDefault();try{$s('scCv').setPointerCapture(e.pointerId);}catch(_){}S.drag={z:1,x:e.clientX,y:e.clientY,cx:S.zoom.cx,cy:S.zoom.cy};return;}
    if(!p||!S.L)return;e.preventDefault();const [mx,my]=ptrPos(e),L=S.L;
    try{$s('scCv').setPointerCapture(e.pointerId);}catch(_){}
    if(S.tab==='crop'){
      let bi=-1,bd=40;
      p.quad.forEach((pt,i)=>{const dd=Math.hypot(L.ox+pt[0]*L.sc-mx,L.oy+pt[1]*L.sc-my);if(dd<bd){bd=dd;bi=i;}});
      if(bi>=0){S.drag={i:bi};draw();}
    }else if(S.tab==='note'){
      let hit=-1;
      for(let i=p.notes.length-1;i>=0;i--){
        const bb=noteBox(p.notes[i],L.iw,L.ih);
        if(mx>=L.ox+bb.x*L.sc-8&&mx<=L.ox+(bb.x+bb.w)*L.sc+8&&my>=L.oy+bb.y*L.sc-8&&my<=L.oy+(bb.y+bb.h)*L.sc+8){hit=i;break;}
      }
      S.noteSel=hit;if(hit>=0)S.drag={n:hit};$s('scNoteDel').disabled=hit<0;draw();
    }
  }
  function onMove(e){
    const p=page();
    if(p&&S.drag&&S.drag.z){e.preventDefault();const dd=dprOf();S.zoom.cx=S.drag.cx-(e.clientX-S.drag.x)*dd;S.zoom.cy=S.drag.cy-(e.clientY-S.drag.y)*dd;draw();return;}
    if(!p||!S.drag||!S.L)return;e.preventDefault();const [mx,my]=ptrPos(e),L=S.L;
    if(S.drag.i!==undefined&&S.src){
      p.quad[S.drag.i]=[Math.min(L.iw,Math.max(0,(mx-L.ox)/L.sc)),Math.min(L.ih,Math.max(0,(my-L.oy)/L.sc))];
      draw();
    }else if(S.drag.n!==undefined){
      const n=p.notes[S.drag.n],fr=p.adj.round?FRAME_M:0,u=(mx-L.ox)/(L.iw*L.sc),v=(my-L.oy)/(L.ih*L.sc),cw=L.iw*(1-2*fr);
      if(!mctx)mctx=mkCanvas(2,2).getContext('2d');mctx.font=noteFont(n,cw);
      const hw=Math.min(0.5,(mctx.measureText(n.t).width/2+n.s*cw*0.3)/cw);   /* nửa bề rộng ghi chú (chuẩn hoá) → không kéo ra ngoài trang */
      n.x=Math.min(1-hw,Math.max(hw,(u-fr)/(1-2*fr)));n.y=Math.min(1,Math.max(0,(v-fr)/(1-2*fr)));draw();
    }
  }
  function onUp(e){
    const p=page();const d=S.drag;S.drag=null;if(!p||!d||d.z)return;
    if(d.i!==undefined){
      {const o=orderQuad(p.quad);if(isConvex(o))p.quad=o;}   /* v3.02: kéo chéo góc → tự sắp lại, không bao giờ lật gương */
      S.prevOk=false;p.auto=true;bump();stageMsg(isConvex(p.quad)?'':t('Khung bị chéo hoặc quá nhỏ — hãy kéo các góc lại cho đúng.'),!isConvex(p.quad));
      if(isConvex(p.quad)&&S.src){try{const base=warpSmall(S.src,p.quad,200);p.thumb=pageThumbFrom(p,base);freeCanvas(base);const im=document.querySelector('#scStrip .scThumb.on img');if(im)im.src=p.thumb;}catch(_){}}
      draw();
    }else{bump();updateThumbSoon();draw();}
  }

  /* ================= GẮN SỰ KIỆN ================= */
  function wire(){
    const cv=$s('scCv');
    cv.addEventListener('pointerdown',onDown);cv.addEventListener('pointermove',onMove);
    cv.addEventListener('pointerup',onUp);cv.addEventListener('pointercancel',onUp);
    if(window.ResizeObserver){try{new ResizeObserver(()=>{fitCanvas();draw();}).observe($s('scStage'));}catch(_){}}
    window.addEventListener('resize',()=>{if(isOpen()){fitCanvas();draw();}});
    $s('scBack').onclick=()=>{if(!stepBack())close();};
    $s('scHome').onclick=()=>{goHome();};
    $s('scChooseCancel').onclick=()=>{S.over=false;refreshChrome();};
    $s('scanPanel').addEventListener('mousedown',e=>{if(e.target===$s('scanPanel'))close();});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&isOpen()&&!camIsOpen()){if(!stepBack())close();}});
    $s('scPickCam').onclick=()=>camStart();
    $s('scPickFile').onclick=()=>{$s('scFile').click();};
    $s('scFile').onchange=async()=>{const fs=[...$s('scFile').files];$s('scFile').value='';if(fs.length)await addFiles(fs);};
    /* v3.25: Camera của máy. Lần đầu Android có thể hỏi quyền camera và trả "không có ảnh" → sự kiện cancel → nhắc bấm lại */
    $s('scPickNative').onclick=()=>{busyMsg('');$s('scFileCam').click();};
    $s('scFileCam').onchange=async()=>{const fs=[...$s('scFileCam').files];$s('scFileCam').value='';if(fs.length)await addFiles(fs,{how:'native'});};
    $s('scFileCam').addEventListener('cancel',()=>{if(window.AndroidSaver)busyMsg(t('Nếu vừa cho phép camera, hãy bấm lại "Camera của máy".'));});
    $s('scRetake').onclick=()=>{const p=page();if(!p)return;S.retakeId=p.id;camStart();};
    $s('scDw').onclick=()=>{const p=page();if(!p)return;p.adj.dw=p.adj.dw?0:1;S.prevOk=false;syncControls();touchPage();};
    document.querySelectorAll('#scanPanel .scTabs button').forEach(b=>b.onclick=()=>setTab(b.dataset.tab));
    $s('scAuto').onclick=()=>{
      const p=page();if(!p||!S.src)return;const q=detectQuad(S.src);
      if(q){p.quad=q;p.auto=true;stageMsg(t('Đã tự bắt 4 góc tờ giấy — kéo các chấm nếu chưa đúng.'));}
      else{p.quad=defaultQuad(S.src.width,S.src.height);p.auto=false;stageMsg(t('Chưa bắt được mép giấy — hãy kéo 4 chấm về đúng 4 góc.'),true);}
      S.prevOk=false;touchPage();
    };
    $s('scResetQ').onclick=()=>{const p=page();if(!p||!S.src)return;p.quad=defaultQuad(S.src.width,S.src.height,0.0);S.prevOk=false;stageMsg('');touchPage();};
    document.querySelectorAll('#scMode button').forEach(b=>b.onclick=()=>{const p=page();if(!p)return;p.adj.mode=b.dataset.m;if(b.dataset.m!=='color')p.adj.v=2;syncControls();touchPage();});   /* v3.25: chọn lại chế độ → trang cũ cũng chuyển sang cách xử lý mới */
    $s('scK').oninput=()=>{const p=page();if(!p)return;p.adj.k=+$s('scK').value;$s('scKV').textContent=$s('scK').value;touchPage();};
    $s('scK').addEventListener('dblclick',()=>{const p=page();if(!p)return;p.adj.k=0;syncControls();touchPage();});
    $s('scKV').onclick=()=>{const p=page();if(!p)return;p.adj.k=0;syncControls();touchPage();};
    const sl=(id,vid,key)=>{$s(id).oninput=()=>{const p=page();if(!p)return;p.adj[key]=+$s(id).value;$s(vid).textContent=$s(id).value;touchPage();};};
    sl('scBri','scBriV','b');sl('scCon','scConV','c');sl('scFlat','scFlatV','flat');sl('scRnd','scRndV','round');
    $s('scRot').onclick=()=>{const p=page();if(!p)return;p.adj.rot=(p.adj.rot+1)%4;touchPage();};
    $s('scRotL').onclick=()=>{const p=page();if(!p)return;p.adj.rot=(p.adj.rot+3)%4;touchPage();};
    $s('scAdjReset').onclick=()=>{const p=page();if(!p)return;const r=p.adj.rot;p.adj=newAdj();p.adj.rot=r;syncControls();touchPage();};
    $s('scNoteSz').oninput=()=>{$s('scNoteSzV').textContent=$s('scNoteSz').value;const p=page();if(p&&S.noteSel>=0&&p.notes[S.noteSel]){p.notes[S.noteSel].s=+$s('scNoteSz').value/100;touchPage();}};
    $s('scNoteCol').oninput=()=>{const p=page();if(p&&S.noteSel>=0&&p.notes[S.noteSel]){p.notes[S.noteSel].c=$s('scNoteCol').value;touchPage();}};
    $s('scNoteAdd').onclick=()=>{
      const p=page();if(!p)return;const txt=$s('scNoteTxt').value.trim();if(!txt){$s('scNoteTxt').focus();return;}
      p.notes.push({t:txt,x:0.5,y:0.12+0.08*(p.notes.length%6),s:(+$s('scNoteSz').value)/100,c:$s('scNoteCol').value});
      S.noteSel=p.notes.length-1;$s('scNoteDel').disabled=false;$s('scNoteTxt').value='';touchPage();
    };
    $s('scNoteDel').onclick=()=>{const p=page();if(!p||S.noteSel<0)return;p.notes.splice(S.noteSel,1);S.noteSel=-1;$s('scNoteDel').disabled=true;touchPage();};
    $s('scApplyAll').onclick=()=>{
      const p=page();if(!p||S.pages.length<2)return;const a=p.adj;
      S.pages.forEach(q=>{if(q!==p){q.adj.mode=a.mode;q.adj.b=a.b;q.adj.c=a.c;q.adj.flat=a.flat;q.adj.round=a.round;q.adj.k=a.k||0;q.adj.v=a.v||1;}});
      bump();const m=fmt('Đã áp dụng chỉnh sửa cho {n} trang.',{n:S.pages.length});stageMsg(m);setTimeout(()=>{const e=$s('scMsg');if(e&&e.textContent===m)stageMsg('');},2600);refreshOtherThumbs();
    };
    $s('scZoom').onclick=()=>{
      if(S.zoom.on){zoomOff();stageMsg('');syncControls();draw();return;}
      S.zoom.on=true;S.zoom.cx=S.zoom.cy=0;syncControls();ensurePrev().then(()=>zoomBuild());
    };
    $s('scDraftYes').onclick=()=>{restoreDraft();};
    $s('scDraftNo').onclick=async()=>{S.draft=null;$s('scDraft').hidden=true;await clearDraft();};
    /* kéo thả đổi thứ tự trang: giữ ngón ~0,3 giây trên ảnh nhỏ rồi kéo ngang */
    const st=$s('scStrip');
    st.addEventListener('pointerdown',e=>{
      const b=e.target.closest&&e.target.closest('.scThumb');if(!b||S.pages.length<2)return;const i=+b.dataset.i;
      const d={i,to:i,x:e.clientX,y:e.clientY,on:false,pid:e.pointerId,timer:0};S.sd=d;
      d.timer=setTimeout(()=>{if(S.sd!==d)return;d.on=true;try{st.setPointerCapture(d.pid);}catch(_){}b.classList.add('drag');},320);
    });
    st.addEventListener('pointermove',e=>{
      const d=S.sd;if(!d)return;
      if(!d.on){if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>10){clearTimeout(d.timer);S.sd=null;}return;}
      e.preventDefault();
      const bs=[...st.querySelectorAll('.scThumb')];let to=d.i,bd=1e9;
      bs.forEach((b,j)=>{const r=b.getBoundingClientRect(),dd=Math.abs(e.clientX-(r.left+r.width/2));if(dd<bd){bd=dd;to=j;}});
      if(to!==d.to||true){bs.forEach(b=>b.classList.remove('dropL','dropR'));d.to=to;if(to!==d.i)bs[to].classList.add(to<d.i?'dropL':'dropR');}
      const sr=st.getBoundingClientRect();if(e.clientX<sr.left+30)st.scrollLeft-=14;else if(e.clientX>sr.right-30)st.scrollLeft+=14;
    });
    const endDrag=()=>{
      const d=S.sd;S.sd=null;if(!d)return;clearTimeout(d.timer);
      st.querySelectorAll('.scThumb').forEach(b=>b.classList.remove('drag','dropL','dropR'));
      if(d.on){S.noClick=true;setTimeout(()=>{S.noClick=false;},150);if(d.to!==d.i)movePage(d.i,d.to);}
    };
    st.addEventListener('pointerup',endDrag);st.addEventListener('pointercancel',endDrag);
    st.addEventListener('touchmove',e=>{if(S.sd&&S.sd.on)e.preventDefault();},{passive:false});
    $s('scSize').querySelectorAll('button').forEach(b=>b.onclick=()=>{S.opt.size=b.dataset.v;syncSheet();});
    $s('scQual').querySelectorAll('button').forEach(b=>b.onclick=()=>{S.opt.qual=b.dataset.v;syncSheet();});
    $s('scName').addEventListener('input',()=>{S.nameTouched=true;$s('scNameHint').textContent='';});
    $s('scExport').onclick=()=>{if(!S.pages.length||S.busy)return;if(!confirm(fmt('Xuất {n} trang thành tệp PDF?',{n:S.pages.length})))return;openSheet();};   /* v3.25: hỏi trước */
    $s('scSaveImg').onclick=()=>{saveImages();};
    $s('scSheetClose').onclick=()=>{$s('scSheetBack').hidden=true;};
    $s('scSheetBack').addEventListener('mousedown',e=>{if(e.target===$s('scSheetBack'))$s('scSheetBack').hidden=true;});
    $s('scSave').onclick=async()=>{const r=await ensurePdf();if(r){try{download(r.bytes,pdfName(),'application/pdf');}catch(e){sheetMsg(String(e&&e.message||e),true);}}};
    $s('scShare').onclick=async()=>{
      const r=await ensurePdf();if(!r)return;
      if(r.bytes.length>SHARE_MAX){sheetMsg(fmt('PDF nặng {s} — chia sẻ trực tiếp dễ lỗi bộ nhớ. Hãy bấm Lưu vào máy rồi chia sẻ từ trình quản lý tệp.',{s:humanSize(r.bytes.length)}),true);return;}
      shareBytes(r.bytes,pdfName(),'application/pdf');
    };
    $s('scView').onclick=async()=>{const r=await ensurePdf();if(!r)return;const f=new File([r.bytes],pdfName(),{type:'application/pdf'});close(true);try{await openAny(f);}catch(e){console.error(e);}};
  }

  /* ================= XUẤT PDF ================= */
  const stamp=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return d.getFullYear()+p(d.getMonth()+1)+p(d.getDate())+'-'+p(d.getHours())+p(d.getMinutes());};
  const humanSize=b=>b>=1048576?(b/1048576).toFixed(1)+' MB':Math.max(1,Math.round(b/1024))+' KB';
  function sheetMsg(m,err){const e=$s('scSheetMsg');e.textContent=m||'';e.classList.toggle('err',!!err);}
  async function shareBytes(bytes,name,mime){
    const saver=window.AndroidSaver;
    if(saver&&typeof saver.shareBase64==='function'){saver.shareBase64('data:'+mime+';base64,'+easyU8ToBase64(bytes),name,mime);return;}
    try{const file=new File([bytes],name,{type:mime});if(navigator.share&&(!navigator.canShare||navigator.canShare({files:[file]}))){await navigator.share({files:[file],title:name});return;}}
    catch(e){if(e&&e.name==='AbortError')return;}
    download(bytes,name,mime);
  }
  /* v3.02: khổ giấy + chất lượng. long = cạnh dài (px) của ảnh trang; nguồn ảnh bị giới hạn 3000px nên "Cao" ≈ 250 dpi trên A4. */
  const SIZES={auto:null,a4:[595.28,841.89],a3:[841.89,1190.55],letter:[612,792]};
  /* v3.25: Chuẩn 2480px (≈210 dpi A4), Cao 3508px (300 dpi A4). warpGeom không bao giờ phóng to: trang chỉ đạt số này khi ảnh chụp đủ chi tiết. */
  const QUAL={s:{long:1754,q:0.8},m:{long:2480,q:0.88},h:{long:3508,q:0.9,up:2}};   /* Cao: luôn 3508px — ảnh thiếu chi tiết thì phóng bậc ba (≤×2) */
  function pageDims(size,fw,fh){
    const land=fw>fh,b=SIZES[size];
    if(!b){const pw=land?841.89:595.28;return [pw,pw*fh/fw];}
    return land?[b[1],b[0]]:[b[0],b[1]];
  }
  /* trang đen–trắng thuần (không ghi chú, không bo cạnh) → ảnh 1 bit/điểm, rất nhẹ và nét; còn lại PNG (đen–trắng) hoặc JPEG */
  async function embedFinal(pdf,pg,fin,p,Q,x,y,w,h){
    if(p.adj.mode==='bw'&&!p.notes.length&&!p.adj.round){
      try{
        const W=fin.width,H=fin.height,d=fin.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H).data,rb=(W+7)>>3,buf=new Uint8Array(rb*H);
        for(let yy=0;yy<H;yy++){const o=yy*rb,r=yy*W*4;for(let xx=0;xx<W;xx++){if(d[r+xx*4]>127)buf[o+(xx>>3)]|=128>>(xx&7);}}
        const ref=pdf.context.register(pdf.context.flateStream(buf,{Type:'XObject',Subtype:'Image',Width:W,Height:H,ColorSpace:'DeviceGray',BitsPerComponent:1}));
        const key='Scan'+Math.random().toString(36).slice(2,9);
        pg.node.setXObject(PDFLib.PDFName.of(key),ref);
        pg.pushOperators(PDFLib.pushGraphicsState(),PDFLib.concatTransformationMatrix(w,0,0,h,x,y),PDFLib.drawObject(key),PDFLib.popGraphicsState());
        return;
      }catch(e){console.warn('scan: ảnh 1 bit lỗi, dùng PNG',e);}
    }
    if(p.adj.mode==='bw'){
      const pb=await toBlob(fin,'image/png'),img=await pdf.embedPng(new Uint8Array(await pb.arrayBuffer()));
      pg.drawImage(img,{x,y,width:w,height:h});return;
    }
    if(isV2(p.adj)&&(p.adj.mode==='auto'||p.adj.mode==='gray')){   /* v3.25: MRC */
      try{
        const W=fin.width,H=fin.height,d=fin.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H).data;
        const m=window.EasyScanEnh.mrcSplit(d,W,H,{scale:Math.min(2,6000/Math.max(W,H))});
        if(m.ink>0.002){
          let bgc=mkCanvas(W,H);bgc.getContext('2d').putImageData(new ImageData(m.bg,W,H),0,0);const sm=scaleTo(bgc,2000);if(sm!==bgc)freeCanvas(bgc);bgc=sm;
          const jb=await toBlob(bgc,'image/jpeg',0.82),img=await pdf.embedJpg(new Uint8Array(await jb.arrayBuffer()));freeCanvas(bgc);
          pg.drawImage(img,{x,y,width:w,height:h});
          const ref=pdf.context.register(pdf.context.flateStream(m.bits,{Type:'XObject',Subtype:'Image',Width:m.mw,Height:m.mh,ImageMask:true,BitsPerComponent:1}));
          const key='ScanT'+Math.random().toString(36).slice(2,9);pg.node.setXObject(PDFLib.PDFName.of(key),ref);
          pg.pushOperators(PDFLib.pushGraphicsState(),PDFLib.setFillingRgbColor(0,0,0),PDFLib.concatTransformationMatrix(w,0,0,h,x,y),PDFLib.drawObject(key),PDFLib.popGraphicsState());
          return;
        }
      }catch(e){console.warn('scan: MRC lỗi, dùng JPEG',e);}
    }
    const jb=await toBlob(fin,'image/jpeg',Q.q),img=await pdf.embedJpg(new Uint8Array(await jb.arrayBuffer()));
    pg.drawImage(img,{x,y,width:w,height:h});
  }
  /* ảnh cuối cùng của một trang (nắn phẳng ở độ phân giải xuất + chỉnh + ghi chú + bo cạnh) */
  async function renderFinal(p,Q,srcIn){
    const src=srcIn||await blobToCanvas(p.blob,MAX_SRC);let flat;
    try{const ok=validQuad(p.quad,src.width,src.height);if(ok)ensureGeo(p,src);
      flat=await warpAsync(src,ok?p.quad:defaultQuad(src.width,src.height),Q.long,{up:Q.up,grid:ok?geoGrid(p):null});}
    finally{if(!srcIn)freeCanvas(src);}
    const fin=await composeAsync(flat,p);if(fin!==flat)freeCanvas(flat);return fin;
  }
  async function buildPdf(onProgress,opt){
    opt=opt||S.opt;const Q=QUAL[opt.qual]||QUAL.m;
    const pdf=await PDFLib.PDFDocument.create();
    for(let i=0;i<S.pages.length;i++){
      const p=S.pages[i];if(onProgress)onProgress(i+1,S.pages.length);await yieldUi();
      const fin=await renderFinal(p,Q);
      const dm=pageDims(opt.size,fin.width,fin.height),pw=dm[0],ph=dm[1],pg=pdf.addPage([pw,ph]);
      const sc=Math.min(pw/fin.width,ph/fin.height),dw=fin.width*sc,dh=fin.height*sc;
      await embedFinal(pdf,pg,fin,p,Q,(pw-dw)/2,(ph-dh)/2,dw,dh);
      freeCanvas(fin);
    }
    pdf.setTitle('Scan');pdf.setProducer('EasyPDF');
    return await pdf.save();
  }
  /* tên tệp: bỏ ký tự cấm, URL → đoạn cuối của đường dẫn */
  function cleanName(s){
    if(!s)return '';let n=String(s).split(/[\r\n]/)[0].trim();
    if(/^https?:\/\//i.test(n))n=n.replace(/[?#].*$/,'').split('/').filter(Boolean).pop()||'';
    n=n.replace(/[\\\/:*?"<>|\u0000-\u001f]/g,'_').replace(/\s+/g,'_').replace(/^[_.]+|[_.]+$/g,'');
    return n.slice(0,48);
  }
  const pdfName=()=>(cleanName($s('scName').value)||('Scan_'+stamp())).replace(/\.pdf$/i,'')+'.pdf';
  function syncSheet(){
    $s('scSize').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.v===S.opt.size));
    $s('scQual').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.v===S.opt.qual));
  }
  /* gợi ý tên tệp từ mã QR (tem cấu kiện, phiếu) trên 3 trang đầu: đọc trên ảnh đã nắn phẳng, chạy nền, không chặn việc xuất */
  /* v3.25: Lưu ảnh — mỗi trang một tệp (JPEG; trang Đen trắng không ghi chú/bo cạnh → PNG), tên <tên>_01.jpg …, lưu cùng chỗ với PDF
     (Android: Download/EasyPDF, ảnh hiện cả trong Thư viện). Không tạo PDF. */
  async function qrName(maxPages,budget){
    const Qr=window.easyQr;if(!Qr||!Qr.scanCanvas)return '';
    for(let i=0;i<Math.min(maxPages,S.pages.length);i++){
      const p=S.pages[i];let src=null,flat=null;
      try{src=await blobToCanvas(p.blob,MAX_SRC);flat=await warpAsync(src,validQuad(p.quad,src.width,src.height)?p.quad:defaultQuad(src.width,src.height),1600);
        const r=await Qr.scanCanvas(flat,{scales:[1,0.6],tiles:false,budget:budget||2500}),nm=cleanName(r&&r[0]);if(nm)return nm;}
      catch(_){}finally{freeCanvas(src);freeCanvas(flat);}
    }
    return '';
  }
  async function saveImages(){
    if(S.busy||!S.pages.length)return;
    S.busy=true;$s('scSaveImg').disabled=true;$s('scExport').disabled=true;
    const n=S.pages.length,Q=QUAL[S.opt.qual]||QUAL.m;let done=0;const bad=[];
    try{
      let base=S.nameTouched?cleanName($s('scName').value).replace(/\.pdf$/i,''):'';
      if(!base){stageMsg(fmt('Đang lưu ảnh {a}/{b}…',{a:1,b:n}));base=(await qrName(1,1500))||('Scan_'+stamp());}
      for(let i=0;i<n;i++){
        const p=S.pages[i];stageMsg(fmt('Đang lưu ảnh {a}/{b}…',{a:i+1,b:n}));await yieldUi();
        let fin=null;
        try{
          fin=await renderFinal(p,Q);
          const png=(p.adj.mode==='bw'&&!p.notes.length&&!p.adj.round)||(isV2(p.adj)&&p.adj.mode==='gray'),blob=await toBlob(fin,png?'image/png':'image/jpeg',png?undefined:0.94);
          const name=base+(n>1?'_'+pad2(i+1):'')+(png?'.png':'.jpg'),r=download(new Uint8Array(await blob.arrayBuffer()),name,png?'image/png':'image/jpeg');
          if(r&&(r.confirmed||r.method==='browser-download'))done++;else bad.push(i+1);
        }catch(e){console.error(e);bad.push(i+1);}
        finally{freeCanvas(fin);}
      }
      if(bad.length)stageMsg(fmt('Không lưu được ảnh trang {a}.',{a:bad.join(', ')}),true);
      else stageMsg(window.AndroidSaver?fmt('Đã lưu {n} ảnh vào Download/EasyPDF.',{n:done}):fmt('Đã lưu {n} ảnh.',{n:done}));
    }finally{S.busy=false;refreshChrome();}
    return {done,bad};
  }
  async function suggestName(){
    const Qr=window.easyQr;if(!Qr||!Qr.scanCanvas||S.nameTouched)return;
    const tok=++S.nameTok;
    for(let i=0;i<Math.min(3,S.pages.length);i++){
      if(tok!==S.nameTok||$s('scSheetBack').hidden||S.nameTouched)return;
      const p=S.pages[i];let src=null,flat=null;
      try{
        src=await blobToCanvas(p.blob,MAX_SRC);flat=await warpAsync(src,validQuad(p.quad,src.width,src.height)?p.quad:defaultQuad(src.width,src.height),1600);
        const r=await Qr.scanCanvas(flat,{scales:[1,0.6],tiles:false,budget:2500}),nm=cleanName(r&&r[0]);
        if(nm&&tok===S.nameTok&&!S.nameTouched&&!$s('scSheetBack').hidden){$s('scName').value=nm;$s('scNameHint').textContent=fmt('Tên gợi ý từ mã QR trên trang {n}.',{n:i+1});return;}
      }catch(_){}finally{freeCanvas(src);freeCanvas(flat);}
    }
  }
  function setSheetBusy(b){['scSave','scShare','scView'].forEach(id=>{$s(id).disabled=b;});}
  async function ensurePdf(){
    const key=S.rev+'|'+S.opt.size+'|'+S.opt.qual;
    if(S.pdf&&S.pdf.key===key)return S.pdf;
    if(S.busy)return null;
    S.busy=true;setSheetBusy(true);
    try{
      const bytes=await buildPdf((a,b)=>sheetMsg(fmt('Đang tạo trang {a}/{b}…',{a,b})),S.opt);
      S.pdf={bytes,key};sheetMsg(fmt('Đã tạo PDF: {n} trang, {s}.',{n:S.pages.length,s:humanSize(bytes.length)}));return S.pdf;
    }catch(e){console.error(e);sheetMsg(String(e&&e.message||e),true);return null;}
    finally{S.busy=false;setSheetBusy(false);}
  }
  async function openSheet(){
    if(S.busy||!S.pages.length)return;
    $s('scSheetBack').hidden=false;
    $s('scSheetTitle').textContent=fmt('Xuất PDF · {n} trang',{n:S.pages.length});
    if(!S.nameTouched){$s('scName').value='Scan_'+stamp();$s('scNameHint').textContent='';}
    syncSheet();sheetMsg('');setSheetBusy(false);suggestName();
  }
  function movePage(i,to){
    const cur=page(),pg=S.pages.splice(i,1)[0];S.pages.splice(to,0,pg);
    if(cur)S.cur=S.pages.indexOf(cur);bump();refreshChrome();
  }
  /* làm mới ảnh nhỏ của các trang khác sau khi "Áp dụng cho tất cả" (chạy nền, nhường giao diện giữa từng trang) */
  async function refreshOtherThumbs(){
    const tok=++S.thumbTok;
    for(const p of S.pages.slice()){
      if(tok!==S.thumbTok||!isOpen())return;
      if(p===page()||!p.blob)continue;
      try{const c=await blobToCanvas(p.blob,700),base=warpSmall(c,p.quad,200);freeCanvas(c);p.thumb=pageThumbFrom(p,base);freeCanvas(base);}catch(_){}
      const i=S.pages.indexOf(p),im=document.querySelectorAll('#scStrip .scThumb img')[i];if(im&&p.thumb)im.src=p.thumb;
      await yieldUi();
    }
  }
  /* ================= CAMERA (v3.02: chụp liên tiếp · khung bắt góc trực tiếp · tự chụp tuỳ chọn · chạm để lấy nét) ================= */
  let camStream=null,camLayer=null,camVideo=null,camOv=null,camFocus=null,camStarting=false,camTorchOn=false,camBusy=false,camCount=0,camFirst=-1;
  let camLoopT=0,camSmall=null,camQ=null,camPrevQ=null,camStable=0,camAuto=false,camCool=0,camNeedMove=false,camTapT=0,camHint='';
  const camIsOpen=()=>!!camLayer&&camLayer.classList.contains('open');
  function camMsg(m,err){if(!camLayer)return;const e=camLayer.querySelector('.cmMsg');e.textContent=m||'';e.classList.toggle('err',!!err);}
  function camLabels(){
    if(!camLayer)return;
    const a=$s('scCamAuto');a.textContent=t(camAuto?'Tự chụp: bật':'Tự chụp: tắt');a.classList.toggle('on',camAuto);
    const ct=$s('scCamCount');ct.hidden=!camCount;ct.textContent=fmt('Đã chụp: {n}',{n:camCount});
    const dn=$s('scCamDone');dn.hidden=!camCount;dn.textContent=t('Xong')+' ('+camCount+')';
  }
  function camBuild(){
    if(camLayer)return;
    camLayer=document.createElement('div');camLayer.id='scCam';camLayer.setAttribute('role','dialog');
    camLayer.innerHTML='<video playsinline muted autoplay></video><canvas class="cmOv"></canvas><div class="cmFocus"></div><div class="cmLevel" hidden><i></i></div>'+
      '<div class="cmTop"><span class="cmTopL"><button type="button" class="cmBtn" id="scCamClose" data-vi="Đóng"></button><button type="button" class="cmBtn cmHome" id="scCamHome" aria-label="Home">'+ic('home')+'</button></span><span class="cmCount" id="scCamCount" hidden></span><span class="cmTopR"><button type="button" class="cmBtn" id="scCamAuto"></button><button type="button" class="cmBtn" id="scCamTorch" hidden></button></span></div>'+
      '<div class="cmBottom"><div class="cmMsg" role="status"></div><div class="cmRow"><span class="cmSide"></span><button type="button" class="cmShutter" id="scShutter" aria-label="Capture"></button><span class="cmSide"><button type="button" class="cmBtn cmDone" id="scCamDone" hidden></button></span></div></div>';
    document.body.appendChild(camLayer);try{applyLang();}catch(_){}   /* 3.26: dịch nhãn lớp camera vừa dựng */
    camVideo=camLayer.querySelector('video');camVideo.muted=true;camOv=camLayer.querySelector('.cmOv');camFocus=camLayer.querySelector('.cmFocus');
    $s('scCamClose').onclick=()=>camStop();$s('scCamHome').onclick=()=>{goHome();};$s('scCamHome').title=t('Về màn hình chính');$s('scCamDone').onclick=()=>camStop();$s('scCamTorch').onclick=()=>camTorch();$s('scShutter').onclick=()=>camShoot();
    $s('scCamAuto').onclick=()=>{camAuto=!camAuto;camStable=0;camNeedMove=false;camLabels();};
    camVideo.addEventListener('click',camTap);
  }
  function camStop(){
    clearTimeout(camLoopT);camLoopT=0;camQ=null;camPrevQ=null;camStable=0;camNeedMove=false;
    const st=camStream;camStream=null;if(st){try{st.getTracks().forEach(x=>x.stop());}catch(_){}}
    if(camVideo){try{camVideo.pause();}catch(_){}try{camVideo.srcObject=null;}catch(_){}}
    if(camLayer)camLayer.classList.remove('open');camTorchOn=false;S.retakeId=null;window.removeEventListener('deviceorientation',camOnTilt);camTilt=null;
    const n=camCount,f=camFirst;camCount=0;camFirst=-1;
    if(n>0&&f>=0)setTimeout(()=>{if(isOpen()&&f<S.pages.length){S.over=false;S.tab='crop';gotoPage(f,true);}},0);   /* chụp xong → sang chỉnh trang đầu tiên vừa chụp */
  }
  async function camTorch(){try{const tr=camStream&&camStream.getVideoTracks()[0];if(!tr)return;camTorchOn=!camTorchOn;await tr.applyConstraints({advanced:[{torch:camTorchOn}]});}catch(e){camTorchOn=false;}}
  /* khung video dùng object-fit:cover → đổi toạ độ chuẩn hoá (0..1) của khung hình sang toạ độ CSS của lớp camera */
  function camMap(u,v){
    const cw=camLayer.clientWidth,ch=camLayer.clientHeight,vw=camVideo.videoWidth,vh=camVideo.videoHeight,sc=Math.max(cw/vw,ch/vh);
    return [(cw-vw*sc)/2+u*vw*sc,(ch-vh*sc)/2+v*vh*sc];
  }
  function drawCamOverlay(){
    const cv=camOv;if(!cv||!camLayer)return;
    const d=Math.min(2,window.devicePixelRatio||1),cw=camLayer.clientWidth,ch=camLayer.clientHeight;
    if(cv.width!==Math.round(cw*d)||cv.height!==Math.round(ch*d)){cv.width=Math.round(cw*d);cv.height=Math.round(ch*d);}
    const x=cv.getContext('2d');x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,cw,ch);
    if(!camQ||!camVideo.videoWidth)return;
    const P=camQ.map(p=>camMap(p[0],p[1]));
    x.beginPath();x.moveTo(P[0][0],P[0][1]);for(let i=1;i<4;i++)x.lineTo(P[i][0],P[i][1]);x.closePath();
    x.fillStyle='rgba(34,197,94,.16)';x.fill();x.lineWidth=3;x.strokeStyle=(camAuto&&camStable)?'#22c55e':'#86efac';x.stroke();
    for(const p of P){x.beginPath();x.arc(p[0],p[1],7,0,Math.PI*2);x.fillStyle='#fff';x.fill();x.lineWidth=2.5;x.strokeStyle='#16a34a';x.stroke();}
  }
  function camTick(){
    camLoopT=0;if(!camIsOpen())return;
    const v=camVideo;
    if(v&&v.videoWidth&&!camBusy&&!document.hidden){
      const k=Math.min(1,320/Math.max(v.videoWidth,v.videoHeight));
      if(!camSmall)camSmall=mkCanvas(2,2);
      camSmall.width=Math.max(8,Math.round(v.videoWidth*k));camSmall.height=Math.max(8,Math.round(v.videoHeight*k));
      camSmall.getContext('2d').drawImage(v,0,0,camSmall.width,camSmall.height);
      let q=null;try{q=detectQuad(camSmall,{fast:true});}catch(_){}
      camQ=q?q.map(p=>[p[0]/camSmall.width,p[1]/camSmall.height]):null;
      const now=performance.now(),msgEl=camLayer.querySelector('.cmMsg'),holdTxt=t('Giữ yên để tự chụp…');
      if(camQ){
        const mv=camPrevQ?Math.max.apply(null,camQ.map((p,i)=>Math.hypot(p[0]-camPrevQ[i][0],p[1]-camPrevQ[i][1]))):1;
        if(mv<0.012&&polyArea(camQ)>0.2){if(!camStable)camStable=now;}else{camStable=0;if(mv>0.06)camNeedMove=false;}
        const lv=camLevel(),gl=camGlare(),sh=camSharpOk();
        if(camAuto&&camStable&&!camNeedMove&&now>camCool&&(lv===false||gl||!sh)){camMsg(gl?t('Có lóa sáng trên giấy — nghiêng máy hoặc tắt đèn.'):lv===false?t('Giữ máy song song với tờ giấy'):holdTxt,gl);}
        else if(camAuto&&camStable&&!camNeedMove&&now>camCool){
          if(now-camStable>=1200){camStable=0;camCool=now+2500;camNeedMove=true;camShoot();}
          else camMsg(holdTxt);
        }else if(msgEl.textContent===holdTxt)camMsg(camHint);
      }else{camStable=0;camNeedMove=false;if(msgEl.textContent===holdTxt)camMsg(camHint);}
      { /* v3.25: tờ giấy chiếm ít khung hình → chữ ít điểm ảnh → nhắc đưa máy lại gần */
        const nearTxt=t('Đưa máy lại gần để chữ rõ hơn'),cur=msgEl.textContent;
        if(camQ&&polyArea(camQ)<0.28&&cur!==holdTxt){if(cur!==nearTxt)camMsg(nearTxt);}
        else if(cur===nearTxt)camMsg(camHint);
      }
      camPrevQ=camQ;drawCamOverlay();camSharpTick(now);camLevel();
    }
    camLoopT=setTimeout(camTick,200);
  }
  /* v3.25: thước thăng bằng (cảm biến nghiêng). Điện thoại úp song song mặt bàn: beta≈0, gamma≈0. Máy dựng đứng (|beta|>45°, giấy trên tường) → không xét. */
  let camTilt=null,camSharpHist=[],camSharpCv=null;
  function camOnTilt(e){if(e&&e.beta!=null&&e.gamma!=null)camTilt={b:e.beta,g:e.gamma,t:performance.now()};}
  function camLevel(){   /* true / false / null (không có dữ liệu hoặc không áp dụng) */
    const el=camLayer&&camLayer.querySelector('.cmLevel');
    if(!camTilt||performance.now()-camTilt.t>1200||Math.abs(camTilt.b)>45){if(el)el.hidden=true;return null;}
    const ok=Math.abs(camTilt.b)<=5&&Math.abs(camTilt.g)<=5;
    if(el){el.hidden=false;el.classList.toggle('ok',ok);const k=16/15,dx=Math.max(-16,Math.min(16,camTilt.g*k)),dy=Math.max(-16,Math.min(16,camTilt.b*k));el.firstChild.style.transform='translate('+dx.toFixed(1)+'px,'+dy.toFixed(1)+'px)';}
    return ok;
  }
  function camGlare(){if(!camQ||!camSmall)return false;try{return glareOf(camSmall,camQ.map(p=>[p[0]*camSmall.width,p[1]*camSmall.height]))>0.002;}catch(_){return false;}}
  /* độ nét khung video trong vùng giấy (0,4 giây/lần); "đủ nét" = ≥85 % mức nét nhất trong 2,5 giây gần đây */
  function camSharpTick(now){
    if(!camQ||!camVideo||!camVideo.videoWidth||(camSharpHist.length&&now-camSharpHist[camSharpHist.length-1].t<400))return;
    const vw=camVideo.videoWidth,vh=camVideo.videoHeight;let x0=1,x1=0,y0=1,y1=0;camQ.forEach(p=>{x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1]);});
    const sw=Math.max(8,(x1-x0)*vw),sh=Math.max(8,(y1-y0)*vh),k=Math.min(1,520/Math.max(sw,sh));
    if(!camSharpCv)camSharpCv=mkCanvas(2,2);camSharpCv.width=Math.max(8,Math.round(sw*k));camSharpCv.height=Math.max(8,Math.round(sh*k));
    camSharpCv.getContext('2d').drawImage(camVideo,x0*vw,y0*vh,sw,sh,0,0,camSharpCv.width,camSharpCv.height);
    let s=null;try{s=sharpness(camSharpCv,null);}catch(_){}
    camSharpHist.push({t:now,s});camSharpHist=camSharpHist.filter(o=>now-o.t<2500);
  }
  function camSharpOk(){const a=camSharpHist.filter(o=>o.s!=null);if(a.length<2)return true;const mx=Math.max.apply(null,a.map(o=>o.s));return a[a.length-1].s>=0.85*mx;}
  async function camTap(e){
    if(!camStream||!camVideo.videoWidth)return;
    const r=camVideo.getBoundingClientRect(),px=e.clientX-r.left,py=e.clientY-r.top;
    camFocus.style.left=px+'px';camFocus.style.top=py+'px';camFocus.classList.remove('go');void camFocus.offsetWidth;camFocus.classList.add('go');
    const tr=camStream.getVideoTracks()[0];let cap=null;try{cap=tr&&tr.getCapabilities?tr.getCapabilities():null;}catch(_){}
    if(!cap||!cap.focusMode)return;
    const vw=camVideo.videoWidth,vh=camVideo.videoHeight,sc=Math.max(r.width/vw,r.height/vh),
          u=(px-(r.width-vw*sc)/2)/(vw*sc),w=(py-(r.height-vh*sc)/2)/(vh*sc),adv={};
    if(cap.focusMode.indexOf('single-shot')>=0)adv.focusMode='single-shot';else if(cap.focusMode.indexOf('continuous')>=0)adv.focusMode='continuous';else return;
    if(cap.pointsOfInterest)adv.pointsOfInterest=[{x:Math.min(1,Math.max(0,u)),y:Math.min(1,Math.max(0,w))}];
    try{await tr.applyConstraints({advanced:[adv]});}catch(_){}
    clearTimeout(camTapT);camTapT=setTimeout(()=>{try{if(camStream&&cap.focusMode.indexOf('continuous')>=0)tr.applyConstraints({advanced:[{focusMode:'continuous'}]});}catch(_){}},2500);
  }
  async function camStart(){
    if(camIsOpen()||camStarting)return;
    if(!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)){busyMsg(t('Thiết bị hoặc trình duyệt này không hỗ trợ quét bằng camera.'),true);return;}
    camStarting=true;
    try{
      camBuild();camLayer.querySelectorAll('[data-vi]').forEach(e=>{e.textContent=t(e.getAttribute('data-vi'));});
      camCount=0;camFirst=-1;camBusy=false;camLabels();
      $s('scCamTorch').textContent='🔦 '+t('Đèn');$s('scCamTorch').hidden=true;
      camLayer.classList.add('open');camMsg(t('Đang bật camera…'));
      let st;
      /* v3.25: khung 4:3 (đúng tỉ lệ cảm biến — 16:9 bị cắt mất phần trên/dưới, tờ giấy dọc còn ít điểm ảnh hơn) */
      try{st=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:4032},height:{ideal:3024},aspectRatio:{ideal:4/3}}});}
      catch(e){if(e&&(e.name==='OverconstrainedError'||e.name==='ConstraintNotSatisfiedError'))st=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'}}});else throw e;}
      if(!camIsOpen()){try{st.getTracks().forEach(x=>x.stop());}catch(_){}return;}
      camStream=st;camVideo.srcObject=st;try{await camVideo.play();}catch(_){}
      try{const tr=st.getVideoTracks()[0],cap=tr&&tr.getCapabilities?tr.getCapabilities():null;   /* v3.25: lấy nét liên tục */
        if(cap&&cap.focusMode&&cap.focusMode.indexOf('continuous')>=0)await tr.applyConstraints({advanced:[{focusMode:'continuous'}]});}catch(_){}
      try{const tr=st.getVideoTracks()[0],cap=tr&&tr.getCapabilities?tr.getCapabilities():null;if(cap&&cap.torch)$s('scCamTorch').hidden=false;}catch(_){}
      camTilt=null;camSharpHist=[];window.addEventListener('deviceorientation',camOnTilt);
      camHint=t('Đưa tờ giấy vào khung rồi bấm nút chụp. Camera chỉ dùng trên máy, ảnh không gửi đi.');
      if(S.retakeId!=null){const ri=S.pages.findIndex(x=>x.id===S.retakeId);if(ri>=0)camHint=fmt('Chụp lại trang {a}: đưa tờ giấy vào khung rồi bấm nút chụp.',{a:ri+1});}
      camMsg(camHint);
      clearTimeout(camLoopT);camLoopT=setTimeout(camTick,300);
    }catch(e){
      const n=e&&e.name;camStop();
      busyMsg(n==='NotAllowedError'||n==='SecurityError'?t('Chưa được cấp quyền camera. Hãy cho phép camera cho Easy PDF rồi thử lại.')
        :(n==='NotFoundError'||n==='DevicesNotFoundError')?t('Không tìm thấy camera trên thiết bị này.')
        :t('Không bật được camera (có thể đang được ứng dụng khác dùng).'),true);
    }finally{camStarting=false;}
  }
  /* v3.25: lấy ảnh nét nhất có thể.
     1) ImageCapture.takePhoto ở độ phân giải ảnh TĨNH lớn nhất (getPhotoCapabilities) — thường lớn hơn nhiều so với khung video;
        ảnh mờ thì chụp thêm 1 tấm, giữ tấm nét hơn.
     2) Không có ImageCapture / ảnh tĩnh nhỏ hơn khung video: lấy 3 khung video cách nhau ~0,1 giây, giữ khung nét nhất. */
  async function camCapture(){
    const tr=camStream&&camStream.getVideoTracks()[0],v=camVideo;let cv=null,how='',blob=null;
    if(window.ImageCapture&&tr){
      try{
        const icap=new ImageCapture(tr),opt={};
        try{const pc=await icap.getPhotoCapabilities();if(pc&&pc.imageWidth&&pc.imageWidth.max){opt.imageWidth=pc.imageWidth.max;if(pc.imageHeight&&pc.imageHeight.max)opt.imageHeight=pc.imageHeight.max;}}catch(_){}
        const shoot=async()=>{let b;try{b=await icap.takePhoto(opt);}catch(_){b=await icap.takePhoto();}return {c:await blobToCanvas(b,MAX_SRC),b};};
        let r1=await shoot();cv=r1.c;blob=r1.b;how='photo';
        let sp=null;try{sp=sharpness(cv,null);}catch(_){}
        if(sp!==null&&sp<SHARP_MIN&&camIsOpen()){try{const r2=await shoot();let s2=null;try{s2=sharpness(r2.c,null);}catch(_){}if(s2!==null&&s2>sp){freeCanvas(cv);cv=r2.c;blob=r2.b;}else freeCanvas(r2.c);}catch(_){}}
      }catch(_){freeCanvas(cv);cv=null;}
    }
    if(cv&&v&&v.videoWidth&&cv.width*cv.height<v.videoWidth*v.videoHeight){freeCanvas(cv);cv=null;blob=null;}
    if(!cv){
      if(!v||!v.videoWidth)return null;
      let bs=-1;
      for(let i=0;i<3;i++){
        if(i)await new Promise(r=>setTimeout(r,100));
        const f=mkCanvas(v.videoWidth,v.videoHeight);f.getContext('2d').drawImage(v,0,0);
        let sc=0;try{sc=sharpness(f,camQ?camQ.map(p=>[p[0]*f.width,p[1]*f.height]):null)||0;}catch(_){}
        if(sc>bs){freeCanvas(cv);cv=f;bs=sc;}else freeCanvas(f);
      }
      how='video';
    }
    return {cv,how,blob};
  }
  async function camShoot(){
    if(!camStream||!camVideo||camBusy)return;camBusy=true;
    try{
      const cap=await camCapture();if(!cap)return;const cv=cap.cv;
      try{if(navigator.vibrate)navigator.vibrate(40);}catch(_){}
      camLayer.classList.add('flash');setTimeout(()=>{if(camLayer)camLayer.classList.remove('flash');},140);
      const shot=cv.width+'×'+cv.height;
      if(S.retakeId!=null){   /* v3.25: chụp lại một trang → thay đúng trang đó, đóng camera, mở lại trang */
        const rid=S.retakeId;S.retakeId=null;await addCanvases([{cv,blob:cap.blob}],{keepCam:true,replaceId:rid,how:cap.how});
        const j=S.pages.findIndex(x=>x.id!==rid&&x.id===S.seq);camStop();
        if(j>=0&&isOpen()){S.over=false;S.tab='crop';await gotoPage(j,true);}
        return;
      }
      const before=S.pages.length;await addCanvases([{cv,blob:cap.blob}],{keepCam:true,how:cap.how});
      if(!camIsOpen()){   /* bấm Xong trong lúc ảnh đang xử lý: camStop đã chốt số trang, chỉ cần làm mới giao diện */
        if(S.pages.length>before){if(S.cur<0)S.cur=before;refreshChrome();}
        return;
      }
      if(S.pages.length>before){
        if(camFirst<0)camFirst=before;camCount++;camLabels();
        const pg=S.pages[S.pages.length-1];
        camHint=pg.blur?fmt('Trang {a} hơi mờ — nên chụp lại.',{a:S.pages.length}):pg.low?t('Đưa máy lại gần để chữ rõ hơn'):fmt('Đã chụp trang {a}. Chụp tiếp hoặc bấm Xong.',{a:S.pages.length});
        camHint+=' · '+shot;camMsg(camHint,!!(pg.blur||pg.low));
      }else if(S.pages.length>=MAX_PAGES)camMsg(fmt('Tối đa {n} trang mỗi lần scan.',{n:MAX_PAGES}),true);
    }finally{camBusy=false;}
  }
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')camStop();});
  window.addEventListener('pagehide',()=>camStop());
  /* ================= ĐIỂM VÀO + NÚT BACK ANDROID ================= */
  document.addEventListener('click',e=>{
    const b=e.target&&e.target.closest?e.target.closest('#btnScanHome'):null;
    if(b){e.stopPropagation();open();}
  },true);
  const prevBack=window.easyHandleBack,prevNeed=window.easyBackInterceptNeeded;
  window.easyHandleBack=function(){
    if(camIsOpen()||isOpen()){if(!stepBack())close();return true;}
    return prevBack?prevBack.apply(this,arguments):false;
  };
  window.easyBackInterceptNeeded=function(){if(isOpen()||camIsOpen())return true;return prevNeed?prevNeed.apply(this,arguments):false;};
  window.easyScan={open,close,isOpen,detectQuad,orderQuad,sharpness,paperAspect,warp,warpAsync,applyAdjust,compose,composeAsync,addFiles,addCanvases,buildPdf,saveImages,renderFinal,rectGray,ensureGeo,geoGrid,glareOf,QUAL,_S:S};
  try{i18nApply();}catch(_){}
})();