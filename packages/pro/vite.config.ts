import { defineConfig, lazyPlugins } from "vite-plus";
import Vue from "@vitejs/plugin-vue";
import VuePack from "unplugin-vue/rolldown";
import { libPack } from "../../tooling/pack";

export default defineConfig({
  plugins: [Vue()],
  resolve: { dedupe: ["vue", "vue-router", "pinia"] },
  test: {
    include: ["src/**/*.test.ts"],
    environment: "node",
  },
  pack: {
    ...libPack(),
    unbundle: true,
    minify: true,
    deps: { dts: { neverBundle: true } },
    entry: {
      index: "src/index.ts",
      designer: "src/designer.ts",
      flow: "src/flow.ts",
    },
    dts: { tsc: { vue: true } },
    attw: { ignoreRules: ["no-resolution"] },
    plugins: lazyPlugins(() => [VuePack({ isProduction: true })]),
  },
});
