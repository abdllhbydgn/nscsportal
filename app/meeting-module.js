// ═══ TOPLANTI TUTANAKLARI (28.10.2026, yeniden kurgu): EMS.YS.FRM.11.07 R01 — yatay form; 12 katılımcı (katılma durumu + imza); 6 bölüm (Konfeksiyon, Örme ve Boya, Makine, Enerji, İnşaat, Finans) her birinin kendi maddeleri: Konu, Aksiyon, Sorumlu, Termin ═══
// Veri: bulutta ayrı "meetings" belgesi (meetingRecords); asıl not dosyası parçalı depoda ("meeting"/"notes"). Yetki: yönetici veya "top_mgmt" kapsamı; silme yalnız yönetici.
// Meeting minutes (rebuilt): landscape form, 12 attendees (attendance + signature), 6 sections each with its own items (topic, action, owner, due). Data: cloud doc "meetings".
const _MT_LS = "ems_meetings_v1";
let meetingRecords = [];
let _mtReady = false, _mtWatching = false;
let _mtUI = { tab: "week", week: "", q: "" };
let _mtDraft = null;
const _MT_FORM_CODE = "EMS.YS.FRM.11.07";
// Her hafta aynı: başkan, yer ve konu formda hazır gelir; tarih her Pazartesi (bugün Pazartesi değilse en son Pazartesi) / Same every week: chair, place and subject come pre-filled; date is every Monday (the latest Monday if today is not one)
const MT_DEF = { subject: "Haftalık Değerlendirme Toplantısı", place: "Fatih Bey Odası", chair: "Fatih Salbars" };
const _mtMondayDate = () => _mtMonday(_mtToday());
const _mtDefaults = () => ({ subject: MT_DEF.subject, place: MT_DEF.place, chair: MT_DEF.chair, date: _mtMondayDate() });
const MT_SECS = [
  { k: "kon", tr: "Konfeksiyon", en: "Garment", ar: "الملابس", c: "#7C3AED" },
  { k: "orme", tr: "Örgü & Boya", en: "Knitting & Dyeing", ar: "التريكو والصباغة", c: "#0891B2" },
  { k: "mak", tr: "Makine & Enerji", en: "Machinery & Energy", ar: "الماكينات والطاقة", c: "#D97706" },
  { k: "ins", tr: "İnşaat", en: "Construction", ar: "الإنشاءات", c: "#64748B" }
];
const MT_NATT = 10; // katılımcı satırı / attendee rows
const MT_NROWS = 6; // her başlıkta boş madde satırı / blank item rows per section
const MT_OTHER = { k: "diger", tr: "Diğer başlıklar", en: "Other sections", ar: "عناوين أخرى", c: "#94A3B8" };
const _mtSecL = s => currentLang === "en" ? s.en : currentLang === "ar" ? s.ar : s.tr;
const _mtSec = k => MT_SECS.find(s => s.k === k) || MT_OTHER;
const _mtLoc = () => currentLang === "ar" ? "ar-EG" : currentLang === "en" ? "en-GB" : "tr-TR";
const _mtToday = () => _localISODate();
// Eski kayıtlarda "Kaydeden" alanına e-posta yazılmış; gösterirken ad bulunur / old records stored the e-mail, resolve the name on display
function _mtByName(r) {
  if (r.byName && r.byName.indexOf("@") < 0) return r.byName;
  const by = String(r.by || "").toLowerCase();
  const me = (fbAuth && fbAuth.currentUser && fbAuth.currentUser.email) || "";
  if (me && me.toLowerCase() === by && currentUserName) return currentUserName;
  const c = (dailyAuditEmailPool || []).find(x => String(x.email || "").toLowerCase() === by);
  return (c && c.name) || r.byName || r.by;
}
const _mtId = () => "mt" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const _mtIid = () => "it" + Math.random().toString(36).slice(2, 8);
const _mtCan = () => { try { return currentUserRole === "admin" || canEditScope("top_mgmt"); } catch (e) { return false; } };
const _mtDateLbl = d => d ? new Date(d + "T00:00:00").toLocaleDateString(_mtLoc(), { day: "2-digit", month: "2-digit", year: "numeric" }) : "—";
const _mtAddDays = (iso, n) => { const d = new Date(iso + "T00:00:00"); d.setDate(d.getDate() + n); return _localISODate(d); };
const _mtMonday = iso => { const d = new Date(iso + "T00:00:00"); const k = (d.getDay() + 6) % 7; d.setDate(d.getDate() - k); return _localISODate(d); };
const _mtV = id => { const e = document.getElementById(id); return e ? String(e.value || "").trim() : ""; };
const _mtLate = a => !a.done && a.due && a.due < _mtToday();
// Kayıt biçimini normalleştirir (eski sürümde katılımcı/konu/aksiyon listeleri vardı) / normalises a record (the first version had flat attendee/topic/action lists)
function _mtNorm(r) {
  if (!r) return r;
  const at = Array.isArray(r.attendees) ? r.attendees.filter(x => x && (x.n || x.t)).map(x => ({ n: x.n || "", t: x.t || "", st: x.st || "" })) : [];
  while (at.length < MT_NATT) at.push({ n: "", t: "", st: "" });
  r.attendees = at.slice(0, 12);
  if (!r.items || typeof r.items !== "object") {
    r.items = {};
    const old = [];
    (r.topics || []).forEach(x => { if (x && (x.t || x.d)) old.push({ id: _mtIid(), t: x.t || "", a: x.d || "", o: "", due: "", done: false }); });
    (r.actions || []).forEach(x => { if (x && x.a) old.push({ id: x.id || _mtIid(), t: "", a: x.a, o: x.o || "", due: x.due || "", done: !!x.done }); });
    if (old.length) r.items.diger = old;
  }
  // Eski bölümler: Enerji → Makine & Enerji, Finans → Diğer / old sections: Energy → Machinery & Energy, Finance → Other
  if (Array.isArray(r.items.enj)) { r.items.mak = (r.items.mak || []).concat(r.items.enj); delete r.items.enj; }
  if (Array.isArray(r.items.fin)) { if (r.items.fin.length) r.items.diger = (r.items.diger || []).concat(r.items.fin); delete r.items.fin; }
  MT_SECS.forEach(s => { if (!Array.isArray(r.items[s.k])) r.items[s.k] = []; });
  return r;
}
const _mtFind = id => { const r = meetingRecords.find(x => x && x.id === id); return r ? _mtNorm(r) : r; };
function _mtSecKeys(r) { return MT_SECS.map(s => s.k).concat(r && r.items && (r.items.diger || []).length ? [ "diger" ] : []); }
function _mtAllItems(r) { const out = []; if (!r || !r.items) return out; _mtSecKeys(r).forEach(k => (r.items[k] || []).forEach(it => { if (it && (it.t || it.a || it.o)) out.push({ k: k, it: it }); })); return out; }
const _mtIsAct = it => !!(String(it.a || "").trim() || String(it.o || "").trim()); // sorumlusu veya aksiyonu olan madde bir aksiyondur
const _mtActsOf = r => _mtAllItems(r).filter(x => _mtIsAct(x.it));
const _mtPresent = r => (r.attendees || []).filter(x => x && x.n && x.st === "K").length;
const _mtNamed = r => (r.attendees || []).filter(x => x && x.n).length;

// ── Yükleme / kaydetme ──
function _mtLoadLocal() { try { const o = JSON.parse(localStorage.getItem(_MT_LS) || "null"); if (Array.isArray(o) && !_mtReady) meetingRecords = o; } catch (e) {} }
function _mtWatch() {
  if (_mtWatching) return;
  if (!(FIREBASE_ENABLED && fbDb)) { _mtReady = true; return; }
  _mtWatching = true;
  fbDb.collection("ems_csr").doc("meetings").onSnapshot(snap => {
    meetingRecords = snap.exists && Array.isArray(snap.data().meetingRecords) ? snap.data().meetingRecords : [];
    _snapshotBaseline("meetings", meetingRecords); _mtReady = true;
    try { localStorage.setItem(_MT_LS, JSON.stringify(meetingRecords)); } catch (e) {}
    try { _mtRefreshIfOpen(); } catch (e) {}
  }, err => { _mtWatching = false; console.error("Firestore okuma hatası (meetings):", err); });
}
function _mtSave() {
  try { localStorage.setItem(_MT_LS, JSON.stringify(meetingRecords)); } catch (e) {}
  if (!(FIREBASE_ENABLED && fbDb)) return Promise.resolve(true);
  if (!_mtReady) { showEmsToast(t3("⏳ Veriler buluttan yükleniyor; birkaç saniye sonra tekrar deneyin.", "⏳ Data is loading from the cloud; try again in a few seconds.", "⏳ البيانات بتتحمل من السحابة؛ جرّب كمان ثواني.")); return Promise.resolve(false); }
  if (!_canSaveNow()) return Promise.resolve(false);
  return _transactionalMergeSave("meetings", cloud => ({ meetingRecords: _mergeArrayById(cloud.meetingRecords, meetingRecords, _cloudBaselines.meetings), ..._saveMeta() }));
}

// ── Açma / kapama ──
function openMeetings(tab) {
  if (!currentUserIsNamedAccount) {
    try { showEmsToast(t3("🔒 Toplantı Tutanakları için giriş yapmanız gerekiyor.", "🔒 You need to sign in to open Meeting Minutes.", "🔒 لازم تسجل دخول عشان تفتح محاضر الاجتماعات.")); showAdminLogin(); } catch (e) {}
    return;
  }
  if (tab) _mtUI.tab = tab;
  if (!_mtUI.week) _mtUI.week = _mtMonday(_mtToday());
  _mtLoadLocal(); _mtWatch();
  saveLastView("meetings", { tab: _mtUI.tab });
  document.getElementById("meeting-modal").classList.add("open");
  _mtRender();
}
function closeMeetings() {
  const m = document.getElementById("meeting-modal");
  if (m) m.classList.remove("open");
  document.querySelectorAll("[data-mt-dlg]").forEach(o => o.remove());
}
const _mtIsOpen = () => { const m = document.getElementById("meeting-modal"); return !!(m && m.classList.contains("open")); };
function _mtRefreshIfOpen() { if (_mtIsOpen() && !document.querySelector("[data-mt-dlg]")) _mtRender(true); }
function mtTab(t) { _mtUI.tab = t; saveLastView("meetings", { tab: t }); _mtRender(); const b = document.getElementById("meeting-body"); if (b) b.scrollTop = 0; }
function _mtDlg(id, html) {
  document.querySelectorAll("#mt-dlg-" + id).forEach(o => o.remove());
  const o = document.createElement("div"); o.className = "ug-dlg-ov"; o.id = "mt-dlg-" + id; o.setAttribute("data-mt-dlg", "1"); o.setAttribute("data-ug-dlg", "1");
  o.innerHTML = `<div class="ug-dlg wide" role="dialog" aria-modal="true">${html}</div>`;
  document.body.appendChild(o);
  return o;
}
function _mtDlgClose() { document.querySelectorAll("[data-mt-dlg]").forEach(o => o.remove()); _mtRefreshIfOpen(); }

