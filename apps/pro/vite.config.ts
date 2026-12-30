import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vue from "@vitejs/plugin-vue";
import ui from "@tagjs/ui/vite";
import { defineConfig, loadEnv, type ConfigEnv, type UserConfig } from "vite-plus";
import { SAFE_ICONS } from "./build/icon-safelist";

const root = fileURLToPath(new URL(".", import.meta.url));

/** 直接读取 @tagjs/pro 包的真实版本号，避免站点展示版本与产物不一致。 */
const proPackage = JSON.parse(
  readFileSync(fileURLToPath(new URL("../../packages/pro/package.json", import.meta.url)), "utf8"),
) as { version: string };

type UIColors = NonNullable<NonNullable<Parameters<typeof ui>[0]>["ui"]>["colors"];

function createConfig(configEnv: ConfigEnv): UserConfig {
  const env = loadEnv(configEnv.mode, root, "VITE_");

  return {
    base: env.VITE_BASE_URL || "/",
    define: {
      __PRO_VERSION__: JSON.stringify(proPackage.version),
    },
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url)),
      },
      dedupe: ["vue", "vue-router", "pinia"],
    },
    plugins: [
      vue(),
      ui({
        themeBoot: { storagePrefix: "tagtag-pro" },
        ui: {
          colors: {
            primary: env.VITE_PRIMARY_COLOR || "amber",
            neutral: env.VITE_NEUTRAL_COLOR || "stone",
          } as UIColors,
        },
        icon: {
          clientBundle: {
            scan: {
              globInclude: [
                "src/**/*.{vue,ts}",
                "../../packages/pro/src/**/*.{vue,ts}",
                "../../packages/ui/src/**/*.{vue,ts}",
                "../../packages/core/src/**/*.{vue,ts}",
              ],
            },
            icons: SAFE_ICONS,
          },
        },
      }),
    ],
    server: {
      host: "localhost",
      port: Number(env.VITE_DEV_PORT) || 5190,
      strictPort: true,
    },
    preview: {
      port: Number(env.VITE_DEV_PORT) || 5190,
    },
    build: {
      target: "es2022",
      sourcemap: false,
      chunkSizeWarningLimit: 1000,
    },
  } satisfies UserConfig;
}

export default defineConfig(createConfig);
