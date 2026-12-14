import { beforeEach, describe, expect, it } from "vite-plus/test";
import { createPinia, setActivePinia } from "pinia";
import { h } from "vue";
import { useAuthStore } from "@tagtag/core";
import Can from "../../components/permission/Can.vue";
import { mountComponent } from "../helpers/mount";

function mountCan(props: Record<string, unknown> = {}) {
  return mountComponent(Can, {
    props,
    slots: {
      default: () => h("span", { class: "allowed" }, "允许"),
      fallback: () => h("span", { class: "denied" }, "拒绝"),
    },
  });
}

describe("Can", () => {
  let pinia: ReturnType<typeof createPinia>;

  beforeEach(() => {
    pinia = createPinia();
    setActivePinia(pinia);
  });

  function setAccess(permissions: string[], roles: string[]): void {
    const auth = useAuthStore();
    auth.permissions = permissions;
    auth.roles = roles;
  }

  it("无权限码约束时始终渲染默认插槽", () => {
    const wrapper = mountCan();
    expect(wrapper.find(".allowed").exists()).toBe(true);
    expect(wrapper.find(".denied").exists()).toBe(false);
  });

  it("权限命中时渲染默认插槽，未命中渲染 fallback", async () => {
    setAccess(["user:create"], []);

    const allowed = mountCan({ permission: "user:create" });
    expect(allowed.find(".allowed").exists()).toBe(true);

    await allowed.setProps({ permission: "user:delete" });
    expect(allowed.find(".denied").exists()).toBe(true);
  });

  it("mode=any 命中其一即通过，all 需全部命中", () => {
    setAccess(["user:create"], []);

    const any = mountCan({ permission: ["user:create", "user:delete"], mode: "any" });
    expect(any.find(".allowed").exists()).toBe(true);

    const all = mountCan({ permission: ["user:create", "user:delete"], mode: "all" });
    expect(all.find(".denied").exists()).toBe(true);
  });

  it("通配权限 * 视为全部通过", () => {
    setAccess(["*"], []);

    const wrapper = mountCan({ permission: "anything:go" });
    expect(wrapper.find(".allowed").exists()).toBe(true);
  });

  it("按角色判定", () => {
    setAccess([], ["ADMIN"]);

    expect(mountCan({ role: "ADMIN" }).find(".allowed").exists()).toBe(true);
    expect(mountCan({ role: "USER" }).find(".denied").exists()).toBe(true);
  });

  it("reverse 反转判定结果", () => {
    setAccess(["user:create"], []);

    const wrapper = mountCan({ permission: "user:create", reverse: true });
    expect(wrapper.find(".denied").exists()).toBe(true);

    const missing = mountCan({ permission: "user:delete", reverse: true });
    expect(missing.find(".allowed").exists()).toBe(true);
  });

  it("权限与角色同时约束需取交集", () => {
    setAccess(["user:create"], ["ADMIN"]);

    expect(mountCan({ permission: "user:create", role: "ADMIN" }).find(".allowed").exists()).toBe(
      true,
    );
    expect(mountCan({ permission: "user:create", role: "USER" }).find(".denied").exists()).toBe(
      true,
    );
  });
});
