<script setup lang="ts">
/**
 * 水印：在容器上平铺一层不可交互的文本背景。
 *
 * <p>无对应原语，用内联 SVG 背景实现；图样生成拆到 `watermark.ts`。
 * 默认为 `absolute`，需要覆盖父级 `relative` 容器；整页水印可改 `fixed`。
 */
import { computed } from "vue";
import { resolveUi, type ClassValue, type UIProp } from "../../ui";
import { buildWatermarkDataUrl } from "./watermark";

const props = withDefaults(
  defineProps<{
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
  }>(),
  {
    fontSize: 14,
    color: "#000000",
    opacity: 0.08,
    rotate: -22,
    gapX: 160,
    gapY: 160,
    position: "absolute",
    zIndex: 10,
    ui: undefined,
  },
);

const resolvedUi = computed(() =>
  resolveUi({ root: "pointer-events-none inset-0 select-none" }, props.ui, props.class),
);

const style = computed(() => ({
  position: props.position,
  zIndex: props.zIndex,
  backgroundImage: `url("${buildWatermarkDataUrl(props)}")`,
  backgroundRepeat: "repeat",
  backgroundSize: `${props.gapX}px ${props.gapY}px`,
}));
</script>

<template>
  <div data-slot="root" aria-hidden="true" :class="resolvedUi.root" :style="style">
    <slot />
  </div>
</template>
