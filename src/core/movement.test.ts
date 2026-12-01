import { describe, it, expect } from 'vitest';
import { move } from './movement.ts';
import { createPlayer } from './types.ts';

describe('move', () => {
  it('is deterministic', () => {
    const p = createPlayer(1, 2);
    expect(move(p, 0.5, 0.7, 0.1)).toEqual(move(p, 0.5, 0.7, 0.1));
  });

  it('does not mutate the input player', () => {
    const p = createPlayer(1, 2);
    move(p, 0.5, 0.7, 0.1);
    expect(p).toEqual(createPlayer(1, 2));
  });

  it('positive tide pushes player in +x', () => {
    const p = createPlayer(0, 0);
    const next = move(p, 1, 0, 0.1);
    expect(next.vx).toBeGreaterThan(0);
    expect(next.x).toBeGreaterThan(0);
  });

  it('negative tide pushes player in -x', () => {
    const p = createPlayer(0, 0);
    const next = move(p, -1, 0, 0.1);
    expect(next.vx).toBeLessThan(0);
    expect(next.x).toBeLessThan(0);
  });

  it('high heat drains energy', () => {
    const p = createPlayer(0, 0);
    const next = move(p, 0, 1, 0.1);
    expect(next.energy).toBeLessThan(p.energy);
  });

  it('low heat boosts energy', () => {
    const p = createPlayer(0, 0);
    p.energy = 50;
    const next = move(p, 0, 0, 0.1);
    expect(next.energy).toBeGreaterThan(50);
  });

  it('clamps energy to [0, 100]', () => {
    const p = createPlayer(0, 0);
    p.energy = 99;
    expect(move(p, 0, 0, 1).energy).toBeLessThanOrEqual(100);
    p.energy = 1;
    expect(move(p, 0, 1, 10).energy).toBeGreaterThanOrEqual(0);
  });

  it('clamps tide and heat inputs', () => {
    const p = createPlayer(0, 0);
    const a = move(p, 5, 5, 0.1);
    const b = move(p, 1, 1, 0.1);
    expect(a).toEqual(b);
  });

  it('sets player heat to the heat input', () => {
    const p = createPlayer(0, 0);
    expect(move(p, 0, 0.42, 0.1).heat).toBeCloseTo(0.42);
  });
});
