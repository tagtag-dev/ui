<script setup lang="ts">
/**
 * 品牌砖：直接铺满吉祥物（`tagtag-mascot.svg`），不套底色、不加内边距。
 * 外壳的移动顶栏 / 侧栏 / 抽屉 / 顶栏共用，只有「尺寸」与「是否带轻投影」两种差异。
 */
import BrandMark from "./BrandMark.vue";

withDefaults(defineProps<{ size?: "sm" | "md"; lift?: boolean }>(), {
  size: "md",
  lift: true,
});
</script>

<template>
  <span
    class="flex shrink-0 items-center justify-center"
    :class="[size === 'md' ? 'size-9' : 'size-8', lift ? 'drop-shadow-sm' : '']"
  >
    <BrandMark class="h-full w-full" />
  </span>
</template>
