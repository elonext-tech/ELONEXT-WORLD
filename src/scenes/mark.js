/**
 * Home hero: the EloNext mark as three bars of glass in a dark photo studio.
 * One object, one light setup, slow motion. The poster image
 * (public/projetos/hero-poster.jpg) is a still of this same scene.
 */
import * as THREE from 'three';
import { studioEnvironment } from './studio.js';

const BARS = [
  // The official mark (public/logo.svg), viewBox 0 0 40 40, y down.
  [[10, 4], [38, 4], [31, 12], [3, 12]],
  [[10, 16], [32, 16], [25, 24], [3, 24]],
  [[10, 28], [38, 28], [31, 36], [3, 36]],
];

function barGeometry(points) {
  const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2((x - 20) / 10, (20 - y) / 10)));
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.9, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.08, bevelSegments: 6, curveSegments: 1 });
  geo.translate(0, 0, -0.45);
  return geo;
}

const mix = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - (1 - Math.min(1, Math.max(0, t))) ** 3;

export function createScene({ canvas, tier = 'high', reducedMotion = false, intro = !reducedMotion }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  let dprCap = tier === 'high' ? 1.75 : 1.25;
  renderer.setPixelRatio(Math.min(devicePixelRatio, dprCap));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.3;

  const scene = new THREE.Scene();
  const env = studioEnvironment(renderer);
  scene.environment = env;

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0.2, 9);

  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(3, 5, 6);
  const rim = new THREE.DirectionalLight(0x6f9bff, 3);
  rim.position.set(-6, -2, -4);
  scene.add(key, rim);

  // Real refraction (one extra transmission pass, at reduced resolution on phones):
  // clear glass for the two white bars, deep blue glass for the third, as in the logo.
  renderer.transmissionResolutionScale = tier === 'high' ? 0.75 : 0.5;
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0xf4f8ff, roughness: 0.03, transmission: 1, thickness: 0.9, ior: 1.5, dispersion: 2, iridescence: 0.3, iridescenceIOR: 1.3,
    clearcoat: 1, clearcoatRoughness: 0.03, attenuationColor: new THREE.Color(0xbcd2ff), attenuationDistance: 1.8, envMapIntensity: 1.6,
  });
  const blue = new THREE.MeshPhysicalMaterial({
    color: 0x3265d9, metalness: 0.1, roughness: 0.1, transmission: 0.55, thickness: 0.8, ior: 1.5,
    clearcoat: 1, clearcoatRoughness: 0.05, emissive: 0x1d46b8, emissiveIntensity: 0.25, envMapIntensity: 1.2,
  });
  const mark = new THREE.Group();
  const bars = BARS.map((pts, i) => {
    const m = new THREE.Mesh(barGeometry(pts), i === 2 ? blue : glass);
    mark.add(m);
    return m;
  });
  scene.add(mark);

  // Backdrop: deep black with a blue light pool and two soft studio strips the glass reflects.
  const backMat = new THREE.ShaderMaterial({
    depthWrite: false,
    uniforms: { uShift: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uShift; varying vec2 vUv;
      void main(){
        vec2 p = vUv - vec2(0.62 + uShift, 0.36);
        float pool = exp(-dot(p, p) * 9.0);
        float top = exp(-pow((vUv.y - 0.95) * 5.0, 2.0)) * 0.08;
        float s1 = exp(-pow((vUv.x - 0.585 - uShift - (vUv.y - 0.5) * 0.18) * 38.0, 2.0)) * smoothstep(0.15, 0.55, vUv.y) * smoothstep(0.95, 0.6, vUv.y);
        float s2 = exp(-pow((vUv.x - 0.628 - uShift - (vUv.y - 0.5) * 0.18) * 60.0, 2.0)) * smoothstep(0.2, 0.6, vUv.y) * smoothstep(0.9, 0.62, vUv.y);
        vec3 c = vec3(0.0006, 0.0009, 0.0024) + vec3(0.006, 0.018, 0.09) * pool + vec3(0.03, 0.035, 0.05) * top
          + vec3(0.08, 0.12, 0.3) * s1 + vec3(0.32, 0.36, 0.45) * s2;
        gl_FragColor = vec4(c, 1.0);
      }`,
  });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(60, 34), backMat);
  back.position.z = -12;
  scene.add(back);

  const state = { pointerX: 0, pointerY: 0 };
  let running = false;
  let compact = false;
  let t0 = performance.now();
  let born = -1;

  const resize = () => {
    const w = canvas.clientWidth;
    const hgt = canvas.clientHeight;
    if (!w || !hgt) return;
    renderer.setSize(w, hgt, false);
    camera.aspect = w / hgt;
    compact = w < 760;
    camera.fov = compact ? 44 : 32;
    camera.updateProjectionMatrix();
    backMat.uniforms.uShift.value = compact ? -0.12 : 0;
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  function update(time) {
    if (born < 0) born = time;
    const motion = reducedMotion ? 0 : 1;
    const age = (time - born) / 1000;
    // Intro: the bars glide into place one after another, then the mark breathes slowly.
    bars.forEach((b, i) => {
      const k = intro ? easeOut((age - i * 0.14) / 1.6) : 1;
      b.position.x = (1 - k) * (i - 1) * -0.9;
      b.position.z = (1 - k) * (1.6 - i * 0.6);
      b.position.y = (1 - k) * (1 - i) * 0.35;
    });
    const idle = age * motion;
    mark.position.x = compact ? 0 : 2.3;
    mark.position.y = (compact ? 2.2 : 0) + Math.sin(idle * 0.6) * 0.05;
    mark.rotation.y = -0.42 + Math.sin(idle * 0.35) * 0.16 + state.pointerX * 0.12 * motion;
    mark.rotation.x = 0.14 + state.pointerY * 0.06 * motion;
    mark.scale.setScalar(compact ? 0.55 : 0.6);
    camera.position.x = mix(camera.position.x, state.pointerX * 0.25 * motion, 0.05);
    camera.position.z = compact ? 10 : 9;
    camera.lookAt(0, 0, 0);
    back.position.x = camera.position.x;
  }

  const frames = [];
  function frame(time) {
    const dt = time - t0; t0 = time;
    frames.push(dt);
    if (frames.length >= 90) {
      // Slow device: lower the resolution instead of dropping frames.
      const sorted = frames.sort((a, b) => a - b);
      if (sorted[80] > 30 && dprCap > 1) { dprCap = Math.max(1, dprCap - 0.25); renderer.setPixelRatio(Math.min(devicePixelRatio, dprCap)); }
      frames.length = 0;
    }
    update(time);
    renderer.render(scene, camera);
  }

  const onLost = () => { api.stop(); canvas.dispatchEvent(new CustomEvent('scene-lost', { bubbles: true })); };
  canvas.addEventListener('webglcontextlost', onLost);

  const api = {
    state,
    start() { if (!running) { running = true; t0 = performance.now(); renderer.setAnimationLoop(frame); } },
    stop() { running = false; renderer.setAnimationLoop(null); },
    get running() { return running; },
    /** Renders one frame at a given time in ms since the intro started (posters and tests). */
    renderAt(ms) { born = 0; update(ms); renderer.render(scene, camera); },
    info: () => ({ ...renderer.info.render, ...renderer.info.memory, dpr: renderer.getPixelRatio(), tier }),
    dispose() {
      api.stop(); ro.disconnect(); canvas.removeEventListener('webglcontextlost', onLost);
      bars.forEach((b) => b.geometry.dispose());
      [glass, blue, backMat, back.geometry, env].forEach((x) => x.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
  return api;
}
