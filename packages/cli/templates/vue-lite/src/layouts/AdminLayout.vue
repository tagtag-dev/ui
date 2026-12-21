<script setup lang="ts">
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useAuthStore, useTagTag } from "@tagjs/core";
import { BrandMark, ShellUserMenu, ThemeSettingsButton, type DropdownMenuItem } from "@tagjs/ui";

const tagtag = useTagTag();
const config = tagtag.config;
const auth = useAuthStore();
const route = useRoute();
const router = useRouter();

// 令牌失效时 mock 适配器会清空 token；此时不要停在空后台，直接回登录页。
if (!auth.isAuthenticated && !tagtag.getToken()) {
  void router.replace({ name: "login" });
}

const nav = [
  { label: "概览", to: "/", icon: "i-lucide-layout-dashboard" },
  { label: "用户管理", to: "/users", icon: "i-lucide-users" },
  { label: "部门管理", to: "/departments", icon: "i-lucide-network" },
  { label: "菜单管理", to: "/menus", icon: "i-lucide-menu" },
  { label: "系统设置", to: "/settings", icon: "i-lucide-settings" },
];

const pageTitle = computed(() =>
  typeof route.meta.title === "string" ? route.meta.title : "管理后台",
);

function isActive(to: string): boolean {
  return to === "/" ? route.path === "/" : route.path.startsWith(to);
}

async function logout(): Promise<void> {
  await auth.logout();
  await router.replace({ name: "login" });
}

const userMenu: DropdownMenuItem[] = [
  { label: "系统设置", icon: "i-lucide-settings", onSelect: () => void router.push("/settings") },
  { type: "separator" },
  { label: "退出登录", icon: "i-lucide-log-out", color: "error", onSelect: () => void logout() },
];
</script>

<template>
  <div class="flex min-h-dvh bg-canvas">
    <aside class="hidden w-56 shrink-0 flex-col border-r border-default bg-elevated/60 p-3 md:flex">
      <div class="mb-4 flex items-center gap-2 px-2 py-1">
        <span class="accent-tile grid size-8 shrink-0 place-items-center rounded-lg">
          <BrandMark class="size-4" />
        </span>
        <div class="min-w-0 leading-tight">
          <p class="truncate text-sm font-bold text-highlighted">{{ config.adminTitle }}</p>
          <p class="truncate text-11 text-muted">{{ config.adminSubtitle }}</p>
        </div>
      </div>

      <nav class="flex flex-1 flex-col gap-1">
        <RouterLink
          v-for="item in nav"
          :key="item.to"
          :to="item.to"
          class="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm text-muted transition-colors hover:bg-elevated hover:text-highlighted"
          :class="isActive(item.to) ? 'bg-elevated font-medium text-highlighted' : ''"
        >
          <UIcon :name="item.icon" class="size-4 shrink-0" />
          <span class="truncate">{{ item.label }}</span>
        </RouterLink>
      </nav>

      <div class="mt-4 border-t border-default pt-3">
        <ShellUserMenu
          :items="userMenu"
          :name="auth.displayName"
          :username="auth.user?.username"
          :role="auth.roleLabel"
        />
      </div>
    </aside>

    <div class="flex min-w-0 flex-1 flex-col">
      <header
        class="flex h-14 items-center justify-between gap-3 border-b border-default px-4 sm:px-6"
      >
        <div class="min-w-0">
          <p class="truncate text-sm font-medium text-highlighted">{{ pageTitle }}</p>
          <p class="hidden truncate text-11 text-muted sm:block">{{ config.adminSubtitle }}</p>
        </div>
        <div class="flex shrink-0 items-center gap-1.5">
          <ThemeSettingsButton />
          <div class="md:hidden">
            <ShellUserMenu
              compact
              side="bottom"
              :items="userMenu"
              :name="auth.displayName"
              :username="auth.user?.username"
              :role="auth.roleLabel"
            />
          </div>
        </div>
      </header>

      <nav
        class="flex gap-1 overflow-x-auto border-b border-default px-4 py-2 md:hidden"
        aria-label="后台导航"
      >
        <RouterLink
          v-for="item in nav"
          :key="item.to"
          :to="item.to"
          class="shrink-0 rounded-md px-3 py-1.5 text-sm text-muted transition-colors hover:bg-elevated hover:text-highlighted"
          :class="isActive(item.to) ? 'bg-elevated font-medium text-highlighted' : ''"
        >
          {{ item.label }}
        </RouterLink>
      </nav>

      <main class="min-w-0 flex-1 p-4 sm:p-6">
        <RouterView />
      </main>
    </div>
  </div>
</template>
