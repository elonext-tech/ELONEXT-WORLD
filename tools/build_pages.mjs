/**
 * Post-build step: department pages, sitemap and the version file.
 * Run after `vite build` (npm run build does both).
 */
import { mkdirSync, writeFileSync, readFileSync, readdirSync } from 'node:fs';
import { regions, departmentPage, SITE, labs, pkg } from './templates.mjs';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const dist = new URL('../dist/', import.meta.url);
const css = readdirSync(new URL('assets/', dist)).find((f) => /^main-.*\.css$/.test(f) || /^index-.*\.css$/.test(f));
if (!css) throw new Error('main stylesheet not found in dist/assets');

const head = ({ title, description, path }) => `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'">
<meta name="referrer" content="strict-origin-when-cross-origin">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${SITE}${path}">
<meta property="og:type" content="website"><meta property="og:locale" content="pt_BR">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${SITE}${path}"><meta property="og:image" content="${SITE}og.png">
<meta name="theme-color" content="#03050b">
<link rel="icon" href="../../favicon.svg" type="image/svg+xml">
<link rel="preload" href="../../fonts/manrope-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="../../assets/${css}">`;

const urls = ['', 'privacidade.html'];
for (const r of regions()) {
  const dir = new URL(`departamentos/${r.id}/`, dist);
  mkdirSync(dir, { recursive: true });
  writeFileSync(new URL('index.html', dir), departmentPage(r, head));
  urls.push(`departamentos/${r.id}/`);
}
const today = new Date().toISOString().slice(0, 10);
writeFileSync(new URL('sitemap.xml', dist), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${SITE}${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`);
writeFileSync(new URL('version.json', dist), JSON.stringify({ version: pkg.version, labs_commit: labs.commit, built: today }) + '\n');
// Service worker cache name follows the build so old caches are dropped on deploy.
const sw = new URL('sw.js', dist);
// Precache only what the home page needs; 3D and demo chunks are cached when first used.
const assets = readdirSync(new URL('assets/', dist)).filter((f) => /^(main|preload-helper)-[\w-]+\.(js|css)$/.test(f));
writeFileSync(sw, readFileSync(sw, 'utf8')
  .replace('__VERSION__', `${pkg.version}-${labs.commit}-${Date.now().toString(36)}`)
  .replace('/*__PRECACHE__*/', assets.map((a) => `'./assets/${a}'`).join(', ')));
console.log(`built ${urls.length} pages, stylesheet ${css}`);
