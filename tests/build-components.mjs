import { buildSync } from "esbuild";
import { mkdirSync } from "node:fs";

const outdir = new URL("./.generated/", import.meta.url).pathname;
mkdirSync(outdir, { recursive: true });

const entries = {
  App: "../src/App.tsx",
  AboutSponsor: "../src/components/about/AboutSponsor.tsx",
  CrackRunner: "../src/components/crack/CrackRunner.tsx",
  AttackModePanel: "../src/components/crack/AttackModePanel.tsx",
  WordlistSourceTabs: "../src/components/crack/WordlistSourceTabs.tsx",
  DropZone: "../src/components/crack/DropZone.tsx",
  HashInfoCard: "../src/components/crack/HashInfoCard.tsx",
  HistoryTable: "../src/components/history/HistoryTable.tsx",
  SettingsPage: "../src/components/settings/SettingsPage.tsx",
  WordlistTable: "../src/components/wordlists/WordlistTable.tsx",
};

buildSync({
  entryPoints: Object.fromEntries(
    Object.entries(entries).map(([name, path]) => [name, new URL(path, import.meta.url).pathname]),
  ),
  outdir,
  bundle: true,
  splitting: false,
  format: "esm",
  platform: "node",
  target: "es2022",
  jsx: "automatic",
  loader: {
    ".css": "empty",
  },
  external: [
    "react",
    "react-dom",
    "react-dom/*",
    "react/jsx-runtime",
    "fflate",
    "@zip.js/zip.js",
    "@tauri-apps/api/core",
    "@tauri-apps/api/event",
  ],
  logLevel: "silent",
});
