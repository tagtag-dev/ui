import { describe, expect, it } from "vite-plus/test";
import type { DataTableColumn } from "../ui";
import {
  activeFilterCount,
  applyColumnFilters,
  buildFilterSummary,
  deserializeColumnFilters,
  filterStateToParams,
  hasColumnFilters,
  isFilterValueEmpty,
  matchesColumnFilter,
  matchesDateFilter,
  matchesDateRangeFilter,
  matchesMultiSelectFilter,
  matchesNumberFilter,
  matchesSelectFilter,
  matchesTextFilter,
  normalizeDateValue,
  normalizeFilterState,
  normalizeFilterValue,
  parseNumberRange,
  resolveFilterKind,
  serializeColumnFilters,
  serializeFilterValue,
} from "../components/ui/tableFiltering";

const columns: DataTableColumn[] = [
  { key: "name", label: "名称", filter: true },
  {
    key: "status",
    label: "状态",
    filter: "select",
    filterOptions: [
      { label: "运行中", value: "running" },
      { label: "已停用", value: "stopped" },
    ],
  },
  { key: "owner", label: "负责人" },
];

interface Row {
  id: number;
  name: string;
  status: string;
  owner: string;
}

const rows: Row[] = [
  { id: 1, name: "审批流分析", status: "running", owner: "林可" },
  { id: 2, name: "报表中心", status: "stopped", owner: "周然" },
  { id: 3, name: "消息聚合", status: "running", owner: "林可" },
];

describe("tableFiltering · 类型解析", () => {
  it("filter 为 true / 缺省时回退文本，显式字符串才切换", () => {
    expect(resolveFilterKind(columns[0])).toBe("text");
    expect(resolveFilterKind({ key: "x", filter: true })).toBe("text");
    expect(resolveFilterKind({ key: "x" })).toBe("text");
    expect(resolveFilterKind(columns[1])).toBe("select");
    expect(resolveFilterKind({ key: "x", filter: "number" })).toBe("number");
  });

  it("识别是否配置了可筛选列", () => {
    expect(hasColumnFilters(columns)).toBe(true);
    expect(hasColumnFilters([{ key: "x" }])).toBe(false);
  });

  it("统计生效中的筛选条件数量", () => {
    expect(activeFilterCount({})).toBe(0);
    expect(activeFilterCount({ name: "", status: "running" })).toBe(1);
    expect(activeFilterCount({ name: "审批", status: "running" })).toBe(2);
  });
});

describe("tableFiltering · 单值匹配", () => {
  it("文本筛选忽略大小写与首尾空格", () => {
    expect(matchesTextFilter("BPM Console", "  bpm ")).toBe(true);
    expect(matchesTextFilter("BPM Console", "flow")).toBe(false);
    expect(matchesTextFilter(null, "  ")).toBe(true);
  });

  it("文本筛选兼容数字、布尔、数组与日期", () => {
    expect(matchesTextFilter(12800, "280")).toBe(true);
    expect(matchesTextFilter(true, "TRU")).toBe(true);
    expect(matchesTextFilter(["前端", "平台"], "平台")).toBe(true);
    expect(matchesTextFilter(new Date("2026-12-11T00:00:00Z"), "2026-12")).toBe(true);
  });

  it("下拉筛选按字符串精确匹配", () => {
    expect(matchesSelectFilter("running", "running")).toBe(true);
    expect(matchesSelectFilter("running", "run")).toBe(false);
    expect(matchesSelectFilter(false, "false")).toBe(true);
  });

  it("自定义 filterFn 优先于内置类型", () => {
    const column: DataTableColumn = {
      key: "amount",
      filter: true,
      filterFn: (value, query) => Number(value) > Number(query),
    };
    expect(matchesColumnFilter(column, 12800, "10000")).toBe(true);
    expect(matchesColumnFilter(column, 3200, "10000")).toBe(false);
  });
});

