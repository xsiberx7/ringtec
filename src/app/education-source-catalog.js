import { validateKnowledgeSource } from '../core/technical-knowledge.mjs';

const candidates = [
 {sourceId:'SRC-EGE-TEXTILE-INVENTORY',title:'Ege University Textile Training Facilities and Machinery Inventory',publisher:'Ege University',sourceType:'OTHER',sourceUrl:'https://textile.ege.edu.tr/eng-3417/training_facilities_and_machinery_inventory.html',accessNote:'Kamuya açık envanter sayfası; model/parça verileri tek tek doğrulanmalıdır.'},
 {sourceId:'SRC-CUKUROVA-LAB-I',title:'Textile Laboratory I — course information',publisher:'Çukurova University',sourceType:'OTHER',sourceUrl:'https://ebs.cu.edu.tr/En/Course/Information/680164',accessNote:'Ders kapsamı referansı; cihaz prosedürü değildir.'},
 {sourceId:'SRC-CUKUROVA-QC',title:'Quality Control in Textiles — course information',publisher:'Çukurova University',sourceType:'OTHER',sourceUrl:'https://ebs.cu.edu.tr/En/Course/Information/669367',accessNote:'Ders/test kapsamı referansı; standartların tam metni ayrıca kontrol edilmelidir.'},
 {sourceId:'SRC-CUKUROVA-LAB-II',title:'Textile Laboratory II — course information',publisher:'Çukurova University',sourceType:'OTHER',sourceUrl:'https://ebs.cu.edu.tr/En/Course/Information/605617',accessNote:'Ders kapsamı referansı; test prosedürü değildir.'},
 {sourceId:'SRC-RIETER-MANUAL-SPINNING',title:'Rieter Manual of Spinning',publisher:'Rieter',sourceType:'MANUFACTURER_DOCUMENT',sourceUrl:'https://www.rieter.com/services/expertise/the-rieter-manual-of-spinning',accessNote:'Resmi tanıtım sayfası; model ve parça eşleştirmesi için ilgili doküman sürümü/erişimi gerekir.'},
 {sourceId:'SRC-RIETER-TEXTILE-TECH',title:'Textile Technology Services',publisher:'Rieter',sourceType:'MANUFACTURER_DOCUMENT',sourceUrl:'https://www.rieter.com/services/after-sales/textile-technology-services',accessNote:'Üretici servis kapsamı tanıtımı; bakım talimatı olarak kullanılmaz.'},
 {sourceId:'SRC-RIETER-PREVENTIVE',title:'Preventive Services',publisher:'Rieter',sourceType:'MANUFACTURER_DOCUMENT',sourceUrl:'https://www.rieter.com/services/after-sales/repair-services/preventive-services',accessNote:'Üretici hizmet sayfası; model özel bakım planı değildir.'},
 {sourceId:'SRC-RIETER-TRAINING',title:'Rieter Customer Training brochure',publisher:'Rieter',sourceType:'MANUFACTURER_DOCUMENT',sourceUrl:'https://www.rieter.com/fileadmin/user_upload/services/documents/after-sales/technology-education/rieter-customer-training-brochure-en.pdf',accessNote:'Kamuya açık eğitim broşürü; uygulamalı müdahale talimatları BURTEKS içeriklerine kopyalanmaz.'}
];

export const TEXTILE_EDUCATION_SOURCE_CANDIDATES = Object.freeze(candidates.map((source) => validateKnowledgeSource(source)));
