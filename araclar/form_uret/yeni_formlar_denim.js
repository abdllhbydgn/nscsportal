// NSCS Form Arşivi biçiminde 2 yeni denim formu üretir (15.12.2026): yıkama reçete kartı + denim operasyon analizi/time study. Başka form değiştirilmez, birleştirilmez.
// Mevcut formlara dokunulmaz, hiçbiri birleştirilmez; her form "Edited (TR)" ve "Edited (EA)" (İngilizce + Arapça) sayfasıdır.
// Yapı ve çizim kodu yeni_formlar.js ile aynıdır (aşağıdaki "yardımcılar" bölümü oradan alınmıştır).
// Kullanım: node araclar/form_uret/yeni_formlar_2.js [kod-parçası] [çıktı-klasörü]
// Bu dosya araclar/form_uret/yeni_formlar_2_bas.js'den üretilir; elle değil, _bas dosyasını düzenleyip birleştirin.
const fs = require("fs"), path = require("path");
const ExcelJS = require("../../lib/exceljs.min.js");
const REPO = path.resolve(__dirname, "../..") + "/";
const T = (tr, en, ar) => [ tr, en, ar ];
const DATE = "15.12.2026";
const SIGN_DEFAULT = [ T("Hazırlayan", "Prepared By", "إعداد"), T("Kontrol Eden", "Checked By", "مراجعة"), T("Onaylayan", "Approved By", "اعتماد") ];
const PH_DATE = "…../…../……..", PH_TIME = "……:……";
// kısaltmalar
const Lb = (tr, en, ar, w) => [ T(tr, en, ar), w ];            // etiket hücresi
const Bl = w => [ "", w ];                                      // boş doldurma hücresi
const Ph = (v, w) => [ v, w ];                                  // yer tutucu hücre
const C = (tr, en, ar, w, x) => Object.assign({ t: T(tr, en, ar), w: w }, x || {});   // tablo sütunu
const G = (tr, en, ar, col) => Object.assign({ g: T(tr, en, ar) }, col);               // gruplu sütun
const PASS = T("Geçti", "Pass", "نجح"), FAIL = T("Kaldı", "Fail", "فشل");
const GENEL = { bar: T("GENEL BİLGİLER", "General Information", "معلومات عامة") };
const AQL_NOTU = T("Numune adedi ve kabul / ret sayıları portaldaki Kalite Kontrol > AQL Muayene tablosundan alınır.", "Sample size and accept / reject numbers are taken from the AQL Inspection table in the portal (Quality Control > AQL Inspection).", "حجم العينة وأرقام القبول / الرفض بتتاخد من جدول فحص AQL في البوابة (مراقبة الجودة > فحص AQL).");

