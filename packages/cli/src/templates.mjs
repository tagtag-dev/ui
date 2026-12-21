/** 轻量模板清单：`blank`（空白脚手架）、`vue` / `nuxt`（后台骨架）；完整实例由 `tagtag example` 拉取仓库 `examples/`。 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { INSTALL_COMMANDS, RUN_COMMANDS, commandVersion, pascalCase } from "./utils.mjs";

/**
 * 生成项目里 `@tagjs/core` / `@tagjs/ui` 的版本范围。
 *
 * <p>必须跟 core/ui 的发布版本同步，而不是跟随 `@tagjs/cli` 自身版本：
 * 只发 CLI 时若用 CLI 版本，脚手架会指向不存在的依赖版本（ETARGET）。
 */
export const FRAMEWORK_VERSION = "^0.0.7";

/**
 * 生成项目依赖的版本表。除下方 EXCEPTIONS 标注的项外，必须与根 pnpm-workspace.yaml
 * 的 catalog 保持一致；`scripts/check-template-versions.mjs` 在 CI 里校验这一约束。
 *
 * <p>保持同步是为了让用户 `init` / `example` 生成的项目与仓库自身用同一组版本，
 * 避免安全修复升级了 catalog 却漏掉模板。
 */
export const VERSIONS = {
  nuxtUi: "^4.13.2",
  tailwindcss: "^4.3.5",
  iconifyLucide: "^1.2.166",
  pluginVue: "^6.1.1",
  // 例外：模板面向外部项目，刻意保留 TS 5.x（catalog 已升到 6.x）。
  typescript: "^5.9.3",
  // 精确锁定：vite-plus 内部依赖的 vite 也是精确版本（npm:@voidzero-dev/vite-plus-core@8.4.2000），
  // 用 ^ 会在它发新版时引入第二份内核，和下方 vite 别名不再一致。
  vitePlus: "1.10.0",
  vite: "npm:@voidzero-dev/vite-plus-core@8.4.2000",
  vue: "^3.5.47",
  vueRouter: "^5.7.1",
  pinia: "^4.1.0",
  ofetch: "^1.5.1",
  echarts: "^6.1.0",
  uqr: "^0.1.3",
  // 例外：catalog 未收录 @types/node，由模板直接声明。
  typeNode: "^26.6.12",
  nuxt: "^4.7.1",
  piniaNuxt: "^1.0.3",
  vueTsc: "^3.4.2",
};

/** 轻量模板目录（vue-lite / nuxt-lite）；完整示例由 `examples/` 仓库目录与 `tagtag example` 提供。 */
const TEMPLATE_ROOT = fileURLToPath(new URL("../templates/", import.meta.url));
const NAME_TOKEN = "__TAGTAG_APP_NAME__";
const PREFIX_TOKEN = "__TAGTAG_APP_PREFIX__";

/** 存储前缀要能安全进入 localStorage key：作用域包名去掉 @ 并把分隔符折叠成 -。 */
export function storagePrefix(name) {
  return (
    name
      .toLowerCase()
      .replace(/^@/, "")
      .replace(/[^a-z0-9._-]+/g, "-")
      .replace(/^[-._]+|[-._]+$/g, "") || "tagtag-app"
  );
}

/** 页面标题只取包名末段：`@acme/portal` → `Portal`，而不是整段 scoped 名。 */
export function displayName(name) {
  return pascalCase(name.split("/").pop() ?? name) || storagePrefix(name);
}

/**
 * `packageManager` 字段固定生成时使用的版本，便于 corepack 复现安装环境。
 *
 * <p>版本号必须像 `1.2.3`，取不到或不合法时省略该字段，而不是写一段猜的字符串。
 */
function packageManagerField(pm) {
  if (!pm) return {};
  const matched = /^v?(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)/.exec(commandVersion(pm)?.trim() ?? "");
  return matched ? { packageManager: `${pm}@${matched[1]}` } : {};
}

