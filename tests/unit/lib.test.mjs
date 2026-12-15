import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildIndex, search, route, tokenize } from '../../src/lib/router.js';
import { topoSort, parseEdges } from '../../src/lib/graph.js';
import { contrast, wcag } from '../../src/lib/contrast.js';
import { escapeHtml, isSafeUrl, passwordStrength, sha256Hex, TokenBucket } from '../../src/lib/security.js';
import { describe, linearRegression, parseCSV, qualityReport, quantile } from '../../src/lib/stats.js';
import { npv, irr, price, sac, totalPaid, paybackPeriod } from '../../src/lib/finance.js';
import { autoscale, syntheticLoad, forecast, leitner, nps, buildUtm, makeRecords, buildIndex as idx, scan, lookup, runWorkflow } from '../../src/lib/ops.js';

const skills = JSON.parse(readFileSync(new URL('../../public/data/skills.json', import.meta.url))).skills;

test('tokenize strips accents, stopwords and plurals', () => {
  assert.deepEqual(tokenize('Animações de partículas'), ['animac', 'particula']);
});

test('router finds the 3D skill for a Three.js query and routes to graphics', () => {
  const index = buildIndex(skills);
  const top = search(index, 'cena 3D com three.js e iluminação', 3).map((h) => h.doc.name);
  assert.ok(top.includes('threejs-engineering'), top.join());
  assert.equal(route(index, 'cena 3D com three.js e iluminação')[0].dept, 'graphics');
  assert.equal(route(index, 'fluxo de caixa da empresa')[0].dept, 'finance');
  assert.equal(route(index, 'cabeçalhos CSP e XSS')[0].dept, 'security');
});

test('topological sort detects cycles', () => {
  const ok = parseEdges('ui -> api\napi -> db');
  assert.deepEqual(topoSort(ok.nodes, ok.edges).order, ['ui', 'api', 'db']);
  const bad = parseEdges('a -> b\nb -> c\nc -> a\nc -> d');
  const r = topoSort(bad.nodes, bad.edges);
  assert.equal(r.ok, false);
  assert.deepEqual(r.cycle.sort(), ['a', 'b', 'c', 'd']);
  assert.throws(() => parseEdges('a => b'));
});

test('contrast matches WCAG reference values', () => {
  assert.equal(Math.round(contrast('#000', '#fff') * 10) / 10, 21);
  assert.equal(Math.round(contrast('#767676', '#ffffff') * 100) / 100, 4.54);
  assert.equal(wcag(4.54).normalAA, true);
  assert.equal(wcag(4.4).normalAA, false);
  assert.throws(() => contrast('#ggg', '#fff'));
});

test('security helpers', async () => {
  assert.equal(escapeHtml('<img src=x onerror="a">'), '&lt;img src=x onerror=&quot;a&quot;&gt;');
  assert.equal(isSafeUrl('javascript:alert(1)'), false);
  assert.equal(isSafeUrl('https://elonext.example/'), true);
  assert.equal(passwordStrength('senha123').label, 'fraca');
  assert.ok(['forte', 'muito forte'].includes(passwordStrength('t9#Lq!vR2m@xZ7pW').label));
  assert.equal(await sha256Hex('abc'), 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  const b = new TokenBucket(2, 1, 0);
  assert.equal(b.take(0).allowed, true);
  assert.equal(b.take(0).allowed, true);
  const denied = b.take(100);
  assert.equal(denied.allowed, false);
  assert.equal(denied.retryAfterMs, 900);
  assert.equal(b.take(1100).allowed, true);
});

test('statistics', () => {
  const d = describe([2, 4, 4, 4, 5, 5, 7, 9]);
  assert.equal(d.mean, 5);
  assert.equal(d.median, 4.5);
  assert.equal(quantile([1, 2, 3, 4], 0.5), 2.5);
  const r = linearRegression([1, 2, 3, 4], [3, 5, 7, 9]);
  assert.equal(r.slope, 2);
  assert.equal(r.intercept, 1);
  assert.equal(r.r2, 1);
  const csv = parseCSV('mes,valor\n"jan, 2026",10\nfev,\nmar,12\n');
  assert.deepEqual(csv.header, ['mes', 'valor']);
  assert.equal(csv.rows[0][0], 'jan, 2026');
  assert.deepEqual(qualityReport(csv)[1], { name: 'valor', missing: 1, numeric: 2, total: 3, type: 'número' });
});

test('finance', () => {
  const flows = [-1000, 300, 400, 500];
  assert.equal(Math.round(npv(0.1, flows) * 100) / 100, -21.04);
  assert.ok(Math.abs(npv(irr(flows), flows)) < 1e-6);
  assert.equal(Math.round(irr(flows) * 1000) / 1000, 0.089);
  assert.equal(irr([100, 100]), null);
  assert.equal(paybackPeriod(flows), 2.6);
  const p = price(10000, 0.01, 12);
  assert.equal(p[0].payment, 888.49);
  assert.equal(p.at(-1).balance, 0);
  const s = sac(12000, 0.01, 12);
  assert.equal(s[0].payment, 1120);
  assert.equal(s.at(-1).payment, 1010);
  assert.ok(totalPaid(s) < totalPaid(price(12000, 0.01, 12)));
});

test('operations: autoscale, forecast, leitner, nps, utm', () => {
  const sim = autoscale(syntheticLoad());
  assert.equal(sim.length, 96);
  assert.ok(Math.max(...sim.map((s) => s.instances)) > 1);
  assert.ok(sim.every((s) => s.instances >= 1 && s.instances <= 20));
  const f = forecast([3, 5, 4, 6, 2], 40);
  assert.ok(f.p50 <= f.p85 && f.p85 <= f.p95);
  assert.throws(() => forecast([0, 0], 10));
  assert.deepEqual(leitner(2, true), { box: 3, days: 7 });
  assert.deepEqual(leitner(4, false), { box: 1, days: 1 });
  assert.equal(nps([10, 9, 8, 7, 6, 0, 10, 11]).score, 14);
  assert.equal(buildUtm('https://a.example/x?y=1', { source: 'News Letter', medium: 'email', campaign: 'lancamento' }).url,
    'https://a.example/x?y=1&utm_source=news-letter&utm_medium=email&utm_campaign=lancamento');
  assert.ok(buildUtm('javascript:x', { source: 'a', medium: 'b', campaign: 'c' }).errors.length);
});

test('index lookup returns the same rows as a full scan', () => {
  const recs = makeRecords(5000);
  const index = idx(recs, 'code');
  for (const v of [recs[10].code, recs[4999].code, -1]) {
    assert.deepEqual(lookup(recs, index, v).map((r) => r.id).sort((a, b) => a - b), scan(recs, 'code', v).map((r) => r.id));
  }
});

test('workflow retries then stops at a refused approval', async () => {
  let calls = 0;
  const logs = [];
  const steps = [
    { name: 'coletar', run: async (_c, attempt) => { calls++; if (attempt < 2) throw new Error('timeout'); return { n: 3 }; } },
    { name: 'aprovar', approval: true },
    { name: 'enviar', run: async () => ({ sent: true }) },
  ];
  const r = await runWorkflow(steps, { log: (l) => logs.push(l), approve: async () => false, sleep: async () => {} });
  assert.equal(calls, 2);
  assert.equal(r.ok, false);
  assert.equal(r.stoppedAt, 'aprovar');
  const ok = await runWorkflow(steps, { approve: async () => true, sleep: async () => {} });
  assert.deepEqual(ok.ctx, { n: 3, sent: true });
});
