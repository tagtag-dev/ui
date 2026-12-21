<script setup lang="ts">
/**
 * 文本差异查看器：逐行对比两个版本，支持统一视图与并排视图。
 *
 * <p>差异算法为内置 LCS，无外部依赖；行号、统计与空态可关，样式槽位可用 `ui` 覆盖。
 */
import { computed } from "vue";
import {
  resolveUi,
  type ClassValue,
  type DiffLineKind,
  type DiffSplitRow,
  type UIProp,
} from "../../ui";
import { uiConfig } from "../../config";
import { buildDiffSplitRows, computeLineDiff, diffStats } from "./diff";

const props = withDefaults(
  defineProps<{
    /** 变更前文本。 */
    before?: string;
    /** 变更后文本。 */
    after?: string;
    /** 统一视图（单列）或并排视图（左右两列）。 */
    mode?: "unified" | "split";
    /** 顶部标题，通常为文件名。 */
    title?: string;
    showLineNumbers?: boolean;
    showStats?: boolean;
    emptyText?: string;
    /** 内容区最大高度（数字按 px 处理），超出滚动。 */
    maxHeight?: string | number;
    /** 逐槽位覆写类名：root / header / title / stats / body / line / lineNumbers / lineNumber / marker / content / empty / splitRow / splitCell。 */
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    before: "",
    after: "",
    mode: "unified",
    title: "",
    showLineNumbers: true,
    showStats: true,
    emptyText: undefined,
    maxHeight: undefined,
    ui: undefined,
  },
);

defineSlots<{
  header?: (props: {
    stats: ReturnType<typeof diffStats>;
    added: number;
    removed: number;
  }) => unknown;
  empty?: () => unknown;
}>();

const resolvedUi = computed(() =>
  resolveUi(
    {
      root: "overflow-hidden rounded-lg border border-default bg-default text-default",
      header:
        "flex flex-wrap items-center justify-between gap-2 border-b border-default bg-elevated/50 px-3 py-2",
      title: "truncate font-mono text-xs font-medium text-default",
      stats: "flex items-center gap-2 text-xs tabular-nums",
      statAdd: "font-medium text-success",
      statRemove: "font-medium text-error",
      body: "overflow-auto font-mono text-xs leading-5",
      line: "flex min-h-5 min-w-full whitespace-pre",
      lineNumbers: "flex shrink-0 select-none border-r border-default bg-elevated/30 text-muted",
      lineNumber: "w-10 shrink-0 px-2 text-right tabular-nums",
      marker: "w-5 shrink-0 select-none text-center",
      content: "min-w-0 flex-1 pr-3",
      empty: "grid h-24 place-items-center px-3 text-xs text-muted",
      splitRow: "grid grid-cols-2 divide-x divide-default",
      splitCell: "flex min-w-0",
    },
    props.ui,
    props.class,
  ),
);

const KIND_ROW: Record<DiffLineKind, string> = {
  equal: "",
  add: "bg-success/10",
  remove: "bg-error/10",
};

const KIND_MARK: Record<DiffLineKind, string> = {
  equal: "text-muted",
  add: "text-success",
  remove: "text-error",
};

const KIND_TEXT: Record<DiffLineKind, string> = {
  equal: " ",
  add: "+",
  remove: "-",
};

const lines = computed(() => computeLineDiff(props.before, props.after));
const stats = computed(() => diffStats(lines.value));
const rows = computed<DiffSplitRow[]>(() => buildDiffSplitRows(lines.value));
const isEmpty = computed(() => lines.value.length === 0);

const bodyStyle = computed(() => {
  if (props.maxHeight === undefined) return undefined;
  if (typeof props.maxHeight === "number") {
    return Number.isFinite(props.maxHeight) && props.maxHeight > 0
      ? { maxHeight: `${props.maxHeight}px` }
      : undefined;
  }
  return props.maxHeight ? { maxHeight: props.maxHeight } : undefined;
});
</script>

<template>
  <section data-slot="root" :class="resolvedUi.root">
    <div v-if="title || showStats || $slots.header" data-slot="header" :class="resolvedUi.header">
      <slot name="header" :stats="stats" :added="stats.added" :removed="stats.removed">
        <span v-if="title" data-slot="title" :class="resolvedUi.title">{{ title }}</span>
        <span v-else />
        <span v-if="showStats" data-slot="stats" :class="resolvedUi.stats">
          <span data-slot="stat-added" :class="resolvedUi.statAdd">+{{ stats.added }}</span>
          <span data-slot="stat-removed" :class="resolvedUi.statRemove">-{{ stats.removed }}</span>
        </span>
      </slot>
    </div>

    <div v-if="isEmpty" data-slot="empty" :class="[resolvedUi.body, resolvedUi.empty]">
      <slot name="empty">{{ emptyText ?? uiConfig.diff.empty }}</slot>
    </div>

    <div v-else-if="mode === 'split'" data-slot="body" :class="resolvedUi.body" :style="bodyStyle">
      <div
        v-for="(row, index) in rows"
        :key="index"
        data-slot="split-row"
        :class="resolvedUi.splitRow"
      >
        <div
          data-slot="split-cell"
          :class="[
            resolvedUi.splitCell,
            resolvedUi.line,
            row.left ? KIND_ROW[row.left.kind] : 'bg-elevated/30',
          ]"
        >
          <template v-if="row.left">
            <span v-if="showLineNumbers" data-slot="line-numbers" :class="resolvedUi.lineNumbers">
              <span :class="resolvedUi.lineNumber">{{ row.left.oldLine ?? "" }}</span>
            </span>
            <span data-slot="marker" :class="[resolvedUi.marker, KIND_MARK[row.left.kind]]">{{
              KIND_TEXT[row.left.kind]
            }}</span>
            <span data-slot="content" :class="resolvedUi.content">{{ row.left.content }}</span>
          </template>
        </div>
        <div
          data-slot="split-cell"
          :class="[
            resolvedUi.splitCell,
            resolvedUi.line,
            row.right ? KIND_ROW[row.right.kind] : 'bg-elevated/30',
          ]"
        >
          <template v-if="row.right">
            <span v-if="showLineNumbers" data-slot="line-numbers" :class="resolvedUi.lineNumbers">
              <span :class="resolvedUi.lineNumber">{{ row.right.newLine ?? "" }}</span>
            </span>
            <span data-slot="marker" :class="[resolvedUi.marker, KIND_MARK[row.right.kind]]">{{
              KIND_TEXT[row.right.kind]
            }}</span>
            <span data-slot="content" :class="resolvedUi.content">{{ row.right.content }}</span>
          </template>
        </div>
      </div>
    </div>

    <div v-else data-slot="body" :class="resolvedUi.body" :style="bodyStyle">
      <div
        v-for="(line, index) in lines"
        :key="index"
        data-slot="line"
        :data-kind="line.kind"
        :class="[resolvedUi.line, KIND_ROW[line.kind]]"
      >
        <span v-if="showLineNumbers" data-slot="line-numbers" :class="resolvedUi.lineNumbers">
          <span :class="resolvedUi.lineNumber">{{ line.oldLine ?? "" }}</span>
          <span :class="resolvedUi.lineNumber">{{ line.newLine ?? "" }}</span>
        </span>
        <span data-slot="marker" :class="[resolvedUi.marker, KIND_MARK[line.kind]]">
          {{ KIND_TEXT[line.kind] }}
        </span>
        <span data-slot="content" :class="resolvedUi.content">{{ line.content }}</span>
      </div>
    </div>
  </section>
</template>