const FORMS = [
  // 1 --- Yıkama reçete kartı ve kazan kayıt formu -------------------------------------
  { code: "NSCS.QA.FRM.04.09", file: "NSCS.QA.FRM.04.09. Yıkama Reçete Kartı ve Kazan Kayıt Formu", folder: "4. Yıkama Bölümü (ERTELENDİ)", mfolder: "Yıkama Bölümü (ERTELENDİ)", land: false,
    title: T("YIKAMA REÇETE KARTI VE KAZAN KAYIT FORMU", "WASH RECIPE CARD AND MACHINE LOG", "بطاقة وصفة الغسيل وسجل الماكينة"),
    body: [
      GENEL,
      { kv: [ [ Lb("Model / Sipariş no:", "Style / Order no:", "الموديل / رقم الأوردر:", 8), Bl(15), Lb("Müşteri:", "Customer:", "العميل:", 7), Bl(16) ],
               [ Lb("Reçete kodu:", "Recipe code:", "كود الوصفة:", 8), Bl(15), Lb("Versiyon (V):", "Version (V):", "النسخة (V):", 7), Bl(16) ],
               [ Lb("Kumaş partisi / gölge grubu:", "Fabric lot / shade group:", "دفعة القماش / مجموعة اللون:", 8), Bl(15), Lb("Yıkama adı:", "Wash name:", "اسم الغسلة:", 7), Bl(16) ],
               [ Lb("Makine no:", "Machine no:", "رقم الماكينة:", 8), Bl(7), Lb("Yük (kg):", "Load (kg):", "الحمولة (كجم):", 8), Bl(7), Lb("Adet:", "Qty:", "العدد:", 8), Bl(8) ],
               [ Lb("Tarih:", "Date:", "التاريخ:", 8), Ph(PH_DATE, 7), Lb("Vardiya:", "Shift:", "الوردية:", 8), Bl(7), Lb("Operatör:", "Operator:", "المشغل:", 8), Bl(8) ] ] },
      { bar: T("ISLAK İŞLEM REÇETESİ", "Wet Process Recipe", "وصفة المعالجة الرطبة") },
      { table: { rows: 12, rowH: 19, cols: [
        C("No", "No.", "م", 3, { num: true }), C("İşlem", "Step", "الخطوة", 9, { data: 0 }), C("Kimyasal / madde", "Chemical / material", "المادة الكيميائية", 10),
        C("Miktar (g/kg veya %)", "Amount (g/kg or %)", "الكمية (غ/كجم أو %)", 6), C("Flote oranı", "Liquor ratio", "نسبة المحلول", 4), C("Sıcaklık (°C)", "Temp. (°C)", "الحرارة (°م)", 4),
        C("Süre (dk)", "Time (min)", "الزمن (د)", 4), C("pH", "pH", "pH", 3), C("Not", "Note", "ملاحظة", 3) ],
        data: [
          [ T("Haşıl sökme", "Desizing", "إزالة النشا") ], [ T("Enzim / taş", "Enzyme / stone", "إنزيم / حجر") ], [ T("Ağartma / oksidasyon (varsa)", "Bleach / oxidation (if any)", "تبييض / أكسدة (إن وجد)") ],
          [ T("Durulama", "Rinse", "شطف") ], [ T("Nötralizasyon", "Neutralisation", "تعادل") ], [ T("Yumuşatıcı / fiksaj", "Softener / fixing", "تنعيم / تثبيت") ], [ T("Kurutma", "Drying", "تجفيف") ] ] } },
      { bar: T("KURU İŞLEMLER (varsa)", "Dry Treatments (if any)", "المعالجات الجافة (إن وجدت)") },
      { table: { rows: 5, rowH: 24, cols: [
        C("No", "No.", "م", 3, { num: true }), C("İşlem", "Treatment", "المعالجة", 12, { data: 0 }), C("Parametre / ayar", "Parameter / setting", "المعامل / الضبط", 17),
        C("Operatör", "Operator", "المشغل", 7), C("Not", "Note", "ملاحظة", 7) ],
        data: [
          [ T("El sıyırma / whiskers (araç, zımpara)", "Hand scraping / whiskers (tool, grit)", "كشط يدوي / شوارب (الأداة، الخشونة)") ],
          [ T("Lazer (dosya, güç %, hız, çözünürlük, geçiş)", "Laser (file, power %, speed, resolution, passes)", "ليزر (الملف، القدرة %، السرعة، الدقة، المرات)") ],
          [ T("PP sprey (g/l, miktar)", "PP spray (g/l, amount)", "رش البرمنجنات (غ/ل، الكمية)") ],
          [ T("Taşlama / yıpratma", "Grinding / distressing", "صنفرة / تآكل") ], [ T("Diğer", "Other", "أخرى") ] ] } },
      { bar: T("İLK YÜK KARŞILAŞTIRMASI (altın numuneye göre)", "First Load Comparison (against the golden sample)", "مقارنة الدفعة الأولى (بالعينة الذهبية)") },
      { table: { rows: 6, rowH: 19, cols: [
        C("No", "No.", "م", 3, { num: true }), C("Kontrol maddesi", "Check item", "بند الفحص", 19, { data: 0 }), C("Geçti", "Pass", "نجح", 4), C("Kaldı", "Fail", "فشل", 4), C("Not", "Note", "ملاحظة", 16) ],
        data: [
          [ T("Renk / ton", "Colour / shade", "اللون / الدرجة") ], [ T("Kontrast ve aşınma", "Contrast and abrasion", "التباين والتآكل") ], [ T("Tuşe (elle his)", "Hand feel", "ملمس القماش") ],
          [ T("Whiskers / petek deseni", "Whiskers / honeycomb pattern", "نقش الشوارب / العسلية") ], [ T("Hasar ve delik", "Damage and holes", "التلف والثقوب") ], [ T("Ölçüler (yıkama sonrası)", "Measurements (after wash)", "المقاسات (بعد الغسيل)") ] ] } },
      { kv: [ [ Lb("Yıkama başlangıç:", "Wash start:", "بداية الغسيل:", 9), Ph(PH_TIME, 8), Lb("Bitiş:", "End:", "النهاية:", 6), Ph(PH_TIME, 8), Lb("Karar:", "Decision:", "القرار:", 7), Bl(8) ] ] },
      { note: T("Yalnız onaylı reçete versiyonu kullanılır; her değişiklik yeni versiyon ve yeni ilk yük onayı gerektirir. Toplu yıkama ilk yük onayından önce başlamaz (SOP – Yıkama Reçete Yönetimi ve Altın Numune Onayı, EMS.SO.PRO.23.18).", "Only the approved recipe version is used; every change needs a new version and a new first load approval. Bulk washing does not start before the first load is approved (SOP – Wash Recipe Management and Golden Sample Approval, EMS.SO.PRO.23.18).", "لا تُستخدم إلا نسخة الوصفة المعتمدة، وأي تغيير يحتاج نسخة جديدة واعتماد دفعة أولى جديدة. ولا يبدأ الغسيل الكمي قبل اعتماد الدفعة الأولى (إجراء إدارة وصفات الغسيل واعتماد العينة الذهبية، EMS.SO.PRO.23.18)."), h: 30 },
      { sign: [ T("Hazırlayan (Yıkama Teknisyeni)", "Prepared By (Washing Technician)", "إعداد (فني الغسيل)"), T("Kontrol Eden (Kalite Kontrol)", "Checked By (Quality Control)", "مراجعة (مراقبة الجودة)"), T("Onaylayan (Yıkama Sorumlusu)", "Approved By (Washing Supervisor)", "اعتماد (مشرف الغسيل)") ] }
    ] },
  // 2 --- Denim operasyon analizi ve time study formu ----------------------------------
  { code: "NSCS.QA.FRM.03.17", file: "NSCS.QA.FRM.03.17. Denim Operasyon Analizi ve Time Study Formu", folder: "4. Dikimhane Bölümü", mfolder: "Dikimhane Bölümü", land: false,
    title: T("DENİM OPERASYON ANALİZİ VE TIME STUDY FORMU", "DENIM OPERATION ANALYSIS AND TIME STUDY FORM", "نموذج تحليل عمليات الدنيم ودراسة الوقت"),
    body: [
      GENEL,
      { kv: [ [ Lb("Model / Sipariş no:", "Style / Order no:", "الموديل / رقم الأوردر:", 8), Bl(15), Lb("Müşteri:", "Customer:", "العميل:", 7), Bl(16) ],
               [ Lb("Hat / bölüm:", "Line / section:", "الخط / القسم:", 8), Bl(15), Lb("Tarih:", "Date:", "التاريخ:", 7), Ph(PH_DATE, 16) ],
               [ Lb("Analizi yapan:", "Analyst:", "المحلل:", 8), Bl(15), Lb("Operasyon adedi:", "No. of operations:", "عدد العمليات:", 7), Bl(16) ],
               [ Lb("Hedef verimlilik (%):", "Target efficiency (%):", "الكفاءة المستهدفة (%):", 11), Bl(5), Lb("Günlük hedef (adet):", "Daily target (pcs):", "الهدف اليومي (قطعة):", 10), Bl(7), Lb("Vardiya (dk):", "Shift (min):", "الوردية (د):", 9), Bl(4) ] ] },
      { bar: T("OPERASYON ANALİZİ VE ZAMAN ETÜDÜ", "Operation Analysis and Time Study", "تحليل العمليات ودراسة الوقت") },
      { table: { rows: 22, rowH: 17, cols: [
        C("No", "No.", "م", 3, { num: true }), C("Operasyon", "Operation", "العملية", 10), C("Makine / aparat", "Machine / attachment", "الماكينة / الملحق", 6),
        G("Gözlenen çevrim süresi (sn)", "Observed cycle time (s)", "زمن الدورة المرصود (ث)", C("1", "1", "1", 3)), G("Gözlenen çevrim süresi (sn)", "Observed cycle time (s)", "زمن الدورة المرصود (ث)", C("2", "2", "2", 3)),
        G("Gözlenen çevrim süresi (sn)", "Observed cycle time (s)", "زمن الدورة المرصود (ث)", C("3", "3", "3", 3)), G("Gözlenen çevrim süresi (sn)", "Observed cycle time (s)", "زمن الدورة المرصود (ث)", C("4", "4", "4", 3)),
        G("Gözlenen çevrim süresi (sn)", "Observed cycle time (s)", "زمن الدورة المرصود (ث)", C("5", "5", "5", 3)),
        C("Ort. (sn)", "Avg. (s)", "المتوسط (ث)", 3), C("Tempo (%)", "Rating (%)", "التقييم (%)", 3), C("Pay (%)", "Allow. (%)", "السماح (%)", 3), C("SAM (dk)", "SAM (min)", "SAM (د)", 3) ] } },
      { kv: [ [ Lb("Toplam SAM (dk):", "Total SAM (min):", "إجمالي SAM (د):", 11), Bl(6), Lb("Saatlik hedef (adet):", "Hourly target (pcs):", "الهدف بالساعة (قطعة):", 13), Bl(6), Lb("Operatör:", "Operators:", "المشغلون:", 6), Bl(4) ] ] },
      { note: T("SAM (dk) = Ort. süre (sn) × Tempo ÷ 100 × (1 + Pay ÷ 100) ÷ 60. Saatlik hedef = 60 × Operatör sayısı × Verimlilik ÷ Toplam SAM. Pay: ihtiyaç, yorgunluk ve makine bekleme payıdır. Hat dengelemede en yüksek SAM'li operasyon darboğazdır; değerler sektör referansıdır, kendi etüt değerlerinizle değiştirilir.", "SAM (min) = Avg. time (s) × Rating ÷ 100 × (1 + Allowance ÷ 100) ÷ 60. Hourly target = 60 × Operators × Efficiency ÷ Total SAM. Allowance covers personal needs, fatigue and machine delay. In line balancing the operation with the highest SAM is the bottleneck; values are industry references and are replaced by your own study values.", "SAM (د) = المتوسط (ث) × التقييم ÷ 100 × (1 + السماح ÷ 100) ÷ 60. الهدف بالساعة = 60 × عدد المشغلين × الكفاءة ÷ إجمالي SAM. السماح يشمل الاحتياجات الشخصية والإجهاد وانتظار الماكينة. وفي موازنة الخط تكون العملية ذات أعلى SAM هي عنق الزجاجة، والقيم مرجعية للقطاع وتُستبدل بقيم دراستكم الخاصة."), h: 40 },
      { sign: [ T("Analizi Yapan", "Analysed By", "المحلل"), T("Kontrol Eden (Kalite Kontrol)", "Checked By (Quality Control)", "مراجعة (مراقبة الجودة)"), T("Onaylayan (Üretim Müdürü)", "Approved By (Production Manager)", "اعتماد (مدير الإنتاج)") ] }
    ] }
];


