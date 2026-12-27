# HAFIZA — sohbetler arası defter (KISA TUT: en fazla ~70 satır)

Her sohbet başında oku. Sohbet sonunda "Son notlar"a 1–3 satır ekle; 70 satırı aşınca eski notları `HAFIZA_ARSIV.md`'ye taşı.
Eski kayıtların TAMAMI `HAFIZA_ARSIV.md`'de (≈250 KB): baştan okuma, yalnız `grep -n -i "konu" HAFIZA_ARSIV.md` ile ara.

## Kullanıcı hakkında
- Abdullah Baydoğan. Türkçe, kısa ve sade cevap ister; teknik terim sevmez.
- Her işin sonunda işini kolaylaştıracak en fazla 1–2 kısa öneri sun; onay almadan yapma.
- Önce anlat, onay al, sonra yap. Adım adım, tek seferde tek iş. Tasarım/ekran/rapor değişikliğinde önce örnek göster; "yayına al" denmeden main'e alma.
- Token tasarrufu: yeni iş = yeni sohbet (`/clear`); basit işler Sonnet; büyük dosyaları baştan okuma.

## Güncel durum (site)
- Site artık "NSCS Portal": https://abdllhbydgn.github.io/nscsportal/ (eski /ems/ ve /emsportal/ 404). Bu depo adı hâlâ `ems`. Ayrı depolar: nscstr (nscstr.com), arapca (Arapça Öğren), baydoganailesi (aile sitesi), emsportal klasörü eski adlı bir kopya (güncel çalışma deposu: ems).
- Yönetici YALNIZ nscstr.com e-postası; ziyaretçi girişi TAMAMEN KALDIRILDI (27.12.2026, PR #946; kural dosyasındaki 5 belgelik okuma izni duruyor); renk NSCS turuncusu #FF8000; favicon ince turuncu "n"; Arapça = MISIR lehçesi.
- Belge kodları dosya adı/manifest/refs'te bilerek `EMS.` kalır (metinde NSCS); Performans Sistemi dokunulmaz.
- WhatsApp: +20 120 640 37 42. Telif: "© 2023 NSCS" (yıl sabit). `eroglums.com` hiçbir yerde kalmasın.

## Kalıcı kullanıcı kararları (tekrar sorma)
- Mevcut düğme/özellik/bölüm kullanıcıya SORMADAN kaldırılmaz, gizlenmez, yeri değiştirilmez.
- Yetki modeli B (silme/değişiklik admin onayına, yeni kayıt doğrudan). Rapor indirme yalnız yönetici. Yönetici zorunlu eğitimden muaf (giriş penceresi yok).
- Müşteriler ve denetimler bağımsız; Organik bölüm tamamen ayrı; Excel formları birleştirilmez; yalnız numaralı formlar (EMS.XX.FRM…) kullanılır.
- Soru silme yalnız o bölümde, geri gelmez (`deletedDefaultQuestionIds`). Aynı belgeye çok kayıt yazma: TEK işlem (ayrı işlemler "failed-precondition" verir).
- Soru/bulgu satırı tek düzen: 👤 sorumlu düğmesi + ✉️ e-posta. 2. fotoğraf yuvası yalnız müşteri soru/bulgularında.
- Durum renkleri: Tamamlandı yeşil, Devam Ediyor turuncu, Başlanmadı/Açık kırmızı.
- Sedex yalnız 25 soru; H&M'de yalnız "CAP Onay Raporu" denetimi.
- Videolar: NSCS adı, EN ses + TR/AR altyazı, son sahne "Thank you" kartı (tek adres). Sahne klipleri `tanitim/kaynak/`.
- Müşteri formu cevapları: Google Drive özel klasörü "EMS – Müşteri Formları (özel)"; GitHub'a KONMAZ.
- TEKRAR ÖNERME: yönetime kimyasal özet e-postası; 4 pop-up maddesi (tahliye, yangın, makine koruyucu, eğitim-kaza); Takvim'e sertifika hatırlatması; otomatik e-posta için servis hesabı; Firebase eklentisi (bulutta çalışmıyor, bulut verisi için ekran görüntüsü iste).

## Kalıcı düzenler
- Aylık kimyasal Excel: kullanıcı Drive "EMS Excel" klasörüne atar (id 16WSQV8I0Zsva86vxM4ZHxcW0mZ6g36XT) → `kimyasal/` + manifest (ayrıntı: `docs/MODULLER.md`).
- Takvim: her ayın 1'i 09:00 "Excel'i klasöre at". Rutin "EMS aylık bakım" (trig_01HqMkBTdsu7Hm44aSWK7mXd): her ayın 2'si 07:47, Excel + 3 site kontrolü.
- Arapça (arapca) ve nscstr özetleri: arşivde "17.11.2026" ve "Arapça" kayıtları.

## Son notlar (en yeni üstte)
- 19.12.2026: NSCS logo yazımı "SÜRDÜRÜLEBİLİRLİK" düzeltildi (TR logolar; eski alt yazılı NSCS LOGO*.png, og-image-v6, tanitim arac logosu, e-posta imzaları). Yeni main logoları (NQP) zaten temizdi. Commit yok (depo logolar hariç). Yedek: Documents\NSCS_logo_yedek_eski_yazim. Outlook: eposta-imza\Outlook_imza_duzelt.cmd çalıştırılacak.
- 19.12.2026: İLETİŞİM KURALI (kullanıcı): her sitede ve portalda iki adres `info@nscstr.com` + `abdullah.baydogan@nscstr.com`, iki numara `+20 120 640 37 42` + `+90 542 417 77 14`. Eski +90 533 ve hotmail kaldırıldı. Admin/giriş e-postaları değişmez.
- 2026-12-03: Çeviri anahtarı DENENDİ: başka siteden ve adressiz 403, siteden 200 → kısıtlama zaten var, tekrar önerme. Açık kalan tek ek önlem: Google'da günlük karakter sınırı (isteğe bağlı).
- 2026-12-03: NQMS: 20 yeni NSCS form taslağı + tela talimatı bölüm adımlarına bağlandı (`QMS_YENI_TASLAK`; yeni taslak eklemek = bu listeye satır). El Kitabı belge no NSCS.QA.EK.01.01. El Kitabı PDF: komut satırı yazdırması çalışmıyor, CDP `Page.printToPDF` ile üret.
- 2026-12-03: Yeni NSCS form taslaklarına Taslak → Onayda → Onaylı düğmeleri (bölüm sayfası + Doküman Dizini); toplu onay formları kapsamaz. İş Akış Şeması Formu Yönetimin Gözden Geçirmesi'nde kalacak (kullanıcı kararı).
- 2026-12-03: Kullanıcı isteğiyle 20 yeni NSCS formu bir kerelik otomatik "Onaylı" (_qmsYeniFormOnayMaybe; yönetici KYS'yi açınca).
- 14.12.2026: Alt logo sırası (NSCS GROUP, .nb-sira): arka plansız, adlı; Quality Portal logosu turuncu kare siyah N + beyaz QP + onay. Aynı sıra arapca ve nscstr/rehber sayfalarında da kullanılır.
- 14.12.2026: Portaldaki eski nscs logosunun hepsi (img/logo, logo-alt, rapor logoları, sekme simgesi, og-image-v7) yeni NQP + QUALITY ASSURANCE PORTAL logosu oldu (kullanıcı emri). Word/Excel belge ve formların içindeki logo değişmedi.
- 14.12.2026: Ana logo (img/logo, logo-alt 900x700) büyütüldü; alt logo yazıları dört sitede tek tip (11px/800, baş harf büyük).
- 15.12.2026: PDF'lerde de eski EMS Eroğlu logosu yeni NQP oldu: organik/tabelalar (50 PDF, beyaz kutulu RGB logo → koyu yazılı yeni), kalite el kitabı kapağı (beyaz yazılı sürüm), organik ZIP yenilendi (ORG_ZIP_V 20261215a). Kırık İğne PDF+PNG de yapıldı (doğrulandı). PDF alt yazısı "EMS Eroğlu Manufacturing Studio" YALNIZ üretici kaynaklarında (araclar/organik_*_uret.js) NSCS yapıldı; PDF dosyaları yeniden üretilmedi (playwright çalıştırılmadı).
- 15.12.2026: 19 A3 organik tabela PDF'inin (Tabela_*, A3_Tumu) sağ alt yazısı 'EMS Eroğlu...' üstü sayfa kenar renginde bantla kapatılıp 'NSCS Textile Consulting · www.nscstr.com' yazıldı (pypdf bindirme; yeniden çalıştırma: çift bindirir!). Araba etiketi/tabela + refakat kartında EMS Eroğlu yazısı HÂLÂ duruyor (zemin rengi belirsiz). Playwright kullanıcı izniyle kuruldu (scratchpad/pw); araclar/organik_*_uret.js bu PDF'lerin güncel tasarımını üretmiyor.
- 15.12.2026: Organik PDF alt yazısı 'NSCS Consulting · www.nscstr.com' ('Textile' kaldırıldı, kullanıcı emri): 19 A3 tabela + araba etiketi/tabela (8) + refakat kartı bindirmeyle (pypdf+playwright, yeniden çalıştırma çift bindirir). Asma tabelalarda alt yazı yok.
- 15.12.2026: BELGE KODU ÖNEKİ NQP (kullanıcı emri 'bütün kodlar NQP ile başlamalı'): 507 docx/xlsx metnindeki NSCS./EMS. kodları (7580) NQP. yapıldı (dosya adı, manifest kodu, refs.json anahtarı, bulut anahtarı EMS. KALIR; rev '-nqp2'); site ekran kuralı (_nscsBrandFix) EMS/NSCS kod → NQP, EMS/OHS → NQP; Doküman Dizini araması NQP.xx de bulur; belge_senkron NQP kabul eder (sorun 0). KALDI: PDF'lerdeki kodlar (kitapçık 3x346, refakat 4, kırık iğne 5), PDF raporları/Excel dışa aktarma metinlerindeki kodlar, taslak form liste anahtarları NSCS. kalır.
- 15.12.2026: Kalite El Kitabı PDF (TR/EN/AR) + web_*.html yeniden üretildi: kodlar NQP (üretici çıktısında nq() ile; iç anahtarlar NSCS. kalır), kapak logosu NQP beyaz (logo_koyu_zemin.png). ÜRETİM: NEW_COVER=1 node araclar/kitapcik/uret.js <klasör>; PDF: playwright page.pdf (preferCSSPageSize). Eski PDF ile metin birebir aynı doğrulandı. KALDI: Refakat kartı (4) + Kırık İğne (5) PDF kodları.
- 15.12.2026: Refakat kartı (4) + Kırık İğne (1) PDF kodlarının 'EMS' öneki bindirmeyle NQP yapıldı (glif konumundan; yeniden çalıştırma çift bindirir). KALDI: Kırık İğne alt şeridi 'EMS.QA.PRO.02.07 · EMS.QA.TL.02.02' (PDF'te metin olarak bulunamadı) ve .png.
- 15.12.2026: PDF tabela/etiket/refakat logosu büyütüldü (kareye yakın kutu için üstte büyük kare + 2 satır yazı; araç scratchpad pdf_yigin.py: 960x770 RGB ve 1045x822 RGBA görselleri değiştirir). Kullanıcı: önceki hâli çok küçüktü.
- 15.12.2026: PDF tabela logoları GOTS boyuna büyütüldü (araç scratchpad pdf_buyut.py: cm matrisi x1.35-1.4, sağ kenar+dikey orta sabit; Kırık İğne sol kenar sabit). KALDI: Kırık İğne alt şerit/metin EMS kodları; Word/Excel başlık logosu büyütme (kullanıcı 'hepsi önerildiği gibi' dedi).
- 15.12.2026: Sol menüye 'Denim & Yıkama' maddesi (Ür-Ge altı, 👖, nav_denim) + boş sayfa #denim-modal (openDenim/closeDenim, saveLastView 'denim'); içerik kullanıcıdan gelince doldurulacak (kullanıcı: 'boş sayfa, sonra doldururuz').
- 15.12.2026: Denim & Yıkama sayfası 9 sekmeli bağımsız kütüphane oldu (veri/CSS/JS index.html'de #denim-module; foto denim/kot.jpg 192x256 düşük çözünürlük; SAM değerleri sektör referansı, localStorage ems_denim_sam). Kullanıcıdan net foto beklenir.
- 15.12.2026: Denim sayfası fotoğrafı kullanıcının yeni net fotoğrafıyla değişti (denim/kot.jpg 523x1000, Pngtree PNG'den beyaz zeminli kırpma; kutu 150x287). Kırık İğne PDF'te kalan EMS yazıları ve Word/Excel başlık logosu büyütme ÖRNEK olarak kullanıcıya gösterilecek, onaysız uygulanmaz.
- 15.12.2026: Word başlık logosu büyütüldü (326 belge: logo 4,0 cm geniş, satır 1361 twip; OR grubunda logo hücresi 3700; TR belgelerde bozuk a:ext düzeltildi; manifest rev -nqp3; araç scratchpad word_buyut.py). Kırık İğne PDF/PNG'de kalan EMS yazıları NQP/NSCS Consulting oldu. KALDI: Excel formlarda logo büyütme (örnek gösterilecek).
- 15.12.2026: Denim 'Operasyonlar ve Time Study' sekmesi kullanıcının metnine göre yeniden kuruldu: 4 bölüm (Küçük parça 8–10, Ön beden 10–12, Arka beden 5–6, Montaj 12–15), 34 operasyon + açıklama + makine, bant dengeleme özeti, 28–30/45 notu (SAM'lar sektör referansı; localStorage ems_denim_sam uzunluk değişince sıfırlanır). Görsel sekmesine ham denim (denim/ham.jpg) + yıkanmış yan yana.
- 15.12.2026: Menü simgesi 👖 artık pantolon çizimi (IC.pants, EMO 👖→pants); Denim Tanıtım sayfasındaki anlamsız 'Fotoğraf örnek…' notu kaldırıldı. Excel logo büyütme: formların başlıkları birbirinden çok farklı (103 formda resim yok, bazılarında logo küçük kutuda); örnek hazırlanıyor, onaysız uygulanmaz.
- 15.12.2026: Denim Tanıtım 'Denim türleri' 6'dan 16'ya çıktı; kullanıcı kuralı: her türden TEK örnek (indigo tek kart, stretch tek kart). Veri DN_TYPES.
- 15.12.2026: Excel form başlık logosu büyütüldü (25 form, yalnız NQP logolu + birleşik hücreli olanlar; satır ve logo x1,17–1,35, Excel'de önce/sonra render ile kontrol; araç scratchpad xl_buyut.py; manifest rev -nqp3). Atlananlar: yer yok (logo hücreyi zaten dolduruyor), birleşik hücre yok (7), RPR.04.05 Excel'de açılmadı. Başka firma logolu formlara dokunulmadı.
- 15.12.2026: Denim sekme çubuğu hata düzeltmesi: sağdaki sekmeye tıklayınca çubuk en sola dönüyordu; _dnRender artık scrollLeft'i korur ve etkin sekmeyi görünür tutar (TR/AR, 1100 ve 390 px denendi).
- 15.12.2026: Denim Görsel Kütüphane'ye 5 fotoğraf eklendi (ceket, gri mont, şort, çocuk şort, etek; denim/*.jpg, arka plan beyaza çevrildi, ızgara 4 sütun/mobilde 2). Kullanıcının ilk gönderdiği 5 foto (gömlek, 2 yelek, koyu ceket, şort) dosya olarak gelmedi; tekrar istenecek.
- 15.12.2026: Denim belgeleri yazıldı (taslak, imzasız): SOP EMS.SO.PRO.23.18 reçete/altın numune, 23.19 lazer, 23.20 PP sprey; TL EMS.ÜR.TL.05.16 el sıyırma/whiskers, EMS.ÇV.TL.19.07 yıkama atık su/kimyasal; FRM NSCS.QA.FRM.04.09 reçete kartı, NSCS.QA.FRM.03.17 time study. Denim kumaş kabul/shade band ayrı SOP açılmadı, 23.04'e eklendi (R01; imzalı belge, yeniden onay gerekir). Araç: araclar/denim_belge/uret.py, araclar/form_uret/yeni_formlar_denim.js. Kod çakışması denetimi şart (ÇV.TL.19.05 ve ÜR.TL.05.15 doluydu).
- 16.12.2026: Denim Görsel Kütüphane'den çizilmiş 6 şekil (pantolon anatomisi, dokuma, halka boyama, boyama döngüsü, solma ölçeği, lazer) kullanıcı isteğiyle kaldırıldı; yalnız fotoğraflar kaldı. Yelek fotoğrafı dosya olarak gelmedi; tekrar istenecek.
- 16.12.2026: Denim Görsel Kütüphane'ye denim yelek fotoğrafı eklendi (denim/yelek.jpg). Gömlek, ikinci yelek, koyu ceket ve şort hâlâ dosya olarak gelmedi.
- 16.12.2026: Denim modelleri: Tanıtım ve Görsel Kütüphane'de 8 şeffaf fotoğraf kartı; karta basınca model sayfası (iş akışı, kesilen parçalar, dikim operasyonları, time study + hat dengeleme grafiği, günlük/saatlik adet + hedef için operatör). Veri DN_MODELS/DN_PARTS/DN_OPSX; kot tipi modeller DN_OPS'u (_dnSam) kullanır, rakamlar örnek. Fotoğraflar denim/t/*.webp (kesim: numpy/PIL, çocuk şort elle çizilmiş kontur; pip kurulumu engellendi). Yenilemede aynı yer: saveLastView('denim',{tab,model}).
- 16.12: Denim kot modeline gerçek bant planından örnek time study (45 op, DN_TS; müşteri/model adı yok). Hesap makinesi kutularında imleç hatası giderildi (kutular yeniden çizilmez).
- 16.12: Kayıt her e-postaya açık (firma adresi şartı konsolda ve firestore.rules'ta kaldırıldı; doğrulama + yönetici onayı duruyor). Üyeliği sil: profil silinir, giriş kaydı Firebase konsolundan silinir. proksegypt.com'a Firebase mailleri ulaşmıyor.
- 20.12.2026: Ana sayfa ve ziyaretçi ekranındaki YouTube tanıtımı kaldırıldı; NSCS-QP logolu video (`https://nscstr.com/tanitim-qp.mp4`; her sitenin videosu kendi logosuyla açılır; GitHub Pages yavaş) oynuyor: yalnız ekranda görünürken, sesli (tarayıcı engellerse sessiz), ses düğmesi 3 dilde (kullanıcı isteği).
- 27.12.2026: Alt logolar (NSCS GROUP) dört sitede aynı boyda; Textile logosu img/nscs-t.png, telefonda logolar ikişerli. Sertifikalar: kurum düğmeleri + tek ekran, ileri/geri (app/ana.js NSCS_ZAMAN; yeni belge buraya + sertifikalar/ altına, kimlik bilgisi kapalı; mülakat ve profil raporu konmaz). Ekran şifreleri (27.12): yöneticiye sorulmaz; üyeye Performans, Avans, Ziyaretçi, Eder, Denim açılışında sorulur (_avGate).
