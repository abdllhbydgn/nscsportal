// Kitabın içine gömülen yerleşim betiği: fotoğraf ve önizlemeleri satır satır dizer; her satır sayfa genişliğini doldurur,
// satır bölünmez ama satırlar arasında sayfa kırılabilir. Böylece sayfalarda büyük boşluk kalmaz (02.12.2026).
window.addEventListener("load", function () {
  var PX = 96 / 25.4, W = 178 * PX, GAP = 7;
  document.documentElement.style.width = W + "px";
  function diz(box, hedef, azami) {
    var figs = Array.prototype.slice.call(box.querySelectorAll("figure"));
    if (!figs.length) return;
    var gen = box.clientWidth || W;
    var items = figs.map(function (f) {
      var im = f.querySelector("img");
      return { f: f, im: im, ar: (im && im.naturalWidth) ? im.naturalWidth / im.naturalHeight : 0.707 };
    });
    var rows = [], row = [], toplam = 0;
    items.forEach(function (it) {
      row.push(it); toplam += it.ar;
      if (toplam * hedef + GAP * (row.length - 1) >= gen) { rows.push(row); row = []; toplam = 0; }
    });
    if (row.length) rows.push(row);
    box.innerHTML = "";
    box.style.cssText = "display:block;margin:6px 0 4px;font-size:0";
    rows.forEach(function (r) {
      var s = r.reduce(function (a, it) { return a + it.ar; }, 0);
      var h = Math.min((gen - GAP * (r.length - 1) - 1) / s, azami);
      var d = document.createElement("div");
      d.style.cssText = "display:flex;justify-content:center;align-items:flex-start;gap:" + GAP + "px;margin-bottom:6px;break-inside:avoid;page-break-inside:avoid";
      r.forEach(function (it) {
        it.f.style.cssText = "margin:0;flex:none;width:" + Math.floor(it.ar * h) + "px";
        if (it.im) it.im.style.cssText = "width:100%;height:" + Math.floor(h) + "px;object-fit:cover;display:block;border:1px solid #CBD5E1;border-radius:4px";
        var c = it.f.querySelector("figcaption");
        if (c) c.style.cssText = "font-size:9px;line-height:1.25;margin-top:2px;color:#1A3660;font-weight:700;text-align:center";
        d.appendChild(it.f);
      });
      box.appendChild(d);
    });
  }
  document.querySelectorAll(".gal").forEach(function (g) { diz(g, 48 * PX, 62 * PX); });
  document.querySelectorAll(".prev").forEach(function (p) { diz(p, 48 * PX, 72 * PX); });
});