/** 读取模板目录并替换应用名占位符；快照里不含 package.json / README / .gitignore。 */
function readTemplateDir(dirName, name) {
  const base = join(TEMPLATE_ROOT, dirName);
  const files = {};
  const walk = (dir) => {
    for (const entry of readdirSync(dir).sort()) {
      // 打包/本地浏览产生的系统文件不该混进生成项目。
      if (entry === ".DS_Store" || entry === "Thumbs.db" || entry === "desktop.ini") continue;
      const full = join(dir, entry);
      if (statSync(full).isDirectory()) walk(full);
      else {
        const rel = relative(base, full).split("\\").join("/");
        files[rel] = readFileSync(full, "utf8")
          .replaceAll(NAME_TOKEN, name)
          .replaceAll(PREFIX_TOKEN, storagePrefix(name));
      }
    }
  };
  walk(base);
  return files;
}

function packageJson(name, pm = "pnpm") {
  return (
    JSON.stringify(
      {
        name,
        version: "0.1.0",
        private: true,
        type: "module",
        scripts: {
          dev: "vp dev",
          build: "vp build",
          preview: "vp preview",
          check: "vp check",
        },
        dependencies: {
          "@tagjs/core": FRAMEWORK_VERSION,
          "@tagjs/ui": FRAMEWORK_VERSION,
          ofetch: VERSIONS.ofetch,
          pinia: VERSIONS.pinia,
          vue: VERSIONS.vue,
          "vue-router": VERSIONS.vueRouter,
        },
        devDependencies: {
          "@iconify-json/lucide": VERSIONS.iconifyLucide,
          "@nuxt/ui": VERSIONS.nuxtUi,
          "@vitejs/plugin-vue": VERSIONS.pluginVue,
          tailwindcss: VERSIONS.tailwindcss,
          typescript: VERSIONS.typescript,
          vite: VERSIONS.vite,
          "vite-plus": VERSIONS.vitePlus,
        },
        engines: { node: ">=22.22.3" },
        // 放在最后：oxfmt 会按固定顺序整理 package.json 的键。
        ...packageManagerField(pm),
      },
      null,
      2,
    ) + "\n"
  );
}

function nuxtPackageJson(name, pm = "pnpm") {
  return (
    JSON.stringify(
      {
        name,
        version: "0.1.0",
        private: true,
        type: "module",
        scripts: {
          dev: "nuxt dev",
          build: "nuxt generate",
          preview: "nuxt preview",
          postinstall: "nuxt prepare",
          check: "nuxt typecheck",
        },
        dependencies: {
          "@nuxt/ui": VERSIONS.nuxtUi,
          "@pinia/nuxt": VERSIONS.piniaNuxt,
          "@tagjs/core": FRAMEWORK_VERSION,
          "@tagjs/ui": FRAMEWORK_VERSION,
          nuxt: VERSIONS.nuxt,
          ofetch: VERSIONS.ofetch,
          pinia: VERSIONS.pinia,
          vue: VERSIONS.vue,
          "vue-router": VERSIONS.vueRouter,
        },
        devDependencies: {
          "@iconify-json/lucide": VERSIONS.iconifyLucide,
          "@types/node": VERSIONS.typeNode,
          tailwindcss: VERSIONS.tailwindcss,
          typescript: VERSIONS.typescript,
          "vue-tsc": VERSIONS.vueTsc,
        },
        engines: { node: ">=22.22.3" },
        // 放在最后：oxfmt 会按固定顺序整理 package.json 的键。
        ...packageManagerField(pm),
      },
      null,
      2,
    ) + "\n"
  );
}

