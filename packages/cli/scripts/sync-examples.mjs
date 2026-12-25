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
import { dirname, join, posix, relative } from "node:path";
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

/** 依赖与构建产物目录不参与示例快照遍历，避免递归 pnpm 符号链接与清理生成物。 */
const IGNORED_DIRS = new Set(["node_modules", ".nuxt", ".output", ".vite", "dist", ".git"]);

/** 共享演示层在生成项目里的落位：去掉 demo 中间层，直接并入业务目录。 */
const VUE_DEMO_DIRS = {
  pages: "src/pages",
  shells: "src/layouts",
  components: "src/components",
  composables: "src/composables",
  stores: "src/stores",
  data: "src/data",
  config: "src/config",
};

const NUXT_DEMO_DIRS = {
  // Nuxt 是文件式路由：页面实现被 new / [id] 等多条路由复用，放 views；pages 只留薄路由包装。
  pages: "app/views",
  // 外壳与 components / stores 同级放 app/shells，保持源码里的相对引用不变；
  // 也避免放在 layouts/ 下被 Nuxt 当成布局名注册（该目录下的文件都是布局）。
  shells: "app/shells",
  components: "app/components",
  composables: "app/composables",
  stores: "app/stores",
  data: "app/data",
  config: "app/config",
};

/** 把 demo 源目录映射为生成项目里的相对路径；未登记的目录直接报错，不悄悄落盘。 */
function relocateDemo(dirs, rel) {
  const [head, ...rest] = rel.split("/");
  const dest = dirs[head];
  if (!dest) {
    throw new Error(`packages/demo/src 出现未登记的目录 ${head}/，请同步 sync-examples.mjs 的映射`);
  }
  return `${dest}/${rest.join("/")}`;
}

/** 导入别名表与落盘目录同源，避免两处映射漂移。 */
function demoImportTable(kind, dirs) {
  const [root, alias] = kind === "vue" ? ["src/", "@"] : ["app/", "~"];
  return Object.fromEntries(
    Object.entries(dirs).map(([head, dest]) => {
      if (!dest.startsWith(root)) {
        throw new Error(
          `demo 目录 ${head}/ 的落位 ${dest} 不在 ${root} 下，请同步 sync-examples.mjs`,
        );
      }
      return [head, `${alias}/${dest.slice(root.length)}`];
    }),
  );
}

const VUE_DEMO_IMPORTS = demoImportTable("vue", VUE_DEMO_DIRS);
const NUXT_DEMO_IMPORTS = demoImportTable("nuxt", NUXT_DEMO_DIRS);

/** `@tagjs/demo/<dir>/...` 改写为生成项目的业务路径，例如 `@/pages/...`、`~/views/...`。 */
function rewriteDemoImports(code, table) {
  return code.replaceAll(/@tagjs\/demo\/([A-Za-z0-9_-]+)\//g, (match, head) => {
    const dest = table[head];
    if (!dest) throw new Error(`出现未登记的 @tagjs/demo/${head}/ 引用，请同步 sync-examples.mjs`);
    return `${dest}/`;
  });
}

function writeGenerated(file, content) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content, "utf8");
}

function walk(dir, base = dir) {
  const out = [];
  for (const entry of readdirSync(dir).sort()) {
    if (IGNORED_FILES.has(entry)) continue;
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      if (IGNORED_DIRS.has(entry)) continue;
      out.push(...walk(full, base));
    } else out.push(relative(base, full).split("\\").join("/"));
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
  // demo 已拍平到 src 业务目录，由 src/** 一并覆盖。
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
  let out = rewriteDemoImports(code, VUE_DEMO_IMPORTS);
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
    // 拍平后页面、外壳与组件都在 src 下，`@source "./**/*.{vue,ts}"` 已经全部覆盖。
    const workspaceBlock = `/* 页面与外壳来自共享工作区包 @tagjs/demo，也需要纳入 Tailwind 扫描。 */
@source "../../../packages/demo/src/**/*.{vue,ts}";
`;
    if (!out.includes(workspaceBlock)) {
      throw new Error("apps/admin/src/styles.css 的 demo 扫描配置已变更，请同步 sync-examples.mjs");
    }
    out = out.replace(workspaceBlock, "");
  }
  if (out.includes("@tagjs/demo") || out.includes("packages/demo")) {
    throw new Error(`${rel} 仍残留 @tagjs/demo 或 packages/demo 引用，请同步 sync-examples.mjs`);
  }
  return out;
}

