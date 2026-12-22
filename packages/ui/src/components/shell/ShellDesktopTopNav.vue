<script setup lang="ts">
/** 桌面顶栏：门户横向导航版式，分组节点渲染为下拉菜单（支持多级）。 */
import { useRouter } from "vue-router";
import type { TagTagLinkTarget, TagTagNavItem } from "@tagjs/core";
import type { DropdownMenuItem } from "@nuxt/ui";
import AppLauncher from "../AppLauncher.vue";
import BrandTile from "../BrandTile.vue";
import NotificationBell from "../NotificationBell.vue";
import ShellSearchButton from "../ShellSearchButton.vue";
import ThemeSettingsButton from "../ThemeSettingsButton.vue";
import { uiConfig } from "../../config";
import type { ShellBrand, ShellLauncherBind, ShellTopNav } from "./shell-types";

const props = defineProps<{
  brand: ShellBrand;
  navLabel: string;
  topNav?: ShellTopNav;
  pageTitle: string;
  flush: boolean;
  contentMaxWidth: boolean;
  merged: boolean;
  launcherProps: ShellLauncherBind;
  crossLink?: TagTagLinkTarget;
  tabsScope: "admin" | "portal";
}>();

const launcherOpen = defineModel<boolean>("launcherOpen", { default: false });

const emit = defineEmits<{ selectApp: [key: string]; crossLink: []; search: [] }>();

defineSlots<{ "header-actions"?: () => unknown; "header-user"?: () => unknown }>();

const router = useRouter();

/** 分组节点只要有一个后代命中当前路由，就保持高亮。 */
function isItemActive(item: TagTagNavItem): boolean {
  if (item.children?.length) return item.children.some(isItemActive);
  return Boolean(item.to) && (props.topNav?.active(item.to) ?? false);
}

/** 递归映射为下拉菜单项：有子级即二级菜单，叶子点击后跳转。 */
function toMenuItem(item: TagTagNavItem): DropdownMenuItem {
  if (item.children?.length) {
    return {
      label: item.label,
      icon: item.icon,
      children: item.children.map(toMenuItem),
    };
  }
  return {
    label: item.label,
    icon: item.icon,
    onSelect: () => {
      if (item.to) void router.push(item.to);
    },
  };
}

function branchItems(item: TagTagNavItem): DropdownMenuItem[][] {
  return [(item.children ?? []).map(toMenuItem)];
}
</script>

<template>
  <header
    class="shell-header sticky top-0 z-30 hidden h-14 items-center px-3 lg:flex"
    :class="merged ? 'is-merged' : undefined"
  >
    <div
      class="flex w-full min-w-0 items-center gap-2"
      :class="contentMaxWidth && !flush ? 'mx-auto max-w-[1600px]' : ''"
    >
      <RouterLink :to="brand.to" class="flex shrink-0 items-center gap-2">
        <BrandTile size="sm" />
        <span class="truncate text-sm font-bold tracking-tight text-highlighted xl:text-base">{{
          brand.title
        }}</span>
      </RouterLink>
      <USeparator orientation="vertical" class="h-5 shrink-0" />
      <div
        v-if="flush"
        class="flex min-w-0 flex-1 items-center gap-1.5 text-xs font-medium text-muted"
      >
        <UIcon name="i-lucide-chevron-right" class="size-3.5 shrink-0 text-dimmed" />
        <span class="truncate">{{ pageTitle }}</span>
      </div>
      <nav
        v-else
        class="flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        :aria-label="navLabel"
      >
        <template v-for="item in topNav?.items ?? []" :key="item.label">
          <UDropdownMenu
            v-if="item.children?.length"
            :items="branchItems(item)"
            :content="{ align: 'start', side: 'bottom' }"
          >
            <button
              type="button"
              class="inline-flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-inset"
              :class="
                isItemActive(item)
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted hover:bg-elevated/70 hover:text-default'
              "
            >
              <UIcon :name="item.icon" class="size-4 shrink-0" />
              <span class="truncate">{{ item.label }}</span>
              <UIcon name="i-lucide-chevron-down" class="size-3.5 shrink-0 opacity-60" />
            </button>
          </UDropdownMenu>
          <RouterLink
            v-else
            :to="item.to"
            class="inline-flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-inset"
            :class="
              isItemActive(item)
                ? 'bg-primary/10 text-primary'
                : 'text-muted hover:bg-elevated/70 hover:text-default'
            "
          >
            <UIcon :name="item.icon" class="size-4 shrink-0" />
            <span class="truncate">{{ item.label }}</span>
          </RouterLink>
        </template>
      </nav>
      <USeparator orientation="vertical" class="h-5 shrink-0" />

      <AppLauncher
        v-model:open="launcherOpen"
        v-bind="launcherProps"
        @select="emit('selectApp', $event)"
      >
        <template #trigger>
          <UTooltip :text="uiConfig.shell.switchApp" :content="{ side: 'bottom' }">
            <UButton
              icon="i-lucide-layout-grid"
              color="neutral"
              variant="ghost"
              size="sm"
              :aria-label="uiConfig.shell.openLauncher"
            />
          </UTooltip>
        </template>
      </AppLauncher>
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

      <ShellSearchButton @open="emit('search')" />

      <USeparator orientation="vertical" class="h-5 shrink-0" />
      <NotificationBell size="sm" />
      <ThemeSettingsButton :sidebar="null" :tabs-scope="tabsScope" />
      <slot name="header-actions" />
      <slot name="header-user" />
    </div>
  </header>
</template>
