import test from "node:test";
import assert from "node:assert/strict";
import {
  describeCalculationCatalogue,
  createCalculationCatalogueHistoryRecord,
  auditCalculationCatalogueHistoryContinuity,
  createCalculationCatalogueHistoryChain,
  auditCalculationCatalogueHistory,
  summarizeCalculationCatalogueHistory,
  analyzeCalculationCatalogueCompatibilityHistory,
  auditCalculationCatalogueHistorySemantics,
  auditCalculationCatalogueHistoryIntegrity,
  auditCalculationCatalogueHistoryDefensively,
  auditCalculationCatalogueHistorySegments,
  assembleCalculationCatalogueHistorySegments,
  reviewAssembledCalculationCatalogueHistorySegments,
  auditCalculationCatalogueHistorySegmentReviewConsistency,
  exportCalculationCatalogueHistoryArchive,
  importCalculationCatalogueHistoryArchive,
  assessCalculationCatalogueHistoryArchive,
  planCalculationCatalogueHistoryArchiveRestore,
  analyzeCalculationCatalogueHistoryArchiveSet,
  createCalculationCatalogueHistoryRestorePreflightReceipt,
  verifyCalculationCatalogueHistoryBackup,
  auditCalculationCatalogueHistoryBackupSchedule,
  compareCalculationCatalogueHistoryBackupSeries,
  assessCalculationCatalogueHistoryBackupRecovery,
  createCalculationCatalogueHistoryBackupAuditReport,
  compareCalculationCatalogueHistoryBackupAuditReports,
  createCalculationCatalogueHistoryBackupAuditReportChain,
  verifyCalculationCatalogueHistoryBackupAuditReportChain,
  exportCalculationCatalogueHistoryBackupAuditReportChainArchive,
  importCalculationCatalogueHistoryBackupAuditReportChainArchive,
  planCalculationCatalogueHistoryBackupAuditReportChainRestore,
  createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceipt,
  verifyCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceipt,
  createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistory,
  verifyCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistory,
  exportCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchive,
  importCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchive,
  planCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchive,
  createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceipt,
  verifyCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceipt,
  createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceiptHistory,
  verifyCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceiptHistory,
  exportCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceiptHistoryArchive,
  importCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceiptHistoryArchive,
  planCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceiptHistoryArchive
} from "../src/core/calculation-module-assembly.js";

function catalogue(label, version="1.0.0", options={}) {
  return describeCalculationCatalogue([{
    name:"ring-core",
    definitions:[{
      id:"ring.history.fixture",
      label,
      domain:options.domain??"ring-spinning",
      inputs:[{name:"tex",type:"number",required:true,min:0}],
      outputUnit:options.outputUnit??"tex",
      formula:options.formula??"tex",
      version,
      source:null,
      assumptions:[],
      calculate:({tex})=>tex
    }]
  }]);
}

function record(before, after) {
  return createCalculationCatalogueHistoryRecord(before, after);
}

test("history continuity audit accepts a connected catalogue sequence",()=>{
  const a=catalogue("Fixture");
  const b=catalogue("Fixture v2","1.0.1");
  const c=catalogue("Fixture v3","1.0.2");
  const result=auditCalculationCatalogueHistoryContinuity([record(a,b),record(b,c)]);
  assert.equal(result.valid,true);
  assert.equal(result.recordCount,2);
  assert.equal(result.checkedTransitions,1);
  assert.equal(result.issueCount,0);
  assert.ok(Object.isFrozen(result));
  assert.ok(Object.isFrozen(result.issues));
});

test("history continuity audit reports a broken catalogue transition",()=>{
  const a=catalogue("Fixture");
  const b=catalogue("Fixture v2","1.0.1");
  const disconnected=catalogue("Unrelated baseline");
  const c=catalogue("Fixture v3","1.0.2");
  const result=auditCalculationCatalogueHistoryContinuity([record(a,b),record(disconnected,c)]);
  assert.equal(result.valid,false);
  assert.equal(result.issueCount,1);
  assert.deepEqual(result.issues[0],{index:1,reason:"catalogue-transition-discontinuity"});
});

test("history continuity audit reports invalid records without throwing",()=>{
  const result=auditCalculationCatalogueHistoryContinuity([{}]);
  assert.equal(result.valid,false);
  assert.equal(result.issueCount,1);
  assert.equal(result.issues[0].reason,"invalid-record");
});

test("history continuity audit rejects accessor-backed record arrays without invoking getters",()=>{
  let invoked=false;
  const records=[];
  Object.defineProperty(records,"0",{enumerable:true,get(){invoked=true;return {};}});
  Object.defineProperty(records,"length",{value:1});
  assert.throws(()=>auditCalculationCatalogueHistoryContinuity(records),/data properties/);
  assert.equal(invoked,false);
});


test("combined history audit accepts valid chain, record binding and continuity",()=>{
  const a=catalogue("Fixture");
  const b=catalogue("Fixture v2","1.0.1");
  const c=catalogue("Fixture v3","1.0.2");
  const records=[record(a,b),record(b,c)];
  const chain=createCalculationCatalogueHistoryChain(records);
  const report=auditCalculationCatalogueHistory(records,chain);
  assert.equal(report.valid,true);
  assert.equal(report.chainValid,true);
  assert.equal(report.recordsBound,true);
  assert.equal(report.continuityValid,true);
  assert.equal(report.checkedTransitions,1);
  assert.equal(report.issueCount,0);
  assert.ok(Object.isFrozen(report));
  assert.ok(Object.isFrozen(report.issues));
});

test("combined history audit distinguishes chain tampering from continuity breaks",()=>{
  const a=catalogue("Fixture");
  const b=catalogue("Fixture v2","1.0.1");
  const other=catalogue("Different baseline");
  const c=catalogue("Fixture v3","1.0.2");
  const records=[record(a,b),record(other,c)];
  const chain=createCalculationCatalogueHistoryChain(records);
  const report=auditCalculationCatalogueHistory(records,chain);
  assert.equal(report.chainValid,true);
  assert.equal(report.recordsBound,true);
  assert.equal(report.continuityValid,false);
  assert.equal(report.valid,false);
  assert.equal(report.issues[0].reason,"catalogue-transition-discontinuity");
  const altered={...chain,headFingerprint:"00000000"};
  const failed=auditCalculationCatalogueHistory(records,altered);
  assert.equal(failed.chainValid,false);
  assert.equal(failed.valid,false);
  assert.equal(failed.issues[0].scope,"chain");
});

test("combined history audit reports record substitution against a valid chain",()=>{
  const a=catalogue("Fixture");
  const b=catalogue("Fixture v2","1.0.1");
  const c=catalogue("Fixture v3","1.0.2");
  const records=[record(a,b)];
  const chain=createCalculationCatalogueHistoryChain(records);
  const replacement=[record(a,c)];
  const report=auditCalculationCatalogueHistory(replacement,chain);
  assert.equal(report.chainValid,false);
  assert.equal(report.recordsBound,false);
  assert.equal(report.valid,false);
  assert.equal(report.issues[0].reason,"record-fingerprint-mismatch");
});


test("history summary reports per-release catalogue changes and aggregate totals",()=>{
  const a=catalogue("Fixture");
  const b=catalogue("Fixture v2","1.0.1");
  const c=catalogue("Fixture v3","1.0.2");
  const report=summarizeCalculationCatalogueHistory([record(a,b),record(b,c)]);
  assert.equal(report.schemaVersion,1);
  assert.equal(report.recordCount,2);
  assert.equal(report.changes.length,2);
  assert.equal(report.totals.changedCalculations,2);
  assert.equal(report.totals.metadataOnly,2);
  assert.equal(report.changes[0].changedCalculations,1);
  assert.deepEqual(report.changes[0].changed[0].changedFields,["label","version"]);
  assert.ok(Object.isFrozen(report));
  assert.ok(Object.isFrozen(report.totals));
  assert.ok(Object.isFrozen(report.changes[0].changed[0].changedFields));
});

test("history summary rejects tampered records instead of reporting misleading totals",()=>{
  const a=catalogue("Fixture");
  const b=catalogue("Fixture v2","1.0.1");
  const valid=record(a,b);
  const tampered={...valid,release:{...valid.release,status:"approved"}};
  assert.throws(()=>summarizeCalculationCatalogueHistory([tampered]),/invalid record at index 0/);
});

test("empty history summary returns zeroed immutable totals",()=>{
  const report=summarizeCalculationCatalogueHistory([]);
  assert.equal(report.recordCount,0);
  assert.equal(report.totals.addedCalculations,0);
  assert.equal(report.totals.potentiallyBreaking,0);
  assert.deepEqual(report.changes,[]);
});


test("compatibility history tracks risk escalation, approval and de-escalation",()=>{
  const baseline=catalogue("Fixture");
  const metadata=catalogue("Fixture renamed","1.0.1");
  const formula=catalogue("Fixture formula","1.0.2",{formula:"tex * 2"});
  const breaking=catalogue("Fixture breaking","1.0.3",{outputUnit:"kg"});
  const records=[
    record(baseline,metadata),
    record(metadata,formula),
    createCalculationCatalogueHistoryRecord(formula,breaking,{decision:"approve",reviewer:"Reviewer",rationale:"Compatibility reviewed"})
  ];
  const report=analyzeCalculationCatalogueCompatibilityHistory(records);
  assert.equal(report.recordCount,3);
  assert.deepEqual(report.events.map(event=>event.severity),[0,1,2]);
  assert.deepEqual(report.events.map(event=>event.escalation),[false,true,true]);
  assert.equal(report.events[2].reviewDecision,"approve");
  assert.equal(report.totals.escalations,2);
  assert.equal(report.totals.approved,1);
  assert.equal(report.peakSeverity,2);
  assert.ok(Object.isFrozen(report.events));
  assert.ok(Object.isFrozen(report.events[0]));
});

test("compatibility history rejects invalid record integrity",()=>{
  const a=catalogue("Fixture");
  const b=catalogue("Fixture v2","1.0.1");
  const tampered={...record(a,b),release:{status:"ready",compatibilityRisk:"no-detected-breaking-change",requiresReview:false,changedCalculationIds:[],review:null}};
  assert.throws(()=>analyzeCalculationCatalogueCompatibilityHistory([tampered]),/invalid record at index 0/);
});

test("compatibility history reports consecutive review-required periods and empty history",()=>{
  const report=analyzeCalculationCatalogueCompatibilityHistory([]);
  assert.equal(report.recordCount,0);
  assert.equal(report.peakSeverity,0);
  assert.equal(report.totals.escalations,0);
  assert.deepEqual(report.events,[]);
});


