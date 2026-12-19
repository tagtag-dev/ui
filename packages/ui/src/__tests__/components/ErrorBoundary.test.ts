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

  it("抛出非 Error 值会归一为错误文案，支持自定义标题/描述/详情与隐藏刷新", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const ThrowString = defineComponent({
      setup() {
        throw "字符串异常";
      },
    });

    const stringWrapper = mountComponent(ErrorBoundary, {
      props: {
        title: "页面出错",
        description: "请稍后重试",
        showDetails: true,
        showReload: false,
      },
      slots: { default: () => h(ThrowString) },
    });
    await nextTick();

    expect(stringWrapper.text()).toContain("页面出错");
    expect(stringWrapper.text()).toContain("请稍后重试");
    expect(stringWrapper.find('[data-slot="detail"]').text()).toContain("字符串异常");
    expect(stringWrapper.text()).not.toContain(uiConfig.errorBoundary.reload);

    errorSpy.mockRestore();
    warnSpy.mockRestore();
  });

  it("抛出对象时回退到未知错误文案，resetKey 变化自动重置", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    let shouldThrow = true;
    const ThrowObject = defineComponent({
      setup() {
        if (shouldThrow) throw { code: 500 };
        return () => h("p", "恢复内容");
      },
    });

    const wrapper = mountComponent(ErrorBoundary, {
      props: { resetKey: 1 },
      slots: { default: () => h(ThrowObject) },
    });
    await nextTick();
    expect(wrapper.text()).toContain(uiConfig.errorBoundary.unknownError);

    shouldThrow = false;
    await wrapper.setProps({ resetKey: 2 });
    await nextTick();
    expect(wrapper.emitted("reset")).toHaveLength(1);
    expect(wrapper.find('[data-slot="fallback"]').exists()).toBe(false);
    expect(wrapper.text()).toContain("恢复内容");

    errorSpy.mockRestore();
    warnSpy.mockRestore();
  });
});
