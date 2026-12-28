import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { defineComponent, h, nextTick, ref } from "vue";
import {
  useTablePersistence,
  type TablePersistenceOptions,
} from "../composables/useTablePersistence";
import type { DataTableDensity, DataTableFilterState, DataTablePinning } from "../ui";
import { mountComponent } from "./helpers/mount";

const KEY = "tagtag:table-test";

function setupWritable() {
  const density = ref<DataTableDensity>("default");
  const columnVisibility = ref<Record<string, boolean>>({ name: true });
  const columnPinning = ref<DataTablePinning>({ left: [] });
  const columnOrder = ref<string[]>([]);
  const columnSizing = ref<Record<string, number>>({});
  const columnFilters = ref<DataTableFilterState>({});
  return { density, columnVisibility, columnPinning, columnOrder, columnSizing, columnFilters };
}

function makeHarness(includeFilters: boolean, includeLayout = false) {
  return defineComponent({
    props: { storageKey: { type: String, default: KEY } },
    setup(props) {
      const state = setupWritable();
      const options: TablePersistenceOptions = {
        storageKey: () => props.storageKey || undefined,
        density: state.density,
        columnVisibility: state.columnVisibility,
        columnPinning: state.columnPinning,
        columnOrder: includeLayout ? state.columnOrder : undefined,
        columnSizing: includeLayout ? state.columnSizing : undefined,
        columnFilters: includeFilters ? state.columnFilters : undefined,
      };
      useTablePersistence(options);
      return state;
    },
    render: () => h("div"),
  });
}

interface HarnessVm {
  density: DataTableDensity;
  columnVisibility: Record<string, boolean>;
  columnPinning: DataTablePinning;
  columnOrder: string[];
  columnSizing: Record<string, number>;
  columnFilters: DataTableFilterState;
}

function vmOf(wrapper: ReturnType<typeof mountComponent>): HarnessVm {
  return wrapper.vm as unknown as HarnessVm;
}

