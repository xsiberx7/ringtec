# Stage 549 — Akademi katalog değişikliği ve ilerleme kurtarma sözleşmesi

- Katalog değişikliği sonrası bilinen ders kimlikleriyle uyuşmayan ilerlemenin mevcut store tarafından reddedildiği senaryo test edildi.
- Değişen katalog ile yükleme/yazma başarısız olsa da ham yerel kayıt korunuyor.
- Önceden alınmış yedek, eski katalog kimlikleriyle store yeniden açıldığında geri yüklenebiliyor.
- Bu aşama, otomatik migrasyonun henüz olmadığını ve katalog değişiminde ilerlemenin geçici olarak okunamayabileceğini açıkça ortaya koyar; sessiz veri silme/migrasyon yapılmamıştır.
- Test kodu GitHub'a kaydedildi. Test, CI ve Android cihaz doğrulaması çalıştırılmadı.

## Test/kanıt
- Sözleşme testi eklendi: katalog değişimi, bozuk/uyumsuz yükleme reddi, depolama kaydının korunması ve yedekten geri dönüş.
- Sonuç: Kod değişikliği kaydedildi; çalışma kanıtı beklemede.
