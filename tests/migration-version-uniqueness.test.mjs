import test from 'node:test';
import assert from 'node:assert/strict';
import { readdir } from 'node:fs/promises';
import { join } from 'node:path';

test('Supabase migration version prefixes are unique', async () => {
  const directory = new URL('../supabase/migrations/', import.meta.url);
  const files = (await readdir(directory)).filter((name) => name.endsWith('.sql'));
  const versions = new Map();
  for (const file of files) {
    const match = /^(\\d{14})_/.exec(file);
    assert.ok(match, `Migration filename must begin with a 14-digit version: ${file}`);
    const version = match[1];
    const previous = versions.get(version);
    assert.equal(previous, undefined, `Duplicate migration version ${version}: ${previous} and ${file}`);
    versions.set(version, file);
  }
});
