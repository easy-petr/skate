import * as THREE from 'three';
import { ACTIONS } from './prototypeState.js';

export function createSkateScene(container) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.append(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 100);
  camera.position.set(0, 2.3, 6);

  const board = createBoard();
  const ramp = createRamp();
  const light = new THREE.DirectionalLight(0xffffff, 2.2);
  const fill = new THREE.AmbientLight(0x7aa2ff, 1.6);

  light.position.set(3, 5, 4);
  scene.add(fill, light, ramp, board);

  let actionKick = 0;
  let frameId = 0;
  let disposed = false;

  function resize() {
    const width = container.clientWidth;
    const height = container.clientHeight;

    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  function animate() {
    if (disposed) {
      return;
    }

    board.rotation.y += 0.01;
    board.position.y = 0.28 + Math.sin(Date.now() * 0.004) * 0.08 + actionKick;
    actionKick *= 0.9;
    renderer.render(scene, camera);
    frameId = window.requestAnimationFrame(animate);
  }

  const observer = new ResizeObserver(resize);
  observer.observe(container);
  resize();
  animate();

  return {
    reactToAction(action) {
      if (action === ACTIONS.left) {
        board.rotation.z += 0.12;
      } else if (action === ACTIONS.right) {
        board.rotation.z -= 0.12;
      } else if (action === ACTIONS.push) {
        actionKick = 0.18;
      } else if (action === ACTIONS.trick) {
        board.rotation.x += Math.PI * 0.5;
        actionKick = 0.38;
      }
    },
    dispose() {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      observer.disconnect();
      renderer.dispose();
      container.replaceChildren();
    },
  };
}

function createBoard() {
  const group = new THREE.Group();
  const deck = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 0.14, 0.7),
    new THREE.MeshStandardMaterial({ color: 0x7ef9c2, roughness: 0.45 }),
  );
  const truckMaterial = new THREE.MeshStandardMaterial({ color: 0xd6e4ff, metalness: 0.35 });
  const wheelMaterial = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.5 });

  deck.position.y = 0.25;
  group.add(deck);

  for (const x of [-0.72, 0.72]) {
    const truck = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.88), truckMaterial);
    truck.position.set(x, 0.1, 0);
    group.add(truck);

    for (const z of [-0.5, 0.5]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.18, 24), wheelMaterial);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(x, 0, z);
      group.add(wheel);
    }
  }

  return group;
}

function createRamp() {
  const group = new THREE.Group();
  const ground = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, 0.12, 2.6),
    new THREE.MeshStandardMaterial({ color: 0x26314d, roughness: 0.8 }),
  );
  const rail = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.04, 3.4, 24),
    new THREE.MeshStandardMaterial({ color: 0x8fb3ff, metalness: 0.6, roughness: 0.25 }),
  );

  ground.position.y = -0.22;
  rail.rotation.z = Math.PI / 2;
  rail.position.set(0, 0.08, -0.9);
  group.add(ground, rail);

  return group;
}
