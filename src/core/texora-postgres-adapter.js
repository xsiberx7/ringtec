// Stage 604: validate and bound source metadata before it becomes user-facing evidence.
const boundedText=(value,max)=>{
 const text=String(value??'').trim();
 return text?text.slice(0,max):null;
};
const validSourceDate=(value)=>{
 if(value==null||value==='')return null;
 const date=String(value);
 if(!/^\\d{4}-\\d{2}-\\d{2}$/.test(date))return undefined;
 const parsed=new Date(date+'T00:00:00Z');
 return Number.isFinite(parsed.getTime())&&parsed.toISOString().slice(0,10)===date?date:undefined;
};
const validSourceUrl=(value)=>{
 if(value==null||value==='')return null;
 try {
  const url=new URL(String(value));
  if(!['http:','https:'].includes(url.protocol)||!url.hostname||url.username||url.password)return undefined;
  return url.toString();
 } catch { return undefined; }
};
export function normalizeKnowledgeSource(row={}) {
 const title=boundedText(row.source_title,240);
 const locator=boundedText(row.source_locator,320);
 const sourceId=row.source_id;
 const sourceIdValid=(typeof sourceId==='number'&&Number.isSafeInteger(sourceId)&&sourceId>0)
  ||(typeof sourceId==='string'&&/^\\d+$/.test(sourceId)&&!/^0+$/.test(sourceId));
 const publishedAt=validSourceDate(row.source_published_at);
 const url=validSourceUrl(row.source_url);
 if(!title||!locator||!sourceIdValid||publishedAt===undefined||url===undefined)return null;
 return {
  title,locator,source_id:sourceId,
  publisher:boundedText(row.source_publisher,160),
  version:boundedText(row.source_version,80),
  ...(publishedAt?{published_at:publishedAt}:{}),
  ...(url?{url}:{})
 };
}
const safeRow=(row,source)=>({
 scope:'EDUCATIONAL_REFERENCE',content_review_status:'REVIEWED',
 chunk_review_status:'REVIEWED',rights_status:'APPROVED',
 content_id:row.content_id,chunk_id:row.chunk_id,title:row.title,
 heading:row.heading_text,domain:row.domain_id,chunk_text:String(row.chunk_text).trim(),
 source
});
export const TEXORA_EVIDENCE_SQL=`SELECT d.content_id,d.chunk_id,d.title,d.heading_text,d.domain_id,
 c.chunk_text,src.title AS source_title,src.source_location AS source_locator,
 src.id AS source_id,src.publisher AS source_publisher,src.version AS source_version,
 src.published_at AS source_published_at,src.source_url
 FROM eligible_knowledge_search_documents d
 JOIN knowledge_chunks c ON c.id=d.chunk_id
 JOIN LATERAL (
  SELECT s.id,s.title,s.publisher,s.version,s.published_at,s.source_url,cs.source_location
  FROM knowledge_content_sources cs
  JOIN knowledge_sources s ON s.id=cs.source_id
  WHERE cs.content_id=d.content_id
   AND s.usage_scope='EDUCATIONAL_REFERENCE'
   AND cs.source_location IS NOT NULL AND btrim(cs.source_location)<>''
  ORDER BY cs.accessed_at DESC NULLS LAST,s.id ASC
  LIMIT 1
 ) src ON TRUE
 WHERE d.domain_id=$1 AND d.language=$2
 AND d.search_vector @@ plainto_tsquery('simple',$3)
 ORDER BY ts_rank(d.search_vector,plainto_tsquery('simple',$3)) DESC,d.content_id,d.chunk_id
 LIMIT $4`;
export function createPostgresEvidenceAdapter({query}={}) {
 if(typeof query!=='function') throw new TypeError('query function required');
 return async function loadEvidence({query:term,domain,language,scope='EDUCATIONAL_REFERENCE'}={}) {
  if(scope!=='EDUCATIONAL_REFERENCE')return [];
  const bounded=String(term??'').trim().slice(0,500);
  if(!bounded||!domain||!['tr','en'].includes(language))return [];
  const rows=await query(TEXORA_EVIDENCE_SQL,[domain,language,bounded,50]);
  return Array.isArray(rows)?rows.filter(r=>r&&r.chunk_text&&String(r.chunk_text).trim())
   .map(row=>({row,source:normalizeKnowledgeSource(row)}))
   .filter(item=>item.source)
   .map(item=>safeRow(item.row,item.source)):[];
 };
}
