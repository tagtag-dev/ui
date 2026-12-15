import { describe, expect, it } from "vite-plus/test";
import { createTagtagResolver } from "../tagtag-resolver";

describe("createTagtagResolver", () => {
  const resolve = createTagtagResolver();

  it("把 Tag* 解析为包入口的具名导出", () => {
    expect(resolve("TagTabsBar")).toEqual({ name: "TabsBar", from: "@tagjs/ui" });
    expect(resolve("TagPageShell")).toEqual({ name: "PageShell", from: "@tagjs/ui" });
    expect(resolve("TagPhoneInput")).toEqual({ name: "PhoneInput", from: "@tagjs/ui" });
  });

  it("不暴露未导出的内部组件", () => {
    expect(resolve("TagShellFooter")).toBeUndefined();
    expect(resolve("TagRouteTransition")).toBeUndefined();
  });

  it("不认领没有前缀或前缀不匹配的组件", () => {
    expect(resolve("Button")).toBeUndefined();
    expect(resolve("UButton")).toBeUndefined();
    expect(resolve("TagNotExisting")).toBeUndefined();
  });

  it("支持自定义前缀，空前缀回退为 Tag", () => {
    expect(createTagtagResolver("Tt")("TtTabsBar")).toEqual({
      name: "TabsBar",
      from: "@tagjs/ui",
    });
    expect(createTagtagResolver("")("TagTabsBar")).toEqual({
      name: "TabsBar",
      from: "@tagjs/ui",
    });
  });
});
