export interface FormulaResult {
  formulaId: string;
  status: 'engineering_candidate';
  outputs: Readonly<Record<string, number>>;
  assumptions: readonly string[];
  warnings: readonly string[];
}
export function evaluateFormula(formulaId: string, input?: Record<string, unknown>): FormulaResult;
export function listFormulaIds(): string[];
