// Minimal browser adapter: mounts CloudRunner into a canvas element.
// Usage:
//   import { mountCloudRunner } from 'cloudrunner';
//   const handle = mountCloudRunner(document.getElementById('game'), { seed: 42 });
//   handle.destroy(); // later
import { createGame, type GameHandle } from './core/game.ts';
import { render } from './core/render.ts';
import type { GameOptions } from './core/types.ts';

export interface BrowserHandle {
  game: GameHandle;
  destroy(): void;
  setThrust(on: boolean): void;
}

export interface BrowserOptions extends GameOptions {
  autoStart?: boolean;
  onStatus?: (msg: string) => void;
}

export function mountCloudRunner(canvas: HTMLCanvasElement, options: BrowserOptions = {}): BrowserHandle {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('CloudRunner: 2d context unavailable');
  const context: CanvasRenderingContext2D = ctx;
  const game = createGame({ ...options, width: options.width ?? canvas.width, height: options.height ?? canvas.height });
  let thrust = false;
  let raf = 0;
  let last = performance.now();
  let destroyed = false;

  const setStatus = options.onStatus ?? (() => {});

  function frame(now: number) {
    if (destroyed) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    game.step(dt, { thrust });
    render(context, game.state);
    raf = requestAnimationFrame(frame);
  }

  function press() {
    const phase = game.state.phase;
    if (phase === 'ready') { game.start(); setStatus('Game started'); }
    else if (phase === 'paused') { game.resume(); setStatus('Resumed'); }
    else if (phase === 'gameover') { game.restart(); setStatus('Game restarted'); }
    else thrust = true;
  }
  function release() { thrust = false; }

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Enter') {
      e.preventDefault();
      if (!e.repeat) press();
      thrust = true;
    } else if (e.code === 'KeyP' || e.code === 'Escape') {
      if (game.state.phase === 'playing') { game.pause(); setStatus('Paused'); }
      else if (game.state.phase === 'paused') { game.resume(); setStatus('Resumed'); }
    } else if (e.code === 'KeyR') {
      game.restart(); setStatus('Game restarted');
    }
  };
  const onKeyUp = (e: KeyboardEvent) => {
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Enter') release();
  };
  const onPointerDown = (e: PointerEvent) => { e.preventDefault(); press(); thrust = true; };
  const onPointerUp = () => release();

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerUp);

  if (options.autoStart) game.start();
  raf = requestAnimationFrame(frame);

  return {
    game,
    setThrust(on: boolean) { thrust = on; },
    destroy() {
      destroyed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      game.destroy();
    },
  };
}
