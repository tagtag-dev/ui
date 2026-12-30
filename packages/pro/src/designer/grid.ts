import { FORM_GRID_COLUMNS, type DesignField } from "./types";

/** 把跨度归一化为 1–24；`"full"` 视为整行，未设置时默认整行。 */
export function normalizeSpanValue(span: unknown): number {
  if (span === "full") return FORM_GRID_COLUMNS;
  if (typeof span === "number" && Number.isFinite(span) && span > 0) {
    return Math.min(FORM_GRID_COLUMNS, Math.max(1, Math.round(span)));
  }
  return FORM_GRID_COLUMNS;
}

/** 拖拽场景使用的跨度收敛：越界收敛到 1–24，非法输入回退整行。 */
export function clampSpanValue(span: unknown): number {
  if (typeof span !== "number" || !Number.isFinite(span)) return FORM_GRID_COLUMNS;
  return Math.min(FORM_GRID_COLUMNS, Math.max(1, Math.round(span)));
}

/**
 * 解析单个栅格轨道的宽度与步进（步进 = 轨道宽 + 列间距，单位 px）。
 * 窄屏单列等轨道数不为 24 或轨道宽度为 0 时返回 0，表示当前不可拖拽列宽。
 */
export function resolveGridTrackMetrics(
  gridTemplateColumns: string,
  contentWidth: number,
  columnGap: number,
): { trackPx: number; stepPx: number } {
  const gap = Number.isFinite(columnGap) && columnGap > 0 ? columnGap : 0;
  const tracks = gridTemplateColumns.trim().split(/\s+/).filter(Boolean);
  if (tracks.length > 0 && tracks.every((part) => /^\d+(?:\.\d+)?px$/.test(part))) {
    if (tracks.length !== FORM_GRID_COLUMNS) return { trackPx: 0, stepPx: 0 };
    const first = Number.parseFloat(tracks[0]!);
    if (!(first > 0)) return { trackPx: 0, stepPx: 0 };
    return { trackPx: first, stepPx: first + gap };
  }
  if (!Number.isFinite(contentWidth) || contentWidth <= 0) return { trackPx: 0, stepPx: 0 };
  const stepPx = (contentWidth + gap) / FORM_GRID_COLUMNS;
  return { trackPx: Math.max(0, stepPx - gap), stepPx };
}

/**
 * 根据网格解析单格步进（含列间距，单位 px）。
 * 窄屏单列等轨道数不为 24 的情况返回 0，表示当前不可拖拽列宽。
 */
export function resolveGridColumnStepPx(
  gridTemplateColumns: string,
  contentWidth: number,
  columnGap: number,
): number {
  return resolveGridTrackMetrics(gridTemplateColumns, contentWidth, columnGap).stepPx;
}

function gcd(a: number, b: number): number {
  let x = a;
  let y = b;
  while (y !== 0) {
    const next = x % y;
    x = y;
    y = next;
  }
  return x || 1;
}

/** 跨度的比例文案：整行、1/2、2/3 等最简分数。 */
export function spanFractionLabel(span: unknown): string {
  const value = normalizeSpanValue(span);
  if (value === FORM_GRID_COLUMNS) return "整行";
  const divisor = gcd(value, FORM_GRID_COLUMNS);
  return `${value / divisor}/${FORM_GRID_COLUMNS / divisor}`;
}

/** 手柄读屏文案，同时播报跨度、比例与百分比。 */
export function spanAriaValueText(span: unknown): string {
  const value = normalizeSpanValue(span);
  const percent = Math.round((value / FORM_GRID_COLUMNS) * 100);
  return `${value}/${FORM_GRID_COLUMNS}，${spanFractionLabel(value)}，占宽 ${percent}%`;
}

/** 根据起始跨度与水平位移计算目标跨度，自动吸附 1–24 栅格。 */
export function resolveDragSpan(startSpan: unknown, deltaX: number, stepPx: number): number {
  const start = clampSpanValue(startSpan);
  if (!Number.isFinite(deltaX) || !Number.isFinite(stepPx) || stepPx <= 0) return start;
  return clampSpanValue(start + Math.round(deltaX / stepPx));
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
