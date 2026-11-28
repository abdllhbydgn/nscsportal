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
- Yönetici YALNIZ nscstr.com e-postası; ziyaretçi girişi kapalı (`VISITOR_ENTRY_OPEN=false`); renk NSCS turuncusu #FF8000; favicon ince turuncu "n"; Arapça = MISIR lehçesi.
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
- 2026-11-28: Kalite Kontrol ayrı menü DEĞİL, üretim bölümlerinin Üretim Panosu içinde (`QC_DEPT_TABS`, `_qcSectionHtml`): Konfeksiyon/Baskı/Nakış → AQL Muayene; Örgü/Boya → Kumaş Kontrol (4 puan). Her kayıtta `dept`. Kullanıcı kuralı: yeni özellik önce uygun mevcut bölüme, yoksa yeni bölüm; her bölüm önce kullanıcıya gösterilir. Sıradaki: Şikâyet kaydı (Müşteriler ve Denetimler), 8D/5 Neden (bulgu/CAP), FMEA (Üretim Risk Analizleri), DHU (Konfeksiyon panosu), Lab test (Örgü/Boya panosu), Tedarikçi puan kartı. Ayrıntı: `docs/MODULLER.md`. KURAL (kullanıcı, 28.11.2026): her yeni modül/bölümün portaldaki gibi PDF raporu (ve Excel listesi) olmalı, indirilebilir; rapor indirme YALNIZ yönetici; ortak biçim `_pdfHeadHtml` + `_pdfKpiBandHtml` + `_pdfAddSignature` (kalite modülünde `qcPdfOne`, `qfPdfOne`, `qcPdfMonth`, `qcXlsxMonth`). Kalite verisi tam yedeğe girer (`qualityControl`) ve tüm aylarda aranabilir. Ortak kayıt çatısı `QG` (`_qgRegister`): yeni kayıt türü = tanımlayıcı + bölüm listesi; bölüm panosunda kutucuk olarak görünür. Şikâyet ve 8D (`cmp`) eklendi: Konfeksiyon/Baskı/Nakış/Örgü/Boya/İplik. DHU/RFT (`dhu`) eklendi: Konfeksiyon/Baskı/Nakış. Aylık rapor tablolarında sütun genişliği `w` (toplam %100) verilmeli. FMEA (`fmea`) eklendi: tüm üretim bölümleri. Laboratuvar testleri (`lab`) eklendi: tüm üretim bölümleri. Tedarikçi puan kartı (`sup`) eklendi: tüm üretim bölümleri. Kalite Kontrol listesindeki 7 modülün hepsi yayında (AQL, Kumaş 4 puan, Şikâyet/8D, DHU, FMEA, Lab, Tedarikçi). Yardım ve rehber eklendi (kullanıcı isteği): her modül sayfasında açılır ℹ️ kutusu (amaç, neden, adımlar, okuma, örnek, bağlantı, terimler), kutucukta tek cümle, form başında "ne için" notu, pano başlığında 📖 Rehber. Yeni modülde `QC_HELP[anahtar]` (TR/EN/AR) YAZILMALI. Örnek doldur (`QC_EX`, `qcFillExample`): her modül formunda gerçek müşteri adlarıyla dolu örnek; kaydederken onay ister. AQL: formülle hesap (`QC_AQL_SERIES`, Ac = DİZİ[(AQL sırası − 4) + (kod sırası − 8)]), AQL seçimi 1,5 / 2,5 / 4,0 (yaygın) + 0,4 / 0,65 / 1,0 / 6,5, formda 'Formül ve AQL tablosu'. AQL formunda hata kataloğu (sökük dikiş, dikiş hatası…), sınıf önerisi, hata başına en çok 3 fotoğraf ve ürün fotoğrafı; PDF'te görünür. Üretim Raporları'na KUMAŞ bölümü eklendi (`PROD_GROUPS.kumas`: kategoriler kin/kqc/kout; menü Boya'dan sonra; alt bilgi bağlantıları; `nav_prod_kumas`). Kalite Kontrol kutucukları: Kumaş Kontrol (4 puan) ilk sırada + Şikâyet, FMEA, Lab, Tedarikçi (`QC_DEPT_TABS.kumas`). Yeni üretim bölümü eklemek: kategori + PROD_GROUPS + menü + alt bilgi (2 yer) + çeviri + QC_DEPT_TABS. AQL standart tablosu (ISO 2859-1 / ANSI Z1.4, tek örnekleme, NORMAL muayene): `QC_LEVELS` (Tablo 1: S-1…S-4, I, II, III), `_qcStdCell` (Tablo 2-A: Ac dizisi 0,1,2,3,5,7,10,14,21 + oklar), `_qcPlan(lot, aqls, level)`. Formda seviye + AQL (yalnız 1,5 / 2,5 / 4,0; muayenenin başında seçilir) + hazır set (Standart / Sıkı / Gevşek) seçilir; sınırlar `#qc-lim`'de anında görünür; `qcStdTable` standart tabloları açar. Kayıtta `lvl`, `ac`, `re`, `aql`; rapor 'Kontrol esası' satırı, kabul edilebilir hata / ret adedi ve karar gerekçesi yazar. Sıkılaştırılmış / azaltılmış muayene YOK. Eski kayıtlar seviye II sayılır. AQL artık kullanıcının 'AQL PLANI' tablosuna göre (aql_core: `QC_AC_SEQ` 0,1,1,2,3,5,7,10,14,21; `_qcAc`, `_qcSevCi`, `_qcPlan`): parti → kod harfi (Genel II) → numune; Sıkılık Normal / Gevşek (1 kod harfi küçük, en az 8) / Sıkı (1 kod harfi büyük, en az 5); majör ve minör aynı numune; AQL yalnız 1,5 / 2,5 / 4,0. Tablonun 45 satırı (3 sıkılık x 15 parti aralığı, AQL 2,5/4,0) birebir doğrulandı. `qcStdTable` = AQL planı tablosu (seçili parti ve sıkılık işaretli). Kayıtta `lvl` N/G/S; eski kayıtlarda II vb. görünür.
- 2026-11-23: Token tasarrufu: eski HAFIZA → `HAFIZA_ARSIV.md`; CLAUDE.md'den Ür-Ge/Kimyasal/Ziyaretçi bölümleri `docs/MODULLER.md`'ye taşındı, eski satır numaralı dosya haritası kaldırıldı (index.html ~86.000 satır). Site dışı işler: şeffaf/HD kaşe, Arapça iş sözleşmesi düzenleme (Word+PDF).
- 2026-11-22: Admin Paneli'nde "Yasal Dökümanlar" (`legalDocs`, `_ahubOpenLegalDocs`): Prosedürler'deki "yasal/legal" klasörleri orada açılır, Prosedürler listesinden gizlenir (veri taşınmadı). Şirket Profili Admin Paneli'nde, sol menüde yok.
- 2026-11-21: Sertifikalar = 23 kişisel sertifika (`sertifikalar/`, kimlik no/barkod/QR gizli); Hakkımızda'da "EMS" geçmemeli; Mısır+Türkiye saatleri (Arapça Öğren, nscstr).
- 2026-11-19: Büyük ekranlarda otomatik ölçekleme `<style id="ems-autofit">` (≥1700px zoom); yeni vh/vw yazarken `calc(N * var(--vh|--dvh|--vw))` biçimini kullan.
