// ═══ DENIM & YIKAMA — bağımsız bilgi kütüphanesi (15.12.2026): tanıtım, şema, adımlar, teknik, prosesler, yıkama, operasyon/time study, belgeler, görseller ═══
// Standalone knowledge library: intro, flow, steps, technical data, processes, washing, operations/time study, documents, visuals. All text is [TR, EN, AR].
// ───────── VERİ (tüm metinler [TR, EN, AR]) ─────────
const DN_TABS = [
  ["intro", "🏷️", ["Tanıtım", "Introduction", "نبذة"]],
  ["schema", "🧭", ["Üretim Şeması", "Production Flow", "مخطط الإنتاج"]],
  ["steps", "🪜", ["Üretim Adımları", "Production Steps", "خطوات الإنتاج"]],
  ["tech", "📐", ["Teknik Bilgiler", "Technical Data", "معلومات فنية"]],
  ["proc", "🧵", ["Denim Prosesleri", "Denim Processes", "عمليات الدنيم"]],
  ["wash", "💧", ["Yıkama Prosesleri", "Washing Processes", "عمليات الغسيل"]],
  ["ops", "⏱️", ["Operasyonlar ve Time Study", "Operations and Time Study", "العمليات ودراسة الوقت"]],
  ["docs", "📚", ["Prosedür, Talimat, Form, SOP", "Procedures, Instructions, Forms, SOP", "الإجراءات والتعليمات والنماذج"]],
  ["visual", "🎨", ["Görsel Kütüphane", "Visual Library", "مكتبة الصور"]]
];

const DN_FACTS = [
  ["3/1 Z", ["Dimi dokuma", "Twill weave", "نسيج مائل"]],
  ["Indigo", ["Çözgü boyası", "Warp dye", "صبغة السداة"]],
  ["8–16 oz", ["Tipik ağırlık", "Typical weight", "الوزن المعتاد"]],
  ["5", ["Cepli klasik kalıp", "Pocket classic cut", "جيوب القَصّة الكلاسيكية"]]
];

const DN_INTRO = [
  [["Denim nedir?", "What is denim?", "ما هو الدنيم؟"],
   ["Denim; çözgüsü indigo ile boyanmış, atkısı ham (ekru) bırakılmış, çoğunlukla 3/1 Z dimi dokumalı pamuklu kumaştır. Bu yüzden kumaşın bir yüzü mavi, diğer yüzü açık renk görünür.",
    "Denim is a cotton fabric whose warp is dyed with indigo and whose weft is left raw (ecru), usually in a 3/1 Z twill weave. That is why one face of the fabric looks blue and the other looks light.",
    "الدنيم قماش قطني تُصبغ سداته بالإنديجو وتبقى لحمته خام، وغالبًا بنسيج مائل 3/1 Z. لذلك يظهر أحد وجهي القماش أزرق والآخر فاتحًا."]],
  [["Neden özel?", "Why is it special?", "ما الذي يميّزه؟"],
   ["Indigo boyası lifin yalnız dış yüzeyine tutunur (halka boyama). Kullanım ve yıkamayla dış tabaka aşınır, kumaş kendine özgü soluk bir görünüm kazanır. Yıkama bölümünün işi bu görünümü kontrollü üretmektir.",
    "Indigo clings only to the outer surface of the fibre (ring dyeing). With wear and washing the outer layer wears off and the fabric gets its own faded look. The washing department's job is to produce that look in a controlled way.",
    "يلتصق الإنديجو بسطح الليف الخارجي فقط (صباغة حلقية). مع الاستعمال والغسيل تتآكل الطبقة الخارجية ويكتسب القماش مظهره الباهت المميز. وعمل قسم الغسيل هو إنتاج هذا المظهر بشكل مضبوط."]],
  [["Kısa tarih", "Brief history", "لمحة تاريخية"],
   ["Adı Fransa'daki Nîmes kentinden gelir (de Nîmes). 1873'te Levi Strauss ve Jacob Davis, cep köşelerini perçinle güçlendiren iş pantolonunun patentini aldı; modern jean böyle doğdu.",
    "The name comes from Nîmes in France (de Nîmes). In 1873 Levi Strauss and Jacob Davis patented work trousers with riveted pocket corners; the modern jean was born.",
    "يأتي الاسم من مدينة نيم الفرنسية. وفي عام 1873 حصل ليفي شتراوس وجاكوب ديفيس على براءة اختراع بنطلون العمل ذي الزوايا المثبتة بالبرشام، فولد الجينز الحديث."]]
];

const DN_TYPES = [
  ["Raw / Rigid", ["Yıkanmamış, sert, haşıllı kumaş; ilk yıkamada çeker.", "Unwashed, stiff, sized fabric; shrinks on first wash.", "قماش غير مغسول وصلب ومنشّى؛ ينكمش عند أول غسلة."]],
  ["Sanforized", ["Sanfor işleminden geçmiş; kalan çekme düşüktür.", "Pre-shrunk by compressive shrinkage; low residual shrinkage.", "مُعالج بالسنفرة؛ الانكماش المتبقي منخفض."]],
  ["Stretch", ["%1–3 elastan içerir; rahatlık ve geri toparlama sağlar.", "Contains 1–3% elastane; comfort and recovery.", "يحتوي على 1–3% إيلاستين؛ راحة وعودة للشكل."]],
  ["Selvedge", ["Mekikli tezgâhta dokunan, kenarı kendinden bitmiş dar kumaş.", "Narrow fabric woven on shuttle looms with a self-finished edge.", "قماش ضيق منسوج على نول مكوكي بحافة ذاتية."]],
  ["Slub", ["Düzensiz kalınlıkta iplikle dokunur; yüzey dokulu görünür.", "Woven with uneven-thickness yarn; a textured surface.", "منسوج بخيط متفاوت السماكة؛ سطح ذو ملمس."]],
  ["Colored / Coated", ["Siyah, gri veya kaplamalı denim; farklı boya sistemleri.", "Black, grey or coated denim; different dye systems.", "دنيم أسود أو رمادي أو مطلي؛ أنظمة صباغة مختلفة."]],
  ["Indigo", ["Çözgüsü indigo ile (halat veya levha boyama) boyanmış klasik mavi denim; atkı ham bırakılır, koyu ya da açık tonda olabilir.", "Classic blue denim with an indigo-dyed warp (rope or sheet dyeing); the weft stays undyed, in dark or light shades.", "الدنيم الأزرق الكلاسيكي بسداة مصبوغة بالنيلي (صباغة حبلية أو صفيحية) واللحمة خام، بدرجات داكنة أو فاتحة."]],
  ["Overdyed", ["Indigo üzerine ikinci bir boya (siyah, yeşil, kahve) ile ton verilir.", "A second dye (black, green, brown) is applied over the indigo to shift the shade.", "تُضاف صبغة ثانية (أسود أو أخضر أو بني) فوق النيلي لتغيير الدرجة."]],
  ["Sulphur black", ["Kükürt boyayla siyah denim; indigo yerine siyah çözgü.", "Black denim dyed with sulphur dye; black warp instead of indigo.", "دنيم أسود مصبوغ بصبغة الكبريت؛ سداة سوداء بدل النيلي."]],
  ["Ecru / Undyed", ["Boyasız ham renk (ekru) denim; sonradan boyanabilir veya beyaz bırakılır.", "Undyed natural-colour (ecru) denim; can be dyed later or left white.", "دنيم بلون خام (إكرو) غير مصبوغ؛ يمكن صبغه لاحقًا أو تركه أبيض."]],
  ["Crosshatch", ["Atkıda düzensiz kalınlık; çapraz çizgili, dokulu görünüm.", "Irregular weft thickness gives a cross-lined textured look.", "سماكة غير منتظمة في اللحمة تعطي مظهرًا متقاطعًا ذا ملمس."]],
  ["Ring spun / Open-end", ["Ring iplikli denim daha yumuşak ve düzgün, open-end daha dolgun ve tok.", "Ring-spun denim is softer and smoother; open-end is fuller and firmer.", "دنيم الغزل الحلقي أنعم وأكثر انتظامًا؛ والأوبن إند أكثر امتلاءً وصلابة."]],
  ["Left / Right hand twill", ["Dokuma yönü sola veya sağa çapraz; kumaşın kıvrılma ve duruş karakterini belirler.", "The twill runs left or right; it sets the fabric's torque and hang.", "اتجاه التويل يسارًا أو يمينًا؛ يحدد التواء القماش وسقوطه."]],
  ["Jacquard / Dobby", ["Dokuma sırasında desen oluşturulan denim (kare, balıksırtı, motif).", "Denim with patterns formed in the weave (check, herringbone, motif).", "دنيم بزخارف تتكوّن أثناء النسيج (مربعات أو سمكة أو نقوش)."]],
  ["Organic / Recycled", ["Organik veya geri dönüştürülmüş pamuklu denim; sürdürülebilir koleksiyonlar için.", "Denim from organic or recycled cotton for sustainable collections.", "دنيم من قطن عضوي أو معاد تدويره للمجموعات المستدامة."]],
  ["Hemp / Lyocell blend", ["Kenevir, Tencel gibi elyaf karışımlı denim; yumuşak, dökümlü ve çevreci.", "Denim blended with fibres like hemp or Tencel; soft, drapey and eco-friendly.", "دنيم بمزيج ألياف كالقنب والتنسل؛ ناعم وانسيابي وصديق للبيئة."]]
];

// Üretim şeması: [şerit, [adımlar]]
const DN_LANES = [
  [["KUMAŞ ÜRETİMİ", "FABRIC PRODUCTION", "إنتاج القماش"], "#1e3a8a", [
    ["🌱", ["Pamuk ve iplik", "Cotton and yarn", "القطن والغزل"]],
    ["🪢", ["Çözgü hazırlık", "Warp preparation", "تحضير السداة"]],
    ["🫧", ["Indigo boyama", "Indigo dyeing", "صباغة الإنديجو"]],
    ["🧴", ["Haşıllama", "Sizing", "التنشية"]],
    ["🧶", ["Dokuma", "Weaving", "النسيج"]],
    ["♨️", ["Terbiye", "Finishing", "التجهيز"]],
    ["🔎", ["Kumaş kontrol", "Fabric inspection", "فحص القماش"]]
  ]],
  [["KONFEKSİYON", "GARMENT MAKING", "تصنيع الملابس"], "#0f766e", [
    ["📥", ["Kumaş kabul", "Fabric receiving", "استلام القماش"]],
    ["📏", ["Serim ve kesim", "Spreading and cutting", "الفرد والقص"]],
    ["🪡", ["Dikim hattı", "Sewing line", "خط الخياطة"]],
    ["🔩", ["Perçin ve düğme", "Rivets and buttons", "البرشام والأزرار"]],
    ["✅", ["Ara kontrol", "In-line check", "فحص أثناء الإنتاج"]]
  ]],
  [["YIKAMA VE BİTİM", "WASHING AND FINISHING", "الغسيل والتشطيب"], "#b45309", [
    ["🧪", ["Reçete ve numune", "Recipe and sample", "الوصفة والعينة"]],
    ["🔦", ["Kuru işlem", "Dry process", "المعالجة الجافة"]],
    ["🌊", ["Islak işlem", "Wet process", "المعالجة الرطبة"]],
    ["🌫️", ["Sprey ve lazer", "Spray and laser", "الرش والليزر"]],
    ["🌀", ["Kurutma", "Drying", "التجفيف"]],
    ["♨️", ["Ütü ve final", "Pressing and final", "الكي والفحص النهائي"]],
    ["📦", ["Paket ve sevkiyat", "Packing and shipping", "التعبئة والشحن"]]
  ]]
];

// Üretim adımları: [ad, ne yapılır, kritik kontrol]
const DN_STEPS = [
  [["Pamuk ve iplik", "Cotton and yarn", "القطن والغزل"],
   ["Elyaf uzunluğu ve inceliğine göre pamuk seçilir; çözgü için halka (ring) ya da open-end iplik, atkı için gerekirse slub iplik hazırlanır.", "Cotton is chosen by fibre length and fineness; ring or open-end yarn is prepared for the warp and slub yarn for the weft if needed.", "يُختار القطن حسب طول الليف ونعومته؛ ويُجهَّز خيط حلقي أو مفتوح الطرف للسداة وخيط متقطع السماكة للحمة عند الحاجة."],
   ["İplik numarası, burulma, düzgünlük (CV%)", "Yarn count, twist, evenness (CV%)", "نمرة الخيط والبرم والانتظام"]],
  [["Çözgü hazırlık", "Warp preparation", "تحضير السداة"],
   ["İplikler halat (rope) ya da levent (slasher) boyamaya uygun şekilde bobinlenir ve toplanır.", "Yarns are wound and gathered for rope or slasher dyeing.", "تُلَفّ الخيوط وتُجمَع لتناسب الصباغة بالحبل أو بالمجموعة."],
   ["Tel sayısı, gerginlik, kopuş", "End count, tension, breaks", "عدد الخيوط والشد والقطوع"]],
  [["Indigo boyama", "Indigo dyeing", "صباغة الإنديجو"],
   ["İplik indigo banyosuna daldırılıp havada yükseltgenir; 4–8 tur tekrarlanır, her turda renk katmanı artar.", "Yarn is dipped in the indigo bath and oxidised in air; repeated 4–8 times, each pass adding colour.", "يُغمر الخيط في حمّام الإنديجو ثم يتأكسد في الهواء؛ يتكرر 4–8 مرات وكل مرة تزيد الطبقة اللونية."],
   ["Renk tonu (ΔE), indigo derişimi, pH, redüksiyon", "Shade (ΔE), indigo concentration, pH, reduction", "درجة اللون والتركيز والـ pH والاختزال"]],
  [["Haşıllama", "Sizing", "التنشية"],
   ["Çözgü iplikleri dokuma sırasında kopmasın diye nişasta ya da PVA bazlı haşılla kaplanır.", "Warp yarns are coated with starch or PVA based size so they do not break during weaving.", "تُغطّى خيوط السداة بنشا أو PVA حتى لا تتقطع أثناء النسيج."],
   ["Haşıl oranı, kurutma, uzama", "Size pick-up, drying, elongation", "نسبة التنشية والتجفيف والاستطالة"]],
  [["Dokuma", "Weaving", "النسيج"],
   ["Boyalı çözgü ve ham atkı, tezgâhta 3/1 dimi (veya istenen) örgüyle dokunur.", "Dyed warp and raw weft are woven into 3/1 twill (or the required weave).", "تُنسج السداة المصبوغة واللحمة الخام بنسيج مائل 3/1 أو بالنسيج المطلوب."],
   ["Sıklık, en, kusur (kaçık atkı, kopuk çözgü)", "Density, width, defects (missing weft, broken warp)", "الكثافة والعرض والعيوب"]],
  [["Terbiye", "Finishing", "التجهيز"],
   ["Yakma, haşıl sökme, yıkama, sanforlama ve gerekirse kaplama; kumaşın en, boy ve çekme değeri ayarlanır.", "Singeing, desizing, washing, sanforizing and coating if required; width, length and shrinkage are set.", "حرق الوبر وإزالة النشا والغسيل والسنفرة والطلاء عند الحاجة؛ ويُضبط العرض والطول والانكماش."],
   ["Çekme %, en, ağırlık, çarpıklık", "Shrinkage %, width, weight, skew", "الانكماش والعرض والوزن والانحراف"]],
  [["Kumaş kontrol", "Fabric inspection", "فحص القماش"],
   ["Toplar 4 puan sistemiyle kontrol edilir; renk kontrolü ve lot ayrımı yapılır.", "Rolls are inspected with the 4-point system; colour is checked and lots are separated.", "تُفحص الأتواب بنظام 4 نقاط؛ ويُراجع اللون وتُفصل الدفعات."],
   ["100 yd² başına puan, shade band", "Points per 100 yd², shade band", "النقاط لكل 100 ياردة مربعة"]],
  [["Kumaş kabul ve depolama", "Fabric receiving and storage", "استلام القماش وتخزينه"],
   ["Gelen toplar belge, lot ve ölçülerle doğrulanır; çekme için dinlendirilir.", "Incoming rolls are verified against documents, lots and measurements; relaxed for shrinkage.", "تُطابق الأتواب الواردة مع المستندات والدفعات والمقاسات وتُترك لترتاح."],
   ["Lot, en, çekme testi, shade", "Lot, width, shrinkage test, shade", "الدفعة والعرض واختبار الانكماش"]],
  [["Serim ve kesim", "Spreading and cutting", "الفرد والقص"],
   ["Pastal planı, kat sayısı ve yönü (nap/twill yönü) belirlenir; kumaş serilir ve kesilir.", "Marker plan, ply count and direction (twill direction) are set; fabric is spread and cut.", "تُحدد خطة القص وعدد الطبقات والاتجاه؛ ثم يُفرد القماش ويُقص."],
   ["Pastal verimi, kat hizası, parça ölçüsü", "Marker efficiency, ply alignment, part size", "كفاءة الماركر ومحاذاة الطبقات ومقاس القطعة"]],
  [["Dikim hattı", "Sewing line", "خط الخياطة"],
   ["Küçük parça, ön beden, arka beden ve montaj operasyonları hat dengesine göre dikilir (bkz. Operasyonlar sekmesi).", "Small parts, front, back and assembly operations are sewn according to line balance (see Operations tab).", "تُخاط عمليات القطع الصغيرة والأمام والخلف والتجميع حسب توازن الخط (راجع تبويب العمليات)."],
   ["Dikiş sıklığı, ağız payı, ölçü, ip rengi", "Stitch density, seam allowance, size, thread colour", "كثافة الغرز وهامش الخياطة والمقاس ولون الخيط"]],
  [["Perçin, düğme, etiket", "Rivets, buttons, labels", "البرشام والأزرار والبطاقات"],
   ["Pres makinelerinde perçin ve düğmeler takılır; etiketler yerleştirilir.", "Rivets and buttons are attached on press machines; labels are positioned.", "يُثبَّت البرشام والأزرار على ماكينات الضغط وتوضع البطاقات."],
   ["Çekme gücü, iğne kırığı, metal dedektör", "Pull strength, needle breakage, metal detector", "قوة الشد وكسر الإبر وكاشف المعادن"]],
  [["Yıkama öncesi mal kabul", "Pre-wash receiving", "استلام ما قبل الغسيل"],
   ["Dikilmiş ürün yıkama bölümüne sayım, beden ve kusur kontrolüyle teslim edilir.", "Sewn garments are handed to washing with count, size and defect checks.", "تُسلَّم القطع المخاطة لقسم الغسيل مع مراجعة العدد والمقاس والعيوب."],
   ["Adet, beden, kusur, ölçü (önce)", "Quantity, size, defects, measurement (before)", "العدد والمقاس والعيوب والقياس قبل الغسيل"]],
  [["Yıkama ve bitim", "Washing and finishing", "الغسيل والتشطيب"],
   ["Onaylı reçeteyle kuru, ıslak, sprey ve lazer işlemleri uygulanır; ilk kazan onaylanır, kurutulur.", "Dry, wet, spray and laser processes are applied with the approved recipe; the first load is approved, then dried.", "تُطبَّق المعالجات الجافة والرطبة والرش والليزر بالوصفة المعتمدة؛ وتُعتمد أول دفعة ثم تُجفَّف."],
   ["Golden sample uyumu, reçete, su ve kimyasal kayıtları", "Match to golden sample, recipe, water and chemical records", "مطابقة العينة الذهبية والوصفة وسجلات المياه والكيماويات"]],
  [["Final kontrol ve paket", "Final inspection and packing", "الفحص النهائي والتعبئة"],
   ["Ütü, ölçü sonrası kontrol, AQL muayenesi, katlama, etiketleme ve paketleme yapılır.", "Pressing, post-wash measurement, AQL inspection, folding, labelling and packing are done.", "الكي والقياس بعد الغسيل وفحص AQL والطي والبطاقات والتعبئة."],
   ["AQL, ölçü toleransı, çarpıklık (spirality)", "AQL, measurement tolerance, spirality", "AQL وسماحية القياس والانحراف"]]
];

