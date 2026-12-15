import { COMPONENTS } from "./components-manifest.ts";

export interface TagtagComponentResolver {
  (name: string): { name: string; from: string } | undefined;
}

/** 发布包名：解析结果统一走包入口，由宿主的条件导出选择源码或产物。 */
const PACKAGE_NAME = "@tagjs/ui";

const COMPONENT_NAMES = new Set(COMPONENTS.map((entry) => entry.name));

/**
 * 创建 `Tag*` 组件解析器。
 *
 * <p>只认领前缀，不设置全局 `prefix`，不影响宿主自己的组件命名；
 * 解析表直接读取 `components-manifest.ts`（与根入口同源，不再正则解析
 * `index.ts` 源码）。返回包名 + 具名导出，使自动导入与显式 import 共用同一模块实例。
 */
export function createTagtagResolver(prefix = "Tag"): TagtagComponentResolver {
  const activePrefix = prefix || "Tag";
  return (name) => {
    if (!name.startsWith(activePrefix)) return;
    const exportName = name.slice(activePrefix.length);
    if (!COMPONENT_NAMES.has(exportName)) return;
    return { name: exportName, from: PACKAGE_NAME };
  };
}
