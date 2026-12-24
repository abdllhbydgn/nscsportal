// ═══ ÜR-GE (ÜRÜN GELİŞTİRME) — proje, numune ve test takibi (17.10.2026) ═══
// Veri: bulutta ayrı "urge" belgesi (urgeProjects / urgeSamples / urgeTests). Yetki: "urge" kapsamı (Kullanıcı Yönetimi); personel yetki katmanı (_REC_POLICY) geçerli.
// Data: separate "urge" cloud document. Permission: "urge" scope (User Management); the staff permission layer (_REC_POLICY) applies.
let urgeProjects = [], urgeSamples = [], urgeTests = [];
let _urgeLoaded = false, _urgeCloudStarted = false;
const _URGE_LS = "ems_urge_v1";
let _urgeUI = { tab: "dash", q: "", kind: "", stage: "", cust: "", state: "active", sStatus: "", sType: "", sProj: "", tRes: "", tType: "", tProj: "" };

const URGE_STAGES = [
  { k: "idea", ic: "💡", c: "#8B5CF6", tr: "Fikir ve Brief", en: "Idea and Brief", ar: "الفكرة والملخص" },
  { k: "design", ic: "✏️", c: "#0EA5E9", tr: "Tasarım ve Teknik Föy", en: "Design and Tech Pack", ar: "التصميم والمواصفات الفنية" },
  { k: "sample", ic: "🧵", c: "#F59E0B", tr: "Numune", en: "Sampling", ar: "العينات" },
  { k: "test", ic: "🧪", c: "#14B8A6", tr: "Test ve Deneme", en: "Testing and Trials", ar: "الاختبار والتجارب" },
  { k: "approval", ic: "🤝", c: "#6366F1", tr: "Müşteri Onayı", en: "Customer Approval", ar: "موافقة العميل" },
  { k: "ready", ic: "🏭", c: "#16A34A", tr: "Üretime Hazır", en: "Ready for Production", ar: "جاهز للإنتاج" },
  { k: "done", ic: "✅", c: "#15803D", tr: "Tamamlandı", en: "Completed", ar: "مكتمل" }
];
// Ar-Ge (araştırma ve geliştirme) projelerinin aşamaları / stages of Ar-Ge (research and development) projects
const ARGE_STAGES = [
  { k: "a_idea", ic: "💡", c: "#8B5CF6", tr: "Fikir ve Hipotez", en: "Idea and Hypothesis", ar: "الفكرة والفرضية" },
  { k: "a_research", ic: "🔬", c: "#0EA5E9", tr: "Araştırma", en: "Research", ar: "البحث" },
  { k: "a_pilot", ic: "⚗️", c: "#F59E0B", tr: "Pilot Deneme", en: "Pilot Trial", ar: "تجربة تجريبية" },
  { k: "a_validate", ic: "📈", c: "#14B8A6", tr: "Doğrulama", en: "Validation", ar: "التحقق" },
  { k: "a_apply", ic: "🏭", c: "#16A34A", tr: "Uygulamaya Alma", en: "Implementation", ar: "التطبيق" },
  { k: "done", ic: "✅", c: "#15803D", tr: "Tamamlandı", en: "Completed", ar: "مكتمل" }
];
const URGE_KINDS = [
  { k: "urge", ic: "🧵", c: "#1A3660", tr: "Ür-Ge (Ürün Geliştirme)", en: "Ür-Ge (Product Development)", ar: "تطوير المنتجات", sh: "Ür-Ge", shEn: "Ür-Ge", shAr: "Ür-Ge" },
  { k: "arge", ic: "🔬", c: "#7C3AED", tr: "Ar-Ge (Araştırma ve Geliştirme)", en: "Ar-Ge (Research and Development)", ar: "البحث والتطوير", sh: "Ar-Ge", shEn: "Ar-Ge", shAr: "Ar-Ge" }
];
const _ugKind = p => (p && p.kind === "arge") ? "arge" : "urge";
const _ugStages = p => _ugKind(p) === "arge" ? ARGE_STAGES : URGE_STAGES;
const _ugStageAny = k => URGE_STAGES.concat(ARGE_STAGES).find(x => x.k === k) || URGE_STAGES[0];
function _ugStageOptsAll(sel, emptyLabel) {
  const o = x => `<option value="${x.k}" ${x.k === sel ? "selected" : ""}>${escHtml(x.ic + " " + _ugL(x))}</option>`;
  return `<option value="">${emptyLabel}</option><optgroup label="Ür-Ge">${URGE_STAGES.map(o).join("")}</optgroup><optgroup label="Ar-Ge">${ARGE_STAGES.filter(x => x.k !== "done").map(o).join("")}</optgroup>`;
}
const URGE_STATES = [
  { k: "active", tr: "Aktif", en: "Active", ar: "نشط" },
  { k: "hold", tr: "Beklemede", en: "On Hold", ar: "معلّق" },
  { k: "cancel", tr: "İptal", en: "Cancelled", ar: "ملغي" }
];
const URGE_PRIOS = [
  { k: "low", tr: "Düşük", en: "Low", ar: "منخفضة", c: "#64748B" },
  { k: "normal", tr: "Normal", en: "Normal", ar: "عادية", c: "#0EA5E9" },
  { k: "high", tr: "Yüksek", en: "High", ar: "عالية", c: "#F59E0B" },
  { k: "urgent", tr: "Acil", en: "Urgent", ar: "مستعجلة", c: "#DC2626" }
];
const URGE_CATS = [
  { k: "tee", tr: "Tişört", en: "T-Shirt", ar: "تي شيرت" }, { k: "sweat", tr: "Sweatshirt", en: "Sweatshirt", ar: "سويت شيرت" },
  { k: "pants", tr: "Pantolon ve Şort", en: "Trousers and Shorts", ar: "بناطيل وشورتات" }, { k: "dress", tr: "Elbise ve Etek", en: "Dress and Skirt", ar: "فساتين وجيبات" },
  { k: "outer", tr: "Dış Giyim", en: "Outerwear", ar: "ملابس خارجية" }, { k: "under", tr: "İç Giyim ve Pijama", en: "Underwear and Sleepwear", ar: "ملابس داخلية وبيجامات" },
  { k: "kids", tr: "Çocuk", en: "Kids", ar: "أطفال" }, { k: "fabric", tr: "Kumaş Geliştirme", en: "Fabric Development", ar: "تطوير الأقمشة" },
  { k: "other", tr: "Diğer", en: "Other", ar: "أخرى" }
];
const URGE_DEPTS = [
  { k: "yarn", tr: "İplik", en: "Yarn", ar: "الغزل" }, { k: "knit", tr: "Örgü", en: "Knitting", ar: "التريكو" },
  { k: "dye", tr: "Boya", en: "Dyeing", ar: "الصباغة" }, { k: "print", tr: "Baskı", en: "Printing", ar: "الطباعة" },
  { k: "emb", tr: "Nakış", en: "Embroidery", ar: "التطريز" }, { k: "garment", tr: "Konfeksiyon", en: "Garment", ar: "الملابس الجاهزة" }
];
const URGE_STYPES = [
  { k: "labdip", tr: "Lab Dip (Renk)", en: "Lab Dip (Colour)", ar: "عينة لون" }, { k: "strike", tr: "Strike-off (Baskı)", en: "Strike-off (Print)", ar: "عينة طباعة" },
  { k: "emb", tr: "Nakış Numunesi", en: "Embroidery Sample", ar: "عينة تطريز" }, { k: "fabric", tr: "Kumaş Numunesi", en: "Fabric Sample", ar: "عينة قماش" },
  { k: "proto", tr: "Proto", en: "Proto", ar: "نموذج أولي" }, { k: "fit", tr: "Fit", en: "Fit", ar: "عينة القياس" },
  { k: "sizeset", tr: "Size Set", en: "Size Set", ar: "مجموعة المقاسات" }, { k: "pp", tr: "PP (Üretim Öncesi)", en: "PP (Pre-Production)", ar: "عينة ما قبل الإنتاج" },
  { k: "top", tr: "TOP (Üretim Numunesi)", en: "TOP (Production Sample)", ar: "عينة الإنتاج" }, { k: "ship", tr: "Sevk Numunesi", en: "Shipment Sample", ar: "عينة الشحن" }
];
const URGE_SSTAT = [
  { k: "prep", tr: "Hazırlanıyor", en: "In Preparation", ar: "قيد التجهيز", c: "#64748B", ic: "🛠️" },
  { k: "sent", tr: "Gönderildi", en: "Sent", ar: "اتبعتت", c: "#0EA5E9", ic: "📤" },
  { k: "approved", tr: "Onaylandı", en: "Approved", ar: "اتوافق عليه", c: "#16A34A", ic: "✅" },
  { k: "revise", tr: "Revize İstendi", en: "Revision Requested", ar: "مطلوب تعديل", c: "#F59E0B", ic: "🔁" },
  { k: "rejected", tr: "Reddedildi", en: "Rejected", ar: "مرفوضة", c: "#DC2626", ic: "⛔" }
];
const URGE_TTYPES = [
  { k: "shrink", tr: "Çekme (Boyutsal Değişim)", en: "Shrinkage (Dimensional Change)", ar: "الانكماش" }, { k: "wash", tr: "Yıkama Haslığı", en: "Wash Fastness", ar: "ثبات الغسيل" },
  { k: "rub", tr: "Sürtme Haslığı", en: "Rubbing Fastness", ar: "ثبات الاحتكاك" }, { k: "light", tr: "Işık Haslığı", en: "Light Fastness", ar: "ثبات الضوء" },
  { k: "sweat", tr: "Ter Haslığı", en: "Perspiration Fastness", ar: "ثبات العرق" }, { k: "pilling", tr: "Boncuklanma", en: "Pilling", ar: "التوبير" },
  { k: "burst", tr: "Patlama Mukavemeti", en: "Bursting Strength", ar: "مقاومة الانفجار" }, { k: "tear", tr: "Yırtılma ve Çekme Dayanımı", en: "Tear and Tensile Strength", ar: "مقاومة التمزق والشد" },
  { k: "gsm", tr: "Gramaj", en: "Fabric Weight (GSM)", ar: "وزن القماش" }, { k: "spiral", tr: "Spirality (Bükülme)", en: "Spirality (Twist)", ar: "الالتواء" },
  { k: "chem", tr: "Kimyasal (Azo, Formaldehit, pH)", en: "Chemical (Azo, Formaldehyde, pH)", ar: "كيماوي" }, { k: "lab", tr: "Laboratuvar Analizi", en: "Laboratory Analysis", ar: "تحليل معملي" }, { k: "pilot", tr: "Pilot Deneme", en: "Pilot Trial", ar: "تجربة تجريبية" }, { k: "durab", tr: "Dayanıklılık ve Yaşlandırma", en: "Durability and Ageing", ar: "المتانة والتقادم" }, { k: "resource", tr: "Su ve Enerji Ölçümü", en: "Water and Energy Measurement", ar: "قياس المياه والطاقة" }, { k: "other", tr: "Diğer", en: "Other", ar: "أخرى" }
];
const URGE_TRES = [
  { k: "pending", tr: "Sonuç Bekleniyor", en: "Pending", ar: "مستني النتيجة", c: "#64748B", ic: "⏳" },
  { k: "pass", tr: "Geçti", en: "Pass", ar: "ناجح", c: "#16A34A", ic: "✅" },
  { k: "fail", tr: "Kaldı", en: "Fail", ar: "راسب", c: "#DC2626", ic: "⛔" }
];

