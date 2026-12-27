// ═══ ZİYARETÇİ KAYIT — ziyaretçi/tedarikçi güvenlik bilgilendirme formunun sitede doldurulması (27.10.2026) ═══
// Veri: bulutta AYLIK belgeler "visitors_YYYY_MM" (alan: visits) — her belge 1 MB sınırı altında kalır; imza küçük çizgi dizisi olarak saklanır (resim değil).
// Yetki: "visitor" kapsamı (Kullanıcı Yönetimi) veya yönetici; çıkış saati/düzeltme kapsamı olanlarca yapılır, SİLME yalnız yöneticidir. Form kodu: EMS.İD.FRM.03.01.
// Data: monthly cloud docs "visitors_YYYY_MM" (field: visits); the signature is stored as compact strokes (not an image). Permission: "visitor" scope or admin; only admins can delete.
const _VZ_LS = "ems_visitors_v1";
const _vzByMonth = {}, _vzReady = {}, _vzWatching = {};
let _vzUI = { tab: "today", day: "", ym: "", q: "", st: "" };
let _vzSigStrokes = [], _vzSigKeep = "";

const VZ_PURPOSES = [
  { k: "meet", ic: "🤝", c: "#1A3660", tr: "Toplantı", en: "Meeting", ar: "اجتماع" },
  { k: "cust", ic: "🏷️", c: "#7C3AED", tr: "Müşteri ve Denetim", en: "Customer and Audit", ar: "عميل وتدقيق" },
  { k: "supp", ic: "🚚", c: "#0EA5E9", tr: "Tedarikçi ve Teslimat", en: "Supplier and Delivery", ar: "مورد وتسليم" },
  { k: "sub", ic: "🛠️", c: "#F59E0B", tr: "Taşeron ve Bakım", en: "Subcontractor and Maintenance", ar: "مقاول وصيانة" },
  { k: "goods", ic: "📦", c: "#16A34A", tr: "Mal Teslim-Alma", en: "Goods Pickup", ar: "استلام بضاعة" },
  { k: "other", ic: "•", c: "#64748B", tr: "Diğer", en: "Other", ar: "أخرى" }
];
const VZ_RULES = [
  [ "Giriş-çıkışta kayıt yaptırır, yaka kartını görünür takarım; refakatçisiz alanlara girmem.", "I register on entry/exit, wear my badge visibly and do not enter areas without an escort.", "أسجّل عند الدخول والخروج وأضع البطاقة ظاهرة ولا أدخل أي منطقة دون مرافق." ],
  [ "Üretim, depo ve kimyasal alanlarda İSG işaretlerine ve KKD (maske, ayakkabı, gözlük) kurallarına uyarım; forklift ve araç yollarında yaya yolunu kullanır, hız sınırına (5 km/s) uyarım.", "I follow OHS signs and PPE rules (mask, shoes, goggles) in production, warehouse and chemical areas; I use pedestrian paths near forklifts and keep to the speed limit (5 km/h).", "ألتزم بإشارات السلامة ومعدات الوقاية (كمامة، حذاء، نظارة) في الإنتاج والمستودع ومناطق الكيماويات؛ وأستخدم ممر المشاة قرب الرافعات وأتقيد بالسرعة (5 كم/س)." ],
  [ "Yasak alanlarda fotoğraf/video çekmem; izin için ziyaret ettiğim kişiye danışırım.", "I do not take photos/videos in restricted areas; I ask my host for permission.", "لا ألتقط صوراً أو فيديو في المناطق المحظورة وأستأذن المضيف." ],
  [ "Sigara, açık alev ve alkol yasaktır; sigarayı yalnız belirlenen alanda içerim.", "Smoking, open flame and alcohol are prohibited; I smoke only in the designated area.", "التدخين واللهب المكشوف والكحول ممنوعة؛ أدخن فقط في المكان المخصص." ],
  [ "Yangın/acil durumda alarm duyunca yürüyerek en yakın çıkıştan toplanma alanına gider, refakatçimi izlerim.", "On a fire/emergency alarm I walk to the nearest exit and the assembly point, following my escort.", "عند إنذار الحريق أو الطوارئ أسير إلى أقرب مخرج ونقطة التجمع مع المرافق." ],
  [ "Kazaları, tehlikeli durumları ve şüpheli kişi/paketleri hemen refakatçime veya güvenliğe bildiririm.", "I report accidents, hazards and suspicious persons/packages to my escort or security at once.", "أبلغ فوراً عن الحوادث والمخاطر والأشخاص أو الطرود المشبوهة." ],
  [ "Fabrikadaki ticari bilgi ve müşteri bilgilerini gizli tutarım; izinsiz bilgi/numune/belge çıkarmam.", "I keep factory and customer information confidential and take no samples/documents out without permission.", "أحافظ على سرية معلومات المصنع والعملاء ولا أخرج عينات أو وثائق دون إذن." ]
];
const _vzLang = a => currentLang === "en" ? a[1] : currentLang === "ar" ? a[2] : a[0];
const _vzL = o => o ? (currentLang === "en" ? o.en : currentLang === "ar" ? o.ar : o.tr) : "";
const _vzPurpose = k => VZ_PURPOSES.find(x => x.k === k) || VZ_PURPOSES[VZ_PURPOSES.length - 1];
const _vzLoc = () => currentLang === "ar" ? "ar-EG" : currentLang === "en" ? "en-GB" : "tr-TR";
const _vzToday = () => _localISODate();
const _vzYm = d => String(d || "").slice(0, 7).replace("-", "_");
const _vzDocId = ym => "visitors_" + ym;
const _vzId = () => "vz" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const _vzCan = () => { try { return currentUserRole === "admin" || canEditScope("visitor"); } catch (e) { return false; } };
const _vzAll = () => Object.keys(_vzByMonth).reduce((a, k) => a.concat(_vzByMonth[k] || []), []);
const _vzFind = id => _vzAll().find(v => v.id === id);
const _vzDateLbl = d => d ? new Date(d + "T00:00:00").toLocaleDateString(_vzLoc(), { day: "2-digit", month: "2-digit", year: "numeric" }) : "—";
const _vzHM = iso => { if (!iso) return "—"; const d = new Date(iso); return isNaN(d) ? "—" : d.toLocaleTimeString(_vzLoc(), { hour: "2-digit", minute: "2-digit", hour12: false }); };
const _vzMask = s => { s = String(s || ""); return s.length > 4 ? s.slice(0, 2) + "•".repeat(Math.min(7, s.length - 4)) + s.slice(-2) : s; };
function _vzDur(v) {
  if (!v.inAt) return "—";
  const m = Math.max(0, Math.round(((v.outAt ? new Date(v.outAt) : new Date()) - new Date(v.inAt)) / 60000));
  return m >= 60 ? Math.floor(m / 60) + t3(" sa ", " h ", " س ") + (m % 60) + t3(" dk", " min", " د") : m + t3(" dk", " min", " د");
}
const _vzIsLate = v => !v.outAt && v.date < _vzToday();

