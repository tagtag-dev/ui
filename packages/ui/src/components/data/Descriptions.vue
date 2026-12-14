<script setup lang="ts">
/**
 * 描述列表：区分 KeyValueGrid 的「轻量内联」形态，这里带标题 / 操作区，
 * 支持响应式列数、跨列与描边表格样式，适合详情页的分组信息展示。
 *
 * <p>无对应原语，用 Tailwind 组合；语义色与边框走 Nuxt UI 令牌。每项可用
 * `item.key`（缺省 `label`）作具名插槽自定义值，或用通用 `#value` 兜底。
 */
import { computed } from "vue";
import { resolveUi, type ClassValue, type DescriptionsItem, type UIProp } from "../../ui";
import { descriptionsGridClass, descriptionsSpanClass } from "./descriptions";

const props = withDefaults(
  defineProps<{
    items: DescriptionsItem[];
    /** 响应式列数：移动端单列，`sm` 起按该值分栏。 */
    columns?: 1 | 2 | 3 | 4;
    /** 标题 / 描述。 */
    title?: string;
    description?: string;
    /** 描边表格样式（项之间显示分隔线）。 */
    bordered?: boolean;
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    columns: 2,
    title: undefined,
    description: undefined,
    bordered: false,
    ui: undefined,
    class: undefined,
  },
);

const hasHeader = computed(() => Boolean(props.title || props.description));

const resolvedUi = computed(() =>
  resolveUi(
    {
      root: "flex flex-col gap-3",
      header: "flex flex-wrap items-start justify-between gap-2",
      heading: "min-w-0",
      title: "text-sm font-semibold text-highlighted",
      description: "mt-0.5 text-xs text-muted",
      extra: "flex shrink-0 items-center gap-2",
      grid: descriptionsGridClass(props.columns, props.bordered),
      item: props.bordered ? "bg-default px-4 py-3" : "",
      label: "text-xs text-muted",
      value: props.bordered ? "mt-1 text-sm text-highlighted" : "mt-0.5 text-sm text-highlighted",
    },
    props.ui,
    props.class,
  ),
);

defineSlots<{
  /** 整块标题区（替代默认标题描述）。 */
  header?(): unknown;
  /** 标题右侧操作区。 */
  extra?(): unknown;
  /** 通用值插槽，接收当前项。 */
  value?(props: { item: DescriptionsItem; value: DescriptionsItem["value"] }): unknown;
}>();
</script>

<template>
  <section data-slot="root" :class="resolvedUi.root">
    <div
      v-if="hasHeader || $slots.header || $slots.extra"
      data-slot="header"
      :class="resolvedUi.header"
    >
      <slot name="header">
        <div data-slot="heading" :class="resolvedUi.heading">
          <h3 v-if="title" data-slot="title" :class="resolvedUi.title">{{ title }}</h3>
          <p v-if="description" data-slot="description" :class="resolvedUi.description">
            {{ description }}
          </p>
        </div>
      </slot>
      <div v-if="$slots.extra" data-slot="extra" :class="resolvedUi.extra">
        <slot name="extra" />
      </div>
    </div>

    <dl data-slot="grid" :class="resolvedUi.grid">
      <div
        v-for="item in items"
        :key="item.key ?? item.label"
        data-slot="item"
        :class="[resolvedUi.item, descriptionsSpanClass(item.span)]"
      >
        <dt data-slot="label" :class="resolvedUi.label">{{ item.label }}</dt>
        <dd data-slot="value" :class="resolvedUi.value">
          <slot :name="(item.key ?? item.label) as never" :item="item" :value="item.value">
            <slot name="value" :item="item" :value="item.value">
              <span :class="item.mono ? 'font-mono tabular-nums' : ''">
                {{ item.value ?? "—" }}
              </span>
            </slot>
          </slot>
        </dd>
      </div>
    </dl>
  </section>
</template>
