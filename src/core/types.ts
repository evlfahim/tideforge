export interface TideState {
  seed: number;
  time: number;
}

export interface HeatState {
  seed: number;
  time: number;
}

export interface Player {
  x: number;
  y: number;
  vx: number;
  vy: number;
  energy: number;
  heat: number;
}

export interface GameState {
  seed: number;
  time: number;
  player: Player;
  tide: TideState;
  heat: HeatState;
}

export type RNG = () => number;

export function createRNG(seed: number): RNG {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createPlayer(x = 0, y = 0): Player {
  return { x, y, vx: 0, vy: 0, energy: 100, heat: 0 };
}

export function createGameState(seed: number): GameState {
  return {
    seed,
    time: 0,
    player: createPlayer(0, 0),
    tide: { seed, time: 0 },
    heat: { seed, time: 0 },
  };
}
