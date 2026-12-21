import { nextTick } from "vue";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { useSearchState } from "../composables/useSearchState";
import type { SearchStateQuery } from "../composables/useSearchState";

type Filters = { keyword: string; status: string; tags?: string[] };

const initialFilters: Filters = { keyword: "", status: "all", tags: [] };

describe("useSearchState · 草稿与已应用", () => {
  it("初始化时草稿等于已应用条件且 dirty 为 false", () => {
    const state = useSearchState<Filters>({ initialFilters });
    expect(state.draft.value).toEqual(initialFilters);
    expect(state.applied.value).toEqual(initialFilters);
    expect(state.dirty.value).toBe(false);
  });

  it("编辑草稿只影响 dirty，不影响已应用条件", () => {
    const state = useSearchState<Filters>({ initialFilters });
    state.draft.value.keyword = "订单";
    expect(state.dirty.value).toBe(true);
    expect(state.applied.value.keyword).toBe("");
  });

  it("submit 把草稿提交为已应用条件并清除 dirty", () => {
    const calls: Filters[] = [];
    const state = useSearchState<Filters>({
      initialFilters,
      onSubmit: (filters) => calls.push(filters),
    });
    state.draft.value.keyword = "订单";
    state.draft.value.status = "running";

    const applied = state.submit();

    expect(applied).toMatchObject({ keyword: "订单", status: "running" });
    expect(state.applied.value).toMatchObject({ keyword: "订单", status: "running" });
    expect(state.dirty.value).toBe(false);
    expect(calls).toHaveLength(1);
    expect(calls[0]).toMatchObject({ keyword: "订单", status: "running" });
  });

  it("normalize 的结果写回草稿与已应用条件", () => {
    const state = useSearchState<Filters>({
      initialFilters,
      normalize: (filters) => ({ ...filters, keyword: filters.keyword.trim() }),
    });
    state.draft.value.keyword = "  订单  ";

    state.submit();

    expect(state.draft.value.keyword).toBe("订单");
    expect(state.applied.value.keyword).toBe("订单");
  });

  it("reset 恢复初始条件并触发回调", () => {
    const calls: Filters[] = [];
    const state = useSearchState<Filters>({
      initialFilters,
      onReset: (filters) => calls.push(filters),
    });
    state.draft.value.keyword = "订单";
    state.draft.value.status = "stopped";
    state.submit();

    const applied = state.reset();

    expect(applied).toEqual(initialFilters);
    expect(state.draft.value).toEqual(initialFilters);
    expect(state.applied.value).toEqual(initialFilters);
    expect(state.dirty.value).toBe(false);
    expect(calls).toHaveLength(1);
  });

  it("apply 静默同步草稿与已应用条件，不触发提交回调", () => {
    const calls: Filters[] = [];
    const state = useSearchState<Filters>({
      initialFilters,
      onSubmit: (filters) => calls.push(filters),
    });

    state.apply({ keyword: "外部", status: "running" });

    expect(state.draft.value).toMatchObject({ keyword: "外部", status: "running" });
    expect(state.applied.value).toMatchObject({ keyword: "外部", status: "running" });
    expect(calls).toHaveLength(0);
  });

  it("回调与返回值都是副本，外部修改不会反写内部状态", () => {
    const calls: Filters[] = [];
    const state = useSearchState<Filters>({
      initialFilters,
      onSubmit: (filters) => calls.push(filters),
    });
    state.draft.value.keyword = "订单";

    const applied = state.submit();
    applied.keyword = "被改了";
    calls[0].keyword = "也被改了";

    expect(state.applied.value.keyword).toBe("订单");
    expect(state.draft.value.keyword).toBe("订单");

    state.draft.value.tags?.push("x");
    expect(state.applied.value.tags).toEqual([]);
  });

  it("初始条件不会被外部对象后续修改影响", () => {
    const source: Filters = { keyword: "初始", status: "all", tags: [] };
    const state = useSearchState<Filters>({ initialFilters: source });
    source.keyword = "外部改了";
    source.tags?.push("y");

    expect(state.initial.keyword).toBe("初始");
    expect(state.initial.tags).toEqual([]);
  });

  it("支持日期等非普通对象类型参与 dirty 判断", () => {
    type DatedFilters = { keyword: string; from: Date | null };
    const from = new Date("2026-01-01T00:00:00Z");
    const state = useSearchState<DatedFilters>({ initialFilters: { keyword: "", from } });

    state.draft.value.from = new Date(from.getTime());
    expect(state.dirty.value).toBe(false);

    state.draft.value.from = new Date("2026-02-01T00:00:00Z");
    expect(state.dirty.value).toBe(true);
  });
});

type QueryFilters = {
  keyword: string;
  status: string;
  page: number;
  active: boolean;
  tags: string[];
};

const queryInitial: QueryFilters = { keyword: "", status: "all", page: 1, active: false, tags: [] };

