import { h, css, chart } from '../ui/dom.js';
import { nps } from '../lib/ops.js';
import { rng } from '../lib/rng.js';

export function mount(root) {
  const r = rng(5);
  let scores = Array.from({ length: 120 }, () => Math.min(10, Math.max(0, Math.round(7.6 + (r() - 0.5) * 7))));
  const canvas = h('canvas', { class: 'chart', role: 'img', 'aria-label': 'Distribuição das notas de 0 a 10' });
  const out = h('div', { 'aria-live': 'polite' });
  const run = () => {
    const n = nps(scores);
    const dist = Array.from({ length: 11 }, (_, k) => scores.filter((s) => s === k).length);
    chart(canvas, [{ data: dist, color: css('--accent') }], { bars: true, labels: dist.map((_, k) => String(k)) });
    out.replaceChildren(h('p', { class: 'big', text: `NPS ${n.score}` }), h('p', { text: `${n.n} respostas · ${n.promoters} promotores (9-10) · ${n.passives} neutros (7-8) · ${n.detractors} detratores (0-6)` }));
  };
  const shift = (d) => { scores = scores.map((s) => Math.min(10, Math.max(0, s + (r() < 0.5 ? d : 0)))); run(); };
  root.append(h('div', { class: 'chips' }, h('button', { type: 'button', class: 'chip', text: 'Melhorar atendimento (+1 em metade)', onclick: () => shift(1) }), h('button', { type: 'button', class: 'chip', text: 'Atraso na entrega (-1 em metade)', onclick: () => shift(-1) })),
    out, canvas, h('p', { class: 'synthetic', text: 'Respostas sintéticas. Não representam clientes reais da EloNext.' }));
  run();
}
