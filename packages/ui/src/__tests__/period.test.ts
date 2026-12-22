import { describe, expect, it } from "vite-plus/test";
import { CalendarDate } from "@internationalized/date";
import {
  comparePeriodParts,
  formatPeriod,
  isPeriodOutOfRange,
  monthLabels,
  normalizePeriod,
  parsePeriod,
  periodBounds,
} from "../components/form/period";

describe("parsePeriod", () => {
  it("解析月 / 季 / 年 / 日字符串", () => {
    expect(parsePeriod("2026-12", "month")).toEqual({ year: 2026, month: 12 });
    expect(parsePeriod("2026-Q3", "quarter")).toEqual({ year: 2026, quarter: 3 });
    expect(parsePeriod("2026", "year")).toEqual({ year: 2026 });
    expect(parsePeriod("2026-12-22", "day")).toEqual({ year: 2026, month: 12, day: 22 });
  });

  it("支持 Date 与日历对象输入", () => {
    expect(parsePeriod(new Date(2026, 11, 22), "month")).toEqual({ year: 2026, month: 12 });
    expect(parsePeriod(new CalendarDate(2026, 5, 9), "quarter")).toEqual({
      year: 2026,
      quarter: 2,
    });
    expect(parsePeriod(new CalendarDate(2026, 5, 9), "year")).toEqual({ year: 2026 });
  });

  it("非法或空输入返回 null", () => {
    expect(parsePeriod("", "month")).toBeNull();
    expect(parsePeriod("2026-13", "month")).toBeNull();
    expect(parsePeriod("2026-Q5", "quarter")).toBeNull();
    expect(parsePeriod("26", "year")).toBeNull();
    expect(parsePeriod("2026-02-30", "day")).toBeNull();
    expect(parsePeriod(new Date(Number.NaN), "day")).toBeNull();
    expect(parsePeriod(null, "day")).toBeNull();
  });
});

describe("formatPeriod / normalizePeriod", () => {
  it("按粒度补零输出", () => {
    expect(formatPeriod({ year: 2026, month: 2 }, "month")).toBe("2026-02");
    expect(formatPeriod({ year: 2026, quarter: 4 }, "quarter")).toBe("2026-Q4");
    expect(formatPeriod({ year: 2026 }, "year")).toBe("2026");
    expect(formatPeriod({ year: 2026, month: 2, day: 3 }, "day")).toBe("2026-02-03");
  });

  it("归一并忽略多余粒度后缀", () => {
    expect(normalizePeriod("2026-12-22", "month")).toBe("2026-12");
    expect(normalizePeriod("2026-12-22", "quarter")).toBe("2026-Q4");
    expect(normalizePeriod("2026-12-22", "year")).toBe("2026");
    expect(normalizePeriod("bad", "month")).toBe("");
  });
});

describe("periodBounds", () => {
  it("按月返回月初到月末（含闰年）", () => {
    const feb = periodBounds({ year: 2024, month: 2 }, "month");
    expect(feb.start).toEqual(new CalendarDate(2024, 2, 1));
    expect(feb.end).toEqual(new CalendarDate(2024, 2, 29));

    const dec = periodBounds({ year: 2026, month: 12 }, "month");
    expect(dec.end).toEqual(new CalendarDate(2026, 12, 31));
  });

  it("按季返回季度首日与季末", () => {
    const q2 = periodBounds({ year: 2026, quarter: 2 }, "quarter");
    expect(q2.start).toEqual(new CalendarDate(2026, 4, 1));
    expect(q2.end).toEqual(new CalendarDate(2026, 6, 30));

    const q4 = periodBounds({ year: 2026, quarter: 4 }, "quarter");
    expect(q4.start).toEqual(new CalendarDate(2026, 10, 1));
    expect(q4.end).toEqual(new CalendarDate(2026, 12, 31));
  });

  it("按年返回整年、按日返回单日", () => {
    const year = periodBounds({ year: 2026 }, "year");
    expect(year.start).toEqual(new CalendarDate(2026, 1, 1));
    expect(year.end).toEqual(new CalendarDate(2026, 12, 31));

    const day = periodBounds({ year: 2026, month: 12, day: 22 }, "day");
    expect(day.start).toEqual(new CalendarDate(2026, 12, 22));
    expect(day.end).toEqual(day.start);
  });
});

describe("comparePeriodParts / isPeriodOutOfRange", () => {
  it("按起止时间比较片段", () => {
    expect(comparePeriodParts({ year: 2026, month: 1 }, { year: 2025, month: 12 })).toBeGreaterThan(
      0,
    );
    expect(
      comparePeriodParts({ year: 2026, quarter: 2 }, { year: 2026, quarter: 1 }),
    ).toBeGreaterThan(0);
    expect(comparePeriodParts({ year: 2026, quarter: 2 }, { year: 2026, month: 4 })).toBe(0);
  });

  it("判断超出 min / max 约束", () => {
    expect(isPeriodOutOfRange({ year: 2026, month: 11 }, "month", "2026-01", "2026-12")).toBe(
      false,
    );
    expect(isPeriodOutOfRange({ year: 2025, month: 12 }, "month", "2026-01", "2026-12")).toBe(true);
    expect(isPeriodOutOfRange({ year: 2026, quarter: 4 }, "quarter", undefined, "2026-Q3")).toBe(
      true,
    );
    expect(isPeriodOutOfRange({ year: 2026 }, "year", undefined, undefined)).toBe(false);
  });
});

describe("monthLabels", () => {
  it("输出 12 个月份短标签", () => {
    const zh = monthLabels("zh-CN");
    const en = monthLabels("en-US");
    expect(zh).toHaveLength(12);
    expect(en).toHaveLength(12);
    expect(zh[0]).toContain("1");
    expect(en[0]).toMatch(/Jan/i);
  });
});
