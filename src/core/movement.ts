import type { Player } from './types.ts';

export const WORLD_SIZE = 100;

/** Wrap a player position into the [-50, 50) world box (toroidal world). */
export function wrapPlayer(player: Player): Player {
  const half = WORLD_SIZE / 2;
  const wrap = (v: number) => ((v + half) % WORLD_SIZE + WORLD_SIZE) % WORLD_SIZE - half;
  return { ...player, x: wrap(player.x), y: wrap(player.y) };
}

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

  const half = WORLD_SIZE / 2;
  const wrap = (v: number) => ((v + half) % WORLD_SIZE + WORLD_SIZE) % WORLD_SIZE - half;
  return { x: wrap(x), y: wrap(y), vx, vy, energy, heat: h };
}

