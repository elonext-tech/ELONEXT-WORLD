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
    h('h2', { class: 'dep-title', id: 'dep-core-title', tabindex: '-1', text: 'EloNext AI-LABS' }),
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

const narrow = matchMedia('(max-width: 760px)');
const canvas = document.getElementById('universe');
let opener = null;

function placeView() {
  if (!universe || !panel.open || panel.matches(':modal')) { universe?.setInset(0); return; }
  // Shift the view so the district sits in the gap between the panel and the atlas.
  const left = panel.getBoundingClientRect().right;
  const right = document.getElementById('atlas').getBoundingClientRect().left;
  universe.setInset((left + right) / 2 - innerWidth / 2);
}

function show(id, { fly = true } = {}) {
  if (!ids.includes(id)) return;
  teardown?.();
  current = id;
  teardown = id === 'core' ? renderCore(body) : renderDepartment(body, id, { webgl, base: '../' });
  panel.setAttribute('aria-labelledby', `dep-${id}-title`);
  if (!panel.open) {
    opener = document.activeElement;
    const side = universe && !narrow.matches;
    if (side) panel.show();
    else { panel.showModal(); universe?.stop(); }
    root.classList.add('panel-open');
  }
  placeView();
  panel.querySelector('.panel-scroll').scrollTop = 0;
  const focusTitle = () => { if (!panel.contains(document.activeElement)) body.querySelector('.dep-title')?.focus({ preventScroll: true }); };
  focusTitle();
  requestAnimationFrame(focusTitle); // the dialog's own focusing steps can run after this call
  document.querySelectorAll('.atlas-item').forEach((b) => (b.dataset.go === id ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
  if (fly) universe?.flyTo(id);
  const hash = `#regiao/${id}`;
  if (location.hash !== hash) history.pushState(null, '', hash);
}
function overview() {
  if (panel.open) panel.close();
  else universe?.flyTo(null);
}
panel.addEventListener('close', () => {
  // The close event is queued: if a destination was opened again meanwhile, keep it.
  if (panel.open) return;
  root.classList.remove('panel-open');
  teardown?.(); teardown = null; body.replaceChildren();
  const back = opener?.isConnected && opener !== document.body ? opener : document.querySelector(`.atlas-item[data-go="${current}"]`);
  current = null;
  document.querySelectorAll('.atlas-item[aria-current]').forEach((b) => b.removeAttribute('aria-current'));
  if (location.hash) history.pushState(null, '', location.pathname + location.search);
  if (universe) { universe.setInset(0); if (!document.hidden) universe.start(); universe.flyTo(null); }
  back?.focus({ preventScroll: true });
});
document.getElementById('panel-close').addEventListener('click', () => panel.close());
// A panel opened in one layout is reopened in the right mode when the layout changes.
narrow.addEventListener('change', () => { if (panel.open && current) { const id = current; panel.close(); show(id, { fly: false }); } });
addEventListener('resize', placeView);
// Back and forward follow the hash.
const fromHash = () => location.hash.slice(1).replace(/^regiao\//, '');
addEventListener('popstate', () => {
  const id = fromHash();
  if (ids.includes(id)) { if (id !== current) show(id); } else if (panel.open) panel.close();
});

document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-go]');
  if (b) { show(b.dataset.go); closeAtlasOnMobile(); }
  const a = e.target.closest('a[href^="#regiao/"]');
  if (a) { e.preventDefault(); show(a.getAttribute('href').slice(8)); }
});

// Keyboard. Esc: overview. In the atlas, ↑/↓ move between destinations.
// On the canvas: ←/→ change district, ↑/↓ tilt, +/- zoom.
document.addEventListener('keydown', (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key === 'Escape' && panel.open && !e.defaultPrevented && !e.target.closest('input, textarea, select')) { e.preventDefault(); overview(); return; }
  const item = e.target.closest('.atlas-item');
  if (item && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
    const items = [...document.querySelectorAll('#atlas-list li:not([hidden]) .atlas-item')];
    const i = items.indexOf(item);
    items[(i + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length]?.focus();
    e.preventDefault();
    return;
  }
  if (!universe || e.target !== canvas) return;
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    const i = Math.max(0, ids.indexOf(current ?? 'core'));
    e.preventDefault();
    show(ids[(i + (e.key === 'ArrowRight' ? 1 : ids.length - 1)) % ids.length]);
    canvas.focus({ preventScroll: true });
    return;
  }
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
  // Without this, Firefox and WebKit deliver the Enter keypress to the panel's
  // close button once focus moves into the dialog, closing it at once.
  e.preventDefault();
  const first = document.querySelector('#atlas-list li:not([hidden]) .atlas-item');
  if (first) show(first.dataset.go);
});

// Mobile: the atlas collapses into a sheet.
const toggle = document.getElementById('atlas-toggle');
const atlas = document.getElementById('atlas');
const atlasList = document.getElementById('atlas-list');
function setAtlas(open) {
  toggle.setAttribute('aria-expanded', String(open));
  atlas.classList.toggle('open', open);
  // Collapsed on a narrow screen, the list is out of sight: keep it out of the tab order too.
  atlasList.inert = narrow.matches && !open && root.dataset.mode !== 'leve';
}
toggle.addEventListener('click', () => setAtlas(toggle.getAttribute('aria-expanded') !== 'true'));
find.addEventListener('focus', () => { if (narrow.matches) setAtlas(true); });
narrow.addEventListener('change', () => setAtlas(false));
setAtlas(false);
function closeAtlasOnMobile() { if (narrow.matches) setAtlas(false); }

// Hover label that follows the hovered district.
const label = document.getElementById('hover-label');
let labelFrame = 0;
let lastLabel = '';
function trackLabel() {
  const id = universe?.hovered;
  const pos = id && universe.screenOf(id);
  const next = pos ? `translate(${Math.round(pos.x)}px, ${Math.round(pos.y)}px) translate(-50%, -100%)` : '';
  if (next !== lastLabel) {
    lastLabel = next;
    label.hidden = !next;
    if (next) label.style.transform = next;
  }
  if (universe) labelFrame = requestAnimationFrame(trackLabel);
}

async function boot() {
  if (webgl) {
    try {
      const { createUniverse } = await import('./scene.js');
      const mobile = matchMedia('(max-width: 760px), (pointer: coarse)').matches;
      const tier = ['high', 'medium'].includes(choice) ? choice : mobile || (navigator.hardwareConcurrency || 4) <= 4 ? 'medium' : 'high';
      universe = createUniverse({
        canvas,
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
      canvas.addEventListener('scene-lost', () => {
        cancelAnimationFrame(labelFrame);
        universe?.dispose();
        universe = null;
        label.hidden = true;
        setMode('leve');
        setAtlas(false);
      }, { once: true });
      document.addEventListener('visibilitychange', () => {
        if (!universe) return;
        if (document.hidden) universe.stop(); else if (!panel.matches(':modal')) universe.start();
      });
      universe.start();
      root.classList.add('scene-ready');
      requestAnimationFrame(trackLabel);
    } catch {
      universe = null;
      setMode('leve');
    }
  }
  setAtlas(false);
  const start = fromHash();
  if (ids.includes(start)) show(start, { fly: true });
}
boot();
