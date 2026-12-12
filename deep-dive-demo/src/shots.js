import * as THREE from 'three';
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { Human } from './core/human.js';
import * as SETS from './core/sets.js';
import { label, pill } from './core/look2d.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, k) => a.clone().lerp(b, k);
function screen(p, cam) { const v = p.clone().project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }

export function buildShots(E) {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : Math.max(0, L(i) - 0.08));
  const cam = camera(30);

  const KLOOK = { aperture: 0.003, maxblur: 0.01, bloom: 0.2 };
  const XLOOK = { aperture: 0.0015, bloom: 0.55, bloomThreshold: 0.4, vignette: 0.45 };

  const K = SETS.kitchen(E);
  const hero = new Human({});
  hero.group.position.set(0.1, 0, -0.6);
  K.scene.add(hero.group);

  const X = SETS.xrayStage(E);
  const xh = new Human({});
  const xmat = SETS.xrayMaterial();
  xh.setBodyMaterial(xmat);
  const I = SETS.insides();
  xh.spine.add(I.group);
  X.scene.add(xh.group);

  const CYAN = new THREE.Color('#4FD1E8');
  const RED = new THREE.Color('#FF3B3B');

  const total = T.lines.length;
  for (let i = 0; i < total; i++) {
    const st = cut(i);
    const isXray = i >= 1 && i < total - 1;
    const isWarning = i >= 2 && i <= 4;

    add({
      id: `S${String(i + 1).padStart(2, '0')}`,
      at: st,
      note: T.lines[i].text,
      draw(lt, d, t, blit) {
        const p = clamp(lt / Math.max(0.5, d), 0, 1);
        const k = eo(p);

        if (!isXray) {
          hero.pose({ head: [lerp(-4, 4, k), lerp(-6, 6, k), 0], lid: -0.15 });
          const startPos = i === 0 ? V3(0.42, 1.7, 0.45) : V3(-0.35, 1.55, 0.65);
          const endPos = i === 0 ? V3(0.25, 1.68, 0.12) : V3(0.25, 1.5, 0.25);
          const target = V3(0.1, 1.58, -0.6);
          cam.position.copy(lerpV(startPos, endPos, eio(p)));
          cam.lookAt(target);
          E.render(K.scene, cam, { ...KLOOK, focus: cam.position.distanceTo(target) });
          blit();
        } else {
          xmat.uniforms.uCol.value.copy(isWarning ? RED : CYAN);
          xh.pose({ head: [3, lerp(-5, 5, k), 0] });
          if (I.stomach) {
            const pulse = 1 + Math.sin(lt * 5) * 0.06;
            I.stomach.scale.setScalar(pulse);
          }
          const side = i % 2 === 0 ? 1 : -1;
          const startPos = V3(side * 0.55, 1.32, 1.45);
          const endPos = V3(side * 0.2, 1.18, 0.95);
          const target = V3(0.03, 1.15, 0.02);
          cam.position.copy(lerpV(startPos, endPos, eio(p)));
          cam.lookAt(target);
          E.render(X.scene, cam, { ...XLOOK, focus: cam.position.distanceTo(target) });
          blit();

          if (i === 3 && I.stomach) {
            const [lx, ly] = screen(V3(0.03, 1.18, 0.05), cam);
            label('STOMACH ACID', 760, 520, lx, ly, eob(seg(lt, 0.15, 0.45)));
          } else if (i === 5) {
            pill('LESS THAN 40 DAYS', 540, 1140, eob(seg(lt, 0.1, 0.35)), '#FFD43B', 'rgba(12,14,20,0.82)', 48);
          }
        }
      }
    });

    cue(st, i === 0 ? 'inhale' : 'whoosh', { gain: 0.7 });
  }

  return { shots: S, cues: CUES };
}
