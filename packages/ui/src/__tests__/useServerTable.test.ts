import { describe, expect, it } from "vite-plus/test";
import { nextTick } from "vue";
import { useServerTable, type ServerTableQuery } from "../composables/useServerTable";
import { uiConfig } from "../config";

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

function makeQuerySpy() {
  const calls: ServerTableQuery<Filters>[] = [];
  return { calls };
}

describe("useServerTable · 基础取数", () => {
  it("immediate 时立即用初始查询态取数", async () => {
    const { calls } = makeQuerySpy();
    const table = useServerTable<Row, Filters>({
      fetcher: async (query) => {
        calls.push(query);
        return { rows: [{ id: 1, name: "a" }], total: 1 };
      },
      initialFilters: { keyword: "", status: "all" },
    });
    await flush();
    expect(calls).toHaveLength(1);
    expect(calls[0]).toMatchObject({ page: 1, pageSize: 10 });
    expect(table.rows.value).toEqual([{ id: 1, name: "a" }]);
    expect(table.total.value).toBe(1);
    expect(table.loading.value).toBe(false);
    expect(table.error.value).toBeNull();
  });

  it("非法初始分页与非有限 total 归一化", async () => {
    const table = useServerTable<Row, Filters>({
      fetcher: async () => ({ rows: [{ id: 1, name: "a" }], total: Number.NaN }),
      initialPage: Number.NaN,
      initialPageSize: Number.POSITIVE_INFINITY,
      initialFilters: { keyword: "", status: "all" },
    });
    await flush();
    expect(table.query.value.page).toBe(1);
    expect(table.query.value.pageSize).toBe(10);
    expect(table.total.value).toBe(0);
    expect(table.rows.value).toHaveLength(1);
  });

  it("pageSize 变化回到第一页并重新取数", async () => {
    const { calls } = makeQuerySpy();
    const table = useServerTable<Row, Filters>({
      fetcher: async (query) => {
        calls.push(query);
        return { rows: [], total: 0 };
      },
      initialFilters: { keyword: "", status: "all" },
    });
    await flush();
    table.page.value = 3;
    await flush();
    calls.length = 0;
    table.pageSize.value = 20;
    await flush();
    expect(table.page.value).toBe(1);
    expect(calls.at(-1)).toMatchObject({ page: 1, pageSize: 20 });
  });

  it("排序变化触发重新取数", async () => {
    const { calls } = makeQuerySpy();
    const table = useServerTable<Row, Filters>({
      fetcher: async (query) => {
        calls.push(query);
        return { rows: [], total: 0 };
      },
      initialFilters: { keyword: "", status: "all" },
    });
    await flush();
    table.sorting.value = [{ id: "name", desc: true }];
    await flush();
    expect(calls.at(-1)?.sorting).toEqual([{ id: "name", desc: true }]);
  });
});