_REC_POLICY.urgeProjects = { doc: "urge", field: "urgeProjects", scope: "urge", tr: "Ür-Ge Projeleri", en: "Product Development Projects", ar: "مشاريع تطوير المنتجات" };
_REC_POLICY.urgeSamples = { doc: "urge", field: "urgeSamples", scope: "urge", tr: "Ür-Ge Numuneleri", en: "Product Development Samples", ar: "عينات تطوير المنتجات" };
_REC_POLICY.urgeTests = { doc: "urge", field: "urgeTests", scope: "urge", tr: "Ür-Ge Testleri", en: "Product Development Tests", ar: "اختبارات تطوير المنتجات" };
document.addEventListener("keydown", e => {
  if ((e.key === "Enter" || e.key === " ") && e.target && e.target.getAttribute && e.target.getAttribute("role") === "button" && e.target.closest && e.target.closest("#urge-modal, [data-ug-dlg]")) { e.preventDefault(); e.target.click(); }
});
const _ugL = o => o ? (currentLang === "en" ? o.en : currentLang === "ar" ? o.ar : o.tr) : "";
const _ugGet = (arr, k) => arr.find(x => x.k === k) || arr[0];
const _ugToday = () => _localISODate();
const _ugLoc = () => currentLang === "ar" ? "ar-EG" : currentLang === "en" ? "en-GB" : "tr-TR";
const _ugDays = d => d ? Math.round((new Date(d + "T00:00:00") - new Date(_ugToday() + "T00:00:00")) / 864e5) : null;
const _ugDate = d => d ? new Date(d + "T00:00:00").toLocaleDateString(_ugLoc(), { day: "2-digit", month: "2-digit", year: "numeric" }) : "—";
const _ugId = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const _ugCan = () => { try { return canEditScope("urge"); } catch (e) { return false; } };
const _ugCust = k => (customersList || []).find(c => c.key === k);
const _ugCustName = p => p.customer ? ((_ugCust(p.customer) || {}).name || p.customer) : (p.customerOther || "");
const _ugCustColor = p => (p.customer && (_ugCust(p.customer) || {}).color) || "#64748B";
const _ugProj = id => urgeProjects.find(p => p.id === id);
const _ugActive = p => p.state === "active" && p.stage !== "done";
const _ugSOpen = s => s.status === "prep" || s.status === "sent";
function _ugProjLabel(id) { const p = _ugProj(id); return p ? p.code + " · " + p.name : t3("(silinmiş proje)", "(deleted project)", "(مشروع ممسوح)"); }
function _ugChip(txt, color, ic) { return `<span class="ug-chip" style="--c:${color}">${ic ? ic + " " : ""}${escHtml(txt)}</span>`; }
function _ugDueHtml(d, open) {
  if (!d) return `<span class="ug-muted">—</span>`;
  const n = _ugDays(d);
  if (open && n < 0) return `<span class="ug-late" title="${_ugDate(d)}">⏰ ${_ugDate(d)} · ${-n} ${t3("gün gecikti", "days late", "يوم تأخير")}</span>`;
  if (open && n <= 7) return `<span class="ug-soon" title="${_ugDate(d)}">📅 ${_ugDate(d)} · ${n === 0 ? t3("bugün", "today", "اليوم") : n + " " + t3("gün kaldı", "days left", "أيام فاضلة")}</span>`;
  return `<span>📅 ${_ugDate(d)}</span>`;
}

// ── Yükleme / kaydetme ──
function _urgeLoadLocal() {
  try {
    const o = JSON.parse(localStorage.getItem(_URGE_LS) || "null");
    if (o && !_urgeLoaded) { urgeProjects = o.p || []; urgeSamples = o.s || []; urgeTests = o.t || []; }
  } catch (e) {}
}
function _urgeApply(d) {
  urgeProjects = Array.isArray(d.urgeProjects) ? d.urgeProjects : [];
  urgeSamples = Array.isArray(d.urgeSamples) ? d.urgeSamples : [];
  urgeTests = Array.isArray(d.urgeTests) ? d.urgeTests : [];
  _snapshotBaseline("urgeProjects", urgeProjects);
  _snapshotBaseline("urgeSamples", urgeSamples);
  _snapshotBaseline("urgeTests", urgeTests);
  _urgeLoaded = true;
}
function _urgeCloudStart() {
  if (_urgeCloudStarted || !(FIREBASE_ENABLED && fbDb)) return;
  _urgeCloudStarted = true;
  fbDb.collection("ems_csr").doc("urge").onSnapshot(snap => {
    _urgeApply(snap.exists ? snap.data() : {});
    try { _urgeRefreshIfOpen(); } catch (e) {}
  }, err => { _urgeCloudStarted = false; console.error("Firestore okuma hatası (urge):", err); });
}
function _urgeSave() {
  try { localStorage.setItem(_URGE_LS, JSON.stringify({ p: urgeProjects, s: urgeSamples, t: urgeTests })); } catch (e) {}
  if (!(FIREBASE_ENABLED && fbDb)) return Promise.resolve(true);
  if (!_urgeLoaded) { showEmsToast(t3("⏳ Veriler buluttan yükleniyor; birkaç saniye sonra tekrar deneyin.", "⏳ Data is loading from the cloud; try again in a few seconds.", "⏳ البيانات بتتحمل من السحابة؛ جرّب كمان كام ثانية.")); return Promise.resolve(false); }
  if (!_canSaveNow()) return Promise.resolve(false);
  return _transactionalMergeSave("urge", cloud => ({
    urgeProjects: _mergeArrayById(cloud.urgeProjects, urgeProjects, _cloudBaselines.urgeProjects),
    urgeSamples: _mergeArrayById(cloud.urgeSamples, urgeSamples, _cloudBaselines.urgeSamples),
    urgeTests: _mergeArrayById(cloud.urgeTests, urgeTests, _cloudBaselines.urgeTests),
    ..._saveMeta()
  })).then(ok => {
    // Personelin onaya düşen değişiklikleri ekranda buluttaki hâline döner / Staff changes that went to approval revert on screen to the cloud state
    if (ok && currentUserRole !== "admin") return fbDb.collection("ems_csr").doc("urge").get().then(s => { _urgeApply(s.exists ? s.data() : {}); _urgeRefreshIfOpen(); return true; }).catch(() => true);
    return ok;
  });
}

// ── Açma / kapama ──
function openUrge(tab) {
  if (!currentUserIsNamedAccount) {
    try { showEmsToast(t3("🔒 Ür-Ge - Ar-Ge bölümü için giriş yapmanız gerekiyor.", "🔒 You need to sign in to open the Ür-Ge - Ar-Ge department.", "🔒 لازم تسجل دخول عشان تفتح قسم Ür-Ge - Ar-Ge.")); showAdminLogin(); } catch (e) {}
    return;
  }
  if (tab) _urgeUI.tab = tab;
  _urgeLoadLocal();
  _urgeCloudStart();
  saveLastView("urge", { tab: _urgeUI.tab });
  document.getElementById("urge-modal").classList.add("open");
  _urgeRender();
}
function closeUrge() {
  const m = document.getElementById("urge-modal");
  if (m) m.classList.remove("open");
  document.querySelectorAll("[data-ug-dlg]").forEach(o => o.remove());
}
function _urgeIsOpen() { const m = document.getElementById("urge-modal"); return !!(m && m.classList.contains("open")); }
function _urgeRefreshIfOpen() { if (_urgeIsOpen()) _urgeRender(true); }
function urgeTab(t) { _urgeUI.tab = t; saveLastView("urge", { tab: t }); _urgeRender(); const b = document.getElementById("urge-body"); if (b) b.scrollTop = 0; }

// ── İstatistik ──
function _urgeStats() {
  const act = urgeProjects.filter(_ugActive);
  const openS = urgeSamples.filter(_ugSOpen);
  const lateP = act.filter(p => p.due && _ugDays(p.due) < 0);
  const lateS = openS.filter(s => s.due && _ugDays(s.due) < 0);
  const pendT = urgeTests.filter(t => t.result === "pending");
  const failT = urgeTests.filter(t => t.result === "fail");
  const answered = urgeSamples.filter(s => s.status === "approved" || s.status === "revise" || s.status === "rejected");
  const appr = answered.filter(s => s.status === "approved").length;
  return { act, openS, lateP, lateS, pendT, failT, answered: answered.length, appr, apprPct: answered.length ? Math.round(appr * 100 / answered.length) : null,
    sent: urgeSamples.filter(s => s.status === "sent").length, done: urgeProjects.filter(p => p.stage === "done").length };
}

// ── Ana çizim ──
function _urgeRender(keepScroll) {
  const inner = document.getElementById("urge-inner"), body = document.getElementById("urge-body");
  if (!inner) return;
  const sc = keepScroll && body ? body.scrollTop : 0;
  const ttl = document.getElementById("urge-title");
  if (ttl) ttl.textContent = t3("ÜR-GE - AR-GE DEPARTMANI", "ÜR-GE - AR-GE DEPARTMENT", "قسم ÜR-GE - AR-GE");
  const tabs = [ [ "dash", "📊", t3("Pano", "Dashboard", "اللوحة") ], [ "proj", "📁", t3("Projeler", "Projects", "المشاريع") + " (" + urgeProjects.length + ")" ],
    [ "samp", "🧵", t3("Numuneler", "Samples", "العينات") + " (" + urgeSamples.length + ")" ], [ "test", "🧪", t3("Test ve Deneyler", "Tests and Experiments", "الاختبارات والتجارب") + " (" + urgeTests.length + ")" ],
    [ "rep", "📄", t3("Raporlar", "Reports", "التقارير") ] ];
  const can = _ugCan();
  let h = `<div class="ug-tabs" role="tablist">${tabs.map(x => `<button type="button" role="tab" class="${_urgeUI.tab === x[0] ? "on" : ""}" onclick="urgeTab('${x[0]}')">${x[1]} ${x[2]}</button>`).join("")}</div>`;
  if (!can) h += `<div class="ug-note">👁️ ${t3("Bu bölümü görüntüleyebilirsiniz. Kayıt eklemek ve düzenlemek için yöneticiden \"Ür-Ge - Ar-Ge\" yetkisi isteyin.", "You can view this section. Ask the admin for the \"Ür-Ge - Ar-Ge\" permission to add and edit records.", "تقدر تشوف القسم ده. اطلب من المسؤول صلاحية «Ür-Ge - Ar-Ge» عشان تضيف السجلات وتعدلها.")}</div>`;
  if (_urgeUI.tab === "dash") h += _urgeDashHtml();
  else if (_urgeUI.tab === "proj") h += _urgeProjHtml();
  else if (_urgeUI.tab === "samp") h += _urgeSampHtml();
  else if (_urgeUI.tab === "test") h += _urgeTestHtml();
  else h += _urgeRepHtml();
  inner.innerHTML = h;
  if (body) body.scrollTop = sc;
  _ugLoadThumbs(inner);
}

