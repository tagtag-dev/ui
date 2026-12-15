import { useTagTagConfig } from "@tagjs/core";
import { describe, expect, it } from "vite-plus/test";
import { createTagTagApp } from "../vue";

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
});
