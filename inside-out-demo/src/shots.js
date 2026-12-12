import { ctx, W, H, clamp, lerp, eo } from './core/lib.js';
import { L, T } from './core/timing.js';

const cut = (i) => (i === 0 ? 0 : Math.max(0, L(i) - 0.08));

export function buildShots() {
  const S = T.lines.map((line, i) => {
    const isXray = i >= 1 && i < T.lines.length - 1;
    return {
      id: `S${String(i + 1).padStart(2, '0')}`,
      at: cut(i),
      note: line.text,
      draw(lt, d) {
        const p = clamp(lt / Math.max(0.5, d), 0, 1);
        const k = eo(p);

        const grad = ctx.createLinearGradient(0, 0, 0, H);
        if (isXray) {
          grad.addColorStop(0, '#071526');
          grad.addColorStop(1, '#02060D');
        } else {
          grad.addColorStop(0, '#1B2838');
          grad.addColorStop(1, '#0F1722');
        }
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);

        ctx.strokeStyle = isXray ? 'rgba(79,209,232,0.08)' : 'rgba(255,255,255,0.05)';
        ctx.lineWidth = 2;
        for (let x = 0; x < W; x += 90) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
        for (let y = 0; y < H; y += 90) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

        const scale = lerp(0.95, 1.12, k);
        ctx.save();
        ctx.translate(W / 2, H * 0.44);
        ctx.scale(scale, scale);

        ctx.beginPath();
        ctx.arc(0, 0, 240, 0, Math.PI * 2);
        ctx.fillStyle = isXray ? 'rgba(79,209,232,0.14)' : 'rgba(255,212,59,0.10)';
        ctx.fill();

        ctx.beginPath();
        ctx.arc(0, -150, 85, 0, Math.PI * 2);
        ctx.fillStyle = isXray ? 'rgba(79,209,232,0.22)' : '#F4C7A1';
        ctx.fill();
        ctx.lineWidth = 6;
        ctx.strokeStyle = isXray ? '#4FD1E8' : '#111827';
        ctx.stroke();

        ctx.beginPath();
        ctx.roundRect(-110, -50, 220, 320, 60);
        ctx.fillStyle = isXray ? 'rgba(79,209,232,0.15)' : '#3B82F6';
        ctx.fill();
        ctx.stroke();

        if (isXray) {
          const pulse = 1 + Math.sin(lt * 6) * 0.1;
          ctx.save();
          ctx.scale(pulse, pulse);
          ctx.beginPath();
          ctx.arc(0, 40, 48, 0, Math.PI * 2);
          ctx.fillStyle = i % 2 === 0 ? '#FF4D6D' : '#FFD43B';
          ctx.fill();
          ctx.restore();
        }

        ctx.restore();
      }
    };
  });

  const CUES = T.lines.map((_, i) => ({
    t: +cut(i).toFixed(3),
    type: i === 0 ? 'pop' : 'whoosh',
    gain: 0.65
  }));

  return { shots: S, cues: CUES };
}