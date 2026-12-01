import { describe, it, expect } from 'vitest';
import { stepSpawner, spawnCloud } from '../src/core/spawner';
import { collideClouds, collideLiftZone } from '../src/core/collision';
import { createWindField } from '../src/core/wind';
import type { GameState } from '../src/core/types';
import { BALLOON_RADIUS } from '../src/core/constants';

function makeState(overrides: Partial<GameState> = {}): GameState {
  return {
    phase: 'playing', time: 0, distance: 0, score: 0, streak: 0, bestStreak: 0, streakTimer: 0, bonus: 0,
    balloon: { pos: { x: 200, y: 200 }, vel: { x: 0, y: 0 }, radius: BALLOON_RADIUS, lift: 340, wobble: 0 },
    clouds: [], liftZones: [], wind: createWindField(42), seed: 42,
    width: 960, height: 540, nextCloudId: 0, nextZoneId: 0, spawnTimer: 0, zoneTimer: 0, events: [],
    ...overrides,
  };
}

describe('cloud spawner', () => {
  it('spawns a cloud when timer elapses', () => {
    const s = makeState({ spawnTimer: 0 });
    stepSpawner(s, 0.016);
    expect(s.clouds.length).toBe(1);
    expect(s.clouds[0].pos.x).toBeGreaterThan(s.width);
  });

  it('is deterministic for the same seed', () => {
    const a = makeState(); const b = makeState();
    for (let i = 0; i < 20; i++) { stepSpawner(a, 0.1); stepSpawner(b, 0.1); }
    expect(a.clouds.length).toBe(b.clouds.length);
    expect(a.clouds[0]?.pos.x).toBeCloseTo(b.clouds[0]?.pos.x ?? -1, 6);
  });

  it('moves clouds leftward and culls off-screen', () => {
    const s = makeState({ clouds: [{ id: 1, pos: { x: -100, y: 100 }, radius: 30, layer: 2, drift: 100, seed: 1 }] });
    stepSpawner(s, 0.016);
    expect(s.clouds.find((c) => c.id === 1)).toBeUndefined();
  });

  it('spawns lift zones on timer', () => {
    const s = makeState({ zoneTimer: 0 });
    stepSpawner(s, 0.016);
    expect(s.liftZones.length).toBe(1);
  });

  it('spawnCloud is deterministic per id', () => {
    const s = makeState();
    const c1 = spawnCloud(s);
    const s2 = makeState();
    const c2 = spawnCloud(s2);
    expect(c1.pos.y).toBeCloseTo(c2.pos.y, 6);
    expect(c1.radius).toBeCloseTo(c2.radius, 6);
  });
});

describe('collision', () => {
  it('detects near-layer cloud collision', () => {
    const s = makeState({ clouds: [{ id: 1, pos: { x: 200, y: 200 }, radius: 40, layer: 2, drift: 0, seed: 1 }] });
    expect(collideClouds(s).length).toBe(1);
  });

  it('ignores far/mid layer clouds', () => {
    const s = makeState({ clouds: [{ id: 1, pos: { x: 200, y: 200 }, radius: 40, layer: 0, drift: 0, seed: 1 }] });
    expect(collideClouds(s).length).toBe(0);
  });

  it('no collision when far away', () => {
    const s = makeState({ clouds: [{ id: 1, pos: { x: 600, y: 400 }, radius: 30, layer: 2, drift: 0, seed: 1 }] });
    expect(collideClouds(s).length).toBe(0);
  });

  it('detects lift zone overlap', () => {
    const s = makeState({ liftZones: [{ id: 1, pos: { x: 200, y: 200 }, radius: 80, strength: 200, layer: 1 }] });
    expect(collideLiftZone(s)).toBe(true);
  });
});
