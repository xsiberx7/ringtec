export interface GlossaryEntryInput {
  termId: string;
  term: string;
  aliases?: string[];
  relatedTermIds?: string[];
  category: 'MATERIALS' | 'YARN' | 'FABRIC' | 'PROCESS' | 'CALCULATION' | 'TESTING';
  definition: string;
  reviewStatus: 'DRAFT' | 'REVIEWED';
  sourceIds?: string[];
  reviewedBy?: string;
  reviewedAt?: string;
}

export interface GlossaryCatalogInput {
  entries: GlossaryEntryInput[];
}

export function validateGlossaryCatalog(
  input: GlossaryCatalogInput,
  sourceCatalog?: string[]
): Readonly<Record<string, unknown>>;

export function searchGlossary(
  catalog: Readonly<Record<string, unknown>>,
  query?: string,
  includeDrafts?: boolean
): ReadonlyArray<Readonly<GlossaryEntryInput>>;

export function sortGlossaryEntries<T extends { term: string }>(entries: ReadonlyArray<T>): T[];