function nuxtConfig(name) {
  return `export default defineNuxtConfig({
  compatibilityDate: "2025-12-01",
  devtools: { enabled: false },
  // 纯静态 SPA：登录态与主题都依赖 localStorage，关闭 SSR 后产物可直接托管。
  ssr: false,
  modules: ["@pinia/nuxt", "@tagjs/ui/nuxt"],
  // @tagjs/ui/nuxt 会安装 @nuxt/ui（colorMode 关闭）、注册 Tag* 自动导入、
  // 创建应用上下文并注入首屏主题脚本，无需再手写 plugin。
  tagtag: {
    appName: "${name}",
    storagePrefix: "${storagePrefix(name)}",
    config: {
      adminTitle: "TAGTAG ADMIN",
      adminSubtitle: "企业级管理后台",
      // 关闭 demo：登录走 app/auth/mock.ts 的本地适配器（见 app/app.vue）。
      demo: false,
    },
  },
  css: ["~/assets/main.css"],
  // 图标离线：ssr: false 时 @nuxt/icon 默认走 Iconify 在线 API，这里改为只从本地
  // @iconify-json/lucide 的 clientBundle 出图，构建期扫描源码并打包，不再请求外网。
  icon: {
    provider: "none",
    fallbackToApi: false,
    clientBundle: {
      scan: {
        globInclude: [
          "app/**/*.{vue,ts,jsx,tsx,md}",
          "node_modules/@tagjs/ui/src/**/*.{vue,ts}",
          "node_modules/@tagjs/core/src/**/*.{vue,ts}",
        ],
        globExclude: ["dist", "coverage", "test", "tests", ".*"],
      },
    },
  },
  // 纯静态产物：可直接托管到任意静态站点 / CDN / 对象存储。
  nitro: {
    preset: "static",
    hooks: {
      // 受限文件系统里 Nitro 复制 public 资源不会自动建父目录，先补一层 mkdir（幂等）。
      "build:before": async (nitro: {
        options: { output: { publicDir: string }; publicAssets: Array<{ baseURL?: string }> };
      }) => {
        const { mkdir } = await import("node:fs/promises");
        const { join } = await import("node:path");
        await Promise.all(
          nitro.options.publicAssets.map((asset) =>
            mkdir(join(nitro.options.output.publicDir, asset.baseURL ?? "/"), { recursive: true }),
          ),
        );
      },
    },
  },
  typescript: { strict: true, typeCheck: false },
});
`;
}

function nuxtReadme(name, pm) {
  return projectReadme(
    name,
    pm,
    [
      [scriptCommand(pm, "dev"), "启动 Nuxt 开发服务器"],
      [scriptCommand(pm, "build"), "静态构建（输出 .output/public）"],
      [scriptCommand(pm, "preview"), "预览构建产物"],
      [scriptCommand(pm, "check"), "Nuxt 类型检查"],
    ],
    [
      "## 演示账号",
      "- 管理员：`admin` / `admin123`（全部权限）\n- 普通成员：`user` / `user123`（验证非管理员登录；轻量模板未做按钮级权限拦截）",
      "## 目录",
      [
        "- `app/pages/`：页面即路由（登录、概览、用户、部门、菜单、设置）",
        "- `app/layouts/admin.vue`：后台外壳（侧栏 + 顶栏 + 用户菜单）",
        "- `app/middleware/auth.global.ts`：登录守卫，未登录跳 `/login`",
        "- `app/auth/mock.ts`：本地鉴权适配器，接入后端时删除",
        "- `app/data/admin.ts`：用户 / 部门 / 菜单演示数据",
        "- `nuxt.config.ts` 的 `tagtag` 字段：应用名、存储前缀与业务配置",
      ].join("\n"),
      "## 接入后端",
      "删除 `app/auth/mock.ts`，去掉 `app/app.vue` 里的适配器赋值，默认就走 HTTP 登录（`POST /auth/login`、`GET /auth/me`、`POST /auth/logout`）。",
    ],
  );
}

/** 完整实例：仓库 `examples/vue|nuxt` 由 `scripts/sync-examples.mjs` 从 apps 生成，通过 `tagtag example` 拉取。 */
export const EXAMPLES = Object.assign(Object.create(null), {
  vue: {
    description:
      "完整 Vue 3 实例（同 apps/admin：登录 + 门户 + 看板/用户/角色/部门/菜单/组件/设置）",
    defaultName: "tagtag-example-vue",
  },
  nuxt: {
    description: "完整 Nuxt 4 实例（同 apps/nuxt：登录 + 后台全量页面，纯静态 SPA）",
    defaultName: "tagtag-example-nuxt",
  },
});

export const EXAMPLE_NAMES = Object.keys(EXAMPLES);

export function exampleDefaultName(kind) {
  return EXAMPLES[kind]?.defaultName;
}

