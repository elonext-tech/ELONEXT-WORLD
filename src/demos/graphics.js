import { h } from '../ui/dom.js';

export async function mount(root, { webgl }) {
  if (!webgl) {
    root.append(h('p', { class: 'note', text: 'WebGL indisponível neste aparelho ou modo leve ativo. A demonstração 3D foi omitida.' }));
    return;
  }
  const THREE = await import('three');
  const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js');
  const canvas = h('canvas', { class: 'demo-canvas', 'aria-label': 'Esfera com material físico ajustável' });
  const sliders = {};
  const ctl = (key, label, min, max, step, value) => {
    const i = h('input', { type: 'range', min, max, step, value });
    sliders[key] = i;
    return h('label', { class: 'range' }, h('span', { text: label }), i);
  };
  root.append(canvas, h('div', { class: 'controls' }, ctl('roughness', 'Rugosidade', 0, 1, 0.01, 0.18), ctl('metalness', 'Metal', 0, 1, 0.01, 0.9), ctl('transmission', 'Transmissão', 0, 1, 0.01, 0), ctl('clearcoat', 'Verniz', 0, 1, 0.01, 0.6)));
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const env = pmrem.fromScene(room, 0.04).texture;
  room.dispose();
  scene.environment = env;
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 20);
  camera.position.set(0, 0, 4.2);
  const geo = new THREE.TorusKnotGeometry(0.8, 0.28, 220, 32);
  const mat = new THREE.MeshPhysicalMaterial({ color: 0x3b7bff, thickness: 0.6, ior: 1.45 });
  const mesh = new THREE.Mesh(geo, mat);
  scene.add(mesh);
  const apply = () => { for (const k in sliders) mat[k] = +sliders[k].value; };
  Object.values(sliders).forEach((s) => s.addEventListener('input', apply));
  apply();
  const resize = () => {
    const w = canvas.clientWidth; const hh = canvas.clientHeight;
    renderer.setSize(w, hh, false); camera.aspect = w / hh; camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize); ro.observe(canvas);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  renderer.setAnimationLoop((t) => {
    if (!still) { mesh.rotation.y = t / 2400; mesh.rotation.x = t / 3600; }
    renderer.render(scene, camera);
  });
  return () => {
    renderer.setAnimationLoop(null); ro.disconnect();
    geo.dispose(); mat.dispose(); env.dispose(); pmrem.dispose(); renderer.dispose(); renderer.forceContextLoss();
  };
}
