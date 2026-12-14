// TIDE ATLAS — hand-in entrypoint.
//
// The game is a static page under game/ (plain HTML/CSS/JS, canvas-drawn
// art, synthesized sound, no build step, no network). Running this file
// validates the hand-in, copies game/ and screenshots/ into the output
// directory, and writes dossier.json describing the entry.
//
//   Play it:      node serve.ts        (then open the printed URL)
//   Local check:  MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const TITLE = 'TIDE ATLAS — 96 Fish · 8 Waters · One Button';
const TAGLINE = 'Fill the 96-species album across 8 waters: hold to cast into the ABYSS, tap on the !, land all 8 legends.';
const REQUIRED = ['game/index.html', 'game/style.css', 'game/game.js'];

function listFiles(dir: string, prefix = ''): { path: string; bytes: number }[] {
  const found: { path: string; bytes: number }[] = [];
  for (const name of readdirSync(dir).sort()) {
    if (name.startsWith('.')) continue;
    const full = join(dir, name);
    const rel = prefix ? `${prefix}/${name}` : name;
    if (statSync(full).isDirectory()) found.push(...listFiles(full, rel));
    else found.push({ path: rel, bytes: statSync(full).size });
  }
  return found;
}

for (const rel of REQUIRED) {
  if (!existsSync(join(here, rel))) throw new Error(`missing required file: ${rel}`);
}
const gameJs = readFileSync(join(here, 'game/game.js'), 'utf8');
for (const marker of ['SPECIES', 'WATERS', 'autotest']) {
  if (!gameJs.includes(marker)) throw new Error(`game.js missing marker: ${marker}`);
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}
const dossier = {
  title: TITLE,
  tagline: TAGLINE,
  species: 96,
  waters: 8,
  legends: 8,
  quests: '3 rotating quests with coin+gem rewards',
  gear: '4 gear lines x 5 tiers (rod, line, boat, lucky hat)',
  controls: 'SPACE / mouse / touch: hold to cast & reel, tap on ! to hook',
  files: listFiles(here),
};
writeFileSync(join(out, 'dossier.json'), JSON.stringify(dossier, null, 2) + '\n');
console.log(`${TITLE}\n${TAGLINE}\nWrote ${join(out, 'dossier.json')} (${dossier.files.length} files)`);
