# CloudRunner

A browser endless runner where the wind is the core mechanic — layered drifting clouds, gusts, and lift zones push a balloon through a procedurally generated sky.

![CloudRunner desktop](docs/screenshots/desktop.png)

![CloudRunner mobile](docs/screenshots/mobile.png)

## Why CloudRunner

Most endless runners treat wind as decoration. CloudRunner makes it the game: the wind field is layered, gusty, and directly readable on screen, and every decision you make is a wind decision.

| | CloudRunner | Generic endless runners | Balloon-Runner | Balloon-Race- |
|---|---|---|---|---|
| Wind as core mechanic | ✅ layered field + gusts + lift zones | ❌ decoration | ⚠️ partial | ⚠️ partial |
| Explicit wind feedback | ✅ ribbons, direction, strength | ❌ | ⚠️ | ⚠️ |
| Deterministic seeded runs | ✅ | ❌ | ❌ | ❌ |
| Headless/CLI mode | ✅ | ❌ | ❌ | ❌ |
| Plugin-style core API | ✅ | ❌ | ❌ | ❌ |

## Features

- Layered wind field with direction, strength, and gust events
- Balloon physics: lift, drag, gravity, and wind-relative motion
- Drifting cloud obstacles and safe corridors
- Score from distance plus wind-riding streaks
- Deterministic seeded runs for replay and tests
- Headless core mode for CLI/tests and plugin wrapping
- Canvas renderer with parallax clouds and wind ribbons
- Pause, restart, game-over, and best-score persistence
- Accessible keyboard and pointer controls

## Install and run

```bash
npm install
npm run dev        # dev server (Vite)
npm run build      # production build
npm run preview    # preview the production build
```

## Controls

- Hold `Space` / `W` / `ArrowUp` / `Enter` (or press & hold the canvas / touch) to thrust
- `P` or `Escape` — pause / resume
- `R` — restart
- `Space`/tap on ready/game-over screens — start / restart

The canvas is focusable (`tabindex`, `role="application"`) and an `aria-live` status region announces state changes; a screen-reader-only live region mirrors the score.

## Tests

```bash
npm test           # vitest suite (core logic, no DOM needed)
npm run typecheck  # tsc --noEmit
npm run headless   # deterministic headless run (prints JSON summary)
```

Headless CLI: `npm run headless -- --seed N --seconds S --dt D`. Seeds, seconds and dt must be finite positive numbers; invalid input exits with code 2 and a clear message.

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
  headless.ts      # deterministic CLI run harness
  headless-core.ts # pure arg-parsing/frame helpers for the CLI
  browser.ts       # minimal browser adapter: mountCloudRunner(canvas, options)
  index.ts         # plugin-style core API (exports everything above)
  main.ts          # app entry: rAF loop + keyboard/pointer input
tests/             # vitest suite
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
