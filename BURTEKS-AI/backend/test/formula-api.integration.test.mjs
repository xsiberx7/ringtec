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


    const sourceResponse = await fetch(`${baseUrl}/knowledge/sources/validate`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        sourceId: 'SRC-API-01',
        title: 'Example textile reference',
        publisher: 'Example publisher',
        sourceType: 'TEXTBOOK'
      })
    });
    assert.equal(sourceResponse.status, 201);
    const source = await sourceResponse.json();
    assert.equal(source.usageScope, 'EDUCATIONAL_REFERENCE');

    const claimResponse = await fetch(`${baseUrl}/knowledge/claims/validate`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        claimId: 'CLM-API-01',
        subjectType: 'MATERIAL',
        subjectId: 'COTTON',
        claimType: 'PROPERTY',
        statement: 'Example educational claim.',
        sourceIds: ['SRC-API-01']
      })
    });
    assert.equal(claimResponse.status, 201);
    const claim = await claimResponse.json();
    assert.equal(claim.reviewStatus, 'UNVERIFIED');
    assert.equal(claim.usageScope, 'EDUCATIONAL_REFERENCE');


    const machineReferenceResponse = await fetch(`${baseUrl}/knowledge/machines/validate`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        machineRefId: 'MACHINE-API-01',
        machineFamily: 'RING_SPINNING',
        title: 'Example machine family overview',
        overview: 'Educational component overview awaiting source review.',
        sourceIds: ['SRC-API-01'],
        components: [{
          componentId: 'COMPONENT-API-01',
          title: 'Drafting system',
          educationalRole: 'Educational component summary.',
          sourceIds: ['SRC-API-01']
        }]
      })
    });
    assert.equal(machineReferenceResponse.status, 201);
    assert.equal((await machineReferenceResponse.json()).usageScope, 'EDUCATIONAL_MACHINE_REFERENCE');

    const unsafeMachineReference = await fetch(`${baseUrl}/knowledge/machines/validate`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        machineRefId: 'MACHINE-API-02',
        machineFamily: 'RING_SPINNING',
        title: 'Invalid machine record',
        overview: 'Not accepted.',
        sourceIds: ['SRC-API-01'],
        components: [{
          componentId: 'COMPONENT-API-02',
          title: 'Component',
          educationalRole: 'Description.',
          sourceIds: ['SRC-API-01']
        }],
        controlCommands: ['start']
      })
    });
    assert.equal(unsafeMachineReference.status, 400);

    const invalidClaimResponse = await fetch(`${baseUrl}/knowledge/claims/validate`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ claimId: 'CLM-BAD', sourceIds: [] })
    });
    assert.equal(invalidClaimResponse.status, 400);


    const coercedNumber = await fetch(`${baseUrl}/formula/evaluate`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ formulaId: 'count_conversion', input: { ne: true } })
    });
    assert.equal(coercedNumber.status, 400);

    const invalidSpindleCount = await fetch(`${baseUrl}/formula/evaluate`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        formulaId: 'ring_production_candidate',
        input: { spindles: 1000.5, deliveryMMin: 20, totalTex: 20, hours: 8, efficiencyPct: 75 }
      })
    });
    assert.equal(invalidSpindleCount.status, 400);

    const zeroEfficiency = await fetch(`${baseUrl}/formula/evaluate`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        formulaId: 'ring_production_candidate',
        input: { spindles: 1000, deliveryMMin: 20, totalTex: 20, hours: 8, efficiencyPct: 0 }
      })
    });
    assert.equal(zeroEfficiency.status, 201);
    assert.equal((await zeroEfficiency.json()).outputs.estimatedNetKg, 0);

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


    const overflowCandidate = await fetch(`${baseUrl}/formula/evaluate`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ formulaId: 'fabric_mass_candidate', input: { areaM2: 1e308, gsm: 1e308 } })
    });
    assert.equal(overflowCandidate.status, 400);



    const nonFiniteCount = await fetch(`${baseUrl}/formula/evaluate`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ formulaId: 'count_conversion', input: { ne: 1e-320 } })
    });
    assert.equal(nonFiniteCount.status, 400);

    const extremeLength = await fetch(`${baseUrl}/formula/evaluate`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ formulaId: 'yarn_length_candidate', input: { massKg: 1e300, tex: 1e-300 } })
    });
    assert.equal(extremeLength.status, 400);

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
