import { createGameState, step, tidePressureAt, heatAt } from '../core/index.ts';
import type { GameState } from '../core/index.ts';
import { render } from './render.ts';

const canvas = document.getElementById('game') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;
const hudTime = document.getElementById('hud-time')!;
const hudEnergy = document.getElementById('hud-energy')!;
const hudTide = document.getElementById('hud-tide')!;
const hudHeat = document.getElementById('hud-heat')!;
const seedInput = document.getElementById('seed') as HTMLInputElement;
const resetBtn = document.getElementById('reset')!;
const pauseBox = document.getElementById('pause') as HTMLInputElement;

let state: GameState = createGameState(Number(seedInput.value) || 1);
let last = performance.now();
const DT = 1 / 60;

function reset(): void {
  state = createGameState(Number(seedInput.value) || 1);
}

resetBtn.addEventListener('click', reset);
seedInput.addEventListener('change', reset);

function frame(now: number): void {
  const dt = Math.min((now - last) / 1000, 0.1);
  last = now;
  if (!pauseBox.checked) {
    let remaining = dt;
    while (remaining > 0) {
      const stepDt = Math.min(DT, remaining);
      state = step(state, stepDt);
      remaining -= stepDt;
    }
  }
  render(ctx, state, { width: canvas.width, height: canvas.height });
  hudTime.textContent = `t=${state.time.toFixed(2)}`;
  hudEnergy.textContent = `energy=${state.player.energy.toFixed(1)}`;
  hudTide.textContent = `tide=${tidePressureAt(state.player.x, state.player.y, state.time, state.seed).toFixed(2)}`;
  hudHeat.textContent = `heat=${heatAt(state.player.x, state.player.y, state.time, state.seed).toFixed(2)}`;
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
