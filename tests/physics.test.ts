import { describe, it, expect } from 'vitest';
import { stepPhysics } from '../src/core/physics';
import { createWindField } from '../src/core/wind';
import type { GameState } from '../src/core/types';
import { BALLOON_RADIUS, GRAVITY, LIFT, MAX_SPEED } from '../src/core/constants';

function makeState(overrides: Partial<GameState> = {}): GameState {
  return {
    phase: 'playing', time: 0, distance: 0, score: 0, streak: 0, bestStreak: 0, streakTimer: 0, bonus: 0,
    balloon: { pos: { x: 200, y: 200 }, vel: { x: 0, y: 0 }, radius: BALLOON_RADIUS, lift: LIFT, wobble: 0 },
    clouds: [], liftZones: [], wind: createWindField(42), seed: 42,
    width: 960, height: 540, nextCloudId: 0, nextZoneId: 0, spawnTimer: 0, zoneTimer: 0, events: [],
    ...overrides,
  };
}

describe('balloon physics', () => {
  it('rises without thrust (baseline lift > gravity)', () => {
    const s = makeState();
    const y0 = s.balloon.pos.y;
    for (let i = 0; i < 60; i++) { s.time += 1 / 60; stepPhysics(s, 1 / 60, { thrust: false }); }
    expect(s.balloon.pos.y).toBeLessThan(y0);
  });

  it('thrust accelerates upward more than baseline', () => {
    const s = makeState();
    const y0 = s.balloon.pos.y;
    for (let i = 0; i < 30; i++) { s.time += 1 / 60; stepPhysics(s, 1 / 60, { thrust: true }); }
    const yThrust = s.balloon.pos.y;
    const s2 = makeState();
    for (let i = 0; i < 30; i++) { s2.time += 1 / 60; stepPhysics(s2, 1 / 60, { thrust: false }); }
    expect(yThrust).toBeLessThan(s2.balloon.pos.y);
    expect(yThrust).toBeLessThan(y0);
  });

  it('clamps speed to MAX_SPEED', () => {
    const s = makeState();
    s.balloon.vel = { x: 10000, y: -10000 };
    stepPhysics(s, 1 / 60, { thrust: false });
    expect(Math.hypot(s.balloon.vel.x, s.balloon.vel.y)).toBeLessThanOrEqual(MAX_SPEED + 1e-6);
  });

  it('clamps position to bounds', () => {
    const s = makeState();
    s.balloon.pos = { x: -50, y: -50 };
    s.balloon.vel = { x: -300, y: -300 };
    stepPhysics(s, 1 / 60, { thrust: false });
    expect(s.balloon.pos.x).toBeGreaterThanOrEqual(s.balloon.radius);
    expect(s.balloon.pos.y).toBeGreaterThanOrEqual(s.balloon.radius);
  });

  it('lift zones push balloon upward', () => {
    const s = makeState({ liftZones: [{ id: 1, pos: { x: 200, y: 200 }, radius: 80, strength: 500, layer: 1 }] });
    const y0 = s.balloon.pos.y;
    for (let i = 0; i < 30; i++) { s.time += 1 / 60; stepPhysics(s, 1 / 60, { thrust: false }); }
    expect(s.balloon.pos.y).toBeLessThan(y0);
  });

  it('gravity constant is positive and lift exceeds it', () => {
    expect(GRAVITY).toBeGreaterThan(0);
    expect(LIFT).toBeGreaterThan(GRAVITY);
  });
});
