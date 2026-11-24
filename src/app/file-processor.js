const MAX_FILE_BYTES=1500000, MAX_EXTRACTED_CHARS=12000, MAX_ZIP_ENTRY_BYTES=6000000;
const MAX_PDF_STREAM_BYTES=6000000;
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
 if(classifyAttachment(file)==='document')return await extractOfficeDocument(file);
 if(classifyAttachment(file)==='spreadsheet')return await extractOfficeSpreadsheet(file);
 if(classifyAttachment(file)==='presentation')return await extractOfficePresentation(file);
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


async function readZipEntries(file){
 const bytes=new Uint8Array(await file.arrayBuffer()),view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 let eocd=-1;for(let i=bytes.length-22;i>=Math.max(0,bytes.length-65558);i--){if(view.getUint32(i,true)===0x06054b50){eocd=i;break;}}
 if(eocd<0)throw new Error('ZIP directory missing');
 const count=view.getUint16(eocd+10,true),centralOffset=view.getUint32(eocd+16,true),directorySize=view.getUint32(eocd+12,true);let offset=centralOffset;
 if(count>512||directorySize>1000000||centralOffset+directorySize>eocd||centralOffset+directorySize>bytes.length)throw new Error('ZIP directory exceeds structural limits');
 if(count===0xffff||centralOffset===0xffffffff||directorySize===0xffffffff)throw new Error('ZIP64 unsupported');
 const entries=new Map();
 for(let i=0;i<count;i++){
  if(offset+46>centralOffset+directorySize||view.getUint32(offset,true)!==0x02014b50)throw new Error('Invalid ZIP entry');
  const flags=view.getUint16(offset+8,true),method=view.getUint16(offset+10,true),compressedSize=view.getUint32(offset+20,true),uncompressedSize=view.getUint32(offset+24,true),nameLength=view.getUint16(offset+28,true),extraLength=view.getUint16(offset+30,true),commentLength=view.getUint16(offset+32,true),localOffset=view.getUint32(offset+42,true);
  if(flags&1)throw new Error('Encrypted ZIP unsupported');
  if(localOffset>=centralOffset||offset+46+nameLength+extraLength+commentLength>centralOffset+directorySize)throw new Error('Invalid ZIP entry bounds');
  const name=new TextDecoder().decode(bytes.slice(offset+46,offset+46+nameLength));
  if(!name||entries.has(name))throw new Error('Invalid or duplicate ZIP entry');
  entries.set(name,{method,compressedSize,uncompressedSize,localOffset});offset+=46+nameLength+extraLength+commentLength;
 }
 if(offset!==centralOffset+directorySize)throw new Error('ZIP directory length mismatch');
 return async(name)=>{
  const entry=entries.get(name);if(!entry)return '';
  if(entry.uncompressedSize>MAX_ZIP_ENTRY_BYTES)throw new Error('ZIP entry exceeds expansion limit');
  const p=entry.localOffset;if(p+30>centralOffset||view.getUint32(p,true)!==0x04034b50)throw new Error('Invalid ZIP local header');
  const start=p+30+view.getUint16(p+26,true)+view.getUint16(p+28,true),end=start+entry.compressedSize;
  if(start>centralOffset||end>centralOffset||end<start)throw new Error('ZIP payload outside data region');
  const compressed=bytes.slice(start,end);
  if(entry.method===0){
   if(entry.compressedSize!==entry.uncompressedSize)throw new Error('ZIP stored size mismatch');
   return new TextDecoder().decode(compressed);
  }
  if(entry.method!==8||typeof DecompressionStream!=='function')throw new Error('ZIP compression unsupported');
  const stream=new Blob([compressed]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
  const reader=stream.getReader(),chunks=[];let total=0;
  try{
   while(true){
    const part=await reader.read();
    if(part.done)break;
    total+=part.value.byteLength;
    if(total>MAX_ZIP_ENTRY_BYTES){
     try{await reader.cancel();}catch{}
     throw new Error('Expanded ZIP entry too large');
    }
    chunks.push(part.value);
   }
  }finally{reader.releaseLock();}
  if(total!==entry.uncompressedSize)throw new Error('ZIP expanded size mismatch');
  const expanded=new Uint8Array(total);let cursor=0;
  for(const chunk of chunks){expanded.set(chunk,cursor);cursor+=chunk.byteLength;}
  return new TextDecoder().decode(expanded);
 };
}
function xmlText(xml){
 if(typeof DOMParser==='undefined')return xml.replace(/<[^>]+>/g,' ').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'");
 const doc=new DOMParser().parseFromString(xml,'application/xml');
 if(doc.querySelector('parsererror'))throw new Error('Invalid XML');
 const paragraphs=[...doc.getElementsByTagName('*')].filter(el=>el.localName==='p');
 if(paragraphs.length)return paragraphs.map(el=>el.textContent||'').filter(Boolean).join('\n');
 return [...doc.getElementsByTagName('*')].filter(el=>el.localName==='t').map(el=>el.textContent||'').filter(Boolean).join('\n');
}
async function extractOfficeDocument(file){
 try{
  const name=file.name.toLowerCase();if(!name.endsWith('.docx')&&!name.endsWith('.odt'))return {status:'office-format-unsupported',text:''};
  const read=await readZipEntries(file);let xml='';
  if(name.endsWith('.docx'))xml=await read('word/document.xml');
  else if(name.endsWith('.odt'))xml=await read('content.xml');
  else return {status:'office-format-unsupported',text:''};
  if(!xml)return {status:'office-content-missing',text:''};
  const text=xmlText(xml).trim();return text?{status:'office-text',text:text.slice(0,MAX_EXTRACTED_CHARS)}:{status:'office-no-text',text:''};
 }catch{return {status:'office-read-error',text:''};}
}
async function extractOfficeSpreadsheet(file){
 try{
  const name=file.name.toLowerCase();if(!name.endsWith('.xlsx')&&!name.endsWith('.ods'))return {status:'office-format-unsupported',text:''};
  const read=await readZipEntries(file);let xml='';
  if(name.endsWith('.xlsx')){
   const shared=await read('xl/sharedStrings.xml'),strings=shared?[...shared.matchAll(/<si\b[^>]*>([\s\S]*?)<\/si>/g)].map(item=>[...item[1].matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map(m=>m[1]).join('').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'")):[];
   const sheets=Array.from({length:20},(_,i)=>i+1);const chunks=[];for(const n of sheets){const part=await read('xl/worksheets/sheet'+n+'.xml');if(!part)break;for(const row of part.matchAll(/<row\b[^>]*>([\s\S]*?)<\/row>/g)){const cells=[...row[1].matchAll(/<c\b([^>]*)>([\s\S]*?)<\/c>/g)].map(cell=>{const value=(cell[2].match(/<v>([\s\S]*?)<\/v>/)||[])[1]||'';const inline=(cell[2].match(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/)||[])[1]||'';return /t="s"/.test(cell[1])?(strings[Number(value)]||''):(/t="inlineStr"/.test(cell[1])?inline:value);});chunks.push(cells.join(' | '));}}
   xml=chunks.join('\n');
  }else if(name.endsWith('.ods'))xml=await read('content.xml');
  else return {status:'office-format-unsupported',text:''};
  const text=(name.endsWith('.ods')?xmlText(xml):xml).trim();
  return text?{status:'office-text',text:text.slice(0,MAX_EXTRACTED_CHARS)}:{status:'office-no-text',text:''};
 }catch{return {status:'office-read-error',text:''};}
}
async function extractOfficePresentation(file){
 try{
  const name=file.name.toLowerCase();if(!name.endsWith('.pptx')&&!name.endsWith('.odp'))return {status:'office-format-unsupported',text:''};
  const read=await readZipEntries(file);let text='';
  if(name.endsWith('.pptx')){const parts=[];for(let i=1;i<=100;i++){const xml=await read('ppt/slides/slide'+i+'.xml');if(!xml)break;parts.push(xmlText(xml));}text=parts.join('\n');}
  else if(name.endsWith('.odp'))text=xmlText(await read('content.xml'));
  else return {status:'office-format-unsupported',text:''};
  text=text.trim();return text?{status:'office-text',text:text.slice(0,MAX_EXTRACTED_CHARS)}:{status:'office-no-text',text:''};
 }catch{return {status:'office-read-error',text:''};}
}

async function extractImageText(file){
 try{
  if(typeof window!=='undefined'&&window.AndroidOcrBridge&&typeof window.AndroidOcrBridge.recognizeBase64==='function'){
   if(typeof createImageBitmap!=='function')return {status:'image-ocr-unavailable',text:''};
   const bitmap=await createImageBitmap(file);
   try{
    const scale=Math.min(1,1800/Math.max(bitmap.width,bitmap.height));
    const canvas=document.createElement('canvas');
    canvas.width=Math.max(1,Math.round(bitmap.width*scale));
    canvas.height=Math.max(1,Math.round(bitmap.height*scale));
    const context=canvas.getContext('2d',{alpha:false});
    if(!context)return {status:'image-ocr-unavailable',text:''};
    context.drawImage(bitmap,0,0,canvas.width,canvas.height);
    const encoded=canvas.toDataURL('image/jpeg',0.82).split(',')[1]||'';
    const requestId=(globalThis.crypto?.randomUUID?.()||('ocr-'+Date.now()+'-'+Math.random().toString(36).slice(2))).slice(0,80);
    const result=await new Promise((resolve,reject)=>{
     const timeout=setTimeout(()=>{window.removeEventListener('burteks-ai-ocr-result',onResult);reject(new Error('OCR zaman aşımı'));},45000);
     const onResult=event=>{if(event.detail?.requestId!==requestId)return;clearTimeout(timeout);window.removeEventListener('burteks-ai-ocr-result',onResult);resolve(event.detail);};
     window.addEventListener('burteks-ai-ocr-result',onResult);
     try{window.AndroidOcrBridge.recognizeBase64(encoded,requestId);}catch(error){clearTimeout(timeout);window.removeEventListener('burteks-ai-ocr-result',onResult);reject(error);}
    });
    const text=String(result.text||'').trim();
    if(result.status==='success'&&text)return {status:'image-text',text:text.slice(0,MAX_EXTRACTED_CHARS)};
    if(result.status==='empty')return {status:'image-no-text',text:''};
    return {status:'read-error',text:''};
   }finally{bitmap.close?.();}
  }
  // Browser OCR is only a fallback where TextDetector is implemented.
  if(typeof window==='undefined'||typeof createImageBitmap!=='function'||typeof window.TextDetector!=='function')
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
function bytesToBinaryString(bytes){
 let binary='';
 for(let i=0;i<bytes.length;i+=0x8000)binary+=String.fromCharCode(...bytes.subarray(i,Math.min(i+0x8000,bytes.length)));
 return binary;
}
function decodePdfLiteral(value){return value.replace(/\\([\\()])/g,'$1').replace(/\n/g,'\n').replace(/\r/g,'\r').replace(/\\t/g,'\t').replace(/\\[0-7]{1,3}/g,' ');}
function hexPdfText(hex){let out='';for(let i=0;i+1<hex.length;i+=2)out+=String.fromCharCode(parseInt(hex.slice(i,i+2),16));return out;}
function extractPdfStrings(source){
 const chunks=[];
 const literalTj=new RegExp(String.raw`\(((?:\\.|[^\\)])*)\)\s*Tj`,'g');
 const arrayTj=new RegExp(String.raw`\[(.*?)\]\s*TJ`,'gs');
 const literalOrHex=new RegExp(String.raw`\(((?:\\.|[^\\)])*)\)|<([0-9a-fA-F]+)>`,'g');
 for(const match of source.matchAll(literalTj))chunks.push(decodePdfLiteral(match[1]));
 for(const match of source.matchAll(arrayTj)){
  const parts=[...match[1].matchAll(literalOrHex)];
  chunks.push(parts.map(part=>part[1]!==undefined?decodePdfLiteral(part[1]):hexPdfText(part[2])).join(''));
 }
 for(const match of source.matchAll(/<([0-9a-fA-F]{4,})>\s*Tj/g))chunks.push(hexPdfText(match[1]));
 return chunks.join(' ');
}
async function inflatePdfStream(compressed,remainingBytes){
 const stream=new Blob([compressed]).stream().pipeThrough(new DecompressionStream('deflate'));
 const reader=stream.getReader(),chunks=[];let total=0;
 try{
  while(true){
   const part=await reader.read();
   if(part.done)break;
   total+=part.value.byteLength;
   if(total>remainingBytes){
    try{await reader.cancel();}catch{}
    throw new Error('PDF stream expansion limit exceeded');
   }
   chunks.push(part.value);
  }
 }finally{reader.releaseLock();}
 const expanded=new Uint8Array(total);let cursor=0;
 for(const chunk of chunks){expanded.set(chunk,cursor);cursor+=chunk.byteLength;}
 return {text:new TextDecoder().decode(expanded),byteLength:total};
}
function maskKnownPdfStreamPayloads(raw,indirectLengths){
 const spans=[];let cursor=0;
 while(true){
  const marker=raw.indexOf('stream',cursor);
  if(marker<0)break;
  if(marker>0&&/[A-Za-z]/.test(raw[marker-1])){cursor=marker+6;continue;}
  const eol=raw[marker+6];
  if(eol!=='\n'&&eol!=='\r'){cursor=marker+6;continue;}
  let start=marker+7;
  if(eol==='\r'&&raw[start]==='\n')start++;
  const dictStart=raw.lastIndexOf('<<',marker),dictEnd=raw.lastIndexOf('>>',marker);
  const dictionary=dictStart>=0&&dictEnd>dictStart&&marker-dictStart<4096?raw.slice(dictStart,marker):'';
  const directLength=dictionary.match(/\/Length\s+(\d+)\b(?!\s+\d+\s+R\b)/);
  const indirectLength=dictionary.match(/\/Length\s+(\d+)\s+(\d+)\s+R\b/);
  const length=directLength?Number(directLength[1]):indirectLength?indirectLengths.get(indirectLength[1]+' '+indirectLength[2]):undefined;
  if(length===undefined||!Number.isSafeInteger(length)||length<0){cursor=marker+6;continue;}
  const dataEnd=start+length;
  if(dataEnd>raw.length){cursor=marker+6;continue;}
  let terminator=dataEnd;
  if(raw.slice(terminator,terminator+2)==='\r\n')terminator+=2;
  else if(raw[terminator]==='\n'||raw[terminator]==='\r')terminator++;
  if(raw.slice(terminator,terminator+9)!=='endstream'){cursor=marker+6;continue;}
  if(dataEnd>start)spans.push([start,dataEnd]);
  cursor=terminator+9;
 }
 if(!spans.length)return raw;
 const parts=[];let offset=0;
 for(const [start,end] of spans){parts.push(raw.slice(offset,start),' '.repeat(end-start));offset=end;}
 parts.push(raw.slice(offset));
 return parts.join('');
}
function findPdfStreamFallbackBoundary(raw,start){
 let marker=raw.indexOf('endstream',start);
 while(marker>=0){
  const previous=raw[marker-1],beforePrevious=raw[marker-2];
  const hasLineBreak=previous==='\n'||previous==='\r';
  const next=raw[marker+9];
  const hasTokenBoundary=next===undefined||/[\s()[\]<>/%]/.test(next);
  if(hasLineBreak&&hasTokenBoundary){
   const dataEnd=previous==='\n'&&beforePrevious==='\r'?marker-2:marker-1;
   return {dataEnd,terminatorEnd:marker+9};
  }
  marker=raw.indexOf('endstream',marker+9);
 }
 return null;
}
function readPdfStreams(raw){
 const streams=[];let cursor=0;
 let indirectLengths=new Map();
 const objectPattern=/(\d+)\s+(\d+)\s+obj\b([\s\S]*?)\bendobj\b/g;
 // Mask known stream payloads before scanning object bodies. Payload text must
 // not be mistaken for a standalone indirect /Length object.
 for(let pass=0;pass<3;pass++){
  const searchable=maskKnownPdfStreamPayloads(raw,indirectLengths);
  const resolved=new Map();let objectMatch;
  objectPattern.lastIndex=0;
  while((objectMatch=objectPattern.exec(searchable))){
   const value=objectMatch[3].trim();
   if(/^\d+$/.test(value)){
    const length=Number(value);
    if(Number.isSafeInteger(length))resolved.set(objectMatch[1]+' '+objectMatch[2],length);
   }
  }
  indirectLengths=resolved;
 }
 while(true){
  const marker=raw.indexOf('stream',cursor);
  if(marker<0)break;
  if(marker>0&&/[A-Za-z]/.test(raw[marker-1])){cursor=marker+6;continue;}
  const eol=raw[marker+6];
  if(eol!=='\n'&&eol!=='\r'){cursor=marker+6;continue;}
  let start=marker+7;
  if(eol==='\r'&&raw[start]==='\n')start++;
  const dictStart=raw.lastIndexOf('<<',marker),dictEnd=raw.lastIndexOf('>>',marker);
  const dictionary=dictStart>=0&&dictEnd>dictStart&&marker-dictStart<4096?raw.slice(dictStart,marker):'';
  const directLength=dictionary.match(/\/Length\s+(\d+)\b(?!\s+\d+\s+R\b)/);
  const indirectLength=dictionary.match(/\/Length\s+(\d+)\s+(\d+)\s+R\b/);
  const length=directLength?Number(directLength[1]):indirectLength?indirectLengths.get(indirectLength[1]+' '+indirectLength[2]):undefined;
  if(length===undefined){
   const fallback=findPdfStreamFallbackBoundary(raw,start);
   if(!fallback)throw new Error('PDF stream terminator missing');
   streams.push({data:raw.slice(start,fallback.dataEnd),dictionary});
   cursor=fallback.terminatorEnd;
   continue;
  }
  const dataEnd=start+length;
  if(!Number.isSafeInteger(length)||length<0||dataEnd>raw.length)throw new Error('Invalid PDF stream length');
  let terminator=dataEnd;
  if(raw.slice(terminator,terminator+2)==='\r\n')terminator+=2;
  else if(raw[terminator]==='\n'||raw[terminator]==='\r')terminator++;
  if(raw.slice(terminator,terminator+9)!=='endstream')throw new Error('PDF stream boundary mismatch');
  streams.push({data:raw.slice(start,dataEnd),dictionary});
  cursor=terminator+9;
 }
 return streams;
}
async function extractPdfText(file){
 try{
  if(typeof window!=='undefined'&&window.AndroidOcrBridge&&typeof window.AndroidOcrBridge.recognizePdfBase64==='function'){
   const bytes=new Uint8Array(await file.arrayBuffer());
   if(bytes.length<5||String.fromCharCode(...bytes.subarray(0,5))!=='%PDF-')return {status:'pdf-invalid',text:''};
   const binary=bytesToBinaryString(bytes);
   const encoded=btoa(binary);
   const requestId=(globalThis.crypto?.randomUUID?.()||('pdf-ocr-'+Date.now()+'-'+Math.random().toString(36).slice(2))).slice(0,80);
   const result=await new Promise((resolve,reject)=>{
    const timeout=setTimeout(()=>{window.removeEventListener('burteks-ai-ocr-result',onResult);reject(new Error('PDF OCR zaman aşımı'));},90000);
    const onResult=event=>{if(event.detail?.requestId!==requestId)return;clearTimeout(timeout);window.removeEventListener('burteks-ai-ocr-result',onResult);resolve(event.detail);};
    window.addEventListener('burteks-ai-ocr-result',onResult);
    try{window.AndroidOcrBridge.recognizePdfBase64(encoded,requestId);}catch(error){clearTimeout(timeout);window.removeEventListener('burteks-ai-ocr-result',onResult);reject(error);}
   });
   const text=String(result.text||'').trim();
   if(result.status==='success'&&text)return {status:'pdf-text',text:text.slice(0,MAX_EXTRACTED_CHARS)};
   if(result.status==='empty')return {status:'pdf-no-text',text:''};
   return {status:'read-error',text:''};
  }
  const bytes=new Uint8Array(await file.arrayBuffer());
  const raw=bytesToBinaryString(bytes);
  if(!raw.startsWith('%PDF-'))return {status:'pdf-invalid',text:''};
  const streams=[];let totalStreamBytes=0;
  for(const stream of readPdfStreams(raw)){
   let data=stream.data;const preceding=stream.dictionary;
   if(/\/FlateDecode\b/.test(preceding)){
    if(typeof DecompressionStream!=='function')continue;
    const compressed=Uint8Array.from(data,c=>c.charCodeAt(0));
    const expanded=await inflatePdfStream(compressed,MAX_PDF_STREAM_BYTES-totalStreamBytes);
    data=expanded.text;totalStreamBytes+=expanded.byteLength;
   }else if(/\/Filter\b/.test(preceding))continue;
   else{
    totalStreamBytes+=data.length;
    if(totalStreamBytes>MAX_PDF_STREAM_BYTES)throw new Error('PDF stream size limit exceeded');
   }
   streams.push(data);
  }
  const text=streams.map(extractPdfStrings).join(' ').replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g,' ').replace(/\s+/g,' ').trim();
  if(!text)return {status:'pdf-no-text',text:''};
  return {status:'pdf-text',text:text.slice(0,MAX_EXTRACTED_CHARS)};
 }catch{return {status:'read-error',text:''};}
}

export function attachmentStatusLabel(status){
 return ({'size-limit':'Boyut sınırı: 1,5 MB','text':'Metin çıkarıldı','read-error':'Okuma hatası','unsupported-content':'İçerik çıkarımı desteklenmiyor','pdf-pending':'PDF çıkarımı beklemede','pdf-text':'PDF metni çıkarıldı','pdf-no-text':'PDF içinde çıkarılabilir metin bulunamadı','pdf-invalid':'Geçersiz PDF','image-text':'Görsel metni çıkarıldı','image-no-text':'Görselde metin bulunamadı','image-ocr-unavailable':'OCR motoru bu cihazda hazır değil','office-text':'Office metni çıkarıldı','office-no-text':'Office dosyasında metin bulunamadı','office-content-missing':'Belge içeriği bulunamadı','office-read-error':'Office dosyası okunamadı','office-format-unsupported':'Eski Office biçimi desteklenmiyor; DOCX/XLSX/PPTX kullanın'})[status]||status;
}
