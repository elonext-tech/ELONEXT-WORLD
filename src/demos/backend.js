import { h } from '../ui/dom.js';
import { TokenBucket } from '../lib/security.js';

/** In-browser simulated API. No network request is made. */
function handler(bucket, body, now) {
  const limit = bucket.take(now);
  const headers = { 'RateLimit-Remaining': limit.remaining };
  if (!limit.allowed) return { status: 429, headers: { ...headers, 'Retry-After': Math.ceil(limit.retryAfterMs / 1000) }, body: { error: 'too_many_requests' } };
  const errors = [];
  if (typeof body.nome !== 'string' || body.nome.trim().length < 2 || body.nome.length > 80) errors.push('nome: 2 a 80 caracteres');
  if (typeof body.email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) errors.push('email: formato inválido');
  if (!['basico', 'pro'].includes(body.plano)) errors.push('plano: use basico ou pro');
  if (errors.length) return { status: 422, headers, body: { error: 'validation_failed', fields: errors } };
  return { status: 201, headers: { ...headers, Location: '/v1/inscricoes/demo' }, body: { id: 'demo', nome: body.nome.trim(), plano: body.plano } };
}

export function mount(root) {
  const bucket = new TokenBucket(5, 1, performance.now());
  const ta = h('textarea', { rows: 5, spellcheck: false, 'aria-label': 'Corpo JSON da requisição' });
  ta.value = JSON.stringify({ nome: 'Ana', email: 'ana@exemplo.test', plano: 'pro' }, null, 2);
  const log = h('ol', { class: 'log', 'aria-live': 'polite' });
  const send = (n = 1) => {
    for (let i = 0; i < n; i++) {
      let res;
      try { res = handler(bucket, JSON.parse(ta.value), performance.now()); }
      catch { res = { status: 400, headers: {}, body: { error: 'invalid_json' } }; }
      log.prepend(h('li', { class: res.status < 300 ? 'ok' : 'bad' }, h('strong', { text: `POST /v1/inscricoes → ${res.status}` }), h('pre', { text: JSON.stringify({ headers: res.headers, body: res.body }, null, 1) })));
    }
    while (log.children.length > 8) log.lastChild.remove();
  };
  root.append(ta, h('div', { class: 'chips' },
    h('button', { type: 'button', class: 'btn', text: 'Enviar', onclick: () => send(1) }),
    h('button', { type: 'button', class: 'chip', text: 'Enviar 8 de uma vez', onclick: () => send(8) }),
    h('button', { type: 'button', class: 'chip', text: 'Corpo inválido', onclick: () => { ta.value = '{"nome":"A","email":"sem-arroba","plano":"gratis"}'; } })),
  h('p', { class: 'note', text: 'API simulada no navegador: 5 requisições de capacidade, 1 por segundo de recarga. Nenhum dado é enviado.' }), log);
}
