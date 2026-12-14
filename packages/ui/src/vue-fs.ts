import { nodeFs } from "./node-runtime.ts";

/** 供 `@vitejs/plugin-vue` 的 `script.fs` 使用，解析跨文件 `defineProps<导入类型>()`。 */
export const vueScriptFs = {
  fileExists: (file: string) => nodeFs.existsSync(file),
  readFile: (file: string) => {
    try {
      return nodeFs.readFileSync(file, "utf-8");
    } catch {
      return undefined;
    }
  },
  realpath: (file: string) => nodeFs.realpathSync(file),
};