// ── Ana ekran ──
function _mtRender(keepScroll) {
  const inner = document.getElementById("meeting-inner"), body = document.getElementById("meeting-body");
  if (!inner) return;
  const sc = keepScroll && body ? body.scrollTop : 0;
  const ttl = document.getElementById("meeting-title");
  if (ttl) ttl.textContent = t3("HAFTALIK TOPLANTI RAPORLARI", "WEEKLY MEETING REPORTS", "تقارير الاجتماعات الأسبوعية");
  if (!_mtCan()) {
    inner.innerHTML = `<div class="ug-empty big">🔒 ${t3("Toplantı Tutanakları yalnız yönetici ve Haftalık Toplantı Raporları yetkisi olan kişilere açıktır.", "Meeting Minutes is open only to the admin and people with Weekly Meeting Reports access.", "محاضر الاجتماعات مفتوحة للمدير وأصحاب صلاحية تقارير الاجتماعات الأسبوعية بس.")}</div>`;
    return;
  }
  const tabs = [ [ "week", "📊", t3("Haftalık Rapor", "Weekly Report", "التقرير الأسبوعي") ], [ "list", "📝", t3("Tutanaklar", "Minutes", "المحاضر") ] ];
  let h = `<div class="ug-tabs" role="tablist">${tabs.map(x => `<button type="button" role="tab" class="${_mtUI.tab === x[0] ? "on" : ""}" onclick="mtTab('${x[0]}')">${x[1]} ${x[2]}</button>`).join("")}</div>`;
  h += _mtUI.tab === "week" ? _mtWeekHtml() : _mtListHtml();
  inner.innerHTML = h;
  if (body) body.scrollTop = sc;
}
function _mtCardHtml(r) {
  _mtNorm(r);
  const d = r.date ? new Date(r.date + "T00:00:00") : null;
  const acts = _mtActsOf(r), open = acts.filter(x => !x.it.done).length, late = acts.filter(x => _mtLate(x.it)).length;
  const topics = _mtAllItems(r).filter(x => x.it.t).length;
  return `<div class="mt-card" onclick="openMeetingForm('${r.id}')"><div class="mt-date"><b>${d ? String(d.getDate()).padStart(2, "0") : "—"}</b><small>${d ? d.toLocaleDateString(_mtLoc(), { month: "short", year: "2-digit" }) : ""}</small></div>
    <div class="mt-main"><h4>${escHtml(r.subject || t3("Konusuz toplantı", "Untitled meeting", "اجتماع من غير عنوان"))}</h4>
    <small>${r.time ? "🕒 " + escHtml(r.time) + " · " : ""}${r.place ? "📍 " + escHtml(r.place) + " · " : ""}${r.chair ? "👤 " + escHtml(r.chair) : ""}</small>
    <div class="mt-badges"><span class="mt-b">👥 ${_mtPresent(r)}/${_mtNamed(r)}</span><span class="mt-b">📋 ${topics} ${t3("konu", "topics", "مواضيع")}</span><span class="mt-b ${late ? "red" : open ? "" : "grn"}">📌 ${open} ${t3("açık aksiyon", "open actions", "إجراءات مفتوحة")}${late ? " · ⚠️ " + late : ""}</span>${r.mailedAt ? `<span class="mt-b grn">✉️ ${t3("Bildirildi", "Notified", "اتبلّغ")}</span>` : ""}${r.hasNotes ? `<span class="mt-b">📎 ${escHtml(r.notesName || t3("Not dosyası", "Notes file", "ملف الملاحظات"))}</span>` : ""}</div></div></div>`;
}
function _mtListHtml() {
  const q = _procNorm(_mtUI.q || "").trim().split(/\s+/).filter(Boolean);
  const list = meetingRecords.filter(r => r && r.id).map(_mtNorm).slice().sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")) || String(b.createdAt || "").localeCompare(String(a.createdAt || ""))).filter(r => {
    if (!q.length) return true;
    const hay = _procNorm([ r.subject, r.place, r.chair, r.taker, r.attendees.map(x => x.n + " " + x.t).join(" "), _mtAllItems(r).map(x => _mtSecL(_mtSec(x.k)) + " " + x.it.t + " " + x.it.a + " " + x.it.o).join(" ") ].join(" "));
    return q.every(w => hay.indexOf(w) !== -1);
  });
  let h = `<div class="mt-hero"><button type="button" class="mt-new" onclick="openMeetingImport()">＋ ${t3("Yeni Tutanak", "New Minutes", "محضر جديد")}</button>${currentUserRole === "admin" && meetingRecords.length ? `<button type="button" class="ug-btn danger" onclick="mtDeleteAll()">🗑️ ${t3("Tüm toplantıları sil", "Delete all meetings", "مسح كل الاجتماعات")} (${meetingRecords.length})</button>` : ""}<input class="ug-in mt-search" type="search" id="mt-q" placeholder="${escHtml(t3("Tutanaklarda ara…", "Search minutes…", "دوّر في المحاضر…"))}" value="${escHtml(_mtUI.q || "")}" oninput="_mtUI.q=this.value; mtListFilter()"></div>`;
  h += `<div class="mt-hint">ℹ️ ${t3("Toplantı notlarınızı (Word, PDF veya metin) yükleyin veya yapıştırın; site notları " + _MT_FORM_CODE + " Toplantı Tutanağı Formu'na (yatay, 10 katılımcı, 4 başlık) kendisi yazar. Siz kontrol edip kaydedersiniz. Her haftanın özeti \"Haftalık Rapor\" sekmesinde hazırlanır.", "Upload or paste your meeting notes (Word, PDF or text); the site writes them into the " + _MT_FORM_CODE + " Meeting Minutes Form (landscape, 10 attendees, 4 sections). You review and save. Each week's summary is prepared in the \"Weekly Report\" tab.", "ارفع ملاحظات الاجتماع (Word أو PDF أو نص) أو الصقها؛ والموقع بيكتبها في نموذج محضر الاجتماع " + _MT_FORM_CODE + " (أفقي، 10 حاضرين، 4 أقسام). إنت بتراجع وبتحفظ. ملخص كل أسبوع بيتجهز في تبويب \"التقرير الأسبوعي\".")}</div>`;
  h += `<div id="mt-list">${list.length ? list.map(_mtCardHtml).join("") : `<div class="ug-empty big">${t3("Henüz tutanak yok. \"Yeni Tutanak\" ile ilk toplantı notlarınızı ekleyin.", "No minutes yet. Add your first meeting notes with \"New Minutes\".", "لسه مفيش محاضر. ضيف أول ملاحظات اجتماع من \"محضر جديد\".")}</div>`}</div>`;
  return h;
}
function mtListFilter() {
  const box = document.getElementById("mt-list"); if (!box) return;
  const keep = document.activeElement && document.activeElement.id === "mt-q";
  const tmp = document.createElement("div"); tmp.innerHTML = _mtListHtml();
  const nl = tmp.querySelector("#mt-list"); if (nl) box.innerHTML = nl.innerHTML;
  if (keep) { const i = document.getElementById("mt-q"); if (i) { i.focus(); } }
}

