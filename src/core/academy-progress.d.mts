export interface AcademyProgress {
  readonly schemaVersion: 1;
  readonly completedLessonIds: readonly string[];
}
export function validateAcademyProgress(
  input: unknown,
  knownLessonIds: string[]
): AcademyProgress;
export function createAcademyProgressStore(
  storage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>,
  knownLessonIds: string[]
): Readonly<{
  load(): AcademyProgress;
  setCompleted(lessonId: string, completed: boolean): AcademyProgress;
  clear(): AcademyProgress;
  exportBackup(): string;
  importBackup(serialized: string): AcademyProgress;
}>;
