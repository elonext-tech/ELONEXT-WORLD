import './styles/main.css';
import { REGIONS } from './data/regions.js';
import { renderDepartment, region, hasWebGL, prefersReducedMotion } from './ui/department.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const root = document.documentElement;
const reducedMotion = prefersReducedMotion();
const safe = (area) => ({
  get: (k) => { try { return window[area].getItem(k); } catch { return null; } },
  set: (k, v) => { try { window[area].setItem(k, v); } catch { /* storage blocked */ } },
});
const store = safe('localStorage');
const params = new URLSearchParams(location.search);
const idle = window.requestIdleCallback || ((f) => setTimeout(f, 600));

/* ---------- Rendering mode ---------- */
const webgl = hasWebGL();
const weak = (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) || navigator.connection?.saveData;
let lite = !webgl || params.get('modo') === 'leve' || store.get('enw.mode') === 'leve' || (store.get('enw.mode') == null && weak);
if (params.get('modo') === '3d' && webgl) lite = false;
const coarse = matchMedia('(pointer: coarse)').matches;
const tier = ['high', 'medium'].includes(params.get('qualidade')) ? params.get('qualidade') : coarse || reducedMotion || (navigator.hardwareConcurrency || 4) <= 4 ? 'medium' : 'high';
root.dataset.mode = lite ? 'lite' : '3d';

const modeBtn = $('#mode');
const syncModeBtn = () => {
  modeBtn.setAttribute('aria-pressed', String(lite));
  modeBtn.disabled = !webgl;
  modeBtn.title = webgl ? 'Desliga o 3D e as animações. O conteúdo continua o mesmo.' : 'Este aparelho não oferece WebGL: o modo leve fica ligado.';
};
syncModeBtn();
modeBtn.addEventListener('click', () => {
  lite = !lite;
  store.set('enw.mode', lite ? 'leve' : '3d');
  root.dataset.mode = lite ? 'lite' : '3d';
  syncModeBtn();
  if (lite) { hero.dispose(); uni.dispose(); } else { hero.boot(); uni.watch(); }
});

/* ---------- Header and menu ---------- */
const menu = $('#menu');
const nav = $('#nav');
const setMenu = (open) => {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  nav.classList.toggle('open', open);
  // While the menu covers the page, keep focus inside it.
  $('main').inert = open;
  if (open) nav.querySelector('a')?.focus();
};
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); } });
const onScroll = () => root.classList.toggle('scrolled', scrollY > 24);
addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ---------- Reveal on scroll (below the fold only) ---------- */
if (!reducedMotion && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
  $$('.section-head, .solution, .process li, .case, .edges > div, .dept').forEach((el) => {
    if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('reveal'); io.observe(el); }
  });
}

/* ---------- Hero: the EloNext mark in glass ---------- */
const heroSection = $('#inicio');
const hero = {
  scene: null,
  visible: true,
  loading: null,
  boot() {
    if (lite || this.scene || this.loading) return;
    this.loading = import('./scenes/mark.js').then(({ createScene }) => {
      this.loading = null;
      if (lite || this.scene) return;
      try {
        this.scene = createScene({ canvas: $('#hero-canvas'), count: REGIONS.length, tier, reducedMotion });
      } catch { return; }
      $('#hero-canvas').addEventListener('scene-lost', () => this.dispose(), { once: true });
      if (!reducedMotion) addEventListener('pointermove', this.onPointer, { passive: true });
      this.sync();
      if (this.visible && !document.hidden) this.scene.start();
      root.classList.add('hero-live');
      window.__hero = this.scene;
    }).catch(() => { this.loading = null; });
  },
  onPointer: (e) => {
    if (!hero.scene) return;
    hero.scene.state.pointerX = (e.clientX / innerWidth) * 2 - 1;
    hero.scene.state.pointerY = (e.clientY / innerHeight) * 2 - 1;
  },
  sync() {
    if (!this.scene) return;
    // Scrolling out of the hero opens the mark and lets the department crystals out.
    const p = Math.min(1, Math.max(0, scrollY / Math.max(heroSection.offsetHeight * 0.8, 1)));
    this.scene.state.chapter = p > 0.02 ? 'lab' : 'hero';
    this.scene.state.p = p;
  },
  dispose() {
    removeEventListener('pointermove', this.onPointer);
    this.scene?.dispose();
    this.scene = null;
    window.__hero = null;
    root.classList.remove('hero-live');
  },
};
addEventListener('scroll', () => hero.sync(), { passive: true });
new IntersectionObserver(([e]) => {
  hero.visible = e.isIntersecting;
  if (!hero.scene) return;
  if (hero.visible && !document.hidden && !dialog.open) hero.scene.start(); else hero.scene.stop();
}).observe(heroSection);

