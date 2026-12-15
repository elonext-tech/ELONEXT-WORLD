import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REGIONS } from '../../src/data/regions.js';

const labs = JSON.parse(readFileSync(new URL('../../src/data/labs.json', import.meta.url)));

test('one region per AI-LABS department, in order', () => {
  assert.equal(REGIONS.length, 20);
  assert.deepEqual(REGIONS.map((r) => r.id), labs.departments.map((d) => d.id));
});

test('used and shown skills exist in their own department and do not overlap', () => {
  for (const r of REGIONS) {
    const dept = labs.departments.find((d) => d.id === r.id);
    for (const s of [...r.used, ...r.shown]) assert.ok(dept.skills.includes(s), `${r.id}: ${s} is not a ${r.id} skill`);
    assert.equal(r.used.filter((s) => r.shown.includes(s)).length, 0, `${r.id}: skill both used and shown`);
  }
});

test('every region has a demo module, three agents and twenty skills', () => {
  for (const r of REGIONS) {
    assert.ok(readFileSync(new URL(`../../src/demos/${r.id}.js`, import.meta.url), 'utf8').includes('export'), r.id);
    const d = labs.departments.find((x) => x.id === r.id);
    assert.deepEqual(Object.keys(d.agents).sort(), ['auditor', 'executor', 'planner']);
    assert.equal(d.skills.length, 20);
  }
});

test('counts match the exported catalog', () => {
  assert.equal(labs.counts.own_skills, labs.departments.reduce((s, d) => s + d.skills.length, 0));
  assert.equal(labs.counts.departments, 20);
  assert.match(labs.commit, /^[0-9a-f]{7,}$/);
});