// ── Pano ──
function _urgeDashHtml() {
  const s = _urgeStats(), can = _ugCan();
  const lateAll = s.lateP.length + s.lateS.length;
  const card = (ic, label, val, sub, c, go) => `<div class="ug-kpi" style="--c:${c}" ${go ? `onclick="${go}" role="button" tabindex="0"` : ""}><div class="ug-kpi-ic">${ic}</div><div class="ug-kpi-v">${val}</div><div class="ug-kpi-l">${label}</div><div class="ug-kpi-s">${sub}</div></div>`;
  let h = `<div class="ug-kpis">${card("📁", t3("Aktif Proje", "Active Projects", "مشاريع شغالة"), s.act.length, "Ür-Ge: " + s.act.filter(p => _ugKind(p) === "urge").length + " · Ar-Ge: " + s.act.filter(p => _ugKind(p) === "arge").length + " · " + t3("Tamamlanan", "Completed", "المكتملة") + ": " + s.done, "#1A3660", "_urgeGo('proj','active')")}
    ${card("🧵", t3("Açık Numune", "Open Samples", "عينات مفتوحة"), s.openS.length, t3("Müşteri yanıtı bekleyen", "Awaiting customer", "مستنية العميل") + ": " + s.sent, "#F59E0B", "_urgeGo('samp','open')")}
    ${card("🧪", t3("Sonuç Bekleyen Test", "Pending Tests", "اختبارات مستنية"), s.pendT.length, t3("Kalan test", "Failed tests", "اختبارات راسبة") + ": " + s.failT.length, "#14B8A6", "_urgeGo('test','pending')")}
    ${card("⏰", t3("Geciken", "Overdue", "متأخرة"), lateAll, t3("Proje", "Projects", "مشاريع") + ": " + s.lateP.length + " · " + t3("Numune", "Samples", "عينات") + ": " + s.lateS.length, lateAll ? "#DC2626" : "#16A34A", "")}
    ${card("🏆", t3("Numune Onay Oranı", "Sample Approval Rate", "نسبة اعتماد العينات"), s.apprPct === null ? "—" : fmtPct(s.apprPct), s.appr + " / " + s.answered + " " + t3("yanıtlanan", "answered", "اتردّ عليها"), "#6366F1", "")}</div>`;
  // Aşama hattı: Ür-Ge ve Ar-Ge ayrı / stage pipeline: Ür-Ge and Ar-Ge separately
  const pipe = kind => {
    const stages = kind === "arge" ? ARGE_STAGES : URGE_STAGES, cnt = {}; stages.forEach(x => cnt[x.k] = 0);
    urgeProjects.filter(p => p.state === "active" && _ugKind(p) === kind).forEach(p => { cnt[p.stage] = (cnt[p.stage] || 0) + 1; });
    const mx = Math.max(1, ...Object.values(cnt)), kd = _ugGet(URGE_KINDS, kind);
    return `<div class="ug-sub" style="color:${kd.c}">${kd.ic} ${escHtml(_ugL(kd))}</div>` + stages.map(x => `<div class="ug-bar" onclick="_urgeGo('proj','active','${x.k}')" role="button" tabindex="0"><span class="ug-bar-l">${x.ic} ${_ugL(x)}</span><span class="ug-bar-t"><i style="width:${Math.max(cnt[x.k] ? 6 : 0, Math.round(cnt[x.k] * 100 / mx))}%; background:${x.c}"></i></span><b>${cnt[x.k]}</b></div>`).join("");
  };
  const ar = urgeProjects.filter(p => _ugKind(p) === "arge" && p.state !== "cancel");
  const arBudget = ar.reduce((a, p) => a + (+p.budget || 0), 0), arGrant = ar.filter(p => String(p.grant || "").trim()).length, arPat = ar.filter(p => String(p.patentNo || "").trim()).length;
  const arSum = ar.length ? `<div class="ug-sum">💰 ${t3("Toplam bütçe", "Total budget", "إجمالي الميزانية")}: <b>$${arBudget.toLocaleString(_ugLoc())}</b> · 🏛️ ${t3("Hibe veya teşvikli", "With grant or incentive", "بمنحة أو حافز")}: <b>${arGrant}</b> · 📜 ${t3("Patent veya başvuru", "Patent or application", "براءة اختراع أو طلب")}: <b>${arPat}</b></div>` : "";
  h += `<div class="ug-grid2"><section class="ug-card"><h3>🧭 ${t3("Aşama Hattı", "Stage Pipeline", "مراحل المشاريع")}</h3>
    ${pipe("urge")}${pipe("arge")}${arSum}
    ${urgeProjects.length ? "" : `<div class="ug-empty">${t3("Henüz proje yok. İlk projeyi eklemek için Projeler sekmesini kullanın.", "No projects yet. Use the Projects tab to add the first one.", "لسه مفيش مشاريع. استخدم تبويب المشاريع عشان تضيف أول مشروع.")}</div>`}</section>`;
  // Dikkat gerektirenler / needs attention
  const att = [];
  s.act.forEach(p => { const n = _ugDays(p.due); if (p.due && n <= 7) att.push({ n: n, ic: "📁", t: p.code + " · " + p.name, who: p.owner, d: p.due, go: `_urgeOpenProject('${p.id}')` }); });
  s.openS.forEach(x => { const n = _ugDays(x.due); if (x.due && n <= 7) att.push({ n: n, ic: "🧵", t: _ugProjLabel(x.projectId) + " — " + _ugL(_ugGet(URGE_STYPES, x.type)) + " R" + (x.round || 1), who: x.owner, d: x.due, go: `_urgeEditSample('${x.id}')` }); });
  att.sort((a, b) => a.n - b.n);
  h += `<section class="ug-card"><h3>🚨 ${t3("Dikkat Gerektirenler", "Needs Attention", "محتاجة انتباه")}</h3>
    ${att.length ? att.slice(0, 10).map(a => `<div class="ug-att" onclick="${a.go}" role="button" tabindex="0"><span class="ug-att-ic">${a.ic}</span><span class="ug-att-t">${escHtml(a.t)}${a.who ? `<small>👤 ${escHtml(a.who)}</small>` : ""}</span>${_ugDueHtml(a.d, true)}</div>`).join("") : `<div class="ug-empty">✅ ${t3("Geciken ya da bu hafta dolacak kayıt yok.", "Nothing overdue or due within a week.", "مفيش سجلات متأخرة أو معادها خلال أسبوع.")}</div>`}</section></div>`;
  // Müşteri ve bölüm / by customer and department
  const byC = {};
  urgeProjects.filter(_ugActive).forEach(p => { const k = _ugCustName(p) || t3("(belirtilmedi)", "(unspecified)", "(مش محدد)"); (byC[k] = byC[k] || { n: 0, c: _ugCustColor(p) }).n++; });
  const sByC = {};
  urgeSamples.forEach(x => { const p = _ugProj(x.projectId); if (!p) return; const k = _ugCustName(p) || t3("(belirtilmedi)", "(unspecified)", "(مش محدد)"); const o = sByC[k] = sByC[k] || { a: 0, r: 0 }; if (x.status === "approved") o.a++; else if (x.status === "revise" || x.status === "rejected") o.r++; });
  const byD = {}; urgeProjects.filter(_ugActive).forEach(p => (p.depts || []).forEach(d => { byD[d] = (byD[d] || 0) + 1; }));
  h += `<div class="ug-grid2"><section class="ug-card"><h3>👥 ${t3("Müşteriye Göre", "By Customer", "حسب العميل")}</h3>
    ${Object.keys(byC).length ? `<div class="ug-tbl">${Object.keys(byC).sort((a, b) => byC[b].n - byC[a].n).map(k => { const o = sByC[k] || { a: 0, r: 0 }, tot = o.a + o.r; return `<div class="ug-trow"><span class="ug-dot" style="background:${byC[k].c}"></span><b>${escHtml(k)}</b><span class="ug-muted">${byC[k].n} ${t3("aktif proje", "active projects", "مشروع شغال")}</span><span class="ug-spacer"></span><span class="ug-muted">${tot ? t3("Onay", "Approval", "اعتماد") + " " + fmtPct(Math.round(o.a * 100 / tot)) : "—"}</span></div>`; }).join("")}</div>` : `<div class="ug-empty">—</div>`}</section>
    <section class="ug-card"><h3>🏭 ${t3("Bölüm Yükü", "Department Load", "الحمل على الأقسام")}</h3>
    ${URGE_DEPTS.map(d => `<div class="ug-bar"><span class="ug-bar-l">${_ugL(d)}</span><span class="ug-bar-t"><i style="width:${byD[d.k] ? Math.max(8, Math.round(byD[d.k] * 100 / Math.max(1, ...Object.values(byD)))) : 0}%; background:#1A3660"></i></span><b>${byD[d.k] || 0}</b></div>`).join("")}</section></div>`;
  if (can) h += `<div class="ug-actions"><button type="button" class="ug-btn pri" onclick="_urgeEditProject('')">➕ ${t3("Yeni Proje", "New Project", "مشروع جديد")}</button><button type="button" class="ug-btn" onclick="_urgeEditSample('', '')">🧵 ${t3("Yeni Numune", "New Sample", "عينة جديدة")}</button><button type="button" class="ug-btn" onclick="_urgeEditTest('', '')">🧪 ${t3("Yeni Test", "New Test", "اختبار جديد")}</button></div>`;
  return h;
}
function _urgeGo(tab, f, stage) {
  if (tab === "proj") { _urgeUI.state = f || "active"; _urgeUI.stage = stage || ""; _urgeUI.q = ""; _urgeUI.cust = ""; _urgeUI.kind = ""; }
  if (tab === "samp") { _urgeUI.sStatus = f || ""; _urgeUI.sType = ""; _urgeUI.sProj = ""; }
  if (tab === "test") { _urgeUI.tRes = f || ""; _urgeUI.tType = ""; _urgeUI.tProj = ""; }
  urgeTab(tab);
}

// ── Fotoğraf yardımcıları ──
function _ugPhotoSlot(item, kindKey, slot, editable) {
  const k = _qPhotoSlotKeys(slot), has = !!item[k.hasPhotoField];
  const lbl = slot === 1 ? t3("Fotoğraf", "Photo", "صورة") : slot === 2 ? t3("Detay", "Detail", "تفصيل") : t3("Ek", "Extra", "إضافي");
  if (has) return `<div class="ug-ph"><img data-ugp="${item.id}|${slot}" alt="" onclick="_ugLightbox(this.src)" style="visibility:hidden"><span>${lbl}</span>${editable ? `<button type="button" class="ug-ph-x" title="${t3("Kaldır", "Remove", "شيل")}" onclick="_ugPhotoDel('${kindKey}','${item.id}',${slot})">✕</button>` : ""}</div>`;
  if (!editable) return "";
  return `<div class="ug-ph add"><button type="button" onclick="_ugPhotoAdd('${kindKey}','${item.id}',${slot})" aria-label="${lbl}">＋</button><span>${lbl}</span></div>`;
}
function _ugPhotoBox(item, kindKey, can) {
  const n = kindKey === "p" ? 3 : 1;
  return Array.from({ length: n }, (_, i) => _ugPhotoSlot(item, kindKey, i + 1, can)).join("") || `<span class="ug-muted">—</span>`;
}
function _ugAfterPhoto(kindKey, id) {
  const it = _ugArr(kindKey).find(x => x.id === id); if (!it) return;
  document.querySelectorAll('.ug-phs[data-owner="' + id + '"]').forEach(b => { b.innerHTML = _ugPhotoBox(it, kindKey, _ugCan()); _ugLoadThumbs(b); });
  _urgeRefreshIfOpen();
}
function _ugLoadThumbs(root) {
  (root || document).querySelectorAll("img[data-ugp]").forEach(im => {
    const [ id, slot ] = im.getAttribute("data-ugp").split("|");
    _loadDocFileData("urge", id, _qPhotoSlotKeys(+slot).photoKind, d => { if (d && im.isConnected) { im.src = d; im.style.visibility = "visible"; } });
  });
}
function _ugArr(kindKey) { return kindKey === "p" ? urgeProjects : kindKey === "s" ? urgeSamples : urgeTests; }
function _ugPhotoAdd(kindKey, id, slot) {
  if (!_ugCan()) return;
  const it = _ugArr(kindKey).find(x => x.id === id); if (!it) return;
  const inp = document.createElement("input"); inp.type = "file"; inp.accept = "image/*"; inp.style.display = "none";
  inp.addEventListener("change", ev => {
    const f = ev.target.files && ev.target.files[0]; inp.remove(); if (!f) return;
    _processUploadedFileToImage(f, 1100, dataUrl => {
      const k = _qPhotoSlotKeys(slot);
      _saveDocFileData("urge", id, k.photoKind, dataUrl, ok => {
        if (!ok) { alert(t3("Fotoğraf kaydedilemedi.", "Could not save the photo.", "مقدرناش نحفظ الصورة.")); return; }
        it[k.hasPhotoField] = true; _urgeSave(); _ugAfterPhoto(kindKey, id);
      });
    }, () => alert(t3("Dosya okunamadı.", "Could not read the file.", "معرفناش نقرا الملف.")));
  }, { once: true });
  document.body.appendChild(inp); inp.click();
}
function _ugPhotoDel(kindKey, id, slot) {
  if (!_ugCan()) return;
  if (!confirm(t3("Bu fotoğraf kaldırılsın mı?", "Remove this photo?", "عايز تشيل الصورة دي؟"))) return;
  const it = _ugArr(kindKey).find(x => x.id === id); if (!it) return;
  const k = _qPhotoSlotKeys(slot);
  try { _deleteDocFileData("urge", id, k.photoKind); } catch (e) {}
  delete it[k.hasPhotoField]; _urgeSave(); _ugAfterPhoto(kindKey, id);
}
function _ugLightbox(src) {
  if (!src) return;
  const o = document.createElement("div"); o.className = "ug-dlg-ov"; o.setAttribute("data-ug-dlg", "1"); o.style.zIndex = 30100;
  o.innerHTML = `<img src="${src}" alt="" style="max-width:calc(94 * var(--vw)); max-height:calc(90 * var(--vh)); border-radius:12px; box-shadow:0 20px 60px rgba(0,0,0,.5); background:#fff;">`;
  o.onclick = () => o.remove(); document.body.appendChild(o);
}
function _urgeRefreshAll(projId) {
  _urgeRefreshIfOpen();
  const dlg = document.getElementById("ug-dlg-proj"), s1 = document.getElementById("ug-sec-s"), s2 = document.getElementById("ug-sec-t"), p = _ugProj(projId);
  if (dlg && p && s1 && s2 && dlg.getAttribute("data-pid") === projId) { s1.outerHTML = _ugProjSamplesHtml(p, _ugCan()); s2.outerHTML = _ugProjTestsHtml(p, _ugCan()); }
}

