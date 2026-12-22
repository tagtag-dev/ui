import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { nextTick } from "vue";
import CountdownButton from "../../components/form/CountdownButton.vue";
import { mountComponent } from "../helpers/mount";

afterEach(() => {
  vi.useRealTimers();
});

describe("CountdownButton", () => {
  it("点击后启动倒计时，逐秒递减并在结束时抛出 finish", async () => {
    vi.useFakeTimers();
    const wrapper = mountComponent(CountdownButton, { props: { seconds: 3 } });
    const button = wrapper.find("button");
    expect(button.text()).toContain("获取验证码");

    await button.trigger("click");
    expect(wrapper.emitted("send")).toHaveLength(1);
    expect(button.text()).toContain("重新发送 (3s)");
    expect(button.attributes("disabled")).toBeDefined();

    await vi.advanceTimersByTimeAsync(1000);
    expect(button.text()).toContain("重新发送 (2s)");
    await vi.advanceTimersByTimeAsync(1000);
    expect(button.text()).toContain("重新发送 (1s)");
    await vi.advanceTimersByTimeAsync(1000);
    expect(wrapper.emitted("finish")).toHaveLength(1);
    expect(button.text()).toContain("获取验证码");
    expect(button.attributes("disabled")).toBeUndefined();
  });

  it("异步 beforeSend 返回 false 或抛错时不启动倒计时", async () => {
    const wrapper = mountComponent(CountdownButton, {
      props: {
        seconds: 5,
        beforeSend: vi.fn(async () => false),
      },
    });

    await wrapper.find("button").trigger("click");
    await nextTick();
    await Promise.resolve();
    expect(wrapper.emitted("send")).toBeUndefined();
    expect(wrapper.find("button").text()).toContain("获取验证码");

    const failing = mountComponent(CountdownButton, {
      props: {
        beforeSend: vi.fn(async () => {
          throw new Error("校验失败");
        }),
      },
    });
    await failing.find("button").trigger("click");
    await nextTick();
    await Promise.resolve();
    expect(failing.emitted("error")).toHaveLength(1);
    expect(failing.emitted("send")).toBeUndefined();
  });

  it("等待 beforeSend 时禁止重复点击，成功后开始倒计时", async () => {
    vi.useFakeTimers();
    let resolveGuard: ((value: boolean) => void) | undefined;
    const guard = vi.fn(
      () =>
        new Promise<boolean>((resolve) => {
          resolveGuard = resolve;
        }),
    );
    const wrapper = mountComponent(CountdownButton, {
      props: { seconds: 2, beforeSend: guard },
    });
    const button = wrapper.find("button");

    await button.trigger("click");
    await nextTick();
    expect(guard).toHaveBeenCalledTimes(1);
    expect(button.attributes("disabled")).toBeDefined();
    await button.trigger("click");
    await nextTick();
    expect(guard).toHaveBeenCalledTimes(1);

    resolveGuard?.(true);
    await Promise.resolve();
    await Promise.resolve();
    await nextTick();
    expect(wrapper.emitted("send")).toHaveLength(1);
    expect(button.text()).toContain("重新发送 (2s)");
  });

  it("支持自定义文案、重置与禁用状态", async () => {
    vi.useFakeTimers();
    const wrapper = mountComponent(CountdownButton, {
      props: {
        seconds: 2,
        label: "发送验证码",
        resendLabel: "{seconds} 秒后重试",
      },
    });
    const button = wrapper.find("button");
    expect(button.text()).toContain("发送验证码");
    await button.trigger("click");
    expect(button.text()).toContain("2 秒后重试");

    (wrapper.vm as unknown as { reset: () => void }).reset();
    await nextTick();
    expect(button.text()).toContain("发送验证码");
    expect(button.attributes("disabled")).toBeUndefined();

    const disabled = mountComponent(CountdownButton, { props: { disabled: true } });
    await disabled.find("button").trigger("click");
    expect(disabled.emitted("send")).toBeUndefined();
  });
});
