// Stage 597: align PostgreSQL retrieval with the actual indexed view and source tables.
const safeRow=(row)=>({
 scope:'EDUCATIONAL_REFERENCE',content_review_status:'REVIEWED',
 chunk_review_status:'REVIEWED',rights_status:'APPROVED',
 content_id:row.content_id,chunk_id:row.chunk_id,title:row.title,
 heading:row.heading_text,domain:row.domain_id,chunk_text:row.chunk_text,
 source:{title:row.source_title,locator:row.source_locator,source_id:row.source_id}
});
export const TEXORA_EVIDENCE_SQL=`SELECT d.content_id,d.chunk_id,d.title,d.heading_text,d.domain_id,
 c.chunk_text,s.title AS source_title,cs.source_location AS source_locator,s.id AS source_id
 FROM eligible_knowledge_search_documents d
 JOIN knowledge_chunks c ON c.id=d.chunk_id
 JOIN knowledge_content_sources cs ON cs.content_id=d.content_id
 JOIN knowledge_sources s ON s.id=cs.source_id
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