// ── Not metnini okuma (Word, PDF, metin) ──
function _mtZip() {
  if (typeof JSZip !== "undefined") return Promise.resolve(true);
  return new Promise((res, rej) => { const sc = document.createElement("script"); sc.src = "lib/jszip.min.js"; sc.async = true; sc.onload = () => res(true); sc.onerror = () => rej(new Error(t3("Word bileşeni yüklenemedi. Bağlantınızı kontrol edin.", "The Word component failed to load. Check your connection.", "معرفناش نحمّل مكوّن Word. اتأكد من الاتصال."))); document.head.appendChild(sc); });
}
async function _mtDocxText(file) {
  await _mtZip();
  const zip = await JSZip.loadAsync(await file.arrayBuffer());
  const f = zip.file("word/document.xml"); if (!f) return "";
  const doc = new DOMParser().parseFromString(await f.async("string"), "application/xml");
  const W = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
  const kids = (n, name) => Array.from(n.childNodes).filter(c => c.nodeType === 1 && c.localName === name);
  const ptext = p => Array.from(p.getElementsByTagNameNS(W, "t")).map(t => t.textContent).join("");
  const out = [];
  const emitTable = tbl => {
    kids(tbl, "tr").forEach(tr => {
      const tcs = kids(tr, "tc");
      if (tcs.some(tc => kids(tc, "tbl").length)) {
        tcs.forEach(tc => Array.from(tc.childNodes).forEach(ch => { if (ch.nodeType !== 1) return; if (ch.localName === "p") { const t = ptext(ch).trim(); if (t) out.push(t); } else if (ch.localName === "tbl") emitTable(ch); }));
      } else {
        const cells = tcs.map(tc => kids(tc, "p").map(ptext).filter(s => s.trim()).join(" / ").trim());
        if (cells.some(Boolean)) out.push(cells.join(" | "));
      }
    });
  };
  const walk = node => Array.from(node.childNodes).forEach(ch => {
    if (ch.nodeType !== 1) return;
    if (ch.localName === "p") { const t = ptext(ch).trim(); if (t) out.push(t); }
    else if (ch.localName === "tbl") emitTable(ch);
    else walk(ch);
  });
  const body = doc.getElementsByTagNameNS(W, "body")[0]; if (body) walk(body);
  return out.join("\n");
}
async function _mtPdfText(file) {
  await _ensureLibs();
  if (typeof pdfjsLib === "undefined") throw new Error("pdf.js");
  const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
  const lines = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    const tc = await (await pdf.getPage(i)).getTextContent();
    const rows = {};
    tc.items.forEach(it => { const y = Math.round(it.transform[5] / 3); (rows[y] = rows[y] || []).push(it); });
    Object.keys(rows).map(Number).sort((a, b) => b - a).forEach(y => lines.push(rows[y].sort((a, b) => a.transform[4] - b.transform[4]).map(it => it.str).join(" ").replace(/\s+/g, " ").trim()));
  }
  return lines.filter(Boolean).join("\n");
}
async function _mtFileText(file) {
  const ext = String(file.name || "").split(".").pop().toLowerCase();
  if (ext === "docx") return _mtDocxText(file);
  if (ext === "pdf") return _mtPdfText(file);
  if ([ "txt", "md", "csv", "text" ].includes(ext) || /^text\//.test(file.type || "")) return await file.text();
  throw new Error(t3("Bu dosya türü okunamıyor. Word (.docx), PDF veya metin (.txt) yükleyin.", "This file type cannot be read. Upload Word (.docx), PDF or text (.txt).", "نوع الملف ده مش مقروء. ارفع Word (.docx) أو PDF أو نص (.txt)."));
}

// ── Notlardan forma otomatik aktarma ──
const _MT_MONTHS = { ocak: 1, subat: 2, mart: 3, nisan: 4, mayis: 5, haziran: 6, temmuz: 7, agustos: 8, eylul: 9, ekim: 10, kasim: 11, aralik: 12, january: 1, february: 2, march: 3, april: 4, may: 5, june: 6, july: 7, august: 8, september: 9, october: 10, november: 11, december: 12, jan: 1, feb: 2, mar: 3, apr: 4, jun: 6, jul: 7, aug: 8, sep: 9, sept: 9, oct: 10, nov: 11, dec: 12 };
function _mtDate(s) {
  s = String(s || ""); let m;
  const iso = (y, mo, d) => { y = +y; mo = +mo; d = +d; if (y < 100) y += 2000; if (!(y > 1999 && mo >= 1 && mo <= 12 && d >= 1 && d <= 31)) return ""; return y + "-" + String(mo).padStart(2, "0") + "-" + String(d).padStart(2, "0"); };
  if ((m = s.match(/(\d{4})[-.\/](\d{1,2})[-.\/](\d{1,2})/))) return iso(m[1], m[2], m[3]);
  if ((m = s.match(/(\d{1,2})[-.\/](\d{1,2})[-.\/](\d{4}|\d{2})\b/))) return iso(m[3], m[2], m[1]);
  const flat = s.toLocaleLowerCase("tr").replace(/ı/g, "i").replace(/ş/g, "s").replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ö/g, "o").replace(/ç/g, "c");
  if ((m = flat.match(/(\d{1,2})\s+([a-z]{3,9})\.?\s+(\d{4})/)) && _MT_MONTHS[m[2]]) return iso(m[3], _MT_MONTHS[m[2]], m[1]);
  return "";
}
const _MT_K = {
  subject: /^(?:toplantı\s+konusu|toplantı\s+adı|konu|başlık|subject|meeting\s+(?:title|subject)|topic|الموضوع)$/i,
  date: /^(?:toplantı\s+tarihi|tarih(?:\s*(?:&|ve|and)\s*saat)?|date|meeting\s+date|التاريخ)$/i,
  time: /^(?:saat|başlangıç\s+saati|time|الوقت)$/i,
  place: /^(?:toplantı\s+yeri|yer|mekan|lokasyon|platform|place|location|venue|المكان)$/i,
  chair: /^(?:toplantı\s+başkanı|toplantı\s+yöneticisi|başkan|chair(?:person)?|الرئيس)$/i,
  taker: /^(?:tutanağı\s+tutan|tutanak\s+yazan|tutanağı\s+hazırlayan|hazırlayan|not\s+alan|minute\s+taker|minutes\s+by|prepared\s+by|كاتب\s+المحضر)$/i
};
const _MT_SECKEY = [
  [ "kon", /^(?:konfeksiyon|garment|الملابس)$/i ],
  [ "orme", /^(?:(?:örgü|örme)\s*(?:ve|&|and)?\s*boya|boya\s*(?:ve|&|and)?\s*(?:örgü|örme)|örgü|örme|boya|knitting(?:\s*(?:and|&)\s*dyeing)?|dyeing|التريكو والصباغة)$/i ],
  [ "mak", /^(?:makine\s*(?:ve|&|and)?\s*enerji|makine(?:ler)?|enerji|machinery(?:\s*(?:and|&)\s*energy)?|machines?|energy|الماكينات|الطاقة)$/i ],
  [ "ins", /^(?:inşaat|insaat|construction|الإنشاءات)$/i ],
  [ "diger", /^(?:finans|finance|المالية)$/i ]
];
const _MT_ATT = /^(?:katılımcılar|katılanlar|katılım|attendees|participants|present|الحاضرون)$/i;
const _MT_ABS = /^(?:katılmayanlar|katılamayanlar|absent|الغائبون)$/i;
const _MT_EXC = /^(?:mazeretli(?:ler)?|izinliler|excused)$/i;
const _MT_TOP = /^(?:gündem|toplantı\s+gündemi|görüşülen\s+konular(?:\s+ve\s+kararlar)?|görüşmeler|konular|discussion|agenda|topics|المناقشات)$/i;
const _MT_ACT = /^(?:aksiyonlar|aksiyon|görevler|görev|yapılacaklar|eylemler|action\s+items|actions?|الإجراءات)$/i;
const _mtKey = s => String(s || "").split(/\s{2,}|\s[\/·]\s|\s·|·/)[0].trim().toLocaleLowerCase("tr");
const _mtClean = s => String(s || "").replace(/^[\s\-–—*•·●▪►>]+/, "").replace(/^\(?\d{1,2}[.)]\s+/, "").trim();
function _mtHead(line) {
  const m = line.match(/^\s*(?:[-*•·\d.)\s]*)([^:：|]{2,45}?)\s*[:：]\s*(.*)$/);
  if (m) return { key: _mtKey(m[1]), val: m[2].trim() };
  return { key: _mtKey(line.replace(/^[\s\-*•·\d.)]+/, "")), val: "" };
}
const _mtSecOf = key => { const x = _MT_SECKEY.find(p => p[1].test(key)); return x ? x[0] : ""; };
function _mtSplitNames(s) { return String(s || "").split(/\s*(?:[;,،]|\s+ve\s+|\s+and\s+|\s+و\s+)\s*/i).map(x => x.trim()).filter(Boolean); }
function _mtPerson(s, st) {
  s = _mtClean(s); let status = st || "";
  const sm = s.match(/\(\s*(katıldı|katilmadi|katılmadı|mazeretli|present|absent|excused)\s*\)\s*$/i);
  if (sm) { const w = sm[1].toLowerCase(); status = /^(katıldı|present)$/.test(w) ? "K" : /^mazeretli|excused/.test(w) ? "M" : "Y"; s = s.replace(sm[0], "").trim(); }
  const m = s.match(/^(.*?)\s*(?:\(([^)]+)\)|\s[-–—·]\s(.+)|\s\|\s(.+))\s*$/);
  const o = m ? { n: m[1].trim(), t: (m[2] || m[3] || m[4] || "").trim() } : { n: s, t: "" };
  o.st = status || "K";
  return o;
}
function _mtItem(s) {
  s = _mtClean(s);
  let owner = "", due = "";
  const mo = s.match(/(?:sorumlu(?:\s*kişi)?|owner|responsible|assigned\s+to|المسؤول)\s*[:：=]\s*([^;|—–,\n]+?)(?=\s*(?:[;|—–,]|termin|son\s+tarih|due|deadline|$))/i);
  if (mo) { owner = mo[1].trim(); s = s.replace(mo[0], " "); }
  const md = s.match(/(?:termin|son\s+tarih|teslim|due(?:\s+date)?|deadline|الموعد)\s*[:：=]\s*([^;|—–\n]+)/i);
  if (md) { due = _mtDate(md[1]); s = s.replace(md[0], " "); }
  s = s.replace(/\s*[;|—–]\s*(?=[;|—–]|$)/g, " ").replace(/[\s;|—–,]+$/g, "").replace(/\s{2,}/g, " ").trim();
  let t = "", a = "";
  const ma = s.match(/^(.*?)\s*(?:[;|—–]|\s-\s)?\s*(?:aksiyon|görev|action|الإجراء)\s*[:：]\s*(.+)$/i);
  if (ma) { t = ma[1].replace(/[\s;|—–,\-]+$/g, "").trim(); a = ma[2].trim(); }
  else {
    const sp = s.match(/^(.*?)\s*(?:→|=>|->)\s*(.+)$/);
    if (sp) { t = sp[1].trim(); a = sp[2].trim(); }
    else if (owner || due) a = s;
    else t = s;
  }
  return { id: _mtIid(), t: t, a: a, o: owner, due: due, done: false };
}
// Resmî formun kendi etiketleri (boş form yüklenirse madde sayılmasın) / The official form's own labels (so an empty form is not read as items)
const _MT_LABEL = /^(?:no|konu|subject|tarih|date|saat|time|yer|place|başkan|chairperson|tutanağı tutan|minute taker|ad soyad|name|bölüm|görev|dept\.?|title|katıldı|present|mazeretli|excused|katılmadı|absent|imza|signature|görüşülen konu ve alınan karar|topic discussed and decision taken|aksiyon|action|sorumlu|owner|termin|due date|due|hazırlayan(?: \(tutanağı tutan\))?|prepared by|onaylayan|approved by|ad soyad|ad soyad \/ imza \/ tarih|name \/ signature \/ date)$/;
function _mtLabelRow(line) {
  const cells = String(line || "").split("|").map(c => c.trim()).filter(Boolean);
  if (!cells.length) return false;
  return cells.every(c => /^[☐☒☑✔✓\d]{1,2}$/.test(c) || c.split(/\s\/\s|\s·\s|\s{2,}/).every(p => { p = p.trim().toLocaleLowerCase("tr").replace(/[:：]$/, "").trim(); return !p || _MT_LABEL.test(p); }));
}
function _mtParse(text) {
  const r = { subject: "", date: "", time: "", place: "", chair: "", taker: "", attendees: [], items: {} };
  MT_SECS.forEach(s => { r.items[s.k] = []; });
  const lines = String(text || "").replace(/\r/g, "").split("\n").map(x => x.trim()).filter(Boolean);
  let sec = "", mode = "", matched = 0, loose = [], stOf = "", cols = "", secTag = "";
  const put = (k, it) => { if (it && (it.t || it.a || it.o)) { (r.items[k] = r.items[k] || []).push(it); } };
  lines.forEach(line => {
    { const lw = line.toLocaleLowerCase("tr"); if (/(?:hazırlayan|prepared by|onaylayan|approved by)/.test(lw) && (/(?:imza|signature)/.test(lw) || /(?:onaylayan|approved by)/.test(lw))) { mode = ""; return; } }
    if (/^(?:görüşülen konular|discussion, decisions|toplantı bilgileri|meeting details)/.test(line.toLocaleLowerCase("tr"))) { mode = ""; return; }
    if (/^\d+\.\d+\s/.test(line) || /^\d+\.\s*genel bilgiler/i.test(line)) return;
    if (/^(?:\d+\.\s*)?bir sonraki toplantı/.test(line.toLocaleLowerCase("tr"))) { mode = ""; return; }
    if (_mtLabelRow(line)) return;
    if (line.indexOf("|") > -1) {
      const cells = line.split("|").map(c => c.trim());
      const lab = c => _mtKey(c);
      { const ne = cells.filter(Boolean);
        if (ne.length >= 3 && /^(?:sorumlu|owner|المسؤول)$/i.test(ne[ne.length - 2]) && /^(?:termin|due|الموعد)/i.test(ne[ne.length - 1])) {
          const nm = ne[0].replace(/\s*&\s*/g, " & ").replace(/\s+/g, " ").trim(), sk2 = _mtSecOf(_mtKey(nm));
          sec = sk2 && sk2 !== "diger" ? sk2 : "diger"; secTag = sec === "diger" ? nm : ""; cols = ne.length === 3 ? "tod" : ""; mode = "sec"; matched++; return;
        } }
      { let inl = false;
        cells.forEach(c => { const m = c.match(/^([^:：]{2,40}?)\s*[:：]\s*(.+)$/); if (!m) return; const lb = _mtKey(m[1]);
          Object.keys(_MT_K).forEach(k => { if (_MT_K[k].test(lb)) { const v = m[2].replace(/^\[|\]$/g, "").trim(); if (v && !r[k]) { r[k] = k === "date" ? _mtDate(v) : v; matched++; } inl = true; } }); });
        if (inl) { const tm = cells.find(c => /^\d{1,2}[:.]\d{2}(?:\s*[-–]\s*\d{1,2}[:.]\d{2})?$/.test(c)); if (tm && !r.time) r.time = tm; return; } }
      if (mode === "att" && cells.length >= 2 && !/^\d{1,2}$/.test(cells[0])) {
        if (/^(?:adı soyadı|ad soyad|ad[ıi] soyad[ıi]|name|الاسم)$/i.test(cells[0])) return;
        const stc = cells[2] || "", st = /katılmadı|katilmadi|absent/i.test(stc) ? "Y" : /mazeret|excused/i.test(stc) ? "M" : "K";
        _mtSplitNames(cells[0]).forEach(n => { const p = _mtPerson(n, st); p.t = cells[1] || p.t; r.attendees.push(p); }); matched++; return;
      }
      let used = false;
      for (let i = 0; i < cells.length - 1; i++) {
        const lb = lab(cells[i]);
        Object.keys(_MT_K).forEach(k => { if (_MT_K[k].test(lb) && cells[i + 1] && !Object.keys(_MT_K).some(kk => _MT_K[kk].test(lab(cells[i + 1])))) { if (!r[k]) { r[k] = k === "date" ? _mtDate(cells[i + 1]) : cells[i + 1]; matched++; } used = true; } });
      }
      if (used) return;
      const num = /^\d{1,2}$/.test(cells[0]);
      if (num && cells.length >= 2 && !cells.slice(1).some(Boolean)) return;
      if (num && mode === "att" && cells.length >= 2 && !String(cells[1] || "").trim()) return;
      if (num && cells.length >= 2) {
        const c = cells.slice(1);
        if (mode === "att" && c[0]) {
          const stc = c.slice(2, 5).map(x => /[☒☑✔✓]/.test(x));
          const p = _mtPerson(c[0], stc[0] ? "K" : stc[1] ? "M" : stc[2] ? "Y" : "");
          if (c[1] && !/^[☐☒☑✔✓]/.test(c[1])) p.t = c[1];
          if (!stc.some(Boolean) && c.slice(2, 5).some(x => /☐/.test(x))) p.st = "";
          r.attendees.push(p); matched++; return;
        }
        if (mode === "sec" && sec && cols === "tod") {
          const it = { id: _mtIid(), t: (secTag && c[0] ? "[" + secTag + "] " : "") + (c[0] || ""), a: "", o: c[1] || "", due: _mtDate(c[2]) || "", done: false };
          if (it.t || it.o) { put(sec, it); matched++; } return;
        }
        if (mode === "sec" && sec) {
          const it = { id: _mtIid(), t: c[0] || "", a: c[1] || "", o: c[2] || "", due: _mtDate(c[3]) || "", done: false };
          if (it.t || it.a || it.o) { put(sec, it); matched++; } return;
        }
      }
      const hd = lab(cells[0]);
      if (/^(no|n[oº]|م)$/i.test(hd)) return;
      if (/^(görüşülen konu|topic discussed)/i.test(String(cells[0] || ""))) return;
      if (mode === "sec" && sec && cells.length === 4 && !num) {
        const it4 = { id: _mtIid(), t: cells[0] || "", a: cells[1] || "", o: cells[2] || "", due: _mtDate(cells[3]) || "", done: false };
        if (it4.t || it4.a || it4.o) { put(sec, it4); matched++; } return;
      }
      line = cells.filter(Boolean).join(" — ");
    }
    const h = _mtHead(line);
    const kk = Object.keys(_MT_K).find(k => _MT_K[k].test(h.key));
    if (kk && h.val) { if (!r[kk]) { r[kk] = kk === "date" ? _mtDate(h.val) || "" : h.val; matched++; } mode = ""; return; }
    const sk = _mtSecOf(h.key);
    if (sk) {
      sec = sk; mode = "sec"; matched++;
      if (h.val) put(sk, _mtItem(h.val));
      return;
    }
    if (_MT_ATT.test(h.key)) { mode = "att"; stOf = ""; matched++; if (h.val) _mtSplitNames(h.val).forEach(n => r.attendees.push(_mtPerson(n))); return; }
    if (_MT_ABS.test(h.key)) { mode = "att"; stOf = "Y"; matched++; if (h.val) _mtSplitNames(h.val).forEach(n => r.attendees.push(_mtPerson(n, "Y"))); return; }
    if (_MT_EXC.test(h.key)) { mode = "att"; stOf = "M"; matched++; if (h.val) _mtSplitNames(h.val).forEach(n => r.attendees.push(_mtPerson(n, "M"))); return; }
    if (/^toplantı\s+gündemi$/.test(h.key)) { mode = ""; matched++; return; }
    if (_MT_TOP.test(h.key) || _MT_ACT.test(h.key)) { mode = "sec"; matched++; if (!sec) sec = "diger"; if (h.val) put(sec, _mtItem(h.val)); return; }
    if (mode === "att") { _mtSplitNames(_mtClean(line)).forEach(n => r.attendees.push(_mtPerson(n, stOf))); return; }
    if (mode === "sec" && sec) { put(sec, _mtItem(line)); return; }
    loose.push(line);
  });
  // Başlıksız not: tahminle doldur
  if (!r.subject && loose.length) { const f = _mtClean(loose[0]); if (f.length <= 140) { r.subject = f; loose.shift(); } }
  if (matched < 3 && !_mtAllItems(r).length) loose.forEach(l => put("diger", _mtItem(l)));
  // "Diğer" kalemleri yoksa temizle
  if (r.items.diger && !r.items.diger.length) delete r.items.diger;
  r.attendees = r.attendees.filter(x => x.n).slice(0, 12);
  r.__matched = matched;
  return r;
}

// ── İçe aktarma penceresi ──
function openMeetingImport() {
  if (!_mtCan()) return;
  _mtDlg("imp", `<div class="ug-dlg-h"><h3>📝 ${t3("Yeni Toplantı Tutanağı", "New Meeting Minutes", "محضر اجتماع جديد")}</h3><button type="button" class="ug-x" onclick="_mtDlgClose()" aria-label="Close">✕</button></div>
    <div class="ug-dlg-b mt-imp"><div class="mt-hint">1️⃣ ${t3("Toplantı notlarınızı yükleyin (Word, PDF veya metin) ya da aşağıya yapıştırın.", "Upload your meeting notes (Word, PDF or text) or paste them below.", "ارفع ملاحظات الاجتماع (Word أو PDF أو نص) أو الصقها تحت.")}<br>2️⃣ ${t3("\"Forma Aktar\"a basın; notlar tutanak formuna yazılır.", "Press \"Write to Form\"; the notes are written into the minutes form.", "اضغط \"انقل للنموذج\"؛ والملاحظات بتتكتب في نموذج المحضر.")}<br>3️⃣ ${t3("Kontrol edip kaydedin.", "Review and save.", "راجع واحفظ.")}<br><small>${t3("İpucu: notlarda bölüm adları (Konfeksiyon, Örme ve Boya, Makine, Enerji, İnşaat, Finans) başlık olursa maddeler doğru bölüme yazılır.", "Tip: when the section names (Garment, Knitting and Dyeing, Machinery, Energy, Construction, Finance) are headings in your notes, the items go to the right section.", "نصيحة: لو أسماء الأقسام (الملابس، التريكو والصباغة، الماكينات، الطاقة، الإنشاءات، المالية) عناوين في الملاحظات، البنود بتروح للقسم الصح.")}</small></div>
      <label class="full" style="display:flex; flex-direction:column; gap:4px; font-size:12px; font-weight:800; color:#475569; margin-bottom:12px;">${t3("Not dosyası", "Notes file", "ملف الملاحظات")}<input id="mt-file" type="file" class="ug-in" accept=".docx,.pdf,.txt,.md,text/plain,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"></label>
      <label class="full" style="display:flex; flex-direction:column; gap:4px; font-size:12px; font-weight:800; color:#475569;">${t3("veya notları buraya yapıştırın", "or paste the notes here", "أو الصق الملاحظات هنا")}<textarea id="mt-paste" class="ug-in" placeholder="${escHtml(t3("Konu: Haftalık Üretim Toplantısı\nTarih: 28.10.2026\nKatılımcılar: Ali Yılmaz (Boyahane), Ayşe Demir (Konfeksiyon)\nKonfeksiyon:\n- Kesim fire oranı yüksek — Aksiyon: Fire analizi yap — Sorumlu: Ayşe Demir — Termin: 05.11.2026\nEnerji:\n- Kompresör tüketimi — Aksiyon: Ölçüm yap — Sorumlu: Hamed — Termin: 07.11.2026", "Subject: Weekly Production Meeting\nDate: 28.10.2026\nAttendees: Ali Yilmaz (Dyeing), Ayse Demir (Garment)\nGarment:\n- High cutting waste — Action: Waste analysis — Owner: Ayse Demir — Due: 05.11.2026\nEnergy:\n- Compressor usage — Action: Measure — Owner: Hamed — Due: 07.11.2026", "الموضوع: اجتماع الإنتاج الأسبوعي\nالتاريخ: 28.10.2026\nالحاضرون: ...\nالملابس:\n- ... — الإجراء: ... — المسؤول: ... — الموعد: 05.11.2026"))}"></textarea></label>
      <div id="mt-imp-msg" class="ug-muted" style="margin-top:8px;"></div></div>
    <div class="ug-dlg-f"><button type="button" class="ug-btn pri" id="mt-imp-go" onclick="mtImportRun()">⚡ ${t3("Forma Aktar", "Write to Form", "انقل للنموذج")}</button><button type="button" class="ug-btn" onclick="mtImportBlank()">📄 ${t3("Boş Form Aç", "Open Blank Form", "افتح نموذج فاضي")}</button><button type="button" class="ug-btn" onclick="_mtDlgClose()" style="margin-inline-start:auto;">${t3("Vazgeç", "Cancel", "إلغاء")}</button></div>`);
}
async function mtImportRun() {
  const msg = document.getElementById("mt-imp-msg"), go = document.getElementById("mt-imp-go");
  const file = (document.getElementById("mt-file") || {}).files && document.getElementById("mt-file").files[0];
  let text = (document.getElementById("mt-paste") || {}).value || "";
  if (!file && !text.trim()) { if (msg) msg.textContent = t3("Önce bir dosya seçin veya notları yapıştırın.", "First choose a file or paste the notes.", "اختار ملف الأول أو الصق الملاحظات."); return; }
  try {
    if (go) go.disabled = true;
    if (msg) msg.textContent = t3("⏳ Notlar okunuyor…", "⏳ Reading the notes…", "⏳ بنقرأ الملاحظات…");
    if (file) { const ft = await _mtFileText(file); text = (ft || "") + (text.trim() ? "\n" + text : ""); }
    if (!text.trim()) throw new Error(t3("Dosyadan metin okunamadı (taranmış/görsel PDF olabilir). Notları yapıştırmayı deneyin.", "No text could be read from the file (it may be a scanned/image PDF). Try pasting the notes.", "معرفناش نقرأ نص من الملف (ممكن يكون PDF ممسوح/صورة). جرّب تلصق الملاحظات."));
    const r = _mtParse(text);
    const matched = r.__matched; delete r.__matched;
    if (!_mtAllItems(r).length && !r.attendees.length && !r.subject && !r.place && !r.chair && !r.taker && !r.time && !r.date) throw new Error(t3("Bu dosya boş form gibi görünüyor (içinde toplantı notu yok). Doldurulmuş toplantı notunu yükleyin.", "This file looks like an empty form (no meeting notes in it). Upload the filled-in meeting notes.", "الملف شكله نموذج فاضي (مفيش ملاحظات اجتماع فيه). ارفع ملاحظات الاجتماع المكتملة."));
    const df = _mtDefaults();
    r.subject = r.subject || df.subject; r.place = r.place || df.place; r.chair = r.chair || df.chair; r.date = r.date || df.date;
    r.raw = text.length <= 20000 ? text : text.slice(0, 20000);
    _mtDraft = { rec: _mtNorm(r), file: file || null, auto: true, weak: matched < 3 };
    _mtDlgClose();
    openMeetingForm(null, true);
  } catch (e) {
    console.error("[Toplantı notları]", e);
    if (msg) msg.textContent = "⚠️ " + (e && e.message || e);
    if (go) go.disabled = false;
  }
}
function mtImportBlank() { _mtDraft = { rec: _mtNorm(Object.assign({ attendees: [], items: {} }, _mtDefaults())), file: null, auto: false }; _mtDlgClose(); openMeetingForm(null, true); }