/** 示例项目的 package.json；pm 为空时省略 packageManager（供仓库内快照保持确定性）。 */
export function examplePackageJson(kind, name, pm = "pnpm") {
  const scripts =
    kind === "nuxt"
      ? {
          dev: "nuxt dev",
          build: "nuxt generate",
          preview: "nuxt preview",
          postinstall: "nuxt prepare",
          check: "nuxt typecheck",
        }
      : {
          dev: "vp dev",
          build: "vp build",
          preview: "vp preview",
          check: "vp check",
        };
  const dependencies =
    kind === "nuxt"
      ? {
          "@nuxt/ui": VERSIONS.nuxtUi,
          "@pinia/nuxt": VERSIONS.piniaNuxt,
          "@tagjs/core": FRAMEWORK_VERSION,
          "@tagjs/ui": FRAMEWORK_VERSION,
          echarts: VERSIONS.echarts,
          nuxt: VERSIONS.nuxt,
          ofetch: VERSIONS.ofetch,
          pinia: VERSIONS.pinia,
          uqr: VERSIONS.uqr,
          vue: VERSIONS.vue,
          "vue-router": VERSIONS.vueRouter,
        }
      : {
          "@tagjs/core": FRAMEWORK_VERSION,
          "@tagjs/ui": FRAMEWORK_VERSION,
          echarts: VERSIONS.echarts,
          ofetch: VERSIONS.ofetch,
          pinia: VERSIONS.pinia,
          vue: VERSIONS.vue,
          "vue-router": VERSIONS.vueRouter,
        };
  const devDependencies =
    kind === "nuxt"
      ? {
          "@iconify-json/lucide": VERSIONS.iconifyLucide,
          "@types/node": VERSIONS.typeNode,
          tailwindcss: VERSIONS.tailwindcss,
          typescript: VERSIONS.typescript,
          "vue-tsc": VERSIONS.vueTsc,
        }
      : {
          "@iconify-json/lucide": VERSIONS.iconifyLucide,
          "@nuxt/ui": VERSIONS.nuxtUi,
          "@vitejs/plugin-vue": VERSIONS.pluginVue,
          tailwindcss: VERSIONS.tailwindcss,
          typescript: VERSIONS.typescript,
          vite: VERSIONS.vite,
          "vite-plus": VERSIONS.vitePlus,
        };
  return (
    JSON.stringify(
      {
        name,
        version: "0.1.0",
        private: true,
        type: "module",
        scripts,
        dependencies,
        devDependencies,
        engines: { node: ">=22.22.3" },
        // 放在最后：oxfmt 会按固定顺序整理 package.json 的键。
        ...packageManagerField(pm),
      },
      null,
      2,
    ) + "\n"
  );
}

function vueExampleReadme(name, pm) {
  return projectReadme(
    name,
    pm,
    [
      [scriptCommand(pm, "dev"), "启动开发服务器"],
      [scriptCommand(pm, "build"), "生产构建"],
      [scriptCommand(pm, "preview"), "预览构建产物"],
      [scriptCommand(pm, "check"), "类型与规范检查"],
    ],
    [
      "## 目录",
      [
        "- `src/main.ts`：入口，`bootstrap()` 按顺序完成装配",
        "- `src/bootstrap/`：错误处理、演示菜单、401 跳转与挂载",
        "- `src/router/index.ts`：登录 / 门户 / 后台三层路由，`meta.keepAlive` 控制标签缓存",
        "- `src/config/`：`VITE_*` 环境变量转为应用配置（标题、配色、演示开关）与品牌覆盖",
        "- `src/pages/{auth,portal,admin}/`、`src/layouts/`：按域分组的登录、门户与后台页面，以及后台 / 门户外壳",
        "- `src/stores/`、`src/data/`、`src/components/`、`src/composables/`：状态、演示数据与共用组件",
        "- `build/`：Vite 构建配置（图标白名单、分包、接口代理、HTML 标题）",
      ].join("\n"),
      "## 环境变量",
      "复制 `.env.example` 为 `.env` 调整标题、配色、接口地址；保持 `VITE_DEMO=true` 时不请求后端。",
    ],
  );
}

