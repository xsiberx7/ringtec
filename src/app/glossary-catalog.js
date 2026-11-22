import { validateGlossaryCatalog } from '../core/glossary.mjs';

export const TEXTILE_GLOSSARY = validateGlossaryCatalog({
  entries: [
    {
      termId: 'GLOSSARY-FIBER',
      term: 'Elyaf',
      aliases: ['Lif'],
      category: 'MATERIALS',
      definition: 'Tekstil yapılarında kullanılabilen lifsi malzeme birimi. Doğal veya insan yapımı kaynaklardan elde edilebilir.',
      reviewStatus: 'DRAFT',
      sourceIds: []
    },
    {
      termId: 'GLOSSARY-FILAMENT',
      term: 'Filament',
      aliases: ['Sürekli lif'],
      category: 'MATERIALS',
      definition: 'Sürekli uzunlukta lif biçimini anlatan genel terim. Tek veya çoklu filament yapılar iplik ve tekstil yüzeylerinde kullanılabilir.',
      reviewStatus: 'DRAFT',
      sourceIds: []
    },
    {
      termId: 'GLOSSARY-YARN',
      term: 'İplik',
      aliases: ['Yarn'],
      category: 'YARN',
      definition: 'Elyaf ve/veya filamentlerin belirli bir doğrusal yapı içinde bir araya getirilmesiyle oluşan tekstil malzemesi.',
      reviewStatus: 'DRAFT',
      sourceIds: []
    },
    {
      termId: 'GLOSSARY-PLY-YARN',
      term: 'Katlı iplik',
      aliases: ['Çok katlı iplik'],
      category: 'YARN',
      definition: 'İki veya daha fazla tek kat ipliğin birlikte birleştirilmesiyle elde edilen iplik yapısı.',
      reviewStatus: 'DRAFT',
      sourceIds: []
    },
    {
      termId: 'GLOSSARY-WOVEN',
      term: 'Dokuma kumaş',
      aliases: ['Woven fabric'],
      category: 'FABRIC',
      definition: 'Genel olarak çözgü ve atkı iplik sistemlerinin birbirleriyle kesişmesiyle oluşan kumaş yapısı.',
      reviewStatus: 'DRAFT',
      sourceIds: []
    },
    {
      termId: 'GLOSSARY-KNIT',
      term: 'Örme kumaş',
      aliases: ['Knitted fabric'],
      category: 'FABRIC',
      definition: 'İpliklerin ilmekler halinde birbirine bağlanmasıyla oluşan kumaş yapısı.',
      reviewStatus: 'DRAFT',
      sourceIds: []
    },
    {
      termId: 'GLOSSARY-NONWOVEN',
      term: 'Dokusuz yüzey',
      aliases: ['Nonwoven'],
      category: 'FABRIC',
      definition: 'Liflerin geleneksel iplik oluşturma ve dokuma/örme yolları dışında çeşitli bağlama yöntemleriyle bir araya getirildiği tekstil yüzeyi.',
      reviewStatus: 'DRAFT',
      sourceIds: []
    },
    {
      termId: 'GLOSSARY-GSM',
      term: 'Kumaş gramajı',
      aliases: ['GSM', 'Birim alan kütlesi'],
      category: 'CALCULATION',
      definition: 'Kumaşın birim alan başına kütlesi. Yaygın gösterim birimi gram/metrekaredir (g/m²).',
      reviewStatus: 'DRAFT',
      sourceIds: []
    },
    {
      termId: 'GLOSSARY-TEX',
      term: 'Tex',
      aliases: ['Doğrusal yoğunluk'],
      category: 'CALCULATION',
      definition: 'İplik doğrusal yoğunluğunu ifade eden sistemde 1000 metre ipliğin gram cinsinden kütlesini belirten birim.',
      reviewStatus: 'DRAFT',
      sourceIds: []
    },
    {
      termId: 'GLOSSARY-NM',
      term: 'Nm',
      aliases: ['Metrik numara'],
      category: 'CALCULATION',
      definition: 'Metrik uzunluk numaralandırma sisteminde ipliğin metre cinsinden uzunluğunun gram cinsinden kütlesine oranıyla ifade edilen numara.',
      reviewStatus: 'DRAFT',
      sourceIds: []
    },
    {
      termId: 'GLOSSARY-NE',
      term: 'Ne',
      aliases: ['Pamuk numarası', 'Cotton count'],
      category: 'CALCULATION',
      definition: 'Pamuk numaralandırma sisteminde, belirli bir kütledeki iplik uzunluğunu İngiliz ölçü birimleri üzerinden ifade eden numara sistemi.',
      reviewStatus: 'DRAFT',
      sourceIds: []
    },
    {
      termId: 'GLOSSARY-FINISHING',
      term: 'Terbiye',
      aliases: ['Finishing'],
      category: 'PROCESS',
      definition: 'Tekstil malzemesinin görünüm, tutum veya kullanım özelliklerini etkileyen çeşitli ıslak ve kuru işlem aşamalarının genel adı.',
      reviewStatus: 'DRAFT',
      sourceIds: []
    },
    {
      termId: 'GLOSSARY-FASTNESS',
      term: 'Renk haslığı',
      aliases: ['Color fastness'],
      category: 'TESTING',
      definition: 'Renkli tekstil malzemesinin yıkama, sürtme veya ışık gibi belirli etkilere karşı renk değişimi ve renk bulaştırma davranışını tanımlayan özellik grubu.',
      reviewStatus: 'DRAFT',
      sourceIds: []
    }
  ]
});
