import { Body, Controller, Post } from '@nestjs/common';
import { TechnicalKnowledgeService } from '../services/technical-knowledge.service';

@Controller('knowledge')
export class TechnicalKnowledgeController {
  constructor(private readonly knowledge: TechnicalKnowledgeService) {}

  @Post('sources/validate')
  validateSource(@Body() body: unknown) {
    return this.knowledge.validateSource(body);
  }

  @Post('claims/validate')
  validateClaim(@Body() body: unknown) {
    return this.knowledge.validateClaim(body);
  }

  @Post('machines/validate')
  validateMachineReference(@Body() body: unknown) {
    return this.knowledge.validateMachineReference(body);
  }
}
