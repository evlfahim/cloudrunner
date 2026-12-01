// CloudRunner plugin-style core API.
// Pure, dependency-free, UI-independent. Wrap in a browser/npm plugin by
// injecting a canvas and options; the same core runs in Node tests.

export { createGame } from './core/game.ts';
export type { GameHandle } from './core/game.ts';
export { render } from './core/render.ts';
export { createRng, range, int } from './core/rng.ts';
export type { Rng } from './core/rng.ts';
export { createWindField, updateWind, sampleWind } from './core/wind.ts';
export { stepPhysics, balloonWindSpeed } from './core/physics.ts';
export type { PhysicsInput } from './core/physics.ts';
export { spawnCloud, spawnLiftZone, stepSpawner } from './core/spawner.ts';
export { collideClouds, collideLiftZone } from './core/collision.ts';
export { stepScoring, RIDE_THRESHOLD } from './core/scoring.ts';
export { loadBestScore, saveBestScore, BEST_SCORE_KEY } from './core/bestscore.ts';
export type { StorageLike } from './core/bestscore.ts';
export * as constants from './core/constants.ts';
export type {
  Vec2, Balloon, Cloud, WindLayer, WindField, LiftZone, GameState,
  GamePhase, GameEvent, GameEventType, GameOptions, Game,
} from './core/types.ts';
