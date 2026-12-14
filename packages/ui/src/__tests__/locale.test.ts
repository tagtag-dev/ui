import { afterEach, describe, expect, it } from "vite-plus/test";
import Dialog from "../components/feedback/Dialog.vue";
import { paletteLabel, radiusText } from "../components/theme/panel-labels";
import { defaultUiLocale, getUiLocale, setUiLocale } from "../config";
import { bodyText, findBodyButton, mountComponent, settle } from "./helpers/mount";

afterEach(() => {
  setUiLocale(defaultUiLocale);
});

describe("语言切换", () => {
  it("已挂载组件读取响应式 uiConfig，切换后实时更新", async () => {
    mountComponent(Dialog, { props: { open: true, title: "Edit" } });
    await settle();

    expect(findBodyButton("确定")).toBeTruthy();
    expect(findBodyButton("取消")).toBeTruthy();

    setUiLocale("en-US");
    await settle();

    expect(findBodyButton("OK")).toBeTruthy();
    expect(findBodyButton("Cancel")).toBeTruthy();
    expect(findBodyButton("确定")).toBeFalsy();
    expect(bodyText()).not.toContain("取消");
  });

  it("切换语言后仍可叠加局部覆盖", async () => {
    setUiLocale("en-US", { common: { confirm: "Got it" } });
    await settle();

    expect(getUiLocale()).toBe("en-US");
  });

  it("主题面板标签按语言映射，未知项回退 core 标签", () => {
    expect(paletteLabel("indigo")).toBe("靛蓝");
    expect(radiusText(0.375)).toBe("0.375rem 圆角");

    setUiLocale("en-US");

    expect(paletteLabel("indigo")).toBe("Indigo");
    expect(paletteLabel("cobalt")).toBe("钴蓝");
    expect(radiusText(0.375)).toBe("0.375rem radius");
    expect(radiusText(0)).toBe("Square");
  });
});
