import test from 'node:test';
import assert from 'node:assert/strict';
import { classifyAttachment, extractAttachmentText, attachmentStatusLabel } from '../src/app/file-processor.js';
function mockFile(name,content,type=''){
 const bytes=new TextEncoder().encode(content);
 return {name,type,size:bytes.length,text:async()=>content,arrayBuffer:async()=>bytes.buffer};
}
test('classifies common attachment types',()=>{
 assert.equal(classifyAttachment(mockFile('report.pdf','x','application/pdf')),'pdf');
 assert.equal(classifyAttachment(mockFile('photo.png','x','image/png')),'image');
 assert.equal(classifyAttachment(mockFile('notes.txt','x','text/plain')),'text');
});
test('extracts bounded plain text',async()=>{
 const r=await extractAttachmentText(mockFile('notes.txt','hello textile','text/plain'));
 assert.equal(r.status,'text');assert.equal(r.text,'hello textile');
});
test('extracts literal text from a simple uncompressed PDF content stream',async()=>{
 const pdf='%PDF-1.4\n1 0 obj << /Length 45 >> stream\nBT (Textile PDF test) Tj ET\nendstream\nendobj\n%%EOF';
 const r=await extractAttachmentText(mockFile('sample.pdf',pdf,'application/pdf'));
 assert.equal(r.status,'pdf-text');assert.match(r.text,/Textile PDF test/);
});
test('rejects invalid and empty-text PDFs explicitly',async()=>{
 assert.equal((await extractAttachmentText(mockFile('bad.pdf','not pdf'))).status,'pdf-invalid');
 const pdf='%PDF-1.4\n1 0 obj << >> stream\nq Q\nendstream\nendobj';
 assert.equal((await extractAttachmentText(mockFile('blank.pdf',pdf))).status,'pdf-no-text');
});
test('enforces file size and exposes status label',async()=>{
 const huge={name:'large.txt',size:1500001,text:async()=>''};
 assert.equal((await extractAttachmentText(huge)).status,'size-limit');
 assert.match(attachmentStatusLabel('pdf-text'),/PDF metni/);
});

import { deflateRawSync } from 'node:zlib';
function zipFile(entries){
 const local=[],central=[];let offset=0;
 for(const [name,value] of Object.entries(entries)){
  const n=Buffer.from(name),raw=Buffer.from(value),packed=deflateRawSync(raw);
  const lh=Buffer.alloc(30);lh.writeUInt32LE(0x04034b50,0);lh.writeUInt16LE(20,4);lh.writeUInt16LE(8,8);lh.writeUInt32LE(packed.length,18);lh.writeUInt32LE(raw.length,22);lh.writeUInt16LE(n.length,26);
  local.push(lh,n,packed);
  const ch=Buffer.alloc(46);ch.writeUInt32LE(0x02014b50,0);ch.writeUInt16LE(20,4);ch.writeUInt16LE(20,6);ch.writeUInt16LE(8,10);ch.writeUInt32LE(packed.length,20);ch.writeUInt32LE(raw.length,24);ch.writeUInt16LE(n.length,28);ch.writeUInt32LE(offset,42);
  central.push(ch,n);offset+=lh.length+n.length+packed.length;
 }
 const directory=Buffer.concat(central),end=Buffer.alloc(22);end.writeUInt32LE(0x06054b50,0);end.writeUInt16LE(Object.keys(entries).length,8);end.writeUInt16LE(Object.keys(entries).length,10);end.writeUInt32LE(directory.length,12);end.writeUInt32LE(offset,16);
 return Buffer.concat([...local,directory,end]);
}
function mockZip(name,entries){
 const bytes=zipFile(entries);return {name,type:'application/octet-stream',size:bytes.length,arrayBuffer:async()=>bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)};
}
test('extracts DOCX paragraphs from a deflated Office package',async()=>{
 const f=mockZip('lesson.docx',{'word/document.xml':'<w:document><w:body><w:p><w:r><w:t>İplik eğitimi</w:t></w:r></w:p><w:p><w:r><w:t>Dokuma bilgisi</w:t></w:r></w:p></w:body></w:document>'});
 const r=await extractAttachmentText(f);assert.equal(r.status,'office-text');assert.match(r.text,/İplik eğitimi/);assert.match(r.text,/Dokuma bilgisi/);
});
test('extracts XLSX shared-string and numeric cell values',async()=>{
 const f=mockZip('data.xlsx',{
  'xl/sharedStrings.xml':'<sst><si><t>Üretim değil eğitim</t></si></sst>',
  'xl/worksheets/sheet1.xml':'<worksheet><sheetData><row><c r="A1" t="s"><v>0</v></c><c r="B1"><v>42</v></c></row></sheetData></worksheet>'
 });
 const r=await extractAttachmentText(f);assert.equal(r.status,'office-text');assert.match(r.text,/Üretim değil eğitim/);assert.match(r.text,/42/);
});
test('reports malformed Office ZIP packages without throwing',async()=>{
 const f=mockFile('broken.docx','not a zip');
 const r=await extractAttachmentText(f);assert.equal(r.status,'office-read-error');
});

