import { describe, expect, it } from "vite-plus/test";
import {
  DESCRIPTIONS_COLUMNS,
  DESCRIPTIONS_SPAN,
  descriptionsGridClass,
  descriptionsSpanClass,
} from "../components/data/descriptions";

describe("Descriptions 类名映射", () => {
  it("列数映射到对应 sm 断点", () => {
    expect(DESCRIPTIONS_COLUMNS[1]).toBe("sm:grid-cols-1");
    expect(DESCRIPTIONS_COLUMNS[2]).toBe("sm:grid-cols-2");
    expect(DESCRIPTIONS_COLUMNS[3]).toBe("sm:grid-cols-3");
    expect(DESCRIPTIONS_COLUMNS[4]).toBe("sm:grid-cols-4");
  });

  it("普通栅格使用间距、无描边", () => {
    const cls = descriptionsGridClass(3, false).join(" ");
    expect(cls).toContain("grid");
    expect(cls).toContain("sm:grid-cols-3");
    expect(cls).toContain("gap-x-4");
    expect(cls).not.toContain("gap-px");
    expect(cls).not.toContain("border-default");
  });

  it("描边栅格用 gap-px + 底色分隔", () => {
    const cls = descriptionsGridClass(2, true).join(" ");
    expect(cls).toContain("gap-px");
    expect(cls).toContain("border-default");
    expect(cls).toContain("bg-accented");
    expect(cls).toContain("sm:grid-cols-2");
  });

  it("跨列：仅 span>1 生效", () => {
    expect(descriptionsSpanClass(undefined)).toBe("");
    expect(descriptionsSpanClass(1)).toBe("");
    expect(descriptionsSpanClass(2)).toBe(DESCRIPTIONS_SPAN[2]);
    expect(descriptionsSpanClass(4)).toBe("sm:col-span-4");
  });

  it("超出范围的列数回退两列", () => {
    expect(descriptionsGridClass(9 as never, false).join(" ")).toContain("sm:grid-cols-2");
  });

  it("超出范围的跨列回退空串", () => {
    expect(descriptionsSpanClass(9)).toBe("");
  });
});
