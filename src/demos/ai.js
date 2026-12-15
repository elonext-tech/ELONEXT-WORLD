import { h, fmt } from '../ui/dom.js';
import { buildIndex, route } from '../lib/router.js';
import { REGIONS } from '../data/regions.js';
import labs from '../data/labs.json';

const EXAMPLES = ['site 3D com Three.js e boa acessibilidade', 'controlar o fluxo de caixa da empresa', 'proteger formulário contra XSS', 'app Android com notificações'];

export async function mount(root) {
  const status = h('p', { class: 'muted', role: 'status', text: 'Carregando o índice das skills…' });
  root.append(status);
  const t0 = performance.now();
  const res = await fetch(new URL('data/skills.json', document.baseURI));
  const { skills, commit } = await res.json();
  const index = buildIndex(skills);
  status.textContent = `${skills.length} skills indexadas em ${fmt(performance.now() - t0)} ms (AI-LABS ${commit}).`;
  const names = Object.fromEntries(labs.departments.map((d) => [d.id, d.name]));
  const input = h('input', { type: 'search', value: EXAMPLES[0], 'aria-label': 'Tarefa', maxlength: 200 });
  const out = h('ol', { class: 'route', 'aria-live': 'polite' });
  const run = () => {
    const t = performance.now();
    const r = route(index, input.value);
    const ms = performance.now() - t;
    out.replaceChildren(...(r.length ? r.map((d) => {
      const region = REGIONS.find((x) => x.id === d.dept);
      return h('li', {},
        h('a', { href: `#regiao/${d.dept}`, text: `${names[d.dept]}` }),
        h('span', { class: 'muted', text: ` · ${region?.place ?? ''} · pontuação ${fmt(d.score, 1)}` }),
        h('ul', {}, d.skills.map((s) => h('li', {}, h('code', { text: s.doc.name }), ` ${s.doc.title}`))));
    }) : [h('li', { text: 'Nenhuma skill encontrada. Tente outras palavras.' })]));
    status.textContent = `Roteado em ${fmt(ms, 2)} ms, no seu navegador.`;
  };
  input.addEventListener('input', run);
  root.append(
    h('div', { class: 'row' }, input),
    h('div', { class: 'chips' }, EXAMPLES.map((e) => h('button', { type: 'button', class: 'chip', text: e, onclick: () => { input.value = e; run(); } }))),
    out,
    h('p', { class: 'note', text: 'Mesmo método de ranqueamento (BM25) usado pelo AI-LABS. Não é um modelo de linguagem e nada sai do seu aparelho.' }),
  );
  run();
}