// ── Tutanak formu (EMS.YS.FRM.11.07 R01) ──
function _mtAttRow(i, x) {
  x = x || {}; const nm = "mt-st-" + i;
  const ck = v => x.st === v ? "checked" : "";
  return `<div class="mt-att-row"><i>${i + 1}</i><input class="ug-in mt-an" placeholder="${escHtml(t3("Ad Soyad", "Name", "الاسم"))}" value="${escHtml(x.n || "")}"><input class="ug-in mt-at" placeholder="${escHtml(t3("Bölüm veya Görev", "Department or Title", "القسم أو الوظيفة"))}" value="${escHtml(x.t || "")}"><div class="mt-st"><label><input type="radio" name="${nm}" value="K" ${ck("K")}>${t3("Katıldı", "Present", "حضر")}</label><label><input type="radio" name="${nm}" value="M" ${ck("M")}>${t3("Mazeretli", "Excused", "بعذر")}</label><label><input type="radio" name="${nm}" value="Y" ${ck("Y")}>${t3("Katılmadı", "Absent", "غايب")}</label></div></div>`;
}
function _mtItemRow(x) {
  x = x || {};
  return `<div class="mt-item" data-iid="${escHtml(x.id || _mtIid())}" data-done="${x.done ? "1" : ""}"><textarea class="ug-in mt-it" placeholder="${escHtml(t3("Görüşülen Konu ve Alınan Karar", "Topic Discussed and Decision Taken", "الموضوع المناقش والقرار"))}">${escHtml(x.t || "")}</textarea><textarea class="ug-in mt-ia" placeholder="${escHtml(t3("Aksiyon", "Action", "الإجراء"))}">${escHtml(x.a || "")}</textarea><input class="ug-in mt-io" placeholder="${escHtml(t3("Sorumlu", "Owner", "المسؤول"))}" value="${escHtml(x.o || "")}"><input class="ug-in mt-id" type="date" value="${escHtml(x.due || "")}"><button type="button" class="mt-x" onclick="this.parentNode.remove()" aria-label="Remove">✕</button></div>`;
}
function mtAddItem(k) { const box = document.getElementById("mt-items-" + k); if (box) box.insertAdjacentHTML("beforeend", _mtItemRow()); }
function _mtSecBox(s, list) {
  const rows = (list && list.length ? list : []).concat(Array.from({ length: Math.max(0, MT_NROWS - (list || []).length) }, () => ({}))).map(_mtItemRow).join("");
  return `<div class="mt-secbox" data-sec="${s.k}"><h5 style="background:${s.c}">${escHtml(s.tr)}<small>${escHtml(s.en)}</small></h5><div class="mt-secbody"><div id="mt-items-${s.k}">${rows}</div><button type="button" class="ug-btn sm" style="margin:0" onclick="mtAddItem('${s.k}')">＋ ${t3("Madde ekle", "Add item", "ضيف بند")}</button></div></div>`;
}
function openMeetingForm(id, fromDraft) {
  if (!_mtCan()) return;
  let r, isNew = !id, auto = false, weak = false;
  if (fromDraft && _mtDraft) { r = _mtNorm(_mtDraft.rec); auto = _mtDraft.auto; weak = _mtDraft.weak; isNew = true; }
  else { r = _mtFind(id); if (!r) return; _mtDraft = null; }
  const fld = (lab, idv, val, extra) => `<label>${lab}<input id="${idv}" class="ug-in" value="${escHtml(val || "")}" ${extra || ""}></label>`;
  const attRows = r.attendees.map((x, i) => _mtAttRow(i, x)).join("");
  const secs = MT_SECS.map(s => _mtSecBox(s, r.items[s.k])).join("") + ((r.items.diger || []).length ? _mtSecBox(MT_OTHER, r.items.diger) : "");
  _mtDlg("form", `<div class="ug-dlg-h"><h3>📝 ${isNew ? t3("Yeni Toplantı Tutanağı", "New Meeting Minutes", "محضر اجتماع جديد") : escHtml(r.subject || t3("Toplantı Tutanağı", "Meeting Minutes", "محضر اجتماع"))}</h3><button type="button" class="ug-x" onclick="_mtDlgClose()" aria-label="Close">✕</button></div>
    <div class="ug-dlg-b">
      <div class="mt-hint ${weak ? "warn" : ""}">${auto ? (weak ? "⚠️ " + t3("Notlarda başlık (Konu:, Konfeksiyon:, Aksiyon: gibi) az olduğu için alanlar tahminle dolduruldu. Lütfen dikkatle kontrol edin.", "The notes have few headings (like Subject:, Garment:, Action:), so the fields were filled by estimate. Please check carefully.", "الملاحظات فيها عناوين قليلة (زي الموضوع: والملابس: والإجراء:) فالحقول اتملت بالتقدير. راجع بدقة.") : "✅ " + t3("Notlar forma otomatik yazıldı. Lütfen kontrol edip gerekirse düzeltin.", "The notes were written into the form automatically. Please review and correct if needed.", "الملاحظات اتكتبت في النموذج تلقائياً. راجع وصحّح لو لازم.")) : "📄 " + _MT_FORM_CODE + " R01 " + t3("Toplantı Tutanağı Formu", "Meeting Minutes Form", "نموذج محضر الاجتماع")}</div>
      <div class="ug-sec"><h4>${t3("TOPLANTI BİLGİLERİ", "MEETING DETAILS", "بيانات الاجتماع")}</h4><div class="ug-form">
        <label class="full">${t3("Konu *", "Subject *", "الموضوع *")}<input id="mt-subject" class="ug-in" value="${escHtml(r.subject || "")}" autocomplete="off"></label>
        ${fld(t3("Tarih", "Date", "التاريخ"), "mt-date", r.date || _mtMondayDate(), 'type="date"')}
        ${fld(t3("Saat", "Time", "الوقت"), "mt-time", r.time, 'autocomplete="off" placeholder="09:00 - 10:00"')}
        ${fld(t3("Yer", "Place", "المكان"), "mt-place", r.place, 'autocomplete="off"')}
        ${fld(t3("Başkan", "Chairperson", "الرئيس"), "mt-chair", r.chair, 'autocomplete="off"')}
        ${fld(t3("Tutanağı Tutan", "Minute Taker", "كاتب المحضر"), "mt-taker", r.taker, 'autocomplete="off"')}
      </div></div>
      <div class="ug-sec"><h4>${t3("KATILIMCILAR VE KATILMA DURUMU", "ATTENDEES AND ATTENDANCE", "الحاضرون وحالة الحضور")}</h4><div id="mt-rows-att">${attRows}</div><div class="ug-muted">${t3("İmzalar basılı formda atılır.", "Signatures are added on the printed form.", "التوقيعات بتتحط على النموذج المطبوع.")}</div></div>
      <div class="ug-sec"><h4>${t3("GÖRÜŞÜLEN KONULAR VE ALINAN KARARLAR, AKSİYON, SORUMLU, TERMİN", "TOPICS DISCUSSED AND DECISIONS, ACTION, OWNER, DUE", "الأقسام: الموضوع والإجراء والمسؤول والموعد")}</h4>${secs}</div>
      ${!isNew && r.hasNotes ? `<div class="ug-muted" style="margin-top:10px;">📎 ${escHtml(r.notesName || "")} <button type="button" class="ug-btn sm" onclick="mtDownloadNotes('${r.id}')">⬇️ ${t3("İndir", "Download", "تنزيل")}</button></div>` : ""}
      ${!isNew && r.by ? `<div class="ug-muted" style="margin-top:6px;">${t3("Kaydeden", "Recorded by", "سجّله")}: ${escHtml(_mtByName(r))}</div>` : ""}
    </div>
    <div class="ug-dlg-f"><button type="button" class="ug-btn pri" onclick="mtSaveForm('${isNew ? "" : r.id}')">💾 ${t3("Kaydet", "Save", "حفظ")}</button><button type="button" class="ug-btn" onclick="mtPrintForm('${isNew ? "" : r.id}')">📄 PDF</button><button type="button" class="ug-btn" onclick="mtDownloadDocx('${isNew ? "" : r.id}')">📘 Word</button><button type="button" class="ug-btn" onclick="mtMailForm('${isNew ? "" : r.id}')">✉️ ${t3("Katılımcılara Mail", "Mail Attendees", "إيميل للحاضرين")}</button>${!isNew && currentUserRole === "admin" ? `<button type="button" class="ug-btn danger" onclick="mtDelete('${r.id}')">🗑️ ${t3("Sil", "Delete", "حذف")}</button>` : ""}<button type="button" class="ug-btn" onclick="_mtDlgClose()" style="margin-inline-start:auto;">${t3("Kapat", "Close", "إغلاق")}</button></div>`);
}
function _mtCollect() {
  const v = (row, c) => { const e = row.querySelector(c); return e ? String(e.value || "").trim() : ""; };
  const attendees = Array.from(document.querySelectorAll("#mt-rows-att .mt-att-row")).map((w, i) => { const ck = w.querySelector('input[type=radio]:checked'); return { n: v(w, ".mt-an"), t: v(w, ".mt-at"), st: ck ? ck.value : "" }; });
  const items = {};
  document.querySelectorAll(".mt-secbox").forEach(b => {
    const k = b.getAttribute("data-sec");
    items[k] = Array.from(b.querySelectorAll(".mt-item")).map(w => ({ id: w.getAttribute("data-iid") || _mtIid(), t: v(w, ".mt-it"), a: v(w, ".mt-ia"), o: v(w, ".mt-io"), due: v(w, ".mt-id"), done: w.getAttribute("data-done") === "1" })).filter(x => x.t || x.a || x.o);
  });
  return { subject: _mtV("mt-subject"), date: _mtV("mt-date"), time: _mtV("mt-time"), place: _mtV("mt-place"), chair: _mtV("mt-chair"), taker: _mtV("mt-taker"), attendees: attendees, items: items };
}
async function mtSaveForm(id) {
  if (!_mtCan()) return;
  const c = _mtCollect();
  if (!c.subject) { alert(t3("Lütfen toplantı konusunu yazın.", "Please enter the meeting subject.", "اكتب موضوع الاجتماع.")); return; }
  if (!c.date) c.date = _mtMondayDate();
  const me = (fbAuth && fbAuth.currentUser && fbAuth.currentUser.email) || "";
  let rec = id ? _mtFind(id) : null;
  if (rec) { Object.assign(rec, c, { updatedAt: new Date().toISOString() }); delete rec.topics; delete rec.actions; }
  else {
    rec = Object.assign({ id: _mtId(), createdAt: new Date().toISOString(), by: me, byName: currentUserName || me }, c);
    if (_mtDraft && _mtDraft.rec && _mtDraft.rec.raw) rec.raw = _mtDraft.rec.raw;
    const f = _mtDraft && _mtDraft.file;
    meetingRecords.push(rec);
    if (f) {
      try {
        const dataUrl = await new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = rej; fr.readAsDataURL(f); });
        if (dataUrl.length < 6e6) { await new Promise(res => _saveDocFileData("meeting", rec.id, "notes", dataUrl, res)); rec.hasNotes = true; rec.notesName = f.name; rec.notesMime = f.type || ""; }
        else showEmsToast(t3("Not dosyası büyük olduğu için saklanmadı (tutanak kaydedildi).", "The notes file was too large to store (the minutes were saved).", "ملف الملاحظات كبير فمتخزنش (المحضر اتحفظ)."), 5e3);
      } catch (e) { console.warn("[notlar]", e); }
    }
  }
  _mtDraft = null;
  const ok = await _mtSave();
  _mtUI.tab = "week"; _mtUI.week = _mtMonday(rec.date || _mtToday()); try { saveLastView("meetings", { tab: "week" }); } catch (e) {}
  _mtDlgClose();
  if (ok !== false) showEmsToast(t3("✅ Tutanak kaydedildi.", "✅ Minutes saved.", "✅ المحضر اتحفظ."), 3500, "#15803D");
  _mtRender();
  if (ok !== false && _mtNamed(rec)) _mtMailDlg(rec.id);
}
function mtDownloadNotes(id) {
  const r = _mtFind(id); if (!r) return;
  _loadDocFileData("meeting", id, "notes", d => {
    if (!d) { showEmsToast(t3("Not dosyası bulunamadı.", "Notes file not found.", "ملف الملاحظات مش موجود.")); return; }
    const a = document.createElement("a"); a.href = d; a.download = r.notesName || "notlar"; document.body.appendChild(a); a.click(); a.remove();
  });
}
function mtDelete(id) {
  if (currentUserRole !== "admin") return;
  const r = _mtFind(id); if (!r) return;
  if (!confirm(t3("Bu toplantı tutanağını tamamen silmek istediğinizden emin misiniz?", "Are you sure you want to permanently delete these meeting minutes?", "متأكد إنك عايز تمسح المحضر ده نهائي؟"))) return;
  meetingRecords = meetingRecords.filter(x => x.id !== id);
  try { _deleteDocFileData("meeting", id, "notes"); } catch (e) {}
  const finish = () => { _mtDlgClose(); _mtRender(); };
  if (FIREBASE_ENABLED && fbDb && _canSaveNow()) {
    _transactionalMergeSave("meetings", cloud => ({ meetingRecords: (Array.isArray(cloud.meetingRecords) ? cloud.meetingRecords : []).filter(x => x.id !== id), ..._saveMeta() })).then(finish, finish);
  } else { _mtSave(); finish(); }
}

