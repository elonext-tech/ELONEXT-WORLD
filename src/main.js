import './styles/main.css';
import { REGIONS } from './data/regions.js';
import labs from './data/labs.json';
import { h } from './ui/dom.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const root = document.documentElement;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const safe = (area) => ({
  get: (k) => { try { return window[area].getItem(k); } catch { return null; } },
  set: (k, v) => { try { window[area].setItem(k, v); } catch { /* storage blocked */ } },
});
const store = safe('localStorage');
const session = safe('sessionStorage');

/* ---------- Rendering tier ---------- */
function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    const ok = !!gl;
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return ok;
  } catch { return false; }
}
const webgl = hasWebGL();
const params = new URLSearchParams(location.search);
const weak = (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) || navigator.connection?.saveData;
let lite = !webgl || params.get('modo') === 'leve' || store.get('enw.mode') === 'leve' || (store.get('enw.mode') == null && weak);
if (params.get('modo') === '3d' && webgl) lite = false;
const tier = matchMedia('(pointer: coarse)').matches || reducedMotion ? 'medium' : 'high';
root.dataset.mode = lite ? 'lite' : '3d';

const modeBtn = $('#mode');
const syncModeBtn = () => {
  modeBtn.setAttribute('aria-pressed', String(lite));
  modeBtn.disabled = !webgl;
  modeBtn.title = webgl ? 'Desliga o 3D e as animações; o conteúdo continua igual' : 'WebGL indisponível neste aparelho: modo leve fixo';
};
syncModeBtn();
modeBtn.addEventListener('click', () => {
  lite = !lite;
  store.set('enw.mode', lite ? 'leve' : '3d');
  root.dataset.mode = lite ? 'lite' : '3d';
  syncModeBtn();
  if (lite) { world?.dispose(); world = null; window.__world = null; root.classList.remove('world-ready'); } else bootWorld();
});

/* ---------- Header and menu ---------- */
const menu = $('#menu');
const nav = $('#nav');
menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  nav.classList.toggle('open', open);
});
nav.addEventListener('click', (e) => { if (e.target.closest('a')) { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); } });
const onScroll = () => root.classList.toggle('scrolled', scrollY > 24);
addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ---------- Reveal on scroll ---------- */
if (!reducedMotion && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.section, .step, .dept, .services li, .demos li').forEach((el) => { el.classList.add('reveal'); io.observe(el); });
}

/* ---------- 3D world ---------- */
let world = null;
const canvas = $('#world');
const dialog = $('#region');
const labelsEl = $('#world-labels');
const universe = $('#universo');
let worldVisible = true;
let booting = null;

function bootWorld() {
  if (world || lite) return Promise.resolve(world);
  booting ??= loadWorld().finally(() => { booting = null; });
  return booting;
}

async function loadWorld() {
  try {
    const { createWorld } = await import('./world/world.js');
    if (lite || world) return world;
    world = createWorld({
      canvas, labels: labelsEl, regions: REGIONS, tier, reducedMotion,
      onSelect: (id) => openRegion(id),
      onStats: (s) => { window.__worldStats = s; },
      onLost: () => {
        world?.dispose(); world = null; window.__world = null;
        lite = true; root.dataset.mode = 'lite'; root.classList.remove('world-ready'); syncModeBtn();
      },
    });
    window.__world = world;
    root.classList.add('world-ready');
    updateProgress();
    if (worldVisible) world.start();
    return world;
  } catch (err) {
    console.error('3D indisponível, usando o modo leve', err);
    lite = true; root.dataset.mode = 'lite'; syncModeBtn();
    return null;
  }
}

// Pause rendering when the hero and universe are off screen; saves battery.
const solid = $('.solid');
new IntersectionObserver(([e]) => {
  worldVisible = !e.isIntersecting || e.boundingClientRect.top > 0;
  if (!world) return;
  const overlay = $('#region').open;
  if (worldVisible || overlay) world.start(); else world.stop();
}, { threshold: [0, 0.98] }).observe(solid);
document.addEventListener('visibilitychange', () => { if (!world) return; if (document.hidden) world.stop(); else if (worldVisible || dialog.open) world.start(); });

function updateProgress() {
  if (!world) return;
  const r = universe.getBoundingClientRect();
  const total = r.height - innerHeight;
  const p = Math.min(1, Math.max(0, -r.top / Math.max(total, 1)));
  world.setProgress(p);
  const inUniverse = r.top < innerHeight * 0.35 && r.bottom > innerHeight * 0.5;
  world.setLabelsVisible(inUniverse && !dialog.open);
  world.setHero(Math.min(1, Math.max(0, 1 - scrollY / innerHeight)));
  root.classList.toggle('in-universe', inUniverse);
}
addEventListener('scroll', updateProgress, { passive: true });
addEventListener('resize', updateProgress);

