import { h, fmt } from '../ui/dom.js';
import { contrast } from '../lib/contrast.js';
import { npv, irr, price } from '../lib/finance.js';
import { topoSort } from '../lib/graph.js';
import { escapeHtml, isSafeUrl, TokenBucket } from '../lib/security.js';
import { linearRegression, parseCSV } from '../lib/stats.js';
import { leitner, nps, buildUtm, makeRecords, buildIndex, scan, lookup } from '../lib/ops.js';

export const CASES = [
  ['Contraste preto e branco = 21:1', () => Math.round(contrast('#000', '#fff')) === 21],
  ['Ordenação topológica detecta ciclo', () => !topoSort(['a', 'b'], [['a', 'b'], ['b', 'a']]).ok],
  ['Escape de HTML', () => escapeHtml('<b>') === '&lt;b&gt;'],
  ['URL javascript: rejeitada', () => !isSafeUrl('javascript:alert(1)')],
  ['Token bucket bloqueia o excesso', () => { const b = new TokenBucket(1, 1, 0); b.take(0); return !b.take(1).allowed; }],
  ['Regressão linear exata', () => linearRegression([1, 2, 3], [2, 4, 6]).slope === 2],
  ['CSV com aspas', () => parseCSV('a,b\n"x, y",2').rows[0][0] === 'x, y'],
  ['VPL na TIR é zero', () => Math.abs(npv(irr([-100, 60, 60]), [-100, 60, 60])) < 1e-6],
  ['Price zera o saldo', () => price(1000, 0.02, 10).at(-1).balance === 0],
  ['Leitner volta à caixa 1 no erro', () => leitner(5, false).box === 1],
  ['NPS de 2 promotores e 1 detrator', () => nps([10, 9, 3]).score === 33],
  ['UTM exige campanha', () => buildUtm('https://a.test', { source: 'x', medium: 'y', campaign: '' }).errors.length === 1],
  ['Índice igual à varredura', () => { const r = makeRecords(2000); const i = buildIndex(r, 'code'); return lookup(r, i, r[5].code).length === scan(r, 'code', r[5].code).length; }],
];

export function mount(root) {
  const list = h('ol', { class: 'log', 'aria-live': 'polite' });
  const sum = h('p', { class: 'big' });
  const run = () => {
    list.replaceChildren(); let pass = 0; const t0 = performance.now();
    for (const [name, fn] of CASES) {
      let ok = false; let err = '';
      try { ok = fn() === true; } catch (e) { err = e.message; }
      if (ok) pass++;
      list.append(h('li', { class: ok ? 'ok' : 'bad', text: `${ok ? '✓' : '✗'} ${name}${err ? ` · ${err}` : ''}` }));
    }
    sum.textContent = `${pass}/${CASES.length} aprovados em ${fmt(performance.now() - t0, 1)} ms`;
  };
  const fpsOut = h('p', { class: 'muted', 'aria-live': 'off' });
  let raf = 0; const times = [];
  const sample = (t) => {
    times.push(t); if (times.length > 120) times.shift();
    if (times.length > 10 && times.length % 15 === 0) {
      const dt = times.slice(1).map((v, i) => v - times[i]).sort((a, b) => a - b);
      const mem = performance.memory ? ` · heap JS ${fmt(performance.memory.usedJSHeapSize / 1048576, 1)} MB` : ' · memória: API indisponível neste navegador';
      fpsOut.textContent = `${fmt(1000 / (dt.reduce((a, b) => a + b, 0) / dt.length))} FPS médio · p95 ${fmt(dt[Math.floor(dt.length * 0.95)], 1)} ms por quadro${mem}`;
    }
    raf = requestAnimationFrame(sample);
  };
  raf = requestAnimationFrame(sample);
  root.append(h('button', { type: 'button', class: 'btn', text: 'Rodar testes de novo', onclick: run }), sum, list, h('h4', { text: 'Monitor de quadros' }), fpsOut,
    h('p', { class: 'note', text: 'Subconjunto dos testes unitários do repositório, rodando no seu navegador. A suíte completa roda no CI a cada mudança.' }));
  run();
  return () => cancelAnimationFrame(raf);
}