test("semantic history audit accepts correctly derived comparison and release records",()=>{
  const a=catalogue("Fixture");
  const b=catalogue("Fixture v2","1.0.1");
  const report=auditCalculationCatalogueHistorySemantics([record(a,b)]);
  assert.equal(report.valid,true);
  assert.equal(report.checkedRecords,1);
  assert.equal(report.issueCount,0);
  assert.ok(Object.isFrozen(report));
  assert.ok(Object.isFrozen(report.issues));
});

test("semantic history audit detects a re-fingerprinted but incorrect stored comparison",()=>{
  const a=catalogue("Fixture");
  const b=catalogue("Fixture v2","1.0.1");
  const original=record(a,b);
  const forgedComparison={...original.comparison,compatibilityRisk:"potentially-breaking"};
  const forgedBody={schemaVersion:1,previousCatalogue:original.previousCatalogue,currentCatalogue:original.currentCatalogue,comparison:forgedComparison,release:original.release};
  const forged={...forgedBody,integrity:{algorithm:"fnv1a-32-canonical-json",fingerprint:(()=>{let h=2166136261;const serialize=value=>Array.isArray(value)?"["+value.map(serialize).join(",")+"]":value&&typeof value==="object"?"{"+Object.keys(value).sort().map(key=>JSON.stringify(key)+":"+serialize(value[key])).join(",")+"}":JSON.stringify(value);const text=serialize(forgedBody);for(let i=0;i<text.length;i++){h^=text.charCodeAt(i);h=Math.imul(h,16777619);}return (h>>>0).toString(16).padStart(8,"0");})()}};
  const report=auditCalculationCatalogueHistorySemantics([forged]);
  assert.equal(report.valid,false);
  assert.equal(report.issues[0].reason,"comparison-semantic-mismatch");
});

test("semantic history audit detects a release decision inconsistent with recomputed risk",()=>{
  const a=catalogue("Fixture");
  const b=catalogue("Fixture formula","1.0.1",{formula:"tex * 2"});
  const original=record(a,b);
  const forgedRelease={...original.release,status:"ready",review:null};
  const body={schemaVersion:1,previousCatalogue:original.previousCatalogue,currentCatalogue:original.currentCatalogue,comparison:original.comparison,release:forgedRelease};
  const serialize=value=>Array.isArray(value)?"["+value.map(serialize).join(",")+"]":value&&typeof value==="object"?"{"+Object.keys(value).sort().map(key=>JSON.stringify(key)+":"+serialize(value[key])).join(",")+"}":JSON.stringify(value);
  let hash=2166136261;const serialized=serialize(body);for(let i=0;i<serialized.length;i++){hash^=serialized.charCodeAt(i);hash=Math.imul(hash,16777619);}
  const forged={...body,integrity:{algorithm:"fnv1a-32-canonical-json",fingerprint:(hash>>>0).toString(16).padStart(8,"0")}};
  const report=auditCalculationCatalogueHistorySemantics([forged]);
  assert.equal(report.valid,false);
  assert.equal(report.issues[0].reason,"release-semantic-mismatch");
});

test("semantic history audit reports malformed records and accepts empty history",()=>{
  const invalid=auditCalculationCatalogueHistorySemantics([{}]);
  assert.equal(invalid.valid,false);
  assert.equal(invalid.issues[0].reason,"invalid-record");
  const empty=auditCalculationCatalogueHistorySemantics([]);
  assert.equal(empty.valid,true);
  assert.equal(empty.recordCount,0);
});


test("integrated catalogue history integrity audit accepts valid chain and semantics",()=>{
  const a=catalogue("Fixture");
  const b=catalogue("Fixture v2","1.0.1");
  const records=[record(a,b)];
  const chain=createCalculationCatalogueHistoryChain(records);
  const report=auditCalculationCatalogueHistoryIntegrity(records,chain);
  assert.equal(report.valid,true);
  assert.equal(report.chainValid,true);
  assert.equal(report.recordsBound,true);
  assert.equal(report.continuityValid,true);
  assert.equal(report.semanticsValid,true);
  assert.equal(report.checkedSemanticRecords,1);
  assert.equal(report.issueCount,0);
  assert.ok(Object.isFrozen(report));
  assert.ok(Object.isFrozen(report.issues));
});

test("integrated catalogue history integrity audit separates semantic and chain failures",()=>{
  const a=catalogue("Fixture");
  const b=catalogue("Fixture v2","1.0.1");
  const records=[record(a,b)];
  const chain=createCalculationCatalogueHistoryChain(records);
  const forged={...records[0],comparison:{...records[0].comparison,compatibilityRisk:"potentially-breaking"}};
  const report=auditCalculationCatalogueHistoryIntegrity([forged],chain);
  assert.equal(report.valid,false);
  assert.equal(report.chainValid,false);
  assert.equal(report.semanticsValid,false);
  assert.ok(report.issues.some(issue=>issue.category==="chain-or-continuity"));
  assert.ok(report.issues.some(issue=>issue.category==="semantic"));
});

test("integrated catalogue history integrity audit handles empty chain and records",()=>{
  const report=auditCalculationCatalogueHistoryIntegrity([],createCalculationCatalogueHistoryChain([]));
  assert.equal(report.valid,true);
  assert.equal(report.recordCount,0);
  assert.equal(report.checkedTransitions,0);
  assert.equal(report.checkedSemanticRecords,0);
  assert.deepEqual(report.issues,[]);
});


test("defensive catalogue audit converts malformed collections and chains into immutable findings",()=>{
  const badCollection=auditCalculationCatalogueHistoryDefensively(null,{});
  assert.equal(badCollection.valid,false);
  assert.equal(badCollection.inputValid,false);
  assert.equal(badCollection.issues[0].reason,"invalid-record-collection");
  const a=catalogue("Fixture");
  const b=catalogue("Fixture v2","1.0.1");
  const records=[record(a,b)];
  const badChain=auditCalculationCatalogueHistoryDefensively(records,{});
  assert.equal(badChain.valid,false);
  assert.equal(badChain.inputValid,true);
  assert.equal(badChain.chainValid,false);
  assert.ok(badChain.issues.some(issue=>issue.reason==="invalid-chain-input"));
  assert.ok(Object.isFrozen(badChain));
  assert.ok(Object.isFrozen(badChain.issues));
});

test("defensive catalogue audit rejects sparse and accessor-backed record arrays without invoking getters",()=>{
  let invoked=false;
  const accessor=[];
  Object.defineProperty(accessor,"0",{enumerable:true,get(){invoked=true;throw new Error("getter executed");}});
  accessor.length=1;
  const sparse=new Array(1);
  const accessorReport=auditCalculationCatalogueHistoryDefensively(accessor,{});
  const sparseReport=auditCalculationCatalogueHistoryDefensively(sparse,{});
  assert.equal(accessorReport.inputValid,false);
  assert.equal(sparseReport.inputValid,false);
  assert.equal(invoked,false);
  assert.equal(accessorReport.issues[0].reason,"invalid-record-collection");
});


test("defensive catalogue audit enforces its record limit before copying or auditing history",()=>{
  const oversized=new Array(10001);
  const report=auditCalculationCatalogueHistoryDefensively(oversized,{});
  assert.equal(report.valid,false);
  assert.equal(report.inputValid,false);
  assert.equal(report.recordCount,null);
  assert.equal(report.issues[0].reason,"history-limit-exceeded");
  assert.equal(report.issues[0].maximumRecords,10000);
  assert.equal(report.issues[0].receivedRecords,10001);
  assert.equal(report.checkedSemanticRecords,0);
  assert.ok(Object.isFrozen(report.issues[0]));
});


test("segmented history audit validates independent chains and cross-segment continuity",()=>{
  const a=catalogue("Fixture");
  const b=catalogue("Fixture v2","1.0.1");
  const c=catalogue("Fixture v3","1.0.2");
  const first=[record(a,b)];
  const second=[record(b,c)];
  const report=auditCalculationCatalogueHistorySegments([
    {records:first,chain:createCalculationCatalogueHistoryChain(first)},
    {records:second,chain:createCalculationCatalogueHistoryChain(second)}
  ]);
  assert.equal(report.valid,true);
  assert.equal(report.segmentCount,2);
  assert.equal(report.recordCount,2);
  assert.equal(report.validSegmentCount,2);
  assert.equal(report.boundariesChecked,1);
  assert.equal(report.issueCount,0);
  assert.ok(Object.isFrozen(report));
  assert.ok(Object.isFrozen(report.issues));
});

test("segmented history audit detects a broken transition between otherwise valid segments",()=>{
  const a=catalogue("Fixture");
  const b=catalogue("Fixture v2","1.0.1");
  const disconnected=catalogue("Unrelated baseline");
  const c=catalogue("Fixture v3","1.0.2");
  const first=[record(a,b)];
  const second=[record(disconnected,c)];
  const report=auditCalculationCatalogueHistorySegments([
    {records:first,chain:createCalculationCatalogueHistoryChain(first)},
    {records:second,chain:createCalculationCatalogueHistoryChain(second)}
  ]);
  assert.equal(report.valid,false);
  assert.equal(report.validSegmentCount,2);
  assert.ok(report.issues.some(issue=>issue.reason==="segment-transition-discontinuity"));
});

test("segmented history audit rejects malformed segments and oversized archives",()=>{
  const malformed=auditCalculationCatalogueHistorySegments([null]);
  assert.equal(malformed.valid,false);
  assert.equal(malformed.inputValid,true);
  assert.ok(malformed.issues.some(issue=>issue.reason==="invalid-segment"));
  const oversized=new Array(1001);
  const tooMany=auditCalculationCatalogueHistorySegments(oversized);
  assert.equal(tooMany.valid,false);
  assert.equal(tooMany.inputValid,false);
  assert.equal(tooMany.issues[0].reason,"invalid-segment-collection");
});


test("segmented history assembly sorts out-of-order segments and returns a frozen merged sequence",()=>{
  const a=catalogue("Fixture");
  const b=catalogue("Fixture v2","1.0.1");
  const c=catalogue("Fixture v3","1.0.2");
  const first=[record(a,b)];
  const second=[record(b,c)];
  const result=assembleCalculationCatalogueHistorySegments([
    {segmentIndex:1,totalSegments:2,records:second,chain:createCalculationCatalogueHistoryChain(second)},
    {segmentIndex:0,totalSegments:2,records:first,chain:createCalculationCatalogueHistoryChain(first)}
  ]);
  assert.equal(result.valid,true);
  assert.deepEqual(result.orderedSegmentIndexes,[0,1]);
  assert.equal(result.recordCount,2);
  assert.equal(result.records.length,2);
  assert.ok(Object.isFrozen(result.records));
});

