# BURTEKS-AI Android kabuğu

- Native Android Activity, güvenli WebViewAssetLoader origin'i üzerinden yerel uygulama dosyalarını açar.
- Web arayüzü ve ortak hesaplama çekirdeği derleme sırasında src/app ve src/core klasörlerinden Android assets içine kopyalanır.
- JavaScript ve DOM storage açıktır; file access ve cleartext network kapalıdır. Content URI erişimi yalnızca kullanıcı tarafından SAF dosya seçicisinden seçilen JSON içe aktarma dosyası için kullanılır.
- Bu kabuk henüz uzak API veya kullanıcı hesabı bağlantısı kurmaz.
- Debug APK Android Studio/Gradle ile üretilebilir; imzalı dağıtım paketi ayrıca yapılandırılacaktır.
