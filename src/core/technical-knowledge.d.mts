export interface KnowledgeSourceInput {
  sourceId: string;
  title: string;
  publisher: string;
  sourceType: 'STANDARD' | 'MANUFACTURER_DOCUMENT' | 'TEXTBOOK' | 'RESEARCH' | 'INTERNAL_TRAINING' | 'OTHER';
  version?: string;
  publishedAt?: string;
  sourceUrl?: string;
}

export interface TechnicalClaimInput {
  claimId: string;
  subjectType: 'TEXTILE_PROCESS' | 'MATERIAL' | 'MACHINE_FAMILY' | 'MACHINE_COMPONENT' | 'FORMULA' | 'TEST_METHOD';
  subjectId: string;
  claimType: 'DEFINITION' | 'PROPERTY' | 'PARAMETER' | 'PROCESS_EXPLANATION' | 'SAFETY_NOTE' | 'MAINTENANCE_REFERENCE';
  statement: string;
  sourceIds: string[];
  reviewStatus?: 'UNVERIFIED' | 'REVIEWED' | 'REJECTED';
  confidence?: 'LOW' | 'MEDIUM' | 'HIGH';
  reviewedBy?: string;
  reviewedAt?: string;
  validFrom?: string;
  validTo?: string;
}

export function validateKnowledgeSource(input: unknown): Readonly<Record<string, unknown>>;
export function validateTechnicalClaim(input: unknown): Readonly<Record<string, unknown>>;

export interface KnowledgeSnapshot {
  schemaVersion: 1;
  usageScope: 'EDUCATIONAL_REFERENCE';
  sources: ReadonlyArray<Readonly<Record<string, unknown>>>;
  claims: ReadonlyArray<Readonly<Record<string, unknown>>>;
}

export function buildKnowledgeSnapshot(input: {
  sources: unknown[];
  claims: unknown[];
}): Readonly<KnowledgeSnapshot>;

export function searchKnowledgeSnapshot(
  snapshot: KnowledgeSnapshot,
  filters?: {
    query?: string;
    subjectType?: string;
    claimType?: string;
    subjectId?: string;
    includeUnverified?: boolean;
  }
): ReadonlyArray<Readonly<{
  claim: Readonly<Record<string, unknown>>;
  sources: ReadonlyArray<Readonly<Record<string, unknown>>>;
}>>;
