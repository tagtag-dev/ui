/**
 * 库包共享的 `pack` 默认值。
 *
 * <p>Vite+ 内置 tsdown：`peerDependencies` 默认外部化，入口默认 `src/index.ts`、
 * 产物默认 `esm`，因此这里只保留库构建需要显式开启的项。各包按需覆盖
 * （如 ui 的 `dts.tsc.vue`、多入口与 SFC 构建插件）。
 */
export function libPack() {
  return {
    platform: "neutral" as const,
    publint: true,
    attw: true,
  };
}
