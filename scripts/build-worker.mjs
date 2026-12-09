import { build } from "esbuild";
import { mkdirSync } from "node:fs";
import path from "node:path";

const outDir = path.resolve("remote-worker");
mkdirSync(outDir, { recursive: true });

await build({
  entryPoints: [path.resolve("src/remote/worker.ts")],
  outfile: path.join(outDir, "naiwahashkey-worker.mjs"),
  bundle: true,
  platform: "node",
  format: "esm",
  target: "node18",
  banner: {
    js: "#!/usr/bin/env node\n// NaiwaHashKey Remote GPU Worker (zero runtime dependencies, Apache-2.0)\n",
  },
});

console.log("Built remote-worker/naiwahashkey-worker.mjs");
