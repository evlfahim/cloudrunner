import { describe, it, expect } from 'vitest';
import type { GameState } from '../src/core/types';
import { stepScoring, RIDE_THRESHOLD } from '../src/core/scoring';
import { WORLD_SPEED, STREAK_WINDOW, STREAK_BONUS } from '../src/core/constants';

function makeState(overrides: Partial<GameState> = {}): GameState {
  return {
    phase: 'playing',
    time: 0,
    distance: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    streakTimer: 0,
    bonus: 0,
    balloon: { pos: { x: 200, y: 200 }, vel: { x: 0, y: 0 }, radius: 18, lift: 0, wobble: 0 },
    clouds: [],
    liftZones: [],
    wind: { layers: [], gustStrength: 0, gustTimer: 5, gustActive: 0, gustDirection: 0 },
    seed: 1,
    width: 960,
    height: 540,
    nextCloudId: 0,
    nextZoneId: 0,
    spawnTimer: 1,
    zoneTimer: 4,
    events: [],
    ...overrides,
  };
}

describe('scoring', () => {
  it('accumulates distance from world speed', () => {
    const s = makeState();
    stepScoring(s, 1.0);
    expect(s.distance).toBeCloseTo(WORLD_SPEED);
  });

  it('builds a streak after STREAK_WINDOW of wind-riding', () => {
    const s = makeState();
    // zero wind, zero velocity => rel speed 0 < threshold
    stepScoring(s, STREAK_WINDOW + 0.01);
    expect(s.streak).toBe(1);
    expect(s.bonus).toBe(STREAK_BONUS);
    expect(s.events.some((e) => e.type === 'streak')).toBe(true);
  });

  it('resets streak when wind-relative speed exceeds threshold', () => {
    const s = makeState({ balloon: { pos: { x: 200, y: 200 }, vel: { x: 500, y: 0 }, radius: 18, lift: 0, wobble: 0 } });
    stepScoring(s, STREAK_WINDOW + 0.01);
    expect(s.streak).toBe(0);
    expect(s.bonus).toBe(0);
  });

  it('score = floor(distance) + bonus', () => {
    const s = makeState();
    stepScoring(s, 1.0);
    expect(s.score).toBe(Math.floor(WORLD_SPEED) + s.bonus);
  });

  it('does not score when not playing', () => {
    const s = makeState({ phase: 'paused' });
    stepScoring(s, 1.0);
    expect(s.distance).toBe(0);
  });

  it('game-over on near-layer cloud collision', () => {
    const s = makeState({
      clouds: [{ id: 1, pos: { x: 200, y: 200 }, radius: 30, layer: 2, drift: 0, seed: 0 }],
    });
    stepScoring(s, 0.016);
    expect(s.phase).toBe('gameover');
    expect(s.events.some((e) => e.type === 'gameover')).toBe(true);
  });

  it('ignores far-layer clouds for game-over', () => {
    const s = makeState({
      clouds: [{ id: 1, pos: { x: 200, y: 200 }, radius: 30, layer: 0, drift: 0, seed: 0 }],
    });
    stepScoring(s, 0.016);
    expect(s.phase).toBe('playing');
  });

  it('RIDE_THRESHOLD is exported and positive', () => {
    expect(RIDE_THRESHOLD).toBeGreaterThan(0);
  });
});
