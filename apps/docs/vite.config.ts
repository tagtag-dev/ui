import { fileURLToPath } from "node:url";
import vue from "@vitejs/plugin-vue";
import ui from "@tagjs/ui/vite";
import { defineConfig, loadEnv, type ConfigEnv, type UserConfig } from "vite-plus";
import uiPkg from "../../packages/ui/package.json";

const root = fileURLToPath(new URL(".", import.meta.url));

/** 站点展示的版本号直接取组件库版本，避免与发布版本漂移。 */
const LIB_VERSION = uiPkg.version;

/** 图标白名单：只保留主题面板等运行时拼接出来的图标。 */
const SAFE_ICONS = [
  "i-lucide-sun",
  "i-lucide-moon",
  "i-lucide-monitor",
  "i-lucide-palette",
  "i-lucide-layout-dashboard",
  "i-lucide-circle",
  "i-lucide-code-2",
  "i-lucide-database",
  "i-lucide-gem",
  "i-lucide-waves",
  "i-lucide-flower",
];

type UIColors = NonNullable<NonNullable<Parameters<typeof ui>[0]>["ui"]>["colors"];
type UiColors = NonNullable<UIColors>;

function createConfig(configEnv: ConfigEnv): UserConfig {
  const env = loadEnv(configEnv.mode, root, "VITE_");

  return {
    base: env.VITE_BASE_URL || "/",
    define: {
      __APP_VERSION__: JSON.stringify(LIB_VERSION),
    },
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url)),
      },
      dedupe: ["vue", "vue-router"],
    },
    plugins: [
      vue(),
      ui({
        // 首屏主题脚本随 ui() 注入，避免单独维护一个插件。
        themeBoot: { storagePrefix: "tagtag-docs" },
        // Pro 设计器源码同样使用 Nuxt UI 原语，需一并扫描。
        scanPackages: ["@tagjs/pro"],
        ui: {
          colors: {
            primary: env.VITE_PRIMARY_COLOR || "indigo",
            neutral: env.VITE_NEUTRAL_COLOR || "slate",
          } as UiColors,
        },
        icon: {
          clientBundle: {
            scan: {
              globInclude: [
                "src/**/*.{vue,ts,md}",
                "../../packages/ui/src/**/*.{vue,ts}",
                "../../packages/pro/src/**/*.{vue,ts}",
                "../../packages/core/src/**/*.{ts}",
              ],
            },
            icons: SAFE_ICONS,
          },
        },
      }),
    ],
    optimizeDeps: {
      // 图表在数据页进入后才加载；预构建 echarts 子入口，避免首次访问时
      // Vite 才发现在依赖并触发整页 reload / 动态导入失败。
      include: ["echarts/core", "echarts/charts", "echarts/components", "echarts/renderers"],
    },
    server: {
      host: "localhost",
      port: Number(env.VITE_DEV_PORT) || 5180,
      strictPort: true,
    },
    preview: {
      port: Number(env.VITE_DEV_PORT) || 5180,
    },
    build: {
      target: "es2022",
      sourcemap: false,
      chunkSizeWarningLimit: 1200,
    },
  } satisfies UserConfig;
}

export default defineConfig(createConfig);