/* ---------- Universe: navigable 3D atlas, booted when it comes near ---------- */
const stage = $('#universe-stage');
const label = $('#universe-label');
const explore = $('#explore');
const uni = {
  scene: null,
  visible: false,
  loading: null,
  io: null,
  watch() {
    if (lite || this.io) return;
    this.io = new IntersectionObserver(([e]) => {
      this.visible = e.isIntersecting;
      if (this.visible) this.boot();
      if (!this.scene) return;
      if (this.visible && !document.hidden && !dialog.open) this.scene.start(); else this.scene.stop();
    }, { rootMargin: '300px 0px' });
    this.io.observe(stage);
  },
  boot() {
    if (lite || this.scene || this.loading) return;
    this.loading = import('./scenes/universe.js').then(({ createUniverse }) => {
      this.loading = null;
      if (lite || this.scene) return;
      try {
        this.scene = createUniverse({
          canvas: $('#universe-canvas'), departments: REGIONS.map((r) => region(r.id)), tier, reducedMotion, embedded: true,
          onPick: (id) => (id === 'core' ? this.scene.flyTo('core') : openRegion(id)),
          onHover: (id) => { label.textContent = id === 'core' ? 'Núcleo AI-LABS' : region(id)?.name ?? ''; },
        });
      } catch { return; }
      $('#universe-canvas').addEventListener('scene-lost', () => this.dispose(), { once: true });
      root.classList.add('universe-live');
      window.__world = this.scene;
      if (this.visible && !document.hidden && !dialog.open) this.scene.start();
      requestAnimationFrame(this.trackLabel);
    }).catch(() => { this.loading = null; });
  },
  last: '',
  trackLabel: () => {
    const s = uni.scene;
    if (!s) return;
    const pos = s.hovered && s.screenOf(s.hovered);
    const next = pos ? `translate(${Math.round(pos.x)}px, ${Math.round(pos.y)}px) translate(-50%, -100%)` : '';
    if (next !== uni.last) { uni.last = next; label.hidden = !next; if (next) label.style.transform = next; }
    // Follow the scene's frames only while it renders; poll slowly otherwise.
    if (s.running) requestAnimationFrame(uni.trackLabel); else setTimeout(uni.trackLabel, 300);
  },
  dispose() {
    this.io?.disconnect(); this.io = null;
    this.scene?.dispose(); this.scene = null;
    window.__world = null;
    label.hidden = true;
    root.classList.remove('universe-live');
  },
};
explore.addEventListener('click', () => {
  const on = explore.getAttribute('aria-pressed') !== 'true';
  explore.setAttribute('aria-pressed', String(on));
  uni.scene?.setExplore(on);
  root.classList.toggle('exploring', on);
});
$$('.universe-atlas [data-go]').forEach((b) => b.addEventListener('click', () => {
  const id = b.dataset.go;
  $$('.universe-atlas [aria-current]').forEach((x) => x.removeAttribute('aria-current'));
  b.setAttribute('aria-current', 'true');
  uni.scene?.flyTo(id);
  if (id === 'core') $('#nucleo').scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'nearest' });
  else openRegion(id);
}));
$('#universe-canvas').addEventListener('keydown', (e) => {
  const s = uni.scene;
  if (!s || e.altKey || e.ctrlKey || e.metaKey) return;
  const ids = ['core', ...REGIONS.map((r) => r.id)];
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    e.preventDefault();
    const i = Math.max(0, ids.indexOf(s.focus ?? 'core'));
    const id = ids[(i + (e.key === 'ArrowRight' ? 1 : ids.length - 1)) % ids.length];
    s.flyTo(id);
    $('#universe-live').textContent = id === 'core' ? 'Núcleo AI-LABS' : `${region(id).name}. Enter abre a demonstração.`;
  } else if (e.key === 'Enter' && s.focus && s.focus !== 'core') {
    // Without preventDefault the same Enter would activate the dialog's close button.
    e.preventDefault();
    openRegion(s.focus);
  }
  else if (e.key === 'Escape') s.flyTo(null);
});

document.addEventListener('visibilitychange', () => {
  for (const x of [hero, uni]) {
    if (!x.scene) continue;
    if (document.hidden) x.scene.stop(); else if (x.visible && !dialog.open) x.scene.start();
  }
});

/* ---------- Department dialog with hash routing ---------- */
const dialog = $('#region');
const body = $('#region-body');
let cleanup = null;
let current = null;
let opener = null;

function openRegion(id, { fromHash = false } = {}) {
  const r = region(id);
  if (!r) return;
  if (dialog.open && current === id) return;
  if (!fromHash && location.hash !== `#regiao/${id}`) history.pushState(null, '', `#regiao/${id}`);
  if (!dialog.open) opener = document.activeElement;
  cleanup?.();
  current = id;
  const i = REGIONS.findIndex((x) => x.id === id);
  const prev = region(REGIONS[(i + REGIONS.length - 1) % REGIONS.length].id);
  const next = region(REGIONS[(i + 1) % REGIONS.length].id);
  dialog.style.setProperty('--h', r.hue);
  $('#region-kicker').textContent = `Departamento ${String(r.order).padStart(2, '0')} de ${REGIONS.length}`;
  $('#region-prev').textContent = `← ${prev.name}`;
  $('#region-prev').onclick = () => openRegion(prev.id);
  $('#region-next').textContent = `${next.name} →`;
  $('#region-next').onclick = () => openRegion(next.id);
  cleanup = renderDepartment(body, id, { webgl: webgl && !lite, base: './', titleId: 'region-title' });
  const switching = dialog.open;
  if (!dialog.open) dialog.showModal();
  root.classList.add('region-open');
  hero.scene?.stop();
  uni.scene?.stop();
  uni.scene?.flyTo(id, { instant: true });
  dialog.querySelector('.region-inner').scrollTop = 0;
  if (switching) $('#region-title').focus({ preventScroll: true });
  else $('#region-close').focus({ preventScroll: true });
}

dialog.addEventListener('close', () => {
  if (dialog.open) return; // reopened before the queued close event ran
  cleanup?.(); cleanup = null; current = null;
  body.replaceChildren();
  root.classList.remove('region-open');
  for (const x of [hero, uni]) if (x.scene && x.visible && !document.hidden) x.scene.start();
});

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

/* ---------- Boot ---------- */
// Text and poster paint first; the 3D starts once the page is idle.
const start3D = () => idle(() => { hero.boot(); uni.watch(); }, { timeout: 1500 });
if (!lite) { if (document.readyState === 'complete') start3D(); else addEventListener('load', start3D, { once: true }); }
if (location.hash.startsWith('#regiao/')) route();

if ('serviceWorker' in navigator && import.meta.env.PROD && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
