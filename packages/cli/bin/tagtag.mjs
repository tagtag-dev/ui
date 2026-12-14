#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { basename, join, resolve } from "node:path";

const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const VERSION = pkg.version;

const help = `TagTag CLI v${VERSION}

用法:
  tagtag init <name>        创建新项目
  tagtag doctor             检查本地环境
  tagtag --version, -v      查看版本
  tagtag --help, -h         查看帮助

示例:
  tagtag init my-admin`;

function fail(message) {
  console.error(`\x1b[31m✗\x1b[0m ${message}`);
  process.exit(1);
}

function ok(message) {
  console.log(`\x1b[32m✓\x1b[0m ${message}`);
}

function info(message) {
  console.log(`\x1b[36m·\x1b[0m ${message}`);
}

function pascalCase(value) {
  return value
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("");
}

const files = {
  "package.json": (name) =>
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
          "@tagtag/core": "^0.0.1",
          "@tagtag/ui": "^0.0.1",
          pinia: "^4.1.0",
          vue: "^3.5.47",
          "vue-router": "^5.6.1",
        },
        devDependencies: {
          "@iconify-json/lucide": "^1.2.165",
          "@vitejs/plugin-vue": "^6.1.1",
          typescript: "^5.9.3",
          vite: "npm:@voidzero-dev/vite-plus-core@8.4.2000",
          "vite-plus": "^1.10.0",
        },
      },
      null,
      2,
    ) + "\n",

  "index.html": (name) => `<!doctype html>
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
`,

  "vite.config.ts": () => `import { defineConfig } from "vite-plus";
import vue from "@vitejs/plugin-vue";
import ui from "@tagtag/ui/vite";

export default defineConfig({
  plugins: [vue(), ui()],
  server: { port: 5173 },
});
`,

  "src/main.ts": () => `import "./styles.css";
import { createApp } from "vue";
import { createPinia } from "pinia";
import ui from "@tagtag/ui/vue-plugin";
import { configureTagTag, useThemeStore, createTagTagRouter } from "@tagtag/core";
import App from "./App.vue";

configureTagTag({ appName: "tagtag-app", storagePrefix: "tagtag-app", demo: true });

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

  "src/App.vue": () => `<template>
  <UApp>
    <RouterView />
  </UApp>
</template>
`,

  "src/pages/HomePage.vue": () => `<script setup lang="ts">
import { BrandMark } from "@tagtag/ui";
</script>

<template>
  <div class="grid min-h-dvh place-items-center bg-canvas">
    <div class="flex items-center gap-3 rounded-lg border border-default bg-default p-6">
      <span class="accent-tile grid size-10 place-items-center rounded-xl" style="--accent-h: 243">
        <BrandMark class="size-5" />
      </span>
      <div>
        <p class="text-lg font-bold text-highlighted">TagTag 项目已就绪</p>
        <p class="text-sm text-muted">编辑 src/pages/HomePage.vue 开始构建。</p>
      </div>
    </div>
  </div>
</template>
`,

  "src/styles.css": () => `@import "@tagtag/ui/styles.css";

@source "./**/*.{vue,ts}";
`,

  "tsconfig.json": () => `{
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
  "include": ["src/**/*.ts", "src/**/*.vue"]
}
`,
};

function commandInit(name) {
  if (!name) fail("请提供项目名，例如：tagtag init my-admin");
  const target = resolve(process.cwd(), name);
  if (existsSync(target)) fail(`目录已存在：${target}`);

  const pkgName = basename(target)
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, "-");
  info(`在 ${target} 创建项目 ${pkgName}`);

  for (const [relative, render] of Object.entries(files)) {
    const filePath = join(target, relative);
    mkdirSync(join(filePath, ".."), { recursive: true });
    writeFileSync(filePath, render(pkgName), "utf8");
  }

  ok("文件已生成");
  console.log("\n下一步：");
  console.log(`  cd ${name}`);
  console.log("  pnpm install");
  console.log("  pnpm dev\n");
}

function commandDoctor() {
  info(`Node ${process.version}`);
  const pnpm = spawnSync("pnpm", ["--version"], { encoding: "utf8" });
  if (pnpm.status === 0) ok(`pnpm ${pnpm.stdout.trim()}`);
  else console.log("\x1b[33m!\x1b[0m 未检测到 pnpm，建议使用 corepack enable");

  if (existsSync(join(process.cwd(), "package.json"))) {
    const pkg = JSON.parse(readFileSync(join(process.cwd(), "package.json"), "utf8"));
    const deps = { ...pkg.dependencies, ...pkg.devDependencies };
    for (const name of ["vue", "vue-router", "pinia", "@tagtag/core", "@tagtag/ui"]) {
      if (deps[name]) ok(`${name} ${deps[name]}`);
      else console.log(`\x1b[33m!\x1b[0m 缺少 ${name}`);
    }
  } else {
    console.log("\x1b[33m!\x1b[0m 当前目录没有 package.json");
  }
}

const [command, ...args] = process.argv.slice(2);

switch (command) {
  case "init":
  case "create":
    commandInit(args[0]);
    break;
  case "doctor":
    commandDoctor();
    break;
  case "-v":
  case "--version":
  case "version":
    console.log(VERSION);
    break;
  case undefined:
  case "-h":
  case "--help":
  case "help":
    console.log(help);
    break;
  default:
    fail(`未知命令：${command}\n\n${help}`);
}
