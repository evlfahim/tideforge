import { describe, it, expect, beforeEach } from 'vitest';
import {
  createGame,
  registerPlugin,
  registeredPlugins,
  clearPlugins,
  runHeadless,
  createGameState,
  step,
} from './index.ts';

beforeEach(() => clearPlugins());

describe('registerPlugin', () => {
  it('registers and lists plugins', () => {
    registerPlugin({ name: 'a' });
    registerPlugin({ name: 'b' });
    expect(registeredPlugins().map((p) => p.name)).toEqual(['a', 'b']);
  });

  it('rejects plugin without name', () => {
    // @ts-expect-error missing name
    expect(() => registerPlugin({})).toThrow();
  });
});

describe('createGame', () => {
  it('matches core step when no plugins', () => {
    const g = createGame(7);
    const s = g.step(0.1);
    const core = step(createGameState(7), 0.1);
    expect(s.time).toBeCloseTo(core.time);
    expect(s.player.x).toBeCloseTo(core.player.x);
    expect(s.player.energy).toBeCloseTo(core.player.energy);
  });

  it('applies plugin tide override', () => {
    const g = createGame(1, [{ name: 'flat-tide', tideAt: () => 0.5 }]);
    g.step(0.1);
    // tide 0.5 -> vx increases
    expect(g.state.player.vx).toBeGreaterThan(0);
  });

  it('applies plugin heat override', () => {
    const g = createGame(1, [{ name: 'hot', heatAt: () => 1 }]);
    const before = g.state.player.energy;
    g.step(0.1);
    expect(g.state.player.energy).toBeLessThan(before);
  });

  it('applies plugin move override', () => {
    const g = createGame(1, [
      {
        name: 'teleport',
        move: (p) => ({ ...p, x: 42 }),
      },
    ]);
    g.step(0.1);
    expect(g.state.player.x).toBe(42);
  });

  it('run advances multiple steps', () => {
    const g = createGame(3);
    g.run(0.1, 5);
    expect(g.state.time).toBeCloseTo(0.5);
  });
});

describe('runHeadless', () => {
  it('returns a JSON-serializable summary', () => {
    const summary = runHeadless(42, 10, 0.1);
    expect(summary.seed).toBe(42);
    expect(summary.steps).toBe(10);
    expect(summary.time).toBeCloseTo(1.0);
    expect(summary.plugins).toEqual([]);
    expect(() => JSON.stringify(summary)).not.toThrow();
  });

  it('lists registered plugin names', () => {
    registerPlugin({ name: 'global-one' });
    const summary = runHeadless(1, 2, 0.1, [{ name: 'local-one' }]);
    expect(summary.plugins).toContain('global-one');
    expect(summary.plugins).toContain('local-one');
  });
});
