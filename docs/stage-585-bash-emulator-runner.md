# Stage 585 — Android emulator orchestration Bash kabuk düzeltmesi

## Bulgu
Stage 583 GitHub Actions günlüğünde Android emülatörünün 797 saniyede açıldığı görüldü. Test orkestrasyonu başlamadan önce runner, çok satırlı betiği `/usr/bin/sh -c` ile çalıştırdı ve `mapfile` / Bash dizileri içeren fonksiyon bloğunda `Syntax error: end of file unexpected (expecting "}")` hatası verdi. Dolayısıyla instrumentation testleri hiç başlamadı; önceki genel JUnit özeti bu çalıştırmada süreç kalıcılığı kabulü sağlamaz.

## Değişiklik
- Emülatör test orkestrasyonu `scripts/run-android-process-persistence.sh` dosyasına taşındı.
- Workflow, emulator runner `script` alanında tek komutla `bash scripts/run-android-process-persistence.sh` çağırır.
- Script Bash shebang ve `set -euo pipefail` kullanır; normal suite, seed, force-stop/cold-launch ve verify sırasını korur.
- Stage 583 contract testi artık workflow'un açık Bash çağrısını ve ayrı script içindeki sıralamayı denetler.

## Kabul ölçütleri
1. Node contract testleri geçer.
2. Android debug/release derlemeleri geçer.
3. Emülatör adımı scripti Bash ile çalıştırır ve üç instrumentation çağrısı tamamlanır.
4. Üç ayrı JUnit rapor grubu beklenen testcase'leri içerir; doğrulayıcı PASS verir.
5. APK içerik kontrolü geçer.
6. Fiziksel cihaz kabulü ayrıca yapılır.

## Kanıt durumu
Stage 583 günlüğü kabuk hatasının doğrudan kanıtıdır. Stage 585 kodu CI'da yeniden çalıştırılmadan emülatör veya süreç kalıcılığı PASS ilan edilmez. Ara APK/ZIP teslim edilmez; PR birleştirilmez.
