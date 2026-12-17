import { describe, expect, it } from "vite-plus/test";
import {
  addField,
  createFormSchema,
  duplicateField,
  moveField,
  nextFieldKey,
  removeField,
  shiftField,
  uniqueFieldName,
  updateField,
  validateFormSchema,
} from "../operations";
import type { DesignField } from "../types";

function field(patch: Partial<DesignField> = {}): DesignField {
  return { key: "f1", name: "name", widget: "input", ...patch };
}

describe("createFormSchema", () => {
  it("补齐默认值与字段 key", () => {
    const schema = createFormSchema({ fields: [field({ key: "" }), field({ key: "f1" })] });
    expect(schema.version).toBe(1);
    expect(schema.id).toBe("form");
    expect(schema.columns).toBe(24);
    expect(schema.fields.map((item) => item.key)).toEqual(["f1", "f1_2"]);
  });

  it("深拷贝输入字段，避免共享引用", () => {
    const source = field({ options: [{ label: "A", value: "a" }] });
    const schema = createFormSchema({ fields: [source] });
    schema.fields[0]!.options![0]!.label = "B";
    expect(source.options![0]!.label).toBe("A");
  });
});

describe("nextFieldKey", () => {
  it("延续最大编号", () => {
    expect(nextFieldKey({ fields: [field({ key: "f2" }), field({ key: "f7" })] })).toBe("f8");
    expect(nextFieldKey({ fields: [field({ key: "custom" })] })).toBe("f1");
  });
});

describe("uniqueFieldName", () => {
  it("规范化非法字符并避免重复", () => {
    expect(uniqueFieldName("first name", [])).toBe("first_name");
    expect(uniqueFieldName("1st", [])).toBe("_1st");
    expect(uniqueFieldName("name", [{ name: "name" }, { name: "name_2" }])).toBe("name_3");
  });
});

describe("字段操作", () => {
  it("添加、更新、删除", () => {
    const empty = createFormSchema();
    const added = addField(empty, field());
    expect(added.fields).toHaveLength(1);

    const updated = updateField(added, "f1", { label: "姓名" });
    expect(updated.fields[0]!.label).toBe("姓名");

    const removed = removeField(updated, "f1");
    expect(removed.fields).toHaveLength(0);
  });

  it("更新不存在的 key 时返回原引用", () => {
    const schema = createFormSchema({ fields: [field()] });
    expect(updateField(schema, "missing", { label: "x" })).toBe(schema);
    expect(removeField(schema, "missing")).toBe(schema);
  });

  it("移动与上下移动", () => {
    const schema = createFormSchema({
      fields: [field({ key: "f1" }), field({ key: "f2" }), field({ key: "f3" })],
    });
    expect(moveField(schema, "f1", 2).fields.map((item) => item.key)).toEqual(["f2", "f3", "f1"]);
    expect(shiftField(schema, "f2", -1).fields.map((item) => item.key)).toEqual(["f2", "f1", "f3"]);
    expect(shiftField(schema, "f1", -1)).toBe(schema);
  });

  it("复制字段生成新 key 与唯一名称", () => {
    const schema = createFormSchema({ fields: [field({ label: "姓名" })] });
    const copied = duplicateField(schema, "f1");
    expect(copied.fields).toHaveLength(2);
    expect(copied.fields[1]).toMatchObject({
      key: "f2",
      name: "name_copy",
      label: "姓名 副本",
    });
  });
});

describe("validateFormSchema", () => {
  it("发现空名、非法名与重名", () => {
    const issues = validateFormSchema(
      createFormSchema({
        fields: [
          field({ key: "f1", name: "" }),
          field({ key: "f2", name: "1bad" }),
          field({ key: "f3", name: "dup" }),
          field({ key: "f4", name: "dup" }),
        ],
      }),
    );
    expect(issues.map((item) => item.code)).toEqual([
      "empty-name",
      "invalid-name",
      "duplicate-name",
    ]);
    expect(issues.map((item) => item.key)).toEqual(["f1", "f2", "f4"]);
  });

  it("发现非法范围与非法正则", () => {
    const issues = validateFormSchema(
      createFormSchema({
        fields: [
          field({ key: "f1", name: "a", rules: { min: 5, max: 1, minLength: 9, maxLength: 2 } }),
          field({ key: "f2", name: "b", rules: { pattern: "[" } }),
        ],
      }),
    );
    expect(issues.filter((item) => item.code === "invalid-range")).toHaveLength(2);
    expect(issues.some((item) => item.code === "invalid-pattern")).toBe(true);
  });

  it("发现条件引用了不存在的字段", () => {
    const issues = validateFormSchema(
      createFormSchema({
        fields: [
          field({
            key: "f1",
            name: "a",
            visible: { field: "missing", op: "eq", value: 1 },
            disabled: { field: "a", op: "empty" },
          }),
        ],
      }),
    );
    expect(issues).toEqual([
      expect.objectContaining({ code: "unknown-rule-field", path: "fields[0].visible.field" }),
    ]);
  });

  it("合法 Schema 返回空数组", () => {
    expect(validateFormSchema(createFormSchema({ fields: [field()] }))).toEqual([]);
  });
});
