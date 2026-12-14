import { describe, expect, it } from "vite-plus/test";
import { matchAccess, type AccessChecker } from "../permission";

function checker(permissions: string[], roles: string[] = []): AccessChecker {
  return {
    hasPermission: (code) => permissions.includes("*") || permissions.includes(code),
    hasRole: (role) => roles.includes(role),
  };
}

describe("matchAccess", () => {
  it("无规则时默认放行", () => {
    expect(matchAccess(checker([]), undefined)).toBe(true);
    expect(matchAccess(checker([]), null)).toBe(true);
  });

  it("字符串按单个权限码判断", () => {
    const user = checker(["user:view"]);
    expect(matchAccess(user, "user:view")).toBe(true);
    expect(matchAccess(user, "user:delete")).toBe(false);
  });

  it("数组默认任一命中", () => {
    const user = checker(["user:view"]);
    expect(matchAccess(user, ["user:delete", "user:view"])).toBe(true);
  });

  it("数组在 all 模式下要求全部命中", () => {
    const user = checker(["user:view"]);
    expect(matchAccess(user, ["user:view", "user:delete"], "all")).toBe(false);
  });

  it("空数组视为无约束", () => {
    expect(matchAccess(checker([]), [])).toBe(true);
  });

  it("对象规则同时约束权限与角色", () => {
    const admin = checker([], ["ADMIN"]);
    expect(matchAccess(admin, { permission: "user:view", role: "ADMIN" })).toBe(false);
    expect(
      matchAccess(checker(["user:view"], ["ADMIN"]), { permission: "user:view", role: "ADMIN" }),
    ).toBe(true);
  });

  it("对象内的 mode 只作用于各自的列表", () => {
    const user = checker(["user:view", "user:update"], ["ADMIN"]);
    expect(matchAccess(user, { permission: ["user:view", "user:update"], mode: "all" })).toBe(true);
    expect(matchAccess(user, { permission: ["user:view", "user:delete"], mode: "all" })).toBe(
      false,
    );
  });

  it("通配权限 * 放行任意权限码", () => {
    expect(matchAccess(checker(["*"]), "anything:goes")).toBe(true);
  });
});
