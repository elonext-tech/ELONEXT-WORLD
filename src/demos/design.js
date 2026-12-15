import { h, fmt } from '../ui/dom.js';
import { contrast, wcag } from '../lib/contrast.js';

export function mount(root) {
  const fg = h('input', { type: 'color', value: '#f4f8ff' });
  const bg = h('input', { type: 'color', value: '#2f6bff' });
  const sample = h('div', { class: 'swatch' }, h('strong', { text: 'Texto grande 24 px' }), h('span', { text: 'Texto normal 16 px para leitura contínua.' }));
  const res = h('div', { 'aria-live': 'polite' });
  const run = () => {
    const r = contrast(fg.value, bg.value);
    const w = wcag(r);
    sample.style.color = fg.value; sample.style.background = bg.value;
    const badge = (ok, t) => h('li', { class: ok ? 'ok' : 'bad', text: `${ok ? 'Passa' : 'Falha'} · ${t}` });
    res.replaceChildren(h('p', { class: 'big', text: `${fmt(r, 2)} : 1` }), h('ul', { class: 'checks' },
      badge(w.normalAA, 'AA texto normal (4,5)'), badge(w.normalAAA, 'AAA texto normal (7)'), badge(w.largeAA, 'AA texto grande (3)'), badge(w.nonText, 'Componentes e gráficos (3)')));
  };
  fg.oninput = bg.oninput = run;
  const swap = h('button', { type: 'button', class: 'chip', text: 'Inverter cores', onclick: () => { [fg.value, bg.value] = [bg.value, fg.value]; run(); } });
  root.append(h('div', { class: 'row' }, h('label', {}, 'Texto ', fg), h('label', {}, 'Fundo ', bg), swap), sample, res,
    h('p', { class: 'note', text: 'Fórmula de luminância relativa da WCAG 2.2. As cores deste site foram verificadas com a mesma função.' }));
  run();
}
