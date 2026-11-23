// Stage 593/599: evidence-first retrieval with complete, traceable citation metadata.
const tokenize = (value) => String(value ?? '').toLocaleLowerCase('tr-TR')
 .normalize('NFKC').replace(/[^\p{L}\p{N}]+/gu,' ').trim().split(/\s+/).filter(Boolean);
const isEligible = (item) => item && item.scope === 'EDUCATIONAL_REFERENCE'
 && item.content_review_status === 'REVIEWED' && item.chunk_review_status === 'REVIEWED'
 && item.rights_status === 'APPROVED' && item.source && item.source.title
 && item.source.locator && item.chunk_text;
const mapSource = (source) => ({
 title:source.title,locator:source.locator,source_id:source.source_id||null,
 ...(source.publisher?{publisher:source.publisher}:{}),
 ...(source.version?{version:source.version}:{}),
 ...(source.published_at?{published_at:source.published_at}:{}),
 ...(source.url?{url:source.url}:{})
});
export function retrieveTextileEvidence(query, items, options = {}) {
 const limit = Math.max(1, Math.min(10, Number(options.limit) || 5));
 const minScore = Math.max(0, Number(options.minScore) || 1);
 const q = new Set(tokenize(query));
 if (!q.size || !Array.isArray(items)) return {query:String(query ?? ''), evidence:[], abstain:true, reason:'EMPTY_QUERY_OR_CORPUS'};
 const ranked = items.filter(isEligible).map(item=>{
  const tokens=tokenize([item.title,item.heading,item.chunk_text,item.domain].join(' '));
  const matched=[...q].filter(t=>tokens.includes(t));
  const titleTokens=tokenize(item.title);
  const score=matched.length + matched.filter(t=>titleTokens.includes(t)).length*2;
  return {score,matched_terms:matched,content_id:item.content_id,chunk_id:item.chunk_id,
   title:item.title,heading:item.heading||null,domain:item.domain||null,
   excerpt:String(item.chunk_text).slice(0,700),source:mapSource(item.source)};
 }).filter(x=>x.score>=minScore&&x.matched_terms.length)
  .sort((a,b)=>b.score-a.score||String(a.chunk_id).localeCompare(String(b.chunk_id))).slice(0,limit);
 return {query:String(query),evidence:ranked,abstain:ranked.length===0,reason:ranked.length?'EVIDENCE_FOUND':'INSUFFICIENT_REVIEWED_EVIDENCE'};
}
