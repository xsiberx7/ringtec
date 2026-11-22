export interface CompetencyLevelDescriptor {
  level: 1 | 2 | 3 | 4 | 5;
  descriptor: string;
}

export interface CompetencyInput {
  competencyId: string;
  domain: 'TEXTILE_FUNDAMENTALS' | 'FIBERS_AND_MATERIALS' | 'SPINNING' | 'WEAVING' | 'KNITTING' | 'DYEING_FINISHING' | 'QUALITY_TESTING' | 'TEXTILE_CALCULATIONS' | 'MACHINERY_REFERENCE' | 'TECHNICAL_SAFETY';
  title: string;
  description: string;
  levels: CompetencyLevelDescriptor[];
  courseIds?: string[];
}

export interface CompetencyFrameworkInput {
  frameworkId: string;
  version: string;
  competencies: CompetencyInput[];
}

export function validateCompetencyFramework(input: CompetencyFrameworkInput): Readonly<Record<string, unknown>>;

export function recommendCompetencyLearningPath(
  framework: Readonly<Record<string, unknown>>,
  currentLevels?: Record<string, number>,
  targetLevel?: number
): ReadonlyArray<Readonly<Record<string, unknown>>>;