function nuxtExampleFile(rel, code) {
  const defaultName = exampleDefaultName("nuxt");
  let out = rewriteDemoImports(code, NUXT_DEMO_IMPORTS).replaceAll("`@tagjs/demo`", "`app/shells`");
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
    // 拍平后的页面、视图与外壳都在 app 下，由 app/** 一并覆盖。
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
    // 拍平后页面、视图、布局与外壳都在 app 下，一条扫描覆盖，不再指向仓库的 packages/demo。
    const from = `@source "../app.vue";
@source "../layouts/**/*.vue";
@source "../pages/**/*.vue";
@source "../components/**/*.vue";
/* 页面与外壳来自共享工作区包 @tagjs/demo，也需要纳入 Tailwind 扫描。 */
@source "../../../../packages/demo/src/**/*.{vue,ts}";`;
    const to = `@source "../**/*.{vue,ts}";`;
    if (!out.includes(from)) {
      throw new Error(
        "apps/nuxt/app/assets/main.css 的 @source 配置已变更，请同步 sync-examples.mjs",
      );
    }
    out = out.replace(from, to);
  }
  if (out.includes("@tagjs/demo") || out.includes("packages/demo") || out.includes("~/demo")) {
    throw new Error(`${rel} 仍残留 demo 路径引用，请同步 sync-examples.mjs`);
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

/** 拍平后的 demo 文件不得覆盖应用自身同名文件，否则必须显式调整目录约定。 */
function assertNoCollision(kind, files, dest, source) {
  if (Object.hasOwn(files, dest)) {
    throw new Error(
      `examples/${kind}/${dest} 同时来自 ${source} 与 packages/demo，目录拍平会互相覆盖，请调整 sync-examples.mjs`,
    );
  }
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
    const dest = relocateDemo(VUE_DEMO_DIRS, rel);
    assertNoCollision("vue", vue, dest, "apps/admin");
    vue[dest] = vueExampleFile(dest, read(join(demoDir, rel)));
  }
  Object.assign(vue, exampleScaffold("vue", vueName));

  const nuxtName = exampleDefaultName("nuxt");
  const nuxt = {};
  for (const rel of discoverFiles("nuxt", NUXT_IGNORED, NUXT_IGNORED_DIRS)) {
    nuxt[rel] = nuxtExampleFile(rel, read(join(repoRoot, "apps", "nuxt", rel)));
  }
  for (const rel of walk(demoDir)) {
    const dest = relocateDemo(NUXT_DEMO_DIRS, rel);
    assertNoCollision("nuxt", nuxt, dest, "apps/nuxt");
    nuxt[dest] = nuxtExampleFile(dest, read(join(demoDir, rel)));
  }
  Object.assign(nuxt, exampleScaffold("nuxt", nuxtName));

  return { vue, nuxt };
}

/** 目录拍平后旧快照路径可能整体消失，清掉遗留的空目录（git 不跟踪，但本地不应残留）。 */
function pruneEmptyDirs(dir) {
  if (!existsSync(dir)) return;
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      if (IGNORED_DIRS.has(entry)) continue;
      pruneEmptyDirs(full);
      if (readdirSync(full).length === 0) rmSync(full, { recursive: true, force: true });
    }
  }
}

function writeExamples(files) {
  for (const [name, entries] of Object.entries(files)) {
    const dir = join(examplesRoot, name);
    for (const [rel, content] of Object.entries(entries)) writeGenerated(join(dir, rel), content);
    // 只删除源应用里已移除的文件并清理遗留空目录，而不是先清空目录：中途失败时旧示例仍然可用。
    for (const rel of existsSync(dir) ? walk(dir) : []) {
      if (!(rel in entries)) rmSync(join(dir, rel), { force: true });
    }
    pruneEmptyDirs(dir);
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

/** 示例会直接发布给用户，残留仓库内的 workspace 写法或拍平前的 demo 路径都算改写遗漏。 */
const FORBIDDEN = [
  ["@tagjs/demo", "仍引用 workspace 包 @tagjs/demo"],
  ["../../packages", "仍引用仓库内 packages 目录"],
  ["workspace:", "仍使用 workspace: 协议"],
  ["catalog:", "仍使用 catalog: 协议"],
  ["@tagjs/admin", "仍引用示例应用名 @tagjs/admin"],
  ["@/demo/", "仍引用拍平前的 @/demo 路径"],
  ["~/demo/", "仍引用拍平前的 ~/demo 路径"],
  ["src/demo/", "仍引用拍平前的 src/demo 路径"],
  ["app/demo/", "仍引用拍平前的 app/demo 路径"],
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

const IMPORT_SPEC = /(?:from\s+|import\s*\(\s*)["'](\.\.?\/|@\/|~\/)([^"']+)["']/g;
const IMPORT_SUFFIXES = [
  "",
  ".ts",
  ".tsx",
  ".vue",
  ".js",
  ".mjs",
  ".d.ts",
  "/index.ts",
  "/index.vue",
  "/index.js",
];

/**
 * 目录拍平后最容易出的错是相对/别名导入失效（例如外壳下移一层后 `../stores` 指空）。
 *
 * <p>按快照文件表校验全部本地导入，路径写错时在生成期直接失败，而不是等到用户构建才暴露。
 */
function assertImportsResolve(name, entries, rootDir) {
  const broken = [];
  const hasFile = (candidate) =>
    IMPORT_SUFFIXES.some((suffix) => Object.hasOwn(entries, `${candidate}${suffix}`));
  for (const [rel, content] of Object.entries(entries)) {
    if (!rel.startsWith(`${rootDir}/`) || !/\.(?:ts|tsx|js|mjs|vue)$/.test(rel)) continue;
    for (const [, prefix, rest] of content.matchAll(IMPORT_SPEC)) {
      const spec = `${prefix}${rest}`;
      const candidate =
        prefix === "@/" || prefix === "~/"
          ? `${rootDir}/${rest}`
          : posix.normalize(posix.join(posix.dirname(rel), spec));
      if (!hasFile(candidate)) broken.push(`examples/${name}/${rel} → ${spec}`);
    }
  }
  if (!broken.length) return;
  console.error("示例存在无法解析的本地导入：");
  for (const item of broken) console.error(`  - ${item}`);
  process.exit(1);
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
assertImportsResolve("vue", files.vue, "src");
assertImportsResolve("nuxt", files.nuxt, "app");
if (process.argv.includes("--check")) {
  process.exitCode = checkExamples(files) ? 0 : 1;
} else {
  writeExamples(files);
  const total = Object.values(files).reduce((sum, entries) => sum + Object.keys(entries).length, 0);
  console.log(`已生成完整示例：${total} 个文件（examples/vue、examples/nuxt）`);
}
