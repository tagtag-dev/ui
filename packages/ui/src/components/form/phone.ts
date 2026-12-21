/** 中国大陆手机号默认位数。 */
export const PHONE_LENGTH = 11;

/** 只保留数字，可选截断到最大位数；非有限或非正数上限视为不限制。 */
export function digitsOnly(value: string | number | null | undefined, maxLength?: number): string {
  const digits = String(value ?? "").replace(/\D/g, "");
  if (maxLength === undefined || !Number.isFinite(maxLength) || maxLength <= 0) return digits;
  return digits.slice(0, Math.floor(maxLength));
}

/** 移除国家码 / 空格 / 连字符等，归一为纯数字（13 位且以 86 开头时去掉 86）。 */
export function normalizePhone(value: string | number | null | undefined): string {
  let digits = digitsOnly(value);
  if (digits.length === 13 && digits.startsWith("86")) digits = digits.slice(2);
  return digits;
}

/** 中国大陆手机号校验（1 开头，第二位 3–9，共 11 位）。 */
export function isChinaMobile(value: string | number | null | undefined): boolean {
  return /^1[3-9]\d{9}$/.test(normalizePhone(value));
}

/** 按 3-4-4 分组展示（不足位时按已有位数分组）。 */
export function formatChinaPhone(value: string | number | null | undefined): string {
  const digits = digitsOnly(value, PHONE_LENGTH);
  if (!digits) return "";
  const parts = [digits.slice(0, 3), digits.slice(3, 7), digits.slice(7, 11)].filter(Boolean);
  return parts.join(" ");
}
