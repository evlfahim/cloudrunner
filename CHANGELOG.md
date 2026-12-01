# Changelog

All notable changes to this project are documented here.

## [0.1.0]

### Added
- Layered wind field with direction, strength, and gust events
- Balloon physics: lift, drag, gravity, and wind-relative motion
- Drifting cloud obstacles and safe corridors
- Score from distance plus wind-riding streaks
- Deterministic seeded runs for replay and tests
- Headless core mode for CLI/tests and plugin wrapping
- Canvas renderer with parallax clouds and wind ribbons
- Pause, restart, game-over, and best-score persistence
- Accessible keyboard and pointer controls
- Plugin-style core API (`createGame`, `render`, `on`, `destroy`) and minimal browser adapter
- Headless CLI with validated arguments (seed/seconds/dt) and deterministic JSON summary