function createAdapter(raw: Record<string, string> = {}) {
  const writes: Record<string, string>[] = [];
  return {
    writes,
    query: {
      read: () => ({ ...raw }),
      write: (value: Record<string, string>) => writes.push(value),
    },
  };
}

describe("useSearchState · URL 查询同步", () => {
  it("初始化时从 read() 水合，并按初始值类型转换", () => {
    const adapter = createAdapter({
      keyword: "订单",
      status: "running",
      page: "3",
      active: "true",
      tags: "a,b",
    });
    const state = useSearchState<QueryFilters>({
      initialFilters: queryInitial,
      query: adapter.query,
    });

    expect(state.draft.value).toEqual({
      keyword: "订单",
      status: "running",
      page: 3,
      active: true,
      tags: ["a", "b"],
    });
    expect(state.applied.value).toEqual(state.draft.value);
    expect(state.dirty.value).toBe(false);
    expect(adapter.writes).toHaveLength(0);
  });

  it("忽略初始条件中不存在的查询键", () => {
    const adapter = createAdapter({ keyword: "订单", unknown: "ignored" });
    const state = useSearchState<QueryFilters>({
      initialFilters: queryInitial,
      query: adapter.query,
    });
    expect(state.draft.value).not.toHaveProperty("unknown");
  });

  it("submit 把草稿写回查询，且省略默认值与空值字段", () => {
    const adapter = createAdapter();
    const state = useSearchState<QueryFilters>({
      initialFilters: queryInitial,
      query: adapter.query,
    });
    state.draft.value.keyword = "  订单  ";
    state.draft.value.status = "running";
    state.draft.value.active = true;

    state.submit();

    expect(adapter.writes).toHaveLength(1);
    expect(adapter.writes[0]).toEqual({ keyword: "  订单  ", status: "running", active: "true" });
  });

  it("reset 写回空查询并保留回调", () => {
    const adapter = createAdapter({ keyword: "订单" });
    const calls: QueryFilters[] = [];
    const state = useSearchState<QueryFilters>({
      initialFilters: queryInitial,
      query: adapter.query,
      onReset: (filters) => calls.push(filters),
    });
    state.draft.value.status = "running";

    state.reset();

    expect(adapter.writes).toEqual([{}]);
    expect(calls).toHaveLength(1);
    expect(calls[0]).toEqual(queryInitial);
  });

  it("apply 与 fromQuery 静默更新，不写回外部查询", () => {
    const adapter = createAdapter();
    const state = useSearchState<QueryFilters>({
      initialFilters: queryInitial,
      query: adapter.query,
    });

    state.apply({ ...queryInitial, keyword: "外部" });
    state.fromQuery({ keyword: "来自URL", page: "2", tags: "x,y" });

    expect(adapter.writes).toHaveLength(0);
    expect(state.applied.value).toMatchObject({ keyword: "来自URL", page: 2, tags: ["x", "y"] });
    expect(state.draft.value).toMatchObject({ keyword: "来自URL", page: 2 });
  });

  it("toQuery 默认使用已应用条件，可传入自定义条件", () => {
    const adapter = createAdapter();
    const state = useSearchState<QueryFilters>({
      initialFilters: queryInitial,
      query: adapter.query,
    });
    state.apply({ ...queryInitial, keyword: "订单", page: 2 });

    expect(state.toQuery()).toEqual({ keyword: "订单", page: "2" });
    expect(state.toQuery({ ...queryInitial, status: "stopped" })).toEqual({ status: "stopped" });
  });

  it("BigInt 等不可 JSON 序列化的值被跳过而不是抛错", () => {
    const state = useSearchState<Record<string, unknown>>({
      initialFilters: { keyword: "" },
    });

    state.apply({ keyword: "订单", nested: { count: 1n } });
    expect(state.toQuery()).toEqual({ keyword: "订单" });

    state.apply({ keyword: "订单", nested: [1n] });
    expect(state.toQuery()).toEqual({ keyword: "订单" });
  });

  it("数组字段含逗号时仍能正确往返序列化", () => {
    const adapter = createAdapter();
    const state = useSearchState<QueryFilters>({
      initialFilters: queryInitial,
      query: adapter.query,
    });

    state.apply({ ...queryInitial, tags: ["a,b", "c"] });
    state.submit();

    expect(adapter.writes[0]).toEqual({ tags: '["a,b","c"]' });
    expect(state.fromQuery({ tags: '["a,b","c"]' }).tags).toEqual(["a,b", "c"]);
  });

  it("对象字段以 JSON 形式往返序列化", () => {
    type RangeFilters = { keyword: string; range: { from: number; to: number } };
    const rangeInitial: RangeFilters = { keyword: "", range: { from: 0, to: 0 } };
    const adapter = createAdapter();
    const state = useSearchState<RangeFilters>({
      initialFilters: rangeInitial,
      query: adapter.query,
    });

    state.apply({ keyword: "", range: { from: 1, to: 9 } });
    state.submit();

    expect(adapter.writes[0]).toEqual({ range: '{"from":1,"to":9}' });
    expect(state.fromQuery({ range: '{"from":1,"to":9}' }).range).toEqual({ from: 1, to: 9 });
  });

  it("布尔查询值非法时回退到初始值", () => {
    const adapter = createAdapter({ active: "maybe" });
    const state = useSearchState<QueryFilters>({
      initialFilters: { ...queryInitial, active: true },
      query: adapter.query,
    });
    expect(state.draft.value.active).toBe(true);
  });

  it("查询值不是合法 JSON 时回退到初始值而不是抛错", () => {
    const adapter = createAdapter({ tags: "[broken]", keyword: "订单" });
    const state = useSearchState<QueryFilters>({
      initialFilters: queryInitial,
      query: adapter.query,
    });

    expect(state.draft.value.tags).toEqual([]);
    expect(state.draft.value.keyword).toBe("订单");
  });

  it("自定义 parse 抛错时初始化回退到初始条件", () => {
    const adapter = createAdapter({ q: "订单" });
    const state = useSearchState<QueryFilters>({
      initialFilters: queryInitial,
      query: {
        ...adapter.query,
        parse: () => {
          throw new Error("boom");
        },
      },
    });

    expect(state.draft.value).toEqual(queryInitial);
  });

  it("支持自定义 parse / serialize", () => {
    const adapter = createAdapter();
    const custom: SearchStateQuery<QueryFilters> = {
      read: adapter.query.read,
      write: adapter.query.write,
      parse: (raw) => ({ ...queryInitial, keyword: `kw:${String(raw.q ?? "")}` }),
      serialize: (filters) => {
        const out: Record<string, string> = {};
        if (filters.keyword) out.q = filters.keyword;
        return out;
      },
    };
    const state = useSearchState<QueryFilters>({
      initialFilters: queryInitial,
      query: custom,
    });
    expect(state.draft.value.keyword).toBe("kw:");
    expect(state.toQuery({ ...queryInitial, keyword: "订单" })).toEqual({ q: "订单" });
  });
});