// ── Diyalog ──
function _ugDlg(id, html, wide) {
  _ugDlgClose(id);
  const o = document.createElement("div"); o.className = "ug-dlg-ov"; o.id = "ug-dlg-" + id; o.setAttribute("data-ug-dlg", "1");
  o.innerHTML = `<div class="ug-dlg ${wide ? "wide" : ""}" role="dialog" aria-modal="true">${html}</div>`;
  o.addEventListener("mousedown", e => { if (e.target === o) _ugDlgClose(id); });
  document.body.appendChild(o);
  return o;
}
function _ugDlgClose(id) { const o = document.getElementById("ug-dlg-" + id); if (o) o.remove(); }
document.addEventListener("keydown", e => {
  if (e.key !== "Escape") return;
  const all = document.querySelectorAll("[data-ug-dlg]"); if (all.length) all[all.length - 1].remove();
});
const _ugOpts = (arr, sel, withEmpty) => (withEmpty ? `<option value="">${withEmpty}</option>` : "") + arr.map(x => `<option value="${x.k}" ${x.k === sel ? "selected" : ""}>${escHtml(_ugL(x))}</option>`).join("");
const _ugV = id => { const e = document.getElementById(id); return e ? String(e.value || "").trim() : ""; };

// ── Projeler ──
function _urgeProjHtml() {
  const can = _ugCan(), q = _urgeUI.q.toLowerCase();
  let list = urgeProjects.slice();
  if (_urgeUI.state === "active") list = list.filter(_ugActive);
  else if (_urgeUI.state) list = list.filter(p => p.state === _urgeUI.state || (_urgeUI.state === "done" && p.stage === "done"));
  if (_urgeUI.kind) list = list.filter(p => _ugKind(p) === _urgeUI.kind);
  if (_urgeUI.stage) list = list.filter(p => p.stage === _urgeUI.stage);
  if (_urgeUI.cust) list = list.filter(p => (p.customer || p.customerOther) === _urgeUI.cust);
  if (q) list = list.filter(p => [ p.code, p.name, _ugCustName(p), p.owner, p.fabric, p.season ].join(" ").toLowerCase().indexOf(q) >= 0);
  list.sort((a, b) => (a.due ? _ugDays(a.due) : 9999) - (b.due ? _ugDays(b.due) : 9999) || String(b.created || "").localeCompare(String(a.created || "")));
  const custs = [ ...new Set(urgeProjects.map(p => p.customer || p.customerOther).filter(Boolean)) ];
  const stOpts = [ [ "active", t3("Aktif projeler", "Active projects", "المشاريع الشغالة") ], [ "", t3("Tümü", "All", "الكل") ], [ "hold", t3("Beklemede", "On hold", "معلّقة") ], [ "cancel", t3("İptal", "Cancelled", "ملغية") ], [ "done", t3("Tamamlanan", "Completed", "المكتملة") ] ];
  let h = `<div class="ug-bar-tools"><input type="search" class="ug-in" placeholder="🔎 ${t3("Ara: kod, ad, müşteri, sorumlu", "Search: code, name, customer, owner", "بحث: الكود، الاسم، العميل، المسؤول")}" value="${escHtml(_urgeUI.q)}" oninput="_urgeUI.q=this.value; _urgeFilterDelay('proj')">
    <select class="ug-in" onchange="_urgeUI.state=this.value; _urgeRender(true)">${stOpts.map(o => `<option value="${o[0]}" ${_urgeUI.state === o[0] ? "selected" : ""}>${o[1]}</option>`).join("")}</select>
    <select class="ug-in" onchange="_urgeUI.kind=this.value; _urgeRender(true)">${_ugOpts(URGE_KINDS, _urgeUI.kind, t3("Ür-Ge ve Ar-Ge", "Ür-Ge and Ar-Ge", "Ür-Ge و Ar-Ge"))}</select>
    <select class="ug-in" onchange="_urgeUI.stage=this.value; _urgeRender(true)">${_ugStageOptsAll(_urgeUI.stage, t3("Tüm aşamalar", "All stages", "كل المراحل"))}</select>
    <select class="ug-in" onchange="_urgeUI.cust=this.value; _urgeRender(true)"><option value="">${t3("Tüm müşteriler", "All customers", "كل العملاء")}</option>${custs.map(c => `<option value="${escHtml(c)}" ${_urgeUI.cust === c ? "selected" : ""}>${escHtml((_ugCust(c) || {}).name || c)}</option>`).join("")}</select>
    ${can ? `<button type="button" class="ug-btn pri" onclick="_urgeEditProject('')">➕ ${t3("Yeni Proje", "New Project", "مشروع جديد")}</button>` : ""}</div>`;
  h += list.length ? `<div class="ug-cards">${list.map(_urgeProjCard).join("")}</div>` : `<div class="ug-empty big">${urgeProjects.length ? t3("Bu filtreyle proje yok.", "No projects match this filter.", "مفيش مشاريع بالفلتر ده.") : t3("Henüz proje yok. \"Yeni Proje\" ile ilk ürün geliştirme çalışmasını açın.", "No projects yet. Use \"New Project\" to start the first product development work.", "لسه مفيش مشاريع. استخدم «مشروع جديد» عشان تبدأ أول شغل تطوير.")}</div>`;
  return h;
}
let _ugFilterTimer = null;
function _urgeFilterDelay() { clearTimeout(_ugFilterTimer); _ugFilterTimer = setTimeout(() => { const el = document.activeElement, pos = el && el.selectionStart; _urgeRender(true); const ni = document.querySelector("#urge-inner input[type=search]"); if (ni) { ni.focus(); try { ni.setSelectionRange(pos, pos); } catch (e) {} } }, 250); }
function _urgeProjCard(p) {
  const st = _ugStageAny(p.stage), pr = _ugGet(URGE_PRIOS, p.priority || "normal");
  const idx = _ugStages(p).findIndex(x => x.k === p.stage), kd = _ugGet(URGE_KINDS, _ugKind(p));
  const ns = urgeSamples.filter(s => s.projectId === p.id).length, nt = urgeTests.filter(t => t.projectId === p.id).length;
  const late = _ugActive(p) && p.due && _ugDays(p.due) < 0;
  const photoSlot = [ 1, 2, 3 ].find(s => p[_qPhotoSlotKeys(s).hasPhotoField]);
  const steps = _ugStages(p).slice(0, -1).map((x, i) => `<i class="${i < idx || p.stage === "done" ? "done" : i === idx ? "cur" : ""}" style="--c:${x.c}" title="${escHtml(_ugL(x))}"></i>`).join("");
  return `<article class="ug-pcard ${p.state !== "active" ? "off" : ""} ${late ? "late" : ""}" onclick="_urgeOpenProject('${p.id}')" role="button" tabindex="0">
    <div class="ug-pcard-top"><span class="ug-code">${escHtml(p.code || "")}</span>${_ugChip(kd.sh, kd.c, kd.ic)}${p.season ? `<span class="ug-muted">${escHtml(p.season)}</span>` : ""}<span class="ug-spacer"></span>${p.state !== "active" ? _ugChip(_ugL(_ugGet(URGE_STATES, p.state)), "#64748B") : ""}${_ugChip(_ugL(pr), pr.c)}</div>
    <div class="ug-pcard-main">${photoSlot ? `<img class="ug-pthumb" data-ugp="${p.id}|${photoSlot}" alt="" style="visibility:hidden">` : `<span class="ug-pthumb ph">${st.ic}</span>`}<div class="ug-pcard-t"><h4>${escHtml(p.name || "")}</h4><div><span class="ug-dot" style="background:${_ugCustColor(p)}"></span>${escHtml(_ugCustName(p) || "—")}${p.category ? ` · <span class="ug-muted">${escHtml(_ugL(_ugGet(URGE_CATS, p.category)))}</span>` : ""}</div></div></div>
    <div class="ug-steps">${steps}<b style="color:${st.c}">${st.ic} ${escHtml(_ugL(st))}</b></div>
    <div class="ug-pcard-foot"><span>👤 ${escHtml(p.owner || "—")}</span>${_ugDueHtml(p.due, _ugActive(p))}<span class="ug-spacer"></span><span class="ug-muted" title="${t3("Numune", "Samples", "عينات")}">🧵 ${ns}</span><span class="ug-muted" title="${t3("Test", "Tests", "اختبارات")}">🧪 ${nt}</span></div>
  </article>`;
}
function _urgeKindChange(k) {
  const st = document.getElementById("ugf-stage"), box = document.getElementById("ugf-arge");
  if (st) st.innerHTML = _ugOpts(k === "arge" ? ARGE_STAGES : URGE_STAGES, k === "arge" ? "a_idea" : "idea");
  if (box) box.style.display = k === "arge" ? "" : "none";
}
function _urgeNextCode(kind) {
  const yy = String(new Date().getFullYear()).slice(2), pre = (kind === "arge" ? "AG-" : "UG-") + yy + "-";
  let mx = 0; urgeProjects.forEach(p => { if (p.code && p.code.indexOf(pre) === 0) mx = Math.max(mx, parseInt(p.code.slice(pre.length), 10) || 0); });
  return pre + String(mx + 1).padStart(3, "0");
}
function _urgeEditProject(id) { _urgeOpenProject(id || "", false, true); }
// Proje penceresi: bilgiler, fotoğraflar, numuneler, testler ve geçmiş / Project window: details, photos, samples, tests and history
function _urgeOpenProject(id, silent) {
  const can = _ugCan(), isNew = !id, p = isNew ? { kind: _urgeUI.kind || "urge", code: _urgeNextCode(_urgeUI.kind || "urge"), stage: (_urgeUI.kind === "arge" ? "a_idea" : "idea"), state: "active", priority: "normal", depts: [], customer: "", category: "tee" } : _ugProj(id);
  if (!p) return;
  const dis = can ? "" : "disabled";
  const contacts = (typeof _dirContacts === "function" ? _dirContacts() : []).map(c => c.name);
  const customerOpts = `<option value="">${t3("— Müşteri seçin —", "— Select customer —", "— اختار العميل —")}</option>` + (customersList || []).map(c => `<option value="${escHtml(c.key)}" ${p.customer === c.key ? "selected" : ""}>${escHtml(c.name)}</option>`).join("") + `<option value="__other" ${!p.customer && p.customerOther ? "selected" : ""}>${t3("Diğer (yazın)", "Other (type)", "تاني (اكتب)")}</option>`;
  const html = `<div class="ug-dlg-h"><h3>${isNew ? "➕ " + t3("Yeni Proje", "New Project", "مشروع جديد") : "📁 " + escHtml(p.code) + " · " + escHtml(p.name || "")}</h3><button type="button" class="ug-x" onclick="_ugDlgClose('proj')" aria-label="${t3("Kapat", "Close", "إغلاق")}">✕</button></div>
  <div class="ug-dlg-b">
    <div class="ug-form">
      <label>${t3("Proje türü", "Project type", "نوع المشروع")}<select id="ugf-kind" class="ug-in" onchange="_urgeKindChange(this.value)" ${dis}>${_ugOpts(URGE_KINDS, _ugKind(p))}</select></label>
      <label>${t3("Proje adı", "Project name", "اسم المشروع")} *<input id="ugf-name" class="ug-in" maxlength="120" value="${escHtml(p.name || "")}" ${dis}></label>
      <label>${t3("Müşteri", "Customer", "العميل")}<select id="ugf-cust" class="ug-in" onchange="document.getElementById('ugf-cust2').style.display=this.value==='__other'?'':'none'" ${dis}>${customerOpts}</select><input id="ugf-cust2" class="ug-in" style="margin-top:6px;${!p.customer && p.customerOther ? "" : "display:none"}" maxlength="60" placeholder="${t3("Müşteri adı", "Customer name", "اسم العميل")}" value="${escHtml(p.customerOther || "")}" ${dis}></label>
      <label>${t3("Sezon", "Season", "الموسم")}<input id="ugf-season" class="ug-in" maxlength="20" placeholder="SS27" value="${escHtml(p.season || "")}" ${dis}></label>
      <label>${t3("Ürün grubu", "Product group", "مجموعة المنتج")}<select id="ugf-cat" class="ug-in" ${dis}>${_ugOpts(URGE_CATS, p.category)}</select></label>
      <label>${t3("Kumaş ve kompozisyon", "Fabric and composition", "القماش والتركيب")}<input id="ugf-fabric" class="ug-in" maxlength="120" placeholder="%100 Pamuk 180 gr" value="${escHtml(p.fabric || "")}" ${dis}></label>
      <label>${t3("Sorumlu", "Owner", "المسؤول")}<input id="ugf-owner" class="ug-in" list="ug-owners" maxlength="80" value="${escHtml(p.owner || "")}" ${dis}><datalist id="ug-owners">${contacts.map(n => `<option value="${escHtml(n)}">`).join("")}</datalist></label>
      <label>${t3("Termin", "Due date", "الموعد النهائي")}<input id="ugf-due" type="date" class="ug-in" value="${escHtml(p.due || "")}" ${dis}></label>
      <label>${t3("Öncelik", "Priority", "الأولوية")}<select id="ugf-prio" class="ug-in" ${dis}>${_ugOpts(URGE_PRIOS, p.priority || "normal")}</select></label>
      <label>${t3("Aşama", "Stage", "المرحلة")}<select id="ugf-stage" class="ug-in" ${dis}>${_ugOpts(_ugStages(p), p.stage)}</select></label>
      <label>${t3("Durum", "State", "الحالة")}<select id="ugf-state" class="ug-in" ${dis}>${_ugOpts(URGE_STATES, p.state || "active")}</select></label>
      <label>${t3("Hedef maliyet (USD)", "Target cost (USD)", "التكلفة المستهدفة (USD)")}<input id="ugf-ct" type="number" step="0.01" min="0" class="ug-in" value="${p.costTarget != null ? p.costTarget : ""}" ${dis}></label>
      <label>${t3("Gerçekleşen maliyet (USD)", "Actual cost (USD)", "التكلفة الفعلية (USD)")}<input id="ugf-ca" type="number" step="0.01" min="0" class="ug-in" value="${p.costActual != null ? p.costActual : ""}" ${dis}></label>
      <div class="full"><div class="ug-lbl">${t3("İlgili bölümler", "Departments involved", "الأقسام المعنية")}</div><div class="ug-chips">${URGE_DEPTS.map(d => `<label class="ug-pick"><input type="checkbox" class="ugf-dep" value="${d.k}" ${(p.depts || []).indexOf(d.k) >= 0 ? "checked" : ""} ${dis}><span>${escHtml(_ugL(d))}</span></label>`).join("")}</div></div>
      <div class="full ug-subgrid" id="ugf-arge" style="${_ugKind(p) === "arge" ? "" : "display:none;"}">
        <label class="full">🔬 ${t3("Hedef ve hipotez", "Objective and hypothesis", "الهدف والفرضية")}<textarea id="ugf-goal" class="ug-in" rows="2" maxlength="500" ${dis}>${escHtml(p.goal || "")}</textarea></label>
        <label>💰 ${t3("Bütçe (USD)", "Budget (USD)", "الميزانية (USD)")}<input id="ugf-budget" type="number" step="1" min="0" class="ug-in" value="${p.budget != null ? p.budget : ""}" ${dis}></label>
        <label>🏛️ ${t3("Hibe veya teşvik", "Grant or incentive", "منحة أو حافز")}<input id="ugf-grant" class="ug-in" maxlength="100" placeholder="${t3("Örn. SCZone, TÜBİTAK", "e.g. SCZone, TÜBİTAK", "مثال: SCZone, TÜBİTAK")}" value="${escHtml(p.grant || "")}" ${dis}></label>
        <label>📜 ${t3("Patent veya başvuru no", "Patent or application no.", "رقم البراءة أو الطلب")}<input id="ugf-patent" class="ug-in" maxlength="60" value="${escHtml(p.patentNo || "")}" ${dis}></label>
        <label class="full">📈 ${t3("Sonuç ve öğrenilenler", "Result and learnings", "النتيجة والدروس المستفادة")}<textarea id="ugf-result" class="ug-in" rows="2" maxlength="500" ${dis}>${escHtml(p.result || "")}</textarea></label>
      </div>
      <label class="full">${t3("Notlar", "Notes", "ملاحظات")}<textarea id="ugf-notes" class="ug-in" rows="3" maxlength="600" ${dis}>${escHtml(p.notes || "")}</textarea></label>
    </div>
    ${isNew ? `<div class="ug-note">📷 ${t3("Fotoğraf, numune ve test eklemek için önce projeyi kaydedin.", "Save the project first to add photos, samples and tests.", "احفظ المشروع الأول عشان تضيف الصور والعينات والاختبارات.")}</div>` : `
    <div class="ug-sec"><h4>📷 ${t3("Fotoğraflar", "Photos", "الصور")}</h4><div class="ug-phs" data-owner="${p.id}" data-kind="p">${_ugPhotoBox(p, "p", can)}</div></div>
    ${_ugProjSamplesHtml(p, can)}
    ${_ugProjTestsHtml(p, can)}
    <div class="ug-sec"><h4>🕘 ${t3("Geçmiş", "History", "السجل")}</h4>${(p.history || []).slice().reverse().slice(0, 12).map(x => `<div class="ug-hist">${_ugDate(x.d)} · ${escHtml(_ugL(_ugStageAny(x.s)))} ${x.by ? "· " + escHtml(x.by) : ""}</div>`).join("") || `<div class="ug-muted">—</div>`}</div>`}
  </div>
  <div class="ug-dlg-f">${can && !isNew ? `<button type="button" class="ug-btn danger" onclick="_urgeDelProject('${p.id}')">🗑️ ${t3("Sil", "Delete", "حذف")}</button>` : ""}<span class="ug-spacer"></span><button type="button" class="ug-btn" onclick="_ugDlgClose('proj')">${can ? t3("Vazgeç", "Cancel", "إلغاء") : t3("Kapat", "Close", "إغلاق")}</button>${can ? `<button type="button" class="ug-btn pri" onclick="_urgeSaveProject('${p.id || ""}')">💾 ${t3("Kaydet", "Save", "حفظ")}</button>` : ""}</div>`;
  const o = _ugDlg("proj", html, true);
  o.setAttribute("data-pid", id || "");
  _ugLoadThumbs(o);
}
function _ugProjSamplesHtml(p, can) {
  const ss = urgeSamples.filter(s => s.projectId === p.id);
  return `<div class="ug-sec" id="ug-sec-s"><h4>🧵 ${t3("Numuneler", "Samples", "العينات")} (${ss.length}) ${can ? `<button type="button" class="ug-btn sm" onclick="_urgeEditSample('', '${p.id}')">➕ ${t3("Numune", "Sample", "عينة")}</button>` : ""}</h4>
    ${ss.length ? ss.map(s => { const m = _ugGet(URGE_SSTAT, s.status); return `<div class="ug-mini" onclick="_urgeEditSample('${s.id}')" role="button" tabindex="0"><b>${escHtml(_ugL(_ugGet(URGE_STYPES, s.type)))} R${s.round || 1}</b>${_ugChip(_ugL(m), m.c, m.ic)}<span class="ug-spacer"></span>${_ugDueHtml(s.due, _ugSOpen(s))}</div>`; }).join("") : `<div class="ug-muted">${t3("Henüz numune yok.", "No samples yet.", "لسه مفيش عينات.")}</div>`}</div>`;
}
function _ugProjTestsHtml(p, can) {
  const tt = urgeTests.filter(t => t.projectId === p.id);
  return `<div class="ug-sec" id="ug-sec-t"><h4>🧪 ${t3("Testler", "Tests", "الاختبارات")} (${tt.length}) ${can ? `<button type="button" class="ug-btn sm" onclick="_urgeEditTest('', '${p.id}')">➕ ${t3("Test", "Test", "اختبار")}</button>` : ""}</h4>
    ${tt.length ? tt.map(t => { const m = _ugGet(URGE_TRES, t.result); return `<div class="ug-mini" onclick="_urgeEditTest('${t.id}')" role="button" tabindex="0"><b>${escHtml(_ugL(_ugGet(URGE_TTYPES, t.type)))}</b>${_ugChip(_ugL(m), m.c, m.ic)}<span class="ug-muted">${escHtml(t.value || "")}</span><span class="ug-spacer"></span><span class="ug-muted">${_ugDate(t.date)}</span></div>`; }).join("") : `<div class="ug-muted">${t3("Henüz test yok.", "No tests yet.", "لسه مفيش اختبارات.")}</div>`}</div>`;
}
function _urgeSaveProject(id) {
  if (!_ugCan()) return;
  const name = _ugV("ugf-name");
  if (!name) { alert(t3("Proje adı zorunludur.", "Project name is required.", "اسم المشروع مطلوب.")); return; }
  let p = id ? _ugProj(id) : null;
  const isNew = !p;
  const kindV = _ugV("ugf-kind") === "arge" ? "arge" : "urge";
  if (isNew) p = { id: _ugId("ug_"), code: _urgeNextCode(kindV), created: _ugToday(), createdBy: currentUserName || "", history: [] };
  p.kind = kindV;
  const cv = _ugV("ugf-cust");
  p.name = name; p.customer = cv === "__other" ? "" : cv; p.customerOther = cv === "__other" ? _ugV("ugf-cust2") : "";
  p.season = _ugV("ugf-season"); p.category = _ugV("ugf-cat"); p.fabric = _ugV("ugf-fabric"); p.owner = _ugV("ugf-owner"); p.due = _ugV("ugf-due");
  p.priority = _ugV("ugf-prio"); p.state = _ugV("ugf-state"); p.notes = _ugV("ugf-notes");
  p.depts = Array.from(document.querySelectorAll(".ugf-dep:checked")).map(x => x.value);
  if (kindV === "arge") {
    p.goal = _ugV("ugf-goal"); p.grant = _ugV("ugf-grant"); p.patentNo = _ugV("ugf-patent"); p.result = _ugV("ugf-result");
    const bg = _ugV("ugf-budget"); if (bg !== "") p.budget = Math.max(0, +bg); else delete p.budget;
  }
  const ct = _ugV("ugf-ct"), ca = _ugV("ugf-ca");
  if (ct !== "") p.costTarget = Math.max(0, +ct); else delete p.costTarget;
  if (ca !== "") p.costActual = Math.max(0, +ca); else delete p.costActual;
  const ns = _ugV("ugf-stage");
  if (isNew || ns !== p.stage) { p.stage = ns; p.history = (p.history || []).concat([ { d: _ugToday(), s: ns, by: currentUserName || "" } ]).slice(-40); }
  try { const c = (typeof _dirContacts === "function" ? _dirContacts() : []).find(x => x.name === p.owner); if (c) p.ownerEmail = c.email; else delete p.ownerEmail; } catch (e) {}
  if (isNew) urgeProjects.push(p);
  _urgeSave();
  _ugDlgClose("proj");
  _urgeRender(true);
  showEmsToast("💾 " + t3("Proje kaydedildi: ", "Project saved: ", "المشروع اتحفظ: ") + p.code);
}
function _urgeDelProject(id) {
  const p = _ugProj(id); if (!p || !_ugCan()) return;
  const n = urgeSamples.filter(s => s.projectId === id).length + urgeTests.filter(t => t.projectId === id).length;
  const msg = currentUserRole === "admin"
    ? t3("Bu proje silinsin mi? Bağlı " + n + " numune ve test kaydı da silinir.", "Delete this project? Its " + n + " linked sample and test records are deleted too.", "عايز تمسح المشروع ده؟ هيتمسح " + n + " من سجلات العينات والاختبارات المرتبطة بيه.")
    : t3("Silme talebiniz yönetici onayına gönderilecek. Devam edilsin mi?", "Your delete request will be sent to the admin for approval. Continue?", "طلب المسح هيتبعت للمسؤول عشان يوافق. عايز تكمّل؟");
  if (!confirm(msg)) return;
  const sIds = urgeSamples.filter(s => s.projectId === id).map(s => s.id), tIds = urgeTests.filter(t => t.projectId === id).map(t => t.id);
  urgeProjects = urgeProjects.filter(x => x.id !== id);
  urgeSamples = urgeSamples.filter(s => s.projectId !== id);
  urgeTests = urgeTests.filter(t => t.projectId !== id);
  if (currentUserRole === "admin") [ [ id ].concat(sIds, tIds) ][0].forEach(x => { for (let sl = 1; sl <= 3; sl++) { try { _deleteDocFileData("urge", x, _qPhotoSlotKeys(sl).photoKind); } catch (e) {} } });
  _urgeSave();
  _ugDlgClose("proj");
  _urgeRender(true);
}

