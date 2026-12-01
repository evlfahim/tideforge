import { describe, it, expect } from 'vitest';
import { createGameState } from './types.ts';
import { step, run } from './loop.ts';

describe('step', () => {
  it('advances time by dt', () => {
    const s = createGameState(1);
    const next = step(s, 0.1);
    expect(next.time).toBeCloseTo(0.1);
    expect(next.tide.time).toBeCloseTo(0.1);
    expect(next.heat.time).toBeCloseTo(0.1);
  });

  it('is deterministic', () => {
    const a = step(createGameState(42), 0.1);
    const b = step(createGameState(42), 0.1);
    expect(a).toEqual(b);
  });

  it('does not mutate the input state', () => {
    const s = createGameState(7);
    const snapshot = JSON.parse(JSON.stringify(s));
    step(s, 0.1);
    expect(s).toEqual(snapshot);
  });

  it('moves the player', () => {
    const s = createGameState(1);
    const next = step(s, 0.5);
    expect(next.player.x !== 0 || next.player.y !== 0 || next.player.vx !== 0 || next.player.vy !== 0).toBe(true);
  });

  it('keeps energy within [0, 100]', () => {
    let s = createGameState(3);
    for (let i = 0; i < 200; i++) s = step(s, 0.1);
    expect(s.player.energy).toBeGreaterThanOrEqual(0);
    expect(s.player.energy).toBeLessThanOrEqual(100);
  });
});

describe('run', () => {
  it('equals repeated step', () => {
    const s = createGameState(9);
    const viaRun = run(s, 0.1, 10);
    let viaStep = s;
    for (let i = 0; i < 10; i++) viaStep = step(viaStep, 0.1);
    expect(viaRun).toEqual(viaStep);
  });

  it('advances time by steps*dt', () => {
    const s = run(createGameState(1), 0.1, 5);
    expect(s.time).toBeCloseTo(0.5);
  });
});