describe("useServerTable · 筛选联动", () => {
  it("applyFilters 提交条件并回到第一页", async () => {
    const { calls } = makeQuerySpy();
    const table = useServerTable<Row, Filters>({
      fetcher: async (query) => {
        calls.push(query);
        return { rows: [], total: 0 };
      },
      initialPage: 1,
      initialFilters: { keyword: "", status: "all" },
    });
    await flush();
    table.page.value = 4;
    await flush();
    calls.length = 0;

    await table.applyFilters({ keyword: "li", status: "active" });

    expect(table.page.value).toBe(1);
    expect(table.filters.value).toEqual({ keyword: "li", status: "active" });
    expect(calls.at(-1)).toMatchObject({
      page: 1,
      filters: { keyword: "li", status: "active" },
    });
  });

  it("resetFilters 恢复初始条件并重新取数", async () => {
    const { calls } = makeQuerySpy();
    const table = useServerTable<Row, Filters>({
      fetcher: async (query) => {
        calls.push(query);
        return { rows: [], total: 0 };
      },
      initialFilters: { keyword: "", status: "all" },
    });
    await flush();
    await table.applyFilters({ keyword: "x", status: "disabled" });
    calls.length = 0;

    await table.resetFilters();

    expect(table.page.value).toBe(1);
    expect(table.filters.value).toEqual({ keyword: "", status: "all" });
    expect(calls.at(-1)?.filters).toEqual({ keyword: "", status: "all" });
  });

  it("同一微任务内的多次变更只发起一次请求", async () => {
    const { calls } = makeQuerySpy();
    const table = useServerTable<Row, Filters>({
      fetcher: async (query) => {
        calls.push(query);
        return { rows: [], total: 0 };
      },
      immediate: false,
      initialFilters: { keyword: "", status: "all" },
    });
    table.page.value = 2;
    table.pageSize.value = 20;
    await flush();
    expect(calls).toHaveLength(1);
    expect(calls[0]).toMatchObject({ page: 1, pageSize: 20 });
  });

  it("同 tick 改页码后立即 reload 合并为一次请求", async () => {
    const { calls } = makeQuerySpy();
    const table = useServerTable<Row, Filters>({
      fetcher: async (query) => {
        calls.push(query);
        return { rows: [], total: 40 };
      },
      immediate: false,
      initialFilters: { keyword: "", status: "all" },
    });
    table.page.value = 2;
    const reloaded = table.reload();
    await flush();
    await reloaded;
    expect(calls).toHaveLength(1);
    expect(calls[0]).toMatchObject({ page: 2 });
  });

  it("相同查询条件重复提交时不重复取数", async () => {
    const { calls } = makeQuerySpy();
    const table = useServerTable<Row, Filters>({
      fetcher: async (query) => {
        calls.push(query);
        return { rows: [], total: 0 };
      },
      initialFilters: { keyword: "a", status: "all" },
    });
    await flush();
    expect(calls).toHaveLength(1);
    await table.applyFilters({ keyword: "a", status: "all" });
    expect(calls).toHaveLength(1);
  });

  it("服务端总数收缩后把越界页码收敛到最后一页并重新取数", async () => {
    const { calls } = makeQuerySpy();
    const table = useServerTable<Row, Filters>({
      fetcher: async (query) => {
        calls.push(query);
        return { rows: [], total: 25 };
      },
      initialPage: 5,
      initialPageSize: 10,
      immediate: false,
      initialFilters: { keyword: "", status: "all" },
    });
    await table.reload();
    await flush();
    expect(table.page.value).toBe(3);
    expect(calls.map((query) => query.page)).toEqual([5, 3]);
  });

  it("调度待执行时 reload 复用同一批次，只发起一次请求", async () => {
    const { calls } = makeQuerySpy();
    const table = useServerTable<Row, Filters>({
      fetcher: async (query) => {
        calls.push(query);
        return { rows: [], total: 0 };
      },
      immediate: false,
      initialFilters: { keyword: "", status: "all" },
    });
    const applied = table.applyFilters({ keyword: "x", status: "all" });
    const reloaded = table.reload();
    await flush();
    await Promise.all([applied, reloaded]);
    expect(calls).toHaveLength(1);
    expect(calls[0]?.filters.keyword).toBe("x");
  });
});

