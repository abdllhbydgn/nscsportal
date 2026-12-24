// ═══ ZORUNLU EĞİTİM KAYDI (26.10.2026) ═══ Zorunlu işaretli eğitim videosu (ör. Yeni Başlayan Oryantasyonu) TAMAMEN izlenince, giriş yapmış çalışan için kayıt tutulur
// (bulutta ayrı "trainingRecords" belgesi). Yalnız gerçekten oynayan saniyeler sayılır: ileri sarma, atlama ve hızlandırma sayılmaz; kayıt için %100 izlenmelidir
// (son saniyedeki 1 sn'lik ölçüm payı hariç). Yönetici: Akademi → "Eğitim Kayıtları" (tamamlayanlar / izlemeyenler, PDF, CSV, hatırlatma e-postası). /
// MANDATORY TRAINING RECORD: a record is stored for the signed-in employee only when a mandatory-marked training video is watched IN FULL (seconds actually played; skipping and speeding do not count).
let trainingRecords = [], trainingDays = {}, trainingHire = {}, trainingProgress = {}, trainingWarn = {};
let _trecStat0 = { over: 0, part: 0, need: 0 };
// Girişte 3 kez uyarıldığı hâlde süresi geçen/yarıda bırakılmış eğitim sürüyorsa "yazılı uyarı gerekli" / after 3 sign-in warnings with overdue/unfinished training still open, a written warning is needed
const _TREC_WARN_N = 3;
let _trecLoaded = false, _trecStarted = false, _trecCur = null;
// Kayıt tutulabilen video türleri: yüklü/doğrudan video ve YouTube izlenme süresiyle DOĞRULANIR; diğer gömülü türler (Vimeo, Drive, SharePoint) "izledim" beyanıyla kaydedilir. /
// Trackable kinds: uploaded/direct video and YouTube are VERIFIED by watch time; other embeds (Vimeo, Drive, SharePoint) are recorded with an "I watched it" declaration.
const _TREC_KINDS = [ "direct", "stored", "yt", "vimeo", "drive", "msembed", "msdoc" ];
const _TREC_LS = "ems_trec_prog_v1", _TREC_PEND = "ems_trec_pend_v1";
const _trecUser = () => String(currentUserEmail || "").toLowerCase();
// Anahtar eski EMS_ adıyla sabit kalır (kayıtlar bozulmasın) / key stays on the old EMS_ file name so completion records keep matching
const _trecVKey = d => String(d && (d.videoLink || "id:" + d.id) || "").replace("abdllhbydgn.github.io/nscsportal/", "abdllhbydgn.github.io/emsportal/").replace(/\/tanitim\/NSCS_(Tanitim_video|Oryantasyon_Yeni_Baslayan)\.mp4/, "/tanitim/EMS_$1.mp4");
function _trecRequired(d) {
  if (!d || d.mediaType === "office") return false;
  // Yönetici eğitim izleme zorunluluğundan ve "bölüm atladınız" uyarısından muaftır (kullanıcı isteği, 17.11.2026) / the administrator is exempt from watch tracking and the skip warning
  if (typeof currentUserRole !== "undefined" && currentUserRole === "admin") return false;
  try { if (_TREC_KINDS.indexOf(_tvSource(d).kind) < 0) return false; } catch (e) { return false; }
  // Kullanıcı kararı (26.10.2026): portala giriş yapan herkes için TÜM eğitim videoları varsayılan olarak zorunludur; yönetici bir videoyu "zorunlu değil" yapabilir (trackWatch=false) /
  // User decision: ALL training videos are mandatory by default for signed-in users; the admin can exempt a video (trackWatch=false)
  return d.trackWatch !== false;
}
// Varsayılan zorunlu eğitim: yalnız Eroğlu'nun KENDİ oryantasyon videosu (hazır/genel YouTube videoları otomatik zorunlu olmaz) / default mandatory: only Eroğlu's OWN orientation video
const _trecOwnOrient = d => /\/tanitim\/(?:EMS|NSCS)_Oryantasyon_Yeni_Baslayan\.mp4/i.test(String(d && d.videoLink || ""));
function _trecMine(vkey) { const u = _trecUser(); return trainingRecords.find(r => r && r.vkey === vkey && String(r.email || "").toLowerCase() === u) || null; }
// ── Süre (son tarih): işe giriş tarihinden itibaren N gün; varsayılan: Yeni Başlayan Oryantasyonu 7 gün, diğerleri süresiz ──
// ── Deadline: N days from the hire date; default: New Employee Orientation 7 days, others unlimited ──
const _trecDocByKey = vk => (typeof trainingVideosDocs !== "undefined" ? trainingVideosDocs : []).find(d => _trecVKey(d) === vk) || null;
function _trecDays(vk) { const v = trainingDays[vk]; if (v !== undefined && v !== null && v !== "") return Math.max(0, +v || 0); const d = _trecDocByKey(vk); return d && _trecOwnOrient(d) ? 7 : 0; }
function _trecStartOf(email, created) { const s = trainingHire[String(email || "").toLowerCase()] || created || ""; const d = s ? new Date(s) : null; return d && !isNaN(d) ? d : null; }
function _trecDueOf(start, days) { if (!start || !days) return null; const d = new Date(start); d.setHours(23, 59, 59, 999); d.setDate(d.getDate() + days); return d; }
const _trecD = d => d ? d.toLocaleDateString(currentLang === "ar" ? "ar-EG" : currentLang === "en" ? "en-GB" : "tr-TR", { day: "2-digit", month: "2-digit", year: "numeric" }) : "—";
function _trecSelfDue(doc) {
  const vk = _trecVKey(doc), days = _trecDays(vk); if (!days) return null;
  let created = ""; try { created = fbAuth && fbAuth.currentUser && fbAuth.currentUser.metadata ? fbAuth.currentUser.metadata.creationTime : ""; } catch (e) {}
  const due = _trecDueOf(_trecStartOf(currentUserEmail, created), days); if (!due) return null;
  return { due: due, left: Math.ceil((due - new Date()) / 86400000) };
}
function _trecDueChip(doc) {
  const x = _trecSelfDue(doc); if (!x) return "";
  return x.left >= 0 ? t3("Son tarih " + _trecD(x.due) + " (" + x.left + " gün kaldı)", "Due " + _trecD(x.due) + " (" + x.left + " days left)", "آخر موعد " + _trecD(x.due) + " (فاضل " + x.left + " يوم)") : t3("Süresi geçti: " + _trecD(x.due) + " (" + (-x.left) + " gün)", "Overdue: " + _trecD(x.due) + " (" + (-x.left) + " days)", "فات الموعد: " + _trecD(x.due) + " (" + (-x.left) + " يوم)");
}
// ── Yarıda bırakma ilerlemesi (yönetici görsün) / partial-watch progress (so the admin can see it) ──
const _trecHash = str => { let h = 5381; str = String(str || ""); for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) >>> 0; return h.toString(36); };
const _trecPK = (email, vkey) => String(email || "").toLowerCase().replace(/[^a-z0-9]/g, "_") + "__" + _trecHash(vkey);
const _trecProg = (email, vkey) => trainingProgress[_trecPK(email, vkey)] || null;
function _trecProgPush(st, force) {
  const now = Date.now(); if (!force && now - (st.pgT || 0) < 30000) return;
  if (!st.bits || !currentUserIsNamedAccount) return;
  const s0 = _trecStat(st); if (s0.pct <= 0 || s0.pct >= 100 || (_trecLoaded && _trecMine(st.vkey))) return;
  st.pgT = now; const k = _trecPK(_trecUser(), st.vkey), old = trainingProgress[k];
  if (old && old.p === s0.pct) return;
  trainingProgress[k] = { e: _trecUser(), n: String(currentUserName || ""), v: st.vkey, p: s0.pct, t: new Date().toISOString() };
  _trecSave();
}
const _trecDate = iso => { try { return new Date(iso).toLocaleString(currentLang === "ar" ? "ar-EG" : currentLang === "en" ? "en-GB" : "tr-TR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }); } catch (e) { return String(iso || ""); } };
const _trecDay = iso => _trecDate(iso).split(",")[0].split(" ")[0];
const _trecDur = s => { s = Math.round(+s || 0); return Math.floor(s / 60) + " " + t3("dk", "min", "د") + " " + (s % 60) + " " + t3("sn", "s", "ث"); };
function _trecCloudStart() {
  if (_trecStarted || !(FIREBASE_ENABLED && fbDb) || !currentUserIsNamedAccount) return;
  _trecStarted = true;
  fbDb.collection("ems_csr").doc("trainingRecords").onSnapshot(snap => {
    const _d = snap.exists ? snap.data() : {};
    trainingRecords = Array.isArray(_d.trainingRecords) ? _d.trainingRecords : [];
    trainingDays = _d.trainingDays && typeof _d.trainingDays === "object" ? _d.trainingDays : {};
    trainingHire = _d.trainingHire && typeof _d.trainingHire === "object" ? _d.trainingHire : {};
    trainingProgress = _d.trainingProgress && typeof _d.trainingProgress === "object" ? _d.trainingProgress : {};
    trainingWarn = _d.trainingWarn && typeof _d.trainingWarn === "object" ? _d.trainingWarn : {};
    try { _snapshotBaseline("trainingRecords", trainingRecords); _snapshotBaseline("trainingDays", trainingDays); _snapshotBaseline("trainingHire", trainingHire); _snapshotBaseline("trainingProgress", trainingProgress); _snapshotBaseline("trainingWarn", trainingWarn); } catch (e) {}
    _trecLoaded = true;
    _trecFlushPending();
    _trecRefreshUI();
    _trecAfterLoad();
  }, err => { _trecStarted = false; console.error("Firestore okuma hatası (trainingRecords):", err); });
}
function _trecSave() {
  if (!(FIREBASE_ENABLED && fbDb) || !currentUserIsNamedAccount) return Promise.resolve(false);
  return _transactionalMergeSave("trainingRecords", cloud => ({
    trainingRecords: _mergeArrayById(cloud.trainingRecords, trainingRecords, _cloudBaselines.trainingRecords),
    trainingDays: _mergeObjectByKey(cloud.trainingDays, trainingDays, _cloudBaselines.trainingDays),
    trainingHire: _mergeObjectByKey(cloud.trainingHire, trainingHire, _cloudBaselines.trainingHire),
    trainingProgress: _mergeObjectByKey(cloud.trainingProgress, trainingProgress, _cloudBaselines.trainingProgress),
    trainingWarn: _mergeObjectByKey(cloud.trainingWarn, trainingWarn, _cloudBaselines.trainingWarn),
    ..._saveMeta()
  }));
}
function _trecPendGet() { try { return JSON.parse(localStorage.getItem(_TREC_PEND) || "[]"); } catch (e) { return []; } }
function _trecPendSet(a) { try { localStorage.setItem(_TREC_PEND, JSON.stringify(a)); } catch (e) {} }
// ── Girişte uyarı / yönetici bilgisi ──
function _trecLoadUsers(cb) {
  if (_trecUI.users) { cb && cb(); return; }
  if (_trecUI.loading || !(FIREBASE_ENABLED && fbDb)) return;
  _trecUI.loading = true;
  fbDb.collection("users").get().then(snap => { const a = []; snap.forEach(d => a.push({ uid: d.id, ...d.data() })); _trecUI.users = a; _trecUI.loading = false; cb && cb(); }).catch(e => { _trecUI.users = []; _trecUI.loading = false; console.error("Kullanıcı listesi okuma hatası:", e); });
}
function _trecAdminStats() {
  const vids = (typeof trainingVideosDocs !== "undefined" ? trainingVideosDocs : []).filter(_trecRequired);
  if (!vids.length || !_trecUI.users) return { over: [], part: [], need: [] };
  const R = _trecRowsAll(vids); return { over: R.over, part: R.partial, need: R.need };
}
function _trecAfterLoad() {
  try {
    if (!currentUserIsNamedAccount) return;
    if (currentUserRole === "admin") { _trecLoadUsers(() => { const a = _trecAdminStats(); _trecStat0 = { over: a.over.length, part: a.part.length, need: a.need.length }; try { _fxRenderAlertStrip(true); } catch (e) {} /* Yönetici girişinde açılan "Zorunlu eğitim bilgilendirmesi" penceresi kaldırıldı (kullanıcı kararı 02.11.2026); bilgi uyarı şeridinde ve Eğitim Kayıtları'nda durur / the admin sign-in popup was removed */ try { _trecRefreshUI(); } catch (e) {} }); }
    else _trecLoginCheck();
  } catch (e) { console.warn("[trec]", e); }
}
function _trecWarnOnce(key) { try { if (sessionStorage.getItem(key)) return false; sessionStorage.setItem(key, "1"); } catch (e) {} return true; }
function _trecLoginCheck() {
  if (currentUserRole === "admin") return;   // yönetici zorunlu eğitimden muaf (kullanıcı kararı 01.11.2026): uyarı çıkmaz, kayıt oluşturulmaz / admin is exempt: no warning, no record
  const vids = (typeof trainingVideosDocs !== "undefined" ? trainingVideosDocs : []).filter(_trecRequired);
  if (!vids.length || !_trecUser()) return;
  const items = [];
  vids.forEach((d, i) => {
    const vk = _trecVKey(d); if (_trecMine(vk)) return;
    const x = _trecSelfDue(d), over = x && x.left < 0, pg = _trecProg(_trecUser(), vk);
    let lsBits = ""; try { lsBits = _trecLsGet(vk); } catch (e) {}
    const part = pg && pg.p > 0 ? pg.p : (lsBits.indexOf("1") >= 0 ? Math.min(99, Math.floor(lsBits.split("").filter(c => c === "1").length * 100 / lsBits.length)) : 0);
    if (over || part > 0) items.push({ d: d, over: over ? -x.left : 0, due: x ? x.due : null, part: part });
  });
  if (!items.length || !_trecWarnOnce("ems_trec_warned")) return;
  items.sort((a, b) => (b.over - a.over) || (b.part - a.part));
  const k = _trecUser().replace(/[^a-z0-9]/g, "_"), old = trainingWarn[k] || {};
  trainingWarn[k] = { e: _trecUser(), n: String(currentUserName || ""), c: (+old.c || 0) + 1, t: new Date().toISOString(), k: items.length };
  _trecSave();
  const e = escHtml;
  const o = document.createElement("div"); o.id = "trec-warn"; o.setAttribute("role", "alertdialog");
  o.innerHTML = '<div class="trec-wbox"><div class="trec-wic">⚠️</div><h3>' + e(t3("Zorunlu eğitiminizi tamamlamanız gerekiyor", "You need to complete your mandatory training", "لازم تكمّل التدريب الإلزامي بتاعك")) + "</h3><p>" + e(t3("Yasal olarak zorunlu eğitimlerinizden bazıları süresinde tamamlanmamış veya yarıda bırakılmış. Bilginiz yöneticiye iletilir.", "Some of your legally mandatory trainings were not completed in time or were left unfinished. The administrator is informed.", "بعض تدريباتك الإلزامية قانونيًا ما اتكملتش في ميعادها أو اتساب نصها. المدير بيتبلّغ.")) + "</p><ul>" +
    items.map((x, i) => "<li><b>" + e(_dyn(x.d.name || "")) + "</b><br><span>" + (x.over ? "🔴 " + e(t3("Süresi geçti (" + x.over + " gün)", "Overdue (" + x.over + " days)", "فات الموعد (" + x.over + " يوم)")) + (x.due ? " · " + e(t3("Son tarih ", "Due ", "آخر موعد ")) + e(_trecD(x.due)) : "") : "") + (x.part ? (x.over ? " · " : "") + "⏸ " + e(t3("Yarıda bıraktınız (%" + x.part + ")", "Left unfinished (" + x.part + "%)", "سبتوه ناقص (" + x.part + "%)")) : "") + '</span></li>').join("") +
    '</ul><div class="trec-wb"><button type="button" class="go" onclick="_trecGoTrain(' + items.length + ')">' + e(t3("Eğitime git", "Go to the training", "روح للتدريب")) + '</button><button type="button" onclick="document.getElementById(\'trec-warn\').remove()">' + e(t3("Şimdilik kapat", "Close for now", "اقفل دلوقتي")) + "</button></div></div>";
  window._trecWarnItems = items.map(x => x.d.id);
  document.body.appendChild(o);
}
function _trecGoTrain() {
  const w = document.getElementById("trec-warn"); if (w) w.remove();
  try { openDocumentLibrary("training_videos"); } catch (e) {}
  const id = (window._trecWarnItems || [])[0];
  setTimeout(() => { try { const i = (trainingVideosDocs || []).findIndex(d => String(d.id) === String(id)); if (i >= 0) openTrainingVideoPlayer(i, "training_videos"); } catch (e) {} }, 700);
}
function _trecAdminPopup(a) {
  if (!a || (!a.over.length && !a.part.length && !a.need.length) || !_trecWarnOnce("ems_trec_warned_admin")) return;
  const e = escHtml, names = r => r.slice(0, 6).map(x => e(x.name)).join(", ") + (r.length > 6 ? " +" + (r.length - 6) : "");
  const o = document.createElement("div"); o.id = "trec-warn"; o.setAttribute("role", "alertdialog");
  o.innerHTML = '<div class="trec-wbox"><div class="trec-wic">🎓</div><h3>' + e(t3("Zorunlu eğitim bilgilendirmesi", "Mandatory training notice", "إشعار التدريب الإلزامي")) + "</h3><ul>" +
    (a.over.length ? "<li><b>🔴 " + e(t3(a.over.length + " personel eğitimi süresinde tamamlamadı", a.over.length + " staff did not complete training on time", a.over.length + " موظف ما كمّلوش التدريب في ميعاده")) + "</b><br><span>" + names(a.over) + "</span></li>" : "") +
    (a.part.length ? "<li><b>⏸ " + e(t3(a.part.length + " personel eğitimi yarıda bıraktı", a.part.length + " staff left training unfinished", a.part.length + " موظف سابوا التدريب ناقص")) + "</b><br><span>" + names(a.part) + "</span></li>" : "") +
    (a.need.length ? "<li><b>📝 " + e(t3(a.need.length + " personel için yazılı uyarı gerekli (3 uyarıya rağmen tamamlamadı)", a.need.length + " staff need a written warning (not completed despite 3 warnings)", a.need.length + " موظف محتاجين إنذار كتابي (ما كمّلوش رغم 3 تنبيهات)")) + "</b><br><span>" + names(a.need) + "</span></li>" : "") +
    '</ul><div class="trec-wb"><button type="button" class="go" onclick="document.getElementById(\'trec-warn\').remove();openTrainingRecords()">' + e(t3("Eğitim Kayıtları'nı aç", "Open Training Records", "افتح سجلات التدريب")) + '</button><button type="button" onclick="document.getElementById(\'trec-warn\').remove()">' + e(t3("Kapat", "Close", "اقفل")) + "</button></div></div>";
  document.body.appendChild(o);
}
function _trecFlushPending() {
  const u = _trecUser(); if (!u) return;
  const pend = _trecPendGet().filter(r => String(r.email || "").toLowerCase() === u);
  if (!pend.length || !_trecLoaded) return;
  let add = 0;
  pend.forEach(r => { if (!trainingRecords.some(x => x.id === r.id)) { trainingRecords.push(r); add++; } });
  const rest = _trecPendGet().filter(r => String(r.email || "").toLowerCase() !== u);
  if (!add) { _trecPendSet(rest); return; }
  _trecSave().then(ok => { if (ok) _trecPendSet(rest); });
}
function _trecRefreshUI() {
  try { if (document.getElementById("trec-modal") && document.getElementById("trec-modal").classList.contains("open")) _trecRender(); } catch (e) {}
  try { if (currentDocLibraryStore === "training_videos" && document.getElementById("doc-library-grid") && typeof renderDocLibraryGrid === "function") renderDocLibraryGrid(); } catch (e) {}
  try { if (_trecCur && _trecCur.bits) _trecPaint(_trecCur); } catch (e) {}
}
// ── Kart rozeti ──
function _trecBadgeHtml(doc, storeKey) {
  if (storeKey !== "training_videos" || !doc) return "";
  const req = _trecRequired(doc);
  const adm = currentUserRole === "admin";
  let h = "";
  if (req) {
    _trecCloudStart();
    if (!currentUserIsNamedAccount) h += '<span class="trec-chip trec-wait">🔒 ' + escHtml(t3("Zorunlu eğitim: kayıt için giriş yapın", "Mandatory training: sign in to be recorded", "تدريب إلزامي: سجّل دخول عشان يتسجّل")) + "</span>";
    else if (_trecLoaded) {
      const m = _trecMine(_trecVKey(doc));
      if (!m && adm) h += '<span class="trec-chip trec-ok">✅ ' + escHtml(t3("Tamamlandı · yönetici muaf", "Completed · admin exempt", "اكتمل · المدير معفى")) + "</span>";
      else if (m) h += '<span class="trec-chip trec-ok">✅ ' + escHtml(t3("Tamamladınız", "Completed", "أكملت")) + " · " + escHtml(_trecDay(m.at)) + "</span>";
      else {
        const x = _trecSelfDue(doc), over = x && x.left < 0;
        h += '<span class="trec-chip ' + (over ? "trec-late" : "trec-wait") + '">' + (over ? "🔴 " : "⏳ ") + escHtml(t3("Zorunlu eğitim: henüz izlemediniz", "Mandatory training: not watched yet", "تدريب إلزامي: لسه ما شفتوش")) + "</span>";
        if (x) h += '<span class="trec-chip ' + (over ? "trec-late" : "trec-wait") + '">📅 ' + escHtml(_trecDueChip(doc)) + "</span>";
      }
    } else h += '<span class="trec-chip trec-wait">🎯 ' + escHtml(t3("Zorunlu eğitim", "Mandatory training", "تدريب إلزامي")) + "</span>";
  }
  if (adm && doc.id !== undefined) h += '<button type="button" class="trec-chip ' + (req ? "trec-on" : "trec-off") + '" onclick="event.stopPropagation();_trecToggle(' + JSON.stringify(String(doc.id)).replace(/"/g, "&quot;") + ')" title="' + escHtml(t3("Zorunlu eğitim işaretini aç/kapat (kapatırsanız bu video için kayıt tutulmaz)", "Toggle the mandatory training mark (when off, no record is kept for this video)", "شغّل/اقفل علامة التدريب الإلزامي (لو اتقفلت مفيش تسجيل للفيديو ده)")) + '">' + (req ? "☑ " + escHtml(t3("Zorunlu", "Mandatory", "إلزامي")) : "☐ " + escHtml(t3("Zorunlu değil (aç)", "Not mandatory (turn on)", "مش إلزامي (شغّله)"))) + "</button>";
  return h ? '<div class="trec-bd">' + h + "</div>" : "";
}
function _trecToggle(id) {
  const d = (trainingVideosDocs || []).find(x => String(x.id) === String(id)); if (!d) return;
  d.trackWatch = !_trecRequired(d);
  try { _saveDocLibraryOnly("training_videos"); } catch (e) {}
  try { if (typeof renderDocLibraryGrid === "function") renderDocLibraryGrid(); } catch (e) {}
  try { showEmsToast(d.trackWatch ? t3("🎯 Zorunlu eğitim olarak işaretlendi.", "🎯 Marked as mandatory training.", "🎯 اتعلّم تدريب إلزامي.") : t3("Zorunlu işareti kaldırıldı.", "Mandatory mark removed.", "اتشالت علامة الإلزامي.")); } catch (e) {}
}
// ── Oynatıcı takibi ──
const _trecBox = () => { let b = document.getElementById("trec-box"); if (!b) { const st = document.getElementById("tvp-stage"); if (!st || !st.parentNode) return null; b = document.createElement("div"); b.id = "trec-box"; st.parentNode.insertBefore(b, st); } return b; };
function _trecLsGet(vkey) { try { const o = JSON.parse(localStorage.getItem(_TREC_LS) || "{}"); return o[_trecUser() + "|" + vkey] || ""; } catch (e) { return ""; } }
function _trecLsSet(st) { try { const o = JSON.parse(localStorage.getItem(_TREC_LS) || "{}"); o[_trecUser() + "|" + st.vkey] = st.bits.join(""); localStorage.setItem(_TREC_LS, JSON.stringify(o)); } catch (e) {} }
function _trecDetach() { if (_trecCur) { try { if (_trecCur.bits) { _trecLsSet(_trecCur); _trecProgPush(_trecCur, true); } } catch (e) {} try { if (_trecCur.poll) clearInterval(_trecCur.poll); } catch (e) {} } _trecCur = null; }
const _trecMs = s => { s = Math.max(0, Math.floor(s)); return (s / 60 | 0) + ":" + String(s % 60).padStart(2, "0"); };
function _trecPrep(doc) {
  _trecDetach();
  const b0 = document.getElementById("trec-box"); if (b0) b0.remove();
  if (!_trecRequired(doc)) return null;
  const box = _trecBox(); if (!box) return null;
  if (!currentUserIsNamedAccount || !currentUserEmail) { box.className = "trec-bad"; box.innerHTML = "🔒 " + escHtml(t3("Bu zorunlu eğitimin kaydının tutulması için giriş yapmalısınız.", "You must sign in so that this mandatory training is recorded.", "لازم تسجّل دخول عشان التدريب الإلزامي ده يتسجّل.")); return null; }
  _trecCloudStart();
  const st = { doc: doc, vkey: _trecVKey(doc), v: null, bits: null, n: 0, last: null, jump: null, lsT: 0, finished: false, kind: _tvSource(doc).kind, poll: 0, dur: 0 };
  _trecCur = st;
  return st;
}
function _trecInit(st, dur) {
  if (st.bits || !isFinite(dur) || dur <= 0) return;
  st.dur = dur; st.n = Math.max(1, Math.ceil(dur));
  const sv = _trecLsGet(st.vkey);
  st.bits = []; for (let i = 0; i < st.n; i++) st.bits[i] = sv && sv.length === st.n && sv[i] === "1" ? 1 : 0;
  _trecPaint(st);
}
// Ortak izleme mantığı: t = oynatma konumu (sn), playing = şu an gerçekten oynuyor mu / shared tracking: t = position (s), playing = actually playing now
function _trecTick(st, t, playing) {
  if (!st.bits || st.finished) return;
  if (playing && st.last !== null) { const d = t - st.last; if (d > 0 && d < 1.6) { for (let k = Math.floor(st.last); k < Math.floor(t); k++) if (k >= 0 && k < st.n) st.bits[k] = 1; } else if (d >= 1.6) st.jump = { from: st.last, to: t }; }
  st.last = playing ? t : null;
  if (st.jump && st.bits.slice(Math.floor(st.jump.from), Math.ceil(st.jump.to)).every(x => x)) st.jump = null;
  const now = Date.now(); if (now - st.lsT > 4000) { st.lsT = now; _trecLsSet(st); }
  _trecProgPush(st, false);
  _trecPaint(st);
}
function _trecEnded(st) { if (!st.bits) return; st.bits[st.n - 1] = 1; st.last = null; _trecLsSet(st); _trecFinish(st); }
function _trecAttach(doc, v) {
  const st = _trecPrep(doc); if (!st || !v) return;
  st.v = v; const box = _trecBox();
  if (v.readyState >= 1) _trecInit(st, v.duration); else { box.innerHTML = "…"; v.addEventListener("loadedmetadata", () => _trecInit(st, v.duration)); }
  v.addEventListener("seeking", () => { if (!st.bits) return; const t = v.currentTime; if (st.last !== null && t - st.last > 1.6) st.jump = { from: st.last, to: t }; st.last = null; _trecPaint(st); });
  v.addEventListener("ratechange", () => { if (v.playbackRate > 1) { v.playbackRate = 1; try { showEmsToast(t3("Zorunlu eğitimde hızlandırma kapalıdır.", "Speeding up is disabled in mandatory training.", "التسريع مقفول في التدريب الإلزامي."), 2500); } catch (e) {} } });
  v.addEventListener("timeupdate", () => _trecTick(st, v.currentTime, !v.paused && !v.seeking));
  v.addEventListener("pause", () => { if (st.bits) { st.last = null; _trecLsSet(st); _trecProgPush(st, true); } });
  v.addEventListener("playing", () => { st.last = v.currentTime; });
  v.addEventListener("ended", () => _trecEnded(st));
}
// YouTube: resmî IFrame Player API ile oynatma konumu ve durumu izlenir / YouTube: watched via the official IFrame Player API
let _trecYtP = null;
function _trecYtApi() {
  if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
  if (_trecYtP) return _trecYtP;
  _trecYtP = new Promise((res, rej) => {
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { try { prev && prev(); } catch (e) {} res(window.YT); };
    const sc = document.createElement("script"); sc.src = "https://www.youtube.com/iframe_api"; sc.onerror = () => { _trecYtP = null; rej(new Error("yt")); };
    document.head.appendChild(sc);
    setTimeout(() => { if (!(window.YT && window.YT.Player)) { _trecYtP = null; rej(new Error("yt timeout")); } }, 9000);
  });
  return _trecYtP;
}
function _trecAttachYT(doc, iframe) {
  const st = _trecPrep(doc); if (!st || !iframe) return;
  const box = _trecBox(); box.innerHTML = "…";
  _trecYtApi().then(YT => {
    if (_trecCur !== st) return;
    let pl = null;
    const start = () => { try { _trecInit(st, pl.getDuration()); } catch (e) {} };
    pl = new YT.Player(iframe, { events: {
      onReady: start,
      onStateChange: e => { if (_trecCur !== st) return; if (e.data === 0) _trecEnded(st); else if (e.data !== 1) { st.last = null; if (st.bits) { _trecLsSet(st); _trecProgPush(st, true); } } else st.last = null; },
      onPlaybackRateChange: e => { try { if (e.data > 1) { pl.setPlaybackRate(1); showEmsToast(t3("Zorunlu eğitimde hızlandırma kapalıdır.", "Speeding up is disabled in mandatory training.", "التسريع مقفول في التدريب الإلزامي."), 2500); } } catch (x) {} }
    } });
    st.player = pl;
    st.poll = setInterval(() => {
      if (_trecCur !== st) { clearInterval(st.poll); return; }
      try { if (!st.bits) start(); const ps = pl.getPlayerState(); if (st.bits && ps === 1) _trecTick(st, pl.getCurrentTime(), true); } catch (e) {}
    }, 500);
  }).catch(() => { if (_trecCur === st) _trecDeclare(st, "yt"); });
}
// Takip edilemeyen gömülü videolar için "izledim" beyanı (30 sn sonra açılır) / "I watched it" declaration for embeds that cannot be tracked (unlocks after 30 s)
function _trecDeclareAttach(doc) {
  const st = _trecPrep(doc); if (!st) return;
  _trecDeclare(st, st.kind);
}
function _trecDeclare(st, kind) {
  const box = _trecBox(); if (!box || _trecCur !== st) return;
  if (_trecLoaded && _trecMine(st.vkey)) { box.className = "trec-done"; const m = _trecMine(st.vkey); box.innerHTML = '<div class="trec-h">✅ ' + escHtml(t3("Bu zorunlu eğitimi tamamladınız", "You completed this mandatory training", "أكملت التدريب الإلزامي ده")) + "</div>" + escHtml(_trecDate(m.at) + " · " + (m.mode === "beyan" ? t3("beyan", "declaration", "إقرار") : t3("doğrulanmış izleme", "verified watching", "مشاهدة موثّقة"))); return; }
  st.declT0 = Date.now();
  box.className = "";
  const paint = () => {
    if (_trecCur !== st) return;
    const left = Math.max(0, 30 - Math.floor((Date.now() - st.declT0) / 1000));
    box.innerHTML = '<div class="trec-h">🎯 ' + escHtml(t3("Zorunlu eğitim", "Mandatory training", "تدريب إلزامي")) + '</div><div class="trec-sm">' + escHtml(t3("Bu videonun izlenmesi otomatik doğrulanamıyor. Videoyu sonuna kadar izledikten sonra aşağıdaki beyanı onaylayın; kaydınız \"beyan\" olarak tutulur.", "Watching this video cannot be verified automatically. After watching it to the end, confirm the declaration below; your record is stored as a \"declaration\".", "مشاهدة الفيديو ده مش بتتأكد أوتوماتيك. بعد ما تشوفه للآخر أكّد الإقرار اللي تحت؛ سجلّك بيتحفظ كـ\"إقرار\".")) + '</div><button type="button" ' + (left ? "disabled style=\"opacity:.55\"" : "") + ' onclick="_trecDeclareDone()">' + escHtml(left ? t3("Beyan " + left + " sn sonra açılır", "Declaration unlocks in " + left + " s", "الإقرار بيفتح بعد " + left + " ث") : t3("✔ Eğitimi sonuna kadar izledim ve anladım", "✔ I watched the training to the end and understood it", "✔ شفت التدريب للآخر وفهمته")) + "</button>";
    if (left) setTimeout(paint, 1000);
  };
  paint();
}
function _trecDeclareDone() {
  const st = _trecCur; if (!st) return;
  if (_trecLoaded && _trecMine(st.vkey)) return;
  const rec = { id: "tr" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), vkey: st.vkey, vname: String(st.doc.name || ""), email: String(currentUserEmail || ""), name: String(currentUserName || currentUserEmail || ""), at: new Date().toISOString(), sec: 0, dur: 0, pct: 100, mode: "beyan" };
  _trecRecordSave(st, rec);
}
function _trecRecordSave(st, rec) {
  const box = _trecBox(); if (!box) return;
  trainingRecords.push(rec);
  try { delete trainingProgress[_trecPK(_trecUser(), rec.vkey)]; } catch (e) {}
  box.className = "trec-done";
  box.innerHTML = '<div class="trec-h">✅ ' + escHtml(t3("Eğitimi tamamladınız", "You completed the training", "أكملت التدريب")) + "</div>" + escHtml(rec.name + " · " + rec.email) + "<br>" + escHtml(_trecDate(rec.at) + (rec.mode === "beyan" ? " · " + t3("beyan", "declaration", "إقرار") : " · " + _trecDur(rec.sec) + " (%100)")) + "<br><b>" + escHtml(t3("Kaydınız tutuluyor…", "Saving your record…", "بيتسجّل…")) + "</b>";
  _trecSave().then(ok => {
    if (_trecCur !== st) { if (!ok) _trecPendSet(_trecPendGet().concat([rec])); return; }
    if (ok) { try { showEmsToast(t3("✅ Eğitim kaydınız tutuldu.", "✅ Your training record was saved.", "✅ تم حفظ سجل تدريبك.")); } catch (e) {} if (st.bits) _trecPaint(st); else _trecDeclare(st, st.kind); }
    else { _trecPendSet(_trecPendGet().concat([rec])); box.className = "trec-bad"; box.innerHTML = '<div class="trec-h">⚠ ' + escHtml(t3("Kayıt buluta yazılamadı", "The record could not be saved to the cloud", "السجل ما اتحفظش على السحابة")) + "</div>" + escHtml(t3("Eğitimi tamamladınız; internet gelince kaydınız otomatik gönderilecek. Sorun sürerse yöneticiye bildirin.", "You completed the training; your record will be sent automatically when you are online. If it persists, tell the administrator.", "أكملت التدريب؛ السجل هيتبعت لوحده لما النت يرجع. لو المشكلة فضلت بلّغ المدير.")); }
  }).catch(() => { _trecPendSet(_trecPendGet().concat([rec])); });
}
function _trecStat(st) { const w = st.bits.reduce((a, x) => a + x, 0), miss = st.n - w; return { w: w, miss: miss, pct: miss === 0 ? 100 : Math.min(99, Math.floor(w * 100 / st.n)) }; }
function _trecPaint(st) {
  const box = _trecBox(); if (!box || !st.bits || _trecCur !== st) return;
  const mine = _trecLoaded ? _trecMine(st.vkey) : null;
  if (mine) {
    box.className = "trec-done";
    box.innerHTML = '<div class="trec-h">✅ ' + escHtml(t3("Bu zorunlu eğitimi tamamladınız", "You completed this mandatory training", "أكملت التدريب الإلزامي ده")) + "</div>" + escHtml(_trecDate(mine.at)) + " · " + escHtml(mine.mode === "beyan" ? t3("beyan", "declaration", "إقرار") : _trecDur(mine.sec)) + "<br>" + escHtml(t3("Kaydınız saklanıyor; isterseniz tekrar izleyebilirsiniz.", "Your record is stored; you may watch again.", "تسجيلك محفوظ، ممكن تشوفه تاني."));
    return;
  }
  const s = _trecStat(st);
  box.className = "";
  let h = '<div class="trec-row"><span class="trec-h">🎯 ' + escHtml(t3("Zorunlu eğitim", "Mandatory training", "تدريب إلزامي")) + " · %" + s.pct + '</span><div class="trec-bar"><i style="width:' + s.pct + '%"></i></div></div><div class="trec-sm">' +
    escHtml(t3("Kaydınız için eğitimin tamamı (%100) izlenmelidir; ileri sarma ve atlanan bölümler sayılmaz.", "To be recorded the whole training (100%) must be watched; skipping and fast-forward do not count.", "عشان يتسجّل لازم تشوف التدريب كله (100%)؛ التقديم والتخطّي مش بيتحسبوا.")) + "</div>";
  if (st.jump) h += '<div class="trec-warn">⚠ ' + escHtml(t3("Bir bölümü atladınız", "You skipped a part", "تخطّيت جزء")) + " (" + _trecMs(st.jump.from) + " – " + _trecMs(st.jump.to) + "). " + escHtml(t3("Bu bölüm izlenmedi sayılır; geri dönüp izleyin.", "It counts as not watched; go back and watch it.", "الجزء ده مش متحسب، ارجع شوفه.")) + "</div>";
  const dc = _trecDueChip(st.doc); if (dc) h += '<div class="trec-sm" style="font-weight:800' + (_trecSelfDue(st.doc).left < 0 ? ";color:#FCA5A5" : "") + '">📅 ' + escHtml(dc) + "</div>";
  box.innerHTML = h;
}
function _trecResume() {
  const st = _trecCur; if (!st || !st.bits) return; const k = st.bits.indexOf(0); st.finished = false;
  if (st.player) { try { if (k >= 0) st.player.seekTo(k, true); st.player.playVideo(); } catch (e) {} }
  else { if (k >= 0) { try { st.v.currentTime = k; } catch (e) {} } try { st.v.play(); } catch (e) {} }
  _trecPaint(st);
}
function _trecFinish(st) {
  const box = _trecBox(); if (!box) return;
  const s = _trecStat(st);
  if (s.miss > 1) {
    st.finished = false;
    box.className = "trec-bad";
    box.innerHTML = '<div class="trec-h">⏳ ' + escHtml(t3("Eğitim henüz tamamlanmadı", "The training is not completed yet", "التدريب لسه ما خلصش")) + " (%" + s.pct + ")</div>" + escHtml(t3("Atlanan bölümleri izleyin; kayıt ancak eğitimin tamamı izlenince tutulur.", "Watch the skipped parts; the record is stored only when the whole training is watched.", "شوف الأجزاء المتخطّاة، التسجيل بيتعمل بس لما تشوف التدريب كله.")) + '<br><button type="button" onclick="_trecResume()">' + escHtml(t3("Kaldığım yerden izle", "Continue where I left off", "كمّل من اللي وقفت عنده")) + "</button>";
    return;
  }
  st.finished = true;
  if (_trecLoaded && _trecMine(st.vkey)) { _trecPaint(st); return; }
  _trecRecordSave(st, { id: "tr" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), vkey: st.vkey, vname: String(st.doc.name || ""), email: String(currentUserEmail || ""), name: String(currentUserName || currentUserEmail || ""), at: new Date().toISOString(), sec: Math.round(s.w), dur: Math.round(st.dur || st.n), pct: 100, mode: "izleme" });
}
// ── Yönetici ekranı ──
const _trecUI = { vkey: "", tab: "done", q: "", users: null, loading: false };
function _trecActiveUsers() {
  return (_trecUI.users || []).filter(u => u && u.email && !_isAdminEmail(u.email) && u.disabled !== true && (u.approved === true || Array.isArray(u.departments) && u.departments.length > 0)).map(u => ({ email: String(u.email).toLowerCase(), name: u.displayName || u.email, created: u.createdAt || "", dept: Array.isArray(u.departments) ? u.departments.map(x => typeof x === "string" ? x : (x && (x.name || x.key)) || "").filter(Boolean).join(", ") : "" }));
}
function openTrainingRecords() {
  if (currentUserRole !== "admin") { try { showEmsToast(t3("Bu ekranı yalnız yönetici görür.", "Only the administrator can see this screen.", "الشاشة دي للمدير بس.")); } catch (e) {} return; }
  _trecCloudStart();
  try { saveLastView("trainingRecords", {}); } catch (e) {}
  let m = document.getElementById("trec-modal");
  if (!m) { m = document.createElement("div"); m.id = "trec-modal"; m.addEventListener("click", e => { if (e.target === m) closeTrainingRecords(); }); document.body.appendChild(m); }
  m.classList.add("open"); document.body.style.overflow = "hidden";
  if (!_trecUI.users && !_trecUI.loading && FIREBASE_ENABLED && fbDb) {
    _trecUI.loading = true;
    fbDb.collection("users").get().then(snap => { const a = []; snap.forEach(d => a.push({ uid: d.id, ...d.data() })); _trecUI.users = a; _trecUI.loading = false; _trecRender(); }).catch(e => { _trecUI.users = []; _trecUI.loading = false; console.error("Kullanıcı listesi okuma hatası:", e); _trecRender(); });
  }
  _trecRender();
}
function closeTrainingRecords() { const m = document.getElementById("trec-modal"); if (m) m.classList.remove("open"); document.body.style.overflow = ""; }
function _trecRows() {
  const vk = _trecUI.vkey, users = _trecActiveUsers(), recs = trainingRecords.filter(r => r.vkey === vk), days = _trecDays(vk), now = new Date();
  const byEmail = {}; recs.forEach(r => { const k = String(r.email || "").toLowerCase(); if (!byEmail[k] || r.at < byEmail[k].at) byEmail[k] = r; });
  const uMap = {}; users.forEach(u => { uMap[u.email] = u; });
  const mk = (k, u, r) => { const start = _trecStartOf(k, u.created), due = _trecDueOf(start, days); return { start: start, due: due }; };
  const done = Object.keys(byEmail).map(k => { const r = byEmail[k], u = uMap[k] || {}, x = mk(k, u, r); const late = x.due && new Date(r.at) > x.due ? Math.ceil((new Date(r.at) - x.due) / 86400000) : 0; return { id: r.id, name: u.name || r.name || k, email: k, dept: u.dept || "", at: r.at, sec: r.sec, vname: r.vname, mode: r.mode || "izleme", ok: true, start: x.start, due: x.due, late: late, over: 0 }; }).sort((a, b) => String(b.at).localeCompare(String(a.at)));
  const miss = users.filter(u => !byEmail[u.email]).map(u => { const x = mk(u.email, u, null); const over = x.due && now > x.due ? Math.floor((now - x.due) / 86400000) + 1 : 0; const pg = _trecProg(u.email, vk); return { pg: pg && pg.p > 0 ? pg.p : 0, warn: trainingWarn[u.email.replace(/[^a-z0-9]/g, "_")] || null, id: "", name: u.name, email: u.email, dept: u.dept, at: "", sec: 0, vname: "", ok: false, start: x.start, due: x.due, late: 0, over: over, left: x.due && !over ? Math.ceil((x.due - now) / 86400000) : null }; }).sort((a, b) => (b.over - a.over) || a.name.localeCompare(b.name, "tr"));
  return { done: done, miss: miss, over: miss.filter(r => r.over > 0), days: days, total: users.length + done.filter(d => !uMap[d.email]).length };
}
function _trecRender() {
  const m = document.getElementById("trec-modal"); if (!m || !m.classList.contains("open")) return;
  const vids = (trainingVideosDocs || []).filter(_trecRequired);
  if (vids.length > 1 && (!_trecUI.vkey || _trecUI.vkey === "*")) _trecUI.vkey = "*";
  else if (!_trecUI.vkey || !vids.some(d => _trecVKey(d) === _trecUI.vkey)) _trecUI.vkey = vids[0] ? _trecVKey(vids[0]) : "";
  if (_trecUI.vkey === "*") return _trecRenderAll(m, vids);
  const e = escHtml, cur = vids.find(d => _trecVKey(d) === _trecUI.vkey);
  const R = _trecRows(), q = _trecUI.q.toLowerCase();
  const list = (_trecUI.tab === "done" ? R.done : _trecUI.tab === "over" ? R.over : R.miss).filter(r => !q || (r.name + " " + r.email + " " + r.dept).toLowerCase().indexOf(q) >= 0);
  const pct = R.total ? Math.round(R.done.length * 100 / R.total) : 0;
  let h = '<div class="trec-win" id="trec-root"><div class="trec-top"><h3 id="trec-title">🎓 ' + e(t3("Eğitim Kayıtları", "Training Records", "سجلات التدريب")) + (cur ? " — " + e(_dyn(cur.name || "")) : "") + '</h3><button type="button" class="trec-x" onclick="closeTrainingRecords()" aria-label="Close">✕</button></div>';
  if (!vids.length) return void (m.innerHTML = h + '<div class="trec-tw"><div class="trec-empty">' + e(t3("Henüz zorunlu işaretli eğitim videosu yok. Akademi'de bir videonun altındaki \"Zorunlu yap\" düğmesini kullanın.", "No mandatory training video yet. Use the \"Make mandatory\" button under a video in the Academy.", "لسه مفيش فيديو تدريب إلزامي. استخدم زر \"خليه إلزامي\" تحت أي فيديو في الأكاديمية.")) + "</div></div></div>");
  h += '<div class="trec-tools">' + (vids.length > 1 ? '<select onchange="_trecUI.vkey=this.value;_trecRender()"><option value="*">' + e(t3("📚 Tüm zorunlu eğitimler (özet)", "📚 All mandatory trainings (summary)", "📚 كل التدريبات الإلزامية (ملخص)")) + "</option>" + vids.map(d => '<option value="' + e(_trecVKey(d)) + '"' + (_trecVKey(d) === _trecUI.vkey ? " selected" : "") + ">" + e(_dyn(d.name || "")) + "</option>").join("") + "</select>" : "") +
    '<button type="button" onclick="_trecPdf()">📄 ' + e(t3("PDF rapor", "PDF report", "تقرير PDF")) + '</button><button type="button" onclick="_trecCsv()">📊 Excel (CSV)</button><button type="button" onclick="_trecRemind()">✉️ ' + e(t3("İzlemeyenlere hatırlatma e-postası", "Reminder e-mail to those who have not watched", "إيميل تذكير للي ما شافوش")) + '</button><input type="search" placeholder="🔎 ' + e(t3("Ad / e-posta / bölüm ara…", "Search name / e-mail / department…", "ابحث بالاسم / الإيميل / القسم…")) + '" value="' + e(_trecUI.q) + '" oninput="_trecUI.q=this.value;_trecRender();var i=document.querySelector(\'#trec-modal .trec-tools input\');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}"></div>';
  const kp = (lab, val) => '<div class="customer-kpi"><div class="customer-kpi-label">' + e(lab) + '</div><div class="customer-kpi-val">' + e(String(val)) + "</div></div>";
  h += '<div id="trec-kpis" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-bottom:6px">' + kp(t3("Toplam personel", "Total staff", "إجمالي الموظفين"), R.total) + kp(t3("Tamamlayan", "Completed", "أكملوا"), R.done.length) + kp(t3("Henüz izlemeyen", "Not watched yet", "لسه ما شافوش"), R.miss.length) + (R.days ? '<div class="customer-kpi" style="--kc:#B91C1C"><div class="customer-kpi-label" style="color:#B91C1C">' + e(t3("Süresi geçen", "Overdue", "فات موعدهم")) + '</div><div class="customer-kpi-val" style="color:#B91C1C">' + R.over.length + "</div></div>" : "") + kp(t3("Tamamlama oranı", "Completion rate", "نسبة الإكمال"), "%" + pct) + "</div>";
  h += '<div class="trec-tabs"><button type="button" class="' + (_trecUI.tab === "done" ? "on" : "") + '" onclick="_trecUI.tab=\'done\';_trecRender()">✅ ' + e(t3("Tamamlayanlar", "Completed", "اللي أكملوا")) + " (" + R.done.length + ')</button><button type="button" class="' + (_trecUI.tab === "miss" ? "on" : "") + '" onclick="_trecUI.tab=\'miss\';_trecRender()">⏳ ' + e(t3("İzlemeyenler", "Not watched", "اللي ما شافوش")) + " (" + R.miss.length + ")</button>" + (R.days ? '<button type="button" class="' + (_trecUI.tab === "over" ? "on" : "") + '" style="' + (_trecUI.tab === "over" ? "" : "border-color:#B91C1C;color:#B91C1C") + '" onclick="_trecUI.tab=\'over\';_trecRender()">🔴 ' + e(t3("Süresi geçenler", "Overdue", "فات موعدهم")) + " (" + R.over.length + ")</button>" : "") + '<span style="margin-inline-start:auto;display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:700">' + e(t3("Süre (gün):", "Deadline (days):", "المهلة (يوم):")) + ' <input type="number" min="0" max="365" value="' + R.days + '" style="width:64px;border:1.5px solid #0f2a5c;border-radius:8px;padding:6px 8px;font-weight:700" onchange="_trecSetDays(this.value)" title="' + e(t3("İşe girişten itibaren gün; 0 = süresiz", "Days from hire date; 0 = no deadline", "أيام من تاريخ التعيين؛ 0 = من غير مهلة")) + '"></span></div>';
  h += '<div class="trec-tw"><table><thead><tr><th>#</th><th>' + e(t3("AD SOYAD", "NAME", "الاسم")) + "</th><th>" + e(t3("E-POSTA", "E-MAIL", "الإيميل")) + "</th><th>" + e(t3("BÖLÜM", "DEPARTMENT", "القسم")) + "</th><th>" + e(t3("İŞE GİRİŞ", "HIRE DATE", "تاريخ التعيين")) + "</th><th>" + e(t3("SON TARİH", "DUE DATE", "آخر موعد")) + "</th><th>" + e(t3("TAMAMLAMA", "COMPLETED", "تاريخ الإكمال")) + "</th><th>" + e(t3("İZLENEN", "WATCHED", "المُشاهَد")) + "</th><th>" + e(t3("DURUM", "STATUS", "الحالة")) + '</th></tr></thead><tbody id="trec-tbody">';
  if (_trecUI.loading) h += '<tr><td colspan="9" class="trec-empty">' + e(t3("Kullanıcı listesi yükleniyor…", "Loading the user list…", "بيحمّل قائمة المستخدمين…")) + "</td></tr>";
  else if (!list.length) h += '<tr><td colspan="9" class="trec-empty">' + e(_trecUI.tab === "done" ? t3("Henüz tamamlayan yok.", "No one has completed it yet.", "لسه محدش أكمل.") : t3("Herkes tamamlamış 🎉", "Everyone has completed it 🎉", "الكل أكمل 🎉")) + "</td></tr>";
  else list.forEach((r, i) => { h += '<tr' + (r.over ? ' style="background:#FEE2E2"' : "") + "><td>" + (i + 1) + "</td><td><b>" + e(r.name) + "</b>" + (r.ok ? ' <button type="button" class="trec-del" title="' + e(t3("Kaydı sil", "Delete record", "امسح السجل")) + '" onclick="_trecDelete(\'' + e(r.id) + '\')">🗑</button>' : "") + "</td><td>" + e(r.email) + "</td><td>" + e(r.dept || "—") + "</td><td>" + e(_trecD(r.start)) + ' <button type="button" class="trec-del" title="' + e(t3("İşe giriş tarihini düzenle", "Edit hire date", "عدّل تاريخ التعيين")) + '" onclick="_trecEditHire(\'' + e(r.email) + '\')">✎</button></td><td>' + e(_trecD(r.due)) + "</td><td>" + (r.ok ? e(_trecDate(r.at)) : "—") + "</td><td>" + (r.ok ? e(r.mode === "beyan" ? t3("Beyan", "Declaration", "إقرار") : _trecDur(r.sec) + " · %100") : "—") + "</td><td>" + (r.ok ? (r.mode === "beyan" ? "☑ " + e(t3("Beyan etti (doğrulanmadı)", "Declared (not verified)", "أقرّ (غير موثّق)")) : "✅ " + e(t3("Tamamladı", "Completed", "أكمل"))) : (r.over ? "🔴 " + e(t3("Süresi geçti (" + r.over + " gün)", "Overdue (" + r.over + " days)", "فات الموعد (" + r.over + " يوم)")) : "⏳ " + e(t3("Bekliyor", "Pending", "منتظر")) + (r.left != null ? " · " + e(t3(r.left + " gün kaldı", r.left + " days left", "فاضل " + r.left + " يوم")) : ""))) + (!r.ok && r.pg ? "<br>⏸ " + e(t3("Yarıda bıraktı (%" + r.pg + ")", "Left unfinished (" + r.pg + "%)", "ساب التدريب ناقص (" + r.pg + "%)")) : "") + (!r.ok && r.warn && (+r.warn.c || 0) >= _TREC_WARN_N && (r.over || r.pg) ? "<br>📝 " + e(t3("Yazılı uyarı gerekli", "Written warning needed", "محتاج إنذار كتابي")) + ' <button type="button" class="trec-del" title="' + e(t3("Yazılı uyarı formunu hazırla (bilgiler dolu)", "Prepare the written warning form (pre-filled)", "جهّز نموذج الإنذار الكتابي (مليان بالبيانات)")) + '" onclick="_trecWarnForm(\'' + e(r.email) + '\')">📄</button>' : "") + (!r.ok && r.warn ? "<br>🔔 " + e(t3("Girişte uyarıldı ×" + r.warn.c + " (son " + _trecD(new Date(r.warn.t)) + ")", "Warned at sign-in ×" + r.warn.c + " (last " + _trecD(new Date(r.warn.t)) + ")", "اتنبّه عند الدخول ×" + r.warn.c + " (آخر مرة " + _trecD(new Date(r.warn.t)) + ")")) : "") + (r.ok && r.late ? "<br>⚠ " + e(t3("Geç tamamladı (+" + r.late + " gün)", "Completed late (+" + r.late + " days)", "أكمل متأخر (+" + r.late + " يوم)")) : "") + "</td></tr>"; });
  h += '</tbody></table></div><div class="trec-note">' + e(t3("Kayıtlar değiştirilemez; yalnız yönetici silebilir. \"Tamamladı\" = video sonuna kadar izlenerek doğrulandı; \"Beyan\" = takip edilemeyen gömülü videoda çalışan izlediğini onayladı. Personel listesi Kullanıcı Yönetimi'nden gelir (onaylı ve pasif olmayan hesaplar).", "Records cannot be edited; only the administrator can delete them. \"Completed\" = watched to the end and verified; \"Declaration\" = the employee confirmed watching an embed that cannot be tracked. The staff list comes from User Management (approved, non-disabled accounts).", "السجلات متتعدلش؛ المدير بس يقدر يمسحها. \"أكمل\" = اتشاف للآخر وموثّق؛ \"إقرار\" = الموظف أكّد إنه شاف فيديو مش ممكن تتبّعه. قائمة الموظفين من إدارة المستخدمين (الحسابات المعتمدة وغير المعطّلة).")) + "</div></div>";
  m.innerHTML = h;
}
// Özet: her çalışanın tüm zorunlu eğitimlerdeki durumu / Summary: each employee's status across all mandatory trainings
function _trecRowsAll(vids) {
  const users = _trecActiveUsers(), now = new Date(), keys = vids.map(_trecVKey);
  const byU = {}; trainingRecords.forEach(r => { if (keys.indexOf(r.vkey) < 0) return; const k = String(r.email || "").toLowerCase(); (byU[k] = byU[k] || {})[r.vkey] = r; });
  const rows = users.map(u => {
    const dn = byU[u.email] || {}, missing = [], over = [], part = []; let lastAt = "";
    vids.forEach(d => {
      const vk = _trecVKey(d), r = dn[vk];
      if (r) { if (String(r.at) > lastAt) lastAt = r.at; return; }
      missing.push(_dyn(d.name || ""));
      const pg = _trecProg(u.email, vk); if (pg && pg.p > 0) part.push(_dyn(d.name || "") + " %" + pg.p);
      const days = _trecDays(vk), due = _trecDueOf(_trecStartOf(u.email, u.created), days);
      if (due && now > due) over.push(_dyn(d.name || ""));
    });
    const warn = trainingWarn[u.email.replace(/[^a-z0-9]/g, "_")] || null;
    return { name: u.name, email: u.email, dept: u.dept, start: _trecStartOf(u.email, u.created), done: vids.length - missing.length, total: vids.length, missing: missing, over: over, part: part, warn: warn, need: !!(warn && (+warn.c || 0) >= _TREC_WARN_N && (over.length || part.length)), lastAt: lastAt };
  });
  // Yönetici (zorunlu eğitimden muaf, kullanıcı kararı 02.11.2026): listede "Tamamlandı · yönetici muaf" olarak görünür; gerçek izleme kaydı OLUŞTURULMAZ /
  // The admin (exempt from mandatory training) shows as "Completed · admin exempt"; no real watch record is created
  { const _am = (_trecUI.users || []).find(u => u && _isAdminEmail(u.email));
    rows.push({ name: (_am && _am.displayName) || String(currentUserName || "Abdullah Baydoğan"), email: String(ADMIN_EMAIL).toLowerCase(), dept: t3("Yönetici", "Admin", "المدير"), start: null, done: vids.length, total: vids.length, missing: [], over: [], part: [], warn: null, need: false, lastAt: "", exempt: true }); }
  rows.sort((a, b) => (b.over.length - a.over.length) || (b.missing.length - a.missing.length) || a.name.localeCompare(b.name, "tr"));
  return { rows: rows, all: rows.filter(r => !r.missing.length), part: rows.filter(r => r.missing.length), over: rows.filter(r => r.over.length), partial: rows.filter(r => r.part.length), need: rows.filter(r => r.need) };
}
function _trecRenderAll(m, vids) {
  const e = escHtml, R = _trecRowsAll(vids), q = _trecUI.q.toLowerCase();
  const list = (_trecUI.tab === "done" ? R.all : _trecUI.tab === "over" ? R.over : _trecUI.tab === "half" ? R.partial : _trecUI.tab === "need" ? R.need : R.part).filter(r => !q || (r.name + " " + r.email + " " + r.dept).toLowerCase().indexOf(q) >= 0);
  const pct = R.rows.length ? Math.round(R.all.length * 100 / R.rows.length) : 0;
  const kp = (lab, val, red) => '<div class="customer-kpi"><div class="customer-kpi-label"' + (red ? ' style="color:#B91C1C"' : "") + ">" + e(lab) + '</div><div class="customer-kpi-val"' + (red ? ' style="color:#B91C1C"' : "") + ">" + e(String(val)) + "</div></div>";
  let h = '<div class="trec-win" id="trec-root"><div class="trec-top"><h3 id="trec-title">🎓 ' + e(t3("Eğitim Kayıtları — Tüm zorunlu eğitimler", "Training Records — All mandatory trainings", "سجلات التدريب — كل التدريبات الإلزامية")) + '</h3><button type="button" class="trec-x" onclick="closeTrainingRecords()" aria-label="Close">✕</button></div>';
  h += '<div class="trec-tools"><select onchange="_trecUI.vkey=this.value;_trecRender()"><option value="*" selected>' + e(t3("📚 Tüm zorunlu eğitimler (özet)", "📚 All mandatory trainings (summary)", "📚 كل التدريبات الإلزامية (ملخص)")) + "</option>" + vids.map(d => '<option value="' + e(_trecVKey(d)) + '">' + e(_dyn(d.name || "")) + "</option>").join("") + '</select><button type="button" onclick="_trecPdf()">📄 ' + e(t3("PDF rapor", "PDF report", "تقرير PDF")) + '</button><button type="button" onclick="_trecCsv()">📊 Excel (CSV)</button><button type="button" onclick="_trecRemind()">✉️ ' + e(t3("Eksiği olanlara hatırlatma e-postası", "Reminder e-mail to those with missing trainings", "إيميل تذكير للي عندهم تدريبات ناقصة")) + '</button><input type="search" placeholder="🔎 ' + e(t3("Ad / e-posta / bölüm ara…", "Search name / e-mail / department…", "ابحث بالاسم / الإيميل / القسم…")) + '" value="' + e(_trecUI.q) + '" oninput="_trecUI.q=this.value;_trecRender();var i=document.querySelector(\'#trec-modal .trec-tools input\');if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}"></div>';
  h += '<div id="trec-kpis" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-bottom:6px">' + kp(t3("Zorunlu eğitim sayısı", "Mandatory trainings", "عدد التدريبات الإلزامية"), vids.length) + kp(t3("Toplam personel", "Total staff", "إجمالي الموظفين"), R.rows.length) + kp(t3("Hepsini tamamlayan", "Completed all", "أكملوا الكل"), R.all.length) + kp(t3("Eksiği olan", "With missing", "عندهم نقص"), R.part.length) + kp(t3("Süresi geçen", "Overdue", "فات موعدهم"), R.over.length, true) + kp(t3("Yarıda bırakan", "Left unfinished", "سابوا ناقص"), R.partial.length, true) + kp(t3("Yazılı uyarı gerekli", "Written warning needed", "محتاج إنذار كتابي"), R.need.length, true) + kp(t3("Tamamlama oranı", "Completion rate", "نسبة الإكمال"), "%" + pct) + "</div>";
  h += '<div class="trec-tabs"><button type="button" class="' + (_trecUI.tab === "done" ? "on" : "") + '" onclick="_trecUI.tab=\'done\';_trecRender()">✅ ' + e(t3("Hepsini tamamlayanlar", "Completed all", "اللي أكملوا الكل")) + " (" + R.all.length + ')</button><button type="button" class="' + (_trecUI.tab === "miss" ? "on" : "") + '" onclick="_trecUI.tab=\'miss\';_trecRender()">⏳ ' + e(t3("Eksiği olanlar", "With missing", "عندهم نقص")) + " (" + R.part.length + ')</button><button type="button" class="' + (_trecUI.tab === "over" ? "on" : "") + '" style="' + (_trecUI.tab === "over" ? "" : "border-color:#B91C1C;color:#B91C1C") + '" onclick="_trecUI.tab=\'over\';_trecRender()">🔴 ' + e(t3("Süresi geçenler", "Overdue", "فات موعدهم")) + " (" + R.over.length + ')</button><button type="button" class="' + (_trecUI.tab === "half" ? "on" : "") + '" style="' + (_trecUI.tab === "half" ? "" : "border-color:#B91C1C;color:#B91C1C") + '" onclick="_trecUI.tab=\'half\';_trecRender()">⏸ ' + e(t3("Yarıda bırakanlar", "Left unfinished", "سابوا ناقص")) + " (" + R.partial.length + ')</button><button type="button" class="' + (_trecUI.tab === "need" ? "on" : "") + '" style="' + (_trecUI.tab === "need" ? "" : "border-color:#B91C1C;color:#B91C1C") + '" onclick="_trecUI.tab=\'need\';_trecRender()">📝 ' + e(t3("Yazılı uyarı gerekli", "Written warning needed", "محتاج إنذار كتابي")) + " (" + R.need.length + ")</button></div>";
  h += '<div class="trec-tw"><table><thead><tr><th>#</th><th>' + e(t3("AD SOYAD", "NAME", "الاسم")) + "</th><th>" + e(t3("E-POSTA", "E-MAIL", "الإيميل")) + "</th><th>" + e(t3("BÖLÜM", "DEPARTMENT", "القسم")) + "</th><th>" + e(t3("İŞE GİRİŞ", "HIRE DATE", "تاريخ التعيين")) + "</th><th>" + e(t3("TAMAMLANAN", "COMPLETED", "المُكتمل")) + "</th><th>" + e(t3("EKSİK EĞİTİMLER", "MISSING TRAININGS", "التدريبات الناقصة")) + "</th><th>" + e(t3("DURUM", "STATUS", "الحالة")) + '</th></tr></thead><tbody id="trec-tbody">';
  if (_trecUI.loading) h += '<tr><td colspan="8" class="trec-empty">' + e(t3("Kullanıcı listesi yükleniyor…", "Loading the user list…", "بيحمّل قائمة المستخدمين…")) + "</td></tr>";
  else if (!list.length) h += '<tr><td colspan="8" class="trec-empty">' + e(_trecUI.tab === "done" ? t3("Henüz hepsini tamamlayan yok.", "No one has completed all yet.", "لسه محدش أكمل الكل.") : t3("Bu listede kimse yok 🎉", "No one in this list 🎉", "مفيش حد في القائمة دي 🎉")) + "</td></tr>";
  else list.forEach((r, i) => { const miss = r.missing.length > 3 ? r.missing.slice(0, 3).join(", ") + " +" + (r.missing.length - 3) : r.missing.join(", "); h += '<tr' + (r.over.length ? ' style="background:#FEE2E2"' : "") + "><td>" + (i + 1) + "</td><td><b>" + e(r.name) + "</b>" + (r.need ? ' <button type="button" class="trec-del" title="' + e(t3("Yazılı uyarı formunu hazırla (bilgiler dolu)", "Prepare the written warning form (pre-filled)", "جهّز نموذج الإنذار الكتابي (مليان بالبيانات)")) + '" onclick="_trecWarnForm(\'' + e(r.email) + '\')">📄</button>' : "") + "</td><td>" + e(r.email) + "</td><td>" + e(r.dept || "—") + "</td><td>" + e(_trecD(r.start)) + ' <button type="button" class="trec-del" title="' + e(t3("İşe giriş tarihini düzenle", "Edit hire date", "عدّل تاريخ التعيين")) + '" onclick="_trecEditHire(\'' + e(r.email) + '\')">✎</button></td><td>' + r.done + " / " + r.total + "</td><td>" + e(miss || "—") + (r.part.length ? "<br>⏸ " + e(t3("Yarıda: ", "Unfinished: ", "ناقص: ") + r.part.slice(0, 2).join(", ")) : "") + "</td><td>" + (r.warn ? "🔔 ×" + r.warn.c + "<br>" : "") + (r.need ? "📝 " + e(t3("Yazılı uyarı gerekli", "Written warning needed", "محتاج إنذار كتابي")) + (r.warn && r.warn.f ? " (" + e(t3("form hazırlandı ", "form prepared ", "النموذج جاهز ")) + e(_trecD(new Date(r.warn.f))) + ")" : "") + "<br>" : "") + (r.over.length ? "🔴 " + e(t3("Süresi geçti (" + r.over.length + " eğitim)", "Overdue (" + r.over.length + " trainings)", "فات الموعد (" + r.over.length + " تدريب)")) : r.missing.length ? "⏳ " + e(t3("Eksik var", "Missing", "فيه نقص")) : "✅ " + e(r.exempt ? t3("Tamamlandı · yönetici muaf", "Completed · admin exempt", "اكتمل · المدير معفى") : t3("Tamamladı", "Completed", "أكمل"))) + "</td></tr>"; });
  h += '</tbody></table></div><div class="trec-note">' + e(t3("Tek bir eğitimin ayrıntısı (tarih, süre, beyan/izleme) için yukarıdan o eğitimi seçin. Bir videoyu kapsam dışı bırakmak için Akademi'de videonun altındaki \"Zorunlu\" işaretini kapatın.", "Select a training above for its details (date, duration, declaration/watching). To exempt a video, turn off its \"Mandatory\" mark under the video in the Academy.", "اختار تدريب من فوق لتفاصيله (التاريخ والمدة وإقرار/مشاهدة). لاستثناء فيديو اقفل علامة \"إلزامي\" تحته في الأكاديمية.")) + "</div></div>";
  m.innerHTML = h;
}
// Yazılı uyarı formunu kişinin bilgileriyle doldurup indirir (Formlar'daki EMS.İK.FRM.01.01 şablonundan) / downloads the written warning form pre-filled with the person's details (from the EMS.İK.FRM.01.01 template)
const _trecXml = v => String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
function _trecFillAfter(xml, label, val) {
  const re = new RegExp("<w:t[^>]*>" + label.replace(/[.*+?^${}()|[\]\\\/]/g, "\\$&") + "</w:t>"), m = re.exec(xml); if (!m) return xml;
  const end = xml.indexOf("</w:tc>", m.index), nxt = end < 0 ? -1 : xml.indexOf("<w:tc>", end), pend = nxt < 0 ? -1 : xml.indexOf("</w:p>", nxt); if (pend < 0) return xml;
  return xml.slice(0, pend) + '<w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Arial"/><w:sz w:val="19"/><w:szCs w:val="19"/></w:rPr><w:t xml:space="preserve">' + _trecXml(val) + "</w:t></w:r>" + xml.slice(pend);
}
async function _trecWarnForm(email) {
  if (currentUserRole !== "admin") return;
  const vids = (trainingVideosDocs || []).filter(_trecRequired), r = _trecRowsAll(vids).rows.find(x => x.email === String(email).toLowerCase());
  if (!r) return;
  try {
    await _ensureLibs(); if (typeof JSZip === "undefined") throw new Error("zip");
    const url = "formlar/" + [ "17. İnsan Kaynakları", "EMS.İK.FRM.01.01. Yazılı Uyarı Formu.docx" ].map(encodeURIComponent).join("/");
    const resp = await fetch(url, { cache: "no-store" }); if (!resp.ok) throw new Error("form");
    const zip = await JSZip.loadAsync(await resp.arrayBuffer());
    let xml = await zip.file("word/document.xml").async("string");
    const now = new Date(), W = r.warn || {};
    xml = _trecFillAfter(xml, "Ad Soyad", r.name);
    xml = _trecFillAfter(xml, "Bölüm / Görev", r.dept || "");
    xml = _trecFillAfter(xml, "İşe Giriş Tarihi", _trecD(r.start));
    xml = _trecFillAfter(xml, "Olay Tarihi / Saati", _trecDate(now.toISOString()));
    xml = _trecFillAfter(xml, "Yer / Bölüm", "NSCS Portalı · NSCS Akademi");
    const lines = [ "Zorunlu eğitim tamamlanmadı: " + r.missing.join(", ") + "." ];
    if (r.over.length) lines.push("Süresi geçen: " + r.over.join(", ") + ".");
    if (r.part.length) lines.push("Yarıda bırakılan: " + r.part.join(", ") + ".");
    lines.push("Portala girişte " + (W.c || _TREC_WARN_N) + " kez uyarıldı" + (W.t ? " (son: " + _trecD(new Date(W.t)) + ")" : "") + "; eğitim hâlâ tamamlanmadı.");
    const sumP = lines.map(l => '<w:p><w:pPr><w:spacing w:after="0"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Arial"/><w:sz w:val="19"/><w:szCs w:val="19"/></w:rPr><w:t xml:space="preserve">' + _trecXml(l) + "</w:t></w:r></w:p>").join("");
    const si = xml.indexOf("ملخص الواقعة"); if (si >= 0) { const pe = xml.indexOf("</w:p>", si) + 6; xml = xml.slice(0, pe) + sumP + xml.slice(pe); }
    xml = xml.replace("☒ Çalışanına bağırma, yüksek sesle hitap etme", "☐ Çalışanına bağırma, yüksek sesle hitap etme").replace("☐ Diğer: ______________________", "☒ Diğer: Zorunlu eğitimi süresinde tamamlamama");
    xml = xml.replace(/Yukarıda belirtilen olayda[^<]*/, _trecXml("Yukarıda belirtilen zorunlu eğitim(ler)i belirlenen sürede tamamlamadığınız veya yarıda bıraktığınız ve portala girişte yapılan üç uyarıya rağmen tamamlamadığınız tespit edilmiştir. Zorunlu eğitimlerin tamamlanması iş sağlığı ve güvenliği ile sosyal uygunluk mevzuatının ve EMS Disiplin Prosedürü'nün gereğidir. Bu form ile YAZILI UYARI verilmektedir. Eğitimin en kısa sürede ve en geç 3 gün içinde tamamlanması gerekmektedir; aksi halde Disiplin Prosedürü uyarınca daha ağır disiplin işlemi uygulanacaktır. Bu form personel dosyanıza konulacaktır."));
    xml = xml.replace(/تبيّن أنك[^<]*/, _trecXml("تبيّن أنك لم تُكمل التدريب الإلزامي في الموعد المحدد أو تركته ناقصًا، ولم تُكمله رغم ثلاثة تنبيهات عند الدخول إلى البوابة. إكمال التدريبات الإلزامية مطلوب بموجب لوائح السلامة والامتثال الاجتماعي وإجراءات الانضباط في EMS. بموجب هذا النموذج يُوجَّه لك إنذار كتابي، ويجب إكمال التدريب خلال 3 أيام على الأكثر، وإلا تُطبَّق إجراءات انضباطية أشد، ويُحفظ النموذج في ملفك الشخصي."));
    zip.file("word/document.xml", xml);
    const blob = await zip.generateAsync({ type: "blob", mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "EMS_Yazili_Uyari_" + String(r.name).replace(/[^A-Za-z0-9ÇĞİÖŞÜçğıöşü]+/g, "_") + "_" + now.toISOString().slice(0, 10) + ".docx"; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 800);
    const k = String(email).toLowerCase().replace(/[^a-z0-9]/g, "_"); trainingWarn[k] = Object.assign({}, trainingWarn[k] || { e: String(email).toLowerCase(), n: r.name, c: 0 }, { f: now.toISOString() });
    _trecSave(); _trecRender();
    try { showEmsToast(t3("📄 Yazılı uyarı formu hazırlandı ve indirildi.", "📄 The written warning form was prepared and downloaded.", "📄 نموذج الإنذار الكتابي اتجهّز واتنزّل.")); } catch (e) {}
  } catch (err) { console.error("[trec] form", err); alert(t3("Form hazırlanamadı. Formlar bölümünden 'Yazılı Uyarı Formu'nu elle indirip doldurabilirsiniz.", "The form could not be prepared. You can download 'Written Warning Form' from the Forms section and fill it in by hand.", "النموذج ما اتجهزش. ممكن تنزّل 'نموذج الإنذار الكتابي' من قسم النماذج وتملاه بإيدك.")); }
}
function _trecSetDays(v) {
  if (currentUserRole !== "admin") return;
  const n = Math.max(0, Math.min(365, parseInt(v, 10) || 0));
  trainingDays[_trecUI.vkey] = n;
  _trecSave().then(ok => { if (!ok) try { showEmsToast(t3("Süre buluta yazılamadı.", "The deadline could not be saved.", "المهلة ما اتحفظتش.")); } catch (e) {} });
  _trecRender();
}
function _trecEditHire(email) {
  if (currentUserRole !== "admin") return;
  const cur = _trecStartOf(email, (_trecUI.users || []).find(u => String(u.email || "").toLowerCase() === email)?.createdAt || "");
  const v = prompt(t3("İşe giriş tarihi (GG.AA.YYYY):", "Hire date (DD.MM.YYYY):", "تاريخ التعيين (يوم.شهر.سنة):"), cur ? cur.toLocaleDateString("tr-TR") : "");
  if (v === null) return;
  const m = /^\s*(\d{1,2})[.\/-](\d{1,2})[.\/-](\d{4})\s*$/.exec(v) || null, iso = m ? new Date(+m[3], +m[2] - 1, +m[1]) : /^\d{4}-\d{2}-\d{2}$/.test(v.trim()) ? new Date(v.trim() + "T00:00:00") : null;
  if (!iso || isNaN(iso)) { alert(t3("Geçersiz tarih. Örnek: 26.10.2026", "Invalid date. Example: 26.10.2026", "تاريخ غير صحيح. مثال: 26.10.2026")); return; }
  trainingHire[email] = iso.toISOString();
  _trecSave().then(ok => { if (!ok) try { showEmsToast(t3("Tarih buluta yazılamadı.", "The date could not be saved.", "التاريخ ما اتحفظش.")); } catch (e) {} });
  _trecRender();
}
function _trecDelete(id) {
  if (currentUserRole !== "admin") return;
  const r = trainingRecords.find(x => x.id === id); if (!r) return;
  if (!confirm(t3("Bu eğitim kaydı silinsin mi?\n", "Delete this training record?\n", "تمسح سجل التدريب ده؟\n") + (r.name || r.email) + " · " + _trecDate(r.at))) return;
  trainingRecords = trainingRecords.filter(x => x.id !== id);
  _trecSave().then(ok => { if (!ok) try { showEmsToast(t3("Silme buluta yazılamadı.", "The deletion could not be saved.", "المسح ما اتحفظش.")); } catch (e) {} });
  _trecRender();
}
function _trecPdf() {
  const root = document.getElementById("trec-root"); if (!root) return;
  const prev = _trecUI.q; root.classList.add("trec-pdf");
  try { exportGenericTablePDF({ icon: "🎓", titleId: "trec-title", kpiRowId: "trec-kpis", tbodyId: "trec-tbody", fallbackTitle: t3("Eğitim Kayıtları", "Training Records", "سجلات التدريب"), colWidths: _trecUI.vkey === "*" ? [4, 16, 20, 10, 10, 9, 21, 10] : [4, 15, 18, 10, 9, 9, 13, 10, 12], rowsPerPage: 18 }); } finally { setTimeout(() => root.classList.remove("trec-pdf"), 50); }
}
function _trecCsv() {
  if (_trecUI.vkey === "*") {
    const vids = (trainingVideosDocs || []).filter(_trecRequired), R = _trecRowsAll(vids);
    const rows = [[ t3("Ad Soyad", "Name", "الاسم"), t3("E-posta", "E-mail", "الإيميل"), t3("Bölüm", "Department", "القسم"), t3("İşe giriş", "Hire date", "تاريخ التعيين"), t3("Tamamlanan", "Completed", "المُكتمل"), t3("Eksik eğitimler", "Missing trainings", "التدريبات الناقصة"), t3("Durum", "Status", "الحالة") ]];
    R.rows.forEach(r => rows.push([ r.name, r.email, r.dept, _trecD(r.start), r.done + "/" + r.total, r.missing.join(" | "), r.over.length ? t3("Süresi geçti", "Overdue", "فات الموعد") : r.missing.length ? t3("Eksik var", "Missing", "فيه نقص") : r.exempt ? t3("Tamamlandı · yönetici muaf", "Completed · admin exempt", "اكتمل · المدير معفى") : t3("Tamamladı", "Completed", "أكمل") ]));
    const csv = "\ufeff" + rows.map(r => r.map(c => '"' + String(c == null ? "" : c).replace(/"/g, '""') + '"').join(";")).join("\r\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" })); a.download = "EMS_Egitim_Ozet_" + new Date().toISOString().slice(0, 10) + ".csv"; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    return;
  }
  const R = _trecRows(), rows = [[ t3("Ad Soyad", "Name", "الاسم"), t3("E-posta", "E-mail", "الإيميل"), t3("Bölüm", "Department", "القسم"), t3("İşe giriş", "Hire date", "تاريخ التعيين"), t3("Son tarih", "Due date", "آخر موعد"), t3("Eğitim", "Training", "التدريب"), t3("Tamamlama", "Completed", "تاريخ الإكمال"), t3("İzlenen", "Watched", "المُشاهَد"), t3("Durum", "Status", "الحالة") ]];
  const cur = (trainingVideosDocs || []).find(d => _trecVKey(d) === _trecUI.vkey), vn = cur ? _dyn(cur.name || "") : "";
  R.done.forEach(r => rows.push([ r.name, r.email, r.dept, _trecD(r.start), _trecD(r.due), vn, _trecDate(r.at), r.mode === "beyan" ? t3("Beyan", "Declaration", "إقرار") : _trecDur(r.sec) + " %100", r.mode === "beyan" ? t3("Beyan etti (doğrulanmadı)", "Declared (not verified)", "أقرّ (غير موثّق)") : t3("Tamamladı", "Completed", "أكمل") ]));
  R.miss.forEach(r => rows.push([ r.name, r.email, r.dept, _trecD(r.start), _trecD(r.due), vn, "", "", r.over ? t3("Süresi geçti (" + r.over + " gün)", "Overdue (" + r.over + " days)", "فات الموعد (" + r.over + " يوم)") : t3("Bekliyor", "Pending", "منتظر") ]));
  const csv = "﻿" + rows.map(r => r.map(c => '"' + String(c == null ? "" : c).replace(/"/g, '""') + '"').join(";")).join("\r\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" })); a.download = "EMS_Egitim_Kayitlari_" + new Date().toISOString().slice(0, 10) + ".csv"; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
function _trecRemind() {
  if (_trecUI.vkey === "*") {
    const A = _trecRowsAll((trainingVideosDocs || []).filter(_trecRequired)), L = _trecUI.tab === "over" ? A.over : _trecUI.tab === "half" ? A.partial : _trecUI.tab === "need" ? A.need : A.part;
    if (!L.length) { try { showEmsToast(t3("Eksiği olan kimse yok.", "No one has missing trainings.", "مفيش حد عنده نقص.")); } catch (e) {} return; }
    const subj = t3("Zorunlu eğitim hatırlatması", "Mandatory training reminder", "تذكير بالتدريبات الإلزامية");
    const body = t3("Merhaba,\n\nNSCS portalındaki NSCS Akademi bölümünde yasal olarak zorunlu eğitim videolarından tamamlamadığınız var. Lütfen giriş yapıp videoların tamamını izleyerek tamamlayın.\n\nPortal: https://portal.nscstr.com/\n\nTeşekkürler.", "Hello,\n\nThere are legally mandatory training videos you have not completed in the NSCS Academy section of the NSCS portal. Please sign in and complete them by watching the whole videos.\n\nPortal: https://portal.nscstr.com/\n\nThank you.", "أهلاً،\n\nعندك تدريبات إلزامية قانونيًا لسه ما أكملتهاش في قسم أكاديمية NSCS على بوابة NSCS. من فضلك سجّل دخول وأكملها بمشاهدة الفيديوهات كاملة.\n\nالبوابة: https://portal.nscstr.com/\n\nشكراً.");
    window.location.href = "mailto:?bcc=" + encodeURIComponent(L.map(r => r.email).join(";")) + "&subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(body);
    return;
  }
  const R = _trecRows(); if (_trecUI.tab === "over") R.miss = R.over;
  if (!R.miss.length) { try { showEmsToast(t3("Herkes eğitimi tamamlamış.", "Everyone has completed the training.", "الكل أكمل التدريب.")); } catch (e) {} return; }
  const cur = (trainingVideosDocs || []).find(d => _trecVKey(d) === _trecUI.vkey), vn = cur ? _dyn(cur.name || "") : "";
  const subj = t3("Zorunlu eğitim hatırlatması: ", "Mandatory training reminder: ", "تذكير بتدريب إلزامي: ") + vn;
  const body = t3("Merhaba,\n\nNSCS portalındaki NSCS Akademi bölümünde \"" + vn + "\" eğitimini henüz tamamlamadığınız görünüyor. Yasal olarak zorunlu bu eğitimi en kısa sürede, giriş yaparak ve videonun tamamını izleyerek tamamlamanızı rica ederiz.\n\nPortal: https://portal.nscstr.com/\n\nTeşekkürler.", "Hello,\n\nIt looks like you have not yet completed the \"" + vn + "\" training in the NSCS Academy section of the NSCS portal. Please complete this legally mandatory training as soon as possible by signing in and watching the whole video.\n\nPortal: https://portal.nscstr.com/\n\nThank you.", "أهلاً،\n\nواضح إنك لسه ما أكملتش تدريب \"" + vn + "\" في قسم أكاديمية NSCS على بوابة NSCS. من فضلك أكمل التدريب الإلزامي قانونيًا في أقرب وقت بتسجيل الدخول ومشاهدة الفيديو كامل.\n\nالبوابة: https://portal.nscstr.com/\n\nشكراً.");
  window.location.href = "mailto:?bcc=" + encodeURIComponent(R.miss.map(r => r.email).join(";")) + "&subject=" + encodeURIComponent(subj) + "&body=" + encodeURIComponent(body);
}
