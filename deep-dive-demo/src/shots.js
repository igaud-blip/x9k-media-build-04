import * as THREE from 'three';
import { cut, lines } from './core/timing.js';

export function buildShots(scene, kit) {
  const { person, xray, organs, cam } = kit;
  const total = lines.length;
  const shots = [];

  for (let i = 0; i < total; i++) {
    const start = cut(i);
    const end = i + 1 < total ? cut(i + 1) : 999;
    const isXray = i >= 1 && i < total - 1;
    shots.push({
      start,
      end,
      enter() {
        person.visible = !isXray;
        xray.visible = isXray;
        if (organs && organs.lungs) organs.lungs.visible = isXray;
        if (organs && organs.heart) organs.heart.visible = isXray;
      },
      update(t) {
        const p = Math.min(1, Math.max(0, (t - start) / Math.max(0.5, end - start)));
        cam.position.set(Math.sin(p * 1.2) * 0.4, 1.35 + p * 0.15, 2.6 - p * 0.45);
        cam.lookAt(0, 1.25, 0);
      }
    });
  }
  return shots;
}