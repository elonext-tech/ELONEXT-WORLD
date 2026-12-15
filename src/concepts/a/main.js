/**
 * Concept A · EloNext Digital Universe.
 * A navigable 3D universe: the AI-LABS core and 20 department districts.
 * The DOM atlas mirrors the scene, so every destination is reachable by
 * keyboard, screen reader and without WebGL.
 */
import '../shared/concept.css';
import './style.css';
import labs from '../../data/labs.json';
import { h } from '../../ui/dom.js';
import { renderDepartment, regions, hasWebGL, prefersReducedMotion } from '../shared/department.js';

const params = new URLSearchParams(location.search);
const reduced = prefersReducedMotion();
const choice = params.get('modo') === 'leve' ? 'leve' : params.get('qualidade') || '';
const webgl = choice !== 'leve' && hasWebGL();
const root = document.documentElement;
const list = regions();
const ids = ['core', ...list.map((r) => r.id)];
let universe = null;

const setMode = (m) => { root.dataset.mode = m; root.classList.toggle('no-webgl', m === 'leve'); };
setMode(webgl ? '3d' : 'leve');

// Quality selector: reloads with the chosen tier so memory is released cleanly.
const quality = document.getElementById('quality');
quality.value = choice;
quality.addEventListener('change', () => {
  const u = new URL(location.href);
  u.searchParams.delete('modo');
  u.searchParams.delete('qualidade');
  if (quality.value === 'leve') u.searchParams.set('modo', 'leve');
  else if (quality.value) u.searchParams.set('qualidade', quality.value);
  location.assign(u);
});

// Core detail: how AI-LABS organises the work, with its own evidence.
const FUNCTIONS = [
  ['Roteador universal de skills', 'Escolhe as skills de cada etapa por busca local.'],
  ['Coordenador de agentes', 'Ordena etapas, detecta conflitos e trabalho duplicado.'],
  ['Memória e conhecimento', 'Registros de tarefa fora do Git, com histórico e passagem de turno.'],
  ['Qualidade e evidência', 'Verificação com tentativas limitadas e aprovação independente.'],
  ['Recursos e segurança', 'Orçamento e autorização por papel antes de cada ação.'],
  ['Gateway multi-IA', 'Exporta agentes para outros provedores sem chamar a rede.'],
];
const LAB = { passed: ['ok', 'aprovada'], 'not run': ['muted', 'não executada'] };

function renderCore(box) {
  const c = labs.counts;
  const nf = (n) => Number(n).toLocaleString('pt-BR');
  box.replaceChildren(
    h('p', { class: 'kicker', text: '00 · Núcleo' }),
    h('h2', { class: 'dep-title', tabindex: '-1', text: 'EloNext AI-LABS' }),
    h('p', { class: 'dep-pitch', text: 'A biblioteca que organiza o trabalho dos 20 departamentos. Um orquestrador mestre classifica cada tarefa em cinco níveis, do agente único ao trabalho entre departamentos, e monta a equipe.' }),
    h('dl', { class: 'core-figures' },
      [[c.own_skills, 'skills próprias'], [c.agents, 'agentes permanentes'], [c.temporary_profiles, 'perfis temporários'], [c.departments, 'departamentos']]
        .map(([v, l]) => h('div', {}, h('dt', { text: nf(v) }), h('dd', { text: l })))),
    h('section', {}, h('h3', { text: 'Seis funções centrais' }),
      h('ol', { class: 'functions' }, FUNCTIONS.map(([t, d]) => h('li', {}, h('strong', { text: t }), h('span', { text: d }))))),
    h('section', {}, h('h3', { text: 'Testing Lab' }),
      h('ul', { class: 'lab' }, Object.entries(labs.testing_lab || {}).map(([k, v]) => {
        const [cls, label] = LAB[v] || ['muted', v];
        return h('li', {}, h('code', { text: k }), h('span', { class: cls, text: label }));
      })),
      h('p', { class: 'note', text: 'Suítes não executadas aparecem como tal. Testes com modelos reais dependem de credenciais e orçamento e ainda não foram rodados.' })),
    h('section', {}, h('h3', { text: 'Como ler o universo' }),
      h('ul', { class: 'caps' },
        h('li', { text: `Cristais: ${nf(c.own_skills)} skills, 20 por departamento. Azuis foram usadas neste site; verdes são demonstradas aqui.` }),
        h('li', { text: `Faróis: ${nf(c.agents)} agentes, planejador, executor e auditor de cada departamento.` }),
        h('li', { text: `Anéis: ${nf(c.temporary_profiles)} perfis temporários, pesquisador e testador.` }),
        h('li', { text: 'Seis satélites em órbita do núcleo: as funções centrais.' }))),
    h('p', { class: 'note' }, 'Fonte: ', h('a', { href: `${labs.source}/commit/${labs.commit}`, text: `AI-LABS ${labs.commit}` }), ` (${labs.date}). Qualidade média das skills na régua 7.0: ${String(labs.quality7?.mean ?? 'n/d').replace('.', ',')} de 100.`),
  );
  return () => {};
}

// Detail panel (non-modal on wide screens so the universe stays visible).
const panel = document.getElementById('panel');
const body = document.getElementById('panel-body');
let teardown = null;
let current = null;

