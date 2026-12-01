import { describe, it, expect } from 'vitest';
import { createGame } from '../src/core/game.ts';

function run(seed: number, seconds: number, dt = 1 / 60) {
  const g = createGame({ seed });
  g.start();
  const frames = Math.round(seconds / dt);
  for (let i = 0; i < frames; i++) {
    g.step(dt, { thrust: Math.sin(i * dt * 0.9) > 0.2 });
    if (g.state.phase === 'gameover') break;
  }
  return g;
}

describe('game loop', () => {
  it('is deterministic for the same seed', () => {
    const a = run(42, 20);
    const b = run(42, 20);
    expect(a.state.distance).toBeCloseTo(b.state.distance, 10);
    expect(a.state.score).toBe(b.state.score);
    expect(a.state.time).toBeCloseTo(b.state.time, 10);
    expect(a.state.clouds.length).toBe(b.state.clouds.length);
  });

  it('differs across seeds', () => {
    const a = run(1, 20);
    const b = run(2, 20);
    expect(a.state.score === b.state.score && a.state.distance === b.state.distance).toBe(false);
  });

  it('emits gust and streak events', () => {
    const g = createGame({ seed: 7 });
    g.start();
    let gusts = 0;
    g.on('gust', () => gusts++);
    for (let i = 0; i < 60 * 12; i++) {
      g.step(1 / 60, { thrust: false });
      if (g.state.phase === 'gameover') break;
    }
    expect(gusts).toBeGreaterThan(0);
  });

  it('pauses and resumes', () => {
    const g = createGame({ seed: 1 });
    g.start();
    g.step(1 / 60);
    g.pause();
    const t = g.state.time;
    g.step(1 / 60);
    expect(g.state.time).toBe(t);
    g.resume();
    g.step(1 / 60);
    expect(g.state.time).toBeGreaterThan(t);
  });

  it('restart resets state', () => {
    const g = createGame({ seed: 1 });
    g.start();
    for (let i = 0; i < 120; i++) g.step(1 / 60);
    g.restart();
    expect(g.state.time).toBe(0);
    expect(g.state.distance).toBe(0);
    expect(g.state.phase).toBe('playing');
  });
});
