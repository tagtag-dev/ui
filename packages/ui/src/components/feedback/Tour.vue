<script setup lang="ts">
/**
 * 新手引导 / 产品漫游：按步骤高亮页面目标并展示说明卡片。
 *
 * <p>目标用 CSS 选择器或函数声明，缺省时卡片居中；空间不足会自动翻转方位。
 * 支持遮罩、键盘左右切换与 Esc 关闭、下一步异步守卫，文案可覆盖。
 */
import { computed, nextTick, onBeforeUnmount, ref, watch } from "vue";
import {
  resolveUi,
  type ClassValue,
  type TourCloseReason,
  type TourPlacement,
  type TourStep,
  type UIProp,
} from "../../ui";
import { uiConfig } from "../../config";
import { resolveTourPosition, TOUR_CARD_WIDTH, TOUR_FALLBACK_HEIGHT, type TourRect } from "./tour";

const open = defineModel<boolean>("open", { default: false });
const current = defineModel<number>("current", { default: 0 });

const props = withDefaults(
  defineProps<{
    /** 引导步骤列表。 */
    steps: TourStep[];
    /** 步骤未指定方位时的默认方位。 */
    placement?: TourPlacement;
    /** 是否显示遮罩。 */
    mask?: boolean;
    /** Esc 关闭。 */
    closeOnEsc?: boolean;
    /** 点击遮罩关闭。 */
    closeOnOverlay?: boolean;
    /** 打开 / 切换步骤时将目标滚动到可视区。 */
    scrollIntoView?: boolean;
    /** 显示「跳过」按钮。 */
    showSkip?: boolean;
    nextLabel?: string;
    prevLabel?: string;
    finishLabel?: string;
    skipLabel?: string;
    /** 逐槽位覆写类名：root / overlay / mask / highlight / card / header / title / description / footer。 */
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    placement: "bottom",
    mask: true,
    closeOnEsc: true,
    closeOnOverlay: true,
    scrollIntoView: true,
    showSkip: true,
    nextLabel: undefined,
    prevLabel: undefined,
    finishLabel: undefined,
    skipLabel: undefined,
    ui: undefined,
  },
);

const emit = defineEmits<{
  change: [index: number, step: TourStep];
  finish: [];
  skip: [];
  close: [reason: TourCloseReason];
}>();

defineSlots<{
  title?: (props: { step: TourStep; index: number; total: number }) => unknown;
  description?: (props: { step: TourStep; index: number; total: number }) => unknown;
  footer?: (props: {
    step: TourStep;
    index: number;
    total: number;
    next: () => void;
    prev: () => void;
    finish: () => void;
    skip: () => void;
  }) => unknown;
}>();

const resolvedUi = computed(() =>
  resolveUi(
    {
      root: "fixed inset-0 z-[80]",
      overlay: "fixed inset-0",
      mask: "fixed inset-0 bg-black/45",
      highlight:
        "pointer-events-none fixed rounded-lg ring-2 ring-primary transition-[top,left,width,height] duration-150",
      card: "fixed z-10 w-80 max-w-[calc(100vw-1rem)] rounded-xl border border-default bg-default p-4 text-default shadow-xl",
      header: "flex items-start justify-between gap-3",
      title: "text-sm font-semibold text-default",
      description: "mt-1 text-xs leading-5 text-muted",
      footer: "mt-4 flex items-center justify-between gap-3",
    },
    props.ui,
    props.class,
  ),
);

const activeIndex = computed(() => {
  const max = Math.max(0, props.steps.length - 1);
  const currentIndex = current.value;
  const safeIndex =
    typeof currentIndex === "number" && Number.isFinite(currentIndex)
      ? Math.round(currentIndex)
      : 0;
  return Math.min(Math.max(0, safeIndex), max);
});
const total = computed(() => props.steps.length);
const step = computed<TourStep | null>(() => props.steps[activeIndex.value] ?? null);
const isMasked = computed(() => step.value?.mask ?? props.mask);

const viewport = ref({ width: 1024, height: 768 });
const targetRect = ref<TourRect | null>(null);
const measuredHeight = ref(0);
const cardRef = ref<HTMLElement | null>(null);
const busy = ref(false);
let sessionToken = 0;

