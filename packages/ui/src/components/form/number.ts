import type { NumberRange } from "../../ui";

/** 归一化小数位到 Intl / 四舍五入支持的 0..20；非法值回退默认精度。 */
export function normalizePrecision(precision: number): number {
  if (!Number.isFinite(precision)) return 2;
  return Math.min(20, Math.max(0, Math.trunc(precision)));
}

/** 按指定小数位四舍五入（先放大再取整，规避常见浮点误差）。 */
export function roundTo(value: number, precision = 2): number {
  if (!Number.isFinite(value)) return value;
  const factor = 10 ** normalizePrecision(precision);
  return Math.round(value * factor) / factor;
}

/** 把数值收敛到 [min, max] 区间；`undefined` 或非有限边界表示该端不限制。 */
export function clampNumber(value: number, min?: number, max?: number): number {
  let next = value;
  if (min !== undefined && Number.isFinite(min) && next < min) next = min;
  if (max !== undefined && Number.isFinite(max) && next > max) next = max;
  return next;
}

/** 解析用户输入的金额文本：允许千分位、货币符号、负号与前导零。 */
export function parseAmount(text: string): number | null {
  const cleaned = text.replace(/[^\d.-]/g, "");
  if (!cleaned || cleaned === "-" || cleaned === "." || cleaned === "-.") return null;
  const value = Number(cleaned);
  return Number.isFinite(value) ? value : null;
}

/** 把金额格式化为带千分位的展示文本；空值返回空字符串。 */
export function formatAmount(value: number | null | undefined, precision = 2): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return "";
  const digits = normalizePrecision(precision);
  return new Intl.NumberFormat("zh-CN", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

/** 编辑态使用的纯数字文本（不带千分位），空值返回空字符串。 */
export function plainNumber(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return "";
  return String(value);
}

/** 字符串/数字统一转成可空数值，空串与非法值都收敛为 `null`。 */
export function toNullableNumber(value: string | number | null | undefined): number | null {
  if (value === null || value === undefined || value === "") return null;
  const parsed = typeof value === "number" ? value : parseAmount(value);
  if (parsed === null || !Number.isFinite(parsed)) return null;
  return parsed;
}

/** 归一化区间对象，补齐缺失字段并去掉非法值。 */
export function normalizeRange(range: Partial<NumberRange> | null | undefined): NumberRange {
  return {
    min: toNullableNumber(range?.min),
    max: toNullableNumber(range?.max),
  };
}

/** 空区间。 */
export function emptyNumberRange(): NumberRange {
  return { min: null, max: null };
}
