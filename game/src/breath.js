// breath.js — the short breathing cue that closes a Lullock session.
//
// Once the last petal settles, the puzzle fades and a single soft circle
// takes the stage: it grows as the player breathes in and shrinks as they
// breathe out, four slow breaths, four seconds in and four seconds out.
// Then a goodnight line, and the evening is done. Nothing to win, nothing
// to lose — just a cue to put the day down.

export const BREATHS_TOTAL = 4;
export const BREATH_SECONDS = 8; // four in, four out
export const INHALE_SECONDS = 4;

export class BreathCue {
  constructor() {
    this.elapsed = 0;
    this.finished = false;
  }

  get breathNumber() {
    return Math.min(BREATHS_TOTAL, Math.floor(this.elapsed / BREATH_SECONDS) + 1);
  }

  /** Where this breath stands: 0 at its start, 1 at its end. */
  get phase() {
    return (this.elapsed % BREATH_SECONDS) / BREATH_SECONDS;
  }

  get inhaling() {
    return this.elapsed % BREATH_SECONDS < INHALE_SECONDS;
  }

  /** The circle's size: 0 at the bottom of a breath, 1 at its fullest. */
  get swell() {
    const p = this.phase;
    if (p < 0.5) return p / 0.5;
    return 1 - (p - 0.5) / 0.5;
  }

  update(dt) {
    if (this.finished) return;
    this.elapsed += dt;
    if (this.elapsed >= BREATHS_TOTAL * BREATH_SECONDS) {
      this.elapsed = BREATHS_TOTAL * BREATH_SECONDS;
      this.finished = true;
    }
  }

  reset() {
    this.elapsed = 0;
    this.finished = false;
  }
}

/** Draw the breathing cue: the swelling circle and its slow instruction. */
export function drawBreathScene(ctx, palette, breath, width, height) {
  const centreX = width / 2;
  const centreY = height / 2 - 30;
  const radius = 62 + breath.swell * 118;
  ctx.save();
  ctx.globalAlpha = 0.16 + breath.swell * 0.14;
  ctx.fillStyle = palette.moon;
  ctx.beginPath();
  ctx.arc(centreX, centreY, radius + 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.9;
  ctx.strokeStyle = palette.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(centreX, centreY, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = palette.ink;
  ctx.font = '44px Georgia, serif';
  ctx.fillText(
    breath.inhaling ? 'breathe in…' : 'breathe out…',
    centreX,
    centreY,
  );
  ctx.fillStyle = palette.muted;
  ctx.font = '20px Georgia, serif';
  ctx.fillText(
    `breath ${breath.breathNumber} of ${BREATHS_TOTAL} — slow, in and out`,
    centreX,
    centreY + 220,
  );
  ctx.font = 'italic 21px Georgia, serif';
  ctx.fillText('the puzzle is done. only the breathing is left.', centreX, 108);
  ctx.font = '52px Georgia, serif';
  ctx.fillStyle = palette.ink;
  ctx.fillText('Lullock', centreX, 66);
}

/** Draw the goodnight that ends the session, with a way to begin again. */
export function drawGoodnightScene(ctx, palette, width, height) {
  const centreX = width / 2;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = palette.ink;
  ctx.font = '56px Georgia, serif';
  ctx.fillText('goodnight', centreX, height / 2 - 70);
  ctx.fillStyle = palette.muted;
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('the ring is settled, the room is dark, the hum is quiet.', centreX, height / 2 + 6);
  ctx.fillText('put the day down now — sleep well.', centreX, height / 2 + 44);
  ctx.font = '19px Georgia, serif';
  ctx.fillStyle = palette.ink;
  ctx.fillText('press R or tap here to begin another slow evening', centreX, height / 2 + 130);
  ctx.font = '52px Georgia, serif';
  ctx.fillText('Lullock', centreX, 66);
}
