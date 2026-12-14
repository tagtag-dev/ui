#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const indexPath = join(root, "packages/ui/src/index.ts");
const sitePath = join(root, "apps/docs/src/config/site.ts");

const indexSource = readFileSync(indexPath, "utf8");
const docSource = readFileSync(sitePath, "utf8");

const exported = new Set(
  [...indexSource.matchAll(/export \{ default as ([A-Za-z0-9]+) \}/g)].map((match) => match[1]),
);

const documented = new Set();
for (const block of docSource.matchAll(/components:\s*\[([\s\S]*?)\]/g)) {
  for (const name of block[1].matchAll(/"([^"]+)"/g)) documented.add(name[1]);
}

/** 只从子路径入口导出、不进入主入口的组件。 */
const subpathOnly = new Set(["Chart"]);

const byName = (a, b) => a.localeCompare(b);

const missing = [...exported].filter((name) => !documented.has(name)).sort(byName);
const unknown = [...documented]
  .filter((name) => !exported.has(name) && !subpathOnly.has(name))
  .sort(byName);

console.log(`公开组件 ${exported.size} 个，文档条目 ${documented.size} 个`);

if (missing.length) {
  console.error(`\n以下组件未登记到文档分类：\n  ${missing.join(", ")}`);
}
if (unknown.length) {
  console.error(`\n文档中出现未导出的组件：\n  ${unknown.join(", ")}`);
}

if (missing.length || unknown.length) {
  process.exitCode = 1;
} else {
  console.log("文档覆盖检查通过");
}