// Üst / alt grup formlarının ortak parçaları
const QC_KV = { kv: [ [ Lb("Model / Sipariş no:", "Style / Order no:", "الموديل / رقم الأوردر:", 8), Bl(15), Lb("Müşteri:", "Customer:", "العميل:", 6), Bl(17) ],
                      [ Lb("Renk:", "Colour:", "اللون:", 8), Bl(15), Lb("Beden:", "Size:", "المقاس:", 6), Bl(17) ],
                      [ Lb("Parti adedi:", "Lot qty:", "كمية الباتش:", 8), Bl(7), Lb("Numune adedi:", "Sample qty:", "حجم العينة:", 8), Bl(7), Lb("AQL seviyesi:", "AQL level:", "مستوى AQL:", 9), Bl(7) ],
                      [ Lb("Tarih:", "Date:", "التاريخ:", 8), Ph(PH_DATE, 15), Lb("Kontrol eden:", "Checked by:", "الفاحص:", 6), Bl(17) ] ] };
const QC_TOT = { kv: [ [ Lb("Toplam minör:", "Total minor:", "إجمالي الثانوي:", 9), Bl(5), Lb("Toplam majör:", "Total major:", "إجمالي الرئيسي:", 9), Bl(5), Lb("Toplam kritik:", "Total critical:", "إجمالي الحرج:", 9), Bl(9) ],
                       [ Lb("Kabul sayısı (AQL tablosu):", "Accept number (AQL table):", "رقم القبول (جدول AQL):", 14), Bl(5), Lb("Ret sayısı:", "Reject number:", "رقم الرفض:", 9), Bl(5), Lb("Karar:", "Decision:", "القرار:", 6), Bl(7) ] ] };
