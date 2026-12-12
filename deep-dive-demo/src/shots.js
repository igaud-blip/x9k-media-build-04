import * as THREE from 'three';
import { clamp, lerp, eo } from './core/lib.js';
import { L, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { Human } from './core/human.js';
import * as SETS from './core/sets.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const cut = (i) => Math.max(0, L(i).s - 0.12);

export function buildShots(E) {
  const total = T.lines.length;
  const shots = [];
  for (let i = 0; i < total; i++) {
    const isXray = i >= 1 && i < total - 1;
    shots.push({
      id: `shot_${i}`,
      at: cut(i),
      note: T.lines[i].text,
      draw(lt, d, t, blit) {
        const p = clamp(lt / Math.max(0.5, d), 0, 1);
        const k = eo(p);
        const scene = isXray ? SETS.xrayLab() : SETS.sunlitRoom();
        const h = Human({ xray: isXray, pose: 'stand' });
        scene.add(h.root);
        camera.position.copy(V3(lerp(-0.25, 0.25, k), 1.38, lerp(2.5, 1.9, k)));
        camera.lookAt(0, 1.25, 0);
        E.render(scene, camera);
        blit();
      }
    });
  }
  return { shots, cues: [] };
}