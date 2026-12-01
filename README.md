# CloudRunner

A browser endless runner where the wind is the core mechanic: layered drifting clouds, gusts, and lift zones push a balloon through a procedurally generated sky.

## Quick start

```bash
npm install
npm run dev        # dev server (Vite)
npm test           # vitest suite
npm run headless   # deterministic headless run (prints JSON summary)
npm run build      # production build
npm run typecheck  # tsc --noEmit
```

## Controls

- Hold `Space` / `W` / `ArrowUp` / `Enter` (or press & hold the canvas / touch) to thrust
- `P` or `Escape` — pause / resume
- `R` — restart
- `Space`/tap on ready/game-over screens — start / restart

The canvas is focusable (`tabindex`, `role="application"`) and an `aria-live` status region announces state changes; a screen-reader-only live region mirrors the score.

## Architecture

```
src/
  core/            # pure, dependency-free, UI-independent
    types.ts       # Vec2, Balloon, Cloud, WindField, LiftZone, GameState, events
    constants.ts   # physics/gameplay constants
    rng.ts         # seeded RNG (deterministic runs)
    wind.ts        # layered wind field: direction, strength, gusts, sample(x,y,t)
    physics.ts     # lift, gravity, drag, wind-relative motion, clamping
    spawner.ts     # procedural cloud + lift-zone spawning
    collision.ts   # balloon vs clouds / lift zones
    scoring.ts     # distance + wind-riding streak bonus
    bestscore.ts   # best-score persistence (StorageLike, corrupt-safe)
    game.ts        # createGame: deterministic loop, phases, events
    render.ts      # canvas renderer: parallax clouds, wind ribbons, balloon, HUD
  headless.ts      # deterministic CLI run harness (npm run headless)
  browser.ts       # minimal browser adapter: mountCloudRunner(canvas, options)
  index.ts         # plugin-style core API (exports everything above)
  main.ts          # app entry: rAF loop + keyboard/pointer input
tests/             # vitest suite (core logic, no DOM needed)
```

The core never touches the DOM. `createGame` returns a handle with `start/pause/resume/restart/step/on/drainEvents/destroy`; `render(ctx, state)` draws any `GameState` to a 2D context.

## Plugin wrapping

The core is a dependency-free ES module. Import it and inject a canvas:

```ts
import { mountCloudRunner } from 'cloudrunner/browser';
// or the raw core:
import { createGame, render } from 'cloudrunner';

const handle = mountCloudRunner(document.getElementById('game'), {
  seed: 42,
  width: 960,
  height: 540,
  storage: window.localStorage, // optional best-score persistence
  onStatus: (msg) => console.log(msg),
});
// later:
handle.destroy();
```

Raw core usage (Node tests, custom UIs):

```ts
const game = createGame({ seed: 1337, width: 960, height: 540 });
game.on('gust', () => {});
game.start();
game.step(1 / 60, { thrust: true });
render(ctx, game.state);
```

Events emitted: `gust`, `streak`, `lift`, `collision`, `gameover`. Deterministic seeded runs make replay and tests trivial.

## Determinism

All randomness flows through the seeded RNG in `core/rng.ts`. `npm run headless -- --seed N --seconds S` prints a JSON summary; identical seeds produce identical output.

## License

MIT
