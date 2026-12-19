#!/usr/bin/env node
/**
 * 从仓库内的真实应用生成完整示例快照，写入根目录 `examples/vue` 与 `examples/nuxt`。
 *
 * <p>`apps/admin`、`apps/nuxt` 与两者共用的 `packages/demo` 是完整示例的唯一来源，
 * 这里把它们裁剪、改写为可独立运行的项目文件。示例随仓库提交、不进入 npm 包，
 * 由 `tagtag example vue|nuxt` 按发布标签按需拉取；`--check` 校验示例是否落后于源应用。
 */
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import {
  FRAMEWORK_VERSION,
  exampleDefaultName,
  exampleReadme,
  exampleScaffoldFiles,
} from "../src/templates.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const cliRoot = join(here, "..");
const repoRoot = join(cliRoot, "..", "..");
const examplesRoot = join(repoRoot, "examples");

/** 统一按 LF 读取：Windows 检出带 CRLF 时仍能匹配含换行的替换块，快照也保持 LF。 */
const read = (file) => readFileSync(file, "utf8").replace(/\r\n/g, "\n");

/** 系统缩略图缓存等文件不属于示例内容，读取源应用与比对快照时都跳过。 */
const IGNORED_FILES = new Set([".DS_Store", "Thumbs.db", "desktop.ini"]);

function writeGenerated(file, content) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content, "utf8");
}

function walk(dir, base = dir) {
  const out = [];
  for (const entry of readdirSync(dir).sort()) {
    if (IGNORED_FILES.has(entry)) continue;
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...walk(full, base));
    else out.push(relative(base, full).split("\\").join("/"));
  }
  return out;
}

/** 生成示例的 tsconfig：把仓库根的 extends 内联成独立项目可用的配置。 */
function vueExampleTsconfig() {
  return `{
  "compilerOptions": {
    "target": "ES2023",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "customConditions": ["development"],
    "lib": ["ES2023", "DOM", "DOM.Iterable"],
    "allowArbitraryExtensions": true,
    "allowImportingTsExtensions": true,
    "verbatimModuleSyntax": true,
    "moduleDetection": "force",
    "esModuleInterop": true,
    "skipLibCheck": true,
    "noEmit": true,
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "jsx": "preserve",
    "types": ["vite/client"],
    "resolveJsonModule": true,
    "paths": {
      "@/*": ["./src/*"],
      "#build/ui": ["./node_modules/.nuxt-ui/ui"],
      "#build/ui/*": ["./node_modules/.nuxt-ui/ui/*"]
    }
  },
  "include": ["src/**/*.ts", "src/**/*.vue", "src/**/*.d.ts", "build/**/*.ts", "vite.config.ts"]
}
`;
}

function patchIconScan(code) {
  const from = `            scan: {
              globInclude: [
                "src/**/*.{vue,ts,jsx,tsx,md}",
                "../../packages/ui/src/**/*.{vue,ts}",
                "../../packages/core/src/**/*.{vue,ts}",
                "../../packages/demo/src/**/*.{vue,ts}",
              ],
            },`;
  // 独立项目里组件库来自 node_modules，默认 globExclude 会把它们排除掉；
  // demo 已复制到 src/demo，由 src/** 一并覆盖。
  const to = `            scan: {
              globInclude: [
                "src/**/*.{vue,ts,jsx,tsx,md}",
                "node_modules/@tagjs/ui/src/**/*.{vue,ts}",
                "node_modules/@tagjs/core/src/**/*.{vue,ts}",
              ],
              globExclude: ["dist", "coverage", "test", "tests", ".*"],
            },`;
  if (!code.includes(from))
    throw new Error("apps/admin/build/config.ts 的图标扫描配置已变更，请同步 sync-examples.mjs");
  return code.replace(from, to);
}

function patchChunkGroups(code) {
  const from = "packages[\\\\/]ui[\\\\/]";
  if (!code.includes(from))
    throw new Error("apps/admin/build/chunks.ts 的分包规则已变更，请同步 sync-examples.mjs");
  return code.replace(from, "node_modules[\\\\/]@tagjs[\\\\/]ui[\\\\/]");
}

