import test from 'node:test';
import assert from 'node:assert/strict';
import { classifyAttachment, extractAttachmentText, attachmentStatusLabel } from '../src/app/file-processor.js';
function mockFile(name,content,type=''){
 const bytes=new TextEncoder().encode(content);
 return {name,type,size:bytes.length,text:async()=>content,arrayBuffer:async()=>bytes.buffer};
}
function mockBinaryFile(name,bytes,type='application/pdf'){
 const data=Buffer.from(bytes);
 return {name,type,size:data.length,arrayBuffer:async()=>data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength)};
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
 const content='BT (Textile PDF test) Tj ET';
 const pdf='%PDF-1.4\n1 0 obj << /Length '+content.length+' >> stream\n'+content+'\nendstream\nendobj\n%%EOF';
 const r=await extractAttachmentText(mockFile('sample.pdf',pdf,'application/pdf'));
 assert.equal(r.status,'pdf-text');assert.match(r.text,/Textile PDF test/);
});
test('uses declared PDF stream length when payload contains endstream-like bytes',async()=>{
 const content='BT (before\nendstream\ninside after) Tj ET';
 const pdf='%PDF-1.4\n1 0 obj << /Length '+content.length+' >> stream\n'+content+'\nendstream\nendobj\n%%EOF';
 const r=await extractAttachmentText(mockFile('embedded-marker.pdf',pdf,'application/pdf'));
 assert.equal(r.status,'pdf-text');assert.match(r.text,/before\s+endstream\s+inside after/);
});
test('resolves indirect PDF stream lengths before scanning stream terminators',async()=>{
 const content='BT (indirect before\nendstream\ninside after) Tj ET';
 const pdf='%PDF-1.4\n1 0 obj << /Length 5 0 R >> stream\n'+content+'\nendstream\nendobj\n5 0 obj '+content.length+' endobj\n%%EOF';
 const r=await extractAttachmentText(mockFile('indirect-length.pdf',pdf,'application/pdf'));
 assert.equal(r.status,'pdf-text');assert.match(r.text,/indirect before\s+endstream\s+inside after/);
});
test('does not resolve indirect PDF lengths from fake objects embedded in another stream',async()=>{
 const payload='BT (payload has fake object\n5 0 obj\n999\nendobj\nmarker) Tj ET';
 const indirectPayload='BT (indirect boundary remains valid) Tj ET';
 const actualLength=indirectPayload.length;
 const first='%PDF-1.4\n5 0 obj\n'+actualLength+'\nendobj\n1 0 obj << /Length '+payload.length+' >> stream\n'+payload+'\nendstream\nendobj\n';
 const second='2 0 obj << /Length 5 0 R >> stream\n'+indirectPayload+'\nendstream\nendobj\n%%EOF';
 const r=await extractAttachmentText(mockFile('isolated-length.pdf',first+second,'application/pdf'));
 assert.equal(r.status,'pdf-text');assert.match(r.text,/indirect boundary remains valid/);
});
test('rejects PDF streams whose declared byte length misses the terminator',async()=>{
 const content='BT (broken boundary) Tj ET';
 const pdf='%PDF-1.4\n1 0 obj << /Length '+(content.length+3)+' >> stream\n'+content+'\nendstream\nendobj\n%%EOF';
 const r=await extractAttachmentText(mockFile('bad-length.pdf',pdf,'application/pdf'));
 assert.equal(r.status,'read-error');
});
test('supports CR-only line endings when falling back to a PDF stream terminator',async()=>{
 const content='BT (CR-only fallback text) Tj ET';
 const pdf='%PDF-1.4\r1 0 obj << >> stream\r'+content+'\rendstream\rendobj\r%%EOF';
 const r=await extractAttachmentText(mockFile('cr-only-stream.pdf',pdf,'application/pdf'));
 assert.equal(r.status,'pdf-text');assert.match(r.text,/CR-only fallback text/);
});
test('does not accept endstream keyword prefixes as PDF stream terminators',async()=>{
 const content='BT (payload contains endstreamFake but remains text) Tj ET';
 const pdf='%PDF-1.4\\n1 0 obj << >> stream\\n'+content+'\\nendstream\\nendobj\\n%%EOF';
 const r=await extractAttachmentText(mockFile('keyword-prefix.pdf',pdf,'application/pdf'));
 assert.equal(r.status,'pdf-text');assert.match(r.text,/endstreamFake/);
});
test('converts large PDF byte buffers in bounded chunks',async()=>{
 const content='A'.repeat(700_000);
 const pdf='%PDF-1.4\n1 0 obj << >> stream\nBT ('+content+') Tj ET\nendstream\nendobj\n%%EOF';
 const bytes=Buffer.from(pdf,'latin1');
 assert.ok(bytes.length<1_500_000,'fixture remains within attachment size limit');
 const r=await extractAttachmentText(mockBinaryFile('large-text.pdf',bytes));
 assert.equal(r.status,'pdf-text');assert.equal(r.text.length,12_000);assert.equal(r.text,'A'.repeat(12_000));
});
test('rejects invalid and empty-text PDFs explicitly',async()=>{
 assert.equal((await extractAttachmentText(mockFile('bad.pdf','not pdf'))).status,'pdf-invalid');
 const pdf='%PDF-1.4\n1 0 obj << >> stream\nq Q\nendstream\nendobj';
 assert.equal((await extractAttachmentText(mockFile('blank.pdf',pdf))).status,'pdf-no-text');
});
test('extracts text from a FlateDecode PDF stream',async()=>{
 const content=Buffer.from('BT (Flate textile text) Tj ET');
 const compressed=deflateSync(content);
 const pdf=Buffer.concat([Buffer.from('%PDF-1.4\n1 0 obj << /Filter /FlateDecode /Length '+compressed.length+' >> stream\n'),compressed,Buffer.from('\nendstream\nendobj\n%%EOF')]);
 const r=await extractAttachmentText(mockBinaryFile('flate.pdf',pdf));
 assert.equal(r.status,'pdf-text');assert.match(r.text,/Flate textile text/);
});
test('stops PDF FlateDecode expansion when aggregate output exceeds six megabytes',async()=>{
 const content=Buffer.from('BT ('+'A'.repeat(6_100_000)+') Tj ET');
 const compressed=deflateSync(content);
 const pdf=Buffer.concat([Buffer.from('%PDF-1.4\n1 0 obj << /Filter /FlateDecode /Length '+compressed.length+' >> stream\n'),compressed,Buffer.from('\nendstream\nendobj\n%%EOF')]);
 assert.ok(pdf.length<1_500_000,'compressed PDF remains within attachment size limit');
 const r=await extractAttachmentText(mockBinaryFile('flate-expansion-limit.pdf',pdf));
 assert.equal(r.status,'read-error');
});

