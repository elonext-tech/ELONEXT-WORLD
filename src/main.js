import './styles/main.css';
import { hasWebGL, prefersReducedMotion } from './lib/env.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const root = document.documentElement;
const params = new URLSearchParams(location.search);
const reducedMotion = prefersReducedMotion();

// Old links to department demos (#regiao/<id>) now live in the technical area.
const legacy = () => { if (/^#regiao\/[a-z]+$/.test(location.hash)) location.replace(`demonstracoes/${location.hash}`); };
legacy();
addEventListener('hashchange', legacy);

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
// Widening the window past the mobile layout closes the menu (and releases the inert page).
matchMedia('(min-width: 861px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });
const onScroll = () => root.classList.toggle('scrolled', scrollY > 24);
addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ---------- Reveal on scroll (below the fold only) ---------- */
if (!reducedMotion && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
  $$('.section-head, .about-text, .figures, .solution, .area-group, .project').forEach((el) => {
    if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('reveal'); io.observe(el); }
  });
}

/* ---------- Hero: the EloNext mark in glass ----------
 * The page opens with a still render of the same scene (the poster), so text and
 * image paint at once. The live scene only loads after the visitor interacts, on
 * devices with WebGL, without reduced motion and without data saving.
 */
const weak = (navigator.deviceMemory && navigator.deviceMemory <= 2) || navigator.connection?.saveData;
const live = params.get('modo') !== 'leve' && (params.get('modo') === '3d' || (!reducedMotion && !weak));
const heroSection = $('#inicio');
const canvas = $('#hero-canvas');
const hero = {
  scene: null,
  visible: false,
  loading: null,
  boot() {
    if (this.scene || this.loading) return;
    this.loading = import('./scenes/mark.js').then(({ createScene }) => {
      this.loading = null;
      try {
        this.scene = createScene({ canvas, tier: matchMedia('(pointer: coarse)').matches ? 'medium' : 'high', reducedMotion });
      } catch { return; }
      canvas.addEventListener('scene-lost', () => this.dispose(), { once: true });
      addEventListener('pointermove', this.onPointer, { passive: true });
      if (this.visible && !document.hidden) this.scene.start();
      // Show the canvas once it has drawn, so the poster never blinks.
      requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('hero-live')));
      window.__hero = this.scene;
    }).catch(() => { this.loading = null; });
  },
  onPointer: (e) => {
    if (!hero.scene) return;
    hero.scene.state.pointerX = (e.clientX / innerWidth) * 2 - 1;
    hero.scene.state.pointerY = (e.clientY / innerHeight) * 2 - 1;
  },
  dispose() {
    removeEventListener('pointermove', this.onPointer);
    this.scene?.dispose();
    this.scene = null;
    window.__hero = null;
    root.classList.remove('hero-live');
  },
};
new IntersectionObserver(([e]) => {
  hero.visible = e.isIntersecting;
  if (!hero.scene) return;
  if (hero.visible && !document.hidden) hero.scene.start(); else hero.scene.stop();
}).observe(heroSection);
document.addEventListener('visibilitychange', () => {
  if (!hero.scene) return;
  if (document.hidden) hero.scene.stop(); else if (hero.visible) hero.scene.start();
});

if (live) {
  const events = ['pointermove', 'pointerdown', 'touchstart', 'wheel', 'scroll', 'keydown'];
  const boot = () => { if (hasWebGL()) hero.boot(); };
  const go = () => {
    // A restored scroll position or an anchor jump also fires "scroll": wait until the hero is on screen.
    if (!hero.visible) return;
    events.forEach((t) => removeEventListener(t, go));
    if (window.requestIdleCallback) requestIdleCallback(boot, { timeout: 800 }); else setTimeout(boot, 200);
  };
  if (params.get('modo') === '3d') go();
  else events.forEach((t) => addEventListener(t, go, { passive: true }));
}

if ('serviceWorker' in navigator && import.meta.env.PROD && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
