import { describe, expect, it } from "vite-plus/test";
import type { FormFieldSchema } from "../ui";
import {
  flattenFormFields,
  isFieldDisabled,
  isFieldVisible,
  resolveRule,
  validateFields,
} from "../components/form/schema";

describe("字段条件求值", () => {
  it("未提供规则时返回兜底值", () => {
    expect(resolveRule(undefined, {}, true)).toBe(true);
    expect(resolveRule(undefined, {}, false)).toBe(false);
  });

  it("布尔规则直接返回，函数规则依据状态求值", () => {
    expect(resolveRule(true, {}, false)).toBe(true);
    expect(resolveRule(false, {}, true)).toBe(false);
    expect(resolveRule((state) => state.type === "company", { type: "company" }, false)).toBe(true);
    expect(resolveRule((state) => state.type === "company", { type: "person" }, true)).toBe(false);
  });

  it("可见/禁用按默认值回退", () => {
    expect(isFieldVisible({ name: "a" }, {})).toBe(true);
    expect(isFieldDisabled({ name: "a" }, {})).toBe(false);
    expect(isFieldVisible({ name: "a", visible: false }, {})).toBe(false);
    expect(isFieldDisabled({ name: "a", disabled: (s) => s.lock === true }, { lock: true })).toBe(
      true,
    );
  });
});

describe("字段级异步校验", () => {
  it("收集不通过字段的错误信息", async () => {
    const fields: FormFieldSchema[] = [
      {
        name: "email",
        validate: async (value) =>
          typeof value === "string" && value.includes("@") ? undefined : "邮箱格式不正确",
      },
      { name: "name" },
    ];
    const errors = await validateFields(fields, { email: "bad", name: "Tom" });
    expect(errors).toEqual([{ name: "email", message: "邮箱格式不正确" }]);
  });

  it("全部通过时返回空数组", async () => {
    const fields: FormFieldSchema[] = [
      { name: "email", validate: (value) => (value ? undefined : "必填") },
    ];
    await expect(validateFields(fields, { email: "a@b.com" })).resolves.toEqual([]);
  });

  it("跳过隐藏与禁用字段", async () => {
    const fields: FormFieldSchema[] = [
      { name: "hidden", visible: false, validate: () => "不应执行" },
      { name: "locked", disabled: true, validate: () => "不应执行" },
    ];
    await expect(validateFields(fields, {})).resolves.toEqual([]);
  });

  it("把当前状态作为第二个参数传入校验器", async () => {
    let seen: unknown;
    const fields: FormFieldSchema[] = [
      {
        name: "confirm",
        validate: (value, state) => {
          seen = state.password;
          return value === state.password ? undefined : "两次密码不一致";
        },
      },
    ];
    await validateFields(fields, { password: "x", confirm: "x" });
    expect(seen).toBe("x");
  });

  it("required 在无自定义校验时执行非空校验", async () => {
    const fields: FormFieldSchema[] = [
      { name: "title", required: true },
      { name: "tags", required: true },
      { name: "count", required: true },
    ];
    const errors = await validateFields(fields, { title: "  ", tags: [], count: 0 });
    expect(errors).toEqual([
      { name: "title", message: "此项为必填项" },
      { name: "tags", message: "此项为必填项" },
    ]);
  });

  it("自定义校验优先于 required，且必填字段有值时通过", async () => {
    const fields: FormFieldSchema[] = [
      { name: "name", required: true },
      { name: "email", required: true, validate: () => "格式错误" },
    ];
    await expect(validateFields(fields, { name: "Tom", email: "a@b.com" })).resolves.toEqual([
      { name: "email", message: "格式错误" },
    ]);
  });
});

describe("布局容器", () => {
  const fields: FormFieldSchema[] = [
    {
      name: "layout",
      container: "grid",
      columns: 2,
      children: [
        { name: "firstName", required: true },
        {
          name: "group",
          container: "group",
          children: [{ name: "email", required: true }],
        },
      ],
    },
    { name: "note", required: true },
  ];

  it("flattenFormFields 只保留叶子字段并保持顺序", () => {
    expect(flattenFormFields(fields).map((field) => field.name)).toEqual([
      "firstName",
      "email",
      "note",
    ]);
  });

  it("flattenFormFields 处理空容器", () => {
    expect(flattenFormFields([{ name: "empty", container: "tabs" }])).toEqual([]);
  });

  it("validateFields 递归校验容器子字段但不校验容器本身", async () => {
    const errors = await validateFields(fields, {});
    expect(errors.map((error) => error.name)).toEqual(["firstName", "email", "note"]);
  });

  it("容器隐藏时跳过其全部子字段", async () => {
    const hidden: FormFieldSchema[] = [
      {
        name: "layout",
        container: "group",
        visible: false,
        children: [{ name: "email", required: true }],
      },
    ];
    await expect(validateFields(hidden, {})).resolves.toEqual([]);
  });

  it("容器内必填字段有值时通过", async () => {
    await expect(
      validateFields(fields, { firstName: "Tom", email: "a@b.com", note: "ok" }),
    ).resolves.toEqual([]);
  });
});
