import { h } from '../ui/dom.js';
import { escapeHtml, passwordStrength, sha256Hex } from '../lib/security.js';

export function mount(root) {
  const input = h('textarea', { rows: 3, spellcheck: false, 'aria-label': 'Entrada não confiável' });
  input.value = '<img src="#" onerror="alert(1)"> Olá <b>mundo</b>';
  const escaped = h('pre', { class: 'code' });
  const frame = h('iframe', { sandbox: '', title: 'Renderização isolada sem scripts', class: 'sandbox' });
  const run = () => {
    escaped.textContent = escapeHtml(input.value);
    frame.srcdoc = input.value;
  };
  input.addEventListener('input', run);
  const pw = h('input', { type: 'password', autocomplete: 'off', 'aria-label': 'Senha de teste' });
  const pwOut = h('p', { 'aria-live': 'polite' });
  const hashOut = h('pre', { class: 'code' });
  pw.addEventListener('input', async () => {
    const s = passwordStrength(pw.value);
    pwOut.replaceChildren(h('strong', { text: `${s.label} · ~${s.bits} bits` }), s.issues.length ? ` · ${s.issues.join(' ')}` : '');
    hashOut.textContent = pw.value ? `SHA-256: ${await sha256Hex(pw.value)}` : '';
  });
  root.append(
    h('h4', { text: '1. Saída escapada contra XSS' }), input,
    h('div', { class: 'split' }, h('div', {}, h('small', { text: 'Escapada (segura para HTML)' }), escaped), h('div', {}, h('small', { text: 'Sem escape, em iframe sandbox sem scripts' }), frame)),
    h('h4', { text: '2. Força de senha e hash (local)' }), pw, pwOut, hashOut,
    h('p', { class: 'note', text: 'Ambiente isolado: o iframe não executa scripts e nada é enviado. Para guardar senhas, use Argon2id ou bcrypt no servidor, nunca SHA-256 puro.' }));
  run();
}
