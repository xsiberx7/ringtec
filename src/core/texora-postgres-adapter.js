// Stage 596: PostgreSQL adapter contract. Driver-specific execution is injected.
const safeRow=(row)=>({
 scope:'EDUCATIONAL_REFERENCE',content_review_status:row.content_review_status,
 chunk_review_status:row.chunk_review_status,rights_status:row.rights_status,
 content_id:row.content_id,chunk_id:row.chunk_id,title:row.title,
 heading:row.heading,domain:row.domain,chunk_text:row.chunk_text,
 source:{title:row.source_title,locator:row.source_locator,source_id:row.source_id}
});
export const TEXORA_EVIDENCE_SQL=`SELECT content_id, chunk_id, title, heading, domain, chunk_text,
 content_review_status, chunk_review_status, rights_status, source_title, source_locator, source_id
 FROM eligible_knowledge_search_documents
 WHERE domain_id = $1 AND language = $2
 AND search_text ILIKE $3
 ORDER BY content_id, chunk_id LIMIT $4`;
export function createPostgresEvidenceAdapter({query}={}) {
 if(typeof query!=='function') throw new TypeError('query function required');
 return async function loadEvidence({query:term,domain,language,scope='EDUCATIONAL_REFERENCE'}={}) {
  if(scope!=='EDUCATIONAL_REFERENCE') return [];
  const bounded=String(term??'').trim().slice(0,500);
  if(!bounded||!domain||!['tr','en'].includes(language))return [];
  const pattern='%'+bounded.replace(/[\\%_]/g,'\\$&')+'%';
  const rows=await query(TEXORA_EVIDENCE_SQL,[domain,language,pattern,50]);
  return Array.isArray(rows)?rows.filter(r=>r&&r.source_title&&r.source_locator&&r.chunk_text).map(safeRow):[];
 };
}
