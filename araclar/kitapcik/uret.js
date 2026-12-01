// NSCS Üretim Kalite El Kitabı üreticisi (araclar/kitapcik): veri1.js + veri2.js verisinden. Kullanım: node uret.js; sonra Chrome ile PDF: chrome --headless=new --no-pdf-header-footer --print-to-pdf=çıktı.pdf dosya.html. Veriden TR / EN / AR HTML üretir (Chrome ile PDF'e çevrilir)
const fs = require("fs");
const SP = __dirname + "/";
const REPO = __dirname + "/../../";
const src = fs.readFileSync(SP + "veri1.js", "utf8") + fs.readFileSync(SP + "veri2.js", "utf8") + "; return QMS_STD;";
const STD0 = new Function(src)();
const V3 = new Function(fs.readFileSync(SP + "veri3.js", "utf8") + "; return { NEW_STD: NEW_STD, STAGES: STAGES, NEW_KEYS: NEW_KEYS };")();
const STD = STD0.concat(V3.NEW_STD), STAGES = V3.STAGES;
const CH = {}; STD.forEach(c => { CH[c.k] = c; });
const MAN = require(REPO + "prosedurler/manifest.json");
const refOf = code => { const e = MAN.find(m => (m.name || m.code || "").startsWith("EMS." + code + ".")); if (!e) throw new Error("manifestte yok: " + code); const n = (e.name || e.code).replace(/\.docx$/i, ""); const mm = /^EMS\.(\S+?)\.\s+(.*)$/.exec(n); return "NSCS." + mm[1] + " " + mm[2]; };
const REF = {
  kumas: [ "NSCS.KS.PRO.22.06 Fabric Receiving and Inspection (4-Point) Procedure", "NSCS.QA.TL.02.03 Fabric 4-Point Inspection Instruction", "NSCS.DP.TL.08.01 Fabric Warehouse Instruction", "NSCS.LB.PRO.09.01 Fabric and Product Testing Procedure", "NSCS.ÜR.TL.05.09 Fabric Relaxation and Spreading Instruction", "NSCS.LB.PRO.09.02 Calibration of Measuring Equipment Procedure" ],
  aks: [ "NSCS.KS.PRO.22.07 Trims and Accessories Control Procedure", "NSCS.KS.TL.22.02 Trims and Accessories Inspection Instruction", "NSCS.DP.TL.08.02 Accessory Warehouse Instruction", "NSCS.SO.PRO.23.16 SOP – Accessory Warehouse Daily Operation" ],
  plan: [ "NSCS.SA.PRO.04.04 Subcontracted (Outsourced) Process Control Procedure", "NSCS.LB.PRO.09.01 Fabric and Product Testing Procedure" ],
  pastal: [ "NSCS.ÜR.PRO.05.07 Cutting Procedure", "NSCS.ÜR.TL.05.09 Fabric Relaxation and Spreading Instruction" ],
  kesim: [ "NSCS.ÜR.PRO.05.07 Cutting Procedure", "NSCS.ÜR.TL.05.02 Cutting Room Instruction", "NSCS.SO.PRO.23.09 SOP – Cutting Room Operation", "NSCS.ÜR.TL.05.09 Fabric Relaxation and Spreading Instruction", "NSCS.İS.TL.18.03 Sewing and Cutting Machine Safety Instruction" ],
  tela: [ "NSCS.ÜR.PRO.05.09 Sewing Production Procedure", "NSCS.ÜR.TL.05.03 Sewing Line Instruction" ],
  dikim: [ "NSCS.ÜR.PRO.05.09 Sewing Production Procedure", "NSCS.ÜR.TL.05.03 Sewing Line Instruction", "NSCS.KS.PRO.22.05 In-Line Inspection (Traffic Light System) Procedure", "NSCS.KS.TL.22.01 End-Of-Line Inspection Instruction", "NSCS.QA.TL.02.04 Garment Measurement Check Instruction", "NSCS.SO.PRO.23.02 SOP – Style Changeover and Sewing Line Set-Up", "NSCS.SO.PRO.23.10 SOP – Sewing Line Daily Operation" ],
  igne: [ "NSCS.QA.PRO.02.07 Needle and Sharp Tools Control Procedure", "NSCS.QA.TL.02.02 Broken Needle Replacement Instruction" ],
  dugme: [ "NSCS.QA.TL.02.01 Snap and Button Pull Test Instruction", "NSCS.ÜR.PRO.05.09 Sewing Production Procedure" ],
  el: [ "NSCS.QA.PRO.02.07 Needle and Sharp Tools Control Procedure" ],
  kk: [ "NSCS.QA.PRO.02.09 Quality Inspection Procedure (Incoming, In-Line, Final AQL)", "NSCS.QA.PRO.02.13 Optical and Measurement Inspection Procedure", "NSCS.QA.TL.02.08 Optical and Measurement Inspection Instruction", "NSCS.KS.TL.22.01 End-Of-Line Inspection Instruction" ],
  utu: [ "NSCS.ÜR.TL.05.06 Pressing and Steaming Instruction", "NSCS.ÜR.PRO.05.10 Pressing, Final Control and Packing Procedure" ],
  paket: [ "NSCS.ÜR.PRO.05.11 Packing and Labelling Procedure", "NSCS.ÜR.TL.05.13 Folding, Polybag and Packing Instruction", "NSCS.SO.PRO.23.11 SOP – Garment Finishing, Folding and Packing", "NSCS.SO.PRO.23.07 SOP – Carton Packing and Shipment Preparation", "NSCS.DP.TL.08.04 Carton Marking, Labelling and Packing List Instruction" ],
  metal: [ "NSCS.QA.PRO.02.05 Metal Detector Control Procedure", "NSCS.QA.TL.02.06 Metal Detector Test and Record Instruction", "NSCS.QA.PRO.02.07 Needle and Sharp Tools Control Procedure" ],
  arind: [ "NSCS.QA.PRO.02.03 Finished Goods and Restricted Area Security Procedure", "NSCS.QA.PRO.02.05 Metal Detector Control Procedure", "NSCS.ÜR.PRO.05.11 Packing and Labelling Procedure" ],
  insp: [ "NSCS.QA.PRO.02.09 Quality Inspection Procedure (Incoming, In-Line, Final AQL)", "NSCS.QA.TL.02.05 Final AQL Inspection Instruction", "NSCS.QA.PRO.02.14 Final Inspection and Release Procedure", "NSCS.LB.TL.09.06 Instrument Inventory, Labelling and Calibration Instruction" ],
  org: [ "NSCS.EG.POL.12.01 Training and Competence Policy", "NSCS.EG.PRO.12.01 Training Planning and Effectiveness Procedure", "NSCS.EG.PRO.12.02 New Employee Orientation Procedure", "NSCS.EG.TL.12.02 On-the-Job Training and Instruction Read-and-Understood Record Instruction" ],
  leke: []
};
Object.assign(REF, {
  iplik: [ "ÜR.TL.05.07", "İP.PRO.24.02", "İP.TL.24.03", "OR.TL.21.04" ].map(refOf),
  orgu: [ "ÜR.PRO.05.06", "ÜR.TL.05.01", "SO.PRO.23.14", "ÜR.TL.05.08", "QA.TL.02.03" ].map(refOf),
  boya: [ "BY.POL.06.01", "BY.PRO.06.02", "BY.PRO.06.04", "BY.TL.06.01", "BY.TL.06.04", "SO.PRO.23.04" ].map(refOf),
  baski: [ "ÜR.PRO.05.08", "ÜR.TL.05.04", "ÜR.TL.05.05", "ÜR.TL.05.10", "KS.TL.22.03", "SO.PRO.23.12", "SO.PRO.23.13" ].map(refOf),
  sevk: [ "DP.POL.08.01", "DP.PRO.08.02", "İD.PRO.03.05", "DP.TL.08.03", "DP.TL.08.04", "SO.PRO.23.07" ].map(refOf)
});
REF.pastal = REF.pastal.concat([ "QA.PRO.02.12", "ÜR.PRO.05.04", "ÜR.TL.05.11" ].map(refOf));
const KEYS = [
  [ [ "Kumaş kontrol oranı", "Fabric inspection rate", "نسبة فحص القماش" ], [ "≤ 1000 m %100 · 1001–5000 m %50 · 5001–25000 m %30 · > 25000 m %20", "≤ 1000 m 100% · 1001–5000 m 50% · 5001–25000 m 30% · > 25000 m 20%", "≤ 1000 م 100% · 1001–5000 م 50% · 5001–25000 م 30% · > 25000 م 20%" ] ],
  [ [ "4 puan: hata puanı", "4-point: defect points", "4 نقاط: نقاط العيب" ], [ "0–7,5 cm = 1 · 7,5–15 cm = 2 · 15–23 cm = 3 · > 23 cm = 4; metrede en çok 4 puan", "0–7.5 cm = 1 · 7.5–15 cm = 2 · 15–23 cm = 3 · > 23 cm = 4; at most 4 points per metre", "0–7.5 سم = 1 · 7.5–15 سم = 2 · 15–23 سم = 3 · > 23 سم = 4؛ وأقصى 4 نقاط في المتر" ] ],
  [ [ "4 puan: kabul sınırı", "4-point: acceptance limit", "4 نقاط: حد القبول" ], [ "Müşteri şartnamesine göre profil: Standart tek top ≤ 48, parti ≤ 33 puan / 100 m²; Lüks 28 / 20; Özel", "By customer specification through the profile: Standard single roll ≤ 48, lot ≤ 33 points / 100 m²; Luxury 28 / 20; Custom", "حسب مواصفات العميل بالملف: قياسي الرول ≤ 48 والدفعة ≤ 33 نقطة / 100 م²؛ فاخر 28 / 20؛ مخصص" ] ],
  [ [ "Çekme ve gramaj testi", "Shrinkage and GSM test", "اختبار الانكماش والجرامات" ], [ "Topların %10'u ve her lot (elastanlıda %100); 50 × 50 cm şablon", "10% of rolls and every lot (100% for elastane); 50 × 50 cm template", "10% من الرولات وكل لوت (100% للإيلاستين)؛ شابلون 50 × 50 سم" ] ],
  [ [ "Kumaş dinlendirme", "Fabric relaxing", "تريّح القماش" ], [ "Elastanlı ≥ 24 saat · elastansız ≥ 12 saat · sentetik ≥ 4 saat · serilmiş kumaş masada 2 saat", "Elastane ≥ 24 h · non-elastane ≥ 12 h · synthetic ≥ 4 h · spread fabric 2 h on the table", "إيلاستين ≥ 24 ساعة · من غير إيلاستين ≥ 12 ساعة · سنثتيك ≥ 4 ساعات · القماش المفرود ساعتين على الترابيزة" ] ],
  [ [ "Aksesuar muayenesi", "Trims inspection", "فحص الإكسسوارات" ], [ "AQL 1,5 (rastgele numune)", "AQL 1.5 (random sample)", "AQL 1.5 (عينة عشوائية)" ] ],
  [ [ "Saatlik proses kontrol", "Hourly process control", "فحص الإجراء بالساعة" ], [ "Her operasyondan saatte 7 ürün: 0 hata yeşil · 1 sarı · ≥ 2 kırmızı", "7 products per operation per hour: 0 defects green · 1 yellow · ≥ 2 red", "7 قطع لكل عملية في الساعة: 0 عيب أخضر · 1 أصفر · ≥ 2 أحمر" ] ],
  [ [ "Bant sonu kontrolleri", "End-of-line checks", "فحوصات آخر الخط" ], [ "Kalite ve ölçü: günde 2 kez 7 adet", "Quality and measurement: 7 pieces twice a day", "الجودة والمقاسات: 7 قطع مرتين في اليوم" ] ],
  [ [ "Düğme çekme testi", "Button pull test", "اختبار شد الأزرار" ], [ "Her 2 saatte 3 adet · dikme düğme 70 N · çakma düğme / çıtçıt 90 N", "3 pieces every 2 hours · sewn button 70 N · fixed button / snap 90 N", "3 قطع كل ساعتين · زرار مخيط 70 نيوتن · زرار مثبت / كبسولة 90 نيوتن" ] ],
  [ [ "Metal dedektör kontrolü", "Metal detector check", "فحص كاشف المعادن" ], [ "1,2 mm test kartı, 9 nokta, her 3 saatte bir veya her açılış / kapanışta; kalibrasyon 6 ayda bir", "1.2 mm test card, 9 points, every 3 hours or at every switch-on / off; calibration every 6 months", "كارت 1.2 مم، 9 نقاط، كل 3 ساعات أو كل تشغيل / إيقاف؛ المعايرة كل 6 شهور" ] ],
  [ [ "Ön final muayene", "Pre-final inspection", "الفحص قبل النهائي" ], [ "Siparişin %25'i kolilenince, AQL 2,5", "When 25% of the order is cartoned, AQL 2.5", "لما 25% من الأوردر يتكرتن، AQL 2.5" ] ],
  [ [ "Muayene masası ve ışık", "Inspection table and light", "ترابيزة الفحص والضوء" ], [ "110–120 × 170–180 cm, yükseklik 85 cm; ortam ≥ 1.000 lüks; D65 veya müşteri mağaza ışığı", "110–120 × 170–180 cm, height 85 cm; room ≥ 1,000 lux; D65 or customer store light", "110–120 × 170–180 سم، ارتفاع 85 سم؛ الإضاءة ≥ 1,000 لوكس؛ D65 أو ضوء محل العميل" ] ],
  [ [ "Mezura kalibrasyonu", "Tape measure calibration", "معايرة المتر" ], [ "3 ayda bir, 1 m çelik cetvelle; fark > 0,5 cm ise kullanılmaz", "Every 3 months against a 1 m steel ruler; not used if the difference is > 0.5 cm", "كل 3 شهور بمسطرة صلب 1 م؛ ما بيتستخدمش لو الفرق > 0.5 سم" ] ],
  [ [ "Koli ağırlığı", "Carton weight", "وزن الكرتونة" ], [ "Dolu koli en çok 20 kg", "A full carton at most 20 kg", "الكرتونة المليانة أقصى 20 كجم" ] ],
  [ [ "Kayıt saklama", "Record retention", "حفظ السجلات" ], [ "Kumaş kontrol raporları, düğme / çakım çekme formları ve bozuk kesim bıçakları 6 ay", "Fabric inspection reports, button / snap pull forms and broken cutting blades 6 months", "تقارير فحص القماش ونماذج شد الأزرار / الكبسولات وسكاكين القص التالفة 6 شهور" ] ]
];
V3.NEW_KEYS.forEach(k => KEYS.push(k));
const FOTO = JSON.parse(fs.readFileSync(__dirname + "/foto.json", "utf8"));
const T = {
  title: [ "Üretim Kalite El Kitabı", "Production Quality Handbook", "كتيب جودة الإنتاج" ],
  sub: [ "Hazır giyim üretiminde bölüm bölüm kalite standartları", "Quality standards for every section of garment production", "معايير الجودة لكل قسم في إنتاج الملابس الجاهزة" ],
  co: [ "Sürdürülebilirlik ve Kalite Yönetim Sistemleri", "Sustainability and Quality Management Systems", "نظم الاستدامة وإدارة الجودة" ],
  rev: [ "Revizyon R01 · 01.12.2026", "Revision R01 · 01.12.2026", "المراجعة R01 · 01.12.2026" ],
  docinfo: [ "Doküman Bilgileri", "Document Information", "بيانات الوثيقة" ],
  rows: [ [ "Hazırlayan", "Prepared by", "إعداد" ], [ "Kontrol eden", "Checked by", "مراجعة" ], [ "Onaylayan", "Approved by", "اعتماد" ], [ "Belge no", "Document no", "رقم الوثيقة" ], [ "Yayın tarihi", "Issue date", "تاريخ الإصدار" ] ],
  people: [ "Abdullah Baydoğan", "Kalite Güvence Müdürü", "Fabrika Müdürü", "Doküman Kontrol tarafından atanır", "01.12.2026" ],
  people_en: [ "Abdullah Baydoğan", "Quality Assurance Manager", "Factory Manager", "Assigned by Document Control", "01.12.2026" ],
  people_ar: [ "Abdullah Baydoğan", "مدير ضمان الجودة", "مدير المصنع", "بيتحدد من مراقبة الوثائق", "01.12.2026" ],
  sign: [ "İmza", "Signature", "التوقيع" ],
  purposeH: [ "Amaç ve kapsam", "Purpose and scope", "الغرض والنطاق" ],
  purpose: [ "Bu el kitabı, NSCS üretiminin her bölümünde (iplikten sevkiyata, üretim akışı sırasıyla) uyulacak kalite standartlarını tek yerde, sade bir dille toplar. Çalışanlara, bölüm sorumlularına ve kalite ekibine günlük işte başvuru kaynağı olmak için hazırlanmıştır.", "This handbook gathers, in one place and in plain language, the quality standards to follow in every section of NSCS production (from yarn to shipping, in production-flow order). It is prepared as a day-to-day reference for employees, section supervisors and the quality team.", "الكتيب ده بيجمع في مكان واحد وبلغة بسيطة معايير الجودة اللي بتتبع في كل قسم من إنتاج NSCS (من الخيط لحد الشحن، بترتيب خط الإنتاج). ومجهز مرجع يومي للعاملين ومسؤولي الأقسام وفريق الجودة." ],
  useH: [ "Nasıl kullanılır?", "How to use it", "إزاي بيتستخدم؟" ],
  use: [ "Her bölümde önce uyulacak standartlar, sonra o konudaki resmî NSCS belgeleri (prosedür, talimat, SOP) listelenir. Bu kitap özet kılavuzdur; ayrıntı, kayıt formları ve sorumluluklar için ilgili resmî belge geçerlidir. Çelişki olursa resmî belge esastır. Kayıtlar NSCS Form Arşivi'ndeki formlarla tutulur; muayene kayıtları portalda Kalite Kontrol bölümünden girilir.", "Each section lists first the standards to follow and then the official NSCS documents (procedures, instructions, SOPs) on the subject. This handbook is a summary guide; for detail, record forms and responsibilities the official document applies. If there is a conflict the official document prevails. Records are kept with the forms in the NSCS Form Archive; inspection records are entered in the portal under Quality Control.", "كل قسم بيعرض الأول المعايير اللي لازم تتبع وبعدين وثائق NSCS الرسمية (إجراءات وتعليمات وSOP) في الموضوع ده. الكتيب ده دليل ملخّص؛ وللتفاصيل ونماذج التسجيل والمسؤوليات الوثيقة الرسمية هي المعتمدة. ولو فيه تعارض الوثيقة الرسمية هي الأساس. والسجلات بتتحفظ بنماذج أرشيف نماذج NSCS؛ وسجلات الفحص بتتدخل في البوابة من مراقبة الجودة." ],
  toc: [ "İçindekiler", "Contents", "المحتويات" ],
  goalH: [ "Amaç", "Purpose", "الغرض" ], inH: [ "Girdi", "Input", "المدخلات" ], outH: [ "Çıktı", "Output", "المخرجات" ], ccpH: [ "Kritik kontrol noktaları", "Critical control points", "نقاط المراقبة الحرجة" ],
  stdH: [ "Uyulacak standartlar", "Standards to follow", "المعايير الواجب اتباعها" ],
  refH: [ "İlgili resmî belgeler", "Related official documents", "الوثائق الرسمية المرتبطة" ],
  none: [ "Bu konuda ayrı bir resmî belge yoktur; ilgili bölümün prosedür ve talimatları geçerlidir.", "There is no separate official document on this subject; the procedures and instructions of the section concerned apply.", "مفيش وثيقة رسمية منفصلة في الموضوع ده؛ وإجراءات وتعليمات القسم المعني هي المطبقة." ],
  annexA: [ "Ek A — Anahtar sayısal standartlar", "Annex A — Key numerical standards", "الملحق أ — المعايير الرقمية الرئيسية" ],
  annexC: [ "Ek C — Fotoğraf kaynakları ve lisanslar", "Annex C — Photo credits and licences", "الملحق ج — مصادر الصور والتراخيص" ],
  annexCnote: [ "Aşağıdaki fotoğraflar Wikimedia Commons'taki serbest lisanslı çalışmalardır; yazarlarına ve lisanslarına teşekkür ederiz.", "The photographs below are freely licensed works from Wikimedia Commons; we credit their authors and licences.", "الصور التالية أعمال بترخيص حر من ويكيميديا كومنز؛ ونشكر أصحابها ونذكر تراخيصها." ],
  annexB: [ "Ek B — Atıf yapılan resmî belgeler dizini", "Annex B — Index of referenced official documents", "الملحق ب — فهرس الوثائق الرسمية المشار إليها" ],
  colSubj: [ "Konu", "Subject", "الموضوع" ], colVal: [ "Standart", "Standard", "المعيار" ],
  colCode: [ "Belge kodu ve adı", "Document code and title", "رمز الوثيقة وعنوانها" ], colCh: [ "Bölüm", "Section", "القسم" ],
  foot: [ "NSCS · Üretim Kalite El Kitabı · R01", "NSCS · Production Quality Handbook · R01", "NSCS · كتيب جودة الإنتاج · R01" ],
  page: [ "Sayfa", "Page", "صفحة" ],
  ch: [ "Bölüm", "Section", "القسم" ],
  conf: [ "Bu belge NSCS'e aittir; yetkisiz çoğaltılamaz.", "This document belongs to NSCS; it may not be copied without authorisation.", "الوثيقة دي ملك NSCS؛ ومينفعش تتنسخ من غير تصريح." ]
};
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const logo = "data:image/png;base64," + fs.readFileSync(REPO + "NSCS LOGO.png").toString("base64");
const logoDark = "data:image/png;base64," + fs.readFileSync(__dirname + "/logo_koyu_zemin.png").toString("base64"); // kapak: lacivert zeminde şeffaf, açık renkli logo
const PREV = { plan: [ [ "plan_SA-PRO-04-04", "NSCS.SA.PRO.04.04" ], [ "plan_LB-PRO-09-01", "NSCS.LB.PRO.09.01" ] ], el: [ [ "el_QA-PRO-02-07", "NSCS.QA.PRO.02.07" ] ], org: [ [ "org_EG-POL-12-01", "NSCS.EG.POL.12.01" ], [ "org_EG-PRO-12-01", "NSCS.EG.PRO.12.01" ], [ "org_EG-PRO-12-02", "NSCS.EG.PRO.12.02" ], [ "org_EG-TL-12-02", "NSCS.EG.TL.12.02" ] ] };
const PREV_H = [ "Resmî belge önizlemeleri (ilk sayfa)", "Official document previews (first page)", "معاينة الوثائق الرسمية (الصفحة الأولى)" ];
const FM = JSON.parse(fs.readFileSync(__dirname + "/formharita.json", "utf8"));
const FPREV_H = [ "Form önizlemeleri (ilk sayfa)", "Form previews (first page)", "معاينة النماذج (الصفحة الأولى)" ];
const pvFile = n => (__dirname + "/onizleme/" + n + ".jpg").replace(/\\/g, "/").replace(/ /g, "%20");
const pvFigs = list => list.map(x => `<figure><img src="file:///${x[1]}" alt=""><figcaption>${esc(x[0])}</figcaption></figure>`).join("");
const prevHtml = (refs, L, k) => {
  const docs = (refs || []).map(r => { const m = /^(\S+)\s+(.*)$/.exec(r); return m ? m[1] : null; }).filter(c => c && fs.existsSync(__dirname + "/onizleme/" + c.replace(/\./g, "-") + ".jpg")).map(c => [ c, pvFile(c.replace(/\./g, "-")) ]);
  const frms = (FM[k] || []).map(c => [ "NSCS." + c, "frm_NSCS-" + c.replace(/\./g, "-") ]).filter(x => fs.existsSync(__dirname + "/onizleme/" + x[1] + ".jpg")).map(x => [ x[0], pvFile(x[1]) ]);
  if (!docs.length && !frms.length) return "";
  return `<div class="pv">${docs.length ? `<h3>${esc(PREV_H[L])}</h3><div class="prev">${pvFigs(docs)}</div>` : ""}${frms.length ? `<h3>${esc(FPREV_H[L])}</h3><div class="prev">${pvFigs(frms)}</div>` : ""}</div>`;
};
function build(L) {
  const rtl = L === 2, t = k => T[k][L], people = L === 0 ? T.people : L === 1 ? T.people_en : T.people_ar;
  const css = `
@page { size: A4; margin: 18mm 16mm 20mm 16mm; @bottom-center { content: "${t("foot")}  ·  ${t("page")} " counter(page); font: 9px 'Segoe UI', Tahoma, Arial, sans-serif; color: #64748B; } }
@page :first { margin: 0; @bottom-center { content: ""; } }
* { box-sizing: border-box; }
body { font-family: 'Segoe UI', Tahoma, Arial, sans-serif; color: #1E293B; font-size: 11.2px; line-height: 1.6; margin: 0; }
.cover { height: 297mm; width: 210mm; position: relative; background: linear-gradient(160deg, #0F2140 0%, #1A3660 62%, #FF8000 62.4%, #FF8000 63.6%, #fff 63.8%); page-break-after: always; overflow: hidden; }
.cover .lg { position: absolute; top: ${process.env.NEW_COVER ? "24mm" : "26mm"}; ${rtl ? "right" : "left"}: 22mm; ${process.env.NEW_COVER ? "width: 70mm; background: transparent; padding: 0;" : "width: 62mm; background: #fff; padding: 8px 12px; border-radius: 10px;"} }
.cover .lg img { width: 100%; display: block; }
.cover h1 { position: absolute; top: 120mm; ${rtl ? "right" : "left"}: 22mm; ${rtl ? "left" : "right"}: 22mm; color: #fff; font-size: 34px; margin: 0; line-height: 1.25; }
.cover .sb { position: absolute; top: 152mm; ${rtl ? "right" : "left"}: 22mm; ${rtl ? "left" : "right"}: 22mm; color: #E2E8F0; font-size: 15px; }
.cover .co { position: absolute; bottom: 52mm; ${rtl ? "right" : "left"}: 22mm; color: #1A3660; font-size: 14px; font-weight: 700; }
.cover .rv { position: absolute; bottom: 40mm; ${rtl ? "right" : "left"}: 22mm; color: #64748B; font-size: 12px; }
h2 { color: #1A3660; font-size: 18px; margin: 0 0 8px; padding-bottom: 6px; border-bottom: 3px solid #FF8000; }
h3 { color: #1A3660; font-size: 12.5px; margin: 14px 0 6px; break-after: avoid; } .cr td { font-size: 9.5px; }
table { width: 100%; border-collapse: collapse; margin: 6px 0 12px; table-layout: fixed; }
th { background: #1A3660; color: #fff; font-size: 10.5px; text-align: ${rtl ? "right" : "left"}; padding: 6px 8px; }
td { border: 1px solid #CBD5E1; padding: 6px 8px; vertical-align: top; font-size: 10.8px; overflow-wrap: anywhere; }
.info td:first-child { width: 28%; background: #F1F5F9; font-weight: 700; }
.toc { columns: 2; column-gap: 14mm; padding: 0; margin: 0; list-style: none; }
.toc li { padding: 5px 0; border-bottom: 1px dotted #CBD5E1; font-size: 12px; }
.toc a { color: #1E293B; text-decoration: none; }
.toc b { color: #FF8000; display: inline-block; min-width: 26px; }
.chap { page-break-before: always; }
.chap .hd { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
.chap .no { background: #FF8000; color: #fff; font-weight: 800; width: 34px; height: 34px; border-radius: 17px; display: inline-flex; align-items: center; justify-content: center; font-size: 15px; flex: none; }
.chap .hd h2 { flex: 1; margin: 0; border: 0; padding: 0; font-size: 19px; }
.chap .ln { height: 3px; background: #FF8000; margin-bottom: 10px; }
ol.st { margin: 0; padding-${rtl ? "right" : "left"}: 20px; }
ol.st li { margin-bottom: 4px; break-inside: avoid; }
.ref td { font-size: 10px; } .ref td:first-child { width: 22%; font-weight: 700; color: #1A3660; white-space: nowrap; }
.note { margin: 10px 0; padding: 8px 12px; border: 1px solid #E2E8F0; border-${rtl ? "right" : "left"}: 4px solid #FF8000; background: #FFF7ED; border-radius: 6px; }
.sig td { height: 34px; } .gal { display: flex; flex-wrap: wrap; gap: 8px; margin: 12px 0 4px; } .gal figure { margin: 0; width: calc(33.3% - 6px); break-inside: avoid; } .prev { display: block; margin: 8px 0 6px; font-size: 0; text-align: center; } .prev figure { display: inline-block; vertical-align: top; margin: 0 4px 8px 4px; width: 25mm; break-inside: avoid; } .prev img { width: 100%; display: block; border: 1px solid #CBD5E1; box-shadow: 0 1px 4px rgba(15,33,64,.15); } .prev figcaption { font-size: 9px; line-height: 1.2; font-weight: 700; color: #1A3660; margin-top: 3px; }
.gal img { width: 100%; height: 34mm; object-fit: contain; background: #F1F5F9; border-radius: 6px; border: 1px solid #CBD5E1; display: block; } .gal figcaption { font-size: 9.5px; color: #475569; margin-top: 3px; line-height: 1.35; }
.flow { display: flex; gap: 2px; margin: 0 0 10px; } .flow span { flex: 1; text-align: center; font-size: 6.6px; line-height: 1.15; padding: 3px 1px; border-radius: 3px; background: #E2E8F0; color: #475569; } .flow span b { display: block; font-size: 8.5px; } .flow span.on { background: #FF8000; color: #fff; font-weight: 700; } .flow span.sup { background: #F1F5F9; color: #94A3B8; }
.goal { margin: 4px 0 8px; font-size: 11.5px; } .goal b { color: #1A3660; }
table.io td { font-size: 10.5px; } table.io td.k { width: 12%; background: #F1F5F9; font-weight: 700; color: #1A3660; }
.ccp { margin: 8px 0 12px; padding: 8px 12px; border: 1px solid #FDBA74; border-radius: 8px; background: #FFF7ED; } .ccp h3 { margin: 0 0 4px; color: #C2410C; } .ccp ul { margin: 0; padding-${rtl ? "right" : "left"}: 18px; } .ccp li { margin-bottom: 3px; }
h3.sub { font-size: 14px; margin: 4px 0 8px; color: #1A3660; } h3.sub b { color: #FF8000; }
.conf { margin-top: 18px; font-size: 9.5px; color: #64748B; }
`;
  let h = `<!doctype html><html lang="${[ "tr", "en", "ar" ][L]}" dir="${rtl ? "rtl" : "ltr"}"><head><meta charset="utf-8"><title>${esc(t("title"))}</title><style>${css}</style></head><body>`;
  h += `<section class="cover"><div class="lg"><img src="${process.env.NEW_COVER ? logoDark : logo}" alt="NSCS"></div><h1>NQMS<br>${esc(t("title"))}</h1><div class="sb">${esc(t("sub"))}</div><div class="co">${esc(t("co"))}</div><div class="rv">${esc(t("rev"))}</div></section>`;
  h += `<section><h2>${esc(t("docinfo"))}</h2><table class="info sig">${T.rows.map((r, i) => `<tr><td>${esc(r[L])}</td><td>${esc(people[i])}</td><td style="width:26%">${i < 3 ? esc(t("sign")) + ":" : ""}</td></tr>`).join("")}</table>
    <h3>${esc(t("purposeH"))}</h3><p>${esc(t("purpose"))}</p><h3>${esc(t("useH"))}</h3><p>${esc(t("use"))}</p>
    <h2 style="margin-top:20px">${esc(t("toc"))}</h2><ol class="toc">${STAGES.map((st, i) => `<li><a href="#s${i}"><b>${st.support ? "D" : i + 1}</b> ${esc(st.t[L])}</a><div style="font-size:9.5px;color:#64748B;margin-${rtl ? "right" : "left"}:26px">${st.keys.map(k => esc(CH[k].t[L])).join(" · ")}</div></li>`).join("")}<li><a href="#annA"><b>A</b> ${esc(t("annexA"))}</a></li><li><a href="#annB"><b>B</b> ${esc(t("annexB"))}</a></li><li><a href="#annC"><b>C</b> ${esc(t("annexC"))}</a></li></ol></section>`;
  const flowHtml = on => `<div class="flow">${STAGES.map((st, j) => `<span class="${j === on ? "on" : ""}${st.support ? " sup" : ""}"><b>${st.support ? "+" : j + 1}</b>${esc(st.t[L])}</span>`).join("")}</div>`;
  STAGES.forEach((st, i) => {
    const no = st.support ? "D" : String(i + 1);
    st.keys.forEach((k, j) => {
      const c = CH[k], refs = REF[k] || [], first = j === 0, multi = st.keys.length > 1;
      h += `<section class="chap" id="${first ? "s" + i : "c" + k}">${flowHtml(i)}<div class="hd"><span class="no">${no}</span><h2>${esc(first ? st.t[L] : c.t[L])}</h2></div><div class="ln"></div>`;
      if (first) h += `<div class="goal"><b>${esc(t("goalH"))}:</b> ${esc(st.goal[L])}</div><table class="io"><tbody><tr><td class="k">${esc(t("inH"))}</td><td>${esc(st.inn[L])}</td><td class="k">${esc(t("outH"))}</td><td>${esc(st.out[L])}</td></tr></tbody></table><div class="ccp"><h3>${esc(t("ccpH"))}</h3><ul>${st.ccp.map(x => `<li>${esc(x[L])}</li>`).join("")}</ul></div>`;
      if (multi || first) h += `<h3 class="sub"><b>${no}.${j + 1}</b> ${esc(c.t[L])}</h3>`;
      h += `<h3>${esc(t("stdH"))}</h3><ol class="st">${c.it.map(x => `<li>${esc(x[L])}</li>`).join("")}</ol>
      ${(FOTO[k] || []).length ? `<div class="gal">${FOTO[k].map(f => `<figure><img src="file:///${(__dirname + "/foto/" + f[0] + ".jpg").replace(/\\/g, "/").replace(/ /g, "%20")}" alt=""><figcaption>${esc(f[1 + L])}</figcaption></figure>`).join("")}</div>` : ""}<h3>${esc(t("refH"))}</h3>${refs.length ? `<table class="ref"><tbody>${refs.map(r => { const m = /^(\S+)\s+(.*)$/.exec(r); return `<tr><td>${esc(m[1])}</td><td>${esc(m[2])}</td></tr>`; }).join("")}</tbody></table>` : `<div class="note">${esc(t("none"))}</div>`}${prevHtml(refs, L, k)}</section>`;
    });
  });
  h += `<section class="chap" id="annA"><h2>${esc(t("annexA"))}</h2><table><thead><tr><th style="width:28%">${esc(t("colSubj"))}</th><th>${esc(t("colVal"))}</th></tr></thead><tbody>${KEYS.map(k => `<tr><td><b>${esc(k[0][L])}</b></td><td>${esc(k[1][L])}</td></tr>`).join("")}</tbody></table></section>`;
  const idx = {};
  STAGES.forEach((st, i) => st.keys.forEach((k, j) => (REF[k] || []).forEach(r => { const m = /^(\S+)\s+(.*)$/.exec(r); (idx[m[1]] = idx[m[1]] || { name: m[2], ch: [] }).ch.push((st.support ? "D" : i + 1) + "." + (j + 1)); })));
  h += `<section class="chap" id="annB"><h2>${esc(t("annexB"))}</h2><table><thead><tr><th style="width:24%">${esc(T.colCode[L].split(" ")[0] + " " + (L === 0 ? "kodu" : L === 1 ? "code" : "الرمز"))}</th><th>${esc(L === 0 ? "Belge adı" : L === 1 ? "Document title" : "عنوان الوثيقة")}</th><th style="width:16%">${esc(t("colCh"))}</th></tr></thead><tbody>${Object.keys(idx).sort().map(k => `<tr><td><b>${esc(k)}</b></td><td>${esc(idx[k].name)}</td><td>${idx[k].ch.join(", ")}</td></tr>`).join("")}</tbody></table><div class="conf">${esc(t("conf"))}</div></section>`;
  const FK = JSON.parse(fs.readFileSync(__dirname + "/foto_kaynak.json", "utf8"));
  h += `<section class="chap" id="annC"><h2>${esc(t("annexC"))}</h2><p>${esc(t("annexCnote"))}</p><table class="cr"><thead><tr><th style="width:18%">${esc(t("colCh"))}</th><th style="width:30%">${esc(L === 0 ? "Fotoğraf" : L === 1 ? "Photo" : "الصورة")}</th><th style="width:18%">${esc(L === 0 ? "Yazar" : L === 1 ? "Author" : "المصور")}</th><th style="width:14%">${esc(L === 0 ? "Lisans" : L === 1 ? "Licence" : "الترخيص")}</th><th>${esc(L === 0 ? "Kaynak" : L === 1 ? "Source" : "المصدر")}</th></tr></thead><tbody>${FK.map(r => { const c = CH[r[0]]; const ph = (FOTO[r[0]] || []).find(f => f[0] === r[1]); return `<tr><td>${esc(c.t[L])}</td><td>${esc(ph ? ph[1 + L] : r[2])}</td><td>${esc(r[3])}</td><td>${esc(r[4])}</td><td style="font-size:8.5px;word-break:break-all">${esc(r[5])}</td></tr>`; }).join("")}</tbody></table></section>`;
  return h + "<script>\nwindow.addEventListener(\"load\", function () {\n  var PX = 96 / 25.4, PAGEH = 259 * PX, W = 178 * PX;\n  document.documentElement.style.width = W + \"px\";\n  document.querySelectorAll(\".chap\").forEach(function (sec) {\n    var pv = sec.querySelector(\".pv\"); if (!pv) return;\n    var figs = pv.querySelectorAll(\"figure\"), n = figs.length; if (!n) return;\n    pv.style.display = \"none\";\n    var H = sec.getBoundingClientRect().height;\n    pv.style.display = \"\";\n    var R = PAGEH - (H % PAGEH) - 28;\n    if (R < 190) R = PAGEH - 40; // sığmıyorsa sonraki sayfayı doldur\n    var head = 26; pv.querySelectorAll(\"h3\").forEach(function (h3) { head += h3.getBoundingClientRect().height; });\n    var avail = R - head, gap = 8, cap = 24, best = null;\n    for (var k = 1; k <= 6 && !best; k++) {\n      var w = Math.min(Math.floor((W - k * gap) / k), 300), rows = Math.ceil(n / k);\n      if (rows * (w * 1.4142 + cap + gap) <= avail) best = { k: k, w: w };\n    }\n    if (!best) best = { k: 5, w: Math.floor((W - 5 * gap * 2) / 5) };\n    figs.forEach(function (f) { f.style.width = best.w + \"px\"; });\n  });\n});\n</script></body></html>";
}
const out = process.argv[2] || (SP + "cikti/");
fs.mkdirSync(out, { recursive: true });
[ "TR", "EN", "AR" ].forEach((n, L) => fs.writeFileSync(out + "kitap_" + n + ".html", build(L)));
console.log("chapters", STD.length, "items", STD.reduce((a, c) => a + c.it.length, 0));
