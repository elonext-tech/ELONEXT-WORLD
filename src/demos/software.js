import { h } from '../ui/dom.js';
import { topoSort, parseEdges } from '../lib/graph.js';

const SAMPLE = `# módulo -> módulo do qual depende
app -> ui
app -> api
ui -> design-system
api -> auth
api -> db
auth -> db`;

export function mount(root) {
  const ta = h('textarea', { rows: 8, spellcheck: false, 'aria-label': 'Dependências, uma por linha no formato a -> b' });
  ta.value = SAMPLE;
  const out = h('div', { 'aria-live': 'polite' });
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'graph');
  svg.setAttribute('role', 'img');
  const run = () => {
    try {
      const { nodes, edges } = parseEdges(ta.value);
      const r = topoSort(nodes, edges);
      const build = [...r.order].reverse();
      out.replaceChildren(r.ok
        ? h('p', { class: 'ok' }, 'Sem ciclos. Ordem de build: ', h('strong', { text: build.join(' → ') }))
        : h('p', { class: 'bad' }, 'Ciclo detectado envolvendo: ', h('strong', { text: r.cycle.join(', ') })));
      draw(svg, nodes, edges, new Set(r.cycle));
      svg.setAttribute('aria-label', `Grafo com ${nodes.length} módulos e ${edges.length} dependências`);
    } catch (e) {
      out.replaceChildren(h('p', { class: 'bad', text: e.message }));
    }
  };
  ta.addEventListener('input', run);
  root.append(ta, h('div', { class: 'chips' },
    h('button', { type: 'button', class: 'chip', text: 'Criar um ciclo', onclick: () => { ta.value += '\ndb -> app'; run(); } }),
    h('button', { type: 'button', class: 'chip', text: 'Restaurar', onclick: () => { ta.value = SAMPLE; run(); } })), out, svg);
  run();
}

function draw(svg, nodes, edges, bad) {
  const W = 520; const H = 220;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const pos = new Map(nodes.map((n, i) => {
    const a = (i / nodes.length) * Math.PI * 2 - Math.PI / 2;
    return [n, [W / 2 + Math.cos(a) * 200, H / 2 + Math.sin(a) * 85]];
  }));
  const ns = 'http://www.w3.org/2000/svg';
  const el = (t, a) => { const e = document.createElementNS(ns, t); for (const k in a) e.setAttribute(k, a[k]); return e; };
  svg.replaceChildren();
  for (const [a, b] of edges) {
    const [x1, y1] = pos.get(a); const [x2, y2] = pos.get(b);
    svg.append(el('line', { x1, y1, x2, y2, class: bad.has(a) && bad.has(b) ? 'edge bad' : 'edge' }));
    svg.append(el('circle', { cx: x1 + (x2 - x1) * 0.82, cy: y1 + (y2 - y1) * 0.82, r: 3, class: 'arrow' }));
  }
  for (const [n, [x, y]] of pos) {
    const g = el('g', { class: bad.has(n) ? 'node bad' : 'node' });
    g.append(el('rect', { x: x - 48, y: y - 13, width: 96, height: 26, rx: 13 }));
    const t = el('text', { x, y: y + 4, 'text-anchor': 'middle' }); t.textContent = n; g.append(t);
    svg.append(g);
  }
}
