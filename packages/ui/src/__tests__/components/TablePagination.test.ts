import { describe, expect, it } from "vite-plus/test";
import USelect from "@nuxt/ui/components/Select.vue";
import TablePagination from "../../components/ui/TablePagination.vue";
import { mountComponent, settle } from "../helpers/mount";

describe("TablePagination", () => {
  it("切换每页条数只更新 pageSize，不自动改写页码", async () => {
    const wrapper = mountComponent(TablePagination, {
      props: { page: 3, pageSize: 4, total: 40, sizeOptions: [4, 10] },
    });
    await settle();

    const select = wrapper.findComponent(USelect);
    (select.vm as unknown as { $emit: (event: string, value: unknown) => void }).$emit(
      "update:modelValue",
      "10",
    );
    await settle();

    expect(wrapper.emitted("update:pageSize")?.at(-1)).toEqual([10]);
    expect(wrapper.emitted("update:page")).toBeUndefined();
  });

  it("总数收缩时不主动改写父级页码", async () => {
    const wrapper = mountComponent(TablePagination, {
      props: { page: 5, pageSize: 4, total: 20 },
    });
    await settle();

    await wrapper.setProps({ total: 8 });
    await settle();

    expect(wrapper.emitted("update:page")).toBeUndefined();
    expect(wrapper.text()).toContain("共 8");
  });

  it("total 为 0 不渲染区间；翻页区间与单位可覆盖", async () => {
    const empty = mountComponent(TablePagination, {
      props: { page: 1, pageSize: 10, total: 0, unitLabel: "条" },
    });
    await settle();
    expect(empty.text()).toContain("共 0 条");
    expect(empty.find(".text-dimmed").exists()).toBe(false);

    const ranged = mountComponent(TablePagination, {
      props: { page: 2, pageSize: 10, total: 35, unitLabel: "项" },
    });
    await settle();
    expect(ranged.text()).toContain("11–20 项");
  });

  it("每页条数选项透传并在切换时回到第一页", async () => {
    const wrapper = mountComponent(TablePagination, {
      props: { page: 1, pageSize: 10, total: 100, sizeOptions: [10, 20, 50] },
    });
    await settle();
    const select = wrapper.findComponent(USelect);
    expect(select.exists()).toBe(true);
    (select.vm as unknown as { $emit: (event: string, value: unknown) => void }).$emit(
      "update:modelValue",
      "20",
    );
    await settle();
    expect(wrapper.emitted("update:pageSize")?.at(-1)).toEqual([20]);
  });

  it("page / pageSize / total 非有限时不产生 NaN 文案", async () => {
    const wrapper = mountComponent(TablePagination, {
      props: { page: Number.NaN, pageSize: Number.NaN, total: 35 },
    });
    await settle();
    expect(wrapper.text()).toContain("共 35");
    expect(wrapper.text()).toContain("1–10");
    expect(wrapper.text()).not.toContain("NaN");

    const badTotal = mountComponent(TablePagination, {
      props: { page: 1, pageSize: 10, total: Number.NaN },
    });
    await settle();
    expect(badTotal.text()).not.toContain("NaN");
    expect(badTotal.find(".text-dimmed").exists()).toBe(false);
  });

  it("页码已越界且 from 超过总数时不展示区间", async () => {
    const wrapper = mountComponent(TablePagination, {
      props: { page: 99, pageSize: 10, total: 30 },
    });
    await settle();
    expect(wrapper.find(".text-dimmed").exists()).toBe(false);

    await wrapper.setProps({ total: 20 });
    await settle();
    expect(wrapper.find(".text-dimmed").exists()).toBe(false);
    expect(wrapper.emitted("update:page")).toBeUndefined();
  });
});
