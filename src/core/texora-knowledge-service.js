// Stage 595: service boundary for evidence retrieval and reviewable gap candidates.
import {retrieveTextileEvidence} from './texora-retrieval.js';
import {buildKnowledgeGapCandidate} from './texora-gap.js';
const allowedDomains=new Set(['fiber','yarn','fabric','knitting','weaving','dyeing','finishing','quality','testing','machines','sustainability','UNCLASSIFIED']);
export function createTexoraKnowledgeService({loadEvidence,submitGapCandidate}={}) {
 if(typeof loadEvidence!=='function') throw new TypeError('loadEvidence adapter required');
 return async function search(request={}) {
  const query=String(request.query??'').trim();
  if(!query) return {status:400,body:{error:'QUERY_REQUIRED'}};
  const domain=String(request.domain??'UNCLASSIFIED');
  if(!allowedDomains.has(domain)) return {status:400,body:{error:'DOMAIN_NOT_ALLOWED'}};
  const language=request.language==='en'?'en':'tr';
  const items=await loadEvidence({query:query.slice(0,500),domain,language,scope:'EDUCATIONAL_REFERENCE'});
  const retrieval=retrieveTextileEvidence(query,items,{limit:request.limit});
  let gap=null;
  if(retrieval.abstain) {
   gap=buildKnowledgeGapCandidate(query,retrieval,{domain,language});
   if(gap.created && typeof submitGapCandidate==='function') await submitGapCandidate(gap);
  }
  return {status:200,body:{query:query.slice(0,500),domain,language,evidence:retrieval.evidence,
   abstain:retrieval.abstain,reason:retrieval.reason,gap_candidate:gap?.created?{status:gap.status,dedupe_key:gap.dedupe_key}:null}};
 };
}