describe("tableFiltering · 数字区间", () => {
  it("解析 min~max，任一端可留空", () => {
    expect(parseNumberRange("100~200")).toEqual({ min: 100, max: 200 });
    expect(parseNumberRange("100~")).toEqual({ min: 100, max: null });
    expect(parseNumberRange("~200")).toEqual({ min: null, max: 200 });
    expect(parseNumberRange("")).toEqual({ min: null, max: null });
    expect(parseNumberRange("abc~50")).toEqual({ min: null, max: 50 });
  });

  it("区间包含边界，支持单边与数字字符串", () => {
    expect(matchesNumberFilter(100, "100~200")).toBe(true);
    expect(matchesNumberFilter(200, "100~200")).toBe(true);
    expect(matchesNumberFilter(99, "100~200")).toBe(false);
    expect(matchesNumberFilter(201, "100~200")).toBe(false);
    expect(matchesNumberFilter("8600", "5000~")).toBe(true);
    expect(matchesNumberFilter(3200, "~5000")).toBe(true);
  });

  it("无区间放行；非数字单元格在有区间时不保留", () => {
    expect(matchesNumberFilter("abc", "")).toBe(true);
    expect(matchesNumberFilter("", "~")).toBe(true);
    expect(matchesNumberFilter("abc", "100~200")).toBe(false);
    expect(matchesNumberFilter(null, "100~200")).toBe(false);
    expect(matchesNumberFilter("", "100~200")).toBe(false);
  });

  it("作为列筛选参与 applyColumnFilters", () => {
    const amountColumn: DataTableColumn = {
      key: "amount",
      label: "预算",
      filter: "number",
    };
    const data = [
      { id: 1, amount: 3200 },
      { id: 2, amount: 8600 },
      { id: 3, amount: 12800 },
    ];
    expect(applyColumnFilters(data, [amountColumn], { amount: "5000~10000" })).toEqual([
      { id: 2, amount: 8600 },
    ]);
    expect(applyColumnFilters(data, [amountColumn], { amount: "~5000" })).toEqual([
      { id: 1, amount: 3200 },
    ]);
  });
});

describe("tableFiltering · applyColumnFilters", () => {
  it("无筛选条件时原样返回", () => {
    expect(applyColumnFilters(rows, columns, {})).toBe(rows);
    expect(applyColumnFilters(rows, columns, { name: "" })).toBe(rows);
    expect(applyColumnFilters(rows, columns, { unknown: "x" })).toBe(rows);
  });

  it("文本与下拉条件叠加生效", () => {
    const result = applyColumnFilters(rows, columns, { name: "审批", status: "running" });
    expect(result.map((row) => row.id)).toEqual([1]);
  });

  it("多个文本条件取交集", () => {
    const result = applyColumnFilters(rows, columns, { name: "林可", owner: "林可" });
    expect(result).toHaveLength(0);

    const byOwner = applyColumnFilters(rows, columns, { name: "聚合", owner: "林可" });
    expect(byOwner.map((row) => row.id)).toEqual([3]);
  });

  it("未配置 filter 的列不参与过滤", () => {
    const result = applyColumnFilters(rows, columns, { owner: "周然" });
    expect(result).toHaveLength(3);
  });
});

describe("tableFiltering · 日期与日期区间", () => {
  it("把日期单元格归一化成 YYYY-MM-DD", () => {
    expect(normalizeDateValue("2026-12-22T09:30:00")).toBe("2026-12-22");
    expect(normalizeDateValue("2026/1/5")).toBe("2026-01-05");
    expect(normalizeDateValue(new Date(2026, 11, 22))).toBe("2026-12-22");
    expect(normalizeDateValue({ year: 2026, month: 3, day: 8 })).toBe("2026-03-08");
    expect(normalizeDateValue("")).toBe("");
    expect(normalizeDateValue("not-a-date")).toBe("");
  });

  it("日期筛选按年月日精确匹配", () => {
    expect(matchesDateFilter("2026-12-22T09:30:00", "2026-12-22")).toBe(true);
    expect(matchesDateFilter("2026-12-23", "2026-12-22")).toBe(false);
    expect(matchesDateFilter("2026-12-22", "")).toBe(true);
  });

  it("日期区间包含边界，任一端可留空", () => {
    expect(matchesDateRangeFilter("2026-12-10", "2026-12-01~2026-12-31")).toBe(true);
    expect(matchesDateRangeFilter("2026-12-01", "2026-12-01~2026-12-31")).toBe(true);
    expect(matchesDateRangeFilter("2026-11-30", "2026-12-01~2026-12-31")).toBe(false);
    expect(matchesDateRangeFilter("2026-12-10", "2026-12-05~")).toBe(true);
    expect(matchesDateRangeFilter("2026-12-01", "~2026-12-05")).toBe(true);
    expect(matchesDateRangeFilter("", "2026-12-01~")).toBe(false);
    expect(matchesDateRangeFilter("bad", "~")).toBe(true);
  });

  it("date / dateRange 作为列筛选参与 applyColumnFilters", () => {
    const joinedColumn: DataTableColumn = { key: "joined", label: "加入日期", filter: "date" };
    const periodColumn: DataTableColumn = {
      key: "joined",
      label: "加入日期",
      filter: "dateRange",
    };
    const data = [
      { id: 1, joined: "2026-12-01" },
      { id: 2, joined: "2026-12-15T10:00:00" },
      { id: 3, joined: "2026-12-31" },
    ];
    expect(applyColumnFilters(data, [joinedColumn], { joined: "2026-12-15" })).toEqual([
      { id: 2, joined: "2026-12-15T10:00:00" },
    ]);
    expect(
      applyColumnFilters(data, [periodColumn], { joined: "2026-12-10~2026-12-31" }).map(
        (row) => row.id,
      ),
    ).toEqual([2, 3]);
  });
});

