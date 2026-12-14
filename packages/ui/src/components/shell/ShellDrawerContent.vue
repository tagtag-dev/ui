<script setup lang="ts">
/** 移动端抽屉内容：品牌、应用启动器、导航、搜索与用户菜单。 */
import { ref } from "vue";
import type { TagTagModule } from "@tagtag/core";
import AppLauncher from "../AppLauncher.vue";
import BrandTile from "../BrandTile.vue";
import NotificationBell from "../NotificationBell.vue";
import ShellLauncherButton from "../ShellLauncherButton.vue";
import ShellNavList from "../ShellNavList.vue";
import ShellUserMenu from "../ShellUserMenu.vue";
import ThemeSettingsButton from "../ThemeSettingsButton.vue";
import type { ShellBrand, ShellLauncherBind, ShellNav } from "./shell-types";
import type { ShellSidebarConfig, ShellUserConfig } from "../../types";
import { uiConfig } from "../../config";

defineProps<{
  brand: ShellBrand;
  nav: ShellNav;
  user: ShellUserConfig;
  launcher: ShellLauncherBind;
  activeApp?: TagTagModule;
  sidebar: ShellSidebarConfig;
  tabsScope: "admin" | "portal";
}>();

const emit = defineEmits<{ close: []; search: []; selectApp: [key: string] }>();

const launcherOpen = ref(false);

defineSlots<{ "drawer-brand"?: () => unknown; "drawer-extras"?: () => unknown }>();
</script>

<template>
  <div class="shell-aside relative flex h-full flex-col overflow-hidden">
    <div class="flex items-center justify-between px-5 pb-4 pt-5">
      <slot name="drawer-brand">
        <RouterLink
          :to="brand.to"
          class="flex min-w-0 flex-1 items-center gap-2.5"
          @click="emit('close')"
        >
          <BrandTile size="sm" :lift="false" />
          <span class="min-w-0 truncate text-base font-bold text-highlighted">{{
            brand.title
          }}</span>
        </RouterLink>
      </slot>
      <UButton
        icon="i-lucide-x"
        color="neutral"
        variant="ghost"
        size="sm"
        :aria-label="uiConfig.shell.closeMenu"
        @click="emit('close')"
      />
    </div>

    <div class="px-3 pb-3">
      <AppLauncher
        v-model:open="launcherOpen"
        v-bind="launcher"
        @select="emit('selectApp', $event)"
      >
        <template #trigger>
          <ShellLauncherButton variant="drawer" :app="activeApp" :active-key="launcher.activeKey" />
        </template>
      </AppLauncher>
    </div>

    <ShellNavList
      variant="drawer"
      :sections="nav.sections"
      :active="nav.active"
      :aria-label="nav.label"
      @navigate="emit('close')"
    />

    <div class="space-y-2.5 border-t border-default/60 p-3">
      <slot name="drawer-extras" />
      <div class="flex items-center gap-1">
        <UButton
          icon="i-lucide-search"
          color="neutral"
          variant="ghost"
          size="sm"
          class="flex-1 justify-center"
          :aria-label="uiConfig.common.search"
          @click="emit('search')"
        />
        <NotificationBell size="sm" grow />
        <ThemeSettingsButton grow :sidebar="sidebar" :tabs-scope="tabsScope" />
      </div>
      <ShellUserMenu
        :items="user.items"
        :name="user.name"
        :username="user.username"
        :email="user.email"
        :role="user.role"
        :variant="user.variant"
        :panel-items="user.panelItems"
        :logout="user.logout"
        :footer="user.footer"
      />
    </div>
  </div>
</template>
