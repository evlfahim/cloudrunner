// Headless deterministic run harness.
// Usage: npm run headless [-- --seed N --seconds S --dt 0.016]
import { createGame } from './core/game.ts';
import { parseArgs, computeFrames, degenerateWarnings, HeadlessArgError } from './headless-core.ts';

let args;
try {
  args = parseArgs(process.argv.slice(2));
} catch (err) {
  if (err instanceof HeadlessArgError) {
    console.error(`Error: ${err.message}`);
    console.error('Usage: npm run headless [-- --seed N --seconds S --dt 0.016]');
    process.exit(2);
  }
  throw err;
}
const { seed, seconds, dt } = args;

const game = createGame({ seed });
game.start();

let gusts = 0, streaks = 0, lifts = 0;
game.on('gust', () => gusts++);
game.on('streak', () => streaks++);
game.on('lift', () => lifts++);

const frames = computeFrames(seconds, dt);
for (let i = 0; i < frames; i++) {
  // Scripted input: thrust in pulses to exercise physics deterministically.
  const t = i * dt;
  const thrust = Math.sin(t * 0.9) > 0.2;
  game.step(dt, { thrust });
  if (game.state.phase === 'gameover') break;
}

const s = game.state;
const warnings = degenerateWarnings(args, frames);
for (const w of warnings) console.error(`Warning: ${w}`);

const summary = {
  seed,
  seconds,
  dt,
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
  warnings,
};
console.log(JSON.stringify(summary, null, 2));
game.destroy();
