#!/usr/bin/env node
import { readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "packages/ui/dist");

/** 单入口 gzip 预算（KB）。入口只做 re-export，超过说明误把实现打进入口。 */
const entryBudget = {
  "index.js": 8,
  "shell.js": 6,
  "design.js": 6,
  "feedback.js": 6,
  "form.js": 6,
  "data.js": 6,
  "layout.js": 6,
  "nav.js": 6,
  "permission.js": 4,
  "vite.js": 8,
  "vue-plugin.js": 4,
  "vue.js": 6,
  "locale.js": 4,
  "chart.js": 6,
};

/** 全部组件 JS 的 gzip 合计预算（KB）。构建启用 minify，留出 ≥15% 余量。 */
const componentsBudget = 204;

/** 单个组件 chunk 的 gzip 上限（KB）。 */
const chunkBudget = 13;

function gzipKb(file) {
  return gzipSync(readFileSync(file)).length / 1024;
}

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

let failed = false;
console.log("入口 gzip 预算");

for (const [file, budget] of Object.entries(entryBudget)) {
  const full = join(dist, file);
  try {
    const size = gzipKb(full);
    const status = size <= budget ? "\u2714" : "\u2716";
    if (size > budget) failed = true;
    console.log(`  ${status} ${file.padEnd(16)} ${size.toFixed(1).padStart(6)} KB / ${budget} KB`);
  } catch {
    failed = true;
    console.log(`  \u2716 ${file.padEnd(16)} 缺失（请先构建 packages/ui）`);
  }
}

const componentFiles = walk(join(dist, "components")).filter((file) => file.endsWith(".js"));
const componentSizes = componentFiles.map((file) => ({ file, size: gzipKb(file) }));
const componentsSize = componentSizes.reduce((sum, item) => sum + item.size, 0);
const largest = [...componentSizes].sort((a, b) => b.size - a.size)[0];
const status = componentsSize <= componentsBudget ? "\u2714" : "\u2716";
if (componentsSize > componentsBudget) failed = true;
console.log("\n组件合计");
console.log(
  `  ${status} ${componentFiles.length} 个 chunk  ${componentsSize.toFixed(1)} KB / ${componentsBudget} KB`,
);
if (largest) {
  const chunkStatus = largest.size <= chunkBudget ? "\u2714" : "\u2716";
  if (largest.size > chunkBudget) failed = true;
  console.log(
    `  ${chunkStatus} 最大 chunk  ${largest.size.toFixed(1)} KB / ${chunkBudget} KB  (${largest.file.replace(`${dist}/`, "")})`,
  );
}

if (failed) {
  console.error("\n体积预算超限");
  process.exitCode = 1;
} else {
  console.log("\n体积预算通过");
}
