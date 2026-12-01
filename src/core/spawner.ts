import type { GameState, Cloud, LiftZone } from './types.ts';
import { createRng, range, int } from './rng.ts';
import {
  CLOUD_SPAWN_INTERVAL, ZONE_SPAWN_INTERVAL,
  CLOUD_RADIUS_MIN, CLOUD_RADIUS_MAX, WORLD_SPEED, LAYER_SPEEDS,
} from './constants.ts';

// Deterministic per-spawn RNG derived from seed + id (stable across replays).
function spawnRng(state: GameState, id: number) {
  return createRng((state.seed ^ (id * 0x9e3779b1)) >>> 0);
}

export function spawnCloud(state: GameState): Cloud {
  const id = state.nextCloudId++;
  const rng = spawnRng(state, id);
  const layer = int(rng, 0, 2);
  const radius = range(rng, CLOUD_RADIUS_MIN, CLOUD_RADIUS_MAX);
  const margin = radius + 10;
  const cloud: Cloud = {
    id,
    pos: { x: state.width + radius + range(rng, 0, 120), y: range(rng, margin, state.height - margin) },
    radius,
    layer,
    drift: WORLD_SPEED * LAYER_SPEEDS[layer] * range(rng, 0.8, 1.2),
    seed: Math.floor(rng() * 1e9),
  };
  state.clouds.push(cloud);
  return cloud;
}

export function spawnLiftZone(state: GameState): LiftZone {
  const id = state.nextZoneId++;
  const rng = spawnRng(state, id + 100000);
  const zone: LiftZone = {
    id,
    pos: { x: state.width + 60, y: range(rng, 80, state.height - 80) },
    radius: range(rng, 70, 110),
    strength: range(rng, 180, 300),
    layer: 1,
  };
  state.liftZones.push(zone);
  return zone;
}

// Advance spawn timers, move clouds/zones leftward, cull off-screen.
export function stepSpawner(state: GameState, dt: number): void {
  state.spawnTimer -= dt;
  if (state.spawnTimer <= 0) {
    spawnCloud(state);
    state.spawnTimer = CLOUD_SPAWN_INTERVAL * (0.75 + 0.5 * ((state.nextCloudId * 2654435761) % 1000) / 1000);
  }
  state.zoneTimer -= dt;
  if (state.zoneTimer <= 0) {
    spawnLiftZone(state);
    state.zoneTimer = ZONE_SPAWN_INTERVAL;
  }

  for (const c of state.clouds) {
    c.pos.x -= c.drift * dt;
    c.pos.y += Math.sin(state.time * 0.8 + c.seed) * 6 * dt;
  }
  for (const z of state.liftZones) {
    z.pos.x -= WORLD_SPEED * dt;
  }
  state.clouds = state.clouds.filter((c) => c.pos.x + c.radius > -40);
  state.liftZones = state.liftZones.filter((z) => z.pos.x + z.radius > -60);
}
