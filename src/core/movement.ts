import type { Player } from './types.ts';

export interface MoveOptions {
  tideForce?: number;
  heatBend?: number;
  damping?: number;
  heatDrain?: number;
  coolBoost?: number;
}

/**
 * Advance a player by dt seconds under tide pressure and heat.
 * tide: pressure in [-1, 1] (pushes along +x when positive).
 * heat: intensity in [0, 1] (bends vy, drains energy; cool air boosts energy).
 * Returns a new Player (pure, no mutation).
 */
export function move(
  player: Player,
  tide: number,
  heat: number,
  dt: number,
  opts: MoveOptions = {},
): Player {
  const {
    tideForce = 6,
    heatBend = 3,
    damping = 0.8,
    heatDrain = 4,
    coolBoost = 2,
  } = opts;

  const t = Math.max(-1, Math.min(1, tide));
  const h = Math.max(0, Math.min(1, heat));

  let vx = player.vx + t * tideForce * dt;
  let vy = player.vy + (h - 0.5) * heatBend * dt;

  const damp = Math.max(0, 1 - damping * dt);
  vx *= damp;
  vy *= damp;

  const x = player.x + vx * dt;
  const y = player.y + vy * dt;

  let energy = player.energy;
  if (h > 0.5) energy -= (h - 0.5) * heatDrain * dt;
  else energy += (0.5 - h) * coolBoost * dt;
  energy = Math.max(0, Math.min(100, energy));

  return { x, y, vx, vy, energy, heat: h };
}
