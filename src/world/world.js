/**
 * EloNext World: the 3D universe. Loaded on demand only when WebGL is available
 * and the visitor has not chosen the light mode.
 *
 * Layout: a central core and 20 region crystals on a golden-angle spiral disc,
 * dust particles, data links from the core to each region and a shader sky.
 * Region labels are real <button> elements positioned over the scene, so the
 * world is keyboard and screen-reader navigable.
 */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { gsap } from 'gsap';
import { skyShader, dustShader, linkShader, haloShader } from './shaders.js';

const TAU = Math.PI * 2;

function geometryFor(shape) {
  switch (shape) {
    case 'icosa': return new THREE.IcosahedronGeometry(0.62, 1);
    case 'box': return new THREE.BoxGeometry(0.8, 0.8, 0.8, 2, 2, 2);
    case 'octa': return new THREE.OctahedronGeometry(0.7, 0);
    case 'cylinder': return new THREE.CylinderGeometry(0.42, 0.42, 1, 6, 1);
    case 'stack': return new THREE.CylinderGeometry(0.5, 0.5, 0.95, 32, 3);
    case 'torus': return new THREE.TorusGeometry(0.46, 0.17, 24, 64);
    case 'knot': return new THREE.TorusKnotGeometry(0.36, 0.12, 96, 16);
    case 'capsule': return new THREE.CapsuleGeometry(0.3, 0.6, 6, 16);
    case 'shield': return new THREE.DodecahedronGeometry(0.6, 0);
    case 'cloud': return new THREE.SphereGeometry(0.55, 32, 16);
    case 'rings': return new THREE.TorusGeometry(0.5, 0.06, 12, 64);
    case 'dodeca': return new THREE.DodecahedronGeometry(0.58, 1);
    case 'gear': return new THREE.TorusGeometry(0.44, 0.2, 6, 12);
    case 'prism': return new THREE.ConeGeometry(0.55, 1, 3);
    case 'grid': return new THREE.BoxGeometry(0.9, 0.18, 0.9, 3, 1, 3);
    case 'book': return new THREE.BoxGeometry(0.85, 0.22, 0.65);
    case 'beacon': return new THREE.ConeGeometry(0.4, 1.1, 32);
    case 'tower': return new THREE.BoxGeometry(0.4, 1.2, 0.4);
    case 'bars': return new THREE.BoxGeometry(0.25, 1, 0.25);
    case 'coin': return new THREE.CylinderGeometry(0.55, 0.55, 0.14, 48);
    default: return new THREE.IcosahedronGeometry(0.6, 0);
  }
}

