(function () {
  "use strict";
  var FL_TR = '<svg class="hp-fl" viewBox="0 0 30 20"><rect width="30" height="20" fill="#E30A17"/><circle cx="11" cy="10" r="5" fill="#fff"/><circle cx="12.4" cy="10" r="4" fill="#E30A17"/><path d="M17.5 10l-3.2-1.1 2 2.6v-3l-2 2.6z" fill="#fff" transform="translate(1.8 0) scale(1.1) translate(-1.6 -1)"/></svg>';
  var FL_EG = '<svg class="hp-fl" viewBox="0 0 30 20"><rect width="30" height="6.7" fill="#CE1126"/><rect y="6.7" width="30" height="6.7" fill="#fff"/><rect y="13.4" width="30" height="6.6" fill="#000"/><path d="M15 7.6c1.6 0 2.4 1 2.4 2.4s-.8 2.4-2.4 2.4-2.4-1-2.4-2.4S13.4 7.6 15 7.6z" fill="#C09300"/></svg>';
  var T = function (a, b, c) { try { return t3(a, b, c); } catch (e) { return a; } };
  function clockHtml() {
    return '<div class="hp-cl">' + FL_EG + '<div><small>' + T("MISIR · KAHİRE", "EGYPT · CAIRO", "مصر · القاهرة") + '</small><div class="hp-tm" data-hp-clk="Africa/Cairo">--:--:--</div></div></div>' +
           '<div class="hp-cl">' + FL_TR + '<div><small>' + T("TÜRKİYE · İSTANBUL", "TÜRKİYE · ISTANBUL", "تركيا · إسطنبول") + '</small><div class="hp-tm" data-hp-clk="Europe/Istanbul">--:--:--</div></div></div>';
  }
  var fmtCache = {};
  function tick() {
    var nodes = document.querySelectorAll("[data-hp-clk]");
    if (!nodes.length) return;
    nodes.forEach(function (el) {
      var tz = el.getAttribute("data-hp-clk");
      var f = fmtCache[tz] || (fmtCache[tz] = new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }));
      var p = f.format(new Date()).split(":");
      var dg = function (s, c) { return s.split("").map(function (x) { return '<i class="hp-d' + (c ? " " + c : "") + '">' + x + "</i>"; }).join(""); };
      var html = dg(p[0]) + '<i class="hp-c">:</i>' + dg(p[1]) + '<i class="hp-c">:</i>' + dg(p[2], "hp-s");
      if (el.__hp !== html) { el.__hp = html; el.innerHTML = html; }
    });
  }
  function mountClocks() {
    var bar = document.getElementById("ems-topbar");
    if (bar && !bar.querySelector(".etb-clocks")) {
      var w = document.createElement("div");
      w.className = "etb-clocks";
      w.setAttribute("aria-label", "Mısır ve Türkiye saati");
      w.innerHTML = clockHtml();
      var right = bar.querySelector("#etb-right");
      bar.insertBefore(w, right || null);
    }
    tick();
  }
  function metrics() {
    var tu = 0, cu = 0, mu = 0, xu = 0;
    try {
      tu = _uniqueQuestions().length;
      auditQuestions.forEach(function (q) {
        if (_isCustQ(q)) return;
        var one = _qIsMergedDup(q) ? 0 : 1;
        if (q.status === "compliant") cu += one; else if (q.status === "minor") mu += one; else if (q.status === "critical") xu += one;
      });
    } catch (e) {}
    return { tu: tu, cu: cu, mu: mu, xu: xu };
  }
  var C = 2 * Math.PI * 80;
  var shown = -1;
  // Gerçek geçmiş: bulut günlük yedeklerinin özeti (ems_csr_snapshots). Yedek yoksa ya da okunamazsa çizgi UYDURULMAZ.
  // Real history from the daily cloud snapshots' summary; nothing is invented when it is missing or unreadable
  window._hpMeta = function () { var m = metrics(); return { uT: m.tu, uC: m.cu, uM: m.mu, uX: m.xu }; };
  var trendPts = null, trendTried = 0, trendLoading = false, tvN = 0;
  function todayId() { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function isAdm() { try { return currentUserRole === "admin"; } catch (e) { return false; } }
  function cloudReady() { try { return !_defaultedDocs.has("questions") && Object.values(_cloudDocsLoaded).every(Boolean); } catch (e) { return false; } }
  function okPt(x) { return x && /^\d{4}-\d{2}-\d{2}$/.test(x.d) && typeof x.p === "number" && isFinite(x.p); }
  function mergePts(a, b) { var m = {}; a.concat(b).forEach(function (x) { if (okPt(x)) m[x.d] = { d: x.d, p: x.p }; }); return Object.keys(m).sort().map(function (k) { return m[k]; }); }
  // Başlangıçtan bugüne gerçek geçmiş: ems_csr/homeTrend belgesi (gün, uyum %). Yönetici ilk açışta eski günlük yedeklerden doldurur, sonra her gün bugünü ekler.
  function loadTrend() {
    if (trendLoading) return;
    try { if (typeof FIREBASE_ENABLED === "undefined" || !FIREBASE_ENABLED || typeof fbDb === "undefined" || !fbDb) return; } catch (e) { return; }
    try { if (!(typeof fbAuth !== "undefined" && fbAuth && fbAuth.currentUser)) return; } catch (e) { return; }
    trendLoading = true; trendTried++;
    var ref = fbDb.collection("ems_csr").doc("homeTrend");
    var finish = function (pts) { trendPts = pts; trendLoading = false; drawTrend(); };
    ref.get().then(function (doc) {
      var stored = (doc.exists && doc.data() && Array.isArray(doc.data().pts)) ? doc.data().pts.filter(okPt) : [];
      if (!isAdm()) { finish(stored); return; }
      var back = stored.length >= 2 ? Promise.resolve([]) : fbDb.collection("ems_csr_snapshots").limit(400).get().then(function (snap) {
        var out = [];
        snap.forEach(function (d) { var s = d.data() || {}, tot = s.uT != null ? s.uT : (s.qTotal || 0), cmp = s.uT != null ? (s.uC || 0) : (s.qCompliant || 0); if (/^\d{4}-\d{2}-\d{2}$/.test(d.id) && tot > 0) out.push({ d: d.id, p: Math.round(cmp / tot * 1000) / 10 }); });
        return out;
      }).catch(function () { return []; });
      return back.then(function (old) {
        var all = mergePts(old, stored), changed = old.length > 0;
        var m = metrics(), td = todayId();
        if (cloudReady() && m.tu > 0) {
          var live = Math.round(m.cu / m.tu * 1000) / 10, last = all.filter(function (x) { return x.d === td; })[0];
          if (!last || Math.abs(last.p - live) >= 0.1) { all = mergePts(all, [ { d: td, p: live } ]); changed = true; }
        }
        if (changed && all.length) return ref.set({ pts: all, updatedAt: firebase.firestore.FieldValue.serverTimestamp() }).then(function () { return all; }, function () { return all; });
        return all;
      }).then(finish);
    }).catch(function () { trendLoading = false; if (trendPts === null) trendPts = []; drawTrend(); });
  }
  function lng() { var l = document.documentElement.lang || "tr"; return l === "ar" ? "ar-EG" : (l === "en" ? "en-GB" : "tr-TR"); }
  function fmtD(id) { var p = id.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]).toLocaleDateString(lng(), { day: "numeric", month: "short" }); }
  function drawTrend() {
    var box = document.getElementById("hp-tr"); if (!box) return;
    var title = T("UYUM TRENDİ", "COMPLIANCE TREND", "اتجاه الالتزام");
    var pts = (trendPts || []).slice();
    var m = metrics(), liveP = m.tu ? Math.round(m.cu / m.tu * 1000) / 10 : null, td = todayId();
    if (liveP != null && trendPts) { var ix = pts.findIndex(function (x) { return x.d === td; }); if (ix >= 0) pts[ix].p = liveP; else pts.push({ d: td, p: liveP }); }
    if (pts.length < 2) {
      box.className = "hp-tr";
      box.innerHTML = "<h4>" + title + '</h4><div class="hp-no">' + (trendPts === null ? T("Yükleniyor…", "Loading…", "جاري التحميل…") : T("Trend için yeterli kayıt yok. Günlük yedekler birikince çizgi otomatik görünecek.", "Not enough records yet. The line appears automatically as daily backups accumulate.", "مفيش سجلات كفاية. الخط هيظهر لوحده مع تراكم النسخ اليومية.")) + "</div>";
      return;
    }
    var W = 430, H = 118, pl = 30, pr = 10, pt = 10, pb = 20;
    var vals = pts.map(function (x) { return x.p; }), lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
    lo = Math.max(0, Math.floor(lo - 4)); hi = Math.min(100, Math.ceil(hi + 4)); if (hi - lo < 10) hi = Math.min(100, lo + 10);
    var X = function (i) { return pl + i * (W - pl - pr) / (pts.length - 1); }, Y = function (v) { return pt + (H - pt - pb) * (1 - (v - lo) / (hi - lo)); };
    var path = "M" + X(0).toFixed(1) + " " + Y(pts[0].p).toFixed(1);
    for (var k = 1; k < pts.length; k++) { var cx = (X(k - 1) + X(k)) / 2; path += " C" + cx.toFixed(1) + " " + Y(pts[k - 1].p).toFixed(1) + " " + cx.toFixed(1) + " " + Y(pts[k].p).toFixed(1) + " " + X(k).toFixed(1) + " " + Y(pts[k].p).toFixed(1); }
    var h = '<defs><linearGradient id="hpAg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#FF7A00" stop-opacity=".30"/><stop offset="1" stop-color="#FF7A00" stop-opacity="0"/></linearGradient></defs>';
    for (var g = 0; g <= 2; g++) { var v = lo + (hi - lo) * g / 2, y = Y(v); h += '<line class="hp-gl" x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y + '" y2="' + y + '"/><text class="hp-ax" x="' + (pl - 5) + '" y="' + (y + 3) + '" text-anchor="end">%' + Math.round(v) + "</text>"; }
    h += '<path class="hp-ar" d="' + path + " L" + X(pts.length - 1) + " " + (H - pb) + " L" + X(0) + " " + (H - pb) + 'Z" fill="url(#hpAg)"/>';
    h += '<path class="hp-ln" style="--hl:' + (W * 3) + '" d="' + path + '"/>';
    var step = Math.max(1, Math.ceil(pts.length / 14));
    pts.forEach(function (x, i) { if (i % step === 0 || i === pts.length - 1) h += '<circle class="hp-dt" cx="' + X(i).toFixed(1) + '" cy="' + Y(x.p).toFixed(1) + '" r="' + (i === pts.length - 1 ? 5 : 3) + '"/>'; });
    h += '<circle class="hp-pulse" cx="' + X(pts.length - 1).toFixed(1) + '" cy="' + Y(pts[pts.length - 1].p).toFixed(1) + '" r="6"/>';
    h += '<text class="hp-ax" x="' + pl + '" y="' + (H - 4) + '">' + fmtD(pts[0].d) + '</text><text class="hp-ax" x="' + (W - pr) + '" y="' + (H - 4) + '" text-anchor="end">' + fmtD(pts[pts.length - 1].d) + "</text>";
    var diff = Math.round((pts[pts.length - 1].p - pts[0].p) * 10) / 10;
    box.innerHTML = "<h4><span>" + title + '</span><em style="color:' + (diff >= 0 ? "#059669" : "#DC2626") + '">' + (diff >= 0 ? "▲ +" : "▼ ") + diff.toLocaleString(lng()) + " " + T("puan", "pts", "نقطة") + '</em></h4><svg viewBox="0 0 ' + W + " " + H + '">' + h + '</svg><div class="hp-tip" id="hp-tip"></div>';
    var svg = box.querySelector("svg"), tip = box.querySelector("#hp-tip");
    svg.addEventListener("mousemove", function (e) { var r = svg.getBoundingClientRect(), x = (e.clientX - r.left) * W / r.width, i = Math.round((x - pl) / ((W - pl - pr) / (pts.length - 1))); i = Math.max(0, Math.min(pts.length - 1, i)); tip.style.opacity = 1; tip.style.left = Math.min(r.width - 100, X(i) * r.width / W + 6) + "px"; tip.style.top = "22px"; tip.innerHTML = "<b>" + fmtD(pts[i].d) + "</b> · %" + pts[i].p; });
    svg.addEventListener("mouseleave", function () { tip.style.opacity = 0; });
    box.className = "hp-tr";
    requestAnimationFrame(function () { requestAnimationFrame(function () { box.classList.add("on"); }); });
  }
  function ensureHero() {
    var v = document.getElementById("view-dashboard");
    if (!v) return null;
    var h = document.getElementById("home-pro-hero");
    if (h) return h;
    h = document.createElement("div");
    h.id = "home-pro-hero";
    h.className = "hp-hero";
    h.innerHTML = '<div><h2 id="hp-hi"></h2><p class="hp-sub" id="hp-sub"></p><div class="hp-clkm" id="hp-clkm">' + clockHtml() + '</div><div class="hp-stack"><div class="hp-bar"><i id="hp-b1" style="background:#10B981"></i><i id="hp-b2" style="background:#F59E0B"></i><i id="hp-b3" style="background:#EF4444"></i></div><div class="hp-leg" id="hp-leg"></div></div></div>' +
      '<div class="hp-tr" id="hp-tr"></div>' +
      '<div class="hp-gauge"><svg viewBox="0 0 200 200"><defs><linearGradient id="hpGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFA84D"/><stop offset="1" stop-color="#FF7A00"/></linearGradient></defs><circle class="hp-trk" cx="100" cy="100" r="80"/><circle class="hp-arc" id="hp-arc" cx="100" cy="100" r="80" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + C.toFixed(1) + '"/></svg><div class="hp-gv"><b><span id="hp-pct">0</span><small>%</small></b><span id="hp-gl"></span></div></div>';
    v.insertBefore(h, v.firstChild);
    return h;
  }
  function esc(s) { try { return escHtml(s); } catch (e) { return String(s).replace(/[&<>"]/g, ""); } }
  function texts(m) {
    var nm = "";
    try { nm = (typeof currentUserName === "string" ? currentUserName : "") || ""; } catch (e) {}
    var anon = [ "Ziyaretçi", "Viewer", "مشاهد" ].indexOf(nm) !== -1;
    var hi = document.getElementById("hp-hi");
    if (hi) hi.textContent = T("Hoş geldiniz", "Welcome", "أهلاً بك") + (nm && !anon ? T(", ", ", ", "، ") + nm : "");
    var sub = document.getElementById("hp-sub");
    if (sub) sub.textContent = T("Uyum ve performans durumunuzu tek ekrandan takip edin.", "Track your compliance and performance on one screen.", "تابع حالة الالتزام والأداء من شاشة واحدة.");
    var gl = document.getElementById("hp-gl");
    if (gl) gl.textContent = T("Genel Uyum", "Overall Compliance", "الالتزام العام");
    var leg = document.getElementById("hp-leg");
    if (leg) leg.innerHTML = '<span><i style="background:#10B981"></i>' + T("Tamamlanan", "Completed", "مكتمل") + ' <b>' + m.cu + '</b></span><span><i style="background:#F59E0B"></i>' + T("Devam eden", "In progress", "قيد التنفيذ") + ' <b>' + m.mu + '</b></span><span><i style="background:#EF4444"></i>' + T("Başlanmayan", "Not started", "لسه ما بدأش") + ' <b>' + m.xu + '</b></span>';
    document.querySelectorAll(".hp-cl small").forEach(function (s, i) {
      s.textContent = (i % 2 === 0) ? T("MISIR · KAHİRE", "EGYPT · CAIRO", "مصر · القاهرة") : T("TÜRKİYE · İSTANBUL", "TÜRKİYE · ISTANBUL", "تركيا · إسطنبول");
    });
  }
  function update() {
    var h = ensureHero();
    if (!h) return;
    var m = metrics();
    var pct = m.tu ? Math.round(m.cu / m.tu * 100) : 0;
    texts(m);
    var arc = document.getElementById("hp-arc");
    if (arc) arc.style.strokeDashoffset = (C * (1 - pct / 100)).toFixed(1);
    var b = [ "hp-b1", "hp-b2", "hp-b3" ], vals = [ m.cu, m.mu, m.xu ];
    b.forEach(function (id, i) { var e = document.getElementById(id); if (e) e.style.width = (m.tu ? vals[i] / m.tu * 100 : 0) + "%"; });
    if (trendPts) { var sig = m.tu + "/" + m.cu + "/" + lng(); if (update.__sig !== sig) { update.__sig = sig; drawTrend(); } } else if (!(document.getElementById("hp-tr") || {}).innerHTML) drawTrend();
    var pe = document.getElementById("hp-pct");
    if (pe) {
      var from = shown < 0 ? 0 : shown, t0 = performance.now(), target = pct;
      shown = pct;
      (function step(t) {
        var k = Math.min(1, (t - t0) / 1400), v = Math.round(from + (target - from) * (1 - Math.pow(1 - k, 3)));
        pe.textContent = v;
        if (k < 1 && shown === target) requestAnimationFrame(step);
      })(t0);
    }
  }
  // sitenin kendi hesabına bağlan: her veri yenilemesinde (bulut senkronu dahil) kartlarla birlikte güncellenir
  function wrap(name) {
    var o = window[name];
    if (typeof o !== "function" || o.__hp) return;
    var w = function () { var r = o.apply(this, arguments); try { update(); } catch (e) {} return r; };
    w.__hp = true;
    window[name] = w;
  }
  wrap("calcMetrics");
  var sl = window.setLanguage;
  if (typeof sl === "function" && !sl.__hp) {
    var w2 = function () { var r = sl.apply(this, arguments); setTimeout(function () { try { update(); } catch (e) {} }, 60); return r; };
    w2.__hp = true; window.setLanguage = w2;
  }
  function boot() {
    document.body.classList.add("hp-anim");
    setTimeout(function () { document.body.classList.remove("hp-anim"); }, 4200);
    update();
    mountClocks();
    var tv = setInterval(function () { loadTrend(); if (trendPts === null && trendTried === 0 && ++tvN > 5) { trendPts = []; drawTrend(); } if (trendPts !== null || trendTried > 6) clearInterval(tv); }, 3000);
    setInterval(function () { trendLoading = false; loadTrend(); }, 15 * 60 * 1000);
    var tries = 0, iv = setInterval(function () { mountClocks(); if (++tries > 40 || document.querySelector("#ems-topbar .etb-clocks")) clearInterval(iv); }, 500);
    setInterval(tick, 1000);
    // giriş/çıkışta adın güncellenmesi için kısa aralıkla kontrol
    setInterval(function () { try { var m = metrics(); texts(m); } catch (e) {} }, 5000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