describe("useSearchState · 即时模式", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("草稿变化立即写为已应用条件", async () => {
    const state = useSearchState<QueryFilters>({ initialFilters: queryInitial, live: true });
    state.draft.value.keyword = "订单";
    await nextTick();
    expect(state.applied.value.keyword).toBe("订单");
    expect(state.dirty.value).toBe(false);
  });

  it("URL 写入按 debounce 合并", async () => {
    vi.useFakeTimers();
    const adapter = createAdapter();
    const state = useSearchState<QueryFilters>({
      initialFilters: queryInitial,
      query: adapter.query,
      live: true,
      debounce: 100,
    });

    state.draft.value.keyword = "a";
    await nextTick();
    state.draft.value.keyword = "ab";
    await nextTick();
    expect(adapter.writes).toHaveLength(0);

    vi.advanceTimersByTime(99);
    expect(adapter.writes).toHaveLength(0);
    vi.advanceTimersByTime(1);
    expect(adapter.writes).toEqual([{ keyword: "ab" }]);
  });

  it("debounce 非法时回退为 250ms 而不是立即写入", async () => {
    vi.useFakeTimers();
    const adapter = createAdapter();
    const state = useSearchState<QueryFilters>({
      initialFilters: queryInitial,
      query: adapter.query,
      live: true,
      debounce: Number.NaN,
    });

    state.draft.value.keyword = "订单";
    await nextTick();
    vi.advanceTimersByTime(249);
    expect(adapter.writes).toHaveLength(0);
    vi.advanceTimersByTime(1);
    expect(adapter.writes).toEqual([{ keyword: "订单" }]);
  });

  it("flushQuery 立即写入待处理的查询且不重复", async () => {
    vi.useFakeTimers();
    const adapter = createAdapter();
    const state = useSearchState<QueryFilters>({
      initialFilters: queryInitial,
      query: adapter.query,
      live: true,
      debounce: 100,
    });

    state.draft.value.keyword = "订单";
    await nextTick();
    state.flushQuery();
    expect(adapter.writes).toEqual([{ keyword: "订单" }]);
    vi.advanceTimersByTime(200);
    expect(adapter.writes).toHaveLength(1);
  });

  it("reset 取消待写入并立即写回默认查询", async () => {
    vi.useFakeTimers();
    const adapter = createAdapter();
    const state = useSearchState<QueryFilters>({
      initialFilters: queryInitial,
      query: adapter.query,
      live: true,
      debounce: 100,
    });

    state.draft.value.keyword = "订单";
    await nextTick();
    state.reset();
    expect(adapter.writes).toEqual([{}]);
    vi.advanceTimersByTime(200);
    expect(adapter.writes).toHaveLength(1);
  });
});