function nuxtExampleReadme(name, pm) {
  return projectReadme(
    name,
    pm,
    [
      [scriptCommand(pm, "dev"), "启动 Nuxt 开发服务器"],
      [scriptCommand(pm, "build"), "静态构建（输出 .output/public）"],
      [scriptCommand(pm, "preview"), "预览构建产物"],
      [scriptCommand(pm, "check"), "Nuxt 类型检查"],
    ],
    [
      "## 目录",
      [
        "- `nuxt.config.ts`：`@tagjs/ui/nuxt` 模块、`tagtag` 配置与 Nitro static 产物",
        "- `app/pages/`：文件式路由，`admin/*` 对应后台页面（薄包装）",
        "- `app/views/{auth,portal,admin}/`：按域分组的页面实现，`new` / `[id]` 等多条路由复用同一视图",
        "- `app/layouts/`：后台与门户布局，外壳位于 `app/shells/`",
        "- `app/middleware/auth.global.ts`：登录守卫",
        "- `app/config/`：应用名、存储前缀、业务配置与品牌覆盖",
        "- `app/stores/`、`app/data/`、`app/components/`、`app/composables/`：状态、演示数据与共用组件",
      ].join("\n"),
      "## 说明",
      "`ssr: false` + Nitro static：产物是纯静态文件，可直接托管到 CDN 或对象存储。",
    ],
  );
}

export function exampleReadme(kind, name, pm = "pnpm") {
  return kind === "nuxt" ? nuxtExampleReadme(name, pm) : vueExampleReadme(name, pm);
}

/** 仓库示例与 CLI 下载共用的一套脚手架文件（package.json / README / 忽略配置）。 */
export function exampleScaffoldFiles(kind, name, pm = "pnpm") {
  return {
    "package.json": examplePackageJson(kind, name, pm),
    ".gitignore": gitignore(kind === "nuxt" ? [".nuxt"] : []),
    ".prettierignore": prettierIgnore(),
    "README.md": exampleReadme(kind, name, pm),
  };
}

function viteConfig(name) {
  return `import { defineConfig } from "vite-plus";
import vue from "@vitejs/plugin-vue";
import ui from "@tagjs/ui/vite";

export default defineConfig({
  // themeBoot 在 HTML 里注入首屏主题脚本，避免 JS 加载前出现明暗闪烁。
  plugins: [
    vue(),
    ui({
      themeBoot: { storagePrefix: "${storagePrefix(name)}" },
      // 扫描应用与 @tagjs/ui 源码里的 i-lucide-* 图标，构建时打包进产物（离线可用）。
      icon: {
        clientBundle: {
          scan: {
            globInclude: [
              "src/**/*.{vue,ts,jsx,tsx,md}",
              "node_modules/@tagjs/ui/src/**/*.{vue,ts}",
              "node_modules/@tagjs/core/src/**/*.{vue,ts}",
            ],
            globExclude: ["dist", "coverage", "test", "tests", ".*"],
          },
        },
      },
    }),
  ],
  // @tagjs/ui 与宿主可能各带一份 vue/vue-router，去重避免两套路由注入。
  resolve: { dedupe: ["vue", "vue-router"] },
  server: { port: 5173 },
});
`;
}

function tsconfig() {
  return `{
  "compilerOptions": {
    "target": "ES2023",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "lib": ["ES2023", "DOM", "DOM.Iterable"],
    "strict": true,
    "noEmit": true,
    "skipLibCheck": true,
    "types": ["vite/client"]
  },
  "include": ["env.d.ts", "src/**/*.ts", "src/**/*.vue"]
}
`;
}

function nuxtTsconfig() {
  return `{
  "files": [],
  "references": [
    { "path": "./.nuxt/tsconfig.app.json" },
    { "path": "./.nuxt/tsconfig.server.json" },
    { "path": "./.nuxt/tsconfig.shared.json" },
    { "path": "./.nuxt/tsconfig.node.json" }
  ]
}
`;
}

function envDts() {
  return `/// <reference types="vite/client" />
`;
}

function gitignore(extra = []) {
  // `.env` 里通常放接口地址与密钥，所有模板默认忽略；extra 与默认项去重。
  const lines = [
    "node_modules",
    ...new Set([".env", ...extra]),
    "dist",
    ".output",
    ".vite",
    "*.local",
    ".DS_Store",
  ];
  lines.push("npm-debug.log*", "pnpm-debug.log*");
  return `${lines.join("\n")}\n`;
}

