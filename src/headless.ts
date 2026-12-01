// Headless deterministic run harness.
// Usage: npm run headless [-- --seed N --seconds S --dt 0.016]
import { createGame } from './core/game.ts';

const VALID_FLAGS = new Set(['--seed', '--seconds', '--dt']);

function fail(msg: string): never {
  console.error(`Error: ${msg}`);
  console.error('Usage: npm run headless [-- --seed N --seconds S --dt 0.016]');
  process.exit(2);
}

function parseArgs(argv: string[]): { seed: number; seconds: number; dt: number } {
  const values: Record<string, number> = {};
  const defaults = { seed: 1337, seconds: 30, dt: 1 / 60 };
  for (let i = 0; i < argv.length; i++) {
    const flag = argv[i];
    if (!VALID_FLAGS.has(flag)) fail(`unknown flag '${flag}'`);
    const raw = argv[i + 1];
    if (raw === undefined || raw.startsWith('--')) fail(`missing value for '${flag}'`);
    const n = Number(raw);
    if (!Number.isFinite(n) || n <= 0) fail(`'${flag}' must be a finite positive number, got '${raw}'`);
    values[flag.slice(2)] = n;
    i++;
  }
  return {
    seed: values.seed ?? defaults.seed,
    seconds: values.seconds ?? defaults.seconds,
    dt: values.dt ?? defaults.dt,
  };
}

const { seed, seconds, dt } = parseArgs(process.argv.slice(2));

const game = createGame({ seed });
game.start();

let gusts = 0, streaks = 0, lifts = 0;
game.on('gust', () => gusts++);
game.on('streak', () => streaks++);
game.on('lift', () => lifts++);

const frames = Number.isFinite(dt) && dt > 0 ? Math.max(0, Math.round(seconds / dt)) : 0;
for (let i = 0; i < frames; i++) {
  // Scripted input: thrust in pulses to exercise physics deterministically.
  const t = i * dt;
  const thrust = Math.sin(t * 0.9) > 0.2;
  game.step(dt, { thrust });
  if (game.state.phase === 'gameover') break;
}

const s = game.state;
console.log(JSON.stringify({
  seed,
  frames,
  time: Number(s.time.toFixed(2)),
  phase: s.phase,
  distance: Math.floor(s.distance),
  score: s.score,
  bestStreak: s.bestStreak,
  gusts, streaks, lifts,
  clouds: s.clouds.length,
  liftZones: s.liftZones.length,
  balloon: { x: Number(s.balloon.pos.x.toFixed(1)), y: Number(s.balloon.pos.y.toFixed(1)) },
}, null, 2));
game.destroy();
