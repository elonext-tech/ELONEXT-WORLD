/**
 * Concept B · EloNext Cinematic Experience.
 * Scroll drives one 3D scene (the EloNext mark in glass) through five chapters.
 * Without WebGL, or with reduced motion, the page stays a complete document.
 */
import '../concept.css';
import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { renderDepartment, regions, hasWebGL, prefersReducedMotion } from '../../ui/department.js';

gsap.registerPlugin(ScrollTrigger);

const params = new URLSearchParams(location.search);
const reduced = prefersReducedMotion();
const lite = params.get('modo') === 'leve';
const webgl = !lite && hasWebGL();
const root = document.documentElement;
root.classList.toggle('no-webgl', !webgl);
root.dataset.mode = webgl ? '3d' : 'leve';

const list = regions();
let scene = null;

async function boot() {
  if (!webgl) return;
  const { createScene } = await import('../../scenes/mark.js');
  const mobile = matchMedia('(max-width: 760px), (pointer: coarse)').matches;
  const tier = ['high', 'medium'].includes(params.get('qualidade')) ? params.get('qualidade') : (mobile || (navigator.hardwareConcurrency || 4) <= 4 ? 'medium' : 'high');
  try {
    scene = createScene({ canvas: document.getElementById('stage'), count: list.length, tier, reducedMotion: reduced });
  } catch {
    root.classList.add('no-webgl');
    root.dataset.mode = 'leve';
    return;
  }
  window.__concept = { info: () => scene.info(), state: scene.state };
  document.getElementById('stage').addEventListener('scene-lost', () => {
    scene?.dispose();
    scene = null;
    root.classList.add('no-webgl');
    root.dataset.mode = 'leve';
  }, { once: true });
  // The page may load already scrolled: copy the active chapter into the new scene.
  ScrollTrigger.getAll().forEach((t) => {
    if (!t.isActive) return;
    const el = t.trigger;
    if (el.dataset.chapter) { scene.state.chapter = el.dataset.chapter; scene.state.p = t.progress; }
    if (el.dataset.index) scene.state.active = Number(el.dataset.index);
  });
  if (!reduced) {
    addEventListener('pointermove', (e) => {
      if (!scene) return;
      scene.state.pointerX = (e.clientX / innerWidth) * 2 - 1;
      scene.state.pointerY = (e.clientY / innerHeight) * 2 - 1;
    }, { passive: true });
  }
  document.addEventListener('visibilitychange', () => {
    if (!scene) return;
    if (document.hidden) scene.stop(); else if (!panel.open) scene.start();
  });
  scene.start();
  root.classList.add('scene-ready');
}

// Chapters: each section reports its progress to the scene and the progress nav.
const navLinks = [...document.querySelectorAll('.progress a')];
document.querySelectorAll('[data-chapter]').forEach((el) => {
  const name = el.dataset.chapter;
  ScrollTrigger.create({
    trigger: el,
    start: 'top 55%',
    end: 'bottom 55%',
    onToggle: (self) => {
      if (!self.isActive) return;
      navLinks.forEach((a) => (a.dataset.ch === name ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current')));
      if (scene) scene.state.chapter = name;
    },
    onUpdate: (self) => { if (scene && scene.state.chapter === name) scene.state.p = self.progress; },
  });
});

document.querySelectorAll('.chapter').forEach((el) => {
  ScrollTrigger.create({
    trigger: el,
    start: 'top 60%',
    end: 'bottom 40%',
    onToggle: (self) => {
      el.classList.toggle('is-active', self.isActive);
      if (self.isActive && scene) scene.state.active = Number(el.dataset.index);
    },
  });
});

if (!reduced) {
  root.classList.add('motion');
  gsap.utils.toArray('.scene:not(.hero) .reveal, .work').forEach((el) => {
    gsap.from(el, { opacity: 0, y: 36, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });
  gsap.utils.toArray('.work').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      gsap.to(card, { rotateY: x * 8, rotateX: -y * 8, duration: 0.5, ease: 'power2.out' });
    });
    card.addEventListener('pointerleave', () => gsap.to(card, { rotateX: 0, rotateY: 0, duration: 0.6, ease: 'power3.out' }));
  });
}

// Department detail dialog.
const panel = document.getElementById('panel');
const body = document.getElementById('panel-body');
let teardown = null;
let opener = null;
function open(id) {
  if (!list.some((r) => r.id === id)) return;
  teardown?.();
  if (!panel.open) opener = document.activeElement;
  teardown = renderDepartment(body, id, { webgl, base: '../' });
  panel.setAttribute('aria-labelledby', `dep-${id}-title`);
  if (!panel.open) panel.showModal();
  scene?.stop(); // the scene is hidden behind the modal: free the GPU for the demo
  body.querySelector('.dep-title')?.focus();
}
panel.addEventListener('close', () => {
  if (panel.open) return; // reopened before the queued close event ran
  teardown?.(); teardown = null; body.replaceChildren();
  if (!document.hidden) scene?.start();
  opener?.focus?.();
});
document.getElementById('panel-close').addEventListener('click', () => panel.close());
panel.addEventListener('click', (e) => { if (e.target === panel) panel.close(); });
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-open]');
  if (b) open(b.dataset.open);
  const a = e.target.closest('a[href^="#regiao/"]');
  if (a) { e.preventDefault(); open(a.getAttribute('href').slice(8)); }
});

boot();
