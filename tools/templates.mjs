/**
 * HTML fragments rendered at build time from src/data, so every department,
 * indicator and skill name is in the static HTML (SEO and no-JS visitors).
 * Shared by vite.config.js (index.html) and tools/build_pages.mjs (department pages).
 */
import { readFileSync } from 'node:fs';
import { REGIONS } from '../src/data/regions.js';
import { SOLUTIONS, PROCESS } from '../src/data/solutions.js';
import { PROJECTS } from '../src/data/projects.js';

export const labs = JSON.parse(readFileSync(new URL('../src/data/labs.json', import.meta.url)));
export const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url)));
export const SITE = 'https://elonext-tech.github.io/ELONEXT-WORLD/';
export const REPO = 'https://github.com/elonext-tech/ELONEXT-WORLD';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const nf = (n, d = 0) => Number(n).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
const pad = (n) => String(n).padStart(2, '0');
const ROLE = { planner: 'Planejamento', executor: 'Execução', auditor: 'Revisão independente' };

export function regions() {
  return REGIONS.map((r) => {
    const d = labs.departments.find((x) => x.id === r.id);
    if (!d) throw new Error(`department ${r.id} missing from labs.json`);
    // ids and hues go into attributes and URLs: accept only safe shapes.
    if (!/^[a-z0-9-]+$/.test(r.id) || !Number.isFinite(r.hue)) throw new Error(`unsafe region id or hue: ${r.id}`);
    return { ...r, ...d, n: d.order };
  });
}

export function vars() {
  const c = labs.counts;
  return {
    own_skills: nf(c.own_skills), third_party: nf(c.third_party_skills), agents: nf(c.agents), departments: nf(c.departments),
    commands: nf(c.commands), plugins: nf(c.plugins), catalog_items: nf(c.catalog_items), python_tests: nf(c.python_tests),
    commit: labs.commit, commit_url: `${labs.source}/commit/${labs.commit}`, labs_date: labs.date, labs_url: labs.source,
    temporary_profiles: nf(c.temporary_profiles ?? 0),
    central_functions: nf(c.central_functions ?? 6),
    version: pkg.version, site: SITE, repo: REPO, year: new Date().getFullYear(),
  };
}

export function fill(html) {
  const v = vars();
  const vars_ = (t) => t.replace(/\{\{(\w+)\}\}/g, (m, k) => (k in v ? esc(v[k]) : m));
  return html
    .replace(/<!--@solutions-->/g, () => solutions())
    .replace(/<!--@process-->/g, () => process())
    .replace(/<!--@projects-->/g, () => vars_(projects()))
    .replace(/<!--@departments-->/g, () => departmentIndex())
    .replace(/<!--@atlas-->/g, () => atlas())
    .replace(/<!--@chapters-->/g, () => chapters())
    .replace(/\{\{(\w+)\}\}/g, (m, k) => (k in v ? esc(v[k]) : m));
}

