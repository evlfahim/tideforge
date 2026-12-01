import { describe, it, expect, vi, afterEach } from 'vitest';
import { readFileSync, writeFileSync, unlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../..', import.meta.url));

describe('README plugin example', () => {
  afterEach(() => vi.restoreAllMocks());

  it('produces a well-formed summary', async () => {
    const readme = readFileSync(join(root, 'README.md'), 'utf8');
    const match = readme.match(/```ts\n([\s\S]*?runHeadless[\s\S]*?)```/);
    expect(match, 'README should contain a ts example using runHeadless').toBeTruthy();
    let code = match![1];
    code = code
      .replaceAll("'./src/core/index.ts'", JSON.stringify(pathToFileURL(join(root, 'src/core/index.ts')).href))
      .replaceAll("'./examples/heat-boost.ts'", JSON.stringify(pathToFileURL(join(root, 'examples/heat-boost.ts')).href));

    const tmp = join(tmpdir(), `readme-example-${process.pid}-${Date.now()}.mts`);
    writeFileSync(tmp, code);
    try {
      const logs: unknown[] = [];
      vi.spyOn(console, 'log').mockImplementation((v) => { logs.push(v); });
      await import(pathToFileURL(tmp).href);
      expect(logs).toHaveLength(1);
      const summary = logs[0] as Record<string, unknown>;
      expect(summary.seed).toBe(1);
      expect(summary.steps).toBe(100);
      expect(summary.dt).toBeCloseTo(0.1);
      expect(summary.time).toBeCloseTo(10);
      expect(summary.plugins).toContain('heat-boost');
      const player = summary.player as { x: number; y: number; energy: number };
      expect(Number.isFinite(player.x)).toBe(true);
      expect(Number.isFinite(player.y)).toBe(true);
      expect(Number.isFinite(player.energy)).toBe(true);
      expect(Math.abs(player.x)).toBeLessThanOrEqual(50);
      expect(Math.abs(player.y)).toBeLessThanOrEqual(50);
      expect(Number.isFinite(summary.tide as number)).toBe(true);
      expect(Number.isFinite(summary.heat as number)).toBe(true);
      expect(() => JSON.stringify(summary)).not.toThrow();
    } finally {
      unlinkSync(tmp);
    }
  });
});
