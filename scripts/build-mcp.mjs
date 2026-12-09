import { build } from "esbuild";
import { copyFileSync, mkdirSync } from "node:fs";
import path from "node:path";

const outDir = path.resolve("mcp-package");
mkdirSync(outDir, { recursive: true });

await build({
  entryPoints: [path.resolve("src/mcp/server.ts")],
  outfile: path.join(outDir, "naiwahashkey-mcp.mjs"),
  bundle: true,
  platform: "node",
  format: "esm",
  target: "node18",
  banner: {
    js: "// NaiwaHashKey MCP Server (zero runtime dependencies, Apache-2.0)\n",
  },
});

copyFileSync(path.resolve("LICENSE"), path.join(outDir, "LICENSE"));

console.log("Built mcp-package/naiwahashkey-mcp.mjs");
