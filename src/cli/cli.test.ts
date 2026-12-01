import { describe, it, expect } from 'vitest';
import { parseArgs, summarize, main } from './run.ts';

describe('parseArgs', () => {
  it('applies defaults', () => {
    expect(parseArgs([])).toEqual({ seed: 1, steps: 100, dt: 0.1 });
  });
  it('parses seed/steps/dt', () => {
    expect(parseArgs(['run', '--seed', '7', '--steps', '50', '--dt', '0.5'])).toEqual({ seed: 7, steps: 50, dt: 0.5 });
  });
  it('rejects unknown args', () => {
    expect(() => parseArgs(['--bogus'])).toThrow(/Unknown argument/);
  });
  it('rejects missing value', () => {
    expect(() => parseArgs(['--seed'])).toThrow(/Missing value/);
  });
  it('rejects non-numeric value', () => {
    expect(() => parseArgs(['--steps', 'abc'])).toThrow(/Invalid number/);
  });
});

describe('summarize', () => {
  it('returns deterministic JSON-able summary', () => {
    const a = summarize(1, 10, 0.1);
    const b = summarize(1, 10, 0.1);
    expect(a).toEqual(b);
    expect(a.seed).toBe(1);
    expect(a.steps).toBe(10);
    expect(a.time).toBeCloseTo(1.0);
    expect(a.tide).toBeGreaterThanOrEqual(-1);
    expect(a.tide).toBeLessThanOrEqual(1);
    expect(a.heat).toBeGreaterThanOrEqual(0);
    expect(a.heat).toBeLessThanOrEqual(1);
    expect(a.player.energy).toBeGreaterThanOrEqual(0);
    expect(a.player.energy).toBeLessThanOrEqual(100);
  });
  it('differs across seeds', () => {
    expect(summarize(1, 10, 0.1).player.x).not.toBe(summarize(2, 10, 0.1).player.x);
  });
});

describe('main', () => {
  it('prints valid JSON', () => {
    const out = main(['run', '--seed', '3', '--steps', '5']);
    const parsed = JSON.parse(out);
    expect(parsed.seed).toBe(3);
    expect(parsed.steps).toBe(5);
  });
});

describe('validation', () => {
  it('rejects negative --steps', () => {
    expect(() => parseArgs(['--steps', '-1'])).toThrow(/--steps must be >= 0/);
  });
  it('rejects zero and negative --dt', () => {
    expect(() => parseArgs(['--dt', '0'])).toThrow(/--dt must be > 0/);
    expect(() => parseArgs(['--dt', '-0.5'])).toThrow(/--dt must be > 0/);
  });
  it('accepts zero --steps', () => {
    expect(parseArgs(['--steps', '0']).steps).toBe(0);
  });
});