// Ağırlık tablosu (oz/yd² → g/m²) JS ile hesaplanır
const DN_OZ = [[6, ["Çok hafif (gömlek)", "Very light (shirt)", "خفيف جدًا (قميص)"]], [8, ["Hafif", "Light", "خفيف"]], [10, ["Orta-hafif", "Light-mid", "متوسط خفيف"]], [12, ["Orta (klasik pantolon)", "Mid (classic jeans)", "متوسط (جينز كلاسيكي)"]], [14, ["Orta-ağır", "Mid-heavy", "متوسط ثقيل"]], [16, ["Ağır", "Heavy", "ثقيل"]]];

const DN_WEAVES = [
  ["3/1 Z (RHT)", ["Standart sağ dimi; üç çözgü üstte, bir atkı altta. En yaygın denim örgüsü.", "Standard right-hand twill; three warps over, one weft under. The most common denim weave.", "مائل أيمن قياسي؛ ثلاث سداة فوق ولحمة تحت. أشيع نسيج للدنيم."]],
  ["3/1 S (LHT)", ["Sol dimi; yüzey daha yumuşak, çarpıklık yönü farklı.", "Left-hand twill; softer surface, opposite skew direction.", "مائل أيسر؛ سطح أنعم واتجاه انحراف معاكس."]],
  ["2/1 Z", ["Hafif denim ve gömleklik kumaşlar.", "Light denim and shirting fabrics.", "دنيم خفيف وأقمشة القمصان."]],
  ["Broken twill", ["Kırık dimi; çarpıklığı azaltır, yüzey çapraz çizgisi kırılır.", "Broken twill; reduces skew and breaks the diagonal line.", "مائل مكسور؛ يقلل الانحراف ويكسر الخط القطري."]],
  ["Selvedge", ["Dar mekikli tezgâh; kenar çözülmez, genelde 80 cm civarı en.", "Narrow shuttle loom; self-edge does not unravel, roughly 80 cm width.", "نول مكوكي ضيق؛ الحافة لا تنفرط وعرضه نحو 80 سم."]]
];

// Test standartları [standart, ne için]
const DN_STD = [
  ["ISO 5077 · ISO 6330", ["Yıkama ve kurutma sonrası boyutsal değişim", "Dimensional change after washing and drying", "التغير في الأبعاد بعد الغسيل والتجفيف"]],
  ["ISO 16322", ["Çarpıklık (spirality) ölçümü", "Spirality measurement", "قياس الانحراف الحلزوني"]],
  ["ISO 105-X12", ["Sürtme haslığı (kuru ve yaş)", "Colour fastness to rubbing (dry and wet)", "ثبات اللون للاحتكاك (جاف ورطب)"]],
  ["ISO 105-C06", ["Yıkama haslığı", "Colour fastness to washing", "ثبات اللون للغسيل"]],
  ["ISO 13934-1", ["Kopma mukavemeti", "Tensile strength", "قوة الشد"]],
  ["ISO 13937-2", ["Yırtılma mukavemeti", "Tear strength", "قوة التمزق"]],
  ["ISO 13936-2", ["Dikiş kayması", "Seam slippage", "انزلاق الخياطة"]],
  ["ISO 12945-2", ["Boncuklanma (Martindale)", "Pilling (Martindale)", "التوبير (مارتينديل)"]],
  ["ASTM D5430", ["Kumaş 4 puan kontrol", "Fabric 4-point inspection", "فحص القماش بنظام 4 نقاط"]]
];

// Denim prosesleri (kumaş seviyesi)
const DN_PROC = [
  ["🪢", ["Halat (rope) boyama", "Rope dyeing", "الصباغة بالحبل"], ["Yüzlerce çözgü ipliği halat hâlinde sıra sıra indigo küplerine girer; her çıkışta havada yükseltgenir. Yüksek renk derinliği ve en klasik denim görünümü verir.", "Hundreds of warp yarns enter the indigo vats as a rope and oxidise in air after each dip. Gives deep colour and the classic denim look.", "تدخل مئات خيوط السداة كحبل إلى أحواض الإنديجو وتتأكسد في الهواء بعد كل غمر. تعطي عمق لون ومظهر الدنيم الكلاسيكي."], ["Halat sonrası levent ve haşıllama gerekir", "Needs re-beaming and sizing after the rope", "تحتاج إلى إعادة اللف والتنشية بعد الحبل"]],
  ["🎞️", ["Levent (slasher) boyama", "Slasher dyeing", "الصباغة بالمجموعة"], ["Çözgü tek hat üzerinde yan yana boyanır ve aynı hatta haşıllanır; daha az aşama, daha az ıskarta.", "Warp is dyed side by side on a single line and sized on the same line; fewer steps, less waste.", "تُصبغ السداة جنبًا إلى جنب على خط واحد وتُنشّى على الخط نفسه؛ مراحل أقل وهدر أقل."], ["Renk sürekliliği iyi, derinlik halat kadar yüksek olmayabilir", "Good colour consistency; depth may be lower than rope", "اتساق لون جيد وقد يكون العمق أقل من الحبل"]],
  ["⚫", ["Kükürt (sulfur) ve ön boya", "Sulfur and bottom dye", "الكبريت وصبغة الأساس"], ["Siyah ve gri denimde indigo öncesi veya yerine kükürt boyası kullanılır; tabaka sağlamlığı ve yaş haslık kontrol edilir.", "Sulfur dye is used before or instead of indigo for black and grey denim; layer strength and wet fastness are controlled.", "تُستخدم صبغة الكبريت قبل الإنديجو أو بدلًا منه للدنيم الأسود والرمادي؛ وتُراقب متانة الطبقة وثبات الرطوبة."], ["Kimyasal ve atık su yönetimi kritik", "Chemical and wastewater management is critical", "إدارة الكيماويات والمياه العادمة حرجة"]],
  ["🧴", ["Haşıllama ve haşıl sökme", "Sizing and desizing", "التنشية وإزالة النشا"], ["Haşıl dokumada ipliği korur, terbiyede enzim (amilaz) ya da sıcak yıkamayla sökülür.", "Size protects yarn in weaving and is removed in finishing with enzyme (amylase) or hot wash.", "تحمي النشا الخيط أثناء النسيج وتُزال في التجهيز بإنزيم الأميليز أو بالغسيل الساخن."], ["Sökülmeyen haşıl yıkamada leke ve sertlik yapar", "Unremoved size causes stains and stiffness in washing", "النشا غير المُزال يسبب بقعًا وصلابة"]],
  ["🧶", ["Dokuma tezgâhları", "Weaving machines", "ماكينات النسيج"], ["Hava jetli ve rapier tezgâhlar yaygındır; mekikli tezgâh selvedge denim üretir. Tezgâh tipi hız, en ve kumaş hissini belirler.", "Air-jet and rapier looms are common; shuttle looms make selvedge denim. Loom type sets speed, width and hand-feel.", "نول الهواء والرابير شائعان؛ والنول المكوكي ينتج الدنيم ذا الحافة. نوع النول يحدد السرعة والعرض وملمس القماش."], ["Atkı yoğunluğu ve en kontrolü sürekli yapılır", "Weft density and width are checked continuously", "تُراقب كثافة اللحمة والعرض باستمرار"]],
  ["♨️", ["Yakma ve sanforlama", "Singeing and sanforizing", "الحرق والسنفرة"], ["Yüzey tüyleri yakılır; sanfor makinesinde kumaş yaş ve ısıyla sıkıştırılarak çekme önceden alınır.", "Surface fibres are singed; in the sanforizing machine fabric is compressed with moisture and heat to pre-shrink it.", "يُحرق الوبر السطحي؛ وفي ماكينة السنفرة يُضغط القماش بالرطوبة والحرارة لسحب الانكماش مسبقًا."], ["Çekme sonrası en ve boy değerleri kayıt altına alınır", "Width and length after shrinkage are recorded", "تُسجَّل قيم العرض والطول بعد الانكماش"]],
  ["🔬", ["Laboratuvar onayı", "Laboratory approval", "اعتماد المختبر"], ["Her lotta çekme, haslık, mukavemet ve renk testi yapılır; sonuç üretim onayına girer.", "Shrinkage, fastness, strength and colour tests are done on every lot; results feed production approval.", "تُجرى اختبارات الانكماش والثبات والمتانة واللون لكل دفعة وتدخل نتائجها في اعتماد الإنتاج."], ["Onaysız kumaş kesime verilmez", "Unapproved fabric is not released to cutting", "لا يُسلَّم القماش غير المعتمد للقص"]]
];

// Yıkama prosesleri: [id, ikon, grup, ad, amaç, yöntem, dikkat, [su, kimyasal, enerji, işçilik]]
const DN_WASH_GROUPS = [
  ["all", ["Tümü", "All", "الكل"]],
  ["wet", ["Islak işlem", "Wet process", "معالجة رطبة"]],
  ["dry", ["Kuru işlem", "Dry process", "معالجة جافة"]],
  ["spray", ["Sprey", "Spray", "رش"]],
  ["laser", ["Lazer ve ekolojik", "Laser and eco", "ليزر وصديق للبيئة"]],
  ["fin", ["Bitim", "Finishing", "تشطيب"]]
];
const DN_WASH = [
  ["rinse", "🌊", "wet", ["Rinse (ham yıkama)", "Rinse wash", "غسيل خفيف (رنس)"],
   ["Haşılı sökmek, kumaşı yumuşatmak ve çekmeyi almak.", "Remove size, soften the fabric and pull out shrinkage.", "إزالة النشا وتنعيم القماش وسحب الانكماش."],
   ["Kazanda ılık suyla kısa yıkama; deterjan ve az enzim.", "Short wash in warm water in the machine; detergent and a little enzyme.", "غسلة قصيرة بماء دافئ في الماكينة مع منظف وقليل من الإنزيم."],
   ["Renk kaybı en düşük düzeydedir; diğer işlemlerin ilk adımıdır.", "Lowest colour loss; the first step of other processes.", "أقل فقدان للون؛ وهي الخطوة الأولى لمعظم العمليات."], [2, 1, 2, 1]],
  ["desize", "🧴", "wet", ["Haşıl sökme (desize)", "Desizing", "إزالة النشا"],
   ["Dokumada kullanılan haşılı tamamen çıkarmak.", "Remove all sizing used in weaving.", "إزالة كل النشا المستخدم في النسيج."],
   ["Amilaz enzimi, 50–70 °C, uygun pH ve süre.", "Amylase enzyme, 50–70 °C, suitable pH and time.", "إنزيم الأميليز عند 50–70 درجة مع pH ومدة مناسبين."],
   ["Eksik sökülen haşıl sonraki işlemlerde lekelenme yapar.", "Under-desized fabric stains in later processes.", "النشا غير المُزال بالكامل يسبب بقعًا لاحقًا."], [3, 2, 2, 1]],
  ["enzyme", "🧬", "wet", ["Enzim yıkama (selülaz)", "Enzyme wash (cellulase)", "غسيل بالإنزيم (سيليلاز)"],
   ["Yüzey tüylerini ve indigo yüzeyini kontrollü aşındırmak.", "Controlled wearing of surface fibres and the indigo surface.", "تآكل مضبوط للوبر السطحي وسطح الإنديجو."],
   ["Asit veya nötr selülaz; sıcaklık, pH, devir ve süre ayarlanır.", "Acid or neutral cellulase; temperature, pH, rpm and time are adjusted.", "سيليلاز حمضي أو متعادل؛ تُضبط الحرارة والـ pH والدوران والمدة."],
   ["Aşırı işlem mukavemeti düşürür; geri boyanma (backstaining) riski vardır.", "Over-processing lowers strength; risk of backstaining.", "الإفراط يخفض المتانة وهناك خطر الصبغ الخلفي."], [3, 2, 3, 1]],
  ["stone", "🪨", "wet", ["Taş yıkama (stone wash)", "Stone wash", "غسيل بالحجر"],
   ["Mekanik sürtünmeyle belirgin solma ve kontrast.", "Strong fading and contrast by mechanical abrasion.", "بهتان وتباين واضحان بالاحتكاك الميكانيكي."],
   ["Pomza taşıyla kazanda dönüş; taş boyutu ve süre etkiyi belirler.", "Tumbling with pumice stones in the machine; stone size and time set the effect.", "دوران بحجر الخفاف في الماكينة؛ يحدد حجم الحجر والمدة التأثير."],
   ["Taş tozu atık yükü ve makine aşınması oluşturur; ürün hasarı riski.", "Stone dust adds waste load and machine wear; garment damage risk.", "غبار الحجر يزيد الحمل ويسبب تآكل الماكينة وخطر تلف المنتج."], [4, 1, 3, 2]],
  ["bleach", "🧪", "wet", ["Ağartma (hipoklorit veya peroksit)", "Bleaching (hypochlorite or peroxide)", "التبييض (هيبوكلوريت أو بيروكسيد)"],
   ["İndigoyu açmak, daha açık mavi tonlar elde etmek.", "Lighten indigo to get lighter blue shades.", "تفتيح الإنديجو للحصول على درجات أزرق أفتح."],
   ["Kazanda ağartıcı, ardından nötrleştirme (antiklor) ve durulama.", "Bleach in the machine, then neutralisation (anti-chlorine) and rinsing.", "مبيّض في الماكينة ثم معادلة (مضاد الكلور) وشطف."],
   ["Hipoklorit sarılaşma ve lif hasarı yapabilir; birçok müşteri kullanımını kısıtlar.", "Hypochlorite can yellow and damage fibres; many customers restrict it.", "الهيبوكلوريت قد يسبب اصفرارًا وتلف الألياف؛ ويقيّده كثير من العملاء."], [3, 4, 2, 1]],
  ["pp", "🌫️", "spray", ["Potasyum permanganat (PP) sprey", "Potassium permanganate (PP) spray", "رش برمنجنات البوتاسيوم"],
   ["Belirli bölgelerde (diz, kalça) yerel açıklık ve kontrast.", "Local lightening and contrast at chosen areas (knee, hip).", "تفتيح وتباين موضعي في مناطق مختارة (الركبة، الورك)."],
   ["Sprey tabancayla uygulanır, sonra nötrleştirme ve yıkama.", "Applied with a spray gun, then neutralisation and washing.", "يُطبَّق بمسدس رش ثم معادلة وغسيل."],
   ["İşçi sağlığı riski nedeniyle birçok marka yasaklar veya sıkı kısıtlar; müşteri MRSL'sine bakılmalıdır.", "Many brands ban or restrict it for worker health; check the customer MRSL.", "تحظره علامات كثيرة أو تقيده لسلامة العمال؛ راجع قائمة المواد المقيّدة للعميل."], [2, 4, 1, 3]],
  ["hand", "🖐️", "dry", ["El sıyırma ve whiskers", "Hand scraping and whiskers", "الكشط اليدوي والشوارب"],
   ["Kıvrım çizgileri (bıyık), dizde ve kalçada doğal aşınma görünümü.", "Crease lines (whiskers) and natural wear on knees and hips.", "خطوط الثنيات (الشوارب) ومظهر البلى الطبيعي."],
   ["Zımpara, kâğıt veya fırça; şablon ve manken kalıpla uygulanır.", "Sandpaper or brush, applied over templates and a mannequin form.", "ورق صنفرة أو فرشاة على قوالب ودمية."],
   ["Her ürün farklı çıkabilir; standart için çizim ve örnek şarttır.", "Each piece can differ; drawings and a sample are needed for consistency.", "قد تختلف كل قطعة؛ تلزم رسومات وعينة لتوحيد النتيجة."], [1, 1, 1, 5]],
  ["destroy", "🪓", "dry", ["Destroy ve yıpratma", "Destroy and distressing", "التمزيق والبلى"],
   ["Yırtık, delik ve parçalı yıpranmış görünüm.", "Rips, holes and patchy worn look.", "تمزقات وثقوب ومظهر بالٍ."],
   ["Bıçak, rende, taş ve el aletleriyle kontrollü yıpratma.", "Controlled distressing with blades, graters, stones and hand tools.", "بلى مضبوط بالسكاكين والمبارد والحجارة والأدوات اليدوية."],
   ["Delik yerleri müşteri çiziminde sınırlanmalı; iş güvenliği önlemleri şart.", "Hole locations must be set in the customer drawing; safety measures are required.", "يجب تحديد مواضع الثقوب في رسم العميل؛ وتلزم إجراءات السلامة."], [1, 1, 1, 5]],
  ["crinkle", "🌀", "dry", ["3D buruşturma", "3D crinkle", "التجعيد ثلاثي الأبعاد"],
   ["Kalıcı kalıplı kırışıklık ve hacim efekti.", "Permanent shaped creases and volume effect.", "تجعيدات مشكّلة دائمة وتأثير حجم."],
   ["Ip, sargı veya reçine ile şekillendirme, ısı ile sabitleme.", "Shaping with thread, wraps or resin, fixed with heat.", "تشكيل بخيط أو لفّ أو راتنج وتثبيت بالحرارة."],
   ["Reçine kullanımı ve fırın süresi kayda alınmalıdır.", "Resin use and oven time should be recorded.", "يجب تسجيل استخدام الراتنج ومدة الفرن."], [1, 3, 3, 4]],
  ["laser", "🔦", "laser", ["Lazer işlemi", "Laser finishing", "المعالجة بالليزر"],
   ["Kimyasal ve su kullanmadan solma, bıyık, desen ve aşınma.", "Fading, whiskers, patterns and wear without chemicals or water.", "بهتان وشوارب ونقوش وبلى دون كيماويات أو ماء."],
   ["CO₂ veya fiber lazer, dijital dosyadan indigo yüzeyi ışınla açar; sonra hafif yıkama.", "CO₂ or fibre laser lightens the indigo surface from a digital file; then a light wash.", "يفتّح ليزر CO₂ أو الألياف سطح الإنديجو من ملف رقمي ثم غسلة خفيفة."],
   ["Çok tekrarlanabilir; yatırım pahalı, makine koruması ve duman emişi şart.", "Highly repeatable; costly investment; machine guarding and fume extraction required.", "قابل للتكرار بدرجة عالية؛ استثمار مكلف وتلزم حماية الماكينة وشفط الدخان."], [1, 1, 2, 2]],
  ["ozone", "🫧", "laser", ["Ozon işlemi", "Ozone process", "معالجة الأوزون"],
   ["Gaz ozonla ağartma; suyu ve kimyasalı azaltır.", "Bleach with ozone gas; reduces water and chemicals.", "تبييض بغاز الأوزون؛ يقلل الماء والكيماويات."],
   ["Kapalı kabinde nemli ürüne ozon verilir; sonra kısa durulama.", "Ozone is applied to damp garments in a closed cabinet; short rinse after.", "يُعطى الأوزون للقطع الرطبة في كابينة مغلقة ثم شطف قصير."],
   ["Ozon gazı zehirlidir; sızdırmaz kabin ve gaz sensörü gerekir.", "Ozone gas is toxic; a sealed cabinet and gas sensor are required.", "غاز الأوزون سام؛ تلزم كابينة محكمة ومستشعر غاز."], [1, 1, 2, 1]],
  ["nano", "🫧", "laser", ["Nano köpük ve düşük sıvı", "Nano-bubble and low liquor", "فقاعات نانوية وسائل منخفض"],
   ["Çok az suyla kontrollü solma ve ağartma.", "Controlled fading and bleaching with very little water.", "بهتان وتبييض مضبوط بمياه قليلة جدًا."],
   ["Mikro baloncuklarla kimyasalı ürüne taşıyan, sıvı oranı çok düşük sistemler.", "Systems with a very low liquor ratio carrying chemistry to the garment with micro-bubbles.", "أنظمة بنسبة سائل منخفضة جدًا تنقل المادة الكيميائية بفقاعات دقيقة."],
   ["Yatırım ve reçete geliştirme gerektirir; müşteri onayı alınmalıdır.", "Needs investment and recipe development; customer approval is required.", "يحتاج استثمارًا وتطوير وصفة؛ ويلزم اعتماد العميل."], [1, 2, 2, 1]],
  ["overdye", "🎨", "wet", ["Overdye ve garment dye", "Overdye and garment dye", "الصباغة فوق القطعة"],
   ["Ürüne yeni renk veya ton katmak (siyah, haki, gri).", "Add new colour or tone to the garment (black, khaki, grey).", "إضافة لون أو درجة جديدة للقطعة (أسود، كاكي، رمادي)."],
   ["Reaktif, kükürt veya doğrudan boya; fiksaj ve yumuşatıcı ile bitirilir.", "Reactive, sulfur or direct dye; finished with fixing agent and softener.", "صبغة تفاعلية أو كبريتية أو مباشرة وتنتهي بمثبّت وملين."],
   ["Renk haslığı ve tekrar üretilebilirlik zordur; lab dip şart.", "Fastness and repeatability are hard; lab dip is a must.", "الثبات وإمكانية التكرار صعبان؛ ويلزم lab dip."], [3, 3, 3, 1]],
  ["resin", "✨", "fin", ["Reçine, kaplama ve foil", "Resin, coating and foil", "الراتنج والطلاء والرقائق"],
   ["Kalıcı kırışıklık, sert his, parlak veya mat yüzey.", "Permanent creases, stiff hand, glossy or matt surface.", "تجعيد دائم وملمس صلب وسطح لامع أو مطفي."],
   ["PU veya reçine püskürtme/emdirme, fırında sabitleme.", "PU or resin spray or padding, fixed in an oven.", "رش أو إشباع بالبولي يوريثان أو الراتنج وتثبيت في الفرن."],
   ["Formaldehit ve VOC sınırlarına uyum belgelenmelidir.", "Compliance with formaldehyde and VOC limits must be documented.", "يجب توثيق الامتثال لحدود الفورمالديهايد والمركبات العضوية المتطايرة."], [1, 4, 3, 2]],
  ["soft", "🧼", "fin", ["Yumuşatıcı ve silikon", "Softener and silicone", "الملين والسيليكون"],
   ["Son tutum (hand-feel) ve kayganlık sağlamak.", "Give the final hand-feel and slip.", "إعطاء الملمس النهائي والانسيابية."],
   ["Son banyoda katyonik veya silikon yumuşatıcı uygulanır.", "Cationic or silicone softener is applied in the final bath.", "يُطبَّق ملين كاتيوني أو سيليكوني في الحمام الأخير."],
   ["Aşırı silikon dikiş ve baskıyı olumsuz etkiler; leke riski.", "Too much silicone harms sewing and printing; stain risk.", "الإفراط في السيليكون يضر الخياطة والطباعة ويسبب بقعًا."], [2, 2, 2, 1]],
  ["dry", "🌀", "fin", ["Kurutma ve şekillendirme", "Drying and shaping", "التجفيف والتشكيل"],
   ["Nemi almak, ölçüyü sabitlemek, tutumu tamamlamak.", "Remove moisture, set measurements and complete hand-feel.", "إزالة الرطوبة وتثبيت المقاس وإكمال الملمس."],
   ["Tambur kurutma, buharlı şekillendirme, kabin veya tünel kurutma.", "Tumble drying, steam forming, cabinet or tunnel drying.", "تجفيف بالطبل وتشكيل بالبخار وتجفيف بالكابينة أو النفق."],
   ["Aşırı sıcaklık çekme ve sararmaya yol açar.", "Excess heat causes shrinkage and yellowing.", "الحرارة الزائدة تسبب انكماشًا واصفرارًا."], [1, 1, 4, 1]]
];

