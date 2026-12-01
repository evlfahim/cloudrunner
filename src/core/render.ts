import type { GameState } from './types.ts';
import { sampleWind } from './wind.ts';
import { LAYER_OPACITIES } from './constants.ts';

// Canvas renderer: parallax clouds, wind ribbons, lift zones, balloon, HUD.
// Pure drawing — reads GameState, never mutates it.

export function render(ctx: CanvasRenderingContext2D, state: GameState): void {
  const { width, height } = state;
  drawSky(ctx, width, height, state.time);
  drawWindRibbons(ctx, state);
  drawLiftZones(ctx, state);
  drawClouds(ctx, state, 0);
  drawClouds(ctx, state, 1);
  drawClouds(ctx, state, 2);
  drawBalloon(ctx, state);
  drawHUD(ctx, state);
}

function drawSky(ctx: CanvasRenderingContext2D, w: number, h: number, t: number): void {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#1b2a4a');
  g.addColorStop(0.55, '#3a5a8c');
  g.addColorStop(1, '#8fb8d8');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  // soft sun glow
  const sun = ctx.createRadialGradient(w * 0.78, h * 0.2, 4, w * 0.78, h * 0.2, 140);
  sun.addColorStop(0, 'rgba(255,240,200,0.85)');
  sun.addColorStop(1, 'rgba(255,240,200,0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, w, h);
  // subtle drifting haze bands
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  for (let i = 0; i < 3; i++) {
    const y = ((t * 8 + i * h / 3) % (h + 80)) - 40;
    ctx.fillRect(0, y, w, 26);
  }
}

function drawWindRibbons(ctx: CanvasRenderingContext2D, state: GameState): void {
  const { width, height, time } = state;
  const rows = 5;
  for (let r = 0; r < rows; r++) {
    const y0 = (height / (rows + 1)) * (r + 1);
    ctx.beginPath();
    const steps = 24;
    for (let i = 0; i <= steps; i++) {
      const x = (width / steps) * i;
      const w = sampleWind(state.wind, x, y0, time);
      const y = y0 + Math.sin(time * 2 + i * 0.6 + r) * 4 + w.y * 0.02;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    const gust = state.wind.gustActive > 0;
    ctx.strokeStyle = gust ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,255,0.22)';
    ctx.lineWidth = gust ? 2.4 : 1.4;
    ctx.stroke();
    // arrow ticks showing direction
    for (let i = 2; i < steps; i += 4) {
      const x = (width / steps) * i;
      const w = sampleWind(state.wind, x, y0, time);
      const ang = Math.atan2(w.y, w.x);
      ctx.save();
      ctx.translate(x, y0 + Math.sin(time * 2 + i * 0.6 + r) * 4);
      ctx.rotate(ang);
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath();
      ctx.moveTo(6, 0); ctx.lineTo(-4, -4); ctx.lineTo(-4, 4);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  }
}

function drawLiftZones(ctx: CanvasRenderingContext2D, state: GameState): void {
  for (const z of state.liftZones) {
    const pulse = 1 + Math.sin(state.time * 3 + z.id) * 0.06;
    const r = z.radius * pulse;
    const g = ctx.createRadialGradient(z.pos.x, z.pos.y, r * 0.2, z.pos.x, z.pos.y, r);
    g.addColorStop(0, 'rgba(120,255,190,0.35)');
    g.addColorStop(1, 'rgba(120,255,190,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(z.pos.x, z.pos.y, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(160,255,210,0.6)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 8]);
    ctx.beginPath(); ctx.arc(z.pos.x, z.pos.y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    // up arrows
    ctx.fillStyle = 'rgba(200,255,225,0.8)';
    for (let i = -1; i <= 1; i++) {
      const ax = z.pos.x + i * r * 0.4;
      const ay = z.pos.y + Math.sin(state.time * 4 + i) * 6;
      ctx.beginPath();
      ctx.moveTo(ax, ay - 10); ctx.lineTo(ax - 6, ay + 4); ctx.lineTo(ax + 6, ay + 4);
      ctx.closePath(); ctx.fill();
    }
  }
}

function drawClouds(ctx: CanvasRenderingContext2D, state: GameState, layer: number): void {
  const opacity = LAYER_OPACITIES[layer] ?? 0.5;
  for (const c of state.clouds) {
    if (c.layer !== layer) continue;
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.fillStyle = layer === 2 ? '#ffffff' : '#e8eef7';
    const r = c.radius;
    ctx.beginPath();
    ctx.arc(c.pos.x - r * 0.55, c.pos.y + r * 0.15, r * 0.55, 0, Math.PI * 2);
    ctx.arc(c.pos.x, c.pos.y - r * 0.25, r * 0.75, 0, Math.PI * 2);
    ctx.arc(c.pos.x + r * 0.55, c.pos.y + r * 0.15, r * 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawBalloon(ctx: CanvasRenderingContext2D, state: GameState): void {
  const b = state.balloon;
  const wob = Math.sin(state.time * 6) * b.wobble * 0.02;
  ctx.save();
  ctx.translate(b.pos.x, b.pos.y);
  ctx.rotate(wob);
  // envelope
  const g = ctx.createRadialGradient(-b.radius * 0.3, -b.radius * 0.4, 2, 0, 0, b.radius * 1.2);
  g.addColorStop(0, '#ff8a7a');
  g.addColorStop(1, '#d63b3b');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, -6, b.radius * 0.85, b.radius, 0, 0, Math.PI * 2);
  ctx.fill();
  // stripes
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  for (const off of [-0.4, 0, 0.4]) {
    ctx.beginPath();
    ctx.ellipse(0, -6, b.radius * 0.85 * Math.abs(1 - off * 0.5), b.radius, 0, -Math.PI / 2 - 0.6, -Math.PI / 2 + 0.6);
    ctx.stroke();
  }
  // ropes + basket
  ctx.strokeStyle = '#5a3a22';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-b.radius * 0.45, b.radius * 0.55); ctx.lineTo(-6, b.radius * 0.95);
  ctx.moveTo(b.radius * 0.45, b.radius * 0.55); ctx.lineTo(6, b.radius * 0.95);
  ctx.stroke();
  ctx.fillStyle = '#7a4a26';
  ctx.fillRect(-7, b.radius * 0.95, 14, 10);
  ctx.restore();
}

function drawHUD(ctx: CanvasRenderingContext2D, state: GameState): void {
  const { width } = state;
  ctx.save();
  ctx.fillStyle = 'rgba(10,18,36,0.45)';
  ctx.fillRect(0, 0, width, 46);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(`Score ${state.score}`, 16, 24);
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillStyle = '#cfe3ff';
  ctx.fillText(`Distance ${Math.floor(state.distance)}m`, 170, 24);
  ctx.fillStyle = '#ffd76a';
  ctx.fillText(`Best ${state.bestScore ?? 0}`, 330, 24);
  if (state.streak > 0) {
    ctx.fillStyle = '#ffd76a';
    ctx.fillText(`Streak x${state.streak}`, 430, 24);
  }
  const gust = state.wind.gustActive > 0;
  ctx.textAlign = 'right';
  ctx.fillStyle = gust ? '#ffe9a8' : '#9fd0ff';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillText(gust ? 'GUST!' : 'wind', width - 16, 24);
  ctx.textAlign = 'left';
  ctx.restore();

  if (state.phase === 'ready') {
    overlay(ctx, state, 'CloudRunner', 'Press Space or tap to start');
  } else if (state.phase === 'paused') {
    overlay(ctx, state, 'Paused', 'Press Space to resume');
  } else if (state.phase === 'gameover') {
    overlay(ctx, state, 'Game Over', `Score ${state.score} — press R to restart`);
  }
}

function overlay(ctx: CanvasRenderingContext2D, state: GameState, title: string, sub: string): void {
  const { width, height } = state;
  ctx.save();
  ctx.fillStyle = 'rgba(8,14,30,0.55)';
  ctx.fillRect(0, 0, width, height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 44px system-ui, sans-serif';
  ctx.fillText(title, width / 2, height / 2 - 20);
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillStyle = '#cfe3ff';
  ctx.fillText(sub, width / 2, height / 2 + 24);
  ctx.restore();
}
