/** 非有限数（NaN / Infinity）回退到默认值，避免污染后续计算。 */
export function finiteOr(value: number | undefined, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}
