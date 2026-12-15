/**
 * HTML fragments rendered at build time from src/data, so every department,
 * indicator and skill name is in the static HTML (SEO and no-JS visitors).
 * Shared by vite.config.js (index.html) and tools/build_pages.mjs (department pages).
 */
import { readFileSync } from 'node:fs';
import { REGIONS } from '../src/data/regions.js';

export const labs = JSON.parse(readFileSync(new URL('../src/data/labs.json', import.meta.url)));
export const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url)));
export const SITE = 'https://elonext-tech.github.io/ELONEXT-WORLD/';
export const REPO = 'https://github.com/elonext-tech/ELONEXT-WORLD';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const nf = (n, d = 0) => Number(n).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
const pad = (n) => String(n).padStart(2, '0');
const ROLE = { planner: 'Planejador', executor: 'Executor', auditor: 'Auditor' };

export function regions() {
  return REGIONS.map((r) => {
    const d = labs.departments.find((x) => x.id === r.id);
    if (!d) throw new Error(`department ${r.id} missing from labs.json`);
    // ids and hues go into attributes and URLs: accept only safe shapes.
    if (!/^[a-z0-9-]+$/.test(r.id) || !Number.isFinite(r.hue)) throw new Error(`unsafe region id or hue: ${r.id}`);
    return { ...r, ...d, n: d.order };
  });
}

export function coverage() {
  const rows = [];
  for (const r of regions()) {
    for (const s of r.skills) {
      const status = r.used.includes(s) ? 'usada' : r.shown.includes(s) ? 'demonstrada' : 'não se aplica';
      rows.push({ dept: r.id, deptName: r.name, skill: s, status });
    }
  }
  const total = (st) => rows.filter((x) => x.status === st).length;
  return { rows, used: total('usada'), shown: total('demonstrada'), na: total('não se aplica') };
}

export function vars() {
  const c = labs.counts;
  const cov = coverage();
  const q = labs.quality7 || {};
  return {
    own_skills: nf(c.own_skills), third_party: nf(c.third_party_skills), agents: nf(c.agents), departments: nf(c.departments),
    commands: nf(c.commands), plugins: nf(c.plugins), catalog_items: nf(c.catalog_items), python_tests: nf(c.python_tests),
    findings: nf(c.audit_findings), findings_fixed: nf(c.audit_findings_fixed), experimental: nf(labs.catalog_status.Experimental || 0),
    q7_mean: q.mean != null ? nf(q.mean, 1) : 'n/d', q7_min: q.min ?? 'n/d', q7_max: q.max ?? 'n/d',
    commit: labs.commit, commit_url: `${labs.source}/commit/${labs.commit}`, labs_date: labs.date, labs_url: labs.source,
    cov_used: cov.used, cov_shown: cov.shown, cov_na: cov.na, cov_total: cov.rows.length,
    temporary_profiles: nf(c.temporary_profiles ?? 0),
    lab_passed: Object.values(labs.testing_lab || {}).filter((x) => x === 'passed').length,
    lab_pending: Object.values(labs.testing_lab || {}).filter((x) => x !== 'passed').length,
    version: pkg.version, site: SITE, repo: REPO, year: new Date().getFullYear(),
  };
}

export function fill(html) {
  const v = vars();
  return html
    .replace(/<!--@departments-->/g, departmentCards())
    .replace(/<!--@labels-->/g, regionLabels())
    .replace(/<!--@demos-->/g, demoList())
    .replace(/<!--@lite-->/g, liteMap())
    .replace(/<!--@chapters-->/g, chapters())
    .replace(/<!--@atlas-->/g, atlas())
    .replace(/\{\{(\w+)\}\}/g, (m, k) => (k in v ? esc(v[k]) : m));
}

function departmentCards() {
  return regions().map((r) => `
      <li class="dept" style="--h:${r.hue}">
        <button type="button" class="dept-open" data-open="${r.id}">
          <span class="dept-n">${pad(r.n)}</span>
          <span class="dept-name">${esc(r.name)}</span>
          <span class="dept-place">${esc(r.place)}</span>
          <span class="dept-pitch">${esc(r.pitch)}</span>
          <span class="dept-demo"><svg aria-hidden="true" viewBox="0 0 16 16"><path d="M5 3l7 5-7 5z"/></svg>${esc(r.demo.title)}</span>
        </button>
        <a class="dept-page" href="departamentos/${r.id}/">Página do departamento</a>
      </li>`).join('');
}

