/**
 * Department detail used by the home page dialog and the full-screen universe:
 * description, live demo, capabilities, team, skills and public links.
 */
import { REGIONS } from '../data/regions.js';
import labs from '../data/labs.json';
import { h } from './dom.js';

const demos = import.meta.glob('../demos/*.js');
const ROLE = { planner: 'Planejamento', executor: 'Execução', auditor: 'Revisão independente' };

export const STATUS = {
  catalog: { label: 'Disponível no catálogo', cls: 'st-catalog', text: 'Skills e agentes documentados no EloNext AI-LABS.' },
  simulation: { label: 'Simulação com dados sintéticos', cls: 'st-sim', text: 'A demonstração usa dados gerados no navegador, não um serviço em produção.' },
  validated: { label: 'Validado em teste automatizado', cls: 'st-real', text: 'O resultado desta demonstração é conferido por testes automatizados em Chromium, Firefox e WebKit.' },
};

/** Demos whose results tests/e2e/run.mjs asserts ("demos produce correct results"). */
export const TESTED = ['ai', 'software', 'frontend', 'backend', 'database', 'design', 'security', 'cloud', 'games', 'automation', 'quality', 'delivery', 'education', 'marketing', 'business', 'data', 'finance', 'mobile', 'communication'];
/** Demos that run on synthetic data (they show the "Dados sintéticos" tag). */
export const SYNTHETIC = ['business', 'cloud', 'data', 'database', 'delivery', 'finance', 'frontend'];

export const statusesOf = (id) => ['catalog', SYNTHETIC.includes(id) && 'simulation', TESTED.includes(id) && 'validated'].filter(Boolean);

export function region(id) {
  const r = REGIONS.find((x) => x.id === id);
  const d = labs.departments.find((x) => x.id === id);
  return r && d ? { ...r, ...d } : null;
}

export const regions = () => REGIONS.map((r) => region(r.id));

/**
 * Renders the department into `root` and mounts its demo.
 * `base` is the path from the current page to the site root.
 * Returns a cleanup function.
 */
export function renderDepartment(root, id, { webgl = true, base = './', titleId = `dep-${id}-title` } = {}) {
  const r = region(id);
  let cleanup = null;
  let alive = true;
  const demoBox = h('div', { class: 'demo', 'aria-busy': 'true' }, h('p', { class: 'muted', text: 'Carregando a demonstração…' }));
  root.replaceChildren(
    h('p', { class: 'kicker', text: `${String(r.order).padStart(2, '0')} · ${r.place}` }),
    h('h2', { class: 'dep-title', id: titleId, tabindex: '-1', text: r.name }),
    h('p', { class: 'dep-pitch', text: r.pitch }),
    h('ul', { class: 'statuses' }, statusesOf(id).map((k) => h('li', {}, h('span', { class: `status ${STATUS[k].cls}`, text: STATUS[k].label }), h('span', { class: 'status-text', text: STATUS[k].text })))),
    h('section', { class: 'dep-demo', 'aria-labelledby': `demo-${id}` },
      h('h3', { id: `demo-${id}`, text: r.demo.title }), h('p', { class: 'muted', text: r.demo.text }), demoBox),
    h('div', { class: 'dep-cols' },
      h('section', {}, h('h3', { text: 'O que fazemos' }), h('ul', { class: 'caps' }, r.capabilities.map((c) => h('li', { text: c })))),
      h('section', {}, h('h3', { text: 'Como a equipe trabalha' }),
        h('ul', { class: 'team' }, Object.entries(r.agents).map(([role, name]) => h('li', {}, h('span', { text: ROLE[role] ?? role }), h('code', { text: name })))))),
    h('details', { class: 'dep-skills' },
      h('summary', { text: `${r.skills.length} skills do departamento` }),
      h('ul', { class: 'skillgrid' }, r.skills.map((s) => h('li', {}, h('code', { text: s }))))),
    h('p', { class: 'dep-links' },
      h('a', { href: `${base}departamentos/${id}/`, text: 'Página do departamento' }),
      h('a', { href: `${labs.source}/blob/main/docs/departments.md`, text: 'Departamentos no AI-LABS' })),
    r.regulated ? h('p', { class: 'note', text: 'Área regulada: decisões finais exigem um profissional habilitado.' }) : null,
  );
  demos[`../demos/${id}.js`]()
    .then((mod) => { if (!alive) return null; demoBox.replaceChildren(); return mod.mount(demoBox, { webgl, lite: !webgl }); })
    .then((c) => { if (!alive) { if (typeof c === 'function') c(); return; } cleanup = typeof c === 'function' ? c : null; })
    .catch(() => { if (alive) demoBox.replaceChildren(h('p', { class: 'bad', text: 'Não foi possível carregar a demonstração. Recarregue a página e tente de novo.' })); })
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
