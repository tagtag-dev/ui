/**
 * `@arethetypeswrong/core` 的类型入口直接指向 `.ts` 源码，Vite+ 的 tsdown 选项
 * 又通过 `import("@arethetypeswrong/core")` 引用它，导致类型检查把整棵依赖源码
 * 拉进来并报出大量无关错误。这里只声明 Vite+ 实际用到的类型，配合 tsconfig
 * 的 `paths` 把该依赖挡在门禁之外。
 */
export interface CheckPackageOptions {
  [key: string]: unknown;
}
