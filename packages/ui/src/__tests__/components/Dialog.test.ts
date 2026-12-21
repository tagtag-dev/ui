import { describe, expect, it, vi } from "vite-plus/test";
import Dialog from "../../components/feedback/Dialog.vue";
import {
  bodyText,
  clickBodyButton,
  findBodyButton,
  mountComponent,
  settle,
} from "../helpers/mount";

async function openDialog(props: Record<string, unknown> = {}) {
  const wrapper = mountComponent(Dialog, {
    props: { open: true, title: "编辑用户", ...props },
  });
  await settle();
  return wrapper;
}

describe("Dialog", () => {
  it("打开时渲染标题、说明与默认操作按钮", async () => {
    await openDialog({ description: "修改后立即生效" });

    expect(bodyText()).toContain("编辑用户");
    expect(bodyText()).toContain("修改后立即生效");
    expect(findBodyButton("确定")).toBeTruthy();
    expect(findBodyButton("取消")).toBeTruthy();
  });

  it("关闭状态下不渲染标题与正文", async () => {
    mountComponent(Dialog, { props: { open: false, title: "隐藏", description: "不可见" } });
    await settle();

    expect(bodyText()).not.toContain("隐藏");
    expect(bodyText()).not.toContain("不可见");
  });

  it("关闭后将焦点还给打开前的元素", async () => {
    const trigger = document.createElement("button");
    trigger.textContent = "打开";
    document.body.appendChild(trigger);
    trigger.focus();
    expect(document.activeElement).toBe(trigger);

    const wrapper = mountComponent(Dialog, { props: { open: false, title: "焦点" } });
    await wrapper.setProps({ open: true });
    await settle(3);
    expect(document.activeElement).not.toBe(trigger);

    await wrapper.setProps({ open: false });
    await settle(6);
    expect(document.activeElement).toBe(trigger);
  });

  it("确认后抛 confirm 并自动关闭（closeOnConfirm 默认开启）", async () => {
    const wrapper = await openDialog();

    await clickBodyButton("确定");

    expect(wrapper.emitted("confirm")).toHaveLength(1);
    expect(wrapper.emitted("update:open")).toEqual([[false]]);
  });

  it("closeOnConfirm=false 时只抛 confirm，不关闭", async () => {
    const wrapper = await openDialog({ closeOnConfirm: false });

    await clickBodyButton("确定");

    expect(wrapper.emitted("confirm")).toHaveLength(1);
    expect(wrapper.emitted("update:open")).toBeUndefined();
  });

  it("取消后抛 cancel 并请求关闭", async () => {
    const wrapper = await openDialog();

    await clickBodyButton("取消");

    expect(wrapper.emitted("cancel")).toHaveLength(1);
    expect(wrapper.emitted("update:open")).toEqual([[false]]);
  });

  it("beforeClose 返回 false 时阻止关闭", async () => {
    let called = 0;
    const wrapper = await openDialog({
      beforeClose: () => {
        called += 1;
        return false;
      },
    });

    await clickBodyButton("确定");

    expect(called).toBe(1);
    expect(wrapper.emitted("confirm")).toHaveLength(1);
    expect(wrapper.emitted("update:open")).toBeUndefined();
  });

  it("异步 beforeClose 期间重复确认只触发一次", async () => {
    let resolveGuard!: (value: boolean) => void;
    const beforeClose = vi.fn(
      () =>
        new Promise<boolean>((resolve) => {
          resolveGuard = resolve;
        }),
    );
    const wrapper = await openDialog({ beforeClose });
    const button = findBodyButton("确定") as HTMLButtonElement;

    button.click();
    button.click();
    await settle(2);
    expect(wrapper.emitted("confirm")).toHaveLength(1);
    expect(beforeClose).toHaveBeenCalledTimes(1);

    resolveGuard(true);
    await settle(2);
    expect(wrapper.emitted("update:open")).toEqual([[false]]);
  });

  it("beforeClose 抛错时视为取消关闭", async () => {
    const wrapper = await openDialog({
      beforeClose: () => {
        throw new Error("校验失败");
      },
    });

    await clickBodyButton("取消");

    expect(wrapper.emitted("cancel")).toHaveLength(1);
    expect(wrapper.emitted("update:open")).toBeUndefined();
  });

  it("loading + lockWhileLoading 时确认无效、取消禁用", async () => {
    const wrapper = await openDialog({ loading: true });

    await clickBodyButton("确定");

    expect(wrapper.emitted("confirm")).toBeUndefined();
    expect(findBodyButton("取消")?.disabled).toBe(true);
  });

  it("lockWhileLoading=false 时加载中仍可取消", async () => {
    const wrapper = await openDialog({ loading: true, lockWhileLoading: false });

    await clickBodyButton("取消");

    expect(wrapper.emitted("cancel")).toHaveLength(1);
    expect(wrapper.emitted("update:open")).toEqual([[false]]);
  });

  it("支持自定义操作文案", async () => {
    await openDialog({ confirmLabel: "保存", cancelLabel: "关闭" });

    expect(findBodyButton("保存")).toBeTruthy();
    expect(findBodyButton("关闭")).toBeTruthy();
  });

  it("danger 使用错误色渲染主按钮", async () => {
    await openDialog({ danger: true });

    expect(findBodyButton("确定")?.className).toContain("bg-error");
  });

  it("showFooter=false 隐藏底部操作区", async () => {
    await openDialog({ showFooter: false });

    expect(findBodyButton("确定")).toBeUndefined();
    expect(findBodyButton("取消")).toBeUndefined();
  });

  it("默认插槽落在正文区域", async () => {
    const wrapper = mountComponent(Dialog, {
      props: { open: true, title: "插槽" },
      slots: { default: "<p>自定义正文</p>" },
    });
    await settle();

    expect(bodyText()).toContain("自定义正文");
    expect(wrapper.emitted("update:open")).toBeUndefined();
  });
});
