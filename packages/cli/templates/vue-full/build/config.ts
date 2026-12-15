import vue from "@vitejs/plugin-vue";
import ui, { vueScriptFs, type TagTagUIOptions } from "@tagjs/ui/vite";
import type { UserConfig } from "vite-plus";
import type { AppBuildEnv } from "./env";
import { createChunkGroups } from "./chunks";
import { SAFE_ICONS } from "./icon-safelist";
import { htmlTitle } from "./plugins/html";
import { createProxy } from "./plugins/proxy";
import { APP_STORAGE_PREFIX } from "../src/config/app";

type UIColors = NonNullable<NonNullable<TagTagUIOptions["ui"]>["colors"]>;
type NeutralColor = NonNullable<UIColors["neutral"]>;

export function createAppConfig(env: AppBuildEnv): UserConfig {
  return {
    base: env.base,
    resolve: {
      // @tagjs/ui 与 admin 各自解析到不同 peer 上下文下的 vue / vue-router 副本，
      // 生产构建会因此出现两套注入 Symbol，导致 useRoute() 取不到路由。
      dedupe: ["vue", "vue-router"],
      alias: {
        "@": env.srcDir,
      },
    },
    plugins: [
      vue({ script: { fs: vueScriptFs } }),
      htmlTitle(env),
      ui({
        // 首屏主题脚本随 ui() 一起注入，避免单独维护一个插件。
        themeBoot: { storagePrefix: APP_STORAGE_PREFIX },
        ui: {
          colors: {
            primary: env.primary,
            neutral: env.neutral as NeutralColor,
          },
        },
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
            icons: SAFE_ICONS,
          },
        },
      }),
    ],
    server: {
      host: env.devHost,
      port: env.devPort,
      strictPort: true,
      proxy: createProxy(env),
    },
    preview: {
      port: env.devPort,
    },
    build: {
      target: "es2022",
      sourcemap: env.sourcemap,
      assetsInlineLimit: 4096,
      chunkSizeWarningLimit: 1000,
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: createChunkGroups(),
          },
        },
      },
    },
    define: {
      __APP_VERSION__: JSON.stringify(env.appVersion),
      __BUILD_TIME__: JSON.stringify(env.buildTime),
    },
  } satisfies UserConfig;
}
