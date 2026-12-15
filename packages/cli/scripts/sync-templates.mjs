#!/usr/bin/env node
/**
 * 从仓库内的真实应用生成「完整实例」模板快照。
 *
 * <p>`apps/admin`、`apps/nuxt` 与两者共用的 `packages/demo` 是完整实例的唯一来源，
 * 这里把它们裁剪、改写为可独立运行的项目文件，写入 `packages/cli/templates/`。
 * 快照随包发布，因此必须提交；`--check` 用于校验快照是否落后于源应用。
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
import { FRAMEWORK_VERSION } from "../src/templates.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const cliRoot = join(here, "..");
const repoRoot = join(cliRoot, "..", "..");
const templatesRoot = join(cliRoot, "templates");

/** 生成时替换为项目名 / 存储前缀，避免快照里写死 demo 应用名。 */
const NAME_TOKEN = "__TAGTAG_APP_NAME__";
const PREFIX_TOKEN = "__TAGTAG_APP_PREFIX__";

/** 统一按 LF 读取：Windows 检出带 CRLF 时仍能匹配含换行的替换块，快照也保持 LF。 */
const read = (file) => readFileSync(file, "utf8").replace(/\r\n/g, "\n");

/** 系统缩略图缓存等文件不属于模板内容，读取源应用与比对快照时都跳过。 */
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

/** 生成 vue-full 的 tsconfig：把仓库根的 extends 内联成独立项目可用的配置。 */
function vueFullTsconfig() {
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
              ],
            },`;
  // 独立项目里组件库来自 node_modules，默认 globExclude 会把它们排除掉。
  const to = `            scan: {
              globInclude: [
                "src/**/*.{vue,ts,jsx,tsx,md}",
                "node_modules/@tagjs/ui/src/**/*.{vue,ts}",
                "node_modules/@tagjs/core/src/**/*.{vue,ts}",
              ],
              globExclude: ["dist", "coverage", "test", "tests", ".*"],
            },`;
  if (!code.includes(from))
    throw new Error("apps/admin/build/config.ts 的图标扫描配置已变更，请同步 sync-templates.mjs");
  return code.replace(from, to);
}

function patchChunkGroups(code) {
  const from = "packages[\\\\/]ui[\\\\/]";
  if (!code.includes(from))
    throw new Error("apps/admin/build/chunks.ts 的分包规则已变更，请同步 sync-templates.mjs");
  return code.replace(from, "node_modules[\\\\/]@tagjs[\\\\/]ui[\\\\/]");
}

function vueFullFile(rel, code) {
  let out = code.replaceAll("@tagjs/demo/", "@/demo/");
  if (rel === "src/config/app.ts") {
    out = out
      .replace(
        'export const APP_STORAGE_PREFIX = "tagtag-admin"',
        `export const APP_STORAGE_PREFIX = "${PREFIX_TOKEN}"`,
      )
      .replace('appName: "tagtag-admin"', `appName: "${NAME_TOKEN}"`);
    if (out.includes('"tagtag-admin"'))
      throw new Error("apps/admin/src/config/app.ts 的应用名已变更，请同步 sync-templates.mjs");
  }
  if (rel === "build/config.ts") out = patchIconScan(out);
  if (rel === "build/chunks.ts") out = patchChunkGroups(out);
  if (rel === "src/styles.css") {
    // 独立项目里 demo 已复制到 src/demo，不再直接扫描 workspace 的 packages/demo。
    const workspaceBlock = `/* 页面与外壳来自共享工作区包 @tagjs/demo，也需要纳入 Tailwind 扫描。 */
@source "../../../packages/demo/src/**/*.{vue,ts}";`;
    const localBlock = `/* 完整实例的页面、外壳与组件位于 src/demo。 */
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
      throw new Error(
        "apps/admin/src/styles.css 的 demo 扫描路径已变更，请同步 sync-templates.mjs",
      );
    }
  }
  return out;
}

