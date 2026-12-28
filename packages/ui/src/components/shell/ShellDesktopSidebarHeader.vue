<script setup lang="ts">
/** 桌面顶栏：侧栏版式，含折叠、返回、启动器、面包屑、标签页与操作区。 */
import type { TagTagLinkTarget, TagTagModule } from "@tagjs/core";
import type { ShellSidebarConfig } from "../../types";
import { uiConfig } from "../../config";
import AppLauncher from "../AppLauncher.vue";
import Breadcrumb from "../nav/Breadcrumb.vue";
import NotificationBell from "../NotificationBell.vue";
import ShellLauncherButton from "../ShellLauncherButton.vue";
import ShellSearchButton from "../ShellSearchButton.vue";
import TabsBar from "../TabsBar.vue";
import ThemeSettingsButton from "../ThemeSettingsButton.vue";
import type { ShellBreadcrumb, ShellLauncherBind } from "./shell-types";

defineProps<{
  collapsed: boolean;
  backTarget?: string;
  launcherProps: ShellLauncherBind;
  activeApp?: TagTagModule;
  breadcrumb?: ShellBreadcrumb;
  tabsScope: "admin" | "portal";
  pageTitle: string;
  merged: boolean;
  crossLink?: TagTagLinkTarget;
  sidebar: ShellSidebarConfig;
  barVisible: boolean;
}>();

const launcherOpen = defineModel<boolean>("launcherOpen", { default: false });

const emit = defineEmits<{
  toggleCollapsed: [];
  back: [];
  selectApp: [key: string];
  refresh: [];
  search: [];
  crossLink: [];
}>();

defineSlots<{ "header-actions"?: () => unknown }>();
</script>

<template>
  <header
    class="shell-header sticky top-0 z-sticky hidden h-14 shrink-0 items-center gap-2 px-3 lg:flex"
    :class="merged ? 'is-merged' : undefined"
  >
    <UTooltip
      :text="collapsed ? uiConfig.shell.expandSidebar : uiConfig.shell.collapseSidebar"
      :content="{ side: 'bottom' }"
    >
      <UButton
        :icon="collapsed ? 'i-lucide-panel-left-open' : 'i-lucide-panel-left-close'"
        color="neutral"
        variant="ghost"
        size="sm"
        :aria-label="collapsed ? uiConfig.shell.expandSidebar : uiConfig.shell.collapseSidebar"
        :aria-pressed="collapsed"
        @click="emit('toggleCollapsed')"
      />
    </UTooltip>

    <UTooltip v-if="backTarget" :text="uiConfig.shell.backToParent" :content="{ side: 'bottom' }">
      <UButton
        icon="i-lucide-arrow-left"
        color="neutral"
        variant="ghost"
        size="sm"
        :aria-label="uiConfig.shell.backToParent"
        @click="emit('back')"
      />
    </UTooltip>

    <AppLauncher
      v-model:open="launcherOpen"
      v-bind="launcherProps"
      @select="emit('selectApp', $event)"
    >
      <template #trigger>
        <ShellLauncherButton :app="activeApp" :active-key="launcherProps.activeKey" />
      </template>
    </AppLauncher>

    <template v-if="!barVisible && breadcrumb && breadcrumb.length">
      <USeparator orientation="vertical" class="h-5" />
      <Breadcrumb :items="breadcrumb" size="sm" color="neutral" class="min-w-0" />
      <div class="min-w-0 flex-1" />
    </template>

    <template v-if="barVisible || !(breadcrumb && breadcrumb.length)">
      <USeparator orientation="vertical" class="h-5" />

      <TabsBar
        v-if="barVisible"
        :scope="tabsScope"
        inline
        class="min-w-0 flex-1"
        @refresh="emit('refresh')"
      />
      <div v-else class="flex min-w-0 flex-1 items-center gap-1.5">
        <UIcon name="i-lucide-chevron-right" class="size-3.5 shrink-0 text-dimmed" />
        <span class="truncate text-xs font-medium text-muted">{{ pageTitle }}</span>
      </div>
    </template>

    <USeparator orientation="vertical" class="h-5" />
    <ShellSearchButton @open="emit('search')" />

    <USeparator orientation="vertical" class="h-5" />
    <UTooltip v-if="crossLink" :text="crossLink.label" :content="{ side: 'bottom' }">
      <UButton
        :icon="crossLink.icon"
        color="neutral"
        variant="ghost"
        size="sm"
        :aria-label="crossLink.label"
        @click="emit('crossLink')"
      />
    </UTooltip>
    <NotificationBell size="sm" />
    <ThemeSettingsButton :sidebar="sidebar" :tabs-scope="tabsScope" />
    <slot name="header-actions" />
  </header>
</template>