// EMS yıkama bölümü: kuru / ıslak / sprey ayrımı (mevcut formlarla)
const DN_THREE = [
  ["dry", "🔦", ["Kuru işlem", "Dry process", "المعالجة الجافة"], ["El sıyırma, whiskers, destroy, lazer ve zımpara.", "Hand scraping, whiskers, destroy, laser and sanding.", "الكشط والشوارب والتمزيق والليزر والصنفرة."], ["NQP.QA.FRM.04.03", "NQP.WS.RPR.04.01"]],
  ["wet", "🌊", ["Islak işlem", "Wet process", "المعالجة الرطبة"], ["Rinse, enzim, taş, ağartma, overdye ve durulama.", "Rinse, enzyme, stone, bleach, overdye and rinsing.", "الرنس والإنزيم والحجر والتبييض والصباغة والشطف."], ["NQP.QA.FRM.04.04", "NQP.WS.RPR.04.02"]],
  ["spray", "🌫️", ["Sprey işlem", "Spray process", "معالجة الرش"], ["PP ve diğer yerel sprey uygulamaları, nötrleştirme.", "PP and other local spray applications, neutralisation.", "رش البرمنجنات وغيرها موضعيًا والمعادلة."], ["NQP.QA.FRM.04.05", "NQP.WS.RPR.04.03"]]
];

// Yıkama ve denim belge kütüphanesi (mevcut resmî belgeler)
const DN_DOCS = [
  ["TL", "prosedurler/EMS.ÜR.TL.05.12. Garment Washing Control Instruction.docx", "EMS.ÜR.TL.05.12.", ["Giysi Yıkama Kontrol Talimatı", "Garment Washing Control Instruction", "تعليمات مراقبة غسيل الملابس"]],
  ["TL", "prosedurler/EMS.LB.TL.09.03. Spirality and Appearance after Washing Test Instruction.docx", "EMS.LB.TL.09.03.", ["Yıkama Sonrası Çarpıklık ve Görünüm Test Talimatı", "Spirality and Appearance after Washing Test Instruction", "تعليمات اختبار الانحراف والمظهر بعد الغسيل"]],
  ["FRM", "formlar/4. Yıkama Bölümü (ERTELENDİ)/EMS.QA.FRM.04.01. Yıkama Öncesi Mal Kabul Kontrol Formu.xlsx", "EMS.QA.FRM.04.01.", ["Yıkama Öncesi Mal Kabul Kontrol Formu", "Pre-wash Receiving Check Form", "نموذج فحص الاستلام قبل الغسيل"]],
  ["FRM", "formlar/4. Yıkama Bölümü (ERTELENDİ)/EMS.QA.FRM.04.02. İlk Kazan Kontrol Formu.xlsx", "EMS.QA.FRM.04.02.", ["İlk Kazan Kontrol Formu", "First Machine Check Form", "نموذج فحص أول دفعة"]],
  ["FRM", "formlar/4. Yıkama Bölümü (ERTELENDİ)/EMS.QA.FRM.04.03. Kuru İşlem Kontrol Formu.xlsx", "EMS.QA.FRM.04.03.", ["Kuru İşlem Kontrol Formu", "Dry Process Check Form", "نموذج فحص المعالجة الجافة"]],
  ["FRM", "formlar/4. Yıkama Bölümü (ERTELENDİ)/EMS.QA.FRM.04.04. Islak İşlem Kontrol Formu.xlsx", "EMS.QA.FRM.04.04.", ["Islak İşlem Kontrol Formu", "Wet Process Check Form", "نموذج فحص المعالجة الرطبة"]],
  ["FRM", "formlar/4. Yıkama Bölümü (ERTELENDİ)/EMS.QA.FRM.04.05. Sprey İşlem Kontrol Formu.xlsx", "EMS.QA.FRM.04.05.", ["Sprey İşlem Kontrol Formu", "Spray Process Check Form", "نموذج فحص معالجة الرش"]],
  ["FRM", "formlar/4. Yıkama Bölümü (ERTELENDİ)/EMS.QA.FRM.04.06. Paketleme Mal Kabul Kontrol Formu.xlsx", "EMS.QA.FRM.04.06.", ["Paketleme Mal Kabul Kontrol Formu", "Packing Receiving Check Form", "نموذج فحص استلام التعبئة"]],
  ["FRM", "formlar/4. Yıkama Bölümü (ERTELENDİ)/NSCS.QA.FRM.04.07. Yıkama Sonrası Kalite Kontrol Formu (N10).xlsx", "NSCS.QA.FRM.04.07.", ["Yıkama Sonrası Kalite Kontrol Formu", "Post-wash Quality Control Form", "نموذج مراقبة الجودة بعد الغسيل"]],
  ["FRM", "formlar/4. Yıkama Bölümü (ERTELENDİ)/NSCS.QA.FRM.04.08. Yıkama Öncesi ve Sonrası Ölçü Kontrol Formu.xlsx", "NSCS.QA.FRM.04.08.", ["Yıkama Öncesi ve Sonrası Ölçü Kontrol Formu", "Pre and Post-wash Measurement Check Form", "نموذج قياس قبل وبعد الغسيل"]],
  ["RPR", "formlar/4. Yıkama Bölümü (ERTELENDİ)/EMS.WS.RPR.04.01. Kuru işlem Günlük Üretim Raporu.xlsx", "EMS.WS.RPR.04.01.", ["Kuru İşlem Günlük Üretim Raporu", "Dry Process Daily Production Report", "تقرير الإنتاج اليومي للمعالجة الجافة"]],
  ["RPR", "formlar/4. Yıkama Bölümü (ERTELENDİ)/EMS.WS.RPR.04.02. Islak İşlem Günlük Üretim Raporu.xlsx", "EMS.WS.RPR.04.02.", ["Islak İşlem Günlük Üretim Raporu", "Wet Process Daily Production Report", "تقرير الإنتاج اليومي للمعالجة الرطبة"]],
  ["RPR", "formlar/4. Yıkama Bölümü (ERTELENDİ)/EMS.WS.RPR.04.03. Sprey İşlem Günlük Üretim Raporu.xlsx", "EMS.WS.RPR.04.03.", ["Sprey İşlem Günlük Üretim Raporu", "Spray Process Daily Production Report", "تقرير الإنتاج اليومي لمعالجة الرش"]],
  ["RPR", "formlar/4. Yıkama Bölümü (ERTELENDİ)/EMS.WS.RPR.04.04. Yıkama Bölümü Genel Günlük Üretim Raporu.xlsx", "EMS.WS.RPR.04.04.", ["Yıkama Bölümü Genel Günlük Üretim Raporu", "Washing Department General Daily Report", "التقرير اليومي العام لقسم الغسيل"]],
  ["RPR", "formlar/4. Yıkama Bölümü (ERTELENDİ)/EMS.WS.RPR.04.05 Boyama Laboratuvarı Daldırma Formu.xlsx", "EMS.WS.RPR.04.05", ["Boyama Laboratuvarı Daldırma Formu", "Dye Laboratory Dipping Form", "نموذج الغمر بمختبر الصباغة"]],
  ["PRO", "prosedurler/EMS.SO.PRO.23.04. SOP – Shade Band and Dye Lot Control.docx", "EMS.SO.PRO.23.04.", ["SOP – Shade Band ve Boya Partisi Kontrolü (denim kumaş kabul eklendi)", "SOP – Shade Band and Dye Lot Control (denim fabric receiving added)", "إجراء التشغيل القياسي – شريط درجات اللون ودفعات الصباغة (أضيف استلام قماش الدنيم)"]],
  ["PRO", "prosedurler/EMS.SO.PRO.23.18. SOP – Wash Recipe Management and Golden Sample Approval.docx", "EMS.SO.PRO.23.18.", ["SOP – Yıkama Reçete Yönetimi ve Altın Numune Onayı", "SOP – Wash Recipe Management and Golden Sample Approval", "إجراء التشغيل القياسي – إدارة وصفات الغسيل واعتماد العينة الذهبية"]],
  ["PRO", "prosedurler/EMS.SO.PRO.23.19. SOP – Laser Machine Safety and Operation.docx", "EMS.SO.PRO.23.19.", ["SOP – Lazer Makinesi Güvenliği ve İşletimi", "SOP – Laser Machine Safety and Operation", "إجراء التشغيل القياسي – سلامة ماكينة الليزر وتشغيلها"]],
  ["PRO", "prosedurler/EMS.SO.PRO.23.20. SOP – PP Spray and Bleaching Safety (PPE, Ventilation).docx", "EMS.SO.PRO.23.20.", ["SOP – PP Sprey ve Ağartma Güvenliği (KKD, Havalandırma)", "SOP – PP Spray and Bleaching Safety (PPE, Ventilation)", "إجراء التشغيل القياسي – سلامة رش البرمنجنات والتبييض"]],
  ["TL", "prosedurler/EMS.ÜR.TL.05.16. Hand Scraping and Whiskers Application Instruction.docx", "EMS.ÜR.TL.05.16.", ["El Sıyırma ve Whiskers Uygulama Talimatı", "Hand Scraping and Whiskers Application Instruction", "تعليمات الكشط اليدوي وتطبيق الشوارب"]],
  ["TL", "prosedurler/EMS.ÇV.TL.19.07. Wash Wastewater and Chemical Management Instruction.docx", "EMS.ÇV.TL.19.07.", ["Yıkama Atık Su ve Kimyasal Yönetimi Talimatı", "Wash Wastewater and Chemical Management Instruction", "تعليمات إدارة مياه الغسيل والكيماويات"]],
  ["FRM", "formlar/4. Yıkama Bölümü (ERTELENDİ)/NSCS.QA.FRM.04.09. Yıkama Reçete Kartı ve Kazan Kayıt Formu.xlsx", "NSCS.QA.FRM.04.09.", ["Yıkama Reçete Kartı ve Kazan Kayıt Formu", "Wash Recipe Card and Machine Log", "بطاقة وصفة الغسيل وسجل الماكينة"]],
  ["FRM", "formlar/4. Dikimhane Bölümü/NSCS.QA.FRM.03.17. Denim Operasyon Analizi ve Time Study Formu.xlsx", "NSCS.QA.FRM.03.17.", ["Denim Operasyon Analizi ve Time Study Formu", "Denim Operation Analysis and Time Study Form", "نموذج تحليل عمليات الدنيم ودراسة الوقت"]],
];

