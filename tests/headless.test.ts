import { describe, it, expect } from 'vitest';
import { parseArgs, computeFrames, degenerateWarnings, HeadlessArgError } from '../src/headless-core.ts';

describe('headless arg parsing', () => {
  it('applies defaults', () => {
    expect(parseArgs([])).toEqual({ seed: 1337, seconds: 30, dt: 1 / 60 });
  });
  it('parses explicit values', () => {
    expect(parseArgs(['--seed', '7', '--seconds', '5', '--dt', '0.1'])).toEqual({ seed: 7, seconds: 5, dt: 0.1 });
  });
  it('rejects unknown flags', () => {
    expect(() => parseArgs(['--bogus', '1'])).toThrow(HeadlessArgError);
  });
  it('rejects missing values', () => {
    expect(() => parseArgs(['--seed'])).toThrow(HeadlessArgError);
    expect(() => parseArgs(['--seed', '--seconds', '1'])).toThrow(HeadlessArgError);
  });
  it('rejects non-finite/non-positive seed and dt', () => {
    expect(() => parseArgs(['--seed', 'abc'])).toThrow(HeadlessArgError);
    expect(() => parseArgs(['--seed', '0'])).toThrow(HeadlessArgError);
    expect(() => parseArgs(['--dt', '0'])).toThrow(HeadlessArgError);
    expect(() => parseArgs(['--dt', '-1'])).toThrow(HeadlessArgError);
  });
  it('allows --seconds 0 (degenerate, warned)', () => {
    expect(parseArgs(['--seconds', '0']).seconds).toBe(0);
  });
  it('rejects negative --seconds', () => {
    expect(() => parseArgs(['--seconds', '-1'])).toThrow(HeadlessArgError);
  });
});

describe('computeFrames', () => {
  it('rounds seconds/dt', () => {
    expect(computeFrames(1, 0.1)).toBe(10);
  });
  it('returns 0 for degenerate inputs', () => {
    expect(computeFrames(0, 0.1)).toBe(0);
    expect(computeFrames(1, 0)).toBe(0);
    expect(computeFrames(1, NaN)).toBe(0);
    expect(computeFrames(-1, 0.1)).toBe(0);
  });
});

describe('degenerateWarnings', () => {
  it('warns on seconds 0', () => {
    const w = degenerateWarnings({ seed: 1, seconds: 0, dt: 0.1 }, 0);
    expect(w.length).toBeGreaterThan(0);
    expect(w.join(' ')).toMatch(/seconds 0/);
  });
  it('warns on zero frames', () => {
    const w = degenerateWarnings({ seed: 1, seconds: 0.001, dt: 1 }, 0);
    expect(w.join(' ')).toMatch(/zero frames/);
  });
  it('is empty for a normal run', () => {
    expect(degenerateWarnings({ seed: 1, seconds: 1, dt: 0.1 }, 10)).toEqual([]);
  });
});

describe('headless arg parsing edge cases', () => {
  it('rejects a value that looks like a flag', () => {
    expect(() => parseArgs(['--seed', '--dt'])).toThrow(HeadlessArgError);
  });
  it('rejects unknown flags anywhere in the argv', () => {
    expect(() => parseArgs(['--seed', '1', '--bogus', '2'])).toThrow(HeadlessArgError);
  });
});
