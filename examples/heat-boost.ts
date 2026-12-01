import type { Plugin } from '../src/core/index.ts';
import { move } from '../src/core/movement.ts';

/**
 * Example plugin: heat-boost.
 * In hot zones (heat > 0.5) the player gains extra forward thrust and
 * loses a bit more energy; in cool zones the boost is milder.
 */
export const heatBoost: Plugin = {
  name: 'heat-boost',
  move: (player, tide, heat, dt, opts) => {
    const boosted = move(player, tide, heat, dt, {
      ...opts,
      tideForce: (opts.tideForce ?? 6) * (heat > 0.5 ? 1.5 : 1),
      heatDrain: (opts.heatDrain ?? 4) * (heat > 0.5 ? 1.5 : 1),
    });
    return boosted;
  },
};

export default heatBoost;
