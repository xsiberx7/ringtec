import { TEXTILE_GLOSSARY_SOURCES } from './glossary-sources.js';
import { validateGlossaryCatalog } from '../core/glossary.mjs';

export const TEXTILE_GLOSSARY = validateGlossaryCatalog({
  entries: [
    {
      termId: 'GLOSSARY-FIBER',
      relatedTermIds: ['GLOSSARY-FILAMENT', 'GLOSSARY-YARN'],
      term: 'Elyaf',
      aliases: ['Lif'],
      category: 'MATERIALS',
      definition: 'Tekstil yapılarında kullanılabilen lifsi malzeme birimi. Doğal veya insan yapımı kaynaklardan elde edilebilir.',
      reviewStatus: 'DRAFT',
      sourceIds: ['SRC-TEXTILE-INSTITUTE-TTD']
    },
    {
      termId: 'GLOSSARY-FILAMENT',
      relatedTermIds: ['GLOSSARY-FIBER', 'GLOSSARY-YARN'],
      term: 'Filament',
      aliases: ['Sürekli lif'],
      category: 'MATERIALS',
      definition: 'Sürekli uzunlukta lif biçimini anlatan genel terim. Tek veya çoklu filament yapılar iplik ve tekstil yüzeylerinde kullanılabilir.',
      reviewStatus: 'DRAFT',
      sourceIds: ['SRC-TEXTILE-INSTITUTE-TTD', 'SRC-COTTONWORKS-YARN-NUMBERING']
    },
    {
      termId: 'GLOSSARY-YARN',
      relatedTermIds: ['GLOSSARY-PLY-YARN', 'GLOSSARY-TWIST', 'GLOSSARY-TEX', 'GLOSSARY-NE', 'GLOSSARY-NM'],
      term: 'İplik',
      aliases: ['Yarn'],
      category: 'YARN',
      definition: 'Elyaf ve/veya filamentlerin belirli bir doğrusal yapı içinde bir araya getirilmesiyle oluşan tekstil malzemesi.',
      reviewStatus: 'DRAFT',
      sourceIds: ['SRC-TEXTILE-INSTITUTE-TTD', 'SRC-COTTONWORKS-YARN-COUNTS']
    },
    {
      termId: 'GLOSSARY-PLY-YARN',
      term: 'Katlı iplik',
      aliases: ['Çok katlı iplik'],
      category: 'YARN',
      definition: 'İki veya daha fazla tek kat ipliğin birlikte birleştirilmesiyle elde edilen iplik yapısı.',
      reviewStatus: 'DRAFT',
      sourceIds: ['SRC-COTTONWORKS-YARN-COUNTS']
    },
    {
      termId: 'GLOSSARY-WOVEN',
      relatedTermIds: ['GLOSSARY-WARP', 'GLOSSARY-WEFT'],
      term: 'Dokuma kumaş',
      aliases: ['Woven fabric'],
      category: 'FABRIC',
      definition: 'Genel olarak çözgü ve atkı iplik sistemlerinin birbirleriyle kesişmesiyle oluşan kumaş yapısı.',
      reviewStatus: 'DRAFT',
      sourceIds: ['SRC-COTTONWORKS-WEAVING']
    },
    {
      termId: 'GLOSSARY-KNIT',
      relatedTermIds: ['GLOSSARY-LOOP', 'GLOSSARY-YARN'],
      term: 'Örme kumaş',
      aliases: ['Knitted fabric'],
      category: 'FABRIC',
      definition: 'İpliklerin ilmekler halinde birbirine bağlanmasıyla oluşan kumaş yapısı.',
      reviewStatus: 'DRAFT',
      sourceIds: ['SRC-COTTONWORKS-KNITTING']
    },
    {
      termId: 'GLOSSARY-NONWOVEN',
      term: 'Dokusuz yüzey',
      aliases: ['Nonwoven'],
      category: 'FABRIC',
      definition: 'Liflerin geleneksel iplik oluşturma ve dokuma/örme yolları dışında çeşitli bağlama yöntemleriyle bir araya getirildiği tekstil yüzeyi.',
      reviewStatus: 'DRAFT',
      sourceIds: ['SRC-TEXTILE-INSTITUTE-TTD']
    },
    {
      termId: 'GLOSSARY-GSM',
      relatedTermIds: ['GLOSSARY-WARP-DENSITY', 'GLOSSARY-WEFT-DENSITY'],
      term: 'Kumaş gramajı',
      aliases: ['GSM', 'Birim alan kütlesi'],
      category: 'CALCULATION',
      definition: 'Kumaşın birim alan başına kütlesi. Yaygın gösterim birimi gram/metrekaredir (g/m²).',
      reviewStatus: 'DRAFT',
      sourceIds: ['SRC-ISO-3801']
    },
    {
      termId: 'GLOSSARY-TEX',
      relatedTermIds: ['GLOSSARY-NM', 'GLOSSARY-NE', 'GLOSSARY-YARN-COUNT'],
      term: 'Tex',
      aliases: ['Doğrusal yoğunluk'],
      category: 'CALCULATION',
      definition: 'İplik doğrusal yoğunluğunu ifade eden sistemde 1000 metre ipliğin gram cinsinden kütlesini belirten birim.',
      reviewStatus: 'DRAFT',
      sourceIds: ['SRC-COTTONWORKS-YARN-NUMBERING', 'SRC-COTTONWORKS-YARN-COUNTS']
    },
    {
      termId: 'GLOSSARY-NM',
      relatedTermIds: ['GLOSSARY-TEX', 'GLOSSARY-NE', 'GLOSSARY-YARN-COUNT'],
      term: 'Nm',
      aliases: ['Metrik numara'],
      category: 'CALCULATION',
      definition: 'Metrik uzunluk numaralandırma sisteminde ipliğin metre cinsinden uzunluğunun gram cinsinden kütlesine oranıyla ifade edilen numara.',
      reviewStatus: 'DRAFT',
      sourceIds: ['SRC-COTTONWORKS-YARN-NUMBERING', 'SRC-COTTONWORKS-YARN-COUNTS']
    },
    {
      termId: 'GLOSSARY-NE',
      relatedTermIds: ['GLOSSARY-TEX', 'GLOSSARY-NM', 'GLOSSARY-YARN-COUNT'],
      term: 'Ne',
      aliases: ['Pamuk numarası', 'Cotton count'],
      category: 'CALCULATION',
      definition: 'Pamuk numaralandırma sisteminde, belirli bir kütledeki iplik uzunluğunu İngiliz ölçü birimleri üzerinden ifade eden numara sistemi.',
      reviewStatus: 'DRAFT',
      sourceIds: ['SRC-COTTONWORKS-YARN-NUMBERING', 'SRC-COTTONWORKS-YARN-COUNTS']
    },
    {
      termId: 'GLOSSARY-FINISHING',
      relatedTermIds: ['GLOSSARY-DYEING', 'GLOSSARY-BLEACHING', 'GLOSSARY-FASTNESS'],
      term: 'Terbiye',
      aliases: ['Finishing'],
      category: 'PROCESS',
      definition: 'Tekstil malzemesinin görünüm, tutum veya kullanım özelliklerini etkileyen çeşitli ıslak ve kuru işlem aşamalarının genel adı.',
      reviewStatus: 'DRAFT',
      sourceIds: ['SRC-TEXTILE-INSTITUTE-TTD']
    },
    {
      termId: 'GLOSSARY-FASTNESS',
      relatedTermIds: ['GLOSSARY-DYEING', 'GLOSSARY-FINISHING'],
      term: 'Renk haslığı',
      aliases: ['Color fastness'],
      category: 'TESTING',
      definition: 'Renkli tekstil malzemesinin yıkama, sürtme veya ışık gibi belirli etkilere karşı renk değişimi ve renk bulaştırma davranışını tanımlayan özellik grubu.',
      reviewStatus: 'DRAFT',
      sourceIds: ['SRC-ISO-105-C06', 'SRC-ISO-105-X12']
    },
    {
      termId: 'GLOSSARY-WARP',
      term: 'Çözgü',
      aliases: ['Warp'],
      category: 'FABRIC',
      definition: 'Dokuma kumaşta kumaş uzunluğu yönünde uzanan iplik sistemidir.',
      reviewStatus: 'DRAFT',
      sourceIds: ['SRC-COTTONWORKS-WEAVING']
    },
    {
      termId: 'GLOSSARY-WEFT',
      term: 'Atkı',
      aliases: ['Weft'],
      category: 'FABRIC',
      definition: 'Dokuma kumaşta çözgü iplikleri arasından en yönünde geçen iplik sistemidir.',
      reviewStatus: 'DRAFT',
      sourceIds: ['SRC-COTTONWORKS-WEAVING']
    },
    {
      termId: 'GLOSSARY-LOOP',
      term: 'İlmek',
      aliases: ['Loop'],
      category: 'FABRIC',
      definition: 'Örme yapıda ipliğin ilmek oluşturacak şekilde bükülüp birbirine bağlanan temel yapı birimidir.',
      reviewStatus: 'DRAFT',
      sourceIds: ['SRC-COTTONWORKS-KNITTING']
    },
    {
      termId: 'GLOSSARY-TWIST',
      term: 'Büküm',
      aliases: ['Twist'],
      category: 'YARN',
      definition: 'İplik yapısındaki lif veya iplik bileşenlerine belirli bir yönde dönme verilmesiyle oluşan yapısal özelliktir.',
      reviewStatus: 'DRAFT',
      sourceIds: ['SRC-COTTONWORKS-YARN-COUNTS']
    },
    {
      termId: 'GLOSSARY-YARN-COUNT',
      term: 'İplik numarası',
      aliases: ['Yarn count'],
      category: 'CALCULATION',
      definition: 'İpliğin doğrusal yoğunluğunu veya inceliğini tanımlamak için kullanılan numaralandırma değeridir; sistem doğrudan ve dolaylı olabilir.',
      reviewStatus: 'DRAFT',
      sourceIds: ['SRC-COTTONWORKS-YARN-NUMBERING', 'SRC-COTTONWORKS-YARN-COUNTS']
    },
    {
      termId: 'GLOSSARY-WARP-DENSITY',
      relatedTermIds: ['GLOSSARY-WARP', 'GLOSSARY-WOVEN'],
      term: 'Çözgü sıklığı',
      aliases: ['Ends per unit length'],
      category: 'CALCULATION',
      definition: 'Dokuma kumaşta belirli bir uzunluk biriminde bulunan çözgü ipliği sayısını ifade eden yapısal ölçüdür.',
      reviewStatus: 'DRAFT',
      sourceIds: ['SRC-COTTONWORKS-WEAVING']
    },
    {
      termId: 'GLOSSARY-WEFT-DENSITY',
      relatedTermIds: ['GLOSSARY-WEFT', 'GLOSSARY-WOVEN'],
      term: 'Atkı sıklığı',
      aliases: ['Picks per unit length'],
      category: 'CALCULATION',
      definition: 'Dokuma kumaşta belirli bir uzunluk biriminde bulunan atkı ipliği sayısını ifade eden yapısal ölçüdür.',
      reviewStatus: 'DRAFT',
      sourceIds: ['SRC-COTTONWORKS-WEAVING']
    },
    {
      termId: 'GLOSSARY-DYEING',
      term: 'Boyama',
      aliases: ['Dyeing'],
      category: 'PROCESS',
      definition: 'Tekstil malzemesine uygun bir renklendiricinin belirli bir yöntemle uygulanarak renk kazandırılması işlemidir.',
      reviewStatus: 'DRAFT',
      sourceIds: ['SRC-TEXTILE-INSTITUTE-TTD']
    },
    {
      termId: 'GLOSSARY-BLEACHING',
      term: 'Ağartma',
      aliases: ['Bleaching'],
      category: 'PROCESS',
      definition: 'Tekstil malzemesindeki doğal veya önceki işlemlerden kalan renkli bileşenleri azaltmayı amaçlayan terbiye işlemidir.',
      reviewStatus: 'DRAFT',
      sourceIds: ['SRC-TEXTILE-INSTITUTE-TTD']
    },
    {
      termId: 'GLOSSARY-SHRINKAGE',
      relatedTermIds: ['GLOSSARY-TESTING'],
      term: 'Çekmezlik',
      aliases: ['Dimensional stability'],
      category: 'TESTING',
      definition: 'Tekstil malzemesinin belirli bakım veya işlem koşullarından sonra boyutsal değişime karşı gösterdiği davranışın değerlendirilmesidir.',
      reviewStatus: 'DRAFT',
      sourceIds: ['SRC-ISO-5077', 'SRC-ISO-23231']
    },
    {
      termId: 'GLOSSARY-PILLING',
      relatedTermIds: ['GLOSSARY-TESTING'],
      term: 'Boncuklanma',
      aliases: ['Pilling'],
      category: 'TESTING',
      definition: 'Kumaş yüzeyinde sürtünme ve kullanım etkileriyle lif uçlarının düğümlenerek küçük lif topakları oluşturması olayıdır.',
      reviewStatus: 'DRAFT',
      sourceIds: ['SRC-TEXTILE-INSTITUTE-TTD']
    },
    {
      termId: 'GLOSSARY-TENSILE',
      relatedTermIds: ['GLOSSARY-TESTING'],
      term: 'Çekme mukavemeti',
      aliases: ['Tensile strength'],
      category: 'TESTING',
      definition: 'Tekstil numunesinin çekme yükü altında kopmaya karşı gösterdiği dayanımı ifade eden mekanik özelliktir.',
      reviewStatus: 'DRAFT',
      sourceIds: ['SRC-TEXTILE-INSTITUTE-TTD']
    },
    {
      termId: 'GLOSSARY-TESTING',
      term: 'Tekstil testi',
      aliases: ['Textile test'],
      category: 'TESTING',
      definition: 'Tekstil malzemesinin belirli özelliklerini tanımlanmış yöntem ve koşullarla değerlendirme çalışmasıdır.',
      reviewStatus: 'DRAFT',
      sourceIds: ['SRC-TEXTILE-INSTITUTE-TTD']
    }
  ]
}, TEXTILE_GLOSSARY_SOURCES.map((source) => source.sourceId));
