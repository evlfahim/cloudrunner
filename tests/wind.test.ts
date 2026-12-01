import { describe, it, expect } from 'vitest';
import { createRng, range } from '../src/core/rng';
import { createWindField, sampleWind, updateWind } from '../src/core/wind';

describe('seeded RNG', () => {
  it('is deterministic for the same seed', () => {
    const a = createRng(42);
    const b = createRng(42);
    for (let i = 0; i < 100; i++) expect(a()).toBe(b());
  });
  it('differs across seeds', () => {
    const a = createRng(1);
    const b = createRng(2);
    const seqA = Array.from({ length: 10 }, () => a());
    const seqB = Array.from({ length: 10 }, () => b());
    expect(seqA).not.toEqual(seqB);
  });
  it('range stays within bounds', () => {
    const rng = createRng(7);
    for (let i = 0; i < 500; i++) {
      const v = range(rng, 3, 9);
      expect(v).toBeGreaterThanOrEqual(3);
      expect(v).toBeLessThan(9);
    }
  });
});

describe('wind field', () => {
  it('creates deterministic layers', () => {
    const w1 = createWindField(99);
    const w2 = createWindField(99);
    expect(w1.layers).toEqual(w2.layers);
    expect(w1.gustTimer).toBe(w2.gustTimer);
  });

  it('sample is deterministic and returns finite vector', () => {
    const w = createWindField(5);
    const a = sampleWind(w, 100, 200, 1.5);
    const b = sampleWind(w, 100, 200, 1.5);
    expect(a).toEqual(b);
    expect(Number.isFinite(a.x)).toBe(true);
    expect(Number.isFinite(a.y)).toBe(true);
  });

  it('gusts trigger over time and sample changes during gust', () => {
    const w = createWindField(11);
    const rng = createRng(123);
    let gustStarted = false;
    for (let i = 0; i < 1000 && !gustStarted; i++) {
      gustStarted = updateWind(w, 0.1, rng);
    }
    expect(gustStarted).toBe(true);
    expect(w.gustActive).toBeGreaterThan(0);
    updateWind(w, 0.8, rng); // mid-gust
    const during = sampleWind(w, 0, 0, 0);
    // after gust ends, strength returns to baseline
    while (w.gustActive > 0) updateWind(w, 0.1, rng);
    const after = sampleWind(w, 0, 0, 0);
    expect(during.x).not.toBe(after.x);
  });

  it('wind varies with position', () => {
    const w = createWindField(3);
    const a = sampleWind(w, 0, 0, 2);
    const b = sampleWind(w, 500, 300, 2);
    expect(a.x === b.x && a.y === b.y).toBe(false);
  });
});