// ── İmza: çizgi dizisi ⇄ metin (her nokta 4 karakter: x,y base36) ──
const _vzP2 = n => { const s = n.toString(36); return s.length < 2 ? "0" + s : s; };
const _vzEnc = st => st.filter(s => s.length).map(s => s.map(p => _vzP2(p[0]) + _vzP2(p[1])).join("")).join("|");
function _vzDec(sig) {
  return String(sig || "").split("|").filter(Boolean).map(s => { const a = []; for (let i = 0; i + 3 < s.length + 0; i += 4) a.push([ parseInt(s.substr(i, 2), 36), parseInt(s.substr(i + 2, 2), 36) ]); return a; });
}
function _vzDrawStrokes(ctx, strokes, k, color) {
  ctx.strokeStyle = color || "#0F2A5C"; ctx.fillStyle = ctx.strokeStyle; ctx.lineWidth = 2.2 * k; ctx.lineCap = "round"; ctx.lineJoin = "round";
  strokes.forEach(s => {
    if (!s.length) return;
    if (s.length === 1) { ctx.beginPath(); ctx.arc(s[0][0] * k, s[0][1] * k, 1.3 * k, 0, 6.3); ctx.fill(); return; }
    ctx.beginPath(); ctx.moveTo(s[0][0] * k, s[0][1] * k);
    for (let i = 1; i < s.length; i++) ctx.lineTo(s[i][0] * k, s[i][1] * k);
    ctx.stroke();
  });
}
const _vzSigCache = {};
function _vzSigPng(sig, k) {
  if (!sig) return "";
  k = k || 1;
  const key = k + ":" + sig; if (_vzSigCache[key]) return _vzSigCache[key];
  const c = document.createElement("canvas"); c.width = 300 * k; c.height = 100 * k;
  _vzDrawStrokes(c.getContext("2d"), _vzDec(sig), k);
  return (_vzSigCache[key] = c.toDataURL("image/png"));
}

// ── Yükleme / kaydetme (aylık belgeler) ──
function _vzLoadLocal() {
  try { const o = JSON.parse(localStorage.getItem(_VZ_LS) || "null"); if (o) Object.keys(o).forEach(ym => { if (!_vzReady[ym]) _vzByMonth[ym] = o[ym] || []; }); } catch (e) {}
}
function _vzWatch(ym) {
  if (_vzWatching[ym]) return;
  if (!(FIREBASE_ENABLED && fbDb)) { _vzReady[ym] = true; return; }
  _vzWatching[ym] = true;
  const docId = _vzDocId(ym);
  fbDb.collection("ems_csr").doc(docId).onSnapshot(snap => {
    const arr = snap.exists && Array.isArray(snap.data().visits) ? snap.data().visits : [];
    _vzByMonth[ym] = arr; _snapshotBaseline(docId, arr); _vzReady[ym] = true;
    try { _vzRefreshIfOpen(); } catch (e) {}
  }, err => { _vzWatching[ym] = false; console.error("Firestore okuma hatası (" + docId + "):", err); });
}
function _vzPrevYm(ym) { const [ y, m ] = ym.split("_").map(Number); return m === 1 ? (y - 1) + "_12" : y + "_" + String(m - 1).padStart(2, "0"); }
function _vzSave(ym) {
  try { localStorage.setItem(_VZ_LS, JSON.stringify(_vzByMonth)); } catch (e) {}
  if (!(FIREBASE_ENABLED && fbDb)) return Promise.resolve(true);
  if (!_vzReady[ym]) { showEmsToast(t3("⏳ Veriler buluttan yükleniyor; birkaç saniye sonra tekrar deneyin.", "⏳ Data is loading from the cloud; try again in a few seconds.", "⏳ البيانات بتتحمل من السحابة؛ جرّب كمان كام ثانية.")); return Promise.resolve(false); }
  if (!_canSaveNow()) return Promise.resolve(false);
  if (JSON.stringify(_vzByMonth[ym] || []).length > 900000) { alert(t3("Bu ayın ziyaretçi belgesi dolmak üzere. Lütfen yöneticiye bildirin.", "This month's visitor document is nearly full. Please tell the admin.", "ملف زوار الشهر ده قارب على الامتلاء. بلّغ المدير.")); return Promise.resolve(false); }
  const docId = _vzDocId(ym);
  return _transactionalMergeSave(docId, cloud => ({ visits: _mergeArrayById(cloud.visits, _vzByMonth[ym] || [], _cloudBaselines[docId]), ..._saveMeta() }));
}

