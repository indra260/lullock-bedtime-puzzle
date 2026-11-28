[![lullock-the-bedtime-puzzle](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=lullock)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/indra260/lullock-bedtime-puzzle/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=lullock)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/indra260/lullock-bedtime-puzzle/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=lullock)

# Lullock — the bedtime puzzle that dims you to sleep

A complete, original, playable web game built for the [make.fun Lullock competition](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=lullock). One slow session, one puzzle, no score, no timer, no fail state: turn the ring, settle the petals, and let the room dim until only a breathing cue is left.

## How to play

Serve `game/` with any static server and open `index.html` in desktop Chrome:

```sh
node serve.ts
# then open http://localhost:8080
```

No install, no network, no build step — every script, sound and picture is a file under `game/`, and the sound is generated live with the Web Audio API.

## The session

A ring of eight soft petals turns around a crescent moon. Each petal has a home socket fixed to the sky. **Drag the ring** (or use the **arrow keys**) and it turns at a gentle pace — never faster than one full turn in twenty seconds. A petal settles when it drifts slowly past its home: turn too fast and the petals slip past unsettled, so a calm hand is the only way through.

As each petal settles:

- the room **dims**, smoothly, from a warm dusk blue to deep night;
- the low hum **quiets**, from a soft pad to a whisper;
- a soft pluck sounds, climbing a gentle scale as the night goes on.

When the last petal settles, the puzzle fades and a single circle takes the stage: **four slow breaths, four seconds in and four seconds out** — *breathe in… breathe out…* — then a goodnight, and the evening is done. Press **R** (or tap) to begin another slow evening.

## Files

- `game/index.html` — the page: one canvas, one module script.
- `game/src/main.js` — the evening: input, the animation loop, the phases.
- `game/src/puzzle.js` — the slow rotating ring: petals, homes, settling.
- `game/src/dusk.js` — the dimming: dusk level, palettes, hum level.
- `game/src/sound.js` — the quiet: a generated pad, settle plucks, the breath swell.
- `game/src/render.js` — the night sky: stars, moon, ring, petals, words.
- `game/src/breath.js` — the closing breathing cue and the goodnight.
- `game/src/shots.js` — the four posed moments the screenshots are taken from.
- `main.ts` — the hand-in: copies `game/` and `screenshots/` to `/output` and writes `dossier.json` with the kit's `vendor/makefun-game.ts` library.
- `serve.ts` — a tiny static server for playing locally.
- `screenshots/` — four real renders of the game: bright start, dim middle, breathing cue, goodnight.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

## License

MIT — see [LICENSE](LICENSE).
