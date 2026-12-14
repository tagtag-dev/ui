import {
  computed,
  getCurrentInstance,
  onBeforeUnmount,
  onMounted,
  ref,
  toValue,
  type ComputedRef,
  type MaybeRefOrGetter,
  type Ref,
} from "vue";
import { readStorage, writeStorage } from "../storage";

/** 把宽度收进 `[minWidth, 上限]`；视口比下限还窄时以视口为准。 */
export function clampPanelWidth(
  width: number,
  viewportWidth: number,
  minWidth: number,
  maxWidth?: number,
): number {
  const viewport = Number.isFinite(viewportWidth) && viewportWidth > 0 ? viewportWidth : minWidth;
  const lower = Math.min(minWidth, viewport);
  const upper = Math.max(lower, maxWidth === undefined ? viewport : Math.min(maxWidth, viewport));
  const normalized = Number.isFinite(width) ? width : minWidth;
  return Math.min(Math.max(normalized, lower), upper);
}

export type ResizeEdge = "left" | "right";

/** 拖拽位移 -> 新宽度（`right` 是左侧栏：往右拖变宽）。 */
export function widthFromDrag(
  startWidth: number,
  startX: number,
  currentX: number,
  edge: ResizeEdge = "left",
): number {
  const delta = edge === "right" ? currentX - startX : startX - currentX;
  return startWidth + delta;
}

export interface UseResizablePanelOptions {
  storageKey: MaybeRefOrGetter<string>;
  defaultWidth: MaybeRefOrGetter<number>;
  minWidth: MaybeRefOrGetter<number>;
  maxWidth?: MaybeRefOrGetter<number | undefined>;
  edge?: ResizeEdge;
}

export interface UseResizablePanelReturn {
  width: ComputedRef<number>;
  maxWidth: ComputedRef<number>;
  dragging: Ref<boolean>;
  onPointerDown: (event: PointerEvent) => void;
  onKeyDown: (event: KeyboardEvent) => void;
  setWidth: (width: number) => void;
  resetWidth: () => void;
}

const sharedWidths = new Map<string, Ref<number>>();

function readStoredWidth(key: string): number | null {
  const raw = readStorage(key);
  if (!raw) return null;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

function sharedPanelWidthRef(storageKey: string, fallbackWidth: number): Ref<number> {
  const hit = sharedWidths.get(storageKey);
  if (hit) return hit;
  const created = ref(readStoredWidth(storageKey) ?? fallbackWidth);
  sharedWidths.set(storageKey, created);
  return created;
}

/** 面板宽度可拖拽：拖动改宽、方向键微调、双击复位，宽度按 storageKey 共享。 */
export function useResizablePanel(options: UseResizablePanelOptions): UseResizablePanelReturn {
  const edge: ResizeEdge = options.edge ?? "left";

  const storageKey = computed(() => toValue(options.storageKey));
  const defaultWidth = computed(() => toValue(options.defaultWidth));
  const minWidth = computed(() => toValue(options.minWidth));
  const maxWidthOption = computed(() => toValue(options.maxWidth));

  /**
   * 宽度按 `storageKey` 共享；key 变化（外壳配置异步就绪 / 切换布局）时重新解析到
   * 对应的共享 ref，而不是继续读写旧 key 的值。computed getter 读取 `storageKey`，
   * 因此 key 变化会自动触发重新取值。
   */
  const width = computed<number>({
    get: () => sharedPanelWidthRef(storageKey.value, defaultWidth.value).value,
    set: (value: number) => {
      sharedPanelWidthRef(storageKey.value, defaultWidth.value).value = value;
    },
  });

  const viewportWidth = ref(typeof window === "undefined" ? defaultWidth.value : window.innerWidth);
  const dragging = ref(false);

  const effectiveWidth = computed(() =>
    clampPanelWidth(width.value, viewportWidth.value, minWidth.value, maxWidthOption.value),
  );
  const maxWidth = computed(() =>
    Math.max(
      Math.min(viewportWidth.value, maxWidthOption.value ?? viewportWidth.value),
      minWidth.value,
    ),
  );

  let dragStartX = 0;
  let dragStartWidth = 0;
  let previousCursor = "";
  let previousUserSelect = "";

  function lockDocument(): void {
    if (typeof document === "undefined") return;
    previousCursor = document.body.style.cursor;
    previousUserSelect = document.body.style.userSelect;
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
  }

  function unlockDocument(): void {
    if (typeof document === "undefined") return;
    document.body.style.cursor = previousCursor;
    document.body.style.userSelect = previousUserSelect;
  }

  function persist(): void {
    writeStorage(storageKey.value, String(Math.round(width.value)));
  }

  function onPointerMove(event: PointerEvent): void {
    if (!dragging.value) return;
    event.preventDefault();
    width.value = clampPanelWidth(
      widthFromDrag(dragStartWidth, dragStartX, event.clientX, edge),
      viewportWidth.value,
      minWidth.value,
      maxWidthOption.value,
    );
  }

  function stopDragging(): void {
    if (!dragging.value) return;
    dragging.value = false;
    unlockDocument();
    persist();
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerup", stopDragging);
    window.removeEventListener("pointercancel", stopDragging);
    window.removeEventListener("blur", stopDragging);
  }

  function onPointerDown(event: PointerEvent): void {
    if (event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();
    dragStartX = event.clientX;
    dragStartWidth = effectiveWidth.value;
    dragging.value = true;
    lockDocument();
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", stopDragging);
    window.addEventListener("pointercancel", stopDragging);
    window.addEventListener("blur", stopDragging);
  }

  function onKeyDown(event: KeyboardEvent): void {
    const step = event.shiftKey ? 64 : 16;
    const widenKey = edge === "right" ? "ArrowRight" : "ArrowLeft";
    const shrinkKey = edge === "right" ? "ArrowLeft" : "ArrowRight";
    let next: number | null = null;
    if (event.key === widenKey) next = effectiveWidth.value + step;
    else if (event.key === shrinkKey) next = effectiveWidth.value - step;
    else if (event.key === "Home") next = defaultWidth.value;
    if (next === null) return;
    event.preventDefault();
    width.value = clampPanelWidth(next, viewportWidth.value, minWidth.value, maxWidthOption.value);
    persist();
  }

  function setWidth(px: number): void {
    const upper =
      maxWidthOption.value === undefined
        ? Number.POSITIVE_INFINITY
        : Math.max(minWidth.value, maxWidthOption.value);
    const normalized = Number.isFinite(px) ? px : defaultWidth.value;
    width.value = Math.min(Math.max(normalized, minWidth.value), upper);
    persist();
  }

  function resetWidth(): void {
    setWidth(defaultWidth.value);
  }

  function onWindowResize(): void {
    viewportWidth.value = window.innerWidth;
  }

  if (getCurrentInstance()) {
    onMounted(() => {
      viewportWidth.value = window.innerWidth;
      window.addEventListener("resize", onWindowResize);
    });

    onBeforeUnmount(() => {
      stopDragging();
      window.removeEventListener("resize", onWindowResize);
    });
  }

  return {
    width: effectiveWidth,
    maxWidth,
    dragging,
    onPointerDown,
    onKeyDown,
    setWidth,
    resetWidth,
  };
}
