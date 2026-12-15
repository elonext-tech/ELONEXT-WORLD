/**
 * End-to-end suite for EloNext World. Serves dist/ under /ELONEXT-WORLD/ (the
 * GitHub Pages path) and drives real browsers with Playwright.
 *
 *   node tests/e2e/run.mjs                 chromium only
 *   BROWSERS=chromium,firefox,webkit node tests/e2e/run.mjs
 *   PORTFOLIO=1 node tests/e2e/run.mjs     also writes public/portfolio/*.jpg
 *   CHROMIUM_PATH=/path/to/chrome          use a preinstalled Chromium
 *
 * Writes test-results/report.json, test-results/summary.md and screenshots.
 * Exit code 1 when any test fails.
 */
import http from 'node:http';
import { readFile, mkdir, writeFile, stat } from 'node:fs/promises';
import { readFileSync, readdirSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import playwright from 'playwright';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const DIST = join(ROOT, 'dist');
const OUT = join(ROOT, 'test-results');
const BASE = '/ELONEXT-WORLD/';
const AXE = readFileSync(join(ROOT, 'node_modules/axe-core/axe.min.js'), 'utf8');
const IDS = ['ai', 'software', 'frontend', 'backend', 'database', 'design', 'graphics', 'mobile', 'security', 'cloud', 'communication', 'games', 'automation', 'quality', 'delivery', 'education', 'marketing', 'business', 'data', 'finance'];
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.xml': 'application/xml', '.txt': 'text/plain' };
// Driver chatter from software rendering, not page errors.
const NOISE = /Blocked script execution in 'about:srcdoc'|Service worker is disabled because the context is sandboxed|GL Driver Message|GPU stall|No available adapters|WebGL: INVALID|Automatic fallback to software WebGL|CONTEXT_LOST|WebGPU/i;

/* ---------- static server ---------- */
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  if (!url.pathname.startsWith(BASE)) { res.writeHead(302, { Location: BASE }); return res.end(); }
  let path = normalize(decodeURIComponent(url.pathname.slice(BASE.length))).replace(/^(\.\.[/\\])+/, '');
  let file = join(DIST, path);
  try { if ((await stat(file)).isDirectory()) file = join(file, 'index.html'); } catch { /* 404 below */ }
  try {
    const body = await readFile(file);
    res.writeHead(200, { 'Content-Type': TYPES[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(body);
  } catch {
    res.writeHead(404, { 'Content-Type': TYPES['.html'] });
    res.end(await readFile(join(DIST, '404.html')).catch(() => 'not found'));
  }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const ORIGIN = `http://localhost:${server.address().port}`;
const SITE = ORIGIN + BASE;

/* ---------- tiny harness ---------- */
const results = [];
const metrics = {};
let current = '';
async function test(name, fn) {
  const t0 = Date.now();
  try {
    await fn();
    results.push({ browser: current, name, ok: true, ms: Date.now() - t0 });
    console.log(`  ✓ ${name} (${Date.now() - t0} ms)`);
  } catch (e) {
    results.push({ browser: current, name, ok: false, ms: Date.now() - t0, error: String(e?.stack || e).slice(0, 1500) });
    console.log(`  ✗ ${name}\n    ${String(e?.message || e).split('\n').slice(0, 6).join('\n    ')}`);
  }
}
const assert = (cond, msg) => { if (!cond) throw new Error(msg); };

async function newPage(browser, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block', ...opts });
  const page = await ctx.newPage();
  page.errors = [];
  page.external = [];
  page.on('pageerror', (e) => { if (!/Service worker is disabled because the context is sandboxed/i.test(e.message)) page.errors.push(`pageerror: ${e.message}`); });
  page.on('console', (m) => { if (m.type() === 'error' && !NOISE.test(m.text())) page.errors.push(`console: ${m.text()}`); });
  page.on('request', (r) => { const u = r.url(); if (!u.startsWith(ORIGIN) && !u.startsWith('data:') && !u.startsWith('blob:') && !u.startsWith('about:')) page.external.push(u); });
  return page;
}

async function axe(page, label) {
  await page.addScriptTag({ content: AXE });
  const r = await page.evaluate(async () => window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] }, resultTypes: ['violations'] }));
  const bad = r.violations.filter((v) => ['serious', 'critical'].includes(v.impact));
  metrics[`axe_${current}_${label}`] = { violations: r.violations.map((v) => `${v.id}(${v.impact}, ${v.nodes.length})`) };
  assert(!bad.length, `${label}: ${bad.map((v) => `${v.id} → ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`).join('; ')}`);
}

const shot = (page, name, opts = {}) => page.screenshot({ path: join(OUT, `${current}-${name}.png`), ...opts });

