#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

function readVersion(name) {
  const pkg = JSON.parse(readFileSync(join(root, "packages", name, "package.json"), "utf8"));
  return pkg.version;
}

const core = readVersion("core");
const ui = readVersion("ui");
if (core !== ui) {
  console.error(
    `@tagjs/core (${core}) 与 @tagjs/ui (${ui}) 版本不一致，无法同步 FRAMEWORK_VERSION。`,
  );
  process.exit(1);
}

const file = join(root, "packages", "cli", "src", "templates.mjs");
const source = readFileSync(file, "utf8");
const pattern = /export const FRAMEWORK_VERSION = "\^[^"]*";/;
if (!pattern.test(source)) {
  console.error("未在 packages/cli/src/templates.mjs 找到 FRAMEWORK_VERSION 声明。");
  process.exit(1);
}

const next = source.replace(pattern, `export const FRAMEWORK_VERSION = "^${core}";`);
if (next === source) {
  console.log(`FRAMEWORK_VERSION 已是最新：^${core}`);
} else {
  writeFileSync(file, next);
  console.log(`FRAMEWORK_VERSION 已同步为 ^${core}`);
}

// 示例与模板的依赖范围都取自 FRAMEWORK_VERSION，版本提升后一并重建，
// 避免版本 PR 里 examples/* 仍指向上一版导致 check:examples 失败。
execFileSync(process.execPath, [join(root, "packages", "cli", "scripts", "sync-examples.mjs")], {
  stdio: "inherit",
});
