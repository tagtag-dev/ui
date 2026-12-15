/**
 * 构建期用到的 Node 内置模块。
 *
 * <p>通过 `process.getBuiltinModule` 取模块，避免为纯工具引入 `@types/node`；
 * 仅在 Vite 插件（如虚拟脚本文件系统桥）中执行，不会进入浏览器运行时。
 */
export interface NodeFs {
  existsSync: (path: string) => boolean;
  readFileSync: (path: string, encoding: string) => string;
  realpathSync: (path: string) => string;
}

const node = (
  globalThis as unknown as {
    process: { getBuiltinModule: (id: string) => unknown };
  }
).process;

export const nodeFs = node.getBuiltinModule("node:fs") as NodeFs;