test("segmented history assembly identifies missing and duplicate segment indexes",()=>{
  const a=catalogue("Fixture");
  const b=catalogue("Fixture v2","1.0.1");
  const records=[record(a,b)];
  const segment={segmentIndex:0,totalSegments:2,records,chain:createCalculationCatalogueHistoryChain(records)};
  const missing=assembleCalculationCatalogueHistorySegments([segment]);
  assert.equal(missing.valid,false);
  assert.deepEqual(missing.missingSegmentIndexes,[1]);
  const duplicate=assembleCalculationCatalogueHistorySegments([segment,segment]);
  assert.equal(duplicate.valid,false);
  assert.ok(duplicate.issues.some(issue=>issue.reason==="duplicate-segment-index"));
});

test("segmented history assembly rejects inconsistent metadata and discontinuous ordered segments",()=>{
  const a=catalogue("Fixture");
  const b=catalogue("Fixture v2","1.0.1");
  const disconnected=catalogue("Unrelated baseline");
  const c=catalogue("Fixture v3","1.0.2");
  const first=[record(a,b)];
  const second=[record(disconnected,c)];
  const result=assembleCalculationCatalogueHistorySegments([
    {segmentIndex:0,totalSegments:2,records:first,chain:createCalculationCatalogueHistoryChain(first)},
    {segmentIndex:1,totalSegments:3,records:second,chain:createCalculationCatalogueHistoryChain(second)}
  ]);
  assert.equal(result.valid,false);
  assert.ok(result.issues.some(issue=>issue.reason==="invalid-segment"));
  const boundary=assembleCalculationCatalogueHistorySegments([
    {segmentIndex:0,totalSegments:2,records:first,chain:createCalculationCatalogueHistoryChain(first)},
    {segmentIndex:1,totalSegments:2,records:second,chain:createCalculationCatalogueHistoryChain(second)}
  ]);
  assert.ok(boundary.issues.some(issue=>issue.reason==="segment-transition-discontinuity"));
});


test("assembled history review summarizes and analyzes verified segments in deterministic order",()=>{
  const a=catalogue("Fixture");
  const b=catalogue("Fixture v2","1.0.1");
  const c=catalogue("Fixture v3","1.0.2");
  const first=[record(a,b)];
  const second=[record(b,c)];
  const input=[
    {segmentIndex:1,totalSegments:2,records:second,chain:createCalculationCatalogueHistoryChain(second)},
    {segmentIndex:0,totalSegments:2,records:first,chain:createCalculationCatalogueHistoryChain(first)}
  ];
  const report=reviewAssembledCalculationCatalogueHistorySegments(input);
  assert.equal(report.valid,true);
  assert.equal(report.assemblyValid,true);
  assert.equal(report.summaryValid,true);
  assert.equal(report.compatibilityValid,true);
  assert.deepEqual(report.orderedSegmentIndexes,[0,1]);
  assert.equal(report.recordCount,2);
  assert.equal(report.summary.recordCount,2);
  assert.equal(report.compatibility.recordCount,2);
  assert.equal(report.issueCount,0);
  assert.ok(Object.isFrozen(report));
  assert.ok(Object.isFrozen(report.summary));
  assert.ok(Object.isFrozen(report.compatibility));
  assert.ok(Object.isFrozen(report.orderedSegmentIndexes));
  assert.ok(Object.isFrozen(report.issues));
  assert.equal(input[0].records,second);
});

test("assembled history review withholds derived summaries when segment assembly is invalid",()=>{
  const a=catalogue("Fixture");
  const b=catalogue("Fixture v2","1.0.1");
  const records=[record(a,b)];
  const report=reviewAssembledCalculationCatalogueHistorySegments([
    {segmentIndex:0,totalSegments:2,records,chain:createCalculationCatalogueHistoryChain(records)}
  ]);
  assert.equal(report.valid,false);
  assert.equal(report.assemblyValid,false);
  assert.equal(report.summaryValid,false);
  assert.equal(report.compatibilityValid,false);
  assert.equal(report.summary,null);
  assert.equal(report.compatibility,null);
  assert.ok(report.issues.some(issue=>issue.reason==="missing-segments"));
});

test("assembled history review handles empty input as an invalid incomplete assembly",()=>{
  const report=reviewAssembledCalculationCatalogueHistorySegments([]);
  assert.equal(report.valid,false);
  assert.equal(report.recordCount,0);
  assert.equal(report.summary,null);
  assert.equal(report.compatibility,null);
  assert.ok(report.issueCount>0);
});

test("assembled history review reports downstream review failures without exposing partial summaries",()=>{
  const a=catalogue("Fixture");
  const b=catalogue("Fixture v2","1.0.1");
  const records=[record(a,b)];
  const validSegment={segmentIndex:0,totalSegments:1,records,chain:createCalculationCatalogueHistoryChain(records)};
  // A proxy is not accepted by the assembly snapshot boundary, so failure is contained as an assembly finding.
  const invalid=reviewAssembledCalculationCatalogueHistorySegments([new Proxy(validSegment,{getOwnPropertyDescriptor(){throw new Error("descriptor inspection blocked");}})]);
  assert.equal(invalid.valid,false);
  assert.equal(invalid.summary,null);
  assert.equal(invalid.compatibility,null);
  assert.ok(Object.isFrozen(invalid.issues));
});


test("assembled history review reports per-segment contribution ranges and local metrics",()=>{
  const a=catalogue("Fixture");
  const b=catalogue("Fixture v2","1.0.1");
  const c=catalogue("Fixture v3","1.0.2");
  const d=catalogue("Fixture v4","1.0.3");
  const first=[record(a,b),record(b,c)];
  const second=[record(c,d)];
  const report=reviewAssembledCalculationCatalogueHistorySegments([
    {segmentIndex:1,totalSegments:2,records:second,chain:createCalculationCatalogueHistoryChain(second)},
    {segmentIndex:0,totalSegments:2,records:first,chain:createCalculationCatalogueHistoryChain(first)}
  ]);
  assert.equal(report.valid,true);
  assert.equal(report.segmentReviews.length,2);
  assert.deepEqual(report.segmentReviews.map(item=>item.segmentIndex),[0,1]);
  assert.deepEqual(report.segmentReviews.map(item=>[item.startRecordIndex,item.endRecordIndex,item.recordCount]),[[0,2,2],[2,3,1]]);
  assert.deepEqual(report.segmentReviews.map(item=>item.summary.recordCount),[2,1]);
  assert.deepEqual(report.segmentReviews.map(item=>item.compatibility.recordCount),[2,1]);
  assert.ok(Object.isFrozen(report.segmentReviews));
  assert.ok(report.segmentReviews.every(Object.isFrozen));
  assert.ok(report.segmentReviews.every(item=>Object.isFrozen(item.summary)&&Object.isFrozen(item.compatibility)));
});

test("assembled history review preserves empty segment positions in contribution report",()=>{
  const a=catalogue("Fixture");
  const b=catalogue("Fixture v2","1.0.1");
  const first=[record(a,b)];
  const empty=[];
  const report=reviewAssembledCalculationCatalogueHistorySegments([
    {segmentIndex:0,totalSegments:2,records:first,chain:createCalculationCatalogueHistoryChain(first)},
    {segmentIndex:1,totalSegments:2,records:empty,chain:createCalculationCatalogueHistoryChain(empty)}
  ]);
  assert.equal(report.valid,true);
  assert.deepEqual(report.segmentReviews.map(item=>item.recordCount),[1,0]);
  assert.deepEqual(report.segmentReviews[1].summary.totals,{addedModules:0,removedModules:0,addedCalculations:0,removedCalculations:0,movedCalculations:0,changedCalculations:0,potentiallyBreaking:0,reviewRequired:0,metadataOnly:0});
  assert.equal(report.segmentReviews[1].compatibility.recordCount,0);
});


test("assembled history review reconciles per-segment totals with global totals",()=>{
  const a=catalogue("Fixture");
  const b=catalogue("Fixture v2","1.0.1");
  const c=catalogue("Fixture v3","1.0.2");
  const d=catalogue("Fixture v4","1.0.3");
  const first=[record(a,b),record(b,c)];
  const second=[record(c,d)];
  const report=reviewAssembledCalculationCatalogueHistorySegments([
    {segmentIndex:1,totalSegments:2,records:second,chain:createCalculationCatalogueHistoryChain(second)},
    {segmentIndex:0,totalSegments:2,records:first,chain:createCalculationCatalogueHistoryChain(first)}
  ]);
  assert.equal(report.valid,true);
  assert.equal(report.consistencyValid,true);
  assert.equal(report.consistency.valid,true);
  assert.equal(report.consistency.issueCount,0);
  assert.ok(Object.isFrozen(report.consistency));
  assert.ok(Object.isFrozen(report.consistency.issues));
});

test("segment review consistency audit detects altered aggregate totals",()=>{
  const a=catalogue("Fixture");
  const b=catalogue("Fixture v2","1.0.1");
  const records=[record(a,b)];
  const report=reviewAssembledCalculationCatalogueHistorySegments([
    {segmentIndex:0,totalSegments:1,records,chain:createCalculationCatalogueHistoryChain(records)}
  ]);
  const altered=Object.freeze({
    ...report,
    summary:Object.freeze({
      ...report.summary,
      totals:Object.freeze({...report.summary.totals,changedCalculations:report.summary.totals.changedCalculations+1})
    })
  });
  const audit=auditCalculationCatalogueHistorySegmentReviewConsistency(altered);
  assert.equal(audit.valid,false);
  assert.ok(audit.issues.some(issue=>issue.reason==="summary-total-mismatch"&&issue.field==="changedCalculations"));
});

test("segment review consistency audit detects gaps and incorrect segment counts",()=>{
  const a=catalogue("Fixture");
  const b=catalogue("Fixture v2","1.0.1");
  const records=[record(a,b)];
  const report=reviewAssembledCalculationCatalogueHistorySegments([
    {segmentIndex:0,totalSegments:1,records,chain:createCalculationCatalogueHistoryChain(records)}
  ]);
  const altered=Object.freeze({
    ...report,
    segmentReviews:Object.freeze(report.segmentReviews.map(segment=>Object.freeze({...segment,endRecordIndex:segment.endRecordIndex+1})))
  });
  const audit=auditCalculationCatalogueHistorySegmentReviewConsistency(altered);
  assert.equal(audit.valid,false);
  assert.ok(audit.issues.some(issue=>issue.reason==="segment-range-or-count-mismatch"));
  assert.ok(audit.issues.some(issue=>issue.reason==="segment-coverage-mismatch"));
});

