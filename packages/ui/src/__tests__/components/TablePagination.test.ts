import { describe, expect, it } from "vite-plus/test";
import TablePagination from "../../components/ui/TablePagination.vue";
import { mountComponent, settle } from "../helpers/mount";

describe("TablePagination", () => {
  it("切换每页条数时回到第一页", async () => {
    const wrapper = mountComponent(TablePagination, {
      props: { page: 3, pageSize: 4, total: 40 },
    });
    await settle();

    await wrapper.setProps({ pageSize: 10 });
    await settle();

    expect(wrapper.emitted("update:page")?.at(-1)).toEqual([1]);
  });

  it("总数收缩时把越界页码收敛到最后一页", async () => {
    const wrapper = mountComponent(TablePagination, {
      props: { page: 5, pageSize: 4, total: 20 },
    });
    await settle();

    await wrapper.setProps({ total: 8 });
    await settle();

    expect(wrapper.emitted("update:page")?.at(-1)).toEqual([2]);
  });
});
