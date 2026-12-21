import { describe, expect, it, vi } from "vite-plus/test";
import { h } from "vue";
import VirtualList from "../../components/data/VirtualList.vue";
import { uiConfig } from "../../config";
import { mountComponent, settle } from "../helpers/mount";

const items = Array.from({ length: 20 }, (_, index) => ({
  id: `item-${index}`,
  name: `条目 ${index}`,
}));

describe("VirtualList", () => {
  it("只渲染视口附近条目并保留滚动总高度", async () => {
    const wrapper = mountComponent(VirtualList, {
      props: { items, itemHeight: 40, height: 200, overscan: 0, itemKey: "id" },
      slots: {
        default: (slotProps: { item: { name: string }; index: number }) =>
          h("span", { class: "row-name" }, slotProps.item.name),
        header: (slotProps: { total: number }) =>
          h("span", { class: "header-total" }, `共 ${slotProps.total} 条`),
      },
    });
    await settle();

    expect(wrapper.find(".header-total").text()).toBe("共 20 条");
    expect(wrapper.findAll('[data-slot="item"]')).toHaveLength(5);
    expect(wrapper.findAll(".row-name")[0].text()).toBe("条目 0");
    expect(wrapper.find('[data-slot="spacer"]').attributes("style")).toContain("height: 800px");
  });

  it("滚动时更新可视窗口并抛出 scroll", async () => {
    const wrapper = mountComponent(VirtualList, {
      props: { items, itemHeight: 40, height: 200, overscan: 0 },
      slots: { default: '<span class="row">row</span>' },
    });
    await settle();

    const viewport = wrapper.find('[data-slot="viewport"]');
    (viewport.element as HTMLElement).scrollTop = 200;
    await viewport.trigger("scroll");
    await settle();

    expect(wrapper.emitted("scroll")?.at(-1)).toEqual([200]);
    expect(wrapper.findAll('[data-slot="item"]')[0].attributes("aria-posinset")).toBe("6");
    expect(wrapper.findAll('[data-slot="item"]')).toHaveLength(5);
  });

  it("支持单选、多选与禁用状态", async () => {
    const single = mountComponent(VirtualList, {
      props: { items, itemKey: "id", selectable: true, height: 120, itemHeight: 40 },
    });
    await settle();
    await single.findAll('[data-slot="item"]')[0].trigger("click");
    expect(single.emitted("update:modelValue")?.at(-1)).toEqual(["item-0"]);
    expect(single.emitted("select")?.at(-1)).toEqual([items[0], 0]);

    const multiple = mountComponent(VirtualList, {
      props: {
        items,
        itemKey: "id",
        selectable: true,
        multiple: true,
        modelValue: ["item-0"],
        height: 120,
      },
    });
    await settle();
    await multiple.findAll('[data-slot="item"]')[1].trigger("click");
    expect(multiple.emitted("update:modelValue")?.at(-1)).toEqual([["item-0", "item-1"]]);

    const disabled = mountComponent(VirtualList, {
      props: { items, selectable: true, disabled: true, height: 120 },
    });
    await settle();
    await disabled.findAll('[data-slot="item"]')[0].trigger("click");
    expect(disabled.emitted("update:modelValue")).toBeUndefined();
  });

  it("空态、加载态与错误态及插槽", async () => {
    const empty = mountComponent(VirtualList, { props: { items: [] } });
    await settle();
    expect(empty.find('[data-slot="empty"]').text()).toContain(uiConfig.list.empty);

    const loading = mountComponent(VirtualList, {
      props: { items, loading: true, loadingText: "读取日志中" },
    });
    await settle();
    expect(loading.find('[data-slot="loading"]').text()).toContain("读取日志中");

    const failed = mountComponent(VirtualList, {
      props: { items, error: "加载失败" },
    });
    await settle();
    expect(failed.find('[data-slot="error"]').text()).toContain("加载失败");
    await failed.find('[data-slot="error"] button').trigger("click");
    expect(failed.emitted("retry")).toHaveLength(1);

    const noRetry = mountComponent(VirtualList, {
      props: { items, error: true, retryable: false },
    });
    await settle();
    expect(noRetry.find('[data-slot="error"] button').exists()).toBe(false);

    const asError = mountComponent(VirtualList, {
      props: { items, error: new Error("崩溃") },
    });
    await settle();
    expect(asError.find('[data-slot="error"]').text()).toContain("崩溃");

    const bareError = mountComponent(VirtualList, {
      props: { items, error: new Error("") },
    });
    await settle();
    expect(bareError.find('[data-slot="error"]').text()).toContain(uiConfig.list.error);
  });

  it("加载结束后视口出现时重新挂载 ResizeObserver", async () => {
    const observed: Element[] = [];
    class ObserveMock {
      observe(el: Element): void {
        observed.push(el);
      }
      unobserve(): void {}
      disconnect(): void {}
    }
    vi.stubGlobal("ResizeObserver", ObserveMock);
    try {
      const wrapper = mountComponent(VirtualList, {
        props: { items, itemHeight: 40, height: 200, overscan: 0, loading: true },
      });
      await settle();
      expect(wrapper.find('[data-slot="viewport"]').exists()).toBe(false);
      expect(observed).toHaveLength(0);

      await wrapper.setProps({ loading: false });
      await settle();
      const viewport = wrapper.find('[data-slot="viewport"]');
      expect(viewport.exists()).toBe(true);
      expect(observed).toContain(viewport.element);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("行高与视口高度为 NaN 时回退到默认值", async () => {
    const wrapper = mountComponent(VirtualList, {
      props: { items, itemHeight: Number.NaN, height: Number.NaN, overscan: 0 },
    });
    await settle();

    const spacer = wrapper.find('[data-slot="spacer"]');
    expect(spacer.attributes("style")).toContain("height: 880px");
    expect(wrapper.find('[data-slot="viewport"]').attributes("style")).toContain("height: 320px");
    const first = wrapper.findAll('[data-slot="item"]')[0];
    expect(first.attributes("style")).toContain("height: 44px");
    expect(first.attributes("style")).toContain("translateY(0px)");
  });

  it("暴露 scrollToIndex 与 scrollToTop", async () => {
    const wrapper = mountComponent(VirtualList, {
      props: { items, itemHeight: 40, height: 200 },
    });
    await settle();
    const vm = wrapper.vm as unknown as {
      scrollToIndex: (index: number, align?: "start" | "center" | "end" | "auto") => void;
      scrollToTop: () => void;
    };
    const viewport = wrapper.find('[data-slot="viewport"]').element as HTMLElement;

    vm.scrollToIndex(10, "start");
    expect(viewport.scrollTop).toBe(400);
    vm.scrollToIndex(5, "center");
    expect(viewport.scrollTop).toBe(120);
    vm.scrollToIndex(10, "auto");
    expect(viewport.scrollTop).toBeGreaterThan(0);
    vm.scrollToTop();
    expect(viewport.scrollTop).toBe(0);
  });

  it("scrollToIndex 收到非有限下标时忽略而非写入 NaN", async () => {
    const wrapper = mountComponent(VirtualList, {
      props: { items, itemHeight: 40, height: 200 },
    });
    await settle();
    const vm = wrapper.vm as unknown as {
      scrollToIndex: (index: number, align?: "start" | "center" | "end" | "auto") => void;
    };
    const viewport = wrapper.find('[data-slot="viewport"]').element as HTMLElement;
    vm.scrollToIndex(4, "start");
    expect(viewport.scrollTop).toBe(160);

    vm.scrollToIndex(Number.NaN, "start");
    expect(viewport.scrollTop).toBe(160);
    vm.scrollToIndex(Number.POSITIVE_INFINITY, "start");
    expect(viewport.scrollTop).toBe(160);
  });
});
