/**
 * Department detail shared by both concepts: description, capabilities,
 * team, skills, related projects, evidence and the live demo.
 */
import { REGIONS } from '../../data/regions.js';
import labs from '../../data/labs.json';
import { h } from '../../ui/dom.js';

const demos = import.meta.glob('../../demos/*.js');
const ROLE = { planner: 'Planejador', executor: 'Executor', auditor: 'Auditor' };
const PROFILE = { researcher: 'Pesquisador', tester: 'Testador' };

/** Projects that show each department's work, linked to public evidence. */
const PROJECTS = {
  ai: ['Roteador BM25 do AI-LABS', 'Orquestrador mestre (plan_task)'],
  quality: ['Testing Lab do AI-LABS', 'Suíte ponta a ponta deste site'],
  frontend: ['EloNext World', 'Portal do AI-LABS'],
  graphics: ['Universo 3D do EloNext World'],
  security: ['Auditoria de segurança do EloNext World'],
  delivery: ['Pipeline de CI e publicação no GitHub Pages'],
};

export const STATUS = {
  catalog: { label: 'Disponível no catálogo', cls: 'st-catalog', text: 'Skills e agentes documentados no AI-LABS.' },
  simulation: { label: 'Simulação com dados sintéticos', cls: 'st-sim', text: 'A demonstração usa dados gerados no navegador, não um serviço em produção.' },
  validated: { label: 'Validado em teste automatizado', cls: 'st-real', text: 'O resultado desta demonstração é conferido pela suíte ponta a ponta deste site em Chromium, Firefox e WebKit.' },
};

/** Demos whose results tests/e2e/run.mjs asserts ("demos produce correct results"). */
export const TESTED = ['ai', 'software', 'frontend', 'backend', 'database', 'design', 'security', 'cloud', 'games', 'automation', 'quality', 'delivery', 'education', 'marketing', 'business', 'data', 'finance', 'mobile', 'communication'];
/** Demos that run on synthetic data (they show the "Dados sintéticos" tag). */
export const SYNTHETIC = ['business', 'cloud', 'data', 'database', 'delivery', 'finance', 'frontend'];

/** The statuses that apply to one department, with evidence. */
export const statusesOf = (id) => ['catalog', SYNTHETIC.includes(id) && 'simulation', TESTED.includes(id) && 'validated'].filter(Boolean);

export function region(id) {
  const r = REGIONS.find((x) => x.id === id);
  const d = labs.departments.find((x) => x.id === id);
  return r && d ? { ...r, ...d } : null;
}

export const regions = () => REGIONS.map((r) => region(r.id));

export function statusBadge(key) {
  const s = STATUS[key];
  return h('span', { class: `status ${s.cls}`, text: s.label });
}

/** Renders the department into `root` and mounts its demo. Returns a cleanup function. */
export function renderDepartment(root, id, { webgl = true, base = '../' } = {}) {
  const r = region(id);
  let cleanup = null;
  let alive = true;
  const demoBox = h('div', { class: 'demo', 'aria-busy': 'true' }, h('p', { class: 'muted', text: 'Carregando a demonstração…' }));
  const projects = PROJECTS[id] || [];
  root.replaceChildren(
    h('p', { class: 'kicker', text: `${String(r.order).padStart(2, '0')} · ${r.place}` }),
    h('h2', { class: 'dep-title', id: `dep-${id}-title`, tabindex: '-1', text: r.name }),
    h('p', { class: 'dep-pitch', text: r.pitch }),
    h('ul', { class: 'statuses' }, statusesOf(id).map((k) => h('li', {}, statusBadge(k), h('span', { class: 'status-text', text: STATUS[k].text })))),
    h('section', { class: 'dep-demo', 'aria-labelledby': `demo-${id}` },
      h('h3', { id: `demo-${id}`, text: r.demo.title }), h('p', { class: 'muted', text: r.demo.text }), demoBox),
    h('div', { class: 'dep-cols' },
      h('section', {}, h('h3', { text: 'Capacidades' }), h('ul', { class: 'caps' }, r.capabilities.map((c) => h('li', { text: c })))),
      h('section', {}, h('h3', { text: 'Equipe do departamento' }),
        h('ul', { class: 'team' },
          Object.entries(r.agents).map(([role, name]) => h('li', {}, h('span', { text: ROLE[role] }), h('code', { text: name }))),
          (r.profiles || []).map((p) => h('li', { class: 'temp' }, h('span', { text: `${PROFILE[p] ?? p} (perfil temporário)` }), h('code', { text: `${id}.${p}` }))))),
    ),
    h('section', {}, h('h3', { text: `Skills (${r.skills.length})` }),
      h('p', { class: 'legend' }, h('i', { class: 'k used' }), 'usada neste site', h('i', { class: 'k shown' }), 'demonstrada aqui'),
      h('ul', { class: 'skillgrid' }, r.skills.map((s) => h('li', { class: r.used.includes(s) ? 'used' : r.shown.includes(s) ? 'shown' : '' }, h('code', { text: s }))))),
    h('section', {}, h('h3', { text: 'Projetos e evidências' }),
      h('ul', { class: 'evidence' },
        projects.map((p) => h('li', { text: p })),
        h('li', {}, h('a', { href: `${labs.source}/blob/main/docs/departments.md`, text: 'Matriz de departamentos no AI-LABS' })),
        h('li', {}, h('a', { href: `${base}departamentos/${id}/`, text: 'Página estática do departamento' })),
        h('li', {}, h('a', { href: 'https://github.com/elonext-tech/ELONEXT-WORLD/blob/main/docs/testes.md', text: 'Resultado dos testes deste site' })))),
    r.regulated ? h('p', { class: 'note', text: 'Área regulada: decisões finais exigem um profissional responsável.' }) : null,
  );
  demos[`../../demos/${id}.js`]()
    .then((mod) => { if (!alive) return null; demoBox.replaceChildren(); return mod.mount(demoBox, { webgl, lite: !webgl }); })
    .then((c) => { if (!alive) { if (typeof c === 'function') c(); return; } cleanup = typeof c === 'function' ? c : null; })
    .catch(() => demoBox.replaceChildren(h('p', { class: 'bad', text: 'Não foi possível carregar a demonstração. Recarregue a página.' })))
    .finally(() => demoBox.removeAttribute('aria-busy'));
  return () => { alive = false; cleanup?.(); cleanup = null; };
}

export function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return !!gl;
  } catch { return false; }
}

export const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
