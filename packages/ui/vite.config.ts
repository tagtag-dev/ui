import { defineConfig, lazyPlugins } from "vite-plus";
import Vue from "@vitejs/plugin-vue";
import Components from "unplugin-vue-components/rolldown";
import VuePack from "unplugin-vue/rolldown";
import ui from "./src/vite.ts";
import { libPack } from "../../tooling/pack";

/**
 * 库构建时把模板中的 `U*` 原语解析为真实导入，而不是留到运行时 `resolveComponent`。
 *
 * <p>宿主侧由 `@nuxt/ui/vite` 负责 Vue 模板的自动导入；但库产物会先编译成渲染函数，
 * 宿主的自动导入无法介入，只能在库构建阶段完成。这里返回包路径而非绝对路径，
 * 让 `@nuxt/ui` 继续外部化，避免把整套原语打进库产物。
 */
function nuxtUiResolver(name: string) {
  if (!/^U[A-Z]/.test(name)) return;
  if (name === "UIcon") {
    return { name: "default", from: "@nuxt/ui/runtime/vue/components/Icon.vue" };
  }
  return { name: "default", from: `@nuxt/ui/components/${name.slice(1)}.vue` };
}

export default defineConfig({
  // 顶层插件只在 `vp test` 等 dev-server 场景生效：`vp pack` 走下面的 `pack.plugins`。
  // 测试需要真实的 Nuxt UI 原语（`#build/ui/*` 与 `#imports` 由 `@nuxt/ui/vite` 提供）。
  plugins: [Vue(), ui()],
  // pinia / vue-router 通过 @tagjs/core 间接引入，去重保证测试与宿主只有一份运行时。
  resolve: { dedupe: ["vue", "vue-router", "pinia"] },
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: "unit",
          environment: "happy-dom",
          include: ["src/**/*.test.ts"],
          setupFiles: ["./src/__tests__/setup.ts"],
          server: { deps: { inline: [/@nuxt\/ui/] } },
        },
      },
    ],
    coverage: {
      provider: "v8",
      reporter: ["text", "json-summary"],
      reportsDirectory: "./coverage",
      include: ["src/**/*.{ts,vue}"],
      exclude: [
        "src/**/*.test.ts",
        "src/__tests__/**",
        "src/entries/**",
        "src/**/*.d.ts",
        "src/locales/**",
        // 仅 Node 侧使用的入口，happy-dom 单测不覆盖，由示例构建与发布包校验把关。
        "src/nuxt.ts",
        "src/vite.ts",
        "src/vue-fs.ts",
        "src/node-runtime.ts",
      ],
      thresholds: {
        statements: 85,
        branches: 80,
        functions: 84,
        lines: 88,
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
      shell: "src/entries/shell.ts",
      design: "src/entries/design.ts",
      feedback: "src/entries/feedback.ts",
      form: "src/entries/form.ts",
      data: "src/entries/data.ts",
      layout: "src/entries/layout.ts",
      nav: "src/entries/nav.ts",
      permission: "src/entries/permission.ts",
      vite: "src/vite.ts",
      "vue-plugin": "src/vue-plugin.ts",
      vue: "src/vue.ts",
      nuxt: "src/nuxt.ts",
      locale: "src/locale.ts",
      chart: "src/chart.ts",
    },
    dts: { tsc: { vue: true } },
    attw: { ignoreRules: ["no-resolution"] },
    plugins: lazyPlugins(() => [
      VuePack({ isProduction: true }),
      Components({ dts: false, dirs: [], resolvers: [nuxtUiResolver] }),
    ]),
  },
});
