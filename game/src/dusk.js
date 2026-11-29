// dusk.js — the slow dimming of Lullock's room.
//
// One number drives the whole wind-down: dusk, from 0 (the room still bright,
// the puzzle just begun) to 1 (lights out, time for the breathing cue). It
// rises only as petals settle, never in a jump, so the light always fades
// gradually. This file owns the palettes at both ends of the evening and the
// blend between them.

/** How far the evening has gone: settled petals over all petals, eased. */
export function duskLevel(settled, total) {
  if (total <= 0) return 0;
  const t = Math.min(1, Math.max(0, settled / total));
  // ease-in-out so the first and last settles dim the room least abruptly
  return t * t * (3 - 2 * t);
}

/** A colour stop: [red, green, blue], each 0..255. */
function mix(a, b, t) {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];
}

function css(rgb, alpha = 1) {
  return alpha >= 1
    ? `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`
    : `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
}

// The room at the start of the evening: warm dusk blue, soft cream text.
const SKY_TOP_BRIGHT = [58, 74, 122];
const SKY_BOTTOM_BRIGHT = [148, 138, 168];
const INK_BRIGHT = [238, 232, 216];
const MUTED_BRIGHT = [196, 190, 206];

// The room at the end: deep night blue, text a quiet moonlit cream.
const SKY_TOP_DARK = [10, 14, 34];
const SKY_BOTTOM_DARK = [34, 38, 66];
const INK_DARK = [214, 210, 196];
const MUTED_DARK = [150, 150, 172];

/**
 * The palette for a given dusk level. Every colour the scene draws comes
 * from here, so the whole picture darkens together and stays readable:
 * text never drops below a soft moonlit cream, even at dusk 1.
 */
export function paletteAt(dusk) {
  const t = Math.min(1, Math.max(0, dusk));
  return {
    skyTop: css(mix(SKY_TOP_BRIGHT, SKY_TOP_DARK, t)),
    skyBottom: css(mix(SKY_BOTTOM_BRIGHT, SKY_BOTTOM_DARK, t)),
    ink: css(mix(INK_BRIGHT, INK_DARK, t)),
    muted: css(mix(MUTED_BRIGHT, MUTED_DARK, t)),
    ring: css(mix([120, 128, 170], [64, 70, 108], t), 0.55),
    socket: css(mix([210, 204, 226], [120, 124, 158], t), 0.5),
    moon: css(mix([245, 232, 190], [226, 220, 196], t)),
    moonShadow: css(mix([210, 190, 150], [120, 124, 150], t), 0.35),
    veil: Math.min(0.55, t * 0.55),
  };
}

/** The master volume of the room's hum: full at the start, a whisper by night. */
export function humLevel(dusk) {
  return Math.max(0.12, 1 - dusk * 0.88);
}