// ── Açma / kapama ──
let _vzPinOk = false; // Ziyaretçi Kayıt şifresi (Avans ile aynı kapı)
function openVisitor(tab) {
  if (!currentUserIsNamedAccount) {
    try { showEmsToast(t3("🔒 Ziyaretçi Kayıt için giriş yapmanız gerekiyor.", "🔒 You need to sign in to open Visitor Log.", "🔒 لازم تسجل دخول عشان تفتح سجل الزوار.")); showAdminLogin(); } catch (e) {}
    return;
  }
  if (currentUserRole !== "admin" && !_vzPinOk) { _avGate(() => { _vzPinOk = true; openVisitor(tab); }, t3("Ziyaretçi Kayıt", "Visitor Log", "سجل الزوار")); return; }
  if (tab) _vzUI.tab = tab;
  if (!_vzUI.day) _vzUI.day = _vzToday();
  if (!_vzUI.ym) _vzUI.ym = _vzYm(_vzToday());
  _vzLoadLocal();
  const cur = _vzYm(_vzToday()); _vzWatch(cur); _vzWatch(_vzPrevYm(cur)); _vzWatch(_vzUI.ym); _vzWatch(_vzYm(_vzUI.day));
  saveLastView("visitor", { tab: _vzUI.tab });
  document.getElementById("visitor-modal").classList.add("open");
  _vzRender();
}
function closeVisitor() {
  _vzPinOk = false; // her açılışta şifre
  const m = document.getElementById("visitor-modal");
  if (m) m.classList.remove("open");
  document.querySelectorAll("[data-vz-dlg]").forEach(o => o.remove());
}
const _vzIsOpen = () => { const m = document.getElementById("visitor-modal"); return !!(m && m.classList.contains("open")); };
function _vzRefreshIfOpen() { if (_vzIsOpen() && !document.querySelector("[data-vz-dlg]")) _vzRender(true); }
function vzTab(t) { _vzUI.tab = t; saveLastView("visitor", { tab: t }); _vzRender(); const b = document.getElementById("visitor-body"); if (b) b.scrollTop = 0; }

// ── Ana ekran ──
function _vzRender(keepScroll) {
  const inner = document.getElementById("visitor-inner"), body = document.getElementById("visitor-body");
  if (!inner) return;
  const sc = keepScroll && body ? body.scrollTop : 0;
  const ttl = document.getElementById("visitor-title");
  if (ttl) ttl.textContent = t3("ZİYARETÇİ KAYIT", "VISITOR LOG", "سجل الزوار");
  if (!_vzCan()) {
    inner.innerHTML = `<div class="ug-empty big">🔒 ${t3("Ziyaretçi Kayıt yalnız yönetici ve yetkili güvenlik/resepsiyon personeline açıktır. Yetki için yöneticiden \"Ziyaretçi Kayıt\" yetkisi isteyin.", "Visitor Log is open to admins and authorised security and reception staff only. Ask the admin for the \"Visitor Log\" permission.", "سجل الزوار متاح للمدير وموظفي الأمن والاستقبال المصرّح لهم فقط. اطلب من المدير صلاحية «سجل الزوار».")}</div>`;
    return;
  }
  const tabs = [ [ "today", "🟢", t3("Bugün", "Today", "النهارده") ], [ "rec", "🗂️", t3("Kayıtlar", "Records", "السجلات") ] ];
  let h = `<div class="ug-tabs" role="tablist">${tabs.map(x => `<button type="button" role="tab" class="${_vzUI.tab === x[0] ? "on" : ""}" onclick="vzTab('${x[0]}')">${x[1]} ${x[2]}</button>`).join("")}</div>`;
  h += _vzUI.tab === "rec" ? _vzRecHtml() : _vzTodayHtml();
  inner.innerHTML = h;
  if (body) body.scrollTop = sc;
}
function _vzCardHtml(v, showDate) {
  const p = _vzPurpose(v.purpose), late = _vzIsLate(v), inside = !v.outAt;
  const badge = inside ? `<span class="vz-badge ${late ? "late" : "in"}">${late ? "⚠️ " + t3("Çıkış yazılmadı", "No exit logged", "مفيش خروج مسجل") : "🟢 " + t3("İçeride", "Inside", "جوّه")}</span>` : `<span class="vz-badge out">${t3("Çıktı", "Left", "خرج")} ${_vzHM(v.outAt)}</span>`;
  return `<div class="vz-card ${inside ? (late ? "late" : "") : "out"}" onclick="openVisitorForm('${v.id}')">
    <div class="vz-main"><h4>${escHtml(v.name)}${v.company ? ` <span style="font-weight:600; color:#64748B;">· ${escHtml(v.company)}</span>` : ""}</h4>
      <small>${showDate ? "📅 " + _vzDateLbl(v.date) + " · " : ""}👤 ${escHtml(v.host || "—")}${v.plate ? " · 🚗 " + escHtml(v.plate) : ""}${v.badge ? " · 🪪 " + escHtml(v.badge) : ""}</small>
      <div style="margin-top:5px; display:flex; gap:6px; flex-wrap:wrap; align-items:center;">${_ugChip(_vzL(p), p.c, p.ic)}${badge}</div></div>
    <div class="vz-time">${t3("Giriş", "In", "دخول")}<b>${_vzHM(v.inAt)}</b>${_vzDur(v)}</div>
    <div class="vz-acts" onclick="event.stopPropagation()">${inside ? `<button type="button" class="ug-btn pri" onclick="vzExit('${v.id}')">🚪 ${t3("Çıkış", "Exit", "خروج")}</button>` : ""}<button type="button" class="ug-btn" onclick="vzPrintForm('${v.id}')">📄 ${t3("Form", "Form", "النموذج")}</button></div>
  </div>`;
}
function _vzTodayHtml() {
  const day = _vzUI.day, all = _vzAll(), today = _vzToday();
  const dayList = all.filter(v => v.date === day).sort((a, b) => (!!a.outAt - !!b.outAt) || String(b.inAt).localeCompare(String(a.inAt)));
  const inside = all.filter(v => !v.outAt), lateList = inside.filter(_vzIsLate);
  const monthList = all.filter(v => _vzYm(v.date) === _vzYm(today));
  const k = (ic, lab, val, c, sub) => `<div class="ug-kpi" style="--c:${c}"><span class="ug-kpi-ic">${ic}</span><div class="ug-kpi-v">${val}</div><div class="ug-kpi-l">${lab}</div>${sub ? `<div class="ug-kpi-s">${sub}</div>` : ""}</div>`;
  let h = `<div class="vz-hero"><button type="button" class="vz-new" onclick="openVisitorForm()">＋ ${t3("Yeni Kayıt", "New Record", "تسجيل جديد")}</button>
    <div class="vz-day"><button type="button" onclick="vzShiftDay(-1)" aria-label="−">‹</button><input type="date" class="ug-in" value="${day}" onchange="vzSetDay(this.value)"><button type="button" onclick="vzShiftDay(1)" aria-label="+">›</button>${day !== today ? `<button type="button" style="width:auto; padding:0 12px;" onclick="vzSetDay('${today}')">${t3("Bugün", "Today", "النهارده")}</button>` : ""}</div></div>`;
  h += `<div class="vz-kpis">${k("🟢", t3("Şu an içeride", "Inside now", "جوّه دلوقتي"), inside.length, "#16A34A", lateList.length ? "⚠️ " + lateList.length + " " + t3("çıkışı yazılmamış", "without exit", "من غير خروج") : "")}${k("🛂", t3("Bugün giriş", "Entries today", "دخول النهارده"), all.filter(v => v.date === today).length, "#1A3660")}${k("🚪", t3("Çıkış yapan", "Left today", "خرجوا النهارده"), all.filter(v => v.date === today && v.outAt).length, "#64748B")}${k("📅", t3("Bu ay toplam", "This month", "الشهر ده"), monthList.length, "#7C3AED")}</div>`;
  if (lateList.length) h += `<div class="vz-note">⚠️ ${t3("Önceki günlerden çıkışı yazılmayan ziyaretçiler — kontrol edip çıkış saatini girin:", "Visitors from earlier days with no exit logged — please check and enter the exit time:", "زوار من أيام سابقة من غير تسجيل خروج — راجع وسجّل وقت الخروج:")}<br>${lateList.map(v => `<span class="vz-late-item" onclick="openVisitorForm('${v.id}')">${escHtml(v.name)} · ${_vzDateLbl(v.date)}</span>`).join("")}</div>`;
  h += dayList.length ? `<div class="vz-list">${dayList.map(_vzCardHtml).join("")}</div>` : `<div class="ug-empty big">${day === today ? t3("Bugün henüz ziyaretçi kaydı yok. Gelen ziyaretçi için \"Yeni Ziyaretçi\" düğmesine basın.", "No visitors logged today yet. Press \"New Visitor\" when someone arrives.", "لسه مفيش زوار النهارده. اضغط «زائر جديد» لما حد ييجي.") : t3("Bu günde kayıt yok.", "No records on this day.", "مفيش سجلات في اليوم ده.")}</div>`;
  return h;
}
function vzSetDay(d) { if (!d) return; _vzUI.day = d; _vzWatch(_vzYm(d)); _vzRender(true); }
function vzShiftDay(n) { const d = new Date(_vzUI.day + "T00:00:00"); d.setDate(d.getDate() + n); vzSetDay(_localISODate(d)); }