/** 构建期产物与包管理器改写的文件不参与格式校验，避免 `vp check` 无谓失败。 */
function prettierIgnore() {
  return `# 自动生成的声明与包管理器写入的配置不参与格式化
auto-imports.d.ts
components.d.ts
pnpm-workspace.yaml
`;
}

function styles() {
  return `@import "@tagjs/ui/styles.css";

/* 扫描应用自身的类名（组件库源码由 @tagjs/ui 样式入口负责）。 */
@source "./**/*.{vue,ts}";
`;
}

function nuxtStyles() {
  return `/* 一条入口包含 Tailwind、@nuxt/ui 与 TagTag 设计令牌。 */
@import "@tagjs/ui/styles.css";

/* 扫描应用自身的类名（组件库内部由 @tagjs/ui 样式入口负责）。 */
@source "../app.vue";
@source "../layouts/**/*.vue";
@source "../pages/**/*.vue";
@source "../components/**/*.vue";
`;
}

function indexHtml(name) {
  return `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${displayName(name)}</title>
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
`;
}

/** README 中的命令跟随实际包管理器，避免生成 npm 项目却提示 pnpm。 */
function installCommand(pm) {
  return [pm, ...(INSTALL_COMMANDS[pm] ?? ["install"])].join(" ");
}

function scriptCommand(pm, script) {
  return (RUN_COMMANDS[pm] ?? RUN_COMMANDS.pnpm)(script).join(" ");
}

/** 终端表格按显示宽度对齐：中日韩字符占两列，与 oxfmt 的 markdown 表格一致。 */
function displayWidth(text) {
  let width = 0;
  for (const char of text) {
    width +=
      /[\u1100-\u115f\u2e80-\ua4cf\uac00-\ud7a3\uf900-\ufaff\ufe30-\ufe4f\uff00-\uff60\uffe0-\uffe6]/.test(
        char,
      )
        ? 2
        : 1;
  }
  return width;
}

function markdownTable(head, rows) {
  const widths = head.map((cell, index) =>
    Math.max(displayWidth(cell), ...rows.map((row) => displayWidth(row[index]))),
  );
  const line = (cells) =>
    `| ${cells.map((cell, index) => cell + " ".repeat(widths[index] - displayWidth(cell))).join(" | ")} |`;
  return [
    line(head),
    `| ${widths.map((width) => "-".repeat(width)).join(" | ")} |`,
    ...rows.map(line),
  ].join("\n");
}

function projectReadme(name, pm, commands, notes = []) {
  return `# ${name}

由 \`@tagjs/cli\` 生成的 TagTag Framework 项目。

\`\`\`bash
${installCommand(pm)}
${scriptCommand(pm, "dev")}
\`\`\`

${markdownTable(
  ["命令", "说明"],
  commands.map(([command, text]) => [`\`${command}\``, text]),
)}

文档：https://ui.tagtag.cn
${notes.length ? `\n${notes.join("\n\n")}\n` : ""}`;
}

function vueReadme(name, pm, routesFile = "src/routes.ts") {
  return projectReadme(
    name,
    pm,
    [
      [scriptCommand(pm, "dev"), "启动开发服务器"],
      [scriptCommand(pm, "build"), "生产构建"],
      [scriptCommand(pm, "preview"), "预览构建产物"],
      [scriptCommand(pm, "check"), "类型与规范检查"],
    ],
    [
      "## 演示账号",
      "- 管理员：`admin` / `admin123`（全部权限）\n- 普通成员：`user` / `user123`（验证非管理员登录；轻量模板未做按钮级权限拦截）",
      "## 目录",
      [
        "- `src/main.ts`：`createTagTagApp` 装配入口（配置、Pinia、主题、路由）",
        `- \`${routesFile}\`：路由表，新增页面时在这里注册`,
        "- `src/layouts/AdminLayout.vue`：后台外壳（侧栏 + 顶栏 + 用户菜单）",
        "- `src/pages/`：登录、概览、用户、部门、菜单、设置页面",
        "- `src/auth/mock.ts`：本地鉴权适配器，接入后端时删除",
        "- `src/data/admin.ts`：用户 / 部门 / 菜单演示数据",
        "- `src/styles.css`：Tailwind 与 `@tagjs/ui` 样式入口",
      ].join("\n"),
      "## 接入后端",
      "删除 `src/auth/mock.ts` 与 `src/main.ts` 里的 `auth`、`demo: false`，默认就走 HTTP 登录（`POST /auth/login`、`GET /auth/me`、`POST /auth/logout`）。",
    ],
  );
}

