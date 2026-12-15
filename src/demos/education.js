import { h, storage } from '../ui/dom.js';
import { leitner } from '../lib/ops.js';

const Q = [
  ['Qual razão de contraste mínima a WCAG AA exige para texto normal?', ['3:1', '4,5:1', '7:1'], 1, 'AA pede 4,5:1 para texto normal e 3:1 para texto grande.'],
  ['O que o modo leve deste site faz?', ['Desliga o 3D e mostra o mesmo conteúdo em 2D', 'Esconde departamentos', 'Remove as demonstrações'], 0, 'Todo o conteúdo continua disponível sem WebGL.'],
  ['Por que o jogo Órbita usa passo fixo de simulação?', ['Para gastar menos bateria', 'Para a física não depender da taxa de quadros', 'Para carregar mais rápido'], 1, 'Com passo fixo, 60 Hz e 120 Hz produzem o mesmo resultado.'],
  ['Qual método de amortização tem parcelas decrescentes?', ['Price', 'SAC', 'Ambos'], 1, 'No SAC a amortização é constante e os juros caem a cada parcela.'],
  ['O que a política de segurança de conteúdo (CSP) limita?', ['De onde o navegador carrega scripts e outros recursos', 'O tamanho das imagens', 'A velocidade da rede'], 0, 'A CSP reduz o impacto de XSS ao restringir origens.'],
  ['Em um sistema de Leitner, o que acontece após um erro?', ['O cartão sobe uma caixa', 'O cartão volta à caixa 1', 'Nada muda'], 1, 'Errou, revisa amanhã de novo.'],
];
const KEY = 'enw.quiz.boxes';

export function mount(root) {
  const stored = storage.get(KEY, {});
  const boxes = stored && typeof stored === 'object' ? stored : {};
  let i = 0;
  const card = h('div', { class: 'quiz' });
  const stats = h('p', { class: 'muted' });
  const next = () => {
    const order = Q.map((_, k) => k).sort((a, b) => (boxes[a] || 1) - (boxes[b] || 1) || a - b);
    i = order[(order.indexOf(i) + 1) % Q.length];
    show();
  };
  const show = () => {
    const [q, opts, right, why] = Q[i];
    const fb = h('p', { 'aria-live': 'polite' });
    const btns = opts.map((o, k) => h('button', { type: 'button', class: 'option', text: o, onclick: () => {
      const ok = k === right;
      const r = leitner(boxes[i] || 1, ok); boxes[i] = r.box; storage.set(KEY, boxes);
      btns.forEach((b, j) => { b.disabled = true; if (j === right) b.classList.add('right'); else if (j === k) b.classList.add('wrong'); });
      fb.replaceChildren(h('strong', { class: ok ? 'ok' : 'bad', text: ok ? 'Correto. ' : 'Ainda não. ' }), why, ` Próxima revisão: caixa ${r.box}, em ${r.days} dia(s).`);
      card.append(h('button', { type: 'button', class: 'btn', text: 'Próxima pergunta', onclick: next }));
      fb.focus?.();
      updateStats();
    } }));
    card.replaceChildren(h('p', { class: 'q', text: q }), h('div', { class: 'options' }, btns), fb);
  };
  const updateStats = () => { const c = [1, 2, 3, 4, 5].map((b) => Q.filter((_, k) => (boxes[k] || 1) === b).length); stats.textContent = `Caixas 1 a 5: ${c.join(' · ')}`; };
  root.append(card, stats, h('button', { type: 'button', class: 'chip', text: 'Zerar progresso', onclick: () => { for (const k in boxes) delete boxes[k]; storage.remove(KEY); updateStats(); } }),
    h('p', { class: 'note', text: 'O progresso fica só neste navegador (localStorage).' }));
  show(); updateStats();
}