// ── Numuneler ──
function _urgeSampHtml() {
  const can = _ugCan(), q = _urgeUI.q.toLowerCase();
  let list = urgeSamples.slice();
  if (_urgeUI.sStatus === "open") list = list.filter(_ugSOpen); else if (_urgeUI.sStatus) list = list.filter(s => s.status === _urgeUI.sStatus);
  if (_urgeUI.sType) list = list.filter(s => s.type === _urgeUI.sType);
  if (_urgeUI.sProj) list = list.filter(s => s.projectId === _urgeUI.sProj);
  list.sort((a, b) => (_ugSOpen(b) ? 1 : 0) - (_ugSOpen(a) ? 1 : 0) || (a.due ? _ugDays(a.due) : 9999) - (b.due ? _ugDays(b.due) : 9999));
  let h = `<div class="ug-bar-tools"><select class="ug-in" onchange="_urgeUI.sStatus=this.value; _urgeRender(true)"><option value="">${t3("Tüm durumlar", "All statuses", "كل الحالات")}</option><option value="open" ${_urgeUI.sStatus === "open" ? "selected" : ""}>${t3("Açık (hazırlanan ve gönderilen)", "Open (in preparation and sent)", "مفتوحة (قيد التجهيز والمبعوتة)")}</option>${_ugOpts(URGE_SSTAT, _urgeUI.sStatus)}</select>
    <select class="ug-in" onchange="_urgeUI.sType=this.value; _urgeRender(true)">${_ugOpts(URGE_STYPES, _urgeUI.sType, t3("Tüm türler", "All types", "كل الأنواع"))}</select>
    <select class="ug-in" onchange="_urgeUI.sProj=this.value; _urgeRender(true)"><option value="">${t3("Tüm projeler", "All projects", "كل المشاريع")}</option>${urgeProjects.map(p => `<option value="${p.id}" ${_urgeUI.sProj === p.id ? "selected" : ""}>${escHtml(p.code + " · " + p.name)}</option>`).join("")}</select>
    ${can ? `<button type="button" class="ug-btn pri" onclick="_urgeEditSample('', '')">➕ ${t3("Yeni Numune", "New Sample", "عينة جديدة")}</button>` : ""}</div>`;
  h += list.length ? `<div class="ug-list">${list.map(s => {
    const m = _ugGet(URGE_SSTAT, s.status), ph = s.hasPhoto ? `<img class="ug-pthumb s" data-ugp="${s.id}|1" alt="" onclick="event.stopPropagation(); _ugLightbox(this.src)" style="visibility:hidden">` : "";
    return `<div class="ug-row" onclick="_urgeEditSample('${s.id}')" role="button" tabindex="0">${ph}<div class="ug-row-t"><b>${escHtml(_ugProjLabel(s.projectId))}</b><div>${escHtml(_ugL(_ugGet(URGE_STYPES, s.type)))} · R${s.round || 1} ${s.trackNo ? `· 📦 ${escHtml(s.trackNo)}` : ""}</div>${s.comment ? `<small>💬 ${escHtml(s.comment.slice(0, 110))}</small>` : ""}</div>${_ugChip(_ugL(m), m.c, m.ic)}${_ugDueHtml(s.due, _ugSOpen(s))}<span class="ug-muted">👤 ${escHtml(s.owner || "—")}</span></div>`;
  }).join("")}</div>` : `<div class="ug-empty big">${urgeSamples.length ? t3("Bu filtreyle numune yok.", "No samples match this filter.", "مفيش عينات بالفلتر ده.") : t3("Henüz numune yok. Bir proje açıp numune ekleyin.", "No samples yet. Open a project and add a sample.", "لسه مفيش عينات. افتح مشروع وضيف عينة.")}</div>`;
  return h;
}
function _urgeEditSample(id, projectId) {
  const can = _ugCan(), isNew = !id, s = isNew ? { type: "proto", status: "prep", projectId: projectId || "", round: 1 } : urgeSamples.find(x => x.id === id);
  if (!s) return;
  if (isNew && !urgeProjects.length) { alert(t3("Önce bir proje ekleyin.", "Add a project first.", "ضيف مشروع الأول.")); return; }
  const dis = can ? "" : "disabled";
  const html = `<div class="ug-dlg-h"><h3>${isNew ? "➕ " + t3("Yeni Numune", "New Sample", "عينة جديدة") : "🧵 " + t3("Numune", "Sample", "عينة")}</h3><button type="button" class="ug-x" onclick="_ugDlgClose('samp')" aria-label="${t3("Kapat", "Close", "إغلاق")}">✕</button></div>
  <div class="ug-dlg-b"><div class="ug-form">
    <label class="full">${t3("Proje", "Project", "المشروع")} *<select id="ugs-proj" class="ug-in" ${dis}><option value="">—</option>${urgeProjects.map(p => `<option value="${p.id}" ${p.id === s.projectId ? "selected" : ""}>${escHtml(p.code + " · " + p.name)}</option>`).join("")}</select></label>
    <label>${t3("Numune türü", "Sample type", "نوع العينة")}<select id="ugs-type" class="ug-in" ${dis}>${_ugOpts(URGE_STYPES, s.type)}</select></label>
    <label>${t3("Tur (R1, R2…)", "Round (R1, R2…)", "الجولة (R1, R2…)")}<input id="ugs-round" type="number" min="1" max="20" class="ug-in" value="${s.round || 1}" ${dis}></label>
    <label>${t3("Durum", "Status", "الحالة")}<select id="ugs-status" class="ug-in" ${dis}>${_ugOpts(URGE_SSTAT, s.status)}</select></label>
    <label>${t3("Sorumlu", "Owner", "المسؤول")}<input id="ugs-owner" class="ug-in" maxlength="80" value="${escHtml(s.owner || (_ugProj(s.projectId) || {}).owner || "")}" ${dis}></label>
    <label>${t3("Termin", "Due date", "الموعد النهائي")}<input id="ugs-due" type="date" class="ug-in" value="${escHtml(s.due || "")}" ${dis}></label>
    <label>${t3("Gönderim tarihi", "Sent date", "تاريخ الإرسال")}<input id="ugs-sent" type="date" class="ug-in" value="${escHtml(s.sentDate || "")}" ${dis}></label>
    <label>${t3("Müşteri yanıt tarihi", "Customer reply date", "تاريخ رد العميل")}<input id="ugs-ans" type="date" class="ug-in" value="${escHtml(s.answerDate || "")}" ${dis}></label>
    <label>${t3("Kargo takip no", "Tracking no.", "رقم التتبع")}<input id="ugs-track" class="ug-in" maxlength="40" value="${escHtml(s.trackNo || "")}" ${dis}></label>
    <label class="full">${t3("Müşteri yorumu", "Customer comment", "تعليق العميل")}<textarea id="ugs-comment" class="ug-in" rows="3" maxlength="500" ${dis}>${escHtml(s.comment || "")}</textarea></label>
  </div>
  ${isNew ? "" : `<div class="ug-sec"><h4>📷 ${t3("Fotoğraf", "Photo", "الصورة")}</h4><div class="ug-phs" data-owner="${s.id}" data-kind="s">${_ugPhotoBox(s, "s", can)}</div></div>`}</div>
  <div class="ug-dlg-f">${can && !isNew ? `<button type="button" class="ug-btn danger" onclick="_urgeDelItem('s','${s.id}')">🗑️ ${t3("Sil", "Delete", "حذف")}</button><button type="button" class="ug-btn" onclick="_urgeReviseSample('${s.id}')" title="${t3("Bu turu 'Revize İstendi' yapar ve yeni tur açar", "Marks this round 'Revision Requested' and opens a new round", "بيخلّي الجولة دي «مطلوب تعديل» وبيفتح جولة جديدة")}">🔁 ${t3("Revize → Yeni Tur", "Revise → New Round", "تعديل ← جولة جديدة")}</button>` : ""}<span class="ug-spacer"></span><button type="button" class="ug-btn" onclick="_ugDlgClose('samp')">${can ? t3("Vazgeç", "Cancel", "إلغاء") : t3("Kapat", "Close", "إغلاق")}</button>${can ? `<button type="button" class="ug-btn pri" onclick="_urgeSaveSample('${s.id || ""}')">💾 ${t3("Kaydet", "Save", "حفظ")}</button>` : ""}</div>`;
  const o = _ugDlg("samp", html, false); _ugLoadThumbs(o);
  if (isNew) { const sel = document.getElementById("ugs-proj"); if (sel) sel.addEventListener("change", () => { const own = document.getElementById("ugs-owner"), p = _ugProj(sel.value); if (own && !own.value && p) own.value = p.owner || ""; _urgeAutoRound(); }); const ty = document.getElementById("ugs-type"); if (ty) ty.addEventListener("change", _urgeAutoRound); _urgeAutoRound(); }
}
function _urgeAutoRound() {
  const pj = _ugV("ugs-proj"), ty = _ugV("ugs-type"), r = document.getElementById("ugs-round");
  if (r) r.value = urgeSamples.filter(s => s.projectId === pj && s.type === ty).length + 1;
}
function _urgeSaveSample(id) {
  if (!_ugCan()) return;
  const pj = _ugV("ugs-proj"); if (!pj) { alert(t3("Proje seçin.", "Select a project.", "اختار المشروع.")); return; }
  let s = id ? urgeSamples.find(x => x.id === id) : null; const isNew = !s;
  if (isNew) s = { id: _ugId("us_") };
  s.projectId = pj; s.type = _ugV("ugs-type"); s.round = Math.max(1, parseInt(_ugV("ugs-round"), 10) || 1); s.status = _ugV("ugs-status");
  s.owner = _ugV("ugs-owner"); s.due = _ugV("ugs-due"); s.sentDate = _ugV("ugs-sent"); s.answerDate = _ugV("ugs-ans"); s.trackNo = _ugV("ugs-track"); s.comment = _ugV("ugs-comment");
  if (s.status === "sent" && !s.sentDate) s.sentDate = _ugToday();
  if ((s.status === "approved" || s.status === "revise" || s.status === "rejected") && !s.answerDate) s.answerDate = _ugToday();
  s.title = _ugProjLabel(pj) + " — " + _ugL(_ugGet(URGE_STYPES, s.type)) + " R" + s.round;
  if (isNew) urgeSamples.push(s);
  _urgeSave(); _ugDlgClose("samp"); _urgeRefreshAll(pj);
  showEmsToast("💾 " + t3("Numune kaydedildi.", "Sample saved.", "العينة اتحفظت."));
}
function _urgeReviseSample(id) {
  const s = urgeSamples.find(x => x.id === id); if (!s || !_ugCan()) return;
  s.status = "revise"; if (!s.answerDate) s.answerDate = _ugToday();
  const n = { id: _ugId("us_"), projectId: s.projectId, type: s.type, round: (s.round || 1) + 1, status: "prep", owner: s.owner || "", due: "" };
  n.title = _ugProjLabel(s.projectId) + " — " + _ugL(_ugGet(URGE_STYPES, s.type)) + " R" + n.round;
  urgeSamples.push(n);
  _urgeSave(); _ugDlgClose("samp"); _urgeRefreshAll(s.projectId);
  showEmsToast("🔁 " + t3("Yeni tur açıldı: R" + n.round, "New round opened: R" + n.round, "اتفتحت جولة جديدة: R" + n.round));
  _urgeEditSample(n.id);
}