describe("useTablePersistence", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  it("挂载时从 localStorage 恢复密度、显隐、固定列与筛选", () => {
    window.localStorage.setItem(
      KEY,
      JSON.stringify({
        density: "compact",
        columnVisibility: { name: false },
        columnPinning: { left: ["name"] },
        columnFilters: { q: "abc" },
      }),
    );

    const vm = vmOf(mountComponent(makeHarness(true), { props: { storageKey: KEY } }));

    expect(vm.density).toBe("compact");
    expect(vm.columnVisibility).toEqual({ name: false });
    expect(vm.columnPinning).toEqual({ left: ["name"] });
    expect(vm.columnFilters).toEqual({ q: "abc" });
  });

  it("挂载恢复状态时不回写 localStorage", async () => {
    window.localStorage.setItem(KEY, JSON.stringify({ density: "compact" }));
    const setItem = vi.spyOn(Storage.prototype, "setItem");

    const vm = vmOf(mountComponent(makeHarness(true), { props: { storageKey: KEY } }));
    await nextTick();
    await nextTick();

    expect(vm.density).toBe("compact");
    expect(setItem).not.toHaveBeenCalled();
  });

  it("未提供筛选时忽略持久化中的 columnFilters", () => {
    window.localStorage.setItem(KEY, JSON.stringify({ columnFilters: { q: "x" } }));

    const vm = vmOf(mountComponent(makeHarness(false), { props: { storageKey: KEY } }));

    expect(vm.columnFilters).toEqual({});
  });

  it("状态变化后回写 localStorage", async () => {
    vi.useFakeTimers();
    const vm = vmOf(mountComponent(makeHarness(true), { props: { storageKey: KEY } }));

    vm.density = "compact";
    vm.columnVisibility = { name: false, age: true };
    vm.columnPinning = { right: ["age"] };
    vm.columnFilters = { q: "hi" };
    await nextTick();
    await vi.advanceTimersByTimeAsync(200);

    const saved = JSON.parse(window.localStorage.getItem(KEY) ?? "{}") as Record<string, unknown>;
    expect(saved.density).toBe("compact");
    expect(saved.columnVisibility).toEqual({ name: false, age: true });
    expect(saved.columnPinning).toEqual({ right: ["age"] });
    expect(saved.columnFilters).toEqual({ q: "hi" });
  });

  it("非法 JSON 不抛错，保留默认值", () => {
    window.localStorage.setItem(KEY, "not-json");

    const vm = vmOf(mountComponent(makeHarness(true), { props: { storageKey: KEY } }));

    expect(vm.density).toBe("default");
  });

  it("存储值为 null 时不卡死回写，后续变更仍持久化", async () => {
    vi.useFakeTimers();
    window.localStorage.setItem(KEY, "null");

    const vm = vmOf(mountComponent(makeHarness(true), { props: { storageKey: KEY } }));
    expect(vm.density).toBe("default");

    vm.density = "compact";
    await nextTick();
    await vi.advanceTimersByTimeAsync(200);

    expect(JSON.parse(window.localStorage.getItem(KEY) ?? "{}")).toMatchObject({
      density: "compact",
    });
  });

  it("损坏的字段类型被忽略且不抛错", () => {
    window.localStorage.setItem(
      KEY,
      JSON.stringify({
        density: "huge",
        columnVisibility: { name: "yes", age: true },
        columnPinning: { left: "name" },
        columnFilters: { q: 42, bad: { foo: 1 }, s: "ok", range: { min: 1, max: 5 } },
      }),
    );

    const vm = vmOf(mountComponent(makeHarness(true), { props: { storageKey: KEY } }));

    expect(vm.density).toBe("default");
    expect(vm.columnVisibility).toEqual({ name: true, age: true });
    expect(vm.columnPinning).toEqual({ left: [] });
    expect(vm.columnFilters).toEqual({ q: 42, s: "ok", range: { min: 1, max: 5 } });
  });

  it("storageKey 动态切换时读取新键保存的状态", async () => {
    const other = "tagtag:table-other";
    window.localStorage.setItem(
      KEY,
      JSON.stringify({ density: "compact", columnFilters: { q: "first" } }),
    );
    window.localStorage.setItem(
      other,
      JSON.stringify({ density: "default", columnFilters: { q: "second" } }),
    );
    const wrapper = mountComponent(makeHarness(true), { props: { storageKey: KEY } });
    const vm = vmOf(wrapper);
    expect(vm.density).toBe("compact");
    expect(vm.columnFilters).toEqual({ q: "first" });

    await wrapper.setProps({ storageKey: other });
    await nextTick();

    expect(vm.density).toBe("default");
    expect(vm.columnFilters).toEqual({ q: "second" });
  });

  it("storageKey 为空时不读写 localStorage", async () => {
    const vm = vmOf(mountComponent(makeHarness(true), { props: { storageKey: "" } }));

    vm.density = "compact";
    await nextTick();
    await nextTick();

    expect(window.localStorage.getItem(KEY)).toBeNull();
  });

  it("挂载时恢复列顺序与列宽，并过滤损坏项", () => {
    window.localStorage.setItem(
      KEY,
      JSON.stringify({
        columnOrder: ["age", "name", "age", 42, ""],
        columnSizing: { name: 220, age: 0, bad: -10, text: "80", nan: null },
      }),
    );

    const vm = vmOf(mountComponent(makeHarness(true, true), { props: { storageKey: KEY } }));

    expect(vm.columnOrder).toEqual(["age", "name"]);
    expect(vm.columnSizing).toEqual({ name: 220 });
  });

  it("列顺序与列宽变化后回写 localStorage", async () => {
    vi.useFakeTimers();
    const vm = vmOf(mountComponent(makeHarness(true, true), { props: { storageKey: KEY } }));

    vm.columnOrder = ["age", "name"];
    vm.columnSizing = { name: 180 };
    await nextTick();
    await vi.advanceTimersByTimeAsync(200);

    const saved = JSON.parse(window.localStorage.getItem(KEY) ?? "{}") as Record<string, unknown>;
    expect(saved.columnOrder).toEqual(["age", "name"]);
    expect(saved.columnSizing).toEqual({ name: 180 });
  });

  it("未启用列顺序与列宽选项时忽略持久化中的对应字段", async () => {
    vi.useFakeTimers();
    window.localStorage.setItem(
      KEY,
      JSON.stringify({ columnOrder: ["age", "name"], columnSizing: { name: 200 } }),
    );
    const vm = vmOf(mountComponent(makeHarness(true), { props: { storageKey: KEY } }));
    await nextTick();
    await nextTick();

    vm.density = "compact";
    await nextTick();
    await vi.advanceTimersByTimeAsync(200);

    expect(vm.columnOrder).toEqual([]);
    expect(vm.columnSizing).toEqual({});
    const saved = JSON.parse(window.localStorage.getItem(KEY) ?? "{}") as Record<string, unknown>;
    expect(saved.columnOrder).toBeUndefined();
    expect(saved.columnSizing).toBeUndefined();
  });

  it("连续变更合并写入，卸载时立即落盘", async () => {
    vi.useFakeTimers();
    const wrapper = mountComponent(makeHarness(true, true), { props: { storageKey: KEY } });
    const vm = vmOf(wrapper);

    vm.columnSizing = { name: 180 };
    await nextTick();
    vm.columnSizing = { name: 200 };
    await nextTick();
    vm.columnSizing = { name: 220 };
    await nextTick();
    expect(window.localStorage.getItem(KEY)).toBeNull();

    await vi.advanceTimersByTimeAsync(200);
    expect(JSON.parse(window.localStorage.getItem(KEY) ?? "{}")).toMatchObject({
      columnSizing: { name: 220 },
    });

    vm.columnSizing = { name: 240 };
    await nextTick();
    wrapper.unmount();
    expect(JSON.parse(window.localStorage.getItem(KEY) ?? "{}")).toMatchObject({
      columnSizing: { name: 240 },
    });
  });
});