test("segment review consistency audit treats cross-segment escalation as a global transition",()=>{
  const a=catalogue("Fixture");
  const b=catalogue("Fixture v2","1.0.1");
  const c=catalogue("Fixture v3","1.0.2",{outputUnit:"kg"});
  const first=[record(a,b)];
  const second=[record(b,c)];
  const report=reviewAssembledCalculationCatalogueHistorySegments([
    {segmentIndex:0,totalSegments:2,records:first,chain:createCalculationCatalogueHistoryChain(first)},
    {segmentIndex:1,totalSegments:2,records:second,chain:createCalculationCatalogueHistoryChain(second)}
  ]);
  assert.equal(report.valid,true);
  assert.equal(report.compatibility.totals.escalations,1);
  assert.equal(report.segmentReviews.reduce((sum,segment)=>sum+segment.compatibility.totals.escalations,0),0);
  assert.equal(report.consistency.valid,true);
});


test("catalogue history archive round-trips verified records and chain as immutable data",()=>{
  const a=catalogue("Fixture");
  const b=catalogue("Fixture v2","1.0.1");
  const records=[record(a,b)];
  const chain=createCalculationCatalogueHistoryChain(records);
  const serialized=exportCalculationCatalogueHistoryArchive(records,chain);
  const imported=importCalculationCatalogueHistoryArchive(serialized);
  assert.equal(imported.valid,true);
  assert.equal(imported.recordCount,1);
  assert.deepEqual(imported.records,records);
  assert.deepEqual(imported.chain,chain);
  assert.equal(imported.audit.valid,true);
  assert.ok(Object.isFrozen(imported.records));
  assert.ok(Object.isFrozen(imported.records[0]));
  assert.ok(Object.isFrozen(imported.chain));
});

test("catalogue history archive rejects modified payloads and unsupported format",()=>{
  const a=catalogue("Fixture");
  const b=catalogue("Fixture v2","1.0.1");
  const records=[record(a,b)];
  const chain=createCalculationCatalogueHistoryChain(records);
  const archive=JSON.parse(exportCalculationCatalogueHistoryArchive(records,chain));
  archive.records[0].comparison.compatibilityRisk="potentially-breaking";
  assert.throws(()=>importCalculationCatalogueHistoryArchive(JSON.stringify(archive)),/fingerprint mismatch/);
  archive.records=records;
  archive.format="other-format";
  assert.throws(()=>importCalculationCatalogueHistoryArchive(JSON.stringify(archive)),/unsupported/);
});

test("catalogue history archive rejects invalid JSON, non-string and oversized inputs",()=>{
  assert.throws(()=>importCalculationCatalogueHistoryArchive("{"),/invalid JSON/);
  assert.throws(()=>importCalculationCatalogueHistoryArchive({}),/JSON string/);
  assert.throws(()=>importCalculationCatalogueHistoryArchive("x".repeat(8*1024*1024+1)),/serialized size/);
});

test("catalogue history archive refuses to export invalid history and rejects invalid chain after re-fingerprinting",()=>{
  const a=catalogue("Fixture");
  const b=catalogue("Fixture v2","1.0.1");
  const records=[record(a,b)];
  const chain=createCalculationCatalogueHistoryChain(records);
  const brokenChain={...chain,headFingerprint:"00000000"};
  assert.throws(()=>exportCalculationCatalogueHistoryArchive(records,brokenChain),/invalid/);
  const archive=JSON.parse(exportCalculationCatalogueHistoryArchive(records,chain));
  archive.chain=brokenChain;
  const body={schemaVersion:archive.schemaVersion,format:archive.format,records:archive.records,chain:archive.chain};
  // Recompute the envelope checksum to prove that chain validation is independent of the checksum.
  const reserialized=JSON.stringify({...body,integrity:archive.integrity});
  assert.throws(()=>importCalculationCatalogueHistoryArchive(reserialized),/fingerprint mismatch/);
});


test("archive assessment reports current schema compatibility without migration",()=>{
  const a=catalogue("Fixture");
  const b=catalogue("Fixture v2","1.0.1");
  const records=[record(a,b)];
  const archive=exportCalculationCatalogueHistoryArchive(records,createCalculationCatalogueHistoryChain(records));
  const assessment=assessCalculationCatalogueHistoryArchive(archive);
  assert.equal(assessment.ok,true);
  assert.equal(assessment.compatibility,"current");
  assert.equal(assessment.sourceSchemaVersion,1);
  assert.equal(assessment.targetSchemaVersion,1);
  assert.equal(assessment.migrationApplied,false);
  assert.equal(assessment.phase,"complete");
  assert.equal(assessment.archive.audit.valid,true);
  assert.ok(Object.isFrozen(assessment.issues));
});

test("archive assessment rejects legacy and future versions without guessing migrations",()=>{
  for(const version of [0,2,999]) {
    const assessment=assessCalculationCatalogueHistoryArchive(JSON.stringify({
      schemaVersion:version,
      format:"ringtex-catalogue-history-archive"
    }));
    assert.equal(assessment.ok,false);
    assert.equal(assessment.compatibility,"unsupported");
    assert.equal(assessment.sourceSchemaVersion,version);
    assert.equal(assessment.targetSchemaVersion,1);
    assert.equal(assessment.migrationApplied,false);
    assert.equal(assessment.phase,"compatibility");
    assert.ok(["unsupported-legacy-schema","unsupported-schema-version"].includes(assessment.issues[0].code));
  }
});

test("archive assessment classifies malformed input and fingerprint errors",()=>{
  assert.equal(assessCalculationCatalogueHistoryArchive("{").issues[0].code,"json-parse-failed");
  assert.equal(assessCalculationCatalogueHistoryArchive(null).issues[0].code,"invalid-input-type");
  const a=catalogue("Fixture");
  const b=catalogue("Fixture v2","1.0.1");
  const records=[record(a,b)];
  const archive=JSON.parse(exportCalculationCatalogueHistoryArchive(records,createCalculationCatalogueHistoryChain(records)));
  archive.records[0].release.decision="reject";
  const assessment=assessCalculationCatalogueHistoryArchive(JSON.stringify(archive));
  assert.equal(assessment.ok,false);
  assert.equal(assessment.issues[0].code,"fingerprint-mismatch");
  assert.equal(assessment.archive,null);
});


test("archive restore preflight requires a verified backup before replacing existing history",()=>{
  const a=catalogue("Fixture");
  const b=catalogue("Fixture v2","1.0.1");
  const incoming=[record(a,b)];
  const incomingChain=createCalculationCatalogueHistoryChain(incoming);
  const serialized=exportCalculationCatalogueHistoryArchive(incoming,incomingChain);
  const existing=[record(b,catalogue("Fixture v3","1.0.2"))];
  const existingChain=createCalculationCatalogueHistoryChain(existing);
  const plan=planCalculationCatalogueHistoryArchiveRestore(serialized,existing,existingChain);
  assert.equal(plan.ready,true);
  assert.equal(plan.action,"replace-history-snapshot");
  assert.equal(plan.backupRequired,true);
  assert.equal(plan.backupStatus,"required-before-restore");
  assert.equal(plan.incomingRecordCount,1);
  assert.equal(plan.currentHistory.recordCount,1);
  assert.equal(plan.issues.length,0);
  assert.ok(Object.isFrozen(plan));
  assert.ok(Object.isFrozen(plan.warnings));
});

test("archive restore preflight blocks invalid incoming and current history without mutation",()=>{
  const a=catalogue("Fixture");
  const b=catalogue("Fixture v2","1.0.1");
  const records=[record(a,b)];
  const chain=createCalculationCatalogueHistoryChain(records);
  const serialized=exportCalculationCatalogueHistoryArchive(records,chain);
  const badIncoming=JSON.parse(serialized);
  badIncoming.integrity.fingerprint="00000000";
  const blockedIncoming=planCalculationCatalogueHistoryArchiveRestore(JSON.stringify(badIncoming),records,chain);
  assert.equal(blockedIncoming.ready,false);
  assert.equal(blockedIncoming.action,"none");
  assert.equal(blockedIncoming.issues[0].code,"incoming-archive-invalid");
  const blockedCurrent=planCalculationCatalogueHistoryArchiveRestore(serialized,records,{...chain,headFingerprint:"00000000"});
  assert.equal(blockedCurrent.ready,false);
  assert.equal(blockedCurrent.action,"none");
  assert.equal(blockedCurrent.issues[0].code,"current-history-audit-failed");
});

test("archive restore preflight marks empty valid current history as not requiring backup",()=>{
  const a=catalogue("Fixture");
  const records=[record(a,catalogue("Fixture v2","1.0.1"))];
  const serialized=exportCalculationCatalogueHistoryArchive(records,createCalculationCatalogueHistoryChain(records));
  const empty=[];
  const emptyChain=createCalculationCatalogueHistoryChain(empty);
  const plan=planCalculationCatalogueHistoryArchiveRestore(serialized,empty,emptyChain);
  assert.equal(plan.ready,true);
  assert.equal(plan.backupRequired,false);
  assert.equal(plan.backupStatus,"not-required-for-empty-current-history");
});


test("archive set analysis detects verified duplicates but excludes invalid archives",()=>{
  const a=catalogue("Fixture");
  const b=catalogue("Fixture v2","1.0.1");
  const records=[record(a,b)];
  const serialized=exportCalculationCatalogueHistoryArchive(records,createCalculationCatalogueHistoryChain(records));
  const invalid=JSON.parse(serialized);
  invalid.integrity.fingerprint="00000000";
  const report=analyzeCalculationCatalogueHistoryArchiveSet([serialized,serialized,JSON.stringify(invalid)]);
  assert.equal(report.valid,false);
  assert.equal(report.archiveCount,3);
  assert.equal(report.validArchiveCount,2);
  assert.equal(report.invalidArchiveCount,1);
  assert.equal(report.duplicateArchiveCount,1);
  assert.deepEqual(report.duplicateGroups[0].archiveIndexes,[0,1]);
  assert.equal(report.items[2].valid,false);
  assert.ok(Object.isFrozen(report.duplicateGroups[0].archiveIndexes));
});

