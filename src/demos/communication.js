import { h, fitCanvas, css } from '../ui/dom.js';

export function mount(root) {
  const canvas = h('canvas', { class: 'chart', role: 'img', 'aria-label': 'Espectro de frequências do sinal gerado' });
  const freq = h('input', { type: 'range', min: 80, max: 2000, step: 1, value: 440 });
  const wave = h('select', { 'aria-label': 'Forma de onda' }, ['sine', 'triangle', 'square', 'sawtooth'].map((w) => h('option', { value: w, text: { sine: 'senoidal', triangle: 'triangular', square: 'quadrada', sawtooth: 'dente de serra' }[w] })));
  const btn = h('button', { type: 'button', class: 'btn', text: 'Tocar', 'aria-pressed': 'false' });
  const info = h('p', { class: 'muted', 'aria-live': 'polite', text: 'Volume baixo. Use fones se preferir.' });
  let ac; let osc; let gain; let an; let data; let raf = 0;
  const stop = () => { cancelAnimationFrame(raf); osc?.stop(); osc = null; btn.textContent = 'Tocar'; btn.setAttribute('aria-pressed', 'false'); };
  const draw = () => {
    const { ctx, w, h: H } = fitCanvas(canvas);
    data ??= new Uint8Array(an.frequencyBinCount);
    an.getByteFrequencyData(data);
    ctx.clearRect(0, 0, w, H);
    ctx.fillStyle = css('--accent');
    const bins = 128; const bw = w / bins;
    for (let i = 0; i < bins; i++) { const v = data[i] / 255; ctx.fillRect(i * bw, H - v * H, bw - 1, v * H); }
    raf = requestAnimationFrame(draw);
  };
  btn.onclick = () => {
    if (osc) return stop();
    ac ??= new AudioContext();
    gain ??= Object.assign(ac.createGain(), {});
    gain.gain.value = 0.05;
    an ??= Object.assign(ac.createAnalyser(), { fftSize: 1024 });
    osc = ac.createOscillator();
    osc.type = wave.value; osc.frequency.value = +freq.value;
    osc.connect(gain).connect(an).connect(ac.destination);
    osc.start();
    btn.textContent = 'Parar'; btn.setAttribute('aria-pressed', 'true');
    info.textContent = `Taxa de amostragem ${ac.sampleRate} Hz · FFT de 1024 pontos.`;
    draw();
  };
  freq.oninput = () => { if (osc) osc.frequency.setTargetAtTime(+freq.value, ac.currentTime, 0.02); };
  wave.onchange = () => { if (osc) osc.type = wave.value; };
  root.append(h('div', { class: 'controls' }, h('label', { class: 'range' }, h('span', { text: 'Frequência (Hz)' }), freq), wave, btn), canvas, info);
  return () => { stop(); ac?.close(); };
}
