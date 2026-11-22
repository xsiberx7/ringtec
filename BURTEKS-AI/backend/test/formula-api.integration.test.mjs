import test from 'node:test';
import assert from 'node:assert/strict';
import 'reflect-metadata';
import { createRequire } from 'node:module';
import { NestFactory } from '@nestjs/core';

const require = createRequire(import.meta.url);
const { AppModule } = require('../dist/app.module.js');

test('Formula API exposes catalog, evaluates candidates and rejects invalid requests', async () => {
  const app = await NestFactory.create(AppModule, { logger: false });
  await app.listen(0, '127.0.0.1');

  try {
    const address = app.getHttpServer().address();
    assert.ok(address && typeof address === 'object');
    const baseUrl = `http://127.0.0.1:${address.port}`;

    const catalogResponse = await fetch(`${baseUrl}/formula`);
    assert.equal(catalogResponse.status, 200);
    const catalog = await catalogResponse.json();
    assert.equal(catalog.status, 'engineering_candidate');
    assert.ok(catalog.formulas.includes('count_conversion'));

    const evaluateResponse = await fetch(`${baseUrl}/formula/evaluate`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ formulaId: 'count_conversion', input: { ne: 20 } })
    });
    assert.equal(evaluateResponse.status, 201);
    const evaluated = await evaluateResponse.json();
    assert.equal(evaluated.outputs.Nm, 33.86);
    assert.equal(evaluated.outputs.Tex, 29.525);
    assert.equal(evaluated.status, 'engineering_candidate');

    const invalidFormulaId = await fetch(`${baseUrl}/formula/evaluate`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ formulaId: ' ' })
    });
    assert.equal(invalidFormulaId.status, 400);

    const invalidInput = await fetch(`${baseUrl}/formula/evaluate`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ formulaId: 'count_conversion', input: [] })
    });
    assert.equal(invalidInput.status, 400);

    const unknownFormula = await fetch(`${baseUrl}/formula/evaluate`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ formulaId: 'not_registered', input: {} })
    });
    assert.equal(unknownFormula.status, 400);
  } finally {
    await app.close();
  }
});