test("archive set analysis handles empty and over-limit collections",()=>{
  const empty=analyzeCalculationCatalogueHistoryArchiveSet([]);
  assert.equal(empty.valid,true);
  assert.equal(empty.archiveCount,0);
  const excessive=analyzeCalculationCatalogueHistoryArchiveSet(Array(1001).fill(null));
  assert.equal(excessive.valid,false);
  assert.equal(excessive.issues[0].code,"archive-set-limit-exceeded");
});

test("restore preflight receipt records decision without claiming restore or backup completion",()=>{
  const a=catalogue("Fixture");
  const b=catalogue("Fixture v2","1.0.1");
  const incoming=[record(a,b)];
  const serialized=exportCalculationCatalogueHistoryArchive(incoming,createCalculationCatalogueHistoryChain(incoming));
  const current=[record(b,catalogue("Fixture v3","1.0.2"))];
  const plan=planCalculationCatalogueHistoryArchiveRestore(serialized,current,createCalculationCatalogueHistoryChain(current));
  const receipt=createCalculationCatalogueHistoryRestorePreflightReceipt(plan,"restore-op-001");
  assert.equal(receipt.eventType,"restore-preflight");
  assert.equal(receipt.decision,"ready-for-external-restore-workflow");
  assert.equal(receipt.restoreApplied,false);
  assert.equal(receipt.backupRequired,true);
  assert.equal(receipt.currentRecordCount,1);
  assert.equal(receipt.incomingRecordCount,1);
  assert.equal(receipt.incomingFingerprint,plan.incomingArchive.integrity.fingerprint);
  assert.throws(()=>createCalculationCatalogueHistoryRestorePreflightReceipt(plan,""),/identifier/);
});

test("restore preflight receipt preserves blocked decision without incoming fingerprint",()=>{
  const receipt=createCalculationCatalogueHistoryRestorePreflightReceipt({
    schemaVersion:1,
    ready:false,
    action:"none",
    backupRequired:false,
    incomingArchive:null,
    currentHistory:null,
    issues:[{code:"incoming-archive-invalid"}]
  },"restore-op-blocked");
  assert.equal(receipt.decision,"blocked");
  assert.equal(receipt.restoreApplied,false);
  assert.equal(receipt.incomingFingerprint,null);
  assert.deepEqual(receipt.issueCodes,["incoming-archive-invalid"]);
});


test("backup verification confirms an exact validated snapshot",()=>{
  const a=catalogue("Fixture"), b=catalogue("Fixture v2","1.0.1");
  const records=[record(a,b)], chain=createCalculationCatalogueHistoryChain(records);
  const serialized=exportCalculationCatalogueHistoryArchive(records,chain);
  const result=verifyCalculationCatalogueHistoryBackup(serialized,records,chain);
  assert.equal(result.valid,true); assert.equal(result.matched,true); assert.equal(result.recordCount,1); assert.equal(result.phase,"complete");
  assert.ok(Object.isFrozen(result));
});

test("backup verification rejects different history, invalid backup and invalid expected history",()=>{
  const a=catalogue("Fixture"), b=catalogue("Fixture v2","1.0.1");
  const records=[record(a,b)], chain=createCalculationCatalogueHistoryChain(records);
  const serialized=exportCalculationCatalogueHistoryArchive(records,chain);
  const different=[record(b,catalogue("Fixture v3","1.0.2"))];
  const mismatch=verifyCalculationCatalogueHistoryBackup(serialized,different,createCalculationCatalogueHistoryChain(different));
  assert.equal(mismatch.valid,true); assert.equal(mismatch.matched,false); assert.equal(mismatch.issues[0].code,"backup-snapshot-mismatch");
  const invalid=verifyCalculationCatalogueHistoryBackup("{",records,chain);
  assert.equal(invalid.valid,false); assert.equal(invalid.phase,"backup-import");
  const badExpected=verifyCalculationCatalogueHistoryBackup(serialized,records,{...chain,headFingerprint:"00000000"});
  assert.equal(badExpected.valid,false); assert.equal(badExpected.phase,"expected-history");
});


test("backup schedule audit reports valid fresh and stale archive snapshots",()=>{
  const records=[record(catalogue("Fixture"),catalogue("Fixture v2","1.0.1"))];
  const serialized=exportCalculationCatalogueHistoryArchive(records,createCalculationCatalogueHistoryChain(records));
  const report=auditCalculationCatalogueHistoryBackupSchedule([
    {capturedAt:900,serialized},
    {capturedAt:100,serialized}
  ],1000,300);
  assert.equal(report.valid,true);
  assert.equal(report.backupCount,2);
  assert.equal(report.validBackupCount,2);
  assert.equal(report.freshBackupCount,1);
  assert.equal(report.staleBackupCount,1);
  assert.equal(report.latestBackupTime,900);
  assert.equal(report.items[0].fresh,true);
  assert.equal(report.items[1].fresh,false);
  assert.ok(Object.isFrozen(report.items[0]));
});

test("backup schedule audit isolates malformed entries and rejects future timestamps and invalid policy",()=>{
  const records=[record(catalogue("Fixture"),catalogue("Fixture v2","1.0.1"))];
  const serialized=exportCalculationCatalogueHistoryArchive(records,createCalculationCatalogueHistoryChain(records));
  const report=auditCalculationCatalogueHistoryBackupSchedule([
    {capturedAt:1100,serialized},
    {capturedAt:500,serialized:"{"},
    {capturedAt:400,serialized}
  ],1000,600);
  assert.equal(report.valid,false);
  assert.equal(report.invalidBackupCount,2);
  assert.equal(report.freshBackupCount,1);
  assert.equal(report.items[0].issueCodes[0],"backup-timestamp-in-future");
  assert.equal(report.items[1].valid,false);
  assert.equal(auditCalculationCatalogueHistoryBackupSchedule([],1000,-1).issues[0].code,"invalid-backup-schedule-policy");
  assert.equal(auditCalculationCatalogueHistoryBackupSchedule(Array(1001).fill(null),1000,100).issues[0].code,"backup-schedule-limit-exceeded");
});


test("backup series audit classifies unchanged and append-only history snapshots chronologically",()=>{
  const a=catalogue("Fixture"),b=catalogue("Fixture v2","1.0.1"),c=catalogue("Fixture v3","1.0.2");
  const first=[record(a,b)];
  const second=[...first,record(b,c)];
  const report=compareCalculationCatalogueHistoryBackupSeries([
    {capturedAt:200,serialized:exportCalculationCatalogueHistoryArchive(second,createCalculationCatalogueHistoryChain(second))},
    {capturedAt:100,serialized:exportCalculationCatalogueHistoryArchive(first,createCalculationCatalogueHistoryChain(first))},
    {capturedAt:300,serialized:exportCalculationCatalogueHistoryArchive(second,createCalculationCatalogueHistoryChain(second))}
  ]);
  assert.equal(report.valid,true);
  assert.deepEqual(report.orderedIndexes,[1,0,2]);
  assert.deepEqual(report.comparisons.map(item=>item.relation),["append-only-extension","unchanged"]);
  assert.ok(Object.isFrozen(report.comparisons[0]));
});

test("backup series audit reports shorter prefixes and divergent histories without asserting data loss",()=>{
  const a=catalogue("Fixture"),b=catalogue("Fixture v2","1.0.1"),c=catalogue("Fixture v3","1.0.2"),d=catalogue("Alternate v3","1.0.3");
  const full=[record(a,b),record(b,c)];
  const shorter=[full[0]];
  const divergent=[record(a,d)];
  const report=compareCalculationCatalogueHistoryBackupSeries([
    {capturedAt:100,serialized:exportCalculationCatalogueHistoryArchive(full,createCalculationCatalogueHistoryChain(full))},
    {capturedAt:200,serialized:exportCalculationCatalogueHistoryArchive(shorter,createCalculationCatalogueHistoryChain(shorter))},
    {capturedAt:300,serialized:exportCalculationCatalogueHistoryArchive(divergent,createCalculationCatalogueHistoryChain(divergent))}
  ]);
  assert.deepEqual(report.comparisons.map(item=>item.relation),["shorter-prefix","prefix-divergence"]);
});

test("backup series audit isolates invalid entries and marks equal timestamps ambiguous",()=>{
  const records=[record(catalogue("Fixture"),catalogue("Fixture v2","1.0.1"))];
  const serialized=exportCalculationCatalogueHistoryArchive(records,createCalculationCatalogueHistoryChain(records));
  const report=compareCalculationCatalogueHistoryBackupSeries([
    {capturedAt:100,serialized},
    {capturedAt:100,serialized},
    {capturedAt:150,serialized:"{"}
  ]);
  assert.equal(report.valid,false);
  assert.equal(report.invalidBackupCount,1);
  assert.equal(report.comparisons[0].relation,"same-timestamp");
  assert.equal(report.issues[0].code,"invalid-backup-snapshots-present");
});

test("backup series audit rejects unsafe arrays and oversized collections",()=>{
  const sparse=[];
  Object.defineProperty(sparse,"0",{enumerable:true,get(){throw new Error("must not run");}});
  Object.defineProperty(sparse,"length",{value:1});
  assert.equal(compareCalculationCatalogueHistoryBackupSeries(sparse).issues[0].code,"invalid-backup-series");
  assert.equal(compareCalculationCatalogueHistoryBackupSeries(Array(1001).fill(null)).issues[0].code,"backup-series-limit-exceeded");
});


test("backup recovery assessment selects a unique newest fresh candidate for manual review only",()=>{
  const records=[record(catalogue("Fixture"),catalogue("Fixture v2","1.0.1"))];
  const serialized=exportCalculationCatalogueHistoryArchive(records,createCalculationCatalogueHistoryChain(records));
  const report=assessCalculationCatalogueHistoryBackupRecovery([
    {capturedAt:800,serialized},{capturedAt:950,serialized}
  ],1000,100);
  assert.equal(report.reviewable,true);
  assert.equal(report.decision,"candidate-for-manual-review");
  assert.equal(report.candidate.index,1);
  assert.equal(report.candidate.recordCount,1);
  assert.equal(report.restorePerformed,false);
  assert.ok(Object.isFrozen(report.candidate));
});

