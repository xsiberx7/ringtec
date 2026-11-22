import { Module } from '@nestjs/common';
import { FormulaEngineService } from './services/formula-engine.service';

@Module({
  imports: [],
  controllers: [],
  providers: [FormulaEngineService],
})
export class AppModule {}