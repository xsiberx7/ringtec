import { validateAcademyCourse } from '../core/academy.mjs';
import { validateAcademyGlossaryLinks } from '../core/academy-glossary-links.mjs';
import { TEXTILE_GLOSSARY } from './glossary-catalog.js';

const draftCourse = validateAcademyCourse({
  courseId: 'COURSE-TEXTILE-CALC-01',
  title: 'Tekstil Hesaplamalarına Giriş',
  summary: 'Formula Engine aday hesaplarını, giriş değişkenlerini ve varsayım/uyarı okumayı tanıtan taslak öğrenme planı.',
  category: 'TEXTILE_CALCULATIONS',
  level: 'BEGINNER',
  status: 'DRAFT',
  modules: [
    {
      moduleId: 'MODULE-FORMULA-01',
      title: 'Formula Engine temelleri',
      lessons: [
        {
          lessonId: 'LESSON-FORMULA-01',
          title: 'Hesaplama girdisi ve çıktısı',
          learningObjectives: [
            'Bir hesaplama için gerekli giriş alanlarını tanımak.',
            'Teorik çıktı ile doğrulanmış üretim sonucu arasındaki farkı açıklamak.'
          ],
          contentBlocks: [
            {
              type: 'TEXT',
              body: 'Bu taslak ders, bir hesaplama aracına sayısal giriş verilmesini ve dönen çıktının okunmasını tanıtır.'
            },
            {
              type: 'CAUTION',
              body: 'Formula Engine çıktıları engineering_candidate niteliğindedir; tek başına üretim kararı veya talimatı değildir.'
            }
          ],
          estimatedMinutes: 15
        },
        {
          lessonId: 'LESSON-FORMULA-02',
          title: 'İplik numarası ve uzunluk hesaplama adayları',
          learningObjectives: [
            'İplik numarası dönüşüm ekranının giriş ve çıktı alanlarını ayırt etmek.',
            'İplik uzunluğu tahmininin varsayımlarını tanımak.'
          ],
          contentBlocks: [
            {
              type: 'FORMULA_REFERENCE',
              body: 'Bu taslak ders count_conversion ve yarn_length_candidate formül adaylarını tanıtır; sayısal örnekler kaynak incelemesi tamamlandıktan sonra eklenecektir.'
            }
          ],
          estimatedMinutes: 20,
          prerequisiteLessonIds: ['LESSON-FORMULA-01']
        }
      ]
    },
    {
      moduleId: 'MODULE-FABRIC-01',
      title: 'Kumaş hesaplama adayları',
      lessons: [
        {
          lessonId: 'LESSON-FABRIC-01',
          title: 'Gramaj, alan ve teorik kütle',
          learningObjectives: [
            'Kumaş gramajı hesaplama alanlarını tanımak.',
            'Alan ve gramajdan türetilen teorik kütle çıktısını yorumlamak.'
          ],
          contentBlocks: [
            {
              type: 'FORMULA_REFERENCE',
              body: 'Bu taslak ders fabric_gsm_candidate, fabric_area_candidate ve fabric_mass_candidate formül adaylarını tanıtır.'
            },
            {
              type: 'CAUTION',
              body: 'Numune, ölçüm toleransı ve temsil edicilik koşulları değerlendirilmeden hesap sonucu doğrulanmış ürün özelliği sayılmaz.'
            }
          ],
          estimatedMinutes: 20
        }
      ]
    }
  ]
});


