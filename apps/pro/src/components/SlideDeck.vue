<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, provide, shallowRef, useTemplateRef } from "vue";
import ProHeader from "@/components/ProHeader.vue";
import { proDeckKey } from "./deck";

const props = defineProps<{
  /** 幻灯片总页数。 */
  total: number;
  /** 当前页面的主题名称，用于页脚与导航。 */
  label: string;
  /** 章节标题，用于右侧章节指示轨。 */
  chapters?: string[];
}>();

const root = useTemplateRef<HTMLElement>("root");
const active = shallowRef(0);
let ticking = false;

const chapterLabels = computed(() => {
  if (props.chapters && props.chapters.length > 0) return props.chapters;
  return Array.from({ length: props.total }, (_, index) => `第 ${index + 1} 页`);
});

function padLabel(value: number): string {
  return String(value).padStart(2, "0");
}

function slides(): HTMLElement[] {
  return Array.from(root.value?.querySelectorAll<HTMLElement>("[data-slide]") ?? []);
}

function goTo(index: number): void {
  if (index < 0 || index >= props.total) return;
  const target = slides()[index];
  if (!target) return;
  active.value = index;
  const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  const top = target.getBoundingClientRect().top + window.scrollY - 64;
  window.scrollTo({ top: Math.max(0, top), behavior: reduceMotion ? "auto" : "smooth" });
}

function syncActive(): void {
  ticking = false;
  const items = slides();
  if (items.length === 0) return;
  const anchor = window.innerHeight * 0.36;
  let current = 0;
  items.forEach((el, i) => {
    if (el.getBoundingClientRect().top <= anchor) current = i;
  });
  active.value = current;
}

function onScroll(): void {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(syncActive);
}

provide(proDeckKey, {
  label: props.label,
  active,
  total: computed(() => props.total),
  goTo,
});

onMounted(() => {
  syncActive();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
});

onBeforeUnmount(() => {
  window.removeEventListener("scroll", onScroll);
  window.removeEventListener("resize", onScroll);
});
</script>

<template>
  <div ref="root" class="pro-deck relative min-h-dvh bg-default text-default" data-slide-deck>
    <a href="#deck-main" class="pro-skip-link">跳到主要内容</a>
    <div aria-hidden="true" class="pro-deck-backdrop pointer-events-none fixed inset-0" />

    <ProHeader />

    <slot />

    <!-- 右侧章节指示轨：仅在版心外留有充足空白的宽屏显示，避免压住卡片 -->
    <nav
      aria-label="章节导航"
      class="biz-rail fixed top-1/2 right-4 z-sticky hidden -translate-y-1/2 flex-col items-center gap-1 rounded-xl px-1.5 py-2.5 2xl:flex"
      data-deck-rail
    >
      <button
        v-for="(chapter, index) in chapterLabels"
        :key="chapter"
        type="button"
        class="biz-rail-item"
        :aria-label="`第 ${index + 1} 页：${chapter}`"
        :aria-current="active === index ? 'true' : undefined"
        @click="goTo(index)"
      >
        <span class="biz-rail-tip">{{ padLabel(index + 1) }} · {{ chapter }}</span>
      </button>
    </nav>
  </div>
</template>
