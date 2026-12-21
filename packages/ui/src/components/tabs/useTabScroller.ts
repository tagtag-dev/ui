import { nextTick, onBeforeUnmount, onMounted, ref } from "vue";

/**
 * 标签栏横向滚动：溢出检测、边缘渐隐、滚轮/按钮步进，以及活动标签自动可见。
 *
 * <p>只负责 DOM 量测与滚动，不感知标签数据。
 */
export function useTabScroller() {
  const scrollerEl = ref<HTMLElement | null>(null);
  const trackEl = ref<HTMLElement | null>(null);
  const leftArrowEl = ref<HTMLElement | null>(null);
  const rightArrowEl = ref<HTMLElement | null>(null);
  const overflowing = ref(false);
  const canScrollStart = ref(false);
  const canScrollEnd = ref(false);

  let resizeObserver: ResizeObserver | null = null;
  let edgeRaf = 0;

  function updateEdgeMasks(): boolean {
    const el = scrollerEl.value;
    if (!el) return false;
    const reserved =
      (leftArrowEl.value?.getBoundingClientRect().width ?? 0) +
      (rightArrowEl.value?.getBoundingClientRect().width ?? 0);
    const available = el.clientWidth + reserved;
    const max = Math.max(0, el.scrollWidth - el.clientWidth);
    const over = el.scrollWidth > available + 1;
    const nextStart = over && el.scrollLeft > 1;
    const nextEnd = over && el.scrollLeft < max - 1;
    const changed =
      over !== overflowing.value ||
      nextStart !== canScrollStart.value ||
      nextEnd !== canScrollEnd.value;
    overflowing.value = over;
    canScrollStart.value = nextStart;
    canScrollEnd.value = nextEnd;
    return changed;
  }

  async function settleEdgeMasks(): Promise<void> {
    for (let round = 0; round < 4; round += 1) {
      if (!updateEdgeMasks()) return;
      await nextTick();
    }
  }

  function scheduleEdgeUpdate(): void {
    if (edgeRaf) return;
    if (typeof requestAnimationFrame === "undefined") {
      void settleEdgeMasks();
      return;
    }
    edgeRaf = requestAnimationFrame(() => {
      edgeRaf = 0;
      void settleEdgeMasks();
    });
  }

  function onWheel(e: WheelEvent): void {
    const el = scrollerEl.value;
    if (!el || !e.deltaY || e.deltaX) return;
    e.preventDefault();
    el.scrollLeft += e.deltaY;
  }

  function scrollByStep(direction: -1 | 1): void {
    const el = scrollerEl.value;
    if (!el || typeof el.scrollBy !== "function") return;
    el.scrollBy({
      left: direction * Math.max(160, Math.round(el.clientWidth * 0.7)),
      behavior: "smooth",
    });
  }

  function revealActive(): void {
    const target = scrollerEl.value?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!target || typeof target.scrollIntoView !== "function") return;
    target.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
  }

  onMounted(() => {
    const el = scrollerEl.value;
    if (el && typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(scheduleEdgeUpdate);
      resizeObserver.observe(el);
      if (trackEl.value) resizeObserver.observe(trackEl.value);
    }
  });

  onBeforeUnmount(() => {
    resizeObserver?.disconnect();
    resizeObserver = null;
    if (edgeRaf && typeof cancelAnimationFrame === "function") cancelAnimationFrame(edgeRaf);
    edgeRaf = 0;
  });

  return {
    scrollerEl,
    trackEl,
    leftArrowEl,
    rightArrowEl,
    overflowing,
    canScrollStart,
    canScrollEnd,
    updateEdgeMasks,
    settleEdgeMasks,
    onWheel,
    scrollByStep,
    revealActive,
  };
}
