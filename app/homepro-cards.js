(function () {
  "use strict";
  var KEY = "ems_hp_pro";
  function on() { return true; }
  var T = function (a, b, c) { try { return t3(a, b, c); } catch (e) { return a; } };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var txt = function (sel, root) { var e = $(sel, root); return e ? (e.textContent || "").replace(/\s+/g, " ").trim() : ""; };
  var svgOf = function (sel) { var e = $(sel + " svg"); return e ? e.innerHTML : ""; };
  var rows = {};   // anahtar -> { el, sig }
  function ensureRow(key, before, cls) {
    var r = rows[key];
    if (r && r.el.isConnected) return r;
    var el = document.createElement("div");
    el.className = "hpx " + cls; el.setAttribute("data-hpx", key);
    before.parentNode.insertBefore(el, before);
    rows[key] = r = { el: el, sig: "" };
    return r;
  }
  function fire(oldEl) { return function () { try { oldEl.click(); } catch (e) {} }; }
  function setRow(r, html, bind) {
    if (r.sig === html) return;
    r.sig = html; r.el.innerHTML = html;
    if (bind) bind(r.el);
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      r.el.querySelectorAll("[data-w]").forEach(function (e) { e.style.width = e.getAttribute("data-w") + "%"; });
      r.el.querySelectorAll("[data-off]").forEach(function (e) { e.style.strokeDashoffset = e.getAttribute("data-off"); });
    }); });
  }
  var KP = [
    { id: "kpi-all", v: "kpi-total", c: "#3B82F6", bg: "#E8EFFD" },
    { id: "kpi-comp", v: "kpi-comp-val", c: "#10B981", bg: "#DDF5EA" },
    { id: "kpi-min", v: "kpi-min-val", c: "#F59E0B", bg: "#FEF1D4" },
    { id: "kpi-crit", v: "kpi-crit-val", c: "#6B7280", bg: "#EDEFF3" }
  ];
  function buildKpi() {
    var first = $("#kpi-all"); if (!first) return;
    var grid = first.parentElement;
    var tot = parseFloat(txt("#kpi-total")) || 0;
    var items = [];
    KP.forEach(function (k) {
      var old = document.getElementById(k.id); if (!old) return;
      var val = txt("#" + k.v), n = parseFloat(val) || 0;
      var sub = k.id === "kpi-all" ? "" : (tot ? Math.round(n / tot * 100) + "%" : "");
      items.push({ old: old, label: txt(".kpi-label", old), val: val, sub: sub, c: k.c, bg: k.bg, ico: svgOf("#" + k.id + " .kpi-card-icon") });
    });
    var certN = 0, certOrg = 0; // karta basınca açılan Sertifika Yolculuğu ile aynı sayılar / same figures as the certificate journey it opens
    try { certN = NSCS_ZAMAN.reduce(function (a, k) { return a + k.p.reduce(function (b, p) { return b + p.v.length; }, 0); }, 0); certOrg = NSCS_ZAMAN.length; } catch (e) {}
    var cert = { old: null, label: T("Sertifikalar", "Certificates", "الشهادات"), val: String(certN), sub: certN ? certOrg + " " + T("kurum", "organisations", "جهة") : "", c: "#8B5CF6", bg: "#EBE3FB", ico: '<path d="M12 3a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM8 14l-2 7 6-3 6 3-2-7"/>' };
    items.push(cert);
    var r = ensureRow("kp", grid, "hpx-kp");
    var html = items.map(function (x, i) { return '<div class="hpx-c hpx-k" role="button" tabindex="0" data-i="' + i + '" style="--c:' + x.c + ';--bg:' + x.bg + '"><div class="i"><svg viewBox="0 0 24 24">' + x.ico + '</svg></div><div><small>' + esc(x.label) + '</small><b>' + esc(x.val) + '</b>' + (x.sub ? '<em>' + esc(x.sub) + '</em>' : "") + '</div></div>'; }).join("");
    setRow(r, html, function (el) {
      el.querySelectorAll(".hpx-c").forEach(function (c, i) {
        var run = items[i].old ? fire(items[i].old) : function () { try { openCertHub(); } catch (e) {} };
        c.addEventListener("click", run);
        c.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); run(); } });
      });
    });
  }
  var CIRC = 2 * Math.PI * 42;
  var ICONS = [
    [ /kimyasal|chemical|كيم/i, "M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3", "#8B5CF6" ],
    [ /organik|organic|عضوي/i, "M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10ZM2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12", "#10B981" ],
    [ /sivil|civil|دفاع/i, "M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z", "#F97316" ],
    [ /iç denetim|internal|داخلي/i, "M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM9 16l2 2 4-4", "#3B82F6" ],
    [ /departman|department|الأقسام|قسم/i, "M3 21V9l6 4V9l6 4V5h6v16z", "#6366F1" ],
    [ /csr|compliance|الامتثال/i, "M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z", "#EC4899" ],
    [ /isg|hse|güvenlik|safety|السلامة/i, "M2 18a1 1 0 0 0 1 1h18a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1H3a1 1 0 0 0-1 1v2zM10 10V5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v5M4 15v-3a6 6 0 0 1 6-6M14 6a6 6 0 0 1 6 6v3", "#F59E0B" ],
    [ /higg|fem/i, "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18", "#14B8A6" ],
    [ /oeko|tex/i, "M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z", "#06B6D4" ],
    [ /^ik\b|ik denetim|hr audit|^hr\b|insan|الموارد/i, "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75", "#0EA5E9" ],
    [ /çevre|environment|بيئ/i, "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18", "#22C55E" ]
  ];
  function secIcon(title) {
    var s = String(title || "").toLowerCase().replace(/\u0307/g, "");
    for (var i = 0; i < ICONS.length; i++) if (ICONS[i][0].test(s)) return { d: ICONS[i][1], c: ICONS[i][2] || "#F97316" };
    return { d: "M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11", c: "#F97316" };
  }
  function buildSections() {
    var grid = document.getElementById("ring-dashboard-grid"); if (!grid) return;
    var olds = Array.prototype.slice.call(grid.children).filter(function (c) { return c.classList.contains("ring-card"); });
    var items = olds.map(function (old) {
      var t = old.querySelector(".donut3 text"), pct = t ? parseFloat(String(t.textContent).replace(/[%٪s]/g, "").replace(",", ".")) : NaN; // TR "%70", EN "70%"
      if (isNaN(pct)) { var m = (old.textContent || "").match(/(\d+(?:[.,]\d+)?)\s*%/); pct = m ? parseFloat(m[1].replace(",", ".")) : 0; }
      var bs = Array.prototype.map.call(old.querySelectorAll(".sec-legend .sl-row b"), function (e) { return parseFloat(e.textContent) || 0; }), cnt0 = "";
      if (bs.length >= 3) cnt0 = bs[0] + " / " + (bs[0] + bs[1] + bs[2]);
      return { old: old, sc: secIcon(txt(".ring-card-title", old)), title: txt(".ring-card-title", old), pct: Math.max(0, Math.min(100, pct)), icon: txt(".ring-card-icon-badge", old), cnt: cnt0 || txt(".ring-card-count:not(.sec-legend)", old) };
    });
    if (!items.length) return;
    var r = ensureRow("sc", grid, "hpx-sc");
    var html = items.map(function (x, i) {
      return '<div class="hpx-c hpx-s" role="button" tabindex="0" data-i="' + i + '" style="--c:' + x.sc.c + '"><div class="ic"><svg viewBox="0 0 24 24"><path d="' + x.sc.d + '"/></svg></div><b>' + esc(x.title) + '</b><svg viewBox="0 0 100 100"><circle class="tr" cx="50" cy="50" r="42"/><circle class="ar" cx="50" cy="50" r="42" stroke-dasharray="' + CIRC.toFixed(1) + '" stroke-dashoffset="' + CIRC.toFixed(1) + '" data-off="' + (CIRC * (1 - x.pct / 100)).toFixed(1) + '"/><text x="50" y="51" text-anchor="middle" dominant-baseline="middle">' + Math.round(x.pct) + '%</text></svg><em>' + esc(x.cnt) + '</em></div>';
    }).join("");
    setRow(r, html, function (el) {
      el.querySelectorAll(".hpx-c").forEach(function (c, i) {
        var run = fire(items[i].old);
        c.addEventListener("click", run);
        c.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); run(); } });
      });
    });
  }
  var PW = [ [ "kpi-wip-cut", "#F59E0B" ], [ "kpi-wip-sew", "#F97316" ], [ "kpi-wip-qc", "#EF4444" ], [ "kpi-wip-pack", "#10B981" ], [ "kpi-wip-ship", "#6366F1" ] ];
  function buildWip() {
    var first = document.getElementById("kpi-wip-cut"); if (!first) return;
    var grid = first.parentElement;
    var items = PW.map(function (p) {
      var old = document.getElementById(p[0]); if (!old) return null;
      var pctTxt = txt("#" + p[0] + "-pct"), m = pctTxt.match(/(\d+(?:[.,]\d+)?)/), pct = m ? parseFloat(m[1].replace(",", ".")) : (p[0] === "kpi-wip-cut" ? 100 : 0);
      return { old: old, label: txt(".kpi-label", old), val: txt("#" + p[0] + "-val"), pct: Math.max(0, Math.min(100, pct)), note: pctTxt || txt(".kpi-growth-badge", old), c: p[1], ico: svgOf("#" + p[0] + " .kpi-card-icon") };
    }).filter(Boolean);
    var r = ensureRow("pw", grid, "hpx-pw");
    var html = items.map(function (x, i) {
      return '<div class="hpx-c hpx-p" role="button" tabindex="0" data-i="' + i + '" style="--c:' + x.c + '"><div class="t"><div class="i"><svg viewBox="0 0 24 24">' + x.ico + '</svg></div><span>' + esc(x.label) + '</span></div><div class="v">' + esc(x.val) + '</div><div class="hpx-bar"><i data-w="' + x.pct + '"></i></div><div class="s"><i></i>' + esc(x.note) + '</div></div>';
    }).join("");
    setRow(r, html, function (el) {
      el.querySelectorAll(".hpx-c").forEach(function (c, i) {
        var run = fire(items[i].old);
        c.addEventListener("click", run);
        c.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); run(); } });
      });
    });
  }
  function spark(vals, id) {
    if (vals.length < 2) return "";
    var W = 112, H = 40, mx = Math.max.apply(null, vals), mn = Math.min.apply(null, vals), rg = (mx - mn) || 1;
    var pts = vals.map(function (v, i) { return [ i * W / (vals.length - 1), H - 4 - (v - mn) / rg * (H - 10) ]; });
    var d = "M" + pts.map(function (q) { return q[0].toFixed(1) + " " + q[1].toFixed(1); }).join(" L");
    return '<svg viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="none"><path class="fl" d="' + d + " L" + W + " " + H + ' L0 ' + H + 'Z"/><path class="ln" d="' + d + '"/></svg>';
  }
  function nfmt(n) { return Math.round(n).toLocaleString((document.documentElement.lang || "tr") === "ar" ? "ar-EG" : ((document.documentElement.lang || "tr") === "en" ? "en-GB" : "tr-TR")); }
  function buildChemDesign() {
    var first = document.getElementById("kpi-chem-print-stock"); if (!first) return;
    var grid = first.parentElement, ser = [];
    try { ser = _chemMonthlySeries("all") || []; } catch (e) { ser = []; }
    if (!ser.length) return;
    var vals = ser.map(function (r) { return Math.max(0, Number(r.consumed) || 0); });
    var total = vals.reduce(function (a, b) { return a + b; }, 0);
    var cur = vals[vals.length - 1], prev = vals.length > 1 ? vals[vals.length - 2] : 0;
    var lng2 = (document.documentElement.lang || "tr") === "ar" ? "ar-EG" : ((document.documentElement.lang || "tr") === "en" ? "en-GB" : "tr-TR");
    var mlabel = function (per) { var q = per.split("-"); return new Date(+q[0], +q[1] - 1, 1).toLocaleDateString(lng2, { month: "long", year: "numeric" }); };
    var dp = prev > 0 ? Math.round((cur - prev) / prev * 1000) / 10 : null;
    var dTxt = dp == null ? "" : (dp > 0 ? "+" : "") + dp.toLocaleString(lng2) + "% " + (dp > 0 ? "↑" : (dp < 0 ? "↓" : ""));
    var dCol = dp == null ? "#64748B" : (dp > 0 ? "#DC2626" : "#059669");
    var secPct = null, secTitle = "";
    var sc = rows.sc && rows.sc.el ? rows.sc.el.querySelectorAll(".hpx-c") : [];
    for (var i = 0; i < sc.length; i++) { var ti = (sc[i].querySelector("b") || {}).textContent || ""; if (/kimyasal|chemical|كيماو|كيميا/i.test(ti)) { secTitle = ti; secPct = parseFloat((sc[i].querySelector("text") || {}).textContent); break; } }
    var stTxt = secPct == null ? "" : (secPct >= 80 ? T("Uygun", "Compliant", "مطابق") : (secPct >= 50 ? T("Geliştirilmeli", "Needs work", "محتاج تحسين") : T("Kritik", "Critical", "حرج")));
    var stCol = secPct == null ? "#64748B" : (secPct >= 80 ? "#059669" : (secPct >= 50 ? "#D97706" : "#DC2626"));
    var gen = document.getElementById("kpi-chem-general");
    var r = ensureRow("cd", (rows.ch && rows.ch.el.isConnected) ? rows.ch.el : grid, "hpx-cd");
    var drop = '<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>', cal = '<path d="M5 5h14v15H5zM5 10h14M9 3v4M15 3v4"/>', shield = '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5L16 9.5"/>';
    var html =
      '<div class="hpx-c hpx-d" role="button" tabindex="0" data-k="g" style="--c:#2563EB"><div class="i"><svg viewBox="0 0 24 24">' + drop + '</svg></div><div class="m"><small>' + T("Toplam Tüketim", "Total Consumption", "إجمالي الاستهلاك") + '</small><b>' + nfmt(total) + ' <u>kg</u></b><small>' + mlabel(ser[0].period) + " – " + mlabel(ser[ser.length - 1].period) + '</small></div><div class="tr">' + spark(vals) + '<em style="color:#64748B">' + T("Aylık tüketim", "Monthly consumption", "الاستهلاك الشهري") + '</em></div></div>' +
      '<div class="hpx-c hpx-d" role="button" tabindex="0" data-k="g" style="--c:#2563EB"><div class="i"><svg viewBox="0 0 24 24">' + cal + '</svg></div><div class="m"><small>' + (ser[ser.length - 1].period === new Date().getFullYear() + "-" + String(new Date().getMonth() + 1).padStart(2, "0") ? T("Bu Ay", "This Month", "هذا الشهر") : T("Son Dönem", "Latest Period", "آخر فترة")) + '</small><b>' + nfmt(cur) + ' <u>kg</u></b><small>' + mlabel(ser[ser.length - 1].period) + '</small></div><div class="tr">' + spark(vals) + (dTxt ? '<em style="color:' + dCol + '">' + dTxt + "</em>" + T("Geçen Aya Göre", "vs Last Month", "مقارنة بالشهر الماضي") : "") + '</div></div>' +
      (secPct == null ? "" : '<div class="hpx-c hpx-d" role="button" tabindex="0" data-k="s" style="--c:' + stCol + '"><div class="i"><svg viewBox="0 0 24 24">' + shield + '</svg></div><div class="m"><small>' + T("Uyum Durumu", "Compliance Status", "حالة الالتزام") + '</small><b style="color:' + stCol + '">' + stTxt + '</b><div class="hpx-scale"><i data-l="' + Math.max(0, Math.min(100, secPct)) + '"></i></div><div class="sc2"><span>' + esc(secTitle) + '</span><span>%' + Math.round(secPct) + '</span></div></div></div>');
    setRow(r, html, function (el) {
      el.querySelectorAll(".hpx-c").forEach(function (c) {
        var k = c.getAttribute("data-k"), run;
        if (k === "s") { var sec = rows.sc && rows.sc.el ? Array.prototype.filter.call(rows.sc.el.querySelectorAll(".hpx-c"), function (x) { return /kimyasal|chemical|كيماو|كيميا/i.test((x.querySelector("b") || {}).textContent || ""); })[0] : null; run = function () { if (sec) sec.click(); }; }
        else run = gen ? fire(gen) : function () {};
        c.addEventListener("click", run);
        c.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); run(); } });
      });
      requestAnimationFrame(function () { requestAnimationFrame(function () { el.querySelectorAll("[data-l]").forEach(function (e) { e.style.insetInlineStart = e.getAttribute("data-l") + "%"; }); }); });
    });
  }
  var CH = [ [ "kpi-chem-print-stock", "#7C3AED" ], [ "kpi-chem-print-report", "#A78BFA" ], [ "kpi-chem-dye-stock", "#0891B2" ], [ "kpi-chem-dye-report", "#22D3EE" ], [ "kpi-chem-general", "#1A3660" ] ];
  function buildChem() {
    var first = document.getElementById("kpi-chem-print-stock"); if (!first) return;
    var grid = first.parentElement;
    var items = CH.map(function (p) {
      var old = document.getElementById(p[0]); if (!old) return null;
      return { old: old, label: txt(".kpi-label", old), val: txt("#" + p[0] + "-val"), sub: txt("#" + p[0] + "-sub"), c: p[1], ico: svgOf("#" + p[0] + " .kpi-card-icon") };
    }).filter(Boolean);
    var r = ensureRow("ch", grid, "hpx-ch");
    var html = items.map(function (x, i) {
      return '<div class="hpx-c hpx-m" role="button" tabindex="0" data-i="' + i + '" style="--c:' + x.c + '"><div class="i"><svg viewBox="0 0 24 24">' + x.ico + '</svg></div><div><small>' + esc(x.label) + '</small><b>' + esc(x.val) + '</b>' + (x.sub ? '<em>' + esc(x.sub) + '</em>' : "") + '</div></div>';
    }).join("");
    setRow(r, html, function (el) {
      el.querySelectorAll(".hpx-c").forEach(function (c, i) {
        var run = fire(items[i].old);
        c.addEventListener("click", run);
        c.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); run(); } });
      });
    });
  }
  function modeBtn() {
    var h = document.getElementById("home-pro-hero"); if (!h) return;
    var b = h.querySelector(".hp-modebtn"); if (b) b.remove();
  }
  function build() {
    if (!document.getElementById("view-dashboard")) return;
    document.body.classList.toggle("hp-pro", on());
    modeBtn();
    if (!on()) return;
    try { buildKpi(); buildSections(); buildWip(); buildChemDesign(); buildChem(); } catch (e) { console.warn("homepro-cards", e); document.body.classList.remove("hp-pro"); }
  }
  function apply() { document.body.classList.toggle("hp-pro", on()); if (on()) { Object.keys(rows).forEach(function (k) { rows[k].sig = ""; }); } build(); }
  var timer = null;
  function sched() { clearTimeout(timer); timer = setTimeout(build, 160); }
  function boot() {
    build();
    var v = document.getElementById("view-dashboard");
    if (v && window.MutationObserver) {
      var mo = new MutationObserver(function (muts) {
        for (var i = 0; i < muts.length; i++) { var t = muts[i].target; if (t && t.closest && t.closest(".hpx")) continue; if (t && t.nodeType === 1 && (t.classList.contains("hpx") || t.classList.contains("hp-hero"))) continue; sched(); return; }
      });
      mo.observe(v, { childList: true, subtree: true, characterData: true });
    }
    setInterval(build, 4000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(boot, 50); }); else setTimeout(boot, 50);
})();
