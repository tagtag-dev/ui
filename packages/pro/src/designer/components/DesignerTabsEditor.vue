<script setup lang="ts">
import { ref, watch } from "vue";
import UButton from "@nuxt/ui/components/Button.vue";
import UInput from "@nuxt/ui/components/Input.vue";
import type { DesignField } from "../types";

const props = defineProps<{
  field: DesignField;
}>();

const emit = defineEmits<{
  patch: [patch: Partial<Omit<DesignField, "key">>, tag: string];
}>();

const tabDrafts = ref<Array<{ key: string; label: string }>>([]);

function syncTabs(): void {
  tabDrafts.value = (props.field.tabs ?? []).map((tab) => ({ ...tab }));
}

watch(() => [props.field.key, props.field.tabs] as const, syncTabs, {
  immediate: true,
  deep: true,
});

function writeTabs(next: Array<{ key: string; label: string }>, tag = "container:tabs"): void {
  tabDrafts.value = next.map((tab) => ({ ...tab }));
  emit("patch", { tabs: next }, tag);
}

function renameTab(index: number, label: string): void {
  writeTabs(
    tabDrafts.value.map((tab, current) => (current === index ? { ...tab, label } : tab)),
    "container:tab-label",
  );
}

function addTab(): void {
  const used = new Set(tabDrafts.value.map((tab) => tab.key));
  let index = tabDrafts.value.length + 1;
  while (used.has(`tab${index}`)) index += 1;
  writeTabs([
    ...tabDrafts.value,
    { key: `tab${index}`, label: `标签页 ${tabDrafts.value.length + 1}` },
  ]);
}

function removeTab(key: string): void {
  const remaining = tabDrafts.value.filter((tab) => tab.key !== key);
  const fallback = remaining[0]?.key ?? "default";
  const children = (props.field.children ?? []).map((child) =>
    child.tab === key ? { ...child, tab: fallback } : child,
  );
  tabDrafts.value = remaining.map((tab) => ({ ...tab }));
  emit("patch", { tabs: remaining, children }, "container:remove-tab");
}

function moveTab(index: number, delta: number): void {
  const target = index + delta;
  if (target < 0 || target >= tabDrafts.value.length) return;
  const next = [...tabDrafts.value];
  const [moved] = next.splice(index, 1);
  if (!moved) return;
  next.splice(target, 0, moved);
  writeTabs(next, "container:tab-order");
}
</script>

<template>
  <div class="space-y-1.5">
    <div class="flex items-center justify-between">
      <span class="text-11 font-medium text-muted">标签页</span>
      <span class="text-10 text-dimmed">{{ tabDrafts.length }} 个</span>
    </div>
    <div v-for="(tab, index) in tabDrafts" :key="tab.key" class="flex items-center gap-1">
      <UInput
        :model-value="tab.label"
        size="xs"
        class="flex-1"
        placeholder="标签页名称"
        @update:model-value="(value: string | number) => renameTab(index, String(value ?? ''))"
      />
      <UButton
        icon="i-lucide-arrow-up"
        color="neutral"
        variant="ghost"
        size="xs"
        aria-label="上移标签页"
        :disabled="index === 0"
        @click="moveTab(index, -1)"
      />
      <UButton
        icon="i-lucide-arrow-down"
        color="neutral"
        variant="ghost"
        size="xs"
        aria-label="下移标签页"
        :disabled="index === tabDrafts.length - 1"
        @click="moveTab(index, 1)"
      />
      <UButton
        icon="i-lucide-x"
        color="neutral"
        variant="ghost"
        size="xs"
        aria-label="删除标签页"
        :disabled="tabDrafts.length <= 1"
        @click="removeTab(tab.key)"
      />
    </div>
    <UButton
      icon="i-lucide-plus"
      label="添加标签页"
      color="neutral"
      variant="soft"
      size="xs"
      block
      @click="addTab"
    />
    <p class="text-10 leading-4 text-dimmed">删除标签页时，其中的字段会移动到第一个标签页。</p>
  </div>
</template>
