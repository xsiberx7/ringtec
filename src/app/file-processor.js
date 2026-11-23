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
 if(classifyAttachment(file)==='pdf')return {status:'pdf-pending',text:''};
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
export function attachmentStatusLabel(status){
 return ({'size-limit':'Boyut sınırı: 1,5 MB','text':'Metin çıkarıldı','read-error':'Okuma hatası','unsupported-content':'İçerik çıkarımı desteklenmiyor','pdf-pending':'PDF metin çıkarımı henüz etkin değil'})[status]||status;
}
