// main.ts — hands this entry in (Node 22, standard library only).
//
// The entry is the static game in game/ plus the screenshots in screenshots/.
// This program copies both into the output directory and writes
// /output/dossier.json with buildDossier from vendor/makefun-game.ts.
//
// Run it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DossierError,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps for this competition: the dossier text cap, the
// screenshot count/size caps, and the game tree caps.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function handIn() {
  mkdirSync(outDir, { recursive: true });
  cpSync(join(here, 'game'), join(outDir, 'game'), { recursive: true });
  if (existsSync(join(here, 'screenshots'))) {
    cpSync(join(here, 'screenshots'), join(outDir, 'screenshots'), {
      recursive: true,
    });
  }
  try {
    writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
    console.log(`entry written to ${outDir}`);
  } catch (err) {
    if (err instanceof DossierError) {
      // buildDossier stops at the first problem it meets; name it plainly
      // so a local run shows what the scorer would refuse.
      console.error(`main.ts: no dossier.json written: ${err.message}`);
      process.exitCode = 1;
      return;
    }
    throw err;
  }
}

handIn();
