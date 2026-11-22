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

export function validateKnowledgeSource(input: KnowledgeSourceInput): Readonly<Record<string, unknown>>;
export function validateTechnicalClaim(input: TechnicalClaimInput): Readonly<Record<string, unknown>>;
