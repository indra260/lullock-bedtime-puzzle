// puzzle.js — the one slow rotating puzzle at Lullock's heart.
//
// A ring of eight soft petals turns around a crescent moon. Each petal has a
// home socket fixed to the sky. Drag the ring (or use the arrow keys) and it
// turns, slowly, at most a gentle pace. A petal settles when it drifts past
// its home while the ring is turning slowly: spin too fast and the petals
// slip past their homes unsettled. There is no timer, no score and no fail
// state — turning slowly is the whole game, and every petal finds its home
// in its own time.
//
// Petal colours are a moonlit pastel set, one per petal, so each petal is
// easy to tell from its neighbours even as the room darkens.

export const PETAL_COUNT = 8;

// The ring turns no faster than this, in radians per second: one full turn
// takes at least twenty seconds, so nothing ever rushes.
export const MAX_TURN_SPEED = Math.PI / 10;

// A petal settles only while the ring turns slower than this: a gentle hand
// catches petals, a hurried one does not.
export const SETTLE_SPEED = Math.PI / 30;

// How close a petal must be to its home, in radians, to settle.
export const SETTLE_WINDOW = 0.11;

export const PETAL_COLOURS = [
  '#f2c9a0', // apricot
  '#c9b8e8', // lilac
  '#a8d8c8', // mint
  '#a9c6e8', // sky
  '#e8a9b8', // rose
  '#f0dd9a', // butter
  '#9ad0d8', // aqua
  '#d8b8d8', // mauve
];

/** The smallest signed angle between two directions, in -PI..PI. */
export function angleDifference(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

export class LullockPuzzle {
  constructor() {
    this.rotation = 0;
    this.targetSpeed = 0;
    this.speed = 0;
    this.settled = new Array(PETAL_COUNT).fill(false);
    this.settleFlash = new Array(PETAL_COUNT).fill(0);
    this.justSettled = -1;
    // Homes sit almost evenly around the ring, each jittered a little so no
    // two sockets crowd each other, and each petal is matched to a different
    // home — so the petals settle one by one as the ring turns, spread over
    // most of a full turn, instead of all at once.
    const jitteredHomes = [0.18, 0.67, 1.79, 2.16, 3.34, 3.77, 4.95, 5.3];
    const match = [0, 2, 4, 6, 1, 3, 5, 7];
    this.homes = match.map((homeIndex) => jitteredHomes[homeIndex]);
  }

  get settledCount() {
    return this.settled.filter(Boolean).length;
  }

  get done() {
    return this.settledCount === PETAL_COUNT;
  }

  /** The angle of petal i on the screen, given the ring's rotation. */
  petalAngle(i) {
    return this.rotation + (i / PETAL_COUNT) * Math.PI * 2;
  }

  /** Ask the ring to turn: -1 for left, 1 for right, 0 to let it rest.
   *  The keys always turn gently, slower than the settling pace, so a
   *  player who only uses the keyboard still catches every petal. */
  steer(direction) {
    this.targetSpeed = direction * SETTLE_SPEED * 0.8;
  }

  /** Dragging turns the ring directly, but still at the gentle pace. */
  dragBy(deltaAngle) {
    const clamped = Math.max(-MAX_TURN_SPEED / 30, Math.min(MAX_TURN_SPEED / 30, deltaAngle));
    this.rotation += clamped;
    this.speed = clamped * 30;
    this.catchPetals();
  }

  /** Advance the puzzle by dt seconds: ease the speed, turn, catch petals. */
  update(dt) {
    const ease = 1 - Math.exp(-dt * 3);
    this.speed += (this.targetSpeed - this.speed) * ease;
    this.rotation += this.speed * dt;
    this.catchPetals();
    for (let i = 0; i < PETAL_COUNT; i += 1) {
      if (this.settleFlash[i] > 0) {
        this.settleFlash[i] = Math.max(0, this.settleFlash[i] - dt / 1.6);
      }
    }
  }

  /** Petals that drift slowly past their homes settle into them. */
  catchPetals() {
    this.justSettled = -1;
    if (Math.abs(this.speed) > SETTLE_SPEED) return;
    for (let i = 0; i < PETAL_COUNT; i += 1) {
      if (this.settled[i]) continue;
      if (Math.abs(angleDifference(this.petalAngle(i), this.homes[i])) < SETTLE_WINDOW) {
        this.settled[i] = true;
        this.settleFlash[i] = 1;
        this.justSettled = i;
      }
    }
  }

  /** Start the evening again: every petal leaves its home and the ring rests. */
  reset() {
    this.rotation = 0;
    this.targetSpeed = 0;
    this.speed = 0;
    this.settled.fill(false);
    this.settleFlash.fill(0);
    this.justSettled = -1;
  }
}
