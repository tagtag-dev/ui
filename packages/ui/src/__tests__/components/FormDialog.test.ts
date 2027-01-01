import { describe, expect, it, vi } from "vite-plus/test";
import FormDialog from "../../components/form/FormDialog.vue";
import {
  bodyText,
  clickBodyButton,
  findBodyButton,
  mountComponent,
  settle,
} from "../helpers/mount";

async function openFormDialog(props: Record<string, unknown> = {}) {
  const wrapper = mountComponent(FormDialog, {
    props: { open: true, title: "编辑用户", state: {}, ...props },
    slots: { default: "<p>表单正文</p>" },
  });
  await settle();
  return wrapper;
}

describe("FormDialog", () => {
  it("渲染标题、正文与默认操作按钮", async () => {
    await openFormDialog({ description: "修改后立即生效" });

    expect(bodyText()).toContain("编辑用户");
    expect(bodyText()).toContain("修改后立即生效");
    expect(bodyText()).toContain("表单正文");
    expect(findBodyButton("保存")).toBeTruthy();
    expect(findBodyButton("取消")).toBeTruthy();
  });

  it("未提供 onSubmit 时仅抛 submit，不关闭弹窗", async () => {
    const state = { name: "张三" };
    const wrapper = await openFormDialog({ state });

    await clickBodyButton("保存");
    await settle(2);

    expect(wrapper.emitted("submit")).toHaveLength(1);
    const [event] = wrapper.emitted("submit")?.[0] ?? [];
    expect((event as { data?: unknown }).data).toBe(state);
    expect(wrapper.emitted("success")).toBeUndefined();
    expect(wrapper.emitted("update:open")).toBeUndefined();
  });

  it("onSubmit 收到带校验后状态的提交事件", async () => {
    const state = { name: "张三" };
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    await openFormDialog({ onSubmit, state });

    await clickBodyButton("保存");
    await settle(3);

    expect(onSubmit).toHaveBeenCalledTimes(1);
    const [event] = onSubmit.mock.calls[0] ?? [];
    expect((event as { data?: unknown }).data).toBe(state);
  });

  it("校验失败时不调用 onSubmit", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const validate = vi.fn(() => [{ name: "name", message: "名称必填" }]);
    await openFormDialog({ onSubmit, validate });

    await clickBodyButton("保存");
    await settle(3);

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("onSubmit 成功后抛 success 并关闭弹窗", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const wrapper = await openFormDialog({ onSubmit });

    await clickBodyButton("保存");
    await settle(3);

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(wrapper.emitted("success")).toHaveLength(1);
    expect(wrapper.emitted("update:open")).toEqual([[false]]);
  });

  it("onSubmit 失败时抛 error 且保持打开", async () => {
    const failure = new Error("校验失败");
    const onSubmit = vi.fn().mockRejectedValue(failure);
    const wrapper = await openFormDialog({ onSubmit });

    await clickBodyButton("保存");
    await settle(3);

    expect(wrapper.emitted("error")?.at(-1)).toEqual([failure]);
    expect(wrapper.emitted("success")).toBeUndefined();
    expect(wrapper.emitted("update:open")).toBeUndefined();
  });

  it("异步校验期间重复点击保存只提交一次", async () => {
    let resolveValidate!: (issues: unknown[]) => void;
    const validate = vi.fn(
      () =>
        new Promise<unknown[]>((resolve) => {
          resolveValidate = resolve;
        }),
    );
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const wrapper = await openFormDialog({ onSubmit, validate });
    const button = findBodyButton("保存") as HTMLButtonElement;

    button.click();
    button.click();
    await settle(2);
    expect(validate).toHaveBeenCalledTimes(1);

    resolveValidate([]);
    await settle(4);
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(wrapper.emitted("success")).toHaveLength(1);
  });

  it("closeOnSuccess=false 时成功后不关闭", async () => {
    const wrapper = await openFormDialog({
      onSubmit: vi.fn().mockResolvedValue(undefined),
      closeOnSuccess: false,
    });

    await clickBodyButton("保存");
    await settle(3);

    expect(wrapper.emitted("success")).toHaveLength(1);
    expect(wrapper.emitted("update:open")).toBeUndefined();
  });

  it("取消时抛 cancel 并请求关闭", async () => {
    const wrapper = await openFormDialog();

    await clickBodyButton("取消");

    expect(wrapper.emitted("cancel")).toHaveLength(1);
    expect(wrapper.emitted("update:open")).toEqual([[false]]);
  });

  it("beforeClose 返回 false 时取消仍抛 cancel 但保持打开", async () => {
    const beforeClose = vi.fn(() => false);
    const wrapper = await openFormDialog({ beforeClose });

    await clickBodyButton("取消");
    await settle(2);

    expect(beforeClose).toHaveBeenCalledTimes(1);
    expect(wrapper.emitted("cancel")).toHaveLength(1);
    expect(wrapper.emitted("update:open")).toBeUndefined();
  });

  it("支持自定义提交与取消文案", async () => {
    await openFormDialog({ submitLabel: "提交审核", cancelLabel: "稍后再说" });

    expect(findBodyButton("提交审核")).toBeTruthy();
    expect(findBodyButton("稍后再说")).toBeTruthy();
  });
});
