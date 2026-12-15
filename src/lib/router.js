/** BM25 search over skill metadata, the same ranking family AI-LABS uses in find_skills. */
const STOP = new Set(('a o os as de da do das dos e em no na nos nas um uma uns umas para por com sem que se ao aos '
  + 'como mais ou the and of to in for on with is are an be by or it this that use from at as').split(' '));

export function tokenize(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length > 1 && !STOP.has(t))
    .map(stem);
}

function stem(t) {
  if (t.length > 5 && /(coes|cao)$/.test(t)) return t.replace(/(coes|cao)$/, 'c');
  if (t.length > 4 && /(ing|es)$/.test(t)) return t.replace(/(ing|es)$/, '');
  if (t.length > 3 && t.endsWith('s')) return t.slice(0, -1);
  return t;
}

export function buildIndex(docs, fields = ['name', 'title', 'pt']) {
  const rows = docs.map((d) => {
    const terms = tokenize(fields.map((f) => d[f] ?? '').join(' ').replace(/-/g, ' '));
    const tf = new Map();
    for (const t of terms) tf.set(t, (tf.get(t) || 0) + 1);
    return { doc: d, tf, len: terms.length };
  });
  const df = new Map();
  for (const r of rows) for (const t of r.tf.keys()) df.set(t, (df.get(t) || 0) + 1);
  const avg = rows.reduce((s, r) => s + r.len, 0) / Math.max(rows.length, 1);
  return { rows, df, avg, n: rows.length };
}

export function search(index, query, k = 5, { k1 = 1.2, b = 0.75 } = {}) {
  const q = [...new Set(tokenize(query))];
  const scored = [];
  for (const r of index.rows) {
    let s = 0;
    for (const t of q) {
      const f = r.tf.get(t);
      if (!f) continue;
      const df = index.df.get(t);
      const idf = Math.log(1 + (index.n - df + 0.5) / (df + 0.5));
      s += (idf * f * (k1 + 1)) / (f + k1 * (1 - b + (b * r.len) / index.avg));
    }
    if (s > 0) scored.push({ doc: r.doc, score: s });
  }
  return scored.sort((x, y) => y.score - x.score || x.doc.name.localeCompare(y.doc.name)).slice(0, k);
}

/** Group the best matches by department: sum of the top 3 skill scores per department. */
export function route(index, query, limit = 3) {
  const hits = search(index, query, 30);
  const byDept = new Map();
  for (const h of hits) {
    const list = byDept.get(h.doc.dept) || [];
    if (list.length < 3) list.push(h);
    byDept.set(h.doc.dept, list);
  }
  return [...byDept.entries()]
    .map(([dept, list]) => ({ dept, score: list.reduce((s, h) => s + h.score, 0), skills: list }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
