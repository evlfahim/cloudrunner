import type { GameState } from './types.ts';
import { WORLD_SPEED, STREAK_WINDOW, STREAK_BONUS } from './constants.ts';
import { balloonWindSpeed } from './physics.ts';
import { collideClouds } from './collision.ts';

// Wind-riding threshold: balloon must be moving with the wind (relative speed
// below this) to count as "riding" the wind.
export const RIDE_THRESHOLD = 90;

// Advance scoring: distance, wind-streak bonus, game-over conditions.
// Mutates state.score/distance/streak/bestStreak/streakTimer/bonus/events.
export function stepScoring(state: GameState, dt: number): void {
  if (state.phase !== 'playing') return;

  // Distance from forward scroll.
  state.distance += WORLD_SPEED * dt;

  // Wind-riding streak.
  const rel = balloonWindSpeed(state);
  if (rel < RIDE_THRESHOLD) {
    state.streakTimer += dt;
    if (state.streakTimer >= STREAK_WINDOW) {
      state.streakTimer = 0;
      state.streak += 1;
      state.bestStreak = Math.max(state.bestStreak, state.streak);
      state.bonus += STREAK_BONUS;
      state.events.push({ type: 'streak', time: state.time, data: { streak: state.streak, bonus: STREAK_BONUS } });
    }
  } else {
    state.streak = 0;
    state.streakTimer = 0;
  }

  // Score = distance + streak bonus.
  state.score = Math.floor(state.distance) + state.bonus;

  // Game-over: balloon touches a near-layer cloud.
  const hits = collideClouds(state);
  if (hits.length > 0) {
    state.phase = 'gameover';
    state.events.push({ type: 'collision', time: state.time, data: { clouds: hits.length } });
    state.events.push({ type: 'gameover', time: state.time, data: { score: state.score, distance: Math.floor(state.distance), bestStreak: state.bestStreak } });
  }
}
