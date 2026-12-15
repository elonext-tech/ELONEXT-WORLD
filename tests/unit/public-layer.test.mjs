import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { execFileSync } from 'node:child_process';

// Permanent rule: internal operations (test results, quality scores, audits,
// diagnostics, correction plans, backlog, usage records) stay in the private
// ELONEXT-INTERNAL repository. They must not be tracked here or published.
const root = new URL('../..', import.meta.url).pathname;

const FORBIDDEN_FILES = [
  'docs/ai-labs-usage.json', 'docs/conceitos.md', 'docs/matriz-cobertura.md', 'docs/orquestracao',
  'checkpoints', 'reports', 'relatorios',
];
const DATA_MARKERS = [/quality7|\bq7_(mean|min|max)\b/, /testing_lab/, /audit_findings/, /ai-labs-usage/];
// Report language. Skipped for skills.json, whose public catalog descriptions
// legitimately talk about failed tests and findings as subjects of each skill.
const REPORT_MARKERS = [/\breprovad[ao]s?\b/i, /\bnão executad[ao]s?\b/i, /plano de correção/i, /\bachados\b/i, /Lighthouse/];
const markersFor = (f) => (f.endsWith('skills.json') ? DATA_MARKERS : [...DATA_MARKERS, ...REPORT_MARKERS]);

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(html|js|mjs|json|md|css|txt|xml|webmanifest)$/.test(name)) out.push(p);
  }
  return out;
}

test('no internal records are tracked in the public repository', () => {
  for (const f of FORBIDDEN_FILES) assert.ok(!existsSync(join(root, f)), `${f} is internal: keep it in ELONEXT-INTERNAL`);
});

// Files allowed to name the removed internal fields: the changelog records the
// removal, and this test and coverage.mjs (which only writes to the private
// repository) must mention them to do their job.
const ALLOW = new Set(['CHANGELOG.md', 'tests/unit/public-layer.test.mjs', 'tools/coverage.mjs']);

test('every tracked text file carries no internal markers', () => {
  const tracked = execFileSync('git', ['ls-files'], { cwd: root, encoding: 'utf8' }).split('\n').filter(Boolean);
  const text = tracked.filter((f) => /\.(html|js|mjs|json|md|css|txt|xml|webmanifest|yml|yaml|py)$/.test(f) && !ALLOW.has(f));
  assert.ok(text.length > 50, 'git ls-files returned too few files');
  for (const f of text) {
    const body = readFileSync(join(root, f), 'utf8');
    for (const re of markersFor(f)) assert.doesNotMatch(body, re, `${f} contains an internal marker (${re})`);
  }
});

test('published data has only public catalog fields', () => {
  const labs = JSON.parse(readFileSync(join(root, 'src/data/labs.json'), 'utf8'));
  assert.deepEqual(Object.keys(labs).sort(), ['catalog_status', 'commit', 'counts', 'date', 'departments', 'source']);
});

test('the build, when present, publishes no internal records', { skip: !existsSync(join(root, 'dist')) }, () => {
  for (const f of walk(join(root, 'dist'))) {
    const text = readFileSync(f, 'utf8');
    for (const re of markersFor(f)) assert.doesNotMatch(text, re, `${relative(root, f)} contains an internal marker (${re})`);
    assert.doesNotMatch(text, /\{\{\s*[a-z_]+\s*\}\}/, `${relative(root, f)} exposes a template variable`);
  }
});
