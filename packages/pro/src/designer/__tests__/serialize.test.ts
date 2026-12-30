import { describe, expect, it } from "vite-plus/test";
import { createFormSchema } from "../operations";
import { parseFormSchema, serializeFormSchema, serializeFormSchemaToString } from "../serialize";
import type { DesignField } from "../types";

function field(patch: Partial<DesignField> = {}): DesignField {
  return { key: "f1", name: "name", widget: "input", ...patch };
}

describe("serializeFormSchema", () => {
  it("导出时剥离设计期 key", () => {
    const serialized = serializeFormSchema(
      createFormSchema({ id: "user", title: "用户", fields: [field()] }),
    );
    expect(serialized).toMatchObject({ version: 1, id: "user", title: "用户", columns: 24 });
    expect(serialized.fields[0]).not.toHaveProperty("key");
    expect(serialized.fields[0]).toMatchObject({ name: "name", widget: "input", span: 24 });
  });

  it("导出 JSON 字符串可读", () => {
    const json = serializeFormSchemaToString(createFormSchema({ fields: [field()] }), 0);
    expect(json).not.toContain("\n");
    expect(JSON.parse(json).fields[0].name).toBe("name");
  });
});

describe("parseFormSchema", () => {
  it("重新生成稳定 key", () => {
    const parsed = parseFormSchema({
      version: 1,
      id: "user",
      fields: [
        { name: "a", widget: "input", key: "old" },
        { name: "b", widget: "number" },
      ],
    });
    expect(parsed.fields.map((item) => item.key)).toEqual(["f1", "f2"]);
    expect(parsed.columns).toBe(24);
    expect(parsed.fields.every((item) => item.span === 24)).toBe(true);
  });

  it("忽略白名单之外的字段", () => {
    const parsed = parseFormSchema({
      version: 1,
      fields: [{ name: "a", widget: "input", evil: () => 1 }],
    });
    expect(parsed.fields[0]).not.toHaveProperty("evil");
  });

  it("列数非法时回退到 24 栅格", () => {
    expect(parseFormSchema({ version: 1, columns: 9, fields: [] }).columns).toBe(24);
  });

  it("拒绝非法 JSON、结构或版本", () => {
    expect(() => parseFormSchema("{")).toThrow("不是合法的 JSON");
    expect(() => parseFormSchema("[]")).toThrow("格式无效");
    expect(() => parseFormSchema({ version: 2 })).toThrow("不支持的表单 Schema 版本");
    expect(() => parseFormSchema({ version: 1, fields: [null] })).toThrow("格式无效");
  });
});

describe("parseFormSchema 版本守卫", () => {
  it("拒绝非 1 版本：字符串、数字与其他类型", () => {
    expect(() => parseFormSchema({ version: "2", id: "x", title: "", fields: [] })).toThrow(
      "不支持的表单 Schema 版本：2",
    );
    expect(() => parseFormSchema({ version: 3, id: "x", title: "", fields: [] })).toThrow(
      "不支持的表单 Schema 版本：3",
    );
    // null 经 `?? 1` 回落为版本 1，属于合法输入
    expect(parseFormSchema({ version: null, id: "x", title: "", fields: [] })).toMatchObject({
      version: 1,
    });
    expect(() =>
      parseFormSchema({ version: { major: 2 }, id: "x", title: "", fields: [] }),
    ).toThrow("不支持的表单 Schema 版本");
  });
});
