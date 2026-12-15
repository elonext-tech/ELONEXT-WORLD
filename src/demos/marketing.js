import { h } from '../ui/dom.js';
import { buildUtm } from '../lib/ops.js';

export function mount(root) {
  const f = {
    base: h('input', { type: 'url', value: location.origin + location.pathname, 'aria-label': 'URL de destino' }),
    source: h('input', { value: 'linkedin', 'aria-label': 'utm_source' }),
    medium: h('input', { value: 'social', 'aria-label': 'utm_medium' }),
    campaign: h('input', { value: 'lancamento elonext world', 'aria-label': 'utm_campaign' }),
  };
  const out = h('output', { class: 'code' });
  const errs = h('ul', { class: 'checks' });
  const og = document.querySelector('meta[property="og:image"]')?.content;
  const card = h('div', { class: 'og' }, og ? h('img', { src: og, alt: '', width: 1200, height: 630, loading: 'lazy' }) : null,
    h('div', {}, h('small', { text: location.host || 'elonext' }), h('strong', { text: document.title }), h('p', { text: document.querySelector('meta[name="description"]')?.content ?? '' })));
  const copy = h('button', { type: 'button', class: 'chip', text: 'Copiar link' });
  const run = () => {
    const r = buildUtm(f.base.value, { source: f.source.value, medium: f.medium.value, campaign: f.campaign.value });
    out.textContent = r.url ?? '';
    errs.replaceChildren(...r.errors.map((e) => h('li', { class: 'bad', text: e })));
  };
  copy.onclick = async () => { try { await navigator.clipboard.writeText(out.textContent); copy.textContent = 'Copiado'; } catch { copy.textContent = 'Copie manualmente'; } };
  Object.values(f).forEach((i) => i.addEventListener('input', run));
  root.append(h('div', { class: 'form-grid' }, Object.entries(f).map(([k, i]) => h('label', {}, h('span', { text: k === 'base' ? 'Destino' : `utm_${k}` }), i))), out, copy, errs,
    h('h4', { text: 'Prévia de compartilhamento (Open Graph)' }), card);
  run();
}
