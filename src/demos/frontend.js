import { h, fmt, brl } from '../ui/dom.js';
import { rng } from '../lib/rng.js';

const TOTAL = 100000; const ROW = 36;

export function mount(root) {
  const r = rng(42);
  const cities = ['Recife', 'Curitiba', 'Manaus', 'Salvador', 'Porto Alegre', 'Goiânia', 'Belém', 'Natal'];
  const data = Array.from({ length: TOTAL }, (_, i) => ({ id: i + 1, city: cities[Math.floor(r() * cities.length)], v: Math.round(r() * 1e6) / 100 }));
  const viewport = h('div', { class: 'vlist', tabindex: 0, role: 'list', 'aria-label': `Lista sintética com ${fmt(TOTAL)} pedidos` });
  const spacer = h('div', { style: `height:${TOTAL * ROW}px;position:relative` });
  viewport.append(spacer);
  const stat = h('p', { class: 'muted', 'aria-live': 'off' });
  let raf = 0;
  const render = () => {
    raf = 0;
    const start = Math.max(0, Math.floor(viewport.scrollTop / ROW) - 5);
    const end = Math.min(TOTAL, start + Math.ceil(viewport.clientHeight / ROW) + 10);
    const rows = [];
    for (let i = start; i < end; i++) {
      const d = data[i];
      rows.push(h('div', { class: 'vrow', role: 'listitem', style: `transform:translateY(${i * ROW}px)` },
        h('span', { text: `#${fmt(d.id)}` }), h('span', { text: d.city }), h('span', { text: brl(d.v) })));
    }
    spacer.replaceChildren(...rows);
    stat.textContent = `${fmt(TOTAL)} linhas · ${rows.length} no DOM · exibindo ${fmt(start + 1)} a ${fmt(end)}`;
  };
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(render); };
  viewport.addEventListener('scroll', onScroll, { passive: true });
  const jump = h('input', { type: 'number', min: 1, max: TOTAL, value: 50000, 'aria-label': 'Ir para a linha' });
  root.append(h('div', { class: 'row' }, jump, h('button', { type: 'button', class: 'btn', text: 'Ir para a linha', onclick: () => { viewport.scrollTop = (Math.min(TOTAL, Math.max(1, +jump.value)) - 1) * ROW; } })), viewport, stat,
    h('p', { class: 'synthetic', text: 'Pedidos sintéticos, gerados no navegador com semente fixa.' }));
  render();
  return () => cancelAnimationFrame(raf);
}
