// render.js — drawing Lullock's night sky on one canvas.
//
// Everything is drawn from code: a gradient sky, slow stars, a crescent
// moon, the ring with its sockets and petals, and the words that guide the
// player. Nothing is loaded from a file, so the scene looks the same in any
// browser and never waits on the network. The palette comes from dusk.js, so
// the whole picture darkens together as petals settle.

import { PETAL_COLOURS, PETAL_COUNT } from './puzzle.js';

export const STAGE_WIDTH = 1280;
export const STAGE_HEIGHT = 800;

const CENTRE_X = STAGE_WIDTH / 2;
const CENTRE_Y = 430;
const RING_RADIUS = 218;
const PETAL_LENGTH = 74;
const PETAL_WIDTH = 46;

/** A tiny deterministic random stream, so the stars never move between runs. */
export function mulberry32(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const starRandom = mulberry32(20261129);
const STARS = Array.from({ length: 90 }, () => ({
  x: starRandom() * STAGE_WIDTH,
  y: starRandom() * 560,
  radius: 0.6 + starRandom() * 1.5,
  twinkle: starRandom() * Math.PI * 2,
}));

function drawSky(ctx, palette, width, height) {
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, palette.skyTop);
  gradient.addColorStop(1, palette.skyBottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
}

function drawStars(ctx, palette, time, dusk) {
  for (const star of STARS) {
    const glow = 0.35 + 0.3 * Math.sin(time * 0.4 + star.twinkle);
    ctx.globalAlpha = Math.min(1, glow + dusk * 0.45);
    ctx.fillStyle = palette.ink;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawMoon(ctx, palette, dusk) {
  const x = CENTRE_X;
  const y = CENTRE_Y;
  ctx.save();
  ctx.globalAlpha = 0.92;
  ctx.fillStyle = palette.moon;
  ctx.beginPath();
  ctx.arc(x, y, 74, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = palette.skyTop;
  ctx.beginPath();
  ctx.arc(x + 34, y - 18, 64, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // The moon's quiet glow, stronger as the room darkens.
  ctx.save();
  ctx.globalAlpha = 0.1 + dusk * 0.22;
  ctx.strokeStyle = palette.moon;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, 92, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawSocket(ctx, palette, angle) {
  const x = CENTRE_X + Math.cos(angle) * RING_RADIUS;
  const y = CENTRE_Y + Math.sin(angle) * RING_RADIUS;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle + Math.PI / 2);
  ctx.strokeStyle = palette.socket;
  ctx.lineWidth = 2;
  ctx.setLineDash([7, 7]);
  ctx.beginPath();
  ctx.ellipse(0, 0, PETAL_WIDTH / 2 + 5, PETAL_LENGTH / 2 + 5, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawPetal(ctx, palette, angle, colour, settled, flash, dusk) {
  const x = CENTRE_X + Math.cos(angle) * RING_RADIUS;
  const y = CENTRE_Y + Math.sin(angle) * RING_RADIUS;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle + Math.PI / 2);
  if (settled) {
    ctx.globalAlpha = 0.5 + flash * 0.5;
    ctx.fillStyle = colour;
    ctx.shadowColor = colour;
    ctx.shadowBlur = 22 + flash * 26;
  } else {
    ctx.globalAlpha = 0.92 - dusk * 0.12;
    ctx.fillStyle = colour;
    ctx.shadowColor = colour;
    ctx.shadowBlur = 6;
  }
  ctx.beginPath();
  ctx.ellipse(0, 0, PETAL_WIDTH / 2, PETAL_LENGTH / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.globalAlpha = 0.55;
  ctx.fillStyle = palette.ink;
  ctx.beginPath();
  ctx.arc(0, -PETAL_LENGTH / 4, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawRing(ctx, palette) {
  ctx.save();
  ctx.strokeStyle = palette.ring;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(CENTRE_X, CENTRE_Y, RING_RADIUS, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawWords(ctx, palette, lines) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const line of lines) {
    ctx.font = line.font;
    ctx.fillStyle = line.colour || palette.ink;
    ctx.globalAlpha = line.alpha === undefined ? 1 : line.alpha;
    ctx.fillText(line.text, line.x, line.y);
  }
  ctx.globalAlpha = 1;
}

/**
 * Draw one frame of the puzzle scene: sky, stars, moon, ring, sockets,
 * petals, and the guiding words. `caption` is the line under the ring that
 * tells the player where the evening stands.
 */
export function drawPuzzleScene(ctx, puzzle, palette, dusk, time, caption) {
  drawSky(ctx, palette, STAGE_WIDTH, STAGE_HEIGHT);
  drawStars(ctx, palette, time, dusk);
  drawMoon(ctx, palette, dusk);
  drawRing(ctx, palette);
  for (let i = 0; i < PETAL_COUNT; i += 1) {
    drawSocket(ctx, palette, puzzle.homes[i]);
  }
  for (let i = 0; i < PETAL_COUNT; i += 1) {
    drawPetal(
      ctx,
      palette,
      puzzle.petalAngle(i),
      PETAL_COLOURS[i],
      puzzle.settled[i],
      puzzle.settleFlash[i],
      dusk,
    );
  }
  const settled = puzzle.settledCount;
  drawWords(ctx, palette, [
    { text: 'Lullock', font: '52px Georgia, serif', x: CENTRE_X, y: 66 },
    {
      text: 'a slow puzzle for switching off',
      font: 'italic 21px Georgia, serif',
      colour: palette.muted,
      x: CENTRE_X,
      y: 108,
    },
    {
      text: caption,
      font: '19px Georgia, serif',
      colour: palette.muted,
      x: CENTRE_X,
      y: 716,
    },
    {
      text: 'drag the ring, gently — or use the arrow keys',
      font: '16px Georgia, serif',
      colour: palette.muted,
      alpha: 0.8,
      x: CENTRE_X,
      y: 748,
    },
  ]);
  // Settled petals, shown as small lit dots — a quiet tally, never a score.
  for (let i = 0; i < PETAL_COUNT; i += 1) {
    const x = CENTRE_X - ((PETAL_COUNT - 1) * 26) / 2 + i * 26;
    ctx.save();
    ctx.globalAlpha = puzzle.settled[i] ? 1 : 0.28;
    ctx.fillStyle = puzzle.settled[i] ? PETAL_COLOURS[i] : palette.muted;
    ctx.beginPath();
    ctx.arc(x, 682, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  void settled;
}
