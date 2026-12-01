# Changelog

## 0.1.0

Initial release.

- Deterministic seeded tide-pressure field (`tidePressureAt`)
- Heat field that bends movement and drains/boosts energy (`heatAt`)
- Pure TypeScript core (no DOM) with `createGame` / `registerPlugin` / `runHeadless`
- Browser canvas UI with tide/heat overlays and player marker
- CLI runner printing JSON run summaries (`--seed`, `--steps`, `--dt`)
- Plugin API for custom tide/heat/movement rules
- Toroidal world bounds (100x100) so the player stays visible
- Vitest unit tests and Vite build
