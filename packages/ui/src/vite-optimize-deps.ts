import type { Plugin } from "vite";

/** 禁止 Vite 预构建的 `@tagjs/*` 包名。 */
export const TAGTAG_OPTIMIZE_DEPS_EXCLUDE = ["@tagjs/ui", "@tagjs/core", "@tagjs/pro"] as const;

/**
 * 独立安装场景下禁止 Vite 预构建 `@tagjs/*`。
 *
 * <p>`development` 条件把入口指向源码，但优化器会把 `.ts` 入口连同模块级状态
 * （通知队列、消息桥、配置等）内联进各自的预构建包，而模板中的 `.vue` 只能
 * 外部化为源码加载，同一状态模块因此出现两份实例：dev 下 `notifySuccess`
 * 写入预构建包里的队列，宿主组件读的却是源码里的另一份，通知永不渲染。
 * 排除预构建后所有入口与 `.vue` 共享源码模块图，与生产构建的 chunk 共享一致。
 */
export function tagtagOptimizeDeps(): Plugin {
  return {
    name: "tagtag:optimize-deps",
    apply: "serve",
    config: () => ({
      optimizeDeps: {
        exclude: [...TAGTAG_OPTIMIZE_DEPS_EXCLUDE],
      },
    }),
  };
}
