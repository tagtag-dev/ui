import { describe, expect, it } from "vite-plus/test";
import { nextTick } from "vue";
import NuPagination from "@nuxt/ui/components/Pagination.vue";
import USelect from "@nuxt/ui/components/Select.vue";
import Pagination from "../../components/ui/Pagination.vue";
import { uiConfig } from "../../config";
import { mountComponent, settle } from "../helpers/mount";

describe("Pagination", () => {
  it("展示总数与当前区间", () => {
    const wrapper = mountComponent(Pagination, {
      props: { total: 45, page: 2, pageSize: 10, simple: true },
    });
    const text = wrapper.text();
    expect(text).toContain(`共 45 ${uiConfig.pagination.unit}`);
    expect(text).toContain("第 11–20 条");
    expect(wrapper.find('[data-slot="simple-info"]').text()).toBe("2 / 5");
  });

  it("简洁模式上下页按钮更新页码并在边界禁用", async () => {
    const wrapper = mountComponent(Pagination, {
      props: { total: 45, page: 2, pageSize: 10, simple: true },
    });
    const prev = wrapper.find(`button[aria-label="${uiConfig.pagination.previous}"]`);
    const next = wrapper.find(`button[aria-label="${uiConfig.pagination.next}"]`);

    await next.trigger("click");
    expect(wrapper.emitted("update:page")?.at(-1)).toEqual([3]);
    await prev.trigger("click");
    expect(wrapper.emitted("update:page")?.at(-1)).toEqual([2]);

    const first = mountComponent(Pagination, {
      props: { total: 45, page: 1, pageSize: 10, simple: true },
    });
    expect(
      first.find(`button[aria-label="${uiConfig.pagination.previous}"]`).attributes("disabled"),
    ).toBeDefined();

    const last = mountComponent(Pagination, {
      props: { total: 45, page: 5, pageSize: 10, simple: true },
    });
    expect(
      last.find(`button[aria-label="${uiConfig.pagination.next}"]`).attributes("disabled"),
    ).toBeDefined();
  });

  it("切换每页条数时抛 pageSize 并回到第一页", async () => {
    const wrapper = mountComponent(Pagination, {
      props: { total: 100, page: 3, pageSize: 10, pageSizes: [10, 20, 50], simple: true },
    });
    const select = wrapper.findComponent(USelect);
    select.vm.$emit("update:modelValue", 20);
    await nextTick();
    expect(wrapper.emitted("update:pageSize")?.at(-1)).toEqual([20]);
    expect(wrapper.emitted("update:page")?.at(-1)).toEqual([1]);
  });

  it("总数收缩导致页码越界时自动收敛", async () => {
    const wrapper = mountComponent(Pagination, {
      props: { total: 100, page: 5, pageSize: 10, simple: true },
    });
    await wrapper.setProps({ total: 12 });
    await settle(1);
    expect(wrapper.emitted("update:page")?.at(-1)).toEqual([2]);
  });

  it("默认模式渲染 Nuxt UI 分页器并传入总数与每页条数", () => {
    const wrapper = mountComponent(Pagination, {
      props: { total: 45, page: 1, pageSize: 10 },
    });
    const inner = wrapper.findComponent(NuPagination);
    expect(inner.exists()).toBe(true);
    expect(inner.props("total")).toBe(45);
    expect(inner.props("itemsPerPage")).toBe(10);
  });

  it("disabled 时禁用翻页与每页条数选择", () => {
    const wrapper = mountComponent(Pagination, {
      props: {
        total: 45,
        page: 2,
        pageSize: 10,
        pageSizes: [10, 20],
        simple: true,
        disabled: true,
      },
    });
    expect((wrapper.findComponent(USelect).props() as Record<string, unknown>).disabled).toBe(true);
    expect(
      wrapper.find(`button[aria-label="${uiConfig.pagination.next}"]`).attributes("disabled"),
    ).toBeDefined();
  });
});