const cardSize = computed(() => ({
  width: Math.min(TOUR_CARD_WIDTH, Math.max(160, viewport.value.width - 16)),
  height: measuredHeight.value > 0 ? measuredHeight.value : TOUR_FALLBACK_HEIGHT,
}));

const position = computed(() =>
  resolveTourPosition({
    target: targetRect.value,
    viewport: viewport.value,
    card: cardSize.value,
    placement: step.value?.placement ?? props.placement,
  }),
);

const cardStyle = computed(() => ({
  top: `${position.value.top}px`,
  left: `${position.value.left}px`,
  width: `${cardSize.value.width}px`,
}));

const highlightStyle = computed(() => {
  const rect = targetRect.value;
  if (!rect) return undefined;
  const padding = 4;
  return {
    top: `${Math.max(0, rect.y - padding)}px`,
    left: `${Math.max(0, rect.x - padding)}px`,
    width: `${rect.width + padding * 2}px`,
    height: `${rect.height + padding * 2}px`,
    boxShadow: isMasked.value ? "0 0 0 9999px rgb(0 0 0 / 0.45)" : undefined,
  };
});

function resolveTarget(): HTMLElement | null {
  const target = step.value?.target;
  if (!target || typeof document === "undefined") return null;
  if (typeof target === "function") {
    try {
      return target();
    } catch {
      return null;
    }
  }
  try {
    return document.querySelector(target) as HTMLElement | null;
  } catch {
    return null;
  }
}

function measure(scroll = false): void {
  if (typeof window !== "undefined") {
    viewport.value = {
      width: window.innerWidth || 1024,
      height: window.innerHeight || 768,
    };
  }
  const element = resolveTarget();
  if (element) {
    if (scroll && props.scrollIntoView && typeof element.scrollIntoView === "function") {
      try {
        element.scrollIntoView({ block: "nearest", inline: "nearest" });
      } catch {
        // 某些宿主环境不支持 scrollIntoView 选项，忽略即可。
      }
    }
    const rect = element.getBoundingClientRect();
    targetRect.value = {
      x: rect.left,
      y: rect.top,
      width: rect.width,
      height: rect.height,
    };
  } else {
    targetRect.value = null;
  }
  const height = cardRef.value?.offsetHeight ?? 0;
  if (height > 0) measuredHeight.value = height;
}

async function syncPosition(scroll = false): Promise<void> {
  if (!open.value) return;
  await nextTick();
  if (!open.value) return;
  measure(scroll);
}

function handleResize(): void {
  measure(false);
}

function handleKeydown(event: KeyboardEvent): void {
  if (!open.value) return;
  if (event.key === "Escape") {
    if (!props.closeOnEsc) return;
    event.preventDefault();
    close("escape");
    return;
  }
  if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
  const tag = (event.target as HTMLElement | null)?.tagName ?? "";
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
  event.preventDefault();
  if (event.key === "ArrowRight") void next();
  else prev();
}

function addListeners(): void {
  if (typeof window === "undefined") return;
  window.addEventListener("resize", handleResize);
  window.addEventListener("scroll", handleResize, true);
  window.addEventListener("keydown", handleKeydown);
}

function removeListeners(): void {
  if (typeof window === "undefined") return;
  window.removeEventListener("resize", handleResize);
  window.removeEventListener("scroll", handleResize, true);
  window.removeEventListener("keydown", handleKeydown);
}

function goTo(index: number): void {
  const target = Math.min(Math.max(0, index), Math.max(0, total.value - 1));
  if (target === activeIndex.value) return;
  current.value = target;
  const nextStep = props.steps[target];
  if (nextStep) emit("change", target, nextStep);
}

async function next(): Promise<void> {
  const activeStep = step.value;
  if (!activeStep || busy.value) return;
  if (activeIndex.value >= total.value - 1) {
    finish();
    return;
  }
  const token = sessionToken;
  busy.value = true;
  try {
    if (activeStep.beforeNext) {
      const result = await activeStep.beforeNext();
      if (result === false || !open.value || token !== sessionToken) return;
    }
    goTo(activeIndex.value + 1);
  } catch {
    // 守卫抛错时停留在当前步骤。
  } finally {
    if (token === sessionToken) busy.value = false;
  }
}

