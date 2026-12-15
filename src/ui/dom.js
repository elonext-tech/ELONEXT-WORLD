/** Tiny DOM builder. Text is always set with textContent, never parsed as HTML. */
export function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'style') el.style.cssText = v;
    else if (k === 'text') el.textContent = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k in el && typeof v !== 'string') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat()) if (c != null && c !== false) el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  return el;
}

export const fmt = (n, d = 0) => Number(n).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
export const brl = (n) => Number(n).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export function field(label, input, hint) {
  const id = input.id || `f${Math.random().toString(36).slice(2, 8)}`;
  input.id = id;
  return h('div', { class: 'field' }, h('label', { for: id, text: label }), input, hint ? h('small', { text: hint }) : null);
}

export function synthetic(text = 'Dados sintéticos, gerados para demonstração.') {
  return h('p', { class: 'synthetic', text });
}

/** Canvas sized to its CSS box at device pixel ratio (max 2). Returns ctx and css size. */
export function fitCanvas(canvas) {
  const r = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const cw = Math.max(1, Math.round(r.width * dpr));
  const ch = Math.max(1, Math.round(r.height * dpr));
  if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w: r.width, h: r.height };
}

/** localStorage that never throws (blocked storage or corrupted JSON). */
export const storage = {
  get(k, fallback = null) { try { const v = localStorage.getItem(k); return v == null ? fallback : JSON.parse(v); } catch { return fallback; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* blocked */ } },
  remove(k) { try { localStorage.removeItem(k); } catch { /* blocked */ } },
};

export function css(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

/** Simple line/bar chart on a 2D canvas, theme-aware. */
export function chart(canvas, series, { bars = false, yMax, labels } = {}) {
  const { ctx, w, h: H } = fitCanvas(canvas);
  const pad = { l: 40, r: 10, t: 10, b: 22 };
  const all = series.flatMap((s) => s.data);
  const max = yMax ?? Math.max(1, ...all) * 1.1;
  const n = Math.max(...series.map((s) => s.data.length));
  const x = (i) => pad.l + (i / Math.max(n - (bars ? 0 : 1), 1)) * (w - pad.l - pad.r);
  const y = (v) => H - pad.b - (v / max) * (H - pad.t - pad.b);
  ctx.clearRect(0, 0, w, H);
  ctx.font = '11px Manrope, system-ui, sans-serif';
  ctx.fillStyle = css('--muted');
  ctx.strokeStyle = 'rgba(255,255,255,.08)';
  for (let g = 0; g <= 4; g++) {
    const v = (max * g) / 4;
    ctx.beginPath(); ctx.moveTo(pad.l, y(v)); ctx.lineTo(w - pad.r, y(v)); ctx.stroke();
    ctx.fillText(fmt(v, v < 10 ? 1 : 0), 4, y(v) + 4);
  }
  if (labels) labels.forEach((l, i) => l && ctx.fillText(l, x(i), H - 6));
  series.forEach((s) => {
    ctx.strokeStyle = ctx.fillStyle = s.color;
    if (bars) {
      const bw = ((w - pad.l - pad.r) / n) * 0.7;
      s.data.forEach((v, i) => ctx.fillRect(x(i), y(v), bw, H - pad.b - y(v)));
    } else {
      ctx.lineWidth = 2;
      ctx.setLineDash(s.dash || []);
      ctx.beginPath();
      s.data.forEach((v, i) => (i ? ctx.lineTo(x(i), y(v)) : ctx.moveTo(x(i), y(v))));
      ctx.stroke();
      ctx.setLineDash([]);
    }
  });
}

/** URL of a file at the site root, also from pages in subfolders (they declare <meta name="site-root">). */
export function siteUrl(path) {
  const root = document.querySelector('meta[name="site-root"]')?.content || './';
  return new URL(path, new URL(root, document.baseURI)).href;
}
