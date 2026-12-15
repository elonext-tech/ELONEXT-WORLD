/**
 * Concept A scene: the AI-LABS core at the centre and 20 department districts
 * around it. Every countable thing is drawn from data, in instanced batches:
 * one crystal per skill (400), one beacon per agent (60), one ring per
 * temporary profile (40) and six satellites for the central functions.
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { studioEnvironment } from './studio.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { gsap } from 'gsap';

const RADIUS = 15;
const TAU = Math.PI * 2;

export function districtPosition(i, n) {
  const a = (i / n) * TAU - Math.PI / 2;
  const r = RADIUS + (i % 2 ? 2.2 : 0);
  return new THREE.Vector3(Math.cos(a) * r, (i % 2 ? 0.6 : 0), Math.sin(a) * r);
}

/** One emblem per department, so each district reads differently at a glance. */
function emblemGeometry(shape) {
  const G = THREE;
  const at = (g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { g.rotateX(rx); g.rotateY(ry); g.rotateZ(rz); g.translate(x, y, z); return g; };
  const merge = (parts) => mergeGeometries(parts.map((g) => (g.index ? g.toNonIndexed() : g)));
  switch (shape) {
    // Processing core: a faceted core inside two crossed orbit rings.
    case 'icosa': return merge([new G.IcosahedronGeometry(0.5, 0), at(new G.TorusGeometry(0.78, 0.035, 8, 64), 0, 0, 0, Math.PI / 2.3), at(new G.TorusGeometry(0.78, 0.035, 8, 64), 0, 0, 0, Math.PI / 2.3, 0, Math.PI / 2.2)]);
    // Modular architecture: interlocking modules of different sizes.
    case 'box': return merge([at(new G.BoxGeometry(0.55, 0.55, 0.55), -0.28, -0.28, 0), at(new G.BoxGeometry(0.42, 0.42, 0.42), 0.3, -0.34, 0.1), at(new G.BoxGeometry(0.48, 0.48, 0.48), 0.05, 0.25, -0.05, 0, 0.5), at(new G.BoxGeometry(0.26, 0.26, 0.26), 0.42, 0.22, 0.2)]);
    // Interfaces: three screens in an arc, the middle one forward.
    case 'octa': return merge([at(new G.BoxGeometry(0.62, 0.9, 0.04), 0, 0, 0.08), at(new G.BoxGeometry(0.5, 0.74, 0.04), -0.6, -0.04, -0.12, 0, 0.55), at(new G.BoxGeometry(0.5, 0.74, 0.04), 0.6, -0.04, -0.12, 0, -0.55)]);
    case 'dodeca': return new G.DodecahedronGeometry(0.75, 0);
    // Visual studio: a lens ring around a sphere.
    case 'torus': return merge([at(new G.TorusGeometry(0.6, 0.1, 20, 64), 0, 0, 0, Math.PI / 2.4), new G.SphereGeometry(0.3, 32, 20)]);
    case 'knot': return new G.TorusKnotGeometry(0.42, 0.13, 120, 14);
    // Systems infrastructure: a server rack of four units.
    case 'cylinder': { const parts = []; for (let i = 0; i < 4; i++) parts.push(at(new G.BoxGeometry(0.9, 0.2, 0.6), 0, -0.36 + i * 0.25)); parts.push(at(new G.BoxGeometry(0.05, 1.05, 0.05), -0.47, 0, 0.3), at(new G.BoxGeometry(0.05, 1.05, 0.05), 0.47, 0, 0.3)); return merge(parts); }
    // Devices: a phone in front of a tablet.
    case 'capsule': return merge([at(new G.BoxGeometry(0.42, 0.84, 0.05), 0.22, -0.06, 0.12, 0, -0.2), at(new G.BoxGeometry(0.78, 1.0, 0.05), -0.2, 0.06, -0.12, 0, 0.25)]);
    // Test laboratory: a flask.
    case 'prism': return merge([at(new G.ConeGeometry(0.55, 0.8, 32, 1, true), 0, -0.2), at(new G.CylinderGeometry(0.15, 0.15, 0.5, 24, 1, true), 0, 0.42), at(new G.CylinderGeometry(0.55, 0.55, 0.04, 32), 0, -0.6)]);
    case 'tower': return new G.CylinderGeometry(0.22, 0.5, 1.5, 6);
    // Financial intelligence: stacks of coins rising.
    case 'coin': { const parts = []; [2, 3, 5].forEach((n, x) => { for (let y = 0; y < n; y++) parts.push(at(new G.CylinderGeometry(0.22, 0.22, 0.09, 32), (x - 1) * 0.5, -0.45 + y * 0.11)); }); return merge(parts); }
    case 'cloud': return merge([at(new G.SphereGeometry(0.42, 24, 16), -0.35), at(new G.SphereGeometry(0.5, 24, 16), 0.1, 0.12), at(new G.SphereGeometry(0.36, 24, 16), 0.5, -0.05)]);
    case 'bars': return merge([at(new G.BoxGeometry(0.26, 0.6, 0.26), -0.38, -0.3), at(new G.BoxGeometry(0.26, 1, 0.26), 0, -0.1), at(new G.BoxGeometry(0.26, 1.4, 0.26), 0.38, 0.1)]);
    // Information store: three stacked disks.
    case 'stack': return merge([0, 1, 2].map((i) => at(new G.CylinderGeometry(0.55, 0.55, 0.24, 48), 0, -0.32 + i * 0.32)));
    // Planning board: three columns with different amounts of work.
    case 'grid': { const parts = []; [3, 2, 1].forEach((n, x) => { for (let y = 0; y < n; y++) parts.push(at(new G.BoxGeometry(0.3, 0.2, 0.05), (x - 1) * 0.38, 0.32 - y * 0.26)); }); parts.push(at(new G.BoxGeometry(1.2, 0.9, 0.02), 0, 0.06, -0.06)); return merge(parts); }
    case 'rings': return merge([new G.TorusGeometry(0.6, 0.06, 12, 64), at(new G.TorusGeometry(0.6, 0.06, 12, 64), 0, 0, 0, Math.PI / 2), at(new G.TorusGeometry(0.6, 0.06, 12, 64), 0, 0, 0, 0, Math.PI / 2)]);
    case 'gear': { const parts = [at(new G.CylinderGeometry(0.5, 0.5, 0.24, 36), 0, 0, 0, Math.PI / 2)]; for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; parts.push(at(new G.BoxGeometry(0.18, 0.2, 0.24), Math.cos(a) * 0.58, Math.sin(a) * 0.58, 0, 0, 0, a)); } return merge(parts); }
    case 'shield': { const sh = new G.Shape(); sh.moveTo(0, 0.7); sh.quadraticCurveTo(0.55, 0.62, 0.6, 0.45); sh.quadraticCurveTo(0.55, -0.3, 0, -0.75); sh.quadraticCurveTo(-0.55, -0.3, -0.6, 0.45); sh.quadraticCurveTo(-0.55, 0.62, 0, 0.7); const g = new G.ExtrudeGeometry(sh, { depth: 0.2, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 3 }); g.translate(0, 0, -0.1); return g; }
    case 'book': return merge([at(new G.BoxGeometry(0.6, 0.85, 0.06), -0.27, 0, 0, 0, 0.45), at(new G.BoxGeometry(0.6, 0.85, 0.06), 0.27, 0, 0, 0, -0.45)]);
    case 'beacon': return merge([at(new G.ConeGeometry(0.42, 0.9, 32), 0, -0.2), at(new G.SphereGeometry(0.24, 24, 16), 0, 0.42)]);
    default: return new G.OctahedronGeometry(0.8, 0);
  }
}

