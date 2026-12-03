---
name: rapor-kontrol
description: İndirilen PDF raporlarını uydurma veriyle üretip ay, dil ve bozuk değer hatalarını arar. Kullanıcı "rapor kontrolü yap", "raporlarda hata var mı" dediğinde ve index.html içinde rapor/PDF kodu değiştiğinde yayından önce kullan.
---

# Rapor kontrolü

```bash
node araclar/rapor_kontrol/kontrol.js                    # Türkçe, ~2-3 dk
node araclar/rapor_kontrol/kontrol.js --diller tr,en,ar  # üç dil, ~8 dk (uzun: arka planda çalıştır)
node araclar/rapor_kontrol/kontrol.js --sayfa _tmp/baska_index.html
```

Çıkış kodu: 0 hata yok, 1 hata bulundu, 2 kontrol çalışamadı. Boru (`| cut`) çıkış kodunu gizler.

## Neye bakar
- Rapor dosyası oluşuyor mu
- Rapor biten son ayı yazıyor mu, bitmemiş ay giriyor mu (Üretim raporunda ay bakılmaz)
- `undefined`, `NaN`, `null` gibi bozuk değerler, bölünen sıra numarası, İngilizce kelimede noktalı İ, konsol hatası
- `?` satırları: başka dilde kalmış olabilecek yazılar; gözle bakılır (marka adları normaldir)

## Neye bakmaz
- Sayfa düzeni (taşma, kesilme, imza yeri): bunun için raporu görsel olarak ayrıca kontrol et
- Gerçek veri: buluta bağlanmaz, uydurma kayıt kullanır

## Yeni rapor eklenince
`araclar/rapor_kontrol/sayfa.js` içindeki `RAPORLAR` listesine bir satır ekle: `[ad, çalıştıran işlev, ay denetlensin mi]`.
