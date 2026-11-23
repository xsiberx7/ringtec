import { validateAcademyCourse } from '../core/academy.mjs';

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




export const ACADEMY_COURSES = Object.freeze([draftCourse, textileOverviewCourse, textileQualityCourse]);

import { validateAcademyAssessment } from '../core/academy.mjs';

const formulaAssessment = validateAcademyAssessment({
    assessmentId: 'ASSESS-TEXTILE-CALC-01',
    lessonId: 'LESSON-FORMULA-01',
    passMarkPct: 50,
    questions: [
      {
        questionId: 'QUESTION-STATUS-01',
        type: 'SINGLE_CHOICE',
        prompt: 'Formula Engine teorik hesap çıktısını hangi durumla işaretler?',
        options: [
          { optionId: 'OPT-A', text: 'Kesinleşmiş üretim sonucu' },
          { optionId: 'OPT-B', text: 'engineering_candidate' }
        ],
        correctOptionIds: ['OPT-B'],
        explanation: 'Hesap çıktısı mühendislik adayıdır; üretim öncesinde uzman doğrulaması gerekir.'
      },
      {
        questionId: 'QUESTION-EVIDENCE-01',
        type: 'SINGLE_CHOICE',
        prompt: 'İncelenmiş teknik kanıt bulunmadığında öğretmen ne yapmalıdır?',
        options: [
          { optionId: 'OPT-A', text: 'Eksik bilgiyi tahminle tamamlamalıdır' },
          { optionId: 'OPT-B', text: 'Kanıt yetersizliğini açıkça bildirmelidir' }
        ],
        correctOptionIds: ['OPT-B'],
        explanation: 'Öğretmen doğrulanmamış bilgiyi kesin gerçek gibi sunmaz.'
      }
    ]
});

const textileOverviewAssessment = validateAcademyAssessment({
  assessmentId: 'ASSESS-TEXTILE-FLOW-01',
  lessonId: 'LESSON-TEXTILE-FLOW-01',
  passMarkPct: 67,
  questions: [
    {
      questionId: 'QUESTION-FLOW-01',
      type: 'SINGLE_CHOICE',
      prompt: 'Tekstil değer zincirindeki ara ürün sıralaması için en doğru genel ifade hangisidir?',
      options: [
        { optionId: 'OPT-A', text: 'Her tekstil ürünü aynı ve değişmez üretim sırasını izler.' },
        { optionId: 'OPT-B', text: 'Ürün ve teknolojiye göre aşamalar değişebilir.' },
        { optionId: 'OPT-C', text: 'Her tekstil ürünü doğrudan bitim işleminden başlar.' }
      ],
      correctOptionIds: ['OPT-B'],
      explanation: 'Tekstil ürünlerinin üretim yolları ürün türüne ve kullanılan teknolojiye göre değişebilir.'
    },
    {
      questionId: 'QUESTION-FLOW-02',
      type: 'SINGLE_CHOICE',
      prompt: 'Dokuma ve örme yapılarının temel kavramsal farkı hangi seçenekte doğru açıklanmıştır?',
      options: [
        { optionId: 'OPT-A', text: 'Dokuma iplik sistemlerinin kesişmesine, örme ilmek yapılarına dayanır.' },
        { optionId: 'OPT-B', text: 'İkisi de yalnızca aynı ilmek yapısından oluşur.' },
        { optionId: 'OPT-C', text: 'Dokuma ve örme yalnızca boya rengiyle ayrılır.' }
      ],
      correctOptionIds: ['OPT-A'],
      explanation: 'Dokumada iplik sistemleri kesişir; örmede ilmek yapıları temel rol oynar.'
    },
    {
      questionId: 'QUESTION-FLOW-03',
      type: 'SINGLE_CHOICE',
      prompt: 'Bir tekstil testinin kabul kriteri nasıl belirlenmelidir?',
      options: [
        { optionId: 'OPT-A', text: 'Her ürün için aynı kabul limiti varsayılmalıdır.' },
        { optionId: 'OPT-B', text: 'Kaynak ve ürün amacına uygun yöntem/standart üzerinden doğrulanmalıdır.' },
        { optionId: 'OPT-C', text: 'Sadece görsel tahminle belirlenmelidir.' }
      ],
      correctOptionIds: ['OPT-B'],
      explanation: 'Test yöntemi ve kabul kriteri ilgili ürün amacı ve geçerli kaynak/standartla doğrulanmalıdır.'
    },
    {
      questionId: 'QUESTION-FLOW-04',
      type: 'MULTIPLE_CHOICE',
      prompt: 'Tekstil değer zinciri hakkında doğru olan ifadeleri seçin.',
      options: [
        { optionId: 'OPT-A', text: 'Ürün türüne göre bazı aşamalar değişebilir.' },
        { optionId: 'OPT-B', text: 'Bütün tekstil ürünleri aynı üretim akışını izler.' },
        { optionId: 'OPT-C', text: 'Dokuma ve örme farklı kumaş oluşum yaklaşımlarıdır.' }
      ],
      correctOptionIds: ['OPT-A', 'OPT-C'],
      explanation: 'Tekstil süreç akışı ürüne göre değişebilir; dokuma ve örme farklı kumaş oluşum yöntemleridir.'
    }
  ]
});

const textileQualityAssessment = validateAcademyAssessment({
  assessmentId: 'ASSESS-TEXTILE-QUALITY-01',
  lessonId: 'LESSON-TEXTILE-QUALITY-01',
  passMarkPct: 50,
  questions: [
    {
      questionId: 'QUESTION-QUALITY-01',
      type: 'SINGLE_CHOICE',
      prompt: 'Test sonucunu yorumlarken hangi bilgi birlikte değerlendirilmelidir?',
      options: [
        { optionId: 'OPT-A', text: 'Yalnızca ölçüm sayısı' },
        { optionId: 'OPT-B', text: 'Yöntem, numune ve ölçüm koşulları' },
        { optionId: 'OPT-C', text: 'Sadece ürün rengi' }
      ],
      correctOptionIds: ['OPT-B'],
      explanation: 'Test sonucu yöntem, numune ve ölçüm koşullarıyla birlikte yorumlanmalıdır.'
    },
    {
      questionId: 'QUESTION-QUALITY-02',
      type: 'SINGLE_CHOICE',
      prompt: 'Standart referansında neden sürüm bilgisi kontrol edilir?',
      options: [
        { optionId: 'OPT-A', text: 'Yöntem veya koşullar sürümler arasında değişebilir.' },
        { optionId: 'OPT-B', text: 'Sürüm bilgisi her zaman gereksizdir.' },
        { optionId: 'OPT-C', text: 'Sürüm, numune seçimini otomatik yapar.' }
      ],
      correctOptionIds: ['OPT-A'],
      explanation: 'Standartların sürümleri değişebilir; referansın güncelliği izlenmelidir.'
    }
  ]
});

export const ACADEMY_ASSESSMENTS = Object.freeze([
  formulaAssessment,
  textileOverviewAssessment,
  textileQualityAssessment
]);
