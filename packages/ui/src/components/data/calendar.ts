import type { CalendarValue } from "../../ui";

export interface CalendarCell {
  key: string;
  date: Date;
  day: number;
  /** 是否属于当前展示月份。 */
  inMonth: boolean;
  /** 0 = 周日 … 6 = 周六。 */
  weekday: number;
}

export interface CalendarDisabledOptions {
  min?: Date;
  max?: Date;
  disabledDate?: (date: Date) => boolean;
}

/** 去掉时分秒，按本地日期返回副本。 */
export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/** 解析日历值：支持 Date、时间戳、`YYYY-MM-DD` 与可被 Date 解析的字符串。 */
export function toCalendarDate(value: CalendarValue | null | undefined): Date | undefined {
  if (value === null || value === undefined) return undefined;
  let date: Date;
  if (value instanceof Date) {
    date = new Date(value.getTime());
  } else if (typeof value === "number") {
    date = new Date(value);
  } else {
    const matched = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(value.trim());
    date = matched
      ? new Date(Number(matched[1]), Number(matched[2]) - 1, Number(matched[3]))
      : new Date(value);
  }
  if (Number.isNaN(date.getTime())) return undefined;
  return startOfDay(date);
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function isSameMonth(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

export function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function addMonths(date: Date, amount: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + amount, 1);
}

export function addDays(date: Date, amount: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + amount);
}

export function isDateDisabled(date: Date, options: CalendarDisabledOptions = {}): boolean {
  const day = startOfDay(date);
  if (options.min && day.getTime() < startOfDay(options.min).getTime()) return true;
  if (options.max && day.getTime() > startOfDay(options.max).getTime()) return true;
  return Boolean(options.disabledDate?.(day));
}

/** 生成 6 × 7 的日历网格，补齐前后月份日期，周起始可配置。 */
export function buildCalendarDays(viewDate: Date, firstDayOfWeek = 1): CalendarCell[] {
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const first = new Date(year, month, 1);
  const startOffset = (first.getDay() - firstDayOfWeek + 7) % 7;
  const cells: CalendarCell[] = [];
  for (let index = 0; index < 42; index += 1) {
    const date = new Date(year, month, 1 - startOffset + index);
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    cells.push({
      key: `${y}-${m}-${d}`,
      date,
      day: date.getDate(),
      inMonth: date.getMonth() === month,
      weekday: date.getDay(),
    });
  }
  return cells;
}

/** 按 `firstDayOfWeek` 返回 7 个短星期名；Intl 不可用时回退到中文。 */
export function calendarWeekdays(locale = "zh-CN", firstDayOfWeek = 1): string[] {
  const fallback = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
  let formatter: Intl.DateTimeFormat | undefined;
  try {
    formatter = new Intl.DateTimeFormat(locale, { weekday: "short" });
  } catch {
    formatter = undefined;
  }
  return Array.from({ length: 7 }, (_, index) => {
    const weekday = (firstDayOfWeek + index) % 7;
    if (!formatter) return fallback[weekday];
    try {
      // 2024-01-07 是周日，便于按 weekday 偏移取样本。
      return formatter.format(new Date(2024, 0, 7 + weekday));
    } catch {
      return fallback[weekday];
    }
  });
}

/** 月份标题；Intl 不可用时回退到 `YYYY年M月`。 */
export function formatCalendarMonth(date: Date, locale = "zh-CN"): string {
  try {
    return new Intl.DateTimeFormat(locale, { year: "numeric", month: "long" }).format(date);
  } catch {
    return `${date.getFullYear()}年${date.getMonth() + 1}月`;
  }
}
