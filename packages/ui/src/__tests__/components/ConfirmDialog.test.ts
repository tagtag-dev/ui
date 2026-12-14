import { describe, expect, it } from "vite-plus/test";
import ConfirmDialog from "../../components/ui/ConfirmDialog.vue";
import {
  bodyText,
  clickBodyButton,
  findBodyButton,
  mountComponent,
  settle,
} from "../helpers/mount";

async function openConfirm(props: Record<string, unknown> = {}) {
  const wrapper = mountComponent(ConfirmDialog, {
    props: { open: true, title: "删除用户", ...props },
  });
  await settle(3);
  return wrapper;
}

describe("ConfirmDialog", () => {
  it("打开时渲染标题", async () => {
    await openConfirm();

    expect(bodyText()).toContain("删除用户");
  });

  it("取消时转发 cancel 并请求关闭（不再吞事件）", async () => {
    const wrapper = await openConfirm();

    await clickBodyButton("取消");

    expect(wrapper.emitted("cancel")).toHaveLength(1);
    expect(wrapper.emitted("update:open")).toEqual([[false]]);
  });

  it("确认时抛出 confirm", async () => {
    const wrapper = await openConfirm();

    await clickBodyButton("确定");

    expect(wrapper.emitted("confirm")).toHaveLength(1);
  });

  it("danger 使用错误色主按钮", async () => {
    await openConfirm({ danger: true });

    expect(findBodyButton("确定")?.className).toContain("bg-error");
  });

  it("支持自定义确认/取消文案", async () => {
    await openConfirm({ confirmLabel: "删除", cancelLabel: "先不删" });

    expect(findBodyButton("删除")).toBeTruthy();
    expect(findBodyButton("先不删")).toBeTruthy();
  });
});