function vueExampleFile(rel, code) {
  const defaultName = exampleDefaultName("vue");
  let out = code.replaceAll("@tagjs/demo/", "@/demo/");
  if (rel === "src/config/app.ts") {
    out = out
      .replace(
        /export const APP_STORAGE_PREFIX = "[^"]*";/,
        `export const APP_STORAGE_PREFIX = "${defaultName}";`,
      )
      .replace(/appName: "[^"]*"/, `appName: "${defaultName}"`);
    if (out.includes('"tagtag-admin"'))
      throw new Error("apps/admin/src/config/app.ts 的应用名已变更，请同步 sync-examples.mjs");
  }
  if (rel === "index.html") {
    out = out.replace(/<title>[\s\S]*?<\/title>/, "<title>Tagtag Example Vue</title>");
  }
  if (rel === "build/config.ts") out = patchIconScan(out);
  if (rel === "build/chunks.ts") out = patchChunkGroups(out);
  if (rel === "src/styles.css") {
    // 独立项目里 demo 已复制到 src/demo，不再直接扫描 workspace 的 packages/demo。
    const workspaceBlock = `/* 页面与外壳来自共享工作区包 @tagjs/demo，也需要纳入 Tailwind 扫描。 */
@source "../../../packages/demo/src/**/*.{vue,ts}";`;
    const localBlock = `/* 完整示例的页面、外壳与组件位于 src/demo。 */
@source "./demo/**/*.{vue,ts}";`;
    if (out.includes(workspaceBlock)) {
      out = out.replace(workspaceBlock, localBlock);
    } else if (!out.includes(localBlock)) {
      out = out.replace(
        '@source "../../../packages/demo/src/**/*.{vue,ts}";',
        '@source "./demo/**/*.{vue,ts}";',
      );
    }
    if (out.includes("@tagjs/demo") || out.includes("packages/demo")) {
      throw new Error("apps/admin/src/styles.css 的 demo 扫描路径已变更，请同步 sync-examples.mjs");
    }
  }
  return out;
}

function nuxtExampleFile(rel, code) {
  const defaultName = exampleDefaultName("nuxt");
  let out = code.replaceAll("@tagjs/demo/", "~/demo/").replaceAll("`@tagjs/demo`", "`app/demo`");
  if (rel === "app/config/app.ts") {
    out = out
      .replace(/export const APP_NAME = "[^"]*";/, `export const APP_NAME = "${defaultName}";`)
      .replace(
        /export const APP_STORAGE_PREFIX = "[^"]*";/,
        `export const APP_STORAGE_PREFIX = "${defaultName}";`,
      );
    if (out.includes('"tagtag-admin"'))
      throw new Error("apps/nuxt/app/config/app.ts 的应用名已变更，请同步 sync-examples.mjs");
  }
  if (rel === "nuxt.config.ts") {
    const block = `  // 共享演示应用以源码形式消费（workspace 包），由 Nuxt 构建器编译其 .vue。
  build: { transpile: ["@tagjs/demo"] },
`;
    if (!out.includes(block))
      throw new Error("apps/nuxt/nuxt.config.ts 的 transpile 配置已变更，请同步 sync-examples.mjs");
    out = out.replace(block, "");

    const scanFrom = `        globInclude: [
          "app/**/*.{vue,ts,jsx,tsx,md}",
          "../../packages/ui/src/**/*.{vue,ts}",
          "../../packages/core/src/**/*.{vue,ts}",
          "../../packages/demo/src/**/*.{vue,ts}",
        ],`;
    // 独立项目里组件库来自 node_modules，默认 globExclude 会排除它们；
    // demo 已复制到 app/demo，由 app/** 一并覆盖。
    const scanTo = `        globInclude: [
          "app/**/*.{vue,ts,jsx,tsx,md}",
          "node_modules/@tagjs/ui/src/**/*.{vue,ts}",
          "node_modules/@tagjs/core/src/**/*.{vue,ts}",
        ],
        globExclude: ["dist", "coverage", "test", "tests", ".*"],`;
    if (!out.includes(scanFrom))
      throw new Error("apps/nuxt/nuxt.config.ts 的图标扫描配置已变更，请同步 sync-examples.mjs");
    out = out.replace(scanFrom, scanTo);
  }
  if (rel === "app/assets/main.css") {
    const workspaceBlock = `/* 页面与外壳来自共享工作区包 @tagjs/demo，也需要纳入 Tailwind 扫描。 */
@source "../../../../packages/demo/src/**/*.{vue,ts}";`;
    const localBlock = `/* 完整示例的页面、外壳与组件位于 app/demo。 */
@source "../demo/**/*.{vue,ts}";`;
    if (out.includes(workspaceBlock)) {
      out = out.replace(workspaceBlock, localBlock);
    } else if (!out.includes(localBlock)) {
      // 兼容尚未加入 workspace 扫描的旧源文件布局。
      const anchor = '@source "../pages/**/*.vue";';
      if (!out.includes(anchor)) {
        throw new Error(
          "apps/nuxt/app/assets/main.css 的 @source 配置已变更，请同步 sync-examples.mjs",
        );
      }
      out = out.replace(anchor, `${anchor}\n${localBlock}`);
    }
    if (out.includes("@tagjs/demo") || out.includes("packages/demo")) {
      throw new Error(
        "apps/nuxt/app/assets/main.css 的 demo 扫描路径已变更，请同步 sync-examples.mjs",
      );
    }
  }
  return out;
}

