# Uygulama Ana Yapısı

Bu klasör uygulamanın ana giriş,
navigasyon ve ekran yönetimini içerir.

## Alt bileşenler
- main.js
- navigation.js
- configuration.js


## Textile Academy
- Ders, modül, değerlendirme ve yetkinlik katalogları eğitim amaçlıdır.
- Ders tamamlama işaretleri `src/core/academy-progress.mjs` üzerinden yerel depolamaya yazılır.
- Öğrenme ilerlemesi cihaz dışına gönderilmez ve çalışan performans kaydı değildir.
- İlerleme ekranından işaretler geri alınabilir veya tüm yerel ilerleme sıfırlanabilir.

## Offline
- Android paketi `src/app` ve `src/core` kaynaklarını WebView assets içine kopyalar.
- PWA service worker, uygulama girişinden import edilen yerel modülleri cache listesinde tutar.

- `glossary-sources.js`: sözlük terimlerine bağlanan, kapsam/erişim notları bulunan kaynak adayları. Aday kaynak bağlantısı REVIEWED onayı değildir.
