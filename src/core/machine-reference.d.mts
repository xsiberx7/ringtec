import type { KnowledgeSourceInput } from './technical-knowledge.mjs';

export type MachineFamily =
  | 'RING_SPINNING'
  | 'ROTOR_SPINNING'
  | 'AIR_JET_SPINNING'
  | 'WEAVING'
  | 'CIRCULAR_KNITTING'
  | 'FLAT_KNITTING'
  | 'DYEING_FINISHING'
  | 'TEXTILE_TESTING';

export interface MachineReferenceComponent {
  componentId: string;
  title: string;
  educationalRole: string;
  sourceIds: string[];
}

export interface MachineReferenceInput {
  machineRefId: string;
  machineFamily: MachineFamily;
  title: string;
  overview: string;
  sourceIds: string[];
  components: MachineReferenceComponent[];
  reviewStatus?: 'UNVERIFIED' | 'REVIEWED' | 'REJECTED';
  reviewedBy?: string;
  reviewedAt?: string;
  controlCommands?: never;
  operatingInstructions?: never;
  operationalParameters?: never;
  machineSetpoints?: never;
  liveTelemetry?: never;
}

export function validateMachineReference(input: MachineReferenceInput): Readonly<Record<string, unknown>>;

export function buildMachineReferenceSnapshot(
  sources: KnowledgeSourceInput[],
  machineReferences: MachineReferenceInput[]
): Readonly<Record<string, unknown>>;

export function searchMachineReferences(
  snapshot: Readonly<Record<string, unknown>>,
  query?: string,
  includeUnverified?: boolean
): ReadonlyArray<Readonly<Record<string, unknown>>>;
