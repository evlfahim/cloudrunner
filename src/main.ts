import { createGame } from './core/game.ts';
import { render } from './core/render.ts';

const canvas = document.getElementById('game') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;
const statusEl = document.getElementById('status');
const scoreLive = document.getElementById('score-live');
const game = createGame({ width: canvas.width, height: canvas.height, storage: typeof localStorage !== 'undefined' ? localStorage : null });

let thrust = false;
let last = performance.now();

function setStatus(msg: string) {
  if (statusEl) statusEl.textContent = msg;
}

function frame(now: number) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  game.step(dt, { thrust });
  render(ctx, game.state);
  if (scoreLive) scoreLive.textContent = `Score ${game.state.score}, distance ${Math.floor(game.state.distance)} meters, best ${game.state.bestScore ?? 0}`;
  requestAnimationFrame(frame);
}

function press() {
  const phase = game.state.phase;
  if (phase === 'ready') { game.start(); setStatus('Game started'); }
  else if (phase === 'paused') { game.resume(); setStatus('Resumed'); }
  else if (phase === 'gameover') { game.restart(); setStatus('Game restarted'); }
  else thrust = true;
}
function release() { thrust = false; }

function togglePause() {
  if (game.state.phase === 'playing') { game.pause(); setStatus('Paused'); }
  else if (game.state.phase === 'paused') { game.resume(); setStatus('Resumed'); }
}

window.addEventListener('keydown', (e) => {
  if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Enter') {
    e.preventDefault();
    if (!e.repeat) press();
    thrust = true;
  } else if (e.code === 'KeyP' || e.code === 'Escape') {
    togglePause();
  } else if (e.code === 'KeyR') {
    game.restart();
    setStatus('Game restarted');
  }
});
window.addEventListener('keyup', (e) => {
  if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Enter') release();
});

canvas.addEventListener('pointerdown', (e) => { e.preventDefault(); press(); thrust = true; });
window.addEventListener('pointerup', release);
window.addEventListener('pointercancel', release);
window.addEventListener('blur', () => { release(); if (game.state.phase === 'playing') { game.pause(); setStatus('Paused'); } });
document.addEventListener('visibilitychange', () => {
  if (document.hidden && game.state.phase === 'playing') { game.pause(); setStatus('Paused'); }
});

game.on('gameover', () => setStatus(`Game over. Score ${game.state.score}. Best ${game.state.bestScore}`));

setStatus('Ready. Press Space or tap to start');
requestAnimationFrame(frame);