function mtDeleteAll() {
  if (currentUserRole !== "admin") return;
  const n = meetingRecords.length; if (!n) return;
  if (!confirm(t3(n + " toplantı tutanağının TAMAMI kalıcı olarak silinecek ve geri alınamaz. Emin misiniz?", "ALL " + n + " meeting minutes will be permanently deleted and this cannot be undone. Are you sure?", "كل " + n + " محضر اجتماع هيتمسحوا نهائي ومينفعش يرجعوا. متأكد؟"))) return;
  if (!confirm(t3("Son onay: tüm toplantı tutanakları ve haftalık raporları silinsin mi?", "Final confirmation: delete all meeting minutes and weekly reports?", "تأكيد أخير: تمسح كل المحاضر والتقارير الأسبوعية؟"))) return;
  const ids = meetingRecords.map(x => x && x.id).filter(Boolean);
  meetingRecords = [];
  ids.forEach(id => { try { _deleteDocFileData("meeting", id, "notes"); } catch (e) {} });
  const finish = () => { showEmsToast(t3("Tüm toplantı tutanakları silindi.", "All meeting minutes deleted.", "اتمسحت كل محاضر الاجتماعات.")); _mtRender(); };
  if (FIREBASE_ENABLED && fbDb && _canSaveNow()) {
    _transactionalMergeSave("meetings", cloud => ({ meetingRecords: [], ..._saveMeta() })).then(finish, finish);
  } else { _mtSave(); finish(); }
}

// ── PDF (EMS logolu, yatay A4, 2 sayfa) ──
const _mtT2 = (tr, en) => currentLang === "en" ? en : tr; // formda Arapça yok / no Arabic on the form
async function _mtPdfPages(pages) {
  await _ensureLibs();
  const jsPDFLib = window.jspdf && window.jspdf.jsPDF || window.jsPDF;
  if (typeof html2canvas === "undefined" || !jsPDFLib) { alert(t3("PDF bileşenleri yüklenemedi. Bağlantınızı kontrol edip tekrar deneyin.", "PDF components failed to load. Check your connection and try again.", "معرفناش نحمّل مكوّنات PDF. اتأكد من الاتصال وجرّب تاني.")); return null; }
  let pdf = null;
  for (const html of pages) {
    const wrap = document.createElement("div");
    wrap.style.cssText = 'position:fixed; left:-99999px; top:0; width:1180px; background:#fff; font-family:Calibri,"Plus Jakarta Sans",Arial,sans-serif; padding:22px 26px; box-sizing:border-box;';
    wrap.innerHTML = html;
    document.body.appendChild(wrap);
    try {
      await waitForImagesReady(wrap);
      const canvas = await _h2c(wrap, { scale: _pdfCanvasScale(), backgroundColor: "#ffffff", useCORS: true });
      pdf = _pdfAddCanvasA4(pdf, jsPDFLib, canvas, wrap, { scale: _pdfCanvasScale(), orientation: "landscape", fit: true });
    } finally { document.body.removeChild(wrap); }
  }
  return pdf ? _pdfStampPages(pdf) : null;
}
function _mtFormPages(r) {
  _mtNorm(r);
  const esc = escHtml, t2 = _mtT2;
  const th = "background:#F2F2F2; font-size:10px; font-weight:800; padding:3px 6px; border:1px solid #000; text-align:start; color:#111;";
  const td = "border:1px solid #000; font-size:11.5px; padding:3px 6px; height:27px; vertical-align:middle; overflow-wrap:anywhere;";
  const box = on => on ? "☒" : "☐";
  const head = `<div style="display:grid; grid-template-columns:190px 1fr 250px; align-items:stretch; border:1.5px solid #000; height:96px;"><div style="display:flex; align-items:center; justify-content:center;"><img src="${EMS_REPORT_LOGO}" style="height:80px; width:auto;" alt="NSCS"></div><div style="background:#D9D9D9; border-inline:1.5px solid #000; display:flex; flex-direction:column; justify-content:center; text-align:center;"><div style="font-size:18px; font-weight:900;">MEETING MINUTES FORM</div><div style="font-size:18px; font-weight:900;">TOPLANTI TUTANAĞI FORMU</div></div><div style="font-size:11px; line-height:1.55; padding:6px 12px;"><b>Belge No:</b> ${_MT_FORM_CODE}.<br><b>Onay Tarihi:</b> 28.10.2026<br><b>Revizyon No:</b> R01<br><b>Revizyon Tarihi:</b> 28.10.2026</div></div>`;
  const h = (a, b) => `<div style="margin:12px 0 4px; font-size:13px; font-weight:900;">${a} <span style="font-size:9.5px; font-weight:600; color:#666;">${b}</span></div>`;
  const lab = (a, b) => `<td style="${td} background:#F2F2F2; width:8%; height:36px; line-height:1.1;"><b style="font-size:11.5px;">${a}</b><br><span style="font-size:8.5px; color:#666;">${b}</span></td>`;
  const val = v => `<td style="${td} font-weight:800; font-size:13px; height:36px;">${esc(v || "")}</td>`;
  const info = `<table style="width:100%; border-collapse:collapse; table-layout:fixed;"><colgroup><col style="width:7%"><col style="width:29%"><col style="width:7%"><col style="width:14%"><col style="width:11%"><col style="width:32%"></colgroup><tr>${lab(t2("Konu", "Subject"), t2("Subject", "Konu"))}${val(r.subject)}${lab(t2("Tarih", "Date"), t2("Date", "Tarih"))}${val(_mtDateLbl(r.date))}${lab(t2("Saat", "Time"), t2("Time", "Saat"))}${val(r.time)}</tr><tr>${lab(t2("Yer", "Place"), t2("Place", "Yer"))}${val(r.place)}${lab(t2("Başkan", "Chairperson"), t2("Chairperson", "Başkan"))}${val(r.chair)}${lab(t2("Tutanağı Tutan", "Minute Taker"), t2("Minute Taker", "Tutanağı Tutan"))}${val(r.taker)}</tr></table>`;
  const attRows = r.attendees.map((x, i) => `<tr><td style="${td} text-align:center; height:30px;">${i + 1}</td><td style="${td} height:30px;">${esc(x.n || "")}</td><td style="${td} height:30px;">${esc(x.t || "")}</td><td style="${td} text-align:center; font-size:16px; height:30px; padding:0;">${box(x.st === "K")}</td><td style="${td} text-align:center; font-size:16px; height:30px; padding:0;">${box(x.st === "M")}</td><td style="${td} text-align:center; font-size:16px; height:30px; padding:0;">${box(x.st === "Y")}</td><td style="${td} height:30px;"></td></tr>`).join("");
  const att = `<table style="width:100%; border-collapse:collapse; table-layout:fixed;"><colgroup><col style="width:3%"><col style="width:24%"><col style="width:20%"><col style="width:7%"><col style="width:8%"><col style="width:8%"><col style="width:30%"></colgroup><tr><th style="${th} text-align:center;">${t2("No", "No")}</th><th style="${th}">${t2("Ad Soyad", "Name")}</th><th style="${th}">${t2("Bölüm / Görev", "Dept. / Title")}</th><th style="${th} text-align:center;">${t2("Katıldı", "Present")}</th><th style="${th} text-align:center;">${t2("Mazeretli", "Excused")}</th><th style="${th} text-align:center;">${t2("Katılmadı", "Absent")}</th><th style="${th}">${t2("İmza", "Signature")}</th></tr>${attRows}</table>`;
  const topHead = `<tr><th style="${th}">${t2("Görüşülen Konu ve Alınan Karar", "Topic Discussed and Decision Taken")}</th><th style="${th}">${t2("Aksiyon", "Action")}</th><th style="${th}">${t2("Sorumlu", "Owner")}</th><th style="${th}">${t2("Termin", "Due Date")}</th></tr>`;
  const secBlock = (k, n) => {
    const s = _mtSec(k), list = (r.items[k] || []).filter(x => x && (x.t || x.a || x.o || x.due));
    const rows = list.concat(Array.from({ length: Math.max(0, MT_NROWS - list.length) }, () => ({}))).map(x => `<tr><td style="${td}">${esc(x.t || "")}</td><td style="${td}">${esc(x.a || "")}</td><td style="${td}">${esc(x.o || "")}</td><td style="${td} white-space:nowrap;">${x.due ? _mtDateLbl(x.due) : ""}</td></tr>`).join("");
    return `<tr><td colspan="4" style="${td} background:#D9D9D9; font-weight:900; font-size:12.5px; height:26px;">${n ? n + ". " : ""}${esc(_mtSecL({ tr: s.tr.toLocaleUpperCase("tr"), en: s.en.toUpperCase(), ar: s.tr.toLocaleUpperCase("tr") }))} <span style="font-size:9.5px; font-weight:600; color:#555;">${esc(currentLang === "en" ? s.tr : s.en)}</span></td></tr>${rows}`;
  };
  const topTbl = blocks => `<table style="width:100%; border-collapse:collapse; table-layout:fixed;"><colgroup><col style="width:44%"><col style="width:27%"><col style="width:15%"><col style="width:14%"></colgroup>${topHead}${blocks}</table>`;
  const sign = `<div style="display:grid; grid-template-columns:1fr 1fr; margin-top:6px; border:1px solid #000;"><div style="background:#F2F2F2; height:110px; padding:5px 8px; border-inline-end:1px solid #000;"><b style="font-size:12px;">${t2("Hazırlayan (Tutanağı Tutan)", "Prepared by (Minute Taker)")}</b><br><span style="font-size:9px; color:#555;">${t2("Ad Soyad / İmza / Tarih", "Name / Signature / Date")}</span><div style="margin-top:10px; font-size:12px; font-weight:700;">${esc(r.taker || "")}</div></div><div style="background:#F2F2F2; height:110px; padding:5px 8px;"><b style="font-size:12px;">${t2("Onaylayan", "Approved by")}</b><br><span style="font-size:9px; color:#555;">${t2("Ad Soyad / İmza / Tarih", "Name / Signature / Date")}</span></div></div>`;
  const rest = [ "orme", "mak", "ins" ].map((k, i) => secBlock(k, i + 2)).join("") + ((r.items.diger || []).length ? secBlock("diger", "") : "");
  const p1 = head + h(t2("TOPLANTI BİLGİLERİ", "MEETING DETAILS"), "") + info + h(t2("KATILIMCILAR", "ATTENDEES"), "") + att + h(t2("GÖRÜŞÜLEN KONULAR, KARARLAR VE AKSİYONLAR", "DISCUSSION, DECISIONS AND ACTIONS"), "") + topTbl(secBlock("kon", 1));
  const p2 = head + `<div style="height:10px"></div>` + topTbl(rest) + sign + `<div style="margin-top:8px; font-size:9.5px; color:#94A3B8; display:flex; justify-content:space-between;"><span>NSCS</span><span>${_MT_FORM_CODE} · R01</span></div>`;
  return [ p1, p2 ];
}
const _mtFileName = (r, ext) => "EMS_Toplanti_Tutanagi_" + (r.date || "") + "_" + String(r.subject || "").replace(/ı/g, "i").replace(/İ/g, "I").normalize("NFKD").replace(/[^\w]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 40) + "." + ext;
function _mtCurrent(id) { const base = id ? _mtFind(id) : null; const c = _mtCollect(); return _mtNorm(Object.assign({}, base || {}, c)); }
async function mtPrintForm(id) {
  try {
    const r = _mtCurrent(id);
    if (!(r.subject || "").trim()) { alert(t3("Lütfen önce toplantı konusunu yazın.", "Please enter the meeting subject first.", "اكتب موضوع الاجتماع الأول.")); return; }
    const pdf = await _mtPdfPages(_mtFormPages(r));
    if (pdf) { pdf.__sigDone = true; pdf.save(_mtFileName(r, "pdf")); }
  } catch (e) { console.error("[Tutanak PDF]", e); alert(t3("PDF oluşturulurken bir hata oluştu: ", "An error occurred while generating the PDF: ", "حصل خطأ أثناء إنشاء PDF: ") + e.message); }
}

