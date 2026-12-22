<script setup lang="ts">
/**
 * 通用命令面板：`UDashboardSearch` 的独立封装，与外壳搜索解耦。
 *
 * <p>宿主传入分组与命令项即可；支持标题、说明、快捷键、搜索词双向绑定，
 * 选中末级项时抛出 `select` 并默认关闭面板。
 */
import { computed } from "vue";
import type { CommandPaletteGroup, CommandPaletteItem } from "@nuxt/ui";
import { uiConfig } from "../config";
import type { ClassValue, UIProp } from "../ui";

const open = defineModel<boolean>("open", { default: false });
const searchTerm = defineModel<string>("searchTerm", { default: "" });

const props = withDefaults(
  defineProps<{
    groups: CommandPaletteGroup<CommandPaletteItem>[];
    placeholder?: string;
    title?: string;
    description?: string;
    /** 打开面板的快捷键，默认 `meta_k`。 */
    shortcut?: string;
    size?: "sm" | "md" | "lg";
    loading?: boolean;
    /** 选中命令后自动关闭，默认 true。 */
    closeOnSelect?: boolean;
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    placeholder: undefined,
    title: undefined,
    description: undefined,
    shortcut: "meta_k",
    size: "md",
    loading: false,
    closeOnSelect: true,
    ui: undefined,
  },
);

const emit = defineEmits<{
  select: [item: CommandPaletteItem];
}>();

/**
 * 包一层 `onSelect`：保留宿主原有的回调，同时抛出统一 `select` 事件。
 * 有 children 的项由 UCommandPalette 处理为进入下一级，不会触发这里。
 */
const preparedGroups = computed<CommandPaletteGroup<CommandPaletteItem>[]>(() =>
  props.groups.map((group) => ({
    ...group,
    items: group.items?.map((item) => ({
      ...item,
      onSelect: (event: Event) => {
        item.onSelect?.(event);
        emit("select", item);
        if (props.closeOnSelect) open.value = false;
      },
    })),
  })),
);

const placeholderText = computed(() => props.placeholder ?? uiConfig.common.search);
</script>

<template>
  <UDashboardSearch
    v-model:open="open"
    v-model:search-term="searchTerm"
    :groups="preparedGroups"
    :placeholder="placeholderText"
    :title="title"
    :description="description"
    :shortcut="shortcut"
    :size="size"
    :loading="loading"
    :color-mode="false"
    :ui="props.ui"
    :class="props.class"
  />
</template>
