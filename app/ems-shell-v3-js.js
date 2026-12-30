(function EMSShell() {
  "use strict";
  try {
    const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
    const T = (a, b, c) => {
      try {
        return t3(a, b, c);
      } catch (e) {
        return a;
      }
    };
    const OV = ".modal-overlay, .qa-dept-overlay";
    const ICON = {
      back: '<svg viewBox="0 0 24 24"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
      fwd: '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
      home: '<svg viewBox="0 0 24 24"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
      menu: '<svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',
      chev: '<svg class="sep" viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg>'
    };
    const bar = document.createElement("div");
    bar.id = "ems-topbar";
    bar.setAttribute("role", "banner");
    bar.innerHTML = '<button class="etb-burger" id="etb-burger" type="button">' + ICON.menu + "</button>" + '<div class="etb-nav" role="group"><button class="etb-btn" id="etb-back" type="button">' + ICON.back + "</button>" + '<button class="etb-btn" id="etb-fwd" type="button">' + ICON.fwd + "</button>" + '<button class="etb-btn etb-home" id="etb-home" type="button">' + ICON.home + "</button></div>" + '<nav class="etb-crumbs" id="etb-crumbs" aria-label="Sayfa yolu"></nav><div class="etb-right" id="etb-right"></div>';
    document.body.insertBefore(bar, document.body.firstChild);
    if (/\/yeni\//.test(location.pathname)) {
      const chip = document.createElement("span");
      chip.textContent = "ÖNİZLEME";
      chip.title = "Yeni arayüz önizlemesi — gerçek site değildir";
      chip.style.cssText = "flex:none;background:#C8A44A;color:#1a1405;font-weight:800;font-size:11px;letter-spacing:.08em;padding:4px 10px;border-radius:99px";
      bar.insertBefore(chip, bar.querySelector(".etb-crumbs"));
    }
    const right = $("#etb-right");
    const MOVE = [ "lang-switcher", "header-date-badge" ].map(id => {
      const el = document.getElementById(id);
      return el ? {
        el: el,
        parent: el.parentNode,
        next: el.nextSibling
      } : null;
    }).filter(Boolean);
    function placeControls(appOn) {
      MOVE.forEach(m => {
        if (appOn && m.el.parentNode !== right) right.appendChild(m.el); else if (!appOn && m.el.parentNode === right) m.parent.insertBefore(m.el, m.next && m.next.parentNode === m.parent ? m.next : null);
      });
    }
    const HS = {
      i: 0,
      max: 0
    };
    const _ps = history.pushState, _rs = history.replaceState;
    history.pushState = function(s, t, u) {
      HS.i++;
      HS.max = HS.i;
      return _ps.call(history, Object.assign({}, s || {}, {
        _i: HS.i
      }), t, u);
    };
    history.replaceState = function(s, t, u) {
      return _rs.call(history, Object.assign({}, s || {}, {
        _i: HS.i
      }), t, u);
    };
    let replaying = false;
    window.addEventListener("popstate", e => {
      replaying = true;
      setTimeout(() => {
        replaying = false;
      }, 500);
      HS.i = e.state && typeof e.state._i === "number" ? e.state._i : 0;
      setTimeout(refresh, 80);
    });
    let lastCall = null;
    // Aynı pencere içindeki alt ekranlar da geçmişe yazılır; böylece "Geri" tam bir adım geri gider /
    // Sub-screens inside the same window are written to history too, so "Back" goes exactly one step back
    const SUBVIEW = /^open(MainDepartmentDetail|LegalFolder|DeptAudit(Detail|List|Reports|Monthly|Weekly))$/;
    const ALLOW = {};
    Object.getOwnPropertyNames(window).forEach(n => {
      if (!/^open[A-Z]/.test(n)) return;
      const f = window[n];
      if (typeof f !== "function" || f.__ems) return;
      const w = function() {
        const a = Array.prototype.slice.call(arguments);
        let before = null;
        try {
          before = _lastPushedViewName;
        } catch (e) {}
        lastCall = {
          n: n,
          a: a,
          t: Date.now(),
          before: before
        };
        const top0 = SUBVIEW.test(n) && !replaying ? topOverlay() : null;
        const r = f.apply(this, arguments);
        if (top0) setTimeout(() => {
          try {
            if (replaying || _handlingPopstate) return;
            const top1 = topOverlay();
            if (!top1 || top1 !== top0 || !top1.id) return;
            // Pencere az önce açıldıysa açılış kaydı zaten yazıldı (çift kayıt olmasın) / window just opened: its entry already exists
            if (Date.now() - (top1._emsOpenedAt || 0) < 600) return;
            const params = { fn: n };
            const pa = prim(a);
            if (pa.length) params.a = JSON.stringify(pa);
            if (n === "openLegalFolder" && typeof currentDocLibraryStore === "string" && currentDocLibraryStore) params.store = currentDocLibraryStore;
            _lastPushedViewName = null;
            saveLastView("ov_" + top1.id, params);
          } catch (e) {}
        }, 40);
        return r;
      };
      w.__ems = 1;
      ALLOW[n] = f;
      try {
        window[n] = w;
      } catch (e) {}
    });
    const prim = a => a.filter(x => x === undefined || x === null || [ "string", "number", "boolean" ].indexOf(typeof x) > -1);
    const POPUP = id => id === "site-announcement-popup" || id === "viewer-welcome-modal" || id === "cert-photo-lightbox" || id === "office-file-preview-modal" || id === "advisor-meeting-modal" || id === "user-management-modal" || id === "pending-approvals-modal" || id === "backup-history-modal" || id === "finance-modal" || id === "ann-fx-modal";
    function closeAllOverlays() {
      $$(".modal-overlay.open, .qa-dept-overlay.open").forEach(el => {
        if (!POPUP(el.id)) el.classList.remove("open");
      });
    }
    function topOverlay() {
      const open = $$(OV).filter(el => !POPUP(el.id) && el.classList.contains("open") && getComputedStyle(el).display !== "none");
      if (!open.length) return null;
      return open.sort((a, b) => (parseInt(getComputedStyle(a).zIndex) || 0) - (parseInt(getComputedStyle(b).zIndex) || 0)).pop();
    }
    function onOpen(el) {
      if (replaying || POPUP(el.id)) return;
      const lc = lastCall && Date.now() - lastCall.t < 700 ? lastCall : null;
      setTimeout(() => {
        try {
          if (replaying || _handlingPopstate || !el.classList.contains("open") || !el.id) return;
          if (lc && lc.before !== _lastPushedViewName) return;
          const params = {};
          if (lc && ALLOW[lc.n]) {
            params.fn = lc.n;
            const a = prim(lc.a);
            if (a.length) params.a = JSON.stringify(a);
          }
          // Açan fonksiyon bilinmiyorsa kayıt yazılmaz (pencerenin kendi kaydı geçerli kalır); aksi halde yenilemede boş pencere açılırdı /
          // No entry when the opener is unknown (the window's own record stays valid); otherwise a refresh would open an empty window
          if (!params.fn) return;
          saveLastView("ov_" + el.id, params);
        } catch (e) {}
      }, 0);
    }
    const mo = new MutationObserver(muts => {
      muts.forEach(m => {
        const el = m.target;
        if (!el.matches || !el.matches(OV)) return;
        const was = /\bopen\b/.test(m.oldValue || "");
        const is = el.classList.contains("open");
        if (!was && is) {
          el._emsOpenedAt = Date.now();
          onOpen(el);
        }
      });
      refresh();
    });
    $$(OV).forEach(el => mo.observe(el, {
      attributes: true,
      attributeFilter: [ "class" ],
      attributeOldValue: true
    }));
    const asv = window._applySavedView;
    if (typeof asv === "function") {
      window._applySavedView = function(saved) {
        try {
          if (saved && saved.name && /^ov_/.test(saved.name) && currentUserIsNamedAccount) {
            closeAllOverlays();
            return openOv(saved);
          } else {
            closeAllOverlays();
          }
        } catch (e) {}
        return asv.apply(this, arguments);
      };
    }
    function openOv(saved) {
      const p = saved.params || {}, id = saved.name.slice(3), el = document.getElementById(id);
      replaying = true;
      try {
        // Klasör alt ekranı: önce kütüphanenin kendisi açılır, yoksa başlıksız boş pencere kalırdı / folder sub-view: open the library itself first, otherwise an untitled empty window was left
        if (p.fn === "openLegalFolder" && ALLOW.openDocumentLibrary) {
          const st = p.store || "legal";
          ALLOW.openDocumentLibrary(st);
          if (typeof currentDocLibraryStore !== "string" || currentDocLibraryStore !== st) return;
        }
        if (p.fn && ALLOW[p.fn]) {
          let a = [];
          try {
            a = JSON.parse(p.a || "[]");
          } catch (e) {}
          ALLOW[p.fn].apply(null, a.map(x => x === null ? undefined : x));
          if (el && SUBVIEW.test(p.fn) && !el.classList.contains("open")) el.classList.add("open");
        } // Açıcı fonksiyonu bilinmeyen pencere, içeriksiz (boş) açılmaz; ana sayfada kalınır / a window whose opener is unknown is never opened empty; stay on the home page
      } finally {
        setTimeout(() => {
          replaying = false;
        }, 200);
      }
    }
    const sideNav = document.getElementById("side-nav");
    if (sideNav) sideNav.addEventListener("click", e => {
      const it = e.target.closest(".side-nav-item");
      if (!it) return;
      const oc = it.getAttribute("onclick") || "";
      if (/open[A-Z]|goHome|Modal\(|renderPending/.test(oc)) closeAllOverlays();
    }, true);
    $("#etb-back").onclick = () => {
      if (typeof _qmsIsOpen === "function" && _qmsIsOpen() && _qmsHistIdx > 0) { _qmsNav(-1); return; }
      const t0 = topOverlay(), simple = !!(t0 && document.body.classList.contains("visitor-mode") && /^(about-fullpage-overlay|company-profile-overlay|qa-dept-info-overlay)$/.test(t0.id));
      if (HS.i > 0) history.back();
      // Geçmişte yinelenen kayıt kalmışsa sayfa açık kalır; basit ziyaretçi sayfalarında tek basışta kapat /
      // If a duplicate history entry left the page open, close simple visitor pages on a single press
      if (simple) setTimeout(() => {
        try {
          if (topOverlay() === t0 && t0.classList.contains("open")) closeAllOverlays();
        } catch (e) {}
      }, 450);
    };
    // ── TUTARLI GERİ / ANASAYFA / CONSISTENT BACK / HOME ──
    // Tüm ekranlardaki "Geri" düğmeleri bir önceki ekrana (tarayıcı geri tuşuyla aynı) döner; "Anasayfa" düğmeleri her
    // yerde ana sayfaya gider. Geçmiş yoksa (sayfa doğrudan açıldıysa) düğmenin kendi davranışı çalışır.
    // Denetim formu kendi geri mantığını (kaydedilmemiş veri onayı) kullanır. /
    // Every screen's "Back" goes to the previous screen (same as the browser back button); every "Home" goes to the home
    // page. Without history (page opened directly) the button's own behaviour runs. The audit form keeps its own back logic.
    const NAV_BACK_SKIP = { "dept-audit-modal": 1, "daily-audit-form-modal": 1 };
    const BODY_BACK = /^(backFromDepartmentChecklist|closeMainDepartmentDetail|closeLegalFolder)\(/;
    const isHomeBtn = b => /title:btn_home/.test(b.getAttribute("data-i18n-attr") || "") || /^Anasayfa\b/.test(b.getAttribute("title") || "");
    const isBackBtn = b => /title:btn_back/.test(b.getAttribute("data-i18n-attr") || "") || /^Geri\b/.test(b.getAttribute("title") || "") || BODY_BACK.test(b.getAttribute("onclick") || "");
    window._emsNavRefresh = () => { try { refresh(); } catch (e) {} };
    window._emsNavCanBack = () => HS.i > 0;
    window._emsNavBack = () => { if (HS.i > 0) { history.back(); return true; } return false; };
    document.addEventListener("click", e => {
      const b = e.target && e.target.closest ? e.target.closest("button") : null;
      if (!b || b.id === "etb-back" || b.id === "etb-home" || b.id === "etb-fwd") return;
      const ov = b.closest(OV);
      if (!ov) return;
      const inHeader = !!b.closest(".modal-header, .modal-close-group, .qa-dept-overlay-header");
      if (inHeader && isHomeBtn(b)) {
        e.preventDefault();
        e.stopImmediatePropagation();
        try { goHome(); } catch (x) {}
        closeAllOverlays();
        return;
      }
      if ((inHeader || BODY_BACK.test(b.getAttribute("onclick") || "")) && isBackBtn(b) && !NAV_BACK_SKIP[ov.id] && HS.i > 0) {
        e.preventDefault();
        e.stopImmediatePropagation();
        history.back();
      }
    }, true);
    $("#etb-fwd").onclick = () => {
      if (typeof _qmsIsOpen === "function" && _qmsIsOpen() && _qmsHistIdx < _qmsHist.length - 1) { _qmsNav(1); return; }
      if (HS.i < HS.max) history.forward();
    };
    $("#etb-home").onclick = () => {
      // Ana sayfa simgesi: pencere açıksa ana sayfaya götürür; zaten ana sayfadaysa en üste çıkarıp sayfayı yeniler (kullanıcı kuralı 19.11.2026) / home icon: from a window it goes home; if already home it scrolls to the very top and refreshes the page
      let wasHome = true;
      try { wasHome = !document.querySelector('.modal-overlay.open, .qa-dept-overlay.open, [id$="-overlay"].open, [id$="-fullpage"].open'); if (wasHome && typeof _qmsIsOpen === "function" && _qmsIsOpen()) wasHome = false; } catch (e) {}
      try {
        goHome();
      } catch (e) {}
      const top0 = () => {
        try { window.scrollTo(0, 0); } catch (e) {}
        try { document.documentElement.scrollTop = 0; document.body.scrollTop = 0; } catch (e) {}
        const mc = $(".main-content");
        if (mc) mc.scrollTop = 0;
      };
      top0();
      setTimeout(top0, 80);
      if (wasHome) {
        try { clearLastView(true); } catch (e) {}
        setTimeout(() => { location.reload(); }, 160);
      }
    };
    $("#etb-burger").onclick = () => {
      try {
        toggleMobileSidebar();
      } catch (e) {}
    };
    document.addEventListener("keydown", e => {
      if (!e.altKey) return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        $("#etb-back").click();
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        $("#etb-fwd").click();
      }
    });
    const IC = {
      home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
      building: '<path d="M4 21V5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v16"/><path d="M14 9h5a1 1 0 0 1 1 1v11"/><path d="M8 8h2M8 12h2M8 16h2M17 13h1M17 17h1"/><path d="M2 21h20"/>',
      users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14.2c2.9 0 4.5 1.9 4.5 4.8"/>',
      award: '<circle cx="12" cy="9" r="6"/><path d="m8.5 14.5-1.5 7 5-2.5 5 2.5-1.5-7"/>',
      team: '<circle cx="12" cy="7" r="3.2"/><circle cx="5.5" cy="10" r="2.5"/><circle cx="18.5" cy="10" r="2.5"/><path d="M6.5 20c0-3.3 2.5-5.5 5.5-5.5s5.5 2.2 5.5 5.5M1.5 19c0-2.2 1.6-3.8 4-3.8M22.5 19c0-2.2-1.6-3.8-4-3.8"/>',
      factory: '<path d="M3 21V9l6 4V9l6 4V5h4a2 2 0 0 1 2 2v14z"/><path d="M7 17h2M12 17h2M17 17h2"/>',
      globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>',
      leaf: '<path d="M11 20A7 7 0 0 1 4 13c0-6 6-9 16-9 0 10-3 16-9 16z"/><path d="M4 20c2-5 5-8 10-10"/>',
      tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.3"/>',
      list: '<path d="M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
      book: '<path d="M4 4a2 2 0 0 1 2-2h13v18H6a2 2 0 0 0-2 2z"/><path d="M4 22V4"/>',
      scale: '<path d="M12 3v18M6 21h12M5 7h14"/><path d="M5 7 2 14a4 4 0 0 0 6 0zM19 7l-3 7a4 4 0 0 0 6 0z"/>',
      form: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
      chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
      video: '<rect x="2.5" y="5" width="13" height="14" rx="2"/><path d="m15.5 10 6-3v10l-6-3"/>',
      cap: '<path d="M22 9 12 4 2 9l10 5 10-5z"/><path d="M6 11.5V16c0 1.6 2.7 3 6 3s6-1.4 6-3v-4.5"/><path d="M22 9v6"/>',
      yarn: '<circle cx="12" cy="12" r="9"/><path d="M3.6 9.5c5.4.4 9.6 2.6 16.6.4M4.4 15.5c4.6-2 9.2-.6 15 1.6M9 3.6c-1.4 5.8.2 11.2 6 16.6"/>',
      drop: '<path d="M12 2.7c3.5 4 6 7 6 10.3a6 6 0 0 1-12 0C6 9.7 8.5 6.7 12 2.7z"/>',
      scis: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12"/>',
      print: '<path d="M6 9V2.5h12V9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="7.5"/>',
      needle: '<path d="M20.5 3.5 6 18"/><path d="M15.5 3.2a2.4 2.4 0 0 1 5.3 5.3"/><path d="M6 18c-1.2 1.6-2.4 1.8-3 2.6.9.2 2.6.2 4.1-1.2"/>',
      spool: '<path d="M6 3h12M6 21h12M8 3v18M16 3v18"/><path d="m8 7.5 8 2M8 12l8 2M8 16.5l8 2"/>',
      qc: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/><path d="m8.2 11 2 2 3.6-4"/>',
      pkg: '<path d="M21 8 12 3 3 8v8l9 5 9-5V8z"/><path d="M3.3 7.6 12 12.2l8.7-4.6M12 22V12.2"/>',
      truck: '<rect x="1.5" y="6" width="13" height="10" rx="1"/><path d="M14.5 9h4.2l2.8 3.2V16h-7V9z"/><circle cx="6" cy="18" r="2"/><circle cx="17.5" cy="18" r="2"/>',
      hat: '<path d="M5 15v-2a7 7 0 0 1 14 0v2"/><path d="M2.5 15h19v3.5h-19z"/><path d="M10 6.5v6M14 6.5v6"/>',
      flame: '<path d="M12 2c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-4-1-6 1-9z"/>',
      cal: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/>',
      file: '<path d="M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7z"/><path d="M14 2v5h5M9 13h6M9 17h6"/>',
      flask: '<path d="M9 2h6M10 2v7l-5.5 10a2 2 0 0 0 1.8 3h11.4a2 2 0 0 0 1.8-3L14 9V2"/><path d="M7 15h10"/>',
      bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 7 3 9H3c0-2 3-2 3-9"/><path d="M10 21a2 2 0 0 0 4 0"/>',
      save: '<path d="M5 3h11l4 4v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M8 3v5h8V3M8 21v-7h8v7"/>',
      upload: '<path d="M12 16V4m-5 5 5-5 5 5M4 20h16"/>',
      history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
      eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
      alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
      zap: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
      wrench: '<path d="M14.5 6.5a4 4 0 0 0 5 5L21 13l-8 8-4-4 8-8z" transform="translate(-1 -1)"/><path d="m3 21 5-5"/>',
      utensils: '<path d="M6 3v8a2 2 0 0 0 2 2v8M10 3v8a2 2 0 0 1-2 2M6 7h4M17 3c-2 1.5-3 4-3 7 0 2 1 3 3 3v8"/>',
      forklift: '<path d="M3 17V6h6v11M9 9h4v8M3 17h10"/><circle cx="6" cy="19" r="2"/><circle cx="12" cy="19" r="2"/><path d="M17 4v14M17 8h4M17 12h4"/>',
      broom: '<path d="m14 4 6 6M4 20l4-1 7-7-3-3-7 7z"/>',
      shirt: '<path d="M8 3 3 6l2 4 3-1v12h8V9l3 1 2-4-5-3c-.5 1.5-2 2.5-4 2.5S8.5 4.5 8 3z"/>',
      pants: '<path d="M7 3h10l2 18h-5.2L12 11l-1.8 10H5z"/><path d="M7.4 7h9.2M12 7v4"/>',
      bag: '<path d="M5 8h14l-1.2 12.1a1 1 0 0 1-1 .9H7.2a1 1 0 0 1-1-.9z"/><path d="M9 10V6.5a3 3 0 0 1 6 0V10"/>',
      check: '<path d="m5 12 5 5 9-10"/>',
      clip: '<rect x="8" y="2.5" width="8" height="4" rx="1"/><path d="M16 4.5h2a2 2 0 0 1 2 2V20a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6.5a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>',
      shield: '<path d="M12 3l8 3v6c0 4.5-3.2 8.3-8 9-4.8-.7-8-4.5-8-9V6l8-3z"/>',
      info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
      x: '<path d="M6 6l12 12M18 6 6 18"/>',
      clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
      camera: '<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="3.5"/>',
      pin: '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
      mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
      phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
      folder: '<path d="M3 6a2 2 0 0 1 2-2h4l2 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
      recycle: '<path d="M7 19H4l3-5M17 5h3l-3 5"/><path d="M12 4 9 9h6z"/><path d="M6 14h12"/>',
      keyboard: '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>',
      gem: '<path d="M6 3h12l4 6-10 12L2 9z"/><path d="M2 9h20M9 3l3 18M15 3l-3 18"/>',
      lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
      wind: '<path d="M3 8h11a3 3 0 1 0-3-3"/><path d="M3 12h16a3 3 0 1 1-3 3"/><path d="M3 16h7"/>',
      spiral: '<path d="M12 12a1.5 1.5 0 1 1 1.5 1.5A3.5 3.5 0 1 1 17 10a5.5 5.5 0 1 1-5.5-5.5A7.5 7.5 0 1 1 4.5 12"/>',
      comb: '<path d="M3 8h18v3H3z"/><path d="M5 11v8M8.5 11v8M12 11v8M15.5 11v8M19 11v8"/>',
      loop: '<path d="M2 15c3 0 4-8 8-8s4 10 0 10-2-8 4-8 6 6 8 6"/>',
      sfpin: '<path d="M5 19a3 3 0 1 1 4.2-4.2L19 5a2 2 0 1 1 .8 2.6L10 17"/><circle cx="7" cy="17" r="1"/>',
      bulb: '<path d="M9 18h6"/><path d="M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.4 1.1 2.2V16h5v-.0c0-.8.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>',
      bottle: '<path d="M10 2h4v3h-4z"/><path d="M9 5h6l1 3v12a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V8z"/><path d="M8 12h8"/>',
      idcard: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><circle cx="8.5" cy="11" r="2"/><path d="M5.5 16c.6-1.6 1.7-2.3 3-2.3s2.4.7 3 2.3M14 10h4.5M14 14h3.5"/>'
    };
    window.EMS_NAV_ICONS = IC;
    try { if (typeof _applyNavIcons === "function") _applyNavIcons(); } catch (e) {}
    const EMO = {
      "🌬": "wind",
      "🌀": "spiral",
      "🪮": "comb",
      "➰": "loop",
      "🧷": "sfpin",
      "🧴": "bottle",
      "💡": "bulb",
      "🧼": "drop",
      "🏠": "home",
      "🏢": "building",
      "👥": "users",
      "🏅": "award",
      "👨‍👩‍👧‍👦": "team",
      "🏭": "factory",
      "🌐": "globe",
      "🌾": "leaf",
      "🌱": "leaf",
      "🏷": "tag",
      "🛍": "bag",
      "📋": "clip",
      "📘": "book",
      "⚖": "scale",
      "📝": "form",
      "📈": "chart",
      "📊": "chart",
      "🎬": "video",
      "🎓": "cap",
      "🧶": "yarn",
      "🎨": "drop",
      "✂": "scis",
      "🖨": "print",
      "🪡": "needle",
      "🧵": "spool",
      "🔍": "qc",
      "📦": "pkg",
      "🚚": "truck",
      "🦺": "hat",
      "🧯": "flame",
      "📅": "cal",
      "📆": "cal",
      "📑": "file",
      "📄": "file",
      "🧪": "flask",
      "🔔": "bell",
      "💾": "save",
      "📤": "upload",
      "☁": "history",
      "🕘": "history",
      "🔄": "history",
      "🕵": "eye",
      "💧": "drop",
      "🚨": "alert",
      "🚿": "drop",
      "🚜": "forklift",
      "🧹": "broom",
      "⚡": "zap",
      "🍽": "utensils",
      "🛠": "wrench",
      "🌍": "globe",
      "👕": "shirt",
      "✅": "check",
      "🛡": "shield",
      "👤": "users",
      "🧭": "globe",
      "🔥": "flame",
      "ℹ": "info",
      "❌": "x",
      "⏳": "clock",
      "📷": "camera",
      "📍": "pin",
      "✉": "mail",
      "📞": "phone",
      "📁": "folder",
      "♻": "recycle",
      "⌨": "keyboard",
      "🔒": "lock",
      "🗓": "cal",
      "📢": "bell",
      "⭐": "award",
      "🔗": "file",
      "📖": "book",
      "💎": "gem",
      "🤝": "users",
      "💡": "zap",
      "🔬": "flask",
      "📸": "camera",
      "🏆": "award",
      "🚀": "zap",
      "🌟": "award",
      "🎯": "qc",
      "🌿": "leaf",
      "🌳": "leaf",
      "🏗": "factory",
      "🧬": "flask",
      "📌": "pin",
      "🖼": "camera",
      "⚠": "alert",
      "🛂": "idcard",
      "👖": "pants"
    };
    const svg = k => '<svg viewBox="0 0 24 24" aria-hidden="true">' + IC[k] + "</svg>";
    const iconOf = e => EMO[(e || "").replace(/\uFE0F/g, "").trim()] || null;
    const LEAD = /^\s*((?:\p{Extended_Pictographic}|\u200d|\uFE0F)+)\s*/u;
    const ONLY = /^\s*((?:\p{Extended_Pictographic}|\u200d|\uFE0F)+)\s*$/u;
    function iconify() {
      try {
        $$("#side-nav .nav-emoji, #team-side-nav .nav-emoji").forEach(el => {
          if (el.dataset.emsI) return;
          const lbl = el.parentElement && el.parentElement.querySelector("[data-i18n]");
          let k = iconOf(el.textContent);
          if (lbl && lbl.dataset.i18n === "nav_about") k = "info";
          const TK = {
            team_tab_dashboard: "chart",
            team_dept_env: "flask",
            team_dept_hse: "hat",
            team_dept_data: "keyboard",
            team_dept_doc: "folder",
            team_dept_social: "users",
            team_q1_short: "cal",
            team_q2_short: "cal",
            team_q3_short: "cal",
            team_q4_short: "cal",
            team_tab_usermgmt: "users"
          };
          if (lbl && TK[lbl.dataset.i18n]) k = TK[lbl.dataset.i18n];
          if (!k) k = "list";
          el.innerHTML = svg(k);
          el.dataset.emsI = "1";
        });
        $$("#view-dashboard, .modal-overlay.open, .qa-dept-overlay.open, footer.site-footer, .visitor-home-cards, .announcement-admin-fab").forEach(root => {
          const list = root.matches(".announcement-admin-fab") ? [ root ] : root.querySelectorAll("span, div, button, i, b");
          list.forEach(el => {
            if (el.children.length || !el.textContent || el.textContent.length > 12) return;
            const m = el.textContent.match(ONLY);
            if (!m) return;
            let k = iconOf(m[1]);
            const pgb = el.parentElement && getComputedStyle(el.parentElement).backgroundImage;
            if (!k && pgb && pgb.indexOf("gradient") > -1) k = "award";
            if (el.closest && el.closest("#team-page-root")) {
              const sc = el.closest('[class*="card"]');
              const tx = sc ? sc.textContent.toUpperCase() : "";
              if (/GÜVENL|SAFETY|HSE|السلامة/.test(tx)) k = "hat"; else if (/KİMYA|CHEM|الكيم/.test(tx)) k = "flask"; else if (/DATA|VERİ|البيانات/.test(tx)) k = "keyboard"; else if (/DÖKÜMAN|DOCUM|التوثيق/.test(tx)) k = "folder"; else if (/İLERLEME|PROGRESS|التقدم/.test(tx)) k = "chart";
            }
            if (!k) return;
            el.innerHTML = '<span class="ems-svgi">' + svg(k) + "</span>";
            const pb = el.parentElement && getComputedStyle(el.parentElement).backgroundImage;
            if (pb && pb.indexOf("gradient") > -1 || getComputedStyle(el).backgroundImage.indexOf("gradient") > -1) el.firstChild.classList.add("ems-on-grad");
          });
        });
        $$(".modal-title, .page-section-title > span").forEach(el => {
          if (el.querySelector(":scope > .ems-ti")) return;
          const tn = Array.from(el.childNodes).find(n => n.nodeType === 3 && n.textContent.trim());
          if (!tn) return;
          const m = tn.textContent.match(LEAD);
          if (!m) return;
          const k = iconOf(m[1]);
          if (!k) return;
          tn.textContent = tn.textContent.replace(LEAD, "");
          const s = document.createElement("span");
          s.className = "ems-ti";
          s.innerHTML = svg(k);
          el.insertBefore(s, el.firstChild);
        });
      } catch (e) {}
    }
    // Genel kutucuk (customer-kpi) → ana sayfa kartı dönüştürücüsü / generic stat-tile → home-card upgrader
    const KPI_ICONS = [ [ /toplam|total|إجمالي/i, "📋" ], [ /tamam|alındı|completed|received|kapan|closed|مكتمل|مغلق|uyum|compliance|الامتثال/i, "✅" ], [ /devam|progress|قيد/i, "⏳" ], [ /başlan|başvuru|not started|not applied|لم يبدأ|لم يتم/i, "❌" ], [ /bulgu|finding|ملاحظ|نتائج/i, "🕵" ], [ /kanıt|evidence|دليل/i, "📑" ], [ /denetim|audit|تدقيق/i, "📅" ], [ /kritik|critical|termin|حرج/i, "🚨" ] ];
    // Satırdaki kutucuklar sınıflandırılabiliyorsa (Toplam + Tamamlanan/Devam/Başlanmadı[Açık]) ana sayfadaki kartın aynısı çizilir:
    // başlık + halka + alt liste (adet ve yüzde). Aksi halde eski sade halka kalır.
    // If a row can be classified (Total + Done/In progress/Not started[Open]) the exact home-page card is drawn: title + donut + legend (count and %).
    function _kpiKind(title) {
      const t = title.toLocaleLowerCase("tr");
      if (/%|oran|rate|completion|compliance|uyum|skor|score|tamamlanma|نسبة|إنجاز|الامتثال/.test(t)) return "ratio";
      if (/toplam|total|إجمالي/.test(t)) return "total";
      if (/devam|progress|قيد|جارٍ|kapsam dışı|n\/a|خارج النطاق/.test(t)) return "prog";
      if (/başlanma|yapılmad|not done|başvuru|not started|not applied|لسه|ماتقدمش|açık|open|kritik|critical|مفتوح|حرج|uygunsuz|non-conform|غير مطابق/.test(t)) return "ns";
      if (/tamam|kapan|closed|completed|received|alındı|uygun|compliant|مكتمل|مغلق|تم الاستلام|مطابق/.test(t)) return "done";
      return "";
    }
    function _kpiRichRow(row) {
      const tiles = Array.from(row.querySelectorAll(":scope > .customer-kpi:not(.kpi-conv)"));
      if (!tiles.length || row.querySelector(":scope > .kpi-conv")) return false;
      const info = tiles.map(el => {
        const lab = el.querySelector(".customer-kpi-label"), val = el.querySelector(".customer-kpi-val");
        if (!lab || !val) return null;
        const title = lab.textContent.replace(/\s+/g, " ").trim().replace(/^[^\p{L}\p{N}%]+/u, "");
        const pe = val.querySelector(".kpi-val-pct");
        const vt = val.textContent.replace(pe ? pe.textContent : "", "").replace(/\s+/g, " ").trim();
        const kind = _kpiKind(title);
        const n = kind === "ratio" ? null : parseInt(vt.replace(/[^\d]/g, ""), 10);
        return { el, title, kind, n: isFinite(n) ? n : null };
      });
      if (info.some(x => !x)) return false;
      const get = k => info.find(x => x.kind === k);
      const tot = get("total"), dn = get("done"), pg = get("prog"), ns = get("ns");
      if (!tot || tot.n === null || !(dn || pg || ns)) return false;
      const T = tot.n, D = dn && dn.n || 0, P = pg && pg.n || 0, N = ns && ns.n || 0;
      const seg = [ D, P, N ], P3 = _pctSet(T, seg);
      const DK = "#1B2A4A", MID = "#9aa1ac", RD = "#E11D2E";
      const cap = s => { s = String(s).toLocaleLowerCase(currentLang === "tr" ? "tr" : undefined); return s.charAt(0).toLocaleUpperCase(currentLang === "tr" ? "tr" : undefined) + s.slice(1); };
      const lD = dn ? cap(dn.title) : t3("Tamamlanan", "Completed", "مكتمل"), lP = pg ? cap(pg.title) : t3("Devam eden", "In progress", "قيد التنفيذ"), lN = ns ? cap(ns.title) : t3("Başlanmayan", "Not started", "لسه ما بدأش"), lO = t3("Diğer", "Others", "أخرى");
      const rowH = (col, lbl, v, pc) => '<div class="sl-row"><small class="dot" style="background:' + col + "; box-shadow:inset 0 0 0 10px " + col + '"></small><span>' + lbl + "</span><b>" + v + "</b><em>" + fmtPct(pc) + "</em></div>";
      const leg3 = rowH(DK, lD, D, P3[0]) + rowH(MID, lP, P, P3[1]) + rowH(RD, lN, N, P3[2]);
      const one = (part, col, k, sub, lbl) => ({ ring: _donut1Svg(part, T, col, fmtPct(P3[k]), sub), legend: rowH(col, lbl, part, P3[k]) + rowH("#d7dbe1", lO, T - part, 100 - P3[k]) });
      const SB = (x, def) => { const u = x ? x.title.toLocaleUpperCase(currentLang === "tr" ? "tr" : undefined) : ""; return u && u.length <= 10 ? u : def; };
      const icons = { total: "📋", done: "✅", prog: "⏳", ns: "❌", ratio: "🎯" };
      info.forEach(x => {
        let c = null;
        if (x.kind === "total") c = { ring: _donut3Svg(seg, 0, T, t3("TOPLAM", "TOTAL", "الإجمالي")), legend: leg3 };
        else if (x.kind === "done") c = one(D, DK, 0, SB(dn, t3("TAMAMLANDI", "DONE", "مكتمل")), lD);
        else if (x.kind === "prog") c = one(P, MID, 1, SB(pg, t3("DEVAM", "ACTIVE", "جارٍ")), lP);
        else if (x.kind === "ns") c = one(N, RD, 2, SB(ns, t3("BAŞLANMADI", "PENDING", "معلّق")), lN);
        else if (x.kind === "ratio") c = { ring: _donut3Svg(seg, P3[0]), legend: leg3 };
        if (!c) return;
        const el = x.el, clickable = el.getAttribute("onclick"), act = el.classList.contains("active-filter");
        el.className = "ring-card sec-donut-card kpi-conv" + (act ? " active-filter" : "");
        el.removeAttribute("style");
        el.style.setProperty("--ring-c1", DK);
        el.style.setProperty("--ring-glow", DK);
        if (!clickable) el.style.cursor = "default";
        el.innerHTML = '<div class="ring-card-icon-badge">' + (icons[x.kind] || "📋") + '</div><div class="ring-card-title">' + x.title.replace(/</g, "&lt;") + "</div>" + c.ring + '<div class="ring-card-count sec-legend">' + c.legend + "</div>";
      });
      return true;
    }
    function upgradeKpiTiles() {
      try {
        if (!document.documentElement.classList.contains("ems-sade")) return;
        $$(".customer-kpi-row, #cf-kpi-row").forEach(row => {
          if (row.closest("#mgmt-summary-modal, #admin-hub-modal, #team-hub-modal, #team-page-root, #site-announcement-popup, #ann-fx-modal")) return;
          try { _kpiRichRow(row); } catch (e) { console.warn("kpi rich", e); }
        });
        $$(".customer-kpi-row > .customer-kpi:not(.kpi-conv), #cf-kpi-row > .customer-kpi:not(.kpi-conv)").forEach(el => {
          if (el.closest("#mgmt-summary-modal, #admin-hub-modal, #team-hub-modal, #team-page-root, #site-announcement-popup, #ann-fx-modal")) return;
          const lab = el.querySelector(".customer-kpi-label"), val = el.querySelector(".customer-kpi-val");
          if (!lab || !val) return;
          const title = lab.textContent.replace(/\s+/g, " ").trim();
          const pctEl = val.querySelector(".kpi-val-pct");
          const pctTxt = pctEl ? pctEl.textContent.replace(/[()]/g, "").trim() : "";
          const valTxt = val.textContent.replace(pctEl ? pctEl.textContent : "", "").replace(/\s+/g, " ").trim();
          const sub = el.querySelector(".cdt-sub, .kpi-sub");
          const subTxt = sub ? sub.textContent.trim() : "";
          let p = pctTxt ? parseFloat(pctTxt.replace(/[^\d.,]/g, "").replace(",", ".")) : /%/.test(valTxt) ? parseFloat(valTxt.replace(/[^\d.,]/g, "").replace(",", ".")) : (parseFloat(valTxt.replace(/[^\d.]/g, "")) > 0 ? 100 : 0);
          if (!isFinite(p)) p = 0;
          p = Math.max(0, Math.min(100, p));
          const col = /başlan|başvuru|not started|not applied|لم يبدأ|لم يتم|açık|open|kritik|critical/i.test(title) ? "#E11D2E" : /devam|progress|قيد/i.test(title) ? "#9aa1ac" : "#1B2A4A";
          const hit = KPI_ICONS.find(r => r[0].test(title));
          const R = 44, C = 2 * Math.PI * R, len = p / 100 * C;
          const big = valTxt.length > 6 ? 17 : 22;
          const svg = '<svg class="donut3" viewBox="0 0 120 120"><circle cx="60" cy="60" r="44" fill="none" stroke="#eceef1" stroke-width="16"/>' + (len > 0 ? '<circle cx="60" cy="60" r="44" fill="none" stroke="' + col + '" stroke-width="16" stroke-dasharray="' + len.toFixed(2) + " " + (C - len).toFixed(2) + '" transform="rotate(-90 60 60)"/>' : "") + '<text x="60" y="' + (pctTxt ? 58 : 66) + '" text-anchor="middle" font-size="' + big + '" font-weight="800" fill="#1B2A4A">' + valTxt + "</text>" + (pctTxt ? '<text x="60" y="76" text-anchor="middle" font-size="10" font-weight="800" fill="#6b7280">' + pctTxt + "</text>" : "") + "</svg>";
          const clickable = el.getAttribute("onclick");
          el.className = "ring-card sec-donut-card kpi-conv" + (el.classList.contains("active-filter") ? " active-filter" : "");
          el.removeAttribute("style");
          el.style.setProperty("--ring-c1", col);
          if (!clickable) el.style.cursor = "default";
          el.innerHTML = '<div class="ring-card-icon-badge">' + (hit ? hit[1] : "📋") + '</div><div class="ring-card-title">' + title.replace(/</g, "&lt;") + "</div>" + svg + (subTxt ? '<div class="ring-card-count" style="white-space:normal;text-align:center;">' + subTxt.replace(/</g, "&lt;") + "</div>" : "");
        });
      } catch (e) {}
    }
    let iconTimer = null;
    const _isNoise = muts => !muts.some(m => Array.prototype.some.call(m.addedNodes, n => n.nodeType === 1 && !(n.classList && (n.classList.contains("ems-shine") || n.classList.contains("count-up-number")))));
    new MutationObserver(muts => {
      if (iconTimer || _isNoise(muts)) return;
      iconTimer = setTimeout(() => {
        iconTimer = null;
        iconify();
        applyFx();
        upgradeKpiTiles();
        placeFooter();
      }, 120);
    }).observe(document.body, {
      childList: true,
      subtree: true
    });
    const FOOT = document.querySelector(".main-content footer.site-footer");
    const FHOME = FOOT ? {
      parent: FOOT.parentNode,
      next: FOOT.nextSibling
    } : null;
    if (FOOT) FOOT.addEventListener("click", e => {
      if (e.target.closest('a, button, [onclick], [role="button"]')) closeAllOverlays();
    }, true);
    function placeFooter() {
      try {
        if (!FOOT || !FHOME) return;
        const top = topOverlay();
        const skip = !top || top.id === "team-hub-modal" || top.id === "team-self-service-modal" || top.classList.contains("ahub-pane");
        if (skip) {
          if (FOOT.parentNode !== FHOME.parent) FHOME.parent.insertBefore(FOOT, FHOME.next && FHOME.next.parentNode === FHOME.parent ? FHOME.next : null);
          return;
        }
        const host = top.querySelector(".qa-dept-overlay-body, .modal-body");
        if (!host) return;
        const other = host.querySelector("footer.site-footer");
        if (other && other !== FOOT) return;
        if (host.lastElementChild !== FOOT) host.appendChild(FOOT);
      } catch (e) {}
    }
    const EXP = '<svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
    const CMP = '<svg viewBox="0 0 24 24"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>';
    const btnFull = document.createElement("button");
    btnFull.id = "etb-full";
    btnFull.type = "button";
    btnFull.className = "etb-btn";
    btnFull.style.cssText = "border:1px solid #DCE3EC;background:#fff";
    btnFull.innerHTML = EXP;
    right.insertBefore(btnFull, right.firstChild);
    const exitBtn = document.createElement("button");
    exitBtn.id = "ems-focus-exit";
    exitBtn.type = "button";
    exitBtn.innerHTML = CMP;
    document.body.appendChild(exitBtn);
    function setFocus(on) {
      document.body.classList.toggle("ems-focus", !!on);
      btnFull.innerHTML = on ? CMP : EXP;
      const tt = on ? T("Küçült", "Restore", "تصغير") : T("Tam ekran", "Full screen", "ملء الشاشة");
      btnFull.title = tt;
      exitBtn.title = tt;
      btnFull.setAttribute("aria-label", tt);
      exitBtn.setAttribute("aria-label", tt);
    }
    const isFocus = () => document.body.classList.contains("ems-focus");
    btnFull.onclick = () => setFocus(!isFocus());
    exitBtn.onclick = () => setFocus(false);
    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && isFocus()) {
        setFocus(false);
        e.stopPropagation();
      }
    }, true);
    const blockDrag = e => {
      if (!document.body.classList.contains("ems-shell-on")) return;
      const h = e.target.closest && e.target.closest(".modal-header");
      if (!h) return;
      const ov = h.closest(".modal-overlay");
      if (ov && !POPUP(ov.id)) e.stopPropagation();
    };
    document.addEventListener("mousedown", blockDrag, true);
    document.addEventListener("touchstart", blockDrag, true);
    document.addEventListener("click", e => {
      if (!document.body.classList.contains("ems-shell-on")) return;
      const h = e.target.closest && e.target.closest(".modal-header");
      if (!h) return;
      const ov = h.closest(".modal-overlay");
      if (!ov || POPUP(ov.id)) return;
      if (e.target.closest("button, select, a, input, textarea, .modal-close-group")) return;
      setFocus(!isFocus());
    }, true);
    const FX_SEL = ".about-hub-card, .ring-card, .customer-card, .kpi-card, .main-dept-card, .wip-tile, .t-chart-card, .t-card, .t-hub-card, .t-ring-card, .t-quarter-card-box, .t-inspect-card, .dept-card";
    const colorsIn = s => (s || "").match(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b|rgba?\([^)]*\)/g) || [];
    function accentOf(el) {
      const cs = getComputedStyle(el);
      for (const v of [ "--card-c1", "--ring-c1", "--kpi-glow", "--c" ]) {
        const x = cs.getPropertyValue(v).trim();
        if (x) return x;
      }
      const g = el.querySelector('[style*="gradient"]');
      if (g) {
        const h = colorsIn(g.getAttribute("style"));
        if (h[0]) return h[0];
      }
      if (parseFloat(cs.borderLeftWidth) > 2 && cs.borderLeftColor !== "rgba(0, 0, 0, 0)") return cs.borderLeftColor;
      return "#1A3660";
    }
    function applyFx() {
      try {
        $$(FX_SEL).forEach(el => {
          if (el.classList.contains("ems-fx") || el.matches(".pcx-card") || el.hasAttribute("data-noclick") || el.closest("#ems-topbar")) return;
          el.classList.add("ems-fx");
          el.style.setProperty("--fx-c1", accentOf(el));
          if (el.matches(".ring-dashboard-grid > .ring-card.sec-donut-card")) {
            if (!el.querySelector(":scope > .ems-shine-wrap")) {
              const w = document.createElement("i");
              w.className = "ems-shine-wrap";
              w.setAttribute("aria-hidden", "true");
              w.innerHTML = "<i></i>";
              el.appendChild(w);
            }
          } else if (getComputedStyle(el).overflow !== "visible") {
            const s = document.createElement("i");
            s.className = "ems-shine";
            s.setAttribute("aria-hidden", "true");
            el.appendChild(s);
          }
        });
      } catch (e) {}
    }
    const clean = s => (s || "").replace(/\s+/g, " ").replace(/^[^\wÇĞİÖŞÜçğıöşüء-ي]+/, "").split(" / ")[0].trim();
    function titleOf(el) {
      if (!el) return "";
      const cands = Array.from(el.querySelectorAll('.modal-title, .qa-dept-title, h1, h2, [class*="-title"]')).filter(e => !e.closest("footer"));
      const visible = e => {
        const r = e.getBoundingClientRect();
        const cs = getComputedStyle(e);
        return cs.display !== "none" && cs.visibility !== "hidden" && (r.width > 0 || r.height > 0);
      };
      const t = cands.find(visible) || cands[0];
      let s = "";
      if (t) {
        const clone = t.cloneNode(true);
        clone.querySelectorAll('[style*="border-radius:50%"], [style*="border-radius: 50%"]').forEach(b => {
          if (b.textContent.trim().length <= 4) b.remove();
        });
        s = clean(clone.textContent);
      }
      if (!s) s = clean(el.id.replace(/-(modal|overlay)$/, "").replace(/-/g, " "));
      return s;
    }
    const TEAM_PAGES = {
      "team-hub-modal": 1,
      "team-self-service-modal": 1
    };
    function setInsets() {
      const sn = document.getElementById("side-nav");
      let l = 0, r = 0;
      if (document.body.classList.contains("ems-team-page") && window.innerWidth <= 900) {
        document.documentElement.style.setProperty("--pg-l", "0px");
        document.documentElement.style.setProperty("--pg-r", "0px");
        return;
      }
      if (sn && window.innerWidth > 900 && getComputedStyle(sn).display !== "none") {
        const b = sn.getBoundingClientRect();
        if (b.width > 0) {
          if (b.left < window.innerWidth / 2) l = Math.max(0, Math.round(b.right)); else r = Math.max(0, Math.round(document.documentElement.clientWidth - b.left));
        }
      }
      const rs = document.documentElement.style;
      rs.setProperty("--pg-l", l + "px");
      rs.setProperty("--pg-r", r + "px");
    }
    function refresh() {
      try {
        const app = document.getElementById("main-app-container");
        const appOn = !!app && getComputedStyle(app).display !== "none" && !app.classList.contains("hidden");
        document.body.classList.toggle("ems-shell-on", appOn);
        placeControls(appOn);
        const top = topOverlay();
        document.body.classList.toggle("ems-page-open", !!top);
        document.body.classList.toggle("ems-page-qa", !!(top && top.classList.contains("qa-dept-overlay")));
        document.body.classList.toggle("ems-team-page", !!(top && TEAM_PAGES[top.id]));
        setInsets();
        iconify();
        applyFx();
        placeFooter();
        if (!top && document.body.classList.contains("ems-focus")) setFocus(false);
        if (btnFull) {
          const tt = isFocus() ? T("Küçült", "Restore", "تصغير") : T("Tam ekran", "Full screen", "ملء الشاشة");
          btnFull.title = tt;
          btnFull.setAttribute("aria-label", tt);
        }
        const _q = typeof _qmsIsOpen === "function" && _qmsIsOpen();
        $("#etb-back").disabled = HS.i <= 0 && !(_q && _qmsHistIdx > 0);
        $("#etb-fwd").disabled = HS.i >= HS.max && !(_q && _qmsHistIdx < _qmsHist.length - 1);
        $("#etb-back").title = T("Geri (Alt+←)", "Back (Alt+←)", "رجوع (Alt+←)");
        $("#etb-fwd").title = T("İleri (Alt+→)", "Forward (Alt+→)", "قدّام (Alt+→)");
        $("#etb-home").title = T("Anasayfa", "Home", "الرئيسية");
        $("#etb-back").setAttribute("aria-label", $("#etb-back").title);
        $("#etb-fwd").setAttribute("aria-label", $("#etb-fwd").title);
        $("#etb-home").setAttribute("aria-label", $("#etb-home").title);
        const homeL = T("Anasayfa", "Home", "الرئيسية");
        const TITLE_OVERRIDE = {
          "team-hub-modal": T("Performans Sistemi", "Performance System", "نظام الأداء"),
          "cert-hub-modal": T("Sertifikalar", "Certificates", "الشهادات"),
          "urge-modal": T("Ür-Ge - Ar-Ge Departmanı", "Ür-Ge - Ar-Ge Department", "قسم Ür-Ge - Ar-Ge"),
          "visitor-modal": T("Ziyaretçi Kayıt", "Visitor Log", "سجل الزوار"),
          "denim-modal": T("Denim & Yıkama", "Denim & Washing", "الدنيم والغسيل"),
          "eder-modal": T("Eder Maliyet", "Eder Costing", "إيدر للتكلفة"),
          "qc-modal": T("Kalite Kontrol", "Quality Control", "مراقبة الجودة"),
          "avans-modal": T("Avans Talebi", "Advance Request", "طلب سلفة"),
          "defs-modal": T("Tanımlamalar", "Definitions", "التعريفات"),
           "hb-modal": T("NQMS El Kitabı", "NQMS Handbook", "كتيب NQMS"),
          "meeting-modal": T("Haftalık Toplantı Raporları", "Weekly Meeting Reports", "تقارير الاجتماعات الأسبوعية"),
          "team-self-service-modal": T("Performans Kartım", "My Performance", "بطاقة أدائي")
        };
        const crumbTitle = top && TITLE_OVERRIDE[top.id] || (top ? titleOf(top) : "");
        $("#etb-crumbs").innerHTML = top ? '<a id="etb-crumb-home">' + homeL + "</a>" + ICON.chev + '<span class="cur">' + crumbTitle.replace(/</g, "&lt;") + "</span>" : '<span class="cur">' + T("Genel Durum", "Overview", "نظرة عامة") + "</span>";
        const ch = $("#etb-crumb-home");
        if (ch) ch.onclick = () => $("#etb-home").click();
      } catch (e) {}
    }
    window.addEventListener("resize", refresh);
    const sn = document.getElementById("side-nav");
    let roFrame = null;
    const roRefresh = () => {
      if (roFrame) return;
      roFrame = requestAnimationFrame(() => {
        roFrame = null;
        refresh();
      });
    };
    if (sn && window.ResizeObserver) new ResizeObserver(roRefresh).observe(sn);
    if (window.MutationObserver) new MutationObserver(refresh).observe(document.body, {
      attributes: true,
      attributeFilter: [ "class", "dir" ]
    });
    const app0 = document.getElementById("main-app-container");
    if (app0 && window.MutationObserver) new MutationObserver(refresh).observe(app0, {
      attributes: true,
      attributeFilter: [ "class", "style" ]
    });
    try {
      if (typeof UI_TRANSLATIONS === "object" && UI_TRANSLATIONS.nav_section_reports) {
        UI_TRANSLATIONS.nav_section_reports.tr = "Rapor İndir";
        UI_TRANSLATIONS.nav_section_reports.en = "Download Reports";
        UI_TRANSLATIONS.nav_section_reports.ar = "تنزيل التقارير";
      }
    } catch (e) {}
    const sl = window.setLanguage;
    if (typeof sl === "function") window.setLanguage = function() {
      const r = sl.apply(this, arguments);
      setTimeout(refresh, 60);
      return r;
    };
    setInterval(refresh, 1500);
    refresh();
    window.__EMS_SHELL = {
      refresh: refresh,
      HS: HS,
      topOverlay: topOverlay,
      closeAllOverlays: closeAllOverlays
    };
  } catch (err) {
    console.error("Yeni arayüz kabuğu başlatılamadı (site normal çalışır) / UI shell failed to start (site keeps working):", err);
  }
})();
