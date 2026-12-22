/**
 * 日期 / 时间字符串与 `@internationalized/date` 对象之间的转换工具。
 *
 * <p>组件对外统一使用字符串（`YYYY-MM-DD`、`HH:mm`、`YYYY-MM-DDTHH:mm`），
 * 内部再转成 `CalendarDate` / `Time` / `CalendarDateTime` 交给 Nuxt UI 原语。
 */
import {
  CalendarDate,
  CalendarDateTime,
  parseDate,
  parseTime,
  type Time,
} from "@internationalized/date";

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

/**
 * 日期分段输入使用的展示 locale。
 * `en-CA` 的日期分段固定为 `YYYY-MM-DD`（连字符），且分段占位文案回落到
 * 英文 `yyyy` / `mm` / `dd`（`sv-SE` 会显示瑞典语 `åååå`），
 * 与国内主流组件库（Ant Design / Element Plus 等）默认格式一致，避免中文环境下的 `/`。
 *
 * <p>带时间的输入需同时传入 `:hour-cycle="24"`，保持 24 小时制（`en-CA` 默认 12 小时制）。
 */
export const DATE_INPUT_LOCALE = "en-CA";

/**
 * 日期分段（年 / 月 / 日）的紧凑外观。
 *
 * <p>Nuxt UI 默认给每段固定宽度、并在段间留 `gap`，渲染成 `2026 - 12 - 22`
 * 会显得松散；这里让各段宽度贴合内容并去掉段间距，得到与主流组件库一致的
 * `2026-12-22`。
 */
export const DATE_SEGMENT_UI = {
  base: "gap-0",
  segment: "data-[segment=year]:w-auto data-[segment=month]:w-auto data-[segment=day]:w-auto",
} as const;

/** 时间分段（时 / 分 / 秒）的紧凑外观：去掉固定宽度与段间距，得到 `14:30`。 */
export const TIME_SEGMENT_UI = {
  base: "gap-0",
  segment: "not-data-[segment=literal]:w-auto",
} as const;

/**
 * 日期时间分段的紧凑外观：日期部分贴合内容；`en-CA` 的日期与时间之间是
 * `", "` 字面量，模板 `trim()` 会去掉空格。这里隐藏该逗号并给小时段补
 * `ms-1`，得到空格分隔的 `2026-12-22 10:15`。
 */
export const DATETIME_SEGMENT_UI = {
  base: "gap-0",
  segment:
    "data-[segment=year]:w-auto data-[segment=month]:w-auto data-[segment=day]:w-auto data-[segment=hour]:ms-1 [&:has(+[data-segment=hour])]:hidden",
} as const;

function dateFromLocal(value: Date): string {
  return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`;
}

/** 把 `YYYY-MM-DD` / `Date` / `DateValue` 转成 `CalendarDate`；非法值返回 null。 */
export function toCalendarDate(value: unknown): CalendarDate | null {
  if (!value) return null;
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;
    return new CalendarDate(value.getFullYear(), value.getMonth() + 1, value.getDate());
  }
  if (typeof value === "object" && "year" in value && "month" in value && "day" in value) {
    const date = value as { year: number; month: number; day: number };
    return new CalendarDate(date.year, date.month, date.day);
  }
  if (typeof value !== "string") return null;
  const text = value.trim().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return null;
  try {
    return parseDate(text);
  } catch {
    return null;
  }
}

/** 把 `DateValue` / `Date` / 字符串归一化成 `YYYY-MM-DD`；非法值返回空串。 */
export function toDateString(value: unknown): string {
  if (!value) return "";
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? "" : dateFromLocal(value);
  }
  if (typeof value === "object" && "year" in value && "month" in value && "day" in value) {
    const date = value as { year: number; month: number; day: number };
    return `${String(date.year).padStart(4, "0")}-${pad(date.month)}-${pad(date.day)}`;
  }
  if (typeof value !== "string") return "";
  const text = value.slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(text) ? text : "";
}

/** 把 `HH:mm` / `YYYY-MM-DDTHH:mm` / `Time` 转成 `Time`；非法值返回 null。 */
export function toTime(value: unknown): Time | null {
  if (!value) return null;
  if (typeof value === "object" && "hour" in value && "minute" in value) {
    const time = value as { hour: number; minute: number };
    return parseTime(`${pad(time.hour)}:${pad(time.minute)}`);
  }
  if (typeof value !== "string") return null;
  const text = value.trim();
  const part = text.includes("T")
    ? text.slice(11, 16)
    : text.includes(" ")
      ? text.slice(11, 16)
      : text.slice(0, 5);
  if (!/^\d{2}:\d{2}$/.test(part)) return null;
  try {
    return parseTime(part);
  } catch {
    return null;
  }
}

/** 把 `Time` / 字符串归一化成 `HH:mm`；非法值返回空串。 */
export function toTimeString(value: unknown): string {
  if (!value) return "";
  if (typeof value === "object" && "hour" in value && "minute" in value) {
    const time = value as { hour: number; minute: number };
    return `${pad(time.hour)}:${pad(time.minute)}`;
  }
  if (typeof value !== "string") return "";
  const text = value.trim();
  const part = text.includes("T")
    ? text.slice(11, 16)
    : text.includes(" ")
      ? text.slice(11, 16)
      : text.slice(0, 5);
  return /^\d{2}:\d{2}$/.test(part) ? part : "";
}

/** 把 `YYYY-MM-DD[ T]HH:mm` 或 `Date` 转成 `CalendarDateTime`；非法值返回 null。 */
export function toCalendarDateTime(value: unknown): CalendarDateTime | null {
  if (!value) return null;
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;
    return new CalendarDateTime(
      value.getFullYear(),
      value.getMonth() + 1,
      value.getDate(),
      value.getHours(),
      value.getMinutes(),
    );
  }
  if (typeof value === "object" && "year" in value && "month" in value && "day" in value) {
    const dateTime = value as {
      year: number;
      month: number;
      day: number;
      hour?: number;
      minute?: number;
    };
    const hour = Number.isFinite(dateTime.hour) ? (dateTime.hour as number) : 0;
    const minute = Number.isFinite(dateTime.minute) ? (dateTime.minute as number) : 0;
    return new CalendarDateTime(
      dateTime.year,
      dateTime.month,
      dateTime.day,
      Math.min(23, Math.max(0, hour)),
      Math.min(59, Math.max(0, minute)),
    );
  }
  if (typeof value !== "string") return null;
  const text = value.trim();
  const date = toCalendarDate(text.slice(0, 10));
  if (!date) return null;
  const time = toTime(text) ?? parseTime("00:00");
  return new CalendarDateTime(date.year, date.month, date.day, time.hour, time.minute);
}

/** 把 `CalendarDateTime` / 字符串归一化成 `YYYY-MM-DDTHH:mm` 或空格分隔格式。 */
export function toDateTimeString(value: unknown, separator: "T" | " " = "T"): string {
  const dateTime = toCalendarDateTime(value);
  if (!dateTime) return "";
  return `${dateTime.year}-${pad(dateTime.month)}-${pad(dateTime.day)}${separator}${pad(
    dateTime.hour,
  )}:${pad(dateTime.minute)}`;
}