// 5 cepli pantolon operasyonları: [grup, ad, makine, SAM dk]  (sektör referans değerleri)
const DN_OPS_G = [
  ["small", ["Küçük parça hazırlık", "Small parts preparation", "تحضير القطع الصغيرة"], "#1e3a8a", "8–10", [["Düz makine", "Çift iğne", "Otomatik cep kıvırma", "Köprü makinesi"], ["Lockstitch", "Double needle", "Automatic pocket hemmer", "Belt loop machine"], ["غرزة مستقيمة", "إبرتان", "ثني الجيب الأوتوماتيكي", "ماكينة العراوي"]], ["Ana beden parçaları birleşmeden önce yan bileşenlerin dikildiği bölüm.", "Where the side components are sewn before the main body parts are joined.", "القسم الذي تُخاط فيه المكوّنات الجانبية قبل تجميع أجزاء الجسم الرئيسية."]],
  ["front", ["Ön beden hazırlık", "Front assembly", "تجميع الجزء الأمامي"], "#0f766e", "10–12", [["Overlok", "Düz makine", "Çift iğne", "Punteriz"], ["Overlock", "Lockstitch", "Double needle", "Bartack"], ["أوفرلوك", "غرزة مستقيمة", "إبرتان", "بارتاك"]], ["Pantolonun ön iki parçasının (sağ ve sol) birleşime hazır hale getirildiği aşama.", "The stage where the two front pieces (right and left) are made ready to be joined.", "المرحلة التي يُجهَّز فيها الجزآن الأماميان (الأيمن والأيسر) للتجميع."]],
  ["back", ["Arka beden hazırlık", "Back assembly", "تجميع الجزء الخلفي"], "#b45309", "5–6", [["Kollu makine (feed-off-the-arm)", "Otomatik cep takma", "Punteriz"], ["Feed-off-the-arm machine", "Automatic pocket setter", "Bartack"], ["ماكينة الذراع (feed-off-the-arm)", "ماكينة تركيب الجيب الأوتوماتيكية", "بارتاك"]], ["Arka beden, roba ve arka ceplerin birleştirildiği bölüm.", "Where the back body, yoke and back pockets are joined.", "القسم الذي يُجمع فيه الجسم الخلفي واليوك والجيوب الخلفية."]],
  ["asm", ["Montaj ve bitim", "Assembly and finishing", "التجميع والتشطيب"], "#7c3aed", "12–15", [["5 iplik overlok", "Kemer makinesi", "Punteriz", "Gözlü ilik", "Zincir dikiş"], ["5-thread overlock", "Waistband machine", "Bartack", "Eyelet buttonhole", "Chainstitch"], ["أوفرلوك 5 خيوط", "ماكينة الحزام", "بارتاك", "عروة بعين", "غرزة سلسلة"]], ["Ön ve arka bedenlerin birleşip pantolon formunu aldığı son aşama.", "The final stage where front and back bodies are joined and the trousers take shape.", "المرحلة الأخيرة التي يُجمع فيها الجزآن الأمامي والخلفي ويأخذ البنطلون شكله."]]
];
const _M = {
  lock: ["Düz makine", "Lockstitch", "غرزة مستقيمة"], dbl: ["Çift iğne", "Double needle", "إبرتان"], arm: ["Kollu makine", "Feed-off-the-arm", "ماكينة الذراع"],
  ovl: ["Overlok", "Overlock", "أوفرلوك"], ovl5: ["5 iplik overlok", "5-thread overlock", "أوفرلوك 5 خيوط"], bar: ["Punteriz", "Bartack", "بارتاك"], chain: ["Zincir dikiş", "Chainstitch", "غرزة سلسلة"],
  zip: ["Fermuar ayağı", "Zip foot", "قدم السحّاب"], pat: ["Desenli makine", "Pattern machine", "ماكينة نمطية"], press: ["Pres / kalıp", "Press / template", "مكبس / قالب"],
  loop: ["Köprü makinesi", "Belt loop machine", "ماكينة العراوي"], apk: ["Otomatik cep takma", "Automatic pocket setter", "تركيب الجيب الأوتوماتيكي"], wb: ["Kemer makinesi", "Waistband machine", "ماكينة الحزام"],
  bh: ["Gözlü ilik", "Eyelet buttonhole", "عروة بعين"], hand: ["El", "Hand", "يدوي"], mech: ["Pres (mekanik)", "Press (mechanical)", "مكبس (ميكانيكي)"]
};
// [grup, ad, makine, SAM (dk, sektör referansı), açıklama]
const DN_OPS = [
  ["small", ["Çakmak cebi hazırlığı", "Watch (coin) pocket preparation", "تحضير جيب العملات"], _M.dbl, 0.40, ["Ağız kıvırma (çift iğne veya kollu makine) ve kenar kırma/ütü.", "Mouth hemming (double needle or arm machine) and edge folding/pressing.", "ثني الفم (إبرتان أو ماكينة الذراع) وطي الحواف/الكي."]],
  ["small", ["Arka cep hazırlığı", "Back pocket preparation", "تحضير الجيب الخلفي"], _M.dbl, 0.45, ["Cep ağzı kıvırma (otomatik cep ağzı makinesi veya çift iğne).", "Pocket mouth hemming (automatic pocket hemmer or double needle).", "ثني فم الجيب (ماكينة أوتوماتيكية أو إبرتان)."]],
  ["small", ["Arka cep nakışı (süsleme dikişi)", "Back pocket decorative stitch", "غرزة زخرفية للجيب الخلفي"], _M.pat, 0.55, ["Marka logosu veya klasik martı/dalga dikişi.", "Brand logo or the classic arcuate/wave stitch.", "شعار العلامة أو غرزة النورس/الموجة الكلاسيكية."]],
  ["small", ["Arka cep ütüsü", "Back pocket creasing", "كي الجيب الخلفي"], _M.press, 0.40, ["Cep kenarlarının kalıpla kırılması.", "Pocket edges are folded with a template.", "طي حواف الجيب بالقالب."]],
  ["small", ["Köprü (belt loop) hazırlığı", "Belt loop preparation", "تحضير عراوي الحزام"], _M.loop, 0.60, ["Köprü şeridinin çekilmesi ve boylarına göre kesilmesi (genellikle 5 veya 7 adet).", "Loop tape is made and cut to length (usually 5 or 7 pieces).", "سحب شريط العراوي وقصه بالطول (عادةً 5 أو 7 قطع)."]],
  ["small", ["Patlet (fly) hazırlığı", "Fly preparation", "تحضير الفلاي"], _M.ovl, 0.90, ["Sol patlet (J-stitch alt parçası) overlok ve fermuar dikimi; sağ patlet (karşılığı) overlok ve katlama dikişi.", "Left fly (J-stitch underlay) overlock and zip sewing; right fly (facing) overlock and folding stitch.", "أوفرلوك الفلاي الأيسر وخياطة السحّاب؛ وأوفرلوك الفلاي الأيمن وغرزة الطي."]],
  ["small", ["Cep torbası hazırlığı", "Pocket bag preparation", "تحضير كيس الجيب"], _M.ovl, 0.75, ["Ön cep torbalarının overlok veya Fransız dikişi (tulum dikiş) ile kapatılması.", "Front pocket bags are closed with overlock or a French seam.", "إغلاق أكياس الجيوب الأمامية بالأوفرلوك أو الدرز الفرنسي."]],

  ["front", ["Çakmak cebi takma", "Watch pocket attach", "تركيب جيب العملات"], _M.lock, 0.50, ["Sağ ön cep karşılığına (facing) çakmak cebinin monte edilmesi.", "The watch pocket is mounted on the right front pocket facing.", "تركيب جيب العملات على بطانة الجيب الأمامي الأيمن."]],
  ["front", ["Cep karşılığı (facing) montajı", "Pocket facing assembly", "تركيب بطانة الجيب"], _M.lock, 0.55, ["Ön cep torbasının üzerine cep karşılığının dikilmesi.", "The facing is sewn onto the front pocket bag.", "خياطة البطانة على كيس الجيب الأمامي."]],
  ["front", ["Ön cep ağzı dikişi", "Front pocket mouth seam", "خياطة فم الجيب الأمامي"], _M.lock, 0.90, ["Ön bedenin cep ağzına cep torbasının dikilmesi ve çevrilmesi.", "The pocket bag is sewn to the front pocket mouth and turned.", "خياطة كيس الجيب بفم الجيب الأمامي وقلبه."]],
  ["front", ["Ön cep ağzı gazi (üst) dikişi", "Front pocket topstitch", "الغرزة العلوية للجيب الأمامي"], _M.dbl, 0.80, ["Cep ağzına çift iğne veya tek iğne ile üst dikiş (topstitch) atılması.", "Topstitch on the pocket mouth with double or single needle.", "غرزة علوية على فم الجيب بإبرتين أو إبرة واحدة."]],
  ["front", ["Cep torbası sabitleme (punteriz)", "Pocket bag tacking", "تثبيت كيس الجيب"], _M.bar, 0.45, ["Cep torbasının yan ve bel kısmından ön bedene sabitlenmesi.", "The pocket bag is tacked to the front at the side and waist.", "تثبيت كيس الجيب بالجسم الأمامي من الجانب والخصر."]],
  ["front", ["Ön ağ overloğu", "Front rise overlock", "أوفرلوك الوسط الأمامي"], _M.ovl, 0.50, ["Sağ ve sol ön ağ kenarlarının overloğu.", "Overlock of the right and left front rise edges.", "أوفرلوك حواف الوسط الأمامي الأيمن والأيسر."]],
  ["front", ["Fermuar ve sol patlet montajı", "Zip and left fly attach", "تركيب السحّاب والفلاي الأيسر"], _M.zip, 0.90, ["Fermuarın ve sol patletin ön bedene takılması.", "The zip and left fly are attached to the front body.", "تركيب السحّاب والفلاي الأيسر بالجسم الأمامي."]],
  ["front", ["Ön ağ birleştirme", "Front rise joining", "ربط الوسط الأمامي"], _M.chain, 0.50, ["Sağ ve sol ön bedenin ağ kısmından birleştirilmesi.", "The right and left front bodies are joined at the rise.", "ربط الجسمين الأمامي الأيمن والأيسر عند الوسط."]],
  ["front", ["Sağ patlet (karşılık) dikimi", "Right fly (facing) sewing", "خياطة الفلاي الأيمن"], _M.lock, 0.60, ["Sağ patletin ön ağa sabitlenmesi.", "The right fly is fixed to the front rise.", "تثبيت الفلاي الأيمن بالوسط الأمامي."]],
  ["front", ["Patlet gazi dikişi (J-stitch)", "Fly topstitch (J-stitch)", "الغرزة العلوية للفلاي (J)"], _M.dbl, 1.00, ["Ön patletin karakteristik \"J\" şeklindeki üst dikişinin atılması.", "The characteristic \"J\"-shaped topstitch of the front fly.", "غرزة الفلاي العلوية المميزة على شكل \"J\"."]],
  ["front", ["Patlet altı punterizi", "Fly bartack", "بارتاك أسفل الفلاي"], _M.bar, 0.25, ["Fermuar bitiş noktasına sağlamlaştırma (punteriz) dikişi atılması.", "A reinforcing bartack at the end of the zip.", "غرزة تقوية (بارتاك) عند نهاية السحّاب."]],

  ["back", ["Roba (yoke) birleştirme", "Yoke joining", "ربط اليوك"], _M.arm, 0.80, ["Arka beden ile arka robanın birleştirilmesi (genellikle kollu makine, çift iğne zincir dikiş).", "Back body and yoke are joined (usually arm machine, double-needle chainstitch).", "ربط الجسم الخلفي باليوك (عادةً ماكينة الذراع بغرزة سلسلة بإبرتين)."]],
  ["back", ["Arka ağ birleştirme", "Back rise joining", "ربط الوسط الخلفي"], _M.arm, 0.85, ["Sağ ve sol arka bedenin arka ağdan birleştirilmesi (kollu makine, çift iğne yatırma dikişi).", "Right and left back bodies are joined at the back rise (arm machine, double-needle felling stitch).", "ربط الجسمين الخلفيين عند الوسط الخلفي (ماكينة الذراع بدرز مطوي بإبرتين)."]],
  ["back", ["Arka cep yerleştirme ve dikimi", "Back pocket setting and sewing", "تركيب وخياطة الجيوب الخلفية"], _M.apk, 1.10, ["Hazırlanan arka ceplerin şablonla işaretlenen yerlere dikilmesi (otomatik cep takma veya tek iğne).", "Prepared back pockets are sewn at template-marked places (automatic setter or single needle).", "خياطة الجيوب الخلفية المحضّرة في الأماكن المعلّمة بالقالب."]],
  ["back", ["Arka cep üst köşe punterizleri", "Back pocket corner bartacks", "بارتاك زوايا الجيب الخلفي"], _M.bar, 0.35, ["Cebin sökülmemesi için iki üst köşeye punteriz atılması (bazı modellerde gizli perçin).", "Bartacks at both top corners so the pocket does not tear off (hidden rivets on some models).", "بارتاك في الزاويتين العلويتين لمنع انفصال الجيب (برشام مخفي في بعض الموديلات)."]],

  ["asm", ["İç bacak (inseam) birleştirme", "Inseam joining", "ربط الداخل (inseam)"], _M.ovl5, 1.10, ["Ön ve arka bedenin iç bacak dikişlerinin birleştirilmesi (5 iplik overlok veya kollu makine).", "Inseams of front and back bodies are joined (5-thread overlock or arm machine).", "ربط درزي الداخل للجسمين الأمامي والخلفي (أوفرلوك 5 خيوط أو ماكينة الذراع)."]],
  ["asm", ["İç bacak üst dikişi (varsa)", "Inseam topstitch (if any)", "الغرزة العلوية للداخل (إن وُجدت)"], _M.dbl, 0.80, ["Model özelliğine göre iç bacak gazi dikişi.", "Inseam topstitch depending on the style.", "غرزة علوية للداخل حسب الموديل."]],
  ["asm", ["Yan dikiş (outseam) birleştirme", "Outseam joining", "ربط الجانب (outseam)"], _M.ovl5, 1.40, ["Ön ve arka bedenin yan dikişlerden birleştirilmesi (5 iplik overlok; açık dikiş için 3 iplik).", "Front and back bodies are joined at the side seams (5-thread overlock; 3-thread for open seam).", "ربط الجسمين من الدرزين الجانبيين (أوفرلوك 5 خيوط؛ 3 خيوط للدرز المفتوح)."]],
  ["asm", ["Yan dikiş üst gazisi", "Side seam topstitch", "الغرزة العلوية للجانب"], _M.dbl, 0.90, ["Belden aşağı cep hizasına kadar (yaklaşık 15–20 cm) sağlamlaştırma gazi dikişi.", "Reinforcing topstitch from the waist down to the pocket level (about 15–20 cm).", "غرزة علوية تقوية من الخصر حتى مستوى الجيب (حوالي 15–20 سم)."]],
  ["asm", ["Kemer takma", "Waistband attachment", "تركيب حزام الخصر"], _M.wb, 1.50, ["Kemer aparatlı zincir dikiş makinesiyle kemerin bele takılması.", "The waistband is attached with a chainstitch machine with waistband attachment.", "تركيب حزام الخصر بماكينة غرزة سلسلة مزودة بملحق الحزام."]],
  ["asm", ["Kemer uçlarını kapama", "Waistband end finishing", "إغلاق طرفي الحزام"], _M.lock, 0.55, ["Kemerin sağ ve sol uçlarının katlanıp dikilmesi.", "The right and left waistband ends are folded and sewn.", "طي وخياطة طرفي الحزام الأيمن والأيسر."]],
  ["asm", ["Köprü takma", "Belt loop attachment", "تثبيت عراوي الحزام"], _M.bar, 0.90, ["Hazırlanan 5 veya 7 adet köprünün kemere alt ve üstten punteriz makinesiyle çakılması.", "The prepared 5 or 7 loops are bartacked to the waistband at bottom and top.", "تثبيت 5 أو 7 عراوي محضّرة بالحزام من الأسفل والأعلى بالبارتاك."]],
  ["asm", ["Paça kıvırma", "Hemming", "ثني الأسفل"], _M.chain, 1.00, ["Paçaların katlanarak dikilmesi (klasik denimde zincir dikiş tercih edilir).", "Leg openings are folded and sewn (chainstitch is preferred for classic denim).", "ثني وخياطة الأسفل (تُفضَّل غرزة السلسلة في الدنيم الكلاسيكي)."]],
  ["asm", ["İlik açma", "Buttonhole", "فتح العروة"], _M.bh, 0.30, ["Kemer ucuna gözlü ilik makinesiyle düğme iliği açılması.", "A buttonhole is made at the waistband end with an eyelet buttonhole machine.", "فتح عروة الزر في طرف الحزام بماكينة العروة."]],
  ["asm", ["Etiket dikimi", "Labeling", "خياطة البطاقات"], _M.lock, 0.65, ["Ana beden etiketi, yıkama talimatı ve varsa arka kemer deri/jakron etiketinin dikilmesi.", "Main label, care label and, if any, the back waist leather/jacron patch are sewn.", "خياطة بطاقة المقاس وبطاقة الغسيل وبطاقة الجلد/الجاكرون إن وُجدت."]],
  ["asm", ["Perçin ve düğme çakma", "Rivet and button setting", "تركيب البرشام والزر"], _M.mech, 0.85, ["Ön cep köşelerine ve çakmak cebine metal perçinlerin (genellikle 6 adet) ve kemere metal düğmenin çakılması.", "Metal rivets (usually 6) on front pocket corners and watch pocket, and a metal button on the waistband.", "تركيب برشام معدني (عادةً 6) على زوايا الجيوب الأمامية وجيب العملات، وزر معدني بالحزام."]],
  ["asm", ["İplik temizleme ve kontrol", "Thread trimming and check", "قص الخيوط والفحص"], _M.hand, 1.10, ["Dikim sonrası fazla ipliklerin kesilmesi ve yıkama öncesi ara kontrol.", "Excess threads are trimmed after sewing; intermediate check before washing.", "قص الخيوط الزائدة بعد الخياطة وفحص وسيط قبل الغسيل."]]
];

// ───────── GÖRÜNÜM ─────────
const _dn = { tab: "intro", wash: "all", shift: 480, eff: 60, ops: 40, target: 500 };
const _dnT = a => t3(a[0], a[1], a[2]);
const _dnLoad = () => { try { const v = JSON.parse(localStorage.getItem("ems_denim_sam") || "null"); return Array.isArray(v) && v.length === DN_OPS.length ? v : null; } catch (e) { return null; } };
let _dnSam = _dnLoad() || DN_OPS.map(o => o[3]);
const _dnSamSave = () => { try { localStorage.setItem("ems_denim_sam", JSON.stringify(_dnSam)); } catch (e) {} };
const _dnNum = (v, d) => { v = Number(v); return isFinite(v) && v > 0 ? v : d; };
const _dnCode = c => String(c).replace(/^(EMS|NSCS)\./, "NQP.");

// ── SVG görseller ──
function _dnSvgJean() {
  const L = (x1, y1, x2, y2, tx, ty, txt, anchor) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#FF8000" stroke-width="1.4"/><circle cx="${x1}" cy="${y1}" r="3" fill="#FF8000"/><text x="${tx}" y="${ty}" text-anchor="${anchor}" font-size="14" font-weight="700" fill="#0f172a">${txt}</text>`;
  return `<svg viewBox="0 0 600 440" style="direction:ltr" role="img" aria-label="${t3("5 cepli pantolon anatomisi", "5-pocket jeans anatomy", "تشريح بنطلون الجينز بخمسة جيوب")}">
  <defs><linearGradient id="dnG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#27428a"/><stop offset="1" stop-color="#14264f"/></linearGradient></defs>
  <path d="M170 40 H350 L368 420 H270 L260 190 L250 190 L240 420 H142 Z" fill="url(#dnG)" stroke="#0b1736" stroke-width="2"/>
  <rect x="170" y="40" width="180" height="22" fill="#1d3470" stroke="#0b1736" stroke-width="1.5"/>
  ${[185, 232, 260, 288, 335].map(x => `<rect x="${x - 3}" y="38" width="6" height="28" rx="2" fill="#2e4a96" stroke="#0b1736" stroke-width=".8"/>`).join("")}
  <circle cx="260" cy="51" r="5" fill="#d9a441" stroke="#7a5a12"/>
  <path d="M260 62 V190 M260 62 Q272 130 256 168" stroke="#e7c36a" stroke-width="1.5" fill="none" stroke-dasharray="4 3"/>
  <path d="M172 64 Q215 70 224 130" stroke="#e7c36a" stroke-width="1.5" fill="none" stroke-dasharray="4 3"/>
  <path d="M348 64 Q305 70 296 130" stroke="#e7c36a" stroke-width="1.5" fill="none" stroke-dasharray="4 3"/>
  <rect x="283" y="68" width="22" height="18" rx="2" fill="none" stroke="#e7c36a" stroke-width="1.3" stroke-dasharray="3 2"/>
  <path d="M150 200 L152 410 M368 200 L366 410" stroke="#e7c36a" stroke-width="1.5" stroke-dasharray="4 3" fill="none"/>
  <path d="M242 410 H142 M370 410 H270" stroke="#e7c36a" stroke-width="1.5" stroke-dasharray="4 3"/>
  ${L(190, 51, 60, 30, 60, 26, t3("Kemer ilmeği", "Belt loop", "عروة الحزام"), "start")}
  ${L(172, 52, 60, 56, 60, 54, t3("Bel bandı", "Waistband", "حزام الخصر"), "start")}
  ${L(204, 100, 60, 112, 60, 110, t3("Ön cep", "Front pocket", "الجيب الأمامي"), "start")}
  ${L(294, 77, 460, 70, 460, 68, t3("Coin pocket", "Coin pocket", "جيب العملات"), "start")}
  ${L(258, 150, 60, 170, 60, 168, t3("Fly ve fermuar", "Fly and zip", "الفلاي والسحّاب"), "start")}
  ${L(152, 300, 60, 300, 60, 298, t3("Yan dikiş", "Outseam", "خياطة الجانب"), "start")}
  ${L(364, 300, 470, 300, 470, 298, t3("İç bacak", "Inseam", "خياطة الداخل"), "start")}
  ${L(190, 410, 60, 428, 60, 430, t3("Paça", "Hem", "الأسفل"), "start")}
  ${L(300, 120, 430, 130, 430, 128, t3("Perçin", "Rivet", "برشام"), "start")}
  </svg>`;
}
function _dnSvgWeave() {
  let c = "";
  for (let r = 0; r < 8; r++) for (let k = 0; k < 8; k++) {
    const weftOver = ((k + r) % 4) === 0;
    c += `<rect x="${20 + k * 30}" y="${20 + r * 30}" width="28" height="28" rx="3" fill="${weftOver ? "#f1e8d3" : "#1e3a8a"}" stroke="#0b1736" stroke-width=".8"/>`;
  }
  return `<svg viewBox="0 0 280 300" role="img" aria-label="3/1 Z twill">${c}
  <text x="140" y="276" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">${t3("Mavi: çözgü (indigo) üstte · Açık: ham atkı", "Blue: warp (indigo) on top · Light: raw weft", "أزرق: سداة (إنديجو) فوق · فاتح: لحمة خام")}</text></svg>`;
}
function _dnSvgRing() {
  const ring = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#1e3a8a" stroke="#0b1736" stroke-width="1.2"/><circle cx="${cx}" cy="${cy}" r="${r * .55}" fill="#f1e8d3"/>`;
  return `<svg viewBox="0 0 280 200" role="img" aria-label="ring dyeing">${ring(70, 70, 42)}${ring(150, 70, 42)}${ring(230, 70, 42)}
  <line x1="70" y1="70" x2="70" y2="150" stroke="#FF8000"/><text x="70" y="168" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">${t3("Indigo halkası", "Indigo ring", "حلقة الإنديجو")}</text>
  <text x="70" y="184" text-anchor="middle" font-size="10.5" fill="#475569">${t3("(dış yüzey)", "(outer surface)", "(السطح الخارجي)")}</text>
  <line x1="230" y1="70" x2="230" y2="150" stroke="#FF8000"/><text x="230" y="168" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">${t3("Beyaz öz", "White core", "اللب الأبيض")}</text>
  <text x="230" y="184" text-anchor="middle" font-size="10.5" fill="#475569">${t3("(solunca görünür)", "(shows when it fades)", "(يظهر عند البهتان)")}</text></svg>`;
}
function _dnSvgDye() {
  let s = "";
  const cols = ["#6e8fc9", "#4d6fb0", "#34559a", "#244283", "#1b3470", "#12265a"];
  cols.forEach((c, i) => { const x = 14 + i * 44; s += `<rect x="${x}" y="40" width="34" height="70" rx="5" fill="${c}"/><text x="${x + 17}" y="128" text-anchor="middle" font-size="10.5" fill="#475569">${i + 1}</text>`; if (i < 5) s += `<text x="${x + 39}" y="78" text-anchor="middle" font-size="12" fill="#b45309">→</text>`; });
  s += `<text x="140" y="22" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">${t3("Daldır · havada yükseltgen · tekrarla", "Dip · oxidise in air · repeat", "اغمر · تأكسد في الهواء · كرر")}</text>
  <text x="140" y="152" text-anchor="middle" font-size="11.5" fill="#475569">${t3("Her turda renk katmanı koyulaşır", "Colour deepens with every pass", "يزداد اللون عمقًا في كل مرة")}</text>`;
  return `<svg viewBox="0 0 280 170" role="img" aria-label="rope dyeing cycle">${s}</svg>`;
}
function _dnSvgFade() {
  const sw = [["#0b1e45", ["Raw", "Raw", "خام"]], ["#14306b", ["Rinse", "Rinse", "رنس"]], ["#2c4f93", ["Hafif", "Light", "خفيف"]], ["#4f77b4", ["Orta", "Medium", "متوسط"]], ["#7fa2cf", ["Açık", "Heavy", "فاتح"]], ["#b4c9e2", ["Ağartma", "Bleached", "مبيّض"]]];
  return `<svg viewBox="0 0 280 150" role="img" aria-label="fade scale">${sw.map((x, i) => `<rect x="${12 + i * 43}" y="30" width="38" height="70" rx="5" fill="${x[0]}" stroke="#0b1736" stroke-width=".8"/><text x="${31 + i * 43}" y="116" text-anchor="middle" font-size="10" fill="#334155">${_dnT(x[1])}</text>`).join("")}
  <text x="140" y="18" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">${t3("Solma ölçeği", "Fade scale", "مقياس البهتان")}</text>
  <text x="140" y="140" text-anchor="middle" font-size="11" fill="#475569">${t3("Koyudan açığa: işlem şiddeti artar", "Dark to light: process intensity rises", "من الداكن للفاتح: تزداد شدة المعالجة")}</text></svg>`;
}
function _dnSvgLaser() {
  return `<svg viewBox="0 0 280 200" role="img" aria-label="laser">
  <rect x="104" y="14" width="72" height="30" rx="6" fill="#0f172a"/><circle cx="140" cy="44" r="5" fill="#ef4444"/>
  <path d="M140 49 L70 130 M140 49 L210 130 M140 49 L140 130" stroke="#ef4444" stroke-width="1.4" stroke-dasharray="3 2" opacity=".85"/>
  <rect x="50" y="130" width="180" height="40" rx="5" fill="#1e3a8a" stroke="#0b1736"/>
  <path d="M70 150 q15 -10 30 0 t30 0 t30 0 t30 0 t30 0" stroke="#9db7d4" stroke-width="3" fill="none"/>
  <text x="140" y="190" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">${t3("Dijital desen → lazer → hafif yıkama", "Digital pattern → laser → light wash", "نقش رقمي ← ليزر ← غسلة خفيفة")}</text></svg>`;
}

