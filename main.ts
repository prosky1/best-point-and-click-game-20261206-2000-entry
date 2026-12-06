// Emberlight — hand-in program. Copies the finished game and its
// screenshots from this repository into the output directory and writes
// the dossier the judge reads, using the kit library exactly as shipped.
// Deterministic: same repository in, same bytes out, every run.
import { cpSync, mkdirSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

function handIn() {
  mkdirSync(outDir, { recursive: true });
  const gameSrc = join(repoRoot, "game");
  const shotsSrc = join(repoRoot, "screenshots");
  if (!existsSync(join(gameSrc, "index.html"))) {
    throw new Error("game/index.html is missing — nothing to hand in");
  }
  cpSync(gameSrc, join(outDir, "game"), { recursive: true });
  if (existsSync(shotsSrc)) {
    cpSync(shotsSrc, join(outDir, "screenshots"), { recursive: true });
  }
  const dossier = buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  });
  writeFileSync(join(outDir, "dossier.json"), dossier);
}

handIn();
