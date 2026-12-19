import { defineConfig } from "vite-plus";

// 仓库级工具链配置：格式化 + lint + 任务缓存。各子包只保留自己的构建配置。
export default defineConfig({
  defaultPackage: {
    dev: "./apps/admin",
    build: "./apps/admin",
    preview: "./apps/admin",
  },
  staged: {
    "**/*.{ts,tsx,vue,js,mjs,cjs,json,md}": "vp check --fix",
  },
  fmt: {
    // 生成文件由 unplugin 输出，格式不可控且会被覆盖，不参与格式化门禁。
    ignorePatterns: [
      "**/auto-imports.d.ts",
      "**/components.d.ts",
      "docs/API.md",
      "docs/API-PRO.md",
      "apps/docs/src/data/api.generated.ts",
      "apps/docs/src/data/pro-api.generated.ts",
      "**/.nuxt/**",
      "**/.output/**",
      "**/.data/**",
      // 完整示例与轻量模板是独立项目快照，依赖安装与模块解析不在仓库上下文，仓库门禁不检查。
      "packages/cli/templates/**",
      "examples/**",
      ".playwright-cli/**",
      "test-results/**",
      "playwright-report/**",
    ],
  },
  lint: {
    ignorePatterns: ["packages/cli/templates/**", "examples/**"],
    jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
    rules: { "vite-plus/prefer-vite-plus-imports": "error" },
    options: { typeAware: true, typeCheck: true },
  },
  run: {
    cache: true,
  },
});
