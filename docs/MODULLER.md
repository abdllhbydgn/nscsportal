# Modül notları (CLAUDE.md'den taşındı, içerik aynı)

İlgili modül üzerinde çalışırken oku: Ür-Ge/Ar-Ge, Kimyasal tüketim Excel'i, Ziyaretçi Kayıt.

## Ür-Ge - Ar-Ge Departmanı (kullanıcı isteği, 17-19.10.2026)
- Adı "Ür-Ge - Ar-Ge Departmanı" (kullanıcı kararı; ürün geliştirme = Ür-Ge, araştırma ve geliştirme = Ar-Ge; her projede `kind`: urge|arge, aşamaları farklı: `URGE_STAGES` / `ARGE_STAGES`; Ar-Ge alanları: hedef, bütçe, hibe, patent, sonuç). Sol menüde Yönetim Merkezi'nin altında "Ür-Ge - Ar-Ge Departmanı" düğmesi (`nav_urge`, `openUrge`); sayfa `#urge-modal` (qa-dept-overlay), kod/CSS `<script id="urge-module">` + `<style id="urge-css">` (index.html, cert-hub-modal'ın hemen üstü / ems-scroll-top düğmesinin üstü).
- Veri: bulutta AYRI `urge` belgesi (`urgeProjects`, `urgeSamples`, `urgeTests`); fotoğraf `_saveDocFileData("urge", id, "photo"/"photo2"/"photo3")`. Yetki: Kullanıcı Yönetimi'nde "Ür-Ge" kapsamı (`DEPARTMENT_SCOPES` key `urge`, `_REC_POLICY.urge*`); giriş yapan herkes görür, kapsamı olan/ yönetici düzenler (personel değişikliği/silme onaya düşer).
- Sekmeler: Pano, Projeler (aşama: Fikir→Tasarım→Numune→Test→Müşteri Onayı→Üretime Hazır→Tamamlandı), Numuneler (tur R1,R2; Revize→Yeni Tur), Testler, Raporlar (PDF `urgeDownloadPDF`, Excel `urgeDownloadXlsx`). Ür-Ge verisi yedeğe dahildir (`_extraBackupFields` / `_restoreExtraBackupFields`).

## Kimyasal tüketim Excel'i (her ay)
- Kullanıcının aylık dosyası "Monthly Consumption" biçimidir: malzeme başına 1 satır, A–I kimlik + açılış, her gün 6 sütun (Opening, Received, To Prod., Returned, Consum., Closing). `_chemImportMonthlyWide` okur; ay/yıl başlıktan alınır; o ayın kayıtları dosyadaki son hâlle değiştirilir.
- Mantık: Tüketim = Üretime çıkış − İade; Kapanış = Açılış + Giriş − Tüketim; ay sonu stok = sonraki ay başı (tutarsızlık uyarılır).
- **Kullanıcı yeni aylık Excel verdiğinde:** dosyayı `kimyasal/` klasörüne `YYYY-AA_Baski_Kimyasal_Tuketim.xlsx` adıyla koy, `kimyasal/manifest.json`'a `{file, period, rev}` ekle (aynı ay güncellenirse `rev` değiştir). Site admin açılışında `_chemAutoImportMaybe` ile otomatik içe aktarır; işlenen dosyalar bulutta `chemExcelRevs`.
- Ay geçişi uzlaştırması `_chemReconcile`: ay başı sayım > önceki ay sonu → o ayın 1'inde giriş (`chemadj_in_*`); eksik → önceki ayın son günü kullanım (`chemadj_out_*`); sonradan eklenen malzemenin ilk stoğu giriş; ayın listesinde olmayan malzeme o ay 0 (`chemabs_*`).
- Gömülü `defaultChemicalMaterials/Records` (Ağustos–Eylül) buluta yalnız `CHEM_SEED_V` değişince bir kez yazılır; bu sabiti gereksiz değiştirme (bulut kimyasal verisini sıfırlar).
- Ana sayfa kartları, tüketim ekranı ve rapor aynı dönemi (`_chemSelectedPeriod`) kullanır; aylık seri (Ağustos→) rapor, ekran ve PDF'te gösterilir.

