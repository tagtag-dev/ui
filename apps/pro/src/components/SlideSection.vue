<script setup lang="ts">
import { computed, inject } from "vue";
import { proDeckKey } from "./deck";

const props = withDefaults(
  defineProps<{
    /** 当前幻灯片页码（从 1 开始）。 */
    index: number;
    /** 顶部小标签，例如 LIVE PLAYGROUND。 */
    eyebrow: string;
    /** 标题；也可用 #title 插槽覆盖。 */
    title: string;
    description?: string;
    /** 封面页不渲染默认标题头，由页面自定义左右 Hero 版式。 */
    cover?: boolean;
    /** 兼容保留的色调参数（黑金商务风统一使用主色点缀）。 */
    tone?: "primary" | "info" | "success" | "warning";
    /** 兼容保留：版心已统一为 docs 的 90rem。 */
    wide?: boolean;
  }>(),
  { description: "", cover: false, tone: "primary", wide: false },
);

const ctx = inject(proDeckKey, null);

const total = computed(() => ctx?.total.value ?? 0);
const pageNumber = computed(() => String(props.index).padStart(2, "0"));
const pageLabel = computed(() => {
  return total.value > 0
    ? `${pageNumber.value} / ${String(total.value).padStart(2, "0")}`
    : pageNumber.value;
});
const label = computed(() => ctx?.label ?? "");
const hasPrev = computed(() => props.index > 1);
const hasNext = computed(() => total.value > 0 && props.index < total.value);

function prev(): void {
  ctx?.goTo(props.index - 2);
}

function next(): void {
  ctx?.goTo(props.index);
}
</script>

<template>
  <section
    :data-slide="index - 1"
    class="pro-slide relative flex min-h-[calc(100dvh-4rem)] flex-col overflow-x-clip"
  >
    <div class="vz-wrap flex flex-1 flex-col">
      <div
        class="flex flex-1 flex-col px-4 pt-6 pb-4 sm:px-6 md:pt-8 lg:px-10"
        :class="cover ? 'sm:pt-10 lg:pt-12' : ''"
      >
        <header v-if="!cover" class="pro-slide-header">
          <div class="flex flex-wrap items-center gap-2.5">
            <span class="pro-slide-num">{{ pageNumber }}</span>
            <span class="vz-mono text-11 font-medium tracking-[0.16em] text-dimmed uppercase">
              {{ eyebrow }}
            </span>
            <div v-if="$slots.actions" class="ml-auto flex flex-wrap items-center gap-2">
              <slot name="actions" />
            </div>
          </div>

          <h2 class="pro-slide-title mt-4 text-3xl font-semibold text-balance sm:text-4xl">
            <slot name="title">{{ title }}</slot>
          </h2>
          <p
            v-if="description || $slots.description"
            class="mt-3 max-w-3xl text-base leading-[1.8] text-pretty text-muted"
          >
            <slot name="description">{{ description }}</slot>
          </p>
        </header>

        <div class="relative min-h-0 flex-1" :class="cover ? 'mt-2 sm:mt-4' : 'mt-6'">
          <slot />
        </div>

        <footer
          class="pro-slide-footer vz-mono mt-5 flex flex-wrap items-center justify-between gap-3 pt-3.5 text-11 text-muted"
        >
          <div class="flex min-w-0 items-center gap-2.5">
            <span
              class="pro-brand-name font-sans text-xs font-semibold text-highlighted"
              translate="no"
              >TAGTAG PRO</span
            >
            <span class="text-dimmed" aria-hidden="true">/</span>
            <span class="truncate">{{ label }}</span>
            <span v-if="!cover" class="hidden truncate text-dimmed sm:inline">· {{ eyebrow }}</span>
          </div>

          <div class="flex items-center gap-1.5">
            <button
              type="button"
              class="biz-page-btn"
              :disabled="!hasPrev"
              aria-label="上一页"
              @click="prev"
            >
              <UIcon name="i-lucide-arrow-left" class="size-3" aria-hidden="true" />
              上一页
            </button>
            <span class="px-2 text-dimmed tabular-nums">{{ pageLabel }}</span>
            <button
              type="button"
              class="biz-page-btn"
              :disabled="!hasNext"
              aria-label="下一页"
              @click="next"
            >
              下一页
              <UIcon name="i-lucide-arrow-right" class="size-3" aria-hidden="true" />
            </button>
          </div>
        </footer>
      </div>
    </div>
  </section>
</template>
