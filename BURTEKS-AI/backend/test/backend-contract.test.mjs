import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('backend bootstrap and module files exist', async () => {
  const bootstrap = await readFile(new URL('../src/main.ts', import.meta.url), 'utf8');
  const moduleFile = await readFile(new URL('../src/app.module.ts', import.meta.url), 'utf8');
  assert.match(bootstrap, /NestFactory\.create\(AppModule\)/);
  assert.match(moduleFile, /class AppModule/);
});

test('backend configuration targets its source tree', async () => {
  const config = JSON.parse(await readFile(new URL('../tsconfig.json', import.meta.url), 'utf8'));
  assert.deepEqual(config.include, ['src/**/*.ts']);
});