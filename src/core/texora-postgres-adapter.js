// Stage 599: deterministic, source-complete evidence mapping.
// One stable citation is selected per chunk to prevent duplicate ranking rows.
const safeRow=(row)=>({
 scope:'EDUCATIONAL_REFERENCE',content_review_status:'REVIEWED',
 chunk_review_status:'REVIEWED',rights_status:'APPROVED',
 content_id:row.content_id,chunk_id:row.chunk_id,title:row.title,
 heading:row.heading_text,domain:row.domain_id,chunk_text:row.chunk_text,
 source:{
  title:row.source_title,locator:row.source_locator,source_id:row.source_id,
  publisher:row.source_publisher||null,version:row.source_version||null,
  published_at:row.source_published_at||null,url:row.source_url||null
 }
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
  return Array.isArray(rows)?rows.filter(r=>r&&r.source_title&&r.source_locator&&r.chunk_text).map(safeRow):[];
 };
}