/** 空白模板没有登录与后台模块，README 不要沿用轻量后台的目录说明。 */
function blankReadme(name, pm) {
  return projectReadme(
    name,
    pm,
    [
      [scriptCommand(pm, "dev"), "启动开发服务器"],
      [scriptCommand(pm, "build"), "生产构建"],
      [scriptCommand(pm, "preview"), "预览构建产物"],
      [scriptCommand(pm, "check"), "类型与规范检查"],
    ],
    [
      "## 目录",
      [
        "- `src/main.ts`：`createTagTagApp` 装配入口（配置、主题、路由）",
        "- `src/routes.ts`：路由表，新增页面时在这里注册",
        "- `src/pages/Home.vue`：欢迎页与上手步骤",
        "- `src/styles.css`：Tailwind 与 `@tagjs/ui` 样式入口",
      ].join("\n"),
    ],
  );
}

const blank = {
  kind: "lite",
  description: "空白脚手架（欢迎页 + 特性卡片 + 路由 + 主题）",
  prompt: "轻量 · 空白（欢迎页 + 特性卡片）",
  files(name, pm = "pnpm") {
    return {
      "package.json": packageJson(name, pm),
      "index.html": indexHtml(name),
      "vite.config.ts": viteConfig(name),
      "tsconfig.json": tsconfig(),
      "env.d.ts": envDts(),
      ".gitignore": gitignore(),
      ".prettierignore": prettierIgnore(),
      "README.md": blankReadme(name, pm),
      "src/styles.css": styles(),
      "src/main.ts": `import "./styles.css";
import { createTagTagApp } from "@tagjs/ui/vue";
import { routes } from "./routes";

createTagTagApp({
  appName: "${name}",
  storagePrefix: "${storagePrefix(name)}",
  demo: true,
  homeRouteName: "home",
  routes,
}).mount("#app");
`,
      "src/routes.ts": `import type { RouteRecordRaw } from "vue-router";

export const routes: RouteRecordRaw[] = [
  {
    path: "/",
    name: "home",
    component: () => import("./pages/Home.vue"),
    meta: { title: "首页" },
  },
];
`,
      "src/pages/Home.vue": `<script setup lang="ts">
import { BrandMark, PageShell } from "@tagjs/ui";

const features = [
  {
    icon: "i-lucide-palette",
    title: "主题与暗色模式",
    description: "设计令牌、明暗切换与首屏防闪烁都已接好。",
  },
  {
    icon: "i-lucide-route",
    title: "路由与页面",
    description: "在 src/routes.ts 注册页面，刷新即可访问。",
  },
  {
    icon: "i-lucide-boxes",
    title: "组件自动导入",
    description: "Tag* 与 U* 组件无需手写 import，直接使用。",
  },
];

const nextSteps = [
  "编辑 src/pages/Home.vue，保存后立即热更新。",
  "在 src/routes.ts 注册新页面，路由表即应用的导航。",
  "用 Tag*（业务组件）或 U*（基础组件）拼装界面。",
];
</script>

<template>
  <PageShell title="欢迎使用 TagTag" description="项目已就绪：主题、路由与组件均已接通。">
    <section
      class="relative overflow-hidden rounded-xl border border-default bg-elevated/50 p-6 sm:p-8"
    >
      <div class="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div class="max-w-xl space-y-3">
          <div class="flex items-center gap-2 text-sm font-medium text-muted">
            <BrandMark class="size-6" />
            <span>TagTag Framework</span>
          </div>
          <h2 class="text-2xl font-bold text-highlighted sm:text-3xl">从这里开始构建你的应用</h2>
          <p class="text-sm leading-6 text-muted">
            这是一个可运行的最小项目。改代码、加页面、换主题，剩下的交给 TagTag。
          </p>
          <div class="flex flex-wrap gap-2">
            <UButton to="https://ui.tagtag.cn" target="_blank" label="查看组件文档" />
            <UButton
              to="https://github.com/tagtag-dev/ui"
              target="_blank"
              color="neutral"
              variant="subtle"
              label="GitHub"
            />
          </div>
        </div>
        <span class="accent-tile hidden size-28 shrink-0 place-items-center rounded-2xl md:grid">
          <BrandMark class="size-12" />
        </span>
      </div>
    </section>

    <div class="grid gap-4 sm:grid-cols-3">
      <UCard v-for="item in features" :key="item.title">
        <div class="flex items-start gap-3">
          <span class="accent-tile grid size-9 shrink-0 place-items-center rounded-lg">
            <UIcon :name="item.icon" class="size-5" />
          </span>
          <div>
            <p class="font-medium text-highlighted">{{ item.title }}</p>
            <p class="mt-1 text-sm leading-5 text-muted">{{ item.description }}</p>
          </div>
        </div>
      </UCard>
    </div>

    <UCard>
      <template #header>
        <p class="font-medium text-highlighted">接下来做什么</p>
      </template>
      <ol class="space-y-2 text-sm text-muted">
        <li v-for="(step, index) in nextSteps" :key="step" class="flex gap-2">
          <span class="font-mono text-primary">{{ index + 1 }}.</span>
          <span>{{ step }}</span>
        </li>
      </ol>
    </UCard>
  </PageShell>
</template>
`,
    };
  },
};

