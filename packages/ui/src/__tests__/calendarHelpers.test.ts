import { describe, expect, it } from "vite-plus/test";
import { CalendarDate } from "@internationalized/date";
import {
  buildCalendarDays,
  calendarWeekdays,
  formatCalendarMonth,
  isDateDisabled,
} from "../components/data/calendar";

describe("calendar helpers", () => {
  it("isDateDisabled 支持 min / max 与自定义规则", () => {
    const date = new CalendarDate(2026, 12, 19);
    expect(isDateDisabled(date)).toBe(false);
    expect(isDateDisabled(date, { min: new CalendarDate(2026, 12, 20) })).toBe(true);
    expect(isDateDisabled(date, { max: new CalendarDate(2026, 12, 18) })).toBe(true);
    expect(isDateDisabled(date, { disabledDate: (value) => value.day === 19 })).toBe(true);
    expect(isDateDisabled(date, { disabledDate: () => false })).toBe(false);
  });

  it("buildCalendarDays 生成 42 格并按周起始对齐", () => {
    const cells = buildCalendarDays(new CalendarDate(2026, 12, 15), 1);
    expect(cells).toHaveLength(42);
    expect(cells[0].weekday).toBe(1);
    expect(new Set(cells.map((cell) => cell.key)).size).toBe(42);
    expect(cells.filter((cell) => cell.inMonth)).toHaveLength(31);
    expect(cells.find((cell) => cell.inMonth)?.day).toBe(1);

    const sundayFirst = buildCalendarDays(new CalendarDate(2026, 12, 15), 0);
    expect(sundayFirst[0].weekday).toBe(0);

    expect(buildCalendarDays(new CalendarDate(2026, 12, 15), 7)[0].weekday).toBe(0);
    expect(buildCalendarDays(new CalendarDate(2026, 12, 15), -1)[0].weekday).toBe(6);
    expect(buildCalendarDays(new CalendarDate(2026, 12, 15), Number.NaN)[0].weekday).toBe(1);
  });

  it("buildCalendarDays 正确处理跨年月份", () => {
    const cells = buildCalendarDays(new CalendarDate(2027, 1, 1), 1);
    expect(cells[0].date.toString()).toBe("2026-12-28");
    expect(cells.at(-1)?.date.toString()).toBe("2027-02-07");
    expect(cells.filter((cell) => cell.inMonth)).toHaveLength(31);
  });

  it("calendarWeekdays 与 formatCalendarMonth 正常输出并在 locale 非法时回退", () => {
    expect(calendarWeekdays("zh-CN", 1)).toHaveLength(7);
    expect(calendarWeekdays("en-US", 0)).toHaveLength(7);
    expect(calendarWeekdays("zh-CN", 7)).toEqual(calendarWeekdays("zh-CN", 0));
    expect(calendarWeekdays("zh-CN", Number.NaN)).toEqual(calendarWeekdays("zh-CN", 1));
    expect(formatCalendarMonth(new CalendarDate(2026, 12, 19), "zh-CN")).toContain("2026");

    expect(calendarWeekdays("invalid_locale", 1)).toEqual([
      "周一",
      "周二",
      "周三",
      "周四",
      "周五",
      "周六",
      "周日",
    ]);
    expect(formatCalendarMonth(new CalendarDate(2026, 12, 19), "invalid_locale")).toBe(
      "2026年12月",
    );
  });
});
