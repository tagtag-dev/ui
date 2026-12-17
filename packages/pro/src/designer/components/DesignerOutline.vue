<script setup lang="ts">
/**
 * 结构大纲：以树形列出容器与字段，解决深层嵌套时难以定位的问题。
 * 点击任意节点即选中；容器节点会自动缩进并显示子项数量。
 */
import UIcon from "@nuxt/ui/components/Icon.vue";
import type { DesignField } from "../types";

defineOptions({ name: "DesignerOutline" });

const props = withDefaults(
  defineProps<{
    fields: DesignField[];
    selectedKey: string | null;
    icons?: Record<string, string>;
    depth?: number;
  }>(),
  { depth: 0, icons: () => ({}) },
);

const emit = defineEmits<{ select: [key: string] }>();

const CONTAINER_ICONS: Record<string, string> = {
  group: "i-lucide-layout-panel-top",
  grid: "i-lucide-columns-2",
  tabs: "i-lucide-app-window",
  collapse: "i-lucide-chevrons-up-down",
};

function iconOf(field: DesignField): string {
  if (field.container) return CONTAINER_ICONS[field.container] ?? "i-lucide-box";
  return props.icons[field.widget] ?? "i-lucide-square-pen";
}

function labelOf(field: DesignField): string {
  return field.label || field.name || (field.container ? "未命名容器" : "未命名字段");
}
</script>

<template>
  <div class="space-y-px" data-testid="designer-outline">
    <template v-for="field in fields" :key="field.key">
      <button
        type="button"
        class="flex w-full items-center gap-1.5 rounded-md py-1 pr-1.5 text-left text-[11px] transition-colors"
        :class="
          selectedKey === field.key
            ? 'bg-primary/10 text-primary ring-1 ring-primary/20 ring-inset'
            : 'text-muted hover:bg-elevated/70 hover:text-highlighted'
        "
        :style="{ paddingLeft: `${4 + depth * 12}px` }"
        @click="emit('select', field.key)"
      >
        <UIcon
          :name="iconOf(field)"
          class="size-3.5 shrink-0"
          :class="field.container ? 'text-primary' : 'text-dimmed'"
        />
        <span class="truncate">{{ labelOf(field) }}</span>
        <span v-if="field.required && !field.container" class="text-error">*</span>
        <span
          v-if="field.container"
          class="ml-auto rounded bg-elevated px-1 text-[9px] font-medium text-dimmed"
        >
          {{ field.children?.length ?? 0 }}
        </span>
        <span v-else class="ml-auto shrink-0 font-mono text-[9px] text-dimmed">
          {{ field.widget }}
        </span>
      </button>

      <DesignerOutline
        v-if="field.container && field.children && field.children.length > 0"
        :fields="field.children"
        :selected-key="selectedKey"
        :icons="icons"
        :depth="depth + 1"
        @select="emit('select', $event)"
      />
    </template>
  </div>
</template>
