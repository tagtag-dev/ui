#!/usr/bin/env node
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const indexPath = join(root, "packages/ui/src/index.ts");
const sitePath = join(root, "apps/docs/src/config/site.ts");
const uiApiPath = join(root, "apps/docs/src/data/api.generated.ts");
const proApiPath = join(root, "apps/docs/src/data/pro-api.generated.ts");
const pagesDir = join(root, "apps/docs/src/pages/docs");

const indexSource = readFileSync(indexPath, "utf8");
const docSource = readFileSync(sitePath, "utf8");

const exported = new Set(
  [...indexSource.matchAll(/export \{ default as ([A-Za-z0-9]+) \}/g)].map((match) => match[1]),
);

const documented = new Set();
for (const block of docSource.matchAll(/components:\s*\[([\s\S]*?)\]/g)) {
  for (const name of block[1].matchAll(/"([^"]+)"/g)) documented.add(name[1]);
}

/** 从生成文件解析组件名（仅匹配带 source 的组件条目，避免误收 props 成员）。 */
function parseGeneratedNames(filePath) {
  const source = readFileSync(filePath, "utf8");
  return new Set(
    [...source.matchAll(/"name":\s*"([A-Za-z0-9]+)",\s*"source":/g)].map((match) => match[1]),
  );
}

const uiApi = parseGeneratedNames(uiApiPath);
const proApi = parseGeneratedNames(proApiPath);

const pageFiles = readdirSync(pagesDir).filter((name) => name.endsWith(".vue"));
const pageSources = pageFiles.map((name) => readFileSync(join(pagesDir, name), "utf8"));
const allPages = pageSources.join("\n");
const proPage = pageFiles.includes("ProPage.vue")
  ? readFileSync(join(pagesDir, "ProPage.vue"), "utf8")
  : "";

/** 组件必须在某个文档页的模板或代码片段中以标签形式出现。 */
function hasDemo(name) {
  return new RegExp(`<${name}(?:[\\s/>]|$)`).test(allPages);
}

/** 只从子路径入口导出、不进入主入口的组件。 */
const subpathOnly = new Set(["Chart"]);

const byName = (a, b) => a.localeCompare(b);

const missing = [...exported].filter((name) => !documented.has(name)).sort(byName);
const unknown = [...documented]
  .filter((name) => !exported.has(name) && !subpathOnly.has(name))
  .sort(byName);
const missingApi = [...exported].filter((name) => !uiApi.has(name)).sort(byName);
const missingDemo = [...exported].filter((name) => !hasDemo(name)).sort(byName);
const proMissingDemo = [...proApi]
  .filter((name) => !new RegExp(`<${name}(?:[\\s/>]|$)`).test(proPage))
  .sort(byName);

console.log(
  `公开组件 ${exported.size} 个，文档条目 ${documented.size} 个，UI API ${uiApi.size} 个，Pro API ${proApi.size} 个`,
);

let failed = false;
function report(label, names) {
  if (!names.length) return;
  failed = true;
  console.error(`\n${label}：\n  ${names.join(", ")}`);
}

report("以下组件未登记到文档分类", missing);
report("文档中出现未导出的组件", unknown);
report("以下组件缺少生成的 API 条目（先运行 pnpm gen:api）", missingApi);
report("以下组件在文档页中没有演示或用法示例", missingDemo);
report("以下 Pro 组件在 Pro 文档页中没有演示", proMissingDemo);

if (failed) {
  process.exitCode = 1;
} else {
  console.log("文档覆盖检查通过（分类登记 / API / 演示）");
}
