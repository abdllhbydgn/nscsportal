// NSCS Form Arşivi biçiminde 13 yeni form taslağı üretir (01.12.2026). Karşılaştırma listesindeki 13 KISMİ madde için.
// Mevcut formlara dokunulmaz, hiçbiri birleştirilmez; her form "Edited (TR)" ve "Edited (EA)" (İngilizce + Arapça) sayfasıdır.
// Yapı ve çizim kodu yeni_formlar.js ile aynıdır (aşağıdaki "yardımcılar" bölümü oradan alınmıştır).
// Kullanım: node araclar/form_uret/yeni_formlar_2.js [kod-parçası] [çıktı-klasörü]
// Bu dosya araclar/form_uret/yeni_formlar_2_bas.js'den üretilir; elle değil, _bas dosyasını düzenleyip birleştirin.
const fs = require("fs"), path = require("path");
const ExcelJS = require("../../lib/exceljs.min.js");
const REPO = path.resolve(__dirname, "../..") + "/";
const T = (tr, en, ar) => [ tr, en, ar ];
const DATE = "01.12.2026";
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
  // 1 ---------------------------------------------------------------------------------
  { code: "NSCS.QA.FRM.01.06", file: "NSCS.QA.FRM.01.06. Aksesuar Bilgi Kartı Formu", folder: "1. Aksesuar Kontrol Bölümü", mfolder: "Aksesuar Kontrol Bölümü", land: false,
    title: T("AKSESUAR BİLGİ KARTI FORMU", "ACCESSORY INFORMATION CARD", "نموذج كارت معلومات الإكسسوار"),
    body: [
      GENEL,
      { kv: [ [ Lb("Aksesuar adı / kodu:", "Accessory name / code:", "اسم / كود الإكسسوار:", 8), Bl(15), Lb("Tedarikçi:", "Supplier:", "المورد:", 7), Bl(16) ],
               [ Lb("Model / Sipariş no:", "Style / Order no:", "الموديل / رقم الأوردر:", 8), Bl(15), Lb("Parti / Lot no:", "Batch / Lot no:", "رقم الباتش / اللوت:", 7), Bl(16) ],
               [ Lb("Gelen miktar:", "Received qty:", "الكمية الواردة:", 8), Bl(15), Lb("Tarih:", "Date:", "التاريخ:", 7), Ph(PH_DATE, 16) ] ] },
      { box: { title: T("NUMUNE YAPIŞTIRMA ALANI", "Sample Attachment Area", "مساحة لصق العينة"), rows: 6, rowH: 24 } },
      { bar: T("KONTROL SONUCU", "Inspection Result", "نتيجة الفحص") },
      { table: { rows: 8, rowH: 19, cols: [
        C("No", "No.", "م", 3, { num: true }), C("Kontrol maddesi", "Check item", "بند الفحص", 20, { data: 0 }), C("Spesifikasyon / standart", "Specification / standard", "المواصفة / المعيار", 10),
        C("Geçti", "Pass", "نجح", 4), C("Kaldı", "Fail", "فشل", 4), C("Not", "Note", "ملاحظة", 5) ],
        data: [
          [ T("Ürün ve kod, sipariş spesifikasyonuyla uyumlu", "Product and code match the order specification", "المنتج والكود مطابقين لمواصفة الأوردر") ],
          [ T("Renk (onaylı kartelaya göre)", "Colour (against the approved card)", "اللون (حسب الكارت المعتمد)") ],
          [ T("Ölçü / boyut", "Size / dimension", "المقاس / الأبعاد") ],
          [ T("Marka, logo ve yazı doğruluğu", "Brand, logo and text accuracy", "دقة العلامة واللوجو والكتابة") ],
          [ T("Görünüm: leke, kırık, çizik, çapak", "Appearance: stain, crack, scratch, burr", "المظهر: بقع، كسر، خدش، نتوءات") ],
          [ T("Çalışma / işlev (varsa)", "Function (if applicable)", "الأداء / الوظيفة (إن وجد)") ],
          [ T("Miktar sayımı", "Quantity count", "عدّ الكمية") ],
          [ T("Ambalaj ve etiketleme", "Packaging and labelling", "التغليف والتعليم") ] ] } },
      { kv: [ [ Lb("AQL numune adedi:", "AQL sample qty:", "حجم عينة AQL:", 9), Bl(9), Lb("Hatalı adet:", "Defective qty:", "الكمية المعيبة:", 8), Bl(6), Lb("Karar:", "Decision:", "القرار:", 9), Bl(5) ] ] },
      { note: T("Aksesuar teslim alındığında Mal Kabul Kayıt Formu (EMS.DP.FRM.08.01) ile birlikte bu kart doldurulur; numune karta yapıştırılır ve geçti / kaldı sonucu işaretlenir. Kaldı ise Uygunsuz Malzeme Bildirim Formu (EMS.DP.FRM.08.02) açılır. " + AQL_NOTU[0], "When an accessory is received this card is filled together with the Goods Receipt Record (EMS.DP.FRM.08.01); the sample is attached and the pass / fail result is marked. If it fails, a Non-conforming Material Notification (EMS.DP.FRM.08.02) is opened. " + AQL_NOTU[1], "لما الإكسسوار يتسلّم بيتملى الكارت ده مع نموذج تسجيل استلام البضاعة (EMS.DP.FRM.08.01)؛ بتتلصق العينة وبيتعلّم نجح / فشل. لو فشل بيتفتح نموذج إخطار المواد غير المطابقة (EMS.DP.FRM.08.02). " + AQL_NOTU[2]), h: 44 },
      { sign: [ T("Kontrol Eden (Kalite Kontrol)", "Checked By (Quality Control)", "الفاحص (مراقبة الجودة)"), T("Depo Sorumlusu", "Warehouse Officer", "مسؤول المخزن"), T("Kalite Müdürü", "Quality Manager", "مدير الجودة") ] }
    ] },
  // 2 ---------------------------------------------------------------------------------
  { code: "NSCS.QA.FRM.01.07", file: "NSCS.QA.FRM.01.07. Aksesuar Türüne Özel Muayene Raporu", folder: "1. Aksesuar Kontrol Bölümü", mfolder: "Aksesuar Kontrol Bölümü", land: false,
    title: T("AKSESUAR TÜRÜNE ÖZEL MUAYENE RAPORU", "ACCESSORY TYPE-SPECIFIC INSPECTION REPORT", "تقرير فحص خاص بنوع الإكسسوار"),
    body: [
      GENEL,
      { kv: [ [ Lb("Model / Sipariş no:", "Style / Order no:", "الموديل / رقم الأوردر:", 8), Bl(15), Lb("Tedarikçi:", "Supplier:", "المورد:", 7), Bl(16) ],
               [ Lb("Parti / Lot no:", "Batch / Lot no:", "رقم الباتش / اللوت:", 8), Bl(15), Lb("Gelen miktar:", "Received qty:", "الكمية الواردة:", 7), Bl(16) ],
               [ Lb("Tarih:", "Date:", "التاريخ:", 8), Ph(PH_DATE, 15), Lb("Muayene edilen tür:", "Type inspected:", "النوع المفحوص:", 7), Bl(16) ] ] },
      { bar: T("TÜRE ÖZEL KONTROL LİSTESİ (yalnız muayene edilen türün satırları doldurulur, diğerleri çizilir)", "Type-Specific Checklist (fill only the rows of the inspected type, strike out the others)", "قائمة فحص خاصة بالنوع (املا صفوف النوع المفحوص بس واشطب الباقي)") },
      { table: { rows: 24, rowH: 16, cols: [
        C("Tür", "Type", "النوع", 8, { data: 0 }), C("Kontrol maddesi", "Check item", "بند الفحص", 17, { data: 1 }), C("Standart / kabul ölçütü", "Standard / acceptance", "المعيار / القبول", 9, { data: 2 }),
        C("Geçti", "Pass", "نجح", 3), C("Kaldı", "Fail", "فشل", 3), C("Not", "Note", "ملاحظة", 6) ],
        data: [
          [ T("İplik", "Thread", "خيط"), T("Numara (Ne / tex) ve kat sayısı", "Count (Ne / tex) and ply", "النمرة (Ne / tex) وعدد الطيات"), T("Spesifikasyon", "Specification", "المواصفة") ],
          [ T("İplik", "Thread", "خيط"), T("Renk (ışık kabininde)", "Colour (in light cabinet)", "اللون (في كابينة الإضاءة)"), T("Onaylı kartela", "Approved card", "الكارت المعتمد") ],
          [ T("İplik", "Thread", "خيط"), T("Makara sarımı, düğüm, kopuk", "Cone winding, knots, breaks", "لف المخروط، العقد، القطع"), T("Düzgün, hasarsız", "Even, undamaged", "منتظم وسليم") ],
          [ T("Etiket", "Label", "ليبل"), T("İçerik, bakım sembolleri, menşe yazısı", "Content, care symbols, origin text", "المحتوى ورموز العناية وكتابة المنشأ"), T("Müşteri etiket şartnamesi", "Customer label spec", "مواصفة ليبل العميل") ],
          [ T("Etiket", "Label", "ليبل"), T("Baskı netliği, kenar ve kesim", "Print clarity, edge and cut", "وضوح الطباعة والحافة والقص"), T("Silinmez, kenar temiz", "Not smudged, clean edge", "ثابت وحافة نظيفة") ],
          [ T("Etiket", "Label", "ليبل"), T("Ölçü ve renk", "Size and colour", "المقاس واللون"), T("Spesifikasyon", "Specification", "المواصفة") ],
          [ T("Fermuar", "Zipper", "سوستة"), T("Uzunluk ve diş / kayar durumu", "Length, teeth and slider condition", "الطول والأسنان وحالة السحاب"), T("Spesifikasyon", "Specification", "المواصفة") ],
          [ T("Fermuar", "Zipper", "سوستة"), T("Açma-kapama, kilitlenme", "Opening-closing, locking", "الفتح والقفل والتثبيت"), T("Takılmadan, 10 tekrar", "No snagging, 10 cycles", "من غير تعليق، 10 مرات") ],
          [ T("Fermuar", "Zipper", "سوستة"), T("Renk, bant ve çekme dayanımı", "Colour, tape and pull strength", "اللون والتيب ومقاومة الشد"), T("Onaylı kartela / müşteri limiti", "Approved card / customer limit", "الكارت المعتمد / حد العميل") ],
          [ T("Bant / lastik", "Tape / elastic", "شريط / استيك"), T("Genişlik ve kalınlık", "Width and thickness", "العرض والسمك"), T("Spesifikasyon ± tolerans", "Specification ± tolerance", "المواصفة ± سماحية") ],
          [ T("Bant / lastik", "Tape / elastic", "شريط / استيك"), T("Esneme ve geri dönme", "Stretch and recovery", "المط والرجوع"), T("Spesifikasyon", "Specification", "المواصفة") ],
          [ T("Bant / lastik", "Tape / elastic", "شريط / استيك"), T("Renk ve yüzey (tüylenme, kopuk)", "Colour and surface (fuzzing, breaks)", "اللون والسطح (زغب، قطع)"), T("Onaylı kartela", "Approved card", "الكارت المعتمد") ],
          [ T("Düğme / kemer / toka", "Button / belt / buckle", "زرار / حزام / إبزيم"), T("Boyut, kalınlık, delik", "Size, thickness, holes", "المقاس والسمك والثقوب"), T("Spesifikasyon", "Specification", "المواصفة") ],
          [ T("Düğme / kemer / toka", "Button / belt / buckle", "زرار / حزام / إبزيم"), T("Çekme dayanımı (düğme / çıtçıt)", "Pull strength (button / snap)", "مقاومة الشد (زرار / كبسولة)"), T("Dikme 70 N, çakma 90 N", "Sewn 70 N, fixed 90 N", "مخيط 70 نيوتن، مثبت 90 نيوتن") ],
          [ T("Düğme / kemer / toka", "Button / belt / buckle", "زرار / حزام / إبزيم"), T("Keskin kenar, çapak, renk, paslanma", "Sharp edge, burr, colour, rust", "حواف حادة، نتوءات، لون، صدأ"), T("Pürüzsüz, onaylı kartela", "Smooth, approved card", "ناعم والكارت المعتمد") ],
          [ T("Fiyat / askı etiketi", "Price / hang tag", "ليبل السعر / التعليق"), T("Barkod okunuyor; fiyat ve model bilgisi", "Barcode scans; price and style data", "الباركود بيتقرا؛ السعر وبيانات الموديل"), T("Siparişle aynı", "Same as order", "نفس الأوردر") ],
          [ T("Fiyat / askı etiketi", "Price / hang tag", "ليبل السعر / التعليق"), T("Baskı ve yazım hataları", "Print and spelling errors", "أخطاء الطباعة والإملاء"), T("Hatasız", "Error-free", "من غير أخطاء") ],
          [ T("Fiyat / askı etiketi", "Price / hang tag", "ليبل السعر / التعليق"), T("Boyut, kesim, askı ipi / pin", "Size, cut, string / pin", "المقاس والقص وخيط / دبوس التعليق"), T("Spesifikasyon", "Specification", "المواصفة") ],
          [ T("Poşet", "Poly bag", "كيس"), T("Ölçü ve kalınlık", "Size and thickness", "المقاس والسمك"), T("Spesifikasyon", "Specification", "المواصفة") ],
          [ T("Poşet", "Poly bag", "كيس"), T("Uyarı yazısı ve baskı", "Warning text and print", "نص التحذير والطباعة"), T("Müşteri / mevzuat şartı", "Customer / legal requirement", "شرط العميل / القانون") ],
          [ T("Poşet", "Poly bag", "كيس"), T("Delik, yırtık, yapışkan şerit", "Holes, tears, adhesive strip", "ثقوب، تمزق، شريط لاصق"), T("Hasarsız", "Undamaged", "سليم") ],
          [ T("Koli", "Carton", "كرتونة"), T("Ölçü ve kat sayısı", "Size and ply", "المقاس وعدد الطبقات"), T("Spesifikasyon", "Specification", "المواصفة") ],
          [ T("Koli", "Carton", "كرتونة"), T("Baskı, marka ve yön işaretleri", "Print, brand and handling marks", "الطباعة والعلامة وعلامات التداول"), T("Müşteri talimatı", "Customer instruction", "تعليمات العميل") ],
          [ T("Koli", "Carton", "كرتونة"), T("Dayanım, nem, yapışkan bant", "Strength, moisture, tape", "المتانة والرطوبة والشريط"), T("Hasarsız, kuru", "Undamaged, dry", "سليم وجاف") ] ] } },
      { kv: [ [ Lb("AQL numune adedi:", "AQL sample qty:", "حجم عينة AQL:", 9), Bl(9), Lb("Hatalı adet:", "Defective qty:", "الكمية المعيبة:", 8), Bl(6), Lb("Karar:", "Decision:", "القرار:", 9), Bl(5) ] ] },
      { note: T("Genel akış: Aksesuar Bilgi Kartı (NSCS.QA.FRM.01.06) ile numune alınır, bu rapor türe özel maddeleri ayrıntılı kontrol eder; genel kontrol için Aksesuar Kalite Kontrol Formu (EMS.QA.FRM.01.05) kullanılmaya devam eder. " + AQL_NOTU[0], "General flow: the sample is taken with the Accessory Information Card (NSCS.QA.FRM.01.06); this report checks the type-specific items in detail; the Accessory Quality Control Form (EMS.QA.FRM.01.05) continues to be used for general checks. " + AQL_NOTU[1], "السير العام: بتتاخد العينة بكارت معلومات الإكسسوار (NSCS.QA.FRM.01.06)؛ التقرير ده بيفحص بنود كل نوع بالتفصيل؛ ونموذج مراقبة جودة الإكسسوار (EMS.QA.FRM.01.05) فاضل للفحص العام. " + AQL_NOTU[2]), h: 44 },
      { sign: [ T("Kontrol Eden (Kalite Kontrol)", "Checked By (Quality Control)", "الفاحص (مراقبة الجودة)"), T("Depo Sorumlusu", "Warehouse Officer", "مسؤول المخزن"), T("Kalite Müdürü", "Quality Manager", "مدير الجودة") ] }
    ] },
  // 3 ---------------------------------------------------------------------------------
  { code: "NSCS.QA.FRM.01.08", file: "NSCS.QA.FRM.01.08. Kumaş Renk Devamlılık Kartı (Lot Kartelası)", folder: "2-Kumaş Kontrol Bölümü", mfolder: "Kumaş Kontrol Bölümü", land: true,
    title: T("KUMAŞ RENK DEVAMLILIK KARTI (LOT KARTELASI)", "FABRIC COLOUR CONTINUITY CARD (LOT CARD)", "كارت استمرارية لون القماش (كارت اللوت)"),
    body: [
      GENEL,
      { kv: [ [ Lb("Model:", "Style:", "الموديل:", 6), Bl(12), Lb("Sipariş no:", "Order no:", "رقم الأوردر:", 7), Bl(9), Lb("Müşteri:", "Customer:", "العميل:", 6), Bl(6) ],
               [ Lb("Kumaş cinsi / kodu:", "Fabric type / code:", "نوع / كود القماش:", 6), Bl(12), Lb("Renk adı / kodu:", "Colour name / code:", "اسم / كود اللون:", 7), Bl(9), Lb("Tedarikçi:", "Supplier:", "المورد:", 6), Bl(6) ],
               [ Lb("Referans onayı:", "Ref. approval:", "اعتماد المرجع:", 6), Bl(12), Lb("Tarih:", "Date:", "التاريخ:", 7), Ph(PH_DATE, 9), Lb("Hazırlayan:", "Prepared by:", "إعداد:", 6), Bl(6) ] ] },
      { bar: T("LOT KARTELA TABLOSU (her lottan bir kartela yapıştırılır)", "Lot Card Table (one swatch is attached per lot)", "جدول كارت اللوت (بتتلصق عينة من كل لوت)") },
      { table: { rows: 8, rowH: 42, cols: [
        C("Lot / Parti no", "Lot / Batch no", "رقم اللوت / الباتش", 6), C("Top adedi", "Roll qty", "عدد الرولات", 4), C("Metre / Kg", "Metres / Kg", "متر / كجم", 5), C("Kartela yapıştırma alanı", "Swatch attachment area", "مساحة لصق العينة", 9),
        G("Işık kabini", "Light cabinet", "كابينة الإضاءة", C("D65", "D65", "D65", 3)), G("Işık kabini", "Light cabinet", "كابينة الإضاءة", C("TL84", "TL84", "TL84", 3)),
        G("Referansa göre", "Against reference", "بالنسبة للمرجع", C("Uygun", "OK", "مطابق", 3)), G("Referansa göre", "Against reference", "بالنسبة للمرجع", C("Uygun değil", "Not OK", "غير مطابق", 3)),
        C("Ton farkı notu / karar", "Shade difference note / decision", "ملاحظة فرق الدرجة / القرار", 6), C("Kontrol tarihi", "Check date", "تاريخ الفحص", 4, { ph: PH_DATE }) ] } },
      { note: T("Her lot, onaylı referansa ve bir önceki lota göre ışık kabininde (D65 ve TL84) karşılaştırılır; sonuç müşterinin belirttiği toleransa göre değerlendirilir. Aynı siparişte farklı lotlar aynı pastalda kullanılmaz. Uygun değilse lot karantinaya alınır ve Uygunsuz Malzeme Bildirim Formu (EMS.DP.FRM.08.02) açılır. Boyahanenin Renk Arşiv Kartelası (EMS.QA.KRT.07.01) ayrıdır; bu kart gelen kumaşın lot devamlılığı içindir.", "Each lot is compared with the approved reference and with the previous lot in the light cabinet (D65 and TL84); the result is judged against the customer's tolerance. Different lots of the same order are not used in the same marker. If not acceptable the lot is quarantined and a Non-conforming Material Notification (EMS.DP.FRM.08.02) is opened. The dye house Colour Archive Card (EMS.QA.KRT.07.01) is separate; this card is for lot continuity of incoming fabric.", "كل لوت بيتقارن بالمرجع المعتمد وباللوت اللي قبله في كابينة الإضاءة (D65 و TL84)؛ والنتيجة بتتقيّم حسب سماحية العميل. اللوتات المختلفة في نفس الأوردر ما بتتستخدمش في نفس المارکر. لو مش مطابق اللوت بيتحجز ويتفتح نموذج إخطار المواد غير المطابقة (EMS.DP.FRM.08.02). كارت أرشيف الألوان بتاع المصبغة (EMS.QA.KRT.07.01) منفصل؛ والكارت ده لاستمرارية لوت القماش الوارد."), h: 44 },
      { sign: [ T("Kontrol Eden (Kalite Kontrol)", "Checked By (Quality Control)", "الفاحص (مراقبة الجودة)"), T("Planlama", "Planning", "التخطيط"), T("Kalite Müdürü", "Quality Manager", "مدير الجودة") ] }
    ] },
  // 4 ---------------------------------------------------------------------------------
  { code: "NSCS.WH.FRM.01.02", file: "NSCS.WH.FRM.01.02. Kumaş Stok Bilgi Kartı", folder: "2-Kumaş Kontrol Bölümü", mfolder: "Kumaş Kontrol Bölümü", land: true,
    title: T("KUMAŞ STOK BİLGİ KARTI", "FABRIC STOCK INFORMATION CARD", "كارت معلومات مخزون القماش"),
    body: [
      GENEL,
      { kv: [ [ Lb("Kumaş kodu / cinsi:", "Fabric code / type:", "كود / نوع القماش:", 8), Bl(15), Lb("Tedarikçi:", "Supplier:", "المورد:", 7), Bl(16) ],
               [ Lb("Model / Sipariş no:", "Style / Order no:", "الموديل / رقم الأوردر:", 8), Bl(15), Lb("Renk / Lot:", "Colour / Lot:", "اللون / اللوت:", 7), Bl(16) ],
               [ Lb("Giriş tarihi:", "Receiving date:", "تاريخ الاستلام:", 8), Ph(PH_DATE, 15), Lb("Depo / raf:", "Warehouse / rack:", "المخزن / الرف:", 7), Bl(16) ] ] },
      { bar: T("TOP BAZLI KONTROL VE STOK DURUMU", "Roll-by-Roll Inspection and Stock Status", "حالة الفحص والمخزون لكل رول") },
      { table: { rows: 18, rowH: 17, cols: [
        C("Top no", "Roll no", "رقم الرول", 6), C("Kabul metresi", "Received metres", "الأمتار المستلمة", 5),
        G("Kontrol edildi mi?", "Inspected?", "تم الفحص؟", C("Evet", "Yes", "نعم", 3)), G("Kontrol edildi mi?", "Inspected?", "تم الفحص؟", C("Hayır", "No", "لا", 3)),
        C("4 puan (puan / 100 m²)", "4-point (pts / 100 m²)", "4 نقاط (نقطة / 100 م²)", 5),
        G("Karar", "Decision", "القرار", C("Kabul", "Accept", "قبول", 3)), G("Karar", "Decision", "القرار", C("Karantina", "Quarantine", "حجر", 3)), G("Karar", "Decision", "القرار", C("Ret", "Reject", "رفض", 3)),
        C("Çıkış tarihi", "Issue date", "تاريخ الصرف", 5, { ph: PH_DATE }), C("Çıkış metresi", "Issued metres", "الأمتار المصروفة", 5), C("Kalan metre", "Remaining metres", "الأمتار المتبقية", 5) ] } },
      { kv: [ [ Lb("Toplam top:", "Total rolls:", "إجمالي الرولات:", 6), Bl(4), Lb("Kontrol edilen top:", "Rolls inspected:", "الرولات المفحوصة:", 8), Bl(4), Lb("Karantinadaki top:", "Rolls in quarantine:", "الرولات في الحجر:", 8), Bl(4), Lb("Toplam metre:", "Total metres:", "إجمالي الأمتار:", 8), Bl(4) ] ] },
      { note: T("Kart, kumaşın yanında durur. Kontrolü yapılan top için «Evet» işaretlenir ve 4 puan sonucu yazılır (EMS.QA.FRM.01.03). Karantinadaki toplar ayrı rafta tutulur; çıkış ve kalan metre her çıkışta güncellenir. Kumaş Kabul Formu (EMS.WH.FRM.01.01) ve Stok Sayım Formu (EMS.DP.FRM.08.03) ayrıca kullanılmaya devam eder.", "The card stays with the fabric. «Yes» is marked for each inspected roll and the 4-point result is written (EMS.QA.FRM.01.03). Rolls in quarantine are kept on a separate rack; issued and remaining metres are updated at every issue. The Fabric Receiving Form (EMS.WH.FRM.01.01) and the Stock Count Form (EMS.DP.FRM.08.03) continue to be used separately.", "الكارت بيفضل مع القماش. بيتعلّم «نعم» للرول المفحوص وبتتكتب نتيجة 4 نقاط (EMS.QA.FRM.01.03). الرولات المحجوزة بتتحفظ على رف منفصل؛ وبتتحدّث الأمتار المصروفة والمتبقية مع كل صرف. نموذج استلام القماش (EMS.WH.FRM.01.01) ونموذج جرد المخزون (EMS.DP.FRM.08.03) فاضلين منفصلين."), h: 40 },
      { sign: [ T("Depo Sorumlusu", "Warehouse Officer", "مسؤول المخزن"), T("Kontrol Eden (Kalite Kontrol)", "Checked By (Quality Control)", "الفاحص (مراقبة الجودة)"), T("Kalite Müdürü", "Quality Manager", "مدير الجودة") ] }
    ] },
  // 5 ---------------------------------------------------------------------------------
  { code: "NSCS.QA.FRM.02.04", file: "NSCS.QA.FRM.02.04. Serim Kat Raporu", folder: "3. Kesimhane Bölümü", mfolder: "Kesimhane Bölümü", land: true,
    title: T("SERİM KAT RAPORU", "LAY (PLY) REPORT", "تقرير طبقات الفرد"),
    body: [
      GENEL,
      { kv: [ [ Lb("Model:", "Style:", "الموديل:", 6), Bl(10), Lb("Sipariş no:", "Order no:", "رقم الأوردر:", 7), Bl(9), Lb("Renk:", "Colour:", "اللون:", 5), Bl(9) ],
               [ Lb("Pastal no:", "Marker no:", "رقم المارکر:", 6), Bl(10), Lb("Masa no:", "Table no:", "رقم الترابيزة:", 7), Bl(9), Lb("Tarih:", "Date:", "التاريخ:", 5), Ph(PH_DATE, 9) ],
               [ Lb("Planlanan kat:", "Planned plies:", "الطبقات المخططة:", 6), Bl(10), Lb("Pastal boyu (cm):", "Marker length (cm):", "طول المارکر (سم):", 7), Bl(9), Lb("Serici:", "Spreader:", "الفارد:", 5), Bl(9) ] ] },
      { bar: T("SERİM KAYDI", "Spreading Record", "سجل الفرد") },
      { table: { rows: 16, rowH: 17, cols: [
        C("Sıra", "No.", "م", 3, { num: true }), C("Top no", "Roll no", "رقم الرول", 5), C("Lot", "Lot", "اللوت", 5), C("Serilen kat", "Plies spread", "الطبقات المفرودة", 4),
        C("Top sonu artığı (cm)", "End-of-roll remnant (cm)", "باقي نهاية الرول (سم)", 5), C("Atılan / fire (cm)", "Waste / loss (cm)", "الهالك / الفاقد (سم)", 5),
        G("Kumaş hatası var mı?", "Fabric fault?", "هل في عيب قماش؟", C("Var", "Yes", "نعم", 3)), G("Kumaş hatası var mı?", "Fabric fault?", "هل في عيب قماش؟", C("Yok", "No", "لا", 3)),
        C("Kümülatif kat", "Cumulative plies", "إجمالي الطبقات", 5), C("Not / hata konumu", "Note / fault position", "ملاحظة / موضع العيب", 8) ] } },
      { kv: [ [ Lb("Toplam serilen kat:", "Total plies spread:", "إجمالي الطبقات المفرودة:", 11), Bl(5), Lb("Planlanan kat:", "Planned plies:", "الطبقات المخططة:", 9), Bl(5), Lb("Fark:", "Difference:", "الفرق:", 6), Bl(10) ] ] },
      { note: T("Kumaş gerilmeden serilir ve dinlendirme süresi doldurulmuş olmalıdır (EMS.QA.FRM.01.01). Serilen kat sayısı planlananla eşleşmelidir; fark varsa sebebi not alanına yazılır. Farklı lotlar aynı pastalda karıştırılmaz. Top sonu artığı ve fire her kat için ölçülür. Kesim Kontrol Formu (EMS.QA.FRM.02.01) ayrıca kullanılır.", "Fabric is spread without tension and the relaxing time must be completed (EMS.QA.FRM.01.01). The number of plies spread must match the plan; any difference is explained in the note field. Different lots are not mixed in one marker. End-of-roll remnant and waste are measured for each ply. The Cutting Room Control Form (EMS.QA.FRM.02.01) is used separately.", "القماش بيتفرد من غير شد ولازم تكون مدة التريّح خلصت (EMS.QA.FRM.01.01). عدد الطبقات المفرودة لازم يطابق المخطط؛ ولو في فرق بيتكتب السبب في خانة الملاحظة. اللوتات المختلفة ما بتتخلطش في مارکر واحد. باقي نهاية الرول والفاقد بيتقاسوا لكل طبقة. نموذج مراقبة غرفة القص (EMS.QA.FRM.02.01) بيتستخدم منفصل."), h: 40 },
      { sign: [ T("Serici", "Spreader", "الفارد"), T("Kesim Sorumlusu", "Cutting Supervisor", "مسؤول القص"), T("Kontrol Eden (Kalite Kontrol)", "Checked By (Quality Control)", "الفاحص (مراقبة الجودة)") ] }
    ] },
  // 6 ---------------------------------------------------------------------------------
  { code: "NSCS.QA.FRM.02.05", file: "NSCS.QA.FRM.02.05. Günlük Kesim Raporu", folder: "3. Kesimhane Bölümü", mfolder: "Kesimhane Bölümü", land: true,
    title: T("GÜNLÜK KESİM RAPORU", "DAILY CUTTING REPORT", "تقرير القص اليومي"),
    body: [
      GENEL,
      { kv: [ [ Lb("Tarih:", "Date:", "التاريخ:", 6), Ph(PH_DATE, 10), Lb("Vardiya:", "Shift:", "الوردية:", 7), Bl(9), Lb("Kesim sorumlusu:", "Cutting supervisor:", "مسؤول القص:", 7), Bl(7) ] ] },
      { bar: T("GÜNLÜK KESİM KAYDI", "Daily Cutting Record", "سجل القص اليومي") },
      { table: { rows: 14, rowH: 17, cols: [
        C("Sıra", "No.", "م", 3, { num: true }), C("Model", "Style", "الموديل", 5), C("Sipariş no", "Order no", "رقم الأوردر", 4), C("Renk", "Colour", "اللون", 4), C("Pastal no", "Marker no", "رقم المارکر", 4), C("Kat", "Plies", "الطبقات", 3),
        G("Beden bazlı kesilen adet", "Cut quantity by size", "الكمية المقصوصة حسب المقاس", C("Beden ____", "Size ____", "مقاس ____", 3)), G("Beden bazlı kesilen adet", "Cut quantity by size", "الكمية المقصوصة حسب المقاس", C("Beden ____", "Size ____", "مقاس ____", 3)),
        G("Beden bazlı kesilen adet", "Cut quantity by size", "الكمية المقصوصة حسب المقاس", C("Beden ____", "Size ____", "مقاس ____", 3)), G("Beden bazlı kesilen adet", "Cut quantity by size", "الكمية المقصوصة حسب المقاس", C("Beden ____", "Size ____", "مقاس ____", 3)),
        G("Beden bazlı kesilen adet", "Cut quantity by size", "الكمية المقصوصة حسب المقاس", C("Beden ____", "Size ____", "مقاس ____", 3)),
        C("Toplam kesilen", "Total cut", "إجمالي المقصوص", 4), C("Hatalı kesim / fire", "Faulty cut / loss", "قص معيب / فاقد", 4) ] } },
      { kv: [ [ Lb("Günlük toplam kesilen adet:", "Total pieces cut today:", "إجمالي القطع المقصوصة اليوم:", 12), Bl(8), Lb("Toplam hatalı kesim / fire:", "Total faulty cut / loss:", "إجمالي القص المعيب / الفاقد:", 12), Bl(14) ] ] },
      { note: T("Her pastal kesildikten sonra kat sayısı ve beden bazlı adetler yazılır; günlük toplam vardiya sonunda hesaplanır. Hatalı kesim varsa nedeni Kesimhane Tasnif Hata Formu'na (EMS.QA.FRM.02.02) işlenir. Rapor planlamaya iletilir.", "After each marker is cut the number of plies and quantities by size are written; the daily total is calculated at the end of the shift. Any faulty cut is recorded in the Cutting Room Sorting Fault Form (EMS.QA.FRM.02.02). The report is sent to planning.", "بعد قص كل مارکر بتتكتب عدد الطبقات والكميات حسب المقاس؛ والإجمالي اليومي بيتحسب في نهاية الوردية. أي قص معيب بيتسجل في نموذج أخطاء فرز غرفة القص (EMS.QA.FRM.02.02). والتقرير بيتبعت للتخطيط."), h: 32 },
      { sign: [ T("Hazırlayan (Kesim Sorumlusu)", "Prepared By (Cutting Supervisor)", "إعداد (مسؤول القص)"), T("Kontrol Eden (Kalite Kontrol)", "Checked By (Quality Control)", "الفاحص (مراقبة الجودة)"), T("Onaylayan (Üretim Müdürü)", "Approved By (Production Manager)", "اعتماد (مدير الإنتاج)") ] }
    ] },
  // 7 ---------------------------------------------------------------------------------
  { code: "NSCS.LB.FRM.09.06", file: "NSCS.LB.FRM.09.06. Işık Kabini Renk Kontrol Raporu", folder: "11. Laboratuvar ve Kalibrasyon", mfolder: "Laboratuvar ve Kalibrasyon", land: true,
    title: T("IŞIK KABİNİ RENK KONTROL RAPORU", "LIGHT CABINET COLOUR CONTROL REPORT", "تقرير مراقبة اللون بكابينة الإضاءة"),
    body: [
      GENEL,
      { kv: [ [ Lb("Model / Sipariş no:", "Style / Order no:", "الموديل / رقم الأوردر:", 8), Bl(13), Lb("Müşteri:", "Customer:", "العميل:", 6), Bl(8), Lb("Tarih:", "Date:", "التاريخ:", 5), Ph(PH_DATE, 6) ],
               [ Lb("Malzeme:", "Material:", "الخامة:", 8), Bl(13), Lb("Tedarikçi:", "Supplier:", "المورد:", 6), Bl(8), Lb("Kabin no:", "Cabinet no:", "رقم الكابينة:", 5), Bl(6) ] ] },
      { bar: T("RENK DEĞERLENDİRMESİ (U = Uygun, UD = Uygun değil)", "Colour Assessment (OK = Acceptable, NOK = Not acceptable)", "تقييم اللون (م = مطابق، غ م = غير مطابق)") },
      { table: { rows: 12, rowH: 22, cols: [
        C("No", "No.", "م", 3, { num: true }), C("Numune / parti no", "Sample / batch no", "رقم العينة / الباتش", 7), C("Malzeme / renk adı", "Material / colour name", "الخامة / اسم اللون", 8),
        G("Işık kaynağı", "Light source", "مصدر الإضاءة", C("D65 (gün ışığı)", "D65 (daylight)", "D65 (ضوء النهار)", 4)), G("Işık kaynağı", "Light source", "مصدر الإضاءة", C("TL84 (mağaza)", "TL84 (store)", "TL84 (محل)", 4)),
        G("Işık kaynağı", "Light source", "مصدر الإضاءة", C("A (akkor)", "A (incandescent)", "A (متوهج)", 4)), G("Işık kaynağı", "Light source", "مصدر الإضاءة", C("UV", "UV", "UV", 4)),
        G("Metamerizm", "Metamerism", "الميتاميريزم", C("Var", "Yes", "يوجد", 3)), G("Metamerizm", "Metamerism", "الميتاميريزم", C("Yok", "No", "لا يوجد", 3)),
        C("Karar (Onay / Şartlı / Ret)", "Decision (Approve / Conditional / Reject)", "القرار (اعتماد / مشروط / رفض)", 6) ] } },
      { note: T("Numune, onaylı referansla aynı kabinde, aynı açı ve mesafeden D65, TL84, A ve gerektiğinde UV ışığı altında karşılaştırılır; değerlendirme müşterinin belirttiği ışık kaynağına göre yapılır. Renk ışık kaynağına göre değişiyorsa metamerizm «Var» işaretlenir. Kabin lambalarının ömrü ve temizliği kontrol edilir. Laboratuvar Renk Çalışması (EMS.QA.FRM.07.16) boyahane reçete çalışması içindir; bu rapor gelen ve üretimdeki malzemenin renk kontrolüdür.", "The sample is compared with the approved reference in the same cabinet, at the same angle and distance, under D65, TL84, A and, where required, UV light; the assessment follows the light source stated by the customer. If the colour changes with the light source, metamerism is marked «Yes». Lamp life and cleanliness of the cabinet are checked. The Laboratory Colour Study (EMS.QA.FRM.07.16) is for dye-house recipe work; this report is the colour control of incoming and in-production material.", "العينة بتتقارن بالمرجع المعتمد في نفس الكابينة ونفس الزاوية والمسافة تحت ضوء D65 و TL84 و A وعند اللزوم UV؛ والتقييم حسب مصدر الإضاءة اللي حدده العميل. لو اللون بيتغير حسب الإضاءة بيتعلّم الميتاميريزم «يوجد». بيتفحص عمر اللمبات ونظافة الكابينة. دراسة اللون المعملية (EMS.QA.FRM.07.16) لوصفات المصبغة؛ والتقرير ده لفحص لون الخامات الواردة وتحت التصنيع."), h: 48 },
      { sign: [ T("Kontrol Eden (Laboratuvar / Kalite)", "Checked By (Laboratory / Quality)", "الفاحص (المعمل / الجودة)"), T("Kalite Müdürü", "Quality Manager", "مدير الجودة"), T("Onaylayan", "Approved By", "اعتماد") ] }
    ] },
  // 8 ---------------------------------------------------------------------------------
  { code: "NSCS.QA.FRM.03.15", file: "NSCS.QA.FRM.03.15. Saatlik Dikim Üretim Raporu", folder: "4. Dikimhane Bölümü", mfolder: "Dikimhane Bölümü", land: true,
    title: T("SAATLİK DİKİM ÜRETİM RAPORU", "HOURLY SEWING PRODUCTION REPORT", "تقرير إنتاج الخياطة بالساعة"),
    body: [
      GENEL,
      { kv: [ [ Lb("Hat no:", "Line no:", "رقم الخط:", 6), Bl(8), Lb("Model:", "Style:", "الموديل:", 6), Bl(12), Lb("Sipariş no:", "Order no:", "رقم الأوردر:", 7), Bl(7) ],
               [ Lb("Tarih:", "Date:", "التاريخ:", 6), Ph(PH_DATE, 8), Lb("Günlük hedef (adet):", "Daily target (pcs):", "الهدف اليومي (قطعة):", 10), Bl(8), Lb("Operatör sayısı:", "Operators:", "عدد العمال:", 8), Bl(6) ] ] },
      { bar: T("SAATLİK HEDEF VE ÇIKAN ADET (hat panosuyla aynı)", "Hourly Target and Output (same as the line board)", "الهدف والإنتاج بالساعة (نفس لوحة الخط)") },
      { table: { rows: 10, rowH: 21, cols: [
        C("Saat dilimi", "Time slot", "الفترة الزمنية", 7, { data: 0 }), C("Saatlik hedef", "Hourly target", "الهدف بالساعة", 5), C("Çıkan adet", "Output", "الإنتاج", 5), C("Kümülatif hedef", "Cumulative target", "الهدف التراكمي", 5), C("Kümülatif çıkan", "Cumulative output", "الإنتاج التراكمي", 5),
        C("Fark (+ / −)", "Variance (+ / −)", "الفرق (+ / −)", 4), C("Tamir / hatalı adet", "Repair / defective pcs", "قطع إصلاح / معيبة", 5), C("Duruş (dk)", "Downtime (min)", "التوقف (دقيقة)", 4), C("Duruş / sapma nedeni", "Reason for stop / variance", "سبب التوقف / الانحراف", 6) ],
        data: [ [ "08:00 – 09:00" ], [ "09:00 – 10:00" ], [ "10:00 – 11:00" ], [ "11:00 – 12:00" ], [ "12:00 – 13:00" ], [ "13:00 – 14:00" ], [ "14:00 – 15:00" ], [ "15:00 – 16:00" ], [ "16:00 – 17:00" ], [ "17:00 – 18:00" ] ] } },
      { kv: [ [ Lb("Toplam çıkan adet:", "Total output:", "إجمالي الإنتاج:", 10), Bl(5), Lb("Hedef gerçekleşme (%):", "Target achieved (%):", "تحقيق الهدف (%):", 12), Bl(5), Lb("Toplam tamir / hatalı:", "Total repair / defective:", "إجمالي الإصلاح / المعيب:", 9), Bl(5) ] ] },
      { note: T("Saatlik hedef hat panosuna yazılır; her saat sonunda çıkan adet bu forma işlenir. Hedefin altında kalan saatlerde neden yazılır (arıza, malzeme beklemesi, devamsızlık vb.). Saat dilimleri vardiyaya göre düzenlenebilir. Hedef gerçekleşme (%) = toplam çıkan × 100 / günlük hedef. Hat içi kalite için Dikim Proses Kontrol Formu (EMS.QA.FRM.03.01) ayrıca kullanılır.", "The hourly target is written on the line board; the output is entered in this form at the end of every hour. For hours below target the reason is written (breakdown, waiting for material, absence, etc.). Time slots may be adjusted to the shift. Target achieved (%) = total output × 100 / daily target. The Sewing Process Control Form (EMS.QA.FRM.03.01) is used separately for in-line quality.", "الهدف بالساعة بيتكتب على لوحة الخط؛ والإنتاج بيتسجل في النموذج ده في آخر كل ساعة. في الساعات اللي تحت الهدف بيتكتب السبب (عطل، انتظار خامة، غياب...). الفترات ممكن تتعدل حسب الوردية. تحقيق الهدف (%) = إجمالي الإنتاج × 100 / الهدف اليومي. نموذج مراقبة عملية الخياطة (EMS.QA.FRM.03.01) بيتستخدم منفصل لجودة الخط."), h: 40 },
      { sign: [ T("Hat Sorumlusu", "Line Supervisor", "مسؤول الخط"), T("Üretim Sorumlusu", "Production Supervisor", "مسؤول الإنتاج"), T("Kalite Müdürü", "Quality Manager", "مدير الجودة") ] }
    ] },
  // 9 ve 10 ---------------------------------------------------------------------------
  { code: "NSCS.QA.FRM.05.06", file: "NSCS.QA.FRM.05.06. Üst Grup Kalite Kontrol Formu", folder: "5. Ütü Final Kontrol Bölümü", mfolder: "Ütü Final Kontrol Bölümü", land: false,
    title: T("ÜST GRUP KALİTE KONTROL FORMU", "TOPS QUALITY CONTROL FORM", "نموذج مراقبة جودة الملابس العلوية"),
    body: [ GENEL, "KV_QC",
      { bar: T("KONTROL NOKTALARI VE HATA ADEDİ", "Check Points and Defect Count", "نقاط الفحص وعدد العيوب") },
      { table: { rows: 16, rowH: 17, cols: [
        C("No", "No.", "م", 3, { num: true }), C("Kontrol noktası", "Check point", "نقطة الفحص", 18, { data: 0 }),
        G("Hata adedi", "Defect count", "عدد العيوب", C("Minör", "Minor", "ثانوي", 4)), G("Hata adedi", "Defect count", "عدد العيوب", C("Majör", "Major", "رئيسي", 4)), G("Hata adedi", "Defect count", "عدد العيوب", C("Kritik", "Critical", "حرج", 4)),
        C("Hatanın yeri / açıklama", "Defect location / description", "موضع العيب / الوصف", 13) ],
        data: [
          [ T("Yaka / boyun: simetri, form, etiket yeri", "Collar / neck: symmetry, shape, label position", "الياقة / الرقبة: التماثل والشكل وموضع الليبل") ],
          [ T("Omuz dikişleri ve omuz eğimi", "Shoulder seams and shoulder slope", "خياطة الكتف وميل الكتف") ],
          [ T("Kol takma, kol boyu ve simetri", "Sleeve setting, sleeve length and symmetry", "تركيب الكم وطوله والتماثل") ],
          [ T("Kol ağzı / manşet ve etek bitişi", "Cuff / sleeve opening and hem finish", "نهاية الكم / الأسورة وطرف الذيل") ],
          [ T("Ön - arka boy ve genişlik (ölçü formuna göre)", "Front - back length and width (per measurement form)", "الطول والعرض أمام - خلف (حسب نموذج القياس)") ],
          [ T("Cep, pat, kapak simetri ve yerleşimi", "Pocket, flap, placket symmetry and position", "تماثل وموضع الجيب والفلاب والبلاكيت") ],
          [ T("Fermuar / düğme / ilik / çıtçıt çalışması", "Zipper / button / buttonhole / snap function", "أداء السوستة / الزرار / العروة / الكبسولة") ],
          [ T("Dikiş kalitesi: atlama, sökük, dikiş sıklığı", "Stitch quality: skipped, open seam, stitch density", "جودة الخياطة: غرز مفقودة، فتح، كثافة الغرز") ],
          [ T("Baskı / nakış yeri, netliği ve yapışması", "Print / embroidery position, clarity and adhesion", "موضع ووضوح والتصاق الطباعة / التطريز") ],
          [ T("Kumaş: leke, delik, renk farkı, desen uyumu", "Fabric: stain, hole, shade difference, pattern match", "القماش: بقع، ثقوب، فرق لون، تطابق الرسم") ],
          [ T("Etiketler: ana, bakım, beden, yerleşim", "Labels: main, care, size, position", "الليبلات: الرئيسي والعناية والمقاس والموضع") ],
          [ T("İplik uçları ve temizlik", "Loose threads and cleanliness", "خيوط زائدة والنظافة") ],
          [ T("Ütü ve görünüm (parlama, buruşukluk)", "Pressing and appearance (shine, creases)", "الكي والمظهر (لمعان، تجعيد)") ],
          [ T("Yan dikiş bükülmesi (torsion)", "Side seam twisting (torsion)", "التواء الخياطة الجانبية (torsion)") ],
          [ T("Ambalaj: katlama, poşet, askı / etiket", "Packing: folding, poly bag, hanger / tag", "التغليف: الطي والكيس والشماعة / الليبل") ],
          [ T("Metal / yabancı madde (kırık iğne, toka vb.)", "Metal / foreign matter (broken needle, buckle, etc.)", "معدن / أجسام غريبة (إبرة مكسورة، إبزيم...)") ] ] } },
      "TOT_QC", "NOTE_QC", { sign: [ T("Kontrol Eden (Kalite Kontrol)", "Checked By (Quality Control)", "الفاحص (مراقبة الجودة)"), T("Üretim Sorumlusu", "Production Supervisor", "مسؤول الإنتاج"), T("Kalite Müdürü", "Quality Manager", "مدير الجودة") ] }
    ] },
  { code: "NSCS.QA.FRM.05.07", file: "NSCS.QA.FRM.05.07. Alt Grup Kalite Kontrol Formu", folder: "5. Ütü Final Kontrol Bölümü", mfolder: "Ütü Final Kontrol Bölümü", land: false,
    title: T("ALT GRUP KALİTE KONTROL FORMU", "BOTTOMS QUALITY CONTROL FORM", "نموذج مراقبة جودة الملابس السفلية"),
    body: [ GENEL, "KV_QC",
      { bar: T("KONTROL NOKTALARI VE HATA ADEDİ", "Check Points and Defect Count", "نقاط الفحص وعدد العيوب") },
      { table: { rows: 16, rowH: 17, cols: [
        C("No", "No.", "م", 3, { num: true }), C("Kontrol noktası", "Check point", "نقطة الفحص", 18, { data: 0 }),
        G("Hata adedi", "Defect count", "عدد العيوب", C("Minör", "Minor", "ثانوي", 4)), G("Hata adedi", "Defect count", "عدد العيوب", C("Majör", "Major", "رئيسي", 4)), G("Hata adedi", "Defect count", "عدد العيوب", C("Kritik", "Critical", "حرج", 4)),
        C("Hatanın yeri / açıklama", "Defect location / description", "موضع العيب / الوصف", 13) ],
        data: [
          [ T("Bel bandı: genişlik, simetri, burulma", "Waistband: width, symmetry, twisting", "حزام الوسط: العرض والتماثل والالتواء") ],
          [ T("Bel lastiği / çekme ipi çalışması", "Waist elastic / drawcord function", "أداء استيك الوسط / الحبل") ],
          [ T("İlik ve düğme hizası", "Buttonhole and button alignment", "محاذاة العروة والزرار") ],
          [ T("Ön fermuar / düğme / çıtçıt çalışması", "Front zipper / button / snap function", "أداء السوستة / الزرار / الكبسولة الأمامية") ],
          [ T("Ön - arka çatal (rise) ve çatal dikişi dayanımı", "Front - back rise and crotch seam strength", "الارتفاع أمام - خلف ومتانة خياطة الفخذ") ],
          [ T("Ön ve arka cepler: simetri, ağız, bitiş", "Front and back pockets: symmetry, opening, finish", "الجيوب الأمامية والخلفية: التماثل والفتحة والنهاية") ],
          [ T("Paça boyu (iç / dış) ve simetri", "Leg length (inseam / outseam) and symmetry", "طول الرجل (داخلي / خارجي) والتماثل") ],
          [ T("Paça ağzı / manşet bitişi", "Leg opening / cuff finish", "نهاية فتحة الرجل / الأسورة") ],
          [ T("Kalça ve bacak genişliği (ölçü formuna göre)", "Hip and leg width (per measurement form)", "عرض الورك والرجل (حسب نموذج القياس)") ],
          [ T("Dikiş kalitesi: atlama, sökük, dikiş sıklığı", "Stitch quality: skipped, open seam, stitch density", "جودة الخياطة: غرز مفقودة، فتح، كثافة الغرز") ],
          [ T("Yan / iç dikiş bükülmesi (torsion)", "Side / inseam twisting (torsion)", "التواء الخياطة الجانبية / الداخلية (torsion)") ],
          [ T("Baskı / nakış / aksesuar yeri ve sağlamlığı", "Print / embroidery / accessory position and security", "موضع ومتانة الطباعة / التطريز / الإكسسوار") ],
          [ T("Kumaş: leke, delik, renk farkı", "Fabric: stain, hole, shade difference", "القماش: بقع، ثقوب، فرق لون") ],
          [ T("Etiketler: yerleşim ve içerik", "Labels: position and content", "الليبلات: الموضع والمحتوى") ],
          [ T("İplik uçları, ütü ve görünüm", "Loose threads, pressing and appearance", "خيوط زائدة والكي والمظهر") ],
          [ T("Ambalaj ve metal / yabancı madde", "Packing and metal / foreign matter", "التغليف ومعدن / أجسام غريبة") ] ] } },
      "TOT_QC", "NOTE_QC", { sign: [ T("Kontrol Eden (Kalite Kontrol)", "Checked By (Quality Control)", "الفاحص (مراقبة الجودة)"), T("Üretim Sorumlusu", "Production Supervisor", "مسؤول الإنتاج"), T("Kalite Müdürü", "Quality Manager", "مدير الجودة") ] }
    ] },
  // 11 --------------------------------------------------------------------------------
  { code: "NSCS.QA.FRM.04.07", file: "NSCS.QA.FRM.04.07. Yıkama Sonrası Kalite Kontrol Formu (N10)", folder: "4. Yıkama Bölümü (ERTELENDİ)", mfolder: "Yıkama Bölümü (ERTELENDİ)", land: false,
    title: T("YIKAMA SONRASI KALİTE KONTROL FORMU (N10)", "POST-WASH QUALITY CONTROL FORM (N10)", "نموذج مراقبة الجودة بعد الغسيل (N10)"),
    body: [
      GENEL,
      { kv: [ [ Lb("Model / Sipariş no:", "Style / Order no:", "الموديل / رقم الأوردر:", 8), Bl(15), Lb("Müşteri:", "Customer:", "العميل:", 6), Bl(17) ],
               [ Lb("Yıkama reçetesi / kodu:", "Wash recipe / code:", "وصفة / كود الغسيل:", 8), Bl(15), Lb("Renk:", "Colour:", "اللون:", 6), Bl(17) ],
               [ Lb("Parti adedi:", "Lot qty:", "كمية الباتش:", 8), Bl(7), Lb("Numune adedi:", "Sample qty:", "حجم العينة:", 8), Bl(7), Lb("Tarih:", "Date:", "التاريخ:", 6), Ph(PH_DATE, 10) ] ] },
      { bar: T("YIKAMA SONRASI KONTROL", "Post-Wash Inspection", "الفحص بعد الغسيل") },
      { table: { rows: 12, rowH: 20, cols: [
        C("No", "No.", "م", 3, { num: true }), C("Kontrol maddesi", "Check item", "بند الفحص", 19, { data: 0 }), C("Standart / referans", "Standard / reference", "المعيار / المرجع", 10, { data: 1 }),
        C("Geçti", "Pass", "نجح", 4), C("Kaldı", "Fail", "فشل", 4), C("Adet / not", "Qty / note", "الكمية / ملاحظة", 6) ],
        data: [
          [ T("Renk ve ton", "Colour and shade", "اللون والدرجة"), T("Onaylı yıkama numunesi", "Approved wash sample", "عينة الغسيل المعتمدة") ],
          [ T("Yıkama efekti / aşınma görünümü", "Wash effect / abrasion appearance", "تأثير الغسيل / مظهر التآكل"), T("Onaylı yıkama numunesi", "Approved wash sample", "عينة الغسيل المعتمدة") ],
          [ T("Leke, pas, kirlenme", "Stain, rust, soiling", "بقع، صدأ، اتساخ"), T("Yok", "None", "لا يوجد") ],
          [ T("Yan / iç dikiş bükülmesi", "Side / inseam twisting", "التواء الخياطة الجانبية / الداخلية"), T("Müşteri limiti", "Customer limit", "حد العميل") ],
          [ T("Dikiş kırışması ve dikiş açılması", "Seam puckering and seam opening", "تجعد وفتح الخياطة"), T("Yok", "None", "لا يوجد") ],
          [ T("Delik, yırtık, hasar", "Hole, tear, damage", "ثقوب، تمزق، تلف"), T("Yok", "None", "لا يوجد") ],
          [ T("Ölçüler (Yıkama Öncesi ve Sonrası Ölçü Formu)", "Measurements (Pre- and Post-Wash Measurement Form)", "المقاسات (نموذج القياس قبل وبعد الغسيل)"), T("NSCS.QA.FRM.04.08", "NSCS.QA.FRM.04.08", "NSCS.QA.FRM.04.08") ],
          [ T("Düğme, fermuar, perçin çalışması ve renk akması", "Button, zipper, rivet function and colour bleeding", "أداء الزرار والسوستة والبرشام وسيلان اللون"), T("Çalışır, akma yok", "Works, no bleeding", "شغال ومفيش سيلان") ],
          [ T("Baskı / nakış / etiket bozulması", "Print / embroidery / label deterioration", "تلف الطباعة / التطريز / الليبل"), T("Bozulma yok", "No deterioration", "لا يوجد تلف") ],
          [ T("Koku ve nem", "Odour and moisture", "الرائحة والرطوبة"), T("Koku yok, kuru", "No odour, dry", "من غير رائحة وجاف") ],
          [ T("Ütü ve katlama görünümü", "Pressing and folding appearance", "مظهر الكي والطي"), T("Düzgün", "Neat", "منتظم") ],
          [ T("Tamir gereken ürün", "Products needing repair", "منتجات تحتاج إصلاح"), T("Adet yazılır", "Write qty", "تُكتب الكمية") ] ] } },
      { kv: [ [ Lb("Hatalı adet:", "Defective qty:", "الكمية المعيبة:", 8), Bl(8), Lb("Tamire giden:", "Sent to repair:", "اتبعت للإصلاح:", 8), Bl(8), Lb("Karar:", "Decision:", "القرار:", 9), Bl(5) ] ] },
      { note: T("Yıkama bölümü ertelendiği için form hazır tutulur; bölüm açıldığında kullanılır. Müşteri ürün adı / kodu (N10) başlığa göre doldurulur. Hasarlı ürünler ayrılır, tamir veya ret kararı Uygunsuzluk Bildirimi ile kaydedilir. " + AQL_NOTU[0], "The form is kept ready because the washing section is postponed; it is used when the section opens. The customer product name / code (N10) is filled in as in the title. Damaged items are separated; repair or reject decisions are recorded with a non-conformity notice. " + AQL_NOTU[1], "الفورم محفوظ جاهز لأن قسم الغسيل مؤجل؛ وبيتستخدم لما القسم يفتح. اسم / كود منتج العميل (N10) بيتملى زي العنوان. المنتجات التالفة بتتفصل، وقرار الإصلاح أو الرفض بيتسجل بإخطار عدم المطابقة. " + AQL_NOTU[2]), h: 40 },
      { sign: [ T("Kontrol Eden (Kalite Kontrol)", "Checked By (Quality Control)", "الفاحص (مراقبة الجودة)"), T("Yıkama Sorumlusu", "Washing Supervisor", "مسؤول الغسيل"), T("Kalite Müdürü", "Quality Manager", "مدير الجودة") ] }
    ] },
  // 12 --------------------------------------------------------------------------------
  { code: "NSCS.QA.FRM.04.08", file: "NSCS.QA.FRM.04.08. Yıkama Öncesi ve Sonrası Ölçü Kontrol Formu", folder: "4. Yıkama Bölümü (ERTELENDİ)", mfolder: "Yıkama Bölümü (ERTELENDİ)", land: true,
    title: T("YIKAMA ÖNCESİ VE SONRASI ÖLÇÜ KONTROL FORMU", "PRE- AND POST-WASH MEASUREMENT CONTROL FORM", "نموذج مراقبة القياسات قبل وبعد الغسيل"),
    body: [
      GENEL,
      { kv: [ [ Lb("Model / Sipariş no:", "Style / Order no:", "الموديل / رقم الأوردر:", 8), Bl(11), Lb("Beden:", "Size:", "المقاس:", 5), Bl(6), Lb("Yıkama türü / reçete:", "Wash type / recipe:", "نوع / وصفة الغسيل:", 9), Bl(7) ],
               [ Lb("Müşteri:", "Customer:", "العميل:", 8), Bl(11), Lb("Tarih:", "Date:", "التاريخ:", 5), Ph(PH_DATE, 6), Lb("Çekme limiti (%):", "Shrinkage limit (%):", "حد الانكماش (%):", 9), Bl(7) ] ] },
      { bar: T("ÖLÇÜ KAYDI (3 parça, cm)", "Measurement Record (3 pieces, cm)", "سجل القياس (3 قطع، سم)") },
      { table: { rows: 14, rowH: 20, cols: [
        C("No", "No.", "م", 3, { num: true }), C("Ölçü noktası", "Measurement point", "نقطة القياس", 8), C("Spesifikasyon", "Specification", "المواصفة", 4), C("Tolerans ±", "Tolerance ±", "السماحية ±", 3),
        G("Yıkama öncesi (cm)", "Before wash (cm)", "قبل الغسيل (سم)", C("Parça 1", "Piece 1", "قطعة 1", 3)), G("Yıkama öncesi (cm)", "Before wash (cm)", "قبل الغسيل (سم)", C("Parça 2", "Piece 2", "قطعة 2", 3)), G("Yıkama öncesi (cm)", "Before wash (cm)", "قبل الغسيل (سم)", C("Parça 3", "Piece 3", "قطعة 3", 3)),
        G("Yıkama sonrası (cm)", "After wash (cm)", "بعد الغسيل (سم)", C("Parça 1", "Piece 1", "قطعة 1", 3)), G("Yıkama sonrası (cm)", "After wash (cm)", "بعد الغسيل (سم)", C("Parça 2", "Piece 2", "قطعة 2", 3)), G("Yıkama sonrası (cm)", "After wash (cm)", "بعد الغسيل (سم)", C("Parça 3", "Piece 3", "قطعة 3", 3)),
        C("Ort. çekme (%)", "Avg. shrinkage (%)", "متوسط الانكماش (%)", 4),
        G("Sonuç", "Result", "النتيجة", C("Geçti", "Pass", "نجح", 3)), G("Sonuç", "Result", "النتيجة", C("Kaldı", "Fail", "فشل", 3)) ] } },
      { note: T("Aynı üç parça yıkamadan önce ve sonra aynı noktalardan ölçülür; ölçü noktaları ve toleranslar ölçü tablosundan alınır. Çekme (%) = (yıkama öncesi − yıkama sonrası) × 100 / yıkama öncesi; üç parçanın ortalaması yazılır ve müşteri limiti ile karşılaştırılır. Limit aşılırsa parti bekletilir ve Kalite Müdürü'ne bildirilir. İlgili formlar: Yıkama Öncesi Mal Kabul (EMS.QA.FRM.04.01), Kalite Güvence Ölçüm Formu (EMS.QA.FRM.05.02).", "The same three pieces are measured at the same points before and after washing; measurement points and tolerances are taken from the size chart. Shrinkage (%) = (before − after) × 100 / before; the average of the three pieces is written and compared with the customer limit. If the limit is exceeded the lot is held and the Quality Manager is informed. Related forms: Pre-Wash Goods Receipt Control (EMS.QA.FRM.04.01), Quality Assurance Measurement Form (EMS.QA.FRM.05.02).", "نفس القطع التلاتة بتتقاس قبل وبعد الغسيل من نفس النقاط؛ ونقاط القياس والسماحيات من جدول المقاسات. الانكماش (%) = (قبل − بعد) × 100 / قبل؛ وبيتكتب متوسط القطع التلاتة ويتقارن بحد العميل. لو الحد اتخطّى الباتش بيتوقف ومدير الجودة بيتبلّغ. النماذج المرتبطة: فحص استلام ما قبل الغسيل (EMS.QA.FRM.04.01) ونموذج قياس ضمان الجودة (EMS.QA.FRM.05.02)."), h: 44 },
      { sign: [ T("Ölçüm Yapan", "Measured By", "القائم بالقياس"), T("Kontrol Eden (Kalite Kontrol)", "Checked By (Quality Control)", "الفاحص (مراقبة الجودة)"), T("Kalite Müdürü", "Quality Manager", "مدير الجودة") ] }
    ] },
  // 13 --------------------------------------------------------------------------------
  { code: "NSCS.QA.FRM.03.16", file: "NSCS.QA.FRM.03.16. Metal Dedektör Ürün Kontrol Formu", folder: "4. Dikimhane Bölümü", mfolder: "Dikimhane Bölümü", land: true,
    title: T("METAL DEDEKTÖR ÜRÜN KONTROL FORMU", "METAL DETECTOR PRODUCT CHECK FORM", "نموذج فحص المنتج بكاشف المعادن"),
    body: [
      GENEL,
      { kv: [ [ Lb("Tarih:", "Date:", "التاريخ:", 6), Ph(PH_DATE, 10), Lb("Vardiya:", "Shift:", "الوردية:", 7), Bl(9), Lb("Cihaz no:", "Device no:", "رقم الجهاز:", 7), Bl(7) ],
               [ Lb("Operatör:", "Operator:", "المشغل:", 6), Bl(17), Lb("Vardiya başı test yapıldı mı?", "Start-of-shift test done?", "تم اختبار بداية الوردية؟", 14), Bl(9) ] ] },
      { bar: T("ÜRÜN KONTROL KAYDI", "Product Check Record", "سجل فحص المنتج") },
      { table: { rows: 14, rowH: 19, cols: [
        C("Saat", "Time", "الوقت", 4, { ph: PH_TIME }), C("Model", "Style", "الموديل", 6), C("Sipariş no", "Order no", "رقم الأوردر", 5), C("Kontrol edilen adet", "Pieces checked", "القطع المفحوصة", 4), C("Geçen adet", "Passed", "القطع المقبولة", 4), C("Alarm veren adet", "Alarm pieces", "قطع الإنذار", 4),
        C("Alarm nedeni / bulunan metal", "Alarm cause / metal found", "سبب الإنذار / المعدن الموجود", 8),
        G("Karantina kutusu kaydı yapıldı mı?", "Quarantine box record made?", "تم تسجيل صندوق الحجر؟", C("Evet", "Yes", "نعم", 3)), G("Karantina kutusu kaydı yapıldı mı?", "Quarantine box record made?", "تم تسجيل صندوق الحجر؟", C("Hayır", "No", "لا", 3)),
        C("Tekrar kontrol sonucu", "Re-check result", "نتيجة إعادة الفحص", 5) ] } },
      { kv: [ [ Lb("Toplam kontrol edilen:", "Total checked:", "إجمالي المفحوص:", 11), Bl(6), Lb("Toplam alarm veren:", "Total alarms:", "إجمالي الإنذارات:", 11), Bl(6), Lb("Alarm oranı (%):", "Alarm rate (%):", "نسبة الإنذار (%):", 8), Bl(4) ] ] },
      { note: T("Her vardiya başında cihaz test parçalarıyla kontrol edilir ve Günlük Kalibrasyon Raporu'na (EMS.QA.FRM.03.07) işlenir. Ürünler tek tek geçirilir; alarm veren ürün karantina kutusuna alınır (EMS.QA.FRM.03.06) ve tekrar kontrol edilir. Metal bulunursa kaynağı araştırılır; kırık iğne ise Kırık İğne Takip Formu'na (EMS.QA.FRM.03.02) işlenir. Alarm veren ürünler tekrar kontrolde temizse geçirilir, değilse ayrılır.", "At the start of each shift the device is checked with test pieces and recorded in the Daily Calibration Report (EMS.QA.FRM.03.07). Products are passed one by one; a product that sets off the alarm is put into the quarantine box (EMS.QA.FRM.03.06) and re-checked. If metal is found, its source is investigated; a broken needle is also entered in the Broken Needle Record (EMS.QA.FRM.03.02). Products that are clear on re-check are passed; the others are set aside.", "في بداية كل وردية الجهاز بيتفحص بقطع الاختبار وبيتسجل في تقرير المعايرة اليومي (EMS.QA.FRM.03.07). المنتجات بتعدّي واحدة واحدة؛ والمنتج اللي بيطلّع إنذار بيتحط في صندوق الحجر (EMS.QA.FRM.03.06) وبيتعاد فحصه. لو اتلقى معدن بيتبحث عن مصدره؛ ولو إبرة مكسورة بتتسجل كمان في سجل الإبر المكسورة (EMS.QA.FRM.03.02). المنتجات النضيفة في إعادة الفحص بتعدّي والباقي بيتفصل."), h: 44 },
      { sign: [ T("Operatör", "Operator", "المشغل"), T("Kontrol Eden (Kalite Kontrol)", "Checked By (Quality Control)", "الفاحص (مراقبة الجودة)"), T("Kalite Müdürü", "Quality Manager", "مدير الجودة") ] }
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
    if (outRoot === REPO + "formlar/" && !man.some(x => x.name === f.file)) {
      const mf = f.mfolder || f.folder.replace(/^\d+\.\s*/, "");
      const sib = man.filter(x => x.folder === mf); const order = sib.length ? Math.max.apply(null, sib.map(x => x.order)) : 0;
      man.push({ code: f.file + ".xlsx", file: f.folder + "/" + f.file + ".xlsx", name: f.file, folder: mf, order: order, ext: "xlsx", rev: "yeni-2026-12-01-nscs2" }); changed = true;
    }
  }
  if (changed) fs.writeFileSync(manifestPath, JSON.stringify(man, null, 1) + "\n");
})().catch(e => { console.error("HATA", e); process.exit(1); });