export function createWorld({ canvas, labels, regions, tier = 'high', reducedMotion = false, onSelect, onStats, onLost }) {
  const ac = new AbortController();
  const on = (el, type, fn, opts = {}) => el?.addEventListener(type, fn, { ...opts, signal: ac.signal });
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: tier === 'high', powerPreference: 'high-performance', alpha: false });
  let dprCap = tier === 'high' ? 2 : 1.25;
  renderer.setPixelRatio(Math.min(devicePixelRatio, dprCap));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x03050b, 1);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x03050b, 0.018);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const envTex = pmrem.fromScene(room, 0.04).texture;
  room.dispose();
  scene.environment = envTex;

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 300);
  const rig = new THREE.Group();
  scene.add(rig);

  const disposables = [envTex, pmrem];
  const track = (...xs) => { disposables.push(...xs); return xs[0]; };

  // Sky dome with a procedural nebula and stars (custom shader).
  const skyMat = track(new THREE.ShaderMaterial({ ...skyShader, side: THREE.BackSide, depthWrite: false, fog: false }));
  const sky = new THREE.Mesh(track(new THREE.SphereGeometry(150, 32, 16)), skyMat);
  scene.add(sky);

  // Lights: a cool key light, a rim light and the environment map.
  const key = new THREE.DirectionalLight(0xdfe9ff, 2.2);
  key.position.set(6, 10, 8);
  const rim = new THREE.PointLight(0x2f6bff, 40, 40, 1.6);
  rim.position.set(0, 2.5, 0);
  scene.add(key, rim, new THREE.AmbientLight(0x1a2440, 0.6));

  // Central core: a glass icosahedron around a bright nucleus.
  const core = new THREE.Group();
  const coreGlass = new THREE.Mesh(track(new THREE.IcosahedronGeometry(1.25, 3)), track(new THREE.MeshPhysicalMaterial({
    color: 0x9fc0ff, metalness: 0, roughness: 0.08, transmission: tier === 'high' ? 1 : 0, thickness: 1.2, ior: 1.4,
    transparent: tier !== 'high', opacity: tier === 'high' ? 1 : 0.35, clearcoat: 1,
  })));
  const nucleus = new THREE.Mesh(track(new THREE.IcosahedronGeometry(0.55, 2)), track(new THREE.MeshStandardMaterial({ color: 0x2f6bff, emissive: 0x2f6bff, emissiveIntensity: 2.2, roughness: 0.3 })));
  const coreHalo = new THREE.Mesh(track(new THREE.PlaneGeometry(6, 6)), track(new THREE.ShaderMaterial({ ...haloShader(0.6, 0.38, 1.0), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));
  core.add(coreGlass, nucleus, coreHalo);
  rig.add(core);

  // Regions on a golden-angle spiral.
  const golden = Math.PI * (3 - Math.sqrt(5));
  const nodes = regions.map((r, i) => {
    const radius = 4.2 + Math.sqrt(i + 1) * 2.35;
    const a = i * golden;
    const pos = new THREE.Vector3(Math.cos(a) * radius, Math.sin(i * 1.7) * 0.9, Math.sin(a) * radius);
    const color = new THREE.Color().setHSL(r.hue / 360, 1, 0.5);
    const group = new THREE.Group();
    group.position.copy(pos);
    group.scale.setScalar(1.45);
    const mat = track(new THREE.MeshPhysicalMaterial({
      color, metalness: 0, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 0.45,
      emissive: color, emissiveIntensity: 0.55, iridescence: tier === 'high' ? 0.3 : 0,
    }));
    const mesh = new THREE.Mesh(track(geometryFor(r.shape)), mat);
    mesh.userData.region = r.id;
    const base = new THREE.Mesh(track(new THREE.TorusGeometry(0.95, 0.012, 8, 96)), track(new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.55 })));
    base.rotation.x = Math.PI / 2;
    base.position.y = -0.75;
    const halo = new THREE.Mesh(track(new THREE.PlaneGeometry(3.6, 3.6)), track(new THREE.ShaderMaterial({ ...haloShader(color.r, color.g, color.b), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));
    group.add(mesh, base, halo);
    rig.add(group);
    return { region: r, group, mesh, halo, base, mat, pos, phase: Math.random() * TAU, hover: 0 };
  });

  // Data links from the core to each region, with travelling pulses.
  const linkPos = [];
  const linkT = [];
  const linkSeed = [];
  nodes.forEach((n, i) => {
    linkPos.push(0, 0, 0, n.pos.x, n.pos.y, n.pos.z);
    linkT.push(0, 1);
    linkSeed.push(i / nodes.length, i / nodes.length);
  });
  const linkGeo = track(new THREE.BufferGeometry());
  linkGeo.setAttribute('position', new THREE.Float32BufferAttribute(linkPos, 3));
  linkGeo.setAttribute('t', new THREE.Float32BufferAttribute(linkT, 1));
  linkGeo.setAttribute('seed', new THREE.Float32BufferAttribute(linkSeed, 1));
  const linkMat = track(new THREE.ShaderMaterial({ ...linkShader, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  rig.add(new THREE.LineSegments(linkGeo, linkMat));

  // Dust: one Points draw call, count scaled by tier.
  const count = tier === 'high' ? 2600 : 1100;
  const dp = new Float32Array(count * 3);
  const ds = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const r = 3 + Math.pow(Math.random(), 0.7) * 22;
    const a = Math.random() * TAU + r * 0.18;
    dp.set([Math.cos(a) * r, (Math.random() - 0.5) * (0.6 + r * 0.08), Math.sin(a) * r], i * 3);
    ds[i] = Math.random();
  }
  const dustGeo = track(new THREE.BufferGeometry());
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  dustGeo.setAttribute('seed', new THREE.BufferAttribute(ds, 1));
  const dustMat = track(new THREE.ShaderMaterial({ ...dustShader, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  dustMat.uniforms.uPixel.value = renderer.getPixelRatio();
  const dust = new THREE.Points(dustGeo, dustMat);
  rig.add(dust);

  // Camera state: orbit angles driven by pointer drag, scroll and focus.
  const view = { theta: 0.6, phi: 1.05, dist: 46, tx: 0, ty: 0, tz: 0, autorotate: !reducedMotion };
  const target = new THREE.Vector3();
  const applyCamera = () => {
    target.set(view.tx, view.ty, view.tz);
    camera.position.set(
      target.x + view.dist * Math.sin(view.phi) * Math.cos(view.theta),
      target.y + view.dist * Math.cos(view.phi),
      target.z + view.dist * Math.sin(view.phi) * Math.sin(view.theta),
    );
    camera.lookAt(target);
  };

  // Pointer: drag to orbit, hover and click to select. Wheel is left to the page.
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let drag = null;
  let hovered = null;
  let interactive = matchMedia('(pointer: fine)').matches;
  const meshes = nodes.map((n) => n.mesh);
  const pick = (e) => {
    ndc.set((e.clientX / width) * 2 - 1, -(e.clientY / height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(meshes, false)[0];
    return hit ? nodes.find((n) => n.mesh === hit.object) : null;
  };
  let pendingMove = null;
  const onDown = (e) => { if (!interactive) return; drag = { x: e.clientX, y: e.clientY, moved: 0 }; canvas.setPointerCapture?.(e.pointerId); };
  const onMove = (e) => {
    if (drag) {
      const dx = e.clientX - drag.x; const dy = e.clientY - drag.y;
      drag.moved += Math.abs(dx) + Math.abs(dy);
      view.theta += dx * 0.005; view.phi = THREE.MathUtils.clamp(view.phi - dy * 0.004, 0.35, 1.45);
      drag.x = e.clientX; drag.y = e.clientY;
      view.autorotate = false;
    } else if (interactive) {
      if (!pendingMove) requestAnimationFrame(() => { hovered = pick(pendingMove); canvas.style.cursor = hovered ? 'pointer' : 'grab'; pendingMove = null; });
      pendingMove = e;
    }
  };
  const onUp = (e) => {
    const wasClick = drag && drag.moved < 6;
    drag = null;
    if (wasClick || (!interactive && e.pointerType !== 'mouse')) {
      const n = pick(e);
      if (n) onSelect?.(n.region.id);
    }
  };
  on(canvas, 'pointerdown', onDown);
  on(canvas, 'pointermove', onMove);
  on(canvas, 'pointerup', onUp);
  on(canvas, 'pointercancel', () => { drag = null; });
  on(canvas, 'webglcontextlost', (e) => { e.preventDefault(); renderer.setAnimationLoop(null); running = false; onLost?.(); });

  // DOM labels: one button per region, projected every frame.
  const labelEls = nodes.map((n) => {
    const b = labels.querySelector(`[data-region="${n.region.id}"]`);
    on(b, 'focus', () => { hovered = n; });
    on(b, 'blur', () => { if (hovered === n) hovered = null; });
    on(b, 'pointerenter', () => { hovered = n; });
    on(b, 'pointerleave', () => { if (hovered === n) hovered = null; });
    return b;
  });

  const v = new THREE.Vector3();
  let width = 0;
  let height = 0;
  const resize = () => {
    width = canvas.clientWidth; height = canvas.clientHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.fov = width < 700 ? 58 : 42;
    applyHero();
    camera.updateProjectionMatrix();
  };
  let heroF = 1;
  const applyHero = () => {
    const shift = width > 900 ? heroF * width * 0.2 : 0;
    if (shift > 0.5) camera.setViewOffset(width, height, -shift, 0, width, height);
    else camera.clearViewOffset();
  };
  let labelsOn = false;
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  // Adaptive quality: lower the pixel ratio when frames are consistently slow.
  const frames = [];
  let lastT = performance.now();
  let running = false;
  let focused = null;
  const t0 = performance.now();

  function frame() {
    const now = performance.now();
    const dt = now - lastT; lastT = now;
    frames.push(dt);
    if (frames.length >= 90) {
      const sorted = [...frames].sort((a, b) => a - b);
      const p90 = sorted[80];
      if (p90 > 30 && dprCap > 1) { dprCap = Math.max(1, dprCap - 0.5); renderer.setPixelRatio(Math.min(devicePixelRatio, dprCap)); dustMat.uniforms.uPixel.value = renderer.getPixelRatio(); }
      frames.length = 0;
      onStats?.({ fps: 1000 / (sorted.reduce((s, x) => s + x, 0) / sorted.length), p90, dpr: renderer.getPixelRatio(), calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures });
    }
    const t = (now - t0) / 1000;
    const motion = reducedMotion ? 0 : 1;
    if (view.autorotate && !focused) view.theta += 0.0008 * motion * Math.min(dt, 50) / 16.7;
    applyCamera();
    skyMat.uniforms.uTime.value = t * motion;
    linkMat.uniforms.uTime.value = t * motion;
    dustMat.uniforms.uTime.value = t * motion;
    dust.rotation.y = t * 0.01 * motion;
    core.rotation.y = t * 0.15 * motion;
    nucleus.scale.setScalar(1 + Math.sin(t * 2) * 0.04 * motion);
    coreHalo.quaternion.copy(camera.quaternion);
    for (const n of nodes) {
      const active = n === hovered || n.region.id === focused;
      n.hover += ((active ? 1 : 0) - n.hover) * 0.12;
      n.mesh.rotation.y = t * 0.3 * motion + n.phase;
      n.mesh.rotation.x = Math.sin(t * 0.4 + n.phase) * 0.2 * motion;
      n.group.position.y = n.pos.y + Math.sin(t * 0.8 + n.phase) * 0.15 * motion;
      n.mesh.scale.setScalar(1 + n.hover * 0.18);
      n.mat.emissiveIntensity = 0.55 + n.hover * 0.9;
      n.halo.quaternion.copy(camera.quaternion);
      n.halo.material.uniforms.uStrength.value = 0.5 + n.hover * 0.8;
      n.base.material.opacity = 0.35 + n.hover * 0.6;
    }
    renderer.render(scene, camera);
    // Project labels after render so they match the frame; skipped while hidden.
    if (!labelsOn) return;
    for (let i = 0; i < nodes.length; i++) {
      const el = labelEls[i];
      if (!el) continue;
      v.copy(nodes[i].group.position).applyMatrix4(rig.matrixWorld);
      v.y += 1.05;
      v.project(camera);
      const visible = v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1;
      el.style.transform = `translate(${Math.round(((v.x + 1) / 2) * width)}px, ${Math.round(((1 - v.y) / 2) * height)}px) translate(-50%, -100%)`;
      const op = visible ? (Math.round(THREE.MathUtils.clamp(1.25 - v.z * 0.6, 0.35, 1) * 20) / 20).toString() : '0';
      if (el.style.opacity !== op) el.style.opacity = op;
      const act = nodes[i] === hovered || nodes[i].region.id === focused;
      if (el.classList.contains('is-active') !== act) el.classList.toggle('is-active', act);
    }
  }

  applyCamera();

  return {
    start() { if (!running) { running = true; lastT = performance.now(); renderer.setAnimationLoop(frame); } },
    stop() { running = false; renderer.setAnimationLoop(null); },
    get running() { return running; },
    renderOnce() { frame(); },
    /** Hero factor 1..0: on wide screens the universe sits to the right of the headline. */
    setHero(f) { heroF = f; applyHero(); },
    setLabelsVisible(v) { labelsOn = v; },
    setInteractive(on) { interactive = on; canvas.classList.toggle('is-exploring', on); },
    /** Scroll progress 0..1 through the universe section: a slow descent into the disc. */
    setProgress(p) {
      if (focused) return;
      view.dist = 46 - p * 20;
      view.phi = 0.55 + p * 0.55;
      view.ty = -p * 0.6;
    },
    intro(done) {
      if (reducedMotion) { done?.(); return null; }
      gsap.killTweensOf(view);
      view.dist = 120; view.phi = 0.25;
      return gsap.timeline({ onComplete: done })
        .to(view, { dist: 46, phi: 1.05 * 0.55 + 0.45, duration: 3.6, ease: 'power3.inOut' }, 0)
        .from(core.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 1.8, ease: 'expo.out' }, 0.4);
    },
    focus(id) {
      const n = nodes.find((x) => x.region.id === id);
      if (!n) return;
      focused = id;
      const want = Math.atan2(n.pos.z, n.pos.x) + 0.35;
      const d = want - view.theta;
      const theta = view.theta + Math.atan2(Math.sin(d), Math.cos(d));
      gsap.killTweensOf(view);
      gsap.to(view, { tx: n.pos.x, ty: n.pos.y, tz: n.pos.z, dist: 7.5, theta, phi: 1.15, duration: reducedMotion ? 0 : 1.4, ease: 'power3.inOut' });
    },
    unfocus() {
      focused = null;
      gsap.killTweensOf(view);
      gsap.to(view, { tx: 0, ty: 0, tz: 0, dist: 40, phi: 0.95, duration: reducedMotion ? 0 : 1.2, ease: 'power3.inOut' });
    },
    info() { return { ...renderer.info.render, ...renderer.info.memory, dpr: renderer.getPixelRatio(), tier }; },
    dispose() {
      this.stop();
      ro.disconnect();
      ac.abort();
      gsap.killTweensOf(view);
      labelEls.forEach((el) => el && (el.style.opacity = '0'));
      for (const d of disposables) d.dispose?.();
      renderer.dispose();
    },
  };
}
