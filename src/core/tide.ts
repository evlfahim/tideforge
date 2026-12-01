import { createRNG } from './types.ts';

/**
 * Deterministic tide pressure field.
 * Returns a value in [-1, 1] representing pressure at (x, y) at time t.
 * Seeded so the same (seed, x, y, t) always yields the same value.
 */
export function tidePressureAt(x: number, y: number, t: number, seed = 0): number {
  const rng = createRNG(seed);
  // Pre-derive phase offsets from the seed (stable across calls).
  const p1 = rng() * Math.PI * 2;
  const p2 = rng() * Math.PI * 2;
  const p3 = rng() * Math.PI * 2;
  const f1 = 0.35 + rng() * 0.3;
  const f2 = 0.55 + rng() * 0.4;
  const f3 = 0.9 + rng() * 0.5;

  const v =
    Math.sin(x * f1 + t * 0.9 + p1) * 0.5 +
    Math.sin(y * f2 - t * 0.6 + p2) * 0.3 +
    Math.sin((x + y) * f3 + t * 1.3 + p3) * 0.2;
  return Math.max(-1, Math.min(1, v));
}
