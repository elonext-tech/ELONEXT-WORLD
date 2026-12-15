import { h, fmt } from '../ui/dom.js';
import { makeRecords, buildIndex, scan, lookup } from '../lib/ops.js';

export function mount(root) {
  const out = h('div', { 'aria-live': 'polite' });
  const btn = h('button', { type: 'button', class: 'btn', text: 'Medir 2.000 buscas' });
  btn.onclick = () => {
    btn.disabled = true;
    out.replaceChildren(h('p', { class: 'muted', text: 'Gerando 200 mil registros…' }));
    setTimeout(() => {
      const recs = makeRecords(200000);
      let t = performance.now();
      const idx = buildIndex(recs, 'code');
      const tBuild = performance.now() - t;
      const keys = Array.from({ length: 2000 }, (_, i) => recs[(i * 97) % recs.length].code);
      t = performance.now(); let a = 0; for (const k of keys.slice(0, 200)) a += scan(recs, 'code', k).length; const tScan = ((performance.now() - t) / 200) * 2000;
      t = performance.now(); let b = 0; for (const k of keys) b += lookup(recs, idx, k).length; const tIdx = performance.now() - t;
      const same = keys.slice(0, 200).every((k) => scan(recs, 'code', k).length === lookup(recs, idx, k).length);
      out.replaceChildren(h('table', { class: 'table' },
        h('thead', {}, h('tr', {}, h('th', { text: 'Estratégia' }), h('th', { text: 'Tempo (2.000 buscas)' }), h('th', { text: 'Complexidade' }))),
        h('tbody', {},
          h('tr', {}, h('td', { text: 'Varredura completa' }), h('td', { text: `${fmt(tScan)} ms (estimado de 200)` }), h('td', { text: 'O(n)' })),
          h('tr', {}, h('td', { text: 'Índice ordenado' }), h('td', { text: `${fmt(tIdx, 1)} ms` }), h('td', { text: 'O(log n)' })),
          h('tr', {}, h('td', { text: 'Criar o índice' }), h('td', { text: `${fmt(tBuild)} ms (uma vez)` }), h('td', { text: 'O(n log n)' })))),
      h('p', { class: same ? 'ok' : 'bad', text: same ? `Resultados idênticos nas duas estratégias. Ganho medido: ${fmt(tScan / Math.max(tIdx, 0.01))}×.` : 'Divergência entre estratégias.' }));
      btn.disabled = false;
    }, 30);
  };
  root.append(btn, out, h('p', { class: 'synthetic', text: 'Registros sintéticos. Os tempos dependem do seu aparelho.' }));
}
