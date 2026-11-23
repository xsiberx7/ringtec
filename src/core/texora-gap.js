// Stage 594: generate reviewable knowledge-gap candidates from evidence retrieval outcomes.
export function buildKnowledgeGapCandidate(query, retrieval, context = {}) {
 const q=String(query ?? '').trim();
 if(!q) return {created:false,reason:'EMPTY_QUERY'};
 if(retrieval && !retrieval.abstain && retrieval.evidence?.length) return {created:false,reason:'EVIDENCE_AVAILABLE'};
 const domain=String(context.domain ?? 'UNCLASSIFIED').trim() || 'UNCLASSIFIED';
 const language=context.language==='en'?'en':'tr';
 return {created:true,status:'OPEN',gap_type:'RETRIEVAL_GAP',query:q.slice(0,500),
  domain,language,scope:'EDUCATIONAL_REFERENCE',priority:'NORMAL',
  rationale:'No eligible reviewed evidence was returned. This candidate requires editorial review before it is recorded.',
  dedupe_key:[domain,language,q.toLocaleLowerCase(language==='tr'?'tr-TR':'en-US').replace(/\s+/g,' ').slice(0,500)].join('|')};
}
