import type { GameState } from './types.ts';
import { sampleWind } from './wind.ts';
import { GRAVITY, LIFT, DRAG, MAX_SPEED } from './constants.ts';

export interface PhysicsInput {
  thrust: boolean; // player holding up / pointer down
}

const THRUST_LIFT = 420; // extra upward accel while thrusting

// Advance balloon physics for dt seconds. Mutates state.balloon and state.time.
export function stepPhysics(state: GameState, dt: number, input: PhysicsInput): void {
  const b = state.balloon;
  const wind = sampleWind(state.wind, b.pos.x, b.pos.y, state.time);

  // Drag toward wind-relative velocity (air resistance).
  const relX = wind.x - b.vel.x;
  const relY = wind.y - b.vel.y;
  b.vel.x += relX * DRAG * dt;
  b.vel.y += relY * DRAG * dt;

  // Net gravity vs baseline lift (baseline lift > gravity => gentle rise).
  b.vel.y += (GRAVITY - LIFT) * dt;
  if (input.thrust) b.vel.y -= THRUST_LIFT * dt;

  // Lift zones push upward.
  for (const zone of state.liftZones) {
    const dx = b.pos.x - zone.pos.x;
    const dy = b.pos.y - zone.pos.y;
    const d = Math.hypot(dx, dy);
    if (d < zone.radius) {
      const falloff = 1 - d / zone.radius;
      b.vel.y -= zone.strength * falloff * dt;
    }
  }

  // Clamp speed.
  const speed = Math.hypot(b.vel.x, b.vel.y);
  if (speed > MAX_SPEED) {
    const k = MAX_SPEED / speed;
    b.vel.x *= k;
    b.vel.y *= k;
  }

  // Integrate.
  b.pos.x += b.vel.x * dt;
  b.pos.y += b.vel.y * dt;

  // Clamp to world bounds with velocity damping.
  const r = b.radius;
  if (b.pos.x < r) { b.pos.x = r; b.vel.x = Math.abs(b.vel.x) * 0.3; }
  if (b.pos.x > state.width - r) { b.pos.x = state.width - r; b.vel.x = -Math.abs(b.vel.x) * 0.3; }
  if (b.pos.y < r) { b.pos.y = r; b.vel.y = Math.abs(b.vel.y) * 0.3; }
  if (b.pos.y > state.height - r) { b.pos.y = state.height - r; b.vel.y = -Math.abs(b.vel.y) * 0.3; }

  b.wobble = state.time * 3;
}

export function balloonWindSpeed(state: GameState): number {
  const b = state.balloon;
  const wind = sampleWind(state.wind, b.pos.x, b.pos.y, state.time);
  return Math.hypot(wind.x - b.vel.x, wind.y - b.vel.y);
}
