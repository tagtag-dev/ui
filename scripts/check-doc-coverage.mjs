#!/usr/bin/env node
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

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
const sectionsDir = join(root, "apps/docs/src/components/sections");
const sectionSources = existsSync(sectionsDir)
  ? readdirSync(sectionsDir)
      .filter((name) => name.endsWith(".vue"))
      .map((name) => readFileSync(join(sectionsDir, name), "utf8"))
  : [];
const allPages = [...pageSources, ...sectionSources].join("\n");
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

// ---- 发版文档一致性：Changelog 最新条目必须与包版本一致，且存在对应发布说明 ----
const uiPkg = JSON.parse(readFileSync(join(root, "packages/ui/package.json"), "utf8"));
const expectedVersion = uiPkg.version;
const changelogPath = join(pagesDir, "ChangelogPage.vue");
const changelogSource = readFileSync(changelogPath, "utf8");
const latestVersionMatch =
  /const releases:\s*Release\[\]\s*=\s*\[[\s\S]*?version:\s*([^,\n]+),/.exec(changelogSource);
const changelogProblems = [];
if (!latestVersionMatch) {
  changelogProblems.push("无法从 ChangelogPage.vue 解析最新版本条目");
} else {
  const token = latestVersionMatch[1].trim();
  const literal = /^["']([^"']+)["']$/.exec(token);
  if (!literal) {
    changelogProblems.push(`最新条目的 version 必须写具体版本号（当前为 ${token}）`);
  } else if (literal[1] !== expectedVersion) {
    changelogProblems.push(
      `最新条目版本 ${literal[1]} 与 packages/ui 版本 ${expectedVersion} 不一致`,
    );
  }
}
const releaseNotesPath = join(root, "docs/release-notes", expectedVersion, "README.md");
if (!existsSync(releaseNotesPath)) {
  changelogProblems.push(`缺少 docs/release-notes/${expectedVersion}/README.md`);
}

// ---- Skills 引用一致性：import 的导出、Tag* 组件与页面命名必须仍然有效 ----
function walkMarkdown(dir) {
  const files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walkMarkdown(full));
    else if (entry.name.endsWith(".md")) files.push(full);
  }
  return files;
}

function resolveEntrySource(specifier) {
  const match = /^@tagjs\/(core|ui|pro)(?:\/(.+))?$/.exec(specifier);
  if (!match) return null;
  const [, pkg, subpath] = match;
  const pkgDir = join(root, "packages", pkg);
  const pkgJson = JSON.parse(readFileSync(join(pkgDir, "package.json"), "utf8"));
  const target = pkgJson.exports?.[subpath ? `./${subpath}` : "."];
  if (!target) return null;
  const rel =
    typeof target === "string" ? target : (target.development ?? target.types ?? target.import);
  if (!rel || !/\.[cm]?[jt]sx?$/.test(rel)) return null;
  return resolve(pkgDir, rel);
}

function resolveRelativeModule(fromFile, specifier) {
  if (!specifier.startsWith(".")) return null;
  const base = resolve(dirname(fromFile), specifier);
  const candidates = [
    base,
    `${base}.ts`,
    `${base}.tsx`,
    `${base}.mts`,
    join(base, "index.ts"),
    join(base, "index.tsx"),
  ];
  return (
    candidates.find((candidate) => existsSync(candidate) && statSync(candidate).isFile()) ?? null
  );
}