// ── yardımcılar ──
const _dnDots = n => `<span class="dn-dots">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? "on" : ""}"></i>`).join("")}</span>`;
const _dnCard = (h, inner, cls) => `<div class="dn-card ${cls || ""}">${h ? `<h3>${h}</h3>` : ""}${inner}</div>`;
const _dnSec = (title, sub) => `<div class="dn-sech"><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ""}</div>`;

// ── sekmeler ──
function _dnIntro() {
  let h = `<section class="dn-hero"><div class="dn-photo"><img src="denim/kot.jpg" width="150" height="287" alt="${t3("Denim pantolon", "Denim jeans", "بنطلون جينز")}"></div>
  <div class="dn-herotx"><div class="dn-kick">${t3("DENİM VE YIKAMA BİLGİ MERKEZİ", "DENIM AND WASHING KNOWLEDGE CENTRE", "مركز معرفة الدنيم والغسيل")}</div>
  <h1>${t3("Denim: kumaştan yıkamaya her adım", "Denim: every step from fabric to washing", "الدنيم: كل خطوة من القماش إلى الغسيل")}</h1>
  <p>${t3("Bu bölüm diğer bölümlerden bağımsız bir kütüphanedir: denim tanıtımı, üretim şeması, teknik bilgiler, yıkama prosesleri, operasyonlar ve time study, belgeler ve görseller.", "This section is a standalone library, independent of the other sections: denim introduction, production flow, technical data, washing processes, operations and time study, documents and visuals.", "هذا القسم مكتبة مستقلة عن بقية الأقسام: نبذة عن الدنيم ومخطط الإنتاج والمعلومات الفنية وعمليات الغسيل والعمليات ودراسة الوقت والمستندات والصور.")}</p>
  <div class="dn-facts">${DN_FACTS.map(f => `<div class="dn-fact"><b>${f[0]}</b><span>${_dnT(f[1])}</span></div>`).join("")}</div></div></section>`;
  h += `<div class="dn-grid g3">${DN_INTRO.map(c => _dnCard(_dnT(c[0]), `<p>${_dnT(c[1])}</p>`)).join("")}</div>`;
  h += _dnSec(t3("Denim modelleri", "Denim models", "موديلات الدنيم"), t3("Bir modele dokunun: parçaları, operasyonları, kaç kişiyle dikildiği, time study, hat dengeleme ve günlük adetler açılır.", "Tap a model: its pieces, operations, crew size, time study, line balancing and daily output open.", "اضغط على موديل: تُفتح قطعه وعملياته وعدد العمال ودراسة الوقت وتوازن الخط والإنتاج اليومي.")) + _dnModelGrid();
  h += _dnSec(t3("Denim türleri", "Denim types", "أنواع الدنيم")) + `<div class="dn-grid g3">${DN_TYPES.map(c => _dnCard(c[0], `<p>${_dnT(c[1])}</p>`, "sm")).join("")}</div>`;
  return h;
}
function _dnSchema() {
  let h = _dnSec(t3("Denim üretim şeması", "Denim production flow", "مخطط إنتاج الدنيم"), t3("Pamuktan sevkiyata üç ana şerit: kumaş üretimi, konfeksiyon, yıkama ve bitim.", "Three main lanes from cotton to shipping: fabric production, garment making, washing and finishing.", "ثلاثة مسارات رئيسية من القطن إلى الشحن: إنتاج القماش وتصنيع الملابس والغسيل والتشطيب."));
  DN_LANES.forEach((ln, li) => {
    h += `<div class="dn-lane" style="--c:${ln[1]}"><div class="dn-lane-h">${_dnT(ln[0])}</div><div class="dn-flow">${ln[2].map((s, i) => `<div class="dn-node"><span class="dn-ic">${s[0]}</span><b>${_dnT(s[1])}</b></div>${i < ln[2].length - 1 ? '<span class="dn-arr">›</span>' : ""}`).join("")}</div></div>`;
    if (li < 2) h += `<div class="dn-down">▼</div>`;
  });
  h += `<div class="dn-note">🔎 ${t3("Her adımın ayrıntısı için Üretim Adımları sekmesine bakın.", "See the Production Steps tab for the detail of each step.", "راجع تبويب خطوات الإنتاج لتفاصيل كل خطوة.")}</div>`;
  return h;
}
function _dnSteps() {
  let h = _dnSec(t3("Üretim adımları", "Production steps", "خطوات الإنتاج"), t3("Her adım için ne yapıldığı ve kritik kontrol noktaları.", "What is done in each step and the critical checkpoints.", "ما يُنفَّذ في كل خطوة ونقاط التحكم الحرجة."));
  h += `<ol class="dn-steps">${DN_STEPS.map((s, i) => `<li><span class="dn-no">${i + 1}</span><div class="dn-stb"><h3>${_dnT(s[0])}</h3><p>${_dnT(s[1])}</p><div class="dn-chip">✔ ${t3("Kritik kontrol", "Critical check", "تحكم حرج")}: ${_dnT(s[2])}</div></div></li>`).join("")}</ol>`;
  return h;
}
function _dnTech() {
  const meas = [["Bel", "Waist", "الخصر"], ["Basen (kalça)", "Hip", "الورك"], ["Ön boy (rise)", "Front rise", "الارتفاع الأمامي"], ["Arka boy", "Back rise", "الارتفاع الخلفي"], ["Üst bacak (uyluk)", "Thigh", "الفخذ"], ["Diz genişliği", "Knee width", "عرض الركبة"], ["Paça genişliği", "Leg opening", "فتحة الأسفل"], ["İç bacak boyu", "Inseam length", "طول الداخل"]];
  let h = _dnSec(t3("Teknik bilgiler", "Technical data", "معلومات فنية"), t3("Aralıklar sektördeki tipik değerlerdir; geçerli sınır her zaman müşterinin teknik föyündedir.", "Ranges are typical industry values; the valid limit is always in the customer's tech pack.", "النطاقات قيم نموذجية في القطاع؛ والحد المعتمد دائمًا في ورقة العميل الفنية."));
  h += `<div class="dn-grid g2">`;
  h += _dnCard(t3("Ağırlık sınıfları", "Weight classes", "فئات الوزن"), `<div class="dn-tw"><table class="dn-tb"><thead><tr><th>oz/yd²</th><th>g/m²</th><th>${t3("Sınıf", "Class", "الفئة")}</th></tr></thead><tbody>${DN_OZ.map(o => `<tr><td><b>${o[0]}</b></td><td>${Math.round(o[0] * 33.906)}</td><td>${_dnT(o[1])}</td></tr>`).join("")}</tbody></table></div><p class="dn-small">1 oz/yd² ≈ 33,9 g/m²</p>`);
  h += _dnCard(t3("Ölçü noktaları", "Measurement points", "نقاط القياس"), `<ul class="dn-ul">${meas.map(m => `<li>${t3(m[0], m[1], m[2])}</li>`).join("")}</ul><p class="dn-small">${t3("Yıkama öncesi ve sonrası aynı noktalardan ölçülür.", "Measured at the same points before and after washing.", "تُقاس من النقاط نفسها قبل الغسيل وبعده.")}</p>`);
  h += `</div>`;
  h += _dnSec(t3("Dokuma yapıları", "Weave structures", "تراكيب النسيج")) + `<div class="dn-grid g3">${DN_WEAVES.map(w => _dnCard(w[0], `<p>${_dnT(w[1])}</p>`, "sm")).join("")}</div>`;
  h += `<div class="dn-grid g2">`;
  h += _dnCard(t3("Tipik değer aralıkları", "Typical value ranges", "نطاقات القيم النموذجية"), `<ul class="dn-ul">
    <li><b>${t3("Elastan", "Elastane", "الإيلاستين")}:</b> ${t3("%1–3 (streç denim)", "1–3% (stretch denim)", "1–3% (دنيم مرن)")}</li>
    <li><b>${t3("Sanforlu kumaş kalan çekme", "Residual shrinkage of sanforized fabric", "الانكماش المتبقي للقماش المسنفر")}:</b> ${t3("yaklaşık %3 ve altı", "about 3% or less", "نحو 3% أو أقل")}</li>
    <li><b>${t3("Ham (sanforsuz) kumaş çekme", "Raw (unsanforized) fabric shrinkage", "انكماش القماش الخام")}:</b> ${t3("%8–10'a kadar çıkabilir", "can reach 8–10%", "قد يصل إلى 8–10%")}</li>
    <li><b>${t3("Yaş sürtme haslığı", "Wet rubbing fastness", "ثبات الاحتكاك الرطب")}:</b> ${t3("indigo yapısı gereği düşüktür (tipik 1–2/3)", "low by nature of indigo (typically 1–2/3)", "منخفض بطبيعة الإنديجو (عادة 1–2/3)")}</li></ul>`);
  h += _dnCard(t3("Test standartları", "Test standards", "معايير الاختبار"), `<div class="dn-tw"><table class="dn-tb"><tbody>${DN_STD.map(s => `<tr><td><b>${s[0]}</b></td><td>${_dnT(s[1])}</td></tr>`).join("")}</tbody></table></div>`);
  h += `</div>`;
  return h;
}
function _dnProc() {
  let h = _dnSec(t3("Denim prosesleri", "Denim processes", "عمليات الدنيم"), t3("Kumaşın doğduğu yer: boyama, haşıllama, dokuma ve terbiye.", "Where the fabric is born: dyeing, sizing, weaving and finishing.", "حيث يولد القماش: الصباغة والتنشية والنسيج والتجهيز."));
  h += `<div class="dn-grid g2">${DN_PROC.map(p => `<div class="dn-card dn-pc"><div class="dn-pic">${p[0]}</div><div><h3>${_dnT(p[1])}</h3><p>${_dnT(p[2])}</p><div class="dn-chip warn">⚠ ${_dnT(p[3])}</div></div></div>`).join("")}</div>`;
  return h;
}
function _dnWash() {
  let h = _dnSec(t3("Yıkama prosesleri", "Washing processes", "عمليات الغسيل"), t3("Yıkama bölümü üç kol üzerinden çalışır: kuru, ıslak ve sprey işlem; lazer ve ekolojik teknikler bunları tamamlar.", "The washing department works through three arms: dry, wet and spray; laser and eco techniques complement them.", "يعمل قسم الغسيل عبر ثلاثة أذرع: جاف ورطب ورش؛ وتكمّلها تقنيات الليزر والبيئة."));
  h += `<div class="dn-grid g3">${DN_THREE.map(x => `<div class="dn-card dn-three"><div class="dn-ic2">${x[1]}</div><h3>${_dnT(x[2])}</h3><p>${_dnT(x[3])}</p><div class="dn-codes">${x[4].map(c => `<span>${c}</span>`).join("")}</div></div>`).join("")}</div>`;
  h += `<div class="dn-chips">${DN_WASH_GROUPS.map(g => `<button type="button" class="dn-fb ${_dn.wash === g[0] ? "on" : ""}" onclick="dnWash('${g[0]}')">${_dnT(g[1])}</button>`).join("")}</div>`;
  const rows = DN_WASH.filter(w => _dn.wash === "all" || w[2] === _dn.wash);
  const lab = [t3("Su", "Water", "الماء"), t3("Kimyasal", "Chemical", "كيماويات"), t3("Enerji", "Energy", "طاقة"), t3("İşçilik", "Labour", "عمالة")];
  h += `<div class="dn-grid g2">${rows.map(w => `<div class="dn-card dn-wc"><div class="dn-wh"><span class="dn-ic2">${w[1]}</span><div><h3>${_dnT(w[3])}</h3><span class="dn-tag t-${w[2]}">${_dnT(DN_WASH_GROUPS.find(g => g[0] === w[2])[1])}</span></div></div>
    <dl><dt>${t3("Amaç", "Purpose", "الهدف")}</dt><dd>${_dnT(w[4])}</dd><dt>${t3("Yöntem", "Method", "الطريقة")}</dt><dd>${_dnT(w[5])}</dd><dt>${t3("Dikkat", "Watch out", "انتبه")}</dt><dd>${_dnT(w[6])}</dd></dl>
    <div class="dn-meters">${w[7].map((n, i) => `<div><span>${lab[i]}</span>${_dnDots(n)}</div>`).join("")}</div></div>`).join("")}</div>`;
  h += `<div class="dn-note">ℹ️ ${t3("Su, kimyasal, enerji ve işçilik noktaları göreli kıyaslama içindir (1 düşük, 5 yüksek); gerçek değer makineye ve reçeteye göre değişir.", "The water, chemical, energy and labour dots are for relative comparison (1 low, 5 high); actual values depend on machine and recipe.", "نقاط الماء والكيماويات والطاقة والعمالة للمقارنة النسبية (1 منخفض، 5 مرتفع)؛ والقيم الفعلية تتغير حسب الماكينة والوصفة.")}</div>`;
  return h;
}
function _dnOpsCalc() {
  const tot = _dnSam.reduce((a, b) => a + b, 0);
  const grp = DN_OPS_G.map(g => [g, DN_OPS.reduce((a, o, i) => a + (o[0] === g[0] ? _dnSam[i] : 0), 0), DN_OPS.filter(o => o[0] === g[0]).length]);
  const out = Math.floor(_dn.shift * _dn.ops * (_dn.eff / 100) / tot);
  const need = Math.ceil(_dn.target * tot / (_dn.shift * (_dn.eff / 100)));
  return `<div class="dn-kpis"><div class="dn-kpi"><b>${DN_OPS.length}</b><span>${t3("Operasyon", "Operations", "عملية")}</span></div><div class="dn-kpi"><b>${tot.toFixed(2)}</b><span>${t3("Toplam SAM (dk)", "Total SAM (min)", "إجمالي SAM (دقيقة)")}</span></div><div class="dn-kpi"><b>${(60 / tot * 1).toFixed(1)}</b><span>${t3("Tam verimle adet/saat/operatör", "Pcs per hour per operator at 100%", "قطعة/ساعة/عامل عند 100%")}</span></div></div>
  <div class="dn-grid g2"><div class="dn-card"><h3>${t3("Grup dağılımı", "Group split", "توزيع المجموعات")}</h3>${grp.map(x => `<div class="dn-bar"><span>${_dnT(x[0][1])} · ${x[2]}</span><div><i style="width:${(x[1] / tot * 100).toFixed(1)}%;background:${x[0][2]}"></i></div><b>${x[1].toFixed(2)}</b></div>`).join("")}</div>
  <div class="dn-card"><h3>${t3("Hesap makinesi", "Calculator", "الحاسبة")}</h3>
  <div class="dn-form"><label>${t3("Vardiya (dk)", "Shift (min)", "الوردية (دقيقة)")}<input type="number" min="60" value="${_dn.shift}" oninput="dnCalc('shift',this.value)"></label><label>${t3("Verimlilik %", "Efficiency %", "الكفاءة %")}<input type="number" min="1" max="100" value="${_dn.eff}" oninput="dnCalc('eff',this.value)"></label><label>${t3("Operatör sayısı", "Operators", "عدد العمال")}<input type="number" min="1" value="${_dn.ops}" oninput="dnCalc('ops',this.value)"></label><label>${t3("Günlük hedef (adet)", "Daily target (pcs)", "الهدف اليومي (قطعة)")}<input type="number" min="1" value="${_dn.target}" oninput="dnCalc('target',this.value)"></label></div>
  <div class="dn-res"><div><b>${out}</b><span>${t3("adet/gün (operatör sayısıyla)", "pcs/day (with the operators)", "قطعة/يوم (بعدد العمال)")}</span></div><div><b>${need}</b><span>${t3("hedef için gereken operatör", "operators needed for target", "عدد العمال اللازم للهدف")}</span></div></div></div></div>`;
}
function _dnOps() {
  const tot0 = DN_OPS.length;
  let h = _dnSec(t3("Operasyonlar ve time study", "Operations and time study", "العمليات ودراسة الوقت"), t3("5 cepli klasik jean ortalama 35–45 ana dikim operasyonundan oluşur; makine parkuruna, yıkama tipine ve model detaylarına göre ufak farklar olur. Operasyonlar dört bölümde, üretim bandı mantığıyla sıralanmıştır.", "A classic 5-pocket jean consists of about 35–45 main sewing operations; small differences depend on the machine park, wash type and model details. Operations are listed in four sections, in production-line logic.", "يتكوّن الجينز الكلاسيكي بخمسة جيوب من حوالي 35–45 عملية خياطة رئيسية؛ وتختلف قليلًا حسب الماكينات ونوع الغسيل وتفاصيل الموديل. رُتّبت العمليات في أربعة أقسام بمنطق خط الإنتاج."));
  h += `<div class="dn-grid g2 dn-opsflow">${DN_OPS_G.map((g, gi) => { const n = DN_OPS.filter(o => o[0] === g[0]).length; const sm = DN_OPS.reduce((a, o, i) => a + (o[0] === g[0] ? _dnSam[i] : 0), 0); return `<div class="dn-card dn-fl" style="--c:${g[2]}"><div class="dn-fltop"><span class="dn-flno">${gi + 1}</span><h3>${_dnT(g[1])}</h3></div><p>${_dnT(g[5])}</p><div class="dn-flstat"><span><b>${g[3]}</b> ${t3("ortalama operasyon", "average operations", "متوسط العمليات")}</span><span><b>${n}</b> ${t3("bu listede", "in this list", "في هذه القائمة")}</span><span><b>${sm.toFixed(2)}</b> SAM</span></div><div class="dn-mchips">${g[4][_dnLi()].map(m => `<i>${m}</i>`).join("")}</div></div>`; }).join("")}</div>`;
  h += `<div class="dn-card" style="display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin-bottom:14px"><div><b>${t3("Örnek time study", "Sample time study", "مثال دراسة وقت")}</b><br><span class="dn-small">${t3("5 cep denim pantolon, gerçek bant planından 45 operasyon: ölçülen süre, standart süre, makine, gereken kişi.", "5-pocket denim jeans, 45 operations from a real line plan: measured time, standard time, machine, people needed.", "جينز 5 جيوب، 45 عملية من خطة خط حقيقية: الزمن المقاس والقياسي والماكينة والعدد المطلوب.")}</span></div><button type="button" class="dn-mtab on" onclick="dnTsGo()">${t3("Aç", "Open", "افتح")}</button></div>`;
  h += `<div id="dn-ops-sum">${_dnOpsCalc()}</div>`;
  h += `<div class="dn-tw"><table class="dn-tb dn-ops"><thead><tr><th>#</th><th>${t3("Operasyon", "Operation", "العملية")}</th><th>${t3("Makine", "Machine", "الماكينة")}</th><th>SAM (dk)</th></tr></thead><tbody>`;
  DN_OPS_G.forEach(g => {
    h += `<tr class="dn-grow" style="--c:${g[2]}"><td colspan="4">${_dnT(g[1])} · ${g[3]} ${t3("operasyon", "operations", "عملية")}</td></tr>`;
    DN_OPS.forEach((o, i) => { if (o[0] === g[0]) h += `<tr><td>${i + 1}</td><td><b>${_dnT(o[1])}</b><div class="dn-odesc">${_dnT(o[4])}</div></td><td>${_dnT(o[2])}</td><td><input class="dn-sam" type="number" step="0.05" min="0.05" value="${_dnSam[i]}" onchange="dnSam(${i},this.value)"></td></tr>`; });
  });
  h += `</tbody></table></div><div class="dn-actions"><button type="button" class="dn-btn" onclick="dnSamReset()">↺ ${t3("Referans değerlere dön", "Reset to reference values", "العودة للقيم المرجعية")}</button></div>`;
  h += _dnCard(t3("Bant dengeleme özeti", "Line balancing summary", "ملخص توازن الخط"), `<div class="dn-tw"><table class="dn-tb"><thead><tr><th>${t3("Bölüm", "Section", "القسم")}</th><th>${t3("Ortalama operasyon", "Average operations", "متوسط العمليات")}</th><th>${t3("Kullanılan temel makineler", "Main machines", "الماكينات الرئيسية")}</th></tr></thead><tbody>${DN_OPS_G.map(g => `<tr><td><b>${_dnT(g[1])}</b></td><td>${g[3]}</td><td>${g[4][_dnLi()].join(", ")}</td></tr>`).join("")}<tr><td><b>${t3("TOPLAM", "TOTAL", "الإجمالي")}</b></td><td><b>35–43</b></td><td></td></tr></tbody></table></div>`);
  h += `<div class="dn-note">💡 ${t3("Otomatik cep takma, otomatik kemer takma veya otomatik köprü çakma gibi tam otomasyon makineleri kullanıldığında insan eliyle yapılan operasyon sayısı 28–30 bandına kadar düşebilir; tamamen klasik/manuel makinelerle çalışıldığında 45 operasyona kadar çıkabilir.", "With fully automatic machines (automatic pocket setting, waistband attaching or belt-loop setting) the number of manual operations can drop to the 28–30 range; with fully classic/manual machines it can rise to 45.", "عند استخدام ماكينات أوتوماتيكية بالكامل (تركيب الجيب أو الحزام أو العراوي) قد ينخفض عدد العمليات اليدوية إلى 28–30؛ وعند العمل بماكينات تقليدية بالكامل قد يصل إلى 45.")}</div>`;
  h += `<div class="dn-note" style="margin-top:10px">⏱️ ${t3("SAM değerleri sektör referansıdır; kendi time study sonuçlarınızı yukarıdaki kutulara girebilirsiniz (bu cihazda saklanır). Operasyon listesinde " + tot0 + " ana operasyon vardır.", "SAM values are an industry reference; enter your own time-study results in the boxes above (kept on this device). The list has " + tot0 + " main operations.", "قيم SAM مرجعية؛ يمكنك إدخال نتائج دراسة الوقت الخاصة بك في الخانات أعلاه (تُحفظ على هذا الجهاز). تضم القائمة " + tot0 + " عملية رئيسية.")}</div>`;
  return h;
}
const _dnLi = () => t3(0, 1, 2);
function _dnDocs() {
  const grp = [["PRO", ["SOP ve prosedürler", "SOP and procedures", "الـ SOP والإجراءات"]], ["TL", ["Talimatlar", "Instructions", "التعليمات"]], ["FRM", ["Formlar", "Forms", "النماذج"]], ["RPR", ["Günlük raporlar", "Daily reports", "التقارير اليومية"]]];
  let h = _dnSec(t3("Prosedür, talimat, form ve SOP", "Procedures, instructions, forms and SOP", "الإجراءات والتعليمات والنماذج والـ SOP"), t3("Yıkama ve denimle ilgili mevcut resmî belgeler (indirilebilir).", "Existing official washing and denim documents (downloadable).", "المستندات الرسمية الحالية للغسيل والدنيم (قابلة للتنزيل)."));
  grp.forEach(g => {
    const L = DN_DOCS.filter(d => d[0] === g[0]);
    h += `<h3 class="dn-h3">${_dnT(g[1])} <small>(${L.length})</small></h3><div class="dn-doclist">${L.map(d => `<a class="dn-doc" href="${encodeURI(d[1])}" download><span class="dn-dc">${_dnCode(d[2])}</span><span class="dn-dn">${_dnT(d[3])}</span><span class="dn-dl">⬇</span></a>`).join("")}</div>`;
  });
  return h;
}
function _dnVisual() {
  return _dnSec(t3("Görsel kütüphane", "Visual library", "مكتبة الصور"), t3("Denim ürün fotoğrafları. Bir fotoğrafa dokunun: o modelin iş akışı açılır.", "Denim product photos. Tap a photo to open that model's workflow.", "صور منتجات الدنيم. اضغط على صورة لفتح مسار عمل الموديل.")) + _dnModelGrid();
}

