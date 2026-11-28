// main.ts — Lullock's hand-in program (Node 22, standard library only).
//
// It copies this repository's game/ and screenshots/ beside it into the
// output directory and writes /output/dossier.json with the make.fun house
// library in vendor/makefun-game.ts, the summary the judge reads. Outside
// the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The game itself is plain static files: game/index.html and its ES modules
// under game/src/, no library, no build step, no network request. The four
// screenshots in screenshots/ are real renders of that code, posed with
// ?shot=start, ?shot=dim, ?shot=breathe and ?shot=goodnight.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DossierError,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The dossier house's own caps for a game entry: the text of the source the
// judge reads is capped at 160 KiB, at most 4 screenshots of 256 KiB each,
// and game/ holds at most 993 files and directories and 48 MiB in all.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), {
    recursive: true,
  });
}

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
