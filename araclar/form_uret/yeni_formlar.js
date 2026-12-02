// NSCS Form Arşivi biçiminde yeni formlar üretir (30.11.2026). Her form: "Edited (TR)" ve "Edited (EA)" (İngilizce + Arapça) sayfası.
// Tasarım ölçüleri mevcut formlardan alındı: 46 dar sütun, NSCS logosu A1:E4, başlık F1:AL4, sağda form no bloğu, bölüm çubukları, altta Kontrol Eden / Onaylayan.
// Kullanım: node araclar/form_uret/yeni_formlar.js   (çıktı: formlar/<klasör>/ + formlar/manifest.json güncellenir)
const fs = require("fs"), path = require("path");
const ExcelJS = require("../../lib/exceljs.min.js");
const REPO = path.resolve(__dirname, "../..") + "/";
const T = (tr, en, ar) => [ tr, en, ar ];
const DATE = "30.11.2026";
const SIGN_DEFAULT = [ T("Hazırlayan", "Prepared By", "إعداد"), T("Kontrol Eden", "Checked By", "مراجعة"), T("Onaylayan", "Approved By", "اعتماد") ];
const PH_DATE = "…../…../……..", PH_TIME = "……:……";

const FORMS = [
  { code: "NSCS.QA.FRM.03.13", file: "NSCS.QA.FRM.03.13. Çakım Proses Kontrol Formu", folder: "4. Dikimhane Bölümü", land: true,
    title: T("ÇAKIM PROSES KONTROL FORMU", "SNAP / BUTTON FIXING PROCESS CONTROL FORM", "نموذج مراقبة عملية تثبيت الكبسولات والأزرار"),
    body: [
      { bar: T("GENEL BİLGİLER", "General Information", "معلومات عامة") },
      { kv: [ [ [ T("Model Adı:", "Style Name:", "اسم الموديل:"), 6 ], [ "", 14 ], [ T("Sipariş No:", "Order No:", "رقم الأوردر:"), 7 ], [ "", 11 ], [ T("Renk:", "Colour:", "اللون:"), 4 ], [ "", 4 ] ],
               [ [ T("Tarih:", "Date:", "التاريخ:"), 6 ], [ PH_DATE, 8 ], [ T("Makine No:", "Machine No:", "رقم الماكينة:"), 7 ], [ "", 8 ], [ T("Malzeme / Tip:", "Material / Type:", "الخامة / النوع:"), 10 ], [ "", 7 ] ] ] },
      { bar: T("KONTROL SONUÇLARI (her 2 saatte bir: 10:00 – 12:00 – 14:00 – 16:00, 3 numune)", "Control Results (every 2 hours: 10:00 – 12:00 – 14:00 – 16:00, 3 samples)", "نتائج الفحص (كل ساعتين: 10:00 – 12:00 – 14:00 – 16:00، 3 عينات)") },
      { table: { rows: 14, rowH: 17, cols: [
        { t: T("Saat", "Time", "الوقت"), w: 4, ph: PH_TIME }, { t: T("Operatör", "Operator", "المشغل"), w: 7 },
        { g: T("Çakım Yüksekliği (mm)", "Fixing Height (mm)", "ارتفاع التثبيت (مم)"), t: T("Data Sheet", "Data Sheet", "ورقة البيانات"), w: 3 }, { g: T("Çakım Yüksekliği (mm)", "Fixing Height (mm)", "ارتفاع التثبيت (مم)"), t: T("Ölçülen ort.", "Measured avg.", "المتوسط المقاس"), w: 3 },
        { g: T("Çekme Testi (N)", "Pull Test (N)", "اختبار الشد (نيوتن)"), t: T("Limit", "Limit", "الحد"), w: 3 }, { g: T("Çekme Testi (N)", "Pull Test (N)", "اختبار الشد (نيوتن)"), t: T("Num. 1", "Smp. 1", "عينة 1"), w: 3 }, { g: T("Çekme Testi (N)", "Pull Test (N)", "اختبار الشد (نيوتن)"), t: T("Num. 2", "Smp. 2", "عينة 2"), w: 3 }, { g: T("Çekme Testi (N)", "Pull Test (N)", "اختبار الشد (نيوتن)"), t: T("Num. 3", "Smp. 3", "عينة 3"), w: 3 },
        { g: T("Sonuç", "Result", "النتيجة"), t: T("Geçti", "Pass", "نجح"), w: 3 }, { g: T("Sonuç", "Result", "النتيجة"), t: T("Kaldı", "Fail", "فشل"), w: 3 },
        { t: T("Alınan aksiyon (hat durduruldu / karantina)", "Action taken (line stopped / quarantine)", "الإجراء المتخذ (إيقاف الخط / حجر)"), w: 9 }, { t: T("Kontrol eden - imza", "Checked by - signature", "الفاحص - التوقيع"), w: 5 }
      ] } },
      { note: T("Standartlar: dikme düğme 70 N (7 kg), çakma düğme ve çıtçıt 90 N (9 kg) kuvvete dayanmalıdır. Çekme testi başarısızsa operasyon HEMEN durdurulur, hatalı ürünler karantinaya alınır. Çakım yüksekliği dijital kumpasla Data Sheet değerine göre kontrol edilir. Form 6 ay saklanır. İlgili talimat: NSCS.QA.TL.02.01.", "Standards: a sewn button must withstand 70 N (7 kg), a fixed button and snap 90 N (9 kg). If the pull test fails the operation is stopped IMMEDIATELY and faulty products are quarantined. Fixing height is checked with a digital calliper against the Data Sheet value. The form is kept for 6 months. Related instruction: NSCS.QA.TL.02.01.", "المعايير: الزرار المخيط يتحمل 70 نيوتن (7 كجم) والزرار المثبت والكبسولة 90 نيوتن (9 كجم). لو اختبار الشد فشل العملية بتوقف فوراً والمنتجات المعيبة بتتحجر. وارتفاع التثبيت بيتقاس بالقدمة الرقمية على قيمة ورقة البيانات. النموذج بيتحفظ 6 شهور. التعليمات المرتبطة: NSCS.QA.TL.02.01."), h: 40 },
      { sign: [ T("Kontrol Eden (Kalite Kontrol)", "Checked By (Quality Control)", "الفاحص (مراقبة الجودة)"), T("Üretim Sorumlusu", "Production Supervisor", "مسؤول الإنتاج"), T("Kalite Müdürü", "Quality Manager", "مدير الجودة") ] }
    ] },
  { code: "NSCS.QA.FRM.02.03", file: "NSCS.QA.FRM.02.03. Kesim Motor Bıçağı Değişim Takip Formu", folder: "3. Kesimhane Bölümü", land: true,
    title: T("KESİM MOTOR BIÇAĞI DEĞİŞİM TAKİP FORMU", "CUTTING MACHINE BLADE REPLACEMENT RECORD", "نموذج متابعة تغيير سكاكين ماكينة القص"),
    body: [
      { bar: T("GENEL BİLGİLER", "General Information", "معلومات عامة") },
      { kv: [ [ [ T("Bölüm / Kesim Hattı:", "Section / Cutting Line:", "القسم / خط القص:"), 9 ], [ "", 14 ], [ T("Stok kayıt sorumlusu:", "Stock record officer:", "مسؤول سجل المخزون:"), 9 ], [ "", 14 ] ] ] },
      { bar: T("DEĞİŞİM TAKİBİ", "Replacement Record", "متابعة التغيير") },
      { table: { rows: 12, rowH: 18, cols: [
        { t: T("Sıra", "No.", "م"), w: 3, num: true }, { t: T("Tarih", "Date", "التاريخ"), w: 6, ph: PH_DATE }, { t: T("Saat", "Time", "الوقت"), w: 4, ph: PH_TIME }, { t: T("Operatör", "Operator", "المشغل"), w: 7 }, { t: T("Makine / Masa No", "Machine / Table No", "رقم الماكينة / الترابيزة"), w: 5 },
        { g: T("Değişim nedeni", "Reason", "سبب التغيير"), t: T("Aşınma", "Wear", "تآكل"), w: 3 }, { g: T("Değişim nedeni", "Reason", "سبب التغيير"), t: T("Kırılma", "Breakage", "كسر"), w: 3 },
        { g: T("Eski bıçak / parçalar forma yapıştırıldı mı?", "Old blade / pieces taped on the form?", "هل اتلصقت السكينة القديمة / القطع في النموذج؟"), t: T("Evet", "Yes", "نعم"), w: 3 }, { g: T("Eski bıçak / parçalar forma yapıştırıldı mı?", "Old blade / pieces taped on the form?", "هل اتلصقت السكينة القديمة / القطع في النموذج؟"), t: T("Hayır", "No", "لا"), w: 3 },
        { t: T("Bulunamayan parça adedi", "Missing pieces (qty)", "عدد القطع المفقودة"), w: 4 }, { t: T("Yeni bıçak stok / seri no", "New blade stock / serial no", "رقم المخزون / السيريال للسكينة الجديدة"), w: 5 }
      ] } },
      { box: { title: T("KIRIK / KULLANILMIŞ BIÇAK PARÇALARI (bantla yapıştırın, 6 ay saklayın)", "Broken / Used Blade Pieces (tape them here, keep for 6 months)", "قطع السكاكين المكسورة / المستعملة (الصقها بشريط واحتفظ بها 6 شهور)"), rows: 8, rowH: 20 } },
      { note: T("Kesim bıçağı, makas ve ip sökücü gibi tehlikeli malzemeler kilitli kutuda saklanır. Kullanılmış veya kırılmış motor bıçakları yaralanmayı önlemek için forma yapıştırılıp kontrol altında tutulur. Stok kayıtları yetkili bir kişi tarafından tutulur. Bulunamayan parça varsa alan taranır ve amirine bildirilir.", "Dangerous items such as cutting blades, scissors and seam rippers are kept in a locked box. Used or broken blades are taped on the form and kept under control to prevent injuries. Stock records are kept by an authorised person. If a piece cannot be found the area is searched and the supervisor is informed.", "المواد الخطرة زي سكاكين القص والمقصات وفتاحة الخيط بتتحفظ في صندوق مقفول. والسكاكين المستعملة أو المكسورة بتتلصق في النموذج وتتحفظ تحت الرقابة لمنع الإصابات. وسجلات المخزون بيحتفظ بيها شخص مصرح له. ولو فيه قطعة مفقودة المكان بيتفتش ويتبلغ المشرف."), h: 40 },
      { sign: [ T("Bıçak / Stok Sorumlusu", "Blade / Stock Officer", "مسؤول السكاكين / المخزون"), T("Kesim Sorumlusu (Bölüm Yöneticisi)", "Cutting Supervisor (Section Manager)", "مسؤول القص (مدير القسم)"), T("Kalite Müdürü", "Quality Manager", "مدير الجودة") ] }
    ] },
  { code: "NSCS.QA.FRM.03.14", file: "NSCS.QA.FRM.03.14. Keskin Ekipman Zimmet ve Kontrol Formu", folder: "4. Dikimhane Bölümü", land: true,
    title: T("KESKİN EKİPMAN ZİMMET VE KONTROL FORMU", "SHARP EQUIPMENT ISSUE AND CHECK FORM", "نموذج عهدة وفحص المعدات الحادة"),
    body: [
      { bar: T("GENEL BİLGİLER", "General Information", "معلومات عامة") },
      { kv: [ [ [ T("Bölüm / Hat:", "Section / Line:", "القسم / الخط:"), 7 ], [ "", 12 ], [ T("Tarih:", "Date:", "التاريخ:"), 5 ], [ PH_DATE, 8 ], [ T("Dolap sorumlusu:", "Cabinet officer:", "مسؤول الدولاب:"), 7 ], [ "", 7 ] ] ] },
      { bar: T("ZİMMET TAKİBİ (makas, el iğnesi, ip sökücü, bıçak)", "Issue Record (scissors, hand needle, seam ripper, blade)", "متابعة العهدة (مقص، إبرة يدوية، فتاحة خيط، سكينة)") },
      { table: { rows: 14, rowH: 18, cols: [
        { t: T("Sıra", "No.", "م"), w: 3, num: true }, { t: T("Ekipman (makas / el iğnesi / ip sökücü / bıçak)", "Equipment (scissors / hand needle / seam ripper / blade)", "المعدة (مقص / إبرة يدوية / فتاحة خيط / سكينة)"), w: 7 }, { t: T("Kod / No", "Code / No", "الكود / الرقم"), w: 4 }, { t: T("Teslim alan (ad soyad)", "Received by (name)", "المستلم (الاسم)"), w: 7 },
        { t: T("Çıkış saati", "Issue time", "وقت الصرف"), w: 4, ph: PH_TIME }, { t: T("Teslim eden imza", "Issuer signature", "توقيع المسلِّم"), w: 4 }, { t: T("İade saati", "Return time", "وقت الإرجاع"), w: 4, ph: PH_TIME },
        { g: T("İade durumu", "Return status", "حالة الإرجاع"), t: T("Eksiksiz", "Complete", "كامل"), w: 3 }, { g: T("İade durumu", "Return status", "حالة الإرجاع"), t: T("Hasarlı", "Damaged", "تالف"), w: 3 }, { g: T("İade durumu", "Return status", "حالة الإرجاع"), t: T("Kayıp", "Missing", "مفقود"), w: 3 },
        { t: T("İade alan imza", "Receiver signature", "توقيع المستلم"), w: 4 }
      ] } },
      { note: T("Keskin ekipmanlar kilitli dolapta saklanır; dolabın üzerinde içerik listesi ve operatör adı yazılıdır. Üretim başlangıcında yetkili kişi tarafından verilir, mesai bitiminde toplanır ve stok kaydı tutulur. Bağlı kullanılması gereken makaslar makineye bağlı olmalıdır. Eksik veya hasarlı ekipman (özellikle iğne) varsa Kırık İğne Prosedürü (NSCS.QA.PRO.02.07) uygulanır ve kırık iğne takip formu (NSCS.QA.FRM.03.02) doldurulur.", "Sharp equipment is kept in a locked cabinet; the contents list and the operator name are written on the cabinet. It is issued by an authorised person at the start of production, collected at the end of the shift and a stock record is kept. Scissors that must be tied are tied to the machine. If equipment (especially a needle) is missing or damaged the Broken Needle Procedure (NSCS.QA.PRO.02.07) applies and the broken needle record (NSCS.QA.FRM.03.02) is filled in.", "المعدات الحادة بتتحفظ في دولاب مقفول؛ وقائمة المحتويات واسم المشغل مكتوبين على الدولاب. وبتتسلم عن طريق شخص مصرح له في بداية الإنتاج وبتتجمع في نهاية الوردية وبيتعمل سجل مخزون. والمقصات اللي لازم تكون مربوطة بتتربط بالماكينة. ولو معدة (خصوصاً إبرة) ناقصة أو تالفة بيتطبق إجراء الإبرة المكسورة (NSCS.QA.PRO.02.07) ويتملى نموذج متابعة الإبر المكسورة (NSCS.QA.FRM.03.02)."), h: 52 },
      { sign: [ T("Dolap Sorumlusu", "Cabinet Officer", "مسؤول الدولاب"), T("Kalite Müdürü", "Quality Manager", "مدير الجودة"), T("Kalite Güvence Müdürü", "Quality Assurance Manager", "مدير ضمان الجودة") ] }
    ] },
  { code: "NSCS.YS.FRM.11.08", file: "NSCS.YS.FRM.11.08. İş Akış Şeması Formu", folder: "15. İç Denetim ve Yönetim Gözden Geçirme", land: false,
    title: T("İŞ AKIŞ ŞEMASI FORMU", "WORKFLOW CHART FORM", "نموذج مخطط سير العمل"),
    body: [
      { bar: T("GENEL BİLGİLER", "General Information", "معلومات عامة") },
      { kv: [ [ [ T("Bölüm:", "Section:", "القسم:"), 6 ], [ "", 14 ], [ T("Süreç adı:", "Process name:", "اسم العملية:"), 7 ], [ "", 19 ] ],
               [ [ T("Hazırlayan:", "Prepared by:", "إعداد:"), 6 ], [ "", 14 ], [ T("Tarih / Rev:", "Date / Rev:", "التاريخ / المراجعة:"), 7 ], [ "", 19 ] ] ] },
      { bar: T("SÜREÇ ADIMLARI", "Process Steps", "خطوات العملية") },
      { table: { rows: 14, rowH: 18, cols: [
        { t: T("Adım", "Step", "الخطوة"), w: 3, num: true }, { t: T("Sembol (Başlangıç-Bitiş / İşlem / Bilgi girişi / Karar / Sayfa dışı)", "Symbol (Start-End / Process / Data / Decision / Off-page)", "الرمز (بداية-نهاية / عملية / بيانات / قرار / خارج الصفحة)"), w: 9 },
        { t: T("Faaliyet", "Activity", "النشاط"), w: 14 }, { t: T("Sorumlu", "Responsible", "المسؤول"), w: 7 }, { t: T("Evet →", "Yes →", "نعم ←"), w: 3 }, { t: T("Hayır →", "No →", "لا ←"), w: 3 }, { t: T("İlgili belge / kayıt (kod)", "Related document / record (code)", "الوثيقة / السجل المرتبط (الكود)"), w: 7 }
      ] } },
      { box: { title: T("AKIŞ ŞEMASI ÇİZİM ALANI", "Flowchart Drawing Area", "مساحة رسم مخطط السير"), rows: 12, rowH: 22 } },
      { note: T("Semboller: Başlangıç / Bitiş = oval · İşlem = dikdörtgen · Bilgi girişi = paralelkenar · Karar = baklava (evet / hayır dallanır) · Sayfa dışı bağlantı = beşgen. Akış tek yönlü okunur; her karar iki çıkışlıdır. İş akış şeması, ilgili prosedür veya talimatın ekidir.", "Symbols: Start / End = oval · Process = rectangle · Data = parallelogram · Decision = diamond (branches yes / no) · Off-page connector = pentagon. The flow reads in one direction; every decision has two exits. The workflow chart is an annex of the related procedure or instruction.", "الرموز: بداية / نهاية = بيضاوي · عملية = مستطيل · بيانات = متوازي أضلاع · قرار = معين (يتفرع نعم / لا) · وصلة خارج الصفحة = خماسي. المخطط بيتقرا في اتجاه واحد؛ وكل قرار له مخرجين. ومخطط سير العمل ملحق بالإجراء أو التعليمات المرتبطة."), h: 40 },
      { sign: SIGN_DEFAULT }
    ] },
  { code: "NSCS.İK.FRM.01.02", file: "NSCS.İK.FRM.01.02. Görev Tanım Formu", folder: "17. İnsan Kaynakları", land: false,
    title: T("GÖREV TANIM FORMU", "JOB DESCRIPTION FORM", "نموذج وصف الوظيفة"),
    body: [
      { bar: T("GENEL BİLGİLER", "General Information", "معلومات عامة") },
      { kv: [ [ [ T("Yayın tarihi:", "Issue date:", "تاريخ الإصدار:"), 9 ], [ PH_DATE, 14 ], [ T("Şirket adı:", "Company name:", "اسم الشركة:"), 9 ], [ "NSCS", 14 ] ],
               [ [ T("Bölüm:", "Section:", "القسم:"), 9 ], [ "", 14 ], [ T("Bağlı olduğu birim / kişi:", "Reports to (unit / person):", "الجهة / الشخص المسؤول أمامه:"), 9 ], [ "", 14 ] ],
               [ [ T("Adı soyadı:", "Full name:", "الاسم:"), 9 ], [ "", 14 ], [ T("Unvanı:", "Job title:", "المسمى الوظيفي:"), 9 ], [ "", 14 ] ] ] },
      { bar: T("GÖREV TANIMLARI", "Duties", "المهام") },
      { list: { n: 10, rowH: 22, w: 3 } },
      { bar: T("SORUMLULUK VE YETKİLER", "Responsibilities and Authorities", "المسؤوليات والصلاحيات") },
      { list: { n: 4, rowH: 22, w: 3 } },
      { note: T("Görev tanımı, kaliteyi uygulayan, etkileyen ve doğrulayan herkesin kime bağlı çalıştığını, görevini, sorumluluğunu ve yetkisini açıkça belirtir. Hazırlanan görev tanımı kontrol edildikten sonra çalışana imzalatılır; çalışan bir nüsha alır.", "The job description states clearly to whom everyone who applies, influences or verifies quality reports, and their duties, responsibility and authority. After it has been checked, the employee signs it and receives a copy.", "وصف الوظيفة بيوضح بشكل واضح لكل من يطبق الجودة أو يؤثر فيها أو يتحقق منها بيتبع مين ومهامه ومسؤوليته وصلاحياته. وبعد مراجعته الموظف بيوقّع عليه ويستلم نسخة."), h: 40 },
      { sign: [ T("Hazırlayan", "Prepared By", "إعداد"), T("Kontrol Eden", "Checked By", "مراجعة"), T("Onaylayan", "Approved By", "اعتماد"), T("Çalışan (okudum, anladım)", "Employee (read and understood)", "الموظف (قرأت وفهمت)") ] }
    ] },
  { code: "NSCS.DP.FRM.08.07", file: "NSCS.DP.FRM.08.07. Aylık Yükleme Performans Raporu", folder: "10. Depo ve Sevkiyat", land: true,
    title: T("AYLIK YÜKLEME PERFORMANS RAPORU", "MONTHLY SHIPMENT PERFORMANCE REPORT", "تقرير أداء الشحن الشهري"),
    body: [
      { bar: T("GENEL BİLGİLER", "General Information", "معلومات عامة") },
      { kv: [ [ [ T("Ay / Yıl:", "Month / Year:", "الشهر / السنة:"), 7 ], [ "", 12 ], [ T("Müşteri (varsa):", "Customer (if any):", "العميل (إن وجد):"), 8 ], [ "", 19 ] ] ] },
      { bar: T("YÜKLEME TAKİBİ", "Shipment Record", "متابعة الشحن") },
      { table: { rows: 20, rowH: 17, cols: [
        { t: T("Sıra", "No.", "م"), w: 3, num: true }, { t: T("Model Adı", "Style Name", "اسم الموديل"), w: 8 }, { t: T("Sipariş Numarası", "Order Number", "رقم الأوردر"), w: 7 }, { t: T("Sipariş Adedi", "Order Qty", "كمية الأوردر"), w: 5 },
        { t: T("Planlanan Yükleme Tarihi", "Planned Shipment Date", "تاريخ الشحن المخطط"), w: 6, ph: PH_DATE }, { t: T("Gerçekleşen Yükleme Tarihi", "Actual Shipment Date", "تاريخ الشحن الفعلي"), w: 6, ph: PH_DATE }, { t: T("Yüklenen Adet", "Shipped Qty", "الكمية المشحونة"), w: 5 }, { t: T("Gecikme (gün)", "Delay (days)", "التأخير (أيام)"), w: 3 }, { t: T("Zamanında (E / H)", "On time (Y / N)", "في الميعاد (ن / ل)"), w: 3 }
      ] } },
      { kv: [ [ [ T("Toplam sipariş adedi:", "Total order qty:", "إجمالي كمية الأوردرات:"), 9 ], [ "", 6 ], [ T("Toplam yüklenen adet:", "Total shipped qty:", "إجمالي الكمية المشحونة:"), 9 ], [ "", 6 ], [ T("Zamanında yükleme oranı (%):", "On-time shipment rate (%):", "نسبة الشحن في الميعاد (%):"), 10 ], [ "", 6 ] ] ] },
      { note: T("Firmanın aylık yükleme performansını görmek için planlanan yükleme tarihi ile gerçekleşen yükleme tarihi karşılaştırılır. Gecikme (gün) = gerçekleşen − planlanan tarih. Zamanında yükleme oranı (%) = zamanında yüklenen sipariş sayısı × 100 / toplam sipariş sayısı. Form aylık bazda tutulur.", "To see the company's monthly shipment performance the planned shipment date is compared with the actual shipment date. Delay (days) = actual − planned date. On-time shipment rate (%) = orders shipped on time × 100 / total orders. The form is kept monthly.", "لمعرفة أداء الشحن الشهري للشركة بيتقارن تاريخ الشحن المخطط بتاريخ الشحن الفعلي. التأخير (أيام) = الفعلي − المخطط. نسبة الشحن في الميعاد (%) = الأوردرات المشحونة في الميعاد × 100 / إجمالي الأوردرات. والنموذج بيتحفظ شهرياً."), h: 40 },
      { sign: [ T("Hazırlayan (Sevkiyat Sorumlusu)", "Prepared By (Shipping Officer)", "إعداد (مسؤول الشحن)"), T("Kontrol Eden (Planlama)", "Checked By (Planning)", "مراجعة (التخطيط)"), T("Onaylayan (Fabrika Müdürü)", "Approved By (Factory Manager)", "اعتماد (مدير المصنع)") ] }
    ] },
  { code: "NSCS.ÜR.FRM.05.12", file: "NSCS.ÜR.FRM.05.12. Dosya Kapama Listesi", folder: "5. Ütü Final Kontrol Bölümü", land: false,
    title: T("DOSYA KAPAMA LİSTESİ", "ORDER FILE CLOSURE CHECKLIST", "قائمة إقفال ملف الأوردر"),
    body: [
      { bar: T("GENEL BİLGİLER", "General Information", "معلومات عامة") },
      { kv: [ [ [ T("Üretici adı:", "Manufacturer:", "اسم المصنّع:"), 7 ], [ "NSCS", 16 ], [ T("Tarih:", "Date:", "التاريخ:"), 5 ], [ PH_DATE, 18 ] ],
               [ [ T("Sipariş no:", "Order no:", "رقم الأوردر:"), 7 ], [ "", 16 ], [ T("Model:", "Style:", "الموديل:"), 5 ], [ "", 18 ] ],
               [ [ T("Renk:", "Colour:", "اللون:"), 7 ], [ "", 16 ], [ T("Müşteri:", "Customer:", "العميل:"), 5 ], [ "", 18 ] ] ] },
      { bar: T("KONTROL EDİLMESİ GEREKENLER", "Items to be Checked", "البنود المطلوب فحصها") },
      { table: { rows: 22, rowH: 17, cols: [
        { t: T("No", "No.", "م"), w: 3, num: true }, { t: T("Kontrol edilmesi gerekenler", "Items to be checked", "البنود المطلوب فحصها"), w: 20, data: 0 }, { t: T("İlgili form / belge", "Related form / document", "النموذج / الوثيقة المرتبطة"), w: 11, data: 1 },
        { t: T("Evet", "Yes", "نعم"), w: 3 }, { t: T("Hayır", "No", "لا"), w: 3 }, { t: T("Yorumlar", "Comments", "ملاحظات"), w: 6 }
      ],
      data: [
        [ T("Teknik föy", "Tech pack", "التك باك"), "—" ],
        [ T("Trim card (malzeme kartelası)", "Trim card", "كارت الإكسسوارات"), "NSCS.QA.FRM.01.04" ],
        [ T("Ön üretim (risk analizi) toplantı tutanağı", "Pre-production (risk analysis) meeting record", "محضر اجتماع ما قبل الإنتاج (تحليل المخاطر)"), "NSCS.QA.FRM.00.01 / 00.02" ],
        [ T("Renk devamlılık kartı (lot kartelası)", "Colour continuity (lot) card", "كارت استمرارية اللون (اللوت)"), "NSCS.QA.KRT.07.01" ],
        [ T("Kumaş kontrol (4 puan) raporu", "Fabric inspection (4-point) report", "تقرير فحص القماش (4 نقاط)"), "NSCS.QA.FRM.01.03" ],
        [ T("Kumaş çekme ve gramaj test sonucu", "Fabric shrinkage and GSM test result", "نتيجة اختبار الانكماش والجرامات"), "NSCS.QA.FRM.01.02" ],
        [ T("Kumaş dinlendirme formu", "Fabric relaxing form", "نموذج تريّح القماش"), "NSCS.QA.FRM.01.01" ],
        [ T("Kesim raporları (kesimhane kontrol, tasnif)", "Cutting reports (cutting room control, sorting)", "تقارير القص (فحص غرفة القص، الفرز)"), "NSCS.QA.FRM.02.01 / 02.02" ],
        [ T("Kesim motor bıçağı değişim takibi", "Cutting blade replacement record", "متابعة تغيير سكاكين القص"), "NSCS.QA.FRM.02.03" ],
        [ T("Tela data sheet ve tela proses kontrol formu", "Fusing data sheet and fusing process control form", "ورقة بيانات الفيوزينج ونموذج مراقبة عملية الفيوزينج"), "NSCS.QA.FRM.03.11 / NSCS.SW.FRM.03.03" ],
        [ T("Baskı / nakış kalite kontrol ve onay", "Print / embroidery quality control and approval", "فحص جودة الطباعة / التطريز والاعتماد"), "NSCS.QA.FRM.03.04 / 03.05" ],
        [ T("İlk numune onayı ve mock-up", "First sample approval and mock-up", "اعتماد العينة الأولى والموك أب"), "NSCS.ÜR.FRM.05.04 / NSCS.QA.FRM.03.10" ],
        [ T("Hat içi (saatlik) proses kontrol", "In-line (hourly) process control", "مراقبة الإجراء داخل الخط (بالساعة)"), "NSCS.QA.FRM.03.01 / NSCS.SW.FRM.03.01" ],
        [ T("Çakım proses kontrolü (düğme / çıtçıt)", "Fixing process control (button / snap)", "مراقبة عملية التثبيت (أزرار / كبسولات)"), "NSCS.QA.FRM.03.13" ],
        [ T("Bant sonu kalite ve ölçü kontrolü", "End-of-line quality and measurement checks", "فحص الجودة والمقاسات آخر الخط"), "NSCS.QA.FRM.05.03 / 05.02" ],
        [ T("Kırık iğne takibi ve keskin ekipman zimmeti", "Broken needle record and sharp equipment issue", "متابعة الإبر المكسورة وعهدة المعدات الحادة"), "NSCS.QA.FRM.03.02 / 03.14" ],
        [ T("Metal dedektör kalibrasyonu ve karantina kutusu kaydı", "Metal detector calibration and quarantine box record", "معايرة كاشف المعادن وسجل صندوق الحجر"), "NSCS.QA.FRM.03.07 / 03.06" ],
        [ T("Paketleme kontrol ve doğruluk", "Packing control and accuracy", "فحص التغليف والدقة"), "NSCS.ÜR.FRM.05.07 / 05.11" ],
        [ T("Ön final ve final muayene raporu", "Pre-final and final inspection report", "تقرير الفحص قبل النهائي والنهائي"), "NSCS.QA.FRM.05.05" ],
        [ T("Yükleme kontrol ve sevk çıkış", "Loading check and shipment release", "فحص التحميل وخروج الشحنة"), "NSCS.DP.FRM.08.04 / 08.05" ],
        [ T("Aylık yükleme performans raporuna işlendi", "Entered in the monthly shipment performance report", "اتسجل في تقرير أداء الشحن الشهري"), "NSCS.DP.FRM.08.07" ],
        [ T("Müşteri şikâyeti / uygunsuzluk (varsa)", "Customer complaint / non-conformity (if any)", "شكوى العميل / عدم المطابقة (إن وجدت)"), "NSCS.QA.FRM.10.01" ]
      ] } },
      { note: T("Sipariş sevk edildikten sonra listedeki tüm kayıtların dosyada bulunduğu kontrol edilir. Eksik kayıt varsa «Hayır» işaretlenir, yorum alanına tamamlanma tarihi ve sorumlu yazılır. Dosya, tüm kayıtlar tamamlanınca kapatılır.", "After the order has been shipped every record in the list is checked for presence in the file. If a record is missing «No» is ticked and the completion date and responsible person are written in the comments. The file is closed when all records are complete.", "بعد شحن الأوردر بيتفحص وجود كل سجل في القائمة داخل الملف. ولو فيه سجل ناقص بتتعلم «لا» ويتكتب تاريخ الاستكمال والمسؤول في الملاحظات. والملف بيتقفل لما كل السجلات تكتمل."), h: 40 },
      { sign: [ T("Hazırlayan (Planlama)", "Prepared By (Planning)", "إعداد (التخطيط)"), T("Kontrol Eden (Kalite)", "Checked By (Quality)", "مراجعة (الجودة)"), T("Onaylayan (Fabrika Müdürü)", "Approved By (Factory Manager)", "اعتماد (مدير المصنع)") ] }
    ] }
];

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
    if (sec.box) { ws.getRow(r).height = 16.5; rect(ws, r, 1, r, NC, { v: txt(sec.box.title, L), sz: ea ? 9 : 10, b: true }); r++; for (let n = 0; n < sec.box.rows; n++) ws.getRow(r + n).height = sec.box.rowH; rect(ws, r, 1, r + sec.box.rows - 1, NC, { v: "" }); r += sec.box.rows; return; }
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
      const sib = man.filter(x => x.folder === f.folder.replace(/^\d+\.\s*/, "")); const order = sib.length ? Math.max.apply(null, sib.map(x => x.order)) : 0;
      man.push({ code: f.file + ".xlsx", file: f.folder + "/" + f.file + ".xlsx", name: f.file, folder: f.folder.replace(/^\d+\.\s*/, ""), order: order, ext: "xlsx", rev: "yeni-2026-11-30-nscs2" }); changed = true;
    }
  }
  if (changed) fs.writeFileSync(manifestPath, JSON.stringify(man, null, 1) + "\n");
})().catch(e => { console.error("HATA", e); process.exit(1); });
