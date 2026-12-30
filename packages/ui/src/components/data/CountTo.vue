<script setup lang="ts">
/**
 * 数字滚动：从 `from` 缓动到 `value`，支持精度、千分位与前后缀。
 *
 * <p>使用 `requestAnimationFrame` + 指数缓出；尊重系统「减少动态效果」设置。
 * SSR 下直接渲染目标值（无 JS 时也是正确数值），挂载后再从起点开始动画。
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { easeOutExpo, formatNumber, interpolate } from "./format";

const {
  from = 0,
  duration = 1200,
  precision = 0,
  separator = ",",
  prefix = "",
  suffix = "",
  animated = true,
  value,
} = defineProps<{
  value: number;
  /** 动画起点，默认 0。 */
  from?: number;
  /** 动画时长（毫秒），默认 1200。 */
  duration?: number;
  precision?: number;
  separator?: string;
  prefix?: string;
  suffix?: string;
  animated?: boolean;
}>();

const display = ref(value);
const text = computed(
  () => `${prefix}${formatNumber(display.value, precision, separator)}${suffix}`,
);

let frame = 0;
let startTime = 0;
let startValue = 0;
let target = value;

function stop(): void {
  if (frame) {
    cancelAnimationFrame(frame);
    frame = 0;
  }
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function normalizedDuration(): number {
  if (!Number.isFinite(duration)) return 1200;
  return Math.max(0, duration);
}

function tick(now: number): void {
  const duration = normalizedDuration();
  const progress = duration > 0 ? Math.min(1, Math.max(0, (now - startTime) / duration)) : 1;
  display.value = interpolate(startValue, target, easeOutExpo(progress));
  if (progress < 1) {
    frame = requestAnimationFrame(tick);
  } else {
    display.value = target;
    frame = 0;
  }
}

function animateTo(value: number): void {
  stop();
  if (!animated || prefersReducedMotion()) {
    display.value = value;
    return;
  }
  startValue = Number.isFinite(display.value) ? display.value : 0;
  target = value;
  if (startValue === target || normalizedDuration() <= 0) {
    display.value = value;
    return;
  }
  startTime = performance.now();
  frame = requestAnimationFrame(tick);
}

watch(
  () => value,
  (value) => animateTo(value),
);

watch(
  () => animated,
  (animated) => {
    if (!animated) {
      stop();
      display.value = value;
    } else {
      animateTo(value);
    }
  },
);

onMounted(() => {
  if (!animated) {
    display.value = value;
    return;
  }
  // 首帧已渲染目标值（SSR / 水合），在浏览器绘制前退回起点再开始动画。
  display.value = Number.isFinite(from) ? from : 0;
  animateTo(value);
});

onBeforeUnmount(stop);

defineExpose({ display });
</script>

<template>
  <span data-slot="count-to" class="tabular-nums">{{ text }}</span>
</template>
