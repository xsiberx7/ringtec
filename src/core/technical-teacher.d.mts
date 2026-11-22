import type { KnowledgeSnapshot } from './technical-knowledge.mjs';

export interface TechnicalTeacherQuery {
  query: string;
  asOf?: string;
  subjectType?: string;
  claimType?: string;
  subjectId?: string;
}

export function buildTechnicalTeacherContext(
  snapshot: KnowledgeSnapshot,
  input: TechnicalTeacherQuery
): Readonly<Record<string, unknown>>;

export function validateTeacherCitations(
  context: Readonly<Record<string, unknown>>,
  citationIds: string[]
): Readonly<Record<string, unknown>>;

export function buildGroundedTeacherRequest(context: Readonly<Record<string, unknown>>): Readonly<Record<string, unknown>>;

export function validateGroundedTeacherAnswer(
  context: Readonly<Record<string, unknown>>,
  response: { answer: string; citationIds: string[] }
): Readonly<Record<string, unknown>>;
