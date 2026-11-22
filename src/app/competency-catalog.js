import { validateCompetencyFramework } from '../core/competency.mjs';

export const COMPETENCY_FRAMEWORK = validateCompetencyFramework({
  frameworkId: 'FRAMEWORK-TEXTILE-LEARNING-01',
  version: '0.1-draft',
  competencies: [
    {
      competencyId: 'YARN-COUNT',
      domain: 'TEXTILE_CALCULATIONS',
      title: 'İplik numarası hesaplama okuryazarlığı',
      description: 'İplik numarası ve uzunluk hesaplama adaylarının girdilerini ve varsayımlarını tanıma.',
      levels: [
        { level: 1, descriptor: 'Temel hesaplama terimlerini tanır.' },
        { level: 2, descriptor: 'Gerekli giriş alanlarını ayırt eder.' },
        { level: 3, descriptor: 'Örnek hesap çıktısını ve uyarılarını açıklar.' },
        { level: 4, descriptor: 'Farklı varsayımların sonuçlara etkisini karşılaştırır.' },
        { level: 5, descriptor: 'Hesaplama yöntemini kaynak ve uzman doğrulaması açısından eleştirir.' }
      ],
      courseIds: ['COURSE-TEXTILE-CALC-01']
    },
    {
      competencyId: 'FABRIC-GSM',
      domain: 'TEXTILE_CALCULATIONS',
      title: 'Kumaş gramajı hesaplama okuryazarlığı',
      description: 'Gramaj, alan ve teorik kütle hesaplarının eğitim amaçlı yorumlanması.',
      levels: [
        { level: 1, descriptor: 'Gramaj terimini tanır.' },
        { level: 2, descriptor: 'Numune kütlesi ve alan girişlerini ayırt eder.' },
        { level: 3, descriptor: 'Örnek gramaj çıktısını yorumlar.' },
        { level: 4, descriptor: 'Ölçüm toleransı ve numune temsilini tartışır.' },
        { level: 5, descriptor: 'Hesap varsayımlarını teknik kaynaklarla değerlendirir.' }
      ],
      courseIds: ['COURSE-TEXTILE-CALC-01']
    },
    {
      competencyId: 'TEXTILE-FLOW',
      domain: 'TEXTILE_FUNDAMENTALS',
      title: 'Tekstil değer zinciri okuryazarlığı',
      description: 'Elyaf, iplik, kumaş oluşumu, terbiye ve ürün değerlendirme aşamalarını kavramsal olarak tanıma.',
      levels: [
        { level: 1, descriptor: 'Elyaf, iplik ve kumaş terimlerini tanır.' },
        { level: 2, descriptor: 'Tekstil ürünlerinin farklı süreç yolları izleyebileceğini açıklar.' },
        { level: 3, descriptor: 'Dokuma ve örme yapılarını temel kavramlarla ayırt eder.' },
        { level: 4, descriptor: 'Ürün amacı ile süreç aşamaları arasındaki ilişkiyi karşılaştırır.' },
        { level: 5, descriptor: 'Teknik kaynaklara dayanarak farklı tekstil değer zincirlerini eleştirel değerlendirir.' }
      ],
      courseIds: ['COURSE-TEXTILE-FLOW-01']
    },
    {
      competencyId: 'SOURCE-REVIEW',
      domain: 'TECHNICAL_SAFETY',
      title: 'Teknik kaynak değerlendirme okuryazarlığı',
      description: 'Teknik iddialarda kaynak, inceleme durumu ve geçerlilik bilgilerini ayırt etme.',
      levels: [
        { level: 1, descriptor: 'Kaynak ve teknik iddia kavramlarını tanır.' },
        { level: 2, descriptor: 'Kaynak kimliği ve yayıncı bilgisini bulur.' },
        { level: 3, descriptor: 'İnceleme durumunu ve geçerlilik tarihlerini yorumlar.' },
        { level: 4, descriptor: 'Bir iddiayı birden fazla kaynakla karşılaştırır.' },
        { level: 5, descriptor: 'Kanıt yeterliliğini ve belirsizliği eleştirel değerlendirir.' }
      ]
    }
  ]
});
