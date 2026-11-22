import { BadRequestException, Body, Controller, Get, Post } from '@nestjs/common';
import { FormulaEngineService } from '../services/formula-engine.service';

interface EvaluateFormulaBody {
  formulaId?: unknown;
  input?: unknown;
}

@Controller('formula')
export class FormulaController {
  constructor(private readonly formulaEngine: FormulaEngineService) {}

  @Get()
  list() {
    return {
      formulas: this.formulaEngine.list(),
      status: 'engineering_candidate'
    };
  }

  @Post('evaluate')
  evaluate(@Body() body: EvaluateFormulaBody) {
    if (!body || typeof body !== 'object' || typeof body.formulaId !== 'string' || !body.formulaId.trim()) {
      throw new BadRequestException('formulaId alanı zorunlu bir metin olmalıdır.');
    }

    const input = body.input === undefined ? {} : body.input;
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      throw new BadRequestException('input alanı bir nesne olmalıdır.');
    }

    return this.formulaEngine.evaluate(body.formulaId, input as Record<string, unknown>);
  }
}
