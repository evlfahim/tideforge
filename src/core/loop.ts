import { GameState } from './types';
import { tidePressureAt } from './tide';
import { heatAt } from './heat';
import { move, MoveOptions } from './movement';

/**
 * Advance the game state by dt seconds.
 * Deterministic: same state + dt always yields the same result.
 * Returns a new GameState (pure, no mutation).
 */
export function step(state: GameState, dt: number, opts: MoveOptions = {}): GameState {
  const time = state.time + dt;
  const tide = tidePressureAt(state.player.x, state.player.y, time, state.seed);
  const heat = heatAt(state.player.x, state.player.y, time, state.seed);
  const player = move(state.player, tide, heat, dt, opts);
  return {
    seed: state.seed,
    time,
    player,
    tide: { seed: state.seed, time },
    heat: { seed: state.seed, time },
  };
}

/** Run n steps from an initial state. */
export function run(state: GameState, dt: number, steps: number, opts: MoveOptions = {}): GameState {
  let s = state;
  for (let i = 0; i < steps; i++) s = step(s, dt, opts);
  return s;
}
