/**
 * 字典注册表：把 `name → 选项数组` 集中登记，供 `DictSelect` 按名引用。
 *
 * <p>与业务无关：宿主在启动时 `registerDict`/`registerDicts` 注册自己的数据字典，
 * 组件只按名取选项；未注册时返回空数组，不抛错。
 */
import type { DictOption, DictSource } from "../../ui";

const registry = new Map<string, DictOption[]>();

/** 注册（或覆盖）一个字典。 */
export function registerDict(name: string, options: DictOption[]): void {
  registry.set(name, options);
}

/** 批量注册字典。 */
export function registerDicts(table: Record<string, DictOption[]>): void {
  for (const [name, options] of Object.entries(table)) registry.set(name, options);
}

/** 字典是否已注册。 */
export function hasDict(name: string): boolean {
  return registry.has(name);
}

/** 按名取字典选项（未注册返回空数组）。 */
export function getDict(name: string): DictOption[] {
  return registry.get(name) ?? [];
}

/** 列出已注册的字典名。 */
export function listDicts(): string[] {
  return [...registry.keys()];
}

/** 清空注册表（主要供测试与热重载）。 */
export function clearDicts(): void {
  registry.clear();
}

/** 解析字典来源：数组原样返回，字符串按名查找，空值返回空数组。 */
export function resolveDict(source: DictSource | null | undefined): DictOption[] {
  if (!source) return [];
  if (Array.isArray(source)) return source;
  return getDict(source);
}
