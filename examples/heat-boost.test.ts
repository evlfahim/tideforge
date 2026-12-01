import { describe, it, expect, beforeEach } from 'vitest';
import { createGame, runHeadless, clearPlugins } from '../src/core/index.ts';
import { heatBoost } from './heat-boost.ts';

beforeEach(() => clearPlugins());

describe('examples/heat-boost', () => {
  it('loads and has a name', () => {
    expect(heatBoost.name).toBe('heat-boost');
  });

  it('loads via createGame and steps deterministically', () => {
    const g = createGame(5, [heatBoost]);
    g.run(0.1, 10);
    const g2 = createGame(5, [heatBoost]);
    g2.run(0.1, 10);
    expect(g.state.player.x).toBeCloseTo(g2.state.player.x);
    expect(g.state.time).toBeCloseTo(g2.state.time);
  });

  it('appears in runHeadless summary', () => {
    const summary = runHeadless(5, 5, 0.1, [heatBoost]);
    expect(summary.plugins).toContain('heat-boost');
    expect(() => JSON.stringify(summary)).not.toThrow();
  });
});
