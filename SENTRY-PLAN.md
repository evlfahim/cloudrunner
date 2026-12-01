# CloudRunner

> A browser endless runner where the wind is the core mechanic: layered drifting clouds, gusts, and lift zones push a balloon through a procedurally generated sky.

Task: CloudRunner: browser runner where clouds drift and you guide a balloon through wind; better than generic runners by making wind the mechanic #game #web _(idea from Jarvis)_

## Why it is better than what exists
- Generic endless runners that treat wind as decoration
- Balloon-Runner: full game but less explicit wind-system focus
- Balloon-Race-: 3D runner with less readable wind feedback
- PaulMag/BalloonRunner and YaroslavKandymov/BalloonRunner: jam-scale scope
- fabicarrieri/hot-air-balloon-game and onebione/AedanBalloon: simple balloon runner without a strong wind model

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

## Stack
Plain web + TypeScript + Vite + Vitest; no paid services; core logic is dependency-free and UI-independent

## Becoming a plugin
Keep src/core pure (types, wind, physics, spawner, scoring, loop) and expose a small API: createGame({seed,width,height}), step(dt), render(ctx), on(event), destroy(); wrap as an npm/browser plugin or Sentry-style addon by injecting a canvas and options, with the same core reusable in Node tests

## Steps
- [x] 1. Set up project: npm init, install typescript/vite/vitest, add tsconfig and package scripts; verify with npm test
- [x] 2. Add core types and constants for balloon, clouds, wind, and game state; verify with npx tsc --noEmit
- [x] 3. Implement seeded RNG and wind field with layers, gusts, and sample(x,y,t); verify with vitest wind tests
- [x] 4. Implement balloon physics: lift, gravity, drag, wind push, and clamping; verify with vitest physics tests
- [x] 5. Implement cloud spawner and collision detection; verify with vitest spawner/collision tests
- [x] 6. Implement scoring, distance, wind-streak bonus, and game-over conditions; verify with vitest scoring tests
- [x] 7. Add headless game loop and deterministic run harness; verify with npm run headless
- [x] 8. Add canvas renderer with parallax clouds, wind ribbons, balloon, and HUD; verify with npm run dev
- [x] 9. Add keyboard/pointer controls and pause/restart/game-over flow; verify manually in browser
- [x] 10. Add best-score persistence and accessibility labels; verify with npm test and browser check
- [x] 11. Export plugin-style core API and a minimal browser adapter; verify with npm test and npm run dev
- [x] 12. Write README with run instructions, controls, architecture, and plugin-wrapping guide; verify with npm test and npm run dev
- [x] 13. Validate headless CLI args (seed/seconds/dt must be finite positive numbers) and error out with a clear message on invalid input
- [ ] 14. Guard against dt=0/negative in the headless loop (or clamp it) so frames cannot become Infinity
- [ ] 15. Reject or warn on degenerate inputs like --seconds 0 and print a non-empty summary
- [ ] 16. Reject unknown flags and missing values in the headless argument parser
