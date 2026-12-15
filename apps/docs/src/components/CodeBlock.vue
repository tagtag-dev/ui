<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from "vue";
import { copyText } from "@/lib/clipboard";
import { codeWrap as wrap } from "@/lib/code-wrap";
import { isNuxtMode } from "@/composables/useDocsMode";

const props = withDefaults(
  defineProps<{
    code?: string;
    /** Nuxt 模式下的代码变体；缺省时沿用 `code`。 */
    codeNuxt?: string;
    lang?: string;
    filename?: string;
    /** Nuxt 模式下的文件名；缺省时沿用 `filename`。 */
    filenameNuxt?: string;
    /** 去掉顶部条，直接展示代码。 */
    bare?: boolean;
  }>(),
  {
    code: "",
    codeNuxt: undefined,
    lang: "ts",
    filename: undefined,
    filenameNuxt: undefined,
    bare: false,
  },
);

const nuxtActive = computed(() => isNuxtMode.value && props.codeNuxt !== undefined);
const activeCode = computed(() => (nuxtActive.value ? (props.codeNuxt ?? "") : props.code));
const activeFilename = computed(() =>
  nuxtActive.value ? (props.filenameNuxt ?? props.filename) : props.filename,
);

type CopyState = "idle" | "copied" | "failed";

const emit = defineEmits<{ copied: [ok: boolean] }>();

const copyState = ref<CopyState>("idle");
const html = shallowRef("");
const highlighted = ref(false);
const label = computed(() => activeFilename.value ?? props.lang.toUpperCase());
const copyIcon = computed(() =>
  copyState.value === "copied"
    ? "i-lucide-check"
    : copyState.value === "failed"
      ? "i-lucide-x"
      : "i-lucide-copy",
);
const copyLabel = computed(() =>
  copyState.value === "copied" ? "已复制" : copyState.value === "failed" ? "复制失败" : "复制",
);
const liveMessage = computed(() =>
  copyState.value === "copied"
    ? "代码已复制"
    : copyState.value === "failed"
      ? "复制失败，请手动选择代码"
      : "",
);

let requestId = 0;
let copyTimer: number | undefined;

async function render(): Promise<void> {
  const source = activeCode.value;
  if (!source) {
    html.value = "";
    highlighted.value = false;
    return;
  }
  const current = ++requestId;
  try {
    const { highlightCode } = await import("@/lib/highlight");
    const result = await highlightCode(source, props.lang);
    if (current !== requestId) return;
    html.value = result;
    highlighted.value = true;
  } catch {
    if (current !== requestId) return;
    html.value = "";
    highlighted.value = false;
  }
}

onMounted(render);
watch(() => [activeCode.value, props.lang], render);

async function copyCode(): Promise<void> {
  if (!activeCode.value) return;
  const ok = await copyText(activeCode.value);
  copyState.value = ok ? "copied" : "failed";
  emit("copied", ok);
  window.clearTimeout(copyTimer);
  copyTimer = window.setTimeout(() => {
    copyState.value = "idle";
  }, 1800);
}

onBeforeUnmount(() => window.clearTimeout(copyTimer));
</script>

