/** 数字格式化与缓动：供 `CountTo` / `Statistic` 复用，纯函数便于单测。 */

/** 按精度与自定义千分位分隔符格式化数字（负数符号保留）。 */
export function formatNumber(value: number, precision = 0, separator = ","): string {
  if (!Number.isFinite(value)) return "";
  const digits = Number.isFinite(precision) ? Math.min(100, Math.max(0, Math.trunc(precision))) : 0;
  const fixed = Math.abs(value).toFixed(digits);
  const [integer, fraction] = fixed.split(".");
  const grouped = integer.replace(/\B(?=(\d{3})+(?!\d))/g, separator);
  const sign = value < 0 ? "-" : "";
  return fraction ? `${sign}${grouped}.${fraction}` : `${sign}${grouped}`;
}

/** 指数缓出：起步快、结尾稳，适合数字滚动。 */
export function easeOutExpo(progress: number): number {
  if (progress <= 0) return 0;
  if (progress >= 1) return 1;
  return 1 - 2 ** (-10 * progress);
}

/** 线性插值。 */
export function interpolate(from: number, to: number, progress: number): number {
  return from + (to - from) * progress;
}
