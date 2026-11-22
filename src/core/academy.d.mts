export interface AcademyContentBlock {
  type: 'TEXT' | 'FORMULA_REFERENCE' | 'EXAMPLE' | 'CAUTION' | 'KNOWLEDGE_REFERENCE';
  body: string;
}

export interface AcademyLessonInput {
  lessonId: string;
  title: string;
  learningObjectives: string[];
  contentBlocks: AcademyContentBlock[];
  estimatedMinutes: number;
  prerequisiteLessonIds?: string[];
  relatedTermIds?: string[];
}

export interface AcademyModuleInput {
  moduleId: string;
  title: string;
  lessons: AcademyLessonInput[];
}

export interface AcademyCourseInput {
  courseId: string;
  title: string;
  summary: string;
  category: 'TEXTILE_FUNDAMENTALS' | 'FIBERS_AND_MATERIALS' | 'SPINNING' | 'WEAVING' | 'KNITTING' | 'DYEING_FINISHING' | 'QUALITY_TESTING' | 'TEXTILE_CALCULATIONS' | 'MACHINERY_REFERENCE';
  level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  status?: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  modules: AcademyModuleInput[];
}

export function validateAcademyCourse(input: AcademyCourseInput): Readonly<Record<string, unknown>>;

export interface AcademyAssessmentQuestion {
  questionId: string;
  type: 'SINGLE_CHOICE' | 'MULTIPLE_CHOICE' | 'TRUE_FALSE';
  prompt: string;
  options: Array<{ optionId: string; text: string }>;
  correctOptionIds: string[];
  explanation: string;
}

export interface AcademyAssessmentInput {
  assessmentId: string;
  lessonId: string;
  passMarkPct?: number;
  questions: AcademyAssessmentQuestion[];
}

export function validateAcademyAssessment(input: AcademyAssessmentInput): Readonly<Record<string, unknown>>;

export function evaluateAcademyAssessment(
  assessment: Readonly<Record<string, unknown>>,
  answers: Record<string, string | string[]>
): Readonly<Record<string, unknown>>;
