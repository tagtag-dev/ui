#!/usr/bin/env node
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

/** 宿主应用构建产物的 JS gzip 总预算（KB），覆盖真实页面的组件库实际使用量。 */
const appBudget = {
  admin: 850,
  docs: 1350,
  pro: 360,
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
console.log("宿主应用 JS gzip 预算");

for (const app of apps) {
  const budget = appBudget[app.name];
  if (!existsSync(app.dir)) {
    failed = true;
    console.log(`  \u2716 ${app.name.padEnd(8)} 缺少构建产物（先构建该应用再执行本检查）`);
    continue;
  }
  const files = walk(app.dir).filter((file) => file.endsWith(".js"));
  const size = files.reduce((sum, file) => sum + gzipSync(readFileSync(file)).length, 0) / 1024;
  const status = size <= budget ? "\u2714" : "\u2716";
  if (size > budget) failed = true;
  console.log(
    `  ${status} ${app.name.padEnd(8)} ${String(files.length).padStart(4)} 个 JS  ${size.toFixed(1).padStart(7)} KB / ${budget} KB`,
  );
}

if (failed) {
  console.error("\n宿主应用体积检查失败");
  process.exitCode = 1;
} else {
  console.log("\n宿主应用体积检查通过");
}
