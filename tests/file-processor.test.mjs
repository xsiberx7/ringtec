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