const textileOverviewCourse = validateAcademyCourse({
  courseId: 'COURSE-TEXTILE-FLOW-01',
  title: 'Tekstil Üretim Zincirine Genel Bakış',
  summary: 'Elyaftan ipliğe, kumaş oluşumundan terbiye ve test aşamalarına uzanan tekstil değer zincirini kavramsal düzeyde tanıtan taslak ders programı.',
  category: 'TEXTILE_FUNDAMENTALS',
  level: 'BEGINNER',
  status: 'DRAFT',
  modules: [
    {
      moduleId: 'MODULE-TEXTILE-FLOW-01',
      title: 'Tekstil ürününün oluşum aşamaları',
      lessons: [
        {
          lessonId: 'LESSON-TEXTILE-FLOW-01',
          relatedTermIds: ['GLOSSARY-FIBER', 'GLOSSARY-YARN', 'GLOSSARY-WOVEN', 'GLOSSARY-KNIT'],
          title: 'Tekstil değer zincirine giriş',
          learningObjectives: [
            'Elyaf, iplik, kumaş ve nihai tekstil ürünü kavramlarını birbirinden ayırmak.',
            'Tekstil ürünlerinin farklı üretim yolları izleyebileceğini açıklamak.'
          ],
          contentBlocks: [
            {
              type: 'TEXT',
              body: 'Tekstil ürünleri çoğunlukla lifsi ham maddelerden başlayan ve farklı ara ürünlerden geçebilen bir değer zincirinde ele alınır. Ürüne göre bazı aşamalar değişebilir, birleşebilir veya hiç kullanılmayabilir.'
            },
            {
              type: 'CAUTION',
              body: 'Bu genel akış tek bir fabrikanın zorunlu üretim sırası değildir. Ürün türü, malzeme ve üretim teknolojisi süreç akışını değiştirir.'
            }
          ],
          estimatedMinutes: 15
        },
        {
          lessonId: 'LESSON-TEXTILE-FLOW-02',
          relatedTermIds: ['GLOSSARY-FIBER', 'GLOSSARY-FILAMENT', 'GLOSSARY-YARN', 'GLOSSARY-PLY-YARN', 'GLOSSARY-TWIST', 'GLOSSARY-TEX', 'GLOSSARY-NE', 'GLOSSARY-NM'],
          title: 'Elyaf ve iplik kavramları',
          learningObjectives: [
            'Elyafın tekstil yapısındaki rolünü açıklamak.',
            'İplik yapısının sonraki kumaş oluşum aşamasına nasıl ara ürün sağladığını kavramak.'
          ],
          contentBlocks: [
            {
              type: 'TEXT',
              body: 'Elyaf, iplik ve filament terimleri tekstil malzemesinin farklı yapı düzeylerini anlatır. İplik; kesikli liflerden, sürekli filamentlerden veya bunların farklı birleşimlerinden oluşabilir.'
            },
            {
              type: 'KNOWLEDGE_REFERENCE',
              body: 'Lif sınıflandırmaları ve iplik yapıları ayrı kaynak incelemesi tamamlanacak derslerde ayrıntılandırılacaktır.'
            }
          ],
          estimatedMinutes: 20,
          prerequisiteLessonIds: ['LESSON-TEXTILE-FLOW-01']
        },
        {
          lessonId: 'LESSON-TEXTILE-FLOW-03',
          relatedTermIds: ['GLOSSARY-WOVEN', 'GLOSSARY-WARP', 'GLOSSARY-WEFT', 'GLOSSARY-KNIT', 'GLOSSARY-LOOP'],
          title: 'Kumaş oluşum yöntemlerine genel bakış',
          learningObjectives: [
            'Dokuma ve örme kumaş yapılarını kavramsal olarak ayırt etmek.',
            'Kumaş yapısının kullanım amacına göre değişebileceğini açıklamak.'
          ],
          contentBlocks: [
            {
              type: 'TEXT',
              body: 'Dokuma kumaşlarda iplik sistemleri kesişerek yapı oluşturur. Örme kumaşlarda ilmek yapıları temel rol oynar. Her iki ana yaklaşımın da farklı alt türleri ve ürün uygulamaları vardır.'
            },
            {
              type: 'CAUTION',
              body: 'Bu ders yalnızca yapıların kavramsal farkını ele alır; makine ayarı, üretim parametresi veya operasyon talimatı içermez.'
            }
          ],
          estimatedMinutes: 20,
          prerequisiteLessonIds: ['LESSON-TEXTILE-FLOW-02']
        },
        {
          lessonId: 'LESSON-TEXTILE-FLOW-04',
          relatedTermIds: ['GLOSSARY-FINISHING', 'GLOSSARY-DYEING', 'GLOSSARY-BLEACHING', 'GLOSSARY-FASTNESS', 'GLOSSARY-TESTING', 'GLOSSARY-SHRINKAGE', 'GLOSSARY-PILLING', 'GLOSSARY-TENSILE'],
          title: 'Terbiye, bitim ve ürün değerlendirme',
          learningObjectives: [
            'Terbiye ve bitim işlemlerinin tekstil ürünündeki genel amacını tanımak.',
            'Ürün değerlendirmesinde test yöntemi ve kabul kriterinin kaynakla doğrulanması gerektiğini açıklamak.'
          ],
          contentBlocks: [
            {
              type: 'TEXT',
              body: 'Terbiye ve bitim aşamaları tekstil malzemesinin görünümünü, tutumunu veya kullanım özelliklerini değiştirmek için uygulanabilir. Ürünün uygunluğu ise amaca ve ilgili test standardına göre değerlendirilir.'
            },
            {
              type: 'CAUTION',
              body: 'Kimyasal reçete, makine çalışma talimatı, proses setpoint veya test kabul limiti bu taslak ders kapsamında verilmez.'
            }
          ],
          estimatedMinutes: 20,
          prerequisiteLessonIds: ['LESSON-TEXTILE-FLOW-03']
        }
      ]
    }
  ]
});

