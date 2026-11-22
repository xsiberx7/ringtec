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

export const ACADEMY_COURSES = Object.freeze([draftCourse]);


import { validateAcademyAssessment } from '../core/academy.mjs';

export const ACADEMY_ASSESSMENTS = Object.freeze([
  validateAcademyAssessment({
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
  })
]);