const QC_NOTE = { note: T("Hata sınıfları: Kritik = kullanıcının güvenliğini tehlikeye atan hata (kırık iğne, metal, keskin kenar), tek bile olsa ret. Majör = ürünü kullanılamaz veya satılamaz yapan hata. Minör = kullanımı etkilemeyen küçük görünüm hatası. " + AQL_NOTU[0] + " Ölçü kontrolü Kalite Güvence Ölçüm Formu'nda (EMS.QA.FRM.05.02) yapılır; bu form Kalite Kontrol Raporu'nun (EMS.QA.FRM.05.03) üst / alt grup ayrımlı sürümüdür ve onunla birlikte kullanılır.", "Defect classes: Critical = a defect that endangers the user's safety (broken needle, metal, sharp edge), rejection even if only one. Major = a defect that makes the product unusable or unsaleable. Minor = a small appearance defect that does not affect use. " + AQL_NOTU[1] + " Measurements are checked in the Quality Assurance Measurement Form (EMS.QA.FRM.05.02); this form is the tops / bottoms version of the Quality Control Report (EMS.QA.FRM.05.03) and is used together with it.", "فئات العيوب: حرج = عيب بيعرّض سلامة المستخدم للخطر (إبرة مكسورة، معدن، حافة حادة)، رفض حتى لو واحد. رئيسي = عيب بيخلي المنتج غير صالح للاستخدام أو البيع. ثانوي = عيب مظهر صغير ما بيأثرش على الاستخدام. " + AQL_NOTU[2] + " القياسات بتتفحص في نموذج قياس ضمان الجودة (EMS.QA.FRM.05.02)؛ والنموذج ده هو نسخة تقرير مراقبة الجودة (EMS.QA.FRM.05.03) مقسّمة علوي / سفلي وبيتستخدم معاه."), h: 52 };
FORMS.forEach(f => { f.body = f.body.map(b => b === "KV_QC" ? QC_KV : b === "TOT_QC" ? QC_TOT : b === "NOTE_QC" ? QC_NOTE : b); });