function nuxtFullFile(rel, code) {
  let out = code.replaceAll("@tagjs/demo/", "~/demo/").replaceAll("`@tagjs/demo`", "`app/demo`");
  if (rel === "app/config/app.ts") {
    out = out
      .replace('export const APP_NAME = "tagtag-admin"', `export const APP_NAME = "${NAME_TOKEN}"`)
      .replace(
        'export const APP_STORAGE_PREFIX = "tagtag-admin"',
        `export const APP_STORAGE_PREFIX = "${PREFIX_TOKEN}"`,
      );
    if (out.includes('"tagtag-admin"'))
      throw new Error("apps/nuxt/app/config/app.ts 的应用名已变更，请同步 sync-templates.mjs");
  }
  if (rel === "nuxt.config.ts") {
    const block = `  // 共享演示应用以源码形式消费（workspace 包），由 Nuxt 构建器编译其 .vue。
  build: { transpile: ["@tagjs/demo"] },
`;
    if (!out.includes(block))
      throw new Error(
        "apps/nuxt/nuxt.config.ts 的 transpile 配置已变更，请同步 sync-templates.mjs",
      );
    out = out.replace(block, "");
  }
  if (rel === "app/assets/main.css") {
    const workspaceBlock = `/* 页面与外壳来自共享工作区包 @tagjs/demo，也需要纳入 Tailwind 扫描。 */
@source "../../../../packages/demo/src/**/*.{vue,ts}";`;
    const localBlock = `/* 完整实例的页面、外壳与组件位于 app/demo。 */
@source "../demo/**/*.{vue,ts}";`;
    if (out.includes(workspaceBlock)) {
      out = out.replace(workspaceBlock, localBlock);
    } else if (!out.includes(localBlock)) {
      // 兼容尚未加入 workspace 扫描的旧源文件布局。
      const anchor = '@source "../pages/**/*.vue";';
      if (!out.includes(anchor)) {
        throw new Error(
          "apps/nuxt/app/assets/main.css 的 @source 配置已变更，请同步 sync-templates.mjs",
        );
      }
      out = out.replace(anchor, `${anchor}\n${localBlock}`);
    }
    if (out.includes("@tagjs/demo") || out.includes("packages/demo")) {
      throw new Error(
        "apps/nuxt/app/assets/main.css 的 demo 扫描路径已变更，请同步 sync-templates.mjs",
      );
    }
  }
  return out;
}

const ADMIN_FILES = [
  "index.html",
  "vite.config.ts",
  ".env.example",
  "public/favicon.svg",
  "public/avatar-lin.svg",
  "build/chunks.ts",
  "build/config.ts",
  "build/env.ts",
  "build/icon-safelist.ts",
  "build/index.ts",
  "build/vite-plus.d.ts",
  "build/plugins/html.ts",
  "build/plugins/proxy.ts",
  "src/main.ts",
  "src/styles.css",
  "src/env.d.ts",
  "src/bootstrap/errors.ts",
  "src/bootstrap/index.ts",
  "src/bootstrap/session.ts",
  "src/config/app.ts",
  "src/config/env.ts",
  "src/router/index.ts",
];

const NUXT_FILES = [
  "nuxt.config.ts",
  "tsconfig.json",
  "app/app.vue",
  "app/app.config.ts",
  "app/error.vue",
  "app/assets/main.css",
  "app/config/app.ts",
  "app/config/env.ts",
  "app/layouts/admin.vue",
  "app/middleware/auth.global.ts",
  "app/plugins/tagtag.ts",
  "app/pages/index.vue",
  "app/pages/integration.vue",
  "app/pages/login.vue",
  "app/pages/admin/index.vue",
  "app/pages/admin/dashboard.vue",
  "app/pages/admin/departments.vue",
  "app/pages/admin/menus.vue",
  "app/pages/admin/profile.vue",
  "app/pages/admin/roles.vue",
  "app/pages/admin/settings.vue",
  "app/pages/admin/users.vue",
  "app/pages/admin/components/index.vue",
  "app/pages/admin/components/[category].vue",
  "public/favicon.svg",
  "public/avatar-lin.svg",
];

