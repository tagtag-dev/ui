import { afterEach, beforeEach, describe, expect, it } from "vite-plus/test";
import { defineComponent, h, nextTick, ref } from "vue";
import {
  useTablePersistence,
  type TablePersistenceOptions,
} from "../composables/useTablePersistence";
import type { DataTableDensity, DataTablePinning } from "../ui";
import { mountComponent } from "./helpers/mount";

const KEY = "tagtag:table-test";

function setupWritable() {
  const density = ref<DataTableDensity>("default");
  const columnVisibility = ref<Record<string, boolean>>({ name: true });
  const columnPinning = ref<DataTablePinning>({ left: [] });
  const columnFilters = ref<Record<string, string>>({});
  return { density, columnVisibility, columnPinning, columnFilters };
}

function makeHarness(includeFilters: boolean) {
  return defineComponent({
    props: { storageKey: { type: String, default: KEY } },
    setup(props) {
      const state = setupWritable();
      const options: TablePersistenceOptions = {
        storageKey: () => props.storageKey || undefined,
        density: state.density,
        columnVisibility: state.columnVisibility,
        columnPinning: state.columnPinning,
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
  columnFilters: Record<string, string>;
}

function vmOf(wrapper: ReturnType<typeof mountComponent>): HarnessVm {
  return wrapper.vm as unknown as HarnessVm;
}

describe("useTablePersistence", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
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

  it("未提供筛选时忽略持久化中的 columnFilters", () => {
    window.localStorage.setItem(KEY, JSON.stringify({ columnFilters: { q: "x" } }));

    const vm = vmOf(mountComponent(makeHarness(false), { props: { storageKey: KEY } }));

    expect(vm.columnFilters).toEqual({});
  });

  it("状态变化后回写 localStorage", async () => {
    const vm = vmOf(mountComponent(makeHarness(true), { props: { storageKey: KEY } }));

    vm.density = "compact";
    vm.columnVisibility = { name: false, age: true };
    vm.columnPinning = { right: ["age"] };
    vm.columnFilters = { q: "hi" };
    await nextTick();
    await nextTick();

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

  it("storageKey 为空时不读写 localStorage", async () => {
    const vm = vmOf(mountComponent(makeHarness(true), { props: { storageKey: "" } }));

    vm.density = "compact";
    await nextTick();
    await nextTick();

    expect(window.localStorage.getItem(KEY)).toBeNull();
  });
});
