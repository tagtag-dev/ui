#!/usr/bin/env node
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

/** 宿主应用构建产物的预算（KB）：JS gzip 总计 / 单个 JS chunk / CSS gzip 总计。 */
const appBudget = {
  admin: { total: 850, maxChunk: 185, css: 40 },
  docs: { total: 1350, maxChunk: 160, css: 48 },
  pro: { total: 385, maxChunk: 165, css: 42 },
};

/**
 * 容差带：实际体积超过预算但在容差内时警告通过，超出容差才失败。
 * 背景：不同 Node 版本 zlib、图标扫描与功能小增量都会带来 ~1% 级别的
 * gzip 漂移，静态预算不加容差会导致 CI 反复撞线；真实回归（>2%）仍会被拦截。
 */
const tolerance = 0.02;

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
    const hardLimit = check.limit * (1 + tolerance);
    const overBudget = check.actual > check.limit;
    const ok = check.actual <= hardLimit;
    if (!ok) failed = true;
    const mark = !ok ? "\u2716" : overBudget ? "\u26a0" : "\u2714";
    const suffix = overBudget && ok ? "（超出预算但在 2% 容差内）" : "";
    console.log(
      `    ${mark} ${check.label.padEnd(8)} ${check.actual.toFixed(1).padStart(7)} KB / ${check.limit} KB  ${check.detail}${suffix}`,
    );
  }
}

if (failed) {
  console.error("\n宿主应用体积检查失败");
  process.exitCode = 1;
} else {
  console.log("\n宿主应用体积检查通过");
}
