import { rng, gauss } from './rng.js';

/** Autoscaling simulation: one instance serves `capacity` req/s; scale on utilisation thresholds with cooldown. */
export function autoscale(load, { capacity = 100, min = 1, max = 20, up = 0.75, down = 0.35, cooldown = 3 } = {}) {
  let n = min;
  let wait = 0;
  const out = [];
  for (const rps of load) {
    const util = rps / (n * capacity);
    if (wait > 0) wait--;
    else if (util > up && n < max) { n = Math.min(max, Math.ceil(rps / (capacity * up))); wait = cooldown; }
    else if (util < down && n > min) { n = Math.max(min, n - 1); wait = cooldown; }
    const served = Math.min(rps, n * capacity);
    out.push({ rps, instances: n, util: rps / (n * capacity), dropped: rps - served });
  }
  return out;
}

export function syntheticLoad(steps = 96, seed = 7) {
  const r = rng(seed);
  return Array.from({ length: steps }, (_, i) => {
    const day = Math.sin(((i / steps) * 2 - 0.5) * Math.PI) * 0.5 + 0.5;
    const spike = i > steps * 0.6 && i < steps * 0.66 ? 900 : 0;
    return Math.max(10, Math.round(80 + day * 600 + spike + gauss(r, 0, 40)));
  });
}

/** Monte Carlo delivery forecast from weekly throughput samples. */
export function forecast(samples, items, { trials = 5000, seed = 3 } = {}) {
  if (!samples.length || samples.every((s) => s <= 0)) throw new Error('vazão precisa de valores positivos');
  const r = rng(seed);
  const weeks = [];
  for (let t = 0; t < trials; t++) {
    let left = items;
    let w = 0;
    while (left > 0 && w < 520) { left -= samples[Math.floor(r() * samples.length)]; w++; }
    weeks.push(w);
  }
  weeks.sort((a, b) => a - b);
  const p = (q) => weeks[Math.min(weeks.length - 1, Math.floor(q * weeks.length))];
  return { p50: p(0.5), p85: p(0.85), p95: p(0.95), weeks };
}

/** Leitner spaced repetition: right answer moves up one box, wrong goes back to box 1. */
export const LEITNER_DAYS = [0, 1, 3, 7, 14, 30];
export function leitner(box, correct) {
  const next = correct ? Math.min(box + 1, LEITNER_DAYS.length - 1) : 1;
  return { box: next, days: LEITNER_DAYS[next] };
}

export function nps(scores) {
  const valid = scores.filter((s) => Number.isInteger(s) && s >= 0 && s <= 10);
  const promoters = valid.filter((s) => s >= 9).length;
  const detractors = valid.filter((s) => s <= 6).length;
  const n = valid.length;
  return { n, promoters, passives: n - promoters - detractors, detractors, score: n ? Math.round(((promoters - detractors) / n) * 100) : 0 };
}

export function buildUtm(base, { source, medium, campaign, term, content }) {
  const errors = [];
  let url;
  try { url = new URL(base); } catch { errors.push('URL inválida.'); }
  if (url && !/^https?:$/.test(url.protocol)) errors.push('Use http ou https.');
  for (const [k, v] of Object.entries({ source, medium, campaign })) if (!v?.trim()) errors.push(`utm_${k} é obrigatório.`);
  if (errors.length) return { errors };
  const norm = (v) => v.trim().toLowerCase().replace(/\s+/g, '-');
  const params = { utm_source: source, utm_medium: medium, utm_campaign: campaign, utm_term: term, utm_content: content };
  for (const [k, v] of Object.entries(params)) if (v?.trim()) url.searchParams.set(k, norm(v));
  return { url: url.toString(), errors };
}

/** Sorted-index lookup vs full scan over synthetic records. */
export function makeRecords(n, seed = 11) {
  const r = rng(seed);
  return Array.from({ length: n }, (_, id) => ({ id, code: Math.floor(r() * n * 10), value: Math.round(r() * 1e5) / 100 }));
}
export function buildIndex(records, key) {
  return records.map((rec, i) => [rec[key], i]).sort((a, b) => a[0] - b[0]);
}
export function scan(records, key, v) {
  const out = [];
  for (const rec of records) if (rec[key] === v) out.push(rec);
  return out;
}
export function lookup(records, index, v) {
  let lo = 0;
  let hi = index.length;
  while (lo < hi) { const mid = (lo + hi) >> 1; if (index[mid][0] < v) lo = mid + 1; else hi = mid; }
  const out = [];
  for (let i = lo; i < index.length && index[i][0] === v; i++) out.push(records[index[i][1]]);
  return out;
}

/** Workflow runner with retries, exponential backoff and an optional human approval gate. */
export async function runWorkflow(steps, { log = () => {}, approve = async () => true, sleep = (ms) => new Promise((r) => setTimeout(r, ms)), baseDelay = 200 } = {}) {
  const ctx = {};
  for (const step of steps) {
    if (step.approval) {
      log({ step: step.name, status: 'aguardando aprovação' });
      if (!(await approve(step))) { log({ step: step.name, status: 'recusado' }); return { ok: false, stoppedAt: step.name, ctx }; }
      log({ step: step.name, status: 'aprovado' });
      continue;
    }
    const tries = step.retries ?? 2;
    for (let attempt = 1; ; attempt++) {
      try {
        Object.assign(ctx, await step.run(ctx, attempt));
        log({ step: step.name, status: 'ok', attempt });
        break;
      } catch (e) {
        log({ step: step.name, status: 'falhou', attempt, error: e.message });
        if (attempt > tries) return { ok: false, stoppedAt: step.name, ctx };
        await sleep(baseDelay * 2 ** (attempt - 1));
      }
    }
  }
  return { ok: true, ctx };
}
