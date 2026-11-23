import { validateAcademyCourse } from '../core/academy.mjs';

const maintenanceCourse = validateAcademyCourse({
  courseId: 'COURSE-MAINTENANCE-EDU-01',
  title: 'Tekstil makinelerinde bakım ve temizlik eğitimi',
  summary: 'Bakım türleri, güvenlik, temizlik etkileri, periyodik bakım planlarının kaynakla doğrulanması ve makine parçalarının işlevlerini eğitim amaçlı tanıtır.',
  category: 'MACHINERY_REFERENCE',
  level: 'BEGINNER',
  status: 'DRAFT',
  modules: [{
    moduleId: 'MODULE-MAINTENANCE-EDU-01',
    title: 'Bakım yaklaşımı ve güvenli farkındalık',
    lessons: [
      { lessonId: 'LESSON-MAINTENANCE-01', title: 'Bakım türleri', learningObjectives: ['Önleyici, düzeltici, planlı ve durum bazlı bakım kavramlarını ayırt etmek.', 'Bakımın güvenilirlik ve ürün kalitesi üzerindeki genel etkisini açıklamak.'], contentBlocks: [{ type: 'TEXT', body: 'Bakım yaklaşımları; arızayı önleme, belirtiyi izleme veya arıza sonrası değerlendirme gibi farklı amaçlar taşır. Terimler ve uygulama kapsamı makine, üretici ve işyeri koşullarına göre değişebilir.' }, { type: 'CAUTION', body: 'Bu ders uygulama adımları, makine sökümü veya müdahale talimatı içermez. Makineye müdahale yalnızca yetkili personel, üretici dokümanı ve güvenli enerji izolasyonu prosedürleri kapsamında yapılır.' }], estimatedMinutes: 15 },
      { lessonId: 'LESSON-MAINTENANCE-02', title: 'Temizlik, periyotlar ve parçaların işlevi', learningObjectives: ['Lif ve toz birikiminin ekipman ve ortam üzerindeki genel etkilerini tanımak.', 'Periyodik bakım planlarının model ve üretici dokümanına bağlı olduğunu açıklamak.', 'Makine parça adlarının model bazında doğrulanması gerektiğini kavramak.'], contentBlocks: [{ type: 'TEXT', body: 'Temizlik ve bakım konusu makine ailesi, model, malzeme, çevre ve üretici tarafından tanımlanan koşullara bağlıdır. Günlük, haftalık veya aylık başlıklar yalnızca eğitimde sınıflandırma örneğidir; gerçek periyot ya da görev listesi değildir.' }, { type: 'KNOWLEDGE_REFERENCE', body: 'Parça adları ve işlevleri yalnızca doğrulanmış model kaynaklarıyla ilişkilendirilecek; genel bileşen isimleri belirli bir modele otomatik atanmayacaktır.' }, { type: 'CAUTION', body: 'Enerji izolasyonu, koruyucular, kimyasallar, basınçlı sistemler veya hareketli parçalarla ilgili gerçek müdahaleler için bu eğitim özeti kullanılmaz; yetkili uzman ve üretici dokümanı gerekir.' }], estimatedMinutes: 20 }
    ]
  }]
});

const labCourse = validateAcademyCourse({
  courseId: 'COURSE-TEXTILE-LAB-EDU-01',
  title: 'Tekstil laboratuvarı işleyişi ve test prensipleri',
  summary: 'Laboratuvar organizasyonu, numune ve kondisyonlama kavramları, cihaz prensipleri, ölçüm belirsizliği ve rapor yorumlama üzerine eğitim.',
  category: 'QUALITY_TESTING',
  level: 'BEGINNER',
  status: 'DRAFT',
  modules: [{
    moduleId: 'MODULE-TEXTILE-LAB-EDU-01',
    title: 'Laboratuvar temelleri',
    lessons: [
      { lessonId: 'LESSON-TEXTILE-LAB-01', title: 'Laboratuvar düzeni ve ölçüm güvenilirliği', learningObjectives: ['Laboratuvar iş akışının temel kavramlarını tanımak.', 'Numune, koşullandırma, kalibrasyon ve ölçüm belirsizliği terimlerini açıklamak.'], contentBlocks: [{ type: 'TEXT', body: 'Eğitim amaçlı laboratuvar akışı; yöntem seçimi, numune kimliğinin örnek olarak ele alınması, uygun ortam koşullarının kavramsal kontrolü, cihaz prensibi, sonuç değerlendirme ve raporlama başlıklarını kapsar. Bu uygulama gerçek numune veya kullanıcı kaydı tutmaz.' }, { type: 'CAUTION', body: 'Gerçek test, cihaz kullanımı, kimyasal işlem veya numune hazırlama burada tarif edilmez. Güncel standardın tam metni, cihaz üreticisi, laboratuvar güvenlik kuralları ve yetkin gözetim gereklidir.' }], estimatedMinutes: 18 },
      { lessonId: 'LESSON-TEXTILE-LAB-02', title: 'Test aileleri ve sonuçların yorumlanması', learningObjectives: ['Lif, iplik, kumaş ve renk testlerinin örnek ailelerini ayırt etmek.', 'Sonucun yöntem, numune, koşullar ve standardın sürümüyle birlikte yorumlanması gerektiğini kavramak.'], contentBlocks: [{ type: 'TEXT', body: 'Örnek test aileleri: lif özellikleri; iplik numarası, mukavemet ve düzgünsüzlük; kumaş gramajı, kalınlık, dayanım, pilling ve geçirgenlik; renk ve haslık değerlendirmeleri. Bu liste test prosedürü veya kabul kriteri değildir.' }, { type: 'KNOWLEDGE_REFERENCE', body: 'Üniversite tekstil mühendisliği laboratuvar dersleri, test cihazı tanıtımları ve kalite kontrol müfredatı bu eğitim başlıkları için kaynak adaylarıdır. Her teknik yöntem kaynak ve sürüm bazında ayrıca doğrulanmalıdır.' }], estimatedMinutes: 20 }
    ]
  }]
});

export const MAINTENANCE_LAB_COURSES = Object.freeze([maintenanceCourse, labCourse]);
