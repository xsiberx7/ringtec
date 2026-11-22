import { Module } from '@nestjs/common';
import { FormulaEngineService } from './services/formula-engine.service';
import { FormulaController } from './controllers/formula.controller';
import { TechnicalKnowledgeService } from './services/technical-knowledge.service';
import { TechnicalKnowledgeController } from './controllers/knowledge.controller';

@Module({
  imports: [],
  controllers: [FormulaController, TechnicalKnowledgeController],
  providers: [FormulaEngineService, TechnicalKnowledgeService],
})
export class AppModule {}