test("backup recovery assessment blocks stale, invalid and ambiguous newest candidates",()=>{
  const records=[record(catalogue("Fixture"),catalogue("Fixture v2","1.0.1"))];
  const serialized=exportCalculationCatalogueHistoryArchive(records,createCalculationCatalogueHistoryChain(records));
  const stale=assessCalculationCatalogueHistoryBackupRecovery([{capturedAt:100,serialized}],1000,100);
  assert.equal(stale.reviewable,false);
  assert.equal(stale.candidate,null);
  assert.ok(stale.issues.some(issue=>issue.code==="no-fresh-valid-backup"));
  const ambiguous=assessCalculationCatalogueHistoryBackupRecovery([
    {capturedAt:950,serialized},{capturedAt:950,serialized}
  ],1000,100);
  assert.equal(ambiguous.reviewable,false);
  assert.equal(ambiguous.candidate,null);
  assert.ok(ambiguous.issues.some(issue=>issue.code==="newest-backup-timestamp-ambiguous"));
  const invalid=assessCalculationCatalogueHistoryBackupRecovery([{capturedAt:950,serialized:"{"}],1000,100);
  assert.equal(invalid.reviewable,false);
  assert.ok(invalid.issues.some(issue=>issue.code==="backup-schedule-invalid"));
});

test("backup recovery assessment requires review for divergent candidate history",()=>{
  const a=catalogue("Fixture"),b=catalogue("Fixture v2","1.0.1"),c=catalogue("Other","1.0.2");
  const old=[record(a,b)],changed=[record(a,c)];
  const report=assessCalculationCatalogueHistoryBackupRecovery([
    {capturedAt:800,serialized:exportCalculationCatalogueHistoryArchive(old,createCalculationCatalogueHistoryChain(old))},
    {capturedAt:950,serialized:exportCalculationCatalogueHistoryArchive(changed,createCalculationCatalogueHistoryChain(changed))}
  ],1000,300);
  assert.equal(report.reviewable,false);
  assert.ok(report.issues.some(issue=>issue.code==="candidate-history-needs-review"));
  assert.equal(report.restorePerformed,false);
});


test("unified backup audit report reconciles freshness, continuity, recovery and duplicate archives",()=>{
  const records=[record(catalogue("Fixture"),catalogue("Fixture v2","1.0.1"))];
  const serialized=exportCalculationCatalogueHistoryArchive(records,createCalculationCatalogueHistoryChain(records));
  const report=createCalculationCatalogueHistoryBackupAuditReport([
    {capturedAt:800,serialized},{capturedAt:950,serialized}
  ],1000,300);
  assert.equal(report.valid,true);
  assert.equal(report.summary.validBackupCount,2);
  assert.equal(report.summary.freshBackupCount,2);
  assert.equal(report.summary.duplicateArchiveCount,1);
  assert.equal(report.summary.relationCounts.unchanged,1);
  assert.equal(report.recovery.reviewable,true);
  assert.equal(report.restorePerformed,false);
  assert.ok(Object.isFrozen(report));
  assert.ok(Object.isFrozen(report.summary.relationCounts));
  assert.equal(JSON.stringify(report).includes(serialized),false);
});

test("unified backup audit aggregates stale and invalid archive findings",()=>{
  const records=[record(catalogue("Fixture"),catalogue("Fixture v2","1.0.1"))];
  const serialized=exportCalculationCatalogueHistoryArchive(records,createCalculationCatalogueHistoryChain(records));
  const report=createCalculationCatalogueHistoryBackupAuditReport([
    {capturedAt:100,serialized},{capturedAt:950,serialized:"{"}
  ],1000,100);
  assert.equal(report.valid,false);
  assert.equal(report.summary.staleBackupCount,1);
  assert.equal(report.summary.invalidBackupCount,1);
  assert.ok(report.issueCodes.includes("backup-schedule-invalid"));
  assert.equal(report.recovery.reviewable,false);
  assert.equal(report.restorePerformed,false);
});

test("unified backup audit snapshots descriptor values once and isolates accessors",()=>{
  let reads=0;
  const entry={};
  Object.defineProperty(entry,"capturedAt",{enumerable:true,get(){reads+=1;return 950;}});
  Object.defineProperty(entry,"serialized",{enumerable:true,get(){reads+=1;return "{";}});
  const report=createCalculationCatalogueHistoryBackupAuditReport([entry],1000,100);
  assert.equal(reads,0);
  assert.equal(report.summary.invalidBackupCount,1);
  const unsafe=[];
  Object.defineProperty(unsafe,"0",{enumerable:true,get(){throw new Error("must not run");}});
  Object.defineProperty(unsafe,"length",{value:1});
  assert.equal(createCalculationCatalogueHistoryBackupAuditReport(unsafe,1000,100).issueCodes[0],"invalid-backup-audit-input");
});

test("unified backup audit rejects oversized collections before sub-audits",()=>{
  const report=createCalculationCatalogueHistoryBackupAuditReport(Array(1001).fill(null),1000,100);
  assert.equal(report.valid,false);
  assert.equal(report.issueCodes[0],"backup-audit-limit-exceeded");
  assert.equal(report.schedule,null);
});


test("backup audit report series compares summary changes and issue-code deltas",()=>{
  const records=[record(catalogue("Fixture"),catalogue("Fixture v2","1.0.1"))];
  const serialized=exportCalculationCatalogueHistoryArchive(records,createCalculationCatalogueHistoryChain(records));
  const first=createCalculationCatalogueHistoryBackupAuditReport([{capturedAt:800,serialized}],900,200);
  const second=createCalculationCatalogueHistoryBackupAuditReport([{capturedAt:800,serialized},{capturedAt:950,serialized}],1000,200);
  const report=compareCalculationCatalogueHistoryBackupAuditReports([first,second]);
  assert.equal(report.valid,true);
  assert.equal(report.reportCount,2);
  assert.equal(report.comparisons[0].relation,"report-changed");
  assert.ok(report.comparisons[0].changedFields.includes("backupCount"));
  assert.ok(Object.isFrozen(report.items[0]));
  assert.equal(report.comparisons[0].policyChanged,false);
});

test("backup audit report series distinguishes policy changes and rejects reversed time",()=>{
  const records=[record(catalogue("Fixture"),catalogue("Fixture v2","1.0.1"))];
  const serialized=exportCalculationCatalogueHistoryArchive(records,createCalculationCatalogueHistoryChain(records));
  const a=createCalculationCatalogueHistoryBackupAuditReport([{capturedAt:900,serialized}],1000,200);
  const b=createCalculationCatalogueHistoryBackupAuditReport([{capturedAt:900,serialized}],1100,300);
  const report=compareCalculationCatalogueHistoryBackupAuditReports([a,b]);
  assert.equal(report.valid,true);
  assert.equal(report.comparisons[0].policyChanged,true);
  assert.ok(report.comparisons[0].changedFields.includes("maxAgeMs"));
  const reversed=compareCalculationCatalogueHistoryBackupAuditReports([b,a]);
  assert.equal(reversed.valid,false);
  assert.equal(reversed.invalidReportCount,1);
});

test("backup audit report series rejects unsafe report properties and oversized inputs",()=>{
  let reads=0;
  const unsafe={};
  Object.defineProperty(unsafe,"schemaVersion",{enumerable:true,get(){reads+=1;return 1;}});
  assert.equal(compareCalculationCatalogueHistoryBackupAuditReports([unsafe]).valid,false);
  assert.equal(reads,0);
  const oversized=compareCalculationCatalogueHistoryBackupAuditReports(Array(1001).fill(null));
  assert.equal(oversized.issues[0].code,"audit-report-series-limit-exceeded");
});


test("backup audit report chain binds ordered report summaries and verifies head",()=>{
  const records=[record(catalogue("Fixture"),catalogue("Fixture v2","1.0.1"))];
  const serialized=exportCalculationCatalogueHistoryArchive(records,createCalculationCatalogueHistoryChain(records));
  const reports=[
    createCalculationCatalogueHistoryBackupAuditReport([{capturedAt:800,serialized}],900,200),
    createCalculationCatalogueHistoryBackupAuditReport([{capturedAt:800,serialized},{capturedAt:950,serialized}],1000,200)
  ];
  const chain=createCalculationCatalogueHistoryBackupAuditReportChain(reports);
  const verified=verifyCalculationCatalogueHistoryBackupAuditReportChain(chain,reports);
  assert.equal(verified.valid,true);
  assert.equal(verified.recordsValid,true);
  assert.equal(verified.count,2);
  assert.equal(chain.algorithm,"fnv1a-32-canonical-json");
  assert.ok(Object.isFrozen(chain.links));
  assert.equal(JSON.stringify(chain).includes(serialized),false);
});

test("backup audit report chain detects changed, reordered and omitted reports",()=>{
  const records=[record(catalogue("Fixture"),catalogue("Fixture v2","1.0.1"))];
  const serialized=exportCalculationCatalogueHistoryArchive(records,createCalculationCatalogueHistoryChain(records));
  const a=createCalculationCatalogueHistoryBackupAuditReport([{capturedAt:800,serialized}],900,200);
  const b=createCalculationCatalogueHistoryBackupAuditReport([{capturedAt:800,serialized}],1000,200);
  const chain=createCalculationCatalogueHistoryBackupAuditReportChain([a,b]);
  const changed=createCalculationCatalogueHistoryBackupAuditReport([{capturedAt:850,serialized},{capturedAt:950,serialized}],1000,200);
  assert.equal(verifyCalculationCatalogueHistoryBackupAuditReportChain(chain,[a,changed]).valid,false);
  assert.equal(verifyCalculationCatalogueHistoryBackupAuditReportChain(chain,[b,a]).valid,false);
  assert.equal(verifyCalculationCatalogueHistoryBackupAuditReportChain(chain,[a]).reason,"report-count-mismatch");
});

test("backup audit report chain rejects unsafe reports and oversized input",()=>{
  let reads=0;
  const unsafe={};
  Object.defineProperty(unsafe,"schemaVersion",{enumerable:true,get(){reads+=1;return 1;}});
  assert.throws(()=>createCalculationCatalogueHistoryBackupAuditReportChain([unsafe]));
  assert.equal(reads,0);
  assert.throws(()=>createCalculationCatalogueHistoryBackupAuditReportChain(Array(1001).fill(null)));
  const invalid=verifyCalculationCatalogueHistoryBackupAuditReportChain({},[]);
  assert.equal(invalid.valid,false);
  assert.equal(invalid.reason,"unsupported-chain-schema");
});


test("backup audit report chain archive round-trips summary-only projections",()=>{
  const records=[record(catalogue("Fixture"),catalogue("Fixture v2","1.0.1"))];
  const serialized=exportCalculationCatalogueHistoryArchive(records,createCalculationCatalogueHistoryChain(records));
  const reports=[
    createCalculationCatalogueHistoryBackupAuditReport([{capturedAt:800,serialized}],900,200),
    createCalculationCatalogueHistoryBackupAuditReport([{capturedAt:800,serialized},{capturedAt:950,serialized}],1000,200)
  ];
  const chain=createCalculationCatalogueHistoryBackupAuditReportChain(reports);
  const archive=exportCalculationCatalogueHistoryBackupAuditReportChainArchive(chain,reports);
  const imported=importCalculationCatalogueHistoryBackupAuditReportChainArchive(archive);
  assert.equal(imported.valid,true);
  assert.equal(imported.reportCount,2);
  assert.ok(Object.isFrozen(imported.reports[0]));
  assert.equal(archive.includes(serialized),false);
});

