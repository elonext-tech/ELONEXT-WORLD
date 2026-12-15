/**
 * End-to-end suite for EloNext World. Serves dist/ under /ELONEXT-WORLD/ (the
 * GitHub Pages path) and drives real browsers with Playwright.
 *
 *   node tests/e2e/run.mjs                 chromium only
 *   BROWSERS=chromium,firefox,webkit node tests/e2e/run.mjs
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

  const DEMOS = SITE + 'demonstracoes/';
  const SECTIONS = ['inicio', 'sobre', 'solucoes', 'areas', 'projetos', 'contato'];

  await test('home: six sections, clean structure, no errors or external requests', async () => {
    const page = await newPage(browser);
    await page.goto(SITE, { waitUntil: 'load' });
    await page.waitForTimeout(1500);
    assert((await page.title()).includes('EloNext'), 'title');
    assert(await page.locator('h1').isVisible(), 'h1 visible');
    const ids = await page.$$eval('main > section', (s) => s.map((x) => x.id));
    assert(JSON.stringify(ids) === JSON.stringify(SECTIONS), `sections: ${ids.join(', ')}`);
    assert((await page.locator('.solution').count()) === 5, 'expected 5 solution lines');
    const areas = await page.$$eval('.areas a', (as) => as.map((a) => a.getAttribute('href')));
    assert(areas.length === 20 && new Set(areas).size === 20, `expected 20 distinct areas, got ${areas.length}`);
    assert(IDS.every((id) => areas.includes(`departamentos/${id}/`)), 'every department linked from Áreas de atuação');
    assert((await page.locator('#proj-title').innerText()).includes('Projetos e soluções'), 'projects heading');
    const projects = page.locator('.project');
    assert((await projects.count()) === 2, 'expected 2 projects');
    for (const c of await projects.all()) {
      assert((await c.locator('img[alt]').count()) === 1 && (await c.locator('h3').count()) === 1 && (await c.locator('p').count()) === 1 && (await c.locator('a.btn').count()) === 1, 'project = image, name, description, button');
      const t = (await c.textContent()) || '';
      for (const k of ['Problema', 'Objetivo', 'Resultado']) assert(!t.includes(k), `project still shows ${k}`);
    }
    // Experimental material stays out of the commercial page.
    assert(!(await page.locator('dialog, #universo, .atlas-item, [data-open], .demo').count()), 'demos or universe on the home page');
    const html = await page.content();
    assert(!/\{\{\s*[a-z_]+\s*\}\}/.test(html), 'template variable exposed');
    assert(!/Trabalho publicado, aberto para conferir/.test(html), 'old projects heading');
    assert(!page.errors.length, page.errors.join('\n'));
    assert(!page.external.length, `external requests: ${page.external.join(', ')}`);
    await shot(page, 'home');
    await page.context().close();
  });

  await test('all internal links resolve and old addresses redirect', async () => {
    const page = await newPage(browser);
    const pages = ['', 'privacidade.html', 'demonstracoes/', ...IDS.map((i) => `departamentos/${i}/`)];
    const seen = new Set();
    for (const p of pages) {
      const res = await page.goto(SITE + p);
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
        const anchors = await page.$$eval('a[href^="#"]', (as) => as.map((a) => a.getAttribute('href')).filter((h) => h.length > 1));
        for (const a of anchors) assert(await page.$(a), `missing anchor target ${a}`);
      }
    }
    metrics.internal_links_checked = seen.size;
    for (const [from, to] of [['universo/', 'demonstracoes/'], ['conceito-a/', ''], ['conceito-b/', ''], ['#regiao/finance', 'demonstracoes/#regiao/finance']]) {
      await page.goto(SITE + from);
      await page.waitForURL((u) => u.href === SITE + to, { timeout: 5000 }).catch(() => {});
      assert(page.url() === SITE + to, `${from} should lead to ${to || 'the home page'}, got ${page.url()}`);
    }
    assert(!page.errors.length, page.errors.join('\n'));
    await page.context().close();
  });

  await test('demonstrations: every demo opens, mounts and closes with Escape', async () => {
    const page = await newPage(browser);
    await page.goto(DEMOS);
    assert((await page.locator('.demo-open').count()) === 20, 'expected 20 demos');
    for (const id of IDS) {
      const btn = page.locator(`.demo-open[data-open="${id}"]`);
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
      await page.goto(`${DEMOS}?modo=leve#regiao/${id}`);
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

  await test('keyboard: skip link, menu and dialog focus', async () => {
    const page = await newPage(browser);
    await page.goto(SITE);
    await page.keyboard.press('Tab');
    assert(await page.evaluate(() => document.activeElement.classList.contains('skip')), 'first Tab should reach the skip link');
    await page.keyboard.press('Enter');
    assert(page.url().endsWith('#conteudo'), 'skip link did not move to main');
    await page.goto(DEMOS);
    const b = page.locator('.demo-open[data-open="finance"]');
    await b.focus();
    await page.keyboard.press('Enter');
    await page.waitForSelector('#region[open]');
    assert(await page.evaluate(() => document.activeElement.id === 'region-close'), 'focus should move into the dialog');
    await page.context().close();
  });

  for (const [w, h] of [[320, 640], [360, 740], [390, 844], [768, 1024], [1024, 768], [1440, 900], [1920, 1080]]) {
    await test(`responsive ${w}×${h}: no horizontal overflow`, async () => {
      const page = await newPage(browser, { viewport: { width: w, height: h }, hasTouch: w < 800, isMobile: isChromium && w < 800 });
      for (const p of ['', 'demonstracoes/', 'privacidade.html', 'departamentos/graphics/']) {
        await page.goto(SITE + p);
        await page.waitForTimeout(400);
        const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        assert(over <= 1, `${p || 'home'}: page is ${over}px wider than the viewport`);
      }
      await page.goto(DEMOS + '#regiao/finance');
      await page.waitForSelector('#region[open]');
      await page.waitForTimeout(500);
      const dlg = await page.evaluate(() => { const r = document.querySelector('#region').getBoundingClientRect(); return { l: r.left, r: r.right }; });
      assert(dlg.l >= 0 && dlg.r <= w + 1, `dialog off screen at ${w}px`);
      await page.goto(SITE);
      if (w < 860) {
        await page.locator('#menu').click();
        await page.locator('#nav a').first().waitFor({ state: 'visible', timeout: 3000 }).catch(() => {});
        assert(await page.locator('#nav a').first().isVisible(), 'mobile menu did not open');
        await page.keyboard.press('Escape');
      }
      await shot(page, `responsive-${w}`);
      await page.context().close();
    });
  }

  await test('accessibility (axe-core, WCAG 2.2 AA serious and critical)', async () => {
    // bypassCSP only so the axe script can be injected; the CSP itself is tested separately.
    const page = await newPage(browser, { bypassCSP: true });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(SITE);
    await page.waitForTimeout(800);
    await axe(page, 'home');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(SITE + '?modo=3d');
    await page.waitForFunction(() => window.__hero, null, { timeout: 30000 }).catch(() => {});
    // Reveal-on-scroll content is checked once it has appeared, as a visitor sees it.
    await page.evaluate(() => document.querySelectorAll('.reveal').forEach((el) => el.classList.add('in')));
    await page.waitForTimeout(1200);
    await axe(page, 'home-3d');
    await page.goto(DEMOS);
    await axe(page, 'demos');
    await page.goto(DEMOS + '#regiao/delivery');
    await page.waitForFunction(() => !document.querySelector('#region .demo')?.hasAttribute('aria-busy'));
    await axe(page, 'demo-dialog');
    await page.goto(SITE + 'privacidade.html');
    await axe(page, 'privacy');
    await page.goto(SITE + 'departamentos/security/');
    await axe(page, 'department-page');
    await page.context().close();
  });

  await test('no WebGL and reduced motion keep the poster and all content', async () => {
    const p2 = await newPage(browser);
    await p2.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a); }; });
    await p2.goto(SITE);
    await p2.mouse.move(400, 300);
    await p2.mouse.wheel(0, 200);
    await p2.waitForTimeout(1500);
    assert(!(await p2.evaluate(() => window.__hero)), 'no-WebGL should not start the 3D scene');
    assert(await p2.locator('.hero-poster').isVisible(), 'poster visible without WebGL');
    assert(await p2.locator('h1').isVisible(), 'heading visible without WebGL');
    await p2.goto(DEMOS + '#regiao/graphics');
    await p2.waitForSelector('#region .demo .note');
    assert(!p2.errors.length, p2.errors.join('\n'));
    await p2.context().close();
    const p3 = await newPage(browser);
    await p3.emulateMedia({ reducedMotion: 'reduce' });
    await p3.goto(SITE);
    await p3.mouse.move(400, 300);
    await p3.waitForTimeout(1500);
    assert(!(await p3.evaluate(() => window.__hero)), 'reduced motion should keep the still image');
    assert(await p3.locator('.hero-poster').isVisible(), 'poster visible with reduced motion');
    await p3.context().close();
  });

  await test('security: CSP on every page, no inline scripts, no secrets in the build', async () => {
    const page = await newPage(browser);
    for (const p of ['', 'privacidade.html', 'demonstracoes/', 'departamentos/ai/', '404.html']) {
      await page.goto(SITE + p);
      const csp = await page.$eval('meta[http-equiv="Content-Security-Policy"]', (m) => m.content).catch(() => '');
      assert(/script-src 'self'(;|$)/.test(csp) && csp.includes("object-src 'none'"), `${p || 'home'}: strict script-src missing`);
      const inline = await page.$$eval('script:not([src])', (s) => s.filter((x) => x.type !== 'application/ld+json').length);
      assert(inline === 0, `${p || 'home'}: ${inline} inline scripts`);
    }
    for (const p of ['universo/', 'conceito-a/', 'conceito-b/']) {
      const body = readFileSync(join(DIST, p, 'index.html'), 'utf8');
      assert(!/<script/i.test(body), `${p}: redirect page must not carry scripts`);
    }
    const files = [];
    const walk = (d) => { for (const f of readdirSync(d, { withFileTypes: true })) { const p = join(d, f.name); if (f.isDirectory()) walk(p); else if (/\.(js|html|json|css|txt|xml)$/.test(f.name)) files.push(p); } };
    walk(DIST);
    const SECRET = /(gh[pousr]_[A-Za-z0-9]{30,}|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY|xox[baprs]-[A-Za-z0-9-]{10,}|AIza[0-9A-Za-z_-]{35})/;
    for (const f of files) assert(!SECRET.test(readFileSync(f, 'utf8')), `possible secret in ${f}`);
    metrics.files_scanned_for_secrets = files.length;
    await page.context().close();
  });

  await test('hero: the poster first, the glass mark only after interaction', async () => {
    const page = await newPage(browser);
    const scripts = [];
    page.on('request', (r) => { if (r.url().endsWith('.js')) scripts.push(r.url().split('/').pop()); });
    await page.goto(SITE, { waitUntil: 'load' });
    await page.waitForTimeout(2000);
    assert(!scripts.some((s) => /three|mark/.test(s)), `3D code loaded before any interaction: ${scripts.join(', ')}`);
    assert(await page.evaluate(() => { const i = document.querySelector('.hero-poster'); return i.complete && i.naturalWidth > 0; }), 'poster not loaded');
    await page.mouse.move(600, 400);
    const ok = await page.waitForFunction(() => window.__hero, null, { timeout: 30000 }).then(() => true, () => false);
    if (!ok) { metrics[`graphics_${browserName}`] = 'WebGL unavailable in this browser build: poster verified instead'; await page.context().close(); return; }
    await page.waitForFunction(() => document.documentElement.classList.contains('hero-live'), null, { timeout: 5000 });
    await page.waitForTimeout(2200);
    const buf = await page.locator('#hero-canvas').screenshot({ type: 'png' });
    assert(buf.length > 40000, `hero frame suspiciously small (${buf.length} bytes): blank frame?`);
    const info = await page.evaluate(() => window.__hero.info());
    metrics[`hero_${browserName}`] = info;
    assert(info.calls >= 3 && info.calls <= 12 && info.triangles > 100, `render info out of range: ${JSON.stringify(info)}`);
    // Scrolling away pauses the loop; coming back resumes it.
    await page.evaluate(() => document.querySelector('#projetos').scrollIntoView());
    await page.waitForFunction(() => !window.__hero.running, null, { timeout: 5000 });
    await page.evaluate(() => scrollTo(0, 0));
    await page.waitForFunction(() => window.__hero.running, null, { timeout: 5000 });
    assert(!page.errors.length, page.errors.join('\n'));
    await shot(page, 'hero-3d');
    await page.context().close();
  });

  await test('performance: load time, transfer size, frame rate and memory', async () => {
    const page = await newPage(browser);
    await page.goto(SITE, { waitUntil: 'load' });
    const nav = await page.evaluate(() => { const n = performance.getEntriesByType('navigation')[0]; return { dcl: Math.round(n.domContentLoadedEventEnd), load: Math.round(n.loadEventEnd) }; });
    await page.waitForTimeout(1000);
    const first = await page.evaluate(() => performance.getEntriesByType('resource').map((r) => ({ n: r.name.split('/').pop(), size: r.encodedBodySize || r.transferSize || 0 })));
    const firstJs = first.filter((r) => r.n.endsWith('.js')).reduce((s, r) => s + r.size, 0);
    const firstTotal = first.reduce((s, r) => s + r.size, 0);
    await page.mouse.move(500, 300);
    const live = await page.waitForFunction(() => window.__hero, null, { timeout: 30000 }).then(() => true, () => false);
    await page.waitForTimeout(1500);
    const fps = await page.evaluate(() => new Promise((resolve) => {
      const t = []; const step = (now) => { t.push(now); if (t.length < 121) requestAnimationFrame(step); else { const dt = t.slice(1).map((v, i) => v - t[i]).sort((a, b) => a - b); resolve({ fps: Math.round(1000 / (dt.reduce((a, b) => a + b, 0) / dt.length)), p95: Math.round(dt[Math.floor(dt.length * 0.95)]) }); } };
      requestAnimationFrame(step);
    }));
    const all = await page.evaluate(() => performance.getEntriesByType('resource').map((r) => ({ n: r.name.split('/').pop(), size: r.encodedBodySize || r.transferSize || 0 })));
    const js = all.filter((r) => r.n.endsWith('.js')).reduce((s, r) => s + r.size, 0);
    let memory = null;
    if (live) {
      const before = await page.evaluate(() => window.__hero.info());
      for (let i = 0; i < 3; i++) {
        await page.evaluate(() => document.querySelector('#contato').scrollIntoView());
        await page.waitForTimeout(300);
        await page.evaluate(() => scrollTo(0, 0));
        await page.waitForTimeout(300);
      }
      const after = await page.evaluate(() => window.__hero.info());
      memory = { geometriesBefore: before.geometries, geometriesAfter: after.geometries, texturesBefore: before.textures, texturesAfter: after.textures };
      assert(after.geometries === before.geometries && after.textures === before.textures, `GPU resources changed while scrolling: ${JSON.stringify(memory)}`);
    }
    const heap = isChromium ? await page.evaluate(() => Math.round(performance.memory.usedJSHeapSize / 1048576)) : null;
    metrics[`perf_${browserName}`] = { ...nav, firstViewJsKB: Math.round(firstJs / 1024), firstViewKB: Math.round(firstTotal / 1024), withHeroJsKB: Math.round(js / 1024), ...fps, heapMB: heap, gpu: memory, note: 'Headless software rendering (SwiftShader): FPS is a floor, not a device measurement.' };
    assert(nav.load < 5000, `load event took ${nav.load} ms locally`);
    assert(firstJs < 30 * 1024, `first view JS ${Math.round(firstJs / 1024)} KB exceeds the 30 KB budget`);
    assert(firstTotal < 400 * 1024, `first view transfer ${Math.round(firstTotal / 1024)} KB exceeds the 400 KB budget`);
    assert(js < 900 * 1024, `JS with the 3D hero ${Math.round(js / 1024)} KB exceeds budget`);
    await page.context().close();
  });

  if (isChromium) {
    await test('slow network and CPU: content readable at once', async () => {
      const page = await newPage(browser);
      const cdp = await page.context().newCDPSession(page);
      await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      const t0 = Date.now();
      await page.goto(SITE, { waitUntil: 'domcontentloaded' });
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
      await page.goto(SITE);
      const manifest = await (await page.request.get(SITE + 'manifest.webmanifest')).json();
      assert(manifest.icons.some((i) => i.sizes === '512x512') && manifest.start_url, 'manifest incomplete');
      await page.evaluate(() => navigator.serviceWorker.ready);
      await page.reload();
      await page.waitForTimeout(500);
      await ctx.setOffline(true);
      await page.reload();
      assert((await page.locator('h1').innerText()).includes('Sites, aplicativos'), 'offline reload failed');
      await ctx.close();
    });

    for (const dev of ['iPhone 13', 'Pixel 7']) {
      await test(`mobile device emulation: ${dev}`, async () => {
        const page = await newPage(browser, { ...playwright.devices[dev], serviceWorkers: 'block' });
        await page.goto(SITE);
        await page.waitForTimeout(800);
        let over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        assert(over <= 1, `home: horizontal overflow ${over}px`);
        await page.locator('#menu').tap();
        await page.locator('#nav a[href="#projetos"]').tap();
        await page.waitForTimeout(800);
        assert(await page.locator('#projetos .project').first().isVisible(), 'projects reachable from the mobile menu');
        await page.goto(DEMOS);
        await page.locator('.demo-open[data-open="games"]').tap();
        await page.waitForSelector('#region[open]');
        await page.waitForFunction(() => !document.querySelector('#region .demo')?.hasAttribute('aria-busy'));
        await page.locator('#region .btn', { hasText: 'Iniciar' }).tap();
        const box = await page.locator('#region canvas.game').boundingBox();
        assert(box && box.width > 200, 'game canvas too small on mobile');
        over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        assert(over <= 1, `demos: horizontal overflow ${over}px`);
        assert(!page.errors.length, page.errors.join('\n'));
        await shot(page, `device-${dev.replace(/\s/g, '')}`);
        await page.context().close();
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
