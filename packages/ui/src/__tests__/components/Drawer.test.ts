import { describe, expect, it } from "vite-plus/test";
import Drawer from "../../components/feedback/Drawer.vue";
import {
  bodyText,
  clickBodyButton,
  findBodyButton,
  mountComponent,
  settle,
} from "../helpers/mount";

async function openDrawer(props: Record<string, unknown> = {}) {
  const wrapper = mountComponent(Drawer, {
    props: { open: true, title: "筛选条件", ...props },
  });
  await settle();
  return wrapper;
}

describe("Drawer", () => {
  it("打开时渲染标题、说明与默认操作按钮", async () => {
    await openDrawer({ description: "从右侧滑出" });

    expect(bodyText()).toContain("筛选条件");
    expect(bodyText()).toContain("从右侧滑出");
    expect(findBodyButton("确定")).toBeTruthy();
    expect(findBodyButton("取消")).toBeTruthy();
  });

  it("关闭状态下不渲染内容", async () => {
    mountComponent(Drawer, { props: { open: false, title: "隐藏抽屉" } });
    await settle();

    expect(bodyText()).not.toContain("隐藏抽屉");
  });

  it("确认后抛 confirm 并自动关闭", async () => {
    const wrapper = await openDrawer();

    await clickBodyButton("确定");

    expect(wrapper.emitted("confirm")).toHaveLength(1);
    expect(wrapper.emitted("update:open")).toEqual([[false]]);
  });

  it("closeOnConfirm=false 时只抛 confirm，不关闭", async () => {
    const wrapper = await openDrawer({ closeOnConfirm: false });

    await clickBodyButton("确定");

    expect(wrapper.emitted("confirm")).toHaveLength(1);
    expect(wrapper.emitted("update:open")).toBeUndefined();
  });

  it("取消后抛 cancel 并请求关闭", async () => {
    const wrapper = await openDrawer();

    await clickBodyButton("取消");

    expect(wrapper.emitted("cancel")).toHaveLength(1);
    expect(wrapper.emitted("update:open")).toEqual([[false]]);
  });

  it("beforeClose 返回 false 时阻止关闭", async () => {
    const wrapper = await openDrawer({ beforeClose: () => false });

    await clickBodyButton("确定");

    expect(wrapper.emitted("confirm")).toHaveLength(1);
    expect(wrapper.emitted("update:open")).toBeUndefined();
  });

  it("loading + lockWhileLoading 时确认无效、取消禁用", async () => {
    const wrapper = await openDrawer({ loading: true });

    await clickBodyButton("确定");

    expect(wrapper.emitted("confirm")).toBeUndefined();
    expect(findBodyButton("取消")?.disabled).toBe(true);
  });

  it("danger 使用错误色，side=bottom 仍可打开", async () => {
    await openDrawer({ danger: true, side: "bottom" });

    expect(findBodyButton("确定")?.className).toContain("bg-error");
  });

  it("showFooter=false 隐藏操作区，自定义文案生效", async () => {
    await openDrawer({ showFooter: false });
    expect(findBodyButton("确定")).toBeUndefined();

    await openDrawer({ confirmLabel: "应用", cancelLabel: "返回" });
    expect(findBodyButton("应用")).toBeTruthy();
    expect(findBodyButton("返回")).toBeTruthy();
  });

  it("默认插槽落在正文区域", async () => {
    mountComponent(Drawer, {
      props: { open: true, title: "插槽" },
      slots: { default: "<p>自定义正文</p>" },
    });
    await settle();

    expect(bodyText()).toContain("自定义正文");
  });
});
