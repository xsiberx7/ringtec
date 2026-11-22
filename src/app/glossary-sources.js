import { validateKnowledgeSource } from '../core/technical-knowledge.mjs';

const sourceRecords = [
  {
    sourceId: 'SRC-COTTONWORKS-WEAVING',
    title: 'Weaving Basics',
    publisher: 'CottonWorks',
    sourceType: 'OTHER',
    sourceUrl: 'https://cottonworks.com/learning-hub/weaving/weaving-basics/'
  },
  {
    sourceId: 'SRC-COTTONWORKS-KNITTING',
    title: 'Knit Basics',
    publisher: 'CottonWorks',
    sourceType: 'OTHER',
    sourceUrl: 'https://cottonworks.com/learning-hub/knitting/knit-basics/'
  },
  {
    sourceId: 'SRC-COTTONWORKS-YARN-COUNTS',
    title: 'Yarn Ply, Counts and Treatments',
    publisher: 'CottonWorks',
    sourceType: 'OTHER',
    sourceUrl: 'https://cottonworks.com/learning-hub/yarn-manufacturing/yarn-ply-counts-and-treatments/'
  },
  {
    sourceId: 'SRC-COTTONWORKS-YARN-NUMBERING',
    title: 'Yarn Spinning: Numbering',
    publisher: 'CottonWorks',
    sourceType: 'OTHER',
    sourceUrl: 'https://cottonworks.com/learning-hub/yarn-manufacturing/yarn-spinning-numbering/'
  },
  {
    sourceId: 'SRC-ISO-3801',
    title: 'ISO 3801:1977 — Woven fabrics: mass per unit length and mass per unit area',
    publisher: 'International Organization for Standardization',
    sourceType: 'STANDARD',
    version: 'ISO 3801:1977',
    sourceUrl: 'https://www.iso.org/standard/9335.html',
    scopeNote: 'Yalnızca dokuma kumaşlar için; örme ve dokusuz yüzeylere genellenemez.',
    accessNote: 'Tam standart metni ücretli veya kurumsal erişim gerektirebilir.'
  },
  {
    sourceId: 'SRC-ISO-105-C06',
    title: 'ISO 105-C06:2010 — Colour fastness to domestic and commercial laundering',
    publisher: 'International Organization for Standardization',
    sourceType: 'STANDARD',
    version: 'ISO 105-C06:2010',
    sourceUrl: 'https://www.iso.org/standard/51276.html',
    scopeNote: 'Evsel ve ticari yıkamaya karşı renk haslığı test yöntemleri.',
    accessNote: 'Tam standart metni ücretli veya kurumsal erişim gerektirebilir.'
  },
  {
    sourceId: 'SRC-ISO-105-X12',
    title: 'ISO 105-X12:2016 — Colour fastness to rubbing',
    publisher: 'International Organization for Standardization',
    sourceType: 'STANDARD',
    version: 'ISO 105-X12:2016',
    sourceUrl: 'https://www.iso.org/standard/65207.html',
    scopeNote: 'Sürtme haslığı için kuru ve yaş sürtme yöntemleri. ISO kaydı 2026-07 itibarıyla sistematik incelemede ve geri çekme önerisi aşamasında göründüğünden güncel normatif durum ayrıca doğrulanmalıdır.',
    accessNote: 'Tam standart metni ücretli veya kurumsal erişim gerektirebilir.'
  },
  {
    sourceId: 'SRC-ISO-5077',
    title: 'ISO 5077:2007 — Dimensional change in washing and drying',
    publisher: 'International Organization for Standardization',
    sourceType: 'STANDARD',
    version: 'ISO 5077:2007',
    sourceUrl: 'https://www.iso.org/standard/41877.html',
    scopeNote: 'Belirlenmiş yıkama ve kurutma işlemleri sonrasında boyutsal değişim.',
    accessNote: 'Tam standart metni ücretli veya kurumsal erişim gerektirebilir.'
  },
  {
    sourceId: 'SRC-ISO-23231',
    title: 'ISO 23231:2025 — Dimensional change of fabrics, accelerated machine method',
    publisher: 'International Organization for Standardization',
    sourceType: 'STANDARD',
    version: 'ISO 23231:2025',
    sourceUrl: 'https://www.iso.org/standard/88348.html',
    scopeNote: 'Kumaşlar için hızlandırılmış makine yöntemi; kapsam ve uygunluk ayrıca incelenmelidir.',
    accessNote: 'Tam standart metni ücretli veya kurumsal erişim gerektirebilir.'
  },
  {
    sourceId: 'SRC-TEXTILE-INSTITUTE-TTD',
    title: 'Textiles Terms and Definitions',
    publisher: 'The Textile Institute',
    sourceType: 'OTHER',
    sourceUrl: 'https://www.textileinstitute.org/ttd/',
    accessNote: 'Tam terim tanımları abonelik gerektirebilir; tek başına REVIEWED kararı için yeterli değildir.'
  }
];

export const TEXTILE_GLOSSARY_SOURCES = Object.freeze(sourceRecords.map((source) => Object.freeze({
  ...validateKnowledgeSource(source),
  ...(source.scopeNote ? { scopeNote: source.scopeNote } : {}),
  ...(source.accessNote ? { accessNote: source.accessNote } : {})
})));