describe("useServerTable · 竞态与错误", () => {
  it("只采用最后一次请求的结果", async () => {
    const resolvers: Array<(value: { rows: Row[]; total: number }) => void> = [];
    const table = useServerTable<Row, Filters>({
      fetcher: () =>
        new Promise((resolve) => {
          resolvers.push(resolve);
        }),
      immediate: false,
      initialFilters: { keyword: "", status: "all" },
    });

    const first = table.reload();
    const second = table.reload();
    resolvers[1]({ rows: [{ id: 2, name: "latest" }], total: 2 });
    await second;
    resolvers[0]({ rows: [{ id: 1, name: "stale" }], total: 1 });
    await first;
    await flush();

    expect(table.rows.value).toEqual([{ id: 2, name: "latest" }]);
    expect(table.total.value).toBe(2);
    expect(table.loading.value).toBe(false);
  });

  it("新请求会中止上一个请求的 signal", async () => {
    const signals: AbortSignal[] = [];
    const table = useServerTable<Row, Filters>({
      fetcher: async (_query, { signal }) => {
        signals.push(signal);
        return { rows: [], total: 0 };
      },
      immediate: false,
      initialFilters: { keyword: "", status: "all" },
    });
    const first = table.reload();
    await flush();
    const second = table.reload();
    await Promise.all([first, second]);
    expect(signals[0].aborted).toBe(true);
    expect(signals[1].aborted).toBe(false);
  });

  it("取数失败时记录错误并在重试成功后清空", async () => {
    let shouldFail = true;
    const table = useServerTable<Row, Filters>({
      fetcher: async () => {
        if (shouldFail) throw new Error("boom");
        return { rows: [{ id: 9, name: "ok" }], total: 1 };
      },
      initialFilters: { keyword: "", status: "all" },
    });
    await flush();
    expect(table.error.value).toBeInstanceOf(Error);
    expect((table.error.value as Error).message).toBe("boom");
    expect(table.loading.value).toBe(false);

    shouldFail = false;
    await table.reload();
    expect(table.error.value).toBeNull();
    expect(table.rows.value).toEqual([{ id: 9, name: "ok" }]);
  });

  it("旧请求结算不会提前兑现后续调度的 Promise", async () => {
    const resolvers: Array<(value: { rows: Row[]; total: number }) => void> = [];
    const table = useServerTable<Row, Filters>({
      fetcher: () =>
        new Promise((resolve) => {
          resolvers.push(resolve);
        }),
      immediate: false,
      initialFilters: { keyword: "", status: "all" },
    });

    const first = table.applyFilters({ keyword: "a", status: "all" });
    await Promise.resolve();
    await Promise.resolve();
    const second = table.applyFilters({ keyword: "b", status: "all" });
    await Promise.resolve();
    await Promise.resolve();

    let secondDone = false;
    void second.then(() => {
      secondDone = true;
    });
    resolvers[0]({ rows: [{ id: 1, name: "stale" }], total: 1 });
    await first;
    await Promise.resolve();
    await Promise.resolve();
    expect(secondDone).toBe(false);

    resolvers[1]({ rows: [{ id: 2, name: "latest" }], total: 2 });
    await second;
    expect(secondDone).toBe(true);
    expect(table.rows.value).toEqual([{ id: 2, name: "latest" }]);
  });

  it("reset 恢复分页、排序与筛选到初始值", async () => {
    const table = useServerTable<Row, Filters>({
      fetcher: async () => ({ rows: [], total: 0 }),
      initialPageSize: 15,
      initialFilters: { keyword: "init", status: "all" },
    });
    await flush();
    table.page.value = 3;
    table.sorting.value = [{ id: "id", desc: false }];
    await table.applyFilters({ keyword: "changed", status: "active" });
    await table.reset();
    expect(table.page.value).toBe(1);
    expect(table.pageSize.value).toBe(15);
    expect(table.sorting.value).toEqual([]);
    expect(table.filters.value).toEqual({ keyword: "init", status: "all" });
  });
});

describe("useServerTable · 结果与异常归一化", () => {
  it("非数组 rows 与非有限 total 归一化为空值与 0", async () => {
    const table = useServerTable<Row, Filters>({
      fetcher: async () => ({ rows: null as never, total: -3 }),
      initialFilters: { keyword: "", status: "all" },
    });
    await flush();
    expect(table.rows.value).toEqual([]);
    expect(table.total.value).toBe(0);
  });

  it("非 Error 异常按字符串、原始值与 JSON 归一化", async () => {
    const errors: unknown[] = ["字符串错误", 503, true, { code: 503, reason: "busy" }];
    const table = useServerTable<Row, Filters>({
      fetcher: async () => {
        throw errors.shift();
      },
      immediate: false,
      initialFilters: { keyword: "", status: "all" },
    });

    await table.reload();
    expect(table.error.value).toBe("字符串错误");
    await table.reload();
    expect(table.error.value).toBe("503");
    await table.reload();
    expect(table.error.value).toBe("true");
    await table.reload();
    expect(table.error.value).toBe('{"code":503,"reason":"busy"}');
  });

  it("无法序列化的异常回退为默认请求失败文案", async () => {
    const circular: Record<string, unknown> = {};
    circular.self = circular;
    const table = useServerTable<Row, Filters>({
      fetcher: async () => {
        throw circular;
      },
      initialFilters: { keyword: "", status: "all" },
    });
    await flush();
    expect(table.error.value).toBe(uiConfig.request.failed);
  });

  it("reset 在状态已是初始值时仍会重新取数", async () => {
    let calls = 0;
    const table = useServerTable<Row, Filters>({
      fetcher: async () => {
        calls += 1;
        return { rows: [], total: 0 };
      },
      initialFilters: { keyword: "", status: "all" },
    });
    await flush();
    expect(calls).toBe(1);
    await table.reset();
    expect(calls).toBe(2);
  });
});
