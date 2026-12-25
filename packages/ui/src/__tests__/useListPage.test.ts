import { describe, expect, it } from "vite-plus/test";
import { defineComponent, h, nextTick } from "vue";
import { createMemoryHistory, createRouter } from "vue-router";
import { useListPage, type UseListPageReturn } from "../composables/useListPage";
import type { ServerTableQuery } from "../composables/useServerTable";
import { mountComponent } from "./helpers/mount";

async function flush(): Promise<void> {
  await nextTick();
  await new Promise<void>((resolve) => setTimeout(resolve, 0));
  await nextTick();
}

interface Row {
  id: number;
  name: string;
}

type Filters = { keyword: string; status: string };

const initialFilters: Filters = { keyword: "", status: "all" };

function recordCalls() {
  const calls: ServerTableQuery<Filters>[] = [];
  return {
    calls,
    fetcher: async (query: ServerTableQuery<Filters>) => {
      calls.push(query);
      return { rows: [{ id: 1, name: "a" }], total: 100 };
    },
  };
}

describe("useListPage · 表格与筛选一体", () => {
  it("首屏按初始条件取数，提交时归一化并回到第一页", async () => {
    const { calls, fetcher } = recordCalls();
    const page = useListPage<Row, Filters>({
      fetcher,
      initialFilters,
      initialPageSize: 5,
      normalize: (draft) => ({ ...draft, keyword: draft.keyword.trim() }),
    });
    await flush();

    expect(calls).toHaveLength(1);
    expect(calls[0]).toMatchObject({
      page: 1,
      pageSize: 5,
      filters: { keyword: "", status: "all" },
    });
    expect(page.rows.value).toEqual([{ id: 1, name: "a" }]);
    expect(page.dirty.value).toBe(false);

    page.draft.value.keyword = "  李雷 ";
    expect(page.dirty.value).toBe(true);
    expect(page.applied.value.keyword).toBe("");

    await page.submit();
    await flush();
    expect(calls.at(-1)?.filters).toEqual({ keyword: "李雷", status: "all" });
    expect(page.draft.value.keyword).toBe("李雷");
    expect(page.dirty.value).toBe(false);

    page.page.value = 3;
    await flush();
    expect(calls.at(-1)).toMatchObject({ page: 3 });

    await page.applyFilters({ keyword: "x", status: "active" });
    await flush();
    expect(page.draft.value).toEqual({ keyword: "x", status: "active" });
    expect(calls.at(-1)).toMatchObject({
      page: 1,
      filters: { keyword: "x", status: "active" },
    });
  });

  it("重置恢复初始条件与第一页", async () => {
    const { calls, fetcher } = recordCalls();
    const page = useListPage<Row, Filters>({
      fetcher,
      initialFilters,
      initialPageSize: 5,
    });
    await flush();

    page.draft.value.status = "active";
    await page.submit();
    page.page.value = 2;
    await flush();
    expect(calls.at(-1)).toMatchObject({ page: 2, filters: { keyword: "", status: "active" } });

    await page.resetFilters();
    await flush();
    expect(page.draft.value).toEqual(initialFilters);
    expect(page.applied.value).toEqual(initialFilters);
    expect(page.dirty.value).toBe(false);
    expect(calls.at(-1)).toMatchObject({ page: 1, filters: initialFilters });
  });

  it("detail 与 deletion 选择器互不干扰并随关闭清空", () => {
    const { fetcher } = recordCalls();
    const page = useListPage<Row, Filters>({ fetcher, initialFilters });
    const first: Row = { id: 1, name: "a" };
    const second: Row = { id: 2, name: "b" };

    expect(page.detail.open.value).toBe(false);
    page.detail.show(first);
    page.deletion.show(second);
    expect(page.detail.selected.value).toEqual(first);
    expect(page.detail.open.value).toBe(true);
    expect(page.deletion.selected.value).toEqual(second);

    page.detail.open.value = false;
    expect(page.detail.selected.value).toBeNull();
    expect(page.deletion.selected.value).toEqual(second);
    page.deletion.open.value = false;
    expect(page.deletion.selected.value).toBeNull();
  });
});

describe("useListPage · URL 同步", () => {
  it("从 URL 水合条件、提交与重置写回自定义短键", async () => {
    const calls: ServerTableQuery<Filters>[] = [];
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: "/users", component: { template: "<div />" } }],
    });
    await router.push("/users?q=abc&status=active");
    await router.isReady();

    let page!: UseListPageReturn<Row, Filters>;
    const Probe = defineComponent({
      setup() {
        page = useListPage<Row, Filters>({
          fetcher: async (query) => {
            calls.push(query);
            return { rows: [], total: 0 };
          },
          initialFilters,
          query: {
            parse: (raw) => ({
              keyword: typeof raw.q === "string" ? raw.q : "",
              status: typeof raw.status === "string" ? raw.status : "all",
            }),
            serialize: (filters) => {
              const query: Record<string, string> = {};
              if (filters.keyword) query.q = filters.keyword;
              if (filters.status !== "all") query.status = filters.status;
              return query;
            },
          },
        });
        return () => h("div");
      },
    });

    const wrapper = mountComponent(Probe, { global: { plugins: [router] } });
    await flush();

    // 首屏直接用 URL 里的条件取数
    expect(page.draft.value).toEqual({ keyword: "abc", status: "active" });
    expect(calls.at(-1)?.filters).toEqual({ keyword: "abc", status: "active" });

    page.draft.value.keyword = "xyz";
    await page.submit();
    await flush();
    expect(calls.at(-1)?.filters).toEqual({ keyword: "xyz", status: "active" });
    expect(router.currentRoute.value.query).toEqual({ q: "xyz", status: "active" });

    await page.resetFilters();
    await flush();
    expect(router.currentRoute.value.query).toEqual({});
    expect(calls.at(-1)?.filters).toEqual(initialFilters);

    wrapper.unmount();
  });
});