/** Small line glyph per department shape (24×24, stroke only). */
const GLYPH = {
  icosa: 'M12 3l8 5v8l-8 5-8-5V8z M4 8l8 4 8-4 M12 12v9',
  box: 'M5 7l7-4 7 4v10l-7 4-7-4z M5 7l7 4 7-4 M12 11v10',
  octa: 'M12 2l8 10-8 10-8-10z M4 12h16',
  dodeca: 'M12 3l8 6-3 10H7L4 9z M12 8l4 3-1.5 5h-5L8 11z',
  torus: 'M3 12a9 5 0 1 0 18 0a9 5 0 1 0-18 0 M9 12a3 1.5 0 1 0 6 0a3 1.5 0 1 0-6 0',
  knot: 'M6 16c-4-4 2-12 6-8s10-4 6 4-10 4-6-4 8-6 6 2',
  cylinder: 'M5 6a7 3 0 1 0 14 0a7 3 0 1 0-14 0 M5 6v12a7 3 0 0 0 14 0V6',
  capsule: 'M8 8a4 4 0 0 1 8 0v8a4 4 0 0 1-8 0z',
  prism: 'M12 3l9 16H3z M12 3v16',
  tower: 'M9 3h6l3 18H6z M7.5 12h9',
  coin: 'M4 12a8 8 0 1 0 16 0a8 8 0 1 0-16 0 M8 12a4 4 0 1 0 8 0a4 4 0 1 0-8 0',
  cloud: 'M7 18a4 4 0 0 1 0-8 6 6 0 0 1 11 2 3 3 0 0 1 0 6z',
  bars: 'M5 20V13 M12 20V8 M19 20V4 M3 20h18',
  stack: 'M4 8l8-4 8 4-8 4z M4 12l8 4 8-4 M4 16l8 4 8-4',
  grid: 'M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z',
  rings: 'M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0 M3 12a9 3.5 0 1 0 18 0a9 3.5 0 1 0-18 0',
  gear: 'M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8 M12 2v3 M12 19v3 M2 12h3 M19 12h3 M5 5l2 2 M17 17l2 2 M5 19l2-2 M17 7l2-2',
  shield: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z',
  book: 'M12 6c-2-2-6-2-8-1v14c2-1 6-1 8 1 2-2 6-2 8-1V5c-2-1-6-1-8 1z M12 6v14',
  beacon: 'M12 3a3 3 0 1 0 0 6a3 3 0 1 0 0-6 M9 9l-3 12h12L15 9',
};
const glyph = (shape) => `<svg class="glyph" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${GLYPH[shape] || GLYPH.octa}"/></svg>`;

function solutions() {
  const byId = Object.fromEntries(regions().map((r) => [r.id, r]));
  return SOLUTIONS.map((s, i) => `
      <li class="solution" id="solucao-${esc(s.id)}">
        <span class="solution-n">${pad(i + 1)}</span>
        <div class="solution-body">
          <h3>${esc(s.title)}</h3>
          <p>${esc(s.text)}</p>
          <ul class="solution-deps" aria-label="Departamentos envolvidos">${s.departments.map((id) => `<li><button type="button" data-open="${esc(id)}" style="--h:${Number(byId[id].hue)}">${glyph(byId[id].shape)}${esc(byId[id].name)}</button></li>`).join('')}</ul>
        </div>
      </li>`).join('');
}

