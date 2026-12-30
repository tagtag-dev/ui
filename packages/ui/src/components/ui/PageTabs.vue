<script setup lang="ts">
/**
 * 页面级页签：分段式切换条，落在浅色浮层上，选中项为白色卡片。
 *
 * <p>与 `DataPanel` / 主题面板的分段控件保持同一套表面语言；页签只负责
 * 选中态与键盘导航（←/→/Home/End），内容由宿主按 `v-model` 渲染。
 */
import { computed, useTemplateRef } from "vue";
import { resolveUi, type ClassValue, type PageTabItem, type UIProp } from "../../ui";

const {
  ui,
  class: klass,
  items,
  modelValue = "",
} = defineProps<{
  items: PageTabItem[];
  modelValue?: string;
  ui?: UIProp;
  class?: ClassValue;
}>();

// 注意：刻意不用 defineModel——defineModel 赋值会先改本地值（乐观更新），
// 而本组件是纯受控契约：选中态严格跟随父组件回流的 modelValue（典型场景
// 是路由/URL 驱动的页签，路由守卫拒绝跳转时 UI 不应先变）。仅抛出事件。
const emit = defineEmits<{ "update:modelValue": [value: string] }>();

const resolvedUi = computed(() => resolveUi({ root: "min-w-0" }, ui, klass));

const current = computed(() => modelValue || items[0]?.key || "");

const tabEls = useTemplateRef<HTMLButtonElement[]>("tab");

function isActive(key: string): boolean {
  return key === current.value;
}

function select(key: string): void {
  if (key === current.value) return;
  emit("update:modelValue", key);
}

function onKeydown(event: KeyboardEvent, index: number): void {
  const count = items.length;
  if (!count) return;
  let next = index;
  if (event.key === "ArrowRight") next = (index + 1) % count;
  else if (event.key === "ArrowLeft") next = (index - 1 + count) % count;
  else if (event.key === "Home") next = 0;
  else if (event.key === "End") next = count - 1;
  else return;
  event.preventDefault();
  const item = items[next];
  if (!item) return;
  select(item.key);
  tabEls.value?.[next]?.focus();
}
</script>

<template>
  <div data-slot="root" :class="resolvedUi.root">
    <div
      role="tablist"
      aria-orientation="horizontal"
      class="flex w-fit max-w-full items-center gap-1 overflow-x-auto rounded-xl border border-default/60 bg-elevated/40 p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      <button
        v-for="(item, index) in items"
        :key="item.key"
        ref="tab"
        type="button"
        role="tab"
        :aria-selected="isActive(item.key)"
        :tabindex="isActive(item.key) ? 0 : -1"
        class="group flex shrink-0 items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors"
        :class="
          isActive(item.key)
            ? 'bg-default text-highlighted shadow-sm ring-1 ring-default/60 ring-inset'
            : 'text-muted hover:bg-elevated/70 hover:text-default'
        "
        @click="select(item.key)"
        @keydown="onKeydown($event, index)"
      >
        <span
          v-if="item.icon"
          class="grid size-6 shrink-0 place-items-center rounded-md transition-colors"
          :class="
            isActive(item.key)
              ? 'bg-primary/10 text-primary'
              : 'bg-default/70 text-dimmed group-hover:text-muted'
          "
        >
          <UIcon :name="item.icon" class="size-3.5" />
        </span>
        <span class="truncate">{{ item.label }}</span>
        <span
          v-if="item.count"
          class="rounded-full px-1.5 text-12 font-medium tabular-nums transition-colors"
          :class="isActive(item.key) ? 'bg-primary/10 text-primary' : 'bg-default/80 text-dimmed'"
        >
          {{ item.count }}
        </span>
      </button>
    </div>
  </div>
</template>
