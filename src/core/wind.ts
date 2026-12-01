import type { Vec2, WindField, WindLayer } from './types.ts';
import { createRng, range, type Rng } from './rng.ts';
import { GUST_DURATION, GUST_MAX_INTERVAL, GUST_MIN_INTERVAL, GUST_STRENGTH } from './constants.ts';

export function createWindField(seed: number): WindField {
  const rng = createRng(seed ^ 0x9e3779b9);
  const layers: WindLayer[] = [0, 1, 2].map((i) => ({
    direction: range(rng, -0.35, 0.35), // mostly horizontal, slight vertical tilt
    strength: range(rng, 40, 90) + i * 30,
    frequency: range(rng, 0.4, 0.9) + i * 0.25,
    phase: range(rng, 0, Math.PI * 2),
  }));
  return {
    layers,
    gustStrength: 0,
    gustTimer: range(rng, GUST_MIN_INTERVAL, GUST_MAX_INTERVAL),
    gustActive: 0,
    gustDirection: 0,
  };
}

// Advance gust timers; returns true if a gust started this tick.
export function updateWind(wind: WindField, dt: number, rng: Rng): boolean {
  let started = false;
  if (wind.gustActive > 0) {
    wind.gustActive = Math.max(0, wind.gustActive - dt);
    if (wind.gustActive === 0) wind.gustStrength = 0;
  } else {
    wind.gustTimer -= dt;
    if (wind.gustTimer <= 0) {
      wind.gustActive = GUST_DURATION;
      wind.gustTimer = range(rng, GUST_MIN_INTERVAL, GUST_MAX_INTERVAL);
      wind.gustDirection = range(rng, -0.5, 0.5);
      wind.gustStrength = GUST_STRENGTH * range(rng, 0.8, 1.25);
      started = true;
    }
  }
  return started;
}

// Sample wind vector at world position (x,y) and time t.
export function sampleWind(wind: WindField, x: number, y: number, t: number): Vec2 {
  let vx = 0;
  let vy = 0;
  for (const layer of wind.layers) {
    const wobble = Math.sin(t * layer.frequency + layer.phase + x * 0.004 + y * 0.002);
    const s = layer.strength * (0.6 + 0.4 * wobble);
    vx += Math.cos(layer.direction) * s;
    vy += Math.sin(layer.direction) * s + Math.sin(t * 0.7 + y * 0.01) * 12;
  }
  if (wind.gustActive > 0) {
    const progress = 1 - wind.gustActive / GUST_DURATION;
    const envelope = Math.sin(Math.PI * Math.min(1, Math.max(0, progress)));
    const g = wind.gustStrength * envelope;
    vx += Math.cos(wind.gustDirection) * g;
    vy += Math.sin(wind.gustDirection) * g;
  }
  return { x: vx, y: vy };
}
