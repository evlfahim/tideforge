#!/usr/bin/env node
import { createGameState, run, tidePressureAt, heatAt } from '../core/index.ts';

export interface CliArgs {
  seed: number;
  steps: number;
  dt: number;
}

export interface RunSummary {
  seed: number;
  steps: number;
  dt: number;
  time: number;
  player: { x: number; y: number; vx: number; vy: number; energy: number; heat: number };
  tide: number;
  heat: number;
}

export function parseArgs(argv: string[]): CliArgs {
  const args: CliArgs = { seed: 1, steps: 100, dt: 0.1 };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--seed' || a === '--steps' || a === '--dt') {
      const v = argv[++i];
      if (v === undefined) throw new Error(`Missing value for ${a}`);
      const n = Number(v);
      if (!Number.isFinite(n)) throw new Error(`Invalid number for ${a}: ${v}`);
      if (a === '--seed') {
        args.seed = Math.floor(n);
      } else if (a === '--steps') {
        if (n < 0) throw new Error(`--steps must be >= 0 (got ${v})`);
        args.steps = Math.floor(n);
      } else {
        if (n <= 0) throw new Error(`--dt must be > 0 (got ${v})`);
        args.dt = n;
      }
    } else if (a === 'run') {
      // subcommand, ignore
    } else {
      throw new Error(`Unknown argument: ${a}`);
    }
  }
  return args;
}

export function summarize(seed: number, steps: number, dt: number): RunSummary {
  const state = run(createGameState(seed), dt, steps);
  return {
    seed,
    steps,
    dt,
    time: state.time,
    player: { ...state.player },
    tide: tidePressureAt(state.player.x, state.player.y, state.time, state.seed),
    heat: heatAt(state.player.x, state.player.y, state.time, state.seed),
  };
}

export function main(argv: string[]): string {
  const args = parseArgs(argv);
  return JSON.stringify(summarize(args.seed, args.steps, args.dt), null, 2);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  try {
    console.log(main(process.argv.slice(2)));
  } catch (err) {
    console.error(`tideforge: ${(err as Error).message}`);
    process.exit(1);
  }
}
