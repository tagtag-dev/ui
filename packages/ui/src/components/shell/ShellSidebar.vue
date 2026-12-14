<script setup lang="ts">
/** 桌面侧栏（≥lg）：品牌、导航、用户菜单与右缘拖拽把手。 */
import BrandTile from "../BrandTile.vue";
import ShellNavList from "../ShellNavList.vue";
import ShellUserMenu from "../ShellUserMenu.vue";
import type { ShellBrand, ShellNav } from "./shell-types";
import type { ShellUserConfig } from "../../types";
import { uiConfig } from "../../config";

withDefaults(
  defineProps<{
    brand: ShellBrand;
    nav: ShellNav;
    user: ShellUserConfig;
    collapsed: boolean;
    width: string;
    widthPx: number;
    minWidth: number;
    maxWidth?: number;
    resizing: boolean;
    fixed: boolean;
  }>(),
  { maxWidth: undefined },
);

const emit = defineEmits<{
  resizeStart: [event: PointerEvent];
  resizeKey: [event: KeyboardEvent];
  reset: [];
}>();
</script>

<template>
  <aside
    class="shell-aside @container/sidebar hidden shrink-0 flex-col border-r border-default/60 lg:flex"
    :class="[
      fixed ? 'fixed inset-y-0 left-0 z-40' : 'relative',
      resizing ? '' : 'transition-[width] duration-200',
    ]"
    :style="{ width }"
  >
    <div
      class="relative flex h-14 min-w-0 shrink-0 items-center border-b border-default/60 px-4"
      :class="collapsed ? 'justify-center px-2.5' : ''"
    >
      <RouterLink
        :to="brand.to"
        class="group relative flex min-w-0 items-center gap-2.5"
        :class="collapsed ? 'justify-center' : 'flex-1'"
        :title="collapsed ? undefined : brand.title"
      >
        <UTooltip :text="collapsed ? brand.title : undefined" :content="{ side: 'right' }">
          <BrandTile />
        </UTooltip>
        <span v-if="!collapsed" class="flex min-w-0 flex-1 flex-col leading-tight">
          <span class="truncate text-base font-bold text-highlighted">{{ brand.title }}</span>
          <span class="truncate text-11 font-medium text-dimmed">{{ brand.subtitle }}</span>
        </span>
      </RouterLink>
    </div>

    <ShellNavList
      :sections="nav.sections"
      :active="nav.active"
      :collapsed="collapsed"
      :aria-label="nav.label"
    />

    <div class="relative border-t border-default/60 py-2.5" :class="collapsed ? 'px-1.5' : 'px-4'">
      <ShellUserMenu
        :items="user.items"
        :name="user.name"
        :username="user.username"
        :email="user.email"
        :role="user.role"
        :collapsed="collapsed"
        :variant="user.variant"
        :panel-items="user.panelItems"
        :logout="user.logout"
        :footer="user.footer"
      />
    </div>

    <div
      v-if="!collapsed"
      class="group/resizer absolute inset-y-0 right-0 z-50 w-2 cursor-col-resize touch-none select-none focus-visible:outline-none"
      role="separator"
      aria-orientation="vertical"
      :aria-label="uiConfig.shell.resizeSidebar"
      :aria-valuenow="widthPx"
      :aria-valuemin="minWidth"
      :aria-valuemax="maxWidth"
      tabindex="0"
      @pointerdown="emit('resizeStart', $event)"
      @keydown="emit('resizeKey', $event)"
      @dblclick="emit('reset')"
    >
      <span
        class="pointer-events-none absolute inset-y-0 right-0 w-[2px] bg-transparent transition-colors group-hover/resizer:bg-primary/45 group-focus-visible/resizer:bg-primary/45"
        :class="resizing ? 'bg-primary' : ''"
        aria-hidden="true"
      />
    </div>
  </aside>
</template>
