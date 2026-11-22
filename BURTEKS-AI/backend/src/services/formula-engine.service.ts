import { Injectable, BadRequestException } from '@nestjs/common';
import { evaluateFormula, listFormulaIds } from '../../../../src/core/formula-engine.mjs';

@Injectable()
export class FormulaEngineService {
  list() {
    return listFormulaIds();
  }

  evaluate(formulaId: string, input: Record<string, unknown> = {}) {
    try {
      return evaluateFormula(formulaId, input);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Hesaplama girdisi geçersiz.';
      throw new BadRequestException(message);
    }
  }
}