const explore = $('#explore');
explore.addEventListener('click', () => {
  const on = explore.getAttribute('aria-pressed') !== 'true';
  explore.setAttribute('aria-pressed', String(on));
  world?.setInteractive(on || matchMedia('(pointer: fine)').matches);
  root.classList.toggle('exploring', on);
  if (on) universe.querySelector('.universe-sticky').scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
});

/* ---------- Intro (short, optional, skippable) ---------- */
function runIntro() {
  const intro = $('#intro');
  const seen = session.get('enw.intro');
  if (lite || reducedMotion || seen || location.hash || params.has('semintro')) return;
  session.set('enw.intro', '1');
  intro.hidden = false;
  root.classList.add('intro-on');
  const behind = [$('main'), $('.topbar'), $('.footer')];
  behind.forEach((el) => { el.inert = true; });
  let tl = null;
  const end = () => {
    if (intro.hidden) return;
    tl?.progress(1);
    intro.classList.add('out');
    root.classList.remove('intro-on');
    behind.forEach((el) => { el.inert = false; });
    $('#inicio h1').setAttribute('tabindex', '-1');
    $('#inicio h1').focus({ preventScroll: true });
    setTimeout(() => { intro.hidden = true; }, 600);
    removeEventListener('keydown', onKey);
  };
  const onKey = (e) => { if (e.key === 'Escape') end(); };
  addEventListener('keydown', onKey);
  $('#intro-skip').addEventListener('click', end);
  $('#intro-skip').focus({ preventScroll: true });
  const t = setTimeout(end, 4200);
  bootWorld().then((w) => { tl = w?.intro(() => { clearTimeout(t); end(); }) ?? null; });
}

/* ---------- Region dialog with hash routing ---------- */
const demos = import.meta.glob('./demos/*.js');
const body = $('#region-body');
const ROLE = { planner: 'Planejador', executor: 'Executor', auditor: 'Auditor' };
let cleanup = null;
let current = null;
let opener = null;
let seq = 0;

function regionData(id) {
  const r = REGIONS.find((x) => x.id === id);
  const d = labs.departments.find((x) => x.id === id);
  return r && d ? { ...r, ...d } : null;
}

async function openRegion(id, { fromHash = false } = {}) {
  const r = regionData(id);
  if (!r) return;
  if (dialog.open && current === id) return;
  const tok = ++seq;
  if (!fromHash && location.hash !== `#regiao/${id}`) { history.pushState(null, '', `#regiao/${id}`); }
  if (!dialog.open) { opener = document.activeElement; }
  cleanup?.(); cleanup = null;
  current = id;
  const i = REGIONS.indexOf(REGIONS.find((x) => x.id === id));
  const prev = REGIONS[(i + 19) % 20];
  const next = REGIONS[(i + 1) % 20];
  dialog.style.setProperty('--h', r.hue);
  $('#region-kicker').textContent = `Região ${String(r.order).padStart(2, '0')} · ${r.place}`;
  $('#region-title').textContent = r.name;
  const pName = (x) => labs.departments.find((d) => d.id === x.id).name;
  $('#region-prev').textContent = `← ${pName(prev)}`;
  $('#region-prev').onclick = () => openRegion(prev.id);
  $('#region-next').textContent = `${pName(next)} →`;
  $('#region-next').onclick = () => openRegion(next.id);
  const demoBox = h('div', { class: 'demo', 'aria-busy': 'true' }, h('p', { class: 'muted', text: 'Carregando a demonstração…' }));
  const skillItem = (s) => h('li', { class: r.used.includes(s) ? 'used' : r.shown.includes(s) ? 'shown' : '' }, h('code', { text: s }));
  body.replaceChildren(
    h('p', { class: 'lead', text: r.pitch }),
    h('div', { class: 'region-grid' },
      h('section', { class: 'demo-wrap', 'aria-labelledby': 'demo-h' }, h('h3', { id: 'demo-h', text: r.demo.title }), h('p', { class: 'muted', text: r.demo.text }), demoBox),
      h('aside', { class: 'region-side' },
        h('h3', { text: 'Capacidades' }), h('ul', { class: 'caps' }, r.capabilities.map((c) => h('li', { text: c }))),
        h('h3', { text: 'Agentes' }), h('ul', { class: 'agents' }, Object.entries(r.agents).map(([role, name]) => h('li', {}, h('span', { text: ROLE[role] }), h('code', { text: name })))),
        h('details', {}, h('summary', { text: `${r.skills.length} skills do departamento` }),
          h('p', { class: 'legend' }, h('span', { class: 'key used' }), 'usada no site ', h('span', { class: 'key shown' }), 'demonstrada'),
          h('ul', { class: 'skills' }, r.skills.map(skillItem))),
        h('a', { class: 'more', href: `departamentos/${id}/`, text: 'Página do departamento' }),
        r.regulated ? h('p', { class: 'note', text: 'Área regulada: decisões finais exigem um profissional responsável.' }) : null)),
  );
  const switching = dialog.open;
  if (!dialog.open) dialog.showModal();
  root.classList.add('region-open');
  world?.setLabelsVisible(false);
  world?.focus(id);
  world?.start();
  if (switching) $('#region-title').focus({ preventScroll: true });
  else $('#region-close').focus({ preventScroll: true });
  try {
    const mod = await demos[`./demos/${id}.js`]();
    if (tok !== seq) return;
    demoBox.replaceChildren();
    const c = await mod.mount(demoBox, { webgl: webgl && !lite, lite });
    if (tok !== seq) { if (typeof c === 'function') c(); return; }
    cleanup = typeof c === 'function' ? c : null;
  } catch (err) {
    console.error(err);
    demoBox.replaceChildren(h('p', { class: 'bad', text: 'Não foi possível carregar esta demonstração. Recarregue a página e tente de novo.' }));
  } finally {
    demoBox.removeAttribute('aria-busy');
  }
}