// ── Testler ──
function _urgeTestHtml() {
  const can = _ugCan();
  let list = urgeTests.slice();
  if (_urgeUI.tRes) list = list.filter(t => t.result === _urgeUI.tRes);
  if (_urgeUI.tType) list = list.filter(t => t.type === _urgeUI.tType);
  if (_urgeUI.tProj) list = list.filter(t => t.projectId === _urgeUI.tProj);
  list.sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
  let h = `<div class="ug-bar-tools"><select class="ug-in" onchange="_urgeUI.tRes=this.value; _urgeRender(true)">${_ugOpts(URGE_TRES, _urgeUI.tRes, t3("Tüm sonuçlar", "All results", "كل النتايج"))}</select>
    <select class="ug-in" onchange="_urgeUI.tType=this.value; _urgeRender(true)">${_ugOpts(URGE_TTYPES, _urgeUI.tType, t3("Tüm testler", "All tests", "كل الاختبارات"))}</select>
    <select class="ug-in" onchange="_urgeUI.tProj=this.value; _urgeRender(true)"><option value="">${t3("Tüm projeler", "All projects", "كل المشاريع")}</option>${urgeProjects.map(p => `<option value="${p.id}" ${_urgeUI.tProj === p.id ? "selected" : ""}>${escHtml(p.code + " · " + p.name)}</option>`).join("")}</select>
    ${can ? `<button type="button" class="ug-btn pri" onclick="_urgeEditTest('', '')">➕ ${t3("Yeni Test", "New Test", "اختبار جديد")}</button>` : ""}</div>`;
  h += list.length ? `<div class="ug-list">${list.map(x => {
    const m = _ugGet(URGE_TRES, x.result), ph = x.hasPhoto ? `<img class="ug-pthumb s" data-ugp="${x.id}|1" alt="" onclick="event.stopPropagation(); _ugLightbox(this.src)" style="visibility:hidden">` : "";
    return `<div class="ug-row" onclick="_urgeEditTest('${x.id}')" role="button" tabindex="0">${ph}<div class="ug-row-t"><b>${escHtml(_ugProjLabel(x.projectId))}</b><div>${escHtml(_ugL(_ugGet(URGE_TTYPES, x.type)))}${x.value ? " · " + escHtml(x.value) : ""}${x.limit ? ` <small>(${t3("Limit", "Limit", "الحد")}: ${escHtml(x.limit)})</small>` : ""}</div>${x.lab ? `<small>🏢 ${escHtml(x.lab)}</small>` : ""}</div>${_ugChip(_ugL(m), m.c, m.ic)}<span class="ug-muted">📅 ${_ugDate(x.date)}</span></div>`;
  }).join("")}</div>` : `<div class="ug-empty big">${urgeTests.length ? t3("Bu filtreyle test yok.", "No tests match this filter.", "مفيش اختبارات بالفلتر ده.") : t3("Henüz test kaydı yok.", "No test records yet.", "لسه مفيش سجلات اختبار.")}</div>`;
  return h;
}
function _urgeEditTest(id, projectId) {
  const can = _ugCan(), isNew = !id, x = isNew ? { type: "shrink", result: "pending", projectId: projectId || "", date: _ugToday() } : urgeTests.find(t => t.id === id);
  if (!x) return;
  if (isNew && !urgeProjects.length) { alert(t3("Önce bir proje ekleyin.", "Add a project first.", "ضيف مشروع الأول.")); return; }
  const dis = can ? "" : "disabled";
  const html = `<div class="ug-dlg-h"><h3>${isNew ? "➕ " + t3("Yeni Test", "New Test", "اختبار جديد") : "🧪 " + t3("Test", "Test", "اختبار")}</h3><button type="button" class="ug-x" onclick="_ugDlgClose('test')" aria-label="${t3("Kapat", "Close", "إغلاق")}">✕</button></div>
  <div class="ug-dlg-b"><div class="ug-form">
    <label class="full">${t3("Proje", "Project", "المشروع")} *<select id="ugt-proj" class="ug-in" ${dis}><option value="">—</option>${urgeProjects.map(p => `<option value="${p.id}" ${p.id === x.projectId ? "selected" : ""}>${escHtml(p.code + " · " + p.name)}</option>`).join("")}</select></label>
    <label>${t3("Test türü", "Test type", "نوع الاختبار")}<select id="ugt-type" class="ug-in" ${dis}>${_ugOpts(URGE_TTYPES, x.type)}</select></label>
    <label>${t3("Sonuç", "Result", "النتيجة")}<select id="ugt-res" class="ug-in" ${dis}>${_ugOpts(URGE_TRES, x.result)}</select></label>
    <label>${t3("Ölçülen değer", "Measured value", "القيمة المقاسة")}<input id="ugt-val" class="ug-in" maxlength="60" value="${escHtml(x.value || "")}" ${dis}></label>
    <label>${t3("Müşteri limiti", "Customer limit", "حد العميل")}<input id="ugt-lim" class="ug-in" maxlength="60" value="${escHtml(x.limit || "")}" ${dis}></label>
    <label>${t3("Laboratuvar", "Laboratory", "المختبر")}<input id="ugt-lab" class="ug-in" maxlength="80" placeholder="${t3("İç laboratuvar ya da dış firma", "Internal lab or external company", "معمل داخلي أو شركة خارجية")}" value="${escHtml(x.lab || "")}" ${dis}></label>
    <label>${t3("Test tarihi", "Test date", "تاريخ الاختبار")}<input id="ugt-date" type="date" class="ug-in" value="${escHtml(x.date || "")}" ${dis}></label>
    <label class="full">${t3("Not", "Note", "ملاحظة")}<textarea id="ugt-note" class="ug-in" rows="3" maxlength="500" ${dis}>${escHtml(x.note || "")}</textarea></label>
  </div>
  ${isNew ? "" : `<div class="ug-sec"><h4>📷 ${t3("Rapor fotoğrafı", "Report photo", "صورة التقرير")}</h4><div class="ug-phs" data-owner="${x.id}" data-kind="t">${_ugPhotoBox(x, "t", can)}</div></div>`}</div>
  <div class="ug-dlg-f">${can && !isNew ? `<button type="button" class="ug-btn danger" onclick="_urgeDelItem('t','${x.id}')">🗑️ ${t3("Sil", "Delete", "حذف")}</button>` : ""}<span class="ug-spacer"></span><button type="button" class="ug-btn" onclick="_ugDlgClose('test')">${can ? t3("Vazgeç", "Cancel", "إلغاء") : t3("Kapat", "Close", "إغلاق")}</button>${can ? `<button type="button" class="ug-btn pri" onclick="_urgeSaveTest('${x.id || ""}')">💾 ${t3("Kaydet", "Save", "حفظ")}</button>` : ""}</div>`;
  const o = _ugDlg("test", html, false); _ugLoadThumbs(o);
}
function _urgeSaveTest(id) {
  if (!_ugCan()) return;
  const pj = _ugV("ugt-proj"); if (!pj) { alert(t3("Proje seçin.", "Select a project.", "اختار المشروع.")); return; }
  let x = id ? urgeTests.find(t => t.id === id) : null; const isNew = !x;
  if (isNew) x = { id: _ugId("ut_") };
  x.projectId = pj; x.type = _ugV("ugt-type"); x.result = _ugV("ugt-res"); x.value = _ugV("ugt-val"); x.limit = _ugV("ugt-lim"); x.lab = _ugV("ugt-lab"); x.date = _ugV("ugt-date"); x.note = _ugV("ugt-note");
  x.title = _ugProjLabel(pj) + " — " + _ugL(_ugGet(URGE_TTYPES, x.type));
  if (isNew) urgeTests.push(x);
  _urgeSave(); _ugDlgClose("test"); _urgeRefreshAll(pj);
  showEmsToast("💾 " + t3("Test kaydedildi.", "Test saved.", "الاختبار اتحفظ."));
}
function _urgeDelItem(kind, id) {
  if (!_ugCan()) return;
  const arr = _ugArr(kind), it = arr.find(x => x.id === id); if (!it) return;
  const msg = currentUserRole === "admin" ? t3("Bu kayıt silinsin mi?", "Delete this record?", "عايز تمسح السجل ده؟") : t3("Silme talebiniz yönetici onayına gönderilecek. Devam edilsin mi?", "Your delete request will be sent to the admin for approval. Continue?", "طلب المسح هيتبعت للمسؤول عشان يوافق. عايز تكمّل؟");
  if (!confirm(msg)) return;
  if (kind === "s") urgeSamples = urgeSamples.filter(x => x.id !== id); else urgeTests = urgeTests.filter(x => x.id !== id);
  if (currentUserRole === "admin") { try { _deleteDocFileData("urge", id, _qPhotoSlotKeys(1).photoKind); } catch (e) {} }
  _urgeSave(); _ugDlgClose(kind === "s" ? "samp" : "test"); _urgeRefreshAll(it.projectId);
}

