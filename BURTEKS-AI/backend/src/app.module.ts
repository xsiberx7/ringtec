import { Module } from '@nestjs/common';
import { FormulaEngineService } from './services/formula-engine.service';
import { FormulaController } from './controllers/formula.controller';

@Module({
  imports: [],
  controllers: [FormulaController],
  providers: [FormulaEngineService],
})
export class AppModule {}