/**
 * 日期粒度工具：日 / 月 / 季 / 年之间的解析、格式化与区间换算。
 *
 * <p>对外统一使用字符串：`YYYY-MM-DD`、`YYYY-MM`、`YYYY-Q1`、`YYYY`；
 * 内部转换为 `CalendarDate` 供日历与约束比较使用。
 */
import { CalendarDate } from "@internationalized/date";
import type { DateGranularity } from "../../ui";

export interface PeriodParts {
  year: number;
  month?: number;
  day?: number;
  quarter?: number;
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

function lastDayOfMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

/** 按粒度收敛字段，避免返回值携带与粒度无关的字段。 */
function pickParts(
  year: number,
  month: number,
  day: number,
  granularity: DateGranularity,
): PeriodParts {
  if (granularity === "year") return { year };
  if (granularity === "quarter") return { year, quarter: Math.floor((month - 1) / 3) + 1 };
  if (granularity === "month") return { year, month };
  return { year, month, day };
}

/** 解析任意粒度的日期字符串（或 `Date` / `CalendarDate`）；非法值返回 null。 */
export function parsePeriod(value: unknown, granularity: DateGranularity): PeriodParts | null {
  if (!value) return null;
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;
    return pickParts(value.getFullYear(), value.getMonth() + 1, value.getDate(), granularity);
  }
  if (typeof value === "object" && "year" in value && "month" in value && "day" in value) {
    const date = value as { year: number; month: number; day: number };
    return pickParts(date.year, date.month, date.day, granularity);
  }
  if (typeof value !== "string") return null;
  const text = value.trim();
  if (granularity === "year") {
    const match = /^(\d{4})(?:-|$)/.exec(text);
    return match ? { year: Number(match[1]) } : null;
  }
  if (granularity === "quarter") {
    const explicit = /^(\d{4})-Q([1-4])(?:-|$)/i.exec(text);
    if (explicit) return { year: Number(explicit[1]), quarter: Number(explicit[2]) };
    const fromDate = /^(\d{4})-(\d{2})(?:-|$)/.exec(text);
    if (!fromDate) return null;
    const month = Number(fromDate[2]);
    if (month < 1 || month > 12) return null;
    return { year: Number(fromDate[1]), quarter: Math.floor((month - 1) / 3) + 1 };
  }
  if (granularity === "month") {
    const match = /^(\d{4})-(\d{2})(?:-|$)/.exec(text);
    if (!match) return null;
    const month = Number(match[2]);
    if (month < 1 || month > 12) return null;
    return { year: Number(match[1]), month };
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:$|T)/.exec(text);
  if (!match) return null;
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > lastDayOfMonth(Number(match[1]), month)) {
    return null;
  }
  return { year: Number(match[1]), month, day };
}

/** 将解析后的片段格式化为对应粒度的字符串。 */
export function formatPeriod(parts: PeriodParts, granularity: DateGranularity): string {
  const year = String(parts.year).padStart(4, "0");
  if (granularity === "year") return year;
  if (granularity === "quarter") return `${year}-Q${parts.quarter ?? 1}`;
  if (granularity === "month") return `${year}-${pad(parts.month ?? 1)}`;
  return `${year}-${pad(parts.month ?? 1)}-${pad(parts.day ?? 1)}`;
}

/** 把任意输入归一化成对应粒度的字符串；非法值返回空串。 */
export function normalizePeriod(value: unknown, granularity: DateGranularity): string {
  const parts = parsePeriod(value, granularity);
  if (!parts) return "";
  return formatPeriod(parts, granularity);
}

/** 计算片段对应的起止 `CalendarDate`（闭区间，按本地日历计算月末 / 季末）。 */
export function periodBounds(
  parts: PeriodParts,
  granularity: DateGranularity,
): { start: CalendarDate; end: CalendarDate } {
  if (granularity === "year") {
    return {
      start: new CalendarDate(parts.year, 1, 1),
      end: new CalendarDate(parts.year, 12, 31),
    };
  }
  if (granularity === "quarter") {
    const quarter = parts.quarter ?? 1;
    const startMonth = (quarter - 1) * 3 + 1;
    const endMonth = startMonth + 2;
    return {
      start: new CalendarDate(parts.year, startMonth, 1),
      end: new CalendarDate(parts.year, endMonth, lastDayOfMonth(parts.year, endMonth)),
    };
  }
  const month = parts.month ?? 1;
  if (granularity === "day") {
    const day = new CalendarDate(parts.year, month, parts.day ?? 1);
    return { start: day, end: day };
  }
  return {
    start: new CalendarDate(parts.year, month, 1),
    end: new CalendarDate(parts.year, month, lastDayOfMonth(parts.year, month)),
  };
}

/** 按起始日期比较两个片段：小于返回 -1，等于返回 0，大于返回 1。 */
export function comparePeriodParts(a: PeriodParts, b: PeriodParts): number {
  if (a.year !== b.year) return a.year - b.year;
  const monthA = a.month ?? (a.quarter ? (a.quarter - 1) * 3 + 1 : 1);
  const monthB = b.month ?? (b.quarter ? (b.quarter - 1) * 3 + 1 : 1);
  if (monthA !== monthB) return monthA - monthB;
  return (a.day ?? 1) - (b.day ?? 1);
}

/** 判断某片段是否超出 min / max 约束。 */
export function isPeriodOutOfRange(
  parts: PeriodParts,
  granularity: DateGranularity,
  min?: string | Date,
  max?: string | Date,
): boolean {
  const minParts = parsePeriod(min, granularity);
  const maxParts = parsePeriod(max, granularity);
  if (minParts && comparePeriodParts(parts, minParts) < 0) return true;
  if (maxParts && comparePeriodParts(parts, maxParts) > 0) return true;
  return false;
}

/** 月份短标签（1–12），按当前 UI 语言输出。 */
export function monthLabels(locale: string): string[] {
  const formatter = new Intl.DateTimeFormat(locale === "en-US" ? "en-US" : "zh-CN", {
    month: "short",
  });
  return Array.from({ length: 12 }, (_, index) => formatter.format(new Date(2024, index, 1)));
}
