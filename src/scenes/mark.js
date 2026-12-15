/**
 * Concept B scene: the EloNext mark as three glass bars, which separate into
 * 20 department crystals and gather again as the visitor scrolls.
 * All motion comes from a single scroll state (chapter + progress), so the
 * scene is deterministic for a given scroll position.
 */
import * as THREE from 'three';
import { studioEnvironment } from './studio.js';

const BARS = [
  // The official mark (portal/mark.svg), viewBox 0 0 40 40, y down.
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

const ease = (t) => t * t * (3 - 2 * t);
const clamp01 = (t) => Math.min(1, Math.max(0, t));
const mix = (a, b, t) => a + (b - a) * t;

export function createScene({ canvas, count = 20, tier = 'high', reducedMotion = false }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  let dprCap = tier === 'high' ? 1.75 : 1.25;
  renderer.setPixelRatio(Math.min(devicePixelRatio, dprCap));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.3;

  const scene = new THREE.Scene();
  const env = studioEnvironment(renderer);
  scene.environment = env;

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0, 9);

  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(3, 5, 6);
  const rim = new THREE.DirectionalLight(0x6f9bff, 3);
  rim.position.set(-6, -2, -4);
  scene.add(key, rim);

  // The mark: two crystal bars and the blue bar, as in the logo.
  // High tier: real transmission (an extra render pass). Medium: a cheaper translucent look.
  const high = tier === 'high';
  if (high) renderer.transmissionResolutionScale = 0.75;
  const glass = new THREE.MeshPhysicalMaterial(high
    ? { color: 0xf4f8ff, roughness: 0.04, transmission: 1, thickness: 0.9, ior: 1.6, dispersion: 3, iridescence: 0.35, iridescenceIOR: 1.3,
      clearcoat: 1, clearcoatRoughness: 0.03, attenuationColor: new THREE.Color(0xbcd2ff), attenuationDistance: 1.8, envMapIntensity: 1.6 }
    : { color: 0xdfe8ff, roughness: 0.08, metalness: 0, transparent: true, opacity: 0.42, clearcoat: 1, clearcoatRoughness: 0.04, specularIntensity: 1, envMapIntensity: 2.4, side: THREE.DoubleSide, depthWrite: false });
  const blue = new THREE.MeshPhysicalMaterial({
    color: 0x3265d9, metalness: 0.1, roughness: 0.1, transmission: high ? 0.55 : 0, thickness: 0.8, ior: 1.5,
    clearcoat: 1, emissive: 0x1d46b8, emissiveIntensity: high ? 0.25 : 0.45, envMapIntensity: 1.1,
  });
  const mark = new THREE.Group();
  const bars = BARS.map((pts, i) => {
    const m = new THREE.Mesh(barGeometry(pts), i === 2 ? blue : glass);
    m.userData.base = m.position.clone();
    mark.add(m);
    return m;
  });
  scene.add(mark);

  // 20 department crystals in one draw call.
  const shardGeo = new THREE.OctahedronGeometry(0.22, 0);
  shardGeo.scale(0.7, 1.25, 0.7);
  const shardMat = new THREE.MeshPhysicalMaterial({ color: 0xdfe9ff, metalness: 0.05, roughness: 0.15, clearcoat: 1, envMapIntensity: 1.3 });
  const shards = new THREE.InstancedMesh(shardGeo, shardMat, count);
  shards.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const base = new THREE.Color(0xdfe9ff);
  const accent = new THREE.Color(0x3b7bff);
  for (let i = 0; i < count; i++) shards.setColorAt(i, base);
  scene.add(shards);

  // Backdrop: what the glass refracts. Deep black with a tech-blue light pool.
  const backMat = new THREE.ShaderMaterial({
    depthWrite: false,
    uniforms: { uShift: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uShift; varying vec2 vUv;
      void main(){
        vec2 p = vUv - vec2(0.62 + uShift, 0.36);
        float pool = exp(-dot(p, p) * 9.0);
        float top = exp(-pow((vUv.y - 0.95) * 5.0, 2.0)) * 0.08;
        // Two soft studio strips behind the mark: the glass refracts them into crisp highlights.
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

  // A soft floor glow under the composition (custom shader, additive).
  const glowMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uStrength: { value: 0.5 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform float uStrength; varying vec2 vUv; void main(){ float d = length(vUv - 0.5) * 2.0; float a = (1.0 - smoothstep(0.0, 1.0, d)); a = a * a * uStrength; gl_FragColor = vec4(vec3(0.2, 0.4, 1.0), a); }',
  });
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), glowMat);
  glow.rotation.x = -Math.PI / 2;
  glow.position.y = -2.2;
  scene.add(glow);

  const state = { chapter: 'hero', p: 0, active: -1, pointerX: 0, pointerY: 0 };
  const dummy = new THREE.Object3D();
  const tmp = new THREE.Color();
  let width = 1;
  let height = 1;
  let running = false;
  let t0 = performance.now();
  let compact = false;

  const resize = () => {
    if (!canvas.clientWidth || !canvas.clientHeight) return;
    width = canvas.clientWidth; height = canvas.clientHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    const wasCompact = compact;
    compact = width < 760;
    if (compact !== wasCompact) {
      shardMat.opacity = compact ? 0.55 : 1;
      shardMat.transparent = compact;
      shardMat.needsUpdate = true; // recompiles the shader: only when the layout class changes
    }
    camera.fov = compact ? 44 : 32;
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  // Per-shard position and scale, eased toward the chapter's layout (no per-frame allocation).
  const pos = new Float32Array(count * 3);
  const scl = new Float32Array(count);

  function update(time) {
    const { chapter, p } = state;
    const motion = reducedMotion ? 0 : 1;
    const idle = time * 0.00025 * motion;
    // Mark: rotates gently, opens in "lab", returns in "contact".
    const open = chapter === 'hero' ? 0 : chapter === 'lab' ? ease(clamp01(p * 1.6)) : chapter === 'contact' ? 1 - ease(clamp01(p * 2.5)) : 1;
    const fade = chapter === 'hero' || chapter === 'contact' ? 1 : chapter === 'lab' ? 1 - ease(clamp01((p - 0.35) * 2)) : 0;
    const markX = compact ? 0 : chapter === 'hero' || chapter === 'lab' ? 2.3 : 0;
    const markY = chapter === 'contact' ? (compact ? 2.6 : 2.2) : compact ? 2.3 : 0;
    mark.position.x = mix(mark.position.x, markX, reducedMotion ? 1 : 0.08);
    mark.position.y = mix(mark.position.y, markY, reducedMotion ? 1 : 0.08);
    mark.rotation.y = -0.42 + Math.sin(idle * 2) * 0.2 + state.pointerX * 0.15 * motion;
    mark.rotation.x = 0.14 + state.pointerY * 0.08 * motion;
    bars.forEach((b, i) => {
      b.position.z = (i - 1) * open * 1.4;
      b.position.x = (i - 1) * open * -0.6;
    });
    mark.scale.setScalar(Math.max(0.0001, fade) * (chapter === 'contact' ? 0.42 : compact ? 0.42 : 0.6));
    mark.visible = fade > 0.01;

    // Shards: a ring on the side opposite the text, absent behind the portfolio.
    const shardVis = chapter === 'lab' ? ease(clamp01((p - 0.2) * 2)) : chapter === 'departments' ? 1 : 0;
    const spin = chapter === 'departments' && state.active >= 0 ? -((state.active / count) * Math.PI * 2) - Math.PI / 2 : idle;
    const cx = compact ? 0 : chapter === 'lab' ? 2.3 : -2.3;
    const cy = compact ? 2.7 : 0;
    const k = reducedMotion ? 1 : 0.1;
    let maxScale = 0;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + spin;
      const r = compact ? 1.05 : 1.55;
      const o = i * 3;
      pos[o] = mix(pos[o], mix(cx, cx + Math.cos(a) * r, shardVis), k);
      pos[o + 1] = mix(pos[o + 1], mix(cy, cy + Math.sin(a * 2) * 0.06, shardVis), k);
      pos[o + 2] = mix(pos[o + 2], Math.sin(a) * r * shardVis, k);
      const isActive = i === state.active && chapter === 'departments';
      scl[i] = mix(scl[i], shardVis * (isActive ? 1.8 : 1) * (compact ? 0.5 : 0.62), reducedMotion ? 1 : 0.12);
      maxScale = Math.max(maxScale, scl[i]);
      dummy.position.set(pos[o], pos[o + 1], pos[o + 2]);
      dummy.rotation.set(0, time * 0.0006 * motion + i, 0);
      dummy.scale.setScalar(Math.max(scl[i], 1e-4));
      dummy.updateMatrix();
      shards.setMatrixAt(i, dummy.matrix);
      shards.getColorAt(i, tmp);
      tmp.lerp(isActive ? accent : base, reducedMotion ? 1 : 0.15);
      shards.setColorAt(i, tmp);
    }
    shards.visible = maxScale > 0.005;
    shards.instanceMatrix.needsUpdate = true;
    shards.instanceColor.needsUpdate = true;

    // Camera path per chapter.
    const camZ = compact ? 10 : 9;
    const camY = chapter === 'departments' ? 1.6 : chapter === 'lab' ? mix(0.2, 1.2, p) : 0.2;
    camera.position.x = mix(camera.position.x, state.pointerX * 0.3 * motion, 0.05);
    camera.position.y = mix(camera.position.y, camY, 0.06);
    camera.position.z = mix(camera.position.z, camZ, 0.06);
    camera.lookAt(0, 0, 0);
    glowMat.uniforms.uStrength.value = 0.35 + shardVis * 0.25;
    backMat.uniforms.uShift.value = mix(backMat.uniforms.uShift.value, compact ? -0.12 : chapter === 'departments' ? -0.3 : chapter === 'contact' ? -0.12 : 0, 0.04);
    back.position.x = camera.position.x;
  }

  const frames = [];
  function frame(time) {
    const dt = time - t0; t0 = time;
    frames.push(dt);
    if (frames.length >= 90) {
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
    renderOnce() { update(performance.now()); renderer.render(scene, camera); },
    info: () => ({ ...renderer.info.render, ...renderer.info.memory, dpr: renderer.getPixelRatio(), tier }),
    dispose() {
      api.stop(); ro.disconnect(); canvas.removeEventListener('webglcontextlost', onLost);
      bars.forEach((b) => b.geometry.dispose());
      [glass, blue, shardMat, glowMat, backMat, back.geometry, shardGeo, glow.geometry, env].forEach((x) => x.dispose());
      shards.dispose(); renderer.dispose();
    },
  };
  return api;
}