// Genişlik denetimi: her kv satırı ve tablo 46 sütuna tamamlanmalı
FORMS.forEach(f => f.body.forEach(b => {
  if (b.kv) b.kv.forEach((row, i) => { const s = row.reduce((a, x) => a + x[1], 0); if (s !== 46) throw new Error(f.code + " kv satır " + i + " toplam " + s); });
  if (b.table) { const s = b.table.cols.reduce((a, x) => a + x.w, 0); if (s !== 46) throw new Error(f.code + " tablo toplam " + s); }
}));

// ---- yardımcılar ----
const NC = 46;
const FONT = (sz, b, extra) => Object.assign({ name: "Calibri", size: sz, bold: !!b, color: { argb: "FF000000" } }, extra || {});
function setBorder(c, side, st) { c.border = Object.assign({}, c.border || {}, { [side]: { style: st, color: { argb: "FF000000" } } }); }
function rect(ws, r1, c1, r2, c2, o) {
  o = o || {};
  for (let r = r1; r <= r2; r++) for (let c = c1; c <= c2; c++) {
    const cell = ws.getCell(r, c);
    if (c === c1) setBorder(cell, "left", o.bl || "thin"); if (c === c2) setBorder(cell, "right", o.br || "thin");
    if (r === r1) setBorder(cell, "top", o.bt || "thin"); if (r === r2) setBorder(cell, "bottom", o.bb || "thin");
  }
  if (r2 > r1 || c2 > c1) ws.mergeCells(r1, c1, r2, c2);
  const m = ws.getCell(r1, c1);
  if (o.v !== undefined) m.value = o.v;
  m.font = FONT(o.sz || 10, o.b);
  m.alignment = { horizontal: o.h || "center", vertical: o.vt || "middle", wrapText: o.wrap !== false };
  if (o.fill) m.fill = { type: "pattern", pattern: "solid", fgColor: { argb: o.fill } };
}
const txt = (t, L) => L === 0 ? t[0] : (t[1] + "\n" + t[2]);
function build(wb, form, L, logoId) {
  const ws = wb.addWorksheet(L === 0 ? "Edited (TR)" : "Edited (EA)", { views: [ { showGridLines: false, zoomScale: 110 } ] });
  for (let c = 1; c <= NC; c++) ws.getColumn(c).width = 2.89;
  const ea = L === 1;
  // üst blok
  for (let r = 1; r <= 4; r++) ws.getRow(r).height = ea ? 18.75 : 15;
  rect(ws, 1, 1, 4, 5, { v: "" });
  ws.addImage(logoId, { tl: { col: 0.8122, row: 0.0977 }, br: { col: 4.99996, row: 3.99999 }, editAs: "oneCell" });
  const tl = txt(form.title, L); rect(ws, 1, 6, 4, 38, { v: tl, sz: ea ? 14 : (form.title[0].length > 34 ? 16 : 20), b: true });
  const meta = [ [ T("TARİH:", "DATE:", "التاريخ:"), PH_DATE ], [ T("FORM NO:", "FORM NUMBER:", "رقم النموذج:"), form.code ], [ T("YÜRÜRLÜK TARİHİ:", "PUBLIC. DATE:", "تاريخ النشر:"), DATE ], [ T("REV. TARİHİ:", "LAST MOD. DATE:", "تاريخ آخر تعديل:"), DATE ] ];
  meta.forEach((m, i) => { rect(ws, i + 1, 39, i + 1, 42, { v: txt(m[0], L), sz: 7, b: true, h: "right" }); rect(ws, i + 1, 43, i + 1, 46, { v: m[1], sz: 8, wrap: false }); });
  ws.getRow(5).height = 8; let r = 6;
  const bar = t => { ws.getRow(r).height = ea ? 24 : 16.5; rect(ws, r, 1, r, NC, { v: txt(t, L), sz: ea ? 10 : 11, b: true }); r++; };
  form.body.forEach(sec => {
    if (sec.bar) { bar(sec.bar); return; }
    if (sec.kv) { sec.kv.forEach(row => { ws.getRow(r).height = ea ? 28 : 18; let c = 1; row.forEach(([ v, w ], i) => { const lab = typeof v !== "string" && Array.isArray(v); rect(ws, r, c, r, c + w - 1, { v: lab ? txt(v, L) : v, sz: lab ? (ea ? 8 : 10) : 11, b: lab, h: lab ? "right" : "center" }); c += w; }); r++; }); return; }
    if (sec.table) {
      const tb = sec.table, cols = tb.cols, hasG = cols.some(x => x.g); const hr = r; ws.getRow(hr).height = ea ? 30 : 22; if (hasG) ws.getRow(hr + 1).height = ea ? 36 : 28;
      let c = 1; let i = 0;
      while (i < cols.length) {
        const col = cols[i];
        if (hasG && col.g) { let j = i, w = 0; while (j < cols.length && cols[j].g && txt(cols[j].g, 0) === txt(col.g, 0)) { w += cols[j].w; j++; } rect(ws, hr, c, hr, c + w - 1, { v: txt(col.g, L), sz: ea ? 8 : 9, b: true }); let cc = c; for (let k = i; k < j; k++) { rect(ws, hr + 1, cc, hr + 1, cc + cols[k].w - 1, { v: txt(cols[k].t, L), sz: ea ? 7 : 9, b: true }); cc += cols[k].w; } c += w; i = j; }
        else { rect(ws, hr, c, hasG ? hr + 1 : hr, c + col.w - 1, { v: txt(col.t, L), sz: ea ? 7 : 9, b: true }); c += col.w; i++; }
      }
      r = hr + (hasG ? 2 : 1);
      for (let n = 0; n < tb.rows; n++) {
        ws.getRow(r).height = tb.rowH; let cc = 1;
        cols.forEach(col => { let v = ""; if (col.num) v = n + 1; else if (col.data !== undefined && tb.data && tb.data[n]) { const d = tb.data[n][col.data]; v = Array.isArray(d) ? txt(d, L) : d; } else if (col.ph) v = col.ph; rect(ws, r, cc, r, cc + col.w - 1, { v: v, sz: (col.data !== undefined && ea) ? 8 : 10, h: col.data === 0 ? "left" : "center", wrap: true }); cc += col.w; });
        if (tb.data && tb.data[n] && ea) ws.getRow(r).height = Math.max(tb.rowH, 28);
        r++;
      }
      return;
    }
    if (sec.list) { const w = sec.list.w; for (let n = 1; n <= sec.list.n; n++) { ws.getRow(r).height = sec.list.rowH; rect(ws, r, 1, r, w, { v: n, sz: 10 }); rect(ws, r, w + 1, r, NC, { v: "", sz: 10 }); r++; } return; }
    if (sec.box) { ws.getRow(r).height = ea ? 28 : 16.5; rect(ws, r, 1, r, NC, { v: txt(sec.box.title, L), sz: ea ? 9 : 10, b: true }); r++; for (let n = 0; n < sec.box.rows; n++) ws.getRow(r + n).height = sec.box.rowH; rect(ws, r, 1, r + sec.box.rows - 1, NC, { v: "" }); r += sec.box.rows; return; }
    if (sec.note) { ws.getRow(r).height = (ea ? sec.h * 1.9 : sec.h); rect(ws, r, 1, r, NC, { v: txt(sec.note, L), sz: ea ? 8 : 9, h: "left", vt: "middle" }); r++; return; }
    if (sec.sign) {
      ws.getRow(r).height = ea ? 30 : 16.5; rect(ws, r, 1, r, NC, { v: txt(T("Kontrol Eden / Onaylayan", "Checked / Approved By", "تم الفحص / الاعتماد"), L), sz: 11, b: true, bb: "medium" }); r++;
      const n = sec.sign.length, base = Math.floor(NC / n), extra = NC - base * n; let c = 1;
      ws.getRow(r).height = ea ? 28 : 18; ws.getRow(r + 1).height = 40;
      sec.sign.forEach((s, i) => { const w = base + (i >= n - extra ? 1 : 0); rect(ws, r, c, r, c + w - 1, { v: txt(s, L), sz: ea ? 8 : 9, b: true }); rect(ws, r + 1, c, r + 1, c + w - 1, { v: "" }); c += w; });
      r += 2; return;
    }
  });
  // dış çerçeve (kalın)
  const last = r - 1;
  for (let c = 1; c <= NC; c++) { setBorder(ws.getCell(1, c), "top", "medium"); setBorder(ws.getCell(last, c), "bottom", "medium"); }
  for (let rr = 1; rr <= last; rr++) { setBorder(ws.getCell(rr, 1), "left", "medium"); setBorder(ws.getCell(rr, NC), "right", "medium"); }
  ws.pageSetup = { paperSize: 9, orientation: form.land ? "landscape" : "portrait", fitToPage: true, fitToWidth: 1, fitToHeight: 1, horizontalCentered: true, margins: { left: 0.7086614173228347, right: 0.7086614173228347, top: 0.7480314960629921, bottom: 0.7480314960629921, header: 0.31496062992125984, footer: 0.31496062992125984 } };
  ws.pageSetup.printArea = "A1:" + ws.getColumn(NC).letter + last;
  const hf = '&L&"arial"&8&K000000&BClassification:&B &KFF0000&BConfidential\\Genel';
  ws.headerFooter = { oddHeader: hf, evenHeader: hf, firstHeader: hf };
}
(async () => {
  const tpl = new ExcelJS.Workbook(); await tpl.xlsx.load(fs.readFileSync(REPO + "formlar/4. Dikimhane Bölümü/EMS.QA.FRM.03.02. QA_Kırık İğne Takip Formu.xlsx"));
  const logo = tpl.getImage(tpl.worksheets[0].getImages()[0].imageId);
  const only = process.argv[2] || ""; const outRoot = process.argv[3] || (REPO + "formlar/");
  const manifestPath = REPO + "formlar/manifest.json"; const man = JSON.parse(fs.readFileSync(manifestPath, "utf8")); let changed = false;
  for (const f of FORMS) {
    if (only && f.code.indexOf(only) < 0) continue;
    const wb = new ExcelJS.Workbook(); wb.creator = "NSCS"; const id = wb.addImage({ buffer: logo.buffer, extension: logo.extension || "jpeg" });
    build(wb, f, 0, id); build(wb, f, 1, id);
    const dir = outRoot + f.folder + "/"; fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(dir + f.file + ".xlsx", Buffer.from(await wb.xlsx.writeBuffer())); console.log("yazildi:", f.file);
    if (false && !man.some(x => x.name === f.file)) {
      const mf = f.mfolder || f.folder.replace(/^\d+\.\s*/, "");
      const sib = man.filter(x => x.folder === mf); const order = sib.length ? Math.max.apply(null, sib.map(x => x.order)) : 0;
      man.push({ code: f.file + ".xlsx", file: f.folder + "/" + f.file + ".xlsx", name: f.file, folder: mf, order: order, ext: "xlsx", rev: "yeni-2026-12-01-nscs2" }); changed = true;
    }
  }
  if (changed) fs.writeFileSync(manifestPath, JSON.stringify(man, null, 1) + "\n");
})().catch(e => { console.error("HATA", e); process.exit(1); });