function prev(): void {
  if (busy.value) return;
  goTo(activeIndex.value - 1);
}

function finish(): void {
  emit("finish");
  open.value = false;
  emit("close", "finish");
}

function skip(): void {
  emit("skip");
  open.value = false;
  emit("close", "skip");
}

function close(reason: TourCloseReason): void {
  open.value = false;
  emit("close", reason);
}

function handleOverlay(): void {
  if (props.closeOnOverlay) close("overlay");
}

watch(
  () => open.value,
  (value) => {
    sessionToken += 1;
    if (value) {
      addListeners();
      void syncPosition(true);
    } else {
      removeListeners();
      targetRect.value = null;
      measuredHeight.value = 0;
      busy.value = false;
    }
  },
  { immediate: true },
);

watch(
  () => [activeIndex.value, props.steps] as const,
  () => {
    if (open.value) void syncPosition(true);
  },
);

onBeforeUnmount(removeListeners);
</script>

<template>
  <Teleport to="body">
    <div v-if="open && step" data-slot="root" :class="resolvedUi.root" role="presentation">
      <div data-slot="overlay" :class="resolvedUi.overlay" @click="handleOverlay" />
      <div v-if="isMasked && !targetRect" data-slot="mask" :class="resolvedUi.mask" />
      <div
        v-if="targetRect"
        data-slot="highlight"
        :class="resolvedUi.highlight"
        :style="highlightStyle"
      />
      <div
        ref="cardRef"
        data-slot="card"
        :class="resolvedUi.card"
        :style="cardStyle"
        role="dialog"
        aria-modal="true"
        :aria-label="step.title || uiConfig.tour.label"
        :data-placement="position.placement"
      >
        <div data-slot="header" :class="resolvedUi.header">
          <div class="min-w-0">
            <div v-if="step.title || $slots.title" data-slot="title" :class="resolvedUi.title">
              <slot name="title" :step="step" :index="activeIndex" :total="total">
                {{ step.title }}
              </slot>
            </div>
            <div
              v-if="step.description || $slots.description"
              data-slot="description"
              :class="resolvedUi.description"
            >
              <slot name="description" :step="step" :index="activeIndex" :total="total">
                {{ step.description }}
              </slot>
            </div>
          </div>
          <button
            type="button"
            class="-mr-1 -mt-1 grid size-7 shrink-0 place-items-center rounded-md text-muted transition-colors hover:bg-elevated hover:text-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
            :aria-label="uiConfig.tour.close"
            @click="close('action')"
          >
            <UIcon name="i-lucide-x" class="size-4" />
          </button>
        </div>
        <div data-slot="footer" :class="resolvedUi.footer">
          <div class="flex items-center gap-2">
            <span data-slot="progress" class="text-xs tabular-nums text-muted">
              {{ activeIndex + 1 }} / {{ total }}
            </span>
            <button
              v-if="showSkip && total > 1"
              type="button"
              class="text-xs text-muted transition-colors hover:text-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
              @click="skip"
            >
              {{ skipLabel ?? uiConfig.tour.skip }}
            </button>
          </div>
          <slot
            name="footer"
            :step="step"
            :index="activeIndex"
            :total="total"
            :next="next"
            :prev="prev"
            :finish="finish"
            :skip="skip"
          >
            <div class="flex items-center gap-2">
              <UButton
                v-if="activeIndex > 0"
                color="neutral"
                variant="soft"
                size="xs"
                :label="prevLabel ?? uiConfig.tour.prev"
                :disabled="busy"
                @click="prev"
              />
              <UButton
                size="xs"
                :label="
                  activeIndex >= total - 1
                    ? (finishLabel ?? uiConfig.tour.finish)
                    : (nextLabel ?? uiConfig.tour.next)
                "
                :loading="busy"
                @click="next"
              />
            </div>
          </slot>
        </div>
      </div>
    </div>
  </Teleport>
</template>
