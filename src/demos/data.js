import { h, fmt, css, chart } from '../ui/dom.js';
import { parseCSV, qualityReport, describe, linearRegression } from '../lib/stats.js';
import { rng, gauss } from '../lib/rng.js';

function sample() {
  const r = rng(9);
  const lines = ['semana,visitas,cadastros'];
  for (let w = 1; w <= 26; w++) { const v = Math.round(800 + w * 42 + gauss(r, 0, 90)); lines.push(`${w},${v},${w === 9 ? '' : Math.round(v * 0.031 + gauss(r, 0, 4))}`); }
  return lines.join('\n');
}

export function mount(root) {
  const ta = h('textarea', { rows: 6, spellcheck: false, 'aria-label': 'Dados CSV' });
  ta.value = sample();
  const file = h('input', { type: 'file', accept: '.csv,text/csv' });
  const out = h('div', { 'aria-live': 'polite' });
  const canvas = h('canvas', { class: 'chart', role: 'img', 'aria-label': 'Dispersão da segunda coluna numérica contra a primeira, com reta de regressão' });
  const run = () => {
    const csv = parseCSV(ta.value);
    const q = qualityReport(csv);
    const num = q.map((c, j) => ({ ...c, j })).filter((c) => c.type === 'número');
    const rows = [h('table', { class: 'table' }, h('thead', {}, h('tr', {}, ['Coluna', 'Tipo', 'Faltantes', 'Média', 'Mediana', 'Desvio'].map((t) => h('th', { text: t })))),
      h('tbody', {}, q.map((c, j) => {
        const vals = csv.rows.map((r) => Number((r[j] ?? '').replace(',', '.'))).filter((v, k) => (csv.rows[k][j] ?? '').trim() !== '' && Number.isFinite(v));
        const d = c.type === 'número' && vals.length > 1 ? describe(vals) : null;
        return h('tr', {}, h('td', { text: c.name }), h('td', { text: c.type }), h('td', { class: c.missing ? 'bad' : '', text: String(c.missing) }), h('td', { text: d ? fmt(d.mean, 1) : '—' }), h('td', { text: d ? fmt(d.median, 1) : '—' }), h('td', { text: d ? fmt(d.sd, 1) : '—' }));
      })))];
    if (num.length >= 2) {
      const [a, b] = num.slice(-2);
      const pairs = csv.rows.map((r) => [Number(r[a.j]), Number(r[b.j])]).filter(([x, y]) => Number.isFinite(x) && Number.isFinite(y) && String(x) !== '' && y !== 0);
      const reg = linearRegression(pairs.map((p) => p[0]), pairs.map((p) => p[1]));
      rows.push(h('p', {}, `Regressão ${b.name} = ${fmt(reg.slope, 4)} × ${a.name} + ${fmt(reg.intercept, 2)} · R² ${fmt(reg.r2, 3)} · ${pairs.length} pares completos.`));
      const sorted = [...pairs].sort((p, q2) => p[0] - q2[0]);
      chart(canvas, [{ data: sorted.map((p) => p[1]), color: css('--accent') }, { data: sorted.map((p) => reg.intercept + reg.slope * p[0]), color: css('--muted'), dash: [4, 4] }]);
    }
    out.replaceChildren(...rows);
  };
  file.onchange = async () => { const f = file.files[0]; if (f && f.size < 2e6) { ta.value = await f.text(); run(); } };
  ta.addEventListener('input', run);
  root.append(ta, h('label', { class: 'row' }, 'Ou envie um CSV (até 2 MB, processado só no navegador): ', file), out, canvas,
    h('p', { class: 'synthetic', text: 'Exemplo sintético com um valor faltante proposital na semana 9.' }));
  run();
}
