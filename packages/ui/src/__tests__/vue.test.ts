import { useTagTag } from "@tagjs/core";
import { describe, expect, it } from "vite-plus/test";
import { nextTick } from "vue";
import { createMemoryHistory, createRouter } from "vue-router";
import { createTagTagApp } from "../vue";

async function waitFor(assertion: () => void): Promise<void> {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    try {
      assertion();
      return;
    } catch {
      await nextTick();
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
  }
  assertion();
}

describe("createTagTagApp", () => {
  it("应用配置并返回可挂载的实例", () => {
    const app = createTagTagApp({
      appName: "unit-app",
      storagePrefix: "unit-app",
      demo: true,
      homeRouteName: "home",
      routes: [{ path: "/", name: "home", component: { template: "<div />" } }],
    });

    expect(app.version).toBeTruthy();
    expect(app.tagtag.config.appName).toBe("unit-app");
    expect(app.tagtag.config.storagePrefix).toBe("unit-app");
    expect(useTagTag(app.pinia)).toBe(app.tagtag);
  });

  it("无路由时也能创建", () => {
    const app = createTagTagApp({ appName: "no-router" });
    expect(app.version).toBeTruthy();
    expect(app.pinia).toBeTruthy();
    expect(app.router).toBeUndefined();
  });

  it("暴露 pinia 与生成的路由实例", () => {
    const app = createTagTagApp({
      appName: "router-app",
      homeRouteName: "home",
      routes: [{ path: "/", name: "home", component: { template: "<div />" } }],
    });

    expect(app.pinia).toBeTruthy();
    expect(app.router).toBeTruthy();
    expect(app.router?.hasRoute("home")).toBe(true);
  });

  it("接受外部创建的路由实例", () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: "/", name: "home", component: { template: "<div />" } }],
    });
    const app = createTagTagApp({ appName: "custom-router", router });

    expect(app.router).toBe(router);
    expect(app.router?.hasRoute("home")).toBe(true);
  });

  it("挂载后渲染路由页面", async () => {
    const host = document.createElement("div");
    document.body.append(host);

    const app = createTagTagApp({
      appName: "mount-app",
      homeRouteName: "home",
      routes: [
        {
          path: "/",
          name: "home",
          component: { template: "<p>mounted-ok</p>" },
          meta: { public: true },
        },
      ],
    });

    await app.router?.isReady();
    app.mount(host);
    await waitFor(() => expect(host.textContent).toContain("mounted-ok"));

    app.unmount();
    host.remove();
  });
});
