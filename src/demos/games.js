import { h, fitCanvas, css, storage } from '../ui/dom.js';
import { rng } from '../lib/rng.js';

const STEP = 1000 / 60;

export function mount(root) {
  const canvas = h('canvas', { class: 'game', tabindex: 0, role: 'application', 'aria-label': 'Jogo Órbita. Setas ou A e D para girar, toque nas metades da tela, P ou Espaço para pausar.' });
  const hud = h('p', { class: 'hud' });
  const announce = h('p', { class: 'sr-only', 'aria-live': 'polite' });
  const btn = h('button', { type: 'button', class: 'btn', text: 'Iniciar' });
  const slow = h('input', { type: 'checkbox' });
  let state; let raf = 0; let acc = 0; let last = 0; const keys = new Set(); let touchDir = 0;
  let bestScore = +storage.get('enw.orbit.best', 0) || 0;
  const best = () => bestScore;
  const reset = () => { state = { a: 0, rocks: [], t: 0, score: 0, alive: true, paused: false, r: rng(Date.now() % 1e9) }; };
  const update = () => {
    const s = state; const speed = slow.checked ? 0.5 : 1;
    const dir = (keys.has('ArrowLeft') || keys.has('a') ? -1 : 0) + (keys.has('ArrowRight') || keys.has('d') ? 1 : 0) + touchDir;
    s.a += dir * 0.06;
    s.t++;
    if (s.t % Math.max(18, 50 - Math.floor(s.t / 300)) === 0) s.rocks.push({ a: s.r() * Math.PI * 2, d: 0, v: (1.2 + s.r() * 1.2) * speed });
    for (const k of s.rocks) k.d += k.v;
    s.rocks = s.rocks.filter((k) => k.d < 200);
    for (const k of s.rocks) {
      const px = Math.cos(s.a) * 90; const py = Math.sin(s.a) * 90;
      const rx = Math.cos(k.a) * k.d; const ry = Math.sin(k.a) * k.d;
      if (s.alive && Math.hypot(px - rx, py - ry) < 12) { s.alive = false; bestScore = Math.max(bestScore, s.score); storage.set('enw.orbit.best', bestScore); announce.textContent = `Fim de jogo: ${s.score} pontos. Recorde ${bestScore}.`; }
    }
    if (s.alive) s.score = Math.floor(s.t / 6);
  };
  const draw = () => {
    const { ctx, w, h: H } = fitCanvas(canvas); const s = state; const cx = w / 2; const cy = H / 2;
    const scale = Math.min(w, H) / 420;
    ctx.clearRect(0, 0, w, H); ctx.save(); ctx.translate(cx, cy); ctx.scale(scale, scale);
    ctx.strokeStyle = 'rgba(140,180,255,.25)'; ctx.beginPath(); ctx.arc(0, 0, 90, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = css('--accent'); ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#cfe0ff'; for (const k of s.rocks) { ctx.beginPath(); ctx.arc(Math.cos(k.a) * k.d, Math.sin(k.a) * k.d, 5, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = s.alive ? '#fff' : '#ff6b7a'; ctx.beginPath(); ctx.arc(Math.cos(s.a) * 90, Math.sin(s.a) * 90, 8, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    hud.textContent = s.alive ? `${s.paused ? 'Pausado · ' : ''}Pontos ${s.score} · Recorde ${best()}` : `Fim de jogo · ${s.score} pontos · Recorde ${best()}`;
  };
  const frame = (now) => {
    acc += Math.min(now - last, 250); last = now;
    while (acc >= STEP) { if (state.alive && !state.paused) update(); acc -= STEP; }
    draw();
    raf = state.alive ? requestAnimationFrame(frame) : 0;
    if (!state.alive) btn.textContent = 'Jogar de novo';
  };
  const start = () => { reset(); cancelAnimationFrame(raf); last = performance.now(); acc = 0; raf = requestAnimationFrame(frame); btn.textContent = 'Reiniciar'; canvas.focus(); };
  const kd = (e) => { if (['ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault(); if (e.key === 'p' || e.key === ' ') { if (state) { state.paused = !state.paused; announce.textContent = state.paused ? 'Pausado.' : 'Continuando.'; } return; } keys.add(e.key); };
  const ku = (e) => keys.delete(e.key);
  canvas.addEventListener('keydown', kd); canvas.addEventListener('keyup', ku);
  canvas.addEventListener('blur', () => { keys.clear(); if (state) state.paused = true; });
  canvas.addEventListener('pointerdown', (e) => { const r = canvas.getBoundingClientRect(); touchDir = e.clientX < r.left + r.width / 2 ? -1 : 1; });
  const release = () => { touchDir = 0; };
  addEventListener('pointerup', release);
  addEventListener('pointercancel', release);
  btn.onclick = start;
  reset(); draw();
  root.append(canvas, h('div', { class: 'controls' }, btn, h('label', { class: 'check' }, slow, ' Velocidade reduzida')), hud, announce);
  return () => { cancelAnimationFrame(raf); removeEventListener('pointerup', release); removeEventListener('pointercancel', release); };
}
