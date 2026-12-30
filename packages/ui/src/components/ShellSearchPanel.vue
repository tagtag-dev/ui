<script setup lang="ts">
/**
 * 外壳全局搜索面板：门户壳与后台壳共用同一套 Modal + Palette。
 * 只负责呈现，搜索分组由各壳按权限拼好传进来。
 */
import { computed } from "vue";
import type { CommandPaletteGroup, CommandPaletteItem } from "@nuxt/ui";
import { uiConfig } from "../config";

const { placeholder } = defineProps<{
  groups: CommandPaletteGroup<CommandPaletteItem>[];
  placeholder?: string;
}>();

const open = defineModel<boolean>("open", { default: false });

const resolvedPlaceholder = computed(() => placeholder ?? uiConfig.shell.searchPages);
</script>

<template>
  <UDashboardSearch
    v-model:open="open"
    :groups="groups"
    :placeholder="resolvedPlaceholder"
    :color-mode="false"
  />
</template>
