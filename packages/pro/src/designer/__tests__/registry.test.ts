import { describe, expect, it } from "vite-plus/test";
import { createFormSchema } from "../operations";
import {
  builtInWidgets,
  commonInspectorFields,
  createFieldFromWidget,
  createWidgetRegistry,
  defaultWidgetRegistry,
  defineWidget,
} from "../registry";

describe("createWidgetRegistry", () => {
  it("注册、查询与注销", () => {
    const registry = createWidgetRegistry([
      defineWidget({ widget: "a", label: "A", group: "basic" }),
    ]);
    expect(registry.has("a")).toBe(true);
    expect(registry.get("a")?.label).toBe("A");
    expect(registry.list()).toHaveLength(1);
    expect(registry.unregister("a")).toBe(true);
    expect(registry.has("a")).toBe(false);
  });

  it("按分组与固定顺序返回", () => {
    const registry = createWidgetRegistry([
      defineWidget({ widget: "adv", label: "Adv", group: "advanced" }),
      defineWidget({ widget: "date", label: "Date", group: "date" }),
      defineWidget({ widget: "text", label: "Text", group: "basic" }),
      defineWidget({ widget: "other", label: "Other", group: "custom" }),
    ]);
    expect(registry.groups().map((group) => group.key)).toEqual([
      "basic",
      "date",
      "advanced",
      "custom",
    ]);
    expect(registry.groups()[0]!.label).toBe("基础");
  });

  it("拒绝缺少 widget 的定义", () => {
    const registry = createWidgetRegistry();
    expect(() => registry.register({ widget: "", label: "x", group: "basic" })).toThrow(
      "缺少 widget",
    );
  });
});

describe("builtInWidgets", () => {
  it("全部注册到默认注册表", () => {
    expect(defaultWidgetRegistry.list()).toHaveLength(builtInWidgets.length);
    expect(defaultWidgetRegistry.has("input")).toBe(true);
    expect(defaultWidgetRegistry.has("phone")).toBe(true);
  });

  it("每个内置物料都有分组与标签", () => {
    for (const definition of builtInWidgets) {
      expect(definition.label.length).toBeGreaterThan(0);
      expect(definition.group.length).toBeGreaterThan(0);
    }
  });

  it("为常用控件声明 props 面板字段", () => {
    expect(defaultWidgetRegistry.get("slider")?.propFields?.map((item) => item.name)).toEqual([
      "min",
      "max",
      "step",
    ]);
    expect(defaultWidgetRegistry.get("textarea")?.propFields?.[0]?.name).toBe("rows");
    expect(defaultWidgetRegistry.get("input")?.propFields?.[0]?.name).toBe("maxlength");
    expect(defaultWidgetRegistry.get("file")?.propFields?.map((item) => item.name)).toEqual([
      "accept",
      "multiple",
      "maxFiles",
      "maxSize",
    ]);
  });

  it("覆盖颜色、时间、评分与文件上传", () => {
    for (const widget of ["color", "time", "rating", "file"]) {
      expect(defaultWidgetRegistry.has(widget)).toBe(true);
    }
  });
});

describe("createFieldFromWidget", () => {
  it("生成 key、唯一字段名与默认值", () => {
    const definition = defaultWidgetRegistry.get("input")!;
    const schema = createFormSchema();
    const first = createFieldFromWidget(definition, schema);
    expect(first).toMatchObject({ key: "f1", name: "input", widget: "input", label: "单行文本" });

    const second = createFieldFromWidget(definition, { fields: [first] });
    expect(second.key).toBe("f2");
    expect(second.name).toBe("input_2");
  });

  it("深拷贝默认值，避免共享选项数组", () => {
    const definition = defaultWidgetRegistry.get("select")!;
    const first = createFieldFromWidget(definition, createFormSchema());
    first.options![0]!.label = "已修改";
    const second = createFieldFromWidget(definition, createFormSchema());
    expect(second.options![0]!.label).toBe("选项一");
  });
});

describe("commonInspectorFields", () => {
  it("覆盖标题、字段名、必填与跨列", () => {
    const names = commonInspectorFields().map((item) => item.name);
    expect(names).toEqual(["label", "name", "placeholder", "help", "required", "span"]);
  });
});

describe("createWidgetRegistry 未知分组排序", () => {
  it("两个未知分组之间按注册顺序稳定排列", () => {
    const registry = createWidgetRegistry([
      defineWidget({ widget: "c2", label: "C2", group: "zeta" }),
      defineWidget({ widget: "c1", label: "C1", group: "alpha" }),
    ]);
    expect(registry.groups().map((group) => group.key)).toEqual(["zeta", "alpha"]);
  });
});
