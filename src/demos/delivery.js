import { h } from '../ui/dom.js';
import { forecast } from '../lib/ops.js';

const COLS = [['todo', 'A fazer', 99], ['doing', 'Fazendo', 2], ['done', 'Feito', 99]];
const START = [['Definir escopo da região', 'done'], ['Modelar cena 3D', 'doing'], ['Testes de acessibilidade', 'todo'], ['Revisar textos', 'todo'], ['Publicar versão', 'todo']];

export function mount(root) {
  let items = START.map(([t, c], i) => ({ id: i, t, c }));
  const board = h('div', { class: 'board' });
  const msg = h('p', { class: 'muted', 'aria-live': 'polite' });
  const move = (it, to) => {
    const lim = COLS.find((c) => c[0] === to)[2];
    if (items.filter((x) => x.c === to).length >= lim) { msg.textContent = `Limite de WIP (${lim}) em "Fazendo". Termine algo antes de puxar mais.`; return; }
    it.c = to; msg.textContent = `"${it.t}" movida para ${COLS.find((c) => c[0] === to)[1]}.`; render();
  };
  const render = () => board.replaceChildren(...COLS.map(([id, name, lim]) => {
    const col = h('section', { class: 'col', 'aria-label': name }, h('h4', { text: `${name}${lim < 99 ? ` · WIP ${lim}` : ''}` }));
    col.addEventListener('dragover', (e) => e.preventDefault());
    col.addEventListener('drop', (e) => { e.preventDefault(); const it = items.find((x) => x.id === +e.dataTransfer.getData('text/plain')); if (it) move(it, id); });
    for (const it of items.filter((x) => x.c === id)) {
      const i = COLS.findIndex((c) => c[0] === id);
      col.append(h('div', { class: 'card', draggable: 'true', ondragstart: (e) => e.dataTransfer.setData('text/plain', it.id) },
        h('span', { text: it.t }),
        h('span', { class: 'moves' },
          i > 0 ? h('button', { type: 'button', class: 'icon', 'aria-label': `Mover "${it.t}" para ${COLS[i - 1][1]}`, text: '←', onclick: () => move(it, COLS[i - 1][0]) }) : null,
          i < 2 ? h('button', { type: 'button', class: 'icon', 'aria-label': `Mover "${it.t}" para ${COLS[i + 1][1]}`, text: '→', onclick: () => move(it, COLS[i + 1][0]) }) : null)));
    }
    return col;
  }));
  const thr = h('input', { value: '3, 5, 2, 6, 4, 4', 'aria-label': 'Itens entregues por semana' });
  const n = h('input', { type: 'number', value: 40, min: 1, max: 500, 'aria-label': 'Itens restantes' });
  const fOut = h('p', { 'aria-live': 'polite' });
  const run = () => {
    try {
      const s = thr.value.split(/[,;\s]+/).map(Number).filter((x) => Number.isFinite(x) && x >= 0);
      const f = forecast(s, Math.max(1, +n.value));
      fOut.replaceChildren('Com 5.000 simulações: ', h('strong', { text: `50% de chance em ${f.p50} semanas, 85% em ${f.p85}, 95% em ${f.p95}.` }));
    } catch (e) { fOut.textContent = e.message; }
  };
  thr.oninput = n.oninput = run;
  root.append(board, msg, h('h4', { text: 'Previsão Monte Carlo' }), h('div', { class: 'row' }, h('label', {}, 'Vazão semanal ', thr), h('label', {}, 'Itens ', n)), fOut,
    h('p', { class: 'synthetic', text: 'Tarefas e vazão de exemplo. Arraste os cartões ou use os botões de seta.' }));
  render(); run();
}