// ── Raporlar ──
function _urgeRepHtml() {
  const card = (ic, t, d, fn) => `<div class="ug-card rep"><div class="ug-rep-ic">${ic}</div><h3>${t}</h3><p>${d}</p><button type="button" class="ug-btn pri" onclick="${fn}">⬇️ ${t3("İndir", "Download", "تنزيل")}</button></div>`;
  return `<div class="ug-grid3">${card("📄", t3("Ür-Ge Durum Raporu (PDF)", "Product Development Status Report (PDF)", "تقرير حالة تطوير المنتجات (PDF)"), t3("Özet kartlar, aşama dağılımı, aktif projeler, açık numuneler ve test sonuçları.", "Summary cards, stage split, active projects, open samples and test results.", "كروت ملخصة وتوزيع المراحل والمشاريع الشغالة والعينات المفتوحة ونتايج الاختبارات."), "urgeDownloadPDF()")}
    ${card("📊", t3("Proje Listesi (Excel)", "Project List (Excel)", "قائمة المشاريع (Excel)"), t3("Tüm projeler: müşteri, aşama, sorumlu, termin, maliyet.", "All projects: customer, stage, owner, due date, cost.", "كل المشاريع: العميل والمرحلة والمسؤول والميعاد والتكلفة."), "urgeDownloadXlsx('p')")}
    ${card("🧵", t3("Numune ve Test Listesi (Excel)", "Sample and Test List (Excel)", "قائمة العينات والاختبارات (Excel)"), t3("Numune turları, durumları ve test sonuçları iki sayfada.", "Sample rounds, statuses and test results on two sheets.", "جولات العينات وحالاتها ونتايج الاختبارات في شيتين."), "urgeDownloadXlsx('st')")}</div>`;
}
async function urgeDownloadXlsx(kind) {
  try {
    await _ensureLibs();
    if (typeof XLSX === "undefined") { alert(t3("Excel bileşeni yüklenemedi.", "Excel component failed to load.", "معرفناش نحمّل مكوّن Excel.")); return; }
    const wb = XLSX.utils.book_new(), D = d => d || "";
    if (kind === "p") {
      const rows = urgeProjects.map(p => ({ [t3("Kod", "Code", "الرمز")]: p.code, [t3("Tür", "Type", "النوع")]: _ugKind(p) === "arge" ? "Ar-Ge" : "Ür-Ge", [t3("Proje", "Project", "المشروع")]: p.name, [t3("Müşteri", "Customer", "العميل")]: _ugCustName(p), [t3("Sezon", "Season", "الموسم")]: D(p.season), [t3("Ürün grubu", "Product group", "المجموعة")]: _ugL(_ugGet(URGE_CATS, p.category)), [t3("Kumaş", "Fabric", "القماش")]: D(p.fabric), [t3("Aşama", "Stage", "المرحلة")]: _ugL(_ugStageAny(p.stage)), [t3("Durum", "State", "الحالة")]: _ugL(_ugGet(URGE_STATES, p.state)), [t3("Öncelik", "Priority", "الأولوية")]: _ugL(_ugGet(URGE_PRIOS, p.priority || "normal")), [t3("Sorumlu", "Owner", "المسؤول")]: D(p.owner), [t3("Termin", "Due", "الميعاد")]: D(p.due), [t3("Bölümler", "Departments", "الأقسام")]: (p.depts || []).map(d => _ugL(_ugGet(URGE_DEPTS, d))).join(", "), [t3("Hedef maliyet USD", "Target cost USD", "التكلفة المستهدفة")]: p.costTarget != null ? p.costTarget : "", [t3("Gerçekleşen maliyet USD", "Actual cost USD", "التكلفة الفعلية")]: p.costActual != null ? p.costActual : "", [t3("Hedef ve hipotez", "Objective", "الهدف")]: D(p.goal), [t3("Bütçe USD", "Budget USD", "الميزانية")]: p.budget != null ? p.budget : "", [t3("Hibe veya teşvik", "Grant", "منحة")]: D(p.grant), [t3("Patent no", "Patent no.", "رقم البراءة")]: D(p.patentNo), [t3("Sonuç ve öğrenilenler", "Result", "النتيجة")]: D(p.result), [t3("Notlar", "Notes", "ملاحظات")]: D(p.notes) }));
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows.length ? rows : [ {} ]), t3("Projeler", "Projects", "المشاريع"));
    } else {
      const rs = urgeSamples.map(s => ({ [t3("Proje", "Project", "المشروع")]: _ugProjLabel(s.projectId), [t3("Tür", "Type", "النوع")]: _ugL(_ugGet(URGE_STYPES, s.type)), [t3("Tur", "Round", "الجولة")]: "R" + (s.round || 1), [t3("Durum", "Status", "الحالة")]: _ugL(_ugGet(URGE_SSTAT, s.status)), [t3("Sorumlu", "Owner", "المسؤول")]: D(s.owner), [t3("Termin", "Due", "الميعاد")]: D(s.due), [t3("Gönderim", "Sent", "الإرسال")]: D(s.sentDate), [t3("Yanıt", "Reply", "الرد")]: D(s.answerDate), [t3("Takip no", "Tracking", "التتبع")]: D(s.trackNo), [t3("Müşteri yorumu", "Customer comment", "تعليق العميل")]: D(s.comment) }));
      const rt = urgeTests.map(x => ({ [t3("Proje", "Project", "المشروع")]: _ugProjLabel(x.projectId), [t3("Test", "Test", "الاختبار")]: _ugL(_ugGet(URGE_TTYPES, x.type)), [t3("Sonuç", "Result", "النتيجة")]: _ugL(_ugGet(URGE_TRES, x.result)), [t3("Değer", "Value", "القيمة")]: D(x.value), [t3("Limit", "Limit", "الحد")]: D(x.limit), [t3("Laboratuvar", "Lab", "المختبر")]: D(x.lab), [t3("Tarih", "Date", "التاريخ")]: D(x.date), [t3("Not", "Note", "ملاحظة")]: D(x.note) }));
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rs.length ? rs : [ {} ]), t3("Numuneler", "Samples", "العينات"));
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rt.length ? rt : [ {} ]), t3("Testler", "Tests", "الاختبارات"));
    }
    XLSX.writeFile(wb, "EMS_UrGe_ArGe_" + (kind === "p" ? "Projeler" : "Numune_Test") + "_" + _ugToday() + ".xlsx");
  } catch (e) { console.error("[Ür-Ge Excel]", e); alert(t3("Excel oluşturulamadı: ", "Could not create the Excel file: ", "معرفناش نعمل ملف Excel: ") + e.message); }
}
async function urgeDownloadPDF() {
  try {
    await _ensureLibs();
    const jsPDFLib = window.jspdf && window.jspdf.jsPDF || window.jsPDF;
    if (typeof html2canvas === "undefined" || !jsPDFLib) { alert(t3("PDF bileşenleri yüklenemedi. Bağlantınızı kontrol edip tekrar deneyin.", "PDF components failed to load. Check your connection and try again.", "معرفناش نحمّل مكوّنات PDF. اتأكد من الاتصال وجرّب تاني.")); return; }
    const s = _urgeStats(), esc = escHtml, th = "padding:7px 8px; text-align:start; font-size:11px; color:#fff; background:#1A3660;", td = "padding:6px 8px; font-size:11.5px; border-bottom:1px solid #E2E8F0; vertical-align:top;";
    const tbl = (heads, rows) => `<table style="width:100%; border-collapse:collapse; margin:6px 0 18px;"><thead><tr>${heads.map(x => `<th style="${th}">${x}</th>`).join("")}</tr></thead><tbody>${rows.length ? rows.map(r => `<tr style="page-break-inside:avoid;">${r.map(c => `<td style="${td}">${c}</td>`).join("")}</tr>`).join("") : `<tr><td colspan="${heads.length}" style="${td} text-align:center; color:#94A3B8;">—</td></tr>`}</tbody></table>`;
    const h2 = x => `<div style="font-size:13px; font-weight:900; color:#1E293B; margin:18px 0 4px; text-transform:uppercase; letter-spacing:.04em;">${x}</div>`;
    const cntK = k => { const c = {}; urgeProjects.filter(p => p.state === "active" && _ugKind(p) === k).forEach(p => { c[p.stage] = (c[p.stage] || 0) + 1; }); return c; };
    const cntU = cntK("urge"), cntA = cntK("arge");
    const arAll = urgeProjects.filter(p => _ugKind(p) === "arge" && p.state !== "cancel");
    const kpi = _pdfKpiBandHtml([
      { label: t3("Aktif Proje", "Active Projects", "مشاريع شغالة"), val: s.act.length, sub: "Ür-Ge: " + s.act.filter(p => _ugKind(p) === "urge").length + " · Ar-Ge: " + s.act.filter(p => _ugKind(p) === "arge").length },
      { label: t3("Açık Numune", "Open Samples", "عينات مفتوحة"), val: s.openS.length, sub: t3("Yanıt bekleyen", "Awaiting reply", "مستني الرد") + ": " + s.sent, color: "#F59E0B", bar: urgeSamples.length ? Math.round(s.openS.length * 100 / urgeSamples.length) : 0 },
      { label: t3("Geciken", "Overdue", "متأخرة"), val: s.lateP.length + s.lateS.length, sub: t3("Proje", "Projects", "مشاريع") + ": " + s.lateP.length + " · " + t3("Numune", "Samples", "عينات") + ": " + s.lateS.length },
      { label: t3("Bekleyen Test", "Pending Tests", "اختبارات معلقة"), val: s.pendT.length, sub: t3("Kalan", "Failed", "راسبة") + ": " + s.failT.length },
      { label: t3("Numune Onay Oranı", "Sample Approval", "اعتماد العينات"), val: s.apprPct === null ? "—" : fmtPct(s.apprPct), sub: s.appr + " / " + s.answered, bar: s.apprPct || 0, color: "#C8A44A", gold: true }
    ], { narrow: true });
    const wrap = document.createElement("div");
    wrap.style.cssText = 'position:fixed; left:-99999px; top:0; width:900px; background:#fff; font-family:"Plus Jakarta Sans",Arial,sans-serif; padding:36px; box-sizing:border-box;' + (currentLang === "ar" ? " direction:rtl;" : "");
    wrap.innerHTML = `${_pdfHeadHtml({ logo: EMS_REPORT_LOGO, size: "sm", title: _reportTitle("Ür-Ge - Ar-Ge Durum Raporu", "Ür-Ge - Ar-Ge Status Report", "تقرير حالة Ür-Ge - Ar-Ge"), sub: "📅 " + new Date().toLocaleDateString(_ugLoc(), { day: "2-digit", month: "long", year: "numeric" }), icon: "💡" })}
      ${kpi}
      ${h2("🧭 Ür-Ge · " + t3("Aşama Dağılımı", "Stage Split", "توزيع المراحل"))}
      ${tbl([ t3("Aşama", "Stage", "المرحلة"), t3("Aktif proje", "Active projects", "مشاريع شغالة") ], URGE_STAGES.map(x => [ x.ic + " " + esc(_ugL(x)), String(cntU[x.k] || 0) ]))}
      ${h2("🔬 Ar-Ge · " + t3("Aşama Dağılımı", "Stage Split", "توزيع المراحل"))}
      ${tbl([ t3("Aşama", "Stage", "المرحلة"), t3("Aktif proje", "Active projects", "مشاريع شغالة") ], ARGE_STAGES.map(x => [ x.ic + " " + esc(_ugL(x)), String(cntA[x.k] || 0) ]))}
      ${arAll.length ? h2("💰 Ar-Ge · " + t3("Bütçe, Hibe ve Patent", "Budget, Grant and Patent", "الميزانية والمنحة والبراءة")) + tbl([ t3("Kod", "Code", "الرمز"), t3("Proje", "Project", "المشروع"), t3("Bütçe USD", "Budget USD", "الميزانية"), t3("Hibe veya teşvik", "Grant", "منحة"), t3("Patent no", "Patent no.", "رقم البراءة") ], arAll.map(p => [ esc(p.code), esc(p.name), p.budget != null ? "$" + (+p.budget).toLocaleString(_ugLoc()) : "—", esc(p.grant || "—"), esc(p.patentNo || "—") ])) : ""}
      ${h2("📁 " + t3("Aktif Projeler", "Active Projects", "المشاريع الشغالة"))}
      ${tbl([ t3("Kod", "Code", "الرمز"), t3("Tür", "Type", "النوع"), t3("Proje", "Project", "المشروع"), t3("Müşteri", "Customer", "العميل"), t3("Aşama", "Stage", "المرحلة"), t3("Sorumlu", "Owner", "المسؤول"), t3("Termin", "Due", "الميعاد") ],
        s.act.slice().sort((a, b) => (a.due ? _ugDays(a.due) : 9999) - (b.due ? _ugDays(b.due) : 9999)).map(p => [ esc(p.code), _ugKind(p) === "arge" ? "Ar-Ge" : "Ür-Ge", esc(p.name), esc(_ugCustName(p)), esc(_ugL(_ugStageAny(p.stage))), esc(p.owner || "—"), `<span style="white-space:nowrap;">${p.due && _ugDays(p.due) < 0 ? `<b style="color:#DC2626;">${_ugDate(p.due)}</b>` : _ugDate(p.due)}</span>` ]))}
      ${h2("🧵 " + t3("Açık Numuneler", "Open Samples", "العينات المفتوحة"))}
      ${tbl([ t3("Proje", "Project", "المشروع"), t3("Tür", "Type", "النوع"), t3("Tur", "Round", "الجولة"), t3("Durum", "Status", "الحالة"), t3("Termin", "Due", "الميعاد") ],
        s.openS.slice().sort((a, b) => (a.due ? _ugDays(a.due) : 9999) - (b.due ? _ugDays(b.due) : 9999)).map(x => [ esc(_ugProjLabel(x.projectId)), esc(_ugL(_ugGet(URGE_STYPES, x.type))), "R" + (x.round || 1), esc(_ugL(_ugGet(URGE_SSTAT, x.status))), `<span style="white-space:nowrap;">${x.due && _ugDays(x.due) < 0 ? `<b style="color:#DC2626;">${_ugDate(x.due)}</b>` : _ugDate(x.due)}</span>` ]))}
      ${h2("🧪 " + t3("Bekleyen ve Kalan Testler", "Pending and Failed Tests", "الاختبارات المعلقة والراسبة"))}
      ${tbl([ t3("Proje", "Project", "المشروع"), t3("Test", "Test", "الاختبار"), t3("Sonuç", "Result", "النتيجة"), t3("Değer", "Value", "القيمة"), t3("Tarih", "Date", "التاريخ") ],
        urgeTests.filter(x => x.result !== "pass").map(x => [ esc(_ugProjLabel(x.projectId)), esc(_ugL(_ugGet(URGE_TTYPES, x.type))), esc(_ugL(_ugGet(URGE_TRES, x.result))), esc(x.value || ""), _ugDate(x.date) ]))}
      <div style="margin-top:14px; padding-top:10px; border-top:1px solid #E2E8F0; font-size:9.5px; color:#94A3B8; text-align:center;">NSCS · ${t3("Bu rapor sistem tarafından otomatik oluşturulmuştur", "This report was automatically generated by the system", "التقرير ده اتعمل تلقائيًا بواسطة النظام")} · ${new Date().toLocaleString(_ugLoc())}</div>`;
    document.body.appendChild(wrap);
    let pdf = null;
    try {
      await waitForImagesReady(wrap);
      const canvas = await _h2c(wrap, { scale: _pdfCanvasScale(), backgroundColor: "#ffffff", useCORS: true });
      pdf = _pdfStampPages(_pdfAddCanvasA4(null, jsPDFLib, canvas, wrap, { scale: _pdfCanvasScale(), orientation: "portrait" }));
      try { _pdfAddSignature(pdf); } catch (e) { console.warn("[imza]", e); }
    } finally { document.body.removeChild(wrap); }
    if (pdf) pdf.save("EMS_UrGe_ArGe_Durum_Raporu_" + _ugToday() + ".pdf");
  } catch (e) { console.error("[Ür-Ge PDF]", e); alert(t3("PDF oluşturulurken bir hata oluştu: ", "An error occurred while generating the PDF: ", "حصل خطأ أثناء إنشاء PDF: ") + e.message); }
}

