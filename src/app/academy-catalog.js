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
