import type { GameState } from '../core/index.ts';
import { tidePressureAt, heatAt } from '../core/index.ts';

export interface RenderOpts {
  width: number;
  height: number;
  grid?: number;
}

function tideColor(v: number): string {
  // v in [-1,1]: deep blue -> cyan -> warm
  if (v < 0) return `rgba(30,${Math.round(80 + 60 * (1 + v))},180,0.55)`;
  return `rgba(${Math.round(40 + 60 * v)},${Math.round(180 - 80 * v)},220,0.55)`;
}

function heatColor(v: number): string {
  // v in [0,1]: cool -> hot
  const r = Math.round(40 + 215 * v);
  const g = Math.round(120 - 90 * v);
  const b = Math.round(200 - 170 * v);
  return `rgba(${r},${g},${b},0.45)`;
}

export function render(ctx: CanvasRenderingContext2D, state: GameState, opts: RenderOpts): void {
  const { width, height } = opts;
  const grid = opts.grid ?? 24;
  ctx.clearRect(0, 0, width, height);

  // tide/heat overlays as a coarse grid
  const cw = width / grid;
  const ch = height / grid;
  for (let gy = 0; gy < grid; gy++) {
    for (let gx = 0; gx < grid; gx++) {
      const wx = (gx + 0.5) / grid * 100 - 50;
      const wy = (gy + 0.5) / grid * 100 - 50;
      const t = tidePressureAt(wx, wy, state.time, state.seed);
      const h = heatAt(wx, wy, state.time, state.seed);
      ctx.fillStyle = tideColor(t);
      ctx.fillRect(gx * cw, gy * ch, cw + 1, ch + 1);
      ctx.fillStyle = heatColor(h);
      ctx.fillRect(gx * cw, gy * ch, cw + 1, ch + 1);
    }
  }

  // player
  const px = (state.player.x + 50) / 100 * width;
  const py = (state.player.y + 50) / 100 * height;
  ctx.beginPath();
  ctx.arc(px, py, 10, 0, Math.PI * 2);
  ctx.fillStyle = '#ffd166';
  ctx.fill();
  ctx.strokeStyle = '#0b1220';
  ctx.lineWidth = 2;
  ctx.stroke();
}
