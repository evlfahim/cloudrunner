import { describe, it, expect } from 'vitest';
import { createGame, render, constants, loadBestScore, saveBestScore, sampleWind, type GameState } from '../src/index.ts';

describe('plugin-style core API', () => {
  it('exposes createGame and core exports', () => {
    expect(typeof createGame).toBe('function');
    expect(typeof render).toBe('function');
    expect(constants.WORLD_SPEED).toBeGreaterThan(0);
    expect(typeof sampleWind).toBe('function');
    expect(typeof loadBestScore).toBe('function');
    expect(typeof saveBestScore).toBe('function');
  });

  it('runs a deterministic headless session via the public API', () => {
    const g = createGame({ seed: 99, width: 800, height: 450 });
    g.start();
    for (let i = 0; i < 120; i++) g.step(1 / 60, { thrust: i % 30 < 15 });
    expect(g.state.time).toBeGreaterThan(0);
    expect(g.state.distance).toBeGreaterThan(0);
    g.destroy();
  });

  it('render is callable with a stub 2d context', () => {
    const g = createGame({ seed: 1 });
    g.start();
    g.step(1 / 60);
    const calls: string[] = [];
    const grad = { addColorStop: () => {} };
    const ctx = new Proxy({}, {
      get: (_t, prop) => {
        if (prop === 'createLinearGradient' || prop === 'createRadialGradient') return () => grad;
        if (prop === 'measureText') return () => ({ width: 10 });
        return () => { calls.push(String(prop)); };
      },
      set: () => true,
    }) as unknown as CanvasRenderingContext2D;
    expect(() => render(ctx, g.state as GameState)).not.toThrow();
    expect(calls.length).toBeGreaterThan(0);
  });
});
