import { BadRequestException, Injectable } from '@nestjs/common';
import {
  validateKnowledgeSource,
  validateTechnicalClaim
} from '../../../../src/core/technical-knowledge.mjs';
import { validateMachineReference } from '../../../../src/core/machine-reference.mjs';

@Injectable()
export class TechnicalKnowledgeService {
  validateSource(input: unknown) {
    try {
      return validateKnowledgeSource(input as Record<string, unknown>);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Kaynak kaydı geçersiz.';
      throw new BadRequestException(message);
    }
  }

  validateClaim(input: unknown) {
    try {
      return validateTechnicalClaim(input as Record<string, unknown>);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Teknik iddia geçersiz.';
      throw new BadRequestException(message);
    }
  }

  validateMachineReference(input: unknown) {
    try {
      return validateMachineReference(input as Record<string, unknown>);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Makine teknik referansı geçersiz.';
      throw new BadRequestException(message);
    }
  }
}