<template>
  <div
    class="code-block group relative overflow-hidden rounded-xl border border-default bg-elevated/40"
    :class="bare ? '' : 'my-3'"
  >
    <div
      v-if="!bare"
      class="flex items-center justify-between gap-3 border-b border-default/70 bg-elevated/50 px-3 py-1.5"
    >
      <span class="flex min-w-0 items-center gap-2 font-mono text-11 text-dimmed">
        <UIcon name="i-lucide-file-code-2" class="size-3.5 shrink-0" />
        <span class="truncate">{{ label }}</span>
        <UBadge v-if="nuxtActive" color="primary" variant="subtle" size="xs">Nuxt</UBadge>
      </span>
      <div class="flex shrink-0 items-center gap-0.5">
        <UButton
          size="xs"
          square
          :color="wrap ? 'primary' : 'neutral'"
          :variant="wrap ? 'soft' : 'ghost'"
          icon="i-lucide-wrap-text"
          :aria-pressed="wrap"
          :aria-label="wrap ? '取消自动换行' : '开启自动换行'"
          :title="wrap ? '取消自动换行' : '自动换行'"
          @click="wrap = !wrap"
        />
        <UButton
          size="xs"
          :color="copyState === 'failed' ? 'error' : 'neutral'"
          variant="ghost"
          :icon="copyIcon"
          :label="copyLabel"
          :disabled="!activeCode"
          :aria-label="copyLabel === '复制' ? '复制代码' : copyLabel"
          @click="copyCode"
        />
      </div>
    </div>

    <div
      v-if="bare && activeCode"
      class="absolute right-2 top-2 z-10 flex items-center gap-1 transition-opacity md:opacity-0 md:group-hover:opacity-100 md:focus-within:opacity-100"
    >
      <UButton
        size="xs"
        square
        :color="wrap ? 'primary' : 'neutral'"
        :variant="wrap ? 'soft' : 'ghost'"
        icon="i-lucide-wrap-text"
        :aria-pressed="wrap"
        :aria-label="wrap ? '取消自动换行' : '开启自动换行'"
        :title="wrap ? '取消自动换行' : '自动换行'"
        class="bg-default/80 backdrop-blur"
        @click="wrap = !wrap"
      />
      <UButton
        size="xs"
        square
        :color="copyState === 'failed' ? 'error' : 'neutral'"
        variant="soft"
        :icon="copyIcon"
        :aria-label="copyLabel === '复制' ? '复制代码' : copyLabel"
        :title="copyLabel"
        class="bg-default/80 backdrop-blur"
        @click="copyCode"
      />
    </div>
    <span class="sr-only" aria-live="polite">{{ liveMessage }}</span>

    <div
      v-if="highlighted"
      class="code-highlight code-scroll max-h-[34rem] overflow-auto focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-inset focus-visible:outline-none"
      :class="{ 'is-wrap': wrap }"
      role="region"
      :aria-label="`${label} 代码示例`"
      tabindex="0"
      v-html="html"
    />
    <pre
      v-else
      class="code-scroll max-h-[34rem] overflow-auto px-4 py-3 text-xs leading-6 text-highlighted focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-inset focus-visible:outline-none"
      :class="{ 'is-wrap': wrap }"
      role="region"
      :aria-label="`${label} 代码示例`"
      tabindex="0"
    ><code class="font-mono">{{ activeCode }}</code></pre>
  </div>
</template>

<style scoped>
.code-block :deep(.code-highlight pre),
.code-block :deep(pre.shiki) {
  margin: 0;
  padding: 0.875rem 1rem;
  overflow: visible;
  background: transparent !important;
  font-size: 0.75rem;
  line-height: 1.65;
}

@media (max-width: 639px) {
  .code-block :deep(.code-highlight pre),
  .code-block :deep(pre.shiki) {
    padding: 0.75rem 0.875rem;
  }
}

.code-block :deep(.shiki code) {
  display: block;
  counter-reset: code-line;
  font-family: var(--font-mono);
}

.code-block :deep(.shiki .line) {
  display: inline-block;
  min-width: 100%;
  min-height: 1.65em;
  padding-left: 2.25rem;
  position: relative;
  vertical-align: top;
}

.code-block :deep(.shiki .line::before) {
  counter-increment: code-line;
  content: counter(code-line);
  position: absolute;
  left: 0;
  width: 1.5rem;
  text-align: right;
  color: var(--ui-text-dimmed);
  opacity: 0.55;
  user-select: none;
}

/* 自动换行：长行在可视宽度内折行，不再横向滚动。 */
.code-block :deep(.is-wrap),
.code-block :deep(.is-wrap pre),
.code-block :deep(.is-wrap .line) {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

/* 横向滚动区域使用细滚动条，长代码更容易发现可以滚动。 */
.code-scroll {
  scrollbar-width: thin;
  scrollbar-color: var(--ui-border) transparent;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior-x: contain;
}

.code-scroll::-webkit-scrollbar {
  width: 10px;
  height: 10px;
}

.code-scroll::-webkit-scrollbar-thumb {
  border: 3px solid transparent;
  border-radius: 9999px;
  background: var(--ui-border);
  background-clip: content-box;
}

.code-scroll::-webkit-scrollbar-track {
  background: transparent;
}
</style>
