// Pure helpers for the headless harness (no process side effects).
export interface HeadlessArgs { seed: number; seconds: number; dt: number }

export const VALID_FLAGS = new Set(['--seed', '--seconds', '--dt']);
export const DEFAULTS = { seed: 1337, seconds: 30, dt: 1 / 60 };

export class HeadlessArgError extends Error {}

export function parseArgs(argv: string[]): HeadlessArgs {
  const values: Record<string, number> = {};
  for (let i = 0; i < argv.length; i++) {
    const flag = argv[i];
    if (!VALID_FLAGS.has(flag)) throw new HeadlessArgError(`unknown flag '${flag}'`);
    const raw = argv[i + 1];
    if (raw === undefined || raw.startsWith('--')) throw new HeadlessArgError(`missing value for '${flag}'`);
    const n = Number(raw);
    if (!Number.isFinite(n)) throw new HeadlessArgError(`'${flag}' must be a finite number, got '${raw}'`);
    if (flag === '--seconds') {
      if (n < 0) throw new HeadlessArgError(`'${flag}' must be >= 0, got '${raw}'`);
    } else if (n <= 0) {
      throw new HeadlessArgError(`'${flag}' must be a positive number, got '${raw}'`);
    }
    values[flag.slice(2)] = n;
    i++;
  }
  return {
    seed: values.seed ?? DEFAULTS.seed,
    seconds: values.seconds ?? DEFAULTS.seconds,
    dt: values.dt ?? DEFAULTS.dt,
  };
}

export function computeFrames(seconds: number, dt: number): number {
  if (!Number.isFinite(dt) || dt <= 0 || !Number.isFinite(seconds) || seconds < 0) return 0;
  return Math.max(0, Math.round(seconds / dt));
}

export function degenerateWarnings(args: HeadlessArgs, frames: number): string[] {
  const warnings: string[] = [];
  if (args.seconds === 0) warnings.push('--seconds 0: no simulation time requested');
  if (frames === 0) warnings.push('zero frames simulated (seconds <= 0 or dt too large)');
  return warnings;
}