## Ziyaretçi Kayıt (kullanıcı isteği, 27.10.2026)
- Sol menüde Ür-Ge'nin altında "Ziyaretçi Kayıt" (`nav_visitor`, `openVisitor`); sayfa `#visitor-modal`, kod/CSS `<script id="visitor-module">` + `<style id="visitor-css">` (index.html, ems-scroll-top düğmesinin üstü). Form = EMS.İD.FRM.03.01 (Ziyaretçi/Tedarikçi Güvenlik Bilgilendirme) sitede doldurulur: ziyaretçi bilgileri, amaç, 7 güvenlik kuralı onayı, parmak/fare imzası, çıkış saati tek tıkla; Bugün + Kayıtlar sekmeleri, Excel/PDF, kişi başı form PDF'i (`vzPrintForm`).
- Veri: bulutta AYLIK belgeler `visitors_YYYY_MM` (alan `visits`; 1 MB sınırı için aylık bölündü); imza resim değil küçük çizgi dizisi (`_vzEnc/_vzDec`). `_REC_POLICY` YOK (güvenlik görevlisi çıkış saatini onaysız yazar); silme yalnız admin (Firestore kuralları da personele silme vermez). Yetki: Kullanıcı Yönetimi'nde "visitor" kapsamı (`DEPARTMENT_SCOPES`) veya admin; yetkisiz kişi sayfayı göremez (kimlik no KVKK).
- Metinlerde " / " kullanma (site iki dilli ayırıcı kesiyor): "ve/veya" yaz.

## Kalite Kontrol (kullanıcı isteği, 28.11.2026)
- Ayrı menü maddesi YOK: muayeneler ilgili üretim bölümünün Üretim Panosu içinde (`renderProdGroup` → `_qcSectionHtml`). Konfeksiyon, Baskı, Nakış → AQL Muayene; Örgü, Boya → Kumaş Kontrol (4 puan). Bölüm eşlemesi: `QC_DEPT_TABS`. Kod/CSS: `<script id="qc-module">` + `<style id="qc-css">` (index.html, Ziyaretçi Kayıt modülünün hemen altında).
- Veri: AYLIK bulut belgeleri `qc_aql_YYYY_MM` ve `qc_fab_YYYY_MM` (alan `items`; her kayıtta `dept` = PROD_GROUPS anahtarı). Yetki kapsamı `qc` (Kullanıcı Yönetimi) veya yönetici; silme yalnız yönetici. Yedek (`exportBackup`) belgeleri tek tek adla alır: bu belgeler henüz yedeğe girmiyor (Ziyaretçi Kayıt gibi).
- AQL: ISO 2859-1 tek örnekleme, normal muayene, Genel Seviye II (`_qcPlan`: kod harfi → n; kabul sayısı dizisi 0,1,2,3,5,7,10,14,21 AQL sütununa göre kayar; ok kuralı = n kayması; kritik her zaman Ac=0). Numune n = majör/minör planlarının büyüğü.
- Kumaş: 4 puan (ASTM D5430): puan = 1·a + 2·b + 3·c + 4·d; 100 yd² başına = puan × 3600 / (boy yd × en inç); parti ortalaması alan ağırlıklı. Sınır varsayılan 40. Yard başına en fazla 4 puan kuralı uygulanmıyor (yard bazlı kayıt yok).
- Yeni sekme/bölüm eklemek: `QC_TABS` + `QC_DEPT_TABS` satırı; yeni sekme `render` işlevi `_qcUI.dept` ile süzmeli (`_qcInDept`).
- Raporlar (yalnız yönetici indirir): tek muayene PDF (`qcPdfOne`, `qfPdfOne`; formdaki 📄 PDF), aylık bölüm PDF (`qcPdfMonth`; Pareto dahil) ve aylık Excel (`qcXlsxMonth`); düğmeler sekme başlığında ve bölüm panosunda. Dosya adı `NSCS_AQL_Muayene_*`, `NSCS_Kumas_Kontrol_*`. Tablolarda sütun genişliği sabit olmalı (900 px sayfadan taşmasın).
- Geriye dönük: sekme başlığında "🔎 Tüm aylarda ara" (`_qcSearchHtml`; son 36 ay get ile okunur; metin, tarih, sonuç ve tür süzgeci; sonuçlar PDF/Excel: ay yerine `"arama"`). Yedek: `exportBackup` içinde `backup.qualityControl` (`_qcBackupData`: tüm qc_aql_* ve qc_fab_* belgeleri); geri yükleme `_qcRestoreBackup` mevcut kaydı SİLMEZ ve ezmez, id'ye göre yalnız eksikleri ekler.
