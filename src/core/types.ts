export interface Vec2 { x: number; y: number; }

export type GamePhase = 'ready' | 'playing' | 'paused' | 'gameover';

export interface Balloon {
  pos: Vec2;
  vel: Vec2;
  radius: number;
  lift: number;
  wobble: number;
}

export interface Cloud {
  id: number;
  pos: Vec2;
  radius: number;
  layer: number; // 0 = far, 1 = mid, 2 = near
  drift: number; // base horizontal drift speed
  seed: number;
}

export interface WindLayer {
  direction: number; // radians, 0 = +x
  strength: number; // px/s
  frequency: number;
  phase: number;
}

export interface WindField {
  layers: WindLayer[];
  gustStrength: number;
  gustTimer: number; // seconds until next gust
  gustActive: number; // seconds remaining of active gust
  gustDirection: number;
}

export interface LiftZone {
  id: number;
  pos: Vec2;
  radius: number;
  strength: number; // upward lift px/s^2
  layer: number;
}

export interface GameState {
  phase: GamePhase;
  time: number;
  distance: number;
  score: number;
  streak: number;
  bestStreak: number;
  streakTimer: number;
  bonus: number;
  balloon: Balloon;
  clouds: Cloud[];
  liftZones: LiftZone[];
  wind: WindField;
  seed: number;
  width: number;
  height: number;
  nextCloudId: number;
  nextZoneId: number;
  spawnTimer: number;
  zoneTimer: number;
  events: GameEvent[];
  bestScore?: number;
}

export type GameEventType = 'gust' | 'streak' | 'collision' | 'gameover' | 'lift';

export interface GameEvent {
  type: GameEventType;
  time: number;
  data?: Record<string, number>;
}

export interface GameOptions {
  seed?: number;
  width?: number;
  height?: number;
  storage?: import('./bestscore.ts').StorageLike | null;
}

export interface Game {
  state: GameState;
  step(dt: number): void;
  destroy(): void;
}
