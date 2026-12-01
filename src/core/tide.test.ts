import { describe, it, expect } from 'vitest';
import { tidePressureAt } from './tide.ts';

describe('tidePressureAt', () => {
  it('is deterministic for the same inputs', () => {
    expect(tidePressureAt(1.5, 2.5, 3, 42)).toBe(tidePressureAt(1.5, 2.5, 3, 42));
  });

  it('stays within [-1, 1]', () => {
    for (let i = 0; i < 500; i++) {
      const v = tidePressureAt(i * 0.37, i * 0.11, i * 0.05, 7);
      expect(v).toBeGreaterThanOrEqual(-1);
      expect(v).toBeLessThanOrEqual(1);
    }
  });

  it('varies with position and time', () => {
    const a = tidePressureAt(0, 0, 0, 1);
    const b = tidePressureAt(5, 0, 0, 1);
    const c = tidePressureAt(0, 0, 10, 1);
    expect(a).not.toBe(b);
    expect(a).not.toBe(c);
  });

  it('differs across seeds', () => {
    expect(tidePressureAt(1, 1, 1, 1)).not.toBe(tidePressureAt(1, 1, 1, 2));
  });
});
