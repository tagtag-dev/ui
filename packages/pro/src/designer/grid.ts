import { FORM_GRID_COLUMNS, type DesignField } from "./types";

/** 把跨度归一化为 1–24；`"full"` 视为整行，未设置时默认整行。 */
export function normalizeSpanValue(span: unknown): number {
  if (span === "full") return FORM_GRID_COLUMNS;
  if (typeof span === "number" && Number.isFinite(span) && span > 0) {
    return Math.min(FORM_GRID_COLUMNS, Math.max(1, Math.round(span)));
  }
  return FORM_GRID_COLUMNS;
}

/** 递归归一化字段跨度并移除容器内部列数。 */
export function normalizeGridFields(fields: DesignField[]): DesignField[] {
  return fields.map((field) => {
    const { columns: _columns, ...rest } = field;
    const children = field.children ? normalizeGridFields(field.children) : undefined;
    return {
      ...rest,
      span: normalizeSpanValue(field.span),
      ...(children ? { children } : {}),
    };
  });
}