/**
 * 由 CLI 生成、属于仓库/部署配置或系统缓存的文件不进入示例；其余文件全部自动收录。
 *
 * <p>这样在 apps/admin、apps/nuxt 里新增页面/组件时无需再维护文件清单，
 * 只有需要排除的文件才登记在这里。
 */
const ADMIN_IGNORED = new Set([
  "package.json", // 由 examplePackageJson() 生成
  "tsconfig.json", // 由 vueExampleTsconfig() 内联生成
  "wrangler.jsonc", // 仓库部署配置
  "auto-imports.d.ts", // 构建产物
  "components.d.ts", // 构建产物
  "public/favicon.miora", // 系统缩略图缓存
  ".env", // 本地密钥
  ".env.local",
]);

const NUXT_IGNORED = new Set([
  "package.json", // 由 examplePackageJson() 生成
  "README.md", // 由 exampleReadme() 生成
  "wrangler.jsonc", // 仓库部署配置
  "public/.gitkeep", // 仅用于占位
  ".env",
  ".env.local",
]);

const BUILD_DIRS = ["node_modules", "dist", ".output", ".vite", ".nuxt", ".wrangler", "coverage"];
const ADMIN_IGNORED_DIRS = new Set([...BUILD_DIRS, "scripts"]);
const NUXT_IGNORED_DIRS = new Set([...BUILD_DIRS, "scripts"]);

/** 按目录自动发现要快照的文件：新增文件默认收录，避免清单漂移。 */
function discoverFiles(app, ignoredFiles, ignoredDirs) {
  const root = join(repoRoot, "apps", app);
  return walk(root).filter(
    (rel) => !ignoredFiles.has(rel) && !rel.split("/").some((segment) => ignoredDirs.has(segment)),
  );
}

/** 仓库示例的 package.json 不带 packageManager，避免随本机 pnpm 版本漂移。 */
function exampleScaffold(kind, name) {
  const scaffold = exampleScaffoldFiles(kind, name, "pnpm");
  const pkg = JSON.parse(scaffold["package.json"]);
  delete pkg.packageManager;
  scaffold["package.json"] = JSON.stringify(pkg, null, 2) + "\n";
  scaffold["README.md"] = exampleReadme(kind, name, "pnpm");
  return scaffold;
}

/** 计算全部示例文件：相对路径 → 内容。生成与校验共用同一份计算。 */
function buildExampleFiles() {
  const demoDir = join(repoRoot, "packages", "demo", "src");

  const vueName = exampleDefaultName("vue");
  const vue = {};
  for (const rel of discoverFiles("admin", ADMIN_IGNORED, ADMIN_IGNORED_DIRS)) {
    vue[rel] = vueExampleFile(rel, read(join(repoRoot, "apps", "admin", rel)));
  }
  vue["tsconfig.json"] = vueExampleTsconfig();
  for (const rel of walk(demoDir)) {
    vue[`src/demo/${rel}`] = vueExampleFile(`src/demo/${rel}`, read(join(demoDir, rel)));
  }
  Object.assign(vue, exampleScaffold("vue", vueName));

  const nuxtName = exampleDefaultName("nuxt");
  const nuxt = {};
  for (const rel of discoverFiles("nuxt", NUXT_IGNORED, NUXT_IGNORED_DIRS)) {
    nuxt[rel] = nuxtExampleFile(rel, read(join(repoRoot, "apps", "nuxt", rel)));
  }
  for (const rel of walk(demoDir)) {
    nuxt[`app/demo/${rel}`] = nuxtExampleFile(`app/demo/${rel}`, read(join(demoDir, rel)));
  }
  Object.assign(nuxt, exampleScaffold("nuxt", nuxtName));

  return { vue, nuxt };
}

