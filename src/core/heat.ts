import { createRNG } from './types.ts';

/**
 * Deterministic heat field.
 * Returns a value in [0, 1] representing heat intensity at (x, y) at time t.
 * Seeded so the same (seed, x, y, t) always yields the same value.
 */
export function heatAt(x: number, y: number, t: number, seed = 0): number {
  const rng = createRNG(seed ^ 0x9e3779b9);
  const p1 = rng() * Math.PI * 2;
  const p2 = rng() * Math.PI * 2;
  const p3 = rng() * Math.PI * 2;
  const f1 = 0.25 + rng() * 0.35;
  const f2 = 0.45 + rng() * 0.4;
  const f3 = 0.8 + rng() * 0.6;

  const v =
    Math.sin(x * f1 - t * 0.7 + p1) * 0.45 +
    Math.sin(y * f2 + t * 0.5 + p2) * 0.35 +
    Math.sin((x - y) * f3 + t * 1.1 + p3) * 0.2;
  // Map [-1, 1] -> [0, 1]
  const heat = (v + 1) / 2;
  return Math.max(0, Math.min(1, heat));
}
