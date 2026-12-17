import { FORM_GRID_COLUMNS, type DesignField } from "./types";

/** 旧版页面/容器列数（1–4）；其余值视为已经是 24 栅格。 */
function isLegacyColumns(value: unknown): value is 1 | 2 | 3 | 4 {
  return value === 1 || value === 2 || value === 3 || value === 4;
}

function baseColumns(value: unknown): number {
  return isLegacyColumns(value) ? value : FORM_GRID_COLUMNS;
}

/**
 * 把跨度统一换算为 1–24。
 *
 * <p>旧数据（1–4 列）按比例放大：`round(24 × span / columns)`；`"full"` 视为整行；
 * 未设置跨度时旧数据视作 1 列、新数据默认整行。
 */
export function normalizeSpanValue(span: unknown, columns: number): number {
  if (span === "full") return FORM_GRID_COLUMNS;
  const base = baseColumns(columns);
  if (typeof span === "number" && Number.isFinite(span) && span > 0) {
    if (base === FORM_GRID_COLUMNS) {
      return Math.min(FORM_GRID_COLUMNS, Math.max(1, Math.round(span)));
    }
    return Math.min(FORM_GRID_COLUMNS, Math.max(1, Math.round((span * FORM_GRID_COLUMNS) / base)));
  }
  if (base === FORM_GRID_COLUMNS) return FORM_GRID_COLUMNS;
  return Math.max(1, Math.round(FORM_GRID_COLUMNS / base));
}

/**
 * 递归迁移字段跨度并移除容器内部列数。
 *
 * <p>容器自身占用外层列数，子字段使用容器内部栅格；新旧数据都会被归一化为 24 栅格。
 */
export function normalizeGridFields(fields: DesignField[], columns: number): DesignField[] {
  const base = baseColumns(columns);
  return fields.map((field) => {
    const internal = isLegacyColumns(field.columns) ? field.columns : base;
    const { columns: _columns, ...rest } = field;
    const children = field.children
      ? normalizeGridFields(field.children, field.container ? internal : base)
      : undefined;
    return {
      ...rest,
      span: normalizeSpanValue(field.span, base),
      ...(children ? { children } : {}),
    };
  });
}
