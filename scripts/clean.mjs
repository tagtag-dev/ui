import { readdir, rm, stat } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const TARGETS = new Set(["dist", ".nuxt-ui", "coverage", ".vite"]);
const SKIP = new Set(["node_modules", ".git"]);

async function walk(dir) {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    if (SKIP.has(entry.name)) continue;
    const full = join(dir, entry.name);
    if (TARGETS.has(entry.name)) {
      await rm(full, { recursive: true, force: true });
      console.log(`removed ${full}`);
      continue;
    }
    await walk(full);
  }
}

await stat(ROOT);
await walk(ROOT);