/* ---------- suites ---------- */
async function suite(browserName) {
  current = browserName;
  console.log(`\n${browserName}`);
  const launchOpts = browserName === 'chromium'
    ? { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-precise-memory-info'], executablePath: process.env.CHROMIUM_PATH || undefined }
    : {};
  const browser = await playwright[browserName].launch(launchOpts);
  const isChromium = browserName === 'chromium';

  await test('home loads without errors or external requests', async () => {
    const page = await newPage(browser);
    await page.goto(SITE + '?semintro', { waitUntil: 'load' });
    await page.waitForTimeout(2500);
    assert((await page.title()).includes('EloNext'), 'title');
    assert(await page.locator('h1').isVisible(), 'h1 visible');
    assert((await page.locator('.dept').count()) === 20, 'expected 20 department cards');
    assert((await page.locator('.solution').count()) === 5, 'expected 5 solution lines');
    assert((await page.locator('.case').count()) === 4, 'expected 4 projects');
    for (const c of await page.locator('.case').all()) {
      const t = (await c.textContent()) || '';
      for (const k of ['Problema', 'Objetivo', 'Solução', 'Tecnologia', 'Resultado']) assert(t.includes(k), `project without ${k}`);
    }
    assert((await page.locator('.atlas-item').count()) === 21, 'atlas should list the core and 20 departments');
    const html = await page.content();
    assert(!/\{\{\s*[a-z_]+\s*\}\}/.test(html), 'template variable exposed');
    assert(!page.errors.length, page.errors.join('\n'));
    assert(!page.external.length, `external requests: ${page.external.join(', ')}`);
    const mode = await page.evaluate(() => document.documentElement.dataset.mode);
    metrics[`mode_${browserName}`] = mode;
    await shot(page, 'home');
    await page.context().close();
  });

  await test('all internal links resolve', async () => {
    const page = await newPage(browser);
    const pages = ['', 'privacidade.html', 'universo/', 'conceito-a/', 'conceito-b/', ...IDS.map((i) => `departamentos/${i}/`)];
    const seen = new Set();
    for (const p of pages) {
      const res = await page.goto(SITE + p + (p ? '' : '?semintro'));
      assert(res.status() === 200, `${p} → ${res.status()}`);
      const links = await page.$$eval('a[href]', (as) => as.map((a) => a.href));
      for (const l of links) {
        const u = new URL(l);
        if (u.origin !== ORIGIN || seen.has(u.pathname)) continue;
        seen.add(u.pathname);
        const r = await page.request.get(u.origin + u.pathname);
        assert(r.status() === 200, `${p}: ${u.pathname} → ${r.status()}`);
      }
      if (p === '') {
        const anchors = await page.$$eval('a[href^="#"]', (as) => as.map((a) => a.getAttribute('href')).filter((h) => h.length > 1 && !h.startsWith('#regiao/')));
        for (const a of anchors) assert(await page.$(a), `missing anchor target ${a}`);
      }
    }
    metrics.internal_links_checked = seen.size;
    assert(!page.errors.length, page.errors.join('\n'));
    await page.context().close();
  });

  await test('every region opens, mounts its demo and closes with Escape', async () => {
    const page = await newPage(browser);
    // Light mode keeps this functional check fast on software rendering; the 3D path is covered below.
    await page.goto(SITE + '?modo=leve');
    for (const id of IDS) {
      const btn = page.locator(`.dept-open[data-open="${id}"]`);
      await btn.scrollIntoViewIfNeeded();
      await btn.click();
      await page.waitForSelector('#region[open]');
      await page.waitForFunction(() => { const d = document.querySelector('#region .demo'); return d && !d.hasAttribute('aria-busy'); }, null, { timeout: 15000 });
      const failed = await page.locator('#region .demo .bad', { hasText: 'Não foi possível' }).count();
      assert(!failed, `${id}: demo failed to load`);
      assert(page.url().endsWith(`#regiao/${id}`), `${id}: hash not set`);
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => !document.querySelector('#region').open);
      const focused = await page.evaluate(() => document.activeElement?.dataset?.open);
      assert(focused === id, `${id}: focus did not return to the opener (got ${focused})`);
    }
    assert(!page.errors.length, page.errors.join('\n'));
    await page.context().close();
  });

  await test('demos produce correct results', async () => {
    const page = await newPage(browser, { permissions: isChromium ? ['clipboard-read', 'clipboard-write'] : [] });
    const open = async (id) => {
      await page.goto(`${SITE}?modo=leve#regiao/${id}`);
      await page.waitForFunction(() => { const d = document.querySelector('#region .demo'); return d && !d.hasAttribute('aria-busy'); }, null, { timeout: 15000 });
    };
    const text = (sel) => page.locator(`#region ${sel}`).first().innerText();
    await open('ai');
    await page.locator('#region .chip', { hasText: 'fluxo de caixa' }).click();
    assert((await text('.route')).includes('Gestão financeira'), 'router: finance not first');
    await open('software');
    await page.locator('#region .chip', { hasText: 'Criar um ciclo' }).click();
    assert((await text('.bad')).includes('Ciclo detectado'), 'graph: cycle not detected');
    await open('frontend');
    const rows = await page.locator('#region .vrow').count();
    assert(rows > 0 && rows < 40, `virtual list rendered ${rows} rows`);
    await open('backend');
    await page.locator('#region .chip', { hasText: 'Enviar 8' }).click();
    const log = await text('.log');
    assert(log.includes('→ 201') && log.includes('→ 429'), 'api: expected 201 and 429');
    await open('database');
    await page.locator('#region .btn', { hasText: 'Medir' }).click();
    await page.waitForSelector('#region .demo p.ok', { timeout: 20000 });
    metrics[`db_${browserName}`] = await text('.demo p.ok');
    await open('design');
    assert(/\d,\d\d : 1/.test(await text('.big')), 'contrast ratio missing');
    await open('security');
    assert((await text('pre.code')).includes('&lt;img'), 'escape output missing');
    assert((await page.locator('#region iframe[sandbox=""]').count()) === 1, 'sandbox iframe missing');
    await open('cloud');
    assert((await text('.demo')).includes('requisições perdidas'), 'autoscale summary missing');
    await open('games');
    await page.locator('#region .btn', { hasText: 'Iniciar' }).click();
    await page.keyboard.down('ArrowLeft');
    await page.waitForTimeout(800);
    await page.keyboard.up('ArrowLeft');
    assert(/Pontos \d+|Fim de jogo/.test(await text('.hud')), 'game HUD not updating');
    await open('automation');
    await page.locator('#region .btn', { hasText: 'Executar' }).click();
    await page.locator('#region .gate .btn', { hasText: 'Aprovar' }).click({ timeout: 10000 });
    await page.waitForSelector('#region .log li:has-text("Concluído")', { timeout: 10000 });
    await open('quality');
    assert(/^(\d+)\/\1 aprovados/.test(await text('.big')), `in-browser tests: ${await text('.big')}`);
    await open('delivery');
    assert((await text('.demo')).includes('85% em'), 'forecast missing');
    await page.locator('#region button[aria-label^="Mover \\"Testes"]').first().click();
    await page.locator('#region button[aria-label^="Mover \\"Revisar"]').first().click();
    assert((await text('.demo')).includes('Limite de WIP'), 'WIP limit not enforced');
    await open('education');
    await page.locator('#region .option').first().click();
    assert((await text('.quiz')).includes('Próxima revisão'), 'quiz feedback missing');
    await open('marketing');
    assert((await text('output')).includes('utm_campaign=lancamento-elonext-world'), 'utm url missing');
    await open('business');
    assert(/NPS -?\d+/.test(await text('.big')), 'NPS missing');
    await open('data');
    assert((await text('.demo')).includes('R²'), 'regression missing');
    await open('finance');
    assert((await text('.kpis')).includes('VPL') && (await text('.table')).includes('SAC'), 'finance output missing');
    await open('mobile');
    assert((await text('.table')).includes('Densidade de pixels'), 'device table missing');
    await open('communication');
    await page.locator('#region .btn', { hasText: 'Tocar' }).click();
    await page.waitForTimeout(400);
    await page.locator('#region .btn', { hasText: 'Parar' }).click();
    assert(!page.errors.length, page.errors.join('\n'));
    await page.context().close();
  });

  await test('keyboard: skip link, region labels and dialog focus', async () => {
    const page = await newPage(browser);
    await page.goto(SITE + '?semintro');
    await page.keyboard.press('Tab');
    assert(await page.evaluate(() => document.activeElement.classList.contains('skip')), 'first Tab should reach the skip link');
    await page.keyboard.press('Enter');
    assert(page.url().endsWith('#conteudo'), 'skip link did not move to main');
    const b = page.locator('.dept-open[data-open="finance"]');
    await b.focus();
    await page.keyboard.press('Enter');
    await page.waitForSelector('#region[open]');
    assert(await page.evaluate(() => document.activeElement.id === 'region-close'), 'focus should move into the dialog');
    await page.context().close();
  });

  for (const [w, h] of [[320, 640], [360, 740], [390, 844], [768, 1024], [1024, 768], [1440, 900], [1920, 1080]]) {
    await test(`responsive ${w}×${h}: no horizontal overflow`, async () => {
      const page = await newPage(browser, { viewport: { width: w, height: h }, hasTouch: w < 800, isMobile: isChromium && w < 800 });
      for (const p of ['?semintro', 'universo/?modo=leve', 'privacidade.html', 'departamentos/graphics/']) {
        await page.goto(SITE + p);
        await page.waitForTimeout(400);
        const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        assert(over <= 1, `${p}: page is ${over}px wider than the viewport`);
      }
      await page.goto(SITE + '?semintro#regiao/finance');
      await page.waitForSelector('#region[open]');
      await page.waitForTimeout(500);
      const dlg = await page.evaluate(() => { const r = document.querySelector('#region').getBoundingClientRect(); return { l: r.left, r: r.right }; });
      assert(dlg.l >= 0 && dlg.r <= w + 1, `dialog off screen at ${w}px`);
      if (w < 800) {
        await page.keyboard.press('Escape');
        await page.waitForFunction(() => !document.querySelector('#region').open);
        await page.locator('#menu').click();
        await page.locator('#nav a').first().waitFor({ state: 'visible', timeout: 3000 }).catch(() => {});
        assert(await page.locator('#nav a').first().isVisible(), 'mobile menu did not open');
      }
      await shot(page, `responsive-${w}`);
      await page.context().close();
    });
  }

  await test('accessibility (axe-core, WCAG 2.2 AA serious and critical)', async () => {
    // bypassCSP only so the axe script can be injected; the CSP itself is tested separately.
    const page = await newPage(browser, { bypassCSP: true });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(SITE + '?semintro');
    await page.waitForTimeout(800);
    await axe(page, 'home');
    await page.goto(SITE + '?modo=leve');
    await axe(page, 'home-lite');
    await page.goto(SITE + '?semintro#regiao/delivery');
    await page.waitForFunction(() => !document.querySelector('#region .demo')?.hasAttribute('aria-busy'));
    await axe(page, 'region-dialog');
    await page.goto(SITE + 'privacidade.html');
    await axe(page, 'privacy');
    await page.goto(SITE + 'universo/');
    await page.waitForFunction(() => document.documentElement.classList.contains('scene-ready') || document.documentElement.dataset.mode === 'leve', null, { timeout: 30000 });
    await axe(page, 'universe-page');
    await page.goto(SITE + 'departamentos/security/');
    await axe(page, 'department-page');
    await page.context().close();
  });

  await test('light mode and no-WebGL fallback keep all content', async () => {
    const page = await newPage(browser);
    await page.goto(SITE + '?modo=leve');
    assert(await page.evaluate(() => document.documentElement.dataset.mode) === 'lite', 'lite mode not applied');
    assert((await page.locator('.atlas-item').count()) === 21, 'lite mode should keep the 21 destinations');
    assert((await page.locator('.dept').count()) === 20, 'lite mode should keep the 20 departments');
    assert(!(await page.locator('#universe-canvas').isVisible()), 'universe canvas should be hidden in lite mode');
    assert(!(await page.locator('#hero-canvas').isVisible()), 'hero canvas should be hidden in lite mode');
    const atlas = page.locator('.atlas-item[data-go="graphics"]');
    await atlas.scrollIntoViewIfNeeded();
    await atlas.click();
    await page.waitForSelector('#region .demo .note');
    await shot(page, 'lite');
    await page.context().close();
    const p2 = await newPage(browser);
    await p2.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a); }; });
    await p2.goto(SITE);
    assert(await p2.evaluate(() => document.documentElement.dataset.mode) === 'lite', 'no-WebGL should fall back to lite mode');
    assert(await p2.locator('#mode').isDisabled(), 'mode toggle should be disabled without WebGL');
    assert(!p2.errors.length, p2.errors.join('\n'));
    await p2.context().close();
  });

  await test('security: CSP on every page, no inline scripts, no secrets in the build', async () => {
    const page = await newPage(browser);
    for (const p of ['', 'privacidade.html', 'departamentos/ai/', '404.html', 'universo/', 'conceito-a/', 'conceito-b/']) {
      await page.goto(SITE + p + (p ? '' : '?semintro'));
      const csp = await page.$eval('meta[http-equiv="Content-Security-Policy"]', (m) => m.content).catch(() => '');
      assert(/script-src 'self'(;|$)/.test(csp) && csp.includes("object-src 'none'"), `${p || 'home'}: strict script-src missing`);
      const inline = await page.$$eval('script:not([src])', (s) => s.filter((x) => x.type !== 'application/ld+json').length);
      assert(inline === 0, `${p || 'home'}: ${inline} inline scripts`);
    }
    const files = [];
    const walk = (d) => { for (const f of readdirSync(d, { withFileTypes: true })) { const p = join(d, f.name); if (f.isDirectory()) walk(p); else if (/\.(js|html|json|css|txt|xml)$/.test(f.name)) files.push(p); } };
    walk(DIST);
    const SECRET = /(gh[pousr]_[A-Za-z0-9]{30,}|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY|xox[baprs]-[A-Za-z0-9-]{10,}|AIza[0-9A-Za-z_-]{35})/;
    for (const f of files) assert(!SECRET.test(readFileSync(f, 'utf8')), `possible secret in ${f}`);
    metrics.files_scanned_for_secrets = files.length;
    await page.context().close();
  });

  await test('graphics: the 3D world renders non-blank frames', async () => {
    const page = await newPage(browser);
    await page.goto(SITE + '?semintro&modo=3d');
    const lite = await page.evaluate(() => document.documentElement.dataset.mode === 'lite');
    if (lite) { metrics[`graphics_${browserName}`] = 'WebGL unavailable in this browser build: lite mode verified instead'; return; }
    // The hero mark loads after the page is idle; the universe loads when it nears the viewport.
    await page.waitForFunction(() => window.__hero, null, { timeout: 30000 });
    await page.waitForTimeout(1500);
    const hero = await page.screenshot({ type: 'png' });
    assert(hero.length > 60000, `hero frame suspiciously small (${hero.length} bytes): blank frame?`);
    metrics[`hero_${browserName}`] = await page.evaluate(() => window.__hero.info?.() ?? null);
    await page.evaluate(() => document.getElementById('universe-stage').scrollIntoView({ block: 'center' }));
    await page.waitForFunction(() => window.__world, null, { timeout: 30000 });
    await page.waitForTimeout(1500);
    const buf = await page.locator('#universe-stage').screenshot({ type: 'png' });
    assert(buf.length > 40000, `universe frame suspiciously small (${buf.length} bytes): blank frame?`);
    const info = await page.evaluate(() => window.__world.info());
    metrics[`world_${browserName}`] = info;
    assert(info.calls > 20 && info.triangles > 1000, `render info too low: ${JSON.stringify(info)}`);
    assert(info.skills === 400 && info.agents === 60 && info.profiles === 40, `universe counts: ${JSON.stringify(info)}`);
    await shot(page, 'world');
    await page.context().close();
  });

  /* ---------- concept previews ---------- */
  const CONCEPTS = { a: 'conceito-a/', b: 'conceito-b/', u: 'universo/' };
  const sceneReady = (page) => page.waitForFunction(() => document.documentElement.classList.contains('scene-ready') || document.documentElement.dataset.mode === 'leve', null, { timeout: 30000 });

  for (const [key, path] of Object.entries(CONCEPTS)) {
    await test(`concept ${key.toUpperCase()}: loads, renders and measures`, async () => {
      const page = await newPage(browser, { viewport: { width: 1440, height: 900 } });
      let bytes = 0;
      page.on('response', async (r) => { try { const len = Number(r.headers()['content-length'] || (await r.body()).length); bytes += len; } catch { /* aborted */ } });
      const t0 = Date.now();
      await page.goto(SITE + path, { waitUntil: 'load' });
      const load = Date.now() - t0;
      await sceneReady(page);
      const mode = await page.evaluate(() => document.documentElement.dataset.mode);
      assert(await page.locator('h1').isVisible(), 'h1 visible');
      if (key !== 'b') assert((await page.locator('.atlas-item').count()) === 21, 'atlas should list the core and 20 departments');
      if (key === 'b') assert((await page.locator('.chapter').count()) === 20, 'expected 20 chapters');
      const m = { mode, load_ms: load, transfer_kb: Math.round(bytes / 1024) };
      if (mode === '3d') {
        await page.waitForTimeout(1500);
        const info = await page.evaluate(() => window.__concept.info());
        if (key !== 'b') assert(info.skills === 400 && info.agents === 60 && info.profiles === 40, `universe counts: ${JSON.stringify(info)}`);
        const fps = await page.evaluate(() => new Promise((res) => { let n = 0; const t = performance.now(); const f = () => { n++; if (performance.now() - t < 3000) requestAnimationFrame(f); else res(n / ((performance.now() - t) / 1000)); }; requestAnimationFrame(f); }));
        const heap = await page.evaluate(() => performance.memory?.usedJSHeapSize ?? null);
        Object.assign(m, { fps: Math.round(fps * 10) / 10, heap_mb: heap ? Math.round(heap / 1048576) : null, draw_calls: info.calls, triangles: info.triangles, geometries: info.geometries, dpr: info.dpr, tier: info.tier });
        const buf = await page.screenshot({ type: 'png' });
        assert(buf.length > 40000, `screenshot suspiciously small (${buf.length} bytes)`);
      }
      metrics[`concept_${key}_${browserName}`] = m;
      assert(!page.errors.length, page.errors.join('\n'));
      assert(!page.external.length, `external requests: ${page.external.join(', ')}`);
      await shot(page, `concept-${key}`);
      await page.context().close();
    });
  }

  await test('concept A: atlas, search, keyboard and core panel', async () => {
    const page = await newPage(browser);
    const step = (label, fn, timeout = 10000) => page.waitForFunction(fn, null, { timeout }).catch(() => { throw new Error(`timed out waiting for: ${label}`); });
    const inPanel = () => document.querySelector('#panel').contains(document.activeElement);
    await page.goto(SITE + CONCEPTS.a + '?modo=leve');
    await page.locator('.atlas-item[data-go="core"]').click();
    await step('core panel open with focus inside', inPanel);
    assert(/Seis funções centrais/.test(await page.locator('#panel').innerText()), 'core panel content');
    assert(/400/.test(await page.locator('.core-figures').innerText()), 'core figures');
    await page.keyboard.press('Escape');
    await step('panel closed after Escape', () => !document.querySelector('#panel').open);
    await step('focus back on the core atlas item', () => document.activeElement?.dataset.go === 'core');
    await page.keyboard.press('ArrowDown');
    assert(await page.evaluate(() => document.activeElement?.dataset.go === 'ai'), 'arrow down should move to the next destination');
    await page.keyboard.press('Enter');
    await step('AI department in the panel', () => document.querySelector('#panel .dep-title')?.textContent.includes('Inteligência'));
    assert(await page.evaluate(() => location.hash === '#regiao/ai'), 'hash should name the department');
    await step('AI demo mounted', () => { const d = document.querySelector('#panel .demo'); return d && !d.hasAttribute('aria-busy'); }, 15000);
    await step('focus inside the AI panel', inPanel);
    await page.keyboard.press('Escape');
    await step('panel closed after the second Escape', () => !document.querySelector('#panel').open);
    await step('focus back on the AI atlas item', () => document.activeElement?.dataset.go === 'ai');
    await page.locator('#find').fill('pbr-materials');
    const visible = await page.locator('#atlas-list li:not([hidden])').count();
    assert(visible === 1, `search should leave 1 destination, got ${visible}`);
    await page.keyboard.press('Enter');
    await step('graphics department from the search', () => document.querySelector('#panel .dep-title')?.textContent.includes('Gráficos'));
    assert(!page.errors.length, page.errors.join('\n'));
    await page.context().close();
  });

  await test('concept B: chapter demo dialog opens, works and returns focus', async () => {
    const page = await newPage(browser);
    await page.goto(SITE + CONCEPTS.b + '?modo=leve');
    const btn = page.locator('.chapter [data-open="finance"]');
    await btn.scrollIntoViewIfNeeded();
    await btn.click();
    await page.waitForSelector('#panel[open]');
    await page.waitForFunction(() => { const d = document.querySelector('#panel .demo'); return d && !d.hasAttribute('aria-busy'); }, null, { timeout: 15000 });
    assert((await page.locator('#panel .skillgrid li').count()) === 20, 'department should list 20 skills');
    assert((await page.locator('#panel .status').count()) === 3, 'three status badges');
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.querySelector('#panel').open);
    assert(await page.evaluate(() => document.activeElement?.dataset.open === 'finance'), 'focus should return to the opener');
    assert(!page.errors.length, page.errors.join('\n'));
    await page.context().close();
  });

  await test('concepts: widths 320 to 1920 without horizontal overflow', async () => {
    for (const w of [320, 390, 768, 1024, 1440, 1920]) {
      const page = await newPage(browser, { viewport: { width: w, height: w < 800 ? 800 : 900 }, hasTouch: w < 800, isMobile: isChromium && w < 800 });
      for (const path of Object.values(CONCEPTS)) {
        await page.goto(SITE + path + '?modo=leve');
        await page.waitForTimeout(250);
        const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        assert(over <= 1, `${path} at ${w}px: ${over}px of horizontal overflow`);
      }
      if (w === 320 || w === 1920) await shot(page, `concept-b-${w}`);
      await page.context().close();
    }
  });

  await test('concepts: accessibility (axe-core) and no-WebGL fallback', async () => {
    const page = await newPage(browser, { bypassCSP: true });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const [key, path] of Object.entries(CONCEPTS)) {
      await page.goto(SITE + path);
      await sceneReady(page);
      await axe(page, `concept-${key}`);
      await page.goto(SITE + path + '?modo=leve#regiao/ai');
      if (key === 'b') await page.locator('.chapter [data-open="ai"]').click();
      await page.waitForSelector('#panel[open]');
      await page.waitForFunction(() => { const d = document.querySelector('#panel .demo'); return d && !d.hasAttribute('aria-busy'); }, null, { timeout: 15000 });
      await axe(page, `concept-${key}-panel`);
    }
    await page.context().close();
    const p2 = await newPage(browser);
    await p2.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a); }; });
    for (const path of Object.values(CONCEPTS)) {
      await p2.goto(SITE + path);
      assert(await p2.evaluate(() => document.documentElement.dataset.mode) === 'leve', `${path}: no-WebGL should switch to the light mode`);
      assert(await p2.locator('h1').isVisible(), `${path}: heading hidden without WebGL`);
      if (path === CONCEPTS.b) assert(await p2.locator('.chapter h3').first().isVisible(), 'chapters visible without WebGL');
    }
    assert(!p2.errors.length, p2.errors.join('\n'));
    await p2.context().close();
  });

  await test('performance: load time, transfer size, frame rate and memory', async () => {
    const page = await newPage(browser);
    await page.goto(SITE + '?semintro&modo=3d', { waitUntil: 'load' });
    await page.evaluate(() => document.getElementById('universe-stage').scrollIntoView({ block: 'center' }));
    await page.waitForFunction(() => window.__world || document.documentElement.dataset.mode === 'lite', null, { timeout: 30000 });
    const nav = await page.evaluate(() => { const n = performance.getEntriesByType('navigation')[0]; return { dcl: Math.round(n.domContentLoadedEventEnd), load: Math.round(n.loadEventEnd) }; });
    await page.waitForTimeout(2500);
    const res = await page.evaluate(() => performance.getEntriesByType('resource').map((r) => ({ n: r.name.split('/').pop(), t: r.initiatorType, size: r.encodedBodySize || r.transferSize || 0 })));
    const js = res.filter((r) => r.n.endsWith('.js')).reduce((s, r) => s + r.size, 0);
    const total = res.reduce((s, r) => s + r.size, 0);
    const fps = await page.evaluate(() => new Promise((resolve) => {
      const t = []; const step = (now) => { t.push(now); if (t.length < 121) requestAnimationFrame(step); else { const dt = t.slice(1).map((v, i) => v - t[i]).sort((a, b) => a - b); resolve({ fps: Math.round(1000 / (dt.reduce((a, b) => a + b, 0) / dt.length)), p95: Math.round(dt[Math.floor(dt.length * 0.95)]) }); } };
      requestAnimationFrame(step);
    }));
    let memory = null;
    const lite = await page.evaluate(() => document.documentElement.dataset.mode === 'lite');
    if (!lite) {
      const before = await page.evaluate(() => window.__world.info());
      for (let i = 0; i < 3; i++) {
        await page.evaluate(() => { location.hash = '#regiao/graphics'; });
        await page.waitForFunction(() => !document.querySelector('#region .demo')?.hasAttribute('aria-busy'));
        await page.waitForTimeout(400);
        await page.keyboard.press('Escape');
        await page.waitForTimeout(300);
      }
      const after = await page.evaluate(() => window.__world.info());
      memory = { geometriesBefore: before.geometries, geometriesAfter: after.geometries, texturesBefore: before.textures, texturesAfter: after.textures };
      assert(after.geometries <= before.geometries + 2 && after.textures <= before.textures + 2, `GPU resources grew after 3 open/close cycles: ${JSON.stringify(memory)}`);
    }
    const heap = isChromium ? await page.evaluate(() => Math.round(performance.memory.usedJSHeapSize / 1048576)) : null;
    metrics[`perf_${browserName}`] = { ...nav, jsKB: Math.round(js / 1024), totalKB: Math.round(total / 1024), requests: res.length, ...fps, heapMB: heap, gpu: memory, note: 'Headless software rendering (SwiftShader): FPS is a floor, not a device measurement.' };
    assert(nav.load < 5000, `load event took ${nav.load} ms locally`);
    assert(js < 1.2 * 1024 * 1024, `JS transfer ${Math.round(js / 1024)} KB exceeds budget`);
    await page.context().close();
  });

  if (isChromium) {
    await test('slow network and CPU: content readable before 3D', async () => {
      const page = await newPage(browser);
      const cdp = await page.context().newCDPSession(page);
      await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      const t0 = Date.now();
      await page.goto(SITE + '?semintro', { waitUntil: 'domcontentloaded' });
      await page.locator('h1').waitFor();
      const h1 = Date.now() - t0;
      await page.waitForLoadState('load');
      const load = Date.now() - t0;
      const lcp = await page.evaluate(() => new Promise((r) => { new PerformanceObserver((l) => { const e = l.getEntries(); r(Math.round(e[e.length - 1].startTime)); }).observe({ type: 'largest-contentful-paint', buffered: true }); setTimeout(() => r(null), 3000); }));
      metrics.slow_network = { profile: '1.6 Mbps, 150 ms RTT, CPU 4x slower', headlineVisibleMs: h1, loadMs: load, lcpMs: lcp };
      assert(h1 < 6000, `headline took ${h1} ms on the slow profile`);
      await page.context().close();
    });

    await test('PWA: manifest valid and offline reload after first visit', async () => {
      const ctx = await browser.newContext();
      const page = await ctx.newPage();
      await page.goto(SITE + '?semintro');
      const manifest = await (await page.request.get(SITE + 'manifest.webmanifest')).json();
      assert(manifest.icons.some((i) => i.sizes === '512x512') && manifest.start_url, 'manifest incomplete');
      await page.evaluate(() => navigator.serviceWorker.ready);
      await page.reload();
      await page.waitForTimeout(500);
      await ctx.setOffline(true);
      await page.reload();
      assert((await page.locator('h1').innerText()).includes('Software'), 'offline reload failed');
      await ctx.close();
    });

    for (const dev of ['iPhone 13', 'Pixel 7']) {
      await test(`mobile device emulation: ${dev}`, async () => {
        const page = await newPage(browser, { ...playwright.devices[dev], serviceWorkers: 'block' });
        await page.goto(SITE + '?semintro');
        await page.waitForTimeout(1500);
        await page.locator('.dept-open[data-open="games"]').tap();
        await page.waitForSelector('#region[open]');
        await page.waitForFunction(() => !document.querySelector('#region .demo')?.hasAttribute('aria-busy'));
        await page.locator('#region .btn', { hasText: 'Iniciar' }).tap();
        const box = await page.locator('#region canvas.game').boundingBox();
        assert(box && box.width > 200, 'game canvas too small on mobile');
        const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        assert(over <= 1, `horizontal overflow ${over}px`);
        assert(!page.errors.length, page.errors.join('\n'));
        await shot(page, `device-${dev.replace(/\s/g, '')}`);
        await page.context().close();
      });
    }

    if (process.env.PORTFOLIO) {
      await test('portfolio images', async () => {
        const dir = join(ROOT, 'public/portfolio');
        await mkdir(dir, { recursive: true });
        const page = await newPage(browser);
        await page.goto(SITE + '?semintro&modo=3d');
        await page.waitForFunction(() => window.__world, null, { timeout: 20000 });
        await page.evaluate(() => document.querySelector('#universo').scrollIntoView());
        await page.evaluate(() => scrollBy(0, innerHeight * 0.9));
        await page.waitForTimeout(2500);
        await page.screenshot({ path: join(dir, 'universo.jpg'), type: 'jpeg', quality: 82 });
        for (const id of ['graphics', 'ai', 'finance']) {
          await page.evaluate((i) => { location.hash = `#regiao/${i}`; }, id);
          await page.waitForFunction(() => !document.querySelector('#region .demo')?.hasAttribute('aria-busy'));
          await page.waitForTimeout(2200);
          await page.screenshot({ path: join(dir, `regiao-${id}.jpg`), type: 'jpeg', quality: 82 });
        }
        await page.goto(SITE + '?modo=leve');
        await page.evaluate(() => document.querySelector('#universo').scrollIntoView());
        await page.waitForTimeout(600);
        await page.screenshot({ path: join(dir, 'leve.jpg'), type: 'jpeg', quality: 82 });
        await page.context().close();
        const m = await newPage(browser, { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
        await m.goto(SITE + '?semintro');
        await m.waitForTimeout(2500);
        await m.screenshot({ path: join(dir, 'mobile.jpg'), type: 'jpeg', quality: 82 });
        const og = await newPage(browser, { viewport: { width: 1200, height: 630 } });
        await og.goto(SITE + '?semintro');
        await og.waitForTimeout(3000);
        await og.screenshot({ path: join(ROOT, 'public/og.png') });
        await m.context().close();
        await og.context().close();
      });
    }
  }
  await browser.close();
}

await mkdir(OUT, { recursive: true });
const browsers = (process.env.BROWSERS || 'chromium').split(',').map((s) => s.trim()).filter(Boolean);
for (const b of browsers) await suite(b);
server.close();

const failed = results.filter((r) => !r.ok);
await writeFile(join(OUT, 'report.json'), JSON.stringify({ date: new Date().toISOString(), browsers, passed: results.length - failed.length, failed: failed.length, results, metrics }, null, 1));
const lines = [`# Resultado dos testes ponta a ponta`, '', `${new Date().toISOString()} · navegadores: ${browsers.join(', ')} · ${results.length - failed.length}/${results.length} aprovados`, '', '| Navegador | Teste | Resultado | ms |', '|---|---|---|---:|',
  ...results.map((r) => `| ${r.browser} | ${r.name} | ${r.ok ? 'ok' : 'FALHOU'} | ${r.ms} |`), '', '## Métricas', '', '```json', JSON.stringify(metrics, null, 1), '```', ''];
await writeFile(join(OUT, 'summary.md'), lines.join('\n'));
console.log(`\n${results.length - failed.length}/${results.length} passed`);
process.exit(failed.length ? 1 : 0);
