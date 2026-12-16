import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const sources = [
  "packages/core/src/menu.ts",
  "packages/core/src/theme/options.ts",
  "packages/core/src/theme/presets.ts",
  "packages/core/src/demo.ts",
];
const outputFiles = [
  "apps/admin/build/icon-safelist.ts",
  "apps/nuxt/build/icon-safelist.ts",
  "apps/pro/build/icon-safelist.ts",
];
const iconPattern = /icon:\s*["'`]([^"'`]+)["'`]/g;
const icons = new Set(["i-lucide-circle"]);

for (const source of sources) {
  const content = readFileSync(join(repoRoot, source), "utf8");
  for (const match of content.matchAll(iconPattern)) {
    const value = match[1];
    if (!value || value.includes("${")) continue;
    icons.add(value.startsWith("i-") ? value : `i-lucide-${value}`);
  }
}

const entries = [...icons].sort().map((icon) => `  "${icon}",`);
for (const outputFile of outputFiles) {
  const target = join(repoRoot, outputFile);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, `export const SAFE_ICONS = [\n${entries.join("\n")}\n];\n`);
}
console.log(`[icons] ${icons.size} icons -> ${outputFiles.join(", ")}`);