test('extracts inline strings and later worksheets from XLSX',async()=>{
 const f=mockZip('multi.xlsx',{
  'xl/worksheets/sheet1.xml':'<worksheet><sheetData><row><c r="A1" t="inlineStr"><is><t>Türkçe</t></is></c></row></sheetData></worksheet>',
  'xl/worksheets/sheet2.xml':'<worksheet><sheetData><row><c r="A1"><v>2026</v></c></row></sheetData></worksheet>'
 });
 const r=await extractAttachmentText(f);assert.equal(r.status,'office-text');assert.match(r.text,/Türkçe/);assert.match(r.text,/2026/);
});
test('labels Office extraction and unsupported legacy formats',()=>{
 assert.match(attachmentStatusLabel('office-text'),/Office metni/);
 assert.match(attachmentStatusLabel('office-format-unsupported'),/DOCX/);
 assert.equal(classifyAttachment(mockFile('old.doc','x')),'document');
});

import { readFile } from 'node:fs/promises';
test('Android bundled OCR bridge is wired to the attachment processor',async()=>{
 const [activity,gradle,processor]=await Promise.all([
  readFile(new URL('../android/app/src/main/java/com/burteks/ai/MainActivity.kt',import.meta.url),'utf8'),
  readFile(new URL('../android/app/build.gradle.kts',import.meta.url),'utf8'),
  readFile(new URL('../src/app/file-processor.js',import.meta.url),'utf8')
 ]);
 assert.match(gradle,/com\.google\.mlkit:text-recognition:16\.0\.1/);
 assert.match(activity,/addJavascriptInterface\(AndroidOcrBridge\(\), "AndroidOcrBridge"\)/);
 assert.match(activity,/fun recognizeBase64\(encodedImage: String, requestId: String\)/);
 assert.match(activity,/TextRecognition\.getClient\(TextRecognizerOptions\.DEFAULT_OPTIONS\)/);
 assert.match(processor,/window\.AndroidOcrBridge\.recognizeBase64/);
 assert.match(processor,/burteks-ai-ocr-result/);
});
test('Android PDF page OCR bridge is connected to the PDF attachment processor',async()=>{
 const [activity,processor]=await Promise.all([
  readFile(new URL('../android/app/src/main/java/com/burteks/ai/MainActivity.kt',import.meta.url),'utf8'),
  readFile(new URL('../src/app/file-processor.js',import.meta.url),'utf8')
 ]);
 assert.match(activity,/fun recognizePdfBase64\(encodedPdf: String, requestId: String\)/);
 assert.match(activity,/PdfRenderer\(descriptor!!\)/);
 assert.match(activity,/Tasks\.await\(/);
 assert.match(activity,/pagesToRead = minOf\(renderer!!\.pageCount, 10\)/);
 assert.match(processor,/window\.AndroidOcrBridge\.recognizePdfBase64/);
 assert.match(processor,/pdf-ocr-/);
});

test('rejects ZIP packages with encrypted entries',async()=>{
 const f=mockZip('encrypted.docx',{'word/document.xml':'<doc/>'});
 const bytes=new Uint8Array(await f.arrayBuffer());let central=-1;
 for(let i=0;i<bytes.length-4;i++)if(bytes[i]===0x50&&bytes[i+1]===0x4b&&bytes[i+2]===0x01&&bytes[i+3]===0x02){central=i;break;}
 assert.ok(central>=0);bytes[central+8]|=1;
 f.arrayBuffer=async()=>bytes.buffer;const r=await extractAttachmentText(f);assert.equal(r.status,'office-read-error');
});
test('rejects ZIP payloads that point into the central directory',async()=>{
 const f=mockZip('invalid.docx',{'word/document.xml':'<doc/>'});
 const bytes=new Uint8Array(await f.arrayBuffer());let central=-1;
 for(let i=0;i<bytes.length-4;i++)if(bytes[i]===0x50&&bytes[i+1]===0x4b&&bytes[i+2]===0x01&&bytes[i+3]===0x02){central=i;break;}
 assert.ok(central>=0);bytes[central+42]=0xff;bytes[central+43]=0xff;bytes[central+44]=0xff;bytes[central+45]=0xff;
 f.arrayBuffer=async()=>bytes.buffer;const r=await extractAttachmentText(f);assert.equal(r.status,'office-read-error');
});