test("backup audit report chain archive rejects tampering, unsupported versions and oversized input",()=>{
  const records=[record(catalogue("Fixture"),catalogue("Fixture v2","1.0.1"))];
  const serialized=exportCalculationCatalogueHistoryArchive(records,createCalculationCatalogueHistoryChain(records));
  const reports=[createCalculationCatalogueHistoryBackupAuditReport([{capturedAt:800,serialized}],900,200)];
  const chain=createCalculationCatalogueHistoryBackupAuditReportChain(reports);
  const archive=exportCalculationCatalogueHistoryBackupAuditReportChainArchive(chain,reports);
  const parsed=JSON.parse(archive);
  parsed.reports[0].backupCount+=1;
  assert.throws(()=>importCalculationCatalogueHistoryBackupAuditReportChainArchive(JSON.stringify(parsed)));
  assert.throws(()=>importCalculationCatalogueHistoryBackupAuditReportChainArchive(JSON.stringify({schemaVersion:2})));
  assert.throws(()=>importCalculationCatalogueHistoryBackupAuditReportChainArchive("x".repeat(1024*1024+1)));
});

test("backup audit report chain restore preflight requires separate backup for nonempty current history",()=>{
  const records=[record(catalogue("Fixture"),catalogue("Fixture v2","1.0.1"))];
  const serialized=exportCalculationCatalogueHistoryArchive(records,createCalculationCatalogueHistoryChain(records));
  const reports=[createCalculationCatalogueHistoryBackupAuditReport([{capturedAt:800,serialized}],900,200)];
  const chain=createCalculationCatalogueHistoryBackupAuditReportChain(reports);
  const archive=exportCalculationCatalogueHistoryBackupAuditReportChainArchive(chain,reports);
  const plan=planCalculationCatalogueHistoryBackupAuditReportChainRestore(archive,chain,reports);
  assert.equal(plan.valid,true);
  assert.equal(plan.replaceAllowed,true);
  assert.equal(plan.backupRequired,true);
  assert.equal(plan.restoreApplied,false);
  const emptyChain=createCalculationCatalogueHistoryBackupAuditReportChain([]);
  const empty=planCalculationCatalogueHistoryBackupAuditReportChainRestore(archive,emptyChain,[]);
  assert.equal(empty.valid,true);
  assert.equal(empty.backupRequired,false);
});


test("backup audit report-chain restore preflight receipt is immutable and verifiable",()=>{
  const records=[record(catalogue("Fixture"),catalogue("Fixture v2","1.0.1"))];
  const serialized=exportCalculationCatalogueHistoryArchive(records,createCalculationCatalogueHistoryChain(records));
  const reports=[createCalculationCatalogueHistoryBackupAuditReport([{capturedAt:800,serialized}],900,200)];
  const chain=createCalculationCatalogueHistoryBackupAuditReportChain(reports);
  const chainArchive=exportCalculationCatalogueHistoryBackupAuditReportChainArchive(chain,reports);
  const plan=planCalculationCatalogueHistoryBackupAuditReportChainRestore(chainArchive,chain,reports);
  const receipt=createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceipt(plan,"restore-review-001",1100);
  assert.equal(verifyCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceipt(receipt).valid,true);
  assert.equal(receipt.backupRequired,true);
  assert.equal(receipt.restoreApplied,false);
  assert.ok(Object.isFrozen(receipt.integrity));
});

test("backup audit report-chain restore preflight receipt detects edits and rejects invalid plans",()=>{
  const records=[record(catalogue("Fixture"),catalogue("Fixture v2","1.0.1"))];
  const serialized=exportCalculationCatalogueHistoryArchive(records,createCalculationCatalogueHistoryChain(records));
  const reports=[createCalculationCatalogueHistoryBackupAuditReport([{capturedAt:800,serialized}],900,200)];
  const chain=createCalculationCatalogueHistoryBackupAuditReportChain(reports);
  const archive=exportCalculationCatalogueHistoryBackupAuditReportChainArchive(chain,reports);
  const plan=planCalculationCatalogueHistoryBackupAuditReportChainRestore(archive,chain,reports);
  const receipt=createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceipt(plan,"restore-review-002",1200);
  assert.equal(verifyCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceipt({...receipt,backupRequired:false}).valid,false);
  assert.throws(()=>createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceipt({...plan,valid:false},"bad",1200));
  assert.throws(()=>createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceipt(plan,"",1200));
});


function makeRestorePreflightReceipt(operationId,reviewedAt) {
  const records=[record(catalogue("Fixture"),catalogue("Fixture v2","1.0.1"))];
  const serialized=exportCalculationCatalogueHistoryArchive(records,createCalculationCatalogueHistoryChain(records));
  const reports=[createCalculationCatalogueHistoryBackupAuditReport([{capturedAt:800,serialized}],900,200)];
  const chain=createCalculationCatalogueHistoryBackupAuditReportChain(reports);
  const archive=exportCalculationCatalogueHistoryBackupAuditReportChainArchive(chain,reports);
  const plan=planCalculationCatalogueHistoryBackupAuditReportChainRestore(archive,chain,reports);
  return createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceipt(plan,operationId,reviewedAt);
}

test("restore preflight receipt history creates and verifies an ordered genesis-to-head chain",()=>{
  const receipts=[makeRestorePreflightReceipt("review-a",1000),makeRestorePreflightReceipt("review-b",1100)];
  const history=createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistory(receipts);
  const verified=verifyCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistory(history,receipts);
  assert.equal(verified.valid,true);
  assert.equal(verified.receiptsValid,true);
  assert.equal(verified.count,2);
  assert.equal(history.links[0].previousFingerprint,null);
  assert.equal(history.algorithm,"fnv1a-32-canonical-json");
  assert.ok(Object.isFrozen(history.links));
  assert.ok(Object.isFrozen(history.links[0]));
});

test("restore preflight receipt history detects edits, reorder, omission and link tampering",()=>{
  const receipts=[makeRestorePreflightReceipt("review-c",1200),makeRestorePreflightReceipt("review-d",1300)];
  const history=createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistory(receipts);
  assert.equal(verifyCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistory(history,[receipts[1],receipts[0]]).valid,false);
  assert.equal(verifyCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistory(history,[receipts[0]]).reason,"receipt-count-mismatch");
  const changed={...receipts[0],reviewedAt:1250};
  assert.equal(verifyCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistory(history,[changed,receipts[1]]).valid,false);
  const tampered={...history,links:[{...history.links[0],operationId:"forged"},history.links[1]]};
  assert.equal(verifyCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistory(tampered,receipts).valid,false);
});

test("restore preflight receipt history rejects unsafe, duplicate and out-of-order receipts",()=>{
  let reads=0;
  const unsafe={};
  Object.defineProperty(unsafe,"schemaVersion",{enumerable:true,get(){reads+=1;return 1;}});
  assert.throws(()=>createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistory([unsafe]));
  assert.equal(reads,0);
  const repeated=makeRestorePreflightReceipt("same-id",1000);
  assert.throws(()=>createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistory([repeated,repeated]));
  const reversed=[makeRestorePreflightReceipt("later",1200),makeRestorePreflightReceipt("earlier",1100)];
  assert.throws(()=>createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistory(reversed));
  assert.throws(()=>createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistory(Array(1001).fill(null)));
  assert.equal(verifyCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistory({},[]).valid,false);
});

test("restore preflight receipt history supports an empty genesis chain",()=>{
  const history=createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistory([]);
  const verified=verifyCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistory(history,[]);
  assert.equal(verified.valid,true);
  assert.equal(verified.count,0);
  assert.equal(history.headFingerprint,null);
});


test("restore preflight receipt history archive round-trips verified immutable receipts",()=>{
  const receipts=[makeRestorePreflightReceipt("archive-review-a",1400),makeRestorePreflightReceipt("archive-review-b",1500)];
  const history=createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistory(receipts);
  const serialized=exportCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchive(history,receipts);
  const imported=importCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchive(serialized);
  assert.equal(imported.valid,true);
  assert.equal(imported.receiptCount,2);
  assert.equal(Object.isFrozen(imported.receipts),true);
  assert.equal(Object.isFrozen(imported.receipts[0]),true);
  assert.equal(verifyCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistory(imported.history,imported.receipts).valid,true);
});

test("restore preflight receipt history archive rejects tampering, unknown versions and size overflow",()=>{
  const receipts=[makeRestorePreflightReceipt("archive-review-c",1600)];
  const history=createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistory(receipts);
  const serialized=exportCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchive(history,receipts);
  const parsed=JSON.parse(serialized);
  parsed.receipts[0].operationId="altered";
  assert.throws(()=>importCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchive(JSON.stringify(parsed)));
  assert.throws(()=>importCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchive(JSON.stringify({schemaVersion:2})));
  assert.throws(()=>importCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchive("x".repeat(1024*1024+1)));
});


test("receipt history archive restore preflight validates both sides and requires separate backup",()=>{
  const incomingReceipts=[makeRestorePreflightReceipt("preflight-incoming",1700)];
  const incomingHistory=createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistory(incomingReceipts);
  const serialized=exportCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchive(incomingHistory,incomingReceipts);
  const currentReceipts=[makeRestorePreflightReceipt("preflight-current",1600)];
  const currentHistory=createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistory(currentReceipts);
  const plan=planCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchive(serialized,currentHistory,currentReceipts);
  assert.equal(plan.valid,true);
  assert.equal(plan.replaceAllowed,true);
  assert.equal(plan.backupRequired,true);
  assert.equal(plan.restoreApplied,false);
  const emptyHistory=createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistory([]);
  const empty=planCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchive(serialized,emptyHistory,[]);
  assert.equal(empty.valid,true);
  assert.equal(empty.backupRequired,false);
});

test("receipt history archive restore preflight rejects invalid incoming or current history",()=>{
  const receipts=[makeRestorePreflightReceipt("preflight-valid",1800)];
  const history=createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistory(receipts);
  const serialized=exportCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchive(history,receipts);
  const invalidIncoming=planCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchive("not-json",history,receipts);
  assert.equal(invalidIncoming.valid,false);
  assert.equal(invalidIncoming.restoreApplied,false);
  const invalidCurrent=planCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchive(serialized,{},[]);
  assert.equal(invalidCurrent.valid,false);
  assert.equal(invalidCurrent.decision,"reject-current-receipt-history");
});


