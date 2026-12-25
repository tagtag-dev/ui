import { CalendarDate, DateFormatter, getDayOfWeek, startOfMonth } from "@internationalized/date";

export interface CalendarCell {
  key: string;
  date: CalendarDate;
  day: number;
  /** 是否属于当前展示月份。 */
  inMonth: boolean;
  /** 0 = 周日 … 6 = 周六。 */
  weekday: number;
}

export interface CalendarDisabledOptions {
  min?: CalendarDate;
  max?: CalendarDate;
  disabledDate?: (date: CalendarDate) => boolean;
}

const FALLBACK_WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
/** 2024-01-07 是周日，便于按 weekday 偏移取样本。 */
const WEEKDAY_SAMPLE = new CalendarDate(2024, 1, 7);

/** 把周起始归一化到 0–6（周日–周六）；非法值回退到周一。 */
function normalizeFirstDayOfWeek(value: number): number {
  if (!Number.isFinite(value)) return 1;
  return ((Math.trunc(value) % 7) + 7) % 7;
}

/** 生成 6 × 7 的日历网格，补齐前后月份日期，周起始可配置。 */
export function buildCalendarDays(viewDate: CalendarDate, firstDayOfWeek = 1): CalendarCell[] {
  const month = startOfMonth(viewDate);
  const startOffset =
    (getDayOfWeek(month, "en-US", "sun") - normalizeFirstDayOfWeek(firstDayOfWeek) + 7) % 7;
  return Array.from({ length: 42 }, (_, index) => {
    const date = month.add({ days: index - startOffset });
    return {
      key: date.toString(),
      date,
      day: date.day,
      inMonth: date.month === month.month && date.year === month.year,
      weekday: getDayOfWeek(date, "en-US", "sun"),
    };
  });
}

export function isDateDisabled(date: CalendarDate, options: CalendarDisabledOptions = {}): boolean {
  if (options.min && date.compare(options.min) < 0) return true;
  if (options.max && date.compare(options.max) > 0) return true;
  return Boolean(options.disabledDate?.(date));
}

/** 按 `firstDayOfWeek` 返回 7 个短星期名；locale 非法时回退到语言中性的英文缩写。 */
export function calendarWeekdays(locale = "zh-CN", firstDayOfWeek = 1): string[] {
  const start = normalizeFirstDayOfWeek(firstDayOfWeek);
  let formatter: DateFormatter | undefined;
  try {
    formatter = new DateFormatter(locale, { weekday: "short", timeZone: "UTC" });
  } catch {
    formatter = undefined;
  }
  return Array.from({ length: 7 }, (_, index) => {
    const weekday = (start + index) % 7;
    if (!formatter) return FALLBACK_WEEKDAYS[weekday];
    return formatter.format(WEEKDAY_SAMPLE.add({ days: weekday }).toDate("UTC"));
  });
}

/** 月份标题；locale 非法时回退到语言中性的 `YYYY-MM`。 */
export function formatCalendarMonth(date: CalendarDate, locale = "zh-CN"): string {
  try {
    const formatter = new DateFormatter(locale, {
      year: "numeric",
      month: "long",
      timeZone: "UTC",
    });
    return formatter.format(date.toDate("UTC"));
  } catch {
    return `${date.year}-${String(date.month).padStart(2, "0")}`;
  }
}
