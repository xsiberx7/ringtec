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
    publishedAt: '1977-09-01',
    sourceUrl: 'https://www.iso.org/standard/9335.html'
  },
  {
    sourceId: 'SRC-ISO-105-C06',
    title: 'ISO 105-C06:2010 — Colour fastness to domestic and commercial laundering',
    publisher: 'International Organization for Standardization',
    sourceType: 'STANDARD',
    version: 'ISO 105-C06:2010',
    publishedAt: '2010-03-01',
    sourceUrl: 'https://www.iso.org/standard/51276.html'
  },
  {
    sourceId: 'SRC-ISO-105-X12',
    title: 'ISO 105-X12:2016 — Colour fastness to rubbing',
    publisher: 'International Organization for Standardization',
    sourceType: 'STANDARD',
    version: 'ISO 105-X12:2016',
    publishedAt: '2016-06-01',
    sourceUrl: 'https://www.iso.org/standard/65207.html'
  },
  {
    sourceId: 'SRC-ISO-5077',
    title: 'ISO 5077:2007 — Dimensional change in washing and drying',
    publisher: 'International Organization for Standardization',
    sourceType: 'STANDARD',
    version: 'ISO 5077:2007',
    publishedAt: '2007-02-01',
    sourceUrl: 'https://www.iso.org/standard/41877.html'
  },
  {
    sourceId: 'SRC-ISO-23231',
    title: 'ISO 23231:2025 — Dimensional change of fabrics, accelerated machine method',
    publisher: 'International Organization for Standardization',
    sourceType: 'STANDARD',
    version: 'ISO 23231:2025',
    publishedAt: '2025-03-01',
    sourceUrl: 'https://www.iso.org/standard/88348.html'
  },
  {
    sourceId: 'SRC-TEXTILE-INSTITUTE-TTD',
    title: 'Textiles Terms and Definitions',
    publisher: 'The Textile Institute',
    sourceType: 'OTHER',
    sourceUrl: 'https://www.textileinstitute.org/ttd/'
  }
];

export const TEXTILE_GLOSSARY_SOURCES = Object.freeze(sourceRecords.map(validateKnowledgeSource));
