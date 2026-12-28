<script setup lang="ts">
/** 移动端顶栏（<lg）：品牌 + 搜索 / 通知 / 菜单。 */
import BrandTile from "../BrandTile.vue";
import NotificationBell from "../NotificationBell.vue";
import type { ShellBrand } from "./shell-types";
import { uiConfig } from "../../config";

withDefaults(defineProps<{ brand: ShellBrand; subtitle?: string; merged: boolean }>(), {
  subtitle: "",
});

const emit = defineEmits<{ search: []; menu: [] }>();

defineSlots<{ "mobile-brand"?: () => unknown }>();
</script>

<template>
  <header
    class="shell-header sticky top-0 z-sticky flex h-14 shrink-0 items-center justify-between gap-2 px-4 lg:hidden"
    :class="merged ? 'is-merged' : undefined"
  >
    <slot name="mobile-brand">
      <RouterLink :to="brand.to" class="flex min-w-0 items-center gap-2.5">
        <BrandTile />
        <span class="flex min-w-0 flex-col leading-tight">
          <span class="truncate text-base font-bold text-highlighted">{{ brand.title }}</span>
          <span v-if="subtitle" class="truncate text-12 font-medium text-dimmed">{{
            subtitle
          }}</span>
        </span>
      </RouterLink>
    </slot>
    <div class="flex shrink-0 items-center gap-1">
      <UButton
        icon="i-lucide-search"
        color="neutral"
        variant="ghost"
        size="sm"
        :aria-label="uiConfig.common.search"
        @click="emit('search')"
      />
      <NotificationBell size="sm" />
      <UButton
        icon="i-lucide-menu"
        color="neutral"
        variant="ghost"
        size="sm"
        :aria-label="uiConfig.shell.openMenu"
        @click="emit('menu')"
      />
    </div>
  </header>
</template>
