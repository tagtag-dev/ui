import { useTagTagConfig } from "@tagjs/core";
import { describe, expect, it } from "vite-plus/test";
import { nextTick } from "vue";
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
    expect(useTagTagConfig().appName).toBe("unit-app");
    expect(useTagTagConfig().storagePrefix).toBe("unit-app");
  });

  it("无路由时也能创建", () => {
    const app = createTagTagApp({ appName: "no-router" });
    expect(app.version).toBeTruthy();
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

    app.mount(host);
    await waitFor(() => expect(host.textContent).toContain("mounted-ok"));

    app.unmount();
    host.remove();
  });
});