test('enforces file size and exposes status label',async()=>{
 const huge={name:'large.txt',size:1500001,text:async()=>''};
 assert.equal((await extractAttachmentText(huge)).status,'size-limit');
 assert.match(attachmentStatusLabel('pdf-text'),/PDF metni/);
});

import { deflateRawSync, deflateSync } from 'node:zlib';
function zipFile(entries,{method=8}={}){
 const local=[],central=[];let offset=0;
 for(const [name,value] of Object.entries(entries)){
  const n=Buffer.from(name),raw=Buffer.from(value),packed=method===0?raw:deflateRawSync(raw);
  const lh=Buffer.alloc(30);lh.writeUInt32LE(0x04034b50,0);lh.writeUInt16LE(20,4);lh.writeUInt16LE(method,8);lh.writeUInt32LE(packed.length,18);lh.writeUInt32LE(raw.length,22);lh.writeUInt16LE(n.length,26);
  local.push(lh,n,packed);
  const ch=Buffer.alloc(46);ch.writeUInt32LE(0x02014b50,0);ch.writeUInt16LE(20,4);ch.writeUInt16LE(20,6);ch.writeUInt16LE(method,10);ch.writeUInt32LE(packed.length,20);ch.writeUInt32LE(raw.length,24);ch.writeUInt16LE(n.length,28);ch.writeUInt32LE(offset,42);
  central.push(ch,n);offset+=lh.length+n.length+packed.length;
 }
 const directory=Buffer.concat(central),end=Buffer.alloc(22);end.writeUInt32LE(0x06054b50,0);end.writeUInt16LE(Object.keys(entries).length,8);end.writeUInt16LE(Object.keys(entries).length,10);end.writeUInt32LE(directory.length,12);end.writeUInt32LE(offset,16);
 return Buffer.concat([...local,directory,end]);
}
function mockZip(name,entries,options){
 const bytes=zipFile(entries,options);return {bytes,name,type:'application/octet-stream',size:bytes.length,arrayBuffer:async()=>bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)};
}
function mutateCentralUncompressedSize(file,size){
 const bytes=Buffer.from(file.bytes||[]);
 let central=-1;
 for(let i=0;i<=bytes.length-4;i++)if(bytes.readUInt32LE(i)===0x02014b50){central=i;break;}
 assert.ok(central>=0,'ZIP central directory entry exists');
 bytes.writeUInt32LE(size,central+24);
 return {name:file.name,type:file.type,size:bytes.length,arrayBuffer:async()=>bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)};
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

test('extracts DOCX content from a stored ZIP entry with consistent sizes',async()=>{
 const f=mockZip('stored.docx',{'word/document.xml':'<w:document><w:p><w:t>Depolanmış metin</w:t></w:p></w:document>'},{method:0});
 const r=await extractAttachmentText(f);assert.equal(r.status,'office-text');assert.match(r.text,/Depolanmış metin/);
});
test('rejects stored ZIP entries when compressed and declared sizes disagree',async()=>{
 const original=mockZip('stored-mismatch.docx',{'word/document.xml':'<doc>size check</doc>'},{method:0});
 const f=mutateCentralUncompressedSize(original,original.bytes.length);
 const r=await extractAttachmentText(f);assert.equal(r.status,'office-read-error');
});
test('rejects deflate ZIP entries when actual expansion differs from declared size',async()=>{
 const original=mockZip('deflate-mismatch.docx',{'word/document.xml':'<doc>size check</doc>'});
 const raw=Buffer.from('<doc>size check</doc>');
 const f=mutateCentralUncompressedSize(original,raw.length+1);
 const r=await extractAttachmentText(f);assert.equal(r.status,'office-read-error');
});
test('stops streaming ZIP expansion as soon as the actual output exceeds the cap',async()=>{
 const expanded='<w:document><w:p><w:t>'+'A'.repeat(6_100_000)+'</w:t></w:p></w:document>';
 const original=mockZip('expansion-limit.docx',{'word/document.xml':expanded});
 assert.ok(original.size<1_500_000,'compressed fixture remains within attachment size limit');
 const f=mutateCentralUncompressedSize(original,6_000_000);
 const r=await extractAttachmentText(f);assert.equal(r.status,'office-read-error');
});
