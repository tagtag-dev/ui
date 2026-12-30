<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from "vue";
import { copyText } from "@/lib/clipboard";
import { slugify } from "@/lib/slug";
import CodeBlock from "./CodeBlock.vue";

const props = withDefaults(
  defineProps<{
    title: string;
    description?: string;
    code?: string;
    lang?: string;
    filename?: string;
    id?: string;
    /** 预览区去掉内边距（表格类组件用）。 */
    flush?: boolean;
    /** 预览区不加边框、背景与内边距（演示组件自带外框时用）。 */
    bare?: boolean;
    /** 标题层级：默认 h3（嵌在章节内），独立成节时用 2。 */
    level?: 2 | 3;
  }>(),
  {
    description: undefined,
    code: "",
    lang: "vue",
    filename: undefined,
    id: undefined,
    flush: false,
    bare: false,
    level: 3,
  },
);

const showCode = ref(false);
const copiedAnchor = ref(false);
const anchorId = computed(() => props.id ?? slugify(props.title));
let copyTimer: number | undefined;

async function copyAnchor(event: MouseEvent): Promise<void> {
  event.preventDefault();
  history.replaceState(null, "", `#${anchorId.value}`);
  const ok = await copyText(
    `${window.location.origin}${window.location.pathname}#${anchorId.value}`,
  );
  copiedAnchor.value = ok;
  if (ok) {
    window.clearTimeout(copyTimer);
    copyTimer = window.setTimeout(() => {
      copiedAnchor.value = false;
    }, 1600);
  }
}

onBeforeUnmount(() => window.clearTimeout(copyTimer));
</script>

<template>
  <section :id="`section-${anchorId}`" class="docs-anchor space-y-3">
    <header class="flex flex-wrap items-start justify-between gap-3">
      <div class="min-w-0">
        <component
          :is="level === 2 ? 'h2' : 'h3'"
          :id="anchorId"
          class="group/anchor flex items-center gap-1.5 font-semibold tracking-tight text-highlighted"
          :class="level === 2 ? 'text-lg' : 'text-sm'"
        >
          <span>{{ title }}</span>
          <a
            :href="`#${anchorId}`"
            class="-ml-0.5 inline-flex size-5 items-center justify-center rounded-sm text-dimmed opacity-60 transition-colors hover:text-primary focus-visible:opacity-100 md:opacity-0 group-hover/anchor:opacity-100"
            :class="copiedAnchor ? 'text-primary md:opacity-100' : ''"
            :aria-label="copiedAnchor ? '小节链接已复制' : `复制「${title}」小节链接`"
            :title="copiedAnchor ? '已复制链接' : '复制小节链接'"
            @click="copyAnchor"
          >
            <UIcon :name="copiedAnchor ? 'i-lucide-check' : 'i-lucide-link'" class="size-3.5" />
          </a>
          <span class="sr-only" aria-live="polite">{{ copiedAnchor ? "小节链接已复制" : "" }}</span>
        </component>
        <p v-if="description" class="mt-1 text-sm leading-relaxed text-muted">{{ description }}</p>
      </div>
      <UButton
        v-if="code"
        size="xs"
        color="neutral"
        variant="subtle"
        :icon="showCode ? 'i-lucide-eye-off' : 'i-lucide-code-2'"
        :label="showCode ? '收起源码' : '查看源码'"
        @click="showCode = !showCode"
      />
    </header>

    <div
      data-docs-preview
      class="@container min-w-0"
      :class="
        bare
          ? ''
          : [
              'rounded-none border border-default bg-default',
              flush ? 'overflow-hidden' : 'p-4 sm:p-5',
            ]
      "
    >
      <slot />
    </div>

    <CodeBlock v-if="code && showCode" :code="code" :lang="lang" :filename="filename" bare />

    <slot name="notes" />
  </section>
</template>
