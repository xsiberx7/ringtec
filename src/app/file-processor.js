const MAX_FILE_BYTES=1500000, MAX_EXTRACTED_CHARS=12000;
export async function extractAttachmentText(file){
 if(!file||file.size>MAX_FILE_BYTES)return {status:'size-limit',text:''};
 const name=file.name.toLowerCase(),type=file.type||'';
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
 return ({'size-limit':'Boyut sınırı: 1,5 MB','text':'Metin çıkarıldı','read-error':'Okuma hatası','unsupported-content':'İçerik çıkarımı desteklenmiyor'})[status]||status;
}
