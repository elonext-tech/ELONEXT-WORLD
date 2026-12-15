/**
 * HTML fragments rendered at build time from src/data, so every department,
 * indicator and skill name is in the static HTML (SEO and no-JS visitors).
 * Shared by vite.config.js (index.html) and tools/build_pages.mjs (department pages).
 */
import { readFileSync } from 'node:fs';
import { REGIONS } from '../src/data/regions.js';
import { SOLUTIONS } from '../src/data/solutions.js';
import { PROJECTS } from '../src/data/projects.js';

export const labs = JSON.parse(readFileSync(new URL('../src/data/labs.json', import.meta.url)));
export const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url)));
export const SITE = 'https://elonext-tech.github.io/ELONEXT-WORLD/';
export const REPO = 'https://github.com/elonext-tech/ELONEXT-WORLD';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const nf = (n, d = 0) => Number(n).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
const pad = (n) => String(n).padStart(2, '0');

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
    .replace(/<!--@areas-->/g, () => areas())
    .replace(/<!--@projects-->/g, () => vars_(projects()))
    .replace(/<!--@demolist-->/g, () => demoList())
    .replace(/\{\{(\w+)\}\}/g, (m, k) => (k in v ? esc(v[k]) : m));
}

function solutions() {
  return SOLUTIONS.map((s, i) => `
      <li class="solution" id="solucao-${esc(s.id)}">
        <span class="solution-n">${pad(i + 1)}</span>
        <h3>${esc(s.title)}</h3>
        <p>${esc(s.text)}</p>
      </li>`).join('');
}

/** The departments as plain links to their static pages, ordered by solution line. */
function areas() {
  const byId = Object.fromEntries(regions().map((r) => [r.id, r]));
  return SOLUTIONS.flatMap((s) => s.departments).map((id) => `
      <li><a href="departamentos/${esc(id)}/"><span class="area-name">${esc(byId[id].name)}</span><span class="area-text">${esc(byId[id].pitch)}</span></a></li>`).join('');
}

function projects() {
  return PROJECTS.map((p) => `
      <article class="project" aria-labelledby="proj-${esc(p.id)}">
        <figure class="project-media"><img src="${esc(p.image)}" alt="${esc(p.alt)}" width="1600" height="1000" loading="lazy" decoding="async"></figure>
        <h3 id="proj-${esc(p.id)}">${esc(p.title)}</h3>
        <p>${esc(p.text)}</p>
        <a class="btn ghost" href="${esc(p.href)}">${esc(p.action)}</a>
      </article>`).join('');
}

/** Technical area: one demo per department, opened in a dialog. */
function demoList() {
  return regions().map((r) => `
      <li style="--h:${Number(r.hue)}">
        <button type="button" class="demo-open" data-open="${esc(r.id)}"><span class="area-name">${esc(r.demo.title)}</span><span class="area-text">${esc(r.name)}</span></button>
      </li>`).join('');
}

/** Full static page for one department (SEO, sharing and no-JS reading). */
export function departmentPage(r, head) {
  const all = regions();
  const prev = all[(r.n - 2 + all.length) % all.length];
  const next = all[r.n % all.length];
  return `<!doctype html>
<html lang="pt-BR">
<head>
${head({ title: `${r.name} · EloNext Tech`, description: r.pitch, path: `departamentos/${r.id}/` })}
</head>
<body class="page" style="--h:${r.hue}">
<a class="skip" href="#conteudo">Ir para o conteúdo</a>
<header class="topbar"><a class="brand" href="../../"><img src="../../logo.svg" alt="" width="28" height="28"><span>EloNext</span></a>
<nav aria-label="Navegação"><a href="../../#areas">Áreas de atuação</a><a href="../../#projetos">Projetos</a><a href="../../#contato">Contato</a></nav></header>
<main id="conteudo" class="wrap doc">
<p class="eyebrow">Área de atuação ${pad(r.n)}</p>
<h1>${esc(r.name)}</h1>
<p class="lead">${esc(r.pitch)}</p>
<h2>Capacidades</h2><ul>${r.capabilities.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
<h2>Demonstração</h2><p><strong>${esc(r.demo.title)}.</strong> ${esc(r.demo.text)}</p>
<p class="actions"><a class="btn" href="../../demonstracoes/#regiao/${r.id}">Abrir a demonstração</a> <a class="btn ghost" href="../../#contato">Falar com a EloNext</a></p>
${r.regulated ? '<p class="note">Área regulada: decisões finais exigem um profissional habilitado.</p>' : ''}
<nav class="pager" aria-label="Outras áreas"><a href="../${prev.id}/">← ${esc(prev.name)}</a><a href="../${next.id}/">${esc(next.name)} →</a></nav>
</main>
<footer class="footer wrap doc-foot"><span>© ${new Date().getFullYear()} EloNext Tech</span><a href="../../privacidade.html">Privacidade</a></footer>
</body>
</html>
`;
}