const textileQualityCourse = validateAcademyCourse({
  courseId: 'COURSE-TEXTILE-QUALITY-01',
  title: 'Tekstil Kalite Testlerine Temel Bakış',
  summary: 'Tekstil kalite değerlendirmesinde test amacı, numune, yöntem, sonuç ve standart kavramlarını operasyon dışı öğrenme bağlamında tanıtır.',
  category: 'QUALITY_TESTING',
  level: 'BEGINNER',
  status: 'DRAFT',
  modules: [{
    moduleId: 'MODULE-TEXTILE-QUALITY-01',
    title: 'Test ve değerlendirme kavramları',
    lessons: [
      {
        lessonId: 'LESSON-TEXTILE-QUALITY-01',
        title: 'Test sonuçlarını doğru yorumlama',
        learningObjectives: [
          'Test yönteminin ölçülen özelliği tanımladığını açıklamak.',
          'Numune alma ve koşullandırmanın sonuç karşılaştırmasındaki rolünü tanımak.',
          'Sonuç, tolerans ve uygunluk kararlarının birbirinden farklı olduğunu ayırt etmek.'
        ],
        contentBlocks: [
          {
            type: 'TEXT',
            body: 'Tekstil testleri; kütle, boyut, dayanım, görünüm veya kullanım davranışı gibi özellikleri belirli yöntemlerle değerlendirmek için yapılır. Sonuç yalnızca ölçüm değeri değildir; kullanılan yöntem, numune, ölçüm koşulları ve raporlama bilgileriyle birlikte yorumlanmalıdır.'
          },
          {
            type: 'TEXT',
            body: 'Aynı ürün için farklı test yöntemleri veya numune hazırlama koşulları farklı sonuçlar doğurabilir. Karşılaştırma yapılırken yöntem ve koşulların eşdeğerliği kontrol edilmelidir.'
          },
          {
            type: 'CAUTION',
            body: 'Bu ders genel eğitim içeriğidir. Test prosedürü, kabul limiti veya ürün uygunluk kararı yerine geçmez. Güncel standardın tam metni ve yetkin laboratuvar değerlendirmesi gerekir.'
          }
        ],
        estimatedMinutes: 18
      },
      {
        lessonId: 'LESSON-TEXTILE-QUALITY-02',
        title: 'Standart, ölçüm ve rapor',
        learningObjectives: [
          'Standart numarası ve sürüm bilgisinin izlenebilirlik önemini açıklamak.',
          'Test raporunda ölçüm yöntemi ve koşullarının neden kaydedildiğini kavramak.'
        ],
        contentBlocks: [
          {
            type: 'TEXT',
            body: 'Standartlar yöntem kapsamını, kullanılan ekipman ve ölçüm koşullarını tanımlayabilir. Standardın sürümü değişebileceğinden, teknik referanslarda yayın tarihi veya sürüm bilgisi kontrol edilmelidir.'
          },
          {
            type: 'CAUTION',
            body: 'Standartların telifli tam metni bu ders içinde yeniden yayımlanmaz. Eğitim özeti, standart metninin yerine geçmez.'
          }
        ],
        estimatedMinutes: 15,
        prerequisiteLessonIds: ['LESSON-TEXTILE-QUALITY-01']
      }
    ]
  }]
});





