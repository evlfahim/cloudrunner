import type { GameState, Cloud } from './types.ts';

// Circle-vs-circle collision between balloon and clouds.
// Returns the list of colliding clouds.
export function collideClouds(state: GameState): Cloud[] {
  const b = state.balloon;
  const hits: Cloud[] = [];
  for (const c of state.clouds) {
    // Near-layer clouds are solid; far/mid are decorative.
    if (c.layer < 2) continue;
    const dx = b.pos.x - c.pos.x;
    const dy = b.pos.y - c.pos.y;
    const d = Math.hypot(dx, dy);
    if (d < b.radius + c.radius * 0.85) hits.push(c);
  }
  return hits;
}

export function collideLiftZone(state: GameState): boolean {
  const b = state.balloon;
  for (const z of state.liftZones) {
    const dx = b.pos.x - z.pos.x;
    const dy = b.pos.y - z.pos.y;
    if (Math.hypot(dx, dy) < z.radius) return true;
  }
  return false;
}
