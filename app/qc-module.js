// ═══ KALİTE KONTROL — kalite müdürünün günlük muayene ve takip araçları (28.11.2026) ═══
// Sekme 1: AQL Muayene (girdi / hat / final). Sekme 2: Kumaş Kontrol (4 puan). Yöntem: ISO 2859-1 (ANSI Z1.4) tek örnekleme, normal muayene, Genel Seviye II.
// Veri: bulutta AYLIK belgeler "qc_aql_YYYY_MM" (alan: items) — 1 MB sınırı için aylık bölündü. Yetki: "qc" kapsamı (Kullanıcı Yönetimi) veya yönetici; SİLME yalnız yönetici.
// Yeni sekme eklemek için QC_TABS dizisine bir satır ekleyin (k, ic, tr, en, ar, render).
// Data: monthly cloud docs "qc_aql_YYYY_MM" (field: items). Method: ISO 2859-1 single sampling, normal inspection, General Level II. Permission: "qc" scope or admin; only admins delete.
const _QC_LS = "ems_qc_v1";
const _qcByMonth = {}, _qcReady = {}, _qcWatching = {};
let _qcUI = { tab: "aql", ym: "", f: "", dept: "", s: { on: false, q: "", from: "", to: "", res: "", type: "", last: [] } };

const QC_TYPES = [
  { k: "in", ic: "🔎", c: "#0EA5E9", tr: "Ara Kontrol", en: "Intermediate Inspection", ar: "الفحص الوسيط" },
  { k: "proc", ic: "🧵", c: "#F59E0B", tr: "Band İçi Proses Kontrol", en: "In-line Process Inspection", ar: "فحص العملية على الخط" },
  { k: "final", ic: "✅", c: "#16A34A", tr: "Final Kontrol", en: "Final", ar: "الفحص النهائي" }
];
const QC_CLASSES = [
  { k: "c", tr: "Kritik", en: "Critical", ar: "حرج", c: "#DC2626" },
  { k: "ma", tr: "Majör", en: "Major", ar: "رئيسي", c: "#EA580C" },
  { k: "mi", tr: "Minör", en: "Minor", ar: "ثانوي", c: "#CA8A04" }
];
const QC_DEFECTS = [
  [ "Dikiş atlama", "Skipped stitch", "غرزة مفقودة" ], [ "Patlak dikiş", "Broken stitch", "غرزة مقطوعة" ], [ "Yanlış ölçü", "Wrong measurement", "مقاس غلط" ],
  [ "Leke", "Stain", "بقعة" ], [ "Kumaş hatası (delik, ilmek kaçığı)", "Fabric defect (hole, drop stitch)", "عيب قماش (خرم، غرزة سايبة)" ], [ "Renk farkı (ton)", "Shade variation", "فرق لون" ],
  [ "Yanlış etiket veya aksesuar", "Wrong label or trim", "ليبل أو إكسسوار غلط" ], [ "Düğme veya fermuar hatası", "Button or zipper defect", "عيب زرار أو سوستة" ], [ "Ütü veya paket hatası", "Pressing or packing defect", "عيب كي أو تعبئة" ],
  [ "İp ucu", "Loose thread", "خيط زايد" ], [ "Çarpık dikiş veya duruş", "Twisting or poor shape", "التواء أو شكل مش مظبوط" ], [ "Kırık iğne veya metal", "Broken needle or metal", "إبرة مكسورة أو معدن" ]
];
// EMS "AQL PLANI" (ISO 2859-1 / ANSI Z1.4 tek örnekleme esaslı; kullanıcının onayladığı tablo):
// Parti büyüklüğü → kod harfi (Genel Seviye II) → numune adedi. NORMAL: bu numune · GEVŞEK: 1 kod harfi küçük (en az 8) · SIKI: 1 kod harfi büyük (en az 5).
// Kabul sayısı Ac = DİZİ[(AQL sırası − 8) + (kod sırası − 8) + 1], DİZİ = 0, 1, 1, 2, 3, 5, 7, 10, 14, 21; dizinin altında Ac 0, üstünde 21. Re = Ac + 1. Majör ve minör aynı numuneyi kullanır; kritik Ac 0 / Re 1.
const QC_CODES = "ABCDEFGHJKLMNPQR";
const QC_SAMPLE_N = [ 2, 3, 5, 8, 13, 20, 32, 50, 80, 125, 200, 315, 500, 800, 1250, 2000 ];
const QC_AC_SEQ = [ 0, 1, 1, 2, 3, 5, 7, 10, 14, 21, 30, 44 ];
const QC_LOT_LO = [ 2, 9, 16, 26, 51, 91, 151, 281, 501, 1201, 3201, 10001, 35001, 150001, 500001 ];
const QC_LOT_LBL = [ "2–8", "9–15", "16–25", "26–50", "51–90", "91–150", "151–280", "281–500", "501–1200", "1201–3200", "3201–10000", "10001–35000", "35001–150000", "150001–500000", "500001+" ];
const QC_LOT_CODES = "ABCDEFGHJKLMNPQ";
// Sıkılık yalnız numune adedini değiştirir (Normal: parti kod harfi; Gevşek: 1 kod harfi küçük; Sıkı: 1 kod harfi büyük). AQL her sıkılıkta aynıdır: majör 2,5 · minör 4,0 (kullanıcının AQL PLANI tablosu).
const QC_LEVEL_LIST = [ [ "N", "Normal", "Normal", "عادي" ], [ "G", "Gevşek", "Relaxed", "مخفف" ], [ "S", "Sıkı", "Tight", "مشدد" ] ];
const QC_SEV_COL = { N: "#FDE047", G: "#86EFAC", S: "#FCA5A5" };
const QC_AQL_SERIES = [ 0.010, 0.015, 0.025, 0.040, 0.065, 0.10, 0.15, 0.25, 0.40, 0.65, 1.0, 1.5, 2.5, 4.0, 6.5, 10, 15, 25, 40, 65, 100, 150, 250, 400, 650, 1000 ];
const QC_AQLS = [ 1.5, 2.5, 4.0 ];
const QC_AQLS_ALL = [ 1.5, 2.5, 4.0 ];
const QC_AQL_COMMON = [ 1.5, 2.5, 4.0 ];
const QC_PRESETS = [ { k: "std", ma: 2.5, mi: 4.0, tr: "Standart (Majör 2,5 · Minör 4,0)", en: "Standard (Major 2.5 · Minor 4.0)", ar: "قياسي (رئيسي 2.5 · ثانوي 4.0)" }, { k: "strict", ma: 1.5, mi: 2.5, tr: "Sıkı AQL (Majör 1,5 · Minör 2,5)", en: "Strict AQL (Major 1.5 · Minor 2.5)", ar: "AQL مشدد (رئيسي 1.5 · ثانوي 2.5)" },
  { k: "loose", ma: 4.0, mi: 4.0, tr: "Gevşek AQL (Majör 4,0 · Minör 4,0)", en: "Relaxed AQL (Major 4.0 · Minor 4.0)", ar: "AQL متساهل (رئيسي 4.0 · ثانوي 4.0)" } ];
const _qcSIdx = aql => QC_AQL_SERIES.findIndex(x => Math.abs(x - Number(aql)) < 1e-9);
const _qcFmtAql = a => { const n = Number(a); if (a === "" || a == null || isNaN(n)) return ""; const x = n < 10 && n === Math.floor(n) ? n.toFixed(1) : String(n); return x.replace(".", currentLang === "en" ? "." : ","); };
const _qcBand = lot => { let b = 0; for (let i = 0; i < QC_LOT_LO.length; i++) if (lot >= QC_LOT_LO[i]) b = i; return b; };
const _qcSev = k => (k === "G" || k === "S") ? k : "N";
// Normal kod harfi sırasından (0 = A) sıkılığa göre kullanılacak kod harfi sırası
const _qcSevCi = (ci, sev) => sev === "G" ? (ci <= 3 ? ci : ci - 1) : sev === "S" ? (ci <= 2 ? 2 : ci === 3 ? 3 : Math.min(15, ci + 1)) : ci;
// Kabul sayısı: kod harfi sırası + AQL → Ac
function _qcAc(ci, aql) {
  const s = _qcSIdx(aql); if (s < 0) return 0;
  const idx = (s - 8) + (ci - 8) + 1, cap = Number(aql) > 10 ? 11 : 9;
  return idx < 0 ? 0 : QC_AC_SEQ[Math.min(idx, cap)];
}
// ── AQL PLANI (kullanıcı kuralı 28.11.2026) ──
// Kontrol edilecek adet her planda AYNIDIR: Normal'deki (parti büyüklüğüne göre, Genel Seviye II) numune. Planlar yalnız kabul / ret sayısını değiştirir:
// NORMAL = majör AQL 2,5 · minör AQL 4,0 · GEVŞEK = majör AQL 4,0 · minör AQL 6,5 · SIKI = majör AQL 1,5 · minör AQL 2,5. Örnek (200 adet): Normal 10 / 14 · Gevşek 14 / 21 · Sıkı 7 / 10 (majör / minör kabul); ret = kabul + 1; kritik hata her zaman 0 kabul / 1 ret.
// Kabul sayısı: Ac = DİZİ[(AQL sırası − 8) + (kod sırası − 8) + 1], DİZİ = 0, 1, 1, 2, 3, 5, 7, 10, 14, 21 (_qcAc). Normal sütunları kullanıcının AQL PLANI tablosunun NORMAL bölümüyle 15 parti aralığında birebir aynıdır.
const QC_PLAN_AQL = { N: 2.5, G: 4.0, S: 1.5 };
const QC_PLAN_AQLS = { N: [ 2.5, 4.0 ], G: [ 4.0, 6.5 ], S: [ 1.5, 2.5 ] };
// Her satır: [kontrol edilecek adet, majör kabul, minör kabul]; 15 parti aralığı (2–8 … 500001+); numune üç planda da aynı
const QC_PLAN_TBL = (() => { const t = { N: [], G: [], S: [] }; QC_LOT_CODES.split("").forEach(ch => { const ci = QC_CODES.indexOf(ch); [ "N", "G", "S" ].forEach(k => t[k].push([ QC_SAMPLE_N[ci], _qcAc(ci, QC_PLAN_AQLS[k][0]), _qcAc(ci, QC_PLAN_AQLS[k][1]) ])); }); return t; })();
const _qcAqlTxt = it => { const a = (it && it.aql) || {}; return a.ma === a.mi ? _qcFmtAql(a.ma) : _qcFmtAql(a.ma) + " / " + _qcFmtAql(a.mi); };
function _qcPlan(lot, aqls, level) {
  lot = Math.max(1, Math.floor(Number(lot) || 0)); const sev = _qcSev(level), band = _qcBand(lot), row = QC_PLAN_TBL[sev][band], rn = QC_PLAN_TBL.N[band], A = QC_PLAN_AQL[sev], AQ = QC_PLAN_AQLS[sev];
  const ci = QC_SAMPLE_N.indexOf(row[0]), ci0 = QC_SAMPLE_N.indexOf(rn[0]);
  const out = { level: sev, band: band, code: QC_CODES[ci], nStd: row[0], ci: ci, ci0: ci0, code0: QC_CODES[ci0], n0: rn[0], ac: { c: 0, ma: row[1], mi: row[2] }, re: { c: 1, ma: row[1] + 1, mi: row[2] + 1 }, aql: { c: 0, ma: AQ[0], mi: AQ[1] } };
  out.n = Math.min(row[0], lot); out.full = row[0] >= lot;
  return out;
}


const _qcL = o => o ? (currentLang === "en" ? o.en : currentLang === "ar" ? o.ar : o.tr) : "";
const _qcLang = a => currentLang === "en" ? a[1] : currentLang === "ar" ? a[2] : a[0];
const _qcType = k => QC_TYPES.find(x => x.k === k) || QC_TYPES[2];
const _qcLoc = () => currentLang === "ar" ? "ar-EG" : currentLang === "en" ? "en-GB" : "tr-TR";
const _qcToday = () => _localISODate();
const _qcYm = d => String(d || "").slice(0, 7).replace("-", "_");
const _qcDocId = ym => "qc_aql_" + ym;
const _qcId = () => "qc" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const _qcCan = () => { try { return currentUserRole === "admin" || canEditScope("qc"); } catch (e) { return false; } };
const _qcAll = () => Object.keys(_qcByMonth).reduce((a, k) => a.concat(_qcByMonth[k] || []), []);
const _qcFind = id => _qcAll().find(v => v.id === id);
const _qcV = id => { const e = document.getElementById(id); return e ? String(e.value || "").trim() : ""; };
const _qcDateLbl = d => d ? new Date(d + "T00:00:00").toLocaleDateString(_qcLoc(), { day: "2-digit", month: "2-digit", year: "numeric" }) : "—";
const _qcMonLbl = ym => { if (ym === "arama") return t3("Arama sonuçları", "Search results", "نتائج البحث"); const [ y, m ] = ym.split("_").map(Number); return new Date(y, m - 1, 1).toLocaleDateString(_qcLoc(), { month: "long", year: "numeric" }); };
const _qcShiftYm = (ym, d) => { const [ y, m ] = ym.split("_").map(Number); const x = new Date(y, m - 1 + d, 1); return x.getFullYear() + "_" + String(x.getMonth() + 1).padStart(2, "0"); };

// ── AQL hesabı ──
// Plan, EMS AQL planı tablosundan formülle üretilir (_qcPlan). Kritik hata her zaman Ac 0 / Re 1'dir.
// Karar: her sınıfta bulunan hata sayısı kabul sayısını (Ac) aşmıyorsa KABUL; biri bile ret sayısına (Re) ulaşırsa RET.
function _qcJudge(plan, found) {
  const r = { fail: false, by: {} };
  [ "c", "ma", "mi" ].forEach(k => { const f = Number(found[k]) || 0, bad = f > plan.ac[k]; r.by[k] = { f: f, ac: plan.ac[k], re: plan.ac[k] + 1, bad: bad }; if (bad) r.fail = true; });
  return r;
}
const _qcRate = (f, n) => n > 0 ? (Math.round((Number(f) || 0) * 10000 / n) / 100) : 0;
function _qcWhyLines(found, ac, aqls, n) {
  found = found || {}; ac = ac || {}; aqls = aqls || {};
  return QC_CLASSES.map(c => { const f = Number(found[c.k]) || 0, a = Number(ac[c.k]) || 0, bad = f > a, rate = _qcRate(f, n).toLocaleString(_qcLoc(), { maximumFractionDigits: 2 });
    const aq = c.k === "c" ? "" : " · AQL " + _qcFmtAql(aqls[c.k] != null ? aqls[c.k] : "");
    return { k: c.k, bad: bad, txt: _qcL(c) + aq + ": " + f + " " + t3("hata", "defects", "عيب") + " (" + t3("oran", "rate", "نسبة") + " %" + rate + ") — " + t3("kabul edilebilir en çok", "acceptable at most", "المقبول بحد أقصى") + " " + a + ", " + t3("ret", "reject at", "رفض عند") + " " + (a + 1) + " → " + (bad ? t3("SINIR AŞILDI", "LIMIT EXCEEDED", "الحد اتعدى") : t3("sınır içinde", "within limit", "ضمن الحد")) };
  });
}
// Sıkılık adı (eski kayıtlarda Genel Seviye II gibi değerler olabilir)
const _qcLvName = k => { const e = QC_LEVEL_LIST.find(x => x[0] === k); if (e) return currentLang === "en" ? e[2] : currentLang === "ar" ? e[3] : e[1]; return k ? t3("Genel Seviye ", "General Level ", "المستوى العام ") + k : QC_LEVEL_LIST[0][currentLang === "en" ? 2 : currentLang === "ar" ? 3 : 1]; };
function _qcLvOpts(sel) { const s = _qcSev(sel); return QC_LEVEL_LIST.map(e => `<option value="${e[0]}" ${s === e[0] ? "selected" : ""}>${escHtml((currentLang === "en" ? e[2] : currentLang === "ar" ? e[3] : e[1]) + " — AQL " + _qcFmtAql(QC_PLAN_AQL[e[0]]))}</option>`).join(""); }
function _qcPresetOpts() { return `<option value="">${escHtml(t3("Seç…", "Choose…", "اختر…"))}</option>` + QC_PRESETS.map(p => `<option value="${p.k}">${escHtml(currentLang === "en" ? p.en : currentLang === "ar" ? p.ar : p.tr)}</option>`).join(""); }
// AQL planı seçilince (Normal 2,5 · Gevşek 4,0 · Sıkı 1,5) gizli AQL alanları buna ayarlanır; numune ve kabul / ret sayıları AQL planı tablosundan gelir
function qcLvChange() {
  const a = document.getElementById("qc-aql-ma"), b = document.getElementById("qc-aql-mi");
  const q = QC_PLAN_AQLS[_qcSev(_qcV("qc-lvl"))];
  if (a) a.value = String(q[0]); if (b) b.value = String(q[1]);
  qcCalc();
}
function qcPreset(sel) {
  const p = QC_PRESETS.find(x => x.k === sel.value); if (p) { const a = document.getElementById("qc-aql-ma"), b = document.getElementById("qc-aql-mi"); if (a) a.value = String(p.ma); if (b) b.value = String(p.mi); }
  sel.value = ""; qcCalc();
}
// Gevşek / Sıkı muayenede renkli uyarı bandı (Normal'de boş)
function _qcSevBanner(sev, pdf) {
  sev = _qcSev(sev); if (sev === "N") return "";
  const tight = sev === "S", bg = tight ? "#DC2626" : "#16A34A", nm = _qcLvName(sev).toUpperCase();
  const msg = tight ? t3("Aynı numune, daha dar kabul sayıları (AQL 1,5): sıkı kontrol.", "Same sample, narrower accept numbers (AQL 1.5): tight inspection.", "نفس العينة، وأرقام قبول أضيق (AQL 1.5): فحص مشدد.") : t3("Aynı numune, daha geniş kabul sayıları (AQL 4,0): gevşek kontrol.", "Same sample, wider accept numbers (AQL 4.0): relaxed inspection.", "نفس العينة، وأرقام قبول أوسع (AQL 4.0): فحص مخفف.");
  return `<div style="margin:${pdf ? "8px 0 10px" : "0 0 8px"}; padding:${pdf ? "9px 14px" : "9px 12px"}; border-radius:10px; background:${bg}; color:#fff; font-weight:900; font-size:${pdf ? "14px" : "13.5px"}; text-align:center; line-height:1.4;">${tight ? "🔴" : "🟢"} ${nm} ${t3("MUAYENE", "INSPECTION", "فحص")} <span style="font-weight:700; font-size:${pdf ? "11.5px" : "12px"}; display:block;">${msg}</span></div>`;
}
// Seçilen sıkılık ve AQL'ye göre kabul / ret sınırlarını ekranda anında gösterir
function _qcLimHtml(plan) {
  const lot = Math.floor(Number(_qcV("qc-lot")) || 0);
  const lim = (k, lab, col) => `<div class="qc-sum-c" style="border-top-color:${col};"><small>${lab}${k === "c" ? "" : " · AQL " + _qcFmtAql(plan.aql[k])}</small><b>${plan.ac[k]}</b><span>${t3("adet hakkı", "allowed", "مسموح")}</span><em>${plan.ac[k] + 1} ${t3("ve üstü = RET", "or more = REJECT", "أو أكتر = رفض")}</em></div>`;
  return _qcSevBanner(plan.level, false) + `<div class="qc-sum"><div class="qc-sum-n"><small>${t3("Kontrol edilecek adet", "Pieces to inspect", "عدد القطع للفحص")}</small><b>${plan.n}</b><span>${t3("Parti", "Lot", "الدفعة")} ${lot} · ${_qcLvName(plan.level)} · AQL ${_qcFmtAql(QC_PLAN_AQL[plan.level])}${plan.full ? " · " + t3("%100 muayene", "100% inspection", "فحص 100%") : ""}</span></div>${lim("c", t3("Kritik", "Critical", "حرج"), "#DC2626")}${lim("ma", t3("Majör", "Major", "رئيسي"), "#EA580C")}${lim("mi", t3("Minör", "Minor", "ثانوي"), "#CA8A04")}</div>`;
}
// AQL PLANI tablosu (kullanıcı tablosu): parti büyüklüğüne göre Normal (AQL 2,5) / Gevşek (AQL 4,0) / Sıkı (AQL 1,5) numune ve majör / minör kabul-ret. Seçili parti satırı ve plan işaretlenir.
function qcStdTable() {
  const lot = Math.floor(Number(_qcV("qc-lot")) || 0), sevSel = _qcSev(_qcV("qc-lvl")), band = lot >= 1 ? _qcBand(lot) : -1, plan = lot >= 1 ? _qcPlan(lot, {}, sevSel) : null, f = _qcFmtAql;
  const lvl = e => currentLang === "en" ? e[2] : currentLang === "ar" ? e[3] : e[1];
  const hdr1 = QC_LEVEL_LIST.map(e => `<th colspan="5" style="background:${QC_SEV_COL[e[0]]}; color:#0F172A;">${escHtml(lvl(e)).toUpperCase()} · AQL ${f(QC_PLAN_AQL[e[0]])}${e[0] === sevSel ? " ✔" : ""}</th>`).join("");
  const sub = QC_LEVEL_LIST.map(() => `<th class="sb">${t3("Kontrol edilecek adet", "Pieces to inspect", "عدد القطع")}</th><th class="sb">${t3("Majör", "Major", "رئيسي")}<br>${t3("Kabul", "Acc", "قبول")}</th><th class="sb">${t3("Majör", "Major", "رئيسي")}<br>${t3("Ret", "Rej", "رفض")}</th><th class="sb">${t3("Minör", "Minor", "ثانوي")}<br>${t3("Kabul", "Acc", "قبول")}</th><th class="sb">${t3("Minör", "Minor", "ثانوي")}<br>${t3("Ret", "Rej", "رفض")}</th>`).join("");
  const body = QC_LOT_LBL.map((lb, i) => `<tr class="${i === band ? "r" : ""}"><th>${lb}</th>${QC_LEVEL_LIST.map(e => { const r = QC_PLAN_TBL[e[0]][i], on = i === band && e[0] === sevSel;
    return [ r[0], r[1], r[1] + 1, r[2], r[2] + 1 ].map((v, j) => `<td class="${on ? "x" : ""}${j === 0 ? " n" : ""}">${v}</td>`).join(""); }).join("")}</tr>`).join("");
  const info = plan ? `<div class="ug-muted" style="margin-bottom:8px;">${t3("Bu parti", "This lot", "الدفعة دي")}: <b>${lot}</b> → ${t3("plan", "plan", "الخطة")} <b>${_qcLvName(sevSel)} (AQL ${f(QC_PLAN_AQL[sevSel])})</b> → ${t3("kontrol edilecek", "to inspect", "للفحص")} <b>${plan.n}</b> · ${t3("Majör", "Major", "رئيسي")}: ${t3("kabul", "accept", "قبول")} <b>${plan.ac.ma}</b> / ${t3("ret", "reject", "رفض")} <b>${plan.re.ma}</b> · ${t3("Minör", "Minor", "ثانوي")}: <b>${plan.ac.mi}</b> / <b>${plan.re.mi}</b></div>` : `<div class="ug-muted" style="margin-bottom:8px;">${t3("Formda parti adedini girince seçili satır işaretlenir.", "Enter the lot size in the form to highlight the selected row.", "اكتب حجم الدفعة في الفورم وهيتعلّم الصف المختار.")}</div>`;
  _qcDlg("std", `<div class="ug-dlg-h"><h3>📋 ${t3("AQL Planı", "AQL Plan", "خطة AQL")}</h3><button type="button" class="ug-x" onclick="document.getElementById('qc-dlg-std').remove()" aria-label="Kapat / Close">✕</button></div>
    <div class="ug-dlg-b">${info}<div class="qc-std-w"><table class="qc-std qc-std-plan"><thead><tr><th rowspan="2">${t3("Parti / Yığın büyüklüğü", "Lot size", "حجم الدفعة")}</th>${hdr1}</tr><tr>${sub}</tr></thead><tbody>${body}</tbody></table></div>
      <div class="ug-muted" style="margin-top:8px;">${t3("Muayene planını AQL ile seçersiniz: AQL 2,5 = Normal, AQL 4,0 = Gevşek, AQL 1,5 = Sıkı. Kontrol edilecek adet her planda aynıdır (parti büyüklüğüne göre); planlar kabul sayısını değiştirir: majör AQL planın AQL'sidir, minör bir basamak gevşektir (Normal 2,5 / 4,0 · Gevşek 4,0 / 6,5 · Sıkı 1,5 / 2,5). Kritik hata her zaman 0 kabul / 1 ret'tir.", "You choose the inspection plan by AQL: AQL 2.5 = Normal, AQL 4.0 = Relaxed, AQL 1.5 = Tight. The number of pieces to inspect is the same in every plan (by lot size); the plans change the accept numbers: the major AQL is the plan's AQL and the minor is one step looser (Normal 2.5 / 4.0 · Relaxed 4.0 / 6.5 · Tight 1.5 / 2.5). Critical defects are always 0 accept / 1 reject.", "بتختار خطة الفحص بالـ AQL: AQL 2.5 = عادي، AQL 4.0 = مخفف، AQL 1.5 = مشدد. عدد القطع للفحص نفسه في كل خطة (حسب حجم الدفعة)؛ والخطط بتغيّر أرقام القبول: AQL الرئيسي هو AQL الخطة والثانوي أوسع بدرجة (عادي 2.5 / 4.0 · مخفف 4.0 / 6.5 · مشدد 1.5 / 2.5). العيب الحرج دايماً 0 قبول / 1 رفض.")}</div></div>
    <div class="ug-dlg-f"><button type="button" class="ug-btn pri" onclick="document.getElementById('qc-dlg-std').remove()">${t3("Kapat", "Close", "إغلاق")}</button></div>`);
}

// ── Yükleme / kaydetme (aylık belgeler) ──
function _qcLoadLocal() {
  try { const o = JSON.parse(localStorage.getItem(_QC_LS) || "null"); if (o) Object.keys(o).forEach(ym => { if (!_qcReady[ym]) _qcByMonth[ym] = o[ym] || []; }); } catch (e) {}
}
function _qcWatch(ym) {
  if (_qcWatching[ym]) return;
  if (!(FIREBASE_ENABLED && fbDb)) { _qcReady[ym] = true; return; }
  _qcWatching[ym] = true;
  const docId = _qcDocId(ym);
  fbDb.collection("ems_csr").doc(docId).onSnapshot(snap => {
    const arr = snap.exists && Array.isArray(snap.data().items) ? snap.data().items : [];
    _qcByMonth[ym] = arr; _snapshotBaseline(docId, arr); _qcReady[ym] = true;
    try { _qcRefreshIfOpen(); } catch (e) {}
  }, err => { _qcWatching[ym] = false; console.error("Firestore okuma hatası (" + docId + "):", err); });
}
function _qcSave(ym) {
  try { localStorage.setItem(_QC_LS, JSON.stringify(_qcByMonth)); } catch (e) {}
  if (!(FIREBASE_ENABLED && fbDb)) return Promise.resolve(true);
  if (!_qcReady[ym]) { showEmsToast(t3("⏳ Veriler buluttan yükleniyor; birkaç saniye sonra tekrar deneyin.", "⏳ Data is loading from the cloud; try again in a few seconds.", "⏳ البيانات بتتحمل من السحابة؛ جرب تاني بعد ثواني.")); return Promise.resolve(false); }
  if (!_canSaveNow()) return Promise.resolve(false);
  if (JSON.stringify(_qcByMonth[ym] || []).length > 900000) { alert(t3("Bu ayın muayene belgesi dolmak üzere. Lütfen yöneticiye bildirin.", "This month's inspection document is nearly full. Please tell the administrator.", "ملف فحوصات الشهر ده قرب يمتلي. بلّغ المدير.")); return Promise.resolve(false); }
  const docId = _qcDocId(ym);
  return _transactionalMergeSave(docId, cloud => ({ items: _mergeArrayById(cloud.items, _qcByMonth[ym] || [], _cloudBaselines[docId]), ..._saveMeta() }));
}

// ── Açma / kapama ──
const QC_TABS = [
  { k: "aql", ic: "📏", tr: "AQL Muayene", en: "AQL Inspection", ar: "فحص AQL", render: () => _qcAqlHtml() },
  { k: "fab", ic: "🧶", tr: "Kumaş Kontrol (4 Puan)", en: "Fabric Inspection (4-Point)", ar: "فحص القماش (4 نقاط)", render: () => _qfFabHtml() }
];
function openQc(tab, dept, only) {
  if (!currentUserIsNamedAccount) {
    try { showEmsToast(t3("🔒 Kalite Kontrol için giriş yapmanız gerekiyor.", "🔒 You need to sign in to open Quality Control.", "🔒 لازم تسجل دخول عشان تفتح مراقبة الجودة.")); } catch (e) {}
    return;
  }
  if (arguments.length) { _qcUI.dept = dept && QC_DEPT_TABS[dept] ? dept : ""; _qcUI.only = only && QC_TABS.some(x => x.k === only) ? only : ""; }
  if (tab && QC_TABS.some(x => x.k === tab)) _qcUI.tab = tab;
  if (_qcUI.only) _qcUI.tab = _qcUI.only;
  if (_qcUI.dept && QC_DEPT_TABS[_qcUI.dept].indexOf(_qcUI.tab) < 0) _qcUI.tab = QC_DEPT_TABS[_qcUI.dept][0];
  if (!_qcUI.ym) _qcUI.ym = _qcYm(_qcToday());
  _qcLoadLocal(); _qcWatch(_qcUI.ym); _qfLoadLocal(); _qfWatch(_qcUI.ym); _qgWatchAll(_qcUI.ym);
  saveLastView("qc", { tab: _qcUI.tab, dept: _qcUI.dept, only: _qcUI.only || "" });
  document.getElementById("qc-modal").classList.add("open");
  _qcRender();
}
function closeQc() {
  const m = document.getElementById("qc-modal");
  if (m) m.classList.remove("open");
  document.querySelectorAll("[data-qc-dlg]").forEach(o => o.remove());
}
const _qcIsOpen = () => { const m = document.getElementById("qc-modal"); return !!(m && m.classList.contains("open")); };
function _qcRefreshIfOpen() { if (_qcIsOpen() && !document.querySelector("[data-qc-dlg]")) _qcRender(true); try { _qcSectionRefresh(); } catch (e) {} }
function qcTab(t) { _qcUI.tab = t; _qcUI.s.res = ""; _qcUI.s.type = ""; saveLastView("qc", { tab: t, dept: _qcUI.dept, only: _qcUI.only || "" }); _qcRender(); const b = document.getElementById("qc-body"); if (b) b.scrollTop = 0; }
function qcMonth(d) { _qcUI.ym = _qcShiftYm(_qcUI.ym, d); _qcWatch(_qcUI.ym); _qfWatch(_qcUI.ym); _qgWatchAll(_qcUI.ym); _qcRender(); }
function qcFilter(f) { _qcUI.f = f; _qcRender(true); }
function _qcDlg(id, html) {
  document.querySelectorAll("#qc-dlg-" + id).forEach(o => o.remove());
  const o = document.createElement("div"); o.className = "ug-dlg-ov"; o.id = "qc-dlg-" + id; o.setAttribute("data-qc-dlg", "1"); o.setAttribute("data-ug-dlg", "1");
  o.innerHTML = `<div class="ug-dlg wide" role="dialog" aria-modal="true">${html}</div>`;
  document.body.appendChild(o);
  return o;
}
function _qcDlgClose() { _qcExampleOn = ""; Object.keys(_qcPend).forEach(k => { delete _qcPend[k]; }); document.querySelectorAll("[data-qc-dlg]").forEach(o => o.remove()); _qcRefreshIfOpen(); }

// ── Ana ekran ──
function _qcRender(keepScroll) {
  const inner = document.getElementById("qc-inner"), body = document.getElementById("qc-body");
  if (!inner) return;
  const sc = keepScroll && body ? body.scrollTop : 0;
  const ttl = document.getElementById("qc-title");
  if (ttl) ttl.textContent = _qcUI.only ? _qcL(QC_TABS.find(x => x.k === _qcUI.only)).toLocaleUpperCase(currentLang === "tr" ? "tr-TR" : undefined) : t3("KALİTE KONTROL", "QUALITY CONTROL", "مراقبة الجودة") + (_qcUI.dept ? " — " + _qcDeptName(_qcUI.dept).toLocaleUpperCase(currentLang === "tr" ? "tr-TR" : undefined) : "");
  const vis = _qcUI.only ? QC_TABS.filter(x => x.k === _qcUI.only) : _qcUI.dept ? QC_TABS.filter(x => QC_DEPT_TABS[_qcUI.dept].indexOf(x.k) >= 0) : QC_TABS;
  const tab = vis.find(x => x.k === _qcUI.tab) || vis[0];
  let h = `<div class="ug-tabs" role="tablist">${vis.map(x => `<button type="button" role="tab" class="${tab.k === x.k ? "on" : ""}" onclick="qcTab('${x.k}')">${x.ic} ${escHtml(_qcL(x))}</button>`).join("")}</div>`;
  h += `<div class="qc-guidebar"><button type="button" class="ug-btn" onclick="qcGuide(_qcUI.dept)">📖 ${t3("Rehber: bu sayfalar ne işe yarar?", "Guide: what are these pages for?", "الدليل: الصفحات دي لإيه؟")}</button></div>` + tab.render();
  inner.innerHTML = h;
  if (body) body.scrollTop = sc;
}
function _qcAqlHtml() {
  if (_qcUI.s.on) return _qcSearchHtml("aql");
  const ym = _qcUI.ym, all = (_qcByMonth[ym] || []).filter(_qcInDept).slice().sort((a, b) => String(b.date).localeCompare(String(a.date)) || String(b.at || "").localeCompare(String(a.at || "")));
  const list = _qcUI.f ? all.filter(x => x.type === _qcUI.f) : all;
  const pass = all.filter(x => !x.fail).length, fail = all.length - pass;
  const rate = all.length ? Math.round(pass * 100 / all.length) : 0;
  const defTotal = all.reduce((s, x) => s + (x.found ? (x.found.c || 0) + (x.found.ma || 0) + (x.found.mi || 0) : 0), 0);
  const kpi = (n, lab, c) => `<div class="qc-kpi" style="--c:${c}"><b>${n}</b><span>${lab}</span></div>`;
  let h = _qcHelpHtml("aql", all.length) + `<div class="qc-hero">${_qcCan() ? `<button type="button" class="qc-new" onclick="openQcForm()">＋ ${t3("Yeni Muayene", "New Inspection", "فحص جديد")}</button>` : ""}
    <div class="qc-mon"><button type="button" onclick="qcMonth(-1)" aria-label="‹">‹</button><b>${escHtml(_qcMonLbl(ym))}</b><button type="button" onclick="qcMonth(1)" aria-label="›">›</button></div>${_qcSearchBtn()}${_qcRepBtns("aql", _qcUI.dept, ym)}</div>`;
  if (!_qcCan()) h += `<div class="ug-muted" style="margin-bottom:12px;">🔒 ${t3("Muayene eklemek için yöneticiden \"Kalite Kontrol\" yetkisi isteyin. Kayıtları görebilirsiniz.", "Ask the administrator for the \"Quality Control\" permission to add inspections. You can view records.", "اطلب من المدير صلاحية \"مراقبة الجودة\" عشان تضيف فحوصات. تقدر تشوف السجلات.")}</div>`;
  h += `<div class="qc-kpis">${kpi(all.length, t3("Muayene", "Inspections", "الفحوصات"), "#1A3660")}${kpi(pass, t3("Kabul", "Accepted", "مقبول"), "#16A34A")}${kpi(fail, t3("Ret", "Rejected", "مرفوض"), "#DC2626")}${kpi("%" + rate, t3("Kabul oranı", "Acceptance rate", "نسبة القبول"), "#FF8000")}</div>`;
  h += `<div style="margin:0 0 8px;"><button type="button" class="ug-btn" onclick="qcDefectArchive()">📚 ${t3("Hata Fotoğrafı Arşivi", "Defect Photo Archive", "أرشيف صور العيوب")}</button></div>`;
  h += `<div class="qc-filt"><button type="button" class="${_qcUI.f ? "" : "on"}" onclick="qcFilter('')">${t3("Tümü", "All", "الكل")} (${all.length})</button>${QC_TYPES.map(x => `<button type="button" class="${_qcUI.f === x.k ? "on" : ""}" onclick="qcFilter('${x.k}')">${x.ic} ${escHtml(_qcL(x))} (${all.filter(i => i.type === x.k).length})</button>`).join("")}<span class="ug-muted" style="align-self:center;">${t3("Toplam hata", "Total defects", "إجمالي العيوب")}: ${defTotal}</span></div>`;
  if (!list.length) return h + `<div class="qc-empty">${t3("Bu ay için muayene kaydı yok.", "No inspection records for this month.", "مفيش سجلات فحص للشهر ده.")}</div>`;
  h += `<div class="qc-list">${list.map(_qcCardHtml).join("")}</div>`;
  return h;
}
function _qcCardHtml(it) {
  if (it.type === "proc") return _qcProcCardHtml(it);
  const ty = _qcType(it.type), f = it.found || {};
  return `<div class="qc-card ${it.fail ? "fail" : ""}" onclick="openQcForm('${it.id}')">
    <div class="qc-main"><h4>${escHtml(it.style || "—")}${it.po ? ` <span style="font-weight:600; color:#64748B;">· ${escHtml(it.po)}</span>` : ""}</h4>
      <small>📅 ${_qcDateLbl(it.date)}${it.customer ? " · 🏷️ " + escHtml(it.customer) : ""}${it.source ? " · 🏭 " + escHtml(it.source) : ""}${it.resp ? " · 👤 " + escHtml(it.resp) : ""}</small>
      <div style="margin-top:5px; display:flex; gap:6px; flex-wrap:wrap; align-items:center;">${_ugChip(_qcL(ty), ty.c, ty.ic)}<span class="qc-badge ${it.fail ? "fail" : "pass"}">${it.fail ? "❌ " + t3("RET", "REJECT", "مرفوض") : "✅ " + t3("KABUL", "ACCEPT", "مقبول")}</span></div></div>
    <div class="qc-nums">${t3("Parti / Numune", "Lot / Sample", "الدفعة / العينة")}<b>${it.lot} / ${it.n}</b></div>
    <div class="qc-nums">${t3("Kritik · Majör · Minör", "Crit · Maj · Min", "حرج · رئيسي · ثانوي")}<b>${f.c || 0} · ${f.ma || 0} · ${f.mi || 0}</b></div>
  </div>`;
}

// ═══ BAND İÇİ PROSES KONTROL (28.11.2026) ═══
// Kullanıcı tarifi: hat sonunu beklemeden dikim sürerken hatayı kaynağında yakalamak; hatalı parçanın banttan ilerleyip diğer operasyonlara girmesini ve tamir maliyetini önlemek.
// Uygulama: kritik operasyonlardan (yaka, kol, fermuar, cep kapağı, biye) sonra kontrol noktası; kontrolcü her operasyondan SAATTE 7 yarı mamul alır (QC_PROC_N); sonuç TRAFİK IŞIĞI kartıyla görselleştirilir:
//   YEŞİL = hata yok, üretim devam · SARI = küçük / sınırda hata, operatör uyarılır, sonraki kontrol daha sık (30 dk'da bir) · KIRMIZI = kritik hata, makine durdurulur, şef ve teknisyen çözene kadar üretime izin verilmez.
// Form: NSCS "Sewing Process Control Form" (NQP.SW.FRM.03.01) dijital karşılığı: satır = operasyon + operatör (≤65), sütun = 10 saat dilimi, her hücrede 7 parçadan hatalı adedi (boş = o saat kontrol yapılmadı); satırda "Kritik" işareti kırmızı kart verir.
// Parti, numune tablosu ve AQL YOKTUR. Kayıt: type "proc", rows [{ op, oper, crit, c: [[7, hatalı] | [null, null] × 10] }], dec (ok / warn / stop), cards {g, y, r}. Karar = satırların GÜNCEL kartlarının (son kontrol edilen saat; kritik işaretliyse kırmızı) en kötüsü; kritik sınıflı hata satırı varsa kırmızı.
// Excel formu (FRM) ayrı belge olarak kalır; bu modül veriyi portalda saklar ve raporlar.
const QC_PROC_SLOTS = [ "07:30-08:30", "08:30-09:30", "09:30-10:30", "10:30-11:30", "11:30-12:30", "13:30-14:30", "14:30-15:30", "15:30-16:30", "16:30-17:30", "17:30-18:30" ];
const QC_PROC_MAXROWS = 65, QC_PROC_N = 7;
const _qcIsProc = () => ((document.querySelector('input[name="qc-type"]:checked') || {}).value === "proc");
const _qcProcDec = (found, red, yellow) => (red || (found.c || 0) > 0) ? "stop" : (yellow ? "warn" : "ok");
const _qcProcDecTxt = d => d === "stop" ? t3("KIRMIZI KART — HATTI DURDUR", "RED CARD — STOP THE LINE", "كارت أحمر — أوقف الخط") : d === "warn" ? t3("SARI KART — UYARI", "YELLOW CARD — WARNING", "كارت أصفر — تحذير") : t3("YEŞİL KART — HATTA DEVAM", "GREEN CARD — CONTINUE", "كارت أخضر — كمّل");
const _qcProcDecIc = d => d === "stop" ? "🔴" : d === "warn" ? "🟡" : "🟢";
const _qcProcDecAct = d => d === "stop" ? t3("Kontrol edilen 7 parçada 2 veya daha fazla hata (ya da tek bir kritik / kabul edilemez hata) bulundu: istasyondaki üretim derhal durdurulur. Kalite kontrolcü ve bant şefi operatörle birlikte hatanın kaynağını (makine ayarı, iplik tansiyonu, operatör tekniği vb.) çözmeden üretime geçilmez. Hatalı parçalar aynı operatöre geri verilir (rework).", "2 or more defects (or a single critical / unacceptable defect) were found in the 7 pieces checked: production at the station is stopped immediately. Production does not resume until the quality inspector and the line supervisor, together with the operator, have solved the source of the defect (machine setting, thread tension, operator technique etc.). Defective pieces go back to the same operator (rework).", "اتلاقى عيبين أو أكتر (أو عيب حرج واحد / مرفوض) في الـ7 قطع المفحوصة: الإنتاج في المحطة بيتوقف فوراً. مفيش رجوع للإنتاج لحد ما مراقب الجودة وشيف الخط مع العامل يحلوا مصدر العيب (ضبط الماكينة، شد الخيط، تكنيك العامل إلخ). والقطع المعيبة بترجع لنفس العامل (إعادة شغل).")
  : d === "warn" ? t3("Kontrol edilen 7 parçanın birinde küçük (minör) hata var: üretim durdurulmaz ama operatör ve bant şefi uyarılır; operatörün dikkati artırılır ve yakın takibe alınır (bir sonraki kontrol 30 dakikada bir). Hatalı parça aynı operatöre geri verilir; aynı operatörde tekrar ederse bant şefi doğru dikim tekniğini gösterir, sorun makineden ise bakımcı çağrılır.", "There is 1 small (minor) defect in the 7 pieces checked: production is not stopped but the operator and the line supervisor are warned; the operator's attention is raised and he or she is followed closely (next check every 30 minutes). The defective piece goes back to the same operator; if it repeats with the same operator the line supervisor shows the correct sewing technique, and if the machine is the cause the maintenance technician is called.", "فيه عيب صغير (ثانوي) واحد في الـ7 قطع المفحوصة: الإنتاج مبيتوقفش لكن العامل وشيف الخط بيتنبّهوا؛ وبيتزود انتباه العامل وبيتتابع عن قرب (الفحص الجاي كل 30 دقيقة). والقطعة المعيبة بترجع لنفس العامل؛ ولو اتكرر مع نفس العامل شيف الخط بيوريه طريقة الخياطة الصح، ولو السبب الماكينة بيتندهله فني الصيانة.")
  : t3("0 hata: kontrol edilen numunelerde hiçbir hata bulunmadı; işlem standartlara uygun, üretim normal devam eder. Aynı sıklıkta (saatte 7 parça) kontrole devam edin.", "0 defects: no defect was found in the samples checked; the work meets the standards and production continues normally. Keep checking at the same frequency (7 pieces per hour).", "0 عيب: مفيش عيوب في العينات المفحوصة؛ الشغل مطابق للمعايير والإنتاج بيكمّل عادي. كمّل الفحص بنفس التكرار (7 قطع في الساعة).");
const _qcPf = x => (Math.round((Number(x) || 0) * 10) / 10).toLocaleString(_qcLoc(), { maximumFractionDigits: 1 });
const _qcPn = v => { if (v === "" || v == null) return null; const n = Math.max(0, Math.floor(Number(v))); return isNaN(n) ? null : n; };
// Hücre / satır kartı: kritik işaretli satır kırmızı; hata yoksa yeşil; en az 1 hatalı parça sarı; kontrol yapılmadıysa boş
const _qcProcSt = (h, crit) => crit ? "r" : (h == null ? "" : (h >= 2 ? "r" : (h === 1 ? "y" : "g")));
const _qcProcStIc = st => st === "r" ? "🔴" : st === "y" ? "🟡" : st === "g" ? "🟢" : "";
// Satırın güncel kartı: kritik ise kırmızı, değilse son kontrol edilen saatin kartı
const _qcProcCur = r => { if (r.crit) return "r"; let last = null; (r.c || []).forEach(k => { if (k && k[1] != null) last = k[1]; }); return last == null ? "" : (last >= 2 ? "r" : (last === 1 ? "y" : "g")); };
function _qcProcRow(r) {
  r = r || {}; const c = r.c || [];
  const opt = h => `<option value="">${t3("Hatalı?", "Defect?", "معيب؟")}</option>` + [ 0, 1, 2, 3, 4, 5, 6, 7 ].map(n => `<option value="${n}" ${h != null && h !== "" && Number(h) === n ? "selected" : ""}>${n}</option>`).join("");
  return `<tr class="qp-r"><td class="qp-no"></td><td><input class="ug-in qp-op" value="${escHtml(r.op || "")}" placeholder="${escHtml(t3("Operasyon", "Operation", "العملية"))}" autocomplete="off"></td><td><input class="ug-in qp-oper" value="${escHtml(r.oper || "")}" placeholder="${escHtml(t3("Operatör", "Operator", "العامل"))}" autocomplete="off"></td>`
    + QC_PROC_SLOTS.map((s, i) => { const k = c[i] || [ null, null ]; return `<td class="qp-c"><div class="qp-k7">${QC_PROC_N} ${t3("kontrol", "checked", "مفحوص")}</div><select class="qp-d" onchange="qcCalc()" aria-label="${escHtml(s)} ${escHtml(t3("hatalı adet", "defective quantity", "كمية معيبة"))}">${opt(k[1])}</select></td>`; }).join("")
    + `<td class="qp-k"><label class="qp-crit" title="${escHtml(t3("Kritik hata: kırmızı kart, makine durdurulur", "Critical defect: red card, the machine is stopped", "عيب حرج: كارت أحمر، الماكينة بتتوقف"))}"><input type="checkbox" class="qp-ci" ${r.crit ? "checked" : ""} onchange="qcCalc()"> <span style="font-size:10.5px;">${t3("Kritik", "Critical", "حرج")}</span></label></td><td class="qp-t"></td><td><button type="button" class="ug-btn" onclick="this.closest('tr').remove(); qcCalc();" aria-label="${escHtml(t3("Sil", "Remove", "حذف"))}">✕</button></td></tr>`;
}
function qcProcAddRow() { const b = document.getElementById("qp-rows"); if (!b) return; if (b.rows.length >= QC_PROC_MAXROWS) { alert(t3("En çok 65 satır eklenebilir.", "At most 65 rows can be added.", "أقصى عدد صفوف 65.")); return; } b.insertAdjacentHTML("beforeend", _qcProcRow()); qcCalc(); }
function _qcProcTable(rows) {
  const head = QC_PROC_SLOTS.map(s => `<th>${s.replace("-", "–<br>")}</th>`).join("");
  return `<div class="ug-muted" style="margin:0 0 6px;">${t3("Her saat diliminde bu operasyondan 7 parça kontrol edilir (kontrol adedi sabit 7). Altındaki kutudan o 7 parçadan kaçının HATALI çıktığını seçin: 0 = hatasız (yeşil), 1 = küçük hata (sarı), 2 veya daha fazla = kırmızı. Kutu boş (Hatalı?) kalırsa o saatte kontrol yapılmamış sayılır.", "In each time slot 7 pieces are checked from this operation (the checked quantity is fixed at 7). In the box below choose how many of those 7 were DEFECTIVE: 0 = no defect (green), 1 = one small defect (yellow), 2 or more = red. If the box stays empty (Defect?) no check is counted for that hour.", "في كل ساعة بيتفحص 7 قطع من العملية دي (عدد المفحوص ثابت 7). من الخانة اللي تحتها اختار كام قطعة من الـ7 طلعت معيبة: 0 = مفيش عيب (أخضر)، 1 = عيب صغير (أصفر)، 2 أو أكتر = أحمر. لو الخانة فاضية (معيب؟) مبيتحسبش فحص في الساعة دي.")}</div><div class="qp-wrap"><table class="qp-tbl"><colgroup>${[ 2, 13, 10 ].concat(QC_PROC_SLOTS.map(() => 5.8)).concat([ 5, 9, 4 ]).map(w => `<col style="width:${w}%">`).join("")}</colgroup><thead><tr><th class="qp-no">#</th><th>${t3("Operasyon", "Process name", "اسم العملية")}</th><th>${t3("Operatör", "Operator name", "اسم العامل")}</th>${head}<th title="${escHtml(t3("Kritik hata bulunduysa işaretleyin: kart kırmızı olur, hat durdurulur", "Tick if a critical defect was found: the card turns red and the line is stopped", "علّم لو لقيت عيب حرج: الكارت بيبقى أحمر والخط بيتوقف"))}">${t3("Kritik hata var?", "Critical defect?", "عيب حرج؟")}</th><th title="${escHtml(t3("Daire: operasyonun güncel kartı (son kontrol edilen saat). Sayı: gün boyu hatalı parça toplamı", "Circle: the operation's current card (latest checked hour). Number: total defective pieces of the day", "الدايرة: الكارت الحالي للعملية (آخر ساعة اتفحصت). الرقم: إجمالي القطع المعيبة في اليوم"))}">${t3("Güncel kart · toplam hatalı parça", "Current card · total defective pieces", "الكارت الحالي · إجمالي القطع المعيبة")}</th><th></th></tr></thead><tbody id="qp-rows">${(rows || []).map(_qcProcRow).join("")}</tbody><tfoot id="qp-foot"></tfoot></table></div>`;
}
function _qcProcReadRows() {
  return Array.from(document.querySelectorAll("#qp-rows .qp-r")).map(tr => ({ op: tr.querySelector(".qp-op").value.trim(), oper: tr.querySelector(".qp-oper").value.trim(), crit: tr.querySelector(".qp-ci").checked,
    c: Array.from(tr.querySelectorAll(".qp-c")).map(td => { const h = _qcPn(td.querySelector(".qp-d").value); return h == null ? [ null, null ] : [ QC_PROC_N, Math.min(h, QC_PROC_N) ]; }), el: tr }));
}
const _qcProcRowSum = c => { let i = 0, d = 0; (c || []).forEach(k => { i += (k && k[0]) || 0; d += (k && k[1]) || 0; }); return { i: i, d: d, rate: i > 0 ? d * 100 / i : 0 }; };
function qcTypeChange() {
  const p = _qcIsProc(), a = document.getElementById("qc-aqlbox"), b = document.getElementById("qc-procbox");
  if (a) a.style.display = p ? "none" : "contents"; if (b) b.style.display = p ? "block" : "none";
  const dg = document.querySelector("#qc-dlg-form .ug-dlg"); if (dg) { dg.classList.toggle("qp-wide", p); }
  const lim = document.getElementById("qc-lim"); if (lim && p) lim.innerHTML = "";
  const ti = document.getElementById("qc-form-title"); if (ti && ti.dataset.new === "1") ti.textContent = p ? "🧵 " + t3("Yeni Band İçi Proses Kontrol", "New In-line Process Inspection", "فحص عملية على الخط جديد") : "📏 " + t3("Yeni AQL Muayene", "New AQL Inspection", "فحص AQL جديد");
  const hn = document.querySelector("#qc-dlg-form .qc-hint"); if (hn) hn.outerHTML = _qcFormHint(p ? "proc" : "aql");
  const mn = document.getElementById("qc-method-note"); if (mn) { if (!mn.dataset.aql) mn.dataset.aql = mn.innerHTML; mn.innerHTML = p ? escHtml(t3("Yöntem: Band içi (inline) proses kontrol; hat sonu beklenmeden hata kaynağında yakalanır. Her operasyondan saatte 7 parça kontrol edilir. Trafik ışığı: 0 hata yeşil (devam), 1 küçük hata sarı (uyarı, sonraki kontrol 30 dk'da bir), 2 veya daha fazla hata ya da kritik hata kırmızı (üretim durdurulur). Parti numunesi ve AQL yoktur.", "Method: In-line process inspection; defects are caught at the source without waiting for the end of the line. 7 pieces per hour are checked from each operation. Traffic light: 0 defects green (continue), 1 small defect yellow (warning, next check every 30 min), 2 or more defects or a critical defect red (production stopped). There is no lot sample and no AQL.", "الطريقة: فحص العملية على الخط؛ العيب بيتمسك من مصدره من غير استنى نهاية الخط. بيتفحص 7 قطع كل ساعة من كل عملية. إشارة المرور: 0 عيب أخضر (كمّل)، عيب صغير واحد أصفر (تحذير والفحص الجاي كل 30 دقيقة)، عيبين أو أكتر أو عيب حرج أحمر (الإنتاج بيتوقف). مفيش عينة دفعة ولا AQL.")) : mn.dataset.aql; }
  if (p && b) { try { b.scrollIntoView({ block: "start" }); } catch (e) {} }
  qcCalc();
}
function qcProcCalc() {
  const box = document.getElementById("qc-res"); if (!box) return null;
  const rows = _qcProcReadRows(), defs = _qcReadDefs(), found = _qcFoundOf(defs);
  const slotI = QC_PROC_SLOTS.map(() => 0), slotD = QC_PROC_SLOTS.map(() => 0), cards = { g: 0, y: 0, r: 0 }; let I = 0, D = 0, n = 0; const yRows = [], rRows = [];
  rows.forEach((r, ri) => {
    const sm = _qcProcRowSum(r.c); I += sm.i; D += sm.d; if (sm.i > 0 || r.op || r.oper || r.crit) n++;
    r.c.forEach((k, i) => { slotI[i] += k[0] || 0; slotD[i] += k[1] || 0; const td = r.el.querySelectorAll(".qp-c")[i]; if (td) td.className = "qp-c " + _qcProcSt(k[1], false); });
    const cur = _qcProcCur(r); if (cur === "g") cards.g++; else if (cur === "y") { cards.y++; yRows.push(r.op || ("#" + (ri + 1))); } else if (cur === "r") { cards.r++; rRows.push(r.op || ("#" + (ri + 1))); }
    const no = r.el.querySelector(".qp-no"), t = r.el.querySelector(".qp-t"); if (no) no.textContent = ri + 1;
    if (t) { t.innerHTML = (cur ? `<span style="font-size:15px;">${_qcProcStIc(cur)}</span> ` : "") + (sm.i > 0 ? `<b>${sm.d}</b>` : ""); t.className = "qp-t " + cur; }
    r.el.classList.toggle("crit", !!r.crit);
  });
  const foot = document.getElementById("qp-foot");
  if (foot) foot.innerHTML = `<tr><td></td><td colspan="2" style="text-align:end; font-weight:800;">${t3("Saat toplamı (hatalı / kontrol)", "Hour total (defective / checked)", "إجمالي الساعة (معيب / مفحوص)")}</td>${QC_PROC_SLOTS.map((s, i) => `<td><b style="color:#DC2626;">${slotD[i]}</b> / <b>${slotI[i]}</b></td>`).join("")}<td></td><td><b>${D}</b></td><td></td></tr>`;
  if (I < 1 && !cards.r) { box.innerHTML = `<div class="ug-muted">${t3("Her operasyon için saat diliminde 7 parçadan kaçının hatalı çıktığını seçin; kartlar (yeşil, sarı, kırmızı) ve karar otomatik gelir.", "For each operation choose how many of the 7 pieces were defective in the time slot; the cards (green, yellow, red) and the decision appear automatically.", "لكل عملية اختار كام قطعة من الـ7 طلعت معيبة في الساعة؛ والكروت (أخضر، أصفر، أحمر) والقرار بيظهروا لوحدهم.")}</div>`; return null; }
  const dec = _qcProcDec(found, cards.r > 0, cards.y > 0), rate = I > 0 ? D * 100 / I : 0, bad = dec !== "ok";
  box.innerHTML = `<div class="qc-plan"><div class="pass"><small>${t3("Güncel kartlar", "Current cards", "الكروت الحالية")}</small><b style="font-size:20px;">🟢 ${cards.g} · 🟡 ${cards.y} · 🔴 ${cards.r}</b><small>${n} ${t3("operasyon", "operations", "عملية")}</small></div><div><small>${t3("Kontrol edilen · Hatalı", "Checked · Defective", "مفحوص · معيب")}</small><b>${I} · ${D}</b><small>${t3("Hatalı oranı", "Defective rate", "نسبة المعيب")} %${_qcPf(rate)} · RFT %${_qcPf(100 - rate)}</small></div><div class="${bad ? "fail" : "pass"}"><small>${t3("Karar", "Decision", "القرار")}</small><b style="font-size:20px;">${_qcProcDecIc(dec)}</b><small>${t3("Saatte her operasyondan", "Per hour from each operation", "كل ساعة من كل عملية")} ${QC_PROC_N} ${t3("parça", "pieces", "قطعة")}</small></div></div>
    <div class="qc-verdict ${bad ? "fail" : "pass"}">${_qcProcDecIc(dec)} ${_qcProcDecTxt(dec)}</div><div class="qc-why">${escHtml(_qcProcDecAct(dec))}${rRows.length ? `<br><b>🔴 ${escHtml(rRows.join(", "))}</b>` : ""}${yRows.length ? `<br><b>🟡 ${escHtml(yRows.join(", "))}</b> — ${t3("sonraki kontrol 30 dakikada bir", "next check every 30 minutes", "الفحص الجاي كل 30 دقيقة")}` : ""}</div>`;
  return { rows: rows, I: I, D: D, rate: rate, dec: dec, defs: defs, found: found, cards: cards, n: n };
}
function qcProcSave(id) {
  const style = _qcV("qc-style"), line = _qcV("qp-line"), date = _qcV("qc-date") || _qcToday();
  if (!style) { alert(t3("Model / Ürün adı zorunludur.", "Style / product name is required.", "اسم الموديل / المنتج مطلوب.")); return; }
  if (!line) { alert(t3("Hat / Band adı zorunludur.", "Line / band name is required.", "اسم الخط / البند مطلوب.")); return; }
  const c = qcProcCalc(); if (!c) { alert(t3("En az bir operasyon için kontrol sonucu girin.", "Enter a check result for at least one operation.", "اكتب نتيجة فحص لعملية واحدة على الأقل.")); return; }
  const old = id ? _qcFind(id) : null;
  const me = fbAuth && fbAuth.currentUser ? fbAuth.currentUser.email : currentUserEmail || "";
  const rows = c.rows.filter(r => r.op || r.oper || r.crit || r.c.some(k => k[1] != null)).map(r => ({ op: r.op, oper: r.oper, crit: !!r.crit, c: r.c }));
  const rec = Object.assign({}, old || { id: _qcId(), by: me, byName: currentUserName || "", at: new Date().toISOString() }, {
    date: date, dept: _qcV("qc-dept"), type: "proc", style: style, po: _qcV("qc-po"), customer: _qcV("qc-customer"), source: _qcV("qc-source"), resp: _qcV("qc-resp"),
    line: line, slots: QC_PROC_SLOTS, rows: rows, insp: c.I, du: c.D, rate: Math.round(c.rate * 100) / 100, dec: c.dec, cards: c.cards,
    lot: c.I, n: c.I, code: "", lvl: "", aql: {}, ac: {}, re: {}, defs: c.defs, found: c.found, fail: c.dec !== "ok", note: _qcV("qc-note"), lang: currentLang
  });
  if (old) rec.editedBy = me;
  const oldYm = old ? _qcYm(old.date) : null, ym = _qcYm(date);
  if (old && oldYm !== ym) { _qcByMonth[oldYm] = (_qcByMonth[oldYm] || []).filter(x => x.id !== old.id); _qcSave(oldYm); }
  _qcWatch(ym);
  const arr = _qcByMonth[ym] = (_qcByMonth[ym] || []).filter(x => x.id !== rec.id); arr.push(rec);
  const pw = document.getElementById("qc-prodwrap"), pids = pw ? _qcPhIds(pw) : []; rec.prodPh = pids[0] || "";
  _qcPhCommit((old ? old.defs : []).concat(old && old.prodPh ? [ { ph: [ old.prodPh ] } ] : []), rec.defs.concat(rec.prodPh ? [ { ph: [ rec.prodPh ] } ] : []));
  _qcSave(ym).then(ok => { if (ok) showEmsToast("✅ " + t3("Band içi kontrol kaydedildi.", "In-line inspection saved.", "تم حفظ فحص الخط.")); });
  _qcUI.ym = ym; _qcDlgClose();
}
// PDF: NSCS "Sewing Process Control Form" düzeni; hücreler trafik ışığı renginde (yeşil / sarı / kırmızı); tablo 6'şar satırlık parçalara bölünür (sayfa kesimi için)
function _qcProcReportHtml(it, phMap) {
  const ty = _qcType(it.type), f = it.found || {}, esc = escHtml, rows = it.rows || [], slots = it.slots || QC_PROC_SLOTS, dec = it.dec || (it.fail ? "warn" : "ok"), cards = it.cards || { g: 0, y: 0, r: 0 };
  const col = dec === "stop" ? "#DC2626" : dec === "warn" ? "#D97706" : "#16A34A";
  const kpi = _pdfKpiBandHtml([
    { label: t3("Kontrol Edilen", "Checked", "المفحوص"), val: it.insp, sub: rows.length + " " + t3("operasyon", "operations", "عملية") + " · " + QC_PROC_N + " " + t3("parça / saat", "pieces / hour", "قطع / ساعة") },
    { label: t3("Hatalı Parça", "Defective Units", "قطع معيبة"), val: it.du || 0, sub: t3("Oran", "Rate", "النسبة") + " %" + _qcPf(it.rate) },
    { label: t3("Güncel Kartlar", "Current Cards", "الكروت الحالية"), val: "🟢" + (cards.g || 0) + "·🟡" + (cards.y || 0) + "·🔴" + (cards.r || 0) },
    { label: t3("Karar", "Decision", "القرار"), val: _qcProcDecIc(dec), sub: _qcProcDecTxt(dec).split(" — ")[0], color: col }
  ], { narrow: true });
  const W = [ 3, 13, 11 ].concat(slots.map(() => 6.2)).concat([ 11 ]), cg = `<colgroup>${W.map(w => `<col style="width:${w}%">`).join("")}</colgroup>`;
  const th = `padding:5px 2px; font-size:8px; color:#fff; background:#1A3660; text-align:center; border:1px solid #fff; line-height:1.2;`, td = `padding:4px 2px; font-size:9.5px; border:1px solid #CBD5E1; text-align:center; vertical-align:middle;`;
  const BG = { g: "#DCFCE7", y: "#FEF08A", r: "#FCA5A5", "": "#fff" };
  const head = `<thead><tr><th style="${th}">#</th><th style="${th}">${t3("Operasyon", "Process Name", "اسم العملية")}</th><th style="${th}">${t3("Operatör", "Operator Name", "اسم العامل")}</th>${slots.map(s => `<th style="${th}">${s.replace("-", "–<br>")}<br><span style="font-weight:600;">${t3("H / 7", "D / 7", "ع / 7")}</span></th>`).join("")}<th style="${th}">${t3("Toplam · Kart", "Total · Card", "إجمالي · كارت")}</th></tr></thead>`;
  const rowHtml = (r, i) => { const sm = _qcProcRowSum(r.c), cur = _qcProcCur(r); return `<tr><td style="${td} color:#64748B;">${i + 1}</td><td style="${td} text-align:start; font-weight:700;">${esc(r.op || "")}${r.crit ? " 🔴" : ""}</td><td style="${td} text-align:start;">${esc(r.oper || "")}</td>${slots.map((s, k) => { const c = (r.c || [])[k] || [ null, null ], st = _qcProcSt(c[1], false); return `<td style="${td} background:${BG[st]}; font-weight:800;">${c[1] == null ? "" : c[1] + "<span style=\"font-weight:600; color:#64748B;\">/7</span>"}</td>`; }).join("")}<td style="${td} background:${BG[cur]}; font-weight:900;">${_qcProcStIc(cur)} ${sm.i > 0 ? sm.d : ""}</td></tr>`; };
  const tot = slots.map((s, k) => { let a = 0, b = 0; rows.forEach(r => { const c = (r.c || [])[k] || []; a += c[0] || 0; b += c[1] || 0; }); return [ a, b ]; });
  const foot = `<tr style="background:#F1F5F9;"><td style="${td}" colspan="3"><b>${t3("Saat toplamı (hatalı / kontrol)", "Hour total (defective / checked)", "إجمالي الساعة (معيب / مفحوص)")}</b></td>${tot.map(c => `<td style="${td}"><b style="color:#DC2626;">${c[1]}</b>/${c[0]}</td>`).join("")}<td style="${td} font-weight:900;">${it.du || 0}</td></tr>`;
  const chunks = []; for (let i = 0; i < rows.length; i += 6) chunks.push(rows.slice(i, i + 6));
  const tables = chunks.map((ch, ci) => `<table style="width:100%; border-collapse:collapse; table-layout:fixed; margin-bottom:6px;">${cg}${head}<tbody>${ch.map((r, k) => rowHtml(r, ci * 6 + k)).join("")}${ci === chunks.length - 1 ? foot : ""}</tbody></table>`).join("");
  const legend = `<div style="display:flex; flex-wrap:wrap; gap:6px; font-size:10.5px; margin:4px 0 8px;"><span style="background:#DCFCE7; border:1px solid #86EFAC; border-radius:6px; padding:3px 8px;">🟢 ${t3("Yeşil: hata yok, üretim devam", "Green: no defect, production continues", "أخضر: مفيش عيب، الإنتاج مكمّل")}</span><span style="background:#FEF08A; border:1px solid #FDE047; border-radius:6px; padding:3px 8px;">🟡 ${t3("Sarı: 1 küçük hata, operatör ve bant şefi uyarılır, sonraki kontrol 30 dk'da bir", "Yellow: 1 small defect, operator and supervisor warned, next check every 30 min", "أصفر: عيب صغير واحد، تنبيه العامل والشيف، الفحص الجاي كل 30 دقيقة")}</span><span style="background:#FCA5A5; border:1px solid #F87171; border-radius:6px; padding:3px 8px;">🔴 ${t3("Kırmızı: 2 veya daha fazla hata ya da kritik hata, üretim durdurulur", "Red: 2 or more defects or a critical defect, production stopped", "أحمر: عيبين أو أكتر أو عيب حرج، الإنتاج بيتوقف")}</span></div>`;
  const defs = it.defs || [];
  const defRows = defs.length ? `<div style="font-size:13px; font-weight:900; color:#1E293B; margin:12px 0 6px;">🔍 ${t3("Bulunan Hatalar", "Defects Found", "العيوب الموجودة")}</div>
    <table style="width:100%; border-collapse:collapse;"><thead><tr><th style="${_qcTH}">${t3("Sınıf", "Class", "الفئة")}</th><th style="${_qcTH}">${t3("Hata", "Defect", "العيب")}</th><th style="${_qcTH}">${t3("Adet", "Qty", "العدد")}</th></tr></thead><tbody>${defs.map(d => { const c = QC_CLASSES.find(x => x.k === d.k) || QC_CLASSES[2]; return `<tr><td style="${_qcTD} font-weight:800; color:${c.c};">${esc(_qcL(c))}</td><td style="${_qcTD}">${esc(d.name || "—")}</td><td style="${_qcTD} font-weight:800;">${d.qty}</td></tr>`; }).join("")}</tbody></table>` : "";
  return `${_pdfHeadHtml({ logo: EMS_REPORT_LOGO, size: "sm", title: _reportTitle("Dikim Proses Kontrol Formu (Band İçi)", "Sewing Process Control Form (In-line)", "نموذج مراقبة عملية الخياطة (على الخط)", _qcDateLbl(it.date)), sub: esc([ _qcDeptName(it.dept), _qcL(ty), "NQP.SW.FRM.03.01" ].filter(Boolean).join(" · ")), icon: "🧵" })}${kpi}
    <table style="width:100%; border-collapse:collapse; margin:10px 0;"><tr>${_qcCell(t3("Model / Ürün", "Style / Product", "الموديل / المنتج"), it.style)}${_qcCell(t3("Sipariş / PO", "Order / PO", "الأوردر"), it.po)}${_qcCell(t3("Müşteri", "Customer", "العميل"), it.customer)}${_qcCell(t3("Hat / Band", "Line / Band", "الخط / البند"), it.line)}</tr>
      <tr>${_qcCell(t3("Tarih", "Date", "التاريخ"), _qcDateLbl(it.date))}${_qcCell(t3("Üretim Bölümü", "Production Section", "قسم الإنتاج"), _qcDeptName(it.dept))}${_qcCell(t3("Bölüm Sorumlusu", "Section Responsible", "مسؤول القسم"), it.resp)}${_qcCell(t3("Hat Kalite Kontrolcüsü", "Line Inspector", "مفتش الخط"), it.byName || it.by)}</tr></table>
    <div style="font-size:13px; font-weight:900; color:#1E293B; margin:6px 0 4px;">🕐 ${t3("Saat Dilimine Göre Kontrol (her operasyondan saatte 7 parça; hücre = hatalı adet)", "Checks by Time Slot (7 pieces per hour from each operation; cell = defective quantity)", "الفحص حسب الساعة (7 قطع كل ساعة من كل عملية؛ الخانة = العدد المعيب)")}</div>${legend}${tables}
    ${defRows}${_qcVerdictHtml(dec === "ok", _qcProcDecIc(dec) + " " + _qcProcDecTxt(dec), _qcProcDecIc(dec) + " " + _qcProcDecTxt(dec))}
    <div style="margin:8px 0; padding:9px 12px; border:1px solid #CBD5E1; border-radius:8px; font-size:11.5px; line-height:1.6; background:#F8FAFC;"><b>${t3("Önerilen işlem", "Recommended action", "الإجراء المقترح")}:</b> ${esc(_qcProcDecAct(dec))}</div>${_qcNoteHtml(it.note)}${_qcPhotosHtml(it, phMap)}
    <div style="margin-top:10px; font-size:10.5px; color:#64748B; line-height:1.5;">${t3("Yöntem: Band içi (inline) proses kontrol; hat sonu beklenmeden hata kaynağında yakalanır. Kontrolcü kritik operasyonlardan sonra her operasyondan saatte 7 yarı mamul alır ve trafik ışığı sistemiyle değerlendirir: yeşil (0 hata), sarı (1 küçük hata; operatör ve bant şefi uyarılır, kontrol sıklığı artar), kırmızı (2 veya daha fazla hata ya da kritik hata; üretim durdurulur). Parti numunesi ve AQL yoktur. Hatalı oranı % = hatalı × 100 / kontrol edilen; RFT % = 100 − oran.", "Method: In-line process inspection; defects are caught at the source without waiting for the end of the line. After the critical operations the inspector takes 7 semi-finished pieces per hour from each operation and judges them with the traffic light system: green (0 defects), yellow (1 small defect; the operator and the supervisor are warned and checks become more frequent), red (2 or more defects or a critical defect; production is stopped). There is no lot sample and no AQL. Defective rate % = defective × 100 / checked; RFT % = 100 − rate.", "الطريقة: فحص العملية على الخط؛ العيب بيتمسك من مصدره من غير استنى نهاية الخط. بعد العمليات الحرجة المفتش بياخد 7 قطع نص مصنعة كل ساعة من كل عملية ويحكم عليها بنظام إشارة المرور: أخضر (0 عيب)، أصفر (عيب صغير واحد؛ العامل والشيف بيتنبّهوا والفحص بيبقى أكتر تكراراً)، أحمر (عيبين أو أكتر أو عيب حرج؛ الإنتاج بيتوقف). مفيش عينة دفعة ولا AQL. نسبة المعيب % = المعيب × 100 / المفحوص؛ RFT % = 100 − النسبة.")}</div>${_qcFoot()}`;
}
function _qcProcCardHtml(it) {
  const ty = _qcType(it.type), dec = it.dec || (it.fail ? "warn" : "ok"), cards = it.cards || { g: 0, y: 0, r: 0 };
  return `<div class="qc-card ${it.fail ? "fail" : ""}" onclick="openQcForm('${it.id}')">
    <div class="qc-main"><h4>${escHtml(it.style || "—")}${it.po ? ` <span style="font-weight:600; color:#64748B;">· ${escHtml(it.po)}</span>` : ""}</h4>
      <small>📅 ${_qcDateLbl(it.date)}${it.line ? " · 🧵 " + escHtml(it.line) : ""}${(it.rows || []).length ? " · " + it.rows.length + " " + t3("operasyon", "operations", "عملية") : ""}</small>
      <div style="margin-top:5px; display:flex; gap:6px; flex-wrap:wrap; align-items:center;">${_ugChip(_qcL(ty), ty.c, ty.ic)}<span class="qc-badge ${it.fail ? "fail" : "pass"}">${_qcProcDecIc(dec)} ${_qcProcDecTxt(dec)}</span></div></div>
    <div class="qc-nums">${t3("Kartlar", "Cards", "الكروت")}<b>🟢${cards.g || 0} 🟡${cards.y || 0} 🔴${cards.r || 0}</b></div>
    <div class="qc-nums">${t3("Kontrol · Hatalı", "Checked · Defective", "مفحوص · معيب")}<b>${it.insp || 0} · ${it.du || 0}</b></div>
  </div>`;
}

// ── Muayene formu ──
function _qcAqlOpts(sel) { const l = QC_AQLS.slice(); if (sel != null && sel !== "" && l.indexOf(Number(sel)) < 0) l.push(Number(sel)); return l.map(a => `<option value="${a}" ${Number(sel) === a ? "selected" : ""}>${_qcFmtAql(a)}</option>`).join(""); }
function _qcDefRow(d) {
  d = d || { k: "mi", name: "", qty: 1, ph: [] };
  return `<div class="qc-dwrap" data-ph="${escHtml(JSON.stringify(d.ph || []))}"><div class="qc-drow"><select class="ug-in qc-dk">${QC_CLASSES.map(c => `<option value="${c.k}" ${d.k === c.k ? "selected" : ""}>${escHtml(_qcL(c))}</option>`).join("")}</select>
    <input class="ug-in qc-dname" list="qc-def-list" value="${escHtml(d.name || "")}" placeholder="${escHtml(t3("Hata adı", "Defect name", "اسم العيب"))}" autocomplete="off" oninput="qcDefPick(this)">
    <input class="ug-in qc-dq" type="number" min="1" step="1" value="${d.qty || 1}" inputmode="numeric" oninput="qcCalc()">
    <button type="button" class="ug-btn" onclick="this.closest('.qc-dwrap').remove(); qcCalc();" aria-label="${escHtml(t3("Sil", "Remove", "حذف"))}">✕</button></div><div class="qc-dph"></div></div>`;
}
function qcAddDef() { const c = document.getElementById("qc-defs"); if (!c) return; c.insertAdjacentHTML("beforeend", _qcDefRow()); _qcPhRender(c.lastElementChild); qcCalc(); }
function _qcReadDefs() {
  return Array.from(document.querySelectorAll("#qc-defs .qc-dwrap")).map(r => ({ k: r.querySelector(".qc-dk").value, name: r.querySelector(".qc-dname").value.trim(), qty: Math.max(0, Math.floor(Number(r.querySelector(".qc-dq").value) || 0)), ph: _qcPhIds(r) })).filter(d => d.qty > 0);
}
function _qcFoundOf(defs) { const f = { c: 0, ma: 0, mi: 0 }; defs.forEach(d => { f[d.k] = (f[d.k] || 0) + d.qty; }); return f; }
function qcCalc() {
  const box = document.getElementById("qc-res"), lim = document.getElementById("qc-lim"); if (!box) return null;
  if (_qcIsProc()) { if (lim) lim.innerHTML = ""; return qcProcCalc(); }
  const lot = Math.floor(Number(_qcV("qc-lot")) || 0);
  if (lot < 1) { const m = `<div class="ug-muted">${t3("Parti adedini girin; numune planı ve kabul / ret sınırları otomatik hesaplanır.", "Enter the lot size; the sample plan and accept / reject limits are calculated automatically.", "اكتب حجم الدفعة؛ خطة العينة وحدود القبول / الرفض بتتحسب لوحدها.")}</div>`; box.innerHTML = m; if (lim) lim.innerHTML = m; return null; }
  const aqls = { ma: _qcV("qc-aql-ma"), mi: _qcV("qc-aql-mi") }, lvl = _qcV("qc-lvl") || "II";
  const plan = _qcPlan(lot, aqls, lvl), defs = _qcReadDefs(), found = _qcFoundOf(defs), j = _qcJudge(plan, found);
  if (lim) lim.innerHTML = _qcLimHtml(plan);
  const cell = k => { const c = QC_CLASSES.find(x => x.k === k), b = j.by[k]; return `<div class="${b.bad ? "fail" : "pass"}"><small>${escHtml(_qcL(c))}${k === "c" ? "" : " · AQL " + _qcFmtAql(plan.aql[k])}</small><b>${b.f} / ${b.ac}</b><small>${t3("Bulunan / Kabul edilebilir", "Found / Acceptable", "موجود / مقبول")} (${t3("Ret", "Reject", "رفض")} ${b.re})</small></div>`; };
  const why = _qcWhyLines(found, plan.ac, plan.aql, plan.n).map(w => `<div style="color:${w.bad ? "#991B1B" : "#166534"}; font-weight:${w.bad ? 800 : 600};">${w.bad ? "✖" : "✔"} ${escHtml(w.txt)}</div>`).join("");
  box.innerHTML = `<div class="ug-muted" style="margin-bottom:8px;">${t3("Sıkılık", "Severity", "الصرامة")} <b>${_qcLvName(plan.level)}</b> · ${t3("Kod harfi", "Code letter", "حرف الكود")} <b>${plan.code}</b> · ${t3("Numune adedi", "Sample size", "حجم العينة")} <b>${plan.n}</b>${plan.full ? " · " + t3("(parti numuneden küçük: %100 muayene)", "(lot is not larger than the sample: 100% inspection)", "(الدفعة أصغر من العينة: فحص 100%)") : ""}</div>
    <div class="qc-plan">${cell("c")}${cell("ma")}${cell("mi")}</div>
    <div class="qc-verdict ${j.fail ? "fail" : "pass"}">${j.fail ? "❌ " + t3("RET — parti kabul edilmedi", "REJECT — lot not accepted", "مرفوض — الدفعة مش مقبولة") : "✅ " + t3("KABUL — parti kabul edildi", "ACCEPT — lot accepted", "مقبول — الدفعة مقبولة")}</div>
    <div class="qc-why"><b>${t3("Karar gerekçesi", "Reason for the decision", "سبب القرار")}</b>${why}</div>${_qcFormulaHtml(plan, lot)}`;
  return { plan: plan, defs: defs, found: found, j: j };
}
function openQcForm(id, dept) {
  if (!_qcCan()) return;
  const isNew = !id, v = isNew ? { date: _qcToday(), dept: dept || _qcUI.dept || "", type: "final", lvl: "N", aql: { ma: 2.5, mi: 4.0 }, defs: [] } : _qcFind(id);
  if (!v) return;
  const fld = (lab, idv, val, extra) => `<label>${lab}<input id="${idv}" class="ug-in" value="${escHtml(val == null ? "" : val)}" ${extra || ""}></label>`;
  _qcDlg("form", `<div class="ug-dlg-h"><h3 id="qc-form-title" data-new="${isNew ? 1 : 0}">📏 ${isNew ? t3("Yeni AQL Muayene", "New AQL Inspection", "فحص AQL جديد") : escHtml(v.style || "")}</h3><button type="button" class="ug-x" onclick="_qcDlgClose()" aria-label="Kapat / Close">✕</button></div>
    <div class="ug-dlg-b"><div class="ug-form">
      ${_qcFormHint("aql")}<div class="full"><div class="ug-lbl">${t3("Muayene Türü", "Inspection Type", "نوع الفحص")}</div><div class="ug-chips">${QC_TYPES.map(p => `<label class="ug-pick"><input type="radio" name="qc-type" value="${p.k}" ${v.type === p.k ? "checked" : ""} onchange="qcTypeChange()"><span>${p.ic} ${escHtml(_qcL(p))}</span></label>`).join("")}</div></div>
      <div class="full" id="qc-aqlbox" style="display:contents;"><div class="full qc-start"><div class="ug-lbl">⚙️ ${t3("Muayeneye başlarken seç: parti adedi ve AQL planı (Normal 2,5 · Gevşek 4,0 · Sıkı 1,5); kontrol edilecek adet ve majör / minör hakkı otomatik çıkar", "Choose when starting: lot size and the AQL plan (Normal 2.5 · Relaxed 4.0 · Tight 1.5); the pieces to inspect and the major / minor allowance appear automatically", "اختار عند البداية: حجم الدفعة وخطة AQL (عادي 2.5 · مخفف 4.0 · مشدد 1.5)؛ وعدد القطع وحق الرئيسي / الثانوي بيظهروا أوتوماتيك")}</div></div>
      <label class="full">${t3("Parti Adedi *", "Lot Size *", "حجم الدفعة *")}<input id="qc-lot" type="number" min="1" step="1" inputmode="numeric" class="ug-in" value="${v.lot || ""}" oninput="qcCalc()"></label>
      <div class="full" id="qc-lim"></div>
      <div class="full qc-aql2" style="grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);"><label>${t3("AQL / Muayene planı", "AQL / Inspection plan", "AQL / خطة الفحص")}<select id="qc-lvl" class="ug-in" onchange="qcLvChange()">${_qcLvOpts(v.lvl)}</select></label>
        <div class="qc-stdbtn"><button type="button" class="ug-btn" onclick="qcStdTable()">📋 ${t3("AQL planı tablosunu gör", "See the AQL plan table", "شوف جدول خطة AQL")}</button></div></div>
      <input type="hidden" id="qc-aql-ma" value="${QC_PLAN_AQLS[_qcSev(v.lvl)][0]}"><input type="hidden" id="qc-aql-mi" value="${QC_PLAN_AQLS[_qcSev(v.lvl)][1]}"></div>
      <div class="full" id="qc-procbox" style="display:none;"><div class="ug-form" style="padding:0;">
        <div class="full qc-start"><div class="ug-lbl">🧵 ${t3("Band içi proses kontrol (Dikim Proses Kontrol Formu, NQP.SW.FRM.03.01): her operasyondan saatte 7 yarı mamul alın ve kaçının hatalı çıktığını seçin. Kart otomatik gelir: 🟢 yeşil 0 hata, devam · 🟡 sarı 1 küçük hata, uyarı · 🔴 kırmızı 2 veya daha fazla hata ya da kritik hata, üretim durdurulur. Parti ve AQL yoktur.", "In-line process inspection (Sewing Process Control Form, NQP.SW.FRM.03.01): take 7 semi-finished pieces per hour from each operation and choose how many were defective. The card appears automatically: 🟢 green 0 defects, continue · 🟡 yellow 1 small defect, warning · 🔴 red 2 or more defects or a critical defect, production stopped. There is no lot and no AQL.", "فحص العملية على الخط (نموذج مراقبة عملية الخياطة NQP.SW.FRM.03.01): خد 7 قطع نص مصنعة كل ساعة من كل عملية واختار كام طلعت معيبة. والكارت بيظهر لوحده: 🟢 أخضر 0 عيب كمّل · 🟡 أصفر عيب صغير واحد تحذير · 🔴 أحمر عيبين أو أكتر أو عيب حرج والإنتاج بيتوقف. مفيش دفعة ولا AQL.")}</div></div>
        ${fld(t3("Hat / Band *", "Line / Band *", "الخط / البند *"), "qp-line", v.line, 'autocomplete="off"')}
        <div class="full">${_qcProcTable(v.type === "proc" ? (v.rows || []) : [ null, null, null, null, null ])}<div style="margin-top:8px;"><button type="button" class="ug-btn" onclick="qcProcAddRow()">＋ ${t3("Satır ekle (en çok 65)", "Add row (max 65)", "إضافة صف (حد أقصى 65)")}</button> <button type="button" class="ug-btn" onclick="for (let i = 0; i < 5; i++) qcProcAddRow()">＋5 ${t3("satır", "rows", "صفوف")}</button> <span class="ug-muted">${t3("Her hücre: saatte alınan 7 parçadan hatalı adedi", "Each cell: defective pieces out of the 7 taken per hour", "كل خانة: عدد المعيب من الـ7 المأخوذة كل ساعة")}</span></div></div>
      </div></div>
      <div class="full"><div class="ug-lbl">📷 ${t3("Ürün fotoğrafı", "Product photo", "صورة المنتج")}</div><div class="qc-dwrap qc-prodwrap" id="qc-prodwrap" data-max="1" data-ph="${escHtml(JSON.stringify(v.prodPh ? [ v.prodPh ] : []))}"><div class="qc-dph"></div></div></div>${_qcDeptSelect("qc-dept", "aql", v.dept)}
      <label>${t3("Tarih", "Date", "التاريخ")}<input id="qc-date" type="date" class="ug-in" value="${v.date}"></label>
      ${fld(t3("Model / Ürün *", "Style / Product *", "الموديل / المنتج *"), "qc-style", v.style, 'autocomplete="off"')}
      ${fld(t3("Sipariş / PO No", "Order / PO No", "رقم الأوردر"), "qc-po", v.po, 'autocomplete="off"')}
      ${fld(t3("Müşteri", "Customer", "العميل"), "qc-customer", v.customer, 'autocomplete="off"')}
      ${fld(t3("Tedarikçi veya Bölüm", "Supplier or Department", "المورد أو القسم"), "qc-source", v.source, 'autocomplete="off" placeholder="' + escHtml(t3("Örn: ABC Boya (dışarıdan gelen mal) veya Konfeksiyon Hat 3 (kendi üretim)", "E.g. ABC Dyeing (incoming goods) or Garment Line 3 (own production)", "مثال: ABC للصباغة (بضاعة واردة) أو خط الملابس 3 (إنتاجنا)")) + '"')}
      ${fld(t3("Sorumlu (bölüm / hat sorumlusu)", "Responsible person (section / line)", "المسؤول (القسم / الخط)"), "qc-resp", v.resp, 'autocomplete="off" placeholder="' + escHtml(t3("Kontrol edilen bölümden kim sorumluysa", "Whoever is responsible for the checked section", "المسؤول عن القسم اللي بيتفحص")) + '"')}
    </div>
    <div class="ug-sec"><h4>🔍 ${t3("Bulunan Hatalar", "Defects Found", "العيوب الموجودة")}</h4>
      <datalist id="qc-def-list">${QC_DEFECTS.map(d => `<option value="${escHtml(_qcLang(d))}"></option>`).join("")}</datalist>
      <div id="qc-defs">${(v.defs || []).map(_qcDefRow).join("")}</div>
      <button type="button" class="ug-btn" onclick="qcAddDef()">＋ ${t3("Hata ekle", "Add defect", "إضافة عيب")}</button> <button type="button" class="ug-btn" onclick="qcDefectArchive()">📚 ${t3("Arşivden hata seç", "Pick a defect from the archive", "اختار عيب من الأرشيف")}</button></div>
    <div class="ug-sec"><h4>📊 ${t3("Sonuç", "Result", "النتيجة")}</h4><div id="qc-res"></div></div>
    <div class="ug-sec"><label class="full">${t3("Not", "Note", "ملاحظة")}<textarea id="qc-note" class="ug-in" rows="2" style="width:100%; box-sizing:border-box;">${escHtml(v.note || "")}</textarea></label>
      <div id="qc-method-note" class="ug-muted" style="margin-top:8px;">${t3("Yöntem: ISO 2859-1 (ANSI/ASQ Z1.4), tek örnekleme, normal muayene. AQL planı (Normal 2,5 · Gevşek 4,0 · Sıkı 1,5) yukarıdan seçilir; sınırlar AQL planı tablosundan otomatik gelir. Kritik hata için kabul sayısı 0'dır.", "Method: ISO 2859-1 (ANSI/ASQ Z1.4), single sampling, normal inspection. Pick the AQL plan (Normal 2.5 · Relaxed 4.0 · Tight 1.5) above; the limits come automatically from the AQL plan table. Critical defects: accept number 0.", "الطريقة: ISO 2859-1 (ANSI/ASQ Z1.4)، عينة واحدة، فحص عادي. اختار خطة AQL (عادي 2.5 · مخفف 4.0 · مشدد 1.5) فوق؛ والحدود بتيجي لوحدها. العيوب الحرجة: رقم القبول 0.")}</div>
      ${v.by ? `<div class="ug-muted" style="margin-top:8px;">${t3("Kaydeden", "Recorded by", "سجّله")}: ${escHtml(v.byName || v.by)}</div>` : ""}</div></div>
    <div class="ug-dlg-f"><button type="button" class="ug-btn pri" onclick="qcSaveForm('${id || ""}')">💾 ${t3("Kaydet", "Save", "حفظ")}</button>${!isNew && _qcIsAdmin() ? `<button type="button" class="ug-btn" onclick="qcPdfOne('${id}')">📄 PDF</button>` : ""}${!isNew && currentUserRole === "admin" ? `<button type="button" class="ug-btn danger" onclick="qcDelete('${id}')">🗑️ ${t3("Sil", "Delete", "حذف")}</button>` : ""}<button type="button" class="ug-btn" onclick="_qcDlgClose()">${t3("Vazgeç", "Cancel", "إلغاء")}</button></div>`);
  qcCalc();
  document.querySelectorAll("#qc-defs .qc-dwrap, #qc-prodwrap").forEach(_qcPhRender);
  _qcArcFill();
  qcTypeChange();
}
function qcSaveForm(id) {
  if (_qcExampleBlock()) return;
  if (_qcIsProc()) { qcProcSave(id); return; }
  const style = _qcV("qc-style"), lot = Math.floor(Number(_qcV("qc-lot")) || 0), date = _qcV("qc-date") || _qcToday();
  if (!style) { alert(t3("Model / Ürün adı zorunludur.", "Style / product name is required.", "اسم الموديل / المنتج مطلوب.")); return; }
  if (lot < 1) { alert(t3("Parti adedi 1 veya daha büyük olmalı.", "Lot size must be 1 or more.", "حجم الدفعة لازم يكون 1 أو أكتر.")); return; }
  const calc = qcCalc(); if (!calc) return;
  const old = id ? _qcFind(id) : null;
  const me = fbAuth && fbAuth.currentUser ? fbAuth.currentUser.email : currentUserEmail || "";
  const rec = Object.assign({}, old || { id: _qcId(), by: me, byName: currentUserName || "", at: new Date().toISOString() }, {
    date: date, dept: _qcV("qc-dept"), type: (document.querySelector('input[name="qc-type"]:checked') || {}).value || "final", style: style, po: _qcV("qc-po"), customer: _qcV("qc-customer"), source: _qcV("qc-source"), resp: _qcV("qc-resp"),
    lot: lot, n: calc.plan.n, code: calc.plan.code, lvl: calc.plan.level, aql: { ma: Number(_qcV("qc-aql-ma")), mi: Number(_qcV("qc-aql-mi")) }, ac: calc.plan.ac, re: calc.plan.re, defs: calc.defs, found: calc.found, fail: calc.j.fail, note: _qcV("qc-note"), lang: currentLang
  });
  if (old) rec.editedBy = me;
  const oldYm = old ? _qcYm(old.date) : null, ym = _qcYm(date);
  if (old && oldYm !== ym) { _qcByMonth[oldYm] = (_qcByMonth[oldYm] || []).filter(x => x.id !== old.id); _qcSave(oldYm); }
  _qcWatch(ym);
  const arr = _qcByMonth[ym] = (_qcByMonth[ym] || []).filter(x => x.id !== rec.id); arr.push(rec);
  const pw = document.getElementById("qc-prodwrap"), pids = pw ? _qcPhIds(pw) : []; rec.prodPh = pids[0] || "";
  _qcPhCommit((old ? old.defs : []).concat(old && old.prodPh ? [ { ph: [ old.prodPh ] } ] : []), rec.defs.concat(rec.prodPh ? [ { ph: [ rec.prodPh ] } ] : []));
  _qcSave(ym).then(ok => { if (ok) showEmsToast("✅ " + t3("Muayene kaydedildi.", "Inspection saved.", "تم حفظ الفحص.")); });
  _qcUI.ym = ym; _qcDlgClose();
}
function qcDelete(id) {
  if (currentUserRole !== "admin") return;
  const v = _qcFind(id); if (!v) return;
  if (!confirm(t3("Bu muayene kaydı silinsin mi?\n", "Delete this inspection record?\n", "تحذف سجل الفحص ده؟\n") + (v.style || ""))) return;
  const ym = _qcYm(v.date); _qcByMonth[ym] = (_qcByMonth[ym] || []).filter(x => x.id !== id); (v.defs || []).forEach(d => (d.ph || []).forEach(p => { try { _deleteDocFileData("qc", p, "photo"); } catch (e) {} })); if (v.prodPh) { try { _deleteDocFileData("qc", v.prodPh, "photo"); } catch (e) {} }
  _qcSave(ym); _qcDlgClose();
}

// ═══ KUMAŞ KONTROL (4 PUAN SİSTEMİ) — top kumaş muayenesi (28.11.2026) ═══
// Yöntem: ASTM D5430 / 4 puan. Hata boyuna göre puanlanır: 1 = 7,5 cm'ye kadar; 2 = 7,5–15 cm; 3 = 15–23 cm; 4 = 23 cm üstü (delik: 2,5 cm'ye kadar 2, üstü 4).
// Hesap: 100 m² başına puan = toplam puan × 3600 / (boy yd × en inç). Sınır (varsayılan 40) tek top ve parti ortalaması için uygulanır.
// Veri: bulutta AYLIK belgeler "qc_fab_YYYY_MM" (alan: items). Yetki: "qc" kapsamı veya yönetici; SİLME yalnız yönetici.
// Method: ASTM D5430 four-point system. Points per 100 m² = total points × 3600 / (length yd × width in). Data: monthly docs "qc_fab_YYYY_MM" (field: items).
const _QF_LS = "ems_qcf_v1";
const _qfByMonth = {}, _qfReady = {}, _qfWatching = {};
const _qfDocId = ym => "qc_fab_" + ym;
const _qfAll = () => Object.keys(_qfByMonth).reduce((a, k) => a.concat(_qfByMonth[k] || []), []);
const _qfFind = id => _qfAll().find(v => v.id === id);
const _qfNum = v => { const n = Number(String(v).replace(",", ".")); return isFinite(n) ? n : 0; };
const _qfFmt = n => (Math.round(n * 10) / 10).toLocaleString(_qcLoc(), { minimumFractionDigits: 0, maximumFractionDigits: 1 });
function _qfLoadLocal() {
  try { const o = JSON.parse(localStorage.getItem(_QF_LS) || "null"); if (o) Object.keys(o).forEach(ym => { if (!_qfReady[ym]) _qfByMonth[ym] = o[ym] || []; }); } catch (e) {}
}
function _qfWatch(ym) {
  if (_qfWatching[ym]) return;
  if (!(FIREBASE_ENABLED && fbDb)) { _qfReady[ym] = true; return; }
  _qfWatching[ym] = true;
  const docId = _qfDocId(ym);
  fbDb.collection("ems_csr").doc(docId).onSnapshot(snap => {
    const arr = snap.exists && Array.isArray(snap.data().items) ? snap.data().items : [];
    _qfByMonth[ym] = arr; _snapshotBaseline(docId, arr); _qfReady[ym] = true;
    try { _qcRefreshIfOpen(); } catch (e) {}
  }, err => { _qfWatching[ym] = false; console.error("Firestore okuma hatası (" + docId + "):", err); });
}
function _qfSave(ym) {
  try { localStorage.setItem(_QF_LS, JSON.stringify(_qfByMonth)); } catch (e) {}
  if (!(FIREBASE_ENABLED && fbDb)) return Promise.resolve(true);
  if (!_qfReady[ym]) { showEmsToast(t3("⏳ Veriler buluttan yükleniyor; birkaç saniye sonra tekrar deneyin.", "⏳ Data is loading from the cloud; try again in a few seconds.", "⏳ البيانات بتتحمل من السحابة؛ جرب تاني بعد ثواني.")); return Promise.resolve(false); }
  if (!_canSaveNow()) return Promise.resolve(false);
  if (JSON.stringify(_qfByMonth[ym] || []).length > 900000) { alert(t3("Bu ayın kumaş muayene belgesi dolmak üzere. Lütfen yöneticiye bildirin.", "This month's fabric inspection document is nearly full. Please tell the administrator.", "ملف فحص القماش للشهر ده قرب يمتلي. بلّغ المدير.")); return Promise.resolve(false); }
  const docId = _qfDocId(ym);
  return _transactionalMergeSave(docId, cloud => ({ items: _mergeArrayById(cloud.items, _qfByMonth[ym] || [], _cloudBaselines[docId]), ..._saveMeta() }));
}
// ═══ KUMAŞ KONTROL — 4 PUAN SİSTEMİ (ASTM D5430), profesyonel sürüm (29.11.2026) ═══
// Puanlama hatanın TÜRÜNE değil EN UZUN boyutuna göre: 1 = 0–7,5 cm (≤3 inç) · 2 = 7,5–15 cm · 3 = 15–23 cm · 4 = 23 cm üzeri (>9 inç).
// Kurallar: delik ve yırtık boyutuna bakılmaksızın 4 puan (bazı alıcılar 2,5 cm altı deliğe 2 puan tanır; bu durumda 2 puanlık sayıma yazın); tek bir lineer metrede ne kadar hata olursa olsun en çok 4 puan (alan tavanı: toplam ≤ 4 × boy m; metre bazlı fazlalık 'tavan düşümü' alanına yazılır);
// kesintisiz devam eden hatada (abraj, çizgi, kenar bozukluğu) her metre 4 puan. 100 m² puanı = toplam puan × 10.000 / (top boyu m × kesilebilir en cm). 1 m² = 1,196 yd²; puan / 100 m² = puan / 100 m² × 0,836.
// Kabul / red: tek top limiti (aşan top 2. kaliteye ayrılır) ve parti ortalaması limiti (aşarsa parti reddedilir). Profiller: Standart = tek top ≤ 48 (≈ 40 puan / 100 m²), parti ort. ≤ 33 (≈ 28 puan / 100 m²); Lüks / ihracat = tek top ≤ 28, parti ort. ≤ 20; Özel = elle.
// Muayene istasyonu: masa 45–60° eğimli, üstten ve alttan D65 gün ışığı; akış hızı 15–20 m/dk; tansiyonsuz sarım; hata haritası ve renkli ok etiketi. Numune oranı: partinin en az %10'u; red yüksekse %20'ye veya %100'e çıkarılır.
const QF_PROF = { std: { rlim: 48, llim: 33 }, lux: { rlim: 28, llim: 20 } };
const QF_LIMIT = 48;
const QF_STN = [ [ "Masa 45–60° eğimli; üstten ve alttan D65 gün ışığı", "Table tilted 45–60°; D65 daylight from above and below", "الترابيزة مايلة 45–60°؛ ضوء نهار D65 من فوق وتحت" ], [ "Kumaş akış hızı 15–20 m/dk", "Fabric speed 15–20 m/min", "سرعة القماش 15–20 م/د" ], [ "Tansiyonsuz (serbest) sarım", "Tension-free (relaxed) winding", "لف من غير شد" ], [ "Hata haritası ve renkli ok etiketi", "Defect map and coloured arrow tags", "خريطة العيوب وأسهم ملونة" ] ];
// Bir top: boy (m), kesilebilir en (cm); 1-2-3-4 puanlık hata adetleri + delik / yırtık (4 puan) + devamlı hata metresi (4 puan / m) − tavan düşümü; toplam ≤ 4 × boy
function _qfRoll(r, rlim) {
  const p = r.p || [ 0, 0, 0, 0 ], raw = (p[0] || 0) * 1 + (p[1] || 0) * 2 + (p[2] || 0) * 3 + (p[3] || 0) * 4 + (r.h || 0) * 4 + (r.cm || 0) * 4;
  const pts = Math.max(0, Math.min(raw - (r.adj || 0), 4 * (r.len || 0)));
  const area = (r.len || 0) * (r.w || 0) / 100; // m²
  const pts100 = area > 0 ? pts * 100 / area : 0;
  const over = area > 0 && pts100 > rlim;
  return { raw: raw, pts: pts, area: area, pts100: pts100, fail: over, grade: over ? 2 : 1 };
}
function _qfLot(rolls, rlim, llim) {
  let pts = 0, area = 0, len = 0, failN = 0, len2 = 0;
  rolls.forEach(r => { const c = _qfRoll(r, rlim); pts += c.pts; area += c.area; len += r.len; if (c.fail) { failN++; len2 += r.len; } });
  const pts100 = area > 0 ? pts * 100 / area : 0;
  return { pts: pts, len: len, pts100: pts100, failRolls: failN, len2: len2, len1: len - len2, fail: area > 0 && pts100 > llim };
}
function _qfFabHtml() {
  if (_qcUI.s.on) return _qcSearchHtml("fab");
  const ym = _qcUI.ym, all = (_qfByMonth[ym] || []).filter(_qcInDept).slice().sort((a, b) => String(b.date).localeCompare(String(a.date)) || String(b.at || "").localeCompare(String(a.at || "")));
  const pass = all.filter(x => !x.fail).length, fail = all.length - pass;
  const rolls = all.reduce((s, x) => s + (x.rolls ? x.rolls.length : 0), 0);
  const avg = all.length ? all.reduce((s, x) => s + (x.pts100 || 0), 0) / all.length : 0;
  const kpi = (n, lab, c) => `<div class="qc-kpi" style="--c:${c}"><b>${n}</b><span>${lab}</span></div>`;
  let h = _qcHelpHtml("fab", all.length) + `<div class="qc-hero">${_qcCan() ? `<button type="button" class="qc-new" onclick="openQfForm()">＋ ${t3("Yeni Kumaş Kontrolü", "New Fabric Inspection", "فحص قماش جديد")}</button>` : ""}
    <div class="qc-mon"><button type="button" onclick="qcMonth(-1)" aria-label="‹">‹</button><b>${escHtml(_qcMonLbl(ym))}</b><button type="button" onclick="qcMonth(1)" aria-label="›">›</button></div>${_qcSearchBtn()}${_qcRepBtns("fab", _qcUI.dept, ym)}</div>`;
  if (!_qcCan()) h += `<div class="ug-muted" style="margin-bottom:12px;">🔒 ${t3("Kumaş kontrolü eklemek için yöneticiden \"Kalite Kontrol\" yetkisi isteyin. Kayıtları görebilirsiniz.", "Ask the administrator for the \"Quality Control\" permission to add fabric inspections. You can view records.", "اطلب من المدير صلاحية \"مراقبة الجودة\" عشان تضيف فحص قماش. تقدر تشوف السجلات.")}</div>`;
  h += `<div class="qc-kpis">${kpi(all.length, t3("Parti", "Lots", "الدفعات"), "#1A3660")}${kpi(rolls, t3("Top", "Rolls", "الرولات"), "#0EA5E9")}${kpi(pass + " / " + fail, t3("Kabul / Ret", "Accepted / Rejected", "مقبول / مرفوض"), "#16A34A")}${kpi(_qfFmt(avg), t3("Ort. puan (100 m²)", "Avg points (100 m²)", "متوسط النقاط (100 م²)"), "#FF8000")}</div>`;
  if (!all.length) return h + `<div class="qc-empty">${t3("Bu ay için kumaş kontrol kaydı yok.", "No fabric inspection records for this month.", "مفيش سجلات فحص قماش للشهر ده.")}</div>`;
  h += `<div class="qc-list">${all.map(it => `<div class="qc-card ${it.fail ? "fail" : ""}" onclick="openQfForm('${it.id}')">
    <div class="qc-main"><h4>${escHtml(it.fabric || "—")}${it.po ? ` <span style="font-weight:600; color:#64748B;">· ${escHtml(it.po)}</span>` : ""}</h4>
      <small>📅 ${_qcDateLbl(it.date)}${it.supplier ? " · 🏭 " + escHtml(it.supplier) : ""} · 🧶 ${(it.rolls || []).length} ${t3("top", "rolls", "رول")}</small>
      <div style="margin-top:5px; display:flex; gap:6px; flex-wrap:wrap; align-items:center;"><span class="qc-badge ${it.fail ? "fail" : "pass"}">${it.fail ? "❌ " + t3("RET", "REJECT", "مرفوض") : "✅ " + t3("KABUL", "ACCEPT", "مقبول")}</span>${it.failRolls ? `<span class="qc-badge fail">${it.failRolls} ${t3("top limit üstü", "rolls over limit", "رول فوق الحد")}</span>` : ""}</div></div>
    <div class="qc-nums">${t3("Toplam boy", "Total length", "إجمالي الطول")}<b>${_qfFmt(it.len || 0)} m</b></div>
    <div class="qc-nums">${t3("Puan / 100 m²", "Points / 100 m²", "النقاط / 100 م²")}<b>${_qfFmt(it.pts100 || 0)} (${t3("sınır", "limit", "الحد")} ${it.limit || QF_LIMIT})</b></div>
  </div>`).join("")}</div>`;
  return h;
}
function _qfRollRow(r, i) {
  r = r || { no: "", len: "", w: "", p: [ 0, 0, 0, 0 ] };
  const p = r.p || [ 0, 0, 0, 0 ];
  const num = (cls, v, ph, st) => `<input class="ug-in ${cls}" type="number" min="0" step="${st || 1}" inputmode="decimal" value="${v === "" || v == null ? "" : v}" placeholder="${escHtml(ph)}" oninput="qfCalc()">`;
  const cnt = (n, v) => `<label class="qf-c"><span>${n} ${t3("puan", "pt", "نقطة")}</span>${num("qf-p" + n, v || 0, "0")}</label>`;
  return `<div class="qf-roll"><div class="qf-top"><input class="ug-in qf-no" value="${escHtml(r.no || "")}" placeholder="${escHtml(t3("Top no", "Roll no", "رقم الرول"))}" autocomplete="off">
    <label class="qf-c"><span>${t3("Boy (m)", "Length (m)", "الطول (م)")}</span>${num("qf-len", r.len, "0", "0.1")}</label>
    <label class="qf-c"><span>${t3("Kesilebilir en (cm)", "Usable width (cm)", "العرض القابل للقص (سم)")}</span>${num("qf-w", r.w, "0", "0.1")}</label>
    <button type="button" class="ug-btn" onclick="this.closest('.qf-roll').remove(); qfCalc();" aria-label="${escHtml(t3("Sil", "Remove", "حذف"))}">✕</button></div>
    <div class="qf-cnts">${cnt(1, p[0])}${cnt(2, p[1])}${cnt(3, p[2])}${cnt(4, p[3])}
      <label class="qf-c"><span>${t3("Delik / yırtık (4 p)", "Hole / tear (4 pt)", "خرم / قطع (4 ن)")}</span>${num("qf-h", r.h || 0, "0")}</label>
      <label class="qf-c"><span>${t3("Devamlı hata (m)", "Continuous (m)", "عيب متواصل (م)")}</span>${num("qf-cm", r.cm || 0, "0")}</label>
      <label class="qf-c"><span>${t3("Tavan düşümü (puan)", "Cap deduction (pts)", "خصم السقف (نقاط)")}</span>${num("qf-adj", r.adj || 0, "0")}</label></div><div class="qf-res"></div></div>`;
}
function qfAddRoll() { const c = document.getElementById("qf-rolls"); if (!c) return; c.insertAdjacentHTML("beforeend", _qfRollRow()); qfCalc(); }
function _qfReadRolls() {
  return Array.from(document.querySelectorAll("#qf-rolls .qf-roll")).map(e => ({
    no: e.querySelector(".qf-no").value.trim(), len: _qfNum(e.querySelector(".qf-len").value), w: _qfNum(e.querySelector(".qf-w").value),
    p: [ 1, 2, 3, 4 ].map(n => Math.max(0, Math.floor(_qfNum(e.querySelector(".qf-p" + n).value)))),
    h: Math.max(0, Math.floor(_qfNum(e.querySelector(".qf-h").value))), cm: Math.max(0, Math.floor(_qfNum(e.querySelector(".qf-cm").value))), adj: Math.max(0, Math.floor(_qfNum(e.querySelector(".qf-adj").value))), el: e
  }));
}
// Kabul profili seçilince tek top ve parti limitleri dolar (Özel: elle)
function qfProf() { const sel = document.getElementById("qf-prof"), pr = QF_PROF[sel.value]; if (pr) { document.getElementById("qf-rlim").value = pr.rlim; document.getElementById("qf-llim").value = pr.llim; } qfCalc(); }
function qfCalc() {
  const box = document.getElementById("qf-sum"); if (!box) return null;
  const rlim = _qfNum(document.getElementById("qf-rlim").value) || QF_PROF.std.rlim, llim = _qfNum(document.getElementById("qf-llim").value) || QF_PROF.std.llim, lotLen = _qfNum((document.getElementById("qf-lotlen") || {}).value);
  const rolls = _qfReadRolls();
  rolls.forEach(r => { const c = _qfRoll(r, rlim), res = r.el.querySelector(".qf-res"); r.el.classList.toggle("bad", c.fail); res.innerHTML = r.len > 0 && r.w > 0 ? `${t3("Puan", "Points", "النقاط")}: <b>${c.pts}</b>${c.raw > c.pts ? ` <span class="ug-muted">(${t3("tavan", "cap", "السقف")}: ${c.raw} → ${c.pts})</span>` : ""} · ${t3("100 m² başına", "per 100 m²", "لكل 100 م²")}: <b>${_qfFmt(c.pts100)}</b> · ${c.fail ? "🟠 " + t3("2. KALİTE (limit üstü)", "2nd QUALITY (over limit)", "الدرجة التانية (فوق الحد)") : "🟢 " + t3("1. kalite", "1st quality", "الدرجة الأولى")}` : ""; });
  const valid = rolls.filter(r => r.len > 0 && r.w > 0);
  if (!valid.length) { box.innerHTML = `<div class="ug-muted">${t3("En az bir top için boy ve kesilebilir en girin; sonuç otomatik hesaplanır.", "Enter length and usable width for at least one roll; the result is calculated automatically.", "اكتب الطول والعرض القابل للقص لرول واحد على الأقل؛ النتيجة بتتحسب لوحدها.")}</div>`; return null; }
  const lot = _qfLot(valid, rlim, llim), pct = lotLen > 0 ? lot.len * 100 / lotLen : null;
  const samp = pct == null ? "" : `<div>${t3("Kontrol oranı", "Inspection rate", "نسبة الفحص")}: <b>%${_qfFmt(pct)}</b> ${pct < 10 ? "⚠ " + t3("(en az %10 olmalı)", "(must be at least 10%)", "(لازم 10% على الأقل)") : "✔"}${lot.fail || lot.failRolls * 3 >= valid.length ? ` · <b>${t3("Red / yüksek ret oranı: kontrol oranını %20'ye veya %100'e çıkarın.", "Reject / high rejection rate: raise the inspection rate to 20% or 100%.", "رفض / نسبة رفض عالية: ارفع نسبة الفحص لـ20% أو 100%.")}</b>` : ""}</div>`;
  box.innerHTML = `<div class="qc-plan"><div><small>${t3("Toplam boy", "Total length", "إجمالي الطول")}</small><b>${_qfFmt(lot.len)} m</b><small>${valid.length} ${t3("top", "rolls", "رول")}</small></div><div><small>${t3("Toplam puan", "Total points", "إجمالي النقاط")}</small><b>${lot.pts}</b></div><div class="${lot.fail ? "fail" : "pass"}"><small>${t3("Puan / 100 m² (parti)", "Points / 100 m² (lot)", "النقاط / 100 م² (الدفعة)")}</small><b>${_qfFmt(lot.pts100)}</b><small>${t3("limit", "limit", "الحد")} ≤ ${_qfFmt(llim)} · ≈ ${_qfFmt(lot.pts100 * 0.836127)} / 100 yd²</small></div></div>
    <div class="ug-muted" style="margin-bottom:6px;">${t3("100 m² puanı", "100 m² score", "نقاط 100 م²")} = ${lot.pts} × 10.000 / (${_qfFmt(lot.len)} m × ${_qfFmt(valid.reduce((a, r) => a + r.len * r.w, 0) / lot.len)} cm) = ${_qfFmt(lot.pts100)}</div>
    <div class="qc-verdict ${lot.fail ? "fail" : "pass"}">${lot.fail ? "❌ " + t3("RET — parti ortalaması limiti aşıyor", "REJECT — lot average is over the limit", "مرفوض — متوسط الدفعة فوق الحد") : "✅ " + t3("KABUL — parti ortalaması limit içinde", "ACCEPT — lot average is within the limit", "مقبول — متوسط الدفعة ضمن الحد")}</div>
    <div class="qc-why"><div>🟢 ${t3("1. kalite", "1st quality", "الدرجة الأولى")}: <b>${_qfFmt(lot.len1)} m</b> · 🟠 ${t3("2. kalite (tek top limiti ≤ " + _qfFmt(rlim) + " aşan)", "2nd quality (over the single-roll limit ≤ " + _qfFmt(rlim) + ")", "الدرجة التانية (فوق حد الرول ≤ " + _qfFmt(rlim) + ")")}: <b>${lot.failRolls} ${t3("top", "rolls", "رول")} · ${_qfFmt(lot.len2)} m</b></div>${samp}</div>`;
  return { rolls: valid, lot: lot, rlim: rlim, llim: llim, limit: llim, lotLen: lotLen, pct: pct };
}
function openQfForm(id, dept) {
  if (!_qcCan()) return;
  const isNew = !id, v = isNew ? { date: _qcToday(), dept: dept || _qcUI.dept || "", prof: "std", rlim: QF_PROF.std.rlim, llim: QF_PROF.std.llim, stn: [], rolls: [ null ] } : _qfFind(id);
  if (!v) return;
  const fld = (lab, idv, val, extra) => `<label>${lab}<input id="${idv}" class="ug-in" value="${escHtml(val == null ? "" : val)}" ${extra || ""}></label>`;
  _qcDlg("qf", `<div class="ug-dlg-h"><h3>🧶 ${isNew ? t3("Yeni Kumaş Kontrolü (4 Puan)", "New Fabric Inspection (4-Point)", "فحص قماش جديد (4 نقاط)") : escHtml(v.fabric || "")}</h3><button type="button" class="ug-x" onclick="_qcDlgClose()" aria-label="Kapat / Close">✕</button></div>
    <div class="ug-dlg-b"><div class="ug-form">
      ${_qcFormHint("fab")}${_qcDeptSelect("qf-dept", "fab", v.dept)}
      <label>${t3("Tarih", "Date", "التاريخ")}<input id="qf-date" type="date" class="ug-in" value="${v.date}"></label>
      ${fld(t3("Kumaş / Ürün *", "Fabric / Article *", "القماش / الصنف *"), "qf-fabric", v.fabric, 'autocomplete="off"')}
      ${fld(t3("Tedarikçi veya Bölüm", "Supplier or Department", "المورد أو القسم"), "qf-supplier", v.supplier, 'autocomplete="off"')}
      ${fld(t3("Sipariş, Parti veya Renk", "Order, Batch or Colour", "الأوردر أو الدفعة أو اللون"), "qf-po", v.po, 'autocomplete="off"')}
      <label>${t3("Kabul profili", "Acceptance profile", "ملف القبول")}<select id="qf-prof" class="ug-in" onchange="qfProf()"><option value="std" ${(v.prof || "std") === "std" ? "selected" : ""}>${t3("Standart (tek top ≤ 48 · parti ≤ 33)", "Standard (roll ≤ 48 · lot ≤ 33)", "قياسي (رول ≤ 48 · دفعة ≤ 33)")}</option><option value="lux" ${v.prof === "lux" ? "selected" : ""}>${t3("Lüks / ihracat (tek top ≤ 28 · parti ≤ 20)", "Luxury / export (roll ≤ 28 · lot ≤ 20)", "فاخر / تصدير (رول ≤ 28 · دفعة ≤ 20)")}</option><option value="custom" ${v.prof === "custom" ? "selected" : ""}>${t3("Özel (limitleri elle yazın)", "Custom (type the limits)", "مخصص (اكتب الحدود)")}</option></select></label>
      <label>${t3("Tek top limiti (puan / 100 m²)", "Single-roll limit (points / 100 m²)", "حد الرول (نقاط / 100 م²)")}<input id="qf-rlim" type="number" min="1" step="0.1" inputmode="decimal" class="ug-in" value="${v.rlim || v.limit || QF_PROF.std.rlim}" oninput="qfCalc()"></label>
      <label>${t3("Parti ortalaması limiti (puan / 100 m²)", "Lot average limit (points / 100 m²)", "حد متوسط الدفعة (نقاط / 100 م²)")}<input id="qf-llim" type="number" min="1" step="0.1" inputmode="decimal" class="ug-in" value="${v.llim || v.limit || QF_PROF.std.llim}" oninput="qfCalc()"></label>
      <label>${t3("Partinin toplam boyu (m, isteğe bağlı)", "Total lot length (m, optional)", "الطول الكلي للدفعة (م، اختياري)")}<input id="qf-lotlen" type="number" min="0" step="1" inputmode="decimal" class="ug-in" value="${v.lotLen || ""}" oninput="qfCalc()"></label>
      <div class="full"><div class="ug-lbl">🛠️ ${t3("Muayene istasyonu şartları", "Inspection station conditions", "شروط محطة الفحص")}</div><div class="ug-chips">${QF_STN.map((st, i) => `<label class="ug-pick"><input type="checkbox" class="qf-stn-i" ${v.stn && v.stn[i] ? "checked" : ""}><span>${escHtml(t3(st[0], st[1], st[2]))}</span></label>`).join("")}</div></div>
    </div>
    <div class="ug-sec"><h4>🧶 ${t3("Toplar", "Rolls", "الرولات")}</h4>
      <div class="ug-muted" style="margin-bottom:8px;">${t3("Her topta bulduğunuz hataları en uzun boyutuna göre puan sınıfına sayın (1 = 0–7,5 cm · 2 = 7,5–15 cm · 3 = 15–23 cm · 4 = 23 cm üzeri). Delik ve yırtığı 'Delik' alanına, kesintisiz devam eden hatanın metresini 'Devamlı hata' alanına yazın (her biri 4 puan). Bir metrede 4 puanı aşan fazlalığı 'Tavan düşümü'ne yazın.", "Count the defects found on each roll by point class from their longest dimension (1 = 0–7.5 cm · 2 = 7.5–15 cm · 3 = 15–23 cm · 4 = over 23 cm). Enter holes and tears in 'Hole' and the metres of a continuous defect in 'Continuous' (4 points each). Enter points above 4 in one metre in 'Cap deduction'.", "عدّ العيوب اللي لقيتها في كل رول حسب فئة النقاط من أطول بُعد (1 = 0–7.5 سم · 2 = 7.5–15 سم · 3 = 15–23 سم · 4 = أكتر من 23 سم). واكتب الخروم والقطوع في 'خرم' ومتر العيب المتواصل في 'متواصل' (4 نقاط لكل واحد). واكتب الزيادة فوق 4 نقاط في المتر في 'خصم السقف'.")}</div>
      <div id="qf-rolls">${(v.rolls || []).map(_qfRollRow).join("")}</div>
      <button type="button" class="ug-btn" onclick="qfAddRoll()">＋ ${t3("Top ekle", "Add roll", "إضافة رول")}</button></div>
    <div class="ug-sec"><h4>🔍 ${t3("Bulunan Hata Türleri", "Defect Types Found", "أنواع العيوب الموجودة")} <span class="ug-muted" style="font-weight:600;">(${t3("isteğe bağlı", "optional", "اختياري")})</span></h4>
      <div class="ug-muted" style="margin-bottom:8px;">${t3("Hata türünü arşivden seçin (tanım ve örnek fotoğraf raporda yer alır) veya kendiniz yazın; adet ve fotoğraf ekleyin.", "Pick the defect type from the archive (the definition and a sample photo appear in the report) or type it; add a quantity and photos.", "اختار نوع العيب من الأرشيف (التعريف وصورة مثال بيظهروا في التقرير) أو اكتبه؛ وضيف العدد والصور.")}</div>
      <datalist id="qf-def-list"></datalist><div id="qf-defs">${(v.defs || []).map(_qfDefRow).join("")}</div>
      <button type="button" class="ug-btn" onclick="qfAddDef()">＋ ${t3("Hata türü ekle", "Add defect type", "إضافة نوع عيب")}</button> <button type="button" class="ug-btn" onclick="qcDefectArchive('kumas')">📚 ${t3("Arşivden seç", "Pick from the archive", "اختار من الأرشيف")}</button></div>
    <div class="ug-sec"><h4>📊 ${t3("Sonuç", "Result", "النتيجة")}</h4><div id="qf-sum"></div></div>
    <div class="ug-sec"><label class="full">${t3("Not (hata türleri, renk farkı, vb.)", "Note (defect types, shade, etc.)", "ملاحظة (أنواع العيوب، فرق اللون، إلخ)")}<textarea id="qf-note" class="ug-in" rows="2" style="width:100%; box-sizing:border-box;">${escHtml(v.note || "")}</textarea></label>
      <div class="ug-muted" style="margin-top:8px;">${t3("Yöntem: 4 puan sistemi (ASTM D5430). 100 m² puanı = toplam puan × 10.000 / (boy m × kesilebilir en cm). Sınırı aşan top 2. kaliteye ayrılır; parti ortalaması limiti aşarsa parti reddedilir.", "Method: four-point system (ASTM D5430). 100 m² score = total points × 10,000 / (length m × usable width cm). A roll over the limit is separated as 2nd quality; if the lot average is over the limit the lot is rejected.", "الطريقة: نظام الـ4 نقاط (ASTM D5430). نقاط 100 م² = إجمالي النقاط × 10,000 / (الطول م × العرض القابل للقص سم). الرول فوق الحد بينفصل كدرجة تانية؛ ولو متوسط الدفعة فوق الحد الدفعة بتترفض.")}</div>
      ${v.by ? `<div class="ug-muted" style="margin-top:8px;">${t3("Kaydeden", "Recorded by", "سجّله")}: ${escHtml(v.byName || v.by)}</div>` : ""}</div></div>
    <div class="ug-dlg-f"><button type="button" class="ug-btn pri" onclick="qfSaveForm('${id || ""}')">💾 ${t3("Kaydet", "Save", "حفظ")}</button>${!isNew && _qcIsAdmin() ? `<button type="button" class="ug-btn" onclick="qfPdfOne('${id}')">📄 PDF</button>` : ""}${!isNew && currentUserRole === "admin" ? `<button type="button" class="ug-btn danger" onclick="qfDelete('${id}')">🗑️ ${t3("Sil", "Delete", "حذف")}</button>` : ""}<button type="button" class="ug-btn" onclick="_qcDlgClose()">${t3("Vazgeç", "Cancel", "إلغاء")}</button></div>`);
  qfCalc();
  document.querySelectorAll("#qf-defs .qc-dwrap").forEach(_qcPhRender); _qcArcFill();
}
function qfSaveForm(id) {
  if (_qcExampleBlock()) return;
  const fabric = _qcV("qf-fabric"), date = _qcV("qf-date") || _qcToday();
  if (!fabric) { alert(t3("Kumaş / Ürün adı zorunludur.", "Fabric / article name is required.", "اسم القماش / الصنف مطلوب.")); return; }
  const calc = qfCalc();
  if (!calc) { alert(t3("En az bir top için boy ve en girin.", "Enter length and width for at least one roll.", "اكتب الطول والعرض لرول واحد على الأقل.")); return; }
  const old = id ? _qfFind(id) : null;
  const me = fbAuth && fbAuth.currentUser ? fbAuth.currentUser.email : currentUserEmail || "";
  const rolls = calc.rolls.map(r => { const c = _qfRoll(r, calc.rlim); return { no: r.no, len: r.len, w: r.w, p: r.p, h: r.h || 0, cm: r.cm || 0, adj: r.adj || 0, pts: c.pts, pts100: Math.round(c.pts100 * 10) / 10, fail: c.fail, grade: c.grade }; });
  const rec = Object.assign({}, old || { id: _qcId(), by: me, byName: currentUserName || "", at: new Date().toISOString() }, {
    date: date, dept: _qcV("qf-dept"), fabric: fabric, supplier: _qcV("qf-supplier"), po: _qcV("qf-po"), limit: calc.llim, rlim: calc.rlim, llim: calc.llim, u: "m2", prof: _qcV("qf-prof") || "std", lotLen: calc.lotLen || 0, stn: Array.from(document.querySelectorAll(".qf-stn-i")).map(x => x.checked), rolls: rolls, len: Math.round(calc.lot.len * 10) / 10, pts: calc.lot.pts,
    pts100: Math.round(calc.lot.pts100 * 10) / 10, failRolls: calc.lot.failRolls, fail: calc.lot.fail, note: _qcV("qf-note"), lang: currentLang, defs: _qfReadDefs()
  });
  if (old) rec.editedBy = me;
  const oldYm = old ? _qcYm(old.date) : null, ym = _qcYm(date);
  if (old && oldYm !== ym) { _qfByMonth[oldYm] = (_qfByMonth[oldYm] || []).filter(x => x.id !== old.id); _qfSave(oldYm); }
  _qfWatch(ym);
  const arr = _qfByMonth[ym] = (_qfByMonth[ym] || []).filter(x => x.id !== rec.id); arr.push(rec);
  _qcPhCommit(old ? old.defs : [], rec.defs);
  _qfSave(ym).then(ok => { if (ok) showEmsToast("✅ " + t3("Kumaş kontrolü kaydedildi.", "Fabric inspection saved.", "تم حفظ فحص القماش.")); });
  _qcUI.ym = ym; _qcDlgClose();
}
function qfDelete(id) {
  if (currentUserRole !== "admin") return;
  const v = _qfFind(id); if (!v) return;
  if (!confirm(t3("Bu kumaş kontrol kaydı silinsin mi?\n", "Delete this fabric inspection record?\n", "تحذف سجل فحص القماش ده؟\n") + (v.fabric || ""))) return;
  const ym = _qcYm(v.date); _qfByMonth[ym] = (_qfByMonth[ym] || []).filter(x => x.id !== id);
  (v.defs || []).forEach(d => (d.ph || []).forEach(p => { try { _deleteDocFileData("qc", p, "photo"); } catch (e) {} }));
  _qfSave(ym); _qcDlgClose();
}

// ═══ BÖLÜM BAĞLANTISI (28.11.2026) — muayeneler üretim bölümlerinin Üretim Panosu içinden açılır ═══
// Her kayıt bir bölüme bağlıdır (alan: dept = PROD_GROUPS anahtarı). Konfeksiyon, Baskı, Nakış → AQL Muayene; Örgü, Boya → Kumaş Kontrol (4 Puan).
// Yeni bölüm veya sekme eklemek için QC_DEPT_TABS'a satır ekleyin. Her bölümün panosunda "Bu ay" özeti ve son kayıtlar görünür.
// Each record is linked to a production section (field: dept = PROD_GROUPS key) and opens from that section's Production Dashboard.
const QC_DEPT_TABS = { konfeksiyon: [ "aql" ], baski: [ "aql" ], nakis: [ "aql" ], orgu: [ "fab" ], boya: [ "fab" ] };
const _qcDeptName = d => { const g = typeof PROD_GROUPS !== "undefined" ? PROD_GROUPS[d] : null; return g ? t3(g.tr, g.en, g.ar) : ""; };
const _qcDeptsFor = tab => tab === "ckw" ? [ "konfeksiyon" ] : Object.keys(QC_DEPT_TABS).filter(d => QC_DEPT_TABS[d].indexOf(tab) >= 0);
const _qcInDept = x => !_qcUI.dept || x.dept === _qcUI.dept;
function _qcDeptSelect(id, tab, cur) {
  const ds = _qcDeptsFor(tab), pre = cur && ds.indexOf(cur) < 0 ? [ cur ] : [];
  return `<label>${t3("Bölüm", "Section", "القسم")}<select id="${id}" class="ug-in">${(cur ? [] : [ "" ]).concat(pre, ds).map(d => `<option value="${d}" ${d === (cur || "") ? "selected" : ""}>${escHtml(d ? (_qcDeptName(d) || d) : "—")}</option>`).join("")}</select></label>`;
}
const _qcSectionTab = gk => (QC_DEPT_TABS[gk] || [])[0] || "";
function _qcSectionRefresh() {
  const m = document.getElementById("prod-group-modal");
  if (!m || !m.classList.contains("open") || !_prodGroupKey) return;
  const el = document.getElementById("qc-sec-" + _prodGroupKey);
  if (el) el.innerHTML = _qcSectionInner(_prodGroupKey);
}

// ═══ RAPORLAR (PDF ve Excel) — portalın ortak rapor biçimi (28.11.2026) ═══
// Başlık: _pdfHeadHtml (logo solda, ad ortada, sağda konu ikonu); özet bandı: _pdfKpiBandHtml; imza bandı: _pdfAddSignature. Rapor indirme YALNIZ yönetici.
// Tek muayene raporu (qcPdfOne / qfPdfOne), aylık bölüm raporu (qcPdfMonth) ve aylık Excel (qcXlsxMonth).
// Report format = the portal's shared format. Downloads are admin only.
async function _qcPdfSetup(fn) {
  await _ensureLibs();
  const jsPDFLib = window.jspdf && window.jspdf.jsPDF || window.jsPDF;
  if (typeof html2canvas === "undefined" || !jsPDFLib) { alert(t3("PDF bileşenleri yüklenemedi. Bağlantınızı kontrol edip tekrar deneyin.", "PDF components failed to load. Check your connection and try again.", "معرفناش نحمّل مكونات PDF. اتأكد من الاتصال وجرب تاني.")); return null; }
  const wrap = document.createElement("div");
  wrap.style.cssText = 'position:fixed; left:-99999px; top:0; width:900px; background:#fff; font-family:"Plus Jakarta Sans",Arial,sans-serif; padding:36px; box-sizing:border-box;' + (currentLang === "ar" ? " direction:rtl;" : "");
  wrap.innerHTML = fn();
  document.body.appendChild(wrap);
  try {
    await waitForImagesReady(wrap);
    const canvas = await _h2c(wrap, { scale: _pdfCanvasScale(), backgroundColor: "#ffffff", useCORS: true });
    return _pdfStampPages(_pdfAddCanvasA4(null, jsPDFLib, canvas, wrap, { scale: _pdfCanvasScale(), orientation: "portrait" }));
  } finally { document.body.removeChild(wrap); }
}
const _qcIsAdmin = () => currentUserRole === "admin";
const _qcHex = ok => ok ? "#16A34A" : "#DC2626";
const _qcTH = "padding:7px 8px; text-align:start; font-size:11px; color:#fff; background:#1A3660;";
const _qcTD = "padding:6px 8px; font-size:11px; border-bottom:1px solid #E2E8F0; vertical-align:middle; overflow-wrap:anywhere; word-break:break-word;";
const _qcFile = s => String(s || "").replace(/ı/g, "i").replace(/İ/g, "I").normalize("NFKD").replace(/[^\w]+/g, "_").replace(/^_+|_+$/g, "");
const _qcFoot = () => `<div style="margin-top:14px; padding-top:10px; border-top:1px solid #E2E8F0; font-size:9.5px; color:#94A3B8; text-align:center;">NSCS · ${t3("Kalite Kontrol", "Quality Control", "مراقبة الجودة")} · ${new Date().toLocaleString(_qcLoc())}</div>`;
const _qcCell = (l, x) => `<td style="padding:8px 10px; border:1px solid #CBD5E1; vertical-align:top; width:25%;"><div style="font-size:10px; color:#64748B; font-weight:800;">${l}</div><div style="font-size:13.5px; font-weight:700; min-height:18px; overflow-wrap:anywhere;">${escHtml(x == null || x === "" ? "—" : x)}</div></td>`;
const _qcVerdictHtml = (fail, ok, bad) => `<div style="margin:14px 0; padding:14px; border-radius:10px; text-align:center; font-size:20px; font-weight:900; color:#fff; background:${_qcHex(!fail)};">${fail ? "❌ " + bad : "✅ " + ok}</div>`;
const _qcOkTxt = ok => ok ? "✅ " + t3("KABUL", "ACCEPT", "مقبول") : "❌ " + t3("RET", "REJECT", "مرفوض");
const _qcMethodTxt = tab => tab === "fab"
  ? t3("Yöntem: 4 puan sistemi (ASTM D5430). Hata en uzun boyutuna göre puanlanır: 1 = 0–7,5 cm, 2 = 7,5–15 cm, 3 = 15–23 cm, 4 = 23 cm üzeri; delik ve yırtık boyutuna bakılmadan 4 puandır. Bir metrede en çok 4 puan yazılır; kesintisiz devam eden hatada her metre 4 puandır. 100 m² puanı = toplam puan × 10.000 / (boy m × kesilebilir en cm). Tek top limitini aşan top 2. kaliteye ayrılır; parti ortalaması limiti aşarsa parti reddedilir.", "Method: four-point system (ASTM D5430). Defects are scored by their longest dimension: 1 = 0–7.5 cm, 2 = 7.5–15 cm, 3 = 15–23 cm, 4 = over 23 cm; a hole or tear is 4 points regardless of size. At most 4 points are written per metre; for a continuous defect every metre is 4 points. 100 m² score = total points × 10,000 / (length m × usable width cm). A roll over the single-roll limit is separated as 2nd quality; if the lot average is over the limit the lot is rejected.", "الطريقة: نظام الـ4 نقاط (ASTM D5430). العيوب بتتحاسب حسب أطول بُعد: 1 = 0–7.5 سم، 2 = 7.5–15 سم، 3 = 15–23 سم، 4 = أكتر من 23 سم؛ والخرم والقطع 4 نقاط مهما كان حجمه. بتتكتب أقصى 4 نقاط في المتر؛ والعيب المتواصل كل متر فيه 4 نقاط. نقاط 100 م² = إجمالي النقاط × 10,000 / (الطول م × العرض القابل للقص سم). الرول فوق حد الرول الواحد بينفصل كدرجة تانية؛ ولو متوسط الدفعة فوق الحد الدفعة بتترفض.")
  : t3("Yöntem: ISO 2859-1 (ANSI/ASQ Z1.4), tek örnekleme, normal muayene. Her muayenede seçilen sıkılık (Normal / Gevşek / Sıkı) ve AQL kaydedilir; numune ve kabul / ret sayıları EMS AQL planı tablosundan hesaplanır. Kritik hata için kabul sayısı 0'dır. Kabul: her sınıfta bulunan hata sayısı kabul sayısını aşmaz.", "Method: ISO 2859-1 (ANSI/ASQ Z1.4), single sampling, normal inspection. The severity (Normal / Relaxed / Tight) and AQL chosen for each inspection are recorded; the sample and accept / reject numbers come from the EMS AQL plan table. Critical defects: accept number 0. Accept: in every class the defects found do not exceed the accept number.", "الطريقة: ISO 2859-1 (ANSI/ASQ Z1.4)، عينة واحدة، فحص عادي. بيتسجل صرامة الفحص (عادي / مخفف / مشدد) وAQL المختارين لكل فحص؛ والعينة وأرقام القبول / الرفض من جدول خطة AQL. العيوب الحرجة: رقم القبول 0. القبول: عدد العيوب في كل فئة مايتعداش رقم القبول.");
const _qcNoteHtml = n => n ? `<div style="margin:10px 0; padding:10px 12px; border:1px solid #E2E8F0; border-radius:8px; font-size:12px; background:#F8FAFC;"><b>${t3("Not", "Note", "ملاحظة")}:</b> ${escHtml(n)}</div>` : "";
const _qcMethodHtml = tab => `<div style="margin-top:10px; font-size:10.5px; color:#64748B; line-height:1.5;">${_qcMethodTxt(tab)}</div>`;

function _qcAqlReportHtml(it, phMap) {
  if (it.type === "proc") return _qcProcReportHtml(it, phMap);
  const ty = _qcType(it.type), f = it.found || {}, ac = it.ac || {}, esc = escHtml;
  const kpi = _pdfKpiBandHtml([
    { label: t3("Parti Adedi", "Lot Size", "حجم الدفعة"), val: it.lot, sub: "AQL " + _qcAqlTxt(it) },
    { label: t3("Numune", "Sample", "العينة"), val: it.n, sub: t3("Sıkılık", "Severity", "الصرامة") + " " + _qcLvName(it.lvl || "II") + " · " + t3("Kod", "Code", "الكود") + " " + (it.code || "") },
    { label: t3("Hata (Kr · Ma · Mi)", "Defects (Cr · Ma · Mi)", "العيوب (حر · رئ · ثا)"), val: (f.c || 0) + " · " + (f.ma || 0) + " · " + (f.mi || 0) },
    { label: t3("Karar", "Decision", "القرار"), val: it.fail ? t3("RET", "REJECT", "مرفوض") : t3("KABUL", "ACCEPT", "مقبول"), color: _qcHex(!it.fail) }
  ], { narrow: true });
  const planRows = QC_CLASSES.map(c => { const fo = f[c.k] || 0, a = ac[c.k] || 0, bad = fo > a, aqlv = c.k === "c" ? 0 : (it.aql || {})[c.k];
    return `<tr><td style="${_qcTD} font-weight:800; color:${c.c};">${esc(_qcL(c))}</td><td style="${_qcTD}">${c.k === "c" ? "0" : _qcFmtAql(aqlv)}</td><td style="${_qcTD} font-weight:800;">${fo}</td><td style="${_qcTD}">%${_qcRate(fo, it.n).toLocaleString(_qcLoc(), { maximumFractionDigits: 2 })}</td><td style="${_qcTD}">${a}</td><td style="${_qcTD}">${a + 1}</td><td style="${_qcTD} font-weight:900; color:${_qcHex(!bad)};">${_qcOkTxt(!bad)}</td></tr>`; }).join("");
  const whyHtml = `<div style="margin:10px 0; padding:10px 12px; border:1px solid #CBD5E1; border-radius:8px; font-size:11.5px; line-height:1.6; background:#F8FAFC;"><div style="font-weight:900; color:#1E293B; margin-bottom:4px;">${t3("Karar gerekçesi", "Reason for the decision", "سبب القرار")}</div>${_qcWhyLines(f, ac, it.aql, it.n).map(w => `<div style="color:${w.bad ? "#991B1B" : "#166534"}; font-weight:${w.bad ? 800 : 600};">${w.bad ? "✖" : "✔"} ${esc(w.txt)}</div>`).join("")}</div>`;
  const defs = (it.defs || []);
  const defRows = defs.length ? `<div style="font-size:13px; font-weight:900; color:#1E293B; margin:12px 0 6px;">🔍 ${t3("Bulunan Hatalar", "Defects Found", "العيوب الموجودة")}</div>
    <table style="width:100%; border-collapse:collapse;"><thead><tr><th style="${_qcTH}">${t3("Sınıf", "Class", "الفئة")}</th><th style="${_qcTH}">${t3("Hata", "Defect", "العيب")}</th><th style="${_qcTH}">${t3("Adet", "Qty", "العدد")}</th></tr></thead><tbody>${defs.map(d => { const c = QC_CLASSES.find(x => x.k === d.k) || QC_CLASSES[2]; return `<tr><td style="${_qcTD} font-weight:800; color:${c.c};">${esc(_qcL(c))}</td><td style="${_qcTD}">${esc(d.name || "—")}</td><td style="${_qcTD} font-weight:800;">${d.qty}</td></tr>`; }).join("")}</tbody></table>` : "";
  return `${_pdfHeadHtml({ logo: EMS_REPORT_LOGO, size: "sm", title: _reportTitle("AQL Muayene Raporu", "AQL Inspection Report", "تقرير فحص AQL", _qcDateLbl(it.date)), sub: esc([ _qcDeptName(it.dept), _qcL(ty) ].filter(Boolean).join(" · ")), icon: "📏" })}${_qcSevBanner(it.lvl, true)}${kpi}${_qcProdPhotoHtml(it, phMap)}
    <table style="width:100%; border-collapse:collapse; margin:12px 0;"><tr>${_qcCell(t3("Model / Ürün", "Style / Product", "الموديل / المنتج"), it.style)}${_qcCell(t3("Sipariş / PO", "Order / PO", "الأوردر"), it.po)}${_qcCell(t3("Müşteri", "Customer", "العميل"), it.customer)}${_qcCell(t3("Tedarikçi veya Bölüm", "Supplier or Department", "المورد أو القسم"), it.source)}</tr>
      <tr>${_qcCell(t3("Muayene Türü", "Inspection Type", "نوع الفحص"), _qcL(ty))}${_qcCell(t3("Tarih", "Date", "التاريخ"), _qcDateLbl(it.date))}${_qcCell(t3("Üretim Bölümü", "Production Section", "قسم الإنتاج"), _qcDeptName(it.dept))}${_qcCell(t3("Muayeneyi Yapan", "Inspector", "القائم بالفحص"), it.byName || it.by)}</tr>
      <tr>${_qcCell(t3("Sorumlu", "Responsible", "المسؤول"), it.resp)}${_qcCell(t3("Muayene Sıkılığı", "Inspection Severity", "صرامة الفحص"), _qcLvName(it.lvl))}${_qcCell("AQL", _qcAqlTxt(it))}${_qcCell(t3("Kod Harfi · Numune", "Code Letter · Sample", "حرف الكود · العينة"), (it.code || "") + " · " + it.n)}</tr></table>
    <div style="font-size:13px; font-weight:900; color:#1E293B; margin:6px 0 6px;">📊 ${t3("Kabul Planı ve Sonuç", "Acceptance Plan and Result", "خطة القبول والنتيجة")}</div>
    <div style="margin:0 0 6px; padding:7px 10px; background:#EFF6FF; border:1px solid #BFDBFE; border-radius:8px; font-size:11.5px; font-weight:800; color:#1A3660; line-height:1.5;">${t3("Kontrol esası", "Inspected to", "أساس الفحص")}: ${t3("EMS AQL planı (ISO 2859-1 / ANSI Z1.4 esaslı)", "EMS AQL plan (based on ISO 2859-1 / ANSI Z1.4)", "خطة AQL الخاصة بـ EMS (مبنية على ISO 2859-1 / ANSI Z1.4)")} · ${t3("Sıkılık", "Severity", "الصرامة")}: ${_qcLvName(it.lvl)} · ${t3("Kod harfi", "Code letter", "حرف الكود")} ${it.code || ""} (${t3("numune", "sample", "العينة")} ${it.n}) · AQL ${_qcAqlTxt(it)}</div>
    <table style="width:100%; border-collapse:collapse; table-layout:fixed;"><colgroup>${[ 11, 12, 10, 10, 24, 20, 13 ].map(w => `<col style="width:${w}%">`).join("")}</colgroup><thead><tr><th style="${_qcTH}">${t3("Hata Sınıfı", "Defect Class", "فئة العيب")}</th><th style="${_qcTH}">${t3("AQL seviyesi", "AQL level", "مستوى AQL")}</th><th style="${_qcTH}">${t3("Bulunan", "Found", "الموجود")}</th><th style="${_qcTH}">${t3("Hata oranı", "Defect rate", "نسبة العيوب")}</th><th style="${_qcTH}">${t3("Kabul edilebilir hata (en çok)", "Acceptable defects (max)", "العيوب المقبولة (أقصى)")}</th><th style="${_qcTH}">${t3("Ret adedi (ve üstü)", "Reject at (and up)", "رفض عند (وأكتر)")}</th><th style="${_qcTH}">${t3("Sonuç", "Result", "النتيجة")}</th></tr></thead><tbody>${planRows}</tbody></table>
    ${defRows}${whyHtml}${_qcVerdictHtml(it.fail, t3("KABUL — parti kabul edildi", "ACCEPT — lot accepted", "مقبول — الدفعة مقبولة"), t3("RET — parti kabul edilmedi", "REJECT — lot not accepted", "مرفوض — الدفعة مش مقبولة"))}${_qcNoteHtml(it.note)}${_qcPhotosHtml(it, phMap)}${_qcMethodHtml("aql")}${_qcFoot()}`;
}
function _qcFabReportHtml(it, phMap, arcImg) {
  const esc = escHtml, rolls = it.rolls || [], rlim = it.rlim || it.limit || QF_PROF.std.rlim, llim = it.llim || it.limit || QF_PROF.std.llim, f1 = _qfFmt;
  const len2 = rolls.filter(r => r.fail).reduce((a, r) => a + (r.len || 0), 0), len1 = (it.len || 0) - len2, pct = it.lotLen > 0 ? (it.len || 0) * 100 / it.lotLen : null;
  const profName = it.prof === "lux" ? t3("Lüks / ihracat", "Luxury / export", "فاخر / تصدير") : it.prof === "std" || !it.prof ? t3("Standart", "Standard", "قياسي") : t3("Özel", "Custom", "مخصص");
  const kpi = _pdfKpiBandHtml([
    { label: t3("Toplam Boy", "Total Length", "إجمالي الطول"), val: f1(it.len || 0) + " m", sub: rolls.length + " " + t3("top", "rolls", "رول") },
    { label: t3("Toplam Puan", "Total Points", "إجمالي النقاط"), val: it.pts || 0 },
    { label: t3("Puan / 100 m²", "Points / 100 m²", "النقاط / 100 م²"), val: f1(it.pts100 || 0), sub: t3("Parti limiti", "Lot limit", "حد الدفعة") + " ≤ " + f1(llim), color: _qcHex(!it.fail) },
    { label: t3("Karar", "Decision", "القرار"), val: it.fail ? t3("RET", "REJECT", "مرفوض") : t3("KABUL", "ACCEPT", "مقبول"), color: _qcHex(!it.fail) }
  ], { narrow: true });
  const W = [ 10, 7, 6, 5, 5, 5, 5, 5, 6, 5, 8, 12, 21 ], cg = `<colgroup>${W.map(w => `<col style="width:${w}%">`).join("")}</colgroup>`;
  const hd = [ t3("Top No", "Roll No", "رقم الرول"), t3("Boy m", "Len m", "طول م"), t3("En cm", "Width cm", "عرض سم"), "1 p", "2 p", "3 p", "4 p", t3("Delik 4p", "Hole 4p", "خرم 4"), t3("Dev. m", "Cont. m", "متواصل م"), t3("Düşüm", "Cap −", "خصم"), t3("Puan", "Pts", "نقاط"), t3("Puan / 100 m²", "Pts / 100 m²", "ن / 100 م²"), t3("Kalite", "Grade", "الدرجة") ];
  const rows = rolls.map(r => `<tr><td style="${_qcTD} font-weight:800;">${esc(r.no || "—")}</td><td style="${_qcTD}">${f1(r.len)}</td><td style="${_qcTD}">${f1(r.w)}</td>${[ 0, 1, 2, 3 ].map(i => `<td style="${_qcTD}">${(r.p || [])[i] || 0}</td>`).join("")}<td style="${_qcTD}">${r.h || 0}</td><td style="${_qcTD}">${r.cm || 0}</td><td style="${_qcTD}">${r.adj || 0}</td><td style="${_qcTD} font-weight:800;">${r.pts}</td><td style="${_qcTD} font-weight:800;">${f1(r.pts100)}</td><td style="${_qcTD} font-weight:900; color:${r.fail ? "#C2410C" : "#16A34A"};">${r.fail ? "🟠 " + t3("2. kalite", "2nd", "تانية") : "🟢 " + t3("1. kalite", "1st", "أولى")}</td></tr>`);
  const tbls = []; for (let i = 0; i < rows.length; i += 8) tbls.push(`<table style="width:100%; border-collapse:collapse; table-layout:fixed; margin-bottom:6px;">${cg}<thead><tr>${hd.map(h => `<th style="${_qcTH} text-align:center; font-size:9px; padding:6px 2px;">${h}</th>`).join("")}</tr></thead><tbody>${rows.slice(i, i + 8).join("")}</tbody></table>`);
  const stn = it.stn && it.stn.length ? `<div style="margin:8px 0; padding:8px 12px; border:1px solid #CBD5E1; border-radius:8px; font-size:11px; line-height:1.7; background:#F8FAFC;"><b>${t3("Muayene istasyonu şartları", "Inspection station conditions", "شروط محطة الفحص")}:</b> ${QF_STN.map((s, i) => `${it.stn[i] ? "✅" : "⬜"} ${esc(t3(s[0], s[1], s[2]))}`).join(" · ")}</div>` : "";
  return `${_pdfHeadHtml({ logo: EMS_REPORT_LOGO, size: "sm", title: _reportTitle("Kumaş Kontrol Raporu (4 Puan)", "Fabric Inspection Report (4-Point)", "تقرير فحص القماش (4 نقاط)", _qcDateLbl(it.date)), sub: esc(_qcDeptName(it.dept)), icon: "📏" })}${kpi}
    <table style="width:100%; border-collapse:collapse; margin:12px 0;"><tr>${_qcCell(t3("Kumaş / Ürün", "Fabric / Article", "القماش / الصنف"), it.fabric)}${_qcCell(t3("Tedarikçi veya Bölüm", "Supplier or Department", "المورد أو القسم"), it.supplier)}${_qcCell(t3("Sipariş, Parti veya Renk", "Order, Batch or Colour", "الأوردر أو الدفعة أو اللون"), it.po)}${_qcCell(t3("Kabul Profili", "Acceptance Profile", "ملف القبول"), profName)}</tr>
      <tr>${_qcCell(t3("Tek Top Limiti", "Single-Roll Limit", "حد الرول"), "≤ " + f1(rlim) + " / 100 m²")}${_qcCell(t3("Parti Ortalaması Limiti", "Lot Average Limit", "حد متوسط الدفعة"), "≤ " + f1(llim) + " / 100 m²")}${_qcCell(t3("1. Kalite · 2. Kalite", "1st · 2nd Quality", "الأولى · التانية"), f1(len1) + " m · " + f1(len2) + " m (" + (it.failRolls || 0) + " " + t3("top", "rolls", "رول") + ")")}${_qcCell(t3("Kontrol Oranı", "Inspection Rate", "نسبة الفحص"), pct == null ? "—" : "%" + f1(pct) + (it.lotLen ? " (" + f1(it.len || 0) + " / " + f1(it.lotLen) + " m)" : ""))}</tr>
      <tr>${_qcCell(t3("Tarih", "Date", "التاريخ"), _qcDateLbl(it.date))}${_qcCell(t3("Üretim Bölümü", "Production Section", "قسم الإنتاج"), _qcDeptName(it.dept))}${_qcCell(t3("Muayeneyi Yapan", "Inspector", "القائم بالفحص"), it.byName || it.by)}${_qcCell(t3("Aşan Top (2. Kalite)", "Rolls Over Limit (2nd)", "رولات فوق الحد"), it.failRolls || 0)}</tr></table>
    <div style="font-size:13px; font-weight:900; color:#1E293B; margin:6px 0 6px;">🧶 ${t3("Top Bazında Sonuç (1–2–3–4 puanlık hata adetleri)", "Result by Roll (counts of 1–2–3–4 point defects)", "النتيجة لكل رول (عدد العيوب 1–2–3–4 نقاط)")}</div>${tbls.join("")}
    <div style="margin:6px 0; font-size:10.5px; color:#475569; line-height:1.6;">${t3("Puan cetveli: 1 puan = 0–7,5 cm · 2 puan = 7,5–15 cm · 3 puan = 15–23 cm · 4 puan = 23 cm üzeri. Delik ve yırtık = 4 puan. Bir metrede en çok 4 puan; devamlı hatada her metre 4 puan. 100 m² puanı = toplam puan × 10.000 / (boy m × en cm).", "Point scale: 1 pt = 0–7.5 cm · 2 pt = 7.5–15 cm · 3 pt = 15–23 cm · 4 pt = over 23 cm. Hole and tear = 4 pt. At most 4 pt per metre; 4 pt per metre for a continuous defect. 100 m² score = total points × 10,000 / (length m × width cm).", "جدول النقاط: 1 = 0–7.5 سم · 2 = 7.5–15 سم · 3 = 15–23 سم · 4 = أكتر من 23 سم. الخرم والقطع = 4 نقاط. أقصى 4 نقاط في المتر؛ والعيب المتواصل 4 نقاط لكل متر. نقاط 100 م² = إجمالي النقاط × 10,000 / (الطول م × العرض سم).")}</div>${stn}
    ${_qfDefsHtml(it, phMap, arcImg)}${_qcVerdictHtml(it.fail, t3("KABUL — parti ortalaması limit içinde", "ACCEPT — lot average is within the limit", "مقبول — متوسط الدفعة ضمن الحد"), t3("RET — parti ortalaması limiti aşıyor", "REJECT — lot average is over the limit", "مرفوض — متوسط الدفعة فوق الحد"))}${_qcNoteHtml(it.note)}${_qcMethodHtml("fab")}${_qcFoot()}`;
}
function _qcMonthList(tab, dept, ym) {
  if (ym === "arama") return (_qcUI.s.last || []).slice().sort((a, b) => String(a.date).localeCompare(String(b.date)) || String(a.at || "").localeCompare(String(b.at || "")));
  const src = (tab === "fab" ? _qfByMonth : _qcByMonth)[ym] || [];
  return src.filter(x => !dept || x.dept === dept).slice().sort((a, b) => String(a.date).localeCompare(String(b.date)) || String(a.at || "").localeCompare(String(b.at || "")));
}
function _qcMonthReportHtml(tab, dept, ym) {
  const list = _qcMonthList(tab, dept, ym), isFab = tab === "fab", esc = escHtml;
  const pass = list.filter(x => !x.fail).length, fail = list.length - pass;
  const sub = "📅 " + _qcMonLbl(ym) + (dept ? " · " + esc(_qcDeptName(dept)) : "");
  let kpi, body;
  if (isFab) {
    const avg = list.length ? list.reduce((s, x) => s + (x.pts100 || 0), 0) / list.length : 0;
    kpi = _pdfKpiBandHtml([ { label: t3("Parti", "Lots", "الدفعات"), val: list.length, sub: _qcMonLbl(ym) }, { label: t3("Top", "Rolls", "الرولات"), val: list.reduce((s, x) => s + (x.rolls || []).length, 0) }, { label: t3("Kabul / Ret", "Accepted / Rejected", "مقبول / مرفوض"), val: pass + " / " + fail, color: _qcHex(!fail) }, { label: t3("Ort. Puan (100 yd²)", "Avg Points (100 yd²)", "متوسط النقاط (100 يارد²)"), val: _qfFmt(avg) } ], { narrow: true });
    body = `<table style="width:100%; border-collapse:collapse; margin:10px 0;"><thead><tr>${[ t3("Tarih", "Date", "التاريخ"), t3("Kumaş / Sipariş", "Fabric / Order", "القماش / الأوردر"), t3("Tedarikçi", "Supplier", "المورد"), t3("Top", "Rolls", "رول"), t3("Boy (m)", "Length (m)", "الطول (م)"), t3("Puan / 100 yd²", "Pts / 100 yd²", "نقاط / 100 يارد²"), t3("Limit", "Limit", "الحد"), t3("Karar", "Decision", "القرار") ].map(h => `<th style="${_qcTH}">${h}</th>`).join("")}</tr></thead><tbody>${list.map(x => `<tr><td style="${_qcTD}">${_qcDateLbl(x.date)}</td><td style="${_qcTD} font-weight:700;">${esc(x.fabric || "—")}${x.po ? " · " + esc(x.po) : ""}</td><td style="${_qcTD}">${esc(x.supplier || "—")}</td><td style="${_qcTD}">${(x.rolls || []).length}</td><td style="${_qcTD}">${_qfFmt(x.len || 0)}</td><td style="${_qcTD} font-weight:800;">${_qfFmt(x.pts100 || 0)}</td><td style="${_qcTD}">${x.limit || QF_LIMIT}</td><td style="${_qcTD} font-weight:900; color:${_qcHex(!x.fail)};">${_qcOkTxt(!x.fail)}</td></tr>`).join("")}</tbody></table>`;
  } else {
    const defN = {}; let defAll = 0;
    list.forEach(x => (x.defs || []).forEach(d => { const k = (d.name || "—").trim() || "—"; defN[k] = (defN[k] || 0) + d.qty; defAll += d.qty; }));
    const top = Object.keys(defN).sort((a, b) => defN[b] - defN[a]).slice(0, 8); let cum = 0;
    kpi = _pdfKpiBandHtml([ { label: t3("Muayene", "Inspections", "الفحوصات"), val: list.length, sub: _qcMonLbl(ym) }, { label: t3("Kabul", "Accepted", "مقبول"), val: pass, color: "#16A34A" }, { label: t3("Ret", "Rejected", "مرفوض"), val: fail, color: _qcHex(!fail) }, { label: t3("Kabul Oranı", "Acceptance Rate", "نسبة القبول"), val: "%" + (list.length ? Math.round(pass * 100 / list.length) : 0) } ], { narrow: true });
    body = `<table style="width:100%; border-collapse:collapse; margin:10px 0;"><thead><tr>${[ t3("Tarih", "Date", "التاريخ"), t3("Model / Sipariş", "Style / Order", "الموديل / الأوردر"), t3("Tür", "Type", "النوع"), t3("Parti / Numune", "Lot / Sample", "الدفعة / العينة"), t3("Kr · Ma · Mi", "Cr · Ma · Mi", "حر · رئ · ثا"), t3("Karar", "Decision", "القرار") ].map(h => `<th style="${_qcTH}">${h}</th>`).join("")}</tr></thead><tbody>${list.map(x => { const f = x.found || {}; return `<tr><td style="${_qcTD}">${_qcDateLbl(x.date)}</td><td style="${_qcTD} font-weight:700;">${esc(x.style || "—")}${x.po ? " · " + esc(x.po) : ""}</td><td style="${_qcTD}">${esc(_qcL(_qcType(x.type)))}</td><td style="${_qcTD}">${x.lot} / ${x.n}</td><td style="${_qcTD} font-weight:800;">${f.c || 0} · ${f.ma || 0} · ${f.mi || 0}</td><td style="${_qcTD} font-weight:900; color:${_qcHex(!x.fail)};">${_qcOkTxt(!x.fail)}</td></tr>`; }).join("")}</tbody></table>
      ${top.length ? `<div style="font-size:13px; font-weight:900; color:#1E293B; margin:14px 0 6px;">🔍 ${t3("En Sık Hatalar (Pareto)", "Most Frequent Defects (Pareto)", "أكثر العيوب تكراراً (باريتو)")}</div><table style="width:100%; border-collapse:collapse;"><thead><tr><th style="${_qcTH}">${t3("Hata", "Defect", "العيب")}</th><th style="${_qcTH}">${t3("Adet", "Qty", "العدد")}</th><th style="${_qcTH}">%</th><th style="${_qcTH}">${t3("Kümülatif %", "Cumulative %", "التراكمي %")}</th></tr></thead><tbody>${top.map(k => { cum += defN[k]; return `<tr><td style="${_qcTD}">${esc(k)}</td><td style="${_qcTD} font-weight:800;">${defN[k]}</td><td style="${_qcTD}">${Math.round(defN[k] * 1000 / defAll) / 10}</td><td style="${_qcTD}">${Math.round(cum * 1000 / defAll) / 10}</td></tr>`; }).join("")}</tbody></table>` : ""}`;
  }
  const title = isFab ? _reportTitle("Kumaş Kontrol Raporu", "Fabric Inspection Report", "تقرير فحص القماش", _qcMonLbl(ym)) : _reportTitle("AQL Muayene Raporu", "AQL Inspection Report", "تقرير فحص AQL", _qcMonLbl(ym));
  return `${_pdfHeadHtml({ logo: EMS_REPORT_LOGO, size: "sm", title: title, sub: sub, icon: "📏" })}${kpi}${list.length ? body : `<div style="padding:30px; text-align:center; color:#64748B; font-weight:800;">${t3("Bu dönem için kayıt yok.", "No records for this period.", "مفيش سجلات للفترة دي.")}</div>`}${_qcMethodHtml(isFab ? "fab" : "aql")}${_qcFoot()}`;
}
async function _qcSavePdf(htmlFn, file) {
  try {
    const pdf = await _qcPdfSetup(htmlFn); if (!pdf) return;
    try { _pdfAddSignature(pdf); } catch (e) { console.warn("[imza]", e); }
    pdf.save(file);
  } catch (e) { console.error("[Kalite Kontrol PDF]", e); alert(t3("PDF oluşturulurken bir hata oluştu: ", "An error occurred while generating the PDF: ", "حصل خطأ أثناء إنشاء PDF: ") + e.message); }
}
function qcPdfMonth(tab, dept, ym) { if (!_qcIsAdmin()) return; ym = ym || _qcUI.ym; _qcSavePdf(() => _qcMonthReportHtml(tab, dept, ym), "NSCS_" + (tab === "fab" ? "Kumas_Kontrol_" : "AQL_Muayene_") + (dept ? _qcFile(dept) + "_" : "") + ym + ".pdf"); }
async function qcXlsxMonth(tab, dept, ym) {
  if (!_qcIsAdmin()) return;
  try {
    ym = ym || _qcUI.ym;
    await _ensureLibs();
    if (typeof XLSX === "undefined") { alert(t3("Excel bileşeni yüklenemedi.", "Excel component failed to load.", "معرفناش نحمّل مكوّن Excel.")); return; }
    const list = _qcMonthList(tab, dept, ym), L = (a, b, c) => t3(a, b, c);
    const rows = tab === "fab"
      ? list.map(x => ({ [L("Tarih", "Date", "التاريخ")]: x.date, [L("Bölüm", "Section", "القسم")]: _qcDeptName(x.dept), [L("Kumaş", "Fabric", "القماش")]: x.fabric || "", [L("Tedarikçi", "Supplier", "المورد")]: x.supplier || "", [L("Sipariş / Parti", "Order / Batch", "الأوردر / الدفعة")]: x.po || "", [L("Top sayısı", "Rolls", "الرولات")]: (x.rolls || []).length, [L("Toplam boy (m)", "Total length (m)", "إجمالي الطول (م)")]: x.len || 0, [L("Toplam puan", "Total points", "إجمالي النقاط")]: x.pts || 0, [L("Puan / 100 yd²", "Points / 100 yd²", "النقاط / 100 يارد²")]: x.pts100 || 0, [L("Limit", "Limit", "الحد")]: x.limit || QF_LIMIT, [L("Aşan top", "Rolls over limit", "رولات فوق الحد")]: x.failRolls || 0, [L("Karar", "Decision", "القرار")]: x.fail ? L("RET", "REJECT", "مرفوض") : L("KABUL", "ACCEPT", "مقبول"), [L("Not", "Note", "ملاحظة")]: x.note || "" }))
      : list.map(x => { const f = x.found || {}; return { [L("Tarih", "Date", "التاريخ")]: x.date, [L("Bölüm", "Section", "القسم")]: _qcDeptName(x.dept), [L("Tür", "Type", "النوع")]: _qcL(_qcType(x.type)), [L("Hat / Band", "Line / Band", "الخط / البند")]: x.line || "", [L("Hatalı oranı %", "Defective rate %", "نسبة المعيب %")]: x.type === "proc" && x.rate != null ? x.rate : "", [L("Model", "Style", "الموديل")]: x.style || "", [L("Sipariş / PO", "Order / PO", "الأوردر")]: x.po || "", [L("Müşteri", "Customer", "العميل")]: x.customer || "", [L("Tedarikçi veya Bölüm", "Supplier or Department", "المورد أو القسم")]: x.source || "", [L("Sorumlu", "Responsible", "المسؤول")]: x.resp || "", [L("Parti", "Lot", "الدفعة")]: x.lot, [L("Sıkılık", "Severity", "الصرامة")]: _qcLvName(x.lvl || "II"), [L("Majör AQL", "Major AQL", "AQL رئيسي")]: (x.aql || {}).ma, [L("Minör AQL", "Minor AQL", "AQL ثانوي")]: (x.aql || {}).mi, [L("Kod harfi", "Code letter", "حرف الكود")]: x.code || "", [L("Numune", "Sample", "العينة")]: x.n, [L("Kritik", "Critical", "حرج")]: f.c || 0, [L("Majör", "Major", "رئيسي")]: f.ma || 0, [L("Minör", "Minor", "ثانوي")]: f.mi || 0, [L("Kabul (Majör/Minör)", "Accept (Major/Minor)", "قبول (رئيسي/ثانوي)")]: ((x.ac || {}).ma || 0) + " / " + ((x.ac || {}).mi || 0), [L("Ret (Majör/Minör)", "Reject (Major/Minor)", "رفض (رئيسي/ثانوي)")]: (((x.ac || {}).ma || 0) + 1) + " / " + (((x.ac || {}).mi || 0) + 1), [L("Majör hata oranı %", "Major defect rate %", "نسبة العيوب الرئيسية %")]: _qcRate(f.ma, x.n), [L("Minör hata oranı %", "Minor defect rate %", "نسبة العيوب الثانوية %")]: _qcRate(f.mi, x.n), [L("Karar", "Decision", "القرار")]: x.fail ? L("RET", "REJECT", "مرفوض") : L("KABUL", "ACCEPT", "مقبول"), [L("Not", "Note", "ملاحظة")]: x.note || "" }; });
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows.length ? rows : [ {} ]), tab === "fab" ? L("Kumaş Kontrol", "Fabric Inspection", "فحص القماش") : L("AQL Muayene", "AQL Inspection", "فحص AQL"));
    if (tab !== "fab") { const pr = []; list.filter(x => x.type === "proc").forEach(x => (x.rows || []).forEach(r => { const o = { [L("Tarih", "Date", "التاريخ")]: x.date, [L("Hat / Band", "Line / Band", "الخط / البند")]: x.line || "", [L("Model", "Style", "الموديل")]: x.style || "", [L("Operasyon", "Process", "العملية")]: r.op || "", [L("Operatör", "Operator", "العامل")]: r.oper || "" }; (x.slots || QC_PROC_SLOTS).forEach((sl, i) => { const c = (r.c || [])[i] || []; o[sl + " " + L("Kontrol", "Checked", "مفحوص")] = c[0] == null ? "" : c[0]; o[sl + " " + L("Hatalı", "Defective", "معيب")] = c[1] == null ? "" : c[1]; }); const sm = _qcProcRowSum(r.c); o[L("Toplam kontrol", "Total checked", "إجمالي المفحوص")] = sm.i; o[L("Toplam hata", "Total faults", "إجمالي العيوب")] = sm.d; o[L("Hatalı oranı %", "Defective rate %", "نسبة المعيب %")] = Math.round(sm.rate * 10) / 10; pr.push(o); })); if (pr.length) XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(pr), L("Band İçi Detay", "In-line Detail", "تفاصيل الخط")); }
    XLSX.writeFile(wb, "NSCS_" + (tab === "fab" ? "Kumas_Kontrol_" : "AQL_Muayene_") + (dept ? _qcFile(dept) + "_" : "") + ym + ".xlsx");
  } catch (e) { console.error("[Kalite Kontrol Excel]", e); alert(t3("Excel oluşturulurken bir hata oluştu: ", "An error occurred while generating the Excel file: ", "حصل خطأ أثناء إنشاء Excel: ") + e.message); }
}
const _qcRepBtns = (tab, dept, ym) => !_qcIsAdmin() ? "" : QG[tab] ? `<button type="button" class="ug-btn" onclick="qgXlsx('${tab}', '${dept || ""}', '${ym}')">📊 Excel</button><button type="button" class="ug-btn pri" onclick="qgPdfMonth('${tab}', '${dept || ""}', '${ym}')">📄 PDF</button>` : `<button type="button" class="ug-btn" onclick="qcXlsxMonth('${tab}', '${dept || ""}', '${ym}')">📊 Excel</button><button type="button" class="ug-btn pri" onclick="qcPdfMonth('${tab}', '${dept || ""}', '${ym}')">📄 PDF</button>`;

// ═══ TÜM AYLARDA ARAMA (28.11.2026) — geriye dönük erişim ═══
// Son 36 ayın belgeleri bir kez okunur (get); metin, tarih aralığı, sonuç ve tür süzgeçleriyle aranır. Sonuçlar PDF/Excel olarak indirilebilir (yalnız yönetici).
// Search across the last 36 months: text, date range, result and type filters. Results can be exported (admin only).
const QC_SEARCH_MONTHS = 36;
const _qcAllLoaded = { aql: false, fab: false }, _qcAllLoading = { aql: false, fab: false };
const _qcLow = t => String(t || "").toLocaleLowerCase(currentLang === "tr" ? "tr-TR" : undefined);
const _qcSearchBtn = () => `<button type="button" class="ug-btn" onclick="qcSearchToggle(true)">🔎 ${t3("Tüm aylarda ara", "Search all months", "ابحث في كل الشهور")}</button>`;
async function _qcLoadAll(tab) {
  if (_qcAllLoaded[tab] || _qcAllLoading[tab]) return;
  _qcAllLoading[tab] = true;
  const isFab = tab === "fab", store = isFab ? _qfByMonth : _qcByMonth, ready = isFab ? _qfReady : _qcReady, docOf = isFab ? _qfDocId : _qcDocId;
  try {
    if (FIREBASE_ENABLED && fbDb) {
      const yms = []; let ym = _qcYm(_qcToday());
      for (let i = 0; i < QC_SEARCH_MONTHS; i++) { yms.push(ym); ym = _qcShiftYm(ym, -1); }
      await Promise.all(yms.map(async m => {
        if (ready[m]) return;
        try {
          const snap = await fbDb.collection("ems_csr").doc(docOf(m)).get();
          const arr = snap.exists && Array.isArray(snap.data().items) ? snap.data().items : [];
          store[m] = arr; _snapshotBaseline(docOf(m), arr); ready[m] = true;
        } catch (e) { console.warn("[Kalite Kontrol arama] " + docOf(m), e); }
      }));
    }
    _qcAllLoaded[tab] = true;
  } finally { _qcAllLoading[tab] = false; }
  try { if (_qcIsOpen() && _qcUI.s.on && _qcUI.tab === tab) _qcRender(true); } catch (e) {}
}
function _qcSearchList(tab) {
  const s = _qcUI.s, isFab = tab === "fab", store = isFab ? _qfByMonth : _qcByMonth, q = _qcLow(s.q.trim());
  const hay = x => _qcLow([ x.style, x.fabric, x.po, x.customer, x.source, x.supplier, x.note, x.byName, _qcDeptName(x.dept), (x.defs || []).map(d => d.name).join(" "), (x.rolls || []).map(r => r.no).join(" ") ].join(" "));
  return Object.keys(store).reduce((a, k) => a.concat(store[k] || []), []).filter(_qcInDept)
    .filter(x => (!s.from || x.date >= s.from) && (!s.to || x.date <= s.to) && (!s.res || (s.res === "fail") === !!x.fail) && (isFab || !s.type || x.type === s.type) && (!q || hay(x).indexOf(q) >= 0))
    .sort((a, b) => String(b.date).localeCompare(String(a.date)) || String(b.at || "").localeCompare(String(a.at || "")));
}
function _qfCardHtml(it) {
  return `<div class="qc-card ${it.fail ? "fail" : ""}" onclick="openQfForm('${it.id}')">
    <div class="qc-main"><h4>${escHtml(it.fabric || "—")}${it.po ? ` <span style="font-weight:600; color:#64748B;">· ${escHtml(it.po)}</span>` : ""}</h4>
      <small>📅 ${_qcDateLbl(it.date)}${it.dept ? " · 🏷️ " + escHtml(_qcDeptName(it.dept)) : ""}${it.supplier ? " · 🏭 " + escHtml(it.supplier) : ""} · 🧶 ${(it.rolls || []).length} ${t3("top", "rolls", "رول")}</small>
      <div style="margin-top:5px;"><span class="qc-badge ${it.fail ? "fail" : "pass"}">${it.fail ? "❌ " + t3("RET", "REJECT", "مرفوض") : "✅ " + t3("KABUL", "ACCEPT", "مقبول")}</span></div></div>
    <div class="qc-nums">${t3("Toplam boy", "Total length", "إجمالي الطول")}<b>${_qfFmt(it.len || 0)} m</b></div>
    <div class="qc-nums">${t3("Puan (100 yd²)", "Points (100 yd²)", "النقاط (100 يارد²)")}<b>${_qfFmt(it.pts100 || 0)}</b></div></div>`;
}
function _qcSearchResHtml(tab) {
  const isFab = tab === "fab", list = _qcSearchList(tab);
  _qcUI.s.last = list;
  const pass = list.filter(x => !x.fail).length, fail = list.length - pass;
  const kpi = (n, lab, c) => `<div class="qc-kpi" style="--c:${c}"><b>${n}</b><span>${lab}</span></div>`;
  let h = `<div class="qc-kpis">${kpi(list.length, t3("Bulunan kayıt", "Records found", "السجلات الموجودة"), "#1A3660")}${kpi(pass, t3("Kabul", "Accepted", "مقبول"), "#16A34A")}${kpi(fail, t3("Ret", "Rejected", "مرفوض"), "#DC2626")}${kpi("%" + (list.length ? Math.round(pass * 100 / list.length) : 0), t3("Kabul oranı", "Acceptance rate", "نسبة القبول"), "#FF8000")}</div>`;
  if (_qcIsAdmin() && list.length) h += `<div class="qc-hero" style="margin-top:-4px;">${_qcRepBtns(tab, _qcUI.dept, "arama")}</div>`;
  if (!list.length) return h + `<div class="qc-empty">${t3("Aramaya uyan kayıt yok.", "No records match your search.", "مفيش سجلات مطابقة للبحث.")}</div>`;
  h += `<div class="qc-list">${list.slice(0, 200).map(it => isFab ? _qfCardHtml(it) : _qcCardHtml(it)).join("")}</div>`;
  if (list.length > 200) h += `<div class="ug-muted" style="margin-top:8px;">${t3("İlk 200 kayıt gösteriliyor; PDF ve Excel tüm sonuçları içerir.", "Showing the first 200 records; PDF and Excel include all results.", "بيتعرض أول 200 سجل؛ الـ PDF والـ Excel فيهم كل النتائج.")}</div>`;
  return h;
}
function _qcSearchHtml(tab) {
  const s = _qcUI.s, isFab = tab === "fab";
  let h = `<div class="qc-hero"><button type="button" class="ug-btn" onclick="qcSearchToggle(false)">← ${t3("Aylık görünüm", "Monthly view", "العرض الشهري")}</button><b style="font-size:16px;">🔎 ${t3("Tüm Aylarda Ara", "Search All Months", "بحث في كل الشهور")}</b></div>`;
  if (!_qcAllLoaded[tab]) { _qcLoadAll(tab); return h + `<div class="qc-empty">⏳ ${t3("Geçmiş kayıtlar yükleniyor…", "Loading past records…", "بيتحمل السجلات القديمة…")}</div>`; }
  h += `<div class="qc-sfilt">
    <label class="full">${t3("Ara (model, sipariş, müşteri, tedarikçi, hata, not)", "Search (style, order, customer, supplier, defect, note)", "بحث (موديل، أوردر، عميل، مورد، عيب، ملاحظة)")}<input id="qs-q" class="ug-in" value="${escHtml(s.q)}" oninput="qcSearchSet()" autocomplete="off"></label>
    <label>${t3("Başlangıç", "From", "من")}<input id="qs-from" type="date" class="ug-in" value="${s.from}" onchange="qcSearchSet()"></label>
    <label>${t3("Bitiş", "To", "إلى")}<input id="qs-to" type="date" class="ug-in" value="${s.to}" onchange="qcSearchSet()"></label>
    <label>${t3("Sonuç", "Result", "النتيجة")}<select id="qs-res" class="ug-in" onchange="qcSearchSet()"><option value="">${t3("Tümü", "All", "الكل")}</option><option value="pass" ${s.res === "pass" ? "selected" : ""}>${t3("Kabul", "Accept", "مقبول")}</option><option value="fail" ${s.res === "fail" ? "selected" : ""}>${t3("Ret", "Reject", "مرفوض")}</option></select></label>
    ${isFab ? "" : `<label>${t3("Tür", "Type", "النوع")}<select id="qs-type" class="ug-in" onchange="qcSearchSet()"><option value="">${t3("Tümü", "All", "الكل")}</option>${QC_TYPES.map(x => `<option value="${x.k}" ${s.type === x.k ? "selected" : ""}>${escHtml(_qcL(x))}</option>`).join("")}</select></label>`}
    </div><div class="ug-muted" style="margin-bottom:10px;">${t3("Son " + QC_SEARCH_MONTHS + " ay taranır.", "The last " + QC_SEARCH_MONTHS + " months are searched.", "بيتم البحث في آخر " + QC_SEARCH_MONTHS + " شهر.")}</div>
    <div id="qc-sres">${_qcSearchResHtml(tab)}</div>`;
  return h;
}
function qcSearchSet() {
  const s = _qcUI.s, v = id => { const e = document.getElementById(id); return e ? e.value : ""; };
  s.q = v("qs-q"); s.from = v("qs-from"); s.to = v("qs-to"); s.res = v("qs-res"); s.type = v("qs-type");
  const box = document.getElementById("qc-sres"); if (box) box.innerHTML = QG[_qcUI.tab] ? _qgSearchResHtml(_qcUI.tab) : _qcSearchResHtml(_qcUI.tab);
}
function qcSearchToggle(on) { _qcUI.s.on = !!on; _qcRender(); const b = document.getElementById("qc-body"); if (b) b.scrollTop = 0; }

// ═══ YEDEKLEME (28.11.2026) — Kalite Kontrol verisi tam yedeğe girer ═══
// exportBackup: buluttaki tüm qc_aql_* ve qc_fab_* belgeleri `qualityControl` alanına yazılır. Geri yükleme (importBackup) mevcut kayıtları SİLMEZ; yalnız eksik kayıtları (id'ye göre) ekler.
// exportBackup writes every qc_aql_* and qc_fab_* cloud doc into `qualityControl`. Restore never deletes: it only adds records missing by id.
async function _qcBackupData() {
  const out = { aql: {}, fab: {} }; Object.keys(QG).forEach(k => { out[k] = {}; });
  if (FIREBASE_ENABLED && fbDb) {
    for (const p of [ [ "qc_aql_", "aql" ], [ "qc_fab_", "fab" ] ].concat(Object.keys(QG).map(k => [ "qc_" + k + "_", k ]))) {
      try {
        const snap = await fbDb.collection("ems_csr").where(firebase.firestore.FieldPath.documentId(), ">=", p[0]).where(firebase.firestore.FieldPath.documentId(), "<", p[0] + "").get();
        snap.forEach(d => { const a = d.data().items; if (Array.isArray(a) && a.length) out[p[1]][d.id.slice(p[0].length)] = a; });
      } catch (e) { console.error("[Yedekleme] Kalite Kontrol (" + p[1] + ") getirilemedi:", e); throw e; }
    }
  }
  [ [ "aql", _qcByMonth ], [ "fab", _qfByMonth ] ].concat(Object.keys(QG).map(k => [ k, _qgS(k) ])).forEach(p => Object.keys(p[1]).forEach(ym => { if (!out[p[0]][ym] && (p[1][ym] || []).length) out[p[0]][ym] = p[1][ym]; }));
  return out;
}
async function _qcRestoreBackup(src) {
  const q = src && src.qualityControl;
  if (!q || !(FIREBASE_ENABLED && fbDb)) return 0;
  let n = 0;
  for (const p of [ [ "aql", "qc_aql_" ], [ "fab", "qc_fab_" ] ].concat(Object.keys(QG).map(k => [ k, "qc_" + k + "_" ]))) {
    const months = q[p[0]] || {};
    for (const ym of Object.keys(months)) {
      const items = (months[ym] || []).filter(x => x && x.id);
      if (!items.length) continue;
      const docId = p[1] + ym;
      await _transactionalMergeSave(docId, cloud => {
        const cur = Array.isArray(cloud.items) ? cloud.items : [], have = new Set(cur.map(x => x.id)), add = items.filter(x => !have.has(x.id));
        return { items: cur.concat(add), ..._saveMeta() };
      });
      n += items.length;
    }
  }
  return n;
}

// ═══ ORTAK KAYIT ÇATISI (28.11.2026) — Şikâyet/8D, DHU, FMEA, Laboratuvar, Tedarikçi puan kartı ═══
// Her kayıt türü bir "tanımlayıcı"dır (QG[anahtar]); çatı şunları ortak yapar: aylık bulut belgesi `qc_<anahtar>_YYYY_MM` (alan items), yenile/ara, form + kaydet + sil,
// kart listesi + özet kartları, tüm aylarda arama, PDF (tek kayıt ve aylık) + Excel (yalnız yönetici), tam yedek, bölüm panosu kutucuğu.
// Tanımlayıcı alanları: ic, tab[tr,en,ar], newTitle(), title(it), name(it), file, rep{tr,en,ar}, sheet(), blank(dept), form(v), after(v), read(old)→alanlar|null,
//   kpis(list)→[[n,etiket,renk]×4], band(list)→PDF özet bandı, card(it), tile(list)→metin, cols[{h,v,s}], xrow(it), pdf(it), method(), states[[değer,etiket]], state(it), hay(it), extra(list).
// Each record kind is a descriptor (QG[key]); the framework shares storage, forms, search, reports (admin only), backup and the section-dashboard tile.
const QG = {};
const _qgBy = {}, _qgReady = {}, _qgWatching = {}, _qgAllLoaded = {};
const _qgS = k => _qgBy[k] || (_qgBy[k] = {});
const _qgR = k => _qgReady[k] || (_qgReady[k] = {});
const _qgW = k => _qgWatching[k] || (_qgWatching[k] = {});
const _qgDocId = (k, ym) => "qc_" + k + "_" + ym;
const _qgLs = k => "ems_qcg_" + k + "_v1";
const _qgAllOf = k => { const st = _qgS(k); return Object.keys(st).reduce((a, m) => a.concat(st[m] || []), []); };
const _qgFind = (k, id) => _qgAllOf(k).find(x => x.id === id);
const _qgDesc = (a, b) => String(b.date).localeCompare(String(a.date)) || String(b.at || "").localeCompare(String(a.at || ""));
const _qgIn = (lab, id, val, extra, cls) => `<label${cls ? ` class="${cls}"` : ""}>${lab}<input id="${id}" class="ug-in" value="${escHtml(val == null ? "" : val)}" ${extra || ""}></label>`;
const _qgTa = (lab, id, val, rows) => `<label class="full">${lab}<textarea id="${id}" class="ug-in" rows="${rows || 2}" style="width:100%; box-sizing:border-box;">${escHtml(val || "")}</textarea></label>`;
const _qgSel = (lab, id, opts, cur, extra) => `<label>${lab}<select id="${id}" class="ug-in" ${extra || ""}>${opts.map(o => `<option value="${escHtml(o[0])}" ${String(o[0]) === String(cur) ? "selected" : ""}>${escHtml(o[1])}</option>`).join("")}</select></label>`;
const _qgBadge = (txt, c) => `<span class="qc-badge" style="background:${c}22; color:${c};">${txt}</span>`;
const _qgNum = v => { const n = Number(String(v).replace(",", ".")); return isFinite(n) ? n : 0; };
function _qgCard(k, it, o) {
  return `<div class="qc-card" style="--c:${o.c || "#16A34A"}" onclick="qgOpenForm('${k}', '${it.id}')"><div class="qc-main"><h4>${o.title}</h4><small>${o.small}</small><div style="margin-top:5px; display:flex; gap:6px; flex-wrap:wrap; align-items:center;">${o.badges || ""}</div></div>${(o.nums || []).map(n => `<div class="qc-nums">${n[0]}<b>${n[1]}</b></div>`).join("")}</div>`;
}
function _qgLoadLocal(k) {
  try { const o = JSON.parse(localStorage.getItem(_qgLs(k)) || "null"); if (o) Object.keys(o).forEach(ym => { if (!_qgR(k)[ym]) _qgS(k)[ym] = o[ym] || []; }); } catch (e) {}
}
function _qgWatch(k, ym) {
  if (_qgW(k)[ym]) return;
  if (!(FIREBASE_ENABLED && fbDb)) { _qgR(k)[ym] = true; return; }
  _qgW(k)[ym] = true;
  const docId = _qgDocId(k, ym);
  fbDb.collection("ems_csr").doc(docId).onSnapshot(snap => {
    const arr = snap.exists && Array.isArray(snap.data().items) ? snap.data().items : [];
    _qgS(k)[ym] = arr; _snapshotBaseline(docId, arr); _qgR(k)[ym] = true;
    try { _qcRefreshIfOpen(); } catch (e) {}
  }, err => { _qgW(k)[ym] = false; console.error("Firestore okuma hatası (" + docId + "):", err); });
}
function _qgWatchAll(ym) { Object.keys(QG).forEach(k => { _qgLoadLocal(k); _qgWatch(k, ym); }); }
function _qgSave(k, ym) {
  try { localStorage.setItem(_qgLs(k), JSON.stringify(_qgS(k))); } catch (e) {}
  if (!(FIREBASE_ENABLED && fbDb)) return Promise.resolve(true);
  if (!_qgR(k)[ym]) { showEmsToast(t3("⏳ Veriler buluttan yükleniyor; birkaç saniye sonra tekrar deneyin.", "⏳ Data is loading from the cloud; try again in a few seconds.", "⏳ البيانات بتتحمل من السحابة؛ جرب تاني بعد ثواني.")); return Promise.resolve(false); }
  if (!_canSaveNow()) return Promise.resolve(false);
  if (JSON.stringify(_qgS(k)[ym] || []).length > 900000) { alert(t3("Bu ayın belgesi dolmak üzere. Lütfen yöneticiye bildirin.", "This month's document is nearly full. Please tell the administrator.", "ملف الشهر ده قرب يمتلي. بلّغ المدير.")); return Promise.resolve(false); }
  const docId = _qgDocId(k, ym);
  return _transactionalMergeSave(docId, cloud => ({ items: _mergeArrayById(cloud.items, _qgS(k)[ym] || [], _cloudBaselines[docId]), ..._saveMeta() }));
}
function _qgList(k, dept, ym) {
  if (ym === "arama") return (_qcUI.s.last || []).slice();
  return (_qgS(k)[ym] || []).filter(x => !dept || x.dept === dept).slice().sort((a, b) => _qgDesc(b, a));
}
// ── Aylık görünüm ──
function _qgHtml(k) {
  if (_qcUI.s.on) return _qgSearchHtml(k);
  const d = QG[k], ym = _qcUI.ym, all = (_qgS(k)[ym] || []).filter(_qcInDept).slice().sort(_qgDesc);
  const kpi = x => `<div class="qc-kpi" style="--c:${x[2]}"><b>${x[0]}</b><span>${x[1]}</span></div>`;
  let h = _qcHelpHtml(k, all.length) + `<div class="qc-hero">${_qcCan() ? `<button type="button" class="qc-new" onclick="qgOpenForm('${k}')">＋ ${d.newTitle()}</button>` : ""}
    <div class="qc-mon"><button type="button" onclick="qcMonth(-1)" aria-label="‹">‹</button><b>${escHtml(_qcMonLbl(ym))}</b><button type="button" onclick="qcMonth(1)" aria-label="›">›</button></div>${_qcSearchBtn()}${_qcRepBtns(k, _qcUI.dept, ym)}</div>`;
  if (!_qcCan()) h += `<div class="ug-muted" style="margin-bottom:12px;">🔒 ${t3("Kayıt eklemek için yöneticiden \"Kalite Kontrol\" yetkisi isteyin. Kayıtları görebilirsiniz.", "Ask the administrator for the \"Quality Control\" permission to add records. You can view them.", "اطلب من المدير صلاحية \"مراقبة الجودة\" عشان تضيف سجلات. تقدر تشوفها.")}</div>`;
  h += `<div class="qc-kpis">${d.kpis(all).map(kpi).join("")}</div>`;
  if (!all.length) return h + `<div class="qc-empty">${t3("Bu ay için kayıt yok.", "No records for this month.", "مفيش سجلات للشهر ده.")}</div>`;
  return h + `<div class="qc-list">${all.map(d.card).join("")}</div>`;
}
// ── Form ──
function qgOpenForm(k, id, dept) {
  if (!_qcCan()) return;
  const d = QG[k], isNew = !id, v = isNew ? d.blank(dept || _qcUI.dept || "") : _qgFind(k, id);
  if (!v) return;
  _qcDlg("g", `<div class="ug-dlg-h"><h3>${d.ic} ${isNew ? d.newTitle() : escHtml(d.title(v))}</h3><button type="button" class="ug-x" onclick="_qcDlgClose()" aria-label="Kapat / Close">✕</button></div>
    <div class="ug-dlg-b">${_qcFormHint(k)}<div class="ug-form">${_qcDeptSelect("qg-dept", k, v.dept)}<label>${t3("Tarih", "Date", "التاريخ")}<input id="qg-date" type="date" class="ug-in" value="${v.date}"></label></div>${d.form(v)}
      ${v.by ? `<div class="ug-muted" style="margin-top:10px;">${t3("Kaydeden", "Recorded by", "سجّله")}: ${escHtml(v.byName || v.by)}</div>` : ""}</div>
    <div class="ug-dlg-f"><button type="button" class="ug-btn pri" onclick="qgSaveForm('${k}', '${id || ""}')">💾 ${t3("Kaydet", "Save", "حفظ")}</button>${!isNew && _qcIsAdmin() ? `<button type="button" class="ug-btn" onclick="qgPdfOne('${k}', '${id}')">📄 PDF</button>` : ""}${!isNew && currentUserRole === "admin" ? `<button type="button" class="ug-btn danger" onclick="qgDelete('${k}', '${id}')">🗑️ ${t3("Sil", "Delete", "حذف")}</button>` : ""}<button type="button" class="ug-btn" onclick="_qcDlgClose()">${t3("Vazgeç", "Cancel", "إلغاء")}</button></div>`);
  if (d.after) d.after(v);
}
function qgSaveForm(k, id) {
  if (_qcExampleBlock()) return;
  const d = QG[k], old = id ? _qgFind(k, id) : null, date = _qcV("qg-date") || _qcToday();
  const fields = d.read(old); if (!fields) return;
  const me = fbAuth && fbAuth.currentUser ? fbAuth.currentUser.email : currentUserEmail || "";
  const rec = Object.assign({}, old || { id: _qcId(), by: me, byName: currentUserName || "", at: new Date().toISOString() }, fields, { date: date, dept: _qcV("qg-dept"), lang: currentLang });
  if (old) rec.editedBy = me;
  const oldYm = old ? _qcYm(old.date) : null, ym = _qcYm(date);
  if (old && oldYm !== ym) { _qgS(k)[oldYm] = (_qgS(k)[oldYm] || []).filter(x => x.id !== old.id); _qgSave(k, oldYm); }
  _qgWatch(k, ym);
  const arr = _qgS(k)[ym] = (_qgS(k)[ym] || []).filter(x => x.id !== rec.id); arr.push(rec);
  _qgSave(k, ym).then(ok => { if (ok) showEmsToast("✅ " + t3("Kayıt kaydedildi.", "Record saved.", "تم حفظ السجل.")); });
  _qcUI.ym = ym; _qcDlgClose();
}
function qgDelete(k, id) {
  if (currentUserRole !== "admin") return;
  const d = QG[k], v = _qgFind(k, id); if (!v) return;
  if (!confirm(t3("Bu kayıt silinsin mi?\n", "Delete this record?\n", "تحذف السجل ده؟\n") + d.name(v))) return;
  const ym = _qcYm(v.date); _qgS(k)[ym] = (_qgS(k)[ym] || []).filter(x => x.id !== id);
  _qgSave(k, ym); _qcDlgClose();
}
// ── Tüm aylarda arama ──
async function _qgLoadAll(k) {
  if (_qgAllLoaded[k] === true || _qgAllLoaded[k] === "loading") return;
  _qgAllLoaded[k] = "loading";
  try {
    if (FIREBASE_ENABLED && fbDb) {
      const yms = []; let ym = _qcYm(_qcToday());
      for (let i = 0; i < QC_SEARCH_MONTHS; i++) { yms.push(ym); ym = _qcShiftYm(ym, -1); }
      await Promise.all(yms.map(async m => {
        if (_qgR(k)[m]) return;
        try {
          const snap = await fbDb.collection("ems_csr").doc(_qgDocId(k, m)).get();
          const arr = snap.exists && Array.isArray(snap.data().items) ? snap.data().items : [];
          _qgS(k)[m] = arr; _snapshotBaseline(_qgDocId(k, m), arr); _qgR(k)[m] = true;
        } catch (e) { console.warn("[Kalite Kontrol arama] " + _qgDocId(k, m), e); }
      }));
    }
    _qgAllLoaded[k] = true;
  } catch (e) { _qgAllLoaded[k] = false; }
  try { if (_qcIsOpen() && _qcUI.s.on && _qcUI.tab === k) _qcRender(true); } catch (e) {}
}
function _qgSearchList(k) {
  const d = QG[k], s = _qcUI.s, q = _qcLow(s.q.trim());
  return _qgAllOf(k).filter(_qcInDept).filter(x => (!s.from || x.date >= s.from) && (!s.to || x.date <= s.to) && (!s.res || d.state(x) === s.res) && (!q || _qcLow(d.hay(x) + " " + _qcDeptName(x.dept) + " " + (x.byName || "")).indexOf(q) >= 0)).sort(_qgDesc);
}
function _qgSearchResHtml(k) {
  const d = QG[k], list = _qgSearchList(k);
  _qcUI.s.last = list.slice().reverse();
  const kpi = x => `<div class="qc-kpi" style="--c:${x[2]}"><b>${x[0]}</b><span>${x[1]}</span></div>`;
  let h = `<div class="qc-kpis">${d.kpis(list).map(kpi).join("")}</div>`;
  if (_qcIsAdmin() && list.length) h += `<div class="qc-hero" style="margin-top:-4px;">${_qcRepBtns(k, _qcUI.dept, "arama")}</div>`;
  if (!list.length) return h + `<div class="qc-empty">${t3("Aramaya uyan kayıt yok.", "No records match your search.", "مفيش سجلات مطابقة للبحث.")}</div>`;
  h += `<div class="qc-list">${list.slice(0, 200).map(d.card).join("")}</div>`;
  if (list.length > 200) h += `<div class="ug-muted" style="margin-top:8px;">${t3("İlk 200 kayıt gösteriliyor; PDF ve Excel tüm sonuçları içerir.", "Showing the first 200 records; PDF and Excel include all results.", "بيتعرض أول 200 سجل؛ الـ PDF والـ Excel فيهم كل النتائج.")}</div>`;
  return h;
}
function _qgSearchHtml(k) {
  const d = QG[k], s = _qcUI.s;
  let h = `<div class="qc-hero"><button type="button" class="ug-btn" onclick="qcSearchToggle(false)">← ${t3("Aylık görünüm", "Monthly view", "العرض الشهري")}</button><b style="font-size:16px;">🔎 ${t3("Tüm Aylarda Ara", "Search All Months", "بحث في كل الشهور")}</b></div>`;
  if (_qgAllLoaded[k] !== true) { _qgLoadAll(k); return h + `<div class="qc-empty">⏳ ${t3("Geçmiş kayıtlar yükleniyor…", "Loading past records…", "بيتحمل السجلات القديمة…")}</div>`; }
  h += `<div class="qc-sfilt">
    <label class="full">${t3("Ara", "Search", "بحث")}<input id="qs-q" class="ug-in" value="${escHtml(s.q)}" oninput="qcSearchSet()" autocomplete="off"></label>
    <label>${t3("Başlangıç", "From", "من")}<input id="qs-from" type="date" class="ug-in" value="${s.from}" onchange="qcSearchSet()"></label>
    <label>${t3("Bitiş", "To", "إلى")}<input id="qs-to" type="date" class="ug-in" value="${s.to}" onchange="qcSearchSet()"></label>
    <label>${t3("Durum", "Status", "الحالة")}<select id="qs-res" class="ug-in" onchange="qcSearchSet()"><option value="">${t3("Tümü", "All", "الكل")}</option>${d.states.map(x => `<option value="${x[0]}" ${s.res === x[0] ? "selected" : ""}>${escHtml(x[1]())}</option>`).join("")}</select></label>
    </div><div class="ug-muted" style="margin-bottom:10px;">${t3("Son " + QC_SEARCH_MONTHS + " ay taranır.", "The last " + QC_SEARCH_MONTHS + " months are searched.", "بيتم البحث في آخر " + QC_SEARCH_MONTHS + " شهر.")}</div><div id="qc-sres">${_qgSearchResHtml(k)}</div>`;
  return h;
}
// ── Raporlar (PDF ve Excel; yalnız yönetici) ──
function _qgMonthReportHtml(k, dept, ym) {
  const d = QG[k], list = _qgList(k, dept, ym), esc = escHtml;
  const sub = "📅 " + _qcMonLbl(ym) + (dept ? " · " + esc(_qcDeptName(dept)) : "");
  const fx = d.cols.every(c => c.w);
  const table = list.length ? `<table style="width:100%; border-collapse:collapse; margin:10px 0;${fx ? " table-layout:fixed;" : ""}">${fx ? `<colgroup>${d.cols.map(c => `<col style="width:${c.w}%">`).join("")}</colgroup>` : ""}<thead><tr>${d.cols.map(c => `<th style="${_qcTH}">${c.h()}</th>`).join("")}</tr></thead><tbody>${list.map(it => `<tr>${d.cols.map(c => `<td style="${_qcTD}${c.s || ""}">${c.v(it)}</td>`).join("")}</tr>`).join("")}</tbody></table>`
    : `<div style="padding:30px; text-align:center; color:#64748B; font-weight:800;">${t3("Bu dönem için kayıt yok.", "No records for this period.", "مفيش سجلات للفترة دي.")}</div>`;
  return `${_pdfHeadHtml({ logo: EMS_REPORT_LOGO, size: "sm", title: _reportTitle(d.rep.tr, d.rep.en, d.rep.ar, _qcMonLbl(ym)), sub: sub, icon: d.ic })}${_pdfKpiBandHtml(d.band(list), { narrow: true })}${table}${d.extra ? d.extra(list) : ""}<div style="margin-top:10px; font-size:10.5px; color:#64748B; line-height:1.5;">${d.method()}</div>${_qcFoot()}`;
}
function qgPdfOne(k, id) { if (!_qcIsAdmin()) return; const d = QG[k], it = _qgFind(k, id); if (it) _qcSavePdf(() => d.pdf(it), "NSCS_" + d.file + "_" + _qcFile(d.name(it)) + "_" + it.date + ".pdf"); }
function qgPdfMonth(k, dept, ym) { if (!_qcIsAdmin()) return; ym = ym || _qcUI.ym; _qcSavePdf(() => _qgMonthReportHtml(k, dept, ym), "NSCS_" + QG[k].file + "_" + (dept ? _qcFile(dept) + "_" : "") + ym + ".pdf"); }
async function qgXlsx(k, dept, ym) {
  if (!_qcIsAdmin()) return;
  try {
    ym = ym || _qcUI.ym;
    await _ensureLibs();
    if (typeof XLSX === "undefined") { alert(t3("Excel bileşeni yüklenemedi.", "Excel component failed to load.", "معرفناش نحمّل مكوّن Excel.")); return; }
    const d = QG[k], rows = _qgList(k, dept, ym).map(d.xrow), wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows.length ? rows : [ {} ]), d.sheet());
    XLSX.writeFile(wb, "NSCS_" + d.file + "_" + (dept ? _qcFile(dept) + "_" : "") + ym + ".xlsx");
  } catch (e) { console.error("[Kalite Kontrol Excel]", e); alert(t3("Excel oluşturulurken bir hata oluştu: ", "An error occurred while generating the Excel file: ", "حصل خطأ أثناء إنشاء Excel: ") + e.message); }
}
// ── Bölüm panosu kutucukları ──
const _qcTabMeta = tab => QC_TABS.find(x => x.k === tab);
function _qcTileInfo(tab, gk) {
  const ym = _qcYm(_qcToday());
  if (tab === "aql" || tab === "fab") {
    const all = ((tab === "fab" ? _qfByMonth : _qcByMonth)[ym] || []).filter(x => x.dept === gk), pass = all.filter(x => !x.fail).length;
    return { n: all.length, sub: "✅ " + pass + " · ❌ " + (all.length - pass) };
  }
  const all = (_qgS(tab)[ym] || []).filter(x => x.dept === gk);
  return { n: all.length, sub: QG[tab].tile(all) };
}
const _qcTileForm = (tab, gk) => tab === "aql" ? `openQcForm('', '${gk}')` : tab === "fab" ? `openQfForm('', '${gk}')` : `qgOpenForm('${tab}', '', '${gk}')`;
function _qcSectionInner(gk) {
  if (!currentUserIsNamedAccount) return `<div class="pgx-empty">🔒 ${t3("Kalite kayıtlarını görmek için giriş yapmanız gerekiyor.", "Sign in to see quality records.", "سجل دخول عشان تشوف سجلات الجودة.")}</div>`;
  const ym = _qcYm(_qcToday());
  return `<div class="qc-sec"><div class="ug-muted" style="margin-bottom:8px;">${t3("Bu ay", "This month", "الشهر ده")} · ${escHtml(_qcMonLbl(ym))}</div><div class="qc-tiles">${(QC_DEPT_TABS[gk] || []).map(tab => {
    const m = _qcTabMeta(tab); if (!m) return "";
    const inf = _qcTileInfo(tab, gk);
    return `<div class="qc-tile"><div class="qc-tile-h"><i>${m.ic}</i><b>${escHtml(_qcL(m))}</b></div><div class="qc-tile-d">${escHtml(_qcHelpShort(tab))}</div><div class="qc-tile-n">${inf.n}</div><small>${inf.sub}</small>
      <div class="qc-tile-a">${_qcCan() ? `<button type="button" class="ug-btn pri" onclick="${_qcTileForm(tab, gk)}">＋ ${t3("Yeni", "New", "جديد")}</button>` : ""}<button type="button" class="ug-btn" onclick="closeProdGroup(); openQc('${tab}', '${gk}')">📋 ${t3("Aç", "Open", "فتح")}</button></div></div>`;
  }).join("")}</div></div>`;
}
function _qcSectionHtml(gk, panel) {
  const tabs = QC_DEPT_TABS[gk]; if (!tabs || !tabs.length) return "";
  if (currentUserIsNamedAccount) { const ym = _qcYm(_qcToday()); _qcLoadLocal(); _qfLoadLocal(); _qcWatch(ym); _qfWatch(ym); tabs.forEach(t => { if (QG[t]) { _qgLoadLocal(t); _qgWatch(t, ym); } }); }
  return panel("🔬", t3("Kalite Kontrol", "Quality Control", "مراقبة الجودة"), `<button type="button" class="ug-btn" onclick="qcGuide('${gk}')">📖 ${t3("Rehber", "Guide", "الدليل")}</button>`, `<div id="qc-sec-${gk}">${_qcSectionInner(gk)}</div>`, 150);
}
function _qgRegister(k, d, depts) {
  QG[k] = d;
  QC_TABS.push({ k: k, ic: d.ic, tr: d.tab[0], en: d.tab[1], ar: d.tab[2], render: () => _qgHtml(k) });
  (depts || []).forEach(g => { (QC_DEPT_TABS[g] = QC_DEPT_TABS[g] || []).push(k); });
}
// Ortak PDF yardımcıları (modüller kullanır)
const _qgParetoHtml = list => {
  const defN = {}; let all = 0;
  list.forEach(x => (x.defs || []).forEach(d => { const nm = (d.name || "—").trim() || "—"; defN[nm] = (defN[nm] || 0) + d.qty; all += d.qty; }));
  const top = Object.keys(defN).sort((a, b) => defN[b] - defN[a]).slice(0, 8); let cum = 0;
  if (!top.length) return "";
  return `<div style="font-size:13px; font-weight:900; color:#1E293B; margin:14px 0 6px;">🔍 ${t3("En Sık Hatalar (Pareto)", "Most Frequent Defects (Pareto)", "أكثر العيوب تكراراً (باريتو)")}</div><table style="width:100%; border-collapse:collapse;"><thead><tr><th style="${_qcTH}">${t3("Hata", "Defect", "العيب")}</th><th style="${_qcTH}">${t3("Adet", "Qty", "العدد")}</th><th style="${_qcTH}">%</th><th style="${_qcTH}">${t3("Kümülatif %", "Cumulative %", "التراكمي %")}</th></tr></thead><tbody>${top.map(nm => { cum += defN[nm]; return `<tr><td style="${_qcTD}">${escHtml(nm)}</td><td style="${_qcTD} font-weight:800;">${defN[nm]}</td><td style="${_qcTD}">${Math.round(defN[nm] * 1000 / all) / 10}</td><td style="${_qcTD}">${Math.round(cum * 1000 / all) / 10}</td></tr>`; }).join("")}</tbody></table>`;
};
const _qgInfoTable = rows => `<table style="width:100%; border-collapse:collapse; margin:12px 0;">${rows.map(r => `<tr>${r.map(c => _qcCell(c[0], c[1])).join("")}</tr>`).join("")}</table>`;
const _qgTitle = (ic, txt) => `<div style="font-size:13px; font-weight:900; color:#1E293B; margin:12px 0 6px;">${ic} ${txt}</div>`;
const _qgBanner = (color, txt) => `<div style="margin:14px 0; padding:14px; border-radius:10px; text-align:center; font-size:20px; font-weight:900; color:#fff; background:${color};">${txt}</div>`;
const _qgHead = (d, it, titleTr, titleEn, titleAr, sub) => _pdfHeadHtml({ logo: EMS_REPORT_LOGO, size: "sm", title: _reportTitle(titleTr, titleEn, titleAr, _qcDateLbl(it.date)), sub: escHtml(sub || _qcDeptName(it.dept)), icon: d.ic });

// ═══ ŞİKÂYET VE 8D (28.11.2026) ═══ müşteri şikâyeti, iç uygunsuzluk ve denetim bulgusu için kayıt + 5 Neden + 8D düzeltici faaliyet.
// Hesap: gecikme (gün) = bugün − termin (kayıt kapanmadıysa); kapanış süresi (gün) = kapanış tarihi − şikâyet tarihi. Şiddet: kritik / majör / minör.
// Complaint, internal nonconformity and audit finding record with 5-Why and 8D corrective action. Overdue days = today − due date (while open); closure days = closed date − complaint date.
const CMP_ST = [
  { k: "open", c: "#DC2626", tr: "Açık", en: "Open", ar: "مفتوح" },
  { k: "prog", c: "#F59E0B", tr: "Devam Ediyor", en: "In Progress", ar: "جاري" },
  { k: "closed", c: "#16A34A", tr: "Kapandı", en: "Closed", ar: "مقفول" }
];
const CMP_SRC = [
  { k: "cust", tr: "Müşteri Şikâyeti", en: "Customer Complaint", ar: "شكوى عميل" },
  { k: "int", tr: "İç Uygunsuzluk", en: "Internal Nonconformity", ar: "عدم مطابقة داخلية" },
  { k: "aud", tr: "Denetim Bulgusu", en: "Audit Finding", ar: "ملاحظة تدقيق" }
];
const CMP_D8 = [
  [ "d1", "D1 · Ekip", "D1 · Team", "D1 · الفريق" ], [ "d2", "D2 · Problem Tanımı (ne, nerede, ne zaman, kaç adet)", "D2 · Problem Description (what, where, when, how many)", "D2 · وصف المشكلة (إيه، فين، إمتى، كام)" ],
  [ "d3", "D3 · Geçici (Kapsama) Önlem", "D3 · Interim (Containment) Action", "D3 · إجراء مؤقت (احتواء)" ], [ "d4", "D4 · Kök Neden (özet)", "D4 · Root Cause (summary)", "D4 · السبب الجذري (ملخص)" ],
  [ "d5", "D5 · Kalıcı Düzeltici Faaliyet", "D5 · Permanent Corrective Action", "D5 · إجراء تصحيحي دائم" ], [ "d6", "D6 · Uygulama ve Doğrulama", "D6 · Implementation and Verification", "D6 · التنفيذ والتحقق" ],
  [ "d7", "D7 · Tekrarını Önleme", "D7 · Prevent Recurrence", "D7 · منع التكرار" ], [ "d8", "D8 · Kapanış ve Ekibi Takdir", "D8 · Closure and Team Recognition", "D8 · الإقفال وتقدير الفريق" ]
];
const _cmpSt = k => CMP_ST.find(x => x.k === k) || CMP_ST[0];
const _cmpSev = k => QC_CLASSES.find(x => x.k === k) || QC_CLASSES[1];
const _cmpSrc = k => CMP_SRC.find(x => x.k === k) || CMP_SRC[0];
const _cmpDays = (a, b) => Math.round((new Date(b + "T00:00:00") - new Date(a + "T00:00:00")) / 86400000);
const _cmpLate = it => (it.status !== "closed" && it.due && it.due < _qcToday()) ? _cmpDays(it.due, _qcToday()) : 0;
const _cmpClose = it => (it.status === "closed" && it.closedAt && it.date) ? Math.max(0, _cmpDays(it.date, it.closedAt)) : null;
const _cmpAvg = l => { const c = l.map(_cmpClose).filter(x => x != null); return c.length ? Math.round(c.reduce((a, b) => a + b, 0) / c.length * 10) / 10 : null; };
_qgRegister("cmp", {
  ic: "📣", tab: [ "Şikâyet ve 8D", "Complaints and 8D", "الشكاوى و8D" ], file: "Sikayet_8D", rep: { tr: "Şikâyet ve 8D Raporu", en: "Complaint and 8D Report", ar: "تقرير الشكاوى و8D" },
  sheet: () => t3("Şikâyet ve 8D", "Complaints and 8D", "الشكاوى و8D"),
  newTitle: () => t3("Yeni Şikâyet / Uygunsuzluk", "New Complaint / Nonconformity", "شكوى / عدم مطابقة جديدة"),
  title: it => it.customer || it.style || t3("Şikâyet", "Complaint", "شكوى"), name: it => it.customer || it.style || "sikayet",
  blank: dept => ({ date: _qcToday(), dept: dept, src: "cust", sev: "ma", status: "open", why: [ "", "", "", "", "" ] }),
  form: v => `<div class="ug-form">
      ${_qgSel(t3("Kaynak", "Source", "المصدر"), "cm-src", CMP_SRC.map(x => [ x.k, _qcL(x) ]), v.src)}
      ${_qgSel(t3("Şiddet", "Severity", "الخطورة"), "cm-sev", QC_CLASSES.map(x => [ x.k, _qcL(x) ]), v.sev)}
      ${_qgIn(t3("Müşteri", "Customer", "العميل"), "cm-customer", v.customer, 'autocomplete="off"')}
      ${_qgIn(t3("Model / Ürün", "Style / Product", "الموديل / المنتج"), "cm-style", v.style, 'autocomplete="off"')}
      ${_qgIn(t3("Sipariş / PO No", "Order / PO No", "رقم الأوردر"), "cm-po", v.po, 'autocomplete="off"')}
      <label>${t3("Etkilenen adet", "Affected quantity", "الكمية المتأثرة")}<input id="cm-qty" type="number" min="0" step="1" inputmode="numeric" class="ug-in" value="${v.qty || ""}"></label>
      ${_qgTa(t3("Şikâyet / uygunsuzluk açıklaması *", "Complaint / nonconformity description *", "وصف الشكوى / عدم المطابقة *"), "cm-desc", v.desc, 3)}
      ${_qgSel(t3("Durum", "Status", "الحالة"), "cm-status", CMP_ST.map(x => [ x.k, _qcL(x) ]), v.status)}
      ${_qgIn(t3("Sorumlu", "Owner", "المسؤول"), "cm-owner", v.owner, 'autocomplete="off"')}
      <label>${t3("Termin", "Due date", "الموعد النهائي")}<input id="cm-due" type="date" class="ug-in" value="${v.due || ""}"></label>
      <label>${t3("Kapanış tarihi", "Closed date", "تاريخ الإقفال")}<input id="cm-closed" type="date" class="ug-in" value="${v.closedAt || ""}"></label>
    </div>
    <div class="ug-sec"><h4>❓ ${t3("5 Neden (kök neden analizi)", "5 Whys (root cause analysis)", "5 أسباب (تحليل السبب الجذري)")}</h4>
      ${[ 0, 1, 2, 3, 4 ].map(i => `<label class="cm-why"><span>${t3("Neden", "Why", "لماذا")} ${i + 1}</span><input id="cm-w${i + 1}" class="ug-in" value="${escHtml((v.why || [])[i] || "")}" autocomplete="off"></label>`).join("")}</div>
    <div class="ug-sec"><h4>🛠️ 8D</h4><div class="ug-form">${CMP_D8.map(r => _qgTa(_qcLang([ r[1], r[2], r[3] ]), "cm-" + r[0], v[r[0]], 2)).join("")}</div></div>`,
  read: old => {
    const desc = _qcV("cm-desc");
    if (!desc) { alert(t3("Şikâyet veya uygunsuzluk açıklaması zorunludur.", "The complaint or nonconformity description is required.", "وصف الشكوى أو عدم المطابقة مطلوب.")); return null; }
    const status = _qcV("cm-status") || "open", date = _qcV("qg-date") || _qcToday();
    let ca = _qcV("cm-closed"); if (status === "closed" && !ca) ca = _qcToday(); if (status !== "closed") ca = "";
    if (ca && ca < date) { alert(t3("Kapanış tarihi şikâyet tarihinden önce olamaz.", "The closed date cannot be before the complaint date.", "تاريخ الإقفال مينفعش يكون قبل تاريخ الشكوى.")); return null; }
    const o = { src: _qcV("cm-src"), sev: _qcV("cm-sev"), customer: _qcV("cm-customer"), style: _qcV("cm-style"), po: _qcV("cm-po"), qty: Math.max(0, Math.floor(_qgNum(_qcV("cm-qty")))), desc: desc, status: status, owner: _qcV("cm-owner"), due: _qcV("cm-due"), closedAt: ca, why: [ 1, 2, 3, 4, 5 ].map(i => _qcV("cm-w" + i)) };
    CMP_D8.forEach(r => { o[r[0]] = _qcV("cm-" + r[0]); });
    return o;
  },
  kpis: l => { const a = _cmpAvg(l); return [ [ l.length, t3("Kayıt", "Records", "السجلات"), "#1A3660" ], [ l.filter(x => x.status !== "closed").length, t3("Açık", "Open", "مفتوح"), "#DC2626" ], [ l.filter(x => _cmpLate(x) > 0).length, t3("Geciken", "Overdue", "متأخر"), "#EA580C" ], [ a == null ? "—" : _qfFmt(a), t3("Ort. kapanış (gün)", "Avg closure (days)", "متوسط الإقفال (يوم)"), "#16A34A" ] ]; },
  band: l => { const a = _cmpAvg(l); return [ { label: t3("Kayıt", "Records", "السجلات"), val: l.length }, { label: t3("Açık", "Open", "مفتوح"), val: l.filter(x => x.status !== "closed").length, color: "#DC2626" }, { label: t3("Geciken", "Overdue", "متأخر"), val: l.filter(x => _cmpLate(x) > 0).length, color: "#EA580C" }, { label: t3("Ort. Kapanış (gün)", "Avg Closure (days)", "متوسط الإقفال (يوم)"), val: a == null ? "—" : _qfFmt(a), color: "#16A34A" } ]; },
  card: it => { const st = _cmpSt(it.status), sv = _cmpSev(it.sev), late = _cmpLate(it);
    return _qgCard("cmp", it, { c: st.c, title: escHtml(it.customer || it.style || "—") + (it.po ? ` <span style="font-weight:600; color:#64748B;">· ${escHtml(it.po)}</span>` : ""),
      small: `📅 ${_qcDateLbl(it.date)}${it.dept ? " · 🏷️ " + escHtml(_qcDeptName(it.dept)) : ""}${it.customer && it.style ? " · " + escHtml(it.style) : ""}`,
      badges: _qgBadge(escHtml(_qcL(st)), st.c) + _qgBadge(escHtml(_qcL(sv)), sv.c) + _qgBadge(escHtml(_qcL(_cmpSrc(it.src))), "#475569") + (late ? _qgBadge("⏰ " + late + " " + t3("gün", "days", "يوم"), "#DC2626") : ""),
      nums: [ [ t3("Termin", "Due", "الموعد"), it.due ? _qcDateLbl(it.due) : "—" ], [ t3("Sorumlu", "Owner", "المسؤول"), escHtml(it.owner || "—") ] ] }); },
  tile: l => "🔴 " + l.filter(x => x.status !== "closed").length + " " + t3("açık", "open", "مفتوح") + " · ⏰ " + l.filter(x => _cmpLate(x) > 0).length,
  cols: [ { h: () => t3("Tarih", "Date", "التاريخ"), v: it => _qcDateLbl(it.date) }, { h: () => t3("Müşteri / Model", "Customer / Style", "العميل / الموديل"), v: it => escHtml(it.customer || "—") + (it.style ? " · " + escHtml(it.style) : ""), s: " font-weight:700;" },
    { h: () => t3("Bölüm", "Section", "القسم"), v: it => escHtml(_qcDeptName(it.dept) || "—") }, { h: () => t3("Şiddet", "Severity", "الخطورة"), v: it => escHtml(_qcL(_cmpSev(it.sev))) },
    { h: () => t3("Durum", "Status", "الحالة"), v: it => escHtml(_qcL(_cmpSt(it.status))), s: " font-weight:800;" }, { h: () => t3("Termin", "Due", "الموعد"), v: it => it.due ? _qcDateLbl(it.due) : "—" },
    { h: () => t3("Sorumlu", "Owner", "المسؤول"), v: it => escHtml(it.owner || "—") }, { h: () => t3("Gecikme (gün)", "Overdue (days)", "التأخير (يوم)"), v: it => _cmpLate(it) || "—", s: " font-weight:800;" } ],
  xrow: it => ({ [t3("Tarih", "Date", "التاريخ")]: it.date, [t3("Bölüm", "Section", "القسم")]: _qcDeptName(it.dept), [t3("Kaynak", "Source", "المصدر")]: _qcL(_cmpSrc(it.src)), [t3("Şiddet", "Severity", "الخطورة")]: _qcL(_cmpSev(it.sev)), [t3("Müşteri", "Customer", "العميل")]: it.customer || "", [t3("Model", "Style", "الموديل")]: it.style || "", [t3("Sipariş / PO", "Order / PO", "الأوردر")]: it.po || "", [t3("Etkilenen adet", "Affected qty", "الكمية المتأثرة")]: it.qty || 0, [t3("Açıklama", "Description", "الوصف")]: it.desc || "", [t3("Durum", "Status", "الحالة")]: _qcL(_cmpSt(it.status)), [t3("Sorumlu", "Owner", "المسؤول")]: it.owner || "", [t3("Termin", "Due", "الموعد")]: it.due || "", [t3("Kapanış tarihi", "Closed date", "تاريخ الإقفال")]: it.closedAt || "", [t3("Gecikme (gün)", "Overdue (days)", "التأخير (يوم)")]: _cmpLate(it), [t3("Kapanış süresi (gün)", "Closure (days)", "مدة الإقفال (يوم)")]: _cmpClose(it) == null ? "" : _cmpClose(it), [t3("Kök neden (D4)", "Root cause (D4)", "السبب الجذري (D4)")]: it.d4 || "", [t3("Kalıcı faaliyet (D5)", "Permanent action (D5)", "الإجراء الدائم (D5)")]: it.d5 || "" }),
  states: CMP_ST.map(x => [ x.k, () => _qcL(x) ]), state: it => it.status,
  hay: it => [ it.customer, it.style, it.po, it.desc, it.owner, it.d4, it.d5, (it.why || []).join(" ") ].join(" "),
  method: () => t3("Yöntem: 8D (sekiz disiplin) ve 5 Neden. Gecikme = bugün − termin (kayıt kapanmadıysa). Kapanış süresi = kapanış tarihi − şikâyet tarihi.", "Method: 8D (eight disciplines) and 5 Whys. Overdue = today − due date (while open). Closure time = closed date − complaint date.", "الطريقة: 8D (ثماني خطوات) و5 أسباب. التأخير = النهارده − الموعد (طالما مفتوح). مدة الإقفال = تاريخ الإقفال − تاريخ الشكوى."),
  pdf: it => {
    const st = _cmpSt(it.status), sv = _cmpSev(it.sev), late = _cmpLate(it), cl = _cmpClose(it), esc = escHtml, box = x => `<div style="border:1px solid #CBD5E1; border-radius:8px; padding:8px 12px; font-size:12.5px; line-height:1.5; white-space:pre-wrap; overflow-wrap:anywhere;">${esc(x || "—")}</div>`;
    const why = (it.why || []).map((w, i) => w ? `<div style="display:flex; gap:8px; align-items:center; margin:4px 0;"><span style="flex:none; width:24px; height:24px; border-radius:50%; background:#1A3660; color:#fff; font-size:12px; font-weight:900; display:flex; align-items:center; justify-content:center;">${i + 1}</span><div style="flex:1; border:1px solid #CBD5E1; border-radius:8px; padding:6px 10px; font-size:12px; overflow-wrap:anywhere;">${esc(w)}</div></div>` : "").join("");
    return `${_qgHead(QG.cmp, it, "8D Şikâyet ve Düzeltici Faaliyet Raporu", "8D Complaint and Corrective Action Report", "تقرير شكوى 8D والإجراء التصحيحي")}${_pdfKpiBandHtml([ { label: t3("Durum", "Status", "الحالة"), val: _qcL(st), color: st.c }, { label: t3("Şiddet", "Severity", "الخطورة"), val: _qcL(sv), color: sv.c }, { label: t3("Termin", "Due", "الموعد"), val: it.due ? _qcDateLbl(it.due) : "—", sub: late ? late + " " + t3("gün gecikti", "days overdue", "يوم تأخير") : "" }, { label: t3("Kapanış Süresi", "Closure Time", "مدة الإقفال"), val: cl == null ? "—" : cl + " " + t3("gün", "days", "يوم") } ], { narrow: true })}
      ${_qgInfoTable([ [ [ t3("Müşteri", "Customer", "العميل"), it.customer ], [ t3("Model / Ürün", "Style / Product", "الموديل / المنتج"), it.style ], [ t3("Sipariş / PO", "Order / PO", "الأوردر"), it.po ], [ t3("Etkilenen Adet", "Affected Qty", "الكمية المتأثرة"), it.qty || "" ] ],
        [ [ t3("Kaynak", "Source", "المصدر"), _qcL(_cmpSrc(it.src)) ], [ t3("Şikâyet Tarihi", "Complaint Date", "تاريخ الشكوى"), _qcDateLbl(it.date) ], [ t3("Bölüm", "Section", "القسم"), _qcDeptName(it.dept) ], [ t3("Sorumlu", "Owner", "المسؤول"), it.owner ] ] ])}
      ${_qgTitle("📋", t3("Şikâyet / Uygunsuzluk", "Complaint / Nonconformity", "الشكوى / عدم المطابقة"))}${box(it.desc)}
      ${why ? _qgTitle("❓", t3("5 Neden", "5 Whys", "5 أسباب")) + why : ""}
      ${_qgTitle("🛠️", "8D")}<table style="width:100%; border-collapse:collapse; table-layout:fixed;"><colgroup><col style="width:30%"><col style="width:70%"></colgroup><tbody>${CMP_D8.map(r => `<tr><td style="${_qcTD} font-weight:800; color:#1A3660; background:#F8FAFC; vertical-align:top;">${esc(_qcLang([ r[1], r[2], r[3] ]))}</td><td style="${_qcTD} white-space:pre-wrap;">${esc(it[r[0]] || "—")}</td></tr>`).join("")}</tbody></table>
      ${_qgBanner(st.c, st.k === "closed" ? "✅ " + t3("KAPANDI", "CLOSED", "مقفول") : st.k === "prog" ? "🟠 " + t3("DEVAM EDİYOR", "IN PROGRESS", "جاري") : "🔴 " + t3("AÇIK", "OPEN", "مفتوح"))}
      <div style="margin-top:10px; font-size:10.5px; color:#64748B; line-height:1.5;">${QG.cmp.method()}</div>${_qcFoot()}`;
  }
}, [ "konfeksiyon", "baski", "nakis", "orgu", "boya", "iplik" ]);
QG.cmp.cols.forEach((c, i) => { c.w = [ 10, 24, 11, 9, 12, 10, 14, 10 ][i]; });

// ═══ DHU / RFT (28.11.2026) ═══ günlük hat bazında hata oranı: DHU = toplam hata × 100 / incelenen parça; RFT % = (incelenen − hatalı parça) × 100 / incelenen.
// Hatalı parça = en az bir hata bulunan parça (hatalı parça ≤ toplam hata). Hedef üstü: DHU > hedef (varsayılan 3,0; kayıtta değiştirilebilir). Birden çok kaydın DHU'su toplamlardan hesaplanır (ağırlıklı), ortalamasından değil.
// Daily line-level defect rate: DHU = total defects × 100 / units inspected; RFT % = (inspected − defective units) × 100 / inspected. Multi-record DHU is weighted (from totals), not an average of rates.
const DHU_TARGET = 3;
const _dhuCalc = it => {
  const insp = it.inspected || 0, tot = it.total || 0, du = it.defUnits || 0;
  return { dhu: insp > 0 ? tot * 100 / insp : 0, rft: insp > 0 ? (insp - du) * 100 / insp : 0 };
};
const _dhuSum = l => {
  const insp = l.reduce((a, x) => a + (x.inspected || 0), 0), tot = l.reduce((a, x) => a + (x.total || 0), 0), du = l.reduce((a, x) => a + (x.defUnits || 0), 0);
  return { insp: insp, tot: tot, du: du, dhu: insp > 0 ? tot * 100 / insp : 0, rft: insp > 0 ? (insp - du) * 100 / insp : 0 };
};
const _dhuOk = it => !it.fail;
function _dhuRow(d) {
  d = d || { name: "", qty: 1 };
  return `<div class="dh-row"><input class="ug-in dh-n" list="dh-def-list" value="${escHtml(d.name || "")}" placeholder="${escHtml(t3("Hata adı", "Defect name", "اسم العيب"))}" autocomplete="off">
    <input class="ug-in dh-q" type="number" min="1" step="1" inputmode="numeric" value="${d.qty || 1}" oninput="dhuLive()">
    <button type="button" class="ug-btn" onclick="this.parentNode.remove(); dhuLive();" aria-label="${escHtml(t3("Sil", "Remove", "حذف"))}">✕</button></div>`;
}
function dhuAddDef() { const c = document.getElementById("dh-defs"); if (c) { c.insertAdjacentHTML("beforeend", _dhuRow()); dhuLive(); } }
function _dhuReadDefs() { return Array.from(document.querySelectorAll("#dh-defs .dh-row")).map(r => ({ name: r.querySelector(".dh-n").value.trim(), qty: Math.max(0, Math.floor(_qgNum(r.querySelector(".dh-q").value))) })).filter(d => d.qty > 0); }
function dhuLive() {
  const box = document.getElementById("dh-res"); if (!box) return null;
  const insp = Math.floor(_qgNum(_qcV("dh-insp"))), du = Math.floor(_qgNum(_qcV("dh-du"))), tgt = _qgNum(_qcV("dh-tgt")) || DHU_TARGET, defs = _dhuReadDefs(), tot = defs.reduce((a, d) => a + d.qty, 0);
  if (insp < 1) { box.innerHTML = `<div class="ug-muted">${t3("İncelenen parça sayısını girin; DHU ve RFT otomatik hesaplanır.", "Enter the units inspected; DHU and RFT are calculated automatically.", "اكتب عدد القطع المفحوصة؛ DHU و RFT بيتحسبوا لوحدهم.")}</div>`; return null; }
  const c = _dhuCalc({ inspected: insp, total: tot, defUnits: du }), fail = c.dhu > tgt;
  box.innerHTML = `<div class="qc-plan"><div><small>${t3("Toplam hata", "Total defects", "إجمالي العيوب")}</small><b>${tot}</b></div><div class="${fail ? "fail" : "pass"}"><small>DHU (${t3("hedef", "target", "الهدف")} ${_qfFmt(tgt)})</small><b>${_qfFmt(c.dhu)}</b></div><div><small>RFT %</small><b>${_qfFmt(c.rft)}</b></div></div>
    <div class="ug-muted" style="margin-bottom:6px;">DHU = ${tot} × 100 / ${insp} = ${_qfFmt(c.dhu)} · RFT = (${insp} − ${du}) × 100 / ${insp} = ${_qfFmt(c.rft)}</div>
    <div class="qc-verdict ${fail ? "fail" : "pass"}">${fail ? "❌ " + t3("HEDEF ÜSTÜ", "OVER TARGET", "فوق الهدف") : "✅ " + t3("HEDEFTE", "ON TARGET", "ضمن الهدف")}</div>`;
  return { insp: insp, du: du, tgt: tgt, defs: defs, tot: tot, c: c, fail: fail };
}
const _dhuBandItems = l => { const s = _dhuSum(l), tg = l.length ? _qgNum(l[0].target) || DHU_TARGET : DHU_TARGET; return [ { label: t3("İncelenen Parça", "Units Inspected", "القطع المفحوصة"), val: s.insp }, { label: t3("Toplam Hata", "Total Defects", "إجمالي العيوب"), val: s.tot }, { label: "DHU", val: _qfFmt(s.dhu), color: l.filter(_dhuOk).length === l.length ? "#16A34A" : "#DC2626", sub: t3("Hedef üstü", "Over target", "فوق الهدف") + ": " + l.filter(x => x.fail).length }, { label: "RFT %", val: _qfFmt(s.rft), color: "#16A34A" } ]; };
_qgRegister("dhu", {
  ic: "📉", tab: [ "DHU / RFT", "DHU / RFT", "DHU / RFT" ], file: "DHU_RFT", rep: { tr: "DHU ve RFT Raporu", en: "DHU and RFT Report", ar: "تقرير DHU و RFT" },
  sheet: () => "DHU RFT",
  newTitle: () => t3("Yeni DHU Kaydı", "New DHU Entry", "تسجيل DHU جديد"),
  title: it => it.style || it.line || "DHU", name: it => it.style || it.line || "dhu",
  blank: dept => ({ date: _qcToday(), dept: dept, target: DHU_TARGET, defs: [] }),
  form: v => `<div class="ug-form">
      ${_qgIn(t3("Hat / İstasyon", "Line / Station", "الخط / المحطة"), "dh-line", v.line, 'autocomplete="off"')}
      ${_qgIn(t3("Model / Ürün", "Style / Product", "الموديل / المنتج"), "dh-style", v.style, 'autocomplete="off"')}
      ${_qgIn(t3("Sipariş / PO No", "Order / PO No", "رقم الأوردر"), "dh-po", v.po, 'autocomplete="off"')}
      <label>${t3("İncelenen parça *", "Units inspected *", "القطع المفحوصة *")}<input id="dh-insp" type="number" min="1" step="1" inputmode="numeric" class="ug-in" value="${v.inspected || ""}" oninput="dhuLive()"></label>
      <label>${t3("Hatalı parça sayısı", "Defective units", "القطع المعيبة")}<input id="dh-du" type="number" min="0" step="1" inputmode="numeric" class="ug-in" value="${v.defUnits == null ? "" : v.defUnits}" oninput="dhuLive()"></label>
      <label>${t3("DHU hedefi", "DHU target", "هدف DHU")}<input id="dh-tgt" type="number" min="0.1" step="0.1" inputmode="decimal" class="ug-in" value="${v.target || DHU_TARGET}" oninput="dhuLive()"></label></div>
    <div class="ug-sec"><h4>🔍 ${t3("Bulunan Hatalar", "Defects Found", "العيوب الموجودة")}</h4>
      <datalist id="dh-def-list">${QC_DEFECTS.map(d => `<option value="${escHtml(_qcLang(d))}"></option>`).join("")}</datalist>
      <div id="dh-defs">${(v.defs || []).map(_dhuRow).join("")}</div><button type="button" class="ug-btn" onclick="dhuAddDef()">＋ ${t3("Hata ekle", "Add defect", "إضافة عيب")}</button></div>
    <div class="ug-sec"><h4>📊 ${t3("Sonuç", "Result", "النتيجة")}</h4><div id="dh-res"></div></div>
    <div class="ug-sec">${_qgTa(t3("Not", "Note", "ملاحظة"), "dh-note", v.note, 2)}</div>`,
  after: () => dhuLive(),
  read: old => {
    const r = dhuLive();
    if (!r) { alert(t3("İncelenen parça sayısı 1 veya daha büyük olmalı.", "Units inspected must be 1 or more.", "عدد القطع المفحوصة لازم يكون 1 أو أكتر.")); return null; }
    if (r.du > r.insp) { alert(t3("Hatalı parça sayısı incelenen parçadan fazla olamaz.", "Defective units cannot exceed units inspected.", "القطع المعيبة مينفعش تزيد عن المفحوصة.")); return null; }
    if (r.du > r.tot) { alert(t3("Hatalı parça sayısı toplam hatadan fazla olamaz (her hatalı parçada en az bir hata vardır).", "Defective units cannot exceed total defects (each defective unit has at least one defect).", "القطع المعيبة مينفعش تزيد عن إجمالي العيوب (كل قطعة معيبة فيها عيب على الأقل).")); return null; }
    return { line: _qcV("dh-line"), style: _qcV("dh-style"), po: _qcV("dh-po"), inspected: r.insp, defUnits: r.du, target: r.tgt, defs: r.defs, total: r.tot, dhu: Math.round(r.c.dhu * 100) / 100, rft: Math.round(r.c.rft * 100) / 100, fail: r.fail, note: _qcV("dh-note") };
  },
  kpis: l => { const s = _dhuSum(l); return [ [ l.length, t3("Kayıt", "Entries", "التسجيلات"), "#1A3660" ], [ l.length ? _qfFmt(s.dhu) : "—", t3("DHU (ağırlıklı)", "DHU (weighted)", "DHU (موزون)"), l.filter(x => x.fail).length ? "#DC2626" : "#16A34A" ], [ l.length ? _qfFmt(s.rft) : "—", "RFT %", "#16A34A" ], [ l.filter(x => x.fail).length, t3("Hedef üstü", "Over target", "فوق الهدف"), "#DC2626" ] ]; },
  band: _dhuBandItems,
  card: it => _qgCard("dhu", it, { c: it.fail ? "#DC2626" : "#16A34A", title: escHtml(it.style || it.line || "—") + (it.po ? ` <span style="font-weight:600; color:#64748B;">· ${escHtml(it.po)}</span>` : ""),
    small: `📅 ${_qcDateLbl(it.date)}${it.dept ? " · 🏷️ " + escHtml(_qcDeptName(it.dept)) : ""}${it.line ? " · 🧵 " + escHtml(it.line) : ""}`,
    badges: _qgBadge("DHU " + _qfFmt(it.dhu || 0), it.fail ? "#DC2626" : "#16A34A") + _qgBadge("RFT %" + _qfFmt(it.rft || 0), "#0EA5E9") + _qgBadge(it.fail ? "❌ " + t3("Hedef üstü", "Over target", "فوق الهدف") : "✅ " + t3("Hedefte", "On target", "ضمن الهدف"), it.fail ? "#DC2626" : "#16A34A"),
    nums: [ [ t3("İncelenen", "Inspected", "المفحوصة"), it.inspected || 0 ], [ t3("Toplam hata", "Defects", "العيوب"), it.total || 0 ] ] }),
  tile: l => { const s = _dhuSum(l); return l.length ? "DHU " + _qfFmt(s.dhu) + " · RFT %" + _qfFmt(s.rft) : "—"; },
  cols: [ { h: () => t3("Tarih", "Date", "التاريخ"), v: it => _qcDateLbl(it.date), s: " white-space:nowrap;" }, { h: () => t3("Hat", "Line", "الخط"), v: it => escHtml(it.line || "—") }, { h: () => t3("Model / Sipariş", "Style / Order", "الموديل / الأوردر"), v: it => escHtml(it.style || "—") + (it.po ? " · " + escHtml(it.po) : ""), s: " font-weight:700;" },
    { h: () => t3("İncelenen", "Inspected", "المفحوصة"), v: it => it.inspected }, { h: () => t3("Hatalı parça", "Def. units", "قطع معيبة"), v: it => it.defUnits || 0 }, { h: () => t3("Toplam hata", "Defects", "العيوب"), v: it => it.total || 0 },
    { h: () => "DHU", v: it => _qfFmt(it.dhu || 0), s: " font-weight:900;" }, { h: () => "RFT %", v: it => _qfFmt(it.rft || 0) }, { h: () => t3("Hedef", "Target", "الهدف"), v: it => _qfFmt(it.target || DHU_TARGET) },
    { h: () => t3("Durum", "Status", "الحالة"), v: it => it.fail ? "❌" : "✅", s: " font-weight:800; text-align:center;" } ],
  xrow: it => ({ [t3("Tarih", "Date", "التاريخ")]: it.date, [t3("Bölüm", "Section", "القسم")]: _qcDeptName(it.dept), [t3("Hat", "Line", "الخط")]: it.line || "", [t3("Model", "Style", "الموديل")]: it.style || "", [t3("Sipariş / PO", "Order / PO", "الأوردر")]: it.po || "", [t3("İncelenen parça", "Units inspected", "القطع المفحوصة")]: it.inspected || 0, [t3("Hatalı parça", "Defective units", "قطع معيبة")]: it.defUnits || 0, [t3("Toplam hata", "Total defects", "إجمالي العيوب")]: it.total || 0, DHU: it.dhu || 0, "RFT %": it.rft || 0, [t3("Hedef DHU", "Target DHU", "هدف DHU")]: it.target || DHU_TARGET, [t3("Durum", "Status", "الحالة")]: it.fail ? t3("Hedef üstü", "Over target", "فوق الهدف") : t3("Hedefte", "On target", "ضمن الهدف"), [t3("Not", "Note", "ملاحظة")]: it.note || "" }),
  states: [ [ "ok", () => t3("Hedefte", "On target", "ضمن الهدف") ], [ "over", () => t3("Hedef üstü", "Over target", "فوق الهدف") ] ], state: it => it.fail ? "over" : "ok",
  hay: it => [ it.line, it.style, it.po, it.note, (it.defs || []).map(d => d.name).join(" ") ].join(" "),
  extra: l => {
    const days = {}; l.forEach(x => { const d = days[x.date] || (days[x.date] = { i: 0, t: 0 }); d.i += x.inspected || 0; d.t += x.total || 0; });
    const keys = Object.keys(days).sort(), vals = keys.map(k => days[k].i > 0 ? days[k].t * 100 / days[k].i : 0), tg = l.length ? _qgNum(l[0].target) || DHU_TARGET : DHU_TARGET, mx = Math.max(tg * 1.5, ...vals, 1);
    const trend = keys.length ? `${_qgTitle("📈", t3("Günlük DHU Eğilimi", "Daily DHU Trend", "اتجاه DHU اليومي"))}${keys.map((k, i) => `<div style="display:flex; align-items:center; gap:8px; margin:3px 0; font-size:11px;"><span style="width:52px; color:#64748B; font-weight:700;">${_qcDateLbl(k).slice(0, 5)}</span><div style="flex:1; background:#F1F5F9; border-radius:4px; height:14px; position:relative;"><div style="width:${Math.min(100, vals[i] * 100 / mx)}%; height:100%; border-radius:4px; background:${vals[i] > tg ? "#DC2626" : "#16A34A"};"></div><div style="position:absolute; top:-2px; bottom:-2px; left:${Math.min(100, tg * 100 / mx)}%; border-inline-start:2px dashed #1A3660;"></div></div><b style="width:36px; text-align:end;">${_qfFmt(vals[i])}</b></div>`).join("")}<div style="font-size:10px; color:#64748B; margin-top:4px;">┆ ${t3("Kesikli çizgi = hedef", "Dashed line = target", "الخط المتقطع = الهدف")} (${_qfFmt(tg)})</div>` : "";
    return trend + _qgParetoHtml(l);
  },
  method: () => t3("Yöntem: DHU (100 parçadaki hata) = toplam hata × 100 / incelenen parça. RFT % = (incelenen − hatalı parça) × 100 / incelenen. Hatalı parça en az bir hata bulunan parçadır. Birden çok kaydın DHU'su toplamlardan (ağırlıklı) hesaplanır. Hedef üstü: DHU > hedef.", "Method: DHU (defects per hundred units) = total defects × 100 / units inspected. RFT % = (inspected − defective units) × 100 / inspected. A defective unit has at least one defect. DHU over several entries is weighted (from totals). Over target: DHU > target.", "الطريقة: DHU (العيوب لكل 100 قطعة) = إجمالي العيوب × 100 / القطع المفحوصة. RFT % = (المفحوصة − المعيبة) × 100 / المفحوصة. القطعة المعيبة فيها عيب على الأقل. DHU لعدة تسجيلات موزون (من الإجماليات). فوق الهدف: DHU > الهدف."),
  pdf: it => {
    const c = _dhuCalc(it), tg = it.target || DHU_TARGET, esc = escHtml;
    const rows = (it.defs || []).map(d => `<tr><td style="${_qcTD}">${esc(d.name || "—")}</td><td style="${_qcTD} font-weight:800;">${d.qty}</td><td style="${_qcTD}">${it.total ? Math.round(d.qty * 1000 / it.total) / 10 : 0}</td></tr>`).join("");
    return `${_qgHead(QG.dhu, it, "Günlük DHU ve RFT Raporu", "Daily DHU and RFT Report", "تقرير DHU و RFT اليومي", [ _qcDeptName(it.dept), it.line ].filter(Boolean).join(" · "))}${_pdfKpiBandHtml([ { label: t3("İncelenen Parça", "Units Inspected", "القطع المفحوصة"), val: it.inspected }, { label: t3("Toplam Hata", "Total Defects", "إجمالي العيوب"), val: it.total || 0, sub: t3("Hatalı parça", "Defective units", "قطع معيبة") + " " + (it.defUnits || 0) }, { label: "DHU", val: _qfFmt(c.dhu), color: it.fail ? "#DC2626" : "#16A34A", sub: t3("Hedef", "Target", "الهدف") + " " + _qfFmt(tg) }, { label: "RFT %", val: _qfFmt(c.rft), color: "#16A34A" } ], { narrow: true })}
      ${_qgInfoTable([ [ [ t3("Hat / İstasyon", "Line / Station", "الخط / المحطة"), it.line ], [ t3("Model / Ürün", "Style / Product", "الموديل / المنتج"), it.style ], [ t3("Sipariş / PO", "Order / PO", "الأوردر"), it.po ], [ t3("Tarih", "Date", "التاريخ"), _qcDateLbl(it.date) ] ] ])}
      ${rows ? _qgTitle("🔍", t3("Bulunan Hatalar", "Defects Found", "العيوب الموجودة")) + `<table style="width:100%; border-collapse:collapse;"><thead><tr><th style="${_qcTH}">${t3("Hata", "Defect", "العيب")}</th><th style="${_qcTH}">${t3("Adet", "Qty", "العدد")}</th><th style="${_qcTH}">%</th></tr></thead><tbody>${rows}</tbody></table>` : ""}
      ${_qgTitle("🧮", t3("Hesap", "Calculation", "الحساب"))}<div style="border:1px solid #CBD5E1; border-radius:8px; padding:10px 14px; font-size:13px; line-height:1.8;">DHU = ${it.total || 0} × 100 / ${it.inspected} = <b>${_qfFmt(c.dhu)}</b><br>RFT % = (${it.inspected} − ${it.defUnits || 0}) × 100 / ${it.inspected} = <b>${_qfFmt(c.rft)}</b></div>
      ${_qgBanner(it.fail ? "#DC2626" : "#16A34A", it.fail ? "❌ " + t3("HEDEF ÜSTÜ", "OVER TARGET", "فوق الهدف") : "✅ " + t3("HEDEFTE", "ON TARGET", "ضمن الهدف"))}${_qcNoteHtml(it.note)}
      <div style="margin-top:10px; font-size:10.5px; color:#64748B; line-height:1.5;">${QG.dhu.method()}</div>${_qcFoot()}`;
  }
}, [ "konfeksiyon", "baski", "nakis" ]);
QG.dhu.cols.forEach((c, i) => { c.w = [ 10, 8, 22, 9, 9, 9, 7, 8, 8, 10 ][i]; });

// ═══ FMEA (28.11.2026) ═══ süreç hata türleri ve etkileri analizi. RPN = Ciddiyet (S) × Oluşma (O) × Tespit (D), her biri 1–10.
// Risk: Yüksek = RPN ≥ 100 veya S ≥ 9; Orta = 50–99; Düşük = < 50. Aksiyon tamamlanınca (✔) yeniden değerlendirilen S, O, D varsa "etkin RPN" o değerlerden hesaplanır.
// Process FMEA. RPN = Severity × Occurrence × Detection (1–10 each). High = RPN ≥ 100 or S ≥ 9; Medium 50–99; Low < 50. When an action is done and re-scored, the effective RPN uses the new S, O, D.
const FM_LV = {
  high: { c: "#DC2626", tr: "Yüksek", en: "High", ar: "عالي" },
  mid: { c: "#F59E0B", tr: "Orta", en: "Medium", ar: "متوسط" },
  low: { c: "#16A34A", tr: "Düşük", en: "Low", ar: "منخفض" }
};
const _fmN = v => { const n = Math.floor(_qgNum(v)); return n >= 1 && n <= 10 ? n : 0; };
function _fmRow(r) {
  const s = _fmN(r.s), o = _fmN(r.o), d = _fmN(r.d), s2 = _fmN(r.s2), o2 = _fmN(r.o2), d2 = _fmN(r.d2);
  const rpn = s * o * d, re = !!(r.done && s2 && o2 && d2), eff = re ? s2 * o2 * d2 : rpn, sev = re ? s2 : s;
  const lvl = !rpn ? "low" : (sev >= 9 || eff >= 100) ? "high" : eff >= 50 ? "mid" : "low";
  return { rpn: rpn, rpn2: s2 && o2 && d2 ? s2 * o2 * d2 : 0, eff: eff, lvl: lvl, open: !!(r.act && !r.done) };
}
const _fmStats = it => {
  const rs = (it.rows || []).map(_fmRow), cnt = k => rs.filter(x => x.lvl === k).length;
  return { n: rs.length, high: cnt("high"), mid: cnt("mid"), low: cnt("low"), max: rs.reduce((a, x) => Math.max(a, x.eff), 0), avg: rs.length ? Math.round(rs.reduce((a, x) => a + x.eff, 0) / rs.length) : 0, open: rs.filter(x => x.open).length, lvl: cnt("high") ? "high" : cnt("mid") ? "mid" : "low" };
};
function _fmRowHtml(r) {
  r = r || {};
  const t = (cls, ph, v) => `<input class="ug-in ${cls}" value="${escHtml(v || "")}" placeholder="${escHtml(ph)}" autocomplete="off">`;
  const n = (cls, ph, v) => `<input class="ug-in ${cls}" type="number" min="1" max="10" step="1" inputmode="numeric" value="${v || ""}" placeholder="${escHtml(ph)}" oninput="fmLive()">`;
  return `<div class="fm-row"><div class="fm-grid">${t("fm-step", t3("Süreç adımı", "Process step", "خطوة العملية"), r.step)}${t("fm-mode", t3("Hata şekli *", "Failure mode *", "نمط الفشل *"), r.mode)}
    ${t("fm-eff", t3("Etkisi", "Effect", "التأثير"), r.effect)}${t("fm-cause", t3("Nedeni", "Cause", "السبب"), r.cause)}<span class="full">${t("fm-ctrl", t3("Mevcut kontrol", "Current control", "الرقابة الحالية"), r.ctrl)}</span></div>
    <div class="fm-sod"><label><span>S</span>${n("fm-s", "1-10", r.s)}</label><label><span>O</span>${n("fm-o", "1-10", r.o)}</label><label><span>D</span>${n("fm-d", "1-10", r.d)}</label><div class="fm-rpn"></div></div>
    <div class="fm-grid">${t("fm-act", t3("Önerilen aksiyon", "Recommended action", "الإجراء المقترح"), r.act)}${t("fm-own", t3("Sorumlu", "Owner", "المسؤول"), r.owner)}
      <input class="ug-in fm-due" type="date" value="${r.due || ""}" aria-label="${escHtml(t3("Termin", "Due date", "الموعد"))}"><label class="fm-done"><input type="checkbox" class="fm-dn" ${r.done ? "checked" : ""} onchange="fmLive()"> ${t3("Aksiyon tamamlandı", "Action done", "الإجراء اتنفذ")}</label></div>
    <div class="fm-sod fm-new"><small>${t3("Aksiyon sonrası", "After action", "بعد الإجراء")}</small><label><span>S</span>${n("fm-s2", "1-10", r.s2)}</label><label><span>O</span>${n("fm-o2", "1-10", r.o2)}</label><label><span>D</span>${n("fm-d2", "1-10", r.d2)}</label><div class="fm-rpn2"></div>
      <button type="button" class="ug-btn" onclick="this.closest('.fm-row').remove(); fmLive();" aria-label="${escHtml(t3("Satırı sil", "Remove row", "حذف الصف"))}">✕</button></div></div>`;
}
function fmAddRow() { const c = document.getElementById("fm-rows"); if (c) { c.insertAdjacentHTML("beforeend", _fmRowHtml()); fmLive(); } }
function _fmReadRows() {
  return Array.from(document.querySelectorAll("#fm-rows .fm-row")).map(e => {
    const v = c => (e.querySelector("." + c) || {}).value || "";
    return { el: e, step: v("fm-step").trim(), mode: v("fm-mode").trim(), effect: v("fm-eff").trim(), cause: v("fm-cause").trim(), ctrl: v("fm-ctrl").trim(), s: _fmN(v("fm-s")), o: _fmN(v("fm-o")), d: _fmN(v("fm-d")), act: v("fm-act").trim(), owner: v("fm-own").trim(), due: v("fm-due"), done: !!e.querySelector(".fm-dn").checked, s2: _fmN(v("fm-s2")), o2: _fmN(v("fm-o2")), d2: _fmN(v("fm-d2")) };
  });
}
function fmLive() {
  const rows = _fmReadRows(), box = document.getElementById("fm-sum"); if (!box) return null;
  rows.forEach(r => { const c = _fmRow(r), L = FM_LV[c.lvl]; r.el.style.borderColor = r.mode ? L.c : ""; r.el.querySelector(".fm-rpn").innerHTML = c.rpn ? `RPN <b style="color:${L.c}">${c.rpn}</b>` : ""; r.el.querySelector(".fm-rpn2").innerHTML = c.rpn2 ? `RPN <b>${c.rpn2}</b>` : ""; });
  const used = rows.filter(r => r.mode), st = _fmStats({ rows: used });
  box.innerHTML = used.length ? `<div class="qc-plan"><div><small>${t3("Satır", "Rows", "الصفوف")}</small><b>${st.n}</b></div><div class="${st.high ? "fail" : "pass"}"><small>${t3("Yüksek risk", "High risk", "خطر عالي")}</small><b>${st.high}</b></div><div><small>${t3("En yüksek RPN", "Highest RPN", "أعلى RPN")}</small><b>${st.max}</b></div></div>` : `<div class="ug-muted">${t3("En az bir satıra hata şekli ve S, O, D puanlarını girin.", "Enter a failure mode and S, O, D scores for at least one row.", "اكتب نمط فشل ودرجات S و O و D لصف واحد على الأقل.")}</div>`;
  return used;
}
_qgRegister("fmea", {
  ic: "⚠️", tab: [ "FMEA", "FMEA", "FMEA" ], file: "FMEA", rep: { tr: "FMEA Raporu", en: "FMEA Report", ar: "تقرير FMEA" },
  sheet: () => "FMEA",
  newTitle: () => t3("Yeni FMEA Sayfası", "New FMEA Sheet", "ورقة FMEA جديدة"),
  title: it => it.title || "FMEA", name: it => it.title || "fmea",
  blank: dept => ({ date: _qcToday(), dept: dept, rows: [ {} ] }),
  form: v => `<div class="ug-form">${_qgIn(t3("Başlık (süreç / ürün) *", "Title (process / product) *", "العنوان (العملية / المنتج) *"), "fm-title", v.title, 'autocomplete="off"', "full")}
      ${_qgIn(t3("FMEA ekibi", "FMEA team", "فريق FMEA"), "fm-team", v.team, 'autocomplete="off"', "full")}</div>
    <div class="ug-sec"><h4>⚠️ ${t3("Hata Modları", "Failure Modes", "أنماط الفشل")}</h4>
      <div class="ug-muted" style="margin-bottom:8px;">${t3("S ciddiyet (1 etkisiz, 10 güvenlik/yasal), O oluşma (1 çok nadir, 10 hemen hemen kesin), D tespit (1 kesin yakalanır, 10 yakalanamaz). RPN = S × O × D. Yüksek: RPN ≥ 100 veya S ≥ 9.", "S severity (1 no effect, 10 safety/legal), O occurrence (1 very rare, 10 almost certain), D detection (1 certain to catch, 10 cannot detect). RPN = S × O × D. High: RPN ≥ 100 or S ≥ 9.", "S الخطورة (1 مفيش تأثير، 10 سلامة/قانوني)، O الحدوث (1 نادر جداً، 10 شبه مؤكد)، D الاكتشاف (1 أكيد يتكشف، 10 مايتكشفش). RPN = S × O × D. عالي: RPN ≥ 100 أو S ≥ 9.")}</div>
      <div id="fm-rows">${(v.rows || [ {} ]).map(_fmRowHtml).join("")}</div><button type="button" class="ug-btn" onclick="fmAddRow()">＋ ${t3("Satır ekle", "Add row", "إضافة صف")}</button></div>
    <div class="ug-sec"><h4>📊 ${t3("Sonuç", "Result", "النتيجة")}</h4><div id="fm-sum"></div></div><div class="ug-sec">${_qgTa(t3("Not", "Note", "ملاحظة"), "fm-note", v.note, 2)}</div>`,
  after: () => fmLive(),
  read: old => {
    const title = _qcV("fm-title"); if (!title) { alert(t3("Başlık zorunludur.", "The title is required.", "العنوان مطلوب.")); return null; }
    const raw = _fmReadRows().filter(r => r.mode || r.step || r.effect || r.cause);
    if (!raw.length) { alert(t3("En az bir hata modu girin.", "Enter at least one failure mode.", "اكتب نمط فشل واحد على الأقل.")); return null; }
    for (const r of raw) {
      if (!r.mode) { alert(t3("Her satırda hata şekli zorunludur.", "Every row needs a failure mode.", "كل صف لازم يكون فيه نمط فشل.")); return null; }
      if (!r.s || !r.o || !r.d) { alert(t3("Her satırda S, O ve D puanı 1 ile 10 arasında olmalı: ", "S, O and D must be between 1 and 10 on every row: ", "درجات S و O و D لازم تكون بين 1 و10 في كل صف: ") + r.mode); return null; }
    }
    const rows = raw.map(r => { const o = Object.assign({}, r); delete o.el; return o; });
    return { title: title, team: _qcV("fm-team"), rows: rows, note: _qcV("fm-note") };
  },
  kpis: l => { const st = l.map(_fmStats); return [ [ l.length, t3("Sayfa", "Sheets", "الأوراق"), "#1A3660" ], [ st.reduce((a, x) => a + x.n, 0), t3("Satır", "Rows", "الصفوف"), "#0EA5E9" ], [ st.reduce((a, x) => a + x.high, 0), t3("Yüksek risk", "High risk", "خطر عالي"), "#DC2626" ], [ st.reduce((a, x) => a + x.open, 0), t3("Açık aksiyon", "Open actions", "إجراءات مفتوحة"), "#F59E0B" ] ]; },
  band: l => { const st = l.map(_fmStats); return [ { label: t3("Sayfa", "Sheets", "الأوراق"), val: l.length }, { label: t3("Satır", "Rows", "الصفوف"), val: st.reduce((a, x) => a + x.n, 0) }, { label: t3("Yüksek Risk", "High Risk", "خطر عالي"), val: st.reduce((a, x) => a + x.high, 0), color: "#DC2626" }, { label: t3("Açık Aksiyon", "Open Actions", "إجراءات مفتوحة"), val: st.reduce((a, x) => a + x.open, 0), color: "#F59E0B" } ]; },
  card: it => { const st = _fmStats(it), L = FM_LV[st.lvl];
    return _qgCard("fmea", it, { c: L.c, title: escHtml(it.title || "—"), small: `📅 ${_qcDateLbl(it.date)}${it.dept ? " · 🏷️ " + escHtml(_qcDeptName(it.dept)) : ""}${it.team ? " · 👥 " + escHtml(it.team) : ""}`,
      badges: _qgBadge(escHtml(_qcL(L)) + " " + t3("risk", "risk", "خطر"), L.c) + _qgBadge(t3("Maks RPN", "Max RPN", "أعلى RPN") + " " + st.max, L.c) + (st.open ? _qgBadge(st.open + " " + t3("açık aksiyon", "open actions", "إجراء مفتوح"), "#F59E0B") : ""),
      nums: [ [ t3("Satır", "Rows", "الصفوف"), st.n ], [ t3("Yüksek", "High", "عالي"), st.high ] ] }); },
  tile: l => { const st = l.map(_fmStats); return "🔴 " + st.reduce((a, x) => a + x.high, 0) + " " + t3("yüksek", "high", "عالي") + " · " + st.reduce((a, x) => a + x.open, 0) + " " + t3("aksiyon", "actions", "إجراء"); },
  cols: [ { h: () => t3("Tarih", "Date", "التاريخ"), v: it => _qcDateLbl(it.date), s: " white-space:nowrap;", w: 11 }, { h: () => t3("Başlık / Süreç", "Title / Process", "العنوان / العملية"), v: it => escHtml(it.title || "—"), s: " font-weight:700;", w: 27 },
    { h: () => t3("Bölüm", "Section", "القسم"), v: it => escHtml(_qcDeptName(it.dept) || "—"), w: 13 }, { h: () => t3("Satır", "Rows", "الصفوف"), v: it => _fmStats(it).n, w: 8 }, { h: () => t3("Yüksek", "High", "عالي"), v: it => _fmStats(it).high, s: " font-weight:800; color:#DC2626;", w: 9 },
    { h: () => t3("Orta", "Medium", "متوسط"), v: it => _fmStats(it).mid, w: 8 }, { h: () => t3("Maks RPN", "Max RPN", "أعلى RPN"), v: it => _fmStats(it).max, s: " font-weight:900;", w: 10 }, { h: () => t3("Açık aksiyon", "Open actions", "إجراءات مفتوحة"), v: it => _fmStats(it).open, w: 14 } ],
  xrow: it => { const st = _fmStats(it); return { [t3("Tarih", "Date", "التاريخ")]: it.date, [t3("Bölüm", "Section", "القسم")]: _qcDeptName(it.dept), [t3("Başlık", "Title", "العنوان")]: it.title || "", [t3("Ekip", "Team", "الفريق")]: it.team || "", [t3("Satır", "Rows", "الصفوف")]: st.n, [t3("Yüksek risk", "High risk", "خطر عالي")]: st.high, [t3("Orta risk", "Medium risk", "خطر متوسط")]: st.mid, [t3("Maks RPN", "Max RPN", "أعلى RPN")]: st.max, [t3("Ort. RPN", "Avg RPN", "متوسط RPN")]: st.avg, [t3("Açık aksiyon", "Open actions", "إجراءات مفتوحة")]: st.open, [t3("Not", "Note", "ملاحظة")]: it.note || "" }; },
  states: [ [ "high", () => _qcL(FM_LV.high) ], [ "mid", () => _qcL(FM_LV.mid) ], [ "low", () => _qcL(FM_LV.low) ] ], state: it => _fmStats(it).lvl,
  hay: it => [ it.title, it.team, it.note, (it.rows || []).map(r => [ r.step, r.mode, r.effect, r.cause, r.ctrl, r.act, r.owner ].join(" ")).join(" ") ].join(" "),
  extra: l => {
    const all = []; l.forEach(it => (it.rows || []).forEach(r => { const c = _fmRow(r); all.push({ it: it, r: r, c: c }); }));
    const top = all.sort((a, b) => b.c.eff - a.c.eff).slice(0, 8);
    return top.length ? `${_qgTitle("🔝", t3("En Yüksek Riskler", "Highest Risks", "أعلى المخاطر"))}<table style="width:100%; border-collapse:collapse; table-layout:fixed;"><colgroup><col style="width:24%"><col style="width:30%"><col style="width:12%"><col style="width:10%"><col style="width:24%"></colgroup><thead><tr><th style="${_qcTH}">${t3("Başlık", "Title", "العنوان")}</th><th style="${_qcTH}">${t3("Hata şekli", "Failure mode", "نمط الفشل")}</th><th style="${_qcTH}">RPN</th><th style="${_qcTH}">${t3("Risk", "Risk", "خطر")}</th><th style="${_qcTH}">${t3("Aksiyon", "Action", "الإجراء")}</th></tr></thead><tbody>${top.map(x => `<tr><td style="${_qcTD}">${escHtml(x.it.title || "—")}</td><td style="${_qcTD}">${escHtml(x.r.mode || "—")}</td><td style="${_qcTD} font-weight:900; color:${FM_LV[x.c.lvl].c};">${x.c.eff}</td><td style="${_qcTD}">${escHtml(_qcL(FM_LV[x.c.lvl]))}</td><td style="${_qcTD}">${escHtml(x.r.act || "—")}${x.r.done ? " ✔" : ""}</td></tr>`).join("")}</tbody></table>` : "";
  },
  method: () => t3("Yöntem: süreç FMEA. RPN = Ciddiyet (S) × Oluşma (O) × Tespit (D), her biri 1–10. Risk: Yüksek RPN ≥ 100 veya S ≥ 9; Orta 50–99; Düşük < 50. Aksiyon tamamlandığında yeniden puanlanan S, O, D ile etkin RPN hesaplanır.", "Method: process FMEA. RPN = Severity (S) × Occurrence (O) × Detection (D), each 1–10. Risk: High RPN ≥ 100 or S ≥ 9; Medium 50–99; Low < 50. When an action is done, the effective RPN uses the re-scored S, O, D.", "الطريقة: FMEA للعمليات. RPN = الخطورة (S) × الحدوث (O) × الاكتشاف (D)، كل واحد 1–10. الخطر: عالي RPN ≥ 100 أو S ≥ 9؛ متوسط 50–99؛ منخفض < 50. بعد تنفيذ الإجراء بيتحسب RPN الفعلي بدرجات S و O و D الجديدة."),
  pdf: it => {
    const st = _fmStats(it), L = FM_LV[st.lvl], esc = escHtml;
    const rows = (it.rows || []).map((r, i) => { const c = _fmRow(r), LL = FM_LV[c.lvl]; return `<tr><td style="${_qcTD}">${i + 1}</td><td style="${_qcTD}">${esc(r.step || "—")}</td><td style="${_qcTD} font-weight:700;">${esc(r.mode || "—")}</td><td style="${_qcTD}">${esc(r.effect || "—")}</td><td style="${_qcTD}">${esc(r.cause || "—")}</td><td style="${_qcTD}">${esc(r.ctrl || "—")}</td><td style="${_qcTD}">${r.s}</td><td style="${_qcTD}">${r.o}</td><td style="${_qcTD}">${r.d}</td><td style="${_qcTD} font-weight:900; color:${LL.c};">${c.rpn}</td><td style="${_qcTD}">${esc(r.act || "—")}${r.owner ? "<br><small style='color:#64748B;'>" + esc(r.owner) + (r.due ? " · " + _qcDateLbl(r.due) : "") + "</small>" : ""}${r.done ? " ✔" : ""}</td><td style="${_qcTD} font-weight:900; color:${LL.c};">${c.rpn2 || "—"}</td></tr>`; }).join("");
    return `${_qgHead(QG.fmea, it, "FMEA Raporu", "FMEA Report", "تقرير FMEA")}${_pdfKpiBandHtml([ { label: t3("Satır", "Rows", "الصفوف"), val: st.n }, { label: t3("Yüksek Risk", "High Risk", "خطر عالي"), val: st.high, color: "#DC2626" }, { label: t3("En Yüksek RPN", "Highest RPN", "أعلى RPN"), val: st.max, color: L.c }, { label: t3("Açık Aksiyon", "Open Actions", "إجراءات مفتوحة"), val: st.open, color: "#F59E0B" } ], { narrow: true })}
      ${_qgInfoTable([ [ [ t3("Başlık / Süreç", "Title / Process", "العنوان / العملية"), it.title ], [ t3("FMEA Ekibi", "FMEA Team", "فريق FMEA"), it.team ], [ t3("Tarih", "Date", "التاريخ"), _qcDateLbl(it.date) ], [ t3("Bölüm", "Section", "القسم"), _qcDeptName(it.dept) ] ] ])}
      <table style="width:100%; border-collapse:collapse; table-layout:fixed; margin-top:6px;"><colgroup>${[ 4, 10, 13, 12, 12, 11, 4, 4, 4, 6, 13, 7 ].map(w => `<col style="width:${w}%">`).join("")}</colgroup><thead><tr>${[ "#", t3("Adım", "Step", "الخطوة"), t3("Hata Şekli", "Failure Mode", "نمط الفشل"), t3("Etki", "Effect", "التأثير"), t3("Neden", "Cause", "السبب"), t3("Kontrol", "Control", "الرقابة"), "S", "O", "D", "RPN", t3("Aksiyon", "Action", "الإجراء"), t3("Yeni RPN", "New RPN", "RPN الجديد") ].map(h => `<th style="${_qcTH} font-size:9.5px;">${h}</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table>
      ${_qgBanner(L.c, (st.lvl === "high" ? "🔴 " : st.lvl === "mid" ? "🟠 " : "🟢 ") + t3("EN YÜKSEK RİSK SEVİYESİ: ", "HIGHEST RISK LEVEL: ", "أعلى مستوى خطر: ") + _qcL(L).toLocaleUpperCase(currentLang === "tr" ? "tr-TR" : undefined))}${_qcNoteHtml(it.note)}
      <div style="margin-top:10px; font-size:10.5px; color:#64748B; line-height:1.5;">${QG.fmea.method()}</div>${_qcFoot()}`;
  }
}, [ "konfeksiyon", "baski", "nakis", "orgu", "boya", "iplik" ]);

// ═══ LABORATUVAR TESTLERİ (28.11.2026) ═══ kumaş ve ürün test sonuçları; her test spesifikasyona (min–max) göre geçti/kaldı değerlendirilir.
// Hesap: boyutsal değişim % = (sonra − önce) / önce × 100 (eksi = çekme); gramaj sapması % = (ölçülen − beyan) / beyan × 100; haslık derecesi doğrudan değerdir. Geçti: değer min ile max arasında (boş sınır = sınırsız).
// Laboratory results vs. specification. Dimensional change % = (after − before) / before × 100 (negative = shrinkage); GSM deviation % = (measured − declared) / declared × 100.
const LB_PRESETS = [
  { id: "wash_cc", t: [ "Yıkama haslığı — renk değişimi", "Washing fastness — colour change", "ثبات الغسيل — تغير اللون" ], std: "ISO 105-C06", kind: "val", unit: "1-5", min: 4 },
  { id: "wash_st", t: [ "Yıkama haslığı — bulaşma", "Washing fastness — staining", "ثبات الغسيل — التلوث" ], std: "ISO 105-C06", kind: "val", unit: "1-5", min: 4 },
  { id: "rub_dry", t: [ "Sürtme haslığı — kuru", "Rubbing fastness — dry", "ثبات الاحتكاك — جاف" ], std: "ISO 105-X12", kind: "val", unit: "1-5", min: 4 },
  { id: "rub_wet", t: [ "Sürtme haslığı — yaş", "Rubbing fastness — wet", "ثبات الاحتكاك — مبلل" ], std: "ISO 105-X12", kind: "val", unit: "1-5", min: 3 },
  { id: "sweat", t: [ "Ter haslığı", "Perspiration fastness", "ثبات العرق" ], std: "ISO 105-E04", kind: "val", unit: "1-5", min: 4 },
  { id: "light", t: [ "Işık haslığı", "Light fastness", "ثبات الضوء" ], std: "ISO 105-B02", kind: "val", unit: "1-8", min: 4 },
  { id: "shr_w", t: [ "Boyutsal değişim — en", "Dimensional change — width", "التغير الأبعادي — العرض" ], std: "ISO 6330 / ISO 5077", kind: "shrink", unit: "%", min: -5, max: 5 },
  { id: "shr_l", t: [ "Boyutsal değişim — boy", "Dimensional change — length", "التغير الأبعادي — الطول" ], std: "ISO 6330 / ISO 5077", kind: "shrink", unit: "%", min: -5, max: 5 },
  { id: "gsm", t: [ "Gramaj (GSM) sapması", "Fabric weight (GSM) deviation", "انحراف وزن القماش (GSM)" ], std: "ISO 3801", kind: "gsm", unit: "%", min: -5, max: 5 },
  { id: "pill", t: [ "Boncuklanma", "Pilling", "التوبير" ], std: "ISO 12945-2", kind: "val", unit: "1-5", min: 4 },
  { id: "ph", t: [ "pH değeri", "pH value", "قيمة pH" ], std: "ISO 3071", kind: "val", unit: "pH", min: 4, max: 7.5 },
  { id: "custom", t: [ "Özel test", "Custom test", "اختبار مخصص" ], std: "", kind: "val", unit: "" }
];
const _lbNum = v => (v === "" || v == null || !isFinite(Number(String(v).replace(",", ".")))) ? null : Number(String(v).replace(",", "."));
const _lbVal = r => (r.kind === "shrink" || r.kind === "gsm") ? (_lbNum(r.a) > 0 && _lbNum(r.b) != null ? (_lbNum(r.b) - _lbNum(r.a)) / _lbNum(r.a) * 100 : null) : _lbNum(r.v);
const _lbPass = r => { const v = _lbVal(r), mn = _lbNum(r.min), mx = _lbNum(r.max); if (v == null) return null; return !((mn != null && v < mn) || (mx != null && v > mx)); };
const _lbSpec = r => { const mn = _lbNum(r.min), mx = _lbNum(r.max); return mn != null && mx != null ? mn + " – " + mx : mn != null ? "≥ " + mn : mx != null ? "≤ " + mx : "—"; };
const _lbStats = it => { const rs = it.tests || [], p = rs.map(_lbPass); return { n: rs.length, ok: p.filter(x => x === true).length, bad: p.filter(x => x === false).length }; };
function _lbRowHtml(r) {
  const p = LB_PRESETS.find(x => x.id === r.pid) || LB_PRESETS[LB_PRESETS.length - 1];
  const kind = r.kind || p.kind, numv = (cls, lab, v, st) => `<label><span>${lab}</span><input class="ug-in ${cls}" type="number" step="${st || "any"}" inputmode="decimal" value="${v == null || v === "" ? "" : v}" oninput="lbLive()"></label>`;
  const vals = kind === "shrink" ? numv("lb-a", t3("Önce (cm)", "Before (cm)", "قبل (سم)"), r.a) + numv("lb-b", t3("Sonra (cm)", "After (cm)", "بعد (سم)"), r.b)
    : kind === "gsm" ? numv("lb-a", t3("Beyan (g/m²)", "Declared (g/m²)", "المعلن (جم/م²)"), r.a) + numv("lb-b", t3("Ölçülen (g/m²)", "Measured (g/m²)", "المقاس (جم/م²)"), r.b)
    : numv("lb-v", t3("Sonuç", "Result", "النتيجة"), r.v);
  return `<div class="lb-row" data-kind="${kind}" data-pid="${p.id}"><div class="lb-grid"><label class="full"><span>${t3("Test", "Test", "الاختبار")}</span><input class="ug-in lb-t" value="${escHtml(r.t || _qcLang(p.t))}" autocomplete="off"></label>
    <label><span>${t3("Standart", "Standard", "المعيار")}</span><input class="ug-in lb-std" value="${escHtml(r.t ? r.std : p.std)}" autocomplete="off"></label><label><span>${t3("Birim", "Unit", "الوحدة")}</span><input class="ug-in lb-unit" value="${escHtml(r.t ? r.unit : p.unit)}" autocomplete="off"></label></div>
    <div class="lb-vals">${vals}${numv("lb-min", "min", r.t ? r.min : p.min)}${numv("lb-max", "max", r.t ? r.max : p.max)}
      <div class="lb-res"></div><button type="button" class="ug-btn" onclick="this.closest('.lb-row').remove(); lbLive();" aria-label="${escHtml(t3("Sil", "Remove", "حذف"))}">✕</button></div></div>`;
}
function lbAddRow() {
  const sel = document.getElementById("lb-add"), c = document.getElementById("lb-rows"); if (!sel || !c) return;
  const p = LB_PRESETS.find(x => x.id === sel.value) || LB_PRESETS[LB_PRESETS.length - 1];
  c.insertAdjacentHTML("beforeend", _lbRowHtml({ pid: p.id, kind: p.kind })); lbLive();
}
function _lbReadRows() {
  return Array.from(document.querySelectorAll("#lb-rows .lb-row")).map(e => {
    const q = c => (e.querySelector("." + c) || {}).value, kind = e.dataset.kind;
    return { el: e, pid: e.dataset.pid, kind: kind, t: (q("lb-t") || "").trim(), std: (q("lb-std") || "").trim(), unit: (q("lb-unit") || "").trim(), v: _lbNum(q("lb-v")), a: _lbNum(q("lb-a")), b: _lbNum(q("lb-b")), min: _lbNum(q("lb-min")), max: _lbNum(q("lb-max")) };
  });
}
function lbLive() {
  const rows = _lbReadRows(), box = document.getElementById("lb-sum"); if (!box) return null;
  rows.forEach(r => { const v = _lbVal(r), ok = _lbPass(r), res = r.el.querySelector(".lb-res"); r.el.classList.toggle("bad", ok === false);
    res.innerHTML = v == null ? `<span class="ug-muted">${t3("Değer girin", "Enter value", "اكتب القيمة")}</span>` : `${r.kind === "val" ? "" : "<b>" + _qfFmt(v) + " %</b> · "}${ok ? "✅ " + t3("GEÇTİ", "PASS", "نجح") : "❌ " + t3("KALDI", "FAIL", "فشل")}`; });
  const done = rows.filter(r => _lbVal(r) != null), st = _lbStats({ tests: done });
  box.innerHTML = done.length ? `<div class="qc-plan"><div><small>${t3("Test", "Tests", "الاختبارات")}</small><b>${st.n}</b></div><div class="pass"><small>${t3("Geçti", "Passed", "نجح")}</small><b>${st.ok}</b></div><div class="${st.bad ? "fail" : ""}"><small>${t3("Kaldı", "Failed", "فشل")}</small><b>${st.bad}</b></div></div><div class="qc-verdict ${st.bad ? "fail" : "pass"}">${st.bad ? "❌ " + t3("RET — en az bir test spesifikasyon dışı", "REJECT — at least one test is out of specification", "مرفوض — اختبار واحد على الأقل خارج المواصفات") : "✅ " + t3("KABUL — tüm testler spesifikasyonda", "ACCEPT — all tests are within specification", "مقبول — كل الاختبارات ضمن المواصفات")}</div>` : `<div class="ug-muted">${t3("En az bir test ekleyip sonucunu girin.", "Add at least one test and enter its result.", "ضيف اختبار واحد على الأقل واكتب نتيجته.")}</div>`;
  return done;
}
_qgRegister("lab", {
  ic: "🧪", tab: [ "Laboratuvar Testleri", "Laboratory Tests", "اختبارات المعمل" ], file: "Lab_Test", rep: { tr: "Laboratuvar Test Raporu", en: "Laboratory Test Report", ar: "تقرير اختبارات المعمل" },
  sheet: () => t3("Laboratuvar", "Laboratory", "المعمل"),
  newTitle: () => t3("Yeni Test Raporu", "New Test Report", "تقرير اختبار جديد"),
  title: it => it.item || t3("Test raporu", "Test report", "تقرير اختبار"), name: it => it.item || "lab",
  blank: dept => ({ date: _qcToday(), dept: dept, tests: [] }),
  form: v => `<div class="ug-form">${_qgIn(t3("Kumaş / Ürün *", "Fabric / Product *", "القماش / المنتج *"), "lb-item", v.item, 'autocomplete="off"')}${_qgIn(t3("Parti / Lot", "Batch / Lot", "الدفعة"), "lb-batch", v.batch, 'autocomplete="off"')}
      ${_qgIn(t3("Müşteri / Sipariş", "Customer / Order", "العميل / الأوردر"), "lb-cust", v.customer, 'autocomplete="off"')}${_qgIn(t3("Laboratuvar / Rapor No", "Laboratory / Report No", "المعمل / رقم التقرير"), "lb-lab", v.lab, 'autocomplete="off"')}</div>
    <div class="ug-sec"><h4>🧪 ${t3("Testler", "Tests", "الاختبارات")}</h4>
      <div class="ug-muted" style="margin-bottom:8px;">${t3("Spesifikasyonlar tipik değerlerdir; müşteri şartnamesine göre min ve max değerlerini değiştirin. Boyutsal değişim ve gramajda önce/sonra değerlerini girin, yüzde otomatik hesaplanır.", "Specifications are typical values; change min and max to the customer's specification. For dimensional change and GSM enter before/after values; the percentage is calculated automatically.", "المواصفات قيم نموذجية؛ غيّر min و max حسب مواصفات العميل. في التغير الأبعادي والجرام اكتب قبل/بعد والنسبة بتتحسب لوحدها.")}</div>
      <div id="lb-rows">${(v.tests || []).map(_lbRowHtml).join("")}</div>
      <div class="lb-addbar"><select id="lb-add" class="ug-in">${LB_PRESETS.map(p => `<option value="${p.id}">${escHtml(_qcLang(p.t))}${p.std ? " (" + escHtml(p.std) + ")" : ""}</option>`).join("")}</select><button type="button" class="ug-btn" onclick="lbAddRow()">＋ ${t3("Test ekle", "Add test", "إضافة اختبار")}</button></div></div>
    <div class="ug-sec"><h4>📊 ${t3("Sonuç", "Result", "النتيجة")}</h4><div id="lb-sum"></div></div><div class="ug-sec">${_qgTa(t3("Not", "Note", "ملاحظة"), "lb-note", v.note, 2)}</div>`,
  after: () => lbLive(),
  read: old => {
    const item = _qcV("lb-item"); if (!item) { alert(t3("Kumaş / ürün adı zorunludur.", "The fabric / product name is required.", "اسم القماش / المنتج مطلوب.")); return null; }
    const rows = _lbReadRows(); if (!rows.length) { alert(t3("En az bir test ekleyin.", "Add at least one test.", "ضيف اختبار واحد على الأقل.")); return null; }
    for (const r of rows) { if (!r.t) { alert(t3("Her testin adı olmalı.", "Every test needs a name.", "كل اختبار لازم يكون له اسم.")); return null; } if (_lbVal(r) == null) { alert(t3("Sonuç değeri eksik: ", "Missing result value: ", "قيمة النتيجة ناقصة: ") + r.t); return null; } if (r.min != null && r.max != null && r.min > r.max) { alert(t3("min, max değerinden büyük olamaz: ", "min cannot be greater than max: ", "min مينفعش يكون أكبر من max: ") + r.t); return null; } }
    const tests = rows.map(r => { const o = Object.assign({}, r); delete o.el; o.val = Math.round(_lbVal(r) * 100) / 100; o.pass = _lbPass(r); return o; });
    return { item: item, batch: _qcV("lb-batch"), customer: _qcV("lb-cust"), lab: _qcV("lb-lab"), tests: tests, fail: tests.some(x => x.pass === false), note: _qcV("lb-note") };
  },
  kpis: l => [ [ l.length, t3("Rapor", "Reports", "التقارير"), "#1A3660" ], [ l.filter(x => !x.fail).length, t3("Kabul", "Accepted", "مقبول"), "#16A34A" ], [ l.filter(x => x.fail).length, t3("Ret", "Rejected", "مرفوض"), "#DC2626" ], [ l.reduce((a, x) => a + _lbStats(x).bad, 0), t3("Kalan test", "Failed tests", "اختبارات فاشلة"), "#EA580C" ] ],
  band: l => [ { label: t3("Rapor", "Reports", "التقارير"), val: l.length }, { label: t3("Kabul", "Accepted", "مقبول"), val: l.filter(x => !x.fail).length, color: "#16A34A" }, { label: t3("Ret", "Rejected", "مرفوض"), val: l.filter(x => x.fail).length, color: "#DC2626" }, { label: t3("Kalan Test", "Failed Tests", "اختبارات فاشلة"), val: l.reduce((a, x) => a + _lbStats(x).bad, 0), color: "#EA580C" } ],
  card: it => { const st = _lbStats(it);
    return _qgCard("lab", it, { c: it.fail ? "#DC2626" : "#16A34A", title: escHtml(it.item || "—") + (it.batch ? ` <span style="font-weight:600; color:#64748B;">· ${escHtml(it.batch)}</span>` : ""), small: `📅 ${_qcDateLbl(it.date)}${it.dept ? " · 🏷️ " + escHtml(_qcDeptName(it.dept)) : ""}${it.lab ? " · 🔬 " + escHtml(it.lab) : ""}`,
      badges: _qgBadge(it.fail ? "❌ " + t3("RET", "REJECT", "مرفوض") : "✅ " + t3("KABUL", "ACCEPT", "مقبول"), it.fail ? "#DC2626" : "#16A34A") + (st.bad ? _qgBadge(st.bad + " " + t3("test kaldı", "failed", "فشل"), "#EA580C") : ""), nums: [ [ t3("Test", "Tests", "الاختبارات"), st.n ], [ t3("Kalan", "Failed", "فاشل"), st.bad ] ] }); },
  tile: l => "✅ " + l.filter(x => !x.fail).length + " · ❌ " + l.filter(x => x.fail).length,
  cols: [ { h: () => t3("Tarih", "Date", "التاريخ"), v: it => _qcDateLbl(it.date), s: " white-space:nowrap;", w: 11 }, { h: () => t3("Kumaş / Ürün", "Fabric / Product", "القماش / المنتج"), v: it => escHtml(it.item || "—"), s: " font-weight:700;", w: 27 }, { h: () => t3("Parti", "Batch", "الدفعة"), v: it => escHtml(it.batch || "—"), w: 14 },
    { h: () => t3("Bölüm", "Section", "القسم"), v: it => escHtml(_qcDeptName(it.dept) || "—"), w: 13 }, { h: () => t3("Test", "Tests", "الاختبارات"), v: it => _lbStats(it).n, w: 8 }, { h: () => t3("Kalan", "Failed", "فاشل"), v: it => _lbStats(it).bad, s: " font-weight:800;", w: 9 },
    { h: () => t3("Sonuç", "Result", "النتيجة"), v: it => it.fail ? "❌ " + t3("RET", "REJECT", "مرفوض") : "✅ " + t3("KABUL", "ACCEPT", "مقبول"), s: " font-weight:900;", w: 18 } ],
  xrow: it => ({ [t3("Tarih", "Date", "التاريخ")]: it.date, [t3("Bölüm", "Section", "القسم")]: _qcDeptName(it.dept), [t3("Kumaş / Ürün", "Fabric / Product", "القماش / المنتج")]: it.item || "", [t3("Parti", "Batch", "الدفعة")]: it.batch || "", [t3("Müşteri / Sipariş", "Customer / Order", "العميل / الأوردر")]: it.customer || "", [t3("Laboratuvar", "Laboratory", "المعمل")]: it.lab || "", [t3("Test sayısı", "Tests", "الاختبارات")]: _lbStats(it).n, [t3("Kalan test", "Failed tests", "اختبارات فاشلة")]: _lbStats(it).bad, [t3("Karar", "Decision", "القرار")]: it.fail ? t3("RET", "REJECT", "مرفوض") : t3("KABUL", "ACCEPT", "مقبول"), [t3("Kalan testler", "Failed test names", "أسماء الاختبارات الفاشلة")]: (it.tests || []).filter(x => x.pass === false).map(x => x.t + " (" + x.val + ")").join("; "), [t3("Not", "Note", "ملاحظة")]: it.note || "" }),
  states: [ [ "ok", () => t3("Kabul", "Accept", "مقبول") ], [ "bad", () => t3("Ret", "Reject", "مرفوض") ] ], state: it => it.fail ? "bad" : "ok",
  hay: it => [ it.item, it.batch, it.customer, it.lab, it.note, (it.tests || []).map(x => x.t + " " + x.std).join(" ") ].join(" "),
  extra: l => {
    const m = {}; l.forEach(it => (it.tests || []).forEach(x => { const o = m[x.t] || (m[x.t] = { n: 0, bad: 0 }); o.n++; if (x.pass === false) o.bad++; }));
    const keys = Object.keys(m).sort((a, b) => m[b].bad - m[a].bad || m[b].n - m[a].n).slice(0, 10);
    return keys.length ? `${_qgTitle("🔍", t3("Teste Göre Sonuçlar", "Results by Test", "النتائج حسب الاختبار"))}<table style="width:100%; border-collapse:collapse; table-layout:fixed;"><colgroup><col style="width:46%"><col style="width:16%"><col style="width:16%"><col style="width:22%"></colgroup><thead><tr><th style="${_qcTH}">${t3("Test", "Test", "الاختبار")}</th><th style="${_qcTH}">${t3("Yapılan", "Done", "المنفذ")}</th><th style="${_qcTH}">${t3("Kalan", "Failed", "فاشل")}</th><th style="${_qcTH}">${t3("Kalma %", "Fail %", "فشل %")}</th></tr></thead><tbody>${keys.map(k => `<tr><td style="${_qcTD}">${escHtml(k)}</td><td style="${_qcTD}">${m[k].n}</td><td style="${_qcTD} font-weight:800; color:${m[k].bad ? "#DC2626" : "#16A34A"};">${m[k].bad}</td><td style="${_qcTD}">${Math.round(m[k].bad * 1000 / m[k].n) / 10}</td></tr>`).join("")}</tbody></table>` : "";
  },
  method: () => t3("Yöntem: her test spesifikasyona (min–max) göre değerlendirilir; boş sınır sınırsızdır. Boyutsal değişim % = (sonra − önce) / önce × 100 (eksi = çekme). Gramaj sapması % = (ölçülen − beyan) / beyan × 100. Rapor: tüm testler geçerse KABUL, biri kalırsa RET.", "Method: each test is judged against its specification (min–max); a blank limit is unlimited. Dimensional change % = (after − before) / before × 100 (negative = shrinkage). GSM deviation % = (measured − declared) / declared × 100. Report: ACCEPT if every test passes, REJECT if any fails.", "الطريقة: كل اختبار بيتقيّم حسب مواصفاته (min–max)؛ الحد الفاضي معناه مفتوح. التغير الأبعادي % = (بعد − قبل) / قبل × 100 (سالب = انكماش). انحراف الجرام % = (المقاس − المعلن) / المعلن × 100. التقرير: مقبول لو كل الاختبارات نجحت، مرفوض لو واحد فشل."),
  pdf: it => {
    const st = _lbStats(it), esc = escHtml;
    const rows = (it.tests || []).map(r => { const v = _lbVal(r), ok = _lbPass(r), det = r.kind === "shrink" ? esc(_qfFmt(r.a)) + " → " + esc(_qfFmt(r.b)) + " cm" : r.kind === "gsm" ? esc(_qfFmt(r.a)) + " → " + esc(_qfFmt(r.b)) + " g/m²" : "";
      return `<tr><td style="${_qcTD} font-weight:700;">${esc(r.t)}</td><td style="${_qcTD}">${esc(r.std || "—")}</td><td style="${_qcTD}">${esc(r.unit || "—")}</td><td style="${_qcTD}">${esc(_lbSpec(r))}</td><td style="${_qcTD} font-weight:900;">${esc(_qfFmt(v))}${r.kind === "val" ? "" : " %"}${det ? `<br><small style="color:#64748B; font-weight:600;">${det}</small>` : ""}</td><td style="${_qcTD} font-weight:900; color:${_qcHex(ok)};">${ok ? "✅ " + t3("GEÇTİ", "PASS", "نجح") : "❌ " + t3("KALDI", "FAIL", "فشل")}</td></tr>`; }).join("");
    return `${_qgHead(QG.lab, it, "Laboratuvar Test Raporu", "Laboratory Test Report", "تقرير اختبارات المعمل")}${_pdfKpiBandHtml([ { label: t3("Test", "Tests", "الاختبارات"), val: st.n }, { label: t3("Geçti", "Passed", "نجح"), val: st.ok, color: "#16A34A" }, { label: t3("Kaldı", "Failed", "فشل"), val: st.bad, color: st.bad ? "#DC2626" : "#16A34A" }, { label: t3("Karar", "Decision", "القرار"), val: it.fail ? t3("RET", "REJECT", "مرفوض") : t3("KABUL", "ACCEPT", "مقبول"), color: _qcHex(!it.fail) } ], { narrow: true })}
      ${_qgInfoTable([ [ [ t3("Kumaş / Ürün", "Fabric / Product", "القماش / المنتج"), it.item ], [ t3("Parti / Lot", "Batch / Lot", "الدفعة"), it.batch ], [ t3("Müşteri / Sipariş", "Customer / Order", "العميل / الأوردر"), it.customer ], [ t3("Laboratuvar / Rapor No", "Laboratory / Report No", "المعمل / رقم التقرير"), it.lab ] ], [ [ t3("Tarih", "Date", "التاريخ"), _qcDateLbl(it.date) ], [ t3("Bölüm", "Section", "القسم"), _qcDeptName(it.dept) ], [ t3("Kaydeden", "Recorded by", "سجّله"), it.byName || it.by ], [ t3("Test Sayısı", "Number of Tests", "عدد الاختبارات"), st.n ] ] ])}
      <table style="width:100%; border-collapse:collapse; table-layout:fixed;"><colgroup>${[ 27, 17, 8, 14, 18, 16 ].map(w => `<col style="width:${w}%">`).join("")}</colgroup><thead><tr>${[ t3("Test", "Test", "الاختبار"), t3("Standart", "Standard", "المعيار"), t3("Birim", "Unit", "الوحدة"), t3("Spesifikasyon", "Specification", "المواصفات"), t3("Sonuç", "Result", "النتيجة"), t3("Durum", "Status", "الحالة") ].map(h => `<th style="${_qcTH}">${h}</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table>
      ${_qgBanner(_qcHex(!it.fail), it.fail ? "❌ " + t3("RET — en az bir test spesifikasyon dışı", "REJECT — at least one test out of specification", "مرفوض — اختبار واحد على الأقل خارج المواصفات") : "✅ " + t3("KABUL — tüm testler spesifikasyonda", "ACCEPT — all tests within specification", "مقبول — كل الاختبارات ضمن المواصفات"))}${_qcNoteHtml(it.note)}
      <div style="margin-top:10px; font-size:10.5px; color:#64748B; line-height:1.5;">${QG.lab.method()}</div>${_qcFoot()}`;
  }
}, [ "orgu", "boya", "iplik", "baski", "nakis", "konfeksiyon" ]);

// ═══ TEDARİKÇİ PUAN KARTI (28.11.2026) ═══ aylık tedarikçi değerlendirmesi; puan = Σ (ağırlık × kriter puanı) / 100.
// Ağırlıklar: Kalite 40, Teslimat 25, Uyum 15, Servis 10, Fiyat 10. Teslimat puanı = zamanında teslimat % = zamanında / toplam teslimat × 100.
// Kalite puanı o ayın AQL ve kumaş muayene kayıtlarından otomatik hesaplanabilir (kabul edilen / toplam muayene × 100; tedarikçi adı "tedarikçi veya bölüm" alanında geçen kayıtlar).
// Sınıf: A ≥ 90, B 75–89,9, C 60–74,9, D < 60 (riskli). Monthly supplier scorecard: score = Σ(weight × criterion score) / 100; on-time delivery % = on-time / total deliveries × 100.
const SUP_W = [ { k: "q", w: 40, tr: "Kalite", en: "Quality", ar: "الجودة" }, { k: "d", w: 25, tr: "Teslimat (zamanında %)", en: "Delivery (on-time %)", ar: "التسليم (في الميعاد %)" }, { k: "c", w: 15, tr: "Uyum ve sertifikalar", en: "Compliance and certificates", ar: "الالتزام والشهادات" }, { k: "s", w: 10, tr: "Servis ve iletişim", en: "Service and communication", ar: "الخدمة والتواصل" }, { k: "p", w: 10, tr: "Fiyat ve maliyet", en: "Price and cost", ar: "السعر والتكلفة" } ];
const SUP_CAT = [ { k: "yarn", tr: "İplik", en: "Yarn", ar: "خيوط" }, { k: "fabric", tr: "Kumaş", en: "Fabric", ar: "قماش" }, { k: "trim", tr: "Aksesuar / Malzeme", en: "Trim / Material", ar: "إكسسوار / خامات" }, { k: "chem", tr: "Kimyasal / Boya", en: "Chemical / Dye", ar: "كيماويات / صبغات" }, { k: "sub", tr: "Taşeron", en: "Subcontractor", ar: "مقاول من الباطن" }, { k: "other", tr: "Diğer", en: "Other", ar: "أخرى" } ];
const SUP_G = { A: { c: "#16A34A", tr: "A · Stratejik tedarikçi", en: "A · Strategic supplier", ar: "A · مورد استراتيجي" }, B: { c: "#0EA5E9", tr: "B · Onaylı tedarikçi", en: "B · Approved supplier", ar: "B · مورد معتمد" }, C: { c: "#F59E0B", tr: "C · İzlemede, iyileştirme planı istenir", en: "C · Under watch, improvement plan required", ar: "C · تحت المراقبة، مطلوب خطة تحسين" }, D: { c: "#DC2626", tr: "D · Riskli, yönetim kararı gerekir", en: "D · At risk, management decision needed", ar: "D · خطر، مطلوب قرار إدارة" } };
const _supCat = k => SUP_CAT.find(x => x.k === k) || SUP_CAT[SUP_CAT.length - 1];
const _supGrade = s => s >= 90 ? "A" : s >= 75 ? "B" : s >= 60 ? "C" : "D";
const _supOtd = (n, m) => n > 0 ? m * 100 / n : 0;
const _supScore = sc => Math.round(SUP_W.reduce((a, x) => a + x.w * (sc[x.k] || 0), 0)) / 100;
const _supSc = it => ({ q: it.q || 0, d: _supOtd(it.deliv, it.onTime), c: it.c || 0, s: it.s || 0, p: it.p || 0 });
function _supQuality(name, date) {
  const ym = _qcYm(date), nm = _qcLow(String(name || "").trim()); if (!nm) return null;
  const hit = (x, f) => _qcLow(f || "").indexOf(nm) >= 0;
  const l = ((_qcByMonth[ym] || []).filter(x => hit(x, x.source))).concat((_qfByMonth[ym] || []).filter(x => hit(x, x.supplier)));
  return l.length ? { n: l.length, ok: l.filter(x => !x.fail).length, pct: l.filter(x => !x.fail).length * 100 / l.length } : null;
}
function suAuto() {
  const r = _supQuality(_qcV("su-name"), _qcV("qg-date") || _qcToday()), box = document.getElementById("su-auto");
  if (!r) { if (box) box.textContent = t3("Bu ay için bu tedarikçinin muayene kaydı bulunamadı (tedarikçi adı AQL veya kumaş kaydındaki \"Tedarikçi veya Bölüm\" alanında geçmeli).", "No inspection record found for this supplier this month (the name must appear in the \"Supplier or Department\" field of the AQL or fabric record).", "مفيش سجل فحص للمورد ده الشهر ده (الاسم لازم يظهر في خانة \"المورد أو القسم\" في سجل AQL أو القماش)."); return; }
  document.getElementById("su-q").value = Math.round(r.pct * 10) / 10;
  if (box) box.textContent = r.ok + " / " + r.n + " " + t3("muayene kabul edildi", "inspections accepted", "فحص مقبول"); suLive();
}
function suLive() {
  const box = document.getElementById("su-res"); if (!box) return null;
  const n = Math.floor(_qgNum(_qcV("su-del"))), m = Math.floor(_qgNum(_qcV("su-ot"))), v = k => _qcV("su-" + k) === "" ? null : _qgNum(_qcV("su-" + k));
  const sc = { q: v("q"), d: _supOtd(n, m), c: v("c"), s: v("s"), p: v("p") };
  if (n < 1 || [ sc.q, sc.c, sc.s, sc.p ].some(x => x == null)) { box.innerHTML = `<div class="ug-muted">${t3("Teslimat sayısını ve dört puanı (kalite, uyum, servis, fiyat) girin; puan ve sınıf otomatik hesaplanır.", "Enter the delivery counts and four scores (quality, compliance, service, price); the score and grade are calculated automatically.", "اكتب عدد التسليمات والدرجات الأربع (الجودة، الالتزام، الخدمة، السعر)؛ الدرجة والفئة بتتحسب لوحدها.")}</div>`; return null; }
  const score = _supScore(sc), g = _supGrade(score), G = SUP_G[g];
  box.innerHTML = `<div class="qc-plan"><div><small>${t3("Zamanında teslimat", "On-time delivery", "التسليم في الميعاد")}</small><b>${_qfFmt(sc.d)} %</b></div><div style="background:${G.c}22; border-color:${G.c};"><small>${t3("Puan", "Score", "الدرجة")}</small><b style="color:${G.c}">${_qfFmt(score)}</b></div><div style="background:${G.c}22; border-color:${G.c};"><small>${t3("Sınıf", "Grade", "الفئة")}</small><b style="color:${G.c}">${g}</b></div></div>
    <div class="ug-muted" style="margin-bottom:6px;">${SUP_W.map(x => x.w + "% × " + _qfFmt(sc[x.k])).join(" + ")} = ${_qfFmt(score)}</div><div class="qc-verdict" style="background:${G.c}22; color:${G.c};">${escHtml(_qcL(G))}</div>`;
  return { n: n, m: m, sc: sc, score: score, g: g };
}
_qgRegister("sup", {
  ic: "🏭", tab: [ "Tedarikçi Puan Kartı", "Supplier Scorecard", "بطاقة تقييم الموردين" ], file: "Tedarikci_Puan", rep: { tr: "Tedarikçi Puan Kartı Raporu", en: "Supplier Scorecard Report", ar: "تقرير بطاقة تقييم الموردين" },
  sheet: () => t3("Tedarikçi Puanları", "Supplier Scores", "درجات الموردين"),
  newTitle: () => t3("Yeni Tedarikçi Değerlendirmesi", "New Supplier Evaluation", "تقييم مورد جديد"),
  title: it => it.name || t3("Tedarikçi", "Supplier", "مورد"), name: it => it.name || "tedarikci",
  blank: dept => ({ date: _qcToday(), dept: dept, cat: "fabric" }),
  form: v => `<div class="ug-form">${_qgIn(t3("Tedarikçi adı *", "Supplier name *", "اسم المورد *"), "su-name", v.name, 'autocomplete="off"')}${_qgSel(t3("Kategori", "Category", "الفئة"), "su-cat", SUP_CAT.map(x => [ x.k, _qcL(x) ]), v.cat)}
      <label>${t3("Toplam teslimat *", "Total deliveries *", "إجمالي التسليمات *")}<input id="su-del" type="number" min="1" step="1" inputmode="numeric" class="ug-in" value="${v.deliv || ""}" oninput="suLive()"></label>
      <label>${t3("Zamanında teslimat", "On-time deliveries", "تسليمات في الميعاد")}<input id="su-ot" type="number" min="0" step="1" inputmode="numeric" class="ug-in" value="${v.onTime == null ? "" : v.onTime}" oninput="suLive()"></label></div>
    <div class="ug-sec"><h4>⭐ ${t3("Kriter Puanları (0–100)", "Criteria Scores (0–100)", "درجات المعايير (0–100)")}</h4>
      <div class="ug-form">${[ [ "q", v.q ], [ "c", v.c ], [ "s", v.s ], [ "p", v.p ] ].map(a => { const x = SUP_W.find(w => w.k === a[0]); return `<label>${escHtml(_qcL(x))} (${x.w}%)<input id="su-${a[0]}" type="number" min="0" max="100" step="0.1" inputmode="decimal" class="ug-in" value="${a[1] == null ? "" : a[1]}" oninput="suLive()"></label>`; }).join("")}</div>
      <button type="button" class="ug-btn" onclick="suAuto()">🔄 ${t3("Kalite puanını muayene kayıtlarından hesapla", "Calculate the quality score from inspection records", "احسب درجة الجودة من سجلات الفحص")}</button><div id="su-auto" class="ug-muted" style="margin-top:6px;"></div>
      <div class="ug-muted" style="margin-top:6px;">${t3("Teslimat puanı zamanında teslimat yüzdesinden otomatik hesaplanır (ağırlık 25%).", "The delivery score is calculated automatically from the on-time percentage (weight 25%).", "درجة التسليم بتتحسب لوحدها من نسبة التسليم في الميعاد (الوزن 25%).")}</div></div>
    <div class="ug-sec"><h4>📊 ${t3("Sonuç", "Result", "النتيجة")}</h4><div id="su-res"></div></div><div class="ug-sec">${_qgTa(t3("Not / iyileştirme talebi", "Note / improvement request", "ملاحظة / طلب تحسين"), "su-note", v.note, 2)}</div>`,
  after: () => suLive(),
  read: old => {
    const name = _qcV("su-name"); if (!name) { alert(t3("Tedarikçi adı zorunludur.", "The supplier name is required.", "اسم المورد مطلوب.")); return null; }
    const r = suLive(); if (!r) { alert(t3("Teslimat sayısını ve kalite, uyum, servis, fiyat puanlarını girin.", "Enter the delivery counts and the quality, compliance, service and price scores.", "اكتب عدد التسليمات ودرجات الجودة والالتزام والخدمة والسعر.")); return null; }
    if (r.m > r.n) { alert(t3("Zamanında teslimat, toplam teslimattan fazla olamaz.", "On-time deliveries cannot exceed total deliveries.", "التسليمات في الميعاد مينفعش تزيد عن الإجمالي.")); return null; }
    if ([ r.sc.q, r.sc.c, r.sc.s, r.sc.p ].some(x => x < 0 || x > 100)) { alert(t3("Puanlar 0 ile 100 arasında olmalı.", "Scores must be between 0 and 100.", "الدرجات لازم تكون بين 0 و100.")); return null; }
    return { name: name, cat: _qcV("su-cat"), deliv: r.n, onTime: r.m, q: r.sc.q, c: r.sc.c, s: r.sc.s, p: r.sc.p, otd: Math.round(r.sc.d * 10) / 10, score: Math.round(r.score * 10) / 10, grade: r.g, fail: r.g === "D", note: _qcV("su-note") };
  },
  kpis: l => [ [ l.length, t3("Değerlendirme", "Evaluations", "التقييمات"), "#1A3660" ], [ l.length ? _qfFmt(l.reduce((a, x) => a + (x.score || 0), 0) / l.length) : "—", t3("Ort. puan", "Avg score", "متوسط الدرجة"), "#FF8000" ], [ l.filter(x => x.grade === "A").length, t3("A sınıfı", "Grade A", "فئة A"), "#16A34A" ], [ l.filter(x => x.grade === "D").length, t3("D (riskli)", "D (at risk)", "D (خطر)"), "#DC2626" ] ],
  band: l => [ { label: t3("Değerlendirme", "Evaluations", "التقييمات"), val: l.length }, { label: t3("Ort. Puan", "Avg Score", "متوسط الدرجة"), val: l.length ? _qfFmt(l.reduce((a, x) => a + (x.score || 0), 0) / l.length) : "—" }, { label: t3("A Sınıfı", "Grade A", "فئة A"), val: l.filter(x => x.grade === "A").length, color: "#16A34A" }, { label: t3("D (Riskli)", "D (At Risk)", "D (خطر)"), val: l.filter(x => x.grade === "D").length, color: "#DC2626" } ],
  card: it => { const G = SUP_G[it.grade] || SUP_G.D;
    return _qgCard("sup", it, { c: G.c, title: escHtml(it.name || "—"), small: `📅 ${_qcDateLbl(it.date)}${it.dept ? " · 🏷️ " + escHtml(_qcDeptName(it.dept)) : ""} · ${escHtml(_qcL(_supCat(it.cat)))}`,
      badges: _qgBadge(t3("Sınıf", "Grade", "الفئة") + " " + it.grade, G.c) + _qgBadge(t3("Puan", "Score", "الدرجة") + " " + _qfFmt(it.score || 0), G.c), nums: [ [ t3("Zamanında", "On-time", "في الميعاد"), _qfFmt(it.otd || 0) + " %" ], [ t3("Kalite", "Quality", "الجودة"), _qfFmt(it.q || 0) ] ] }); },
  tile: l => l.length ? t3("Ort. puan", "Avg score", "متوسط الدرجة") + " " + _qfFmt(l.reduce((a, x) => a + (x.score || 0), 0) / l.length) + " · D: " + l.filter(x => x.grade === "D").length : "—",
  cols: [ { h: () => t3("Dönem", "Period", "الفترة"), v: it => _qcMonLbl(_qcYm(it.date)), s: " white-space:nowrap;", w: 13 }, { h: () => t3("Tedarikçi", "Supplier", "المورد"), v: it => escHtml(it.name || "—"), s: " font-weight:700;", w: 24 }, { h: () => t3("Kategori", "Category", "الفئة"), v: it => escHtml(_qcL(_supCat(it.cat))), w: 13 },
    { h: () => t3("Bölüm", "Section", "القسم"), v: it => escHtml(_qcDeptName(it.dept) || "—"), w: 12 }, { h: () => t3("Zamanında %", "On-time %", "في الميعاد %"), v: it => _qfFmt(it.otd || 0), w: 10 }, { h: () => t3("Kalite", "Quality", "الجودة"), v: it => _qfFmt(it.q || 0), w: 8 },
    { h: () => t3("Puan", "Score", "الدرجة"), v: it => _qfFmt(it.score || 0), s: " font-weight:900;", w: 9 }, { h: () => t3("Sınıf", "Grade", "الفئة"), v: it => `<span style="font-weight:900; color:${(SUP_G[it.grade] || SUP_G.D).c};">${it.grade}</span>`, w: 11 } ],
  xrow: it => ({ [t3("Dönem", "Period", "الفترة")]: _qcYm(it.date).replace("_", "-"), [t3("Bölüm", "Section", "القسم")]: _qcDeptName(it.dept), [t3("Tedarikçi", "Supplier", "المورد")]: it.name || "", [t3("Kategori", "Category", "الفئة")]: _qcL(_supCat(it.cat)), [t3("Toplam teslimat", "Total deliveries", "إجمالي التسليمات")]: it.deliv || 0, [t3("Zamanında teslimat", "On-time deliveries", "تسليمات في الميعاد")]: it.onTime || 0, [t3("Zamanında %", "On-time %", "في الميعاد %")]: it.otd || 0, [t3("Kalite puanı", "Quality score", "درجة الجودة")]: it.q || 0, [t3("Uyum puanı", "Compliance score", "درجة الالتزام")]: it.c || 0, [t3("Servis puanı", "Service score", "درجة الخدمة")]: it.s || 0, [t3("Fiyat puanı", "Price score", "درجة السعر")]: it.p || 0, [t3("Toplam puan", "Total score", "الدرجة الكلية")]: it.score || 0, [t3("Sınıf", "Grade", "الفئة")]: it.grade || "", [t3("Not", "Note", "ملاحظة")]: it.note || "" }),
  states: [ "A", "B", "C", "D" ].map(g => [ g, () => _qcL(SUP_G[g]) ]), state: it => it.grade,
  hay: it => [ it.name, it.note, _qcL(_supCat(it.cat)) ].join(" "),
  extra: l => {
    const m = {}; l.forEach(x => { const o = m[x.name] || (m[x.name] = { n: 0, s: 0, otd: 0, q: 0 }); o.n++; o.s += x.score || 0; o.otd += x.otd || 0; o.q += x.q || 0; });
    const keys = Object.keys(m).sort((a, b) => m[b].s / m[b].n - m[a].s / m[a].n);
    return keys.length > 1 ? `${_qgTitle("🏆", t3("Tedarikçi Sıralaması", "Supplier Ranking", "ترتيب الموردين"))}${keys.map((k, i) => { const o = m[k], sc = o.s / o.n, G = SUP_G[_supGrade(sc)]; return `<div style="display:flex; align-items:center; gap:8px; margin:4px 0; font-size:11.5px;"><span style="width:22px; font-weight:900; color:#64748B;">${i + 1}</span><span style="width:150px; font-weight:700; overflow-wrap:anywhere;">${escHtml(k)}</span><div style="flex:1; background:#F1F5F9; border-radius:4px; height:14px;"><div style="width:${Math.min(100, sc)}%; height:100%; border-radius:4px; background:${G.c};"></div></div><b style="width:46px; text-align:end; color:${G.c};">${_qfFmt(sc)}</b></div>`; }).join("")}` : "";
  },
  method: () => t3("Yöntem: puan = Σ (ağırlık × kriter puanı) / 100. Ağırlıklar: kalite 40, teslimat 25, uyum 15, servis 10, fiyat 10. Teslimat puanı = zamanında teslimat % (zamanında / toplam × 100). Kalite puanı muayene kayıtlarından (kabul / toplam × 100) hesaplanabilir. Sınıf: A ≥ 90, B 75–89,9, C 60–74,9, D < 60 (riskli).", "Method: score = Σ (weight × criterion score) / 100. Weights: quality 40, delivery 25, compliance 15, service 10, price 10. Delivery score = on-time % (on-time / total × 100). The quality score can be calculated from inspection records (accepted / total × 100). Grade: A ≥ 90, B 75–89.9, C 60–74.9, D < 60 (at risk).", "الطريقة: الدرجة = Σ (الوزن × درجة المعيار) / 100. الأوزان: الجودة 40، التسليم 25، الالتزام 15، الخدمة 10، السعر 10. درجة التسليم = نسبة التسليم في الميعاد (في الميعاد / الإجمالي × 100). درجة الجودة تتحسب من سجلات الفحص (المقبول / الإجمالي × 100). الفئة: A ≥ 90، B 75–89.9، C 60–74.9، D < 60 (خطر)."),
  pdf: it => {
    const sc = _supSc(it), score = _supScore(sc), g = _supGrade(score), G = SUP_G[g], esc = escHtml;
    const rows = SUP_W.map(x => `<tr><td style="${_qcTD} font-weight:700;">${esc(_qcL(x))}</td><td style="${_qcTD}">${x.w} %</td><td style="${_qcTD}">${_qfFmt(sc[x.k])}</td><td style="${_qcTD} font-weight:900;">${_qfFmt(x.w * sc[x.k] / 100)}</td></tr>`).join("");
    return `${_qgHead(QG.sup, it, "Tedarikçi Puan Kartı", "Supplier Scorecard", "بطاقة تقييم المورد", [ it.name, _qcDeptName(it.dept) ].filter(Boolean).join(" · "))}${_pdfKpiBandHtml([ { label: t3("Toplam Puan", "Total Score", "الدرجة الكلية"), val: _qfFmt(score), color: G.c }, { label: t3("Sınıf", "Grade", "الفئة"), val: g, color: G.c }, { label: t3("Zamanında Teslimat", "On-time Delivery", "التسليم في الميعاد"), val: _qfFmt(sc.d) + " %", sub: (it.onTime || 0) + " / " + (it.deliv || 0) }, { label: t3("Kalite", "Quality", "الجودة"), val: _qfFmt(sc.q) } ], { narrow: true })}
      ${_qgInfoTable([ [ [ t3("Tedarikçi", "Supplier", "المورد"), it.name ], [ t3("Kategori", "Category", "الفئة"), _qcL(_supCat(it.cat)) ], [ t3("Dönem", "Period", "الفترة"), _qcMonLbl(_qcYm(it.date)) ], [ t3("Bölüm", "Section", "القسم"), _qcDeptName(it.dept) ] ] ])}
      ${_qgTitle("⭐", t3("Kriterler", "Criteria", "المعايير"))}<table style="width:100%; border-collapse:collapse; table-layout:fixed;"><colgroup><col style="width:46%"><col style="width:16%"><col style="width:18%"><col style="width:20%"></colgroup><thead><tr><th style="${_qcTH}">${t3("Kriter", "Criterion", "المعيار")}</th><th style="${_qcTH}">${t3("Ağırlık", "Weight", "الوزن")}</th><th style="${_qcTH}">${t3("Puan", "Score", "الدرجة")}</th><th style="${_qcTH}">${t3("Katkı", "Contribution", "المساهمة")}</th></tr></thead><tbody>${rows}</tbody></table>
      ${_qgTitle("🧮", t3("Hesap", "Calculation", "الحساب"))}<div style="border:1px solid #CBD5E1; border-radius:8px; padding:10px 14px; font-size:13px; line-height:1.8;">${SUP_W.map(x => x.w + " % × " + _qfFmt(sc[x.k])).join(" + ")} = <b>${_qfFmt(score)}</b></div>
      ${_qgBanner(G.c, esc(_qcL(G)))}${_qcNoteHtml(it.note)}<div style="margin-top:10px; font-size:10.5px; color:#64748B; line-height:1.5;">${QG.sup.method()}</div>${_qcFoot()}`;
  }
}, [ "iplik", "orgu", "boya", "baski", "nakis", "konfeksiyon" ]);

// ═══ YARDIM VE REHBER İÇERİĞİ (28.11.2026) ═══ her modül için: kısa açıklama, ne işe yarar, neden, adımlar, sonucu okuma, örnek, bağlantı, terimler (TR/EN/AR).
// Help content per module: short line, what, why, steps, how to read, example, links and glossary terms (TR/EN/AR). Yeni modül eklerken buraya da QC_HELP[anahtar] eklenir.
// ═══ SAAT YÖNÜNDE KONTROL (29.11.2026) ═══ hazır giyim ürününü her parçada aynı sırayla, saat yönünde (başlangıç noktasına dönene kadar) adım adım kontrol eden yöntem.
// Kayıt: ürün tipi (T-shirt / pantolon), kontrol edilen parça adedi, adım başına hata adedi. DHU = toplam hata × 100 / kontrol edilen parça. Hata yoksa HATASIZ, varsa HATALI.
// Garment inspection done in the same clockwise order on every piece until the start point is reached. DHU = total defects × 100 / pieces checked.
const CKW_PROD = [
  { k: "tee", tr: "T-shirt / üst giyim", en: "T-shirt / top", ar: "تي شيرت / ملابس علوية", steps: [
    { k: "gen", n: [ "Genel görünüm", "Overall appearance", "المظهر العام" ], c: [ "Ürünü cansız mankene giydirin; yoksa omuzlardan tutup ön ve arka yüzü kontrol edin: form, renk uyumu, leke, kirlilik, genel duruş.", "Put the product on a mannequin; if none, hold it by the shoulders and check front and back: shape, colour match, stains, dirt, overall look.", "ألبس المنتج على مانيكان؛ ولو مفيش امسكه من الكتف وشوف الوش والضهر: الشكل، توافق اللون، البقع، الاتساخ، المظهر العام." ] },
    { k: "mod", n: [ "Model detay", "Model details", "تفاصيل الموديل" ], c: [ "Düz masaya yatırın; teknik föy ve onaylı numuneye göre baskı, nakış, arma, etiket ve aksesuar yerlerini; bakım etiketi ve elyaf içeriğini; fiyat barkodu ile iç barkod bilgisini karşılaştırın.", "Lay it flat on the table; check print, embroidery, badge, label and trim positions against the tech pack and approved sample; compare care label and fibre content; match the price barcode with the inner barcode.", "حطه على الترابيزة مفرود؛ قارن أماكن الطباعة والتطريز والشعار والليبل والإكسسوار بالتك باك والعينة المعتمدة؛ وليبل الغسيل ونسبة الألياف؛ وباركود السعر مع الباركود الداخلي." ] },
    { k: "yaka", n: [ "Yaka", "Collar", "الياقة" ], pt: [ 100, 26 ], c: [ "Yaka formu ve simetrisi, ribana boyu ve duruşu, yaka ile beden renk farkı, boyun dikişi, düğme / pat.", "Collar shape and symmetry, rib length and lie, colour difference between collar and body, neck seam, button / placket.", "شكل الياقة وتماثلها، طول الريبانة ووقفتها، فرق اللون بين الياقة والبدن، خياطة الرقبة، الزرار / البلاكيت." ] },
    { k: "solom", n: [ "Sol omuz", "Left shoulder", "الكتف الشمال" ], pt: [ 128, 34 ], c: [ "Omuz dikişi düz ve eşit mi; kasılma, dalgalanma, sökük, atlama; omuz bandı yerinde mi.", "Is the shoulder seam straight and even; puckering, waviness, open seam, skipped stitch; is the shoulder tape in place.", "خياطة الكتف مستقيمة ومتساوية؛ تجعيد، تموج، فتق، غرزة ناقصة؛ وشريط الكتف في مكانه." ] },
    { k: "solke", n: [ "Sol kol evi", "Left armhole", "حلقة الكم الشمال" ], pt: [ 146, 78 ], c: [ "Kol evi dikişinde kasılma, büzülme, kıvrım, sökük; kol ile beden uyumu.", "Puckering, gathering, folds or open seam at the armhole; fit of sleeve to body.", "تجعيد أو تجميع أو ثنيات أو فتق في حلقة الكم؛ وتوافق الكم مع البدن." ] },
    { k: "solk", n: [ "Sol kol", "Left sleeve", "الكم الشمال" ], pt: [ 160, 54 ], c: [ "Kol boyu ve duruşu, burulma, leke, kumaş hatası, baskı / nakış varsa kalitesi.", "Sleeve length and lie, twisting, stains, fabric defects, quality of print / embroidery if any.", "طول الكم ووقفته، التواء، بقع، عيوب القماش، وجودة الطباعة / التطريز لو موجود." ] },
    { k: "solko", n: [ "Sol kol ağzı", "Left cuff / sleeve hem", "فتحة الكم الشمال" ], pt: [ 174, 72 ], c: [ "Kol ağzı genişliği, ribana veya kıvırma dikişi, dikiş düzgünlüğü, iplik ucu, simetri.", "Cuff width, rib or hem stitching, stitch evenness, loose threads, symmetry.", "عرض فتحة الكم، الريبانة أو خياطة الكسرة، انتظام الغرز، خيوط زيادة، التماثل." ] },
    { k: "solyan", n: [ "Sol yan", "Left side", "الجنب الشمال" ], pt: [ 142, 125 ], c: [ "Yan dikişi düz mü, burulma ve kasılma var mı; etiket dikişi, boy.", "Is the side seam straight; twisting or puckering; label stitching, length.", "الخياطة الجانبية مستقيمة؛ التواء أو تجعيد؛ خياطة الليبل، الطول." ] },
    { k: "etek", n: [ "Alt kenar (etek)", "Bottom hem", "الحافة السفلية (الذيل)" ], pt: [ 100, 176 ], c: [ "Etek kıvırması: derinlik eşit mi, dikiş atlaması, sökük, dalgalanma; boy simetrisi.", "Hem: even depth, skipped stitches, open seam, waviness; length symmetry.", "الكسرة: العمق متساوي، غرز ناقصة، فتق، تموج؛ وتماثل الطول." ] },
    { k: "sagyan", n: [ "Sağ yan", "Right side", "الجنب اليمين" ], pt: [ 58, 125 ], c: [ "Yan dikişi düz mü, burulma ve kasılma var mı; sol yan ile boy farkı.", "Is the side seam straight; twisting or puckering; length difference against the left side.", "الخياطة الجانبية مستقيمة؛ التواء أو تجعيد؛ فرق الطول عن الجنب الشمال." ] },
    { k: "sagk", n: [ "Sağ kol", "Right sleeve", "الكم اليمين" ], pt: [ 40, 54 ], c: [ "Kol boyu ve duruşu, burulma, leke, kumaş hatası; sol kolla aynı mı.", "Sleeve length and lie, twisting, stains, fabric defects; same as the left sleeve.", "طول الكم ووقفته، التواء، بقع، عيوب القماش؛ ومتطابق مع الكم الشمال." ] },
    { k: "sagko", n: [ "Sağ kol ağzı", "Right cuff / sleeve hem", "فتحة الكم اليمين" ], pt: [ 26, 72 ], c: [ "Kol ağzı genişliği, dikiş düzgünlüğü, iplik ucu; sol kol ağzıyla simetri.", "Cuff width, stitch evenness, loose threads; symmetry with the left cuff.", "عرض فتحة الكم، انتظام الغرز، خيوط زيادة؛ وتماثل مع فتحة الكم الشمال." ] },
    { k: "sagke", n: [ "Sağ kol evi", "Right armhole", "حلقة الكم اليمين" ], pt: [ 54, 78 ], c: [ "Kol evi dikişinde kasılma, büzülme, kıvrım, sökük; sol kol evi ile aynı duruş.", "Puckering, gathering, folds or open seam at the armhole; same lie as the left armhole.", "تجعيد أو تجميع أو ثنيات أو فتق في حلقة الكم؛ ونفس وقفة حلقة الكم الشمال." ] },
    { k: "sagom", n: [ "Sağ omuz", "Right shoulder", "الكتف اليمين" ], pt: [ 72, 34 ], c: [ "Omuz dikişi düz ve eşit mi; kasılma, sökük, atlama; sol omuzla aynı mı. Başlangıç noktasına döndünüz.", "Is the shoulder seam straight and even; puckering, open seam, skipped stitch; same as the left shoulder. You are back at the start point.", "خياطة الكتف مستقيمة ومتساوية؛ تجعيد، فتق، غرزة ناقصة؛ ومتطابقة مع الكتف الشمال. رجعت لنقطة البداية." ] },
    { k: "on", n: [ "Ön yüzey ve detay", "Front surface and detail", "سطح الوش والتفاصيل" ], c: [ "Ön yüzü üste düz yatırın; yukarıdan aşağıya kumaş hatası, leke, baskı / nakış kalitesi, düğme, fermuar, rivet ve diğer detayların işlevini kontrol edin.", "Lay the front face up; from top to bottom check fabric defects, stains, print / embroidery quality, and the function of buttons, zips, rivets and other details.", "حط الوش لفوق مفرود؛ من فوق لتحت شوف عيوب القماش والبقع وجودة الطباعة / التطريز ووظيفة الأزرار والسوست والريفت وباقي التفاصيل." ] },
    { k: "arka", n: [ "Arka yüzey ve detay", "Back surface and detail", "سطح الضهر والتفاصيل" ], c: [ "Ürünü arkaya çevirin, masaya yatırın; model detaylarını, kalitelerini ve işlevlerini yukarıdan aşağıya kontrol edin.", "Turn the product over and lay it flat; check the model details, their quality and function from top to bottom.", "اقلب المنتج على الضهر وفرده على الترابيزة؛ وافحص تفاصيل الموديل وجودتها ووظيفتها من فوق لتحت." ] },
    { k: "sim", n: [ "Simetri", "Symmetry", "التماثل" ], c: [ "Ürünü ortadan katlayarak veya ölçerek sol ve sağı karşılaştırın: omuz, kol, yan ve etek boyları, yaka ortası.", "Fold the product in the middle or measure it and compare left and right: shoulder, sleeve, side and hem lengths, collar centre.", "اطبق المنتج من النص أو قيسه وقارن الشمال باليمين: الكتف والكم والجنب وطول الذيل ومنتصف الياقة." ] },
    { k: "ic", n: [ "İç yüzey", "Inside", "الداخل" ], c: [ "Ürünü ters çevirin: iplik uçları, iç dikişler, yapışkan / ara astar, yabancı madde, iğne kalıntısı, leke; etiketin okunurluğu.", "Turn the product inside out: loose threads, inner seams, fusing / interlining, foreign matter, needle fragments, stains; legibility of the label.", "اقلب المنتج: خيوط زيادة، الخياطة الداخلية، الفيوزينج / البطانة، أجسام غريبة، بقايا إبر، بقع؛ ووضوح الليبل." ] }
  ] },
  { k: "pant", tr: "Pantolon / alt giyim", en: "Trousers / bottom", ar: "بنطلون / ملابس سفلية", steps: [
    { k: "gen", n: [ "Genel görünüm", "Overall appearance", "المظهر العام" ], c: [ "Ürünü cansız mankene giydirin; yoksa bel kısmından tutup ön ve arka yüzü kontrol edin: form, renk uyumu, leke, kirlilik.", "Put the product on a mannequin; if none, hold it by the waist and check front and back: shape, colour match, stains, dirt.", "ألبس المنتج على مانيكان؛ ولو مفيش امسكه من الوسط وشوف الوش والضهر: الشكل، توافق اللون، البقع، الاتساخ." ] },
    { k: "mod", n: [ "Model detay", "Model details", "تفاصيل الموديل" ], c: [ "Düz masaya yatırın; teknik föy ve onaylı numuneye göre baskı, nakış, arma, etiket, cep ve aksesuar yerlerini; bakım etiketi ve elyaf içeriğini; fiyat barkodu ile iç barkod bilgisini karşılaştırın.", "Lay it flat on the table; check print, embroidery, badge, label, pocket and trim positions against the tech pack and approved sample; compare care label and fibre content; match the price barcode with the inner barcode.", "حطه على الترابيزة مفرود؛ قارن أماكن الطباعة والتطريز والشعار والليبل والجيب والإكسسوار بالتك باك والعينة المعتمدة؛ وليبل الغسيل ونسبة الألياف؛ وباركود السعر مع الباركود الداخلي." ] },
    { k: "kemer", n: [ "Kemer", "Waistband", "الحزام (الوسط)" ], pt: [ 100, 22 ], c: [ "Kemer genişliği ve simetrisi, lastik / bağcık, kemer içi, kemer–gövde dikişi, düğme / kopça işlevi.", "Waistband width and symmetry, elastic / drawcord, inside of waistband, waistband-to-body seam, function of button / hook.", "عرض الحزام وتماثله، الأستيك / الرباط، داخل الحزام، خياطة الحزام بالبدن، وظيفة الزرار / الكبسولة." ] },
    { k: "onag", n: [ "Ön ağ", "Front rise", "الفتحة الأمامية" ], pt: [ 100, 56 ], c: [ "Ön ağ dikişi düz mü; fermuar / düğme çalışıyor mu, kapak yatıyor mu, ağ patlağı, kasılma.", "Is the front rise seam straight; do the zip / buttons work, does the flap lie flat; open crotch, puckering.", "خياطة الفتحة الأمامية مستقيمة؛ السوست / الأزرار شغالة، والغطاء مفرود؛ فتق أو تجعيد." ] },
    { k: "arkaag", n: [ "Arka ağ", "Back rise", "الفتحة الخلفية" ], pt: [ 100, 78 ], c: [ "Arka ağ dikişi düz ve sağlam mı; çift dikiş, sökük, kasılma, burulma.", "Is the back rise seam straight and strong; double stitching, open seam, puckering, twisting.", "خياطة الفتحة الخلفية مستقيمة وقوية؛ غرزة مزدوجة، فتق، تجعيد، التواء." ] },
    { k: "solyan", n: [ "Sol yan dikiş", "Left side seam", "الخياطة الجانبية الشمال" ], pt: [ 150, 110 ], c: [ "Yan dikiş düz mü, burulma ve kasılma var mı; cep ağzı ve cep dikişi.", "Is the side seam straight; twisting or puckering; pocket opening and pocket stitching.", "الخياطة الجانبية مستقيمة؛ التواء أو تجعيد؛ فتحة الجيب وخياطته." ] },
    { k: "solpaca", n: [ "Sol paça", "Left leg opening", "فتحة الرجل الشمال" ], pt: [ 132, 200 ], c: [ "Paça ağzı dikişi: derinlik eşit mi, atlama, sökük; paça boyu ve kıvrım.", "Leg hem: even depth, skipped stitches, open seam; leg length and fold.", "كسرة الرجل: العمق متساوي، غرز ناقصة، فتق؛ طول الرجل والثنية." ] },
    { k: "solic", n: [ "Sol iç dikiş", "Left inseam", "الخياطة الداخلية الشمال" ], pt: [ 114, 140 ], c: [ "İç bacak dikişi düz mü; burulma, kasılma, sökük; çatal birleşimi.", "Is the inseam straight; twisting, puckering, open seam; crotch junction.", "خياطة الرجل من جوه مستقيمة؛ التواء، تجعيد، فتق؛ وملتقى الشنكل." ] },
    { k: "sagic", n: [ "Sağ iç dikiş", "Right inseam", "الخياطة الداخلية اليمين" ], pt: [ 86, 140 ], c: [ "İç bacak dikişi düz mü; burulma, kasılma, sökük; sol iç dikişle aynı mı.", "Is the inseam straight; twisting, puckering, open seam; same as the left inseam.", "خياطة الرجل من جوه مستقيمة؛ التواء، تجعيد، فتق؛ ومتطابقة مع الشمال." ] },
    { k: "sagpaca", n: [ "Sağ paça", "Right leg opening", "فتحة الرجل اليمين" ], pt: [ 68, 200 ], c: [ "Paça ağzı dikişi: derinlik eşit mi, atlama, sökük; sol paça ile boy farkı.", "Leg hem: even depth, skipped stitches, open seam; length difference against the left leg.", "كسرة الرجل: العمق متساوي، غرز ناقصة، فتق؛ فرق الطول عن الرجل الشمال." ] },
    { k: "sagyan", n: [ "Sağ yan dikiş", "Right side seam", "الخياطة الجانبية اليمين" ], pt: [ 50, 110 ], c: [ "Yan dikiş düz mü, burulma ve kasılma var mı; cep dikişi; sol yan ile aynı mı. Başlangıç noktasına döndünüz.", "Is the side seam straight; twisting or puckering; pocket stitching; same as the left side. You are back at the start point.", "الخياطة الجانبية مستقيمة؛ التواء أو تجعيد؛ خياطة الجيب؛ ومتطابقة مع الشمال. رجعت لنقطة البداية." ] },
    { k: "on", n: [ "Ön yüzey ve detay", "Front surface and detail", "سطح الوش والتفاصيل" ], c: [ "Ön yüzü üste düz yatırın; yukarıdan aşağıya kumaş hatası, leke, baskı / nakış kalitesi, cep, düğme, fermuar, rivet ve diğer detayların işlevini kontrol edin.", "Lay the front face up; from top to bottom check fabric defects, stains, print / embroidery quality, and the function of pockets, buttons, zips, rivets and other details.", "حط الوش لفوق مفرود؛ من فوق لتحت شوف عيوب القماش والبقع وجودة الطباعة / التطريز ووظيفة الجيوب والأزرار والسوست والريفت وباقي التفاصيل." ] },
    { k: "arka", n: [ "Arka yüzey ve detay", "Back surface and detail", "سطح الضهر والتفاصيل" ], c: [ "Ürünü arkaya çevirin, masaya yatırın; cep, nakış, arma gibi model detaylarını, kalitelerini ve işlevlerini yukarıdan aşağıya kontrol edin.", "Turn the product over and lay it flat; check model details such as pockets, embroidery and badges, their quality and function from top to bottom.", "اقلب المنتج على الضهر وفرده على الترابيزة؛ وافحص تفاصيل الموديل زي الجيوب والتطريز والشعار وجودتها ووظيفتها من فوق لتحت." ] },
    { k: "sim", n: [ "Simetri", "Symmetry", "التماثل" ], c: [ "Ürünü ortadan katlayarak sol ve sağ bacağı karşılaştırın: paça boyu, genişlik, cep yüksekliği, kemer.", "Fold the product in the middle and compare the left and right legs: leg length, width, pocket height, waistband.", "اطبق المنتج من النص وقارن الرجل الشمال باليمين: طول الرجل والعرض وارتفاع الجيب والحزام." ] },
    { k: "ic", n: [ "İç yüzey", "Inside", "الداخل" ], c: [ "Ürünü ters çevirin: iplik uçları, iç dikişler, cep torbaları, yabancı madde, iğne kalıntısı, leke; etiketin okunurluğu.", "Turn the product inside out: loose threads, inner seams, pocket bags, foreign matter, needle fragments, stains; legibility of the label.", "اقلب المنتج: خيوط زيادة، الخياطة الداخلية، شنط الجيوب، أجسام غريبة، بقايا إبر، بقع؛ ووضوح الليبل." ] }
  ] }
];
const _ckwProd = k => CKW_PROD.find(p => p.k === k) || CKW_PROD[0];
const _ckwSteps = pk => _ckwProd(pk).steps;
// Ürünün çizimi: saat yönünde sıra numaralı noktalar (ön yüz, giyen kişinin solu çizimin sağındadır)
function _ckwMapSvg(pk) {
  const steps = _ckwSteps(pk), body = pk === "pant"
    ? "M55 14 L145 14 L151 46 L153 206 L113 206 L100 72 L87 206 L47 206 L49 46 Z"
    : "M62 30 L86 24 Q100 40 114 24 L138 30 L182 60 L160 86 L142 72 L142 176 L58 176 L58 72 L40 86 L18 60 Z";
  const vb = pk === "pant" ? "0 0 200 220" : "0 0 200 190";
  const dots = steps.map((s, i) => s.pt ? `<g><circle cx="${s.pt[0]}" cy="${s.pt[1]}" r="7.5" fill="#C2410C"/><text x="${s.pt[0]}" y="${s.pt[1] + 3.2}" text-anchor="middle" font-size="9" font-weight="800" fill="#fff">${i + 1}</text></g>` : "").join("");
  return `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" style="width:100%; max-width:230px; height:auto;" role="img" aria-label="${escHtml(t3("Saat yönünde kontrol sırası", "Clockwise inspection order", "ترتيب الفحص في اتجاه عقارب الساعة"))}"><path d="${body}" fill="#E2E8F0" stroke="#64748B" stroke-width="2" stroke-linejoin="round"/>${dots}</svg>`;
}
const _ckwTot = s => (s || []).reduce((a, x) => a + (x.n || 0), 0);
const _ckwDhu = it => it.pcs > 0 ? _ckwTot(it.s) * 100 / it.pcs : 0;
function _ckwRowHtml(st, i, val) {
  val = val || {};
  const n = val.n || 0;
  return `<div class="ckw-row${n > 0 ? " bad" : ""}" data-k="${st.k}"><div class="ckw-h"><span class="ckw-no">${i + 1}</span><b>${escHtml(_qcLang(st.n))}</b></div><div class="ug-muted ckw-t">${escHtml(_qcLang(st.c))}</div>
    <div class="ckw-in"><label><span>${t3("Hata adedi", "Defects", "عدد العيوب")}</span><input class="ug-in ckw-n" type="number" min="0" step="1" inputmode="numeric" value="${n || 0}" oninput="ckwCalc()"></label>
    <label class="ckw-d"><span>${t3("Hata (kısa yazın)", "Defect (short note)", "العيب (ملاحظة قصيرة)")}</span><input class="ug-in ckw-dt" value="${escHtml(val.t || "")}" autocomplete="off"></label></div></div>`;
}
function _ckwRowsHtml(pk, saved) {
  const m = {}; (saved || []).forEach(x => { m[x.k] = x; });
  return _ckwSteps(pk).map((st, i) => _ckwRowHtml(st, i, m[st.k])).join("");
}
function _ckwReadRows() {
  return Array.from(document.querySelectorAll("#ck-rows .ckw-row")).map(e => ({ k: e.getAttribute("data-k"), n: Math.max(0, Math.floor(_qgNum(e.querySelector(".ckw-n").value))), t: e.querySelector(".ckw-dt").value.trim(), el: e }));
}
function ckwProd() {
  const old = _ckwReadRows().filter(r => r.n > 0 || r.t).map(r => ({ k: r.k, n: r.n, t: r.t })), pk = _qcV("ck-prod");
  document.getElementById("ck-map").innerHTML = _ckwMapSvg(pk); document.getElementById("ck-rows").innerHTML = _ckwRowsHtml(pk, old); ckwCalc();
}
function ckwCalc() {
  const box = document.getElementById("ck-sum"); if (!box) return null;
  const rows = _ckwReadRows(), pcs = Math.floor(_qgNum(_qcV("ck-pcs"))), tot = rows.reduce((a, r) => a + r.n, 0);
  rows.forEach(r => r.el.classList.toggle("bad", r.n > 0));
  if (pcs < 1) { box.innerHTML = `<div class="ug-muted">${t3("Kontrol edilen parça adedini yazın; DHU otomatik hesaplanır.", "Enter the number of pieces checked; DHU is calculated automatically.", "اكتب عدد القطع اللي اتفحصت؛ الـ DHU بيتحسب لوحده.")}</div>`; return null; }
  const dhu = tot * 100 / pcs, top = rows.filter(r => r.n > 0).sort((a, b) => b.n - a.n)[0], pk = _qcV("ck-prod"), nm = top ? _qcLang(_ckwSteps(pk).find(s => s.k === top.k).n) : "";
  box.innerHTML = `<div class="qc-plan"><div><small>${t3("Kontrol edilen", "Pieces checked", "القطع المفحوصة")}</small><b>${pcs}</b></div><div><small>${t3("Toplam hata", "Total defects", "إجمالي العيوب")}</small><b>${tot}</b></div><div class="${tot ? "fail" : "pass"}"><small>DHU</small><b>${_qfFmt(dhu)}</b><small>${t3("100 parçada hata", "defects per 100 pieces", "عيب لكل 100 قطعة")}</small></div></div>
    <div class="ug-muted" style="margin-bottom:6px;">DHU = ${tot} × 100 / ${pcs} = ${_qfFmt(dhu)}${top ? " · " + t3("En çok hata", "Most defects", "أكتر عيوب") + ": " + escHtml(nm) + " (" + top.n + ")" : ""}</div>
    <div class="qc-verdict ${tot ? "fail" : "pass"}">${tot ? "⚠️ " + t3("HATALI — hatalar giderilmeden sevk edilmez", "DEFECTIVE — not shipped until the defects are fixed", "فيه عيوب — ما بيتشحنش قبل ما العيوب تتصلح") : "✅ " + t3("HATASIZ", "NO DEFECTS", "من غير عيوب")}</div>`;
  return { pcs: pcs, tot: tot, dhu: dhu };
}
_qgRegister("ckw", {
  ic: "🕒", tab: [ "Saat Yönünde Kontrol", "Clockwise Inspection", "الفحص في اتجاه عقارب الساعة" ], file: "Saat_Yonunde_Kontrol", rep: { tr: "Saat Yönünde Kontrol Raporu", en: "Clockwise Inspection Report", ar: "تقرير الفحص في اتجاه عقارب الساعة" },
  sheet: () => t3("Saat Yönünde", "Clockwise", "اتجاه الساعة"),
  newTitle: () => t3("Yeni Saat Yönünde Kontrol", "New Clockwise Inspection", "فحص جديد في اتجاه الساعة"),
  title: it => it.style || t3("Saat yönünde kontrol", "Clockwise inspection", "فحص اتجاه الساعة"), name: it => it.style || "ckw",
  blank: dept => ({ date: _qcToday(), dept: dept, prod: "tee", s: [] }),
  form: v => { const pk = v.prod || "tee"; return `<div class="ug-form">${_qgSel(t3("Ürün tipi", "Product type", "نوع المنتج"), "ck-prod", CKW_PROD.map(p => [ p.k, _qcL(p) ]), pk, 'onchange="ckwProd()"')}${_qgIn(t3("Stil / Model *", "Style / Model *", "الاستايل / الموديل *"), "ck-style", v.style, 'autocomplete="off"')}
      ${_qgIn(t3("Sipariş (PO)", "Order (PO)", "الأوردر (PO)"), "ck-po", v.po, 'autocomplete="off"')}${_qgIn(t3("Müşteri", "Customer", "العميل"), "ck-cust", v.customer, 'autocomplete="off"')}
      ${_qgIn(t3("Sorumlu (bölüm / hat sorumlusu)", "Responsible person (section / line)", "المسؤول (القسم / الخط)"), "ck-resp", v.resp, 'autocomplete="off" placeholder="' + escHtml(t3("Kontrol edilen bölümden kim sorumluysa", "Whoever is responsible for the checked section", "المسؤول عن القسم اللي اتفحص")) + '"')}
      ${_qgIn(t3("Kontrol edilen parça adedi *", "Pieces checked *", "عدد القطع المفحوصة *"), "ck-pcs", v.pcs, 'type="number" min="1" step="1" inputmode="numeric" oninput="ckwCalc()"')}</div>
    <div class="ug-sec"><h4>🧭 ${t3("Kontrol sırası (saat yönü)", "Inspection order (clockwise)", "ترتيب الفحص (اتجاه الساعة)")}</h4>
      <div class="ckw-top"><div id="ck-map">${_ckwMapSvg(pk)}</div><div class="ug-muted">${t3("Her parçayı aynı sırayla, saat yönünde kontrol edin: yakadan (veya kemerden) başlayın, ürünün çevresini dolaşıp başlangıç noktasına dönün; sonra ön yüz, arka yüz, simetri ve iç yüzü bakın. Çizimdeki numaralar aşağıdaki adım numaralarıdır. Sol / sağ, ürünü giyen kişiye göredir. Hata bulduğunuz adıma adedini ve kısa tanımını yazın; hata yoksa 0 bırakın.", "Check every piece in the same order, clockwise: start at the collar (or waistband), go around the product back to the start point; then look at the front, back, symmetry and inside. The numbers on the drawing are the step numbers below. Left / right is from the wearer's side. Enter the count and a short description at the step where you find a defect; leave 0 if there is none.", "افحص كل قطعة بنفس الترتيب في اتجاه الساعة: ابدأ من الياقة (أو الحزام) ودور حوالين المنتج لحد ما ترجع لنقطة البداية؛ وبعدين الوش والضهر والتماثل والداخل. الأرقام على الرسمة هي أرقام الخطوات تحت. اليمين والشمال حسب لابس المنتج. اكتب عدد العيوب ووصف قصير عند الخطوة اللي لقيت فيها عيب؛ واسيبها 0 لو مفيش.")}</div></div>
      <div id="ck-rows">${_ckwRowsHtml(pk, v.s)}</div></div>
    <div class="ug-sec"><h4>📊 ${t3("Sonuç", "Result", "النتيجة")}</h4><div id="ck-sum"></div></div><div class="ug-sec">${_qgTa(t3("Not", "Note", "ملاحظة"), "ck-note", v.note, 2)}</div>`; },
  after: () => ckwCalc(),
  read: old => {
    const style = _qcV("ck-style"); if (!style) { alert(t3("Stil / model zorunludur.", "Style / model is required.", "الاستايل / الموديل مطلوب.")); return null; }
    const pcs = Math.floor(_qgNum(_qcV("ck-pcs"))); if (pcs < 1) { alert(t3("Kontrol edilen parça adedini yazın.", "Enter the number of pieces checked.", "اكتب عدد القطع المفحوصة.")); return null; }
    const s = _ckwReadRows().filter(r => r.n > 0 || r.t).map(r => ({ k: r.k, n: r.n, t: r.t })), tot = _ckwTot(s);
    if (s.some(x => x.n > 0 && !x.t)) { alert(t3("Hata adedi yazdığınız her adıma kısa bir hata tanımı yazın.", "Write a short defect description for every step where you entered a defect count.", "اكتب وصف قصير للعيب في كل خطوة كتبت فيها عدد عيوب.")); return null; }
    return { prod: _qcV("ck-prod"), style: style, po: _qcV("ck-po"), customer: _qcV("ck-cust"), resp: _qcV("ck-resp"), pcs: pcs, s: s, total: tot, dhu: Math.round(tot * 1000 / pcs) / 10, fail: tot > 0, note: _qcV("ck-note") };
  },
  kpis: l => { const p = l.reduce((a, x) => a + (x.pcs || 0), 0), t = l.reduce((a, x) => a + _ckwTot(x.s), 0); return [ [ l.length, t3("Kontrol", "Inspections", "الفحوصات"), "#1A3660" ], [ l.filter(x => !x.fail).length, t3("Hatasız", "No defects", "من غير عيوب"), "#16A34A" ], [ l.filter(x => x.fail).length, t3("Hatalı", "Defective", "فيها عيوب"), "#DC2626" ], [ p ? _qfFmt(t * 100 / p) : "—", "DHU", "#EA580C" ] ]; },
  band: l => { const p = l.reduce((a, x) => a + (x.pcs || 0), 0), t = l.reduce((a, x) => a + _ckwTot(x.s), 0); return [ { label: t3("Kontrol", "Inspections", "الفحوصات"), val: l.length, sub: p + " " + t3("parça", "pieces", "قطعة") }, { label: t3("Hatasız", "No defects", "من غير عيوب"), val: l.filter(x => !x.fail).length, color: "#16A34A" }, { label: t3("Hatalı", "Defective", "فيها عيوب"), val: l.filter(x => x.fail).length, color: "#DC2626" }, { label: "DHU", val: p ? _qfFmt(t * 100 / p) : "—", color: "#EA580C" } ]; },
  card: it => _qgCard("ckw", it, { c: it.fail ? "#EA580C" : "#16A34A", title: escHtml(it.style || "—") + (it.po ? ` <span style="font-weight:600; color:#64748B;">· ${escHtml(it.po)}</span>` : ""), small: `📅 ${_qcDateLbl(it.date)} · 👕 ${escHtml(_qcL(_ckwProd(it.prod)))}${it.dept ? " · 🏷️ " + escHtml(_qcDeptName(it.dept)) : ""}${it.resp ? " · 👤 " + escHtml(it.resp) : ""}`,
    badges: _qgBadge(it.fail ? "⚠️ " + t3("HATALI", "DEFECTIVE", "فيه عيوب") : "✅ " + t3("HATASIZ", "NO DEFECTS", "من غير عيوب"), it.fail ? "#EA580C" : "#16A34A"), nums: [ [ t3("Parça", "Pieces", "قطع"), it.pcs || 0 ], [ "DHU", _qfFmt(_ckwDhu(it)) ] ] }),
  tile: l => "✅ " + l.filter(x => !x.fail).length + " · ⚠️ " + l.filter(x => x.fail).length,
  cols: [ { h: () => t3("Tarih", "Date", "التاريخ"), v: it => _qcDateLbl(it.date), s: " white-space:nowrap;", w: 11 }, { h: () => t3("Stil", "Style", "الاستايل"), v: it => escHtml(it.style || "—"), s: " font-weight:700;", w: 20 }, { h: () => t3("Ürün", "Product", "المنتج"), v: it => escHtml(_qcL(_ckwProd(it.prod))), w: 17 },
    { h: () => t3("Bölüm", "Section", "القسم"), v: it => escHtml(_qcDeptName(it.dept) || "—"), w: 13 }, { h: () => t3("Parça", "Pieces", "قطع"), v: it => it.pcs || 0, w: 8 }, { h: () => t3("Hata", "Defects", "عيوب"), v: it => _ckwTot(it.s), s: " font-weight:800;", w: 8 }, { h: () => "DHU", v: it => _qfFmt(_ckwDhu(it)), s: " font-weight:800;", w: 8 },
    { h: () => t3("Sonuç", "Result", "النتيجة"), v: it => it.fail ? "⚠️ " + t3("HATALI", "DEFECTIVE", "فيه عيوب") : "✅ " + t3("HATASIZ", "NO DEFECTS", "من غير عيوب"), s: " font-weight:900;", w: 15 } ],
  xrow: it => ({ [t3("Tarih", "Date", "التاريخ")]: it.date, [t3("Bölüm", "Section", "القسم")]: _qcDeptName(it.dept), [t3("Ürün tipi", "Product type", "نوع المنتج")]: _qcL(_ckwProd(it.prod)), [t3("Stil / Model", "Style / Model", "الاستايل / الموديل")]: it.style || "", [t3("Sipariş (PO)", "Order (PO)", "الأوردر (PO)")]: it.po || "", [t3("Müşteri", "Customer", "العميل")]: it.customer || "", [t3("Sorumlu", "Responsible", "المسؤول")]: it.resp || "",
    [t3("Kontrol edilen parça", "Pieces checked", "القطع المفحوصة")]: it.pcs || 0, [t3("Toplam hata", "Total defects", "إجمالي العيوب")]: _ckwTot(it.s), DHU: Math.round(_ckwDhu(it) * 10) / 10, [t3("Hatalı adımlar", "Defective steps", "الخطوات اللي فيها عيوب")]: (it.s || []).filter(x => x.n > 0).map(x => { const st = _ckwSteps(it.prod).find(z => z.k === x.k); return (st ? _qcLang(st.n) : x.k) + " (" + x.n + (x.t ? ": " + x.t : "") + ")"; }).join("; "), [t3("Sonuç", "Result", "النتيجة")]: it.fail ? t3("Hatalı", "Defective", "فيه عيوب") : t3("Hatasız", "No defects", "من غير عيوب"), [t3("Not", "Note", "ملاحظة")]: it.note || "", [t3("Kaydeden", "Recorded by", "سجّله")]: it.byName || it.by || "" }),
  states: [ [ "ok", () => t3("Hatasız", "No defects", "من غير عيوب") ], [ "bad", () => t3("Hatalı", "Defective", "فيه عيوب") ] ], state: it => it.fail ? "bad" : "ok",
  hay: it => [ it.style, it.po, it.customer, it.resp, it.note, (it.s || []).map(x => x.t).join(" ") ].join(" "),
  extra: l => {
    const m = {}; l.forEach(it => (it.s || []).forEach(x => { if (x.n > 0) { const key = it.prod + "|" + x.k, st = _ckwSteps(it.prod).find(z => z.k === x.k); m[key] = m[key] || { n: 0, nm: st ? _qcLang(st.n) : x.k }; m[key].n += x.n; } }));
    const keys = Object.keys(m).sort((a, b) => m[b].n - m[a].n).slice(0, 8), all = keys.reduce((a, k) => a + m[k].n, 0);
    return keys.length ? `${_qgTitle("🔍", t3("En Çok Hata Çıkan Adımlar", "Steps With Most Defects", "الخطوات الأكتر عيوباً"))}<table style="width:100%; border-collapse:collapse; table-layout:fixed;"><colgroup><col style="width:70%"><col style="width:30%"></colgroup><thead><tr><th style="${_qcTH}">${t3("Adım", "Step", "الخطوة")}</th><th style="${_qcTH}">${t3("Hata adedi", "Defects", "العيوب")}</th></tr></thead><tbody>${keys.map(k => `<tr><td style="${_qcTD} font-weight:700;">${escHtml(m[k].nm)}</td><td style="${_qcTD}">${m[k].n}${all ? " (" + Math.round(m[k].n * 100 / all) + "%)" : ""}</td></tr>`).join("")}</tbody></table>` : "";
  },
  method: () => t3("Yöntem: her parça aynı sırayla, saat yönünde, başlangıç noktasına dönene kadar kontrol edilir (yaka veya kemerden başlayıp çevreyi dolaşma, sonra ön yüz, arka yüz, simetri, iç yüz). DHU = toplam hata × 100 / kontrol edilen parça. Hata yoksa HATASIZ; hata varsa HATALI ve hatalar giderilmeden ürün sevk edilmez.", "Method: every piece is checked in the same order, clockwise, until the start point is reached (start at the collar or waistband and go around, then front, back, symmetry, inside). DHU = total defects × 100 / pieces checked. No defects: NO DEFECTS; otherwise DEFECTIVE and the product is not shipped until the defects are fixed.", "الطريقة: كل قطعة بتتفحص بنفس الترتيب في اتجاه الساعة لحد ما نرجع لنقطة البداية (من الياقة أو الحزام ونلف حوالين المنتج، وبعدين الوش والضهر والتماثل والداخل). DHU = إجمالي العيوب × 100 / القطع المفحوصة. من غير عيوب: بدون عيوب؛ ولو فيه عيوب: فيه عيوب ومبيتشحنش قبل ما العيوب تتصلح."),
  pdf: it => {
    const esc = escHtml, steps = _ckwSteps(it.prod), m = {}; (it.s || []).forEach(x => { m[x.k] = x; });
    const tot = _ckwTot(it.s), dhu = _ckwDhu(it), rows = steps.map((st, i) => { const x = m[st.k] || {}, bad = (x.n || 0) > 0;
      return `<tr><td style="${_qcTD} font-weight:800;">${i + 1}</td><td style="${_qcTD} font-weight:700;">${esc(_qcLang(st.n))}</td><td style="${_qcTD} font-weight:900; color:${bad ? "#C2410C" : "#16A34A"};">${bad ? x.n : "0"}</td><td style="${_qcTD}">${bad ? esc(x.t || "") : "✅"}</td></tr>`; });
    const cg = `<colgroup>${[ 8, 32, 12, 48 ].map(w => `<col style="width:${w}%">`).join("")}</colgroup>`, hd = `<thead><tr>${[ "#", t3("Adım", "Step", "الخطوة"), t3("Hata", "Defects", "عيوب"), t3("Hata tanımı", "Defect description", "وصف العيب") ].map(h => `<th style="${_qcTH}">${h}</th>`).join("")}</tr></thead>`;
    const tbls = []; for (let i = 0; i < rows.length; i += 9) tbls.push(`<table style="width:100%; border-collapse:collapse; table-layout:fixed; margin-bottom:6px;">${cg}${hd}<tbody>${rows.slice(i, i + 9).join("")}</tbody></table>`);
    return `${_qgHead(QG.ckw, it, "Saat Yönünde Kontrol Raporu", "Clockwise Inspection Report", "تقرير الفحص في اتجاه عقارب الساعة")}${_pdfKpiBandHtml([ { label: t3("Kontrol edilen", "Pieces checked", "القطع المفحوصة"), val: it.pcs || 0 }, { label: t3("Toplam hata", "Total defects", "إجمالي العيوب"), val: tot, color: tot ? "#DC2626" : "#16A34A" }, { label: "DHU", val: _qfFmt(dhu), color: _qcHex(!it.fail) }, { label: t3("Karar", "Decision", "القرار"), val: it.fail ? t3("HATALI", "DEFECTIVE", "فيه عيوب") : t3("HATASIZ", "NO DEFECTS", "بدون عيوب"), color: _qcHex(!it.fail) } ], { narrow: true })}
      ${_qgInfoTable([ [ [ t3("Stil / Model", "Style / Model", "الاستايل / الموديل"), it.style ], [ t3("Sipariş (PO)", "Order (PO)", "الأوردر (PO)"), it.po ], [ t3("Müşteri", "Customer", "العميل"), it.customer ], [ t3("Ürün tipi", "Product type", "نوع المنتج"), _qcL(_ckwProd(it.prod)) ] ],
        [ [ t3("Tarih", "Date", "التاريخ"), _qcDateLbl(it.date) ], [ t3("Üretim Bölümü", "Production Section", "قسم الإنتاج"), _qcDeptName(it.dept) ], [ t3("Sorumlu", "Responsible", "المسؤول"), it.resp ], [ t3("Kontrolü Yapan", "Inspector", "القائم بالفحص"), it.byName || it.by ] ] ])}
      ${_qgTitle("🕒", t3("Saat Yönünde Kontrol Adımları", "Clockwise Inspection Steps", "خطوات الفحص في اتجاه الساعة"))}${tbls.join("")}
      ${_qgBanner(_qcHex(!it.fail), it.fail ? "⚠️ " + t3("HATALI — hatalar giderilmeden sevk edilmez", "DEFECTIVE — not shipped until the defects are fixed", "فيه عيوب — مبيتشحنش قبل ما تتصلح") : "✅ " + t3("HATASIZ", "NO DEFECTS", "بدون عيوب"))}${_qcNoteHtml(it.note)}
      <div style="margin-top:10px; font-size:10.5px; color:#64748B; line-height:1.5;">${QG.ckw.method()}</div>${_qcFoot()}`;
  }
}, []);

const QC_HELP = {
  proc: {
    tr: { short: "Dikim sürerken hatayı kaynağında yakalar: her operasyondan saatte 7 parça alınır, trafik ışığı kartıyla (yeşil, sarı, kırmızı) hat yönetilir. Parti ve AQL yoktur.",
      what: "Hat sonu kontrolünü beklemeden, ürün dikim aşamasındayken yapılan kontroldür; hatalı parçanın bantta ilerleyip diğer operasyonlara girmesini ve tamir (rework) maliyetini önler. Dikim Proses Kontrol Formu'nun (NQP.SW.FRM.03.01) portaldaki karşılığıdır: her satır bir operasyon ve operatördür; her saat diliminde alınan 7 parçadan kaçının hatalı çıktığını seçersiniz. Portal kartı, toplam hatayı ve kararı kendisi verir.",
      why: "Hata bitmiş üründe değil, oluştuğu operasyonda yakalanırsa düzeltmesi ucuzdur ve hata bant sonuna birikmez. Yaka takma, kol takma, fermuar, cep kapağı, biye gibi hata riski yüksek ve düzeltmesi zor operasyonların hemen sonrasında kontrol noktası konur. Kontrol elemanının elinde onaylı şahit numune (gold seal), teknik föy, ölçü tablosu ve dikiş sıklığı bilgisi bulunur.",
      steps: [ "AQL Muayene sayfasında Yeni Muayene'ye basın ve Muayene Türü olarak 'Band İçi Proses Kontrol'ü seçin; form operasyon tablosuna dönüşür.", "Hat / Band adını ve modeli yazın. Her satıra operasyonu ve operatörü yazın (en çok 65 satır).", "Her saat diliminde o operasyondan 7 yarı mamul alıp kontrol edin; kaçının hatalı çıktığını seçin (0 ile 7). Kontrol yapılmayan saat boş (—) kalır.", "Kritik hata varsa (yanlış iplik rengi, ölçü dışı dikim, dikiş atlama gibi) satırdaki 🔴 Kritik kutusunu işaretleyin; bulunan hataları altta listeden seçerek ekleyin (sınıf ve örnek fotoğraf otomatik gelir).", "Kartı okuyup gerekeni yapın, kaydedin; yönetici PDF ve Excel alabilir." ],
      read: "🟢 Yeşil kart (0 hata): kontrol edilen 7 parçada hiçbir hata yok; işlem standartlara uygun, üretim normal devam eder. 🟡 Sarı kart (1 küçük hata): üretim durdurulmaz ama operatör ve bant şefi uyarılır; operatör yakın takibe alınır, bir sonraki kontrol 30 dakikada bir yapılır. 🔴 Kırmızı kart (2 veya daha fazla hata ya da tek bir kritik / kabul edilemez hata): istasyondaki üretim derhal durdurulur; kalite kontrolcü ve bant şefi operatörle birlikte hatanın kaynağını (makine ayarı, iplik tansiyonu, operatör tekniği vb.) çözmeden üretime geçilmez. Hattın kararı, operasyonların güncel kartlarının (son kontrol edilen saat) en kötüsüdür.",
      ex: "Omuz birleştirme operasyonunda 07:30–08:30 arası 7 parçadan 0 hatalı: yeşil. 08:30–09:30 arası 1 hatalı: sarı, operatör uyarılır ve sonraki kontrol 09:00'da yapılır. Yaka takmada yanlış iplik rengi bulunup 🔴 Kritik işaretlenirse kart kırmızıdır, hat durdurulur.",
      link: "Aynı operatörde hata tekrar ederse bant şefi doğru dikim tekniğini gösterir; sorun makineden ise (çağanoz ayarı, iğne kırığı) makine bakımcısı çağrılır. Tekrarlayan hata için Şikâyet ve 8D açabilir, günlük hat oranını DHU / RFT'den izleyebilirsiniz. Bitmiş partiyi AQL Muayene ile kontrol edersiniz.",
      terms: [ [ "Bant içi (inline) kontrol", "Hat sonunu beklemeden, dikim sürerken yapılan kontrol." ], [ "Trafik ışığı kartı", "Kontrol sonucunu yeşil, sarı veya kırmızı kartla görünür kılan yöntem." ], [ "Rework", "Hatalı parçanın aynı operatöre geri verilip düzelttirilmesi." ], [ "Gold seal", "Müşterinin onayladığı şahit numune." ], [ "RFT", "İlk seferde doğru: hatasız çıkan parçaların yüzdesi." ] ] },
    en: { short: "Catches defects at the source while sewing is running: 7 pieces per hour are taken from each operation and the line is managed with traffic light cards (green, yellow, red). There is no lot and no AQL.",
      what: "A check made while the product is being sewn, without waiting for the end-of-line inspection; it stops a defective piece from travelling down the line into other operations and cuts rework cost. It is the portal version of the Sewing Process Control Form (NQP.SW.FRM.03.01): each row is an operation and an operator; in each time slot you choose how many of the 7 pieces taken were defective. The portal gives the card, the total faults and the decision.",
      why: "A defect caught at the operation where it happens is cheap to fix and does not pile up at the end of the line. Check points are placed right after high-risk, hard-to-fix operations such as collar, sleeve, zipper, pocket flap and binding. The inspector has the approved gold seal sample, the tech pack, the measurement chart and the stitch density information.",
      steps: [ "On the AQL Inspection page press New Inspection and choose 'In-line Process Inspection' as the Inspection Type; the form turns into the operation table.", "Enter the line / band name and the style. On each row enter the operation and the operator (up to 65 rows).", "In each time slot take 7 semi-finished pieces from that operation and check them; choose how many were defective (0 to 7). A slot with no check stays empty (—).", "For a critical defect (wrong thread colour, out-of-tolerance sewing, skipped stitch) tick the 🔴 Critical box on the row; add the defects found below by choosing them from the list (class and sample photo come automatically).", "Read the card and act, then save; an administrator can download PDF and Excel." ],
      read: "🟢 Green card (0 defects): no defect in the 7 pieces checked; the work meets the standards and production continues normally. 🟡 Yellow card (1 small defect): production is not stopped but the operator and the line supervisor are warned; the operator is followed closely and the next check is made every 30 minutes. 🔴 Red card (2 or more defects or a single critical / unacceptable defect): production at the station is stopped immediately; it does not resume until the quality inspector and the line supervisor, together with the operator, have solved the source of the defect (machine setting, thread tension, operator technique etc.). The line's decision is the worst of the operations' current cards (latest checked hour).",
      ex: "On the shoulder-join operation 0 of 7 pieces defective between 07:30 and 08:30: green. 1 defective between 08:30 and 09:30: yellow, the operator is warned and the next check is at 09:00. If a wrong thread colour is found at collar attach and 🔴 Critical is ticked, the card is red and the line is stopped.",
      link: "If a defect repeats with the same operator the line supervisor shows the correct sewing technique; if the machine is the cause (presser foot setting, broken needle) the maintenance technician is called. For a repeating defect you can open a Complaint and 8D and follow the daily line rate in DHU / RFT. You check the finished lot with AQL Inspection.",
      terms: [ [ "In-line inspection", "A check made while sewing is running, without waiting for the end of the line." ], [ "Traffic light card", "A method that shows the check result with a green, yellow or red card." ], [ "Rework", "Returning a defective piece to the same operator to be corrected." ], [ "Gold seal", "The sample approved by the customer." ], [ "RFT", "Right First Time: the percentage of pieces that came out defect-free." ] ] },
    ar: { short: "بيمسك العيب من مصدره أثناء الخياطة: بتتاخد 7 قطع كل ساعة من كل عملية والخط بيتدار بكروت إشارة المرور (أخضر، أصفر، أحمر). مفيش دفعة ولا AQL.",
      what: "فحص بيتعمل والمنتج لسه بيتخيط من غير ما نستنى فحص نهاية الخط؛ وبيمنع القطعة المعيبة تكمل في الخط وتدخل عمليات تانية وبيقلل تكلفة إعادة الشغل. ده النسخة الرقمية من نموذج مراقبة عملية الخياطة (NQP.SW.FRM.03.01): كل صف عملية وعامل؛ وفي كل ساعة بتختار كام قطعة من الـ7 اللي اتاخدت طلعت معيبة. والبورتال بيدّي الكارت وإجمالي العيوب والقرار.",
      why: "العيب لو اتمسك في العملية اللي حصل فيها تصليحه رخيص ومبيتراكمش في آخر الخط. بنحط نقط الفحص بعد العمليات عالية الخطر وصعبة التصليح زي الياقة والكم والسوستة وغطا الجيب والبييه. والمفتش معاه عينة الجولد سيل المعتمدة والتك باك وجدول المقاسات ومعلومة كثافة الغرز.",
      steps: [ "في صفحة فحص AQL اضغط فحص جديد واختار 'فحص العملية على الخط' كنوع الفحص؛ والفورم بيتحول لجدول العمليات.", "اكتب اسم الخط / البند والموديل. وفي كل صف اكتب العملية والعامل (لحد 65 صف).", "في كل ساعة خد 7 قطع نص مصنعة من العملية دي وافحصها؛ واختار كام قطعة طلعت معيبة (من 0 لـ 7). والساعة اللي مفيهاش فحص تفضل فاضية (—).", "لو فيه عيب حرج (لون خيط غلط، خياطة برا التولرانس، غرزة مفقودة) علّم على خانة 🔴 حرج في الصف؛ وضيف العيوب اللي لقيتها تحت من القائمة (الفئة وصورة المثال بتيجي لوحدها).", "اقرأ الكارت واعمل المطلوب واحفظ؛ والمدير يقدر ينزّل PDF وExcel." ],
      read: "🟢 كارت أخضر (0 عيب): مفيش عيوب في الـ7 قطع المفحوصة؛ الشغل مطابق للمعايير والإنتاج بيكمّل عادي. 🟡 كارت أصفر (عيب صغير واحد): الإنتاج مبيتوقفش لكن العامل وشيف الخط بيتنبّهوا؛ والعامل بيتتابع عن قرب والفحص الجاي كل 30 دقيقة. 🔴 كارت أحمر (عيبين أو أكتر أو عيب حرج / مرفوض واحد): الإنتاج في المحطة بيتوقف فوراً؛ ومفيش رجوع لحد ما مراقب الجودة وشيف الخط مع العامل يحلوا مصدر العيب (ضبط الماكينة، شد الخيط، تكنيك العامل إلخ). وقرار الخط هو أسوأ كارت حالي للعمليات (آخر ساعة اتفحصت).",
      ex: "في عملية تجميع الكتف 0 معيب من 7 من 07:30 لـ 08:30: أخضر. معيبة واحدة من 08:30 لـ 09:30: أصفر، العامل بيتنبّه والفحص الجاي الساعة 09:00. ولو اتلاقى لون خيط غلط في تركيب الياقة وعلّمت 🔴 حرج يبقى الكارت أحمر والخط بيتوقف.",
      link: "لو العيب اتكرر مع نفس العامل شيف الخط بيوريه طريقة الخياطة الصح؛ ولو السبب الماكينة (ضبط رجل الماكينة، كسر الإبرة) بيتندهله فني الصيانة. وللعيب المتكرر تقدر تفتح شكوى و8D وتتابع نسبة الخط اليومية في DHU / RFT. والدفعة الجاهزة بتفحصها بفحص AQL.",
      terms: [ [ "فحص على الخط", "فحص بيتعمل أثناء الخياطة من غير ما نستنى نهاية الخط." ], [ "كارت إشارة المرور", "طريقة بتوضح نتيجة الفحص بكارت أخضر أو أصفر أو أحمر." ], [ "إعادة الشغل", "رجوع القطعة المعيبة لنفس العامل عشان يصلحها." ], [ "الجولد سيل", "العينة اللي العميل اعتمدها." ], [ "RFT", "صح من أول مرة: نسبة القطع اللي خرجت من غير عيب." ] ] }
  },
  aql: {
    tr: { short: "Bir partiden örnek alıp hata sayarak partinin kabul mü ret mi edileceğine karar verir.",
      what: "1000 gömleğin hepsini kontrol etmek yerine, standart tabloya göre belirli sayıda parça (örnek) kontrol edilir. Bulunan hata sayısı izin verilen sınırı aşarsa parti reddedilir, aşmazsa kabul edilir.",
      why: "Her parçayı kontrol etmek zaman alır ve yine de hata kaçar. AQL, partinin kalitesine adil ve uluslararası standartla (ISO 2859-1) karar verir; müşteri denetiminde gösterebileceğin kayıt bırakır.",
      steps: [ "Yeni Muayene'ye bas ve türü seç: Ara Kontrol (üretim aşamaları arasında), Band İçi Proses Kontrol (üretim bandında, işlem sürerken) veya Final Kontrol (bitmiş ürün). Band içi kontrolde parti ve AQL yoktur: Dikim Proses Kontrol Formu gibi her operasyon satırına saat dilimlerinde kontrol edilen ve hatalı adedi yazılır; oran, RFT ve karar otomatik hesaplanır; kritik hata veya hedefin 2 katı oranda hat durdurulur.", "Model, sipariş ve parti adedini yaz. Portal kaç parça kontrol edeceğini ve kabul/ret sınırlarını kendisi gösterir.", "O sayıda parçayı kontrol et. Bulduğun her hatayı listeden seçerek ekle (sökük dikiş, dikiş hatası, leke…); sınıfı (kritik, majör, minör) kendisi önerilir. Hatanın yanındaki 📷 ile fotoğraf ekle; PDF raporda görünür.", "Portal KABUL veya RET der. Kaydet'e bas. Yönetici PDF raporunu indirir." ],
      read: "Kritik hatada sınır her zaman 0'dır (tek kritik hata bile RET). Majör ve minör için sınır AQL değerine göre gelir. Üç sınıftan biri bile sınırı aşarsa parti RET olur.",
      ex: "3200 adetlik sipariş → kod harfi K → 125 parça kontrol edilir. Normal plan (AQL 2,5) → en fazla 7 majör ve en fazla 10 minör; hiç kritik hata olmamalı. 8 majör bulunursa (örnek: sökük dikiş + dikiş hatası) parti RET olur. AQL 4,0 (Gevşek) seçilseydi aynı 125 parça kontrol edilir, majör 10 ve minör 14 hak olurdu; AQL 1,5 (Sıkı) seçilseydi majör 5 ve minör 7. AQL planını (2,5 Normal · 4,0 Gevşek · 1,5 Sıkı) muayeneye başlarken formdan seçersin; kabul / ret sınırları ekranda anında değişir, rapor da seçtiğin değerleri ve karar gerekçesini yazar. '📋 AQL planı tablosunu gör' düğmesi parti büyüklüğüne göre tüm planı (Normal, Gevşek, Sıkı) açar.",
      link: "RET çıkan parti için Şikâyet ve 8D kaydı açıp nedenini araştırabilirsin. Hat hata oranını DHU / RFT'den izleyebilirsin.",
      terms: [ [ "AQL", "Kabul edilebilir kalite düzeyi (%). Yaygın seçenekler 1,5 / 2,5 / 4,0; ayrıca 0,4 / 0,65 / 1,0 / 6,5. Küçük AQL daha sıkıdır: aynı numunede izin verilen hata sayısı azalır." ], [ "Kritik hata", "Güvenlik veya yasal risk taşıyan hata (kırık iğne, tehlikeli kimyasal). Hiç kabul edilmez." ], [ "Majör hata", "Müşterinin iade edebileceği, ürünü kullanılmaz veya satılmaz yapan hata (leke, yanlış ölçü, dikiş atlama)." ], [ "Minör hata", "Kullanımı etkilemeyen küçük görünüş hatası (ip ucu gibi)." ], [ "Numune (örnek)", "Partiden kontrol için çekilen parçalar." ], [ "Kabul (Ac) / Ret (Re) sayısı", "Bulunan hata sayısı Ac veya altındaysa kabul, Re ve üstündeyse ret." ], [ "Kod harfi", "Parti büyüklüğüne göre standart tablodaki satır; örnek sayısını belirler." ] ] },
    en: { short: "Takes a sample from a lot and counts defects to decide whether the lot is accepted or rejected.",
      what: "Instead of checking all 1000 shirts, a set number of pieces (the sample) is checked according to a standard table. If the defects found exceed the allowed limit, the lot is rejected; otherwise it is accepted.",
      why: "Checking every piece takes time and still misses defects. AQL decides fairly using an international standard (ISO 2859-1) and leaves a record you can show in customer audits.",
      steps: [ "Press New Inspection and choose the type: Intermediate Inspection (between production stages), In-line Process Inspection (on the production line while work is running) or Final Inspection (finished goods). In-line inspection has no lot and no AQL: like the Sewing Process Control Form, enter the checked and defective quantity per time slot on each operation row; the rate, RFT and decision are calculated automatically, and the line is stopped for a critical defect or a rate over twice the target.", "Enter the style, order and lot size. The portal shows how many pieces to check and the accept/reject limits.", "Check that many pieces. Add every defect you find by picking it from the list (open seam, stitching defect, stain…); its class (critical, major, minor) is suggested. Add a photo with 📷 next to the defect; it appears in the PDF report.", "The portal says ACCEPT or REJECT. Press Save. An administrator can download the PDF report." ],
      read: "The limit for critical defects is always 0 (even one critical defect means REJECT). For major and minor the limit comes from the AQL value. If any one of the three classes exceeds its limit, the lot is REJECTED.",
      ex: "An order of 3200 pieces → code letter K → check 125 pieces. Normal plan (AQL 2.5) → at most 7 major and at most 10 minor; no critical defects. If 8 major defects are found (e.g. open seam + stitching defect) the lot is REJECTED. With AQL 4.0 (Relaxed) the same 125 pieces would be checked with 10 major and 14 minor allowed; with AQL 1.5 (Tight) 5 major and 7 minor. You choose the AQL plan (2.5 Normal · 4.0 Relaxed · 1.5 Tight) in the form when you start the inspection; the accept / reject limits change on screen immediately, and the report states your choices and the reason for the decision. The '📋 See the AQL plan table' button opens the whole plan (Normal, Relaxed, Tight) by lot size.",
      link: "For a rejected lot you can open a Complaints and 8D record to investigate the cause. Follow the line's defect rate in DHU / RFT.",
      terms: [ [ "AQL", "Acceptable Quality Level (%). Common choices are 1.5 / 2.5 / 4.0, and also 0.4 / 0.65 / 1.0 / 6.5. A smaller AQL is stricter: fewer defects are allowed in the same sample." ], [ "Critical defect", "A defect with a safety or legal risk (broken needle, hazardous chemical). Never accepted." ], [ "Major defect", "A defect the customer could return, making the product unusable or unsellable (stain, wrong size, skipped stitch)." ], [ "Minor defect", "A small cosmetic defect that does not affect use (loose thread)." ], [ "Sample", "The pieces drawn from the lot to be checked." ], [ "Accept (Ac) / Reject (Re) number", "If defects found are Ac or fewer the lot is accepted; Re or more it is rejected." ], [ "Code letter", "The row in the standard table for the lot size; it sets the sample size." ] ] },
    ar: { short: "بياخد عينة من الدفعة ويعد العيوب عشان يقرر الدفعة تتقبل ولا تترفض.",
      what: "بدل ما تفحص 1000 قميص كلهم، بتفحص عدد معين من القطع (العينة) حسب جدول قياسي. لو العيوب اللي لقيتها عدّت الحد المسموح الدفعة بتترفض، ولو لأ بتتقبل.",
      why: "فحص كل قطعة بياخد وقت ومع كده بيفوتك عيوب. AQL بيقرر بشكل عادل وبمعيار دولي (ISO 2859-1) وبيسيب سجل تقدر تورّيه في تدقيق العميل.",
      steps: [ "اضغط فحص جديد واختار النوع: فحص وسيط (بين مراحل الإنتاج)، فحص العملية على الخط (أثناء التشغيل)، أو فحص نهائي (منتج خلصان). فحص الخط مفيهوش دفعة ولا AQL: زي نموذج مراقبة عملية الخياطة بتكتب المفحوص والمعيب لكل ساعة في صف كل عملية؛ والنسبة وRFT والقرار بيتحسبوا لوحدهم، والخط بيتوقف لو فيه عيب حرج أو النسبة ضعف الهدف.", "اكتب الموديل والأوردر وحجم الدفعة. البوابة هتورّيك تفحص كام قطعة وحدود القبول والرفض.", "افحص العدد ده من القطع. ضيف كل عيب تلاقيه بإنك تختاره من القايمة (درز مفتوح، عيب خياطة، بقعة…)؛ وفئته (حرج، رئيسي، ثانوي) بتتقترح لوحدها. ضيف صورة بـ 📷 جنب العيب؛ وبتظهر في تقرير PDF.", "البوابة هتقول مقبول أو مرفوض. اضغط حفظ. المدير بينزّل تقرير PDF." ],
      read: "حد العيب الحرج دايماً 0 (عيب حرج واحد كفاية للرفض). في الرئيسي والثانوي الحد بيتحدد حسب قيمة AQL. لو فئة واحدة من التلاتة عدّت حدها الدفعة بتترفض.",
      ex: "أوردر 3200 قطعة ← حرف الكود K ← افحص 125 قطعة. الخطة العادية (AQL 2.5) ← 7 عيوب رئيسية على الأكتر و10 عيوب ثانوية؛ ومفيش عيب حرج. لو ظهر 8 عيوب رئيسية (مثلاً درز مفتوح + عيب خياطة) الدفعة بتترفض. ولو اخترنا AQL 4.0 (مخفف) كان بيتفحص نفس الـ125 قطعة والمسموح 10 رئيسي و14 ثانوي؛ ولو AQL 1.5 (مشدد) 5 رئيسي و7 ثانوي. بتختار خطة AQL (2.5 عادي · 4.0 مخفف · 1.5 مشدد) من الفورم وانت بادئ الفحص؛ وحدود القبول / الرفض بتتغير على الشاشة فوراً، والتقرير بيكتب اختياراتك وسبب القرار. زرار '📋 شوف جدول خطة AQL' بيفتح الخطة كلها (عادي، مخفف، مشدد) حسب حجم الدفعة.",
      link: "للدفعة المرفوضة افتح سجل شكوى و8D وابحث عن السبب. وتابع نسبة العيوب في الخط من DHU / RFT.",
      terms: [ [ "AQL", "مستوى الجودة المقبول (%). الاختيارات الشائعة 1.5 / 2.5 / 4.0، وكمان 0.4 / 0.65 / 1.0 / 6.5. AQL أصغر = أشد: عدد العيوب المسموح بيقل في نفس العينة." ], [ "عيب حرج", "عيب فيه خطر على السلامة أو قانوني (إبرة مكسورة، كيماويات خطرة). مبيتقبلش أبداً." ], [ "عيب رئيسي", "عيب العميل ممكن يرجّع بسببه، بيخلي المنتج مش صالح أو مش قابل للبيع (بقعة، مقاس غلط، غرزة مفقودة)." ], [ "عيب ثانوي", "عيب شكلي صغير مش بيأثر على الاستخدام (خيط زايد)." ], [ "العينة", "القطع اللي بتتسحب من الدفعة للفحص." ], [ "رقم القبول (Ac) / الرفض (Re)", "لو العيوب Ac أو أقل الدفعة تتقبل، ولو Re أو أكتر تترفض." ], [ "حرف الكود", "الصف في الجدول القياسي حسب حجم الدفعة؛ هو اللي بيحدد حجم العينة." ] ] }
  },
  fab: {
    tr: { short: "Kumaş toplarındaki hataları en uzun boyutuna göre 1–4 puanla cezalandırır; 100 m² puanıyla her topu 1. kalite / 2. kalite, partiyi kabul / ret olarak ayırır (ASTM D5430).",
      what: "Kumaş kontrol masasında top top muayene yapılır. Her hata türüne göre değil, en uzun boyutuna göre puanlanır: 0–7,5 cm = 1 puan, 7,5–15 cm = 2 puan, 15–23 cm = 3 puan, 23 cm üzeri = 4 puan. Delik ve yırtık boyutuna bakılmadan 4 puandır. Bir metrede ne kadar hata olursa olsun en çok 4 puan yazılır; kesintisiz devam eden hatada (abraj, çizgi, kenar bozukluğu) her metre 4 puandır.",
      why: "Farklı en ve boydaki toplar ancak aynı alana çevrilerek adil kıyaslanır: 100 m² puanı = toplam puan × 10.000 / (top boyu m × kesilebilir en cm). Böylece kumaş kesimhaneye gelmeden fire ve 2. kalite maliyeti önlenir, tedarikçi ile tartışmasız ölçü kullanılır.",
      steps: [ "Yeni Kumaş Kontrolü'ne basın; kumaşı, tedarikçiyi, partiyi ve kabul profilini seçin (Standart, Lüks / ihracat veya Özel). Limitler otomatik dolar.", "Muayene istasyonunun şartlarını işaretleyin: masa 45–60° ve D65 ışık, akış hızı 15–20 m/dk, tansiyonsuz sarım, hata haritası ve renkli ok etiketi.", "Her top için numarayı, boyu (m) ve kesilebilir eni (cm) yazın.", "Bulduğunuz hataları puan sınıfına göre sayın: 1, 2, 3 ve 4 puanlık adetler; ayrıca delik / yırtık adedi ve devamlı hatanın kaç metre sürdüğü. Aynı metrede 4 puanı aşan fazlalığı 'Tavan düşümü' alanına yazın.", "İsterseniz Hata Türleri bölümünden hatayı arşivden seçin (tanım ve fotoğraf PDF'e girer). Partinin toplam boyunu yazarsanız kontrol oranı hesaplanır (en az %10).", "Sonucu okuyun ve kaydedin; yönetici PDF ve Excel alabilir." ],
      read: "Her top için 100 m² puanı hesaplanır; tek top limitini aşan top 🟠 2. kaliteye ayrılır. Parti ortalaması limitin altındaysa KABUL, üstündeyse RET. Standart profilde tek top ≤ 48, parti ortalaması ≤ 33 puan / 100 m² (≈ 40 ve 28 puan / 100 yd²); lüks / ihracat markalarında tek top ≤ 28, parti ≤ 20. Parti reddedilirse veya ret oranı yüksekse kontrol oranını %20'ye, gerekirse %100'e çıkarın.",
      ex: "Top: 100 m boy, 220 cm en, toplam 16 puan → 16 × 10.000 / (100 × 220) = 7,3 puan / 100 m². Standart limitin (48) çok altında: 1. kalite. 1 metrede 3 hata bulunup toplam 6 puan çıkarsa o metre için en çok 4 puan yazılır, 2 puan 'Tavan düşümü'ne girer.",
      link: "Hata türü ve fotoğrafı için Hata Fotoğrafı Arşivi'ni kullanın. Tedarikçi sürekli aşıyorsa Şikâyet ve 8D açın ve Tedarikçi Puan Kartı'nda izleyin; boya ve renk sorunlarında Laboratuvar testine bakın.",
      terms: [ [ "4 puan sistemi", "Hataları en uzun boyutlarına göre 1–4 puanla cezalandıran uluslararası kumaş muayene yöntemi (ASTM D5430)." ], [ "100 m² puanı", "Toplam puanın 100 m² kumaş alanına çevrilmiş hâli; farklı top boyu ve eni adil kıyaslanır." ], [ "Kesilebilir en", "Kenar bozuklukları çıktıktan sonra kesimde kullanılabilen kumaş eni (cm)." ], [ "2. kalite", "Tek top limitini aşan ve ayrıca değerlendirilen top." ], [ "Tavan düşümü", "Bir metrede 4 puanı aşan fazla puanın düşülmesi." ] ] },
    en: { short: "Penalises defects on fabric rolls with 1–4 points by their longest dimension; the 100 m² score separates each roll into 1st / 2nd quality and the lot into accept / reject (ASTM D5430).",
      what: "Rolls are inspected one by one at the fabric inspection table. Points depend on the longest dimension of the defect, not its type: 0–7.5 cm = 1 point, 7.5–15 cm = 2 points, 15–23 cm = 3 points, over 23 cm = 4 points. A hole or tear is 4 points regardless of size. At most 4 points are written per metre however many defects there are; for a continuous defect (shading, line, edge defect) every metre is 4 points.",
      why: "Rolls of different width and length are only comparable when converted to the same area: 100 m² score = total points × 10,000 / (roll length m × usable width cm). This prevents waste and second-quality cost before the fabric reaches the cutting room and gives you an undisputed measure with the supplier.",
      steps: [ "Press New Fabric Inspection; enter the fabric, supplier, batch and choose the acceptance profile (Standard, Luxury / export or Custom). The limits fill in automatically.", "Tick the inspection station conditions: table 45–60° and D65 light, speed 15–20 m/min, tension-free winding, defect map and coloured arrow tags.", "For each roll enter the number, length (m) and usable width (cm).", "Count the defects found by point class: the 1, 2, 3 and 4 point quantities; also the number of holes / tears and how many metres a continuous defect runs. Enter points above 4 in the same metre in 'Cap deduction'.", "If you wish choose the defect from the archive in Defect Types (the description and photo go into the PDF). If you enter the total lot length the inspection rate is calculated (at least 10%).", "Read the result and save; an administrator can download PDF and Excel." ],
      read: "The 100 m² score is calculated for each roll; a roll over the single-roll limit is separated as 🟠 2nd quality. If the lot average is below the limit the result is ACCEPT, above it REJECT. In the Standard profile single roll ≤ 48 and lot average ≤ 33 points / 100 m² (≈ 40 and 28 points / 100 yd²); luxury / export brands use single roll ≤ 28 and lot ≤ 20. If the lot is rejected or the rejection rate is high raise the inspection rate to 20% or even 100%.",
      ex: "Roll: 100 m long, 220 cm wide, 16 points in total → 16 × 10,000 / (100 × 220) = 7.3 points / 100 m². Far below the Standard limit (48): 1st quality. If 3 defects in one metre add up to 6 points, at most 4 points are written for that metre and 2 points go into 'Cap deduction'.",
      link: "Use the Defect Photo Archive for the defect type and photo. If a supplier keeps exceeding the limit open a Complaint and 8D and follow it in the Supplier Scorecard; for dyeing and colour problems see the Laboratory tests.",
      terms: [ [ "Four-point system", "The international fabric inspection method that penalises defects with 1–4 points by their longest dimension (ASTM D5430)." ], [ "100 m² score", "The total points converted to 100 m² of fabric; rolls of different length and width become comparable." ], [ "Usable width", "The fabric width (cm) that can be used in cutting after edge defects are removed." ], [ "2nd quality", "A roll over the single-roll limit, handled separately." ], [ "Cap deduction", "Deducting the points above 4 in one metre." ] ] },
    ar: { short: "بيحاسب عيوب رولات القماش من 1 لـ4 نقاط حسب أطول بُعد؛ ونقاط 100 م² بتفصل كل رول لدرجة أولى / تانية والدفعة لمقبولة / مرفوضة (ASTM D5430).",
      what: "الرولات بتتفحص رول رول على ترابيزة فحص القماش. النقاط حسب أطول بُعد للعيب مش نوعه: 0–7.5 سم = نقطة، 7.5–15 سم = نقطتين، 15–23 سم = 3 نقاط، أكتر من 23 سم = 4 نقاط. والخرم والقطع 4 نقاط مهما كان حجمه. وبتتكتب أقصى 4 نقاط في المتر مهما كانت العيوب كتير؛ والعيب المتواصل (فرق لون، خط، عيب حافة) كل متر فيه 4 نقاط.",
      why: "الرولات المختلفة في الطول والعرض ما تتقارنش بعدل غير لما تتحول لنفس المساحة: نقاط 100 م² = إجمالي النقاط × 10,000 / (طول الرول م × العرض القابل للقص سم). كده بنمنع الفاقد وتكلفة الدرجة التانية قبل ما القماش يوصل القص وبيكون عندنا مقياس مفيهوش جدال مع المورد.",
      steps: [ "اضغط فحص قماش جديد؛ واكتب القماش والمورد والدفعة واختار ملف القبول (قياسي، فاخر / تصدير أو مخصص). والحدود بتتملي لوحدها.", "علّم شروط محطة الفحص: الترابيزة 45–60° وضوء D65، السرعة 15–20 م/د، لف من غير شد، خريطة العيوب وأسهم ملونة.", "لكل رول اكتب الرقم والطول (م) والعرض القابل للقص (سم).", "عدّ العيوب اللي لقيتها حسب فئة النقاط: أعداد 1 و2 و3 و4 نقاط؛ وكمان عدد الخروم / القطوع وكام متر العيب المتواصل مشي. واكتب الزيادة فوق 4 نقاط في نفس المتر في 'خصم السقف'.", "لو حابب اختار العيب من الأرشيف في أنواع العيوب (الوصف والصورة بيدخلوا PDF). ولو كتبت الطول الكلي للدفعة بتتحسب نسبة الفحص (10% على الأقل).", "اقرأ النتيجة واحفظ؛ والمدير يقدر ينزّل PDF وExcel." ],
      read: "نقاط 100 م² بتتحسب لكل رول؛ والرول اللي فوق حد الرول الواحد بينفصل كدرجة 🟠 تانية. لو متوسط الدفعة تحت الحد النتيجة مقبول وفوقه مرفوض. في الملف القياسي الرول ≤ 48 ومتوسط الدفعة ≤ 33 نقطة / 100 م² (≈ 40 و28 نقطة / 100 يارد²)؛ والماركات الفاخرة / التصدير الرول ≤ 28 والدفعة ≤ 20. ولو الدفعة اترفضت أو نسبة الرفض عالية ارفع نسبة الفحص لـ20% أو 100%.",
      ex: "رول: طوله 100 م وعرضه 220 سم وإجمالي 16 نقطة → 16 × 10,000 / (100 × 220) = 7.3 نقطة / 100 م². أقل بكتير من الحد القياسي (48): درجة أولى. ولو 3 عيوب في متر واحد مجموعهم 6 نقاط بتتكتب 4 نقاط بس للمتر ده ونقطتين بيدخلوا 'خصم السقف'.",
      link: "استخدم أرشيف صور العيوب لنوع العيب وصورته. ولو المورد بيعدي الحد باستمرار افتح شكوى و8D وتابعه في بطاقة تقييم الموردين؛ ولمشاكل الصباغة واللون شوف اختبارات المعمل.",
      terms: [ [ "نظام الـ4 نقاط", "طريقة فحص القماش الدولية اللي بتحاسب العيوب من 1 لـ4 نقاط حسب أطول بُعد (ASTM D5430)." ], [ "نقاط 100 م²", "إجمالي النقاط متحول لـ100 م² قماش؛ فالرولات المختلفة في الطول والعرض تتقارن." ], [ "العرض القابل للقص", "عرض القماش (سم) اللي بيتستخدم في القص بعد استبعاد عيوب الحافة." ], [ "الدرجة التانية", "رول فوق حد الرول الواحد وبيتعامل معاه لوحده." ], [ "خصم السقف", "خصم النقاط الزيادة عن 4 في المتر الواحد." ] ] }
  },
  cmp: {
    tr: { short: "Müşteri şikâyetlerini ve uygunsuzlukları kayda alır; kök nedeni bulup kalıcı çözüm üretmeni sağlar.",
      what: "Bir müşteri şikâyeti, iç uygunsuzluk veya denetim bulgusu geldiğinde kayda alınır, sorumlu ve termin atanır. Sorun 5 Neden ve 8D yöntemiyle çözülür, kapanana kadar izlenir.",
      why: "Aynı hatanın tekrar etmemesi için sorunun gerçek nedenini bulmak gerekir. 8D, müşterilerin ve denetçilerin beklediği standart düzeltici faaliyet raporudur.",
      steps: [ "Yeni Şikâyet'e bas; kaynağı, şiddeti, müşteriyi, modeli ve açıklamayı yaz.", "Sorumlu ve termin ata. Durum 'Açık' olarak başlar.", "5 Neden: 'Neden oldu?' diye sor, cevabın nedenini tekrar sor; bunu 5 kez yap. Sonuncusu kök nedendir.", "8D adımlarını doldur: ekip, problem, geçici önlem, kök neden, kalıcı çözüm, uygulama, tekrarını önleme, kapanış.", "Çözülünce durumu 'Kapandı' yap. Kapanış tarihi ve süre otomatik hesaplanır. Yönetici 8D PDF'ini müşteriye gönderebilir." ],
      read: "Açık: henüz çözülmemiş. Geciken: termini geçmiş açık kayıt (kaç gün gecikti yazar). Ort. kapanış: şikâyetlerin ortalama kaç günde çözüldüğü.",
      ex: "Pantolonda kırık iğne bulundu. 1) İğne kumaşta kaldı. 2) İğne değişimi kaydı tutulmuyor. 3) Prosedürde değişim sıklığı yok. 4) Operatör eğitimi yetersiz. 5) Eğitim planında iğne kontrolü yok → Kalıcı çözüm: iğne değişim formu ve eğitim.",
      link: "AQL veya kumaş kontrolünde RET çıkan parti için buradan kayıt açıp nedenini araştır. Sık tekrarlayan sorunlar için FMEA'ya geç.",
      terms: [ [ "8D", "Sorunu 8 adımda çözen yöntem: D1 ekip, D2 problem, D3 geçici önlem, D4 kök neden, D5 kalıcı çözüm, D6 uygulama, D7 tekrarını önleme, D8 kapanış." ], [ "5 Neden", "Her cevabın nedenini tekrar sorarak kök nedene inme yöntemi." ], [ "Kök neden", "Sorunu gerçekten doğuran neden; ortadan kalkarsa sorun tekrar etmez." ], [ "Geçici önlem (kapsama)", "Çözüm gelene kadar müşteriye hatalı ürün gitmesini durduran acil önlem." ], [ "Kalıcı düzeltici faaliyet", "Kök nedeni yok eden kalıcı çözüm." ], [ "Termin", "Sorunun çözülmesi gereken son tarih." ] ] },
    en: { short: "Records customer complaints and nonconformities and helps you find the root cause and a permanent fix.",
      what: "When a customer complaint, internal nonconformity or audit finding arrives, it is recorded and an owner and due date are assigned. The problem is solved with 5 Whys and 8D and tracked until closed.",
      why: "To stop the same defect from happening again you must find the real cause. 8D is the standard corrective action report that customers and auditors expect.",
      steps: [ "Press New Complaint; enter the source, severity, customer, style and description.", "Assign an owner and a due date. The status starts as 'Open'.", "5 Whys: ask 'Why did it happen?', then ask the cause why again; do this 5 times. The last answer is the root cause.", "Fill in the 8D steps: team, problem, interim action, root cause, permanent fix, implementation, prevent recurrence, closure.", "When solved set the status to 'Closed'. The closed date and duration are calculated automatically. An administrator can send the 8D PDF to the customer." ],
      read: "Open: not solved yet. Overdue: an open record past its due date (shows how many days). Avg closure: the average days it took to solve complaints.",
      ex: "A broken needle was found in trousers. 1) The needle stayed in the fabric. 2) Needle changes are not recorded. 3) The procedure has no change frequency. 4) Operator training is weak. 5) The training plan has no needle check → Permanent fix: needle change form and training.",
      link: "For a lot rejected in AQL or fabric inspection open a record here to investigate. For recurring problems move on to FMEA.",
      terms: [ [ "8D", "An 8-step problem-solving method: D1 team, D2 problem, D3 interim action, D4 root cause, D5 permanent fix, D6 implementation, D7 prevent recurrence, D8 closure." ], [ "5 Whys", "Asking why again for each answer to reach the root cause." ], [ "Root cause", "The real cause of the problem; if removed the problem does not return." ], [ "Interim (containment) action", "An urgent action that stops defective product reaching the customer until the fix is ready." ], [ "Permanent corrective action", "The lasting fix that removes the root cause." ], [ "Due date", "The deadline for solving the problem." ] ] },
    ar: { short: "بتسجّل شكاوى العملاء وعدم المطابقة وبتساعدك تلاقي السبب الجذري وحل دائم.",
      what: "لما تيجي شكوى عميل أو عدم مطابقة داخلية أو ملاحظة تدقيق، بتتسجّل ويتحدد ليها مسؤول وموعد نهائي. المشكلة بتتحل بطريقة 5 أسباب و8D وبتتتابع لحد ما تتقفل.",
      why: "عشان نفس العيب مايتكررش لازم تلاقي السبب الحقيقي. 8D هو تقرير الإجراء التصحيحي القياسي اللي العملاء والمدققين بيتوقعوه.",
      steps: [ "اضغط شكوى جديدة؛ اكتب المصدر والخطورة والعميل والموديل والوصف.", "حدد المسؤول والموعد النهائي. الحالة بتبدأ \"مفتوح\".", "5 أسباب: اسأل \"ليه حصل؟\" وبعدين اسأل ليه حصل السبب ده؛ كرر 5 مرات. آخر إجابة هي السبب الجذري.", "املا خطوات 8D: الفريق، المشكلة، الإجراء المؤقت، السبب الجذري، الحل الدائم، التنفيذ، منع التكرار، الإقفال.", "لما تتحل خلّي الحالة \"مقفول\". تاريخ الإقفال والمدة بيتحسبوا لوحدهم. المدير يقدر يبعت PDF الـ8D للعميل." ],
      read: "مفتوح: لسه ماتحلش. متأخر: سجل مفتوح عدّى موعده (بيكتب كام يوم). متوسط الإقفال: متوسط الأيام اللي خدتها الشكاوى لحد ما اتحلت.",
      ex: "اتلقت إبرة مكسورة في بنطلون. 1) الإبرة فضلت في القماش. 2) تغيير الإبر مش متسجّل. 3) الإجراء مفيهوش تكرار التغيير. 4) تدريب العامل ضعيف. 5) خطة التدريب مفيهاش فحص الإبر ← الحل الدائم: نموذج تغيير الإبر وتدريب.",
      link: "للدفعة المرفوضة في AQL أو فحص القماش افتح سجل هنا وابحث عن السبب. وللمشاكل المتكررة انتقل لـFMEA.",
      terms: [ [ "8D", "طريقة حل مشاكل في 8 خطوات: D1 الفريق، D2 المشكلة، D3 إجراء مؤقت، D4 السبب الجذري، D5 الحل الدائم، D6 التنفيذ، D7 منع التكرار، D8 الإقفال." ], [ "5 أسباب", "إنك تسأل ليه تاني على كل إجابة عشان توصل للسبب الجذري." ], [ "السبب الجذري", "السبب الحقيقي للمشكلة؛ لو اتشال المشكلة مترجعش." ], [ "إجراء مؤقت (احتواء)", "إجراء عاجل بيمنع المنتج المعيب يوصل للعميل لحد ما الحل يجهز." ], [ "إجراء تصحيحي دائم", "الحل الباقي اللي بيشيل السبب الجذري." ], [ "الموعد النهائي", "آخر تاريخ لازم المشكلة تتحل فيه." ] ] }
  },
  dhu: {
    tr: { short: "Hattaki hata oranını günlük izler: 100 parçada kaç hata çıktığını ve ilk seferde doğru üretim oranını gösterir.",
      what: "DHU, her 100 parçada ortalama kaç hata bulunduğudur. RFT, parçaların yüzde kaçının hiç hata olmadan ilk seferde doğru çıktığıdır. İkisi de hat performansının ana göstergeleridir.",
      why: "Hatayı son kontrolde değil üretim sırasında günlük görmek, yeniden işçiliği ve müşteri iadesini azaltır. Hangi hat ve hangi hata soruna yol açıyor, gösterir.",
      steps: [ "Yeni DHU Kaydı'na bas; hat, model ve DHU hedefini yaz (varsayılan 3).", "O gün incelenen parça sayısını ve hatalı parça sayısını yaz.", "Bulunan hataları adıyla ve adediyle ekle.", "Portal DHU ve RFT'yi hesaplar; hedefin üstündeyse kırmızı gösterir." ],
      read: "DHU ne kadar düşükse o kadar iyi; RFT ne kadar yüksekse o kadar iyi. Aylık raporda günlük eğilim çizgisi ve en sık hatalar (Pareto) görünür.",
      ex: "400 parça incelendi, toplam 18 hata bulundu → DHU = 18 × 100 / 400 = 4,5 (hedef 3, yani hedef üstü). 14 parça hatalıydı → RFT = (400 − 14) × 100 / 400 = %96,5.",
      link: "Sürekli yüksek DHU çıkan süreç için FMEA sayfası açıp riski analiz et; ciddi sorunda Şikâyet ve 8D aç.",
      terms: [ [ "DHU", "Defects per Hundred Units: 100 parçadaki hata sayısı." ], [ "RFT", "Right First Time: ilk seferde doğru üretilen parçaların yüzdesi." ], [ "Hatalı parça", "En az bir hatası olan parça (bir parçada 3 hata varsa 1 hatalı parça, 3 hata sayılır)." ], [ "Hedef", "Kabul edilen en yüksek DHU. Varsayılan 3; müşterine göre değiştir." ], [ "Pareto", "Hataları en sık olandan aza doğru sıralayan liste; önce en çok hatayı çözmek içindir." ] ] },
    en: { short: "Tracks the line's defect rate daily: defects per 100 pieces and the right-first-time rate.",
      what: "DHU is the average number of defects found in every 100 pieces. RFT is the percentage of pieces that came out right the first time with no defect. Both are key measures of line performance.",
      why: "Seeing defects daily during production, not at final inspection, reduces rework and customer returns. It shows which line and which defect cause trouble.",
      steps: [ "Press New DHU Entry; enter the line, style and DHU target (default 3).", "Enter the units inspected that day and the number of defective units.", "Add the defects found with their name and quantity.", "The portal calculates DHU and RFT and shows red when over the target." ],
      read: "The lower the DHU the better; the higher the RFT the better. The monthly report shows the daily trend line and the most frequent defects (Pareto).",
      ex: "400 pieces inspected, 18 defects found in total → DHU = 18 × 100 / 400 = 4.5 (target 3, so over target). 14 pieces were defective → RFT = (400 − 14) × 100 / 400 = 96.5%.",
      link: "For a process with a persistently high DHU open an FMEA sheet to analyse the risk; for a serious problem open Complaints and 8D.",
      terms: [ [ "DHU", "Defects per Hundred Units: the number of defects in 100 pieces." ], [ "RFT", "Right First Time: the percentage of pieces made right the first time." ], [ "Defective unit", "A piece with at least one defect (a piece with 3 defects counts as 1 defective unit and 3 defects)." ], [ "Target", "The highest accepted DHU. Default 3; change it to suit your customer." ], [ "Pareto", "A list of defects from most to least frequent, to fix the biggest ones first." ] ] },
    ar: { short: "بيتابع نسبة العيوب في الخط يومياً: كام عيب في كل 100 قطعة ونسبة الإنتاج الصح من أول مرة.",
      what: "DHU هو متوسط عدد العيوب في كل 100 قطعة. RFT هو نسبة القطع اللي طلعت صح من أول مرة من غير أي عيب. الاتنين مؤشرات أساسية لأداء الخط.",
      why: "إنك تشوف العيوب يومياً أثناء الإنتاج مش في الفحص النهائي بيقلل إعادة الشغل ومرتجعات العملاء. وبيورّيك أنهي خط وأنهي عيب بيعمل مشكلة.",
      steps: [ "اضغط تسجيل DHU جديد؛ اكتب الخط والموديل وهدف DHU (الافتراضي 3).", "اكتب عدد القطع المفحوصة النهارده وعدد القطع المعيبة.", "ضيف العيوب اللي لقيتها باسمها وعددها.", "البوابة بتحسب DHU و RFT وبتظهر أحمر لو فوق الهدف." ],
      read: "كل ما DHU أقل كل ما كان أحسن؛ وكل ما RFT أعلى كل ما كان أحسن. التقرير الشهري بيورّي خط الاتجاه اليومي وأكتر العيوب تكراراً (باريتو).",
      ex: "اتفحص 400 قطعة ولقينا 18 عيب إجمالي ← DHU = 18 × 100 / 400 = 4.5 (الهدف 3 يعني فوق الهدف). 14 قطعة كانت معيبة ← RFT = (400 − 14) × 100 / 400 = 96.5%.",
      link: "للعملية اللي DHU فيها عالي باستمرار افتح ورقة FMEA وحلل الخطر؛ ولو المشكلة كبيرة افتح شكوى و8D.",
      terms: [ [ "DHU", "Defects per Hundred Units: عدد العيوب في 100 قطعة." ], [ "RFT", "Right First Time: نسبة القطع اللي اتعملت صح من أول مرة." ], [ "قطعة معيبة", "قطعة فيها عيب واحد على الأقل (قطعة فيها 3 عيوب تتحسب قطعة معيبة واحدة و3 عيوب)." ], [ "الهدف", "أعلى DHU مقبول. الافتراضي 3؛ غيّره حسب العميل." ], [ "باريتو", "قايمة بالعيوب من الأكتر تكراراً للأقل، عشان تحل الأكبر الأول." ] ] }
  },
  fmea: {
    tr: { short: "Süreçte neyin ters gidebileceğini önceden bulup riskleri puanlar; hata olmadan önleme aracıdır.",
      what: "Her süreç adımı için olası hata, etkisi ve nedeni yazılır. Üç puan verilir: Ciddiyet (S), Oluşma sıklığı (O) ve Tespit zorluğu (D). Üçünün çarpımı (RPN) riski tek sayıya çevirir.",
      why: "Şikâyet gelmeden riskli adımı bulup önlem almanı sağlar. Müşteri ve sertifika denetimlerinde 'önleyici faaliyet yapıyorum' kanıtıdır.",
      steps: [ "Yeni FMEA Sayfası'na bas; süreci (örnek: Dikim hattı — yaka takma) ve ekibi yaz.", "Her satıra bir olası hata yaz: süreç adımı, hata şekli, etkisi, nedeni, mevcut kontrol.", "S, O ve D'yi 1–10 arası puanla (aşağıdaki terimlere bak). Portal RPN'i hesaplar ve rengi verir.", "Yüksek riskli satırlara önerilen aksiyon, sorumlu ve termin yaz.", "Aksiyon tamamlanınca 'Aksiyon tamamlandı'yı işaretle ve 'Aksiyon sonrası' S, O, D'yi gir; yeni RPN hesaplanır." ],
      read: "RPN ≥ 100 veya Ciddiyet 9–10 ise YÜKSEK risk: aksiyon şart. 50–99 orta, 50'nin altı düşük. Ciddiyet 9–10 ise RPN düşük olsa da yüksek sayılır (güvenlik/yasal).",
      ex: "Yaka çarpık dikilir: S=8 (müşteri iadesi), O=5 (sık), D=4 (hat sonunda yakalanır) → RPN = 8 × 5 × 4 = 160 → YÜKSEK. Aksiyon: yaka şablonu kullan.",
      link: "DHU'su sürekli yüksek süreçler veya şikâyet gelen süreçler için bu sayfayı aç.",
      terms: [ [ "FMEA", "Hata Türleri ve Etkileri Analizi: olası hataları önceden bulup önleme yöntemi." ], [ "S — Ciddiyet", "Hata olursa etkisi ne kadar kötü? 1 = önemsiz, 10 = güvenlik/yasal." ], [ "O — Oluşma", "Hata ne kadar sık olur? 1 = çok nadir, 10 = hemen hemen her zaman." ], [ "D — Tespit", "Hata müşteriye gitmeden yakalanır mı? 1 = kesin yakalanır, 10 = yakalanamaz." ], [ "RPN", "Risk Öncelik Sayısı = S × O × D (en çok 1000)." ] ] },
    en: { short: "Finds in advance what could go wrong in a process and scores the risks; a prevention tool, before defects happen.",
      what: "For each process step you write the possible failure, its effect and its cause. You give three scores: Severity (S), Occurrence (O) and Detection difficulty (D). Their product (RPN) turns the risk into one number.",
      why: "It lets you find risky steps and act before a complaint arrives. In customer and certification audits it is proof that you do preventive action.",
      steps: [ "Press New FMEA Sheet; enter the process (e.g. Sewing line — collar attaching) and the team.", "On each row write one possible failure: process step, failure mode, effect, cause, current control.", "Score S, O and D from 1 to 10 (see the terms below). The portal calculates the RPN and colours it.", "For high-risk rows write the recommended action, owner and due date.", "When the action is done tick 'Action done' and enter the 'After action' S, O, D; the new RPN is calculated." ],
      read: "RPN ≥ 100 or Severity 9–10 means HIGH risk: action is required. 50–99 is medium, below 50 is low. With Severity 9–10 the risk counts as high even if the RPN is low (safety/legal).",
      ex: "Collar sewn crooked: S=8 (customer return), O=5 (frequent), D=4 (caught at end of line) → RPN = 8 × 5 × 4 = 160 → HIGH. Action: use a collar template.",
      link: "Open this page for processes with a persistently high DHU or processes that received complaints.",
      terms: [ [ "FMEA", "Failure Mode and Effects Analysis: finding possible failures in advance and preventing them." ], [ "S — Severity", "How bad is the effect if it happens? 1 = negligible, 10 = safety/legal." ], [ "O — Occurrence", "How often will it happen? 1 = very rare, 10 = almost always." ], [ "D — Detection", "Will it be caught before reaching the customer? 1 = certainly caught, 10 = cannot be caught." ], [ "RPN", "Risk Priority Number = S × O × D (maximum 1000)." ] ] },
    ar: { short: "بيلاقي بدري إيه ممكن يغلط في العملية وبيدّي نقط للمخاطر؛ أداة وقاية قبل ما العيب يحصل.",
      what: "لكل خطوة في العملية بتكتب العيب المحتمل وتأثيره وسببه. وبتدّي تلات درجات: الخطورة (S) والحدوث (O) وصعوبة الاكتشاف (D). حاصل ضربهم (RPN) بيحوّل الخطر لرقم واحد.",
      why: "بيخليك تلاقي الخطوات الخطرة وتتصرف قبل ما شكوى تيجي. وفي تدقيق العملاء والشهادات هو إثبات إنك بتعمل إجراء وقائي.",
      steps: [ "اضغط ورقة FMEA جديدة؛ اكتب العملية (مثلاً خط الخياطة — تركيب الياقة) والفريق.", "في كل صف اكتب عيب محتمل: خطوة العملية، نمط الفشل، التأثير، السبب، الرقابة الحالية.", "ادّي S و O و D درجة من 1 لـ10 (شوف المصطلحات تحت). البوابة بتحسب RPN وبتلوّنه.", "للصفوف عالية الخطر اكتب الإجراء المقترح والمسؤول والموعد.", "لما الإجراء يتنفذ علّم \"الإجراء اتنفذ\" واكتب S و O و D \"بعد الإجراء\"؛ RPN الجديد بيتحسب." ],
      read: "RPN ≥ 100 أو الخطورة 9–10 يعني خطر عالي: لازم إجراء. 50–99 متوسط، وأقل من 50 منخفض. لو الخطورة 9–10 الخطر بيتحسب عالي حتى لو RPN قليل (سلامة/قانوني).",
      ex: "الياقة بتتخيط مايلة: S=8 (مرتجع عميل)، O=5 (كتير)، D=4 (بتتكشف آخر الخط) ← RPN = 8 × 5 × 4 = 160 ← عالي. الإجراء: استخدام شابلون للياقة.",
      link: "افتح الصفحة دي للعمليات اللي DHU فيها عالي باستمرار أو اللي جاتلها شكاوى.",
      terms: [ [ "FMEA", "تحليل أنماط الفشل وتأثيراتها: إنك تلاقي الأعطال المحتملة بدري وتمنعها." ], [ "S — الخطورة", "التأثير هيبقى وحش قد إيه لو حصل؟ 1 = ولا حاجة، 10 = سلامة/قانوني." ], [ "O — الحدوث", "العيب بيحصل كتير قد إيه؟ 1 = نادر جداً، 10 = تقريباً دايماً." ], [ "D — الاكتشاف", "العيب هيتكشف قبل ما يوصل للعميل؟ 1 = أكيد يتكشف، 10 = مايتكشفش." ], [ "RPN", "رقم أولوية الخطر = S × O × D (أقصاه 1000)." ] ] }
  },
  ckw: {
    tr: { short: "Hazır giyim ürününü her parçada aynı sırayla, saat yönünde (yaka veya kemerden başlayıp başlangıç noktasına dönene kadar) adım adım kontrol eder; hata sayısından DHU hesaplar.",
      what: "Kontrolcü ürünü rastgele değil, hep aynı sırada gezer: önce genel görünüm ve model detayı, sonra yaka (veya kemerden) başlayıp ürünün çevresini saat yönünde dolaşır, başlangıç noktasına dönünce ön yüz, arka yüz, simetri ve iç yüzü bakar. Hata bulduğu adıma adedini ve kısa tanımını yazar.",
      why: "Sıra sabit olunca hiçbir bölge atlanmaz, her kontrolcü aynı yöntemle bakar ve sonuçlar kıyaslanabilir. Hatanın ürünün hangi adımında çıktığı görüldüğü için kök neden daha kolay bulunur.",
      steps: [ "Yeni Saat Yönünde Kontrol'e basın; ürün tipini (T-shirt veya pantolon), stili, siparişi, müşteriyi ve sorumluyu yazın.", "Kontrol edilen parça adedini yazın.", "Çizimdeki numaralara ve aşağıdaki adımlara göre her parçayı sırayla kontrol edin; her adımın altında neye bakılacağı yazar.", "Hata bulduğunuz adıma hata adedini ve kısa tanımını yazın; hata yoksa 0 bırakın.", "Sonucu okuyup kaydedin; yönetici PDF ve Excel alabilir." ],
      read: "DHU = toplam hata × 100 / kontrol edilen parça sayısıdır. Hata yoksa sonuç HATASIZ, bir hata bile varsa HATALI olur ve hatalar giderilmeden ürün sevk edilmez. Aylık raporda en çok hata çıkan adımlar sıralanır.",
      ex: "50 T-shirt kontrol edildi: 3 hata yaka adımında, 2 hata etek adımında çıktı. Toplam 5 hata → DHU = 5 × 100 / 50 = 10; sonuç HATALI, en çok hata yaka adımında.",
      link: "Hatanın fotoğrafı ve tanımı için Hata Fotoğrafı Arşivi'ni kullanın. Hat bazlı günlük takip için DHU / RFT'ye, parti kabulü için AQL Muayene'ye bakın. Sürekli tekrarlayan hata için Şikâyet ve 8D açın.",
      terms: [ [ "Saat yönünde kontrol", "Ürünü her seferinde aynı sırayla, başlangıç noktasına dönene kadar dolaşarak kontrol etme yöntemi." ], [ "DHU", "Her 100 parçada bulunan hata sayısı." ], [ "Simetri", "Ürünün sol ve sağ tarafının (omuz, kol, yan, bacak) birbirine eşit olması." ], [ "Model detay", "Baskı, nakış, arma, etiket, cep ve aksesuarın teknik föye göre yerinde ve doğru olması." ] ] },
    en: { short: "Checks a garment on every piece in the same order, clockwise (starting at the collar or waistband until you are back at the start point), step by step; calculates DHU from the defect count.",
      what: "The inspector does not look at the product at random but always follows the same order: first overall appearance and model details, then starting at the collar (or waistband) goes around the product clockwise; once back at the start point, looks at the front, back, symmetry and inside. At the step where a defect is found the count and a short description are entered.",
      why: "A fixed order means no area is skipped, every inspector uses the same method and results are comparable. Seeing at which step the defect appears makes the root cause easier to find.",
      steps: [ "Press New Clockwise Inspection; enter the product type (T-shirt or trousers), style, order, customer and the responsible person.", "Enter the number of pieces checked.", "Check each piece in order using the numbers on the drawing and the steps below; each step states what to look at.", "At the step where you find a defect enter the defect count and a short description; leave 0 if there is none.", "Read the result and save; an administrator can download PDF and Excel." ],
      read: "DHU = total defects × 100 / pieces checked. With no defects the result is NO DEFECTS; even one defect makes it DEFECTIVE and the product is not shipped until the defects are fixed. The monthly report ranks the steps with the most defects.",
      ex: "50 T-shirts were checked: 3 defects at the collar step, 2 at the hem step. Total 5 defects → DHU = 5 × 100 / 50 = 10; result DEFECTIVE, most defects at the collar step.",
      link: "Use the Defect Photo Archive for the defect photo and description. See DHU / RFT for daily line tracking and AQL Inspection for lot acceptance. For a defect that keeps repeating open a Complaint and 8D.",
      terms: [ [ "Clockwise inspection", "Checking the product in the same order every time, going around until the start point is reached." ], [ "DHU", "Defects found per 100 pieces." ], [ "Symmetry", "The left and right sides of the product (shoulder, sleeve, side, leg) being equal." ], [ "Model details", "Print, embroidery, badge, label, pocket and trims being in the right place and correct according to the tech pack." ] ] },
    ar: { short: "بيفحص المنتج الجاهز على كل قطعة بنفس الترتيب في اتجاه عقارب الساعة (من الياقة أو الحزام لحد ما نرجع لنقطة البداية) خطوة خطوة؛ وبيحسب DHU من عدد العيوب.",
      what: "المفتش مبيبصش على المنتج عشوائي لكن بيمشي دايماً بنفس الترتيب: الأول المظهر العام وتفاصيل الموديل، وبعدين يبدأ من الياقة (أو الحزام) ويلف حوالين المنتج في اتجاه الساعة؛ ولما يرجع لنقطة البداية يبص على الوش والضهر والتماثل والداخل. وعند الخطوة اللي بيلاقي فيها عيب بيكتب العدد ووصف قصير.",
      why: "الترتيب الثابت معناه مفيش حتة بتتنسي، وكل مفتش بيمشي بنفس الطريقة، والنتايج بتتقارن. ومعرفة الخطوة اللي ظهر فيها العيب بتسهّل الوصول للسبب الجذري.",
      steps: [ "اضغط فحص جديد في اتجاه الساعة؛ واكتب نوع المنتج (تي شيرت أو بنطلون) والاستايل والأوردر والعميل والمسؤول.", "اكتب عدد القطع اللي اتفحصت.", "افحص كل قطعة بالترتيب حسب الأرقام على الرسمة والخطوات تحت؛ كل خطوة مكتوب فيها تبص على إيه.", "عند الخطوة اللي لقيت فيها عيب اكتب عدد العيوب ووصف قصير؛ واسيبها 0 لو مفيش.", "اقرأ النتيجة واحفظ؛ والمدير يقدر ينزّل PDF وExcel." ],
      read: "DHU = إجمالي العيوب × 100 / عدد القطع المفحوصة. لو مفيش عيوب النتيجة بدون عيوب؛ ولو فيه عيب واحد بس تبقى فيه عيوب والمنتج مبيتشحنش قبل ما العيوب تتصلح. التقرير الشهري بيرتب الخطوات الأكتر عيوباً.",
      ex: "اتفحص 50 تي شيرت: 3 عيوب في خطوة الياقة و2 في خطوة الذيل. الإجمالي 5 عيوب ← DHU = 5 × 100 / 50 = 10؛ النتيجة فيه عيوب، وأكتر عيوب في خطوة الياقة.",
      link: "استخدم أرشيف صور العيوب لصورة العيب ووصفه. وشوف DHU / RFT للمتابعة اليومية للخط وفحص AQL لقبول الدفعة. ولو العيب بيتكرر افتح شكوى و8D.",
      terms: [ [ "الفحص في اتجاه الساعة", "طريقة فحص المنتج بنفس الترتيب كل مرة ونلف حواليه لحد ما نرجع لنقطة البداية." ], [ "DHU", "عدد العيوب في كل 100 قطعة." ], [ "التماثل", "إن الشمال واليمين في المنتج (كتف، كم، جنب، رجل) يكونوا متساويين." ], [ "تفاصيل الموديل", "إن الطباعة والتطريز والشعار والليبل والجيب والإكسسوار في مكانها وصح حسب التك باك." ] ] }
  },
  lab: {
    tr: { short: "Kumaş ve ürün laboratuvar sonuçlarını şartnameyle karşılaştırır: haslık, çekme, gramaj, pH, boncuklanma.",
      what: "Her test için ölçülen değer, müşterinin istediği sınırla (min–max) karşılaştırılır; sınırın içindeyse GEÇTİ, dışındaysa KALDI olur. Hepsi geçerse rapor KABUL, biri kalırsa RET.",
      why: "Kumaşın yıkamada boyayıp boyamadığı, çekip çekmediği gibi özellikleri sevkiyattan önce görmek iade ve para kaybını önler. Test raporları müşteri denetiminde istenir.",
      steps: [ "Yeni Test Raporu'na bas; kumaşı, partiyi ve laboratuvar/rapor no'yu yaz.", "Listeden test seç ve 'Test ekle'ye bas (örnek: Yıkama haslığı, Boyutsal değişim, GSM). Standart ve tipik sınırlar hazır gelir; müşteri şartnamene göre min/max'ı değiştir.", "Sonucu yaz. Boyutsal değişim ve gramajda önce/sonra değerlerini yaz; yüzde otomatik hesaplanır.", "Portal her testi ve raporu KABUL/RET diye gösterir." ],
      read: "Haslık derecesi 1–5'tir; 5 en iyi, genelde en az 4 istenir. Boyutsal değişimde eksi değer çekme demektir (−3% = %3 çekti). Sınırın tam üzerindeki değer de GEÇER.",
      ex: "Boy yönünde 50 cm kumaş yıkamadan sonra 47,5 cm oldu → (47,5 − 50) / 50 × 100 = −5% → sınır ±5 olduğu için GEÇTİ. Yaş sürtme haslığı 2,5 çıktı, sınır en az 3 → KALDI.",
      link: "Kalan testler için Şikâyet ve 8D açabilirsin; sonuçlar kumaş tedarikçisinin değerlendirmesinde kullanılır.",
      terms: [ [ "Haslık", "Rengin yıkama, sürtme, ter veya ışıkta ne kadar dayandığı (1–5 derece)." ], [ "GSM", "Kumaşın gramajı: metrekare başına gram (g/m²)." ], [ "Boyutsal değişim", "Yıkamadan sonra kumaşın en veya boyda çekme/uzama yüzdesi." ], [ "Boncuklanma", "Kumaş yüzeyinde tüy topakları oluşması (1–5, 5 en iyi)." ], [ "pH", "Kumaşın asitlik/bazlık değeri; cilde uygunluk için genelde 4–7,5." ], [ "Spesifikasyon", "Müşterinin istediği kabul sınırları (min–max)." ] ] },
    en: { short: "Compares fabric and product laboratory results with the specification: fastness, shrinkage, weight, pH, pilling.",
      what: "For each test the measured value is compared with the customer's limit (min–max); inside the limit is PASS, outside is FAIL. If all pass the report is ACCEPT, if one fails it is REJECT.",
      why: "Seeing properties such as colour bleeding in washing or shrinkage before shipment prevents returns and money loss. Test reports are requested in customer audits.",
      steps: [ "Press New Test Report; enter the fabric, batch and laboratory / report no.", "Choose a test from the list and press 'Add test' (e.g. Washing fastness, Dimensional change, GSM). The standard and typical limits come ready; change min/max to your customer's specification.", "Enter the result. For dimensional change and GSM enter the before/after values; the percentage is calculated automatically.", "The portal shows each test and the report as ACCEPT/REJECT." ],
      read: "Fastness grade is 1–5; 5 is best and at least 4 is usually required. In dimensional change a negative value means shrinkage (−3% = shrank 3%). A value exactly on the limit PASSES.",
      ex: "A 50 cm length of fabric measures 47.5 cm after washing → (47.5 − 50) / 50 × 100 = −5% → the limit is ±5 so PASS. Wet rubbing fastness came out 2.5 with a minimum of 3 → FAIL.",
      link: "For failed tests you can open Complaints and 8D; results are used in the fabric supplier's evaluation.",
      terms: [ [ "Fastness", "How well the colour resists washing, rubbing, sweat or light (grade 1–5)." ], [ "GSM", "Fabric weight: grams per square metre (g/m²)." ], [ "Dimensional change", "The percentage the fabric shrinks or stretches in width or length after washing." ], [ "Pilling", "Fuzz balls forming on the fabric surface (1–5, 5 is best)." ], [ "pH", "The acidity/alkalinity of the fabric; usually 4–7.5 to be skin-friendly." ], [ "Specification", "The acceptance limits the customer requires (min–max)." ] ] },
    ar: { short: "بيقارن نتايج المعمل للقماش والمنتج بالمواصفات: الثبات، الانكماش، الجرام، pH، التوبير.",
      what: "لكل اختبار القيمة المقاسة بتتقارن بحد العميل (min–max)؛ جوه الحد نجح وبرا الحد فشل. لو كلهم نجحوا التقرير مقبول، ولو واحد فشل مرفوض.",
      why: "إنك تشوف خصائص زي نزول اللون في الغسيل أو الانكماش قبل الشحن بيمنع المرتجعات وخسارة الفلوس. وتقارير الاختبار بتتطلب في تدقيق العملاء.",
      steps: [ "اضغط تقرير اختبار جديد؛ اكتب القماش والدفعة والمعمل / رقم التقرير.", "اختار اختبار من القايمة واضغط \"إضافة اختبار\" (مثلاً ثبات الغسيل، التغير الأبعادي، GSM). المعيار والحدود النموذجية بتيجي جاهزة؛ غيّر min/max حسب مواصفات العميل.", "اكتب النتيجة. في التغير الأبعادي والجرام اكتب قبل/بعد والنسبة بتتحسب لوحدها.", "البوابة بتورّي كل اختبار والتقرير مقبول/مرفوض." ],
      read: "درجة الثبات من 1 لـ5؛ 5 الأحسن وغالباً المطلوب 4 على الأقل. في التغير الأبعادي القيمة السالبة معناها انكماش (−3% = انكمش 3%). القيمة اللي على الحد بالظبط بتنجح.",
      ex: "قماش طوله 50 سم بقى 47.5 سم بعد الغسيل ← (47.5 − 50) / 50 × 100 = −5% ← الحد ±5 فنجح. ثبات الاحتكاك المبلل طلع 2.5 والحد الأدنى 3 ← فشل.",
      link: "للاختبارات الفاشلة تقدر تفتح شكوى و8D؛ والنتايج بتتستخدم في تقييم مورد القماش.",
      terms: [ [ "الثبات", "اللون بيتحمل الغسيل أو الاحتكاك أو العرق أو الضوء قد إيه (درجة 1–5)." ], [ "GSM", "وزن القماش: جرام لكل متر مربع (جم/م²)." ], [ "التغير الأبعادي", "نسبة انكماش أو تمدد القماش في العرض أو الطول بعد الغسيل." ], [ "التوبير", "تكوّن كور زغب على سطح القماش (1–5، 5 الأحسن)." ], [ "pH", "حموضة/قلوية القماش؛ غالباً 4–7.5 عشان يكون مناسب للجلد." ], [ "المواصفات", "حدود القبول اللي العميل طالبها (min–max)." ] ] }
  },
  sup: {
    tr: { short: "Tedarikçilerini kalite, teslimat, uyum, servis ve fiyata göre puanlar ve A–D sınıfına ayırır.",
      what: "Her tedarikçi için ay sonunda beş kriterden puan verilir. Kriterler ağırlıklarıyla toplanıp 0–100 arası toplam puan ve A–D sınıfı oluşur.",
      why: "Hangi tedarikçiyle devam edeceğine, hangisinden iyileştirme planı isteyeceğine veriyle karar vermeni sağlar. Müşteri denetimlerinde tedarikçi yönetimi kanıtıdır.",
      steps: [ "Yeni Tedarikçi Değerlendirmesi'ne bas; tedarikçi adını ve kategorisini yaz.", "O ay toplam kaç teslimat olduğunu ve kaçının zamanında geldiğini yaz.", "Kalite puanı için '🔄 Kalite puanını muayene kayıtlarından hesapla' düğmesine bas (tedarikçi adı AQL veya kumaş kayıtlarında 'Tedarikçi veya Bölüm' alanında geçmeli). İstersen elle yaz.", "Uyum, servis ve fiyat puanlarını 0–100 arası yaz.", "Portal toplam puanı ve sınıfı hesaplar. Kaydet." ],
      read: "A (≥ 90) stratejik, B (75–89,9) onaylı, C (60–74,9) izlemede ve iyileştirme planı istenir, D (< 60) riskli ve yönetim kararı gerekir. Aylık raporda tedarikçi sıralaması görünür.",
      ex: "Kalite 88, teslimat %90 (20 teslimattan 18'i zamanında), uyum 80, servis 70, fiyat 60 → (88×40 + 90×25 + 80×15 + 70×10 + 60×10) / 100 = 82,7 → B.",
      link: "AQL ve kumaş kontrol sonuçları kalite puanını besler. D çıkan tedarikçi için Şikâyet ve 8D aç.",
      terms: [ [ "Ağırlık", "Kriterin toplam puandaki payı: kalite %40, teslimat %25, uyum %15, servis %10, fiyat %10." ], [ "Zamanında teslimat", "Zamanında gelen teslimatların toplam teslimata oranı (%)." ], [ "Uyum", "Sertifikalar, sosyal uyum ve belgelerin tamlığı." ], [ "Sınıf", "A–D: toplam puana göre tedarikçi seviyesi." ] ] },
    en: { short: "Scores your suppliers on quality, delivery, compliance, service and price and ranks them in grades A–D.",
      what: "At the end of each month every supplier is scored on five criteria. The criteria are added up with their weights into a 0–100 total score and a grade from A to D.",
      why: "It lets you decide with data which supplier to keep and which to ask for an improvement plan. In customer audits it is proof of supplier management.",
      steps: [ "Press New Supplier Evaluation; enter the supplier name and category.", "Enter how many deliveries there were that month and how many were on time.", "For the quality score press '🔄 Calculate the quality score from inspection records' (the supplier name must appear in the 'Supplier or Department' field of AQL or fabric records). You can also type it.", "Enter the compliance, service and price scores from 0 to 100.", "The portal calculates the total score and the grade. Save." ],
      read: "A (≥ 90) strategic, B (75–89.9) approved, C (60–74.9) under watch and an improvement plan is requested, D (< 60) at risk and management must decide. The monthly report shows the supplier ranking.",
      ex: "Quality 88, delivery 90% (18 of 20 on time), compliance 80, service 70, price 60 → (88×40 + 90×25 + 80×15 + 70×10 + 60×10) / 100 = 82.7 → B.",
      link: "AQL and fabric inspection results feed the quality score. For a supplier that gets D open Complaints and 8D.",
      terms: [ [ "Weight", "A criterion's share of the total score: quality 40%, delivery 25%, compliance 15%, service 10%, price 10%." ], [ "On-time delivery", "The share of deliveries that arrived on time out of all deliveries (%)." ], [ "Compliance", "Certificates, social compliance and completeness of documents." ], [ "Grade", "A–D: the supplier's level based on the total score." ] ] },
    ar: { short: "بيدّي موردينك درجات على الجودة والتسليم والالتزام والخدمة والسعر وبيصنفهم من A لـD.",
      what: "في آخر كل شهر كل مورد بياخد درجات على خمس معايير. المعايير بتتجمع بأوزانها لدرجة كلية من 0 لـ100 وفئة من A لـD.",
      why: "بيخليك تقرر بالبيانات تكمّل مع أنهي مورد وتطلب خطة تحسين من أنهي واحد. وفي تدقيق العملاء هو إثبات إدارة الموردين.",
      steps: [ "اضغط تقييم مورد جديد؛ اكتب اسم المورد وفئته.", "اكتب عدد التسليمات في الشهر ده وكام واحدة منها كانت في الميعاد.", "لدرجة الجودة اضغط '🔄 احسب درجة الجودة من سجلات الفحص' (اسم المورد لازم يظهر في خانة 'المورد أو القسم' في سجلات AQL أو القماش). وتقدر تكتبها بإيدك.", "اكتب درجات الالتزام والخدمة والسعر من 0 لـ100.", "البوابة بتحسب الدرجة الكلية والفئة. احفظ." ],
      read: "A (≥ 90) استراتيجي، B (75–89.9) معتمد، C (60–74.9) تحت المراقبة ومطلوب خطة تحسين، D (< 60) خطر ومطلوب قرار من الإدارة. التقرير الشهري بيورّي ترتيب الموردين.",
      ex: "جودة 88، تسليم 90% (18 من 20 في الميعاد)، التزام 80، خدمة 70، سعر 60 ← (88×40 + 90×25 + 80×15 + 70×10 + 60×10) / 100 = 82.7 ← B.",
      link: "نتايج AQL وفحص القماش بتغذّي درجة الجودة. والمورد اللي ياخد D افتح له شكوى و8D.",
      terms: [ [ "الوزن", "نصيب المعيار في الدرجة الكلية: الجودة 40%، التسليم 25%، الالتزام 15%، الخدمة 10%، السعر 10%." ], [ "التسليم في الميعاد", "نسبة التسليمات اللي وصلت في الميعاد من إجمالي التسليمات (%)." ], [ "الالتزام", "الشهادات والالتزام الاجتماعي واكتمال المستندات." ], [ "الفئة", "من A لـD: مستوى المورد حسب الدرجة الكلية." ] ] }
  }
};
const QC_GUIDE = {
  tr: { title: "Kalite Kontrol Rehberi", what: "Kalite Kontrol, üretim bölümlerinin kalitesini tek yerden yönetir: ürünü kontrol et (muayene, test), hatayı izle, sorun çıkarsa çöz ve tekrar etmesini önle, tedarikçini değerlendir.",
    flow: [ "Muayene: AQL, Kumaş (4 puan), Laboratuvar", "Hat izleme: DHU / RFT", "Sorun varsa: Şikâyet ve 8D", "Önleme: FMEA", "Tedarikçi: Puan Kartı" ],
    who: "Kalite ekibi kayıt girer (yönetici veya Kalite Kontrol yetkisi gerekir). Herkes giriş yapınca kayıtları görür. PDF ve Excel raporlarını yalnız yönetici indirir.",
    tips: [ "Her sayfanın üstündeki ℹ️ kutusunu açarsan o bölümün amacını, adımlarını, örneğini ve terimlerini görürsün.", "‹ › ile geçmiş aylara, 🔎 ile tüm aylarda arama yapabilirsin.", "Kayıtlar buluta aylık saklanır ve tam yedeğe girer; silmeyi yalnız yönetici yapar." ],
    flowT: "Nasıl bir akış izlenir?", modT: "Hangi bölüm ne için?", whoT: "Kim ne yapar?", tipT: "İpuçları", glossT: "Terimler sözlüğü" },
  en: { title: "Quality Control Guide", what: "Quality Control manages the quality of the production sections in one place: check the product (inspection, tests), follow defects, solve problems and prevent them from coming back, and evaluate your suppliers.",
    flow: [ "Inspection: AQL, Fabric (4-point), Laboratory", "Line tracking: DHU / RFT", "If there is a problem: Complaints and 8D", "Prevention: FMEA", "Supplier: Scorecard" ],
    who: "The quality team enters records (an administrator or the Quality Control permission is needed). Everyone who signs in can see the records. Only an administrator downloads the PDF and Excel reports.",
    tips: [ "Open the ℹ️ box at the top of each page to see the purpose, steps, example and terms of that section.", "Use ‹ › to go to past months and 🔎 to search all months.", "Records are stored monthly in the cloud and included in the full backup; only an administrator can delete." ],
    flowT: "What is the workflow?", modT: "What is each section for?", whoT: "Who does what?", tipT: "Tips", glossT: "Glossary" },
  ar: { title: "دليل مراقبة الجودة", what: "مراقبة الجودة بتدير جودة أقسام الإنتاج في مكان واحد: افحص المنتج (فحص، اختبارات)، تابع العيوب، حل المشاكل وامنع رجوعها، وقيّم موردينك.",
    flow: [ "الفحص: AQL، القماش (4 نقاط)، المعمل", "متابعة الخط: DHU / RFT", "لو فيه مشكلة: الشكاوى و8D", "الوقاية: FMEA", "المورد: بطاقة التقييم" ],
    who: "فريق الجودة بيدخل السجلات (محتاج مدير أو صلاحية مراقبة الجودة). أي حد بيسجل دخول بيشوف السجلات. تقارير PDF و Excel المدير بس هو اللي بينزّلها.",
    tips: [ "افتح مربع ℹ️ في أول كل صفحة وشوف هدف القسم وخطواته ومثاله ومصطلحاته.", "استخدم ‹ › للشهور اللي فاتت و🔎 للبحث في كل الشهور.", "السجلات بتتخزن في السحابة شهرياً وبتدخل في النسخة الاحتياطية الكاملة؛ المدير بس اللي بيمسح." ],
    flowT: "إيه خطوات العمل؟", modT: "كل قسم لإيه؟", whoT: "مين بيعمل إيه؟", tipT: "نصايح", glossT: "قاموس المصطلحات" }
};

// ── Yardım kutusu, form notu, kutucuk açıklaması ve Rehber (28.11.2026) ──
const _qcHelpOf = tab => { const h = QC_HELP[tab]; return h ? (h[currentLang] || h.tr) : null; };
const _qcHelpShort = tab => { const h = _qcHelpOf(tab); return h ? h.short : ""; };
const _qcFormHint = tab => { const h = _qcHelpOf(tab); return h ? `<div class="qc-hint full"><b>ℹ️ ${t3("Ne için?", "What is it for?", "ده لإيه؟")}</b> ${escHtml(h.short)}${QC_EX[tab] ? ` <button type="button" class="ug-btn qc-exbtn" onclick="qcFillExample('${tab}')">📝 ${t3("Örnek doldur", "Fill example", "املا مثال")}</button>` : ""}</div>` : ""; };
function qcHelpToggle(tab, open) { try { localStorage.setItem("ems_qc_help_" + tab, open ? "1" : "0"); } catch (e) {} }
function _qcTermsHtml(terms) { return `<dl class="qc-terms">${terms.map(x => `<dt>${escHtml(x[0])}</dt><dd>${escHtml(x[1])}</dd>`).join("")}</dl>`; }
function _qcHelpHtml(tab, n) {
  const H = _qcHelpOf(tab); if (!H) return "";
  let st = null; try { st = localStorage.getItem("ems_qc_help_" + tab); } catch (e) {}
  const open = st === "1" || (st == null && !n), e = escHtml;
  return `<details class="qc-help" ${open ? "open" : ""} ontoggle="qcHelpToggle('${tab}', this.open)"><summary>ℹ️ ${t3("Bu bölüm ne işe yarar ve nasıl kullanılır?", "What is this section for and how do I use it?", "القسم ده بيعمل إيه وبستخدمه إزاي؟")}</summary>
    <div class="qc-help-b"><p class="qc-help-short">${e(H.short)}</p>
      <h5>🎯 ${t3("Ne işe yarar?", "What is it?", "بيعمل إيه؟")}</h5><p>${e(H.what)}</p>
      <h5>💡 ${t3("Neden yapılır?", "Why do it?", "ليه بنعمله؟")}</h5><p>${e(H.why)}</p>
      <h5>🪜 ${t3("Nasıl yapılır? (adım adım)", "How? (step by step)", "بنعمله إزاي؟ (خطوة خطوة)")}</h5><ol>${H.steps.map(s => `<li>${e(s)}</li>`).join("")}</ol>
      <h5>📊 ${t3("Sonucu nasıl okurum?", "How do I read the result?", "أقرأ النتيجة إزاي؟")}</h5><p>${e(H.read)}</p>
      <h5>🧮 ${t3("Örnek", "Example", "مثال")}</h5><p class="qc-help-ex">${e(H.ex)}</p>${_qcCan() && QC_EX[tab] ? `<button type="button" class="ug-btn" onclick="qcOpenExample('${tab}')">📝 ${t3("Bu örneği formda aç ve dolu hâlini gör", "Open this example in the form and see it filled", "افتح المثال ده في الفورم وشوفه معبّى")}</button>` : ""}
      ${H.link ? `<h5>🔗 ${t3("Diğer bölümlerle bağlantı", "Link to other sections", "الارتباط بالأقسام التانية")}</h5><p>${e(H.link)}</p>` : ""}
      <h5>📄 ${t3("Rapor", "Report", "التقرير")}</h5><p>${t3("Yönetici kayıtları PDF ve Excel olarak indirebilir. Her sayfanın sağ üstündeki düğmelerden alınır.", "An administrator can download the records as PDF and Excel from the buttons at the top of each page.", "المدير يقدر ينزّل السجلات PDF و Excel من الأزرار في أول كل صفحة.")}</p>
      ${H.terms && H.terms.length ? `<h5>📚 ${t3("Terimler", "Terms", "المصطلحات")}</h5>${_qcTermsHtml(H.terms)}` : ""}</div></details>`;
}
function qcGuide(dept) {
  const G = QC_GUIDE[currentLang] || QC_GUIDE.tr, e = escHtml, tabs = dept && QC_DEPT_TABS[dept] ? QC_DEPT_TABS[dept] : QC_TABS.map(x => x.k);
  const mods = tabs.map(tab => { const m = _qcTabMeta(tab); if (!m) return ""; return `<div class="qc-gmod"><div style="flex:1; min-width:0;"><b>${m.ic} ${e(_qcL(m))}</b><br><small>${e(_qcHelpShort(tab))}</small></div><button type="button" class="ug-btn" onclick="_qcDlgClose(); try { closeProdGroup(); } catch (x) {} openQc('${tab}', '${dept || ""}')">${t3("Aç", "Open", "فتح")}</button></div>`; }).join("");
  const gl = tabs.filter(tab => QC_HELP[tab]).map(tab => `<details class="qc-gl"><summary>${_qcTabMeta(tab).ic} ${e(_qcL(_qcTabMeta(tab)))}</summary>${_qcTermsHtml(_qcHelpOf(tab).terms || [])}</details>`).join("");
  _qcDlg("guide", `<div class="ug-dlg-h"><h3>📖 ${e(G.title)}</h3><button type="button" class="ug-x" onclick="_qcDlgClose()" aria-label="Kapat / Close">✕</button></div>
    <div class="ug-dlg-b"><p class="qc-help-short">${e(G.what)}</p>
      <h5 class="qc-gh">🧭 ${e(G.flowT)}</h5><ol class="qc-flow">${G.flow.map(s => `<li>${e(s)}</li>`).join("")}</ol>
      <h5 class="qc-gh">🗂️ ${e(G.modT)}</h5>${mods}
      <h5 class="qc-gh">👥 ${e(G.whoT)}</h5><p>${e(G.who)}</p>
      <h5 class="qc-gh">💡 ${e(G.tipT)}</h5><ul>${G.tips.map(s => `<li>${e(s)}</li>`).join("")}</ul>
      <h5 class="qc-gh">📚 ${e(G.glossT)}</h5>${gl}</div>
    <div class="ug-dlg-f"><button type="button" class="ug-btn pri" onclick="_qcDlgClose()">${t3("Kapat", "Close", "قفل")}</button></div>`);
}

// ═══ ÖRNEK DOLDUR (28.11.2026) ═══ her modülün formunu portalın müşteri listesinden gerçek müşteri adlarıyla dolu bir örnekle doldurur; sonuç anında hesaplanır.
// Örnek kaydedilmeden önce onay istenir; kaydedilirse notta "ÖRNEK" yazar (kolayca bulunup silinsin diye). Yeni modül eklerken QC_EX[anahtar] da yazılır.
// "Fill example": fills a module's form with a worked example using customer names from the portal's customer list; results calculate instantly. Saving asks for confirmation and tags the note "EXAMPLE".
let _qcExampleOn = "";
const _exC = (key, fb) => { try { const c = customersList.find(x => x.key === key); return c ? c.name : fb; } catch (e) { return fb; } };
const _exSet = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
const _exTag = () => t3("ÖRNEK: ", "EXAMPLE: ", "مثال: ");
const _exDate = d => { const x = new Date(); x.setDate(x.getDate() + d); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); };
const _exDef = i => _qcLang(QC_DEFECTS[i]);
function _exTeeSvg(kind) {
  const body = "M105 78 L158 52 Q200 92 242 52 L295 78 L358 150 L314 184 L286 152 L286 352 L114 352 L114 152 L86 184 L42 150 Z";
  const T = t3, lab = kind === "seam" ? T("Sökük dikiş — yan dikiş", "Open seam — side seam", "درز مفتوح — الدرز الجانبي") : kind === "hem" ? T("Dikiş hatası — etek ucu (dalgalı dikiş)", "Stitching defect — hem (wavy stitch)", "عيب خياطة — الأسفل (غرزة متموجة)") : T("Basic T-Shirt (bisiklet yaka)", "Basic T-Shirt (crew neck)", "تي شيرت بيزك (رقبة دائرية)");
  const tee = '<path d="' + body + '" fill="#1E3A8A" stroke="#172554" stroke-width="3"/><path d="M158 52 Q200 92 242 52 Q200 78 158 52 Z" fill="#0F2A63"/><path d="M158 52 Q200 92 242 52" fill="none" stroke="#93C5FD" stroke-width="2" stroke-dasharray="5 4"/>'
    + '<path d="M114 152 L114 352 M286 152 L286 352" stroke="#93C5FD" stroke-width="2" stroke-dasharray="6 5" fill="none"/><path d="M116 336 L284 336" stroke="#93C5FD" stroke-width="2" stroke-dasharray="6 5"/><path d="M86 184 L114 152 M314 184 L286 152" stroke="#93C5FD" stroke-width="2" stroke-dasharray="6 5"/>';
  let view = "0 0 400 400", extra = "";
  if (kind === "seam") {
    view = "20 110 190 190";
    extra = '<rect x="108" y="226" width="14" height="62" fill="#0B1220"/><path d="M114 226 L104 214 M114 288 L126 302 M114 238 L100 250 M114 276 L128 262" stroke="#E2E8F0" stroke-width="2" fill="none"/><circle cx="114" cy="257" r="52" fill="none" stroke="#DC2626" stroke-width="5" stroke-dasharray="10 6"/>';
  } else if (kind === "hem") {
    view = "70 250 260 150";
    extra = '<path d="M116 336 Q140 326 160 338 Q180 350 200 332 Q222 318 244 338 Q262 350 284 334" fill="none" stroke="#E2E8F0" stroke-width="3"/><path d="M116 342 L284 342" stroke="#93C5FD" stroke-width="2" stroke-dasharray="6 5"/><ellipse cx="200" cy="336" rx="105" ry="30" fill="none" stroke="#DC2626" stroke-width="5" stroke-dasharray="10 6"/>';
  }
  const vb = view.split(" ").map(Number), w = vb[2], h = vb[3];
  const caption = kind === "prod" ? "" : '<rect x="' + vb[0] + '" y="' + (vb[1] + h - 30) + '" width="' + w + '" height="30" fill="#DC2626"/><text x="' + (vb[0] + w / 2) + '" y="' + (vb[1] + h - 10) + '" text-anchor="middle" font-family="Arial,sans-serif" font-size="' + (kind === "hem" ? 14 : 13) + '" font-weight="700" fill="#fff">' + lab.replace(/&/g, "&amp;") + "</text>";
  const prodCap = kind === "prod" ? '<text x="200" y="385" text-anchor="middle" font-family="Arial,sans-serif" font-size="16" font-weight="700" fill="#334155">' + lab + "</text>" : "";
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + view + '" width="' + w * 4 + '" height="' + h * 4 + '"><rect x="' + vb[0] + '" y="' + vb[1] + '" width="' + w + '" height="' + h + '" fill="#F1F5F9"/>' + tee + extra + prodCap + caption + "</svg>";
}
function _exSvgToJpg(svg, w, h) {
  return new Promise(res => { const im = new Image(); im.onload = () => { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, w, h); x.drawImage(im, 0, 0, w, h); res(c.toDataURL("image/jpeg", 0.85)); }; im.onerror = () => res(null); im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); });
}
async function _exTeeImages() {
  const make = async k => { const svg = _exTeeSvg(k), m = svg.match(/width="(\d+)" height="(\d+)"/); return _exSvgToJpg(svg, +m[1], +m[2]); };
  return { prod: await make("prod"), seam: await make("seam"), hem: await make("hem") };
}
const QC_EX = {
  aql: () => {
    const r = document.querySelector('input[name="qc-type"][value="final"]'); if (r) r.checked = true;
    _exSet("qc-style", "Basic T-Shirt"); _exSet("qc-po", "PO-4471"); _exSet("qc-customer", _exC("lcwaikiki", "LC Waikiki")); _exSet("qc-source", t3("Konfeksiyon Hat 3", "Garment Line 3", "خط الملابس 3")); _exSet("qc-lot", 3200);
    _exSet("qc-lvl", "N"); _exSet("qc-aql-ma", "2.5"); _exSet("qc-aql-mi", "4");
    const c = document.getElementById("qc-defs"); if (c) c.innerHTML = "";
    const rowsEl = [];
    [ [ "ma", 12, 5 ], [ "ma", 13, 3 ], [ "mi", 9, 4 ], [ "mi", 15, 2 ] ].forEach(d => { qcAddDef(); const rows = document.querySelectorAll("#qc-defs .qc-drow"), row = rows[rows.length - 1]; row.querySelector(".qc-dk").value = d[0]; row.querySelector(".qc-dname").value = _exDef(d[1]); row.querySelector(".qc-dq").value = d[2]; rowsEl.push(row.closest(".qc-dwrap")); });
    _exSet("qc-note", _exTag() + t3("3200 adetlik siparişte 125 parça kontrol edildi (Normal, AQL 2,5 / 4,0): 8 majör (sökük dikiş, dikiş hatası) çıktı, majör kabul sınırı 7; parti RET. Minör 6 (sınır 10).", "125 pieces were checked in the 3200-piece order (Normal, AQL 2.5 / 4.0): 8 major defects (open seam, stitching defect) against a major accept limit of 7; lot REJECTED. Minor 6 (limit 10).", "اتفحص 125 قطعة من أوردر 3200 (عادي، AQL 2.5 / 4.0): 8 عيوب رئيسية (درز مفتوح، عيب خياطة) والحد المقبول 7؛ الدفعة مرفوضة. الثانوي 6 (الحد 10).")); qcCalc();
    _exTeeImages().then(im => {
      const put = (wrap, src) => { if (!wrap || !src || !wrap.isConnected) return; const id = _qcId(); _qcPend[id] = src; _qcPhSet(wrap, _qcPhIds(wrap).concat(id)); };
      put(document.getElementById("qc-prodwrap"), im.prod); put(rowsEl[0], im.seam); put(rowsEl[1], im.hem);
    });
  },
  fab: () => {
    _exSet("qf-fabric", "Penye 30/1 Beyaz"); _exSet("qf-supplier", t3("Tedarikçi A", "Supplier A", "المورد أ")); _exSet("qf-po", "IP-221 / Parti 7"); _exSet("qf-prof", "std"); try { qfProf(); } catch (e) {}
    const c = document.getElementById("qf-rolls"); if (c) c.innerHTML = "";
    [ [ "T-01", 91.4, 152.4, [ 10, 5, 4, 3 ] ], [ "T-02", 91.4, 152.4, [ 40, 30, 20, 10 ] ], [ "T-03", 88.2, 152.4, [ 6, 3, 1, 0 ] ] ].forEach(r => { qfAddRoll(); const rows = document.querySelectorAll("#qf-rolls .qf-roll"), e = rows[rows.length - 1]; e.querySelector(".qf-no").value = r[0]; e.querySelector(".qf-len").value = r[1]; e.querySelector(".qf-w").value = r[2]; r[3].forEach((n, i) => { e.querySelector(".qf-p" + (i + 1)).value = n; }); });
    _exSet("qf-note", _exTag() + t3("T-02 topunda yoğun delik ve leke; tedarikçiye bildirildi.", "Roll T-02 has many holes and stains; the supplier was informed.", "الرول T-02 فيه خروم وبقع كتير؛ اتبلّغ المورد.")); qfCalc();
  },
  cmp: () => {
    _exSet("cm-src", "cust"); _exSet("cm-sev", "c"); _exSet("cm-customer", _exC("next", "Next")); _exSet("cm-style", "Kadın Pantolon 8802"); _exSet("cm-po", "PO-4475"); _exSet("cm-qty", 60);
    _exSet("cm-desc", _exTag() + t3("Next teslimatında 60 adet pantolonda kırık iğne parçası bulundu.", "A broken needle fragment was found in 60 trousers of the Next delivery.", "اتلقى جزء إبرة مكسورة في 60 بنطلون من شحنة Next."));
    _exSet("cm-status", "prog"); _exSet("cm-owner", t3("Kalite Müdürü", "Quality Manager", "مدير الجودة")); _exSet("cm-due", _exDate(7));
    [ t3("İğne parçası kumaşta kaldı", "The needle fragment stayed in the fabric", "جزء الإبرة فضل في القماش"), t3("İğne değişimi kaydı tutulmuyor", "Needle changes are not recorded", "تغيير الإبر مش متسجّل"), t3("Prosedürde değişim sıklığı tanımlı değil", "The procedure has no change frequency", "الإجراء مفيهوش تكرار التغيير"), t3("Operatör eğitimi yetersiz", "Operator training is weak", "تدريب العامل ضعيف"), t3("Eğitim planında iğne kontrolü yok", "The training plan has no needle check", "خطة التدريب مفيهاش فحص الإبر") ].forEach((w, i) => _exSet("cm-w" + (i + 1), w));
    _exSet("cm-d1", t3("Kalite, hat şefi, bakım", "Quality, line chief, maintenance", "الجودة، رئيس الخط، الصيانة")); _exSet("cm-d2", t3("Next teslimatında 60 pantolonda metal parça; PO-4475.", "Metal part in 60 trousers of the Next delivery; PO-4475.", "جزء معدني في 60 بنطلون من شحنة Next؛ PO-4475."));
    _exSet("cm-d3", t3("Tüm stok metal dedektörden geçirildi.", "All stock was passed through the metal detector.", "كل المخزون اتمرر على كاشف المعادن.")); _exSet("cm-d4", t3("İğne değişim sıklığı tanımsız.", "Needle change frequency is undefined.", "تكرار تغيير الإبر مش محدد."));
    _exSet("cm-d5", t3("İğne değişim prosedürü ve formu eklendi.", "A needle change procedure and form were added.", "اتضاف إجراء ونموذج لتغيير الإبر.")); _exSet("cm-d6", t3("Hat 3'te 2 hafta izleniyor.", "Being monitored on Line 3 for 2 weeks.", "بيتتابع على الخط 3 لمدة أسبوعين."));
  },
  dhu: () => {
    _exSet("dh-line", t3("Hat 3", "Line 3", "الخط 3")); _exSet("dh-style", "Erkek Gömlek 2417"); _exSet("dh-po", "PO-4471"); _exSet("dh-insp", 400); _exSet("dh-du", 14); _exSet("dh-tgt", 3);
    const c = document.getElementById("dh-defs"); if (c) c.innerHTML = "";
    [ [ 0, 10 ], [ 3, 8 ] ].forEach(d => { dhuAddDef(); const rows = document.querySelectorAll("#dh-defs .dh-row"), row = rows[rows.length - 1]; row.querySelector(".dh-n").value = _exDef(d[0]); row.querySelector(".dh-q").value = d[1]; });
    _exSet("dh-note", _exTag() + t3("Hat 3 sabah vardiyası; iğne değişimi gecikti.", "Line 3 morning shift; needle change was late.", "الخط 3 وردية الصبح؛ تغيير الإبرة اتأخر.")); dhuLive();
  },
  fmea: () => {
    _exSet("fm-title", t3("Dikim hattı — gömlek yaka", "Sewing line — shirt collar", "خط الخياطة — ياقة القميص")); _exSet("fm-team", t3("Kalite, hat şefi, bakım", "Quality, line chief, maintenance", "الجودة، رئيس الخط، الصيانة"));
    const c = document.getElementById("fm-rows"); if (c) c.innerHTML = "";
    const rows = [ [ [ "Yaka takma", "Collar attaching", "تركيب الياقة" ], [ "Yaka çarpık dikilir", "Collar sewn crooked", "الياقة بتتخيط مايلة" ], [ "Müşteri iadesi", "Customer return", "مرتجع عميل" ], [ "Operatör becerisi", "Operator skill", "مهارة العامل" ], [ "Hat sonu kontrol", "End-of-line check", "فحص آخر الخط" ], 8, 5, 4, [ "Yaka şablonu kullan", "Use a collar template", "استخدام شابلون للياقة" ] ],
      [ [ "Pres", "Pressing", "الكي" ], [ "Yanık / leke", "Burn / stain", "حرق / بقعة" ], [ "Ürün kaybı", "Product loss", "خسارة منتج" ], [ "Sıcaklık ayarı", "Temperature setting", "ضبط الحرارة" ], [ "Sıcaklık takibi", "Temperature monitoring", "متابعة الحرارة" ], 6, 3, 3, null ],
      [ [ "Metal kontrol", "Metal check", "فحص المعادن" ], [ "Kırık iğne ürün içinde kalır", "Broken needle stays in product", "إبرة مكسورة بتفضل في المنتج" ], [ "Müşteriye zarar", "Harm to customer", "ضرر للعميل" ], [ "İğne değişim kaydı yok", "No needle change record", "مفيش سجل تغيير إبر" ], [ "Yok", "None", "مفيش" ], 10, 2, 5, [ "Metal dedektör", "Metal detector", "كاشف معادن" ] ] ];
    rows.forEach(r => { fmAddRow(); const all = document.querySelectorAll("#fm-rows .fm-row"), e = all[all.length - 1], v = (cls, x) => { e.querySelector("." + cls).value = _qcLang(x); };
      v("fm-step", r[0]); v("fm-mode", r[1]); v("fm-eff", r[2]); v("fm-cause", r[3]); v("fm-ctrl", r[4]); e.querySelector(".fm-s").value = r[5]; e.querySelector(".fm-o").value = r[6]; e.querySelector(".fm-d").value = r[7];
      if (r[8]) { v("fm-act", r[8]); e.querySelector(".fm-own").value = t3("Kalite Müdürü", "Quality Manager", "مدير الجودة"); e.querySelector(".fm-due").value = _exDate(14); } });
    _exSet("fm-note", _exTag() + t3("LC Waikiki gömlek siparişi için hazırlandı.", "Prepared for the LC Waikiki shirt order.", "اتعمل لأوردر قمصان LC Waikiki.")); fmLive();
  },
  lab: () => {
    _exSet("lb-item", "Penye 30/1 Beyaz"); _exSet("lb-batch", t3("Parti 7", "Batch 7", "الدفعة 7")); _exSet("lb-cust", _exC("inditex", "Inditex") + " / PO-3902"); _exSet("lb-lab", t3("Dahili laboratuvar / LB-2026-114", "In-house laboratory / LB-2026-114", "المعمل الداخلي / LB-2026-114"));
    const c = document.getElementById("lb-rows"); if (c) c.innerHTML = "";
    const add = (id, o) => { _exSet("lb-add", id); lbAddRow(); const all = document.querySelectorAll("#lb-rows .lb-row"), e = all[all.length - 1]; Object.keys(o).forEach(k => { const el = e.querySelector("." + k); if (el) el.value = o[k]; }); };
    add("wash_cc", { "lb-v": 4.5 }); add("rub_wet", { "lb-v": 2.5 }); add("shr_l", { "lb-a": 50, "lb-b": 47.5 }); add("gsm", { "lb-a": 160, "lb-b": 166 }); add("ph", { "lb-v": 6.8 });
    _exSet("lb-note", _exTag() + t3("Yaş sürtme haslığı şartnamenin altında; boyahane bilgilendirildi.", "Wet rubbing fastness is below the specification; the dye house was informed.", "ثبات الاحتكاك المبلل أقل من المواصفات؛ اتبلّغت المصبغة.")); lbLive();
  },
  sup: () => {
    _exSet("su-name", t3("Tedarikçi A", "Supplier A", "المورد أ")); _exSet("su-cat", "fabric"); _exSet("su-del", 20); _exSet("su-ot", 18); _exSet("su-q", 88); _exSet("su-c", 80); _exSet("su-s", 70); _exSet("su-p", 60);
    _exSet("su-note", _exTag() + t3("Gecikmeler iplik kaynaklı; " + _exC("lcwaikiki", "LC Waikiki") + " siparişlerini etkiledi. İyileştirme planı istendi.", "Delays came from yarn; they affected " + _exC("lcwaikiki", "LC Waikiki") + " orders. An improvement plan was requested.", "التأخير من الخيط؛ أثّر على أوردرات " + _exC("lcwaikiki", "LC Waikiki") + ". اتطلبت خطة تحسين.")); suLive();
  }
};
function qcFillExample(tab) {
  const dlg = document.querySelector("[data-qc-dlg]"); if (!dlg || !QC_EX[tab]) return;
  QC_EX[tab]();
  _qcExampleOn = tab;
  const hint = dlg.querySelector(".qc-hint");
  if (hint && !dlg.querySelector(".qc-exbar")) hint.insertAdjacentHTML("afterend", `<div class="qc-exbar">📝 ${t3("Örnek dolduruldu. Bu bilgiler gerçek değildir: aşağıdaki Sonuç bölümünün nasıl hesaplandığına bakın. İsterseniz değerleri değiştirip deneyin; kaydetmeden Vazgeç ile kapatabilirsiniz.", "Example filled in. This information is not real: see how the Result section is calculated below. Feel free to change the values and try; you can close with Cancel without saving.", "اتملا مثال. المعلومات دي مش حقيقية: شوف إزاي قسم النتيجة تحت بيتحسب. جرّب غيّر القيم؛ وتقدر تقفل بـ إلغاء من غير حفظ.")}</div>`);
  const res = dlg.querySelector("#qc-res, #qf-sum, #dh-res, #fm-sum, #lb-sum, #su-res"); if (res) res.scrollIntoView({ block: "center" });
}
function qcOpenExample(tab) {
  if (!_qcCan()) return;
  if (tab === "aql") openQcForm("", _qcUI.dept); else if (tab === "fab") openQfForm("", _qcUI.dept); else qgOpenForm(tab, "", _qcUI.dept);
  qcFillExample(tab);
}
function _qcExampleBlock() {
  if (!_qcExampleOn) return false;
  if (!confirm(t3("Bu form örnek verilerle dolduruldu. Örnek bilgiler gerçek kayıt olarak kaydedilsin mi?\n\nHayır derseniz kayıt yapılmaz; formu kapatabilir veya değiştirebilirsiniz.", "This form was filled with example data. Save the example as a real record?\n\nIf you say No nothing is saved; you can close or edit the form.", "الفورم ده اتملا ببيانات مثال. تحفظ المثال كسجل حقيقي؟\n\nلو قلت لأ مفيش حاجة هتتحفظ؛ تقدر تقفل أو تعدّل الفورم."))) return true;
  _qcExampleOn = ""; return false;
}

// ═══ HATA KATALOĞU VE FOTOĞRAFLAR (AQL) (28.11.2026) ═══
// Katalog: sık dikiş ve kumaş hataları; hata adı seçilince sınıfı (kritik/majör/minör) önerilir. Fotoğraf: her hata satırına en çok 3 fotoğraf; kayıt belgesine DEĞİL, portalın dosya deposuna ("ems_csr_files", depo "qc", tür "photo") yazılır,
// kayıtta yalnız fotoğraf kimlikleri (defs[].ph) durur. Kaydedilmeden kapatılırsa hiçbir şey yazılmaz. Tek muayene PDF'inde "Hata Fotoğrafları" bölümü olur. Silinen hata satırının fotoğrafı kayıt kaydedilince silinir (silme yetkisi yöneticide).
// Defect catalogue with suggested class; up to 3 photos per defect row stored in the portal's file store (not in the record), shown in the single-inspection PDF.
QC_DEFECTS.push(
  [ "Sökük dikiş", "Open seam", "درز مفتوح" ], [ "Dikiş hatası (genel)", "Stitching defect (general)", "عيب خياطة (عام)" ], [ "Eğri / kayık dikiş", "Crooked seam", "درز مايل" ],
  [ "Büzgülü dikiş", "Puckered seam", "درز مجعّد" ], [ "Dikiş payı yetersiz", "Insufficient seam allowance", "حاشية درز غير كافية" ], [ "Tekrar dikiş izi", "Re-sew mark", "أثر إعادة خياطة" ],
  [ "Kırışık veya ütü izi", "Wrinkle or pressing mark", "تجعيد أو أثر كي" ], [ "Fermuar dalgalı veya takılıyor", "Wavy or sticking zipper", "سوستة متموجة أو بتعلّق" ], [ "Düğme deliği hatası", "Buttonhole defect", "عيب عروة الزرار" ], [ "Etiket yanlış yerde", "Label in wrong position", "الليبل في مكان غلط" ]
);
const QC_DEFECT_CLS = [ "ma", "ma", "ma", "ma", "ma", "ma", "ma", "ma", "mi", "mi", "mi", "c", "ma", "ma", "mi", "mi", "ma", "mi", "mi", "ma", "ma", "mi" ];
function qcDefPick(inp) {
  try { _qcArcRowHint(inp); } catch (e) {}
  const v = String(inp.value || "").trim().toLocaleLowerCase(); if (!v) return;
  const arcHit = typeof _qcArcFind === "function" ? _qcArcFind(inp.value) : null;
  if (arcHit) { _qcArcAuto(inp, arcHit); return; }
  const i = QC_DEFECTS.findIndex(d => d.some(x => x.toLocaleLowerCase() === v));
  if (i < 0) { const a = typeof _qcArcFind === "function" ? _qcArcFind(inp.value) : null; if (a && a.cls) { const w0 = inp.closest(".qc-dwrap"), s0 = w0 && w0.querySelector(".qc-dk"); if (s0) { s0.value = a.cls; qcCalc(); } } return; }
  if (!QC_DEFECT_CLS[i]) return;
  const w = inp.closest(".qc-dwrap"), sel = w && w.querySelector(".qc-dk"); if (sel) sel.value = QC_DEFECT_CLS[i];
  qcCalc();
}
const _qcPend = {};
const QC_PH_MAX = 3;
const _qcPhIds = row => { try { return JSON.parse(row.dataset.ph || "[]"); } catch (e) { return []; } };
function _qcPhSet(row, ids) { row.dataset.ph = JSON.stringify(ids); _qcPhRender(row); }
function _qcPhRender(row) {
  const box = row && row.querySelector(".qc-dph"); if (!box) return;
  const ids = _qcPhIds(row), mx = +row.dataset.max || QC_PH_MAX;
  box.innerHTML = ids.map(id => `<span class="qc-ph"><img data-qph="${id}" alt="" style="visibility:hidden"><button type="button" class="qc-ph-x" onclick="qcPhDel(this, '${id}')" aria-label="${escHtml(t3("Fotoğrafı kaldır", "Remove photo", "شيل الصورة"))}">✕</button></span>`).join("")
    + (ids.length < mx ? `<button type="button" class="ug-btn qc-ph-add" onclick="qcPhAdd(this)">📷 ${t3("Fotoğraf ekle", "Add photo", "ضيف صورة")}${ids.length ? " (" + ids.length + "/" + mx + ")" : ""}</button>` : "");
  box.querySelectorAll("img[data-qph]").forEach(im => {
    const id = im.dataset.qph, show = d => { if (d && im.isConnected) { im.src = d; im.style.visibility = "visible"; im.onclick = () => { try { _ugLightbox(d); } catch (e) {} }; } };
    if (_qcPend[id]) show(_qcPend[id]); else _loadDocFileData("qc", id, "photo", show);
  });
}
function qcPhAdd(btn) {
  const row = btn.closest(".qc-dwrap"); if (!row) return;
  const inp = document.createElement("input"); inp.type = "file"; inp.accept = "image/*"; inp.style.display = "none";
  inp.addEventListener("change", ev => {
    const f = ev.target.files && ev.target.files[0]; inp.remove(); if (!f) return;
    _processUploadedFileToImage(f, 1100, dataUrl => { const id = _qcId(); _qcPend[id] = dataUrl; _qcPhSet(row, _qcPhIds(row).concat(id)); }, () => alert(t3("Dosya okunamadı.", "Could not read the file.", "معرفناش نقرا الملف.")));
  }, { once: true });
  document.body.appendChild(inp); inp.click();
}
function qcPhDel(btn, id) {
  const row = btn.closest(".qc-dwrap"); if (!row) return;
  if (!confirm(t3("Bu fotoğraf kaldırılsın mı?", "Remove this photo?", "عايز تشيل الصورة دي؟"))) return;
  _qcPhSet(row, _qcPhIds(row).filter(x => x !== id));
}
// Kayıt sonrası: bekleyen fotoğrafları yaz, kaldırılanları sil
function _qcPhCommit(oldDefs, newDefs) {
  const ids = defs => { const a = []; (defs || []).forEach(d => (d.ph || []).forEach(i => a.push(i))); return a; };
  const oldIds = ids(oldDefs), newIds = ids(newDefs);
  newIds.forEach(id => { if (_qcPend[id]) _saveDocFileData("qc", id, "photo", _qcPend[id], ok => { if (!ok) alert(t3("Bir hata fotoğrafı kaydedilemedi.", "A defect photo could not be saved.", "مقدرناش نحفظ صورة عيب.")); }); });
  oldIds.filter(id => newIds.indexOf(id) < 0).forEach(id => { try { _deleteDocFileData("qc", id, "photo"); } catch (e) {} });
  Object.keys(_qcPend).forEach(k => { delete _qcPend[k]; });
}
async function _qcLoadPhotos(it) {
  const ids = []; (it.defs || []).forEach(d => (d.ph || []).forEach(i => ids.push(i))); if (it.prodPh) ids.push(it.prodPh); const map = {};
  await Promise.all(ids.map(id => Promise.race([ new Promise(res => _loadDocFileData("qc", id, "photo", d => { if (d) map[id] = d; res(); })), new Promise(res => setTimeout(res, 20000)) ])));
  return map;
}
const _qcPhotosHtml = (it, map) => {
  const items = []; (it.defs || []).forEach(d => (d.ph || []).forEach(id => { if (map && map[id]) items.push({ src: map[id], d: d }); }));
  if (!items.length) return "";
  const card = (x, n) => { const c = QC_CLASSES.find(k => k.k === x.d.k) || QC_CLASSES[2]; return `<div style="width:calc(50% - 5px); border:1px solid #CBD5E1; border-radius:8px; overflow:hidden;"><div style="background:#F1F5F9; display:flex; align-items:center; justify-content:center; height:180px;"><img src="${x.src}" style="max-width:100%; max-height:180px; display:block;" alt=""></div><div style="padding:5px 10px; font-size:11.5px; font-weight:700;"><span style="color:${c.c};">${escHtml(_qcL(c))}</span> · ${escHtml(x.d.name || "—")} <span style="color:#64748B; font-weight:600;">(${n + 1})</span></div></div>`; };
  const rows = []; for (let i = 0; i < items.length; i += 2) rows.push(`<div style="display:flex; gap:10px; margin-bottom:10px;">${card(items[i], i)}${items[i + 1] ? card(items[i + 1], i + 1) : ""}</div>`);
  return `<div>${_qgTitle("📷", t3("Hata Fotoğrafları", "Defect Photos", "صور العيوب"))}${rows[0]}</div>${rows.slice(1).join("")}`;
};
function qcPdfOne(id) {
  if (!_qcIsAdmin()) return; const it = _qcFind(id); if (!it) return;
  _qcLoadPhotos(it).then(map => _qcSavePdf(() => _qcAqlReportHtml(it, map), "NSCS_AQL_Muayene_" + _qcFile(it.style) + "_" + it.date + ".pdf"));
}

const _qcProdPhotoHtml = (it, map) => (it.prodPh && map && map[it.prodPh]) ? `<div style="margin:12px 0; border:1px solid #CBD5E1; border-radius:8px; overflow:hidden;"><div style="background:#F1F5F9; display:flex; align-items:center; justify-content:center; height:200px;"><img src="${map[it.prodPh]}" style="max-width:100%; max-height:200px; display:block;" alt=""></div><div style="padding:5px 10px; font-size:11.5px; font-weight:700; color:#334155;">📷 ${t3("Ürün", "Product", "المنتج")}: ${escHtml(it.style || "—")}</div></div>` : "";

let _qcFmOpen = false;
const _qcPa = (n, c, p) => { if (p <= 0) return 1; if (p >= 1) return 0; const lf = [ 0 ]; for (let i = 1; i <= n; i++) lf[i] = lf[i - 1] + Math.log(i); let s = 0; for (let d = 0; d <= c && d <= n; d++) s += Math.exp(lf[n] - lf[d] - lf[n - d] + d * Math.log(p) + (n - d) * Math.log(1 - p)); return Math.min(1, s); };
function _qcFormulaHtml(plan, lot) {
  const f = _qcFmtAql, A = QC_PLAN_AQL[plan.level], pa = k => Math.round(_qcPa(plan.n, plan.ac[k], plan.aql[k] / 100) * 1000) / 10;
  const rows = QC_LEVEL_LIST.map(e => { const r = QC_PLAN_TBL[e[0]][plan.band], on = e[0] === plan.level;
    return `<tr class="${on ? "on" : ""}"><td>${escHtml(currentLang === "en" ? e[2] : currentLang === "ar" ? e[3] : e[1])} · AQL ${f(QC_PLAN_AQL[e[0]])}</td><td>${r[0]}</td><td>${r[1]} / ${r[1] + 1}</td><td>${r[2]} / ${r[2] + 1}</td><td>${on ? "✔" : ""}</td></tr>`; }).join("");
  return `<details class="qc-formula" ${_qcFmOpen ? "open" : ""} ontoggle="_qcFmOpen = this.open"><summary>🧮 ${t3("Hesap: AQL planı tablosu (bu parti için)", "Calculation: the AQL plan table (for this lot)", "الحساب: جدول خطة AQL (للدفعة دي)")}</summary><div class="qc-formula-b">
    <ol><li>${t3("Parti", "Lot", "الدفعة")} <b>${lot}</b> → ${t3("parti aralığı", "lot range", "نطاق الدفعة")} <b>${QC_LOT_LBL[plan.band]}</b></li>
      <li>${t3("Plan", "Plan", "الخطة")}: <b>${_qcLvName(plan.level)} · AQL ${f(A)}</b> → ${t3("kontrol edilecek adet", "pieces to inspect", "عدد القطع للفحص")} <b>${plan.nStd}</b>${plan.full ? " (" + t3("parti numuneden küçük: %100 muayene", "lot is not larger than the sample: 100% inspection", "الدفعة أصغر من العينة: فحص 100%") + ")" : ""}</li>
      <li>${t3("Majör", "Major", "رئيسي")} (AQL ${f(plan.aql.ma)}): ${t3("kabul", "accept", "قبول")} <b>${plan.ac.ma}</b>, ${t3("ret", "reject", "رفض")} ${plan.re.ma} · ${t3("Minör", "Minor", "ثانوي")} (AQL ${f(plan.aql.mi)}): ${t3("kabul", "accept", "قبول")} <b>${plan.ac.mi}</b>, ${t3("ret", "reject", "رفض")} ${plan.re.mi} · ${t3("Kritik", "Critical", "حرج")}: ${t3("kabul", "accept", "قبول")} <b>0</b>, ${t3("ret", "reject", "رفض")} 1</li>
      <li>${t3("Kabul olasılığı (parti tam AQL kadar hatalıysa)", "Acceptance probability (if the lot is exactly at the AQL)", "احتمال القبول (لو الدفعة على الـ AQL بالظبط)")}: ${t3("majör", "major", "رئيسي")} <b>%${pa("ma")}</b> · ${t3("minör", "minor", "ثانوي")} <b>%${pa("mi")}</b> <span class="ug-muted">(${t3("binom dağılımı", "binomial", "توزيع ذو الحدين")})</span></li></ol>
    <div class="ug-muted" style="margin:6px 0;">${t3("Bu parti aralığı için üç planın sayıları:", "The numbers of the three plans for this lot range:", "أرقام الخطط التلاتة لنطاق الدفعة ده:")}</div>
    <table class="qc-ftbl"><thead><tr><th>${t3("Plan", "Plan", "الخطة")}</th><th>${t3("Kontrol edilecek", "To inspect", "للفحص")}</th><th>${t3("Majör kabul / ret", "Major acc / rej", "رئيسي قبول / رفض")}</th><th>${t3("Minör kabul / ret", "Minor acc / rej", "ثانوي قبول / رفض")}</th><th>${t3("Seçili", "Selected", "المختار")}</th></tr></thead><tbody>${rows}</tbody></table>
    <div style="margin-top:8px;"><button type="button" class="ug-btn" onclick="qcStdTable()">📋 ${t3("AQL planı tablosunu gör", "See the AQL plan table", "شوف جدول خطة AQL")}</button></div></div></details>`;
}

// ═══ HATA FOTOĞRAFI ARŞİVİ (28.11.2026) ═══
// Referans hata kayıtları depoda `hata-arsivi/manifest.json` içinde, fotoğrafları gruplara göre klasörlerde durur (kumas, etiket, aksesuar, leke, baski, dikim, yikama).
// Kayıt: { g: grup, main, code, tr, en, ar, cls: c|ma|mi, n: {tr,en,ar} not, d: {tr,en,ar} tanım, f: fotoğraf yolu, src: kaynak }.
// Arşiv diyaloğunda gruba, sınıfa ve metne göre aranır; AQL formu açıkken "Forma ekle" hata satırını sınıfı ve fotoğrafıyla ekler, kumaş formunda kumaş hata türü olarak ekler.
// Yeni fotoğraf: dosyayı klasöre koy (aynı adla değiştirmek yeter), manifest.json'da satırı düzenle, sürümü artır.
const QC_ARC_GROUPS = [
  { k: "iplik", ic: "🧶", tr: "İplik", en: "Yarn", ar: "الغزل" }, { k: "kumas", ic: "🧵", tr: "Kumaş ve örgü", en: "Fabric and knitting", ar: "القماش والتريكو" }, { k: "boya", ic: "💧", tr: "Boya", en: "Dyeing", ar: "الصباغة" },
  { k: "baski", ic: "🖨️", tr: "Baskı", en: "Printing", ar: "الطباعة" }, { k: "nakis", ic: "🪡", tr: "Nakış", en: "Embroidery", ar: "التطريز" },
  { k: "dikim", ic: "🧵", tr: "Dikim", en: "Sewing", ar: "الخياطة" }, { k: "etiket", ic: "🏷️", tr: "Etiket", en: "Labels", ar: "الليبلات" }, { k: "aksesuar", ic: "🔘", tr: "Aksesuar ve güvenlik", en: "Accessories and safety", ar: "الإكسسوارات والسلامة" },
  { k: "leke", ic: "🧼", tr: "Leke, temizlik ve ütü", en: "Stains, cleanliness and pressing", ar: "البقع والنظافة والكي" }, { k: "yikama", ic: "🧺", tr: "Yıkama ve iplik temizliği", en: "Washing and trimming", ar: "الغسيل وتنظيف الخيوط" }
];
// Hangi bölümde kontrol yapılıyorsa YALNIZ o bölümün hata tanımları ve fotoğrafları çıkar (kullanıcı kuralı 28.11.2026, tüm bölümler için). Bölüm seçilmemişse hepsi.
const QC_DEPT_ARC = { iplik: [ "iplik" ], orgu: [ "kumas" ], boya: [ "boya" ], kumas: [ "kumas" ], baski: [ "baski" ], nakis: [ "nakis" ], konfeksiyon: [ "dikim", "etiket", "aksesuar", "leke", "yikama" ] };
function _qcCurDept() { const el = document.getElementById("qc-dept") || document.getElementById("qf-dept"); return el ? (el.value || "") : (_qcUI.dept || ""); }
const _qcArcAllowed = () => QC_DEPT_ARC[_qcCurDept()] || null;
let _qcArc = null, _qcArcQ = "", _qcArcC = "", _qcArcG = "", _qcArcN = 48, _qcArcLoading = null;
function _qcArcLoad() {
  if (_qcArc) return Promise.resolve(_qcArc);
  if (_qcArcLoading) return _qcArcLoading;
  _qcArcLoading = fetch("hata-arsivi/manifest.json?v=" + (typeof EMS_BUILD !== "undefined" ? encodeURIComponent(EMS_BUILD) : Date.now())).then(r => r.ok ? r.json() : []).catch(() => []).then(a => { _qcArcBase = Array.isArray(a) ? a : []; _qcArc = _qcArcBase.slice(); _qcArcRebuild(); _qcArcCustomWatch(); _qcArcLoading = null; return _qcArc; });
  return _qcArcLoading;
}
const _qcArcName = x => currentLang === "en" ? (x.en || x.tr || "") : currentLang === "ar" ? (x.ar || x.tr || "") : (x.tr || "");
const _qcArcLabel = x => (x.code ? x.code + " " : "") + _qcArcName(x);
const _qcArcLoc = o => o ? (currentLang === "en" ? (o.en || o.tr) : currentLang === "ar" ? (o.ar || o.tr) : o.tr) : "";
const _qcArcUrl = x => "hata-arsivi/" + encodeURI(x.f);
const _qcArcGName = k => { const g = QC_ARC_GROUPS.find(x => x.k === k); return g ? g.ic + " " + _qcL(g) : k; };
// Arşiv kaydını hata adından bul (üç dilde ad veya "kod ad" biçimi)
function _qcArcFind(name, grp) {
  const v = String(name || "").trim().toLocaleLowerCase(); if (!v || !_qcArc) return null;
  return _qcArc.find(x => (!grp || x.g === grp) && [ x.tr, x.en, x.ar, (x.code || "") + " " + x.tr, (x.code || "") + " " + x.en, (x.code || "") + " " + x.ar ].some(s => String(s || "").trim().toLocaleLowerCase() === v)) || null;
}
// Hata adı listeleri bölüme göre kurulur: genel konfeksiyon hataları yalnız konfeksiyonda (veya bölüm seçilmemişse), arşiv adları yalnız bölümün gruplarından; bölüm değişince yenilenir
function _qcArcFill() {
  const dept = _qcCurDept(), allow = QC_DEPT_ARC[dept] || null;
  const base = document.getElementById("qc-def-list");
  if (base) { base.querySelectorAll("option:not([data-arc])").forEach(o => o.remove()); if (!dept || dept === "konfeksiyon") base.insertAdjacentHTML("afterbegin", QC_DEFECTS.map(d => `<option value="${escHtml(_qcLang(d))}"></option>`).join("")); }
  [ "qc-dept", "qf-dept" ].forEach(id => { const el = document.getElementById(id); if (el && !el.dataset.arcBound) { el.dataset.arcBound = "1"; el.addEventListener("change", _qcArcFill); } });
  _qcArcLoad().then(arc => {
    const fill = (id, groups) => { const dl = document.getElementById(id); if (!dl) return; dl.querySelectorAll("[data-arc]").forEach(o => o.remove()); dl.insertAdjacentHTML("beforeend", arc.filter(x => groups.indexOf(x.g) >= 0).map(x => `<option data-arc="1" value="${escHtml(_qcArcLabel(x))}"></option>`).join("")); };
    fill("qc-def-list", allow || QC_ARC_GROUPS.map(g => g.k)); fill("qf-def-list", allow || [ "kumas", "boya", "iplik" ]);
  });
}
// Hata adı listeden (arşiv) seçilince sınıf ve örnek fotoğraf otomatik gelir; başka hata seçilirse önceki otomatik fotoğraf değişir, elle eklenen fotoğraflara dokunulmaz
function _qcArcAuto(inp, a) {
  const w = inp.closest(".qc-dwrap"); if (!w) return;
  const sel = w.querySelector(".qc-dk"); if (sel && a.cls) sel.value = a.cls;
  const key = a.f || a.ph || "", prev = w.dataset.arcPh || "";
  if (w.dataset.arcKey === key && (prev || !key)) { qcCalc(); return; }
  let ids = _qcPhIds(w); if (prev) { ids = ids.filter(x => x !== prev); delete _qcPend[prev]; w.dataset.arcPh = ""; }
  w.dataset.arcKey = key;
  _qcPhSet(w, ids); qcCalc();
  if (!key || ids.length >= QC_PH_MAX) return;
  _qcArcPhoto(a, d => { if (!d || !w.isConnected || w.dataset.arcKey !== key) return; const id = _qcId(); _qcPend[id] = d; w.dataset.arcPh = id; _qcPhSet(w, _qcPhIds(w).concat(id)); });
}
// ── Arşive hata ve fotoğraf ekleme (29.11.2026) ──
// Arşivde olmayan hata için "Arşive hata ekle" (grup, ad, sınıf, açıklama, fotoğraf); fotoğrafı olmayan kayıtta kartta "Fotoğraf ekle". Kayıtlar `ems_csr/qc_arc_custom` belgesinde (items), fotoğraflar dosya deposunda ("qc", kimlik, "photo").
// Eklenen kayıtlar arşiv listesine, hata adı listelerine ve otomatik fotoğraf eklemeye hemen katılır; silmek yönetici yetkisindedir. Fotoğrafı olmayan hazır kayda eklenen fotoğraf `ov` (üzerine yazma) kaydı olarak tutulur.
const _QC_ARC_LS = "ems_qc_arc_custom_v1";
let _qcArcBase = null, _qcArcCustom = [], _qcArcCustomWatching = false, _qcArcNewPh = "";
function _qcArcCustomWatch() {
  if (_qcArcCustomWatching) return; _qcArcCustomWatching = true;
  try { const a = JSON.parse(localStorage.getItem(_QC_ARC_LS) || "[]"); if (Array.isArray(a) && !_qcArcCustom.length) _qcArcCustom = a; } catch (e) {}
  if (!(FIREBASE_ENABLED && fbDb)) return;
  fbDb.collection("ems_csr").doc("qc_arc_custom").onSnapshot(snap => {
    const arr = snap.exists && Array.isArray(snap.data().items) ? snap.data().items : [];
    _qcArcCustom = arr; _snapshotBaseline("qc_arc_custom", arr); _qcArcRebuild();
    try { if (document.getElementById("qc-dlg-arc")) _qcArcRender(); _qcArcFill(); } catch (e) {}
  }, err => { _qcArcCustomWatching = false; console.error("Firestore okuma hatası (qc_arc_custom):", err); });
}
function _qcArcCustomSave() {
  try { localStorage.setItem(_QC_ARC_LS, JSON.stringify(_qcArcCustom)); } catch (e) {}
  if (!(FIREBASE_ENABLED && fbDb)) return Promise.resolve(true);
  if (!_canSaveNow()) return Promise.resolve(false);
  return _transactionalMergeSave("qc_arc_custom", cloud => ({ items: _mergeArrayById(cloud.items, _qcArcCustom, _cloudBaselines["qc_arc_custom"]), ..._saveMeta() }));
}
const _qcArcKey = x => x.g + "|" + (x.main || "") + "|" + (x.code || x.tr);
function _qcArcRebuild() {
  if (!_qcArcBase) return;
  const ov = {}; _qcArcCustom.forEach(c => { if (c.ov && c.ph) ov[c.ov] = c; });
  _qcArc = _qcArcBase.map(b => { const o = ov[_qcArcKey(b)]; return o && !b.f ? Object.assign({}, b, { ph: o.ph, cid: o.id }) : b; })
    .concat(_qcArcCustom.filter(c => !c.ov).map(c => ({ g: c.g, main: "", code: "", tr: c.name, en: c.name, ar: c.name, cls: c.cls || "", d: c.d ? { tr: c.d, en: c.d, ar: c.d } : null, f: "", ph: c.ph || "", cid: c.id, custom: true, src: c.byName || "" })));
}
// Kartlarda eklenen fotoğrafları (dosya deposundan) yükle
function _qcArcLoadCustomImgs(root) {
  (root || document).querySelectorAll("img[data-cph]").forEach(im => _loadDocFileData("qc", im.dataset.cph, "photo", d => { if (d && im.isConnected) { im.src = d; im.style.visibility = "visible"; im.onclick = () => { try { _ugLightbox(d); } catch (e) {} }; } }));
}
// Yeni hata penceresi (ad, grup, sınıf, açıklama, fotoğraf); ön doldurma: { name, cls, ph (veri URL'si) }
function qcArcNew(pre) {
  if (!_qcCan()) return; pre = pre || {}; _qcArcNewPh = pre.ph || "";
  const allow = _qcArcAllowed(), gs = QC_ARC_GROUPS.filter(g => !allow || allow.indexOf(g.k) >= 0);
  _qcDlg("arcnew", `<div class="ug-dlg-h"><h3>➕ ${t3("Arşive Hata Ekle", "Add a Defect to the Archive", "إضافة عيب للأرشيف")}</h3><button type="button" class="ug-x" onclick="document.getElementById('qc-dlg-arcnew').remove()" aria-label="Kapat / Close">✕</button></div>
    <div class="ug-dlg-b"><div class="ug-muted" style="margin-bottom:8px;">${t3("Arşivde olmayan bir hatayı ve fotoğrafını ekleyin; sonra hata adını seçince fotoğrafı otomatik gelir. Eklenen hatayı yönetici silebilir.", "Add a defect that is not in the archive with its photo; afterwards choosing the defect name adds the photo automatically. An administrator can delete an added defect.", "ضيف عيب مش موجود في الأرشيف مع صورته؛ وبعدها لما تختار اسم العيب الصورة بتيجي لوحدها. المدير يقدر يمسح العيب المضاف.")}</div>
      <div class="ug-form"><label class="full">${t3("Hata adı *", "Defect name *", "اسم العيب *")}<input id="qa-name" class="ug-in" value="${escHtml(pre.name || "")}" autocomplete="off"></label>
        <label>${t3("Grup (bölüm)", "Group (section)", "المجموعة (القسم)")}<select id="qa-g" class="ug-in">${gs.map(g => `<option value="${g.k}">${escHtml(g.ic + " " + _qcL(g))}</option>`).join("")}</select></label>
        <label>${t3("Sınıf", "Class", "الفئة")}<select id="qa-cls" class="ug-in">${QC_CLASSES.map(c => `<option value="${c.k}" ${(pre.cls || "mi") === c.k ? "selected" : ""}>${escHtml(_qcL(c))}</option>`).join("")}</select></label>
        <label class="full">${t3("Açıklama (isteğe bağlı)", "Description (optional)", "الوصف (اختياري)")}<textarea id="qa-d" class="ug-in" rows="2" style="width:100%; box-sizing:border-box;"></textarea></label>
        <div class="full"><div class="ug-lbl">📷 ${t3("Fotoğraf", "Photo", "صورة")}</div><div id="qa-ph" class="qc-dph"></div><button type="button" class="ug-btn" onclick="qcArcNewPick()">📷 ${t3("Fotoğraf seç", "Choose a photo", "اختار صورة")}</button></div></div></div>
    <div class="ug-dlg-f"><button type="button" class="ug-btn pri" onclick="qcArcNewSave()">💾 ${t3("Arşive ekle", "Add to the archive", "ضيف للأرشيف")}</button><button type="button" class="ug-btn" onclick="document.getElementById('qc-dlg-arcnew').remove()">${t3("Vazgeç", "Cancel", "إلغاء")}</button></div>`);
  _qcArcNewPrev();
}
function _qcArcNewPrev() { const b = document.getElementById("qa-ph"); if (b) b.innerHTML = _qcArcNewPh ? `<span class="qc-ph"><img src="${_qcArcNewPh}" alt=""></span>` : `<span class="ug-muted">${t3("Fotoğraf seçilmedi.", "No photo chosen.", "مفيش صورة مختارة.")}</span>`; }
function qcArcNewPick() {
  const inp = document.createElement("input"); inp.type = "file"; inp.accept = "image/*"; inp.style.display = "none";
  inp.addEventListener("change", ev => { const f = ev.target.files && ev.target.files[0]; inp.remove(); if (!f) return; _processUploadedFileToImage(f, 1100, d => { _qcArcNewPh = d; _qcArcNewPrev(); }, () => alert(t3("Dosya okunamadı.", "Could not read the file.", "معرفناش نقرا الملف."))); }, { once: true });
  document.body.appendChild(inp); inp.click();
}
function _qcArcMe() { return { by: fbAuth && fbAuth.currentUser ? fbAuth.currentUser.email : currentUserEmail || "", byName: currentUserName || "" }; }
function qcArcNewSave() {
  if (!_qcCan()) return;
  const name = (document.getElementById("qa-name").value || "").trim(), g = document.getElementById("qa-g").value, cls = document.getElementById("qa-cls").value, d = (document.getElementById("qa-d").value || "").trim();
  if (!name) { alert(t3("Hata adı zorunludur.", "The defect name is required.", "اسم العيب مطلوب.")); return; }
  if (_qcArcFind(name)) { alert(t3("Bu hata arşivde zaten var. Fotoğrafı yoksa kartındaki 'Fotoğraf ekle' düğmesini kullanın.", "This defect is already in the archive. If it has no photo, use the 'Add photo' button on its card.", "العيب ده موجود في الأرشيف. لو مفيش له صورة استخدم زرار 'ضيف صورة' على الكارت.")); return; }
  const id = _qcId(), pid = _qcArcNewPh ? _qcId() : "", me = _qcArcMe();
  const item = Object.assign({ id: id, g: g, name: name, cls: cls, d: d, ph: pid, at: new Date().toISOString() }, me);
  const done = () => { _qcArcCustom.push(item); _qcArcRebuild(); _qcArcCustomSave().then(ok => { if (ok) showEmsToast("✅ " + t3("Hata arşive eklendi.", "Defect added to the archive.", "اتضاف العيب للأرشيف.")); }); const dl = document.getElementById("qc-dlg-arcnew"); if (dl) dl.remove(); try { if (document.getElementById("qc-dlg-arc")) _qcArcRender(); _qcArcFill(); } catch (e) {} };
  if (pid) _saveDocFileData("qc", pid, "photo", _qcArcNewPh, ok => { if (ok === false) { alert(t3("Fotoğraf kaydedilemedi.", "The photo could not be saved.", "الصورة ماتحفظتش.")); return; } done(); }); else done();
}
// Fotoğrafı olmayan kayda (hazır veya eklenmiş) fotoğraf ekle
function qcArcAddPhoto(i) {
  if (!_qcCan()) return; const x = (_qcArc || [])[i]; if (!x || x.f || x.ph) return;
  const inp = document.createElement("input"); inp.type = "file"; inp.accept = "image/*"; inp.style.display = "none";
  inp.addEventListener("change", ev => {
    const f = ev.target.files && ev.target.files[0]; inp.remove(); if (!f) return;
    _processUploadedFileToImage(f, 1100, d => {
      const pid = _qcId();
      _saveDocFileData("qc", pid, "photo", d, ok => {
        if (ok === false) { alert(t3("Fotoğraf kaydedilemedi.", "The photo could not be saved.", "الصورة ماتحفظتش.")); return; }
        if (x.custom) { const it = _qcArcCustom.find(c => c.id === x.cid); if (it) it.ph = pid; }
        else _qcArcCustom.push(Object.assign({ id: _qcId(), ov: _qcArcKey(x), ph: pid, at: new Date().toISOString() }, _qcArcMe()));
        _qcArcRebuild(); _qcArcCustomSave().then(ok2 => { if (ok2) showEmsToast("✅ " + t3("Fotoğraf eklendi.", "Photo added.", "اتضافت الصورة.")); });
        try { _qcArcRender(); } catch (e) {}
      });
    }, () => alert(t3("Dosya okunamadı.", "Could not read the file.", "معرفناش نقرا الملف.")));
  }, { once: true });
  document.body.appendChild(inp); inp.click();
}
// Eklenen hatayı veya fotoğrafı sil (yalnız yönetici)
function qcArcDel(i) {
  if (currentUserRole !== "admin") return; const x = (_qcArc || [])[i]; if (!x || !x.cid) return;
  if (!confirm(t3("Bu eklenen hata / fotoğraf arşivden silinsin mi?\n", "Delete this added defect / photo from the archive?\n", "تمسح العيب / الصورة المضافة دي من الأرشيف؟\n") + _qcArcName(x))) return;
  const it = _qcArcCustom.find(c => c.id === x.cid); if (!it) return;
  if (it.ph) { try { _deleteDocFileData("qc", it.ph, "photo"); } catch (e) {} }
  _qcArcCustom = _qcArcCustom.filter(c => c.id !== x.cid); _qcArcRebuild(); _qcArcCustomSave(); try { _qcArcRender(); _qcArcFill(); } catch (e) {}
}
// Formdaki hata satırında yazılan ad arşivde yoksa "Arşive ekle" düğmesi çıkar
function _qcArcRowHint(inp) {
  const w = inp.closest(".qc-dwrap"); if (!w) return;
  const v = String(inp.value || "").trim(), old = w.querySelector(".qc-arcadd");
  const need = v.length >= 3 && _qcCan() && _qcArc && !_qcArcFind(v);
  if (!need) { if (old) old.remove(); return; }
  if (old) return;
  w.insertAdjacentHTML("beforeend", `<div class="qc-arcadd"><button type="button" class="ug-btn" onclick="qcArcNewFromRow(this)">📚 ${t3("Bu hata arşivde yok: arşive ekle (fotoğrafıyla)", "Not in the archive: add it (with its photo)", "العيب ده مش في الأرشيف: ضيفه (مع صورته)")}</button></div>`);
}
function qcArcNewFromRow(btn) {
  const w = btn.closest(".qc-dwrap"); if (!w) return;
  const inp = w.querySelector(".qc-dname, .qf-dname"), cls = w.querySelector(".qc-dk"), ids = _qcPhIds(w), first = ids[0];
  const open = ph => qcArcNew({ name: inp ? inp.value.trim() : "", cls: cls ? cls.value : "mi", ph: ph || "" });
  if (!first) { open(""); return; }
  if (_qcPend[first]) { open(_qcPend[first]); return; }
  _loadDocFileData("qc", first, "photo", d => open(d || ""));
}
async function qcDefectArchive(grp) {
  await _qcArcLoad(); _qcArcQ = ""; _qcArcC = ""; _qcArcN = 48;
  const inF = !!document.getElementById("qf-defs"), inA = !!document.getElementById("qc-defs");
  const allow0 = _qcArcAllowed(); _qcArcG = typeof grp === "string" && (!allow0 || allow0.indexOf(grp) >= 0) ? grp : "";
  _qcDlg("arc", `<div class="ug-dlg-h"><h3>📚 ${t3("Hata Fotoğrafı Arşivi", "Defect Photo Archive", "أرشيف صور العيوب")}</h3><button type="button" class="ug-x" onclick="document.getElementById('qc-dlg-arc').remove()" aria-label="Kapat / Close">✕</button></div>
    <div class="ug-dlg-b"><div class="ug-muted" style="margin-bottom:8px;">${t3("Müşteri denetimlerinde kullanılan hata sınıflandırma listeleri (LC Waikiki): her hata için kod, sınıf (kritik, majör, minör), açıklama ve örnek fotoğraf. Hatanın nasıl göründüğünü karşılaştırmak için kullanın.", "Defect classification lists used in customer audits (LC Waikiki): for each defect the code, class (critical, major, minor), description and a sample photo. Use them to compare how a defect looks.", "قوائم تصنيف العيوب المستخدمة في تدقيقات العملاء (LC Waikiki): لكل عيب الكود والفئة (حرج، رئيسي، ثانوي) والوصف وصورة مثال. استخدمها تقارن شكل العيب.")}${inA || inF ? " " + t3("Forma eklemek için kartın altındaki düğmeyi kullanın.", "To add to the form, use the button under the card.", "للإضافة للفورم استخدم الزرار تحت الكارت.") : ""}</div>
      ${_qcCan() ? `<div style="margin-bottom:8px;"><button type="button" class="ug-btn pri" onclick="qcArcNew()">➕ ${t3("Arşive hata ekle", "Add a defect to the archive", "ضيف عيب للأرشيف")}</button></div>` : ""}
      <div class="qc-arc-bar"><input id="qc-arc-q" class="ug-in" type="search" placeholder="${escHtml(t3("Hata veya kod ara (1096, sökük dikiş, leke…)", "Search a defect or code (1096, open seam, stain…)", "دور على عيب أو كود (1096، درز مفتوح، بقعة…)"))}" oninput="_qcArcQ = this.value; _qcArcN = 48; _qcArcRender()">
        <div class="qc-filt" id="qc-arc-g2"></div><div class="qc-filt" id="qc-arc-c"></div></div>
      <div id="qc-arc-cnt" class="ug-muted" style="margin:4px 0 8px;"></div><div id="qc-arc-g" class="qc-arc-g"></div><div id="qc-arc-more" style="text-align:center; margin-top:10px;"></div></div>
    <div class="ug-dlg-f"><button type="button" class="ug-btn pri" onclick="document.getElementById('qc-dlg-arc').remove()">${t3("Kapat", "Close", "إغلاق")}</button></div>`);
  _qcArcRender();
}
function _qcArcSet(kind, v) { if (kind === "g") _qcArcG = v; else _qcArcC = v; _qcArcN = 48; _qcArcRender(); }
function _qcArcMore() { _qcArcN += 48; _qcArcRender(); }
function _qcArcRender() {
  const g = document.getElementById("qc-arc-g"); if (!g) return;
  const q = _qcArcQ.trim().toLocaleLowerCase(), inA = !!document.getElementById("qc-defs"), inF = !!document.getElementById("qf-defs"), allow = _qcArcAllowed(), arc0 = _qcArc || [], arc = allow ? arc0.filter(a => allow.indexOf(a.g) >= 0) : arc0;
  const chip = (kind, cur, k, label) => `<button type="button" class="${cur === k ? "on" : ""}" onclick="_qcArcSet('${kind}', '${k}')">${escHtml(label)}</button>`;
  const gb = document.getElementById("qc-arc-g2"), cb = document.getElementById("qc-arc-c");
  if (gb) gb.innerHTML = chip("g", _qcArcG, "", t3("Tüm gruplar", "All groups", "كل المجموعات") + " (" + arc.length + ")") + QC_ARC_GROUPS.filter(x => !allow || allow.indexOf(x.k) >= 0).map(x => chip("g", _qcArcG, x.k, x.ic + " " + _qcL(x) + " (" + arc.filter(a => a.g === x.k).length + ")")).join("");
  if (cb) cb.innerHTML = chip("c", _qcArcC, "", t3("Tüm sınıflar", "All classes", "كل الفئات")) + QC_CLASSES.map(c => chip("c", _qcArcC, c.k, _qcL(c))).join("");
  const rows = arc0.map((x, i) => ({ x: x, i: i })).filter(r => (!allow || allow.indexOf(r.x.g) >= 0) && (!_qcArcG || r.x.g === _qcArcG) && (!_qcArcC || r.x.cls === _qcArcC) && (!q || [ r.x.tr, r.x.en, r.x.ar, r.x.code, r.x.main, r.x.d && r.x.d.tr, r.x.d && r.x.d.en ].join(" ").toLocaleLowerCase().indexOf(q) >= 0));
  const cnt = document.getElementById("qc-arc-cnt"), more = document.getElementById("qc-arc-more");
  if (cnt) cnt.textContent = rows.length + " " + t3("kayıt", "records", "سجل");
  if (!rows.length) { g.innerHTML = `<div class="qc-empty">${arc.length ? t3("Aramaya uyan kayıt yok.", "No record matches the search.", "مفيش سجل بيطابق البحث.") : t3("Arşiv yüklenemedi veya henüz boş.", "The archive could not be loaded or is empty.", "الأرشيف ماتحملش أو فاضي.")}</div>`; if (more) more.innerHTML = ""; return; }
  g.innerHTML = rows.slice(0, _qcArcN).map(r => { const x = r.x, c = x.cls ? QC_CLASSES.find(k => k.k === x.cls) : null, can = _qcCan() && (inA || inF);
    return `<div class="qc-arc-card">${x.f ? `<img loading="lazy" src="${escHtml(_qcArcUrl(x))}" alt="${escHtml(_qcArcName(x))}" onclick="try{ _ugLightbox(this.src); }catch(e){}">` : x.ph ? `<img data-cph="${escHtml(x.ph)}" alt="${escHtml(_qcArcName(x))}" style="visibility:hidden">` : `<div class="qc-arc-noimg">${escHtml(_qcArcGName(x.g).split(" ")[0])}<small>${t3("Fotoğraf yok", "No photo", "مفيش صورة")}</small></div>`}
      <div class="qc-arc-t"><b>${escHtml(_qcArcName(x))}</b><span class="qc-arc-m">${x.code ? "<code>" + escHtml((x.main ? x.main + "-" : "") + x.code) + "</code> · " : ""}${escHtml(_qcArcGName(x.g))}${c ? ` · <span style="color:${c.c}; font-weight:800;">${escHtml(_qcL(c))}</span>` : ""}</span>
      ${x.d ? `<span class="qc-arc-d">${escHtml(_qcArcLoc(x.d))}</span>` : ""}${x.n ? `<span class="qc-arc-n">ℹ️ ${escHtml(_qcArcLoc(x.n))}</span>` : ""}</div>${can ? `<button type="button" class="ug-btn" onclick="qcArcUse(${r.i})">➕ ${t3("Forma ekle", "Add to form", "ضيف للفورم")}</button>` : ""}${_qcCan() && !x.f && !x.ph ? `<button type="button" class="ug-btn" onclick="qcArcAddPhoto(${r.i})">📷 ${t3("Fotoğraf ekle", "Add photo", "ضيف صورة")}</button>` : ""}${currentUserRole === "admin" && x.cid ? `<button type="button" class="ug-btn danger" onclick="qcArcDel(${r.i})">🗑️ ${t3("Sil", "Delete", "حذف")}</button>` : ""}</div>`; }).join("");
  _qcArcLoadCustomImgs(g);
  if (more) more.innerHTML = rows.length > _qcArcN ? `<button type="button" class="ug-btn" onclick="_qcArcMore()">${t3("Daha fazla göster", "Show more", "اعرض أكتر")} (${rows.length - _qcArcN})</button>` : "";
}
// Arşiv fotoğrafını form fotoğrafı olarak al (kaydedilince dosya deposuna yazılır)
function _qcArcPhoto(x, done) {
  if (x.ph && !x.f) { _loadDocFileData("qc", x.ph, "photo", d => done(d || "")); return; }
  if (!x.f) { done(""); return; }
  fetch(_qcArcUrl(x)).then(r => { if (!r.ok) throw new Error("x"); return r.blob(); }).then(b => {
    _processUploadedFileToImage(new File([ b ], "arsiv.jpg", { type: b.type || "image/jpeg" }), 1100, d => done(d), () => done(""));
  }).catch(() => done(""));
}
function qcArcUse(i) {
  const x = (_qcArc || [])[i]; if (!x) return;
  const done = () => { const dl = document.getElementById("qc-dlg-arc"); if (dl) dl.remove(); showEmsToast("✅ " + t3("Hata forma eklendi; bulunan adedini yazın.", "Defect added to the form; enter the quantity found.", "اتضاف العيب للفورم؛ اكتب العدد اللي لقيته.")); };
  if (document.getElementById("qf-defs")) {
    _qcArcPhoto(x, d => { qfAddDef(_qcArcName(x)); const rows = document.querySelectorAll("#qf-defs .qc-dwrap"), w = rows[rows.length - 1]; if (w && d) { const id = _qcId(); _qcPend[id] = d; _qcPhSet(w, [ id ]); } done(); });
  } else if (document.getElementById("qc-defs")) {
    _qcArcPhoto(x, d => { qcAddDef(); const rows = document.querySelectorAll("#qc-defs .qc-dwrap"), w = rows[rows.length - 1]; if (!w) return; w.querySelector(".qc-dk").value = x.cls || "mi"; w.querySelector(".qc-dname").value = _qcArcLabel(x); if (d) { const id = _qcId(); _qcPend[id] = d; _qcPhSet(w, [ id ]); } qcCalc(); done(); });
  }
}
// ── Kumaş kontrol formu: bulunan hata türleri ──
function _qfDefRow(d) {
  d = d || { name: "", qty: 1, ph: [] };
  return `<div class="qc-dwrap" data-ph="${escHtml(JSON.stringify(d.ph || []))}"><div class="qf-drow"><input class="ug-in qf-dname" list="qf-def-list" value="${escHtml(d.name || "")}" placeholder="${escHtml(t3("Hata türü (arşivden seçin veya yazın)", "Defect type (pick from the archive or type)", "نوع العيب (اختار من الأرشيف أو اكتب)"))}" autocomplete="off" oninput="qfDefPick(this)">
    <input class="ug-in qf-dq" type="number" min="1" step="1" value="${d.qty || 1}" inputmode="numeric" aria-label="${escHtml(t3("Adet", "Qty", "العدد"))}">
    <button type="button" class="ug-btn" onclick="this.closest('.qc-dwrap').remove();" aria-label="${escHtml(t3("Sil", "Remove", "حذف"))}">✕</button></div><div class="qc-dph"></div></div>`;
}
function qfDefPick(inp) { try { _qcArcRowHint(inp); } catch (e) {} const a = typeof _qcArcFind === "function" ? _qcArcFind(inp.value) : null; if (a) _qcArcAuto(inp, a); }
function qfAddDef(name) { const c = document.getElementById("qf-defs"); if (!c) return; c.insertAdjacentHTML("beforeend", _qfDefRow(name ? { name: name, qty: 1, ph: [] } : null)); _qcPhRender(c.lastElementChild); }
function _qfReadDefs() { return Array.from(document.querySelectorAll("#qf-defs .qc-dwrap")).map(r => ({ name: r.querySelector(".qf-dname").value.trim(), qty: Math.max(0, Math.floor(Number(r.querySelector(".qf-dq").value) || 0)), ph: _qcPhIds(r) })).filter(d => d.name && d.qty > 0); }
const _qfPhotosHtml = (it, map) => {
  const items = []; (it.defs || []).forEach(d => (d.ph || []).forEach(id => { if (map && map[id]) items.push({ src: map[id], d: d }); }));
  if (!items.length) return "";
  const card = (x, n) => `<div style="width:calc(50% - 5px); border:1px solid #CBD5E1; border-radius:8px; overflow:hidden;"><div style="background:#F1F5F9; display:flex; align-items:center; justify-content:center; height:180px;"><img src="${x.src}" style="max-width:100%; max-height:180px; display:block;" alt=""></div><div style="padding:5px 10px; font-size:11.5px; font-weight:700;">${escHtml(x.d.name || "—")} <span style="color:#64748B; font-weight:600;">(${n + 1})</span></div></div>`;
  const rows = []; for (let i = 0; i < items.length; i += 2) rows.push(`<div style="display:flex; gap:10px; margin-bottom:10px;">${card(items[i], i)}${items[i + 1] ? card(items[i + 1], i + 1) : ""}</div>`);
  return `<div>${_qgTitle("📷", t3("Hata Fotoğrafları", "Defect Photos", "صور العيوب"))}${rows[0]}</div>${rows.slice(1).join("")}`;
};
// PDF: bulunan hata türleri tablosu, fotoğraflar ve arşivden hata tanımı (referans fotoğraflı)
function _qfDefsHtml(it, phMap, arcImg) {
  const defs = it.defs || []; if (!defs.length) return "";
  const esc = escHtml, tot = defs.reduce((s, d) => s + d.qty, 0);
  const tbl = `<div style="font-size:13px; font-weight:900; color:#1E293B; margin:12px 0 6px;">🔍 ${t3("Bulunan Hata Türleri", "Defect Types Found", "أنواع العيوب الموجودة")}</div>
    <table style="width:100%; border-collapse:collapse; table-layout:fixed;"><colgroup><col style="width:78%"><col style="width:22%"></colgroup><thead><tr><th style="${_qcTH}">${t3("Hata", "Defect", "العيب")}</th><th style="${_qcTH}">${t3("Adet", "Qty", "العدد")}</th></tr></thead><tbody>${defs.map(d => `<tr><td style="${_qcTD} font-weight:700;">${esc(d.name)}</td><td style="${_qcTD} font-weight:800;">${d.qty}</td></tr>`).join("")}<tr><td style="${_qcTD} font-weight:900;">${t3("Toplam", "Total", "الإجمالي")}</td><td style="${_qcTD} font-weight:900;">${tot}</td></tr></tbody></table>`;
  const refs = defs.map(d => ({ d: d, a: _qcArcFind(d.name, "kumas") })).filter(r => r.a && (r.a.d || r.a.f));
  const seen = {}; const uniq = refs.filter(r => (seen[r.a.tr] ? false : (seen[r.a.tr] = true)));
  const card = r => `<div style="width:calc(50% - 5px); border:1px solid #CBD5E1; border-radius:8px; overflow:hidden; display:flex; gap:8px; align-items:flex-start; padding:6px;">${arcImg && arcImg[r.a.f] ? `<img src="${arcImg[r.a.f]}" style="width:84px; height:84px; object-fit:cover; border-radius:6px; flex:none;" alt="">` : ""}<div style="font-size:11px; line-height:1.45;"><b style="font-size:12px;">${esc(_qcArcName(r.a))}</b>${r.a.d ? `<div style="color:#475569;">${esc(_qcArcLoc(r.a.d))}</div>` : ""}</div></div>`;
  const rows = []; for (let i = 0; i < uniq.length; i += 2) rows.push(`<div style="display:flex; gap:10px; margin-bottom:8px;">${card(uniq[i])}${uniq[i + 1] ? card(uniq[i + 1]) : ""}</div>`);
  const refHtml = rows.length ? `<div>${_qgTitle("📘", t3("Hata Tanımları (LC Waikiki kumaş hata listesi)", "Defect Definitions (LC Waikiki fabric defect list)", "تعريفات العيوب (قائمة عيوب القماش من LC Waikiki)"))}${rows[0]}</div>${rows.slice(1).join("")}` : "";
  return tbl + _qfPhotosHtml(it, phMap) + refHtml;
}
async function qfPdfOne(id) {
  if (!_qcIsAdmin()) return; const it = _qfFind(id); if (!it) return;
  await _qcArcLoad(); const map = await _qcLoadPhotos(it), arcImg = {};
  await Promise.all((it.defs || []).map(d => _qcArcFind(d.name, "kumas")).filter(a => a && a.f).map(a => new Promise(res => { _qcArcPhoto(a, d => { if (d) arcImg[a.f] = d; res(); }); })));
  _qcSavePdf(() => _qcFabReportHtml(it, map, arcImg), "NSCS_Kumas_Kontrol_" + _qcFile(it.fabric) + "_" + it.date + ".pdf");
}

// Kumaş bölümü (Üretim Raporları → Kumaş): kumaş kontrolü (4 puan) ilk sırada, diğer kalite modülleri arkasında.
QC_DEPT_TABS.kumas = [ "fab", "cmp", "fmea", "lab", "sup" ];