function show(id, { fly = true } = {}) {
  if (!ids.includes(id)) return;
  teardown?.();
  current = id;
  teardown = id === 'core' ? renderCore(body) : renderDepartment(body, id, { webgl, base: '../' });
  if (!panel.open) {
    const side = universe && !matchMedia('(max-width: 760px)').matches;
    if (side) panel.show(); else panel.showModal();
    root.classList.add('panel-open');
    if (side) {
      // Shift the view so the district sits in the gap between the panel and the atlas.
      const left = panel.getBoundingClientRect().right;
      const right = document.getElementById('atlas').getBoundingClientRect().left;
      universe.setInset((left + right) / 2 - innerWidth / 2);
    }
  }
  panel.querySelector('.panel-scroll').scrollTop = 0;
  body.querySelector('.dep-title')?.focus({ preventScroll: true });
  document.querySelectorAll('.atlas-item').forEach((b) => (b.dataset.go === id ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
  if (fly) universe?.flyTo(id);
  if (location.hash !== `#${id}`) history.replaceState(null, '', `#${id}`);
}
function overview() {
  if (panel.open) panel.close();
  universe?.flyTo(null);
}
panel.addEventListener('close', () => {
  root.classList.remove('panel-open');
  universe?.setInset(0);
  teardown?.(); teardown = null; body.replaceChildren();
  const back = document.querySelector(`.atlas-item[data-go="${current}"]`);
  current = null;
  document.querySelectorAll('.atlas-item[aria-current]').forEach((b) => b.removeAttribute('aria-current'));
  history.replaceState(null, '', location.pathname + location.search);
  universe?.flyTo(null);
  back?.focus({ preventScroll: true });
});
document.getElementById('panel-close').addEventListener('click', () => panel.close());

document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-go]');
  if (b) { show(b.dataset.go); closeAtlasOnMobile(); }
  const a = e.target.closest('a[href^="#regiao/"]');
  if (a) { e.preventDefault(); show(a.getAttribute('href').slice(8)); }
});

// Keyboard: arrows step through destinations, Esc returns to the overview.
document.addEventListener('keydown', (e) => {
  if (e.target.closest('input, textarea, select, .demo')) return;
  if (e.key === 'Escape' && panel.open) { e.preventDefault(); overview(); return; }
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    const i = Math.max(0, ids.indexOf(current ?? 'core'));
    const next = ids[(i + (e.key === 'ArrowRight' ? 1 : ids.length - 1)) % ids.length];
    e.preventDefault();
    show(next);
  }
  if (!universe || e.target !== document.getElementById('universe')) return;
  const step = { ArrowUp: [0, -0.08], ArrowDown: [0, 0.08] }[e.key];
  if (step) { e.preventDefault(); universe.orbit(...step); }
  if (e.key === '+' || e.key === '=') universe.zoom(0.85);
  if (e.key === '-') universe.zoom(1.18);
});

// Search: department names, places and skill names, all local.
const find = document.getElementById('find');
const status = document.getElementById('find-status');
const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
find.addEventListener('input', () => {
  const q = norm(find.value.trim());
  let shown = 0;
  document.querySelectorAll('.atlas-item').forEach((b) => {
    const r = list.find((x) => x.id === b.dataset.go);
    const hay = r ? norm(`${r.name} ${r.place} ${r.skills.join(' ')}`) : norm('nucleo ai-labs orquestrador');
    const hit = !q || hay.includes(q);
    b.parentElement.hidden = !hit;
    if (hit) shown++;
  });
  status.textContent = q ? `${shown} ${shown === 1 ? 'destino encontrado' : 'destinos encontrados'}` : '';
});
find.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter') return;
  const first = document.querySelector('#atlas-list li:not([hidden]) .atlas-item');
  if (first) show(first.dataset.go);
});

// Mobile: the atlas collapses into a sheet.
const toggle = document.getElementById('atlas-toggle');
const atlas = document.getElementById('atlas');
toggle.addEventListener('click', () => {
  const open = toggle.getAttribute('aria-expanded') !== 'true';
  toggle.setAttribute('aria-expanded', String(open));
  atlas.classList.toggle('open', open);
});
function closeAtlasOnMobile() {
  if (toggle.getAttribute('aria-expanded') === 'true') { toggle.setAttribute('aria-expanded', 'false'); atlas.classList.remove('open'); }
}

// Hover label that follows the hovered district.
const label = document.getElementById('hover-label');
function trackLabel() {
  const id = universe?.hovered;
  const pos = id && universe.screenOf(id);
  if (pos) {
    label.hidden = false;
    label.style.transform = `translate(${pos.x}px, ${pos.y}px) translate(-50%, -100%)`;
  } else label.hidden = true;
  requestAnimationFrame(trackLabel);
}

async function boot() {
  if (webgl) {
    try {
      const { createUniverse } = await import('./scene.js');
      const mobile = matchMedia('(max-width: 760px), (pointer: coarse)').matches;
      const tier = ['high', 'medium'].includes(choice) ? choice : mobile || (navigator.hardwareConcurrency || 4) <= 4 ? 'medium' : 'high';
      universe = createUniverse({
        canvas: document.getElementById('universe'),
        departments: list,
        tier,
        reducedMotion: reduced,
        onPick: (id) => show(id),
        onHover: (id) => {
          const r = list.find((x) => x.id === id);
          label.textContent = id === 'core' ? 'Núcleo AI-LABS' : r ? `${String(r.order).padStart(2, '0')} · ${r.name}` : '';
        },
      });
      window.__concept = { info: () => universe.info(), focus: () => universe.focus };
      document.getElementById('universe').addEventListener('scene-lost', () => { universe = null; setMode('leve'); });
      document.addEventListener('visibilitychange', () => (document.hidden ? universe?.stop() : universe?.start()));
      universe.start();
      root.classList.add('scene-ready');
      requestAnimationFrame(trackLabel);
    } catch {
      universe = null;
      setMode('leve');
    }
  }
  const start = location.hash.slice(1).replace(/^regiao\//, '');
  if (ids.includes(start)) show(start, { fly: true });
}
boot();
