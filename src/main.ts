import { createGame } from './core/game.ts';
import { render } from './core/render.ts';

const canvas = document.getElementById('game') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;
const game = createGame({ width: canvas.width, height: canvas.height });

let thrust = false;
let last = performance.now();

function frame(now: number) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  game.step(dt, { thrust });
  render(ctx, game.state);
  requestAnimationFrame(frame);
}

function press() {
  if (game.state.phase === 'ready') game.start();
  else if (game.state.phase === 'paused') game.resume();
  else if (game.state.phase === 'gameover') game.restart();
  else thrust = true;
}
function release() { thrust = false; }

window.addEventListener('keydown', (e) => {
  if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
    e.preventDefault();
    if (!e.repeat) press();
    thrust = true;
  } else if (e.code === 'KeyP') {
    if (game.state.phase === 'playing') game.pause();
    else if (game.state.phase === 'paused') game.resume();
  } else if (e.code === 'KeyR') {
    game.restart();
  }
});
window.addEventListener('keyup', (e) => {
  if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') release();
});
canvas.addEventListener('pointerdown', (e) => { e.preventDefault(); press(); thrust = true; });
window.addEventListener('pointerup', release);
window.addEventListener('pointercancel', release);

game.start();
requestAnimationFrame(frame);
