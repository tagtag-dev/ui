/**
 * `Descriptions` 的类名映射与计算：字面量常量避免 Tailwind v4 漏产，
 * 纯函数便于单测，组件只负责渲染。
 */

/** 响应式列数 → `sm` 断点列类。 */
export const DESCRIPTIONS_COLUMNS = {
  1: "sm:grid-cols-1",
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-3",
  4: "sm:grid-cols-4",
} as const;

export type DescriptionsColumns = keyof typeof DESCRIPTIONS_COLUMNS;

/** 跨列数 → `sm` 断点跨列类。 */
export const DESCRIPTIONS_SPAN = {
  1: "sm:col-span-1",
  2: "sm:col-span-2",
  3: "sm:col-span-3",
  4: "sm:col-span-4",
} as const;

/** 栅格类：描边样式用 `gap-px` + 底色分隔，普通样式用间距。 */
export function descriptionsGridClass(columns: DescriptionsColumns, bordered: boolean): string[] {
  const cols = DESCRIPTIONS_COLUMNS[columns] ?? DESCRIPTIONS_COLUMNS[2];
  return bordered
    ? ["grid gap-px overflow-hidden rounded-lg border border-default bg-accented", cols]
    : ["grid gap-x-4 gap-y-3", cols];
}

/** 单项跨列类：`span > 1` 才生效，其余返回空串。 */
export function descriptionsSpanClass(span?: number): string {
  if (!span || span <= 1) return "";
  return DESCRIPTIONS_SPAN[span as DescriptionsColumns] ?? "";
}
