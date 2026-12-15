/** Descriptive statistics and simple linear regression. */
export const mean = (xs) => xs.reduce((s, x) => s + x, 0) / xs.length;

export function quantile(xs, q) {
  const s = [...xs].sort((a, b) => a - b);
  const pos = (s.length - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  return s[lo] + (s[hi] - s[lo]) * (pos - lo);
}

export function stdev(xs) {
  const m = mean(xs);
  return Math.sqrt(xs.reduce((s, x) => s + (x - m) ** 2, 0) / (xs.length - 1));
}

export function describe(xs) {
  return { n: xs.length, mean: mean(xs), median: quantile(xs, 0.5), sd: stdev(xs), min: Math.min(...xs), max: Math.max(...xs), q1: quantile(xs, 0.25), q3: quantile(xs, 0.75) };
}

export function linearRegression(xs, ys) {
  const mx = mean(xs);
  const my = mean(ys);
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  for (let i = 0; i < xs.length; i++) {
    sxy += (xs[i] - mx) * (ys[i] - my);
    sxx += (xs[i] - mx) ** 2;
    syy += (ys[i] - my) ** 2;
  }
  const slope = sxy / sxx;
  return { slope, intercept: my - slope * mx, r2: (sxy * sxy) / (sxx * syy) };
}

/** Minimal CSV parser with quoted fields. Returns { header, rows }. */
export function parseCSV(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',' || c === ';') { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field); field = '';
      if (row.some((v) => v !== '')) rows.push(row);
      row = [];
    } else field += c;
  }
  row.push(field);
  if (row.some((v) => v !== '')) rows.push(row);
  const [header = [], ...body] = rows;
  return { header: header.map((h) => h.trim()), rows: body };
}

/** Data quality report per column: missing values and numeric share. */
export function qualityReport({ header, rows }) {
  return header.map((name, j) => {
    const vals = rows.map((r) => (r[j] ?? '').trim());
    const missing = vals.filter((v) => v === '').length;
    const numeric = vals.filter((v) => v !== '' && Number.isFinite(Number(v.replace(',', '.')))).length;
    return { name, missing, numeric, total: vals.length, type: numeric === vals.length - missing && numeric > 0 ? 'número' : 'texto' };
  });
}
