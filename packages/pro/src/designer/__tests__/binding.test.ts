import { describe, expect, it } from "vite-plus/test";
import { applyFormBinding } from "../binding";
import type { DesignField, FormSchemaV1 } from "../types";

function field(patch: Partial<DesignField> = {}): DesignField {
  return { key: "f1", name: "name", widget: "input", ...patch };
}

function schema(): FormSchemaV1 {
  return {
    version: 1,
    id: "leave-form",
    columns: 24,
    fields: [
      field({ key: "k1", name: "title", label: "标题" }),
      field({ key: "k2", name: "days", label: "天数", widget: "number" }),
      field({
        key: "k3",
        name: "group",
        label: "分组",
        widget: "group",
        container: "group",
        children: [field({ key: "k4", name: "reason", label: "原因", widget: "textarea" })],
      }),
    ],
  };
}

describe("applyFormBinding", () => {
  it("按字段 name 应用隐藏 / 只读 / 必填，不修改原 Schema", () => {
    const source = schema();
    const bound = applyFormBinding(source, {
      permissions: { title: "hidden", days: "readonly", reason: "required" },
    });
    expect(bound.fields[0]?.visible).toBe(false);
    expect(bound.fields[1]?.disabled).toBe(true);
    expect(bound.fields[2]?.children?.[0]?.required).toBe(true);
    expect(source.fields[0]?.visible).not.toBe(false);
    expect(source.fields[1]?.disabled).toBeUndefined();
  });

  it("readonly 模式禁用全部字段，未传绑定返回原 Schema", () => {
    const source = schema();
    const readonly = applyFormBinding(source, { mode: "readonly" });
    expect(readonly.fields[0]?.disabled).toBe(true);
    expect(readonly.fields[1]?.disabled).toBe(true);
    expect(readonly.fields[2]?.children?.[0]?.disabled).toBe(true);
    expect(applyFormBinding(source)).toBe(source);
  });

  it("visible 权限保留字段原有条件显隐", () => {
    const source = schema();
    source.fields[0]!.visible = { field: "days", op: "gt", value: 3 };
    const bound = applyFormBinding(source, { permissions: { title: "visible" } });
    expect(bound.fields[0]?.visible).toEqual({ field: "days", op: "gt", value: 3 });
  });
});
