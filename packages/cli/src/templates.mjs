/** 模板清单：`blank`（空白脚手架）、`vue` / `nuxt`（后台骨架）。 */
import { INSTALL_COMMANDS, RUN_COMMANDS, pascalCase } from "./utils.mjs";

const VERSIONS = {
  tagjs: (version) => `^${version}`,
  nuxtUi: "^4.13.2",
  tailwindcss: "^4.3.5",
  iconifyLucide: "^1.2.165",
  pluginVue: "^6.1.1",
  typescript: "^5.9.3",
  vitePlus: "^1.10.0",
  vite: "npm:@voidzero-dev/vite-plus-core@8.4.2000",
  vue: "^3.5.47",
  vueRouter: "^5.6.1",
  pinia: "^4.1.0",
  ofetch: "^1.5.1",
  nuxt: "^4.7.1",
  piniaNuxt: "^1.0.3",
  vueTsc: "^3.4.1",
};

function packageJson(name, version) {
  return (
    JSON.stringify(
      {
        name,
        private: true,
        version: "0.1.0",
        type: "module",
        scripts: {
          dev: "vp dev",
          build: "vp build",
          preview: "vp preview",
          check: "vp check",
        },
        dependencies: {
          "@tagjs/core": VERSIONS.tagjs(version),
          "@tagjs/ui": VERSIONS.tagjs(version),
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
      },
      null,
      2,
    ) + "\n"
  );
}

function nuxtPackageJson(name, version) {
  return (
    JSON.stringify(
      {
        name,
        private: true,
        version: "0.1.0",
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
          "@tagjs/core": VERSIONS.tagjs(version),
          "@tagjs/ui": VERSIONS.tagjs(version),
          nuxt: VERSIONS.nuxt,
          pinia: VERSIONS.pinia,
          vue: VERSIONS.vue,
          "vue-router": VERSIONS.vueRouter,
        },
        devDependencies: {
          "@iconify-json/lucide": VERSIONS.iconifyLucide,
          tailwindcss: VERSIONS.tailwindcss,
          typescript: VERSIONS.typescript,
          "vue-tsc": VERSIONS.vueTsc,
        },
        engines: { node: ">=22.22.3" },
      },
      null,
      2,
    ) + "\n"
  );
}

function viteConfig(name) {
  return `import { defineConfig } from "vite-plus";
import vue from "@vitejs/plugin-vue";
import ui from "@tagjs/ui/vite";

export default defineConfig({
  // themeBoot 在 HTML 里注入首屏主题脚本，避免 JS 加载前出现明暗闪烁。
  plugins: [vue(), ui({ themeBoot: { storagePrefix: "${name}" } })],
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
  const lines = ["node_modules", ...extra, "dist", ".output", ".vite", "*.local", ".DS_Store"];
  lines.push("npm-debug.log*", "pnpm-debug.log*");
  return `${lines.join("\n")}\n`;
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
    <title>${pascalCase(name)}</title>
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

function projectReadme(name, pm, commands, notes = []) {
  return `# ${name}

由 \`@tagjs/cli\` 生成的 TagTag Framework 项目。

\`\`\`bash
${installCommand(pm)}
${scriptCommand(pm, "dev")}
\`\`\`

| 命令 | 说明 |
| --- | --- |
${commands.map(([command, text]) => `| \`${command}\` | ${text} |`).join("\n")}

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
      "## 目录",
      [
        "- `src/main.ts`：`createTagTagApp` 装配入口（配置、Pinia、主题、路由）",
        `- \`${routesFile}\`：路由表，新增页面时在这里注册`,
        "- `src/pages/`：页面组件",
        "- `src/styles.css`：Tailwind 与 `@tagjs/ui` 样式入口",
      ].join("\n"),
    ],
  );
}

