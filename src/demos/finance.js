import { h, brl, fmt } from '../ui/dom.js';
import { npv, irr, paybackPeriod, price, sac, totalPaid } from '../lib/finance.js';

export function mount(root) {
  const flows = h('input', { value: '-50000, 12000, 15000, 18000, 20000, 22000', 'aria-label': 'Fluxos de caixa por ano' });
  const rate = h('input', { type: 'number', value: 12, step: 0.5, min: 0, max: 100, 'aria-label': 'Taxa mínima de atratividade ao ano (%)' });
  const inv = h('div', { 'aria-live': 'polite' });
  const P = h('input', { type: 'number', value: 100000, min: 1000, step: 1000, 'aria-label': 'Valor financiado' });
  const i = h('input', { type: 'number', value: 1.2, step: 0.1, min: 0, max: 10, 'aria-label': 'Juros ao mês (%)' });
  const n = h('input', { type: 'number', value: 24, min: 2, max: 360, 'aria-label': 'Parcelas' });
  const loan = h('div', { 'aria-live': 'polite' });
  const runInv = () => {
    const f = flows.value.split(/[;,]\s*|\s+(?=-?\d)/).map((x) => Number(x.trim())).filter(Number.isFinite);
    const r = +rate.value / 100;
    const v = npv(r, f); const t = irr(f); const pb = paybackPeriod(f);
    inv.replaceChildren(h('ul', { class: 'kpis' },
      h('li', {}, h('small', { text: 'VPL' }), h('strong', { class: v >= 0 ? 'ok' : 'bad', text: brl(v) })),
      h('li', {}, h('small', { text: 'TIR' }), h('strong', { text: t == null ? 'indefinida' : `${fmt(t * 100, 2)}% a.a.` })),
      h('li', {}, h('small', { text: 'Payback' }), h('strong', { text: pb == null ? 'não recupera' : `${fmt(pb, 1)} anos` }))));
  };
  const runLoan = () => {
    const a = price(+P.value, +i.value / 100, Math.round(+n.value)); const b = sac(+P.value, +i.value / 100, Math.round(+n.value));
    loan.replaceChildren(h('table', { class: 'table' },
      h('thead', {}, h('tr', {}, ['Sistema', '1ª parcela', 'Última', 'Total pago', 'Juros'].map((x) => h('th', { text: x })))),
      h('tbody', {}, [['Price', a], ['SAC', b]].map(([name, rows]) => h('tr', {}, h('td', { text: name }), h('td', { text: brl(rows[0].payment) }), h('td', { text: brl(rows.at(-1).payment) }), h('td', { text: brl(totalPaid(rows)) }), h('td', { text: brl(totalPaid(rows) - +P.value) }))))));
  };
  flows.oninput = rate.oninput = runInv;
  P.oninput = i.oninput = n.oninput = runLoan;
  root.append(h('h4', { text: 'Análise de investimento' }), h('div', { class: 'form-grid' }, h('label', {}, h('span', { text: 'Fluxos (ano 0, 1, 2…)' }), flows), h('label', {}, h('span', { text: 'TMA % a.a.' }), rate)), inv,
    h('h4', { text: 'Price contra SAC' }), h('div', { class: 'form-grid' }, h('label', {}, h('span', { text: 'Valor' }), P), h('label', {}, h('span', { text: 'Juros % a.m.' }), i), h('label', {}, h('span', { text: 'Parcelas' }), n)), loan,
    h('p', { class: 'synthetic', text: 'Valores de exemplo. Cálculo educativo, não é recomendação financeira; confirme com um profissional.' }));
  runInv(); runLoan();
}