function regionLabels() {
  return regions().map((r) => `<button type="button" class="region-label" data-region="${r.id}" data-open="${r.id}" style="--h:${r.hue}"><span>${pad(r.n)}</span>${esc(r.name)}</button>`).join('');
}

function liteMap() {
  return regions().map((r, i) => {
    const a = (i / 20) * Math.PI * 2 - Math.PI / 2;
    const rad = i % 2 ? 40 : 31;
    return `<button type="button" class="lite-node" data-open="${r.id}" style="--h:${r.hue};left:${(50 + Math.cos(a) * rad).toFixed(2)}%;top:${(50 + Math.sin(a) * rad).toFixed(2)}%"><span>${pad(r.n)}</span>${esc(r.name)}</button>`;
  }).join('');
}

/** Concept B: one chapter per department, readable without JavaScript. */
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

/** Concept A: the department list that drives the 3D atlas (and replaces it without WebGL). */
function atlas() {
  return regions().map((r) => `<li><button type="button" class="atlas-item" data-go="${r.id}" style="--h:${r.hue}"><span>${pad(r.n)}</span>${esc(r.name)}</button></li>`).join('');
}

function demoList() {
  return regions().map((r) => `
      <li><button type="button" class="demo-item" data-open="${r.id}" data-demo="1" style="--h:${r.hue}">
        <span class="dept-n">${pad(r.n)}</span><strong>${esc(r.demo.title)}</strong><span>${esc(r.demo.text)}</span><em>${esc(r.name)}</em>
      </button></li>`).join('');
}

/** Full static page for one department (SEO, sharing and no-JS reading). */
export function departmentPage(r, head) {
  const list = (xs) => xs.map((s) => `<li><code>${esc(s)}</code>${r.used.includes(s) ? ' <span class="tag used">usada no site</span>' : r.shown.includes(s) ? ' <span class="tag shown">demonstrada</span>' : ''}</li>`).join('');
  const all = regions();
  const prev = all[(r.n + 18) % 20];
  const next = all[r.n % 20];
  return `<!doctype html>
<html lang="pt-BR">
<head>
${head({ title: `${r.name} · EloNext World`, description: `${r.place}. ${r.pitch}`, path: `departamentos/${r.id}/` })}
</head>
<body class="page" style="--h:${r.hue}">
<a class="skip" href="#conteudo">Ir para o conteúdo</a>
<header class="topbar"><a class="brand" href="../../"><img src="../../logo.svg" alt="" width="28" height="28"><span>EloNext <b>World</b></span></a>
<nav aria-label="Navegação"><a href="../../#departamentos">Departamentos</a><a href="../../#regiao/${r.id}">Abrir no mundo 3D</a></nav></header>
<main id="conteudo" class="wrap doc">
<p class="eyebrow">Região ${pad(r.n)} · ${esc(r.place)}</p>
<h1>${esc(r.name)}</h1>
<p class="lead">${esc(r.pitch)}</p>
<h2>Capacidades</h2><ul>${r.capabilities.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
<h2>Demonstração</h2><p><strong>${esc(r.demo.title)}.</strong> ${esc(r.demo.text)}</p>
<p><a class="btn" href="../../#regiao/${r.id}">Abrir a demonstração</a></p>
<h2>Agentes do departamento</h2>
<ul>${Object.entries(r.agents).map(([role, name]) => `<li>${ROLE[role] ?? role}: <code>${esc(name)}</code></li>`).join('')}</ul>
<h2>Skills do AI-LABS (${r.skills.length})</h2>
<ul class="cols">${list(r.skills)}</ul>
<p class="note">Fonte: catálogo do <a href="${labs.source}">EloNext AI-LABS</a>, commit <a href="${labs.source}/commit/${labs.commit}">${labs.commit}</a>. Skills listadas por nome; o conteúdo delas fica no AI-LABS.${r.regulated ? ' Área regulada: decisões finais exigem profissional responsável.' : ''}</p>
<nav class="pager" aria-label="Outros departamentos"><a href="../${prev.id}/">← ${esc(prev.name)}</a><a href="../${next.id}/">${esc(next.name)} →</a></nav>
</main>
<footer class="footer wrap"><span>Desenvolvido por EloNext</span><a href="../../privacidade.html">Privacidade</a></footer>
</body>
</html>
`;
}
