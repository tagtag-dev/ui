import { defineNuxtConfig } from "nuxt/config";
import appPkg from "./package.json";
import uiPkg from "@tagjs/ui/package.json";
import { APP_NAME, APP_STORAGE_PREFIX, resolveAppConfig } from "./app/config/app";
import { APP_ENV } from "./app/config/env";
import { SAFE_ICONS } from "./build/icon-safelist";

export default defineNuxtConfig({
  compatibilityDate: "2025-12-01",
  devtools: { enabled: false },
  // 纯静态：关闭 SSR，构建产物是可托管的静态文件，不再需要 Node 运行时。
  // 页面鉴权与主题都依赖 localStorage，服务端预渲染会写入错误的登录态，
  // 因此用 SPA 形态（index.html + 静态资源）而不是 SSG 逐路由预渲染。
  ssr: false,
  app: {
    head: {
      link: [{ rel: "icon", type: "image/svg+xml", href: "/favicon.svg" }],
    },
  },
  modules: ["@pinia/nuxt", "@tagjs/ui/nuxt"],
  // 共享演示应用以源码形式消费（workspace 包），由 Nuxt 构建器编译其 .vue。
  build: { transpile: ["@tagjs/demo"] },
  // 图标离线：ssr: false 时 @nuxt/icon 默认走 Iconify 在线 API，这里改为只从本地
  // @iconify-json/lucide 的 clientBundle 出图，构建期扫描源码并打包，不再请求外网。
  icon: {
    provider: "none",
    fallbackToApi: false,
    clientBundle: {
      scan: {
        globInclude: [
          "app/**/*.{vue,ts,jsx,tsx,md}",
          "../../packages/ui/src/**/*.{vue,ts}",
          "../../packages/core/src/**/*.{vue,ts}",
          "../../packages/demo/src/**/*.{vue,ts}",
        ],
      },
      // @nuxt/icon 的 clientBundle.icons 要求 `prefix:name` 形式。
      icons: SAFE_ICONS.map((name) => name.replace(/^i-lucide-/, "lucide:")),
    },
  },
  // 由 @tagjs/ui/nuxt 统一注入：会以 colorMode: false 安装 @nuxt/ui，
  // 并注册 Tag* 自动导入、运行时配置与首屏主题脚本。
  tagtag: {
    appName: APP_NAME,
    storagePrefix: APP_STORAGE_PREFIX,
    colors: { primary: APP_ENV.primary, neutral: APP_ENV.neutral },
    // 业务字段（apiBase、标题、演示模式、页脚等）一次声明，运行时插件不再重复 configureTagTag。
    config: resolveAppConfig(APP_ENV),
    // 外壳固定标签由应用声明，核心不内置具体页面信息。
    affix: {
      admin: { path: "/admin/dashboard", title: "数据看板", icon: "i-lucide-layout-dashboard" },
      portal: { path: "/portal", title: "工作台", icon: "i-lucide-layout-dashboard" },
    },
  },
  css: ["~/assets/main.css"],
  // 版本号统一取包内 package.json，避免登录页 / 集成页里出现写死的旧版本。
  runtimeConfig: {
    public: {
      appVersion: appPkg.version,
      uiVersion: uiPkg.version,
    },
  },
  vite: {
    optimizeDeps: {
      // @tagjs/ui 按需引用的可选依赖（QRCode 与图表），预先构建避免运行时发现触发整页刷新。
      include: ["uqr", "echarts/core"],
    },
    build: {
      // echarts 等重型可选依赖会让单个 chunk 偏大，属预期，放宽告警阈值。
      chunkSizeWarningLimit: 1500,
    },
  },
  // 纯静态目标：输出 .output/public，可直接托管到任意静态站点 / CDN / 对象存储。
  nitro: {
    preset: "static",
    hooks: {
      // Nitro 的 copyPublicAssets 用 fs.cp 逐个复制 public 资源，依赖 cp 自动创建
      // 目标父目录。在部分受限/被代理的 fs 环境里该行为会缺失，导致复制 public
      // 资源时抛 ENOENT（例如 _nuxt/builds/meta 这类带子路径的 baseURL）。
      // 这里在复制发生前（build:before 早于 copyPublicAssets 所在的 rollup:before）
      // 显式创建每个 publicAsset 的目标目录；正常环境下是幂等空操作。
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
  typescript: {
    strict: true,
    typeCheck: false,
    // 与仓库 tsconfig.base 对齐：Nuxt 默认开启的索引越界检查会让从 admin 迁移的页面报错。
    tsConfig: { compilerOptions: { noUncheckedIndexedAccess: false, resolveJsonModule: true } },
  },
  hooks: {
    // Vite 8 已把 `css.devSourcemap` 迁移为 `dev.sourcemap.css`；Nuxt 4.7.1 仍注入旧字段，
    // 会触发弃用告警。这里在配置解析前平滑迁移，避免每次启动刷两条 WARN。
    "vite:extendConfig"(config) {
      const css = config.css;
      if (!css || css.devSourcemap === undefined) return;
      const sourcemap = config.dev?.sourcemap;
      const next =
        sourcemap && typeof sourcemap === "object"
          ? { ...sourcemap, css: css.devSourcemap }
          : { css: css.devSourcemap };
      // `dev` 在 InlineConfig 上为只读，这里通过可变别名迁移字段。
      const mutable = config as { dev?: { sourcemap?: typeof next } };
      mutable.dev = { ...config.dev, sourcemap: next };
      delete css.devSourcemap;
    },
  },
});