export function createUniverse({ canvas, departments, tier = 'high', reducedMotion = false, embedded = false, onPick, onHover }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: tier === 'high', powerPreference: 'high-performance' });
  let dprCap = tier === 'high' ? 1.75 : 1.25;
  renderer.setPixelRatio(Math.min(devicePixelRatio, dprCap));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x02040a, 1);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x02040a, 0.016);
  const env = studioEnvironment(renderer);
  scene.environment = env;

  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 400);
  camera.position.set(0, 19, 33);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.minDistance = 6;
  controls.maxDistance = 70;
  controls.maxPolarAngle = Math.PI * 0.47;
  controls.enablePan = false;
  controls.autoRotate = !reducedMotion;
  controls.autoRotateSpeed = 0.25;
  controls.keys = {};
  const coarse = matchMedia('(pointer: coarse)').matches;
  // Embedded in a scrolling page, the scene only takes the wheel and one-finger
  // drags after the visitor chooses to explore, so the page keeps scrolling.
  let exploring = !embedded;
  const applyExplore = () => {
    controls.enableZoom = exploring;
    controls.enableRotate = exploring || !coarse;
    canvas.style.touchAction = exploring ? 'none' : 'pan-y';
  };
  applyExplore();

  const key = new THREE.DirectionalLight(0xffffff, 2);
  key.position.set(10, 20, 8);
  const fill = new THREE.HemisphereLight(0x8fb0ff, 0x020408, 0.6);
  const coreLight = new THREE.PointLight(0x4f86ff, 60, 30, 2);
  scene.add(key, fill, coreLight);

  const disposables = [env];
  const track = (...xs) => { disposables.push(...xs); return xs[0]; };

  // Ground: a dark mirror-like disc with a soft blue pool of light (shader).
  const groundMat = track(new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `varying vec2 vUv;
      void main(){
        float d = length(vUv - 0.5) * 2.0;
        float pool = exp(-d * d * 10.0) * 0.35;
        float ring = smoothstep(0.012, 0.0, abs(d - 0.5)) * 0.18 + smoothstep(0.01, 0.0, abs(d - 0.56)) * 0.1;
        float a = (pool + ring) * (1.0 - smoothstep(0.7, 1.0, d));
        gl_FragColor = vec4(vec3(0.3, 0.5, 1.0) * (pool * 1.4 + ring), a);
      }`,
  }));
  const ground = new THREE.Mesh(track(new THREE.CircleGeometry(60, 96)), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.4;
  scene.add(ground);

  // Stars: one point cloud, deterministic.
  const starGeo = track(new THREE.BufferGeometry());
  const starCount = tier === 'high' ? 1400 : 700;
  const sp = new Float32Array(starCount * 3);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < starCount; i++) {
    const u = rnd() * TAU;
    const v = Math.acos(rnd() * 1.6 - 0.6);
    const r = 140 + rnd() * 60;
    sp.set([Math.sin(v) * Math.cos(u) * r, Math.cos(v) * r, Math.sin(v) * Math.sin(u) * r], i * 3);
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  scene.add(new THREE.Points(starGeo, track(new THREE.PointsMaterial({ color: 0xcfdcff, size: 1.4, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.7 }))));

  // Core: glass shell, blue heart, six satellites (central functions).
  const coreGroup = new THREE.Group();
  const shell = new THREE.Mesh(track(new THREE.IcosahedronGeometry(2.6, 1)), track(new THREE.MeshPhysicalMaterial({
    color: 0xeef4ff, roughness: 0.05, metalness: 0, transmission: tier === 'high' ? 1 : 0, transparent: tier !== 'high', opacity: tier === 'high' ? 1 : 0.35,
    thickness: 0.5, ior: 1.4, clearcoat: 1, flatShading: true, envMapIntensity: 2.2, emissive: 0x16306e, emissiveIntensity: 0.35,
    attenuationColor: new THREE.Color(0xa9c4ff), attenuationDistance: 3, specularIntensity: 1,
  })));
  shell.userData.pick = 'core';
  const heart = new THREE.Mesh(track(new THREE.IcosahedronGeometry(1.1, 3)), track(new THREE.MeshStandardMaterial({ color: 0x2f6bff, emissive: 0x2f6bff, emissiveIntensity: 1.6, roughness: 0.3 })));
  const facets = new THREE.LineSegments(track(new THREE.EdgesGeometry(shell.geometry)), track(new THREE.LineBasicMaterial({ color: 0x9fbcff, transparent: true, opacity: 0.35 })));
  shell.add(facets);
  coreGroup.add(shell, heart);
  const satGeo = track(new THREE.OctahedronGeometry(0.32, 0));
  const satMat = track(new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.1, clearcoat: 1, emissive: 0x9fbcff, emissiveIntensity: 0.25 }));
  const satellites = [];
  for (let i = 0; i < 6; i++) {
    const s = new THREE.Mesh(satGeo, satMat);
    satellites.push(s);
    coreGroup.add(s);
  }
  const orbitMat = track(new THREE.MeshBasicMaterial({ color: 0x7fa2ff, transparent: true, opacity: 0.35 }));
  const orbit = new THREE.Mesh(track(new THREE.TorusGeometry(4.2, 0.015, 6, 160)), orbitMat);
  orbit.rotation.x = Math.PI / 2;
  coreGroup.add(orbit);
  coreGroup.position.y = 3.2;
  scene.add(coreGroup);

  // Districts.
  const n = departments.length;
  const platGeo = track(new THREE.CylinderGeometry(2.4, 2.6, 0.35, 6));
  const platMat = track(new THREE.MeshPhysicalMaterial({ color: 0x0b1224, metalness: 0.6, roughness: 0.35, clearcoat: 0.6, envMapIntensity: 0.8 }));
  const monoGeo = track(new THREE.BoxGeometry(0.42, 2.6, 0.42));
  const monoMat = track(new THREE.MeshPhysicalMaterial(tier === 'high'
    ? { color: 0xf3f7ff, roughness: 0.05, transmission: 1, thickness: 0.6, ior: 1.5, clearcoat: 1, attenuationColor: new THREE.Color(0xbcd2ff), attenuationDistance: 2, envMapIntensity: 1.4 }
    : { color: 0xcfdcff, roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.7, clearcoat: 1, emissive: 0x16306e, emissiveIntensity: 0.5, envMapIntensity: 1.6 }));
  const emblems = [];
  const edgeGeo = track(new THREE.TorusGeometry(2.5, 0.03, 4, 6));
  const linkMat = track(new THREE.LineBasicMaterial({ color: 0x5b8cff, transparent: true, opacity: 0.1 }));
  const linkPts = [];
  const platforms = [];
  const centers = [];
  const edges = [];
  departments.forEach((d, i) => {
    const p = districtPosition(i, n);
    centers.push(p);
    const g = new THREE.Group();
    g.position.copy(p);
    g.rotation.y = -Math.atan2(p.z, p.x) + Math.PI / 6;
    const plat = new THREE.Mesh(platGeo, platMat);
    plat.userData.pick = d.id;
    const mono = new THREE.Mesh(monoGeo, monoMat);
    mono.position.y = 1.5;
    mono.userData.pick = d.id;
    const hue = new THREE.Color().setHSL(d.hue / 360, 0.7, 0.62);
    const emblemMat = track(new THREE.MeshPhysicalMaterial({
      color: new THREE.Color().setHSL(d.hue / 360, 0.55, 0.72), roughness: 0.1, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.06,
      emissive: hue, emissiveIntensity: 0.4, envMapIntensity: 1.5, iridescence: tier === 'high' ? 0.25 : 0,
    }));
    const emblem = new THREE.Mesh(track(emblemGeometry(d.shape)), emblemMat);
    emblem.position.y = 3.95;
    emblem.scale.setScalar(1.35);
    emblem.userData.pick = d.id;
    emblems.push(emblem);
    const edgeMat = track(new THREE.MeshBasicMaterial({ color: hue, transparent: true, opacity: 0.55 }));
    const edge = new THREE.Mesh(edgeGeo, edgeMat);
    edge.rotation.x = Math.PI / 2;
    edge.position.y = 0.19;
    edges.push(edge);
    g.add(plat, mono, edge, emblem);
    scene.add(g);
    platforms.push(plat, mono, emblem);
    linkPts.push(0, 3.2, 0, p.x, 0.2 + p.y, p.z);
  });
  // All 20 links in one draw call.
  const links = new THREE.BufferGeometry();
  links.setAttribute('position', new THREE.Float32BufferAttribute(linkPts, 3));
  scene.add(new THREE.LineSegments(track(links), linkMat));

  // Instanced counts.
  const skillTotal = departments.reduce((s, d) => s + d.skills.length, 0);
  const skillGeo = track(new THREE.OctahedronGeometry(0.16, 0));
  skillGeo.scale(0.8, 1.6, 0.8);
  const skillMat = track(new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.12, clearcoat: 1, envMapIntensity: 1.4 }));
  const skills = new THREE.InstancedMesh(skillGeo, skillMat, skillTotal);
  const agentGeo = track(new THREE.SphereGeometry(0.17, 16, 12));
  const agentMat = track(new THREE.MeshStandardMaterial({ color: 0x9fbcff, emissive: 0x3f78ff, emissiveIntensity: 2.2 }));
  const agentTotal = departments.reduce((s, d) => s + Object.keys(d.agents).length, 0);
  const agents = new THREE.InstancedMesh(agentGeo, agentMat, agentTotal);
  const profGeo = track(new THREE.TorusGeometry(1, 0.02, 6, 64));
  const profMat = track(new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.4 }));
  const profTotal = departments.reduce((s, d) => s + (d.profiles?.length || 0), 0);
  const profiles = new THREE.InstancedMesh(profGeo, profMat, Math.max(1, profTotal));
  profiles.count = profTotal;

  const skillSlots = [];
  const agentSlots = [];
  const tint = new THREE.Color();
  const cBase = new THREE.Color(0xdfe8ff);
  const dummy = new THREE.Object3D();
  let si = 0;
  let ai = 0;
  let pi = 0;
  departments.forEach((d, i) => {
    const c = centers[i];
    d.skills.forEach((s, k) => {
      const a = (k / d.skills.length) * TAU;
      skillSlots.push({ c, a, r: 1.55 + (k % 2) * 0.25, y: 0.75 + (k % 4) * 0.28 });
      skills.setColorAt(si++, tint.copy(cBase).lerp(new THREE.Color().setHSL(d.hue / 360, 0.8, 0.7), 0.18 + (k % 3) * 0.06));
    });
    Object.keys(d.agents).forEach((_, k) => {
      agentSlots.push({ c, a: (k / 3) * TAU + i });
      ai++;
    });
    (d.profiles || []).forEach((_, k) => {
      dummy.position.set(c.x, c.y + 1.1 + k * 0.6, c.z);
      dummy.rotation.set(Math.PI / 2, 0, 0);
      const s = 1.05 - k * 0.2;
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      profiles.setMatrixAt(pi++, dummy.matrix);
    });
  });
  scene.add(skills, agents, profiles);

  function animateInstances(t) {
    const spin = reducedMotion ? 0 : t * 0.00018;
    skillSlots.forEach((s, k) => {
      const a = s.a + spin;
      dummy.position.set(s.c.x + Math.cos(a) * s.r, s.c.y + s.y, s.c.z + Math.sin(a) * s.r);
      dummy.rotation.set(0, a * 2, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      skills.setMatrixAt(k, dummy.matrix);
    });
    skills.instanceMatrix.needsUpdate = true;
    agentSlots.forEach((s, k) => {
      const a = s.a - spin * 2.2;
      dummy.position.set(s.c.x + Math.cos(a) * 0.95, s.c.y + 2.6 + Math.sin(a * 2) * 0.1, s.c.z + Math.sin(a) * 0.95);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      agents.setMatrixAt(k, dummy.matrix);
    });
    agents.instanceMatrix.needsUpdate = true;
    satellites.forEach((s, k) => {
      const a = (k / 6) * TAU + spin * 1.5;
      s.position.set(Math.cos(a) * 4.2, Math.sin(a * 3) * 0.2, Math.sin(a) * 4.2);
      s.rotation.y = a;
    });
    shell.rotation.y = spin * 0.6;
    heart.scale.setScalar(1 + (reducedMotion ? 0 : Math.sin(t * 0.0016) * 0.04));
    emblems.forEach((e, k) => { e.rotation.y = spin * 3 + k; e.position.y = 3.75 + (reducedMotion ? 0 : Math.sin(t * 0.0009 + k) * 0.08); });
  }

  // Sizing and adaptive resolution.
  let inset = 0;
  const resize = () => {
    const w = canvas.clientWidth;
    const hh = canvas.clientHeight;
    if (!w || !hh) return;
    renderer.setSize(w, hh, false);
    camera.aspect = w / hh;
    // Keeps the focused district centred in the area the side panel leaves free.
    if (inset) camera.setViewOffset(w, hh, -inset, 0, w, hh);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  // Picking: rAF-throttled hover, click only when the pointer did not drag.
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const pickables = [shell, ...platforms];
  let hovered = null;
  let pendingMove = null;
  let down = null;
  const pointers = new Set();
  let multi = false;
  const pick = (x, y) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    return ray.intersectObjects(pickables, false)[0]?.object.userData.pick ?? null;
  };
  const ac = new AbortController();
  const opt = { signal: ac.signal };
  canvas.addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') pendingMove = e; }, opt);
  canvas.addEventListener('pointerdown', (e) => {
    pointers.add(e.pointerId);
    if (pointers.size > 1) multi = true;
    if (e.isPrimary) { down = { x: e.clientX, y: e.clientY }; multi = pointers.size > 1; }
    controls.autoRotate = false;
  }, opt);
  const release = (e) => {
    pointers.delete(e.pointerId);
    const start = down;
    if (e.isPrimary) down = null;
    // A tap: primary pointer, no pinch during the gesture, barely moved.
    if (e.type !== 'pointerup' || !e.isPrimary || multi || !start || Math.hypot(e.clientX - start.x, e.clientY - start.y) > 6) return;
    const id = pick(e.clientX, e.clientY);
    if (id) onPick?.(id);
  };
  canvas.addEventListener('pointerup', release, opt);
  canvas.addEventListener('pointercancel', release, opt);
  canvas.addEventListener('pointerleave', () => { pendingMove = null; if (hovered) { hovered = null; onHover?.(null); } }, opt);
  canvas.addEventListener('wheel', () => { if (exploring) controls.autoRotate = false; }, { ...opt, passive: true });

  const projected = new THREE.Vector3();
  function screenOf(id) {
    if (id === 'core') projected.set(0, 6.4, 0);
    else {
      const i = departments.findIndex((d) => d.id === id);
      if (i < 0) return null;
      projected.copy(centers[i]).setY(centers[i].y + 4.9);
    }
    projected.project(camera);
    if (projected.z > 1) return null;
    return { x: (projected.x * 0.5 + 0.5) * canvas.clientWidth, y: (-projected.y * 0.5 + 0.5) * canvas.clientHeight };
  }

  // Camera flights.
  let focus = null;
  function flyTo(id, { instant = reducedMotion } = {}) {
    focus = id;
    controls.autoRotate = false;
    let target;
    let pos;
    if (id === 'core' || id == null) {
      target = new THREE.Vector3(0, id ? 3 : 0, 0);
      pos = id ? new THREE.Vector3(0, 7, 13) : new THREE.Vector3(0, 19, 33);
    } else {
      const i = departments.findIndex((d) => d.id === id);
      const c = centers[i];
      const out = c.clone().setY(0).normalize();
      target = new THREE.Vector3(c.x, c.y + 2, c.z);
      pos = c.clone().add(out.multiplyScalar(8.5)).add(new THREE.Vector3(out.z * 3, 4.5, -out.x * 3));
    }
    gsap.killTweensOf(camera.position);
    gsap.killTweensOf(controls.target);
    const d = instant ? 0 : 1.6;
    gsap.to(camera.position, { x: pos.x, y: pos.y, z: pos.z, duration: d, ease: 'power3.inOut' });
    gsap.to(controls.target, { x: target.x, y: target.y, z: target.z, duration: d, ease: 'power3.inOut' });
    edges.forEach((e, k) => { e.material.opacity = id && departments[k].id === id ? 1 : 0.55; });
  }

  const frames = [];
  let last = performance.now();
  let running = false;
  function frame(t) {
    frames.push(t - last);
    last = t;
    if (frames.length >= 90) {
      frames.sort((a, b) => a - b);
      if (frames[80] > 30 && dprCap > 0.75) { dprCap = Math.max(0.75, dprCap - 0.25); renderer.setPixelRatio(Math.min(devicePixelRatio, dprCap)); }
      frames.length = 0;
    }
    if (pendingMove) {
      const id = pick(pendingMove.clientX, pendingMove.clientY);
      pendingMove = null;
      if (id !== hovered) { hovered = id; canvas.style.cursor = id ? 'pointer' : ''; onHover?.(id); }
    }
    if (!reducedMotion) animateInstances(t);
    controls.update();
    renderer.render(scene, camera);
  }

  const onLost = () => { api.stop(); canvas.dispatchEvent(new CustomEvent('scene-lost', { bubbles: true })); };
  canvas.addEventListener('webglcontextlost', onLost, opt);

  const api = {
    flyTo,
    setExplore(on) { exploring = !!on || !embedded; applyExplore(); if (on) controls.autoRotate = false; },
    setInset(px) { inset = Math.round(px); resize(); },
    screenOf,
    get focus() { return focus; },
    get hovered() { return hovered; },
    orbit(dx, dy) { controls.autoRotate = false; const s = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target)); s.theta += dx; s.phi = Math.min(controls.maxPolarAngle, Math.max(0.2, s.phi + dy)); camera.position.copy(controls.target).add(new THREE.Vector3().setFromSpherical(s)); },
    zoom(f) { controls.autoRotate = false; const v = camera.position.clone().sub(controls.target); const len = Math.min(controls.maxDistance, Math.max(controls.minDistance, v.length() * f)); camera.position.copy(controls.target).add(v.setLength(len)); },
    start() { if (!running) { running = true; last = performance.now(); renderer.setAnimationLoop(frame); } },
    stop() { running = false; renderer.setAnimationLoop(null); },
    get running() { return running; },
    info: () => ({ calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures, dpr: renderer.getPixelRatio(), tier, skills: skillTotal, agents: agentTotal, profiles: profTotal }),
    dispose() {
      api.stop();
      ac.abort();
      ro.disconnect();
      controls.dispose();
      gsap.killTweensOf(camera.position);
      gsap.killTweensOf(controls.target);
      skills.dispose(); agents.dispose(); profiles.dispose();
      disposables.forEach((x) => x.dispose());
      renderer.dispose();
    },
  };
  animateInstances(0);
  return api;
}
