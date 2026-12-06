// VESPER DRIFT — Chart the Kestrel Reach: hand-in program for make.fun.
// Copies game/ and screenshots/ into the output directory and writes the
// dossier the gate rebuilds byte for byte. Node 22, standard library
// only, deterministic: the same repo always writes the same bytes.
import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const inputDir = process.env.MAKEFUN_INPUT_DIR || repoRoot;
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTree(fromDir: string, toDir: string): number {
  let count = 0;
  mkdirSync(toDir, { recursive: true });
  const entries = readdirSync(fromDir, { withFileTypes: true })
    .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  for (const entry of entries) {
    const from = join(fromDir, entry.name);
    const to = join(toDir, entry.name);
    if (entry.isDirectory()) count += copyTree(from, to);
    else if (entry.isFile()) { cpSync(from, to); count += 1; }
  }
  return count;
}

function main(): void {
  const gameFrom = join(inputDir, "game");
  const shotsFrom = join(inputDir, "screenshots");
  if (!existsSync(gameFrom)) throw new Error("game/ is missing from the entry repository");
  if (!existsSync(shotsFrom)) throw new Error("screenshots/ is missing from the entry repository");
  mkdirSync(outputDir, { recursive: true });
  const gameFiles = copyTree(gameFrom, join(outputDir, "game"));
  const shotFiles = copyTree(shotsFrom, join(outputDir, "screenshots"));
  const dossier = buildDossier(outputDir, DOSSIER_CAPS);
  writeFileSync(join(outputDir, "dossier.json"), dossier);
  console.log("VESPER DRIFT hand-in: " + gameFiles + " game files, " + shotFiles + " screenshots, dossier " + dossier.length + " bytes");
}

main();
