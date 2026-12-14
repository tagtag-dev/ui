import { describe, expect, it, vi } from "vite-plus/test";
import ShellUserMenu from "../../components/ShellUserMenu.vue";
import { bodyText, mountComponent, settle } from "../helpers/mount";

function mountPanel(props: Record<string, unknown> = {}) {
  return mountComponent(ShellUserMenu, {
    props: {
      variant: "panel",
      name: "管理员",
      username: "admin",
      email: "admin@example.com",
      role: "ADMIN",
      items: [],
      footer: "TAGTAG ADMIN · 企业级管理后台",
      panelItems: [{ key: "profile", label: "个人资料", description: "查看和编辑个人信息" }],
      logout: { label: "退出登录", description: "安全退出系统" },
      ...props,
    },
  });
}

async function openPanel(wrapper: ReturnType<typeof mountPanel>): Promise<void> {
  await wrapper.find("button").trigger("click");
  await settle(4);
}

function bodyButtons(label: string): HTMLButtonElement[] {
  return Array.from(document.body.querySelectorAll("button")).filter((button) =>
    button.textContent?.includes(label),
  );
}

describe("ShellUserMenu · panel", () => {
  it("打开后渲染身份头、快捷入口、退出与页脚", async () => {
    const wrapper = mountPanel();
    await openPanel(wrapper);

    expect(bodyText()).toContain("管理员");
    expect(bodyText()).toContain("admin@example.com");
    expect(bodyText()).toContain("个人资料");
    expect(bodyText()).toContain("退出登录");
    expect(bodyText()).toContain("TAGTAG ADMIN · 企业级管理后台");
  });

  it("点击快捷入口执行 onSelect 并关闭面板", async () => {
    const onSelect = vi.fn();
    const wrapper = mountPanel({
      panelItems: [{ key: "theme", label: "切换主题", onSelect }],
    });
    await openPanel(wrapper);

    bodyButtons("切换主题")[0]?.click();
    await settle(3);

    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(bodyText()).not.toContain("切换主题");
  });

  it("disabled 项不触发 onSelect", async () => {
    const onSelect = vi.fn();
    const wrapper = mountPanel({
      panelItems: [{ key: "theme", label: "切换主题", onSelect, disabled: true }],
    });
    await openPanel(wrapper);

    bodyButtons("切换主题")[0]?.click();
    await settle(2);

    expect(onSelect).not.toHaveBeenCalled();
  });

  it("compact 触发只渲染头像与姓名", async () => {
    const wrapper = mountPanel({ compact: true });
    await settle();

    expect(wrapper.text()).toContain("管理员");
  });
});
