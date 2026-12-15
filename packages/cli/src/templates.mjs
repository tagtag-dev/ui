/** 模板文件清单：每个模板是「相对路径 → 内容」的工厂函数，内容随项目名与 CLI 版本变化。 */
import { pascalCase } from "./utils.mjs";

const VERSIONS = {
  core: (version) => `^${version}`,
  ui: (version) => `^${version}`,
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
          "@tagjs/core": VERSIONS.core(version),
          "@tagjs/ui": VERSIONS.ui(version),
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

function viteConfig() {
  return `import { defineConfig } from "vite-plus";
import vue from "@vitejs/plugin-vue";
import ui from "@tagjs/ui/vite";

export default defineConfig({
  plugins: [vue(), ui()],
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

function envDts() {
  return `/// <reference types="vite/client" />
`;
}

function gitignore() {
  return `node_modules
dist
.output
.vite
*.local
.DS_Store
npm-debug.log*
pnpm-debug.log*
`;
}

function styles() {
  return `@import "@tagjs/ui/styles.css";

/* 扫描应用自身的类名（组件库源码由 @tagjs/ui 样式入口负责）。 */
@source "./**/*.{vue,ts}";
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

function projectReadme(name) {
  return `# ${name}

由 \`@tagjs/cli\` 生成的 TagTag Framework 项目。

\`\`\`bash
pnpm install
pnpm dev
\`\`\`

| 命令 | 说明 |
| --- | --- |
| \`pnpm dev\` | 启动开发服务器 |
| \`pnpm build\` | 生产构建 |
| \`pnpm preview\` | 预览构建产物 |
| \`pnpm check\` | 类型与规范检查 |

文档：https://ui.tagtag.cn
`;
}

const minimal = {
  description: "最小可运行页面",
  files(name, version) {
    return {
      "package.json": packageJson(name, version),
      "index.html": indexHtml(name),
      "vite.config.ts": viteConfig(),
      "tsconfig.json": tsconfig(),
      "env.d.ts": envDts(),
      ".gitignore": gitignore(),
      "README.md": projectReadme(name),
      "src/styles.css": styles(),
      "src/main.ts": `import "./styles.css";
import { createApp } from "vue";
import { createPinia } from "pinia";
import ui from "@tagjs/ui/vue-plugin";
import { configureTagTag, useThemeStore, createTagTagRouter } from "@tagjs/core";
import App from "./App.vue";

configureTagTag({ appName: "${name}", storagePrefix: "${name}", demo: true });

const router = createTagTagRouter({
  homeRouteName: "home",
  routes: [
    {
      path: "/",
      name: "home",
      component: () => import("./pages/HomePage.vue"),
      meta: { title: "首页" },
    },
  ],
});

const app = createApp(App);
const pinia = createPinia();
app.use(pinia);
app.use(router);
app.use(ui);
useThemeStore(pinia);
app.mount("#app");
`,
      "src/App.vue": `<template>
  <UApp>
    <RouterView />
  </UApp>
</template>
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

const admin = {
  description: "带侧栏的后台骨架（两页）",
  files(name, version) {
    return {
      "package.json": packageJson(name, version),
      "index.html": indexHtml(name),
      "vite.config.ts": viteConfig(),
      "tsconfig.json": tsconfig(),
      "env.d.ts": envDts(),
      ".gitignore": gitignore(),
      "README.md": projectReadme(name),
      "src/styles.css": styles(),
      "src/main.ts": `import "./styles.css";
import { createApp } from "vue";
import { createPinia } from "pinia";
import ui from "@tagjs/ui/vue-plugin";
import { configureTagTag, useThemeStore } from "@tagjs/core";
import App from "./App.vue";
import { createAppRouter } from "./router";

configureTagTag({
  appName: "${name}",
  storagePrefix: "${name}",
  adminTitle: "TAGTAG ADMIN",
  adminSubtitle: "企业级管理后台",
  demo: true,
});

const app = createApp(App);
const pinia = createPinia();
app.use(pinia);
app.use(createAppRouter());
app.use(ui);
useThemeStore(pinia);
app.mount("#app");
`,
      "src/App.vue": `<template>
  <UApp>
    <RouterView />
  </UApp>
</template>
`,
      "src/router.ts": `import type { Router } from "vue-router";
import { createTagTagRouter } from "@tagjs/core";
import AdminLayout from "./layouts/AdminLayout.vue";

export function createAppRouter(): Router {
  return createTagTagRouter({
    homeRouteName: "dashboard",
    routes: [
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
    ],
  });
}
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

export const TEMPLATES = { minimal, admin };

export const TEMPLATE_NAMES = Object.keys(TEMPLATES);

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