function writeExamples(files) {
  for (const [name, entries] of Object.entries(files)) {
    const dir = join(examplesRoot, name);
    for (const [rel, content] of Object.entries(entries)) writeGenerated(join(dir, rel), content);
    // 只删除源应用里已移除的文件，而不是先清空目录：中途失败时旧示例仍然可用。
    for (const rel of existsSync(dir) ? walk(dir) : []) {
      if (!(rel in entries)) rmSync(join(dir, rel), { force: true });
    }
  }
}

/** 定位第一处差异，便于快速看出是源文件变了还是示例未更新。 */
function firstDifference(expected, actual) {
  const a = expected.split("\n");
  const b = actual.split("\n");
  const max = Math.max(a.length, b.length);
  for (let index = 0; index < max; index += 1) {
    if (a[index] === b[index]) continue;
    const clip = (line) => (line === undefined ? "<缺失>" : line.slice(0, 120));
    return `第 ${index + 1} 行：期望 ${clip(a[index])} / 实际 ${clip(b[index])}`;
  }
  return undefined;
}

/** 校验示例与源应用一致；不一致时列出差异文件并返回 false。 */
function checkExamples(files) {
  const stale = [];
  for (const [name, entries] of Object.entries(files)) {
    const dir = join(examplesRoot, name);
    // walk 是目录优先的 DFS 顺序，和 expected 的字典序不一定一致（如 `a.ts` 与 `a/`），
    // 统一排序后再比对，避免只是顺序不同就误报示例过期。
    const onDisk = (existsSync(dir) ? walk(dir) : []).sort();
    const expected = Object.keys(entries).sort();
    if (onDisk.join("\n") !== expected.join("\n")) {
      stale.push(`examples/${name}/（文件清单不一致）`);
      continue;
    }
    for (const rel of expected) {
      const actual = read(join(dir, rel));
      if (actual === entries[rel]) continue;
      const diff = firstDifference(entries[rel], actual);
      stale.push(diff ? `examples/${name}/${rel}（${diff}）` : `examples/${name}/${rel}`);
    }
  }
  if (!stale.length) return true;
  console.error("示例已过期，请运行 `pnpm --filter @tagjs/cli sync:examples`：");
  for (const file of stale) console.error(`  - ${file}`);
  return false;
}

/** 示例会直接发布给用户，残留仓库内的 workspace 写法说明改写有遗漏。 */
const FORBIDDEN = [
  ["@tagjs/demo", "仍引用 workspace 包 @tagjs/demo"],
  ["../../packages", "仍引用仓库内 packages 目录"],
  ["workspace:", "仍使用 workspace: 协议"],
  ["catalog:", "仍使用 catalog: 协议"],
  ["@tagjs/admin", "仍引用示例应用名 @tagjs/admin"],
];

function assertPortable(files) {
  const bad = [];
  for (const [name, entries] of Object.entries(files)) {
    for (const [rel, content] of Object.entries(entries)) {
      for (const [needle, reason] of FORBIDDEN) {
        if (content.includes(needle)) bad.push(`examples/${name}/${rel}：${reason}`);
      }
    }
  }
  if (bad.length) {
    console.error("示例含有无法独立运行的内容：");
    for (const item of bad) console.error(`  - ${item}`);
    process.exit(1);
  }
}

/** 生成的依赖版本必须与 core/ui 的实际版本一致，避免只发 CLI 时指向不存在的版本。 */
function assertFrameworkVersion() {
  const mismatched = ["core", "ui"]
    .map((name) => ({
      name: `@tagjs/${name}`,
      version: JSON.parse(read(join(repoRoot, "packages", name, "package.json"))).version,
    }))
    .filter(({ version }) => FRAMEWORK_VERSION !== `^${version}`);
  if (!mismatched.length) return;
  console.error(`示例依赖范围 ${FRAMEWORK_VERSION} 与 core/ui 的版本不一致：`);
  for (const { name, version } of mismatched) console.error(`  - ${name}@${version}`);
  console.error("请运行 node scripts/sync-framework-version.mjs 后重试。");
  process.exit(1);
}

/** @type {Record<string, Record<string, string>>} */
const files = buildExampleFiles();
assertFrameworkVersion();
assertPortable(files);
if (process.argv.includes("--check")) {
  process.exitCode = checkExamples(files) ? 0 : 1;
} else {
  writeExamples(files);
  const total = Object.values(files).reduce((sum, entries) => sum + Object.keys(entries).length, 0);
  console.log(`已生成完整示例：${total} 个文件（examples/vue、examples/nuxt）`);
}