function process() {
  return PROCESS.map(([t, d], i) => `<li><span class="step-n">${pad(i + 1)}</span><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join('');
}

function projects() {
  return PROJECTS.map((p, i) => `
      <article class="case${i % 2 ? ' flip' : ''}" aria-labelledby="case-${esc(p.id)}">
        <figure class="case-media"><img src="${esc(p.image)}" alt="${esc(p.alt)}" width="1600" height="1000" loading="lazy" decoding="async"></figure>
        <div class="case-text">
          <p class="case-n">${pad(i + 1)} / ${pad(PROJECTS.length)}</p>
          <h3 id="case-${esc(p.id)}">${esc(p.title)}</h3>
          <dl>
            <div><dt>Problema</dt><dd>${esc(p.problem)}</dd></div>
            <div><dt>Objetivo</dt><dd>${esc(p.goal)}</dd></div>
            <div><dt>Solução</dt><dd>${esc(p.solution)}</dd></div>
            <div><dt>Tecnologia</dt><dd>${p.tech.map(esc).join(' · ')}</dd></div>
            <div><dt>Resultado</dt><dd>${esc(p.result)}</dd></div>
          </dl>
          <p class="case-links">${p.links.map(([l, href]) => `<a href="${esc(href)}">${esc(l)}</a>`).join('')}</p>
        </div>
      </article>`).join('');
}

function departmentIndex() {
  return regions().map((r) => `
      <li class="dept" style="--h:${Number(r.hue)}">
        <button type="button" class="dept-open" data-open="${esc(r.id)}">
          ${glyph(r.shape)}
          <span class="dept-n">${pad(r.n)}</span>
          <span class="dept-name">${esc(r.name)}</span>
          <span class="dept-demo">${esc(r.demo.title)}</span>
        </button>
        <a class="dept-page" href="departamentos/${esc(r.id)}/" aria-label="Página de ${esc(r.name)}">Página</a>
      </li>`).join('');
}

/** Concept B preview: one chapter per department. */
function chapters() {
  const all = regions();
  return all.map((r, i) => `
      <article class="chapter" data-index="${i}" style="--h:${r.hue}" aria-labelledby="ch-${r.id}">
        <p class="ch-n"><span>${pad(r.n)}</span> / ${all.length} · ${esc(r.place)}</p>
        <h3 id="ch-${r.id}">${esc(r.name)}</h3>
        <p class="ch-pitch">${esc(r.pitch)}</p>
        <ul class="ch-caps">${r.capabilities.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
        <p class="ch-meta">${r.skills.length} skills · ${Object.keys(r.agents).length} agentes · ${(r.profiles || []).length} perfis temporários</p>
        <div class="ch-actions"><button type="button" class="btn" data-open="${r.id}">${esc(r.demo.title)}</button><a href="../departamentos/${r.id}/">Página do departamento</a></div>
      </article>`).join('');
}

/** The department list that drives the 3D atlas (and replaces it without WebGL). */
function atlas() {
  return regions().map((r) => `<li><button type="button" class="atlas-item" data-go="${esc(r.id)}" style="--h:${Number(r.hue)}"><span>${pad(r.n)}</span>${esc(r.name)}</button></li>`).join('');
}

/** Full static page for one department (SEO, sharing and no-JS reading). */
export function departmentPage(r, head) {
  const list = (xs) => xs.map((s) => `<li><code>${esc(s)}</code></li>`).join('');
  const all = regions();
  const prev = all[(r.n - 2 + all.length) % all.length];
  const next = all[r.n % all.length];
  return `<!doctype html>
<html lang="pt-BR">
<head>
${head({ title: `${r.name} · EloNext Tech`, description: `${r.place}. ${r.pitch}`, path: `departamentos/${r.id}/` })}
</head>
<body class="page" style="--h:${r.hue}">
<a class="skip" href="#conteudo">Ir para o conteúdo</a>
<header class="topbar"><a class="brand" href="../../"><img src="../../logo.svg" alt="" width="28" height="28"><span>EloNext</span></a>
<nav aria-label="Navegação"><a href="../../#departamentos">Departamentos</a><a href="../../#regiao/${r.id}">Ver no universo 3D</a><a href="../../#contato">Fale com a EloNext</a></nav></header>
<main id="conteudo" class="wrap doc">
<p class="eyebrow">Departamento ${pad(r.n)} · ${esc(r.place)}</p>
<h1>${esc(r.name)}</h1>
<p class="lead">${esc(r.pitch)}</p>
<h2>Capacidades</h2><ul>${r.capabilities.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
<h2>Demonstração</h2><p><strong>${esc(r.demo.title)}.</strong> ${esc(r.demo.text)}</p>
<p><a class="btn" href="../../#regiao/${r.id}">Abrir a demonstração</a></p>
<h2>Agentes do departamento</h2>
<ul>${Object.entries(r.agents).map(([role, name]) => `<li>${ROLE[role] ?? role}: <code>${esc(name)}</code></li>`).join('')}</ul>
<h2>Skills do AI-LABS (${r.skills.length})</h2>
<ul class="cols">${list(r.skills)}</ul>
<p class="note">Fonte: catálogo do <a href="${labs.source}">EloNext AI-LABS</a>, commit <a href="${labs.source}/commit/${labs.commit}">${labs.commit}</a>. Skills listadas por nome; o conteúdo delas fica no AI-LABS.${r.regulated ? ' Área regulada: decisões finais exigem um profissional habilitado.' : ''}</p>
<nav class="pager" aria-label="Outros departamentos"><a href="../${prev.id}/">← ${esc(prev.name)}</a><a href="../${next.id}/">${esc(next.name)} →</a></nav>
</main>
<footer class="footer wrap doc-foot"><span>© ${new Date().getFullYear()} EloNext Tech</span><a href="../../privacidade.html">Privacidade</a></footer>
</body>
</html>
`;
}
