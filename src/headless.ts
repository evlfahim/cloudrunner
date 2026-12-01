// Headless deterministic run harness.
// Usage: npm run headless [-- --seed N --seconds S --dt 0.016]
import { createGame } from './core/game.ts';

const args = process.argv.slice(2);
function arg(name: string, dflt: number): number {
  const i = args.indexOf('--' + name);
  return i >= 0 ? Number(args[i + 1]) : dflt;
}
const seed = arg('seed', 1337);
const seconds = arg('seconds', 30);
const dt = arg('dt', 1 / 60);

const game = createGame({ seed });
game.start();

let gusts = 0, streaks = 0, lifts = 0;
game.on('gust', () => gusts++);
game.on('streak', () => streaks++);
game.on('lift', () => lifts++);

const frames = Math.round(seconds / dt);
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