// ── Kayıtlar ──
function _vzMonthsList() {
  const out = [], n = new Date(); n.setDate(1);
  for (let i = 0; i < 18; i++) { const d = new Date(n.getFullYear(), n.getMonth() - i, 1); out.push(d.getFullYear() + "_" + String(d.getMonth() + 1).padStart(2, "0")); }
  return out;
}
function _vzYmLabel(ym) { const [ y, m ] = ym.split("_").map(Number); return new Date(y, m - 1, 1).toLocaleDateString(_vzLoc(), { month: "long", year: "numeric" }); }
function _vzRecList() {
  const q = _vzUI.q.toLowerCase();
  return (_vzByMonth[_vzUI.ym] || []).filter(v => (!_vzUI.st || (_vzUI.st === "in" ? !v.outAt : !!v.outAt)) && (!q || [ v.name, v.company, v.plate, v.host, v.idNo, v.phone ].some(x => String(x || "").toLowerCase().includes(q)))).sort((a, b) => String(b.inAt).localeCompare(String(a.inAt)));
}
function _vzRecHtml() {
  const list = _vzRecList();
  let h = `<div class="ug-bar-tools"><select class="ug-in" onchange="_vzUI.ym=this.value; _vzWatch(this.value); _vzRender(true)">${_vzMonthsList().map(m => `<option value="${m}" ${m === _vzUI.ym ? "selected" : ""}>${escHtml(_vzYmLabel(m))}</option>`).join("")}</select>
    <input type="search" class="ug-in" placeholder="${t3("Ara: ad, firma, plaka, ziyaret edilen…", "Search: name, company, plate, host…", "بحث: اسم، شركة، لوحة، مضيف…")}" value="${escHtml(_vzUI.q)}" oninput="_vzUI.q=this.value; clearTimeout(window._vzQT); window._vzQT=setTimeout(()=>_vzRender(true),250)">
    <select class="ug-in" onchange="_vzUI.st=this.value; _vzRender(true)"><option value="">${t3("Tümü", "All", "الكل")}</option><option value="in" ${_vzUI.st === "in" ? "selected" : ""}>${t3("İçeride", "Inside", "جوّه")}</option><option value="out" ${_vzUI.st === "out" ? "selected" : ""}>${t3("Çıkış yapan", "Left", "خرج")}</option></select>
    <span class="ug-spacer"></span><button type="button" class="ug-btn" onclick="vzDownloadXlsx()">📊 Excel</button><button type="button" class="ug-btn pri" onclick="vzDownloadPDF()">📄 PDF</button></div>`;
  h += `<div class="ug-muted" style="margin-bottom:8px;">${list.length} ${t3("kayıt", "records", "سجل")}</div>`;
  if (!list.length) return h + `<div class="ug-empty big">${t3("Bu ay için kayıt yok.", "No records for this month.", "مفيش سجلات للشهر ده.")}</div>`;
  if (window.innerWidth <= 640) return h + `<div class="vz-list">${list.map(v => _vzCardHtml(v, true)).join("")}</div>`;
  h += `<div class="vz-tbl-wrap"><table class="vz-tbl"><thead><tr>${[ t3("Tarih", "Date", "التاريخ"), t3("Ad Soyad ve Firma", "Name and Company", "الاسم والشركة"), t3("Araç", "Vehicle", "المركبة"), t3("Ziyaret edilen", "Host", "المضيف"), t3("Amaç", "Purpose", "الغرض"), t3("Giriş", "In", "دخول"), t3("Çıkış", "Out", "خروج"), t3("İmza", "Sign", "توقيع") ].map(x => `<th>${x}</th>`).join("")}</tr></thead><tbody>`;
  list.forEach(v => { h += `<tr class="vz-tr" onclick="openVisitorForm('${v.id}')"><td class="nw">${_vzDateLbl(v.date)}</td><td><b>${escHtml(v.name)}</b>${v.company ? `<br><span class="ug-muted">${escHtml(v.company)}</span>` : ""}</td><td class="nw">${escHtml(v.plate || "")}</td><td>${escHtml(v.host || "")}</td><td>${escHtml(_vzL(_vzPurpose(v.purpose)))}</td><td class="nw">${_vzHM(v.inAt)}</td><td class="nw">${v.outAt ? _vzHM(v.outAt) : `<span class="vz-badge ${_vzIsLate(v) ? "late" : "in"}">${_vzIsLate(v) ? "⚠️" : "🟢"}</span>`}</td><td>${v.sig ? `<img class="vz-sigimg" alt="" src="${_vzSigPng(v.sig, 1)}">` : "—"}</td></tr>`; });
  return h + `</tbody></table></div>`;
}

