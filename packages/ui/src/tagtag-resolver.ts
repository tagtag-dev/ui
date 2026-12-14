import { nodeFs } from "./node-runtime.ts";

export interface TagtagComponentResolver {
  (name: string): { name: string; from: string } | undefined;
}

/** 发布包名：解析结果统一走包入口，由宿主的条件导出选择源码或产物。 */
const PACKAGE_NAME = "@tagtag/ui";

/** 匹配 `index.ts` 的默认导出别名，允许跨行书写与相对路径。 */
const EXPORT_RE = /export\s*\{\s*default\s+as\s+([\w$]+)\s*\}\s*from\s*["'](\.{1,2}\/[^"']+)["']/g;

/** 读取 `index.ts` 的公开导出名，自动导入面与对外 API 完全一致。 */
function readExports(indexFile: string): Set<string> {
  const names = new Set<string>();
  try {
    for (const [, name] of nodeFs.readFileSync(indexFile, "utf-8").matchAll(EXPORT_RE)) {
      if (name) names.add(name);
    }
  } catch {
    // 入口缺失时降级为空表，不中断宿主构建。
  }
  return names;
}

/**
 * 创建 `Tag*` 组件解析器。
 *
 * <p>只认领前缀，不设置全局 `prefix`，不影响宿主自己的组件命名；
 * 解析表来自 `@tagtag/ui` 的公开导出，内部组件不会被自动导入。
 * 返回包名 + 具名导出，使自动导入与显式 import 共用同一模块实例。
 */
export function createTagtagResolver(indexFile: string, prefix = "Tag"): TagtagComponentResolver {
  const activePrefix = prefix || "Tag";
  let names: Set<string> | undefined;

  return (name) => {
    if (!name.startsWith(activePrefix)) return;
    names ??= readExports(indexFile);
    const exportName = name.slice(activePrefix.length);
    if (!names.has(exportName)) return;
    return { name: exportName, from: PACKAGE_NAME };
  };
}
