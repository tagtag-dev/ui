import { afterEach, beforeEach, describe, expect, it } from "vite-plus/test";
import { defineComponent, h, nextTick } from "vue";
import { useFullscreen } from "../composables/useFullscreen";
import { mountComponent } from "./helpers/mount";

async function pressEscape(): Promise<void> {
  window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
  await nextTick();
}

describe("useFullscreen", () => {
  beforeEach(() => {
    document.body.style.overflow = "";
  });

  afterEach(() => {
    document.body.style.overflow = "";
  });

  it("通过组件内部状态切换锁定与恢复", async () => {
    const Harness = defineComponent({
      setup() {
        const { isFullscreen } = useFullscreen();
        return () =>
          h("button", {
            "data-test": "toggle",
            onClick: () => {
              isFullscreen.value = !isFullscreen.value;
            },
          });
      },
    });
    document.body.style.overflow = "auto";
    const wrapper = mountComponent(Harness);

    await wrapper.find('[data-test="toggle"]').trigger("click");
    await nextTick();
    expect(document.body.style.overflow).toBe("hidden");

    await wrapper.find('[data-test="toggle"]').trigger("click");
    await nextTick();
    expect(document.body.style.overflow).toBe("auto");

    wrapper.unmount();
  });

  it("Esc 只在全屏时退出", async () => {
    const Harness = defineComponent({
      setup() {
        const { isFullscreen } = useFullscreen();
        return () => h("div", { "data-test": "value" }, String(isFullscreen.value));
      },
    });
    const wrapper = mountComponent(Harness);

    await pressEscape();
    expect(wrapper.text()).toBe("false");
    expect(document.body.style.overflow).toBe("");

    wrapper.unmount();
  });

  it("全屏时 Esc 退出并恢复滚动", async () => {
    const Harness = defineComponent({
      setup() {
        const { isFullscreen } = useFullscreen();
        return () =>
          h(
            "div",
            {
              "data-test": "value",
              onClick: () => {
                isFullscreen.value = true;
              },
            },
            String(isFullscreen.value),
          );
      },
    });
    const wrapper = mountComponent(Harness);
    await wrapper.find('[data-test="value"]').trigger("click");
    await nextTick();
    expect(document.body.style.overflow).toBe("hidden");

    await pressEscape();
    expect(wrapper.text()).toBe("false");
    expect(document.body.style.overflow).toBe("");

    wrapper.unmount();
  });

  it("未进入全屏时卸载不覆盖 body 既有 overflow", async () => {
    const Harness = defineComponent({
      setup() {
        useFullscreen();
        return () => h("div", { "data-test": "value" }, "idle");
      },
    });
    document.body.style.overflow = "auto";
    const wrapper = mountComponent(Harness);
    wrapper.unmount();
    expect(document.body.style.overflow).toBe("auto");
  });

  it("卸载时移除监听并恢复滚动", async () => {
    const Harness = defineComponent({
      setup() {
        const { isFullscreen } = useFullscreen();
        return () =>
          h("div", {
            "data-test": "value",
            onClick: () => {
              isFullscreen.value = true;
            },
          });
      },
    });
    document.body.style.overflow = "clip";
    const wrapper = mountComponent(Harness);
    await wrapper.find('[data-test="value"]').trigger("click");
    await nextTick();
    expect(document.body.style.overflow).toBe("hidden");

    wrapper.unmount();
    expect(document.body.style.overflow).toBe("clip");
  });

  it("多个全屏实例共享滚动锁，最后一个退出才恢复", async () => {
    const Harness = defineComponent({
      setup() {
        const first = useFullscreen();
        const second = useFullscreen();
        return () =>
          h("div", [
            h("button", {
              "data-test": "first",
              onClick: () => {
                first.isFullscreen.value = !first.isFullscreen.value;
              },
            }),
            h("button", {
              "data-test": "second",
              onClick: () => {
                second.isFullscreen.value = !second.isFullscreen.value;
              },
            }),
          ]);
      },
    });
    document.body.style.overflow = "auto";
    const wrapper = mountComponent(Harness);

    await wrapper.find('[data-test="first"]').trigger("click");
    await wrapper.find('[data-test="second"]').trigger("click");
    await nextTick();
    expect(document.body.style.overflow).toBe("hidden");

    await wrapper.find('[data-test="first"]').trigger("click");
    await nextTick();
    expect(document.body.style.overflow).toBe("hidden");

    await wrapper.find('[data-test="second"]').trigger("click");
    await nextTick();
    expect(document.body.style.overflow).toBe("auto");

    wrapper.unmount();
  });
});
