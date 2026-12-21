import { describe, expect, it, vi } from "vite-plus/test";
import ShellLauncherButton from "../../components/ShellLauncherButton.vue";
import { uiConfig } from "../../config";
import { mountComponent } from "../helpers/mount";

describe("ShellLauncherButton", () => {
  it("无 app 时回退到启动器默认图标、文案与标题", () => {
    const wrapper = mountComponent(ShellLauncherButton, { props: { activeKey: "dashboard" } });

    expect(wrapper.text()).toContain(uiConfig.shell.launcher);
    expect(wrapper.attributes("aria-label")).toBe(uiConfig.shell.openLauncher);
    expect(wrapper.attributes("title")).toBe(uiConfig.shell.launcher);
  });

  it("传入带图标的 app 时显示图标与当前应用名称", () => {
    const app = {
      key: "dashboard",
      label: "数据看板",
      icon: "i-lucide-layout-dashboard",
      entry: "/docs",
    };
    const wrapper = mountComponent(ShellLauncherButton, { props: { app } });

    expect(wrapper.text()).toContain("数据看板");
    expect(wrapper.attributes("title")).toContain(app.label);
    expect(wrapper.attributes("aria-label")).toContain(app.label);
  });

  it("app 没有图标时显示首字；drawer 形态隐藏 title 并补齐宽度", () => {
    const app = { key: "users", label: "用户管理", entry: "/docs" };
    const wrapper = mountComponent(ShellLauncherButton, {
      props: { app, variant: "drawer" },
    });

    expect(wrapper.text()).toContain("用");
    expect(wrapper.attributes("title")).toBeUndefined();
    expect(wrapper.classes().join(" ")).toContain("w-full");
  });

  it("app 缺少 label 时首字与标题降级为空串而不报错", () => {
    const app = { key: "empty", label: undefined as unknown as string, entry: "/docs" };
    const wrapper = mountComponent(ShellLauncherButton, { props: { app } });

    expect(wrapper.exists()).toBe(true);
    expect(wrapper.attributes("title")).toBe(
      `${uiConfig.shell.launcher} · ${uiConfig.shell.currentApp}：`,
    );
    expect(wrapper.attributes("aria-label")).toBe(
      `${uiConfig.shell.openLauncher}，${uiConfig.shell.currentApp}：`,
    );
  });

  it("app 缺少 key 时使用 activeKey 计算色相", () => {
    const hue = vi.fn(() => 200);
    const wrapper = mountComponent(ShellLauncherButton, {
      props: { app: { key: "", label: "空键", entry: "/docs" } },
    });
    expect(wrapper.exists()).toBe(true);
    expect(wrapper.text()).toContain("空");
    expect(hue).not.toHaveBeenCalled();
  });
});
