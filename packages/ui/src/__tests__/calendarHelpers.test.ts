import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import {
  addDays,
  addMonths,
  buildCalendarDays,
  calendarWeekdays,
  formatCalendarMonth,
  isDateDisabled,
  isSameDay,
  isSameMonth,
  startOfDay,
  startOfMonth,
  toCalendarDate,
} from "../components/data/calendar";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("calendar helpers", () => {
  it("toCalendarDate 解析日期对象、时间戳与字符串", () => {
    expect(toCalendarDate(null)).toBeUndefined();
    expect(toCalendarDate(undefined)).toBeUndefined();

    const source = new Date(2026, 11, 19, 15, 30);
    const copy = toCalendarDate(source);
    expect(copy?.getTime()).toBe(new Date(2026, 11, 19).getTime());
    expect(copy).not.toBe(source);

    expect(toCalendarDate(new Date(2026, 0, 2).getTime())?.getDate()).toBe(2);
    expect(toCalendarDate("2026-12-19")?.getMonth()).toBe(11);
    expect(toCalendarDate("2026-12-19T10:00:00")?.getDate()).toBe(19);
    expect(toCalendarDate("not-a-date")).toBeUndefined();
    expect(toCalendarDate(new Date(Number.NaN))).toBeUndefined();
  });

  it("startOfDay / startOfMonth / addMonths / addDays 与比较", () => {
    const date = new Date(2026, 11, 19, 8, 9, 10);
    expect(startOfDay(date).getHours()).toBe(0);
    expect(startOfMonth(date).getDate()).toBe(1);
    expect(addMonths(date, 1).getMonth()).toBe(0);
    expect(addMonths(date, 1).getFullYear()).toBe(2027);
    expect(addDays(date, -19).getDate()).toBe(30);
    expect(isSameDay(date, new Date(2026, 11, 19))).toBe(true);
    expect(isSameDay(date, new Date(2026, 11, 20))).toBe(false);
    expect(isSameMonth(date, new Date(2026, 11, 1))).toBe(true);
    expect(isSameMonth(date, new Date(2026, 10, 1))).toBe(false);
  });

  it("isDateDisabled 支持 min / max 与自定义规则", () => {
    const date = new Date(2026, 11, 19);
    expect(isDateDisabled(date)).toBe(false);
    expect(isDateDisabled(date, { min: new Date(2026, 11, 20) })).toBe(true);
    expect(isDateDisabled(date, { max: new Date(2026, 11, 18) })).toBe(true);
    expect(isDateDisabled(date, { disabledDate: (value) => value.getDate() === 19 })).toBe(true);
    expect(isDateDisabled(date, { disabledDate: () => false })).toBe(false);
  });

  it("buildCalendarDays 生成 42 格并按周起始对齐", () => {
    const cells = buildCalendarDays(new Date(2026, 11, 15), 1);
    expect(cells).toHaveLength(42);
    expect(cells[0].weekday).toBe(1);
    expect(new Set(cells.map((cell) => cell.key)).size).toBe(42);
    expect(cells.filter((cell) => cell.inMonth)).toHaveLength(31);
    expect(cells.find((cell) => cell.inMonth)?.day).toBe(1);

    const sundayFirst = buildCalendarDays(new Date(2026, 11, 15), 0);
    expect(sundayFirst[0].weekday).toBe(0);
  });

  it("calendarWeekdays 与 formatCalendarMonth 正常输出并在 Intl 异常时回退", () => {
    expect(calendarWeekdays("zh-CN", 1)).toHaveLength(7);
    expect(calendarWeekdays("en-US", 0)).toHaveLength(7);
    expect(formatCalendarMonth(new Date(2026, 11, 19), "zh-CN")).toContain("2026");

    vi.spyOn(Intl, "DateTimeFormat").mockImplementation(function () {
      throw new Error("unsupported");
    } as unknown as typeof Intl.DateTimeFormat);
    expect(calendarWeekdays("zh-CN", 1)).toEqual([
      "周一",
      "周二",
      "周三",
      "周四",
      "周五",
      "周六",
      "周日",
    ]);
    expect(formatCalendarMonth(new Date(2026, 11, 19), "zh-CN")).toBe("2026年12月");
  });
});
