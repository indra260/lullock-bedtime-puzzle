// main.js — Lullock's evening, from the first touch to goodnight.
//
// This file wires the pieces together: the puzzle that turns, the dusk that
// deepens as petals settle, the hum that quiets with it, and the breathing
// cue that closes the session. One animation loop, one canvas, no network,
// no score, no timer, no fail state.

import { LullockPuzzle } from './puzzle.js';
import { duskLevel, humLevel, paletteAt } from './dusk.js';
import { LullockSound } from './sound.js';
import { BreathCue, drawBreathScene, drawGoodnightScene } from './breath.js';
import { drawPuzzleScene, STAGE_WIDTH, STAGE_HEIGHT } from './render.js';
import { captionFor, poseForShot, shotFromLocation } from './shots.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');

const puzzle = new LullockPuzzle();
const breath = new BreathCue();
const sound = new LullockSound();

let phase = 'puzzle'; // 'puzzle' | 'breathe' | 'goodnight'
let time = 0;
let lastTimestamp = 0;
let dusk = 0;
let dragging = false;
let lastPointerAngle = 0;
let keysHeld = new Set();

const shot = shotFromLocation(window.location);
const BREATH_SECONDS_MID = 10; // mid second breath, circle half grown
if (shot) {
  phase = poseForShot(puzzle, shot);
  if (phase === 'breathe') breath.elapsed = BREATH_SECONDS_MID;
  dusk = duskLevel(puzzle.settledCount, 8);
}

function pointerAngle(event) {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * STAGE_WIDTH - STAGE_WIDTH / 2;
  const y = ((event.clientY - rect.top) / rect.height) * STAGE_HEIGHT - 430;
  return Math.atan2(y, x);
}

function beginEvening() {
  sound.ensureStarted();
}

canvas.addEventListener('pointerdown', (event) => {
  beginEvening();
  if (phase === 'goodnight') {
    startAgain();
    return;
  }
  if (phase !== 'puzzle') return;
  dragging = true;
  lastPointerAngle = pointerAngle(event);
  canvas.classList.add('dragging');
  canvas.setPointerCapture(event.pointerId);
});

canvas.addEventListener('pointermove', (event) => {
  if (!dragging || phase !== 'puzzle') return;
  const angle = pointerAngle(event);
  let delta = angle - lastPointerAngle;
  while (delta > Math.PI) delta -= Math.PI * 2;
  while (delta < -Math.PI) delta += Math.PI * 2;
  lastPointerAngle = angle;
  puzzle.dragBy(delta);
});

function endDrag() {
  dragging = false;
  canvas.classList.remove('dragging');
}

canvas.addEventListener('pointerup', endDrag);
canvas.addEventListener('pointercancel', endDrag);

window.addEventListener('keydown', (event) => {
  if (event.key === 'r' || event.key === 'R') {
    if (phase === 'goodnight') startAgain();
    return;
  }
  if (phase !== 'puzzle') return;
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    beginEvening();
    keysHeld.add(event.key);
    event.preventDefault();
  }
});

window.addEventListener('keyup', (event) => {
  keysHeld.delete(event.key);
});

function startAgain() {
  puzzle.reset();
  breath.reset();
  dusk = 0;
  phase = 'puzzle';
}

function steerFromKeys() {
  if (keysHeld.has('ArrowLeft') && !keysHeld.has('ArrowRight')) return -1;
  if (keysHeld.has('ArrowRight') && !keysHeld.has('ArrowLeft')) return 1;
  return 0;
}

function draw() {
  const palette = paletteAt(dusk);
  if (phase === 'puzzle') {
    drawPuzzleScene(ctx, puzzle, palette, dusk, time, captionFor(shot, puzzle.settledCount));
  } else if (phase === 'breathe') {
    const gradient = ctx.createLinearGradient(0, 0, 0, STAGE_HEIGHT);
    gradient.addColorStop(0, palette.skyTop);
    gradient.addColorStop(1, palette.skyBottom);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);
    drawBreathScene(ctx, palette, breath, STAGE_WIDTH, STAGE_HEIGHT);
  } else {
    const gradient = ctx.createLinearGradient(0, 0, 0, STAGE_HEIGHT);
    gradient.addColorStop(0, palette.skyTop);
    gradient.addColorStop(1, palette.skyBottom);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);
    drawGoodnightScene(ctx, palette, STAGE_WIDTH, STAGE_HEIGHT);
  }
}

function frame(timestamp) {
  const dt = Math.min(0.05, (timestamp - lastTimestamp) / 1000 || 0.016);
  lastTimestamp = timestamp;
  time += dt;

  if (phase === 'puzzle') {
    if (!dragging) puzzle.steer(steerFromKeys());
    puzzle.update(dt);
    const targetDusk = duskLevel(puzzle.settledCount, 8);
    dusk += (targetDusk - dusk) * (1 - Math.exp(-dt * 1.2));
    sound.setDusk(dusk, humLevel(dusk));
    if (puzzle.justSettled >= 0) sound.pluck();
    if (puzzle.done) {
      phase = 'breathe';
      breath.reset();
    }
  } else if (phase === 'breathe') {
    breath.update(dt);
    sound.setBreath(breath.phase);
    dusk += (1 - dusk) * (1 - Math.exp(-dt * 0.5));
    if (breath.finished) {
      phase = 'goodnight';
      sound.hush();
    }
  }

  draw();
  requestAnimationFrame(frame);
}

// A first frame right away, so the scene is there even before the loop ticks.
draw();
if (shot) {
  // A posed shot does not play: one still frame is the photograph.
  if (phase === 'breathe') sound.setBreath(breath.phase);
} else {
  requestAnimationFrame((timestamp) => {
    lastTimestamp = timestamp;
    requestAnimationFrame(frame);
  });
}