// ── Form (yeni / düzenle) ──
function _vzDlg(id, html) {
  document.querySelectorAll("#vz-dlg-" + id).forEach(o => o.remove());
  const o = document.createElement("div"); o.className = "ug-dlg-ov"; o.id = "vz-dlg-" + id; o.setAttribute("data-vz-dlg", "1"); o.setAttribute("data-ug-dlg", "1");
  o.innerHTML = `<div class="ug-dlg wide" role="dialog" aria-modal="true">${html}</div>`;
  document.body.appendChild(o);
  return o;
}
function _vzDlgClose() { document.querySelectorAll("[data-vz-dlg]").forEach(o => o.remove()); _vzRefreshIfOpen(); }
const _vzV = id => { const e = document.getElementById(id); return e ? String(e.value || "").trim() : ""; };
function openVisitorForm(id) {
  if (!_vzCan()) return;
  const isNew = !id, v = isNew ? { date: _vzToday(), inAt: new Date().toISOString(), purpose: "meet" } : _vzFind(id);
  if (!v) return;
  _vzSigStrokes = _vzDec(v.sig); _vzSigKeep = v.sig || "";
  const d = new Date(v.inAt), hm = String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
  const ox = v.outAt ? (() => { const e = new Date(v.outAt); return String(e.getHours()).padStart(2, "0") + ":" + String(e.getMinutes()).padStart(2, "0"); })() : "";
  const fld = (lab, idv, val, extra) => `<label>${lab}<input id="${idv}" class="ug-in" value="${escHtml(val || "")}" ${extra || ""}></label>`;
  const o = _vzDlg("form", `<div class="ug-dlg-h"><h3>${isNew ? "🛂 " + t3("Yeni Ziyaretçi", "New Visitor", "زائر جديد") : "🛂 " + escHtml(v.name)}</h3><button type="button" class="ug-x" onclick="_vzDlgClose()" aria-label="Close">✕</button></div>
    <div class="ug-dlg-b"><div class="ug-form">
      ${fld(t3("Ad Soyad *", "Full Name *", "الاسم *"), "vz-name", v.name, 'autocomplete="off"')}
      ${fld(t3("Firma", "Company", "الشركة"), "vz-company", v.company, 'autocomplete="off"')}
      ${fld(t3("Kimlik veya Pasaport No", "ID or Passport No", "رقم الهوية أو الجواز"), "vz-idno", v.idNo, 'autocomplete="off" inputmode="text"')}
      ${fld(t3("Telefon", "Phone", "الهاتف"), "vz-phone", v.phone, 'type="tel" autocomplete="off"')}
      ${fld(t3("Araç Plakası", "Vehicle Plate", "رقم اللوحة"), "vz-plate", v.plate, 'autocomplete="off" style="text-transform:uppercase"')}
      ${fld(t3("Yaka Kartı No", "Badge No", "رقم البطاقة"), "vz-badge", v.badge, 'autocomplete="off"')}
      <label class="full">${t3("Ziyaret Edilen Kişi veya Bölüm *", "Host or Department *", "الشخص أو القسم المضيف *")}<input id="vz-host" class="ug-in" value="${escHtml(v.host || "")}" autocomplete="off"></label>
      <div class="full"><div class="ug-lbl">${t3("Ziyaret Amacı", "Purpose of Visit", "الغرض من الزيارة")}</div><div class="ug-chips">${VZ_PURPOSES.map(p => `<label class="ug-pick"><input type="radio" name="vz-purpose" value="${p.k}" ${p.k === v.purpose ? "checked" : ""}> ${p.ic} ${escHtml(_vzL(p))}</label>`).join("")}</div></div>
      <label>${t3("Tarih", "Date", "التاريخ")}<input id="vz-date" type="date" class="ug-in" value="${v.date}"></label>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;"><label>${t3("Giriş saati", "Entry time", "وقت الدخول")}<input id="vz-in" type="time" class="ug-in" value="${hm}"></label><label>${t3("Çıkış saati", "Exit time", "وقت الخروج")}<input id="vz-out" type="time" class="ug-in" value="${ox}"></label></div>
    </div>
    <div class="ug-sec"><h4>🛡️ ${t3("Güvenlik Bilgilendirmesi", "Safety Briefing", "إحاطة السلامة")}</h4>
      <div class="vz-rules">${VZ_RULES.map(r => `<div class="vz-rule"><i>✔</i><span>${escHtml(_vzLang(r))}</span></div>`).join("")}</div>
      <label class="vz-ack"><input type="checkbox" id="vz-ack" ${v.ack ? "checked" : ""}><span>${t3("Yukarıdaki güvenlik kurallarını okudum, anladım ve kabul ediyorum.", "I have read, understood and accept the safety rules above.", "قرأت قواعد السلامة أعلاه وفهمتها وأوافق عليها.")}</span></label></div>
    <div class="ug-sec"><h4>✍️ ${t3("Ziyaretçi İmzası *", "Visitor Signature *", "توقيع الزائر *")}</h4>
      <div class="vz-sig"><canvas id="vz-pad" width="300" height="100"></canvas><div class="vz-sig-hint" id="vz-pad-hint">${t3("Parmakla veya fareyle buraya imzalayın", "Sign here with finger or mouse", "وقّع هنا بإصبعك أو الماوس")}</div><button type="button" class="ug-btn sm vz-sig-clr" onclick="_vzSigClear()">🗑️ ${t3("Temizle", "Clear", "مسح")}</button></div></div>
    ${v.by ? `<div class="ug-muted" style="margin-top:10px;">${t3("Kaydeden", "Recorded by", "سجّله")}: ${escHtml(v.byName || v.by)}${v.outBy ? " · " + t3("Çıkış", "Exit", "الخروج") + ": " + escHtml(v.outBy) : ""}</div>` : ""}</div>
    <div class="ug-dlg-f"><button type="button" class="ug-btn pri" onclick="vzSaveForm('${id || ""}')">💾 ${t3("Kaydet", "Save", "حفظ")}</button>${!isNew && !v.outAt ? `<button type="button" class="ug-btn" onclick="vzExit('${id}', true)">🚪 ${t3("Çıkış Yap", "Check out", "تسجيل خروج")}</button>` : ""}${!isNew ? `<button type="button" class="ug-btn" onclick="vzPrintForm('${id}')">📄 ${t3("Form PDF", "Form PDF", "نموذج PDF")}</button>` : ""}<span class="ug-spacer"></span>${!isNew && currentUserRole === "admin" ? `<button type="button" class="ug-btn danger" onclick="vzDelete('${id}')">🗑️ ${t3("Sil", "Delete", "حذف")}</button>` : ""}<button type="button" class="ug-btn" onclick="_vzDlgClose()">${t3("Vazgeç", "Cancel", "إلغاء")}</button></div>`);
  _vzSigInit();
}
function _vzSigInit() {
  const cv = document.getElementById("vz-pad"); if (!cv) return;
  const ctx = cv.getContext("2d"), hint = document.getElementById("vz-pad-hint");
  const redraw = () => { ctx.clearRect(0, 0, 300, 100); _vzDrawStrokes(ctx, _vzSigStrokes, 1); if (hint) hint.style.display = _vzSigStrokes.length ? "none" : "flex"; };
  window._vzSigRedraw = redraw; redraw();
  let cur = null;
  const pt = e => { const r = cv.getBoundingClientRect(); return [ Math.max(0, Math.min(299, Math.round((e.clientX - r.left) * 300 / r.width))), Math.max(0, Math.min(99, Math.round((e.clientY - r.top) * 100 / r.height))) ]; };
  cv.addEventListener("pointerdown", e => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {} cur = [ pt(e) ]; _vzSigStrokes.push(cur); _vzSigKeep = ""; redraw(); });
  cv.addEventListener("pointermove", e => { if (!cur) return; const p = pt(e), l = cur[cur.length - 1]; if (Math.abs(p[0] - l[0]) + Math.abs(p[1] - l[1]) >= 3) { cur.push(p); redraw(); } });
  const end = () => { cur = null; };
  cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end); cv.addEventListener("pointerleave", end);
}
function _vzSigClear() { _vzSigStrokes = []; _vzSigKeep = ""; if (window._vzSigRedraw) window._vzSigRedraw(); }
function _vzIso(date, hm, fallback) {
  if (!hm) return "";
  const d = new Date(date + "T" + hm + ":00"); return isNaN(d) ? fallback : d.toISOString();
}
function vzSaveForm(id) {
  const name = _vzV("vz-name"), host = _vzV("vz-host"), date = _vzV("vz-date") || _vzToday();
  if (!name || !host) { alert(t3("Ad Soyad ve Ziyaret Edilen Kişi veya Bölüm zorunludur.", "Full name and host or department are required.", "الاسم والمضيف أو القسم مطلوبين.")); return; }
  if (!document.getElementById("vz-ack").checked) { alert(t3("Ziyaretçinin güvenlik kurallarını kabul ettiğini işaretleyin.", "Please tick that the visitor accepts the safety rules.", "علّم إن الزائر وافق على قواعد السلامة.")); return; }
  const sig = _vzSigKeep || _vzEnc(_vzSigStrokes);
  if (!sig) { alert(t3("Ziyaretçi imzası gerekli.", "The visitor's signature is required.", "توقيع الزائر مطلوب.")); return; }
  const old = id ? _vzFind(id) : null;
  const inAt = _vzIso(date, _vzV("vz-in"), (old && old.inAt) || new Date().toISOString()) || new Date().toISOString();
  const outAt = _vzIso(date, _vzV("vz-out"), "");
  if (outAt && outAt < inAt) { alert(t3("Çıkış saati giriş saatinden önce olamaz.", "Exit time cannot be before entry time.", "وقت الخروج مينفعش يكون قبل الدخول.")); return; }
  const me = fbAuth && fbAuth.currentUser ? fbAuth.currentUser.email : currentUserEmail || "";
  const rec = Object.assign({}, old || { id: _vzId(), by: me, byName: currentUserName || "" }, {
    date: date, name: name, company: _vzV("vz-company"), idNo: _vzV("vz-idno"), phone: _vzV("vz-phone"), plate: _vzV("vz-plate").toUpperCase(), badge: _vzV("vz-badge"), host: host,
    purpose: (document.querySelector('input[name="vz-purpose"]:checked') || {}).value || "other", inAt: inAt, outAt: outAt, ack: true, sig: sig, lang: currentLang
  });
  if (old && outAt && !old.outAt) rec.outBy = me;
  if (old) rec.editedBy = me;
  const oldYm = old ? _vzYm(old.date) : null, ym = _vzYm(date);
  if (old && oldYm !== ym) { _vzByMonth[oldYm] = (_vzByMonth[oldYm] || []).filter(x => x.id !== old.id); _vzSave(oldYm); }
  _vzWatch(ym);
  const arr = _vzByMonth[ym] = (_vzByMonth[ym] || []).filter(x => x.id !== rec.id); arr.push(rec);
  _vzSave(ym).then(ok => { if (ok) showEmsToast("✅ " + t3("Ziyaretçi kaydedildi.", "Visitor saved.", "تم حفظ الزائر.")); });
  _vzUI.day = date; _vzDlgClose();
}
function vzExit(id, fromDlg) {
  const v = _vzFind(id); if (!v) return;
  const me = fbAuth && fbAuth.currentUser ? fbAuth.currentUser.email : currentUserEmail || "";
  v.outAt = new Date().toISOString(); v.outBy = me;
  _vzSave(_vzYm(v.date)).then(ok => { if (ok) showEmsToast("🚪 " + t3("Çıkış kaydedildi: ", "Exit logged: ", "تم تسجيل الخروج: ") + v.name); });
  if (fromDlg) _vzDlgClose(); else _vzRender(true);
}
function vzDelete(id) {
  if (currentUserRole !== "admin") return;
  const v = _vzFind(id); if (!v) return;
  if (!confirm(t3("Bu ziyaretçi kaydı silinsin mi?\n", "Delete this visitor record?\n", "تحذف سجل الزائر ده؟\n") + v.name)) return;
  const ym = _vzYm(v.date); _vzByMonth[ym] = (_vzByMonth[ym] || []).filter(x => x.id !== id);
  _vzSave(ym); _vzDlgClose();
}