const vue = {
  kind: "lite",
  description: "Vue 3 后台模板（登录 + 用户 / 部门 / 菜单 / 系统设置）",
  prompt: "轻量 · Vue 3 后台（登录 + 用户/部门/菜单/设置）",
  files(name, pm = "pnpm") {
    return {
      ...readTemplateDir("vue-lite", name),
      "package.json": packageJson(name, pm),
      "index.html": indexHtml(name),
      "vite.config.ts": viteConfig(name),
      "tsconfig.json": tsconfig(),
      "env.d.ts": envDts(),
      ".gitignore": gitignore(),
      ".prettierignore": prettierIgnore(),
      "README.md": vueReadme(name, pm, "src/router.ts"),
      "src/styles.css": styles(),
    };
  },
};

const nuxt = {
  kind: "lite",
  description: "Nuxt 4 后台模板（登录 + 用户 / 部门 / 菜单 / 系统设置，纯静态 SPA）",
  prompt: "轻量 · Nuxt 4 后台（登录 + 用户/部门/菜单/设置）",
  files(name, pm = "pnpm") {
    return {
      ...readTemplateDir("nuxt-lite", name),
      "package.json": nuxtPackageJson(name, pm),
      "nuxt.config.ts": nuxtConfig(name),
      "tsconfig.json": nuxtTsconfig(),
      ".gitignore": gitignore([".nuxt"]),
      ".prettierignore": prettierIgnore(),
      "README.md": nuxtReadme(name, pm),
      "app/assets/main.css": nuxtStyles(),
    };
  },
};

// 无原型对象：`-t constructor` 之类的输入不能命中 Object.prototype 上的成员。
export const TEMPLATES = Object.assign(Object.create(null), {
  blank,
  vue,
  nuxt,
});

export const TEMPLATE_NAMES = Object.keys(TEMPLATES);

export const TEMPLATE_ALIASES = Object.assign(Object.create(null), {
  minimal: "blank",
  base: "blank",
  admin: "vue",
  "vue-admin": "vue",
  "nuxt-admin": "nuxt",
});

export function resolveTemplate(name) {
  const key = TEMPLATE_ALIASES[name] ?? name;
  return Object.hasOwn(TEMPLATES, key) ? key : undefined;
}

export function pnpmWorkspaceYaml() {
  return `# 单包项目也要写 packages，否则 pnpm 9/10 会报 "packages field missing or empty"。
packages: []

# pnpm 11+ 默认阻止依赖的安装脚本，vue-demi 需要放行才能完成安装。
allowBuilds:
  vue-demi: true
  esbuild: true

onlyBuiltDependencies:
  - vue-demi
  - esbuild
`;
}