// ── Word: resmî EMS.YS.FRM.11.07 R01 şablonuna yazar (yatay: bilgi, 10 katılımcı, 4 başlık) ──
async function mtDownloadDocx(id) {
  try {
    const r = _mtCurrent(id);
    if (!(r.subject || "").trim()) { alert(t3("Lütfen önce toplantı konusunu yazın.", "Please enter the meeting subject first.", "اكتب موضوع الاجتماع الأول.")); return; }
    await _mtZip();
    const url = "formlar/" + encodeURIComponent("15. İç Denetim ve Yönetim Gözden Geçirme") + "/" + encodeURIComponent(_MT_FORM_CODE + ". Toplantı Tutanağı Formu.docx");
    const resp = await fetch(url, { cache: "no-store" }); if (!resp.ok) throw new Error(t3("Form şablonu bulunamadı.", "Form template not found.", "قالب النموذج مش موجود."));
    const zip = await JSZip.loadAsync(await resp.arrayBuffer());
    const doc = new DOMParser().parseFromString(await zip.file("word/document.xml").async("string"), "application/xml");
    const W = "http://schemas.openxmlformats.org/wordprocessingml/2006/main", W14 = "http://schemas.microsoft.com/office/word/2010/wordml";
    const tbls = Array.from(doc.getElementsByTagNameNS(W, "tbl")).filter(t => !t.getElementsByTagNameNS(W, "tbl").length);
    if (tbls.length < 5) throw new Error(t3("Form şablonu beklenen düzende değil.", "The form template is not in the expected layout.", "قالب النموذج مش بالشكل المتوقع."));
    const rowsOf = t => Array.from(t.childNodes).filter(n => n.localName === "tr");
    const cellsOf = tr => Array.from(tr.childNodes).filter(n => n.localName === "tc");
    const mk = (n, attrs) => { const e = doc.createElementNS(W, "w:" + n); Object.keys(attrs || {}).forEach(k => e.setAttributeNS(W, "w:" + k, attrs[k])); return e; };
    const setCell = (tc, text, sz) => {
      sz = sz || 17;
      const ps = Array.from(tc.childNodes).filter(n => n.localName === "p");
      let p = ps[0]; if (!p) { p = mk("p"); tc.appendChild(p); }
      Array.from(p.childNodes).filter(n => n.localName === "r").forEach(n => p.removeChild(n));
      String(text == null ? "" : text).split("\n").forEach((line, i) => {
        const run = mk("r"); const rp = mk("rPr"); rp.appendChild(mk("rFonts", { ascii: "Calibri", hAnsi: "Calibri", cs: "Arial" })); rp.appendChild(mk("sz", { val: String(sz) })); rp.appendChild(mk("szCs", { val: String(sz) })); run.appendChild(rp);
        if (i > 0) run.appendChild(mk("br"));
        const t = mk("t"); t.setAttributeNS("http://www.w3.org/XML/1998/namespace", "xml:space", "preserve"); t.textContent = line; run.appendChild(t); p.appendChild(run);
      });
    };
    const setBox = (tc, on) => {
      const c = tc.getElementsByTagNameNS(W14, "checked")[0]; if (c) c.setAttributeNS(W14, "w14:val", on ? "1" : "0");
      const sdt = tc.getElementsByTagNameNS(W, "sdtContent")[0]; const t = sdt && sdt.getElementsByTagNameNS(W, "t")[0]; if (t) t.textContent = on ? "☒" : "☐";
    };
    // 0: bilgi (2 satır x [etiket, değer] x 3)
    const ir = rowsOf(tbls[0]);
    [ [ r.subject, _mtDateLbl(r.date), r.time ], [ r.place, r.chair, r.taker ] ].forEach((vals, ri) => { const cs = cellsOf(ir[ri]); vals.forEach((v, k) => setCell(cs[2 * k + 1], v || "", 19)); });
    // 1: katılımcılar (başlık + 10; fazlası için satır çoğaltılır)
    let ar = rowsOf(tbls[1]);
    for (let i = ar.length - 1; i < r.attendees.length; i++) { const cl = ar[ar.length - 1].cloneNode(true); ar[ar.length - 1].parentNode.appendChild(cl); ar = rowsOf(tbls[1]); }
    ar.slice(1).forEach((tr, i) => {
      const x = r.attendees[i] || {}, cs = cellsOf(tr);
      setCell(cs[0], String(i + 1)); setCell(cs[1], x.n || ""); setCell(cs[2], x.t || "");
      [ "K", "M", "Y" ].forEach((k, j) => setBox(cs[3 + j], x.st === k));
    });
    // 2-3: konu tabloları (1. sayfa: Konfeksiyon; bölüm sonundan sonra 2. sayfa: diğer 3 başlık; başlık satırı = tek hücreli satır)
    const fillSec = (tbl, key, bannerIdx) => {
      const trs = rowsOf(tbl); let bi = -1, n = 0;
      trs.forEach((tr, i) => { if (cellsOf(tr).length === 1) { if (n === bannerIdx) bi = i; n++; } });
      if (bi < 0) return;
      const list = (r.items[key] || []).filter(x => x && (x.t || x.a || x.o || x.due));
      let end = bi + 1; while (end < trs.length && cellsOf(trs[end]).length !== 1) end++;
      let slots = end - bi - 1;
      while (slots < list.length) { const cl = trs[end - 1].cloneNode(true); trs[end - 1].parentNode.insertBefore(cl, trs[end - 1].nextSibling); trs.splice(end, 0, cl); end++; slots++; }
      for (let i = 0; i < slots; i++) { const cs = cellsOf(trs[bi + 1 + i]), x = list[i] || {}; setCell(cs[0], x.t || ""); setCell(cs[1], x.a || ""); setCell(cs[2], x.o || ""); setCell(cs[3], x.due ? _mtDateLbl(x.due) : ""); }
    };
    fillSec(tbls[2], "kon", 0);
    fillSec(tbls[3], "orme", 0); fillSec(tbls[3], "mak", 1); fillSec(tbls[3], "ins", 2);
    // Eski kayıttan "Diğer" maddeleri: sonuncu bölümün altına başlıklı eklenir
    const dg = (r.items.diger || []).filter(x => x && (x.t || x.a || x.o || x.due));
    if (dg.length) {
      const t = tbls[3], trs = rowsOf(t), lastBanner = trs.filter(tr => cellsOf(tr).length === 1).pop(), item = trs[trs.length - 1];
      const nb = lastBanner.cloneNode(true); Array.from(nb.getElementsByTagNameNS(W, "pageBreakBefore")).forEach(e => e.parentNode.removeChild(e)); setCell(cellsOf(nb)[0], t3("DİĞER", "OTHER", "أخرى"), 18); t.appendChild(nb);
      dg.forEach(x => { const cl = item.cloneNode(true), cs = cellsOf(cl); setCell(cs[0], x.t || ""); setCell(cs[1], x.a || ""); setCell(cs[2], x.o || ""); setCell(cs[3], x.due ? _mtDateLbl(x.due) : ""); t.appendChild(cl); });
    }
    // 4: imza kutuları — Hazırlayan adı
    const sg = cellsOf(rowsOf(tbls[4])[0]);
    if (r.taker && sg[0]) { const p0 = Array.from(sg[0].childNodes).filter(n => n.localName === "p"); if (p0.length) { const np = p0[0].cloneNode(true); Array.from(np.childNodes).filter(n => n.localName === "r").forEach(n => np.removeChild(n)); sg[0].appendChild(np); const run = mk("r"); const tt = mk("t"); tt.textContent = r.taker; run.appendChild(tt); np.appendChild(run); } }
    zip.file("word/document.xml", new XMLSerializer().serializeToString(doc));
    const blob = await zip.generateAsync({ type: "blob", mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = _mtFileName(r, "docx");
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  } catch (e) { console.error("[Tutanak Word]", e); alert(t3("Word oluşturulurken bir hata oluştu: ", "An error occurred while generating the Word file: ", "حصل خطأ أثناء إنشاء ملف Word: ") + e.message); }
}

// ── Katılımcılara bildirim (Outlook taslağı; adresler Kişi Rehberi'nden) / Notify attendees (Outlook draft; addresses from the Contact Directory) ──
function _mtRecipients(r) {
  const to = [], miss = [];
  (r.attendees || []).forEach(x => {
    if (!x || !x.n) return;
    let em = "";
    try { em = _dirEmailFor(x.n) || ""; } catch (e) {}
    if (!em) { try { const k = _dirKey(x.n); const hit = k && _dirContacts().find(c => _dirKey(c.name) === k); if (hit) em = hit.email; } catch (e) {} }
    if (em) { if (to.indexOf(em) === -1) to.push(em); } else miss.push(x.n);
  });
  return { to: to, miss: miss };
}
function _mtMailBody(r) {
  const e = escHtml, red = "#B91C1C";
  let h = `<!doctype html><html><head><meta charset="utf-8"></head><body style="font-family:Calibri,'Segoe UI',Arial,sans-serif; font-size:14px; color:#1F2937;">`;
  h += `<p><b>${e(t3("Sayın Katılımcılar,", "Dear Attendees,", "السادة الحاضرون،"))}</b></p>`;
  h += `<p>${e(t3("Aşağıda toplantı notları ve aksiyonlar yer almaktadır. Sorumlu olduğunuz maddeleri termine kadar tamamlamanızı rica ederim.", "Please find the meeting notes and actions below. Kindly complete the items you are responsible for by their due dates.", "تجدون أدناه ملاحظات الاجتماع والإجراءات. نرجو إنجاز البنود المسؤولين عنها في مواعيدها."))}</p>`;
  h += `<ul style="margin:0 0 12px 0;"><li><b>${e(t3("Konu", "Subject", "الموضوع"))}:</b> ${e(r.subject || "")}</li><li><b>${e(t3("Tarih", "Date", "التاريخ"))}:</b> ${e(_mtDateLbl(r.date))}${r.time ? " · " + e(r.time) : ""}</li>${r.place ? `<li><b>${e(t3("Yer", "Place", "المكان"))}:</b> ${e(r.place)}</li>` : ""}${r.chair ? `<li><b>${e(t3("Başkan", "Chairperson", "الرئيس"))}:</b> ${e(r.chair)}</li>` : ""}</ul>`;
  _mtSecKeys(r).forEach(k => {
    const list = (r.items[k] || []).filter(x => x && (x.t || x.a || x.o || x.due));
    if (!list.length) return;
    h += `<p style="margin:10px 0 2px;"><b style="color:${_mtSec(k).c};">${e(_mtSecL(_mtSec(k)))}</b></p><ul style="margin:0 0 6px 0;">`;
    list.forEach(x => { h += `<li>${[ x.t ? "<b>" + e(x.t) + "</b>" : "", x.a ? e(t3("Aksiyon", "Action", "الإجراء")) + ": " + e(x.a) : "", x.o ? e(t3("Sorumlu", "Owner", "المسؤول")) + ": " + e(x.o) : "", x.due ? e(t3("Termin", "Due", "الموعد")) + ": <b style=\"color:" + red + ";\">" + e(_mtDateLbl(x.due)) + "</b>" : "" ].filter(Boolean).join(" — ")}</li>`; });
    h += `</ul>`;
  });
  h += `<p>Link: <a href="${e(EMS_SITE_URL)}">${e(EMS_SITE_URL)}</a></p><p>${e(t3("Bilginize", "For your information", "للعلم"))}</p></body></html>`;
  return h;
}
function _mtOpenDraft(to, subj, html) {
  const m = /<body[^>]*>([\s\S]*)<\/body>/i.exec(html), frag = (m ? m[1] : html).replace(/\n+/g, "");
  const text = _mailHtmlToText(frag);
  const url = "https://outlook.office.com/mail/deeplink/compose?to=" + encodeURIComponent(to.join(",")) + "&subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(text);
  if (url.length <= 7500) { const w = window.open(url, "_blank"); if (w) return; }
  _qDownloadEml(to.join(","), subj, html);
  showEmsToast(t3("📧 Notlar uzun olduğu için taslak dosyası indirildi. Dosyayı açın, Gönder'e basın.", "📧 The notes are long, so a draft file was downloaded. Open it and press Send.", "📧 الملاحظات طويلة فا نزّلنا ملف مسودة. افتحه واضغط إرسال."), 6000);
}
function mtMailAttendees(id) {
  const r = id ? _mtFind(id) : null; if (!r) return;
  const rc = _mtRecipients(r);
  if (!rc.to.length) { alert(t3("Katılımcıların e-posta adresi Kişi Rehberi'nde bulunamadı. Önce Kişi Rehberi'ne ekleyin.", "No attendee e-mail was found in the Contact Directory. Add them there first.", "ملقيناش إيميلات الحاضرين في دليل الأشخاص. ضيفهم الأول.")); return; }
  _mtOpenDraft(rc.to, t3("Toplantı Notları", "Meeting Notes", "ملاحظات الاجتماع") + ": " + (r.subject || "") + " · " + _mtDateLbl(r.date), _mtMailBody(r));
  r.mailedAt = new Date().toISOString(); _mtSave();
  _mtDlgClose();
}
function mtMailForm(id) {
  if (!id) { alert(t3("Önce tutanağı kaydedin; sonra katılımcılara mail hazırlanır.", "Save the minutes first; then the mail to attendees can be prepared.", "احفظ المحضر الأول؛ وبعدها نجهّز الإيميل للحاضرين.")); return; }
  const c = _mtCollect(), r = _mtFind(id); if (!r) return;
  Object.assign(r, c); mtMailAttendees(id);
}
function _mtMailDlg(id) {
  const r = _mtFind(id); if (!r) return;
  const rc = _mtRecipients(r);
  _mtDlg("mail", `<div class="ug-dlg-h"><h3>✉️ ${t3("Katılımcılara Bildir", "Notify Attendees", "إبلاغ الحاضرين")}</h3><button type="button" class="ug-x" onclick="_mtDlgClose()" aria-label="Close">✕</button></div>
    <div class="ug-dlg-b"><div class="mt-hint">✅ ${t3("Tutanak kaydedildi. Toplantı notları ve aksiyonlar tüm katılımcılara tek mail ile bildirilsin mi?", "The minutes are saved. Notify all attendees of the notes and actions with one e-mail?", "المحضر اتحفظ. نبعت الملاحظات والإجراءات لكل الحاضرين في إيميل واحد؟")}</div>
      <div class="mt-h3">${t3("Alıcılar", "Recipients", "المستلمون")} (${rc.to.length})</div><div style="font-size:12.5px; overflow-wrap:anywhere;">${rc.to.length ? escHtml(rc.to.join(", ")) : "—"}</div>
      ${rc.miss.length ? `<div class="mt-hint warn" style="margin-top:10px;">⚠️ ${t3("E-posta adresi Kişi Rehberi'nde olmayanlar (mail gitmez): ", "No address in the Contact Directory (will not get the mail): ", "من غير إيميل في دليل الأشخاص (مش هيوصلهم): ")}${escHtml(rc.miss.join(", "))}</div>` : ""}</div>
    <div class="ug-dlg-f"><button type="button" class="ug-btn pri" ${rc.to.length ? "" : "disabled"} onclick="mtMailAttendees('${r.id}')">✉️ ${t3("Mail Hazırla", "Prepare Mail", "جهّز الإيميل")}</button><button type="button" class="ug-btn" onclick="_mtDlgClose()" style="margin-inline-start:auto;">${t3("Şimdi Değil", "Not Now", "مش دلوقتي")}</button></div>`);
}

// ── Haftalık rapor: dashboard (sayfada gösterilir; PDF, Excel ve e-posta olarak indirilir) ──
function _mtStat(all, a, b) {
  const meets = all.filter(r => r.date >= a && r.date <= b).sort((x, y) => String(x.date).localeCompare(String(y.date)));
  const items = []; meets.forEach(m => _mtAllItems(m).forEach(x => items.push({ m: m, k: x.k, it: x.it })));
  const bySec = {}; _mtSecKeys({ items: { diger: items.filter(x => x.k === "diger") } }).forEach(k => { bySec[k] = items.filter(x => x.k === k).length; });
  const cnt = v => meets.reduce((n, m) => n + (m.attendees || []).filter(x => x && x.n && x.st === v).length, 0);
  const named = meets.reduce((n, m) => n + _mtNamed(m), 0), present = cnt("K");
  return { meets: meets, items: items, topics: items.filter(x => x.it.t).length, bySec: bySec, present: present, excused: cnt("M"), absent: cnt("Y"), named: named, pct: named ? Math.round(present * 100 / named) : null };
}
function _mtDash(ws) {
  const we = _mtAddDays(ws, 6), pws = _mtAddDays(ws, -7), pwe = _mtAddDays(ws, -1), nwe = _mtAddDays(we, 7), today = _mtToday();
  const all = meetingRecords.filter(r => r && r.id).map(_mtNorm);
  const cur = _mtStat(all, ws, we), prev = _mtStat(all, pws, pwe);
  const ref = d => d < today ? d : today;
  const openAsOf = d => { const out = []; all.forEach(m => { if (m.date <= d) _mtActsOf(m).forEach(x => { const da = x.it.doneAt ? String(x.it.doneAt).slice(0, 10) : ""; if (!x.it.done || (da && da > d)) out.push({ m: m, k: x.k, it: x.it }); }); }); return out; };
  const lateIn = (arr, d) => arr.filter(x => x.it.due && x.it.due < ref(d));
  const open = openAsOf(we), openPrev = openAsOf(pwe);
  open.sort((x, y) => String(x.it.due || "9999").localeCompare(String(y.it.due || "9999")));
  const late = lateIn(open, we), latePrev = lateIn(openPrev, pwe);
  const stOf = x => x.it.done ? "done" : (x.it.due && x.it.due < ref(we) ? "late" : "open");
  const acts = cur.items.filter(x => _mtIsAct(x.it));
  const status = { done: acts.filter(x => stOf(x) === "done").length, open: acts.filter(x => stOf(x) === "open").length, late: acts.filter(x => stOf(x) === "late").length };
  const terms = { late: late.length, week: 0, next: 0, later: 0 };
  open.forEach(x => { if (late.indexOf(x) !== -1) return; const d = x.it.due; if (d && d <= we) terms.week++; else if (d && d <= nwe) terms.next++; else terms.later++; });
  const ow = {}; open.forEach(x => { const o = String(x.it.o || "").trim() || t3("Sorumlu yok", "No owner", "من غير مسؤول"); ow[o] = (ow[o] || 0) + 1; });
  const owners = Object.keys(ow).map(k => [ k, ow[k] ]).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const older = open.filter(x => x.m.date < ws);
  return { ws: ws, we: we, today: today, cur: cur, prev: prev, open: open, openPrev: openPrev, late: late, latePrev: latePrev, status: status, terms: terms, owners: owners, older: older, stOf: stOf, ref: ref(we) };
}
function _mtWeekLbl(ws) { return _mtDateLbl(ws) + " – " + _mtDateLbl(_mtAddDays(ws, 6)); }
const _mtPill = k => { const s = _mtSec(k); return `<span class="mtd-pill" style="background:${s.c}">${escHtml(_mtSecL(s))}</span>`; };
function _mtDashHtml(d, mode) {
  const e = escHtml, pdf = mode === "pdf";
  const c = d.cur, p = d.prev;
  const m0 = c.meets[0] || {};
  // Varsayılan konu ve yer metinleri 3 dilde gösterilir; kullanıcı kendi yazdığını değiştirirse olduğu gibi kalır /
  // The default subject and place texts are shown in 3 languages; text the user typed is shown unchanged
  const _mtL = v => v === MT_DEF.subject ? t3(v, "Weekly Review Meeting", "اجتماع التقييم الأسبوعي") : v === MT_DEF.place ? t3(v, "Fatih Bey's Room", "غرفة السيد فاتح") : v;
  const sub = [ _mtL(m0.subject || MT_DEF.subject), _mtL(m0.place || MT_DEF.place), t3("Başkan", "Chair", "الرئيس") + ": " + (m0.chair || MT_DEF.chair) ].join(" · ");
  const dl = (cur, prv, good, unit, none) => {
    if (none) return `<span class="mtd-d">${e(t3("geçen hafta veri yok", "no data last week", "مفيش بيانات الأسبوع الماضي"))}</span>`;
    const diff = cur - prv, lw = t3("geçen", "last", "الماضي");
    if (diff === 0) return `<span class="mtd-d">＝ ${lw} ${prv}${unit}</span>`;
    const up = diff > 0, ok = good === 0 ? null : (good > 0 ? up : !up);
    return `<span class="mtd-d ${ok === null ? "" : ok ? "g" : "b"}">${up ? "▲ +" : "▼ −"}${Math.abs(diff)}${unit === "%" ? " " + t3("puan", "pts", "نقطة") : ""} (${lw} ${prv}${unit})</span>`;
  };
  const noPrev = !p.meets.length;
  const kpis = [
    [ t3("Toplantı", "Meetings", "اجتماعات"), c.meets.length, dl(c.meets.length, p.meets.length, 0, "") ],
    [ t3("Görüşülen madde", "Topics discussed", "مواضيع متناقشة"), c.topics, dl(c.topics, p.topics, 0, "", noPrev) ],
    [ t3("Açık aksiyon", "Open actions", "إجراءات مفتوحة"), d.open.length, dl(d.open.length, d.openPrev.length, -1, "") ],
    [ t3("Geciken aksiyon", "Overdue actions", "إجراءات متأخرة"), d.late.length, dl(d.late.length, d.latePrev.length, -1, "") ],
    [ t3("Katılım", "Attendance", "الحضور"), c.pct == null ? "—" : "%" + c.pct, c.pct == null ? "" : dl(c.pct, p.pct == null ? 0 : p.pct, 1, "%", p.pct == null) ]
  ];
  const secKeys = MT_SECS.map(s => s.k).concat(c.bySec.diger || (p.bySec && p.bySec.diger) ? [ "diger" ] : []);
  const mx = Math.max(1, ...secKeys.map(k => Math.max(c.bySec[k] || 0, p.bySec[k] || 0)));
  const secBars = secKeys.map((k, i) => { const s = _mtSec(k), v = c.bySec[k] || 0, pv = p.bySec[k] || 0; return `<div class="mtd-bar"><span class="mtd-bl">${k === "diger" ? "" : `<i class="mtd-no" style="background:${s.c}">${i + 1}</i>`}${e(_mtSecL(s))}</span><div class="mtd-track"><div class="mtd-fill" style="width:${Math.round(v * 100 / mx)}%; background:${s.c}"></div>${pv ? `<div class="mtd-prev" style="left:${Math.round(pv * 100 / mx)}%"></div>` : ""}</div><span class="mtd-num">${v} <small>/ ${pv}</small></span></div>`; }).join("");
  const st = d.status, tot = st.done + st.open + st.late;
  const pc = v => tot ? v * 100 / tot : 0;
  let _off = 25;
  const ring = [ [ st.done, "#16A34A" ], [ st.open, "#F59E0B" ], [ st.late, "#DC2626" ] ].map(sg => { const v = pc(sg[0]); const el = v > 0 ? `<circle cx="21" cy="21" r="15.9155" fill="none" stroke="${sg[1]}" stroke-width="6" stroke-dasharray="${v.toFixed(3)} ${(100 - v).toFixed(3)}" stroke-dashoffset="${_off.toFixed(3)}"></circle>` : ""; _off -= v; return el; }).join("");
  const donut = `<svg viewBox="0 0 42 42" width="124" height="124" aria-hidden="true"><circle cx="21" cy="21" r="15.9155" fill="none" stroke="#E2E8F0" stroke-width="6"></circle>${ring}</svg>`;
  const ownMax = Math.max(1, ...d.owners.map(o => o[1]));
  const own = d.owners.length ? d.owners.map(o => `<div class="mtd-bar mtd-bar2"><span class="mtd-bl">${e(o[0])}</span><div class="mtd-track"><div class="mtd-fill" style="width:${Math.round(o[1] * 100 / ownMax)}%; background:#1A3660"></div></div><span class="mtd-num">${o[1]}</span></div>`).join("") : `<div class="mtd-muted">—</div>`;
  const att = c.named ? `<div class="mtd-att"><div style="flex:${c.present || 0.0001}; background:#16A34A">${c.present ? c.present + " " + e(t3("Katıldı", "Present", "حضر")) : ""}</div><div style="flex:${c.excused || 0.0001}; background:#F59E0B">${c.excused || ""}</div><div style="flex:${c.absent || 0.0001}; background:#DC2626">${c.absent || ""}</div></div><div class="mtd-muted">${e(t3("Katıldı · Mazeretli · Katılmadı", "Present · Excused · Absent", "حضر · بعذر · غايب"))}</div>` : `<div class="mtd-muted">—</div>`;
  const tm = d.terms;
  const row = (x, withBox) => `<tr class="${!x.it.done && x.it.due && x.it.due < d.ref ? "late" : ""}">${withBox ? `<td style="width:30px"><input type="checkbox" onchange="mtToggleAct('${x.m.id}','${x.it.id}',this.checked)" title="${e(t3("Tamamlandı", "Done", "تم"))}"></td>` : ""}<td>${_mtPill(x.k)}</td><td>${e(x.it.t || "")}</td><td>${e(x.it.a || "")}</td><td>${e(x.it.o || "")}</td><td class="mtd-nw">${x.it.due ? (!x.it.done && x.it.due < d.ref ? "⚠ " : "") + _mtDateLbl(x.it.due) : ""}${x.it.done ? " ✔" : ""}</td></tr>`;
  const thead = withBox => `<thead><tr>${withBox ? "<th></th>" : ""}<th>${e(t3("Başlık", "Section", "القسم"))}</th><th>${e(t3("Görüşülen konu ve alınan karar", "Topic discussed and decision", "الموضوع والقرار"))}</th><th>${e(t3("Aksiyon", "Action", "الإجراء"))}</th><th>${e(t3("Sorumlu", "Owner", "المسؤول"))}</th><th>${e(t3("Termin", "Due", "الموعد"))}</th></tr></thead>`;
  const ordered = secKeys.map(k => c.items.filter(x => x.k === k && (x.it.t || x.it.a || x.it.o))).flat();
  let h = `<div class="mtd">`;
  h += `<div class="mtd-head"><img src="${EMS_REPORT_LOGO}" alt="NSCS"><h1>${e(t3("HAFTALIK TOPLANTI RAPORU", "WEEKLY MEETING REPORT", "تقرير الاجتماعات الأسبوعي"))}<small>${e(sub)}</small></h1><div class="mtd-meta"><b>${e(_mtWeekLbl(d.ws))}</b><br>${c.meets.length} ${e(t3("toplantı", "meeting(s)", "اجتماع"))} · ${e(_mtDateLbl(d.today))}<br>${_MT_FORM_CODE}</div></div>`;
  h += `<div class="mtd-kpis">${kpis.map(k => `<div class="mtd-kpi"><div class="mtd-kl">${e(k[0])}</div><div class="mtd-kv">${k[1]}</div>${k[2]}</div>`).join("")}</div>`;
  h += `<div class="mtd-grid"><div class="mtd-card"><h3>${e(t3("Başlıklara göre maddeler", "Items by section", "البنود حسب القسم"))}</h3>${secBars}<div class="mtd-muted">${e(t3("Renkli çubuk: bu hafta · siyah çizgi ve ikinci sayı: geçen hafta", "Coloured bar: this week · black line and second number: last week", "الشريط الملون: الأسبوع ده · الخط الأسود والرقم التاني: الأسبوع الماضي"))}</div></div>`;
  h += `<div class="mtd-card"><h3>${e(t3("Aksiyon durumu", "Action status", "حالة الإجراءات"))}</h3><div class="mtd-donutwrap"><div class="mtd-donut">${donut}<b>${tot}</b></div><div class="mtd-key"><div><i style="background:#16A34A"></i>${e(t3("Tamamlandı", "Done", "تم"))} · ${st.done}</div><div><i style="background:#F59E0B"></i>${e(t3("Devam ediyor", "In progress", "شغال"))} · ${st.open}</div><div><i style="background:#DC2626"></i>${e(t3("Geciken", "Overdue", "متأخر"))} · ${st.late}</div></div></div>`;
  h += `<h3 style="margin-top:14px">${e(t3("Termin takvimi (açık aksiyonlar)", "Due dates (open actions)", "المواعيد (الإجراءات المفتوحة)"))}</h3><div class="mtd-terms"><div class="r"><b>${tm.late}</b>${e(t3("Geciken", "Overdue", "متأخر"))}</div><div><b>${tm.week}</b>${e(t3("Bu hafta", "This week", "الأسبوع ده"))}</div><div><b>${tm.next}</b>${e(t3("Gelecek hafta", "Next week", "الأسبوع الجاي"))}</div><div><b>${tm.later}</b>${e(t3("Sonra", "Later", "بعدين"))}</div></div></div>`;
  h += `<div class="mtd-card"><h3>${e(t3("Sorumlu başına açık aksiyon", "Open actions per owner", "الإجراءات المفتوحة لكل مسؤول"))}</h3>${own}<h3 style="margin-top:14px">${e(t3("Katılım", "Attendance", "الحضور"))} (${c.named})</h3>${att}</div></div>`;
  h += `<h2>${e(t3("Bu haftanın konuları ve aksiyonları", "This week's topics and actions", "مواضيع وإجراءات الأسبوع"))}</h2>`;
  h += ordered.length ? `<table class="mtd-tbl">${thead(false)}<tbody>${ordered.map(x => row(x, false)).join("")}</tbody></table>` : `<div class="mtd-empty">${e(t3("Bu hafta için toplantı notu yok. \"Toplantı Notu Yükle\" ile ekleyin.", "No meeting notes for this week. Add them with \"Upload Meeting Notes\".", "مفيش ملاحظات اجتماع للأسبوع ده. ضيفها من \"ارفع ملاحظات الاجتماع\"."))}</div>`;
  h += `<h2>${e(t3("Önceki toplantılardan açık aksiyonlar", "Open actions from earlier meetings", "إجراءات مفتوحة من اجتماعات سابقة"))}</h2>`;
  h += d.older.length ? `<table class="mtd-tbl">${thead(!pdf)}<tbody>${d.older.map(x => row(x, !pdf)).join("")}</tbody></table>` : `<div class="mtd-empty">${e(t3("Önceki toplantılardan açık aksiyon yok.", "No open actions from earlier meetings.", "مفيش إجراءات مفتوحة من اجتماعات سابقة."))}</div>`;
  h += `<div class="mtd-foot"><span>NSCS</span><span>${e(t3("Haftalık Toplantı Raporu", "Weekly Meeting Report", "تقرير الاجتماعات الأسبوعي"))} · ${e(_mtWeekLbl(d.ws))}</span></div></div>`;
  return h;
}
function _mtWeekHtml() {
  const d = _mtDash(_mtUI.week);
  let h = `<div class="mt-hero"><button type="button" class="mt-new" onclick="openMeetingImport()">＋ ${t3("Toplantı Notu Yükle", "Upload Meeting Notes", "ارفع ملاحظات الاجتماع")}</button><span style="flex:1"></span><button type="button" class="ug-btn" onclick="mtTab('list')">📝 ${t3("Tutanaklar", "Minutes", "المحاضر")} (${meetingRecords.length})</button></div>`;
  h += `<div class="mt-wk"><button type="button" class="ug-btn" onclick="mtWeekShift(-7)">‹</button><b>📅 ${_mtWeekLbl(d.ws)}</b><button type="button" class="ug-btn" onclick="mtWeekShift(7)">›</button><button type="button" class="ug-btn" onclick="mtWeekShift(0)">${t3("Bu hafta", "This week", "الأسبوع ده")}</button><span style="flex:1"></span><button type="button" class="ug-btn pri" onclick="mtWeekPdf()">📄 PDF</button><button type="button" class="ug-btn" onclick="mtWeekXlsx()">📊 Excel</button><button type="button" class="ug-btn" onclick="mtWeekMail()">✉️ ${t3("E-posta", "Email", "إيميل")}</button></div>`;
  h += `<div class="mtd-page">${_mtDashHtml(d, "page")}</div>`;
  if (d.cur.meets.length) h += `<div class="mt-h3">📝 ${t3("Bu haftanın tutanakları", "This week's minutes", "محاضر الأسبوع")}</div>` + d.cur.meets.map(_mtCardHtml).join("");
  h += `<div style="margin-top:14px;"><button type="button" class="ug-btn sm" onclick="try{ closeMeetings(); openDocumentLibrary('top_mgmt', true); }catch(e){}">📁 ${t3("Eski belgeler (kütüphane)", "Old documents (library)", "المستندات القديمة (المكتبة)")}</button></div>`;
  return h;
}
function mtWeekShift(n) { _mtUI.week = n === 0 ? _mtMonday(_mtToday()) : _mtAddDays(_mtUI.week, n); _mtRender(true); }
function mtToggleAct(mid, iid, done) {
  const m = _mtFind(mid); if (!m) return;
  let it = null; _mtSecKeys(m).forEach(k => (m.items[k] || []).forEach(x => { if (x && x.id === iid) it = x; }));
  if (!it) return;
  it.done = !!done; it.doneAt = done ? new Date().toISOString() : "";
  _mtSave(); setTimeout(() => _mtRender(true), 250);
}
async function mtWeekPdf() {
  try {
    await _ensureLibs();
    const jsPDFLib = window.jspdf && window.jspdf.jsPDF || window.jsPDF;
    if (typeof html2canvas === "undefined" || !jsPDFLib) { alert(t3("PDF bileşenleri yüklenemedi. Bağlantınızı kontrol edip tekrar deneyin.", "PDF components failed to load. Check your connection and try again.", "معرفناش نحمّل مكوّنات PDF. اتأكد من الاتصال وجرّب تاني.")); return; }
    const d = _mtDash(_mtUI.week);
    const wrap = document.createElement("div");
    wrap.style.cssText = 'position:fixed; left:-99999px; top:0; width:1180px; background:#fff; font-family:"Plus Jakarta Sans",Calibri,Arial,sans-serif; padding:22px 26px; box-sizing:border-box;' + (currentLang === "ar" ? " direction:rtl;" : "");
    wrap.innerHTML = _mtDashHtml(d, "pdf");
    document.body.appendChild(wrap);
    let pdf = null;
    try {
      await waitForImagesReady(wrap);
      const canvas = await _h2c(wrap, { scale: _pdfCanvasScale(), backgroundColor: "#ffffff", useCORS: true });
      pdf = _pdfStampPages(_pdfAddCanvasA4(null, jsPDFLib, canvas, wrap, { scale: _pdfCanvasScale(), orientation: "landscape" }));
    } finally { document.body.removeChild(wrap); }
    if (pdf) { try { _pdfAddSignature(pdf); } catch (e) { console.warn("[imza]", e); } pdf.save("EMS_Haftalik_Toplanti_Raporu_" + d.ws + ".pdf"); }
  } catch (e) { console.error("[Haftalık PDF]", e); alert(t3("PDF oluşturulurken bir hata oluştu: ", "An error occurred while generating the PDF: ", "حصل خطأ أثناء إنشاء PDF: ") + e.message); }
}
async function mtWeekXlsx() {
  try {
    await _ensureLibs();
    if (typeof XLSX === "undefined") { alert(t3("Excel bileşeni yüklenemedi.", "Excel component failed to load.", "معرفناش نحمّل مكوّن Excel.")); return; }
    const d = _mtDash(_mtUI.week), c = d.cur, p = d.prev, wb = XLSX.utils.book_new();
    const add = (rows, name) => XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows.length ? rows : [ {} ]), name);
    const K = { m: t3("Gösterge", "Indicator", "المؤشر"), t: t3("Bu hafta", "This week", "الأسبوع ده"), l: t3("Geçen hafta", "Last week", "الأسبوع الماضي") };
    const ov = (name, a, b) => ({ [K.m]: name, [K.t]: a, [K.l]: b });
    add([ ov(t3("Toplantı", "Meetings", "اجتماعات"), c.meets.length, p.meets.length), ov(t3("Görüşülen madde", "Topics discussed", "مواضيع متناقشة"), c.topics, p.topics), ov(t3("Açık aksiyon", "Open actions", "إجراءات مفتوحة"), d.open.length, d.openPrev.length), ov(t3("Geciken aksiyon", "Overdue actions", "إجراءات متأخرة"), d.late.length, d.latePrev.length), ov(t3("Katılım %", "Attendance %", "الحضور %"), c.pct == null ? "" : c.pct, p.pct == null ? "" : p.pct) ].concat(Object.keys(c.bySec).map(k => ov(t3("Madde: ", "Items: ", "بنود: ") + _mtSecL(_mtSec(k)), c.bySec[k], p.bySec[k] || 0))), t3("Özet", "Summary", "ملخص"));
    add(c.items.map(x => ({ [t3("Toplantı", "Meeting", "الاجتماع")]: x.m.subject, [t3("Tarih", "Date", "التاريخ")]: x.m.date, [t3("Başlık", "Section", "القسم")]: _mtSecL(_mtSec(x.k)), [t3("Görüşülen konu ve alınan karar", "Topic discussed and decision", "الموضوع والقرار")]: x.it.t || "", [t3("Aksiyon", "Action", "الإجراء")]: x.it.a || "", [t3("Sorumlu", "Owner", "المسؤول")]: x.it.o || "", [t3("Termin", "Due", "الموعد")]: x.it.due || "", [t3("Durum", "Status", "الحالة")]: x.it.a ? (d.stOf(x) === "done" ? t3("Tamamlandı", "Done", "تم") : d.stOf(x) === "late" ? t3("Geciken", "Overdue", "متأخر") : t3("Devam ediyor", "In progress", "شغال")) : "" })), t3("Konular ve Aksiyonlar", "Topics and Actions", "المواضيع والإجراءات"));
    add(d.open.map(x => ({ [t3("Başlık", "Section", "القسم")]: _mtSecL(_mtSec(x.k)), [t3("Aksiyon", "Action", "الإجراء")]: x.it.a || x.it.t || "", [t3("Sorumlu", "Owner", "المسؤول")]: x.it.o || "", [t3("Termin", "Due", "الموعد")]: x.it.due || "", [t3("Geciken", "Overdue", "متأخر")]: d.late.indexOf(x) !== -1 ? t3("Evet", "Yes", "أيوه") : "", [t3("Toplantı", "Meeting", "الاجتماع")]: x.m.subject, [t3("Toplantı Tarihi", "Meeting Date", "تاريخ الاجتماع")]: x.m.date })), t3("Açık Aksiyonlar", "Open Actions", "إجراءات مفتوحة"));
    const A = []; c.meets.forEach(m => m.attendees.filter(x => x.n).forEach(x => A.push({ [t3("Toplantı", "Meeting", "الاجتماع")]: m.subject, [t3("Tarih", "Date", "التاريخ")]: m.date, [t3("Ad Soyad", "Name", "الاسم")]: x.n, [t3("Bölüm / Görev", "Dept. / Title", "القسم / الوظيفة")]: x.t || "", [t3("Katılma durumu", "Attendance", "حالة الحضور")]: x.st === "K" ? t3("Katıldı", "Present", "حضر") : x.st === "M" ? t3("Mazeretli", "Excused", "بعذر") : x.st === "Y" ? t3("Katılmadı", "Absent", "غايب") : "" })));
    add(A, t3("Katılım", "Attendance", "الحضور"));
    XLSX.writeFile(wb, "EMS_Haftalik_Toplanti_Raporu_" + d.ws + ".xlsx");
  } catch (e) { console.error("[Haftalık Excel]", e); alert(t3("Excel oluşturulurken bir hata oluştu: ", "An error occurred while generating the Excel file: ", "حصل خطأ أثناء إنشاء Excel: ") + e.message); }
}
function mtWeekMail() {
  const d = _mtDash(_mtUI.week), c = d.cur;
  const subj = t3("Haftalık Toplantı Raporu", "Weekly Meeting Report", "تقرير الاجتماعات الأسبوعي") + " · " + _mtWeekLbl(d.ws);
  const L = [ subj, "", t3("Toplantı: ", "Meetings: ", "اجتماعات: ") + c.meets.length + " · " + t3("Madde: ", "Items: ", "بنود: ") + c.topics + " · " + t3("Açık aksiyon: ", "Open actions: ", "إجراءات مفتوحة: ") + d.open.length + " · " + t3("Geciken: ", "Overdue: ", "متأخرة: ") + d.late.length + " · " + t3("Katılım: ", "Attendance: ", "الحضور: ") + (c.pct == null ? "—" : "%" + c.pct), "" ];
  MT_SECS.concat([ MT_OTHER ]).forEach(s => { const it = c.items.filter(x => x.k === s.k && (x.it.t || x.it.a || x.it.o)); if (!it.length) return; L.push(_mtSecL(s).toUpperCase()); it.forEach(x => L.push("- " + [ x.it.t, x.it.a ? t3("Aksiyon: ", "Action: ", "الإجراء: ") + x.it.a : "", x.it.o ? t3("Sorumlu: ", "Owner: ", "المسؤول: ") + x.it.o : "", x.it.due ? t3("Termin: ", "Due: ", "الموعد: ") + _mtDateLbl(x.it.due) : "" ].filter(Boolean).join(" · "))); L.push(""); });
  if (d.open.length) { L.push(t3("AÇIK AKSİYONLAR", "OPEN ACTIONS", "الإجراءات المفتوحة")); d.open.forEach(x => L.push("- [" + _mtSecL(_mtSec(x.k)) + "] " + (x.it.a || x.it.t) + " (" + (x.it.o || "—") + ", " + (x.it.due ? _mtDateLbl(x.it.due) : "—") + ")" + (d.late.indexOf(x) !== -1 ? " ⚠️" : ""))); }
  window.location.href = "mailto:?subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(L.join("\n"));
}
