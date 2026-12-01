import type { Game, GameOptions, GameState, GameEvent, GameEventType } from './types.ts';
import { createRng, type Rng } from './rng.ts';
import { createWindField, updateWind } from './wind.ts';
import { stepPhysics, type PhysicsInput } from './physics.ts';
import { stepSpawner } from './spawner.ts';
import { stepScoring } from './scoring.ts';
import { collideLiftZone } from './collision.ts';
import { DEFAULT_WIDTH, DEFAULT_HEIGHT, DEFAULT_SEED, BALLOON_RADIUS, BALLOON_START_X, WORLD_SPEED } from './constants.ts';
import { loadBestScore, saveBestScore } from './bestscore.ts';

export interface GameHandle extends Game {
  step(dt: number, input?: PhysicsInput): void;
  on(type: GameEventType | '*', cb: (e: GameEvent) => void): () => void;
  start(): void;
  pause(): void;
  resume(): void;
  restart(): void;
  drainEvents(): GameEvent[];
}

function initState(seed: number, width: number, height: number, bestScore = 0): GameState {
  return {
    phase: 'ready',
    time: 0,
    distance: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    streakTimer: 0,
    bonus: 0,
    balloon: {
      pos: { x: BALLOON_START_X, y: height / 2 },
      vel: { x: WORLD_SPEED, y: 0 },
      radius: BALLOON_RADIUS,
      lift: 0,
      wobble: 0,
    },
    clouds: [],
    liftZones: [],
    wind: createWindField(seed),
    seed,
    width,
    height,
    nextCloudId: 0,
    nextZoneId: 0,
    spawnTimer: 0.4,
    zoneTimer: 2.0,
    events: [],
    bestScore,
  };
}

export function createGame(options: GameOptions = {}): GameHandle {
  const seed = options.seed ?? DEFAULT_SEED;
  const width = options.width ?? DEFAULT_WIDTH;
  const height = options.height ?? DEFAULT_HEIGHT;
  const storage = options.storage ?? null;
  let state = initState(seed, width, height, loadBestScore(storage));
  let rng: Rng = createRng(seed ^ 0x51f15e);
  let wasInZone = false;
  const listeners = new Map<string, Set<(e: GameEvent) => void>>();

  function emit(e: GameEvent) {
    for (const cb of listeners.get('*') ?? []) cb(e);
    for (const cb of listeners.get(e.type) ?? []) cb(e);
  }

  function pushEvent(e: GameEvent) {
    state.events.push(e);
    emit(e);
  }

  function step(dt: number, input: PhysicsInput = { thrust: false }): void {
    if (state.phase !== 'playing') return;
    if (!Number.isFinite(dt) || dt <= 0) return;
    state.time += dt;

    const gustStarted = updateWind(state.wind, dt, rng);
    if (gustStarted) pushEvent({ type: 'gust', time: state.time, data: { strength: state.wind.gustStrength } });

    stepPhysics(state, dt, input);
    stepSpawner(state, dt);

    const inZone = collideLiftZone(state);
    if (inZone && !wasInZone) pushEvent({ type: 'lift', time: state.time });
    wasInZone = inZone;

    const before = state.events.length;
    stepScoring(state, dt);
    for (let i = before; i < state.events.length; i++) emit(state.events[i]);
    if ((state.phase as string) === 'gameover') {
      const best = saveBestScore(storage, state.score);
      state.bestScore = best;
    }
  }

  function start() { if (state.phase === 'ready' || state.phase === 'gameover') { state.phase = 'playing'; } }
  function pause() { if (state.phase === 'playing') state.phase = 'paused'; }
  function resume() { if (state.phase === 'paused') state.phase = 'playing'; }
  function restart() {
    state = initState(seed, width, height, state.bestScore);
    rng = createRng(seed ^ 0x51f15e);
    wasInZone = false;
    state.phase = 'playing';
  }

  function on(type: GameEventType | '*', cb: (e: GameEvent) => void): () => void {
    if (!listeners.has(type)) listeners.set(type, new Set());
    listeners.get(type)!.add(cb);
    return () => listeners.get(type)?.delete(cb);
  }

  function drainEvents(): GameEvent[] {
    const out = state.events.slice();
    state.events.length = 0;
    return out;
  }

  function destroy() { listeners.clear(); }

  return {
    get state() { return state; },
    step, on, start, pause, resume, restart, drainEvents, destroy,
  };
}