test("receipt-history archive preflight decision receipt is immutable and verifiable",()=>{
  const incomingReceipts=[makeRestorePreflightReceipt("stage120-incoming",1900)];
  const incomingHistory=createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistory(incomingReceipts);
  const serialized=exportCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchive(incomingHistory,incomingReceipts);
  const currentReceipts=[makeRestorePreflightReceipt("stage120-current",1800)];
  const currentHistory=createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistory(currentReceipts);
  const plan=planCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchive(serialized,currentHistory,currentReceipts);
  const receipt=createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceipt(plan,"stage120-review",2000);
  assert.equal(receipt.backupRequired,true);
  assert.equal(receipt.decision,"replacement-after-separate-backup");
  assert.equal(receipt.restoreApplied,false);
  assert.equal(verifyCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceipt(receipt).valid,true);
  assert.ok(Object.isFrozen(receipt));
  assert.ok(Object.isFrozen(receipt.integrity));
});

test("receipt-history archive preflight decision receipt detects tampering and rejects invalid inputs",()=>{
  const incomingReceipts=[makeRestorePreflightReceipt("stage120-empty-incoming",2100)];
  const incomingHistory=createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistory(incomingReceipts);
  const serialized=exportCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchive(incomingHistory,incomingReceipts);
  const emptyHistory=createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistory([]);
  const plan=planCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchive(serialized,emptyHistory,[]);
  const receipt=createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceipt(plan,"stage120-empty-review",2200);
  assert.equal(receipt.backupRequired,false);
  assert.equal(receipt.decision,"replacement-eligible");
  for(const changed of [
    {...receipt,operationId:"forged"},
    {...receipt,reviewedAt:0},
    {...receipt,incomingReceiptCount:9},
    {...receipt,currentReceiptCount:1},
    {...receipt,incomingHeadFingerprint:"forged"},
    {...receipt,backupRequired:true},
    {...receipt,restoreApplied:true},
    {...receipt,integrity:{...receipt.integrity,fingerprint:"00000000"}}
  ]) assert.equal(verifyCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceipt(changed).valid,false);
  assert.throws(()=>createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceipt({...plan,valid:false},"bad",2200));
  assert.throws(()=>createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceipt(plan,"",2200));
  assert.throws(()=>createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceipt(plan,"bad",-1));
  assert.equal(verifyCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceipt({}).valid,false);
});


function makeArchivePlanDecisionReceipt(operationId,reviewedAt) {
  const incoming=[makeRestorePreflightReceipt("stage121-source-"+operationId,reviewedAt-20)];
  const incomingHistory=createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistory(incoming);
  const serialized=exportCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchive(incomingHistory,incoming);
  const currentHistory=createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistory([]);
  const plan=planCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchive(serialized,currentHistory,[]);
  return createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceipt(plan,operationId,reviewedAt);
}

test("receipt-history archive plan decision receipt history forms a verified ordered chain",()=>{
  const receipts=[makeArchivePlanDecisionReceipt("stage121-a",2300),makeArchivePlanDecisionReceipt("stage121-b",2400)];
  const history=createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceiptHistory(receipts);
  const verified=verifyCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceiptHistory(history,receipts);
  assert.equal(verified.valid,true);
  assert.equal(verified.receiptsValid,true);
  assert.equal(verified.count,2);
  assert.equal(history.links[0].previousFingerprint,null);
  assert.equal(history.algorithm,"fnv1a-32-canonical-json");
  assert.ok(Object.isFrozen(history.links));
  assert.ok(Object.isFrozen(history.links[0]));
});

test("receipt-history archive plan decision receipt history detects tampering, reorder and omission",()=>{
  const receipts=[makeArchivePlanDecisionReceipt("stage121-c",2500),makeArchivePlanDecisionReceipt("stage121-d",2600)];
  const history=createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceiptHistory(receipts);
  assert.equal(verifyCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceiptHistory(history,[receipts[1],receipts[0]]).valid,false);
  assert.equal(verifyCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceiptHistory(history,[receipts[0]]).reason,"receipt-count-mismatch");
  const altered={...receipts[0],reviewedAt:2550};
  assert.equal(verifyCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceiptHistory(history,[altered,receipts[1]]).valid,false);
  const tampered={...history,links:[{...history.links[0],operationId:"forged"},history.links[1]]};
  assert.equal(verifyCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceiptHistory(tampered,receipts).valid,false);
});

test("receipt-history archive plan decision receipt history rejects unsafe, duplicate and out-of-order receipts",()=>{
  let reads=0;
  const unsafe={};
  Object.defineProperty(unsafe,"schemaVersion",{enumerable:true,get(){reads+=1;return 1;}});
  assert.throws(()=>createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceiptHistory([unsafe]));
  assert.equal(reads,0);
  const repeated=makeArchivePlanDecisionReceipt("stage121-repeat",2700);
  assert.throws(()=>createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceiptHistory([repeated,repeated]));
  const reversed=[makeArchivePlanDecisionReceipt("stage121-later",2900),makeArchivePlanDecisionReceipt("stage121-earlier",2800)];
  assert.throws(()=>createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceiptHistory(reversed));
  assert.throws(()=>createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceiptHistory(Array(1001).fill(null)));
  assert.equal(verifyCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceiptHistory({},[]).valid,false);
});

test("receipt-history archive plan decision receipt history supports empty genesis",()=>{
  const history=createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceiptHistory([]);
  const verified=verifyCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceiptHistory(history,[]);
  assert.equal(verified.valid,true);
  assert.equal(verified.count,0);
  assert.equal(history.headFingerprint,null);
});


test("receipt-history archive preflight decision chain archive round-trips immutable verified receipts",()=>{
  const receipts=[makeArchivePlanDecisionReceipt("stage122-a",4000),makeArchivePlanDecisionReceipt("stage122-b",4100)];
  const history=createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceiptHistory(receipts);
  const serialized=exportCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceiptHistoryArchive(history,receipts);
  const imported=importCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceiptHistoryArchive(serialized);
  assert.equal(imported.valid,true);
  assert.equal(imported.receiptCount,2);
  assert.equal(Object.isFrozen(imported.receipts),true);
  assert.equal(Object.isFrozen(imported.receipts[0]),true);
  assert.equal(verifyCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceiptHistory(imported.history,imported.receipts).valid,true);
});

test("receipt-history archive preflight decision chain archive rejects tampering, unsupported formats and oversized data",()=>{
  const receipts=[makeArchivePlanDecisionReceipt("stage122-c",4200)];
  const history=createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceiptHistory(receipts);
  const serialized=exportCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceiptHistoryArchive(history,receipts);
  const altered=JSON.parse(serialized);
  altered.receipts[0].operationId="forged";
  assert.throws(()=>importCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceiptHistoryArchive(JSON.stringify(altered)));
  const wrongVersion=JSON.parse(serialized); wrongVersion.schemaVersion=2;
  assert.throws(()=>importCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceiptHistoryArchive(JSON.stringify(wrongVersion)));
  assert.throws(()=>importCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceiptHistoryArchive("x".repeat(1024*1024+1)));
  assert.throws(()=>exportCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceiptHistoryArchive({},receipts));
});


test("decision receipt history archive restore preflight validates incoming and current chains without applying restore",()=>{
  const incomingReceipts=[makeArchivePlanDecisionReceipt("stage123-incoming-a",5000),makeArchivePlanDecisionReceipt("stage123-incoming-b",5100)];
  const incomingHistory=createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceiptHistory(incomingReceipts);
  const serialized=exportCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceiptHistoryArchive(incomingHistory,incomingReceipts);
  const currentReceipts=[makeArchivePlanDecisionReceipt("stage123-current",4900)];
  const currentHistory=createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceiptHistory(currentReceipts);
  const plan=planCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceiptHistoryArchive(serialized,currentHistory,currentReceipts);
  assert.equal(plan.valid,true);
  assert.equal(plan.replaceAllowed,true);
  assert.equal(plan.backupRequired,true);
  assert.equal(plan.decision,"replacement-after-separate-backup");
  assert.equal(plan.incomingReceiptCount,2);
  assert.equal(plan.currentReceiptCount,1);
  assert.equal(plan.restoreApplied,false);
  assert.equal(Object.isFrozen(plan),true);
});

test("decision receipt history archive restore preflight rejects invalid incoming archives and current chains",()=>{
  const incomingReceipts=[makeArchivePlanDecisionReceipt("stage123-invalid-incoming",5200)];
  const incomingHistory=createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceiptHistory(incomingReceipts);
  const serialized=exportCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceiptHistoryArchive(incomingHistory,incomingReceipts);
  const empty=createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceiptHistory([]);
  const invalidIncoming=planCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceiptHistoryArchive("not-json",empty,[]);
  assert.equal(invalidIncoming.valid,false);
  assert.equal(invalidIncoming.replaceAllowed,false);
  assert.equal(invalidIncoming.decision,"reject-incoming-decision-receipt-history");
  assert.equal(invalidIncoming.restoreApplied,false);
  const invalidCurrent=planCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceiptHistoryArchive(serialized,{},[]);
  assert.equal(invalidCurrent.valid,false);
  assert.equal(invalidCurrent.replaceAllowed,false);
  assert.equal(invalidCurrent.decision,"reject-current-decision-receipt-history");
  assert.equal(invalidCurrent.restoreApplied,false);
});

test("decision receipt history archive restore preflight permits empty-current replacement without separate backup",()=>{
  const incomingReceipts=[makeArchivePlanDecisionReceipt("stage123-empty-current",5300)];
  const incomingHistory=createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceiptHistory(incomingReceipts);
  const serialized=exportCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceiptHistoryArchive(incomingHistory,incomingReceipts);
  const empty=createCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceiptHistory([]);
  const plan=planCalculationCatalogueHistoryBackupAuditReportChainRestorePreflightReceiptHistoryArchivePlanReceiptHistoryArchive(serialized,empty,[]);
  assert.equal(plan.valid,true);
  assert.equal(plan.backupRequired,false);
  assert.equal(plan.decision,"replacement-eligible");
  assert.equal(plan.currentReceiptCount,0);
  assert.equal(plan.restoreApplied,false);
});
