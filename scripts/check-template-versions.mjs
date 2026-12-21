#!/usr/bin/env node
/**
 * 校验 CLI 模板依赖版本表与根 catalog 一致，防止两处版本无声漂移。
 *
 * <p>templates.mjs 的 VERSIONS 用于生成独立项目，pnpm-workspace.yaml 的 catalog 是
 * 仓库内部的单一版本来源。二者键名不同、分属不同文件，过去只靠人工同步，导致
 * 安全修复升级了 catalog 却漏掉模板。本脚本纳入 `pnpm check` 在 CI 里兜底。
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { VERSIONS } from "../packages/cli/src/templates.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const workspace = readFileSync(join(root, "pnpm-workspace.yaml"), "utf8");

/** VERSIONS 键 → catalog 键（键名在两处不一致时在此登记）。 */
const CATALOG_KEY = {
  nuxtUi: "@nuxt/ui",
  tailwindcss: "tailwindcss",
  iconifyLucide: "@iconify-json/lucide",
  pluginVue: "@vitejs/plugin-vue",
  typescript: "typescript",
  vitePlus: "vite-plus",
  vite: "vite",
  vue: "vue",
  vueRouter: "vue-router",
  pinia: "pinia",
  ofetch: "ofetch",
  echarts: "echarts",
  uqr: "uqr",
  typeNode: "@types/node",
  nuxt: "nuxt",
  piniaNuxt: "@pinia/nuxt",
  vueTsc: "vue-tsc",
};

/**
 * 刻意与 catalog 不同的项，需在 templates.mjs 就地写明理由。
 * - typescript：模板面向外部项目，保守保留 5.x（catalog 已升 6.x）。
 * - typeNode：catalog 未收录 @types/node，由模板直接声明。
 */
const EXCEPTIONS = new Set(["typescript", "typeNode"]);

/** 解析 pnpm-workspace.yaml 顶层的 catalog 段，遇到下一个顶层键停止。 */
function readCatalog(text) {
  const result = {};
  let inCatalog = false;
  for (const line of text.split("\n")) {
    if (/^catalog:\s*$/.test(line)) {
      inCatalog = true;
      continue;
    }
    if (!inCatalog) continue;
    if (line.trim() && !/^\s/.test(line)) break;
    const match = /^\s{2}("?)([^"]+?)\1:\s*(.+?)\s*$/.exec(line);
    if (match) result[match[2]] = match[3].replace(/^['"]|['"]$/g, "");
  }
  return result;
}

const catalog = readCatalog(workspace);
let failed = false;

console.log("校验模板版本表与 catalog 一致性");

for (const [versionKey, templateVersion] of Object.entries(VERSIONS)) {
  if (EXCEPTIONS.has(versionKey)) {
    console.log(`  · ${versionKey} 例外保留 ${templateVersion}`);
    continue;
  }
  const catalogKey = CATALOG_KEY[versionKey];
  const catalogVersion = catalogKey ? catalog[catalogKey] : undefined;
  if (!catalogVersion) {
    failed = true;
    console.error(`  ✖ ${versionKey}：catalog 缺少 ${catalogKey ?? "(未登记映射)"}`);
    continue;
  }
  if (catalogVersion !== templateVersion) {
    failed = true;
    console.error(`  ✖ ${versionKey}：模板 ${templateVersion}，catalog ${catalogVersion}`);
  } else {
    console.log(`  ✔ ${versionKey} ${templateVersion}`);
  }
}

if (failed) {
  console.error("\n模板版本表与 catalog 不一致：请同步 templates.mjs 的 VERSIONS 或更新映射。");
  process.exit(1);
}
console.log("\n模板版本表与 catalog 一致");