const exportCache = new Map();
function collectExports(filePath, seen = new Set()) {
  if (seen.has(filePath)) return new Set();
  if (exportCache.has(filePath)) return exportCache.get(filePath);
  seen.add(filePath);
  const sourceText = readFileSync(filePath, "utf8");
  const sourceFile = ts.createSourceFile(
    filePath,
    sourceText,
    ts.ScriptTarget.Latest,
    true,
    filePath.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
  const names = new Set();
  for (const statement of sourceFile.statements) {
    if (ts.isExportDeclaration(statement)) {
      if (statement.exportClause && ts.isNamedExports(statement.exportClause)) {
        for (const element of statement.exportClause.elements) names.add(element.name.text);
      } else if (statement.exportClause && ts.isNamespaceExport(statement.exportClause)) {
        names.add(statement.exportClause.name.text);
      } else if (statement.moduleSpecifier && ts.isStringLiteral(statement.moduleSpecifier)) {
        const target = resolveRelativeModule(filePath, statement.moduleSpecifier.text);
        if (target) for (const name of collectExports(target, seen)) names.add(name);
      }
      continue;
    }
    if (ts.isExportAssignment(statement)) {
      if (!statement.isExportEquals) names.add("default");
      continue;
    }
    const modifiers = statement.modifiers ?? [];
    if (!modifiers.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)) continue;
    if (modifiers.some((m) => m.kind === ts.SyntaxKind.DefaultKeyword)) names.add("default");
    if (ts.isVariableStatement(statement)) {
      for (const declaration of statement.declarationList.declarations) {
        if (ts.isIdentifier(declaration.name)) names.add(declaration.name.text);
      }
    } else if (
      (ts.isFunctionDeclaration(statement) ||
        ts.isClassDeclaration(statement) ||
        ts.isInterfaceDeclaration(statement) ||
        ts.isTypeAliasDeclaration(statement) ||
        ts.isEnumDeclaration(statement) ||
        ts.isModuleDeclaration(statement)) &&
      statement.name &&
      ts.isIdentifier(statement.name)
    ) {
      names.add(statement.name.text);
    }
  }
  exportCache.set(filePath, names);
  return names;
}

const manifestSource = readFileSync(join(root, "packages/ui/src/components-manifest.ts"), "utf8");
const componentNames = new Set(
  [...manifestSource.matchAll(/\{\s*name:\s*"([A-Za-z0-9]+)"/g)].map((match) => match[1]),
);
const skillFiles = walkMarkdown(join(root, "skills"));
const skillProblems = [];
const legacyPagePattern = /pages\/[A-Za-z0-9]+Page\.vue/g;
const tagPattern = /(?<![\w$])<Tag([A-Z][A-Za-z0-9]*)(?=[\s/>])/g;
const importPattern =
  /import\s+(?:type\s+)?([A-Za-z0-9_$*{},\s]+?)\s+from\s+["'](@tagjs\/[^"']+)["']/g;

for (const file of skillFiles) {
  const text = readFileSync(file, "utf8");
  const rel = relative(root, file);
  for (const match of text.matchAll(legacyPagePattern)) {
    skillProblems.push(`${rel}: 旧页面命名 ${match[0]}`);
  }
  for (const match of text.matchAll(tagPattern)) {
    const suffix = match[1];
    if (!componentNames.has(suffix)) {
      skillProblems.push(`${rel}: <Tag${suffix}> 不是已登记的组件`);
    }
  }
  for (const match of text.matchAll(importPattern)) {
    const clause = match[1].trim();
    const specifier = match[2];
    const entry = resolveEntrySource(specifier);
    if (!entry) {
      skillProblems.push(`${rel}: 无法解析入口 ${specifier}`);
      continue;
    }
    const exportsSet = collectExports(entry);
    const named = /\{([\s\S]*?)\}/.exec(clause);
    if (named) {
      for (const raw of named[1].split(",")) {
        const item = raw.trim().replace(/^type\s+/, "");
        if (!item) continue;
        const imported = item.split(/\s+as\s+/)[0].trim();
        if (imported && !exportsSet.has(imported)) {
          skillProblems.push(`${rel}: ${specifier} 不存在导出 ${imported}`);
        }
      }
    }
    const defaultPart = clause
      .replace(/\{[\s\S]*?\}/, "")
      .replace(/,\s*$/, "")
      .trim();
    if (defaultPart && /^[A-Za-z_$][\w$]*$/.test(defaultPart) && !exportsSet.has("default")) {
      skillProblems.push(`${rel}: ${specifier} 不存在默认导出（${defaultPart}）`);
    }
  }
}

console.log(
  `公开组件 ${exported.size} 个，文档条目 ${documented.size} 个，UI API ${uiApi.size} 个，Pro API ${proApi.size} 个，Skills ${skillFiles.length} 篇`,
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
if (changelogProblems.length) {
  failed = true;
  console.error(`\n发版文档一致性：\n  ${changelogProblems.join("\n  ")}`);
}
if (skillProblems.length) {
  failed = true;
  console.error(`\nSkills 引用一致性：\n  ${skillProblems.join("\n  ")}`);
}

if (failed) {
  process.exitCode = 1;
} else {
  console.log("文档覆盖检查通过（分类登记 / API / 演示 / 发版文档 / Skills 引用）");
}