// ── Çıktılar ──
async function _vzPdfSetup(fn) {
  await _ensureLibs();
  const jsPDFLib = window.jspdf && window.jspdf.jsPDF || window.jsPDF;
  if (typeof html2canvas === "undefined" || !jsPDFLib) { alert(t3("PDF bileşenleri yüklenemedi. Bağlantınızı kontrol edip tekrar deneyin.", "PDF components failed to load. Check your connection and try again.", "معرفناش نحمّل مكوّنات PDF. اتأكد من الاتصال وجرّب تاني.")); return null; }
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
const _vzFootHtml = () => `<div style="margin-top:14px; padding-top:10px; border-top:1px solid #E2E8F0; font-size:9.5px; color:#94A3B8; text-align:center;">NSCS · EMS.İD.FRM.03.01 · ${new Date().toLocaleString(_vzLoc())}</div>`;
async function vzPrintForm(id) {
  try {
    const v = _vzFind(id); if (!v) return;
    const esc = escHtml, p = _vzPurpose(v.purpose);
    const cell = (l, x) => `<td style="padding:8px 10px; border:1px solid #CBD5E1; vertical-align:top; width:25%;"><div style="font-size:10px; color:#64748B; font-weight:800;">${l}</div><div style="font-size:14px; font-weight:700; min-height:18px;">${esc(x || "")}</div></td>`;
    const pdf = await _vzPdfSetup(() => `${_pdfHeadHtml({ logo: EMS_REPORT_LOGO, size: "sm", title: t3("Ziyaretçi / Tedarikçi Güvenlik Bilgilendirme Formu", "Visitor and Supplier Safety Briefing Form", "نموذج إحاطة السلامة للزوار والموردين"), sub: "EMS.İD.FRM.03.01 · " + _vzDateLbl(v.date), icon: "🛂" })}
      <table style="width:100%; border-collapse:collapse; margin-bottom:14px;"><tr>${cell(t3("Ad Soyad", "Full Name", "الاسم"), v.name)}${cell(t3("Firma", "Company", "الشركة"), v.company)}${cell(t3("Kimlik veya Pasaport No", "ID or Passport No", "رقم الهوية أو الجواز"), v.idNo)}${cell(t3("Telefon", "Phone", "الهاتف"), v.phone)}</tr>
      <tr>${cell(t3("Araç Plakası", "Vehicle Plate", "رقم اللوحة"), v.plate)}${cell(t3("Yaka Kartı No", "Badge No", "رقم البطاقة"), v.badge)}${cell(t3("Ziyaret Edilen Kişi veya Bölüm", "Host or Department", "المضيف أو القسم"), v.host)}${cell(t3("Ziyaret Amacı", "Purpose", "الغرض"), p.ic + " " + _vzL(p))}</tr>
      <tr>${cell(t3("Giriş Saati", "Entry Time", "وقت الدخول"), _vzDateLbl(v.date) + " " + _vzHM(v.inAt))}${cell(t3("Çıkış Saati", "Exit Time", "وقت الخروج"), v.outAt ? _vzHM(v.outAt) : "")}${cell(t3("Süre", "Duration", "المدة"), v.outAt ? _vzDur(v) : "")}${cell(t3("Kaydeden", "Recorded by", "سجّله"), v.byName || v.by)}</tr></table>
      <div style="font-size:13px; font-weight:900; color:#1E293B; margin:6px 0 8px; text-transform:uppercase; letter-spacing:.04em;">🛡️ ${t3("Güvenlik Bilgilendirmesi (okudum, anladım)", "Safety Briefing (read and understood)", "إحاطة السلامة (قرأت وفهمت)")}</div>
      ${VZ_RULES.map(r => `<div style="display:flex; gap:10px; padding:7px 4px; border-bottom:1px solid #EEF2F7; font-size:12.5px; line-height:1.5;"><span style="font-weight:900; color:#16A34A;">☑</span><span>${esc(_vzLang(r))}</span></div>`).join("")}
      <div style="margin-top:18px; display:flex; gap:24px; align-items:flex-end;">
        <div style="flex:1; border:1px solid #CBD5E1; border-radius:8px; padding:8px 12px;"><div style="font-size:10px; color:#64748B; font-weight:800;">${t3("Ziyaretçi İmzası", "Visitor Signature", "توقيع الزائر")}</div>${v.sig ? `<img src="${_vzSigPng(v.sig, 2)}" style="height:80px; width:auto; display:block;" alt="">` : ""}<div style="font-size:11px; color:#475569;">${esc(v.name)} · ${_vzDateLbl(v.date)} ${_vzHM(v.inAt)}</div></div>
        <div style="flex:1; border:1px solid #CBD5E1; border-radius:8px; padding:8px 12px; min-height:112px;"><div style="font-size:10px; color:#64748B; font-weight:800;">${t3("Güvenlik ve Ağırlayan", "Security and Host", "الأمن والمضيف")}</div><div style="font-size:11px; color:#475569; margin-top:6px;">${esc(v.byName || v.by || "")}</div></div></div>
      ${_vzFootHtml()}`);
    if (pdf) { pdf.__sigDone = true; pdf.save("EMS_Ziyaretci_Formu_" + String(v.name).replace(/ı/g, "i").replace(/İ/g, "I").normalize("NFKD").replace(/[^\w]+/g, "_").replace(/^_+|_+$/g, "") + "_" + v.date + ".pdf"); }
  } catch (e) { console.error("[Ziyaretçi form PDF]", e); alert(t3("PDF oluşturulurken bir hata oluştu: ", "An error occurred while generating the PDF: ", "حصل خطأ أثناء إنشاء PDF: ") + e.message); }
}
async function vzDownloadPDF() {
  try {
    const list = _vzRecList().slice().reverse(), esc = escHtml;
    const th = "padding:6px 6px; text-align:start; font-size:10.5px; color:#fff; background:#1A3660;", td = "padding:5px 6px; font-size:10.5px; border-bottom:1px solid #E2E8F0; vertical-align:middle;";
    const kpi = _pdfKpiBandHtml([
      { label: t3("Toplam Ziyaretçi", "Total Visitors", "إجمالي الزوار"), val: list.length, sub: _vzYmLabel(_vzUI.ym) },
      { label: t3("İçeride Kalan", "Still Inside", "لسه جوّه"), val: list.filter(v => !v.outAt).length, sub: t3("Çıkış yazılmamış", "No exit logged", "من غير خروج"), color: "#DC2626" },
      { label: t3("Ortalama Süre", "Avg. Time", "متوسط المدة"), val: (() => { const d = list.filter(v => v.outAt); return d.length ? Math.round(d.reduce((s, v) => s + (new Date(v.outAt) - new Date(v.inAt)) / 60000, 0) / d.length) + t3(" dk", " min", " د") : "—"; })(), sub: t3("Çıkış yapanlar", "Completed visits", "الزيارات المكتملة") }
    ], { narrow: true });
    const pdf = await _vzPdfSetup(() => `${_pdfHeadHtml({ logo: EMS_REPORT_LOGO, size: "sm", title: _reportTitle("Ziyaretçi Kayıt Raporu", "Visitor Log Report", "تقرير سجل الزوار"), sub: "📅 " + _vzYmLabel(_vzUI.ym), icon: "🛂" })}${kpi}
      <table style="width:100%; border-collapse:collapse; margin:10px 0;"><thead><tr>${[ t3("Tarih", "Date", "التاريخ"), t3("Ad Soyad ve Firma", "Name and Company", "الاسم والشركة"), t3("Araç", "Vehicle", "المركبة"), t3("Ziyaret edilen", "Host", "المضيف"), t3("Amaç", "Purpose", "الغرض"), t3("Giriş", "In", "دخول"), t3("Çıkış", "Out", "خروج"), t3("İmza", "Sign", "توقيع") ].map(x => `<th style="${th}">${x}</th>`).join("")}</tr></thead><tbody>${list.length ? list.map(v => `<tr style="page-break-inside:avoid;"><td style="${td}">${_vzDateLbl(v.date)}</td><td style="${td}"><b>${esc(v.name)}</b><br><span style="color:#64748B;">${esc(v.company || "")}</span></td><td style="${td}">${esc(v.plate || "")}</td><td style="${td}">${esc(v.host || "")}</td><td style="${td}">${esc(_vzL(_vzPurpose(v.purpose)))}</td><td style="${td}">${_vzHM(v.inAt)}</td><td style="${td}">${v.outAt ? _vzHM(v.outAt) : "—"}</td><td style="${td}">${v.sig ? `<img src="${_vzSigPng(v.sig, 1)}" style="height:26px; width:auto; display:block;" alt="">` : ""}</td></tr>`).join("") : `<tr><td style="${td}" colspan="8">—</td></tr>`}</tbody></table>${_vzFootHtml()}`);
    if (pdf) { try { _pdfAddSignature(pdf); } catch (e) { console.warn("[imza]", e); } pdf.save("EMS_Ziyaretci_Kayit_" + _vzUI.ym + ".pdf"); }
  } catch (e) { console.error("[Ziyaretçi PDF]", e); alert(t3("PDF oluşturulurken bir hata oluştu: ", "An error occurred while generating the PDF: ", "حصل خطأ أثناء إنشاء PDF: ") + e.message); }
}
async function vzDownloadXlsx() {
  try {
    await _ensureLibs();
    if (typeof XLSX === "undefined") { alert(t3("Excel bileşeni yüklenemedi.", "Excel component failed to load.", "معرفناش نحمّل مكوّن Excel.")); return; }
    const rows = _vzRecList().slice().reverse().map(v => ({ [t3("Tarih", "Date", "التاريخ")]: v.date, [t3("Ad Soyad", "Name", "الاسم")]: v.name, [t3("Firma", "Company", "الشركة")]: v.company || "", [t3("Kimlik veya Pasaport", "ID or Passport", "الهوية أو الجواز")]: v.idNo || "", [t3("Telefon", "Phone", "الهاتف")]: v.phone || "", [t3("Araç Plakası", "Plate", "اللوحة")]: v.plate || "", [t3("Yaka Kartı", "Badge", "البطاقة")]: v.badge || "", [t3("Ziyaret Edilen", "Host", "المضيف")]: v.host || "", [t3("Amaç", "Purpose", "الغرض")]: _vzL(_vzPurpose(v.purpose)), [t3("Giriş", "In", "دخول")]: _vzHM(v.inAt), [t3("Çıkış", "Out", "خروج")]: v.outAt ? _vzHM(v.outAt) : "", [t3("Süre", "Duration", "المدة")]: v.outAt ? _vzDur(v) : "", [t3("Kurallar kabul", "Rules accepted", "قبول القواعد")]: v.ack ? "✔" : "", [t3("Kaydeden", "Recorded by", "سجّله")]: v.byName || v.by || "" }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows.length ? rows : [ {} ]), t3("Ziyaretçiler", "Visitors", "الزوار"));
    XLSX.writeFile(wb, "EMS_Ziyaretci_Kayit_" + _vzUI.ym + ".xlsx");
  } catch (e) { console.error("[Ziyaretçi Excel]", e); alert(t3("Excel oluşturulurken bir hata oluştu: ", "An error occurred while generating the Excel file: ", "حصل خطأ أثناء إنشاء Excel: ") + e.message); }
}
