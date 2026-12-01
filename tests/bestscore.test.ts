import { describe, it, expect } from 'vitest';
import { loadBestScore, saveBestScore, BEST_SCORE_KEY, type StorageLike } from '../src/core/bestscore.ts';

function fakeStorage(initial: Record<string, string> = {}): StorageLike & { data: Record<string, string> } {
  const data = { ...initial };
  return {
    data,
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => { data[k] = v; },
  };
}

describe('bestscore', () => {
  it('returns 0 when storage is missing or empty', () => {
    expect(loadBestScore(null)).toBe(0);
    expect(loadBestScore(fakeStorage())).toBe(0);
  });
  it('returns 0 for corrupt values', () => {
    expect(loadBestScore(fakeStorage({ [BEST_SCORE_KEY]: 'abc' }))).toBe(0);
    expect(loadBestScore(fakeStorage({ [BEST_SCORE_KEY]: '-5' }))).toBe(0);
  });
  it('saves a new best and keeps the higher one', () => {
    const s = fakeStorage();
    expect(saveBestScore(s, 100)).toBe(100);
    expect(saveBestScore(s, 50)).toBe(100);
    expect(saveBestScore(s, 250)).toBe(250);
    expect(loadBestScore(s)).toBe(250);
  });
  it('floors fractional scores', () => {
    const s = fakeStorage();
    expect(saveBestScore(s, 42.9)).toBe(42);
  });
  it('survives throwing storage', () => {
    const throwing: StorageLike = { getItem: () => { throw new Error('x'); }, setItem: () => { throw new Error('x'); } };
    expect(loadBestScore(throwing)).toBe(0);
    expect(saveBestScore(throwing, 10)).toBe(10);
  });
});
