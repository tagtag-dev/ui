import { describe, expect, it } from "vite-plus/test";
import {
  addFieldTo,
  childrenOf,
  createFormSchema,
  duplicateField,
  findField,
  findParent,
  flattenFields,
  leafFields,
  moveFieldTo,
  nextFieldKey,
  removeField,
  updateField,
  validateFormSchema,
} from "../operations";
import { createFormState, toFormFields } from "../rules";
import { parseFormSchema, serializeFormSchema } from "../serialize";
import type { DesignField } from "../types";

function field(patch: Partial<DesignField> = {}): DesignField {
  return { key: "f1", name: "name", widget: "input", ...patch };
}

function container(
  key: string,
  kind: "group" | "grid" | "tabs" | "collapse",
  children: DesignField[],
  patch: Partial<DesignField> = {},
): DesignField {
  return field({ key, name: key, widget: kind, container: kind, children, ...patch });
}

function sample(): DesignField[] {
  return [
    container("g1", "group", [
      field({ key: "f1", name: "applicant" }),
      container("g2", "grid", [field({ key: "f2", name: "department" })]),
    ]),
    field({ key: "f3", name: "remark" }),
  ];
}

describe("容器结构操作", () => {
  it("按层级查找、统计叶子与父容器", () => {
    const fields = sample();
    expect(findField(fields, "f2")?.name).toBe("department");
    expect(findParent(fields, "f2")?.key).toBe("g2");
    expect(findParent(fields, "f1")?.key).toBe("g1");
    expect(findParent(fields, "g1")).toBeNull();
    expect(childrenOf(fields, "g2").map((item) => item.key)).toEqual(["f2"]);
    expect(flattenFields(fields).map((item) => item.key)).toEqual(["g1", "f1", "g2", "f2", "f3"]);
    expect(leafFields(fields).map((item) => item.name)).toEqual([
      "applicant",
      "department",
      "remark",
    ]);
  });

  it("向容器内指定位置插入字段", () => {
    const schema = createFormSchema({ fields: sample() });
    const inserted = addFieldTo(schema, "g1", field({ key: "f9", name: "email" }), 1);
    expect(childrenOf(inserted.fields, "g1").map((item) => item.key)).toEqual(["f1", "f9", "g2"]);
  });

  it("跨容器移动字段并支持插到指定下标", () => {
    const schema = createFormSchema({ fields: sample() });
    const moved = moveFieldTo(schema, "f3", "g2", 0);
    expect(childrenOf(moved.fields, "g2").map((item) => item.key)).toEqual(["f3", "f2"]);
    expect(moved.fields.map((item) => item.key)).toEqual(["g1"]);

    const back = moveFieldTo(moved, "f3", null, 0);
    expect(back.fields.map((item) => item.key)).toEqual(["f3", "g1"]);
  });

  it("拒绝把容器拖入自身后代", () => {
    const schema = createFormSchema({ fields: sample() });
    expect(moveFieldTo(schema, "g1", "g2", 0)).toBe(schema);
    expect(moveFieldTo(schema, "g1", "g1", 0)).toBe(schema);
  });

  it("递归更新、删除与复制", () => {
    const schema = createFormSchema({ fields: sample() });
    const updated = updateField(schema, "f2", { label: "部门" });
    expect(findField(updated.fields, "f2")?.label).toBe("部门");

    const removed = removeField(schema, "g2");
    expect(findField(removed.fields, "g2")).toBeUndefined();
    expect(childrenOf(removed.fields, "g1").map((item) => item.key)).toEqual(["f1"]);

    const copied = duplicateField(schema, "g1");
    const copy = copied.fields[1]!;
    expect(copy.key).not.toBe("g1");
    expect(copy.children?.map((item) => item.key)).not.toContain("f1");
    expect(copy.children?.[0]?.name).toBe("applicant_copy");
    expect(leafFields(copied.fields)).toHaveLength(5);
  });

  it("nextFieldKey 统计容器内部 key", () => {
    expect(nextFieldKey({ fields: sample() })).toBe("f4");
  });
});

describe("容器运行时", () => {
  it("只给叶子字段建初始值，保留容器结构", () => {
    const state = createFormState(sample());
    expect(Object.keys(state).sort()).toEqual(["applicant", "department", "remark"]);

    const compiled = toFormFields(sample());
    expect(compiled[0]?.container).toBe("group");
    expect(compiled[0]?.children?.[1]?.container).toBe("grid");
  });

  it("校验跳过容器命名，只检查叶子", () => {
    const fields = sample();
    fields[0]!.name = "";
    const issues = validateFormSchema(createFormSchema({ fields }));
    expect(issues).toEqual([]);

    const duplicated = sample();
    duplicated[0]!.children![0]!.name = "remark";
    expect(
      validateFormSchema(createFormSchema({ fields: duplicated })).map((item) => item.code),
    ).toContain("duplicate-name");
  });

  it("嵌套叶子可作为条件引用目标", () => {
    const fields = sample();
    fields[1]!.visible = { field: "department", op: "notEmpty" };
    expect(validateFormSchema(createFormSchema({ fields }))).toEqual([]);
  });
});

describe("容器序列化", () => {
  it("导出递归剥离 key 并保留容器属性", () => {
    const serialized = serializeFormSchema(
      createFormSchema({
        fields: [
          container("g1", "tabs", [field({ key: "f1", name: "a", tab: "tab1" })], {
            tabs: [{ key: "tab1", label: "基本信息" }],
            columns: 2,
          }),
        ],
      }),
    );
    const root = serialized.fields[0] as Record<string, unknown>;
    expect(root).not.toHaveProperty("key");
    expect(root).not.toHaveProperty("columns");
    expect(root).toMatchObject({ container: "tabs", span: 24 });
    const children = root.children as Array<Record<string, unknown>>;
    expect(children[0]).not.toHaveProperty("key");
    expect(children[0]).toMatchObject({ name: "a", tab: "tab1" });
  });

  it("导入时递归重新生成 key", () => {
    const parsed = parseFormSchema({
      version: 1,
      fields: [
        {
          name: "g",
          widget: "group",
          container: "group",
          children: [
            { name: "a", widget: "input" },
            { name: "b", widget: "input" },
          ],
        },
      ],
    });
    expect(parsed.fields[0]?.key).toBe("f1");
    expect(parsed.fields[0]?.children?.map((item) => item.key)).toEqual(["f2", "f3"]);
  });
});
