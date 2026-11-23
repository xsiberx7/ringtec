const MAX_FILE_BYTES=1500000, MAX_EXTRACTED_CHARS=12000;
export function classifyAttachment(file){
 const name=String(file?.name||'').toLowerCase(),type=String(file?.type||'').toLowerCase();
 if(type.startsWith('image/')||/\.(png|jpe?g|gif|webp|bmp|svg)$/i.test(name))return 'image';
 if(type==='application/pdf'||name.endsWith('.pdf'))return 'pdf';
 if(/\.(docx?|odt)$/i.test(name)||/word|document/.test(type))return 'document';
 if(/\.(xlsx?|ods)$/i.test(name)||/spreadsheet|excel/.test(type))return 'spreadsheet';
 if(/\.(pptx?|odp)$/i.test(name)||/presentation|powerpoint/.test(type))return 'presentation';
 if(type.startsWith('text/')||/\.(txt|md|csv|json|xml|html|htm|rtf)$/i.test(name))return 'text';
 return 'other';
}
export function describeAttachment(file){return {name:file?.name||'',category:classifyAttachment(file),mimeType:file?.type||'unknown',sizeBytes:Number(file?.size||0),sizeKB:Math.ceil(Number(file?.size||0)/1024)};}

export async function extractAttachmentText(file){
 if(!file||file.size>MAX_FILE_BYTES)return {status:'size-limit',text:''};
 const name=file.name.toLowerCase(),type=file.type||'';
 if(classifyAttachment(file)==='pdf')return await extractPdfText(file);
 if(classifyAttachment(file)==='image')return await extractImageText(file);
 if(type.startsWith('text/')||/\.(txt|md|csv|json|xml|html|htm|rtf)$/i.test(name)||type==='application/json'){
  try{
   let text=await file.text();
   if(/\.(html?|rtf)$/i.test(name)){
    text=text.replace(/<script[^>]*>[\s\S]*?<\/script>/gi,' ').replace(/<style[^>]*>[\s\S]*?<\/style>/gi,' ').replace(/<[^>]+>/g,' ');
    text=text.replace(/\{\\[^{}]+\}\s*/g,' ').replace(/\\[a-z]+-?\d* ?/gi,' ');
   }
   if(name.endsWith('.json')){try{text=JSON.stringify(JSON.parse(text),null,2);}catch{}}
   return {status:'text',text:text.slice(0,MAX_EXTRACTED_CHARS)};
  }catch{return {status:'read-error',text:''};}
 }
 return {status:'unsupported-content',text:''};
}

async function extractImageText(file){
 try{
  // Native Android host may expose an OCR bridge; browser APIs remain optional fallbacks.
  if(typeof window!=='undefined'&&window.BURTEKS_OCR&&typeof window.BURTEKS_OCR.recognize==='function'){
   const result=await window.BURTEKS_OCR.recognize(file);
   const text=String(result?.text||'').trim();
   return text?{status:'image-text',text:text.slice(0,MAX_EXTRACTED_CHARS)}:{status:'image-no-text',text:''};
  }
  if(typeof window==='undefined'||typeof createImageBitmap!=='function')
   return {status:'image-ocr-unavailable',text:''};
  if(typeof window.TextDetector!=='function')
   return {status:'image-ocr-unavailable',text:''};
  const bitmap=await createImageBitmap(file);
  try{
   const detector=new window.TextDetector();
   const results=await detector.detect(bitmap);
   const text=results.map(item=>item.rawValue||'').filter(Boolean).join('\n').trim();
   return text?{status:'image-text',text:text.slice(0,MAX_EXTRACTED_CHARS)}:{status:'image-no-text',text:''};
  }finally{bitmap.close?.();}
 }catch{return {status:'read-error',text:''};}
}
function decodePdfLiteral(value){return value.replace(/\\\\([\\\\()])/g,'$1').replace(/\\\\n/g,'\n').replace(/\\\\r/g,'\r').replace(/\\\\t/g,'\t').replace(/\\\\[0-7]{1,3}/g,' ');}
function hexPdfText(hex){let out='';for(let i=0;i+1<hex.length;i+=2)out+=String.fromCharCode(parseInt(hex.slice(i,i+2),16));return out;}
function extractPdfStrings(source){const chunks=[];for(const m of source.matchAll(/\\(((?:\\\\.|[^\\\\)])*)\\)\\s*Tj/g))chunks.push(decodePdfLiteral(m[1]));for(const m of source.matchAll(/\\[(.*?)\\]\\s*TJ/gs){const parts=[...m[1].matchAll(/\\(((?:\\\\.|[^\\\\)])*)\\)|<([0-9a-fA-F]+)>/g)];chunks.push(parts.map(x=>x[1]!==undefined?decodePdfLiteral(x[1]):hexPdfText(x[2])).join(''));}for(const m of source.matchAll(/<([0-9a-fA-F]{4,})>\\s*Tj/g))chunks.push(hexPdfText(m[1]));return chunks.join(' ');}
async function extractPdfText(file){try{const bytes=new Uint8Array(await file.arrayBuffer());let raw='';for(let i=0;i<bytes.length;i++)raw+=String.fromCharCode(bytes[i]);if(!raw.startsWith('%PDF-'))return {status:'pdf-invalid',text:''};const streams=[];const re=/stream\\r?\\n([\\s\\S]*?)\\r?\\nendstream/g;let m;while((m=re.exec(raw))!==null){let data=m[1];const preceding=raw.slice(Math.max(0,m.index-180),m.index);if(/\\/FlateDecode\\b/.test(preceding)&&typeof DecompressionStream==='function'){try{const compressed=Uint8Array.from(data,c=>c.charCodeAt(0));const ds=new DecompressionStream('deflate');const writer=ds.writable.getWriter();await writer.write(compressed);await writer.close();data=await new Response(ds.readable).text();}catch{continue;}}else if(/\\/Filter\\b/.test(preceding))continue;streams.push(data);}const text=streams.map(extractPdfStrings).join(' ').replace(/[\\x00-\\x08\\x0B\\x0C\\x0E-\\x1F]/g,' ').replace(/\\s+/g,' ').trim();if(!text)return {status:'pdf-no-text',text:''};return {status:'pdf-text',text:text.slice(0,MAX_EXTRACTED_CHARS)};}catch{return {status:'read-error',text:''};}}

export function attachmentStatusLabel(status){
 return ({'size-limit':'Boyut sınırı: 1,5 MB','text':'Metin çıkarıldı','read-error':'Okuma hatası','unsupported-content':'İçerik çıkarımı desteklenmiyor','pdf-pending':'PDF çıkarımı beklemede','pdf-text':'PDF metni çıkarıldı','pdf-no-text':'PDF içinde çıkarılabilir metin bulunamadı','pdf-invalid':'Geçersiz PDF','image-text':'Görsel metni çıkarıldı','image-no-text':'Görselde metin bulunamadı','image-ocr-unavailable':'OCR motoru bu cihazda hazır değil'})[status]||status;
}
