import { describe, expect, it } from "vite-plus/test";
import { createTagtagResolver } from "../tagtag-resolver";

// happy-dom 环境下 `import.meta.url` 是 http 形式，改用包根目录定位真实入口。
const indexFile = `${(globalThis as { process: { cwd: () => string } }).process.cwd()}/src/index.ts`;

describe("createTagtagResolver", () => {
  const resolve = createTagtagResolver(indexFile);

  it("把 Tag* 解析为包入口的具名导出", () => {
    expect(resolve("TagTabsBar")).toEqual({ name: "TabsBar", from: "@tagtag/ui" });
    expect(resolve("TagPageShell")).toEqual({ name: "PageShell", from: "@tagtag/ui" });
    expect(resolve("TagPhoneInput")).toEqual({ name: "PhoneInput", from: "@tagtag/ui" });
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
    expect(createTagtagResolver(indexFile, "Tt")("TtTabsBar")).toEqual({
      name: "TabsBar",
      from: "@tagtag/ui",
    });
    expect(createTagtagResolver(indexFile, "")("TagTabsBar")).toEqual({
      name: "TabsBar",
      from: "@tagtag/ui",
    });
  });

  it("入口缺失时降级为空表，不抛错", () => {
    const resolveMissing = createTagtagResolver("/definitely/not/here.ts");

    expect(() => resolveMissing("TagButton")).not.toThrow();
    expect(resolveMissing("TagButton")).toBeUndefined();
  });
});
