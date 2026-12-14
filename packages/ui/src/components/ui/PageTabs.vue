<script setup lang="ts">
/**
 * 页面级页签：分段式切换条，落在浅色浮层上，选中项为白色卡片。
 *
 * <p>与 `DataPanel` / 主题面板的分段控件保持同一套表面语言；页签只负责
 * 选中态与键盘导航（←/→/Home/End），内容由宿主按 `v-model` 渲染。
 */
import { computed, ref } from "vue";
import type { ComponentPublicInstance } from "vue";
import { resolveUi, type ClassValue, type PageTabItem, type UIProp } from "../../ui";

const props = withDefaults(
  defineProps<{ items: PageTabItem[]; modelValue?: string; ui?: UIProp; class?: ClassValue }>(),
  { modelValue: "" },
);

const emit = defineEmits<{ "update:modelValue": [value: string] }>();

const resolvedUi = computed(() => resolveUi({ root: "min-w-0" }, props.ui, props.class));

const current = computed(() => props.modelValue || props.items[0]?.key || "");

const tabEls = ref<HTMLButtonElement[]>([]);

function isActive(key: string): boolean {
  return key === current.value;
}

function select(key: string): void {
  if (key === current.value) return;
  emit("update:modelValue", key);
}

function setTabRef(el: Element | ComponentPublicInstance | null, index: number): void {
  if (el instanceof HTMLButtonElement) tabEls.value[index] = el;
}

function onKeydown(event: KeyboardEvent, index: number): void {
  const count = props.items.length;
  if (!count) return;
  let next = index;
  if (event.key === "ArrowRight") next = (index + 1) % count;
  else if (event.key === "ArrowLeft") next = (index - 1 + count) % count;
  else if (event.key === "Home") next = 0;
  else if (event.key === "End") next = count - 1;
  else return;
  event.preventDefault();
  const item = props.items[next];
  if (!item) return;
  select(item.key);
  tabEls.value[next]?.focus();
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
        :ref="(el) => setTabRef(el, index)"
        type="button"
        role="tab"
        :aria-selected="isActive(item.key)"
        :tabindex="isActive(item.key) ? 0 : -1"
        class="group flex shrink-0 items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:outline-none"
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
          class="rounded-full px-1.5 text-11 font-medium tabular-nums transition-colors"
          :class="isActive(item.key) ? 'bg-primary/10 text-primary' : 'bg-default/80 text-dimmed'"
        >
          {{ item.count }}
        </span>
      </button>
    </div>
  </div>
</template>
