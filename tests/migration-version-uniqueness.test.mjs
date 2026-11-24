import test from 'node:test';
import assert from 'node:assert/strict';
import { readdir } from 'node:fs/promises';

test('Supabase migration filenames use unique 14-digit versions', async () => {
  const directory = new URL('../supabase/migrations/', import.meta.url);
  const files = (await readdir(directory)).filter((name) => name.endsWith('.sql'));
  const versions = new Map();

  assert.ok(files.length > 0, 'At least one Supabase migration must exist');

  for (const file of files) {
    const match = /^([0-9]{14})_/.exec(file);
    assert.ok(match, `Migration filename must begin with a 14-digit version: ${file}`);

    const version = match[1];
    const previous = versions.get(version);
    assert.equal(previous, undefined, `Duplicate migration version ${version}: ${previous} and ${file}`);
    versions.set(version, file);
  }
});