/** 计算全部模板文件：相对路径 → 内容。生成与校验共用同一份计算。 */
function buildTemplateFiles() {
  const demoDir = join(repoRoot, "packages", "demo", "src");

  const vue = {};
  for (const rel of ADMIN_FILES) {
    vue[rel] = vueFullFile(rel, read(join(repoRoot, "apps", "admin", rel)));
  }
  vue["tsconfig.json"] = vueFullTsconfig();
  for (const rel of walk(demoDir)) {
    vue[`src/demo/${rel}`] = vueFullFile(`src/demo/${rel}`, read(join(demoDir, rel)));
  }

  const nuxt = {};
  for (const rel of NUXT_FILES) {
    nuxt[rel] = nuxtFullFile(rel, read(join(repoRoot, "apps", "nuxt", rel)));
  }
  for (const rel of walk(demoDir)) {
    nuxt[`app/demo/${rel}`] = nuxtFullFile(`app/demo/${rel}`, read(join(demoDir, rel)));
  }

  return { "vue-full": vue, "nuxt-full": nuxt };
}

function writeTemplates(files) {
  for (const [name, entries] of Object.entries(files)) {
    const dir = join(templatesRoot, name);
    for (const [rel, content] of Object.entries(entries)) writeGenerated(join(dir, rel), content);
    // 只删除源应用里已移除的文件，而不是先清空目录：中途失败时旧快照仍然可用。
    for (const rel of existsSync(dir) ? walk(dir) : []) {
      if (!(rel in entries)) rmSync(join(dir, rel), { force: true });
    }
  }
}

/** 定位第一处差异，便于快速看出是源文件变了还是快照未更新。 */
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

/** 校验快照与源应用一致；不一致时列出差异文件并返回 false。 */
function checkTemplates(files) {
  const stale = [];
  for (const [name, entries] of Object.entries(files)) {
    const dir = join(templatesRoot, name);
    // walk 是目录优先的 DFS 顺序，和 expected 的字典序不一定一致（如 `a.ts` 与 `a/`），
    // 统一排序后再比对，避免只是顺序不同就误报快照过期。
    const onDisk = (existsSync(dir) ? walk(dir) : []).sort();
    const expected = Object.keys(entries).sort();
    if (onDisk.join("\n") !== expected.join("\n")) {
      stale.push(`${name}/（文件清单不一致）`);
      continue;
    }
    for (const rel of expected) {
      const actual = read(join(dir, rel));
      if (actual === entries[rel]) continue;
      const diff = firstDifference(entries[rel], actual);
      stale.push(diff ? `${name}/${rel}（${diff}）` : `${name}/${rel}`);
    }
  }
  if (!stale.length) return true;
  console.error("模板快照已过期，请运行 `pnpm --filter @tagjs/cli sync:templates`：");
  for (const file of stale) console.error(`  - ${file}`);
  return false;
}

/** 快照会直接发布给用户，残留仓库内的 workspace 写法说明改写有遗漏。 */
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
        if (content.includes(needle)) bad.push(`${name}/${rel}：${reason}`);
      }
    }
  }
  if (bad.length) {
    console.error("模板快照含有无法独立运行的内容：");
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
  console.error(`模板依赖范围 ${FRAMEWORK_VERSION} 与 core/ui 的版本不一致：`);
  for (const { name, version } of mismatched) console.error(`  - ${name}@${version}`);
  console.error("请同步 packages/cli/src/templates.mjs 的 FRAMEWORK_VERSION 后重试。");
  process.exit(1);
}

/** @type {Record<string, Record<string, string>>} */
const files = buildTemplateFiles();
assertFrameworkVersion();
assertPortable(files);
if (process.argv.includes("--check")) {
  process.exitCode = checkTemplates(files) ? 0 : 1;
} else {
  writeTemplates(files);
  const total = Object.values(files).reduce((sum, entries) => sum + Object.keys(entries).length, 0);
  console.log(`已生成完整实例模板：${total} 个文件（vue-full / nuxt-full）`);
}
