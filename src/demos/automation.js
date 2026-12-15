import { h } from '../ui/dom.js';
import { runWorkflow } from '../lib/ops.js';

export function mount(root) {
  const log = h('ol', { class: 'log', 'aria-live': 'polite' });
  const gate = h('div', { class: 'gate', hidden: true });
  const fail = h('input', { type: 'checkbox', checked: true });
  const btn = h('button', { type: 'button', class: 'btn', text: 'Executar fluxo' });
  const approve = (step) => new Promise((resolve) => {
    gate.hidden = false;
    gate.replaceChildren(h('p', {}, h('strong', { text: step.name }), ': revise antes de enviar.'),
      h('button', { type: 'button', class: 'btn', text: 'Aprovar', onclick: () => { gate.hidden = true; resolve(true); } }),
      h('button', { type: 'button', class: 'chip', text: 'Recusar', onclick: () => { gate.hidden = true; resolve(false); } }));
    gate.querySelector('button').focus();
  });
  btn.onclick = async () => {
    btn.disabled = true; log.replaceChildren();
    const steps = [
      { name: 'Receber pedido (gatilho)', run: async () => ({ pedido: 'PED-0001 (sintético)' }) },
      { name: 'Consultar estoque', run: async (_c, attempt) => { if (fail.checked && attempt < 3) throw new Error('tempo esgotado'); return { estoque: 12 }; }, retries: 3 },
      { name: 'Gerar documento', run: async (c) => ({ doc: `resumo-${c.pedido.slice(0, 8)}.pdf` }) },
      { name: 'Aprovação humana', approval: true },
      { name: 'Notificar cliente (simulado)', run: async () => ({ notificado: true }) },
    ];
    const t0 = performance.now();
    const res = await runWorkflow(steps, {
      approve,
      log: (l) => log.append(h('li', { class: l.status === 'falhou' || l.status === 'recusado' ? 'bad' : l.status === 'ok' || l.status === 'aprovado' ? 'ok' : '', text: `${l.step}: ${l.status}${l.attempt ? ` (tentativa ${l.attempt})` : ''}${l.error ? ` · ${l.error}` : ''}` })),
    });
    log.append(h('li', { class: res.ok ? 'ok' : 'bad', text: res.ok ? `Concluído em ${Math.round(performance.now() - t0)} ms.` : `Parado em "${res.stoppedAt}". Nada foi enviado.` }));
    btn.disabled = false;
  };
  root.append(h('div', { class: 'controls' }, btn, h('label', { class: 'check' }, fail, ' Simular falhas temporárias')), gate, log,
    h('p', { class: 'note', text: 'Novas tentativas com espera exponencial (200, 400, 800 ms). A etapa de envio só roda depois da sua aprovação.' }));
}