const blank = {
  description: "空白脚手架（@tagjs/ui + 路由 + 主题，最小可运行）",
  files(name, version, pm = "pnpm") {
    return {
      "package.json": packageJson(name, version),
      "index.html": indexHtml(name),
      "vite.config.ts": viteConfig(name),
      "tsconfig.json": tsconfig(),
      "env.d.ts": envDts(),
      ".gitignore": gitignore(),
      "README.md": vueReadme(name, pm),
      "src/styles.css": styles(),
      "src/main.ts": `import "./styles.css";
import { createTagTagApp } from "@tagjs/ui/vue";
import { routes } from "./routes";

createTagTagApp({
  appName: "${name}",
  storagePrefix: "${name}",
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
    component: () => import("./pages/HomePage.vue"),
    meta: { title: "首页" },
  },
];
`,
      "src/pages/HomePage.vue": `<script setup lang="ts">
import { BrandMark, PageShell } from "@tagjs/ui";
</script>

<template>
  <PageShell title="TagTag 项目已就绪" description="编辑 src/pages/HomePage.vue 开始构建。">
    <div class="flex items-center gap-3 rounded-lg border border-default bg-default p-6">
      <span class="accent-tile grid size-10 place-items-center rounded-xl" style="--accent-h: 243">
        <BrandMark class="size-5" />
      </span>
      <div>
        <p class="text-lg font-bold text-highlighted">Hello TagTag</p>
        <p class="text-sm text-muted">组件、主题与路由均已接通。</p>
      </div>
    </div>
  </PageShell>
</template>
`,
    };
  },
};

const vue = {
  description: "Vue 3 后台模板（侧栏 + 概览/设置两页）",
  files(name, version, pm = "pnpm") {
    return {
      "package.json": packageJson(name, version),
      "index.html": indexHtml(name),
      "vite.config.ts": viteConfig(name),
      "tsconfig.json": tsconfig(),
      "env.d.ts": envDts(),
      ".gitignore": gitignore(),
      "README.md": vueReadme(name, pm, "src/router.ts"),
      "src/styles.css": styles(),
      "src/main.ts": `import "./styles.css";
import { createTagTagApp } from "@tagjs/ui/vue";
import { routes } from "./router";

createTagTagApp({
  appName: "${name}",
  storagePrefix: "${name}",
  adminTitle: "TAGTAG ADMIN",
  adminSubtitle: "企业级管理后台",
  demo: true,
  homeRouteName: "dashboard",
  routes,
}).mount("#app");
`,
      "src/router.ts": `import type { RouteRecordRaw } from "vue-router";
import AdminLayout from "./layouts/AdminLayout.vue";

export const routes: RouteRecordRaw[] = [
  {
    path: "/",
    component: AdminLayout,
    children: [
      {
        path: "",
        name: "dashboard",
        component: () => import("./pages/DashboardPage.vue"),
        meta: { title: "概览", keepAlive: true },
      },
      {
        path: "settings",
        name: "settings",
        component: () => import("./pages/SettingsPage.vue"),
        meta: { title: "设置" },
      },
    ],
  },
];
`,
      "src/layouts/AdminLayout.vue": `<script setup lang="ts">
import { BrandMark, ThemeSettingsButton } from "@tagjs/ui";
import { useTagTagConfig } from "@tagjs/core";

const config = useTagTagConfig();
const nav = [
  { label: "概览", to: "/" },
  { label: "设置", to: "/settings" },
];
</script>

<template>
  <div class="flex min-h-dvh bg-canvas">
    <aside class="hidden w-56 shrink-0 flex-col gap-1 border-r border-default bg-elevated/60 p-3 md:flex">
      <div class="mb-3 flex items-center gap-2 px-2 py-1">
        <BrandMark class="size-6" />
        <span class="truncate text-sm font-bold text-highlighted">{{ config.adminTitle }}</span>
      </div>
      <RouterLink
        v-for="item in nav"
        :key="item.to"
        :to="item.to"
        class="rounded-md px-3 py-2 text-sm text-muted transition-colors hover:bg-elevated hover:text-highlighted"
        active-class="bg-elevated font-medium text-highlighted"
      >
        {{ item.label }}
      </RouterLink>
    </aside>

    <div class="flex min-w-0 flex-1 flex-col">
      <header class="flex h-14 items-center justify-between border-b border-default px-4 sm:px-6">
        <span class="text-sm font-medium text-highlighted md:hidden">{{ config.adminTitle }}</span>
        <span class="hidden text-sm text-muted md:inline">{{ config.adminSubtitle }}</span>
        <ThemeSettingsButton />
      </header>
      <main class="min-w-0 flex-1 p-4 sm:p-6">
        <RouterView />
      </main>
    </div>
  </div>
</template>
`,
      "src/pages/DashboardPage.vue": `<script setup lang="ts">
import { PageShell } from "@tagjs/ui";

const stats = [
  { label: "今日访问", value: "1,284" },
  { label: "待办任务", value: "12" },
  { label: "在线用户", value: "36" },
  { label: "异常告警", value: "0" },
];
</script>

<template>
  <PageShell title="概览" description="TagTag 后台骨架已就绪，从路由开始接入业务页面。">
    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <UCard v-for="item in stats" :key="item.label">
        <p class="text-sm text-muted">{{ item.label }}</p>
        <p class="mt-1 text-2xl font-semibold text-highlighted">{{ item.value }}</p>
      </UCard>
    </div>
  </PageShell>
</template>
`,
      "src/pages/SettingsPage.vue": `<script setup lang="ts">
import { PageShell } from "@tagjs/ui";
import { useTagTagConfig } from "@tagjs/core";

const config = useTagTagConfig();
</script>

<template>
  <PageShell title="设置" description="示例页面：读取框架配置并展示。">
    <UCard>
      <dl class="grid gap-3 sm:grid-cols-2">
        <div>
          <dt class="text-sm text-muted">appName</dt>
          <dd class="text-sm text-highlighted">{{ config.appName }}</dd>
        </div>
        <div>
          <dt class="text-sm text-muted">storagePrefix</dt>
          <dd class="text-sm text-highlighted">{{ config.storagePrefix }}</dd>
        </div>
        <div>
          <dt class="text-sm text-muted">apiBase</dt>
          <dd class="text-sm text-highlighted">{{ config.apiBase }}</dd>
        </div>
        <div>
          <dt class="text-sm text-muted">demo</dt>
          <dd class="text-sm text-highlighted">{{ config.demo ? "开启" : "关闭" }}</dd>
        </div>
      </dl>
    </UCard>
  </PageShell>
</template>
`,
    };
  },
};

