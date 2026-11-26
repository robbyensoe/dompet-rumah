import { cpSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { buildDossier } from "./vendor/makefun-frontend.ts";

// DompetRumah — the hand-in. The site itself is the static files under
// app/ (open app/index.html through serve.ts); this program copies app/
// and screenshots/ into the output directory and writes the dossier that
// describes them, exactly as the kit's harness prescribes.
// buildDossier returns the dossier file's bytes directly.
//
//   MAKEFUN_OUTPUT_DIR=out node main.ts      (or: node main.ts, writes /output)

const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const here = new URL(".", import.meta.url).pathname;

mkdirSync(out, { recursive: true });
cpSync(join(here, "app"), join(out, "app"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
const shots = readdirSync(join(out, "screenshots"));

// The scorer's own caps, as the starter's main.ts passes them: only
// text_max_bytes shapes the bytes; the others refuse an entry the scorer
// would refuse (more than 4 screenshots or one over 256 KiB; more than 993
// files and directories in app/ or 16 MiB of app files).
writeFileSync(
  join(out, "dossier.json"),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);

console.log(`dompetrumah: app/ and ${shots.length} screenshots handed in, dossier.json written to ${out}`);
