// Rapor kontrolü: sayfanın içinde çalışan kısım. Yalnız uydurma veri kullanır, bellekte kalır.
// Dosya indirilmez; raporlara çizilen yazılar toplanıp incelenir.
(() => {
  const T = window.__rk = { metin: new Set(), dosya: [], uyari: [], bolunen: new Set() };
  const bekle = ms => new Promise(r => setTimeout(r, ms));

  const topla = el => {
    if (!el || el.tagName === "CANVAS" || el.tagName === "IMG") return;
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) {
      const p = n.parentElement;
      if (p && /SCRIPT|STYLE/.test(p.tagName)) continue;
      const s = n.nodeValue.trim();
      if (s.length > 2) T.metin.add(s);
    }
    // Sıra numarası iki satıra bölünmüş mü?
    el.querySelectorAll && el.querySelectorAll("tr > td:first-child").forEach(td => {
      const s = td.textContent.trim();
      if (!/^\d{2,4}$/.test(s)) return;
      const r = document.createRange();
      r.selectNodeContents(td);
      const satir = new Set([...r.getClientRects()].filter(x => x.width > 0).map(x => Math.round(x.top)));
      if (satir.size > 1) T.bolunen.add(s);
    });
  };

  T.kur = async () => {
    await _ensureLibs();
    window.html2canvas = (el, secenek) => {
      topla(el);
      // Bazı raporların başlık şeridi yalnız kopyaya (onclone) eklenir; onu da oku
      if (secenek && secenek.onclone) {
        try {
          const d = document.implementation.createHTMLDocument("");
          d.body.appendChild(d.importNode(el, true));
          secenek.onclone(d);
          d.querySelectorAll('[data-h2c-banner="1"]').forEach(topla);
        } catch (e) { /* başlık okunamazsa ay denetimi bunu bildirir */ }
      }
      const c = document.createElement("canvas");
      c.width = Math.max(10, Math.min(1600, el.offsetWidth || 800));
      c.height = Math.max(10, Math.min(1200, el.offsetHeight || 900));
      const g = c.getContext("2d");
      g.fillStyle = "#fff";
      g.fillRect(0, 0, c.width, c.height);
      return Promise.resolve(c);
    };
    window.jspdf.jsPDF.API.save = function (ad) { T.dosya.push(ad); return this; };
    window.alert = m => T.uyari.push(String(m));
    window.confirm = () => true;
    const tikla = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function () { if (this.download) { T.dosya.push(this.download); return; } return tikla.apply(this, arguments); };
    enterApp();
    await bekle(2000);
  };

  // Uydurma veri: biten son ayda her bölümde kayıt, bu ayda da birkaç kayıt (rapora girmemeli)
  const veri = () => {
    currentUserRole = "admin";
    currentUserIsNamedAccount = true;
    const buAy = _localISODate().slice(0, 7), rapor = _deptMonthAdd(buAy, -1);
    productionChecklist.forEach(x => { x.status = "critical"; delete x.statusMonth; delete x.mhist; });
    productionChecklistMonthlySnapshots = [];
    const dk = (id, d, tarih) => ({ id, dept: d.key, date: tarih, inspectorName: "Deneme", inspectorTitle: "Deneme", score: 70,
      items: productionChecklist.filter(x => x.dept === d.key).map((x, j) => ({ id: x.id, status: j % 4 === 3 ? "minor" : "compliant", note: "" })) });
    departmentAuditRecords = PRODUCTION_DEPARTMENTS.map((d, i) => dk("p" + i, d, rapor + "-15"))
      .concat(PRODUCTION_DEPARTMENTS.slice(0, 3).map((d, i) => dk("c" + i, d, buAy + "-01")));
    const ik = (id, d, tarih) => ({ id, dept: d.key, date: tarih, inspectorName: "Deneme", score: 80, okCount: 4, nokCount: 1, answers: [{ id: 1, status: "ok" }], items: [] });
    dailyAuditRecords = DAILY_AUDIT_DEPARTMENTS.map((d, i) => ik("g" + i, d, rapor + "-15"))
      .concat(DAILY_AUDIT_DEPARTMENTS.slice(0, 2).map((d, i) => ik("h" + i, d, buAy + "-01")));
    if (typeof _deptHubMonth !== "undefined") _deptHubMonth = null;
    if (typeof _deptChecklistMonth !== "undefined") _deptChecklistMonth = null;
    if (typeof _dailyAuditDashMonth !== "undefined") _dailyAuditDashMonth = null;
  };

  // [ad, çalıştır, ay denetlensin mi]
  const RAPORLAR = [
    ["CSR & Compliance", () => downloadCriteriaReportDirectly("group", "sustain,csr"), true],
    ["İSG", () => downloadCriteriaReportDirectly("category", "hse"), true],
    ["Çevre ve Kimya", () => downloadCriteriaReportDirectly("category", "env"), true],
    ["Sivil Savunma", () => downloadCriteriaReportDirectly("category", "cd"), true],
    ["Aylık İç Denetim", () => downloadDailyAuditMonthlyDirectly(), true],
    ["Bölüm: ana departman", () => downloadMainDepartmentReport(PRODUCTION_MAIN_DEPARTMENTS[0].key), true],
    ["Bölüm: alt departman", () => downloadDepartmentReport(PRODUCTION_DEPARTMENTS[0].key), true],
    ["Bölüm: iç denetim alanı", async () => { openDailyAuditDeptReport(DAILY_AUDIT_DEPARTMENTS[0].key); await bekle(1200); await downloadDailyAuditDeptReportPDF(); closeDailyAuditDeptReport(); }, true],
    ["Üretim", () => downloadProductionReportsDirectly(), false], // verisi kendi tarihli
    ["Kimyasal Tüketim", () => downloadChemicalReportDirectly(), true],
    ["Genel Rapor", () => exportReportPDF(), true]
  ];
  T.sayi = RAPORLAR.length;

  const yabanci = (s, L) => {
    const t = s.replace(/\S+@\S+/g, "").replace(/(NSCS|EMS)[.\-]\S+/g, "").replace(/\b(NSCS|NQMS|QMS|EMS|AQL|SOP|GSV|OHS|CAPA|RSL|MRSL|ZDHC|OEKO|TEX|Higg|FEM|FSLM|GRS|RCS|OCS|GOTS|SMETA|BSCI|WRAP|SLCP|Inditex|CCTV|LOTO|PDF|KPI|OKR|CSR|Abdullah|Baydogan|Baydoğan|BAYDOĞAN|ABDULLAH|DÖF|NCR|Sedex|Disney|FAMA|Next|COP|ISO|TR|EN|AR|Ür|Ge|Ar|H&M|M&S|Free|Zone|PPE|SDS|MSDS|pH|GSM|Excel|Compliance|Textreem|Deneme)\b/g, "");
    if (L === "tr") return /[؀-ۿ]/.test(t) || /\b(the|and|of|with|for|Report|Date|Total|Completed|Department|Prepared|Approved|Status|Pending|Signature|Page)\b/i.test(t);
    if (L === "en") return /[çğışİŞĞ]/.test(t) || /[؀-ۿ]/.test(t) || /\b(ve|ile|Rapor|Raporu|Toplam|Tarih|Durum|Denetim|Hazırlayan|Onaylayan|Sayfa)\b/.test(t);
    return !/[؀-ۿ]/.test(t) && /[A-Za-zÇĞİÖŞÜçğıöşü]{3,}/.test(t);
  };

  const incele = (L, ayBak) => {
    const hata = [], bak = [];
    const metin = [...T.metin];
    // Arapça raporlarda ay hem ٢٠٢٦ hem 2026 rakamıyla yazılabiliyor; karşılaştırmadan önce teke indirilir
    const rakam = s => s.replace(/[٠-٩]/g, c => "٠١٢٣٤٥٦٧٨٩".indexOf(c));
    if (!T.dosya.length) hata.push("Rapor oluşmadı" + (T.uyari[0] ? ": " + T.uyari[0].slice(0, 120) : ""));
    if (ayBak && metin.length) {
      const yer = L === "ar" ? "ar-EG" : L === "en" ? "en-GB" : "tr-TR";
      const adi = ym => new Date(+ym.slice(0, 4), +ym.slice(5, 7) - 1, 1).toLocaleDateString(yer, { month: "long", year: "numeric" });
      const buAy = _localISODate().slice(0, 7), rapor = _deptMonthAdd(buAy, -1);
      const bicim = a => [rakam(a), rakam(a.toLocaleUpperCase(yer))];
      // "3 Aralık 2026" gibi indirme tarihleri ay başlığı sayılmaz
      const sade = metin.map(s => bicim(adi(buAy)).reduce((x, a) => x.replace(new RegExp("[0-9]{1,2}\\s+" + a, "g"), ""), rakam(s)));
      const yanlis = sade.filter(s => bicim(adi(buAy)).some(a => s.includes(a)));
      if (yanlis.length) hata.push("Henüz bitmemiş ay yazıyor (" + adi(buAy) + "): " + yanlis.slice(0, 2).map(s => s.slice(0, 80)).join(" | "));
      if (!metin.some(s => bicim(adi(rapor)).some(a => rakam(s).includes(a)))) hata.push("Rapor ayı (" + adi(rapor) + ") hiç yazmıyor");
    }
    const bozuk = metin.filter(s => /\bundefined\b|\bNaN\b|\[object |Invalid Date|\bnull\b/.test(s));
    if (bozuk.length) hata.push("Bozuk değer: " + bozuk.slice(0, 3).map(s => s.slice(0, 60)).join(" | "));
    if (T.bolunen.size) hata.push("Sıra numarası bölünüyor: " + [...T.bolunen].slice(0, 5).join(", "));
    const nokta = metin.filter(s => /COMPLİANCE|İNDİTEX|İNTERTEK|HİGG|TEXTİLE|DESİGN/.test(s));
    if (nokta.length) hata.push("İngilizce kelimede noktalı İ: " + nokta[0].slice(0, 60));
    const dil = metin.filter(s => yabanci(s, L));
    if (dil.length) bak.push(dil.length + " yazı başka dilde olabilir, örnek: " + dil.slice(0, 3).map(s => s.slice(0, 50)).join(" | "));
    return { hata, bak, liste: dil };
  };

  T.calistir = async (i, L) => {
    const [ad, fn, ayBak] = RAPORLAR[i];
    if (currentLang !== L) { setLanguage(L); await bekle(2000); }
    veri();
    T.metin.clear(); T.dosya.length = 0; T.uyari.length = 0; T.bolunen.clear();
    let firlayan = "";
    try { Promise.resolve(fn()).catch(e => { firlayan = String(e && e.message || e); }); } catch (e) { firlayan = String(e.message || e); }
    let onceki = -1, duragan = 0;
    for (let s = 0; s < 120; s++) {
      await bekle(1000);
      const mesgul = typeof _reportGenerationInProgress !== "undefined" && _reportGenerationInProgress;
      duragan = T.metin.size === onceki ? duragan + 1 : 0;
      onceki = T.metin.size;
      if (!mesgul && T.dosya.length && duragan >= 2) break;
      if (!mesgul && !T.dosya.length && (firlayan || T.uyari.length) && duragan >= 3) break;
    }
    const sonuc = incele(L, ayBak);
    if (firlayan) sonuc.hata.unshift("Kod hatası: " + firlayan.slice(0, 150));
    return { ad, yazi: T.metin.size, hata: sonuc.hata, bak: sonuc.bak, liste: sonuc.liste };
  };
})();