// ───────── MODELLER: fotoğraf kartları + model sayfası (parça, operasyon, time study, hat dengeleme, adet) — 16.12.2026 ─────────
// Rakamlar sektör referansıdır; gerçek değerler NQP.QA.FRM.03.17 time study formundan girilir.
const _MX = { zig: ["Zigzag", "Zigzag", "زجزاج"] };
const DN_PARTS = {
  onBeden: ["Ön beden", "Front body", "الجسم الأمامي"], arkaBeden: ["Arka beden", "Back body", "الجسم الخلفي"], arkaOrta: ["Arka orta panel", "Centre back panel", "اللوح الخلفي الأوسط"],
  arkaYan: ["Arka yan panel", "Side back panel", "اللوح الخلفي الجانبي"], onYoke: ["Ön omuz yoke", "Front shoulder yoke", "يوك الكتف الأمامي"], arkaYoke: ["Arka yoke (roba)", "Back yoke", "اليوك الخلفي"],
  onCepTorba: ["Ön cep torbası", "Front pocket bag", "كيس الجيب الأمامي"], cepKarsilik: ["Cep karşılığı (facing)", "Pocket facing", "بطانة الجيب"], cakmak: ["Çakmak cebi", "Coin pocket", "جيب العملات"],
  arkaCep: ["Arka cep", "Back pocket", "الجيب الخلفي"], solPatlet: ["Sol patlet (J)", "Left fly (J)", "الفلاي الأيسر (J)"], sagPatlet: ["Sağ patlet (karşılık)", "Right fly (facing)", "الفلاي الأيمن"],
  kemer: ["Kemer", "Waistband", "حزام الخصر"], kemerAstar: ["Kemer astarı", "Waistband lining", "بطانة الحزام"], kopru: ["Köprü şeridi (5–7 köprü)", "Belt loop strip (5–7 loops)", "شريط العراوي (5–7)"],
  kapakUst: ["Göğüs cebi kapağı (üst)", "Chest pocket flap (top)", "غطاء جيب الصدر (علوي)"], kapakAlt: ["Göğüs cebi kapağı (astar)", "Chest pocket flap (lining)", "غطاء جيب الصدر (بطانة)"],
  gogusTorba: ["Göğüs cebi torbası", "Chest pocket bag", "كيس جيب الصدر"], yamaCep: ["Alt yama cep", "Lower patch pocket", "الجيب الملصق السفلي"], yakaUst: ["Yaka üst", "Upper collar", "الياقة العلوية"], yakaAlt: ["Yaka alt", "Under collar", "الياقة السفلية"],
  dugmePat: ["Ön düğme pat", "Button placket", "شريط الأزرار الأمامي"], patAstar: ["Pat astarı", "Placket facing", "بطانة الشريط"], belSeridi: ["Alt bel şeridi", "Hem band", "شريط الحافة السفلية"],
  kol: ["Kol", "Sleeve", "الكم"], manset: ["Manşet", "Cuff", "الأسورة"], kolPat: ["Kol yırtmaç pat", "Sleeve vent placket", "شريط فتحة الكم"], icCep: ["İç cep", "Inside pocket", "الجيب الداخلي"],
  askilik: ["Askılık", "Hanger loop", "عروة التعليق"], etiketYama: ["Etiket yaması", "Label patch", "رقعة البطاقة"], cepAgzKars: ["Cep ağzı karşılığı", "Pocket mouth facing", "بطانة فم الجيب"],
  etekOn: ["Ön panel", "Front panel", "اللوح الأمامي"], etekYanOn: ["Ön yan panel", "Side front panel", "اللوح الأمامي الجانبي"], etekArka: ["Arka panel", "Back panel", "اللوح الخلفي"],
  cepTorba: ["Cep torbası", "Pocket bag", "كيس الجيب"], tela: ["Tela (yaka, pat)", "Interlining (collar, placket)", "حشوة (الياقة والشريط)"]
};
const DN_OPSX = {
  kapakBirl: [["Cep kapağı: parçaları birleştir ve çevir", "Flap: join the pieces and turn", "الغطاء: ربط القطعتين وقلبهما"], "lock", .45],
  kapakUst: [["Cep kapağı üst dikişi", "Flap topstitch", "الغرزة العلوية للغطاء"], "lock", .30],
  kapakIlik: [["Cep kapağı iliği", "Flap buttonhole", "عروة غطاء الجيب"], "bh", .25],
  cepAgzi: [["Göğüs cebi ağzı kenar dikişi", "Chest pocket mouth edge stitch", "غرزة حافة فم جيب الصدر"], "lock", .35],
  cepTak: [["Göğüs cebini ön gövdeye takma", "Attach chest pocket to the front", "تركيب جيب الصدر بالجسم الأمامي"], "lock", .70],
  kapakTak: [["Cep kapağını takma", "Attach the pocket flap", "تركيب غطاء الجيب"], "lock", .50],
  yamaKiv: [["Yama cep ağzı kıvırma", "Patch pocket mouth hemming", "ثني فم الجيب الملصق"], "lock", .40],
  yamaTak: [["Yama cebi takma", "Attach patch pocket", "تركيب الجيب الملصق"], "dbl", .95],
  onYokeBirl: [["Ön omuz yoke birleştirme", "Join front shoulder yoke", "ربط يوك الكتف الأمامي"], "chain", .60],
  yanPanel: [["Arka panelleri ortaya birleştirme", "Join back panels to the centre", "ربط الألواح الخلفية بالمنتصف"], "chain", .80],
  arkaYoke: [["Arka yoke bağlama", "Attach back yoke", "تركيب اليوك الخلفي"], "dbl", .65],
  omuz: [["Omuz birleştirme", "Shoulder joining", "ربط الكتف"], "ovl", .45],
  yan: [["Yan dikiş birleştirme", "Side seam joining", "ربط الدرز الجانبي"], "dbl", .95],
  patHaz: [["Düğme patı hazırlama", "Button placket preparation", "تحضير شريط الأزرار"], "lock", .50],
  patTak: [["Patı ön gövdeye takma", "Attach placket to the front", "تركيب الشريط بالجسم الأمامي"], "lock", .75],
  yakaBirl: [["Yaka birleştirme ve çevirme", "Collar joining and turning", "ربط الياقة وقلبها"], "lock", .55],
  yakaUst: [["Yaka üst dikişi", "Collar topstitch", "الغرزة العلوية للياقة"], "lock", .35],
  yakaTak: [["Yakayı boyuna takma", "Attach collar to neckline", "تركيب الياقة بخط الرقبة"], "lock", .90],
  belHaz: [["Alt bel şeridi hazırlama", "Hem band preparation", "تحضير شريط الحافة السفلية"], "lock", .45],
  belTak: [["Alt bel şeridini takma", "Attach hem band", "تركيب شريط الحافة السفلية"], "dbl", 1.00],
  kolEviHam: [["Kol evi ham kenar işi", "Raw armhole edge finishing", "تشطيب حافة فتحة الذراع الخام"], "zig", .60],
  ilikPat: [["Pat iliklerini açma", "Placket buttonholes", "فتح عراوي الشريط"], "bh", .55],
  percin: [["Düğme ve perçin çakma", "Button and rivet setting", "تركيب الأزرار والبرشام"], "mech", .70],
  bartack: [["Cep köşeleri punteriz", "Pocket corner bartacks", "بارتاك زوايا الجيب"], "bar", .60],
  ipTemiz: [["İplik temizleme ve iç kontrol", "Thread trimming and check", "قص الخيوط والفحص"], "hand", .50],
  etiket: [["Etiket takma", "Label attachment", "تركيب البطاقات"], "lock", .35],
  kolDikis: [["Kol yan dikişi", "Sleeve seam", "درز الكم"], "dbl", .80],
  kolYirt: [["Kol yırtmaç hazırlama", "Sleeve vent preparation", "تحضير فتحة الكم"], "lock", .50],
  manset: [["Manşet hazırlama", "Cuff preparation", "تحضير الأساور"], "lock", .60],
  mansetTak: [["Manşet takma", "Cuff attachment", "تركيب الأساور"], "lock", .90],
  kolTak: [["Kol takma", "Sleeve setting", "تركيب الأكمام"], "dbl", 1.40],
  icCep: [["İç cep hazırlama ve takma", "Inside pocket making and attaching", "تحضير وتركيب الجيب الداخلي"], "lock", .80],
  askilik: [["Askılık takma", "Hanger loop attachment", "تركيب عروة التعليق"], "lock", .25],
  tela: [["Tela yapıştırma (yaka, pat)", "Fusing (collar, placket)", "كي الحشوة (الياقة والشريط)"], "press", .60],
  yanCep: [["Yan cep ağzı hazırlama ve takma", "Side pocket preparation and attaching", "تحضير وتركيب جيب الجانب"], "lock", .90],
  etekOn: [["Ön panelleri birleştirme", "Join front panels", "ربط الألواح الأمامية"], "ovl", .90],
  etekArka: [["Arka panelleri birleştirme", "Join back panels", "ربط الألواح الخلفية"], "ovl", .90],
  etekYan: [["Yan dikişler", "Side seams", "الدرزات الجانبية"], "ovl5", 1.30],
  etekYanGazi: [["Yan dikiş gazisi", "Side seam topstitch", "الغرزة العلوية للجانب"], "dbl", .90],
  etekCepTorba: [["Cep torbası hazırlama", "Pocket bag preparation", "تحضير كيس الجيب"], "ovl", .75],
  etekPatTak: [["Ön patı takma", "Attach front placket", "تركيب الشريط الأمامي"], "lock", 1.10],
  etekPatGazi: [["Pat gazi dikişi", "Placket topstitch", "الغرزة العلوية للشريط"], "dbl", 1.00],
  etekKemerHaz: [["Kemer hazırlama", "Waistband preparation", "تحضير الحزام"], "lock", .55],
  etekKemerTak: [["Kemer takma", "Waistband attachment", "تركيب الحزام"], "wb", 1.40],
  etekHem: [["Etek ucu kıvırma", "Skirt hem", "ثني أسفل التنورة"], "chain", 1.00]
};
const _DN_VEST = ["kapakBirl", "kapakUst", "kapakIlik", "cepAgzi", "cepTak", "kapakTak", "yamaKiv", "yamaTak", "onYokeBirl", "yanPanel", "arkaYoke", "omuz", "yan", "patHaz", "patTak", "yakaBirl", "yakaUst", "yakaTak", "belHaz", "belTak", "kolEviHam", "ilikPat", "percin", "bartack", "ipTemiz", "etiket"];
const _DN_JKT = ["kapakBirl", "kapakUst", "kapakIlik", "cepAgzi", "cepTak", "kapakTak", "yamaKiv", "yamaTak", "onYokeBirl", "yanPanel", "arkaYoke", "omuz", "kolDikis", "kolYirt", "manset", "mansetTak", "kolTak", "yan", "patHaz", "patTak", "yakaBirl", "yakaUst", "yakaTak", "belHaz", "belTak", "icCep", "ilikPat", "percin", "bartack", "ipTemiz", "askilik", "etiket"];
const DN_MODELS = [
  { id: "yelek", n: ["Denim yelek", "Denim vest", "صدرية دنيم"], d: ["Trucker kesim, kolsuz; göğüste iki kapaklı cep, altta iki büyük yama cep, ham kol kenarı.", "Trucker cut, sleeveless; two flap chest pockets, two large lower patch pockets, raw armhole edge.", "قصة تراكر بلا أكمام؛ جيبان بغطاء على الصدر وجيبان ملصقان كبيران وحافة خام للذراع."],
    p: [["onBeden", 2], ["arkaOrta", 1], ["arkaYan", 2], ["onYoke", 2], ["arkaYoke", 1], ["kapakUst", 2], ["kapakAlt", 2], ["gogusTorba", 2], ["yamaCep", 2], ["yakaUst", 1], ["yakaAlt", 1], ["dugmePat", 2], ["belSeridi", 1]], ox: _DN_VEST },
  { id: "ceket", n: ["Denim ceket", "Denim jacket", "جاكيت دنيم"], d: ["Klasik trucker ceket; kapaklı göğüs cepleri, düğmeli ön, manşetli kol.", "Classic trucker jacket; flap chest pockets, button front, cuffed sleeves.", "جاكيت تراكر كلاسيكي؛ جيوب صدر بغطاء ومقدمة بأزرار وأكمام بأساور."],
    p: [["onBeden", 2], ["arkaOrta", 1], ["arkaYan", 2], ["onYoke", 2], ["arkaYoke", 1], ["kol", 2], ["manset", 2], ["kolPat", 2], ["yakaUst", 1], ["yakaAlt", 1], ["kapakUst", 2], ["kapakAlt", 2], ["gogusTorba", 2], ["cepAgzKars", 2], ["dugmePat", 2], ["patAstar", 2], ["belSeridi", 2], ["icCep", 2], ["askilik", 1], ["etiketYama", 1]], ox: _DN_JKT },
  { id: "kot", n: ["Denim pantolon (5 cep)", "Denim jeans (5-pocket)", "بنطلون جينز (5 جيوب)"], d: ["Klasik 5 cepli pantolon: fermuarlı patlet, 2 ön cep, 2 arka cep, çakmak cebi, kemer ve köprüler.", "Classic 5-pocket jeans: zip fly, 2 front pockets, 2 back pockets, coin pocket, waistband and loops.", "جينز كلاسيكي 5 جيوب: سحّاب وجيبان أماميان وجيبان خلفيان وجيب عملات وحزام وعراوي."],
    p: [["onBeden", 2], ["arkaBeden", 2], ["arkaYoke", 2], ["onCepTorba", 2], ["cepKarsilik", 2], ["cakmak", 1], ["arkaCep", 2], ["solPatlet", 1], ["sagPatlet", 1], ["kemer", 1], ["kemerAstar", 1], ["kopru", 1]], ts: 1 },
  { id: "sort", n: ["Denim şort", "Denim shorts", "شورت دنيم"], d: ["5 cepli denim şort; pantolon operasyonları, daha kısa bacak (süreler kısaltıldı).", "5-pocket denim shorts; same operations as jeans with shorter legs (times reduced).", "شورت دنيم 5 جيوب؛ نفس عمليات الجينز بساق أقصر (الأزمنة مخفضة)."],
    p: [["onBeden", 2], ["arkaBeden", 2], ["arkaYoke", 2], ["onCepTorba", 2], ["cepKarsilik", 2], ["cakmak", 1], ["arkaCep", 2], ["solPatlet", 1], ["sagPatlet", 1], ["kemer", 1], ["kemerAstar", 1], ["kopru", 1]], jeans: .75 },
  { id: "mont", n: ["Gri denim mont", "Grey denim chore jacket", "جاكيت دنيم رمادي"], d: ["Gri denim mont; büyük yama ceplerli, düğmeli ön, yakalı.", "Grey denim chore jacket; large patch pockets, button front, collared.", "جاكيت دنيم رمادي؛ جيوب ملصقة كبيرة ومقدمة بأزرار وياقة."],
    p: [["onBeden", 2], ["arkaBeden", 1], ["arkaYoke", 1], ["onYoke", 2], ["kol", 2], ["manset", 2], ["kolPat", 2], ["yakaUst", 1], ["yakaAlt", 1], ["dugmePat", 2], ["patAstar", 2], ["gogusTorba", 2], ["yamaCep", 4], ["cepTorba", 4], ["cepAgzKars", 4], ["icCep", 2], ["tela", 2], ["askilik", 1], ["etiketYama", 1]], ox: ["tela"].concat(_DN_JKT.slice(0, 8), ["yanCep"], _DN_JKT.slice(8)) },
  { id: "etek", n: ["Denim etek", "Denim skirt", "تنورة دنيم"], d: ["Düğmeli ön, yüksek bel, uzun denim etek; iki yama cep.", "Long denim skirt with button front, high waist and two patch pockets.", "تنورة دنيم طويلة بمقدمة أزرار وخصر عالٍ وجيبين ملصقين."],
    p: [["etekOn", 2], ["etekYanOn", 2], ["etekArka", 2], ["dugmePat", 2], ["kemer", 1], ["kemerAstar", 1], ["cepTorba", 2], ["cepAgzKars", 2]], ox: ["etekCepTorba", "yamaKiv", "yamaTak", "etekOn", "etekArka", "etekYan", "etekYanGazi", "etekPatTak", "etekPatGazi", "etekKemerHaz", "etekKemerTak", "etekHem", "ilikPat", "percin", "bartack", "ipTemiz", "etiket"] },
  { id: "sort_cocuk", n: ["Çocuk denim şort", "Kids' denim shorts", "شورت دنيم للأطفال"], d: ["Çocuk şort; lastikli arka bel, iki arka cep (pantolon süreleri küçültülerek).", "Kids' shorts; elasticated back waist, two back pockets (jeans times scaled down).", "شورت أطفال؛ خصر خلفي مطاطي وجيبان خلفيان (أزمنة الجينز مخفضة)."],
    p: [["onBeden", 2], ["arkaBeden", 2], ["arkaYoke", 2], ["onCepTorba", 2], ["cepKarsilik", 2], ["arkaCep", 2], ["solPatlet", 1], ["sagPatlet", 1], ["kemer", 1], ["kemerAstar", 1], ["etiketYama", 1]], jeans: .6 },
  { id: "ham", n: ["Ham (raw) denim pantolon", "Raw denim jeans", "بنطلون دنيم خام (Raw)"], d: ["Ham (raw) denim pantolon; yıkamasız veya hafif yıkama, geniş paça.", "Raw denim trousers; unwashed or light wash, wide leg.", "بنطلون دنيم خام؛ بدون غسيل أو غسيل خفيف وساق واسعة."],
    p: [["onBeden", 2], ["arkaBeden", 2], ["arkaYoke", 2], ["onCepTorba", 2], ["cepKarsilik", 2], ["cakmak", 1], ["arkaCep", 2], ["solPatlet", 1], ["sagPatlet", 1], ["kemer", 1], ["kemerAstar", 1], ["kopru", 1]], jeans: 1 }
];
// Örnek time study: gerçek bir 5 cep denim bant planı (müşteri ve model adı yok). [bölüm, ad, makine, makine kodu, ölçülen dk]
const DN_TS_SEC = [["Hazırlık","Preparation","التحضير"],["Arka hazırlık","Back preparation","تحضير الخلف"],["Ön hazırlık","Front preparation","تحضير الأمام"],["Montaj","Assembly","التجميع"]];
const DN_TS_M = [["Reçme","Coverstitch","ريشمة"],["Tela presi","Fusing press","مكبس الحشوة"],["El işçiliği","Manual","عمل يدوي"],["Cep ağzı katlama otomatı","Automatic pocket hemmer","أوتوماتيك ثني فم الجيب"],["Arka cep takma otomatı","Automatic pocket setter","أوتوماتيك تركيب الجيب"],["5 iplik overlok","5-thread overlock","أوفرلوك 5 خيوط"],["4 iplik overlok","4-thread overlock","أوفرلوك 4 خيوط"],["Overlok","Overlock","أوفرلوك"],["Kollu makine","Feed-off-the-arm","ماكينة الذراع"],["Kalite kontrol","Quality control","مراقبة الجودة"],["Çift iğne","Double needle","إبرتان"],["Düz makine","Lockstitch","ماكينة عادية"],["Kemer takma makinesi","Waistband machine","ماكينة تركيب الحزام"],["Köprü takma otomatı","Automatic loop attacher","أوتوماتيك تركيب العراوي"],["Gözlü ilik makinesi","Eyelet buttonhole","ماكينة العروة بعين"],["İplik temizleme makinesi","Thread trimmer","ماكينة تنظيف الخيوط"],["Ponteriz makinesi","Bartack machine","ماكينة بارتاك"]];
const DN_TS = [
  [0,["Köprü hazırlama","Belt loop preparation","تحضير العراوي"],0,"VX-8842-1 KANSAI",0.1],
  [0,["Kemer tela yapıştırma","Waistband interlining fusing","لصق حشوة الحزام"],1,"",0.2],
  [0,["Kemer çizim","Waistband marking","تعليم الحزام"],2,"",0.2],
  [0,["Kemer birleştirme","Waistband joining","وصل الحزام"],11,"JUKI DDL-9000",0.07],
  [0,["Etiket hazırlama","Label preparation","تحضير البطاقة"],2,"",0.35],
  [0,["Ön sağ sol sufle","Front left/right facing overlock","أوفرلوك سفيفة أمامية يمين ويسار"],7,"JUKI MO6916",0.26],
  [1,["Arka cep ağzı kıvırma","Back pocket mouth hemming","ثني فم الجيب الخلفي"],3,"(MH 380) MHA-P100M",0.06],
  [1,["Arka cep takma","Back pocket attaching","تركيب الجيب الخلفي"],4,"JUKI AVP-875",0.12],
  [1,["Arka conta takma","Back yoke attaching","تركيب السفرة الخلفية"],5,"JUKI MO6916",0.207],
  [1,["Arka conta çift iğne baskı","Back yoke double-needle topstitch","درزة السفرة الخلفية بإبرتين"],8,"JUKI MS-1261",0.207],
  [1,["Arka ağ çatımı","Back rise joining","وصل الحجر الخلفي"],5,"JUKI MO6916",0.275],
  [1,["Arka ağ çift iğne baskı","Back rise double-needle topstitch","درزة الحجر الخلفي بإبرتين"],8,"JUKI MS-1261",0.229],
  [1,["Arka panel kontrolü","Back panel check","فحص البانل الخلفي"],9,"",0.1],
  [2,["Açık ve kapalı patlet overlok","Open and closed fly overlock","أوفرلوك المرد المفتوح والمقفول"],6,"JUKI MO6916",0.26],
  [2,["Cep karşılık pens alma","Pocket facing dart","بنسة سفيفة الجيب"],11,"JUKI DDL-9000",0.1],
  [2,["Cep karşılık pens baskı","Pocket facing dart topstitch","درزة بنسة سفيفة الجيب"],10,"JUKI LH 3588 AGF",0.15],
  [2,["Cep karşılık takma","Pocket facing attaching","تركيب سفيفة الجيب"],5,"JUKI MO6916",0.18],
  [2,["Ön cep ağzı baskı","Front pocket mouth topstitch","درزة فم الجيب الأمامي"],10,"JUKI LH 3588 AGF",0.22],
  [2,["Fermuar takma","Zipper attaching","تركيب السحاب"],10,"JUKI LH 3588 AGF",0.15],
  [2,["Ön pat takma","Front fly attaching","تركيب المرد الأمامي"],11,"JUKI DDL-9000",0.15],
  [2,["Ön pat çiması","Front fly edge stitch","درزة حافة المرد الأمامي"],11,"JUKI DDL-9000",0.1],
  [2,["J dikiş","J stitch","درزة J"],10,"JUKI LH 3588 AGF",0.2],
  [2,["Alt patlet takma","Under fly attaching","تركيب المرد السفلي"],11,"JUKI DDL-9000",0.25],
  [2,["Ön ağ bağlama","Front rise joining","وصل الحجر الأمامي"],10,"JUKI LH 3588 AGF",0.15],
  [2,["Etiket takma","Label attaching","تركيب البطاقة"],11,"JUKI DDL-9000",0.08],
  [2,["Ön panel kontrol","Front panel check","فحص البانل الأمامي"],2,"",0.1],
  [3,["Panel eşleme","Panel matching","مطابقة البانلات"],2,"",0.16],
  [3,["Bacak arası çatma","Inseam joining","وصل الرجل الداخلي"],5,"JUKI MO6916",0.25],
  [3,["Bacak arası baskı dikişi","Inseam topstitch","درزة الرجل الداخلي"],8,"JUKI MS-1261",0.26],
  [3,["Bacak arası toplama","Inseam collecting","تجميع الرجل الداخلي"],2,"",0.1],
  [3,["Yan çatım","Side seam joining","وصل الجنب"],5,"JUKI MO6916",0.2],
  [3,["Yan çatım toplama","Side seam collecting","تجميع وصل الجنب"],2,"",0.1],
  [3,["Yan çima","Side seam edge stitch","درزة حافة الجنب"],10,"JUKI LH 3588 AGF",0.29],
  [3,["Köprü altı destek parçası takma","Loop support piece attaching","تركيب قطعة دعم العراوي"],11,"JUKI DDL-9000",0.15],
  [3,["Kemer takma","Waistband attaching","تركيب الحزام"],12,"DLR 1509 KANSAI",0.2],
  [3,["Kalite kontrol","Quality check","فحص الجودة"],2,"",0.1],
  [3,["Sağ kemer ucu kapama","Right waistband end closing","قفل طرف الحزام الأيمن"],11,"JUKI DDL-9000",0.35],
  [3,["Sol kemer ucu kapama","Left waistband end closing","قفل طرف الحزام الأيسر"],11,"JUKI DDL-9000",0.35],
  [3,["Köprü takma","Belt loop attaching","تركيب العراوي"],13,"JUKI MOL 254",0.3],
  [3,["Kemer etiketi takma","Waistband label attaching","تركيب بطاقة الحزام"],11,"JUKI DDL-9000",0.15],
  [3,["Paça kıvırma","Leg hemming","ثني الرجل"],10,"JUKI LH 3588 AGF",0.46],
  [3,["İlik açma","Buttonhole","فتح العروة"],14,"JUKI MEB-3810 J/M",0.08],
  [3,["İplik temizleme","Thread trimming","تنظيف الخيوط"],15,"",0.2],
  [3,["Ponteriz","Bartack","بارتاك"],16,"JUKI LK-1900",0.3],
  [3,["Son kontrol","Final check","الفحص النهائي"],2,"",0.1]
];
const _dnTsStd = o => o[4] / 0.75;
function _dnTsRows() {
  const T = _dnM.tsT; let h = "", mt = 0, st = 0, a = 0, b = 0;
  DN_TS.forEach((o, i) => {
    if (!i || o[0] !== DN_TS[i - 1][0]) h += `<tr><td colspan="8" style="background:#eef4fc;color:#0b2a5b;font-weight:800">${_dnT(DN_TS_SEC[o[0]])}</td></tr>`;
    const s = _dnTsStd(o), cap = 540 / s; mt += o[4]; st += s; a += T / cap; b += T / (cap * 0.9);
    h += `<tr><td>${i + 1}</td><td><b>${_dnT(o[1])}</b></td><td>${_dnT(DN_TS_M[o[2]])}${o[3] ? `<br><small style="color:#64748b" dir="ltr">${o[3]}</small>` : ""}</td><td>${_f2(o[4])}</td><td>${_f2(s)}</td><td>${Math.round(cap)}</td><td>${_f2(T / cap)}</td><td>${_f2(T / (cap * 0.9))}</td></tr>`;
  });
  return h + `<tr><td></td><td><b>${t3("Toplam", "Total", "الإجمالي")}</b></td><td></td><td><b>${_f2(mt)}</b></td><td><b>${_f2(st)}</b></td><td></td><td><b>${_f2(a)}</b></td><td><b>${_f2(b)}</b></td></tr>`;
}
function _dnTsCard() {
  return `<div class="dn-card" style="margin-bottom:14px"><h3>${t3("Örnek time study: 5 cep denim pantolon, 45 operasyon", "Sample time study: 5-pocket denim jeans, 45 operations", "مثال دراسة وقت: جينز 5 جيوب، 45 عملية")}</h3>
  <div class="dn-form" style="margin-bottom:12px"><label>${t3("Günlük hedef adet (540 dk)", "Daily target, pcs (540 min)", "الهدف اليومي، قطعة (540 دقيقة)")}<input type="number" min="1" value="${_dnM.tsT}" oninput="dnTsT(this.value)"></label></div>
  <div class="dn-tw"><table class="dn-tb" style="min-width:880px"><thead><tr><th>#</th><th>${t3("Operasyon", "Operation", "العملية")}</th><th>${t3("Makine", "Machine", "الماكينة")}</th><th>${t3("Ölçülen (dk)", "Measured (min)", "المقاس (دقيقة)")}</th><th>${t3("Standart (dk)", "Standard (min)", "القياسي (دقيقة)")}</th><th>${t3("Adet/gün (1 kişi)", "Pcs/day (1 person)", "قطعة/يوم (شخص)")}</th><th>${t3("Kişi/makine %100", "People/machines 100%", "أفراد/ماكينات 100%")}</th><th>${t3("Kişi/makine %90", "People/machines 90%", "أفراد/ماكينات 90%")}</th></tr></thead><tbody id="dn-tsb">${_dnTsRows()}</tbody></table></div>
  <p class="dn-small">${t3("Standart süre = ölçülen süre ÷ 0,75. Adet/gün = 540 ÷ standart süre. Kişi veya makine = hedef ÷ adet/gün.", "Standard time = measured time ÷ 0.75. Pcs/day = 540 ÷ standard time. People or machines = target ÷ pcs/day.", "الزمن القياسي = الزمن المقاس ÷ 0.75. قطعة/يوم = 540 ÷ الزمن القياسي. الأفراد أو الماكينات = الهدف ÷ قطعة/يوم.")}</p></div>`;
}
function dnTsT(v) {
  // kutu yeniden çizilmez; yalnız tablo güncellenir
  const x = Number(v); if (!(isFinite(x) && x > 0)) return;
  _dnM.tsT = x; const b = document.getElementById("dn-tsb"); if (b) b.innerHTML = _dnTsRows();
}
function dnTsGo() { _dn.tab = "intro"; dnModel("kot"); dnMT("ts"); }
function _dnMDef(m) {
  _dnM.crew = _dnModelStats(m).crew; _dnM.eff = m.ts ? 100 : 75; _dnM.shift = m.ts ? 540 : 480; _dnM.target = m.ts ? 2500 : 500; _dnM.mt = "flow";
}
const DN_FLOW_DOCS = [["EMS.SO.PRO.23.04."], [], [], [], ["NSCS.QA.FRM.03.17."], [], ["NSCS.QA.FRM.04.09.", "EMS.SO.PRO.23.18."], ["EMS.ÜR.TL.05.16.", "EMS.SO.PRO.23.19."], ["EMS.ÇV.TL.19.07."], ["NSCS.QA.FRM.04.07."]];
const _dnM = { crew: 0, eff: 75, shift: 480, target: 500, mt: "flow", tsT: 2500 };
function _dnModelOps(m) {
  if (m.ts) return DN_TS.map(o => ({ n: o[1], m: DN_TS_M[o[2]], s: _dnTsStd(o) }));
  if (m.jeans) return DN_OPS.map((o, i) => ({ n: o[1], m: o[2], s: _dnSam[i] * m.jeans }));
  return m.ox.map(k => { const o = DN_OPSX[k]; return { n: o[0], m: _M[o[1]] || _MX[o[1]], s: o[2] }; });
}
function _dnModelStats(m) {
  const ops = _dnModelOps(m), sam = ops.reduce((a, o) => a + o.s, 0), parts = m.p.reduce((a, x) => a + x[1], 0);
  return { ops: ops.length, sam, parts, crew: m.ts ? Math.ceil(2500 * sam / 540) : Math.max(6, Math.round(sam / 0.95)) };
}
const _f2 = v => (Math.round(v * 100) / 100).toFixed(2);
function _dnModelGrid() {
  return `<div class="dn-mg">${DN_MODELS.map(m => { const s = _dnModelStats(m); return `<button type="button" class="dn-mc" onclick="dnModel('${m.id}')"><span class="dn-mi"><img src="denim/t/${m.id}.webp" alt="${_dnT(m.n)}" loading="lazy"></span><b>${_dnT(m.n)}</b><span class="dn-mchips"><i><u>${s.parts}</u> ${t3("parça", "pieces", "قطعة")}</i><i><u>${s.ops}</u> ${t3("operasyon", "ops", "عملية")}</i><i><u>${s.crew}</u> ${t3("kişi", "people", "شخص")}</i></span><span class="dn-mgo">${t3("İş akışını aç", "Open workflow", "افتح مسار العمل")} →</span></button>`; }).join("")}</div>`;
}
function _dnStations(ops, n) {
  const split = M => { const r = []; let c = 0; ops.forEach(o => { if (c + o.s > M + 1e-9 && c > 0) { r.push(c); c = 0; } c += o.s; }); r.push(c); return r; };
  let lo = Math.max(...ops.map(o => o.s)), hi = ops.reduce((a, o) => a + o.s, 0);
  for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (split(mid).length <= n) hi = mid; else lo = mid; }
  return split(hi);
}
function _dnMCalc(m) {
  const ops = _dnModelOps(m), sam = ops.reduce((a, o) => a + o.s, 0), n = Math.max(1, Math.round(_dnM.crew)), st = _dnStations(ops, n), mx = Math.max(...st);
  const gun = Math.floor(n * _dnM.shift * (_dnM.eff / 100) / sam);
  return { ops, sam, n, st, mx, takt: sam / n, deng: sam / (st.length * mx), gun, saat: Math.round(gun / (_dnM.shift / 60)), need: Math.ceil(_dnM.target * sam / (_dnM.shift * (_dnM.eff / 100))) };
}
function _dnMCalcHtml() {
  const m = DN_MODELS.find(x => x.id === _dn.model); if (!m) return ""; const c = _dnMCalc(m);
  if (_dnM.mt === "ts") {
    const lab = `${t3("istasyon", "stations", "محطة")}`;
    return `<div class="dn-card"><h3>${t3("İstasyon yükleri ve takt süresi", "Station loads and takt time", "أحمال المحطات وزمن التاكت")} <small style="font-weight:600;color:#64748b">— ${c.st.length} ${lab}, ${t3("en yüklü", "highest", "الأعلى")} ${_f2(c.mx)} ${t3("dk", "min", "دقيقة")}</small></h3>
    <div class="dn-mchart">${c.st.map(v => `<div class="dn-mbar ${v === c.mx ? "hi" : ""}" style="height:${(v / c.mx * 88).toFixed(1)}%"><span>${_f2(v)}</span></div>`).join("")}<div class="dn-mtakt" style="bottom:${Math.min(96, c.takt / c.mx * 88).toFixed(1)}%"><span>${t3("takt", "takt", "تاكت")} ${_f2(c.takt)} ${t3("dk", "min", "دقيقة")}</span></div></div>
    <div class="dn-mlab">${c.st.map((v, i) => `<span>${i + 1}</span>`).join("")}</div>
    <p class="dn-small">${t3("Kırmızı kesik çizgi takt süresidir; turuncu çubuk darboğaz istasyondur. Operasyonlar sıra bozulmadan istasyonlara dağıtılır.", "The dashed red line is the takt time; the orange bar is the bottleneck station. Operations are distributed to stations without changing their order.", "الخط الأحمر المتقطع هو زمن التاكت والعمود البرتقالي هو المحطة الاختناق. تُوزَّع العمليات على المحطات دون تغيير ترتيبها.")}</p></div>`;
  }
  return `<div class="dn-mres"><div class="o"><b>${c.gun}</b><span>${t3("günlük adet", "pieces per day", "قطعة يوميًا")}</span></div><div><b>${c.saat}</b><span>${t3("saatlik adet", "pieces per hour", "قطعة في الساعة")}</span></div><div><b>${_f2(c.takt)}</b><span>${t3("takt (dk)", "takt (min)", "التاكت (دقيقة)")}</span></div><div><b>%${Math.round(c.deng * 100)}</b><span>${t3("hat dengesi", "line balance", "توازن الخط")}</span></div></div>
  <div class="dn-card" style="margin-top:14px"><h3>${t3("Hedef adet için kaç operatör gerekir?", "How many operators for the target?", "كم عاملًا نحتاج للهدف؟")}</h3><div class="dn-form"><label>${t3("Günlük hedef adet", "Daily target (pcs)", "الهدف اليومي (قطعة)")}<input type="number" min="1" value="${_dnM.target}" oninput="dnMSet('target',this.value)"></label><div class="dn-res" style="margin:0;grid-template-columns:1fr"><div><b data-need>${c.need}</b><span>${t3("gereken operatör", "operators needed", "العمال المطلوبون")}</span></div></div></div>
  <p class="dn-small">${t3("Günlük adet = operatör × net dakika × verimlilik ÷ toplam süre. Takt = toplam süre ÷ operatör. Hat dengesi = toplam süre ÷ (istasyon × en yüklü istasyon).", "Daily output = operators × net minutes × efficiency ÷ total time. Takt = total time ÷ operators. Line balance = total time ÷ (stations × busiest station).", "الإنتاج اليومي = العمال × الدقائق الصافية × الكفاءة ÷ الزمن الكلي. التاكت = الزمن الكلي ÷ العمال. توازن الخط = الزمن الكلي ÷ (المحطات × أثقل محطة).")}</p></div>`;
}
function _dnMFmt(k) { return k === "eff" ? "%" + Math.round(_dnM.eff) : k === "shift" ? Math.round(_dnM.shift) + " " + t3("dk", "min", "دقيقة") : String(Math.round(_dnM.crew)); }
function _dnMCtl() {
  const L = (k, lab, mn, mx, st) => `<label>${lab}: <b data-mv="${k}">${_dnMFmt(k)}</b><input type="range" min="${mn}" max="${mx}" step="${st}" value="${_dnM[k]}" oninput="dnMSet('${k}',this.value)"></label>`;
  return `<div class="dn-mctl">${L("crew", t3("Operatör sayısı", "Operators", "عدد العمال"), 4, 60, 1)}${L("eff", t3("Verimlilik", "Efficiency", "الكفاءة"), 40, 100, 1)}${L("shift", t3("Net çalışma", "Net working time", "وقت العمل الصافي"), 360, 600, 30)}</div>`;
}
function _dnModel() {
  const m = DN_MODELS.find(x => x.id === _dn.model); if (!m) return "";
  const s = _dnModelStats(m), ops = _dnModelOps(m);
  const TABS = [["flow", t3("İş akışı", "Workflow", "مسار العمل")], ["parts", t3("Kesilen parçalar", "Cut pieces", "القطع المقصوصة")], ["ops", t3("Dikim operasyonları", "Sewing operations", "عمليات الخياطة")], ["ts", t3("Time study ve hat dengeleme", "Time study and line balancing", "دراسة الوقت وتوازن الخط")], ["out", t3("Günlük ve saatlik adet", "Daily and hourly output", "الإنتاج اليومي والساعي")]];
  let h = `<section class="dn-mh"><button type="button" class="dn-mback" onclick="dnModelBack()">← ${t3("Denim modelleri", "Denim models", "موديلات الدنيم")}</button><img src="denim/t/${m.id}.webp" alt="${_dnT(m.n)}"><div><h1>${_dnT(m.n)}</h1><p>${_dnT(m.d)}</p></div>
  <div class="dn-mk"><div><b>${s.parts}</b><span>${t3("kesilen parça", "cut pieces", "قطعة مقصوصة")}</span></div><div><b>${s.ops}</b><span>${t3("dikim operasyonu", "sewing operations", "عملية خياطة")}</span></div><div><b>${_f2(s.sam)}</b><span>${t3("dk toplam süre", "min total time", "دقيقة زمن كلي")}</span></div><div><b>${s.crew}</b><span>${t3("kişiyle dikilir", "operators on the line", "عامل على الخط")}</span></div></div></section>`;
  h += `<nav class="dn-mtabs">${TABS.map(t => `<button type="button" class="dn-mtab ${_dnM.mt === t[0] ? "on" : ""}" onclick="dnMT('${t[0]}')">${t[1]}</button>`).join("")}</nav>`;
  if (_dnM.mt === "flow") {
    const FL = [
      [["Kumaş kabul ve kontrol", "Fabric inspection", "استلام القماش وفحصه"], ["Ağırlık, en, çekme ve ton kontrolü; shade band ve boya partisi.", "Weight, width, shrinkage and shade checks; shade band and dye lot.", "فحص الوزن والعرض والانكماش والدرجة؛ شريط الدرجات ودفعة الصباغة."]],
      [["Serim ve kesim", "Spreading and cutting", "الفرد والقص"], [s.parts + " parça; pastal planı, kat sayısı, kumaş yönü.", s.parts + " pieces; marker plan, ply count, fabric direction.", s.parts + " قطعة؛ خطة الماركر وعدد الطبقات واتجاه القماش."]],
      [["Numaralama ve bundle", "Numbering and bundling", "الترقيم والحزم"], ["Ton uyumu için aynı modelin parçaları aynı numarada kalır.", "Pieces of one garment keep the same number for shade matching.", "تحتفظ قطع الموديل الواحد بنفس الرقم لتطابق الدرجة."]],
      [["Hazırlık (küçük parçalar)", "Preparation (small parts)", "التحضير (القطع الصغيرة)"], ["Cep, kapak, yaka, pat, köprü gibi küçük parçalar ana hattan önce hazırlanır.", "Pockets, flaps, collar, plackets and loops are prepared before the main line.", "تُحضَّر الجيوب والأغطية والياقة والأشرطة قبل الخط الرئيسي."]],
      [["Montaj hattı", "Assembly line", "خط التجميع"], [s.ops + " operasyon, " + s.crew + " operatör (örnek).", s.ops + " operations, " + s.crew + " operators (example).", s.ops + " عملية و" + s.crew + " عاملًا (مثال)."]],
      [["Ara kalite", "In-line quality", "الجودة أثناء الخط"], ["Hat sonu kontrolü; dikiş hataları ayıklanır.", "End-of-line check; sewing defects are sorted out.", "فحص نهاية الخط وفرز عيوب الخياطة."]],
      [["Yıkama", "Washing", "الغسيل"], ["Reçete kartı, altın numune onayı; taş, enzim, ağartma.", "Recipe card and golden sample approval; stone, enzyme, bleach.", "بطاقة الوصفة واعتماد العينة الذهبية؛ حجر وإنزيم وتبييض."]],
      [["El işi ve lazer", "Hand finishing and laser", "التشطيب اليدوي والليزر"], ["Ham kenar, tırmalama, whiskers, lazer.", "Raw edges, scraping, whiskers, laser.", "حواف خام وتخديش وشعيرات وليزر."]],
      [["Atık su ve kimyasal", "Wastewater and chemicals", "مياه الصرف والكيماويات"], ["Yıkama sonrası arıtma ve kimyasal kayıtları.", "Post-wash treatment and chemical records.", "المعالجة بعد الغسيل وسجلات الكيماويات."]],
      [["Finisaj, son kalite, sevk", "Finishing, final QC, shipping", "التشطيب والجودة النهائية والشحن"], ["Ütü, etiket, AQL kontrolü, paketleme.", "Pressing, labels, AQL inspection, packing.", "الكي والبطاقات وفحص AQL والتغليف."]]
    ];
    h += `<div class="dn-mflow">${FL.map((f, i) => `<div class="dn-mstep"><em>${i + 1}</em><h4>${_dnT(f[0])}</h4><p>${_dnT(f[1])}</p>${DN_FLOW_DOCS[i].map(c => `<span class="dn-chip">${_dnCode(c)}</span> `).join("")}</div>`).join("")}</div>`;
  } else if (_dnM.mt === "parts") {
    h += `<div class="dn-card"><h3>${t3("Parça listesi", "Piece list", "قائمة القطع")} — ${s.parts} ${t3("parça", "pieces", "قطعة")}</h3><div class="dn-mpcs">${m.p.map((p, i) => `<div class="dn-mpc"><b>${i + 1}</b>${_dnT(DN_PARTS[p[0]])}<em>×${p[1]}</em></div>`).join("")}</div></div><div class="dn-note">${t3("Parça listesi örnektir; gerçek liste kalıpçının teknik föyünden kontrol edilir.", "The piece list is an example; the real list is checked against the pattern maker's tech pack.", "قائمة القطع مثال؛ تُراجع القائمة الفعلية مع ورقة المواصفات.")}</div>`;
  } else if (_dnM.mt === "ops") {
    h += `<div class="dn-tw"><table class="dn-tb"><thead><tr><th>#</th><th>${t3("Operasyon", "Operation", "العملية")}</th><th>${t3("Makine", "Machine", "الماكينة")}</th><th>SAM (${t3("dk", "min", "دقيقة")})</th></tr></thead><tbody>${ops.map((o, i) => `<tr><td>${i + 1}</td><td><b>${_dnT(o.n)}</b></td><td>${_dnT(o.m)}</td><td>${_f2(o.s)}</td></tr>`).join("")}<tr><td></td><td><b>${t3("Toplam", "Total", "الإجمالي")}</b></td><td></td><td><b>${_f2(s.sam)}</b></td></tr></tbody></table></div><div class="dn-note">${m.ts ? t3("Süreler gerçek bir bant planındaki time study'den örnektir (standart süre = ölçülen ÷ 0,75).", "Times are a sample from a real line-plan time study (standard = measured ÷ 0.75).", "الأزمنة مثال من دراسة وقت لخطة خط حقيقية (القياسي = المقاس ÷ 0.75).") : m.jeans ? t3("Süreler 'Operasyonlar ve Time Study' sekmesindeki 5 cepli klasik jean referansından alınmıştır" + (m.jeans !== 1 ? " (bu modelde bacak kısa olduğu için × " + m.jeans + ")." : "."), "Times come from the 5-pocket classic jeans reference in the 'Operations and Time Study' tab" + (m.jeans !== 1 ? " (× " + m.jeans + " here because the legs are shorter)." : "."), "الأزمنة مأخوذة من مرجع الجينز الكلاسيكي في تبويب العمليات ودراسة الوقت" + (m.jeans !== 1 ? " (× " + m.jeans + " لأن الساق أقصر)." : ".")) : t3("SAM değerleri sektör referansıdır; gerçek değerler NQP.QA.FRM.03.17 formundan girilir.", "SAM values are an industry reference; real values are entered from form NQP.QA.FRM.03.17.", "قيم SAM مرجعية؛ تُدخل القيم الفعلية من النموذج NQP.QA.FRM.03.17.")}</div>`;
  } else {
    h += (m.ts && _dnM.mt === "ts" ? _dnTsCard() : "") + _dnMCtl() + `<div id="dn-mcalc">${_dnMCalcHtml()}</div><div class="dn-note">${t3("Rakamlar örnektir; gerçek değerler time study formuyla (NQP.QA.FRM.03.17) ölçüldüğünde güncellenir.", "Figures are examples; they are updated when measured with the time study form (NQP.QA.FRM.03.17).", "الأرقام أمثلة؛ تُحدَّث عند القياس بنموذج دراسة الوقت (NQP.QA.FRM.03.17).")}</div>`;
  }
  return h;
}
function dnModel(id) {
  const m = DN_MODELS.find(x => x.id === id); if (!m) return;
  _dn.model = id; _dnMDef(m);
  try { saveLastView("denim", { tab: _dn.tab, model: id }); } catch (e) {}
  _dnRender(); const b = document.getElementById("denim-body"); if (b) b.scrollTop = 0;
}
function dnModelBack() { _dn.model = null; try { saveLastView("denim", { tab: _dn.tab }); } catch (e) {} _dnRender(); const b = document.getElementById("denim-body"); if (b) b.scrollTop = 0; }
function dnMT(t) { _dnM.mt = t; _dnRender(); const a = document.querySelector('#denim-modal .dn-mtab.on'); if (a && a.scrollIntoView) a.scrollIntoView({ inline: 'center', block: 'nearest' }); }
function dnMSet(k, v) {
  _dnM[k] = _dnNum(v, _dnM[k]);
  if (k === "target") {
    const n = document.querySelector("#dn-mcalc [data-need]"), m = DN_MODELS.find(x => x.id === _dn.model);
    if (n && m) n.textContent = _dnMCalc(m).need;
    return;
  }
  const e = document.getElementById("dn-mcalc"); if (e) e.innerHTML = _dnMCalcHtml();
  const l = document.querySelector('#denim-modal [data-mv="' + k + '"]'); if (l) l.textContent = _dnMFmt(k);
}

