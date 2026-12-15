import { h, fmt, css, chart } from '../ui/dom.js';
import { autoscale, syntheticLoad } from '../lib/ops.js';

export function mount(root) {
  const load = syntheticLoad();
  const up = h('input', { type: 'range', min: 0.5, max: 0.95, step: 0.05, value: 0.75 });
  const cd = h('input', { type: 'range', min: 0, max: 8, step: 1, value: 3 });
  const canvas = h('canvas', { class: 'chart', role: 'img', 'aria-label': 'Carga e capacidade ao longo de 24 horas' });
  const out = h('p', { 'aria-live': 'polite' });
  const run = () => {
    const sim = autoscale(load, { up: +up.value, cooldown: +cd.value });
    const dropped = sim.reduce((s, x) => s + x.dropped, 0);
    const hours = sim.reduce((s, x) => s + x.instances, 0) / 4;
    chart(canvas, [{ data: load, color: css('--accent') }, { data: sim.map((s) => s.instances * 100), color: css('--muted'), dash: [4, 4] }], { labels: load.map((_, i) => (i % 16 === 0 ? `${i / 4}h` : '')) });
    out.textContent = `Pico de ${Math.max(...sim.map((s) => s.instances))} instâncias · ${fmt(hours, 1)} instância-horas · ${fmt(dropped)} requisições perdidas (${fmt((dropped / load.reduce((a, b) => a + b, 0)) * 100, 2)}%).`;
  };
  up.oninput = cd.oninput = run;
  root.append(h('div', { class: 'controls' }, h('label', { class: 'range' }, h('span', { text: 'Escalar acima de (utilização)' }), up), h('label', { class: 'range' }, h('span', { text: 'Espera entre ajustes (passos de 15 min)' }), cd)),
    canvas, h('p', { class: 'legend' }, h('span', { class: 'key a' }), 'carga (req/s) ', h('span', { class: 'key b' }), 'capacidade (100 req/s por instância)'), out,
    h('p', { class: 'synthetic', text: 'Carga sintética com um pico às 14h. Simulação, sem nuvem real.' }));
  run();
}
