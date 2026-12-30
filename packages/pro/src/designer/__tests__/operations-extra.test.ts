import { describe, expect, it } from "vite-plus/test";
import {
  createFieldFromWidget,
  defineWidget,
  defaultWidgetRegistry,
  registerWidget,
} from "../registry";
import {
  addFieldTo,
  childrenOf,
  createFormSchema,
  duplicateField,
  duplicateFields,
  moveField,
  moveFieldTo,
  moveFields,
  removeField,
  shiftField,
  uniqueFieldName,
  validateFormSchema,
} from "../operations";
import type { DesignField } from "../types";

function field(patch: Partial<DesignField> = {}): DesignField {
  return { key: "f1", name: "name", widget: "input", ...patch };
}

function container(
  key: string,
  children?: DesignField[],
  patch: Partial<DesignField> = {},
): DesignField {
  return field({
    key,
    name: key,
    widget: "group",
    container: "group",
    ...(children ? { children } : {}),
    ...patch,
  });
}

describe("operations 额外分支", () => {
  it("uniqueFieldName 空输入回退并可跳过已有后缀", () => {
    expect(uniqueFieldName("", [])).toBe("field");
    expect(uniqueFieldName("", [{ name: "field" }, { name: "field_2" }])).toBe("field_3");
  });

  it("childrenOf 顶层与缺失容器", () => {
    const fields = [field()];
    expect(childrenOf(fields, null)).toBe(fields);
    expect(childrenOf(fields, "missing")).toEqual([]);
  });

  it("addFieldTo 容器无子节点与缺失父容器", () => {
    const schema = createFormSchema({ fields: [container("g1")] });
    const next = addFieldTo(schema, "g1", field({ key: "f9", name: "x" }));
    expect(next.fields[0]?.children).toHaveLength(1);
    expect(addFieldTo(schema, "missing", field({ key: "f9", name: "x" }))).toBe(schema);
  });

  it("removeField 保留未受影响的容器引用", () => {
    const schema = createFormSchema({
      fields: [
        container("g1", [field({ key: "f1", name: "a" })]),
        container("g2", [field({ key: "f2", name: "b" })]),
      ],
    });
    const next = removeField(schema, "f2");
    expect(next.fields[0]).toBe(schema.fields[0]);
    expect(next.fields[1]?.children).toEqual([]);
  });

  it("移动与跨容器移动的边界情况", () => {
    const schema = createFormSchema({
      fields: [
        container("g1", [field({ key: "f1", name: "a" }), field({ key: "f2", name: "b" })]),
        field({ key: "f3", name: "c" }),
      ],
    });
    expect(moveField(schema, "missing", 0)).toBe(schema);
    expect(moveField(schema, "f1", 0)).toBe(schema);
    expect(moveField(schema, "f2", -1).fields[0]?.children?.map((item) => item.key)).toEqual([
      "f2",
      "f1",
    ]);
    expect(shiftField(schema, "missing", 1)).toBe(schema);
    expect(moveFieldTo(schema, "missing", null)).toBe(schema);
    expect(moveFieldTo(schema, "f3", "missing")).toBe(schema);
  });

  it("非有限目标位置不误移动，插入位置回退为末尾", () => {
    const schema = createFormSchema({
      fields: [
        container("g1", [field({ key: "f1", name: "a" }), field({ key: "f2", name: "b" })]),
        field({ key: "f3", name: "c" }),
      ],
    });
    expect(moveField(schema, "f3", Number.NaN)).toBe(schema);
    expect(moveField(schema, "f3", Number.POSITIVE_INFINITY)).toBe(schema);
    expect(shiftField(schema, "f3", Number.NaN)).toBe(schema);

    const appended = addFieldTo(schema, "g1", field({ key: "f9", name: "x" }), Number.NaN);
    expect(appended.fields[0]?.children?.map((item) => item.key)).toEqual(["f1", "f2", "f9"]);
  });

  it("duplicateField 处理缺失 key、容器标题与名称冲突", () => {
    const schema = createFormSchema({
      fields: [container("g1", [field({ key: "f1", name: "a" })], { label: "基本信息" })],
    });
    expect(duplicateField(schema, "missing")).toBe(schema);
    const copied = duplicateField(schema, "g1");
    expect(copied.fields[1]?.label).toBe("基本信息 副本");
    expect(copied.fields[1]?.children?.[0]?.name).toBe("a_copy");

    const names = createFormSchema({
      fields: [
        field({ key: "f1", name: "name", label: "姓名" }),
        field({ key: "f2", name: "name_copy" }),
        field({ key: "f3", name: "name_copy_2" }),
      ],
    });
    expect(duplicateField(names, "f1").fields[1]?.name).toBe("name_copy_3");
  });

  it("无子节点容器可扁平遍历、收集叶子并参与校验", () => {
    const schema = createFormSchema({ fields: [container("g1")] });
    expect(validateFormSchema(schema)).toEqual([]);
    expect(schema.fields[0]?.children).toBeUndefined();
  });

  it("validateFormSchema 对布尔规则不误报", () => {
    const schema = createFormSchema({
      fields: [field({ visible: true, disabled: false })],
    });
    expect(validateFormSchema(schema)).toEqual([]);
  });
});

describe("registry 额外分支", () => {
  it("注册自定义物料并按容器定义创建字段", () => {
    const definition = defineWidget({ widget: "custom-test", label: "自定义", group: "custom" });
    registerWidget(definition);
    expect(defaultWidgetRegistry.has("custom-test")).toBe(true);

    const groupDefinition = defineWidget({
      widget: "custom-group",
      label: "自定义分组",
      group: "layout",
      container: "group",
    });
    const created = createFieldFromWidget(groupDefinition, createFormSchema());
    expect(created).toMatchObject({
      name: "group",
      label: "自定义分组",
      container: "group",
      span: 24,
    });
    defaultWidgetRegistry.unregister("custom-test");
  });
});

describe("moveFields / duplicateFields 额外分支", () => {
  function field(patch: Partial<DesignField> = {}): DesignField {
    return { key: "x", name: "x", label: "X", widget: "input", ...patch };
  }

  it("moveFields 移动到原位时返回原 Schema 引用", () => {
    const schema = createFormSchema({
      id: "noop",
      title: "",
      fields: [field({ key: "f1", name: "a" }), field({ key: "f2", name: "b" })],
    });
    expect(moveFields(schema, ["f1", "f2"], 0)).toBe(schema);
  });

  it("duplicateFields 跨父级字段被拒绝并返回原 Schema", () => {
    const schema = createFormSchema({
      id: "dup",
      title: "",
      fields: [
        field({ key: "f1", name: "a" }),
        {
          key: "g1",
          name: "g1",
          label: "容器",
          widget: "group",
          container: "group",
          children: [field({ key: "c1", name: "c", widget: "input" })],
        } as DesignField,
      ],
    });
    expect(duplicateFields(schema, ["f1", "c1"])).toBe(schema);
    expect(duplicateFields(schema, [])).toBe(schema);
    expect(duplicateFields(schema, ["missing"])).toBe(schema);
  });

  it("duplicateFields 复制多字段时 key 递增且副本追加到末位", () => {
    const schema = createFormSchema({
      id: "dup2",
      title: "",
      fields: [field({ key: "f1", name: "a" }), field({ key: "f2", name: "b" })],
    });
    const next = duplicateFields(schema, ["f1", "f2"]);
    expect(next.fields.map((item) => item.key)).toEqual(["f1", "f2", "f3", "f4"]);
  });
});