const _DN_RENDER = { intro: _dnIntro, schema: _dnSchema, steps: _dnSteps, tech: _dnTech, proc: _dnProc, wash: _dnWash, ops: _dnOps, docs: _dnDocs, visual: _dnVisual };

function _dnRender() {
  const inner = document.getElementById("denim-inner"); if (!inner) return;
  const ti = document.getElementById("denim-title"); if (ti) ti.textContent = t3("DENİM & YIKAMA", "DENIM & WASHING", "الدنيم والغسيل");
  if (!_DN_RENDER[_dn.tab]) _dn.tab = "intro";
  const oldNav = inner.querySelector(".dn-tabs"); const keep = oldNav ? oldNav.scrollLeft : null;
  inner.innerHTML = `<nav class="dn-tabs" role="tablist">${DN_TABS.map(t => `<button type="button" role="tab" class="dn-tab ${_dn.tab === t[0] ? "on" : ""}" onclick="dnTab('${t[0]}')"><span>${t[1]}</span>${_dnT(t[2])}</button>`).join("")}</nav><div class="dn-body">${_dn.model && (_dn.tab === "intro" || _dn.tab === "visual") ? _dnModel() : _DN_RENDER[_dn.tab]()}</div>`;
  const nav = inner.querySelector(".dn-tabs"), on = nav && nav.querySelector(".dn-tab.on");
  if (nav) {
    if (keep !== null) nav.scrollLeft = keep;
    if (on) { const nb = nav.getBoundingClientRect(), ob = on.getBoundingClientRect(); if (ob.left < nb.left) nav.scrollLeft -= (nb.left - ob.left) + 8; else if (ob.right > nb.right) nav.scrollLeft += (ob.right - nb.right) + 8; }
  }
}
function dnTab(t) { _dn.tab = t; _dn.model = null; try { saveLastView("denim", { tab: t }); } catch (e) {} _dnRender(); const b = document.getElementById("denim-body"); if (b) b.scrollTop = 0; }
function dnWash(g) { _dn.wash = g; _dnRender(); }
function dnCalc(k, v) {
  // kutular yeniden çizilmez (imleç kayar); yalnız sonuçlar güncellenir
  const x = Number(v); if (!(isFinite(x) && x > 0)) return;
  _dn[k] = k === "eff" ? Math.min(100, x) : x;
  const a = document.querySelector("#dn-ops-sum .dn-res"); if (!a) return;
  const t = document.createElement("div"); t.innerHTML = _dnOpsCalc();
  const b = t.querySelector(".dn-res"); if (b) a.innerHTML = b.innerHTML;
}
function dnSam(i, v) { _dnSam[i] = _dnNum(v, DN_OPS[i][3]); _dnSamSave(); const el = document.getElementById("dn-ops-sum"); if (el) el.innerHTML = _dnOpsCalc(); }
function dnSamReset() { _dnSam = DN_OPS.map(o => o[3]); _dnSamSave(); _dnRender(); }

