import { describe, expect, it, vi } from "vite-plus/test";
import FormDrawer from "../../components/form/FormDrawer.vue";
import {
  bodyText,
  clickBodyButton,
  findBodyButton,
  mountComponent,
  settle,
} from "../helpers/mount";

async function openFormDrawer(props: Record<string, unknown> = {}) {
  const wrapper = mountComponent(FormDrawer, {
    props: { open: true, title: "编辑用户", state: {}, ...props },
    slots: { default: "<p>抽屉表单正文</p>" },
  });
  await settle();
  return wrapper;
}

describe("FormDrawer", () => {
  it("渲染标题、正文与默认操作按钮", async () => {
    await openFormDrawer({ description: "修改后立即生效" });

    expect(bodyText()).toContain("编辑用户");
    expect(bodyText()).toContain("修改后立即生效");
    expect(bodyText()).toContain("抽屉表单正文");
    expect(findBodyButton("保存")).toBeTruthy();
    expect(findBodyButton("取消")).toBeTruthy();
  });

  it("未提供 onSubmit 时仅抛 submit，不关闭抽屉", async () => {
    const state = { name: "张三" };
    const wrapper = await openFormDrawer({ state });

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
    await openFormDrawer({ onSubmit, state });

    await clickBodyButton("保存");
    await settle(3);

    expect(onSubmit).toHaveBeenCalledTimes(1);
    const [event] = onSubmit.mock.calls[0] ?? [];
    expect((event as { data?: unknown }).data).toBe(state);
  });

  it("onSubmit 成功后抛 success 并关闭抽屉", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const wrapper = await openFormDrawer({ onSubmit });

    await clickBodyButton("保存");
    await settle(3);

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(wrapper.emitted("success")).toHaveLength(1);
    expect(wrapper.emitted("update:open")).toEqual([[false]]);
  });

  it("onSubmit 失败时抛 error 且保持打开", async () => {
    const failure = new Error("校验失败");
    const onSubmit = vi.fn().mockRejectedValue(failure);
    const wrapper = await openFormDrawer({ onSubmit });

    await clickBodyButton("保存");
    await settle(3);

    expect(wrapper.emitted("error")?.at(-1)).toEqual([failure]);
    expect(wrapper.emitted("success")).toBeUndefined();
    expect(wrapper.emitted("update:open")).toBeUndefined();
  });

  it("取消时抛 cancel 并请求关闭", async () => {
    const wrapper = await openFormDrawer();

    await clickBodyButton("取消");

    expect(wrapper.emitted("cancel")).toHaveLength(1);
    expect(wrapper.emitted("update:open")).toEqual([[false]]);
  });

  it("支持自定义提交与取消文案", async () => {
    await openFormDrawer({ submitLabel: "提交审核", cancelLabel: "稍后再说" });

    expect(findBodyButton("提交审核")).toBeTruthy();
    expect(findBodyButton("稍后再说")).toBeTruthy();
  });
});
