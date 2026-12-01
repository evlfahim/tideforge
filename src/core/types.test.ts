import { describe, it, expect } from 'vitest';
import { createRNG, createPlayer, createGameState } from './types.ts';

describe('createRNG', () => {
  it('is deterministic for the same seed', () => {
    const a = createRNG(42);
    const b = createRNG(42);
    for (let i = 0; i < 100; i++) expect(a()).toBe(b());
  });

  it('produces values in [0, 1)', () => {
    const rng = createRNG(1);
    for (let i = 0; i < 1000; i++) {
      const v = rng();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });

  it('differs across seeds', () => {
    const a = createRNG(1);
    const b = createRNG(2);
    const seqA = Array.from({ length: 10 }, () => a());
    const seqB = Array.from({ length: 10 }, () => b());
    expect(seqA).not.toEqual(seqB);
  });
});

describe('createPlayer', () => {
  it('starts at origin with full energy', () => {
    const p = createPlayer();
    expect(p).toEqual({ x: 0, y: 0, vx: 0, vy: 0, energy: 100, heat: 0 });
  });
});

describe('createGameState', () => {
  it('initializes tide and heat with the seed', () => {
    const s = createGameState(7);
    expect(s.seed).toBe(7);
    expect(s.time).toBe(0);
    expect(s.tide.seed).toBe(7);
    expect(s.heat.seed).toBe(7);
    expect(s.player.energy).toBe(100);
  });
});