const shrinkageLearningCourse = validateAcademyCourse({
  courseId: 'COURSE-FABRIC-SHRINKAGE-01',
  title: 'Kumaş Boyut Değişimi ve Çekme',
  summary: 'Kumaş boy ve en değişimini kavramsal olarak anlamayı, teorik hesap çıktısını ve ölçüm belirsizliklerini öğrenmeye yönelik taslak ders.',
  category: 'TEXTILE_CALCULATIONS',
  level: 'BEGINNER',
  status: 'DRAFT',
  modules: [{
    moduleId: 'MODULE-FABRIC-SHRINKAGE-01',
    title: 'Boyut değişiminin temel kavramları',
    lessons: [
      {
        lessonId: 'LESSON-FABRIC-SHRINKAGE-01',
        relatedTermIds: ['GLOSSARY-SHRINKAGE'],
        title: 'Boy ve en çekmesini anlamak',
        learningObjectives: [
          'Boy ve en değişiminin ayrı ölçülen boyutlar olduğunu açıklamak.',
          'Başlangıç ölçüsü ile ölçüm sonrası ölçüyü ayırt etmek.',
          'Ölçüm koşullarının karşılaştırmayı etkileyebileceğini tanımak.'
        ],
        contentBlocks: [
          { type: 'TEXT', body: 'Boyut değişimi, bir tekstil numunesinin başlangıç ölçüleri ile belirli koşullardan sonra ölçülen boyutlarının karşılaştırılmasıdır. Boy yönü ve en yönü ayrı değerlendirilebilir; sonuçlar ölçüm koşullarıyla birlikte raporlanmalıdır.' },
          { type: 'CAUTION', body: 'Numune hazırlama, koşullandırma, ölçüm yöntemi ve ilgili standardın sürümü sonucu etkiler. Bu ders bir test prosedürü veya kabul kriteri sunmaz.' }
        ],
        estimatedMinutes: 15
      },
      {
        lessonId: 'LESSON-FABRIC-SHRINKAGE-02',
        prerequisiteLessonIds: ['LESSON-FABRIC-SHRINKAGE-01'],
        relatedTermIds: ['GLOSSARY-SHRINKAGE'],
        title: 'Teorik çekme hesabını yorumlama',
        learningObjectives: [
          'Boy ve en oranlarını teorik son ölçü hesabında kullanmanın mantığını kavramak.',
          'Alan değişiminin iki boyutun birlikte değişimine bağlı olduğunu açıklamak.',
          'Teorik hesap ile ölçüm sonucu arasındaki farkı belirtmek.'
        ],
        contentBlocks: [
          { type: 'EXAMPLE', body: 'Örnek: 10 m başlangıç boyunda yüzde 5 teorik çekme, 9,5 m son boy verir. 2 m başlangıç eninde yüzde 3 teorik çekme, 1,94 m son en verir. Bu ölçüler yalnızca matematiksel örnektir.' },
          { type: 'FORMULA_REFERENCE', body: 'TEXORA-AI fabric_shrinkage_candidate formülü başlangıç boyu ve eni ile ayrı çekme yüzdelerini kullanarak teorik son ölçüler ve alan değişimini hesaplar.' },
          { type: 'CAUTION', body: 'Teorik geometri hesabı test sonucu değildir; gerçek numune, ölçüm koşulları ve standarda göre doğrulama gerekir.' }
        ],
        estimatedMinutes: 20
      }
    ]
  }]
});

export const ACADEMY_COURSES = Object.freeze([draftCourse, textileOverviewCourse, textileQualityCourse, shrinkageLearningCourse]);
validateAcademyGlossaryLinks(ACADEMY_COURSES, TEXTILE_GLOSSARY);