describe("tableFiltering · buildFilterSummary", () => {
  const labels = { active: "已筛选 {count} 项", total: "共 {count} 条" };

  it("无生效筛选返回空串", () => {
    expect(buildFilterSummary(0, 12, labels)).toBe("");
  });

  it("已知总数时拼接数量与总数", () => {
    expect(buildFilterSummary(2, 18, labels)).toBe("已筛选 2 项 · 共 18 条");
  });

  it("总数未知时只返回筛选数量", () => {
    expect(buildFilterSummary(1, undefined, labels)).toBe("已筛选 1 项");
  });
});

describe("tableFiltering · 类型化筛选值与旧字符串适配", () => {
  const typedColumns: DataTableColumn[] = [
    { key: "name", label: "名称", filter: true },
    { key: "age", label: "年龄", filter: "number" },
    { key: "status", label: "状态", filter: "multiSelect" },
    { key: "joined", label: "加入日期", filter: "dateRange" },
  ];

  it("按列声明归一化结构化值并兼容旧字符串 DSL", () => {
    expect(isFilterValueEmpty({ min: null, max: null })).toBe(true);
    expect(isFilterValueEmpty({ start: "", end: "" })).toBe(true);
    expect(isFilterValueEmpty([])).toBe(true);
    expect(isFilterValueEmpty(["active"])).toBe(false);

    expect(normalizeFilterValue(typedColumns[1], 18)).toEqual({ min: 18, max: null });
    expect(normalizeFilterValue(typedColumns[1], "10~20")).toEqual({ min: 10, max: 20 });
    expect(normalizeFilterValue(typedColumns[2], ["active", "disabled", "active"])).toEqual([
      "active",
      "disabled",
    ]);
    expect(normalizeFilterValue(typedColumns[3], "2026-12-01~2026-12-31")).toEqual({
      start: "2026-12-01",
      end: "2026-12-31",
    });
    expect(normalizeFilterValue(typedColumns[0], "张")).toBe("张");
    expect(normalizeFilterValue(typedColumns[0], { invalid: true })).toBeUndefined();
  });

  it("归一化整份状态时移除空值与非法值", () => {
    expect(
      normalizeFilterState(typedColumns, {
        name: "张",
        age: "10~20",
        status: ["active", "active"],
        joined: { start: "", end: "" },
        unknown: "x",
      }),
    ).toEqual({
      name: "张",
      age: { min: 10, max: 20 },
      status: ["active"],
      unknown: "x",
    });
  });

  it("多选筛选按任一命中匹配，结构化条件参与本地过滤", () => {
    expect(matchesMultiSelectFilter(["a", "b"], ["b", "c"])).toBe(true);
    expect(matchesMultiSelectFilter("a", ["b", "c"])).toBe(false);
    expect(matchesMultiSelectFilter("a", [])).toBe(true);

    const data = [
      { id: 1, age: 18, status: ["active"], joined: "2026-12-01" },
      { id: 2, age: 25, status: ["disabled"], joined: "2026-12-15" },
      { id: 3, age: 30, status: ["active", "vip"], joined: "2026-12-31" },
    ];
    expect(
      applyColumnFilters(data, typedColumns, {
        age: { min: 20, max: 30 },
        status: ["active"],
        joined: { start: "2026-12-10", end: "2026-12-31" },
      }),
    ).toEqual([{ id: 3, age: 30, status: ["active", "vip"], joined: "2026-12-31" }]);
  });

  it("旧字符串序列化 / 反序列化可往返结构化值", () => {
    const filters = {
      name: "张",
      age: { min: 10, max: 20 },
      status: ["active", "disabled"],
      joined: { start: "2026-12-01", end: "2026-12-31" },
      empty: { min: null, max: null },
    };
    const serialized = serializeColumnFilters(filters);
    expect(serialized).toEqual({
      name: "张",
      age: "10~20",
      status: "active,disabled",
      joined: "2026-12-01~2026-12-31",
    });
    expect(serializeFilterValue({ min: null, max: 5 })).toBe("~5");
    expect(serializeFilterValue([1, 2, ""])).toBe("1,2");

    expect(deserializeColumnFilters(typedColumns, serialized)).toEqual({
      name: "张",
      age: { min: 10, max: 20 },
      status: ["active", "disabled"],
      joined: { start: "2026-12-01", end: "2026-12-31" },
    });
  });

  it("提交服务端参数时移除空值并拷贝可变结构", () => {
    const params = filterStateToParams({
      age: { min: 10, max: 20 },
      status: ["active"],
      joined: { start: "2026-12-01", end: "" },
      name: "",
      empty: { min: null, max: null },
    });
    expect(params).toEqual({
      age: { min: 10, max: 20 },
      status: ["active"],
      joined: { start: "2026-12-01", end: "" },
    });
    expect(params.status).not.toBe(filterStateToParams({ status: ["active"] }).status as unknown[]);
  });
});
