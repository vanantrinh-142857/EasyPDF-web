// Easy PDF 3.20 — CAD: đọc DWG/DXF trong Web Worker để giao diện không đứng.
// Nhận {type:'open', buf:ArrayBuffer}  →  trả {type:'stage', stage} · {type:'done', data, ms} · {type:'error', message}
/* global ACAD, CadFlat */
var V = (self.location.search.match(/[?&]v=([^&]+)/) || [])[1] || '';
importScripts('libs/acad.js' + (V ? '?v=' + V : ''), 'cad-flat.js' + (V ? '?v=' + V : ''));
self.onmessage = function (ev) {
  var d = ev.data || {};
  if (d.type !== 'open') return;
  var t0 = Date.now(), stage = 'read';
  try {
    self.postMessage({ type: 'stage', stage: 'read' });
    var doc = CadFlat.read(new Uint8Array(d.buf), ACAD);
    stage = 'flat'; self.postMessage({ type: 'stage', stage: 'flat' });
    var data = CadFlat.flatten(doc, ACAD);
    doc = null;
    self.postMessage({ type: 'done', data: data, ms: Date.now() - t0 });
  } catch (e) {
    self.postMessage({ type: 'error', message: String((e && e.message) || e), stack: String((e && e.stack) || ''), stage: stage });   // 3.26: kèm bước + vết lỗi để chẩn đoán
  }
};
