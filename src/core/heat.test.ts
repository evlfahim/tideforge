import { describe, it, expect } from 'vitest';
import { heatAt } from './heat.ts';

describe('heatAt', () => {
  it('is deterministic for the same inputs', () => {
    expect(heatAt(1.5, 2.5, 3.0, 42)).toBe(heatAt(1.5, 2.5, 3.0, 42));
  });

  it('returns values in [0, 1]', () => {
    for (let i = 0; i < 200; i++) {
      const v = heatAt(i * 0.37, i * 0.11, i * 0.05, 7);
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(1);
    }
  });

  it('varies with position and time', () => {
    const a = heatAt(0, 0, 0, 1);
    const b = heatAt(5, 0, 0, 1);
    const c = heatAt(0, 0, 10, 1);
    expect(a).not.toBe(b);
    expect(a).not.toBe(c);
  });

  it('differs across seeds', () => {
    expect(heatAt(1, 1, 1, 1)).not.toBe(heatAt(1, 1, 1, 2));
  });
});
