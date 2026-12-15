import './styles/main.css';
import './styles/demos.css';
import { REGIONS } from './data/regions.js';
import { renderDepartment, region, hasWebGL } from './ui/department.js';

const $ = (s) => document.querySelector(s);
const webgl = hasWebGL() && new URLSearchParams(location.search).get('modo') !== 'leve';

/* Department demo dialog with hash routing (#regiao/<id>). */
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
  $('#region-kicker').textContent = `Demonstração ${String(r.order).padStart(2, '0')} de ${REGIONS.length}`;
  $('#region-prev').textContent = `← ${prev.name}`;
  $('#region-prev').onclick = () => openRegion(prev.id);
  $('#region-next').textContent = `${next.name} →`;
  $('#region-next').onclick = () => openRegion(next.id);
  cleanup = renderDepartment(body, id, { webgl, base: '../', titleId: 'region-title' });
  const switching = dialog.open;
  if (!dialog.open) dialog.showModal();
  dialog.querySelector('.region-inner').scrollTop = 0;
  if (switching) $('#region-title').focus({ preventScroll: true });
  else $('#region-close').focus({ preventScroll: true });
}

dialog.addEventListener('close', () => {
  if (dialog.open) return; // reopened before the queued close event ran
  cleanup?.(); cleanup = null; current = null;
  body.replaceChildren();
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
  if (t) { e.preventDefault(); openRegion(t.dataset.open); }
});
const route = () => {
  const m = location.hash.match(/^#regiao\/([a-z]+)$/);
  if (m) openRegion(m[1], { fromHash: true });
  else closeRegion({ fromHash: true });
};
addEventListener('hashchange', route);
addEventListener('popstate', () => { if (!location.hash.startsWith('#regiao/')) closeRegion({ fromHash: true }); });
if (location.hash.startsWith('#regiao/')) route();
