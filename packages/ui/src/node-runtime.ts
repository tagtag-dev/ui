/**
 * 构建期用到的 Node 内置模块。
 *
 * <p>通过 `process.getBuiltinModule` 取模块，避免为纯工具引入 `@types/node`；
 * 仅在 Vite 插件与组件解析器中执行，不会进入浏览器运行时。
 */
export interface NodeFs {
  existsSync: (path: string) => boolean;
  readFileSync: (path: string, encoding: string) => string;
  realpathSync: (path: string) => string;
}

export interface NodeUrl {
  fileURLToPath: (url: URL) => string;
}

export interface NodePath {
  dirname: (path: string) => string;
  join: (...paths: string[]) => string;
}

const node = (
  globalThis as unknown as {
    process: { getBuiltinModule: (id: string) => unknown };
  }
).process;

export const nodeFs = node.getBuiltinModule("node:fs") as NodeFs;
export const nodeUrl = node.getBuiltinModule("node:url") as NodeUrl;
export const nodePath = node.getBuiltinModule("node:path") as NodePath;
