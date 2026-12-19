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
    coverage: {
      provider: "v8",
      reporter: ["text", "json-summary"],
      reportsDirectory: "./coverage",
      include: ["src/**/*.ts"],
      exclude: [
        "src/**/*.test.ts",
        "src/**/__tests__/**",
        "src/**/*.d.ts",
        "src/**/types.ts",
        "src/index.ts",
        "src/designer.ts",
        "src/flow.ts",
      ],
      thresholds: {
        statements: 97,
        branches: 93,
        functions: 98,
        lines: 98,
      },
    },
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
