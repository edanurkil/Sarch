# Sarch — Kitap, film ve dizi koleksiyonu

Sarch adı “self archive” ifadesinden gelir: okuduğun kitapları, izlediğin filmleri ve dizileri kişisel arşivinde bir araya getirir. Türkçe arayüzlü bu React uygulaması, hikâyelerini tek yerde saklamanı sağlar.

<p align="center">
  <img src="./screenshots/dashboard.png" alt="Sarch koleksiyon ekranı" width="720" />
</p>

## Geliştirme

Node.js 20.19+ veya 22.12+ gerekir.

```bash
npm install
npm run dev
```

Üretim derlemesini doğrulamak ve yerel önizlemeyi başlatmak için:

```bash
npm run build
npm run preview
```

## Özellikler

- Kitap, film ve dizi ekleme, listeleme, düzenleme ve silme
- Eser türü, durum ve türe göre filtreleme
- Koleksiyon genelinde eser, yazar, yönetmen ve not araması
- Listemde, devam ediyor, tamamlandı, ara verdim ve yarım bıraktım durumları
- 0–10 arası kişisel puan, kişisel notlar ve favoriler
- Yayın yılı, sayfa/süre/sezon bilgisi, izleme platformu ve isteğe bağlı kapak bağlantısı
- Grid/liste görünümleri; başlık, puan, yıl veya eklenme tarihine göre sıralama
- Tamamlanan eser, ortalama puan ve koleksiyon özetleri
- JSON yedeğini dışa aktarma ve yedekten içe aktarma
- Otomatik yerel kayıt; veriler tarayıcıda ve bu cihazda saklanır
- Küçük ekranlara uyumlu arayüz ve klavye erişimi

## Yayına alma

Netlify’da build komutunu `npm run build`, yayın klasörünü `dist` olarak ayarla. Projeyi kendi GitHub hesabında public depoya gönder ve Netlify’a bağla. Yayın bağlantını proje teslim formunda paylaş.
