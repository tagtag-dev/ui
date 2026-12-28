#!/usr/bin/env node
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

/** 宿主应用构建产物的预算（KB）：JS gzip 总计 / 单个 JS chunk / CSS gzip 总计。 */
const appBudget = {
  admin: { total: 850, maxChunk: 185, css: 40 },
  docs: { total: 1350, maxChunk: 155, css: 45 },
  pro: { total: 360, maxChunk: 165, css: 40 },
};

const apps = [
  { name: "admin", dir: join(root, "apps/admin/dist") },
  { name: "docs", dir: join(root, "apps/docs/dist") },
  { name: "pro", dir: join(root, "apps/pro/dist") },
];

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

let failed = false;
console.log("宿主应用体积预算");

for (const app of apps) {
  const budget = appBudget[app.name];
  if (!existsSync(app.dir)) {
    failed = true;
    console.log(`  \u2716 ${app.name.padEnd(8)} 缺少构建产物（先构建该应用再执行本检查）`);
    continue;
  }
  const files = walk(app.dir);
  const jsFiles = files.filter((file) => file.endsWith(".js"));
  const cssFiles = files.filter((file) => file.endsWith(".css"));
  let jsTotal = 0;
  let jsMax = 0;
  let jsMaxName = "";
  for (const file of jsFiles) {
    const gzip = gzipSync(readFileSync(file)).length / 1024;
    jsTotal += gzip;
    if (gzip > jsMax) {
      jsMax = gzip;
      jsMaxName = file.split("/").pop();
    }
  }
  const cssTotal =
    cssFiles.reduce((sum, file) => sum + gzipSync(readFileSync(file)).length, 0) / 1024;

  const checks = [
    {
      label: "JS 总计",
      actual: jsTotal,
      limit: budget.total,
      detail: `${jsFiles.length} 个 JS`,
    },
    {
      label: "最大 chunk",
      actual: jsMax,
      limit: budget.maxChunk,
      detail: jsMaxName,
    },
    {
      label: "CSS 总计",
      actual: cssTotal,
      limit: budget.css,
      detail: `${cssFiles.length} 个 CSS`,
    },
  ];

  console.log(`  ${app.name}`);
  for (const check of checks) {
    const ok = check.actual <= check.limit;
    if (!ok) failed = true;
    console.log(
      `    ${ok ? "\u2714" : "\u2716"} ${check.label.padEnd(8)} ${check.actual.toFixed(1).padStart(7)} KB / ${check.limit} KB  ${check.detail}`,
    );
  }
}

if (failed) {
  console.error("\n宿主应用体积检查失败");
  process.exitCode = 1;
} else {
  console.log("\n宿主应用体积检查通过");
}
