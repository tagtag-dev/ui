<script setup lang="ts">
/**
 * 水印：在容器上平铺一层不可交互的文本背景。
 *
 * <p>无对应原语，用内联 SVG 背景实现；图样生成拆到 `watermark.ts`。
 * 默认为 `absolute`，需要覆盖父级 `relative` 容器；整页水印可改 `fixed`。
 */
import { computed } from "vue";
import { resolveUi, type ClassValue, type UIProp } from "../../ui";
import { buildWatermarkDataUrl, resolveWatermarkOptions } from "./watermark";

const {
  text,
  fontSize,
  color,
  opacity,
  rotate,
  gapX,
  gapY,
  position,
  zIndex,
  ui,
  class: klass,
} = defineProps<{
  /** 水印文本。 */
  text: string;
  fontSize?: number;
  color?: string;
  opacity?: number;
  rotate?: number;
  gapX?: number;
  gapY?: number;
  position?: "absolute" | "fixed";
  zIndex?: number;
  ui?: UIProp;
  class?: ClassValue;
}>();
const resolvedUi = computed(() =>
  resolveUi({ root: "pointer-events-none inset-0 select-none" }, ui, klass),
);

// computed 内重建 options 字面量：依赖变化时重新求值解构变量，响应性完整。
const resolved = computed(() =>
  resolveWatermarkOptions({ text, fontSize, color, opacity, rotate, gapX, gapY }),
);
const style = computed(() => ({
  position: position ?? "absolute",
  zIndex: Number.isFinite(zIndex) ? zIndex : 10,
  backgroundImage: `url("${buildWatermarkDataUrl(resolved.value)}")`,
  backgroundRepeat: "repeat",
  backgroundSize: `${resolved.value.gapX}px ${resolved.value.gapY}px`,
}));
</script>

<template>
  <div data-slot="root" aria-hidden="true" :class="resolvedUi.root" :style="style">
    <slot />
  </div>
</template>