let _dnPinOk = false;
function openDenim(tab, model) {
  if (!currentUserIsNamedAccount) {
    try { showEmsToast(t3("🔒 Denim & Yıkama için giriş yapmanız gerekiyor.", "🔒 You need to sign in to open Denim & Washing.", "🔒 لازم تسجل دخول عشان تفتح الدنيم والغسيل.")); showAdminLogin(); } catch (e) {}
    return;
  }
  if (currentUserRole !== "admin" && !_dnPinOk) { _avGate(() => { _dnPinOk = true; openDenim(tab, model); }, t3("Denim & Yıkama", "Denim & Washing", "الدنيم والغسيل")); return; }
  if (tab && _DN_RENDER[tab]) _dn.tab = tab;
  _dn.model = null;
  if (model && DN_MODELS.some(x => x.id === model) && (_dn.tab === "intro" || _dn.tab === "visual")) { _dn.model = model; _dnMDef(DN_MODELS.find(x => x.id === model)); }
  try { saveLastView("denim", _dn.model ? { tab: _dn.tab, model: _dn.model } : { tab: _dn.tab }); } catch (e) {}
  document.getElementById("denim-modal").classList.add("open");
  _dnRender();
}
function closeDenim() {
  const m = document.getElementById("denim-modal");
  if (m) m.classList.remove("open");
  _dnPinOk = false; // her açılışta şifre
}
