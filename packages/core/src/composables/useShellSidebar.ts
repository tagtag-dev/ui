import { computed, ref, toValue, watch, type MaybeRefOrGetter } from "vue";
import { readStorage, writeStorage } from "../storage";
import { useResizablePanel } from "./useResizablePanel";

export interface ShellSidebarOptions {
  widthKey: MaybeRefOrGetter<string>;
  collapsedKey: MaybeRefOrGetter<string>;
  defaultWidth: MaybeRefOrGetter<number>;
  minWidth: MaybeRefOrGetter<number>;
  maxWidth?: MaybeRefOrGetter<number | undefined>;
  /** 折叠后的图标栏宽度，默认 64。 */
  collapsedWidth?: MaybeRefOrGetter<number | undefined>;
}

function readCollapsed(key: string): boolean {
  return readStorage(key) === "1";
}

/** 外壳侧栏的折叠 + 拖拽宽度：两个壳只有 key 不同，逻辑收成一份。 */
export function useShellSidebar(options: ShellSidebarOptions) {
  const collapsedKey = computed(() => toValue(options.collapsedKey));
  const collapsedWidth = computed(() => {
    const value = toValue(options.collapsedWidth);
    return value !== undefined && Number.isFinite(value) && value >= 0 ? value : 64;
  });
  const minWidth = computed(() => toValue(options.minWidth));
  const maxWidth = computed(() => toValue(options.maxWidth));

  const collapsed = ref(readCollapsed(collapsedKey.value));
  watch(collapsedKey, (key) => {
    collapsed.value = readCollapsed(key);
  });

  const {
    width: widthPx,
    dragging: resizing,
    onPointerDown: onResizeStart,
    onKeyDown: onResizeKey,
    resetWidth,
  } = useResizablePanel({
    storageKey: () => toValue(options.widthKey),
    defaultWidth: () => toValue(options.defaultWidth),
    minWidth: () => minWidth.value,
    maxWidth: () => maxWidth.value,
    edge: "right",
  });

  function toggleCollapsed(): void {
    collapsed.value = !collapsed.value;
    writeStorage(collapsedKey.value, collapsed.value ? "1" : "0");
  }

  const width = computed(() => `${collapsed.value ? collapsedWidth.value : widthPx.value}px`);

  return {
    collapsed,
    toggleCollapsed,
    width,
    widthPx,
    resizing,
    onResizeStart,
    onResizeKey,
    resetWidth,
    minWidth,
    maxWidth,
  };
}
