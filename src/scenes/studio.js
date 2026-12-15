/**
 * A dark photo studio used as the environment map: black walls and a few
 * soft boxes, so glass and clear coat pick up crisp highlights instead of
 * the even grey of a generic room.
 */
import * as THREE from 'three';

export function studioEnvironment(renderer) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x020309);
  const box = new THREE.Mesh(new THREE.BoxGeometry(20, 12, 20), new THREE.MeshBasicMaterial({ color: 0x03050c, side: THREE.BackSide }));
  scene.add(box);
  const panel = (w, h, color, intensity, pos, look) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide }));
    m.position.set(...pos);
    m.lookAt(...look);
    scene.add(m);
    return m;
  };
  panel(9, 2.2, 0xffffff, 3.2, [0, 5.8, 2], [0, 0, 0]); // top soft box
  panel(1.2, 8, 0x6f9bff, 4.5, [-8, 1, 3], [0, 0, 0]); // blue strip, left
  panel(1, 7, 0xffffff, 2.4, [8, 0.5, 4], [0, 0, 0]); // white strip, right
  panel(10, 1.4, 0x2f6bff, 2.2, [0, -3.5, -8], [0, 0, 0]); // low back glow
  panel(3, 3, 0xdfe8ff, 1.2, [0, 1, 9.5], [0, 0, 0]); // front fill, for reflections toward the camera
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(scene, 0.02).texture;
  scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
  pmrem.dispose();
  return env;
}
