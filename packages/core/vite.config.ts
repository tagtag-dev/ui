import { defineConfig } from "vite-plus";
import { libPack } from "../../tooling/pack";

export default defineConfig({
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
        "src/__tests__/**",
        "src/**/*.d.ts",
        "src/demo.ts",
        "src/types.ts",
        "src/index.ts",
        "src/theme.ts",
      ],
      thresholds: {
        statements: 52,
        branches: 45,
        functions: 49,
        lines: 54,
      },
    },
  },
  pack: {
    ...libPack(),
    entry: {
      index: "src/index.ts",
      demo: "src/demo.ts",
    },
  },
});
