import { describe, expect, it, vi } from "vite-plus/test";
import { defineComponent, h, nextTick } from "vue";
import ErrorBoundary from "../../components/feedback/ErrorBoundary.vue";
import { uiConfig } from "../../config";
import { mountComponent } from "../helpers/mount";

describe("ErrorBoundary", () => {
  it("捕获子树异常后降级为 role=alert 并抛出 error 事件", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const Boom = defineComponent({
      setup() {
        throw new Error("渲染失败");
      },
    });

    const wrapper = mountComponent(ErrorBoundary, {
      slots: { default: () => h(Boom) },
    });
    await nextTick();

    const fallback = wrapper.find('[data-slot="fallback"]');
    expect(fallback.exists()).toBe(true);
    expect(fallback.attributes("role")).toBe("alert");
    expect(wrapper.text()).toContain(uiConfig.errorBoundary.title);
    expect(wrapper.text()).toContain("渲染失败");

    const events = wrapper.emitted("error");
    expect(events).toHaveLength(1);
    const first = events?.[0]?.[0];
    expect((first as Error).message).toBe("渲染失败");

    errorSpy.mockRestore();
    warnSpy.mockRestore();
  });

  it("点击重试后清除错误并恢复子内容", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    let shouldThrow = true;
    const Flaky = defineComponent({
      setup() {
        if (shouldThrow) throw new Error("偶发异常");
        return () => h("p", "正常内容");
      },
    });

    const wrapper = mountComponent(ErrorBoundary, {
      slots: { default: () => h(Flaky) },
    });
    await nextTick();
    expect(wrapper.find('[data-slot="fallback"]').exists()).toBe(true);

    shouldThrow = false;
    const retry = wrapper
      .findAll("button")
      .find((button) => button.text().includes(uiConfig.errorBoundary.retry));
    await retry?.trigger("click");
    await nextTick();

    expect(wrapper.emitted("reset")).toHaveLength(1);
    expect(wrapper.find('[data-slot="fallback"]').exists()).toBe(false);
    expect(wrapper.text()).toContain("正常内容");

    errorSpy.mockRestore();
    warnSpy.mockRestore();
  });

  it("fallback 插槽可完全接管降级视图", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const Boom = defineComponent({
      setup() {
        throw new Error("自定义");
      },
    });

    const wrapper = mountComponent(ErrorBoundary, {
      slots: {
        default: () => h(Boom),
        fallback: `<div data-test="custom">自定义兜底</div>`,
      },
    });
    await nextTick();

    expect(wrapper.find('[data-test="custom"]').text()).toContain("自定义兜底");
    expect(wrapper.text()).not.toContain(uiConfig.errorBoundary.title);

    errorSpy.mockRestore();
    warnSpy.mockRestore();
  });
});
