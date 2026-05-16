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
  const park = createSchoolyardPark();
  const sticker = createStickerBadge();
  const light = new THREE.DirectionalLight(0xffffff, 2.2);
  const fill = new THREE.AmbientLight(0x9fc7ff, 1.8);

  light.position.set(3, 5, 4);
  sticker.visible = false;
  scene.add(fill, light, park, board, sticker);

  let actionKick = 0;
  let runSpeed = 0.006;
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

    board.rotation.y += runSpeed;
    board.position.y = 0.28 + Math.sin(Date.now() * 0.004) * 0.08 + actionKick;
    sticker.rotation.z += 0.02;
    actionKick *= 0.9;
    renderer.render(scene, camera);
    frameId = window.requestAnimationFrame(animate);
  }

  const observer = new ResizeObserver(resize);
  observer.observe(container);
  resize();
  animate();

  return {
    reactToAction(action, state) {
      if (action === ACTIONS.startRun) {
        runSpeed = 0.025;
        sticker.visible = false;
        board.scale.set(1, 1, 1);
        actionKick = 0.18;
      } else if (action === ACTIONS.chargeJump) {
        if (!state?.jumpCharged) {
          return;
        }

        board.scale.set(1.08, 0.92, 1.08);
        actionKick = -0.04;
      } else if (action === ACTIONS.releaseJump) {
        if (!state?.airborne) {
          return;
        }

        board.scale.set(1, 1, 1);
        actionKick = 0.42;
      } else if (action === ACTIONS.performTrick) {
        if (!state?.trickPerformed) {
          return;
        }

        board.rotation.x += Math.PI * 0.5;
        actionKick = 0.38;
      } else if (action === ACTIONS.land) {
        if (state?.phase !== 'running' && state?.phase !== 'finished') {
          return;
        }

        board.scale.set(1, 1, 1);
        board.rotation.z *= 0.3;
        actionKick = -0.03;
        if (state?.rewardText) {
          sticker.visible = true;
        }
      }
    },
    dispose() {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      observer.disconnect();
      scene.traverse((object) => {
        object.geometry?.dispose();
        if (Array.isArray(object.material)) {
          object.material.forEach((material) => material.dispose());
        } else {
          object.material?.dispose();
        }
      });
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

function createSchoolyardPark() {
  const group = new THREE.Group();
  const ground = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 0.12, 2.9),
    new THREE.MeshStandardMaterial({ color: 0x43506b, roughness: 0.85 }),
  );
  const rail = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.04, 3.4, 24),
    new THREE.MeshStandardMaterial({ color: 0xffd166, metalness: 0.35, roughness: 0.25 }),
  );
  const cone = new THREE.Mesh(
    new THREE.ConeGeometry(0.18, 0.42, 24),
    new THREE.MeshStandardMaterial({ color: 0xff7a59, roughness: 0.55 }),
  );

  ground.position.y = -0.22;
  rail.rotation.z = Math.PI / 2;
  rail.position.set(0, 0.08, -0.9);
  cone.position.set(-2, 0.05, 0.95);
  group.add(ground, rail, cone);

  return group;
}

function createStickerBadge() {
  const badge = new THREE.Mesh(
    new THREE.CylinderGeometry(0.48, 0.48, 0.08, 6),
    new THREE.MeshStandardMaterial({ color: 0xfff275, roughness: 0.35 }),
  );
  badge.position.set(1.95, 1.35, 0);
  badge.rotation.x = Math.PI / 2;
  return badge;
}