const nuxt = {
  description: "Nuxt 4 后台模板（SPA + 静态产物，侧栏 + 两页）",
  files(name, version, pm = "pnpm") {
    return {
      "package.json": nuxtPackageJson(name, version),
      "nuxt.config.ts": `export default defineNuxtConfig({
  compatibilityDate: "2025-12-01",
  devtools: { enabled: false },
  // 纯静态 SPA：登录态与主题都依赖 localStorage，关闭 SSR 后产物可直接托管。
  ssr: false,
  modules: ["@pinia/nuxt", "@tagjs/ui/nuxt"],
  // @tagjs/ui/nuxt 会安装 @nuxt/ui（colorMode 关闭）、注册 Tag* 自动导入、
  // 创建应用上下文并注入首屏主题脚本，无需再手写 plugin。
  tagtag: {
    appName: "${name}",
    storagePrefix: "${name}",
    config: {
      adminTitle: "TAGTAG ADMIN",
      adminSubtitle: "企业级管理后台",
      demo: true,
    },
  },
  css: ["~/assets/main.css"],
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
`,
      "tsconfig.json": nuxtTsconfig(),
      ".gitignore": gitignore([".nuxt"]),
      "README.md": projectReadme(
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
            "- `app/pages/`：页面即路由",
            "- `app/layouts/`：布局组件",
            "- `app/assets/main.css`：Tailwind 与 `@tagjs/ui` 样式入口",
            "- `nuxt.config.ts` 的 `tagtag` 字段：应用名、存储前缀与业务配置",
            "`useTagTagConfig`、`useThemeStore` 等由 `@tagjs/ui/nuxt` 自动导入。",
          ].join("\n"),
        ],
      ),
      "app/assets/main.css": nuxtStyles(),
      "app/app.vue": `<script setup lang="ts">
import { MessageProvider } from "@tagjs/ui";
import { zh_cn } from "@tagjs/ui/locale";

// 首屏防闪烁脚本由 @tagjs/ui/nuxt 根据 tagtag.storagePrefix 自动注入。
</script>

<template>
  <UApp :locale="zh_cn">
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
    <MessageProvider />
  </UApp>
</template>
`,
      "app/layouts/admin.vue": `<script setup lang="ts">
import { BrandMark, ThemeSettingsButton } from "@tagjs/ui";

// useTagTagConfig / useThemeStore 等由 @tagjs/ui/nuxt 自动导入，无需手写 import。
const config = useTagTagConfig();
const route = useRoute();
const nav = [
  { label: "概览", to: "/" },
  { label: "设置", to: "/settings" },
];

function isActive(to: string): boolean {
  return to === "/" ? route.path === "/" : route.path.startsWith(to);
}
</script>

<template>
  <div class="flex min-h-dvh bg-canvas">
    <aside class="hidden w-56 shrink-0 flex-col gap-1 border-r border-default bg-elevated/60 p-3 md:flex">
      <div class="mb-3 flex items-center gap-2 px-2 py-1">
        <BrandMark class="size-6" />
        <span class="truncate text-sm font-bold text-highlighted">{{ config.adminTitle }}</span>
      </div>
      <NuxtLink
        v-for="item in nav"
        :key="item.to"
        :to="item.to"
        class="rounded-md px-3 py-2 text-sm text-muted transition-colors hover:bg-elevated hover:text-highlighted"
        :class="isActive(item.to) ? 'bg-elevated font-medium text-highlighted' : ''"
      >
        {{ item.label }}
      </NuxtLink>
    </aside>

    <div class="flex min-w-0 flex-1 flex-col">
      <header class="flex h-14 items-center justify-between border-b border-default px-4 sm:px-6">
        <span class="text-sm font-medium text-highlighted md:hidden">{{ config.adminTitle }}</span>
        <span class="hidden text-sm text-muted md:inline">{{ config.adminSubtitle }}</span>
        <ThemeSettingsButton />
      </header>
      <main class="min-w-0 flex-1 p-4 sm:p-6">
        <slot />
      </main>
    </div>
  </div>
</template>
`,
      "app/pages/index.vue": `<script setup lang="ts">
import { PageShell } from "@tagjs/ui";

definePageMeta({ layout: "admin" });

const stats = [
  { label: "今日访问", value: "1,284" },
  { label: "待办任务", value: "12" },
  { label: "在线用户", value: "36" },
  { label: "异常告警", value: "0" },
];
</script>

<template>
  <PageShell title="概览" description="Nuxt 后台模板已就绪，页面即路由。">
    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <UCard v-for="item in stats" :key="item.label">
        <p class="text-sm text-muted">{{ item.label }}</p>
        <p class="mt-1 text-2xl font-semibold text-highlighted">{{ item.value }}</p>
      </UCard>
    </div>
  </PageShell>
</template>
`,
      "app/pages/settings.vue": `<script setup lang="ts">
import { PageShell } from "@tagjs/ui";

definePageMeta({ layout: "admin" });

const config = useTagTagConfig();
</script>

<template>
  <PageShell title="设置" description="示例页面：读取框架配置并展示。">
    <UCard>
      <dl class="grid gap-3 sm:grid-cols-2">
        <div>
          <dt class="text-sm text-muted">appName</dt>
          <dd class="text-sm text-highlighted">{{ config.appName }}</dd>
        </div>
        <div>
          <dt class="text-sm text-muted">storagePrefix</dt>
          <dd class="text-sm text-highlighted">{{ config.storagePrefix }}</dd>
        </div>
        <div>
          <dt class="text-sm text-muted">apiBase</dt>
          <dd class="text-sm text-highlighted">{{ config.apiBase }}</dd>
        </div>
        <div>
          <dt class="text-sm text-muted">demo</dt>
          <dd class="text-sm text-highlighted">{{ config.demo ? "开启" : "关闭" }}</dd>
        </div>
      </dl>
    </UCard>
  </PageShell>
</template>
`,
    };
  },
};

export const TEMPLATES = { blank, vue, nuxt };

export const TEMPLATE_NAMES = Object.keys(TEMPLATES);

export const TEMPLATE_ALIASES = {
  minimal: "blank",
  base: "blank",
  admin: "vue",
  "vue-admin": "vue",
  "nuxt-admin": "nuxt",
};

export function resolveTemplate(name) {
  const key = TEMPLATE_ALIASES[name] ?? name;
  return TEMPLATES[key] ? key : undefined;
}

export function pnpmWorkspaceYaml() {
  return `# pnpm 11+ 默认阻止依赖的安装脚本，vue-demi 需要放行才能完成安装。
allowBuilds:
  vue-demi: true
  esbuild: true

onlyBuiltDependencies:
  - vue-demi
  - esbuild
`;
}
