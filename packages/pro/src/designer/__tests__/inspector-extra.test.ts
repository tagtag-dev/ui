import { describe, expect, it } from "vite-plus/test";
import { buildConditionTargetGroups, parseOptionLines } from "../inspector";
import type { DesignField } from "../types";

function field(patch: Partial<DesignField> = {}): DesignField {
  return { key: "x", name: "x", label: "X", widget: "input", ...patch };
}

describe("inspector 条件目标与选项解析补充分支", () => {
  it("buildConditionTargetGroups 容器内字段按容器命名分组", () => {
    const child = field({ key: "c1", name: "child_name", widget: "input" });
    const group: DesignField = {
      key: "g1",
      name: "g1",
      label: "基础信息",
      widget: "group",
      container: "group",
      children: [child],
    };
    const groups = buildConditionTargetGroups([group], "other");
    expect(groups.length).toBeGreaterThanOrEqual(1);
    const inner = groups.find((entry) => entry.label === "基础信息");
    expect(inner?.items.some((item) => item.value === "child_name")).toBe(true);
  });

  it("parseOptionLines 跳过空行与空名称行，制表符分隔", () => {
    expect(parseOptionLines("\n\n   \n")).toEqual([]);
    expect(parseOptionLines(",值")).toEqual([]);
    expect(parseOptionLines("甲\t1\n乙")).toEqual([
      { label: "甲", value: "1" },
      { label: "乙", value: "乙" },
    ]);
  });
});
