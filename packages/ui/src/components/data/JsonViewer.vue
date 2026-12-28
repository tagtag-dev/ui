<script setup lang="ts">
/**
 * JSON 查看器：把任意 JSON 值渲染成可折叠的键值树。
 *
 * <p>无对应原语，用 Tailwind 组合；展开状态与扁平行构建拆到 `json.ts`，
 * 复杂 JSON 只渲染当前可见行，避免一次性铺开整棵树。
 */
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { resolveUi, type ClassValue, type UIProp } from "../../ui";
import { uiConfig } from "../../config";
import { buildJsonRows, collectJsonPaths, type JsonNodeKind } from "./json";

const props = withDefaults(
  defineProps<{
    /** 任意 JSON 值（对象、数组或基本类型）。 */
    value: unknown;
    /** 根节点标签，默认 `root`。 */
    rootLabel?: string;
    /** 初始展开层数：0 仅根收起，1 展开根，2 再展开第一层，默认 1。 */
    defaultExpandedDepth?: number;
    /** 内容区最大高度，默认 `24rem`。 */
    maxHeight?: string;
    /** 显示复制按钮，默认 `true`。 */
    copyable?: boolean;
    /** 是否带边框与底色，默认 `true`。 */
    bordered?: boolean;
    copyLabel?: string;
    copiedLabel?: string;
    emptyLabel?: string;
    expandLabel?: string;
    collapseLabel?: string;
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    rootLabel: "root",
    defaultExpandedDepth: 1,
    maxHeight: "24rem",
    copyable: true,
    bordered: true,
    copyLabel: undefined,
    copiedLabel: undefined,
    emptyLabel: undefined,
    expandLabel: undefined,
    collapseLabel: undefined,
    ui: undefined,
  },
);

const emit = defineEmits<{ copy: [text: string] }>();

const copyText = computed(() => props.copyLabel ?? uiConfig.jsonViewer.copy);
const copiedText = computed(() => props.copiedLabel ?? uiConfig.jsonViewer.copied);
const emptyText = computed(() => props.emptyLabel ?? uiConfig.jsonViewer.empty);
const expandText = computed(() => props.expandLabel ?? uiConfig.jsonViewer.expand);
const collapseText = computed(() => props.collapseLabel ?? uiConfig.jsonViewer.collapse);

const expanded = ref(new Set(collectJsonPaths(props.value, props.defaultExpandedDepth)));
const copied = ref(false);
let resetTimer: ReturnType<typeof setTimeout> | undefined;
let disposed = false;

watch(
  () => props.value,
  () => {
    expanded.value = new Set(collectJsonPaths(props.value, props.defaultExpandedDepth));
    copied.value = false;
  },
);

onBeforeUnmount(() => {
  disposed = true;
  if (resetTimer) clearTimeout(resetTimer);
});

const rows = computed(() =>
  buildJsonRows(props.value, expanded.value, { rootLabel: props.rootLabel }),
);

const resolvedUi = computed(() =>
  resolveUi(
    {
      root: [
        "overflow-hidden rounded-lg",
        props.bordered ? "border border-default bg-default" : "",
      ],
      toolbar: "flex items-center justify-end gap-2 border-b border-muted px-2 py-1",
      viewport: "overflow-auto [scrollbar-width:thin]",
      row: "flex items-start gap-1 px-3 py-0.5 font-mono text-xs leading-5",
    },
    props.ui,
    props.class,
  ),
);

const kindClass: Record<JsonNodeKind, string> = {
  object: "text-highlighted",
  array: "text-highlighted",
  string: "text-success",
  number: "text-info",
  boolean: "text-warning",
  null: "text-dimmed",
};

function toggle(path: string): void {
  const next = new Set(expanded.value);
  if (next.has(path)) next.delete(path);
  else next.add(path);
  expanded.value = next;
}

function textToCopy(): string {
  try {
    return JSON.stringify(props.value, null, 2) ?? String(props.value);
  } catch {
    const ancestors = new WeakSet<object>();
    try {
      return (
        JSON.stringify(
          props.value,
          (_key, item: unknown) => {
            if (item !== null && typeof item === "object") {
              if (ancestors.has(item)) return "[Circular]";
              ancestors.add(item);
            }
            return item;
          },
          2,
        ) ?? String(props.value)
      );
    } catch {
      return String(props.value);
    }
  }
}

async function copy(): Promise<void> {
  const text = textToCopy();
  emit("copy", text);
  if (typeof navigator === "undefined" || !navigator.clipboard?.writeText) return;
  try {
    await navigator.clipboard.writeText(text);
    if (disposed) return;
    copied.value = true;
    if (resetTimer) clearTimeout(resetTimer);
    resetTimer = setTimeout(() => {
      copied.value = false;
    }, 1500);
  } catch {
    copied.value = false;
  }
}
</script>

<template>
  <div data-slot="root" :class="resolvedUi.root">
    <div v-if="copyable" data-slot="toolbar" :class="resolvedUi.toolbar">
      <UButton
        size="xs"
        color="neutral"
        variant="ghost"
        :icon="copied ? 'i-lucide-check' : 'i-lucide-copy'"
        :label="copied ? copiedText : copyText"
        @click="copy"
      />
    </div>

    <div data-slot="viewport" :class="resolvedUi.viewport" :style="{ maxHeight }">
      <div v-if="!rows.length" class="px-3 py-6 text-center text-xs text-muted">
        {{ emptyText }}
      </div>
      <div
        v-for="row in rows"
        :key="row.path"
        data-slot="row"
        :class="resolvedUi.row"
        :style="{ paddingLeft: `${0.75 + row.depth * 0.9}rem` }"
      >
        <button
          v-if="row.expandable"
          type="button"
          class="relative mt-0.5 inline-flex size-3.5 shrink-0 items-center justify-center rounded-sm text-dimmed transition-colors after:absolute after:-inset-1 after:content-[''] hover:text-highlighted"
          :aria-label="row.expanded ? collapseText : expandText"
          :aria-expanded="row.expanded"
          @click="toggle(row.path)"
        >
          <UIcon
            name="i-lucide-chevron-right"
            class="size-3.5 transition-transform duration-fast"
            :class="row.expanded ? 'rotate-90' : ''"
          />
        </button>
        <span v-else class="mt-0.5 inline-block size-3.5 shrink-0" />

        <span class="min-w-0 break-all">
          <span class="text-toned">{{ row.label }}</span>
          <span class="text-dimmed">: </span>
          <span :class="kindClass[row.kind]">{{ row.preview }}</span>
        </span>
      </div>
    </div>
  </div>
</template>
