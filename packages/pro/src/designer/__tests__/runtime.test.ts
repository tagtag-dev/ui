import { describe, expect, it } from "vite-plus/test";
import { createFormSchema } from "../operations";
import { createRuntimeState, toRuntimeForm, toSubmitData } from "../runtime";
import type { DesignField } from "../types";

function field(patch: Partial<DesignField> = {}): DesignField {
  return { key: "f1", name: "name", widget: "input", ...patch };
}

describe("createRuntimeState", () => {
  it("按控件类型生成默认值", () => {
    const schema = createFormSchema({
      fields: [
        field({ key: "f1", name: "title", widget: "input" }),
        field({ key: "f2", name: "count", widget: "number" }),
        field({ key: "f3", name: "enabled", widget: "switch" }),
        field({ key: "f4", name: "tags", widget: "tags" }),
        field({ key: "f5", name: "files", widget: "file" }),
      ],
    });
    expect(createRuntimeState(schema)).toEqual({
      title: "",
      count: null,
      enabled: false,
      tags: [],
      files: null,
    });
  });

  it("初始数据覆盖默认值且忽略未知字段", () => {
    const schema = createFormSchema({
      fields: [field({ key: "f1", name: "title", widget: "input" })],
    });
    expect(createRuntimeState(schema, { title: "已有标题", extra: 1 })).toEqual({
      title: "已有标题",
    });
  });
});

describe("toRuntimeForm", () => {
  it("统一使用 24 栅格", () => {
    const schema = createFormSchema({
      fields: [field({ visible: { field: "kind", op: "eq", value: "custom" } })],
    });
    const runtime = toRuntimeForm(schema);
    expect(runtime.columns).toBe(24);
    expect(typeof runtime.fields[0]!.visible).toBe("function");
  });
});

describe("toSubmitData", () => {
  it("剔除隐藏字段，保留禁用字段", () => {
    const schema = createFormSchema({
      fields: [
        field({ key: "f1", name: "kind", widget: "input" }),
        field({
          key: "f2",
          name: "reason",
          widget: "textarea",
          visible: { field: "kind", op: "eq", value: "leave" },
        }),
        field({ key: "f3", name: "readonly", widget: "input", disabled: true }),
      ],
    });
    const data = toSubmitData(schema, { kind: "overtime", reason: "私事", readonly: "固定值" });
    expect(data).toEqual({ kind: "overtime", readonly: "固定值" });
  });
});

describe("createRuntimeState 初始数据过滤", () => {
  it("丢弃 Schema 中不存在字段的多余初始数据", () => {
    const schema = createFormSchema({
      id: "rt",
      title: "",
      fields: [{ key: "f1", name: "known", label: "K", widget: "input" } as DesignField],
    });
    const state = createRuntimeState(schema, { known: "ok", ghost: "dropped" });
    expect(state.ghost).toBeUndefined();
    expect(state.known).toBe("ok");
  });
});
