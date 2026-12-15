import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// department.js imports JSON and Vite globs, so read its constants as text.
const src = readFileSync(new URL('../../src/concepts/shared/department.js', import.meta.url), 'utf8');
const list = (name) => JSON.parse(src.match(new RegExp(`export const ${name} = (\\[[^\\]]*\\])`))[1].replace(/'/g, '"'));
const e2e = readFileSync(new URL('../e2e/run.mjs', import.meta.url), 'utf8');

test('"validated" badge only for demos whose results the e2e suite asserts', () => {
  const asserted = new Set([...e2e.matchAll(/await open\('([a-z]+)'\)/g)].map((m) => m[1]));
  for (const id of list('TESTED')) assert.ok(asserted.has(id), `${id} is marked validated but no e2e assertion opens it`);
});

test('"simulation" badge only for demos that show the synthetic-data tag', () => {
  for (const id of list('SYNTHETIC')) {
    const demo = readFileSync(new URL(`../../src/demos/${id}.js`, import.meta.url), 'utf8');
    assert.match(demo, /synthetic/, `${id} is marked as simulation but its demo has no synthetic tag`);
  }
});