function teardown() {
  seq++;
  cleanup?.(); cleanup = null; current = null;
  root.classList.remove('region-open');
  world?.unfocus();
  if (world && !worldVisible) world.stop();
  updateProgress();
}
dialog.addEventListener('close', teardown);

function closeRegion({ fromHash = false } = {}) {
  if (!dialog.open) return;
  dialog.close();
  if (!fromHash && location.hash.startsWith('#regiao/')) history.pushState(null, '', location.pathname + location.search);
  opener?.focus?.({ preventScroll: true });
}
$('#region-close').addEventListener('click', () => closeRegion());
dialog.addEventListener('cancel', (e) => { e.preventDefault(); closeRegion(); });
dialog.addEventListener('click', (e) => { if (e.target === dialog) closeRegion(); });
document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-open]');
  if (t) { e.preventDefault(); openRegion(t.dataset.open); return; }
  const a = e.target.closest('a[href^="#regiao/"]');
  if (a) { e.preventDefault(); openRegion(a.getAttribute('href').slice(8)); }
});
const route = () => {
  const m = location.hash.match(/^#regiao\/([a-z]+)$/);
  if (m) openRegion(m[1], { fromHash: true });
  else closeRegion({ fromHash: true });
};
addEventListener('hashchange', route);
addEventListener('popstate', () => { if (!location.hash.startsWith('#regiao/')) closeRegion({ fromHash: true }); });

/* ---------- Small live facts ---------- */
const gpu = $('#webgpu');
if (gpu) {
  if (!('gpu' in navigator)) gpu.textContent = 'WebGPU: não disponível neste navegador; o universo usa WebGL 2.';
  else navigator.gpu.requestAdapter().then((a) => { gpu.textContent = a ? 'WebGPU: disponível neste navegador; o universo usa WebGL 2 pela compatibilidade maior.' : 'WebGPU: sem adaptador; o universo usa WebGL 2.'; }).catch(() => { gpu.textContent = 'WebGPU: indisponível; o universo usa WebGL 2.'; });
}
const idle = window.requestIdleCallback || ((f) => setTimeout(f, 1200));
idle(async () => {
  const { CASES } = await import('./demos/quality.js');
  let pass = 0;
  for (const [, fn] of CASES) { try { if (fn() === true) pass++; } catch { /* counted as failure */ } }
  const el = $('#site-tests');
  if (el) el.textContent = `${pass}/${CASES.length}`;
});

/* ---------- Boot ---------- */
if (!lite) {
  if (!session.get('enw.intro') && !reducedMotion && !location.hash && !params.has('semintro')) runIntro();
  else bootWorld();
}
if (location.hash.startsWith('#regiao/')) route();

if ('serviceWorker' in navigator && import.meta.env.PROD && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
