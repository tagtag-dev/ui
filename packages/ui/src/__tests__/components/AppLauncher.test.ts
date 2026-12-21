import { describe, expect, it } from "vite-plus/test";
import { defineComponent, h } from "vue";
import { createMemoryHistory, createRouter, type Router } from "vue-router";
import UApp from "@nuxt/ui/components/App.vue";
import AppLauncher from "../../components/AppLauncher.vue";
import { uiConfig } from "../../config";
import type { TagTagModule } from "@tagjs/core";
import { mountComponent, settle } from "../helpers/mount";

const apps: TagTagModule[] = [
  {
    key: "admin",
    label: "管理后台",
    icon: "i-lucide-shield",
    description: "用户、角色与权限",
    entry: "/admin",
  },
  { key: "docs", label: "文档中心", description: "产品与接口文档", entry: "/docs" },
  { key: "analytics", label: "数据报表", description: "经营分析与看板", entry: "/report" },
];

function createTestRouter(): Router {
  const Blank = defineComponent({ template: "<div />" });
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: "/admin", component: Blank },
      { path: "/docs", component: Blank },
      { path: "/report", component: Blank },
      { path: "/switch", component: Blank },
      { path: "/browse", component: Blank },
      { path: "/:pathMatch(.*)*", component: Blank },
    ],
  });
}

function dialog(): HTMLElement | null {
  return document.body.querySelector(`[role="dialog"][aria-label="${uiConfig.shell.launcher}"]`);
}

function appButton(label: string): HTMLButtonElement | null | undefined {
  return dialog()?.querySelector(`button[aria-label="${label}"]`);
}

async function openLauncher(props: Record<string, unknown> = {}) {
  const router = createTestRouter();
  await router.push("/admin");
  await router.isReady();

  const Harness = defineComponent({
    render: () =>
      h(UApp, null, {
        default: () =>
          h(
            AppLauncher,
            { open: true, apps, activeKey: "admin", ...props },
            { trigger: () => h("button", { "data-test": "trigger" }, "应用") },
          ),
      }),
  });

  const wrapper = mountComponent(Harness, { global: { plugins: [router] } });
  await settle(3);
  return { wrapper, launcher: wrapper.findComponent(AppLauncher), router };
}

describe("AppLauncher", () => {
  it("渲染触发按钮与应用面板，并标记当前应用", async () => {
    await openLauncher({
      recentApps: [apps[1]],
      switchTo: { label: "切换应用", icon: "i-lucide-repeat", to: "/switch" },
    });

    expect(document.body.querySelector('[data-test="trigger"]')).toBeTruthy();
    expect(dialog()?.getAttribute("aria-label")).toBe(uiConfig.shell.launcher);
    expect(document.body.textContent).toContain(uiConfig.shell.recent);
    expect(document.body.textContent).toContain("文档中心");

    const active = appButton(`管理后台，${uiConfig.shell.currentApp}`);
    expect(active?.getAttribute("aria-current")).toBe("true");
    expect(document.body.textContent).toContain(uiConfig.shell.totalCount.replace("{count}", "3"));
  });

  it("搜索按名称 / 描述过滤并更新匹配数", async () => {
    await openLauncher();
    const input = dialog()?.querySelector("input") as HTMLInputElement;

    input.value = "文档";
    input.dispatchEvent(new Event("input"));
    await settle(2);

    expect(appButton("文档中心")).toBeTruthy();
    expect(appButton("管理后台")).toBeNull();
    expect(document.body.textContent).toContain(
      uiConfig.shell.matchedCount.replace("{count}", "1"),
    );
  });

  it("缺少 description 的应用在搜索时不崩溃", async () => {
    const incomplete = [
      { key: "legacy", label: "旧应用", entry: "/legacy" },
    ] as unknown as TagTagModule[];
    await openLauncher({ apps: incomplete });
    const input = dialog()?.querySelector("input") as HTMLInputElement;

    input.value = "旧";
    input.dispatchEvent(new Event("input"));
    await settle(2);

    expect(appButton("旧应用")).toBeTruthy();
  });

  it("点击应用抛 select 并关闭面板", async () => {
    const { launcher } = await openLauncher();

    appButton("数据报表")?.click();
    await settle(1);

    expect(launcher.emitted("select")).toEqual([["analytics"]]);
    expect(launcher.emitted("update:open")?.at(-1)).toEqual([false]);
  });

  it("搜索框回车打开首个匹配结果", async () => {
    const { launcher } = await openLauncher();
    const input = dialog()?.querySelector("input") as HTMLInputElement;

    input.value = "报表";
    input.dispatchEvent(new Event("input"));
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    await settle(2);

    expect(launcher.emitted("select")).toEqual([["analytics"]]);
  });

  it("无匹配时展示空态与浏览入口并可跳转", async () => {
    const { router } = await openLauncher({
      apps: [],
      browseApps: { label: "浏览全部应用", to: "/browse" },
    });

    const browse = Array.from(document.body.querySelectorAll("button")).find(
      (button) => button.textContent?.trim() === "浏览全部应用",
    ) as HTMLButtonElement | undefined;
    expect(browse).toBeTruthy();
    browse?.click();
    await settle(3);

    expect(router.currentRoute.value.path).toBe("/browse");
  });

  it("loading 时展示加载文案", async () => {
    await openLauncher({ apps: [], loading: true });

    expect(document.body.textContent).toContain(uiConfig.shell.loadingApps);
  });
});
