import type { GameState, Player } from './types.ts';
import type { MoveOptions } from './movement.ts';
import { createGameState } from './types.ts';
import { tidePressureAt } from './tide.ts';
import { heatAt } from './heat.ts';
import { move, wrapPlayer } from './movement.ts';

export interface Plugin {
  name: string;
  tideAt?(x: number, y: number, t: number, seed: number): number;
  heatAt?(x: number, y: number, t: number, seed: number): number;
  move?(player: Player, tide: number, heat: number, dt: number, opts: MoveOptions): Player;
}

export interface Game {
  state: GameState;
  plugins: Plugin[];
  step(dt: number, opts?: MoveOptions): GameState;
  run(dt: number, steps: number, opts?: MoveOptions): GameState;
}

export interface HeadlessSummary {
  seed: number;
  steps: number;
  dt: number;
  time: number;
  player: Player;
  tide: number;
  heat: number;
  plugins: string[];
}

const registry: Plugin[] = [];

/** Register a plugin globally; it will be used by createGame/runHeadless unless overridden. */
export function registerPlugin(plugin: Plugin): Plugin {
  if (!plugin || typeof plugin.name !== 'string' || plugin.name.length === 0) {
    throw new Error('Plugin must have a non-empty name');
  }
  registry.push(plugin);
  return plugin;
}

export function registeredPlugins(): Plugin[] {
  return [...registry];
}

export function clearPlugins(): void {
  registry.length = 0;
}

function resolveTide(plugins: Plugin[]) {
  const p = plugins.find((pl) => pl.tideAt);
  return (x: number, y: number, t: number, seed: number) =>
    p ? p.tideAt!(x, y, t, seed) : tidePressureAt(x, y, t, seed);
}

function resolveHeat(plugins: Plugin[]) {
  const p = plugins.find((pl) => pl.heatAt);
  return (x: number, y: number, t: number, seed: number) =>
    p ? p.heatAt!(x, y, t, seed) : heatAt(x, y, t, seed);
}

function resolveMove(plugins: Plugin[]) {
  const p = plugins.find((pl) => pl.move);
  return (player: Player, tide: number, heat: number, dt: number, opts: MoveOptions) =>
    p ? p.move!(player, tide, heat, dt, opts) : move(player, tide, heat, dt, opts);
}

export interface CreateGameOptions {
  seed: number;
  plugins?: Plugin[];
}

/** Create a game instance. Plugins (explicit + globally registered) override core rules.
 *  Accepts either an options object ({ seed, plugins }) or positional (seed, plugins). */
export function createGame(options: CreateGameOptions | number, plugins: Plugin[] = []): Game {
  const opts: CreateGameOptions =
    typeof options === 'number' ? { seed: options, plugins } : { seed: options.seed, plugins: options.plugins ?? [] };
  const all = [...opts.plugins!, ...registry];
  const tideFn = resolveTide(all);
  const heatFn = resolveHeat(all);
  const moveFn = resolveMove(all);
  let state = createGameState(opts.seed);

  const step = (dt: number, opts: MoveOptions = {}): GameState => {
    const time = state.time + dt;
    const tide = tideFn(state.player.x, state.player.y, time, state.seed);
    const heat = heatFn(state.player.x, state.player.y, time, state.seed);
    const player = wrapPlayer(moveFn(state.player, tide, heat, dt, opts));
    state = {
      seed: state.seed,
      time,
      player,
      tide: { seed: state.seed, time },
      heat: { seed: state.seed, time },
    };
    return state;
  };

  const run = (dt: number, steps: number, opts: MoveOptions = {}): GameState => {
    for (let i = 0; i < steps; i++) step(dt, opts);
    return state;
  };

  return {
    get state() {
      return state;
    },
    plugins: all,
    step,
    run,
  };
}

/** Run a headless simulation and return a JSON-serializable summary. */
export interface RunHeadlessOptions {
  seed: number;
  steps: number;
  dt?: number;
  plugins?: Plugin[];
  opts?: MoveOptions;
}

/** Run a headless simulation and return a JSON-serializable summary.
 *  Accepts either an options object or positional (seed, steps, dt, plugins, opts). */
export function runHeadless(
  options: RunHeadlessOptions | number,
  steps?: number,
  dt = 0.1,
  plugins: Plugin[] = [],
  opts: MoveOptions = {},
): HeadlessSummary {
  const o: RunHeadlessOptions =
    typeof options === 'number'
      ? { seed: options, steps: steps ?? 0, dt, plugins, opts }
      : { seed: options.seed, steps: options.steps, dt: options.dt ?? 0.1, plugins: options.plugins ?? [], opts: options.opts ?? {} };
  const game = createGame({ seed: o.seed, plugins: o.plugins });
  game.run(o.dt!, o.steps, o.opts);
  const s = game.state;
  const tideFn = resolveTide(game.plugins);
  const heatFn = resolveHeat(game.plugins);
  const tide = tideFn(s.player.x, s.player.y, s.time, s.seed);
  const heat = heatFn(s.player.x, s.player.y, s.time, s.seed);
  return {
    seed: s.seed,
    steps: o.steps,
    dt: o.dt!,
    time: s.time,
    player: s.player,
    tide,
    heat,
    plugins: game.plugins.map((p) => p.name),
  };
}
