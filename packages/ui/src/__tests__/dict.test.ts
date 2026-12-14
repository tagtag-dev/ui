import { beforeEach, describe, expect, it } from "vite-plus/test";
import {
  clearDicts,
  getDict,
  hasDict,
  listDicts,
  registerDict,
  registerDicts,
  resolveDict,
} from "../components/form/dict";
import type { DictOption } from "../ui";

const statusOptions: DictOption[] = [
  { label: "启用", value: "active", color: "success" },
  { label: "停用", value: "disabled", color: "error" },
];

const roleOptions: DictOption[] = [
  { label: "管理员", value: "admin" },
  { label: "成员", value: "member" },
];

describe("dict 注册表", () => {
  beforeEach(() => {
    clearDicts();
  });

  it("注册后可按名取用", () => {
    registerDict("status", statusOptions);
    expect(hasDict("status")).toBe(true);
    expect(getDict("status")).toBe(statusOptions);
  });

  it("批量注册并列出字典名", () => {
    registerDicts({ status: statusOptions, role: roleOptions });
    expect(listDicts().sort()).toEqual(["role", "status"]);
  });

  it("重复注册覆盖旧值", () => {
    registerDict("status", statusOptions);
    registerDict("status", roleOptions);
    expect(getDict("status")).toBe(roleOptions);
  });

  it("未注册的字典返回空数组", () => {
    expect(getDict("missing")).toEqual([]);
    expect(hasDict("missing")).toBe(false);
  });

  it("clearDicts 清空注册表", () => {
    registerDict("status", statusOptions);
    clearDicts();
    expect(listDicts()).toEqual([]);
    expect(hasDict("status")).toBe(false);
  });
});

describe("resolveDict", () => {
  beforeEach(() => {
    clearDicts();
  });

  it("数组原样返回", () => {
    expect(resolveDict(statusOptions)).toBe(statusOptions);
  });

  it("字符串按名查找", () => {
    registerDict("status", statusOptions);
    expect(resolveDict("status")).toBe(statusOptions);
    expect(resolveDict("missing")).toEqual([]);
  });

  it("空值返回空数组", () => {
    expect(resolveDict(null)).toEqual([]);
    expect(resolveDict(undefined)).toEqual([]);
  });
});
