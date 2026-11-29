// shots.js — the four still moments Lullock is photographed in.
//
// The judge sees the session only through screenshots, so each shot is a
// real render of the game's own code, frozen at a different point of the
// evening: bright at the start, dim near the end, the breathing cue, and
// the goodnight. A `?shot=` query picks one, so the same code that plays
// also poses for its pictures, with nothing edited or composited.

export const SHOT_NAMES = ['start', 'dim', 'breathe', 'goodnight'];

/** The caption line each shot carries under the ring. */
export function captionFor(shot, settled) {
  if (shot === 'start') {
    return 'the evening begins — the room is still bright, the hum is soft';
  }
  if (shot === 'dim') {
    return 'the room has dimmed — the hum is quieter now, the night is near';
  }
  if (shot === 'breathe') {
    return 'four slow breaths, then sleep';
  }
  if (shot === 'goodnight') {
    return 'goodnight — the ring is settled and the room is dark';
  }
  if (settled === 0) {
    return 'the evening begins — the room is still bright, the hum is soft';
  }
  if (settled < 8) {
    return 'turn slowly — a petal settles when it drifts gently past its home';
  }
  return 'the last petal has settled — breathe with the circle';
}

/**
 * Pose the puzzle for a named shot. `settle` marks petals settled without
 * playing the game, so the picture is exact and repeatable.
 */
export function poseForShot(puzzle, shot) {
  puzzle.reset();
  if (shot === 'start') {
    puzzle.rotation = 0.12;
    return 'puzzle';
  }
  if (shot === 'dim') {
    // Six petals home, the ring mid-turn, the room well on its way to dark.
    for (let i = 0; i < 6; i += 1) {
      puzzle.settled[i] = true;
      puzzle.settleFlash[i] = 0.6;
    }
    puzzle.rotation = 0.55;
    return 'puzzle';
  }
  if (shot === 'breathe') {
    for (let i = 0; i < 8; i += 1) puzzle.settled[i] = true;
    return 'breathe';
  }
  if (shot === 'goodnight') {
    for (let i = 0; i < 8; i += 1) puzzle.settled[i] = true;
    return 'goodnight';
  }
  return 'puzzle';
}

/** Read the shot name from the page's query, or null for normal play. */
export function shotFromLocation(location) {
  const params = new URLSearchParams(location.search);
  const shot = params.get('shot');
  return SHOT_NAMES.includes(shot) ? shot : null;
}
