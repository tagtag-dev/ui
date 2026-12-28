import { describe, expect, it } from "vite-plus/test";
import { resolveUi, type ClassValue } from "../ui";

const flatten = (value: ClassValue): string => {
  if (Array.isArray(value)) return value.map(flatten).filter(Boolean).join(" ");
  if (typeof value === "string" || typeof value === "number") return String(value);
  return "";
};

describe("resolveUi", () => {
  it("无 ui 覆盖时返回默认值副本", () => {
    const defaults = { base: "w-full", th: "text-left" };
    const resolved = resolveUi(defaults);

    expect(resolved).toEqual(defaults);
    expect(resolved).not.toBe(defaults);
  });

  it("按槽位追加覆盖类，不覆盖默认值", () => {
    const resolved = resolveUi({ th: "text-left", td: "px-3" }, { th: "font-medium" });

    expect(flatten(resolved.th)).toBe("text-left font-medium");
    expect(resolved.td).toBe("px-3");
  });

  it("ui 中新增的槽位直接生效", () => {
    const resolved = resolveUi({ base: "w-full" }, { empty: "p-0" });

    expect(resolved.empty).toBe("p-0");
  });

  it("rootClass 合并进 root，保留默认 root 与 ui.root", () => {
    const resolved = resolveUi({ root: "rounded-lg" }, { root: "border" }, ["mt-4", "shadow-card"]);

    expect(flatten(resolved.root)).toBe("rounded-lg border mt-4 shadow-card");
  });

  it("没有默认 root 时由 rootClass 创建", () => {
    const resolved = resolveUi({ base: "w-full" }, undefined, "mt-4");

    expect(flatten(resolved.root)).toBe("mt-4");
  });
});
