<script setup lang="ts">
import { computed, watchEffect } from "vue";
import { BrandMark, ShellUserMenu, ThemeSettingsButton, type DropdownMenuItem } from "@tagjs/ui";
import { storeToRefs } from "pinia";
import { useAdminDemoStore } from "~/stores/admin";
import { buildMenuNavigation, flattenNavLinks, type NavLink } from "~/utils/menu";

const config = useTagTag().config;
const auth = useAuthStore();
const route = useRoute();
const router = useRouter();
const { menus: menuItems } = storeToRefs(useAdminDemoStore());

// 会话恢复完成后再检查页面权限（meta.permission），避免适配器尚未挂载时误判。
watchEffect(() => {
  if (!auth.ready || !auth.isAuthenticated) return;
  const required = route.meta.permission;
  if (!required) return;
  const codes = Array.isArray(required) ? required : [required];
  if (!codes.every((code) => auth.hasPermission(code))) void navigateTo("/");
});

// 菜单管理里只能绑定已注册、非公开（登录页等）的页面路由，避免点击后空白。
const registeredMenuPaths = new Set(
  router
    .getRoutes()
    .filter(
      (record) =>
        !record.meta.public &&
        record.name !== "login" &&
        record.path !== "/login" &&
        !record.path.includes(":") &&
        !record.path.includes("*"),
    )
    .map((record) => record.path),
);

const navEntries = computed(() =>
  buildMenuNavigation(
    menuItems.value,
    (permission) => auth.hasPermission(permission),
    (path) => registeredMenuPaths.has(path),
  ),
);
const mobileNav = computed(() => flattenNavLinks(navEntries.value));

const pageTitle = computed(() => {
  const matched = mobileNav.value.find((item) => item.to === route.path);
  if (matched) return matched.label;
  return typeof route.meta.title === "string" ? route.meta.title : "管理后台";
});

const linkClass =
  "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm text-muted transition-colors hover:bg-elevated hover:text-highlighted";

function isActive(to: string): boolean {
  return to === "/" ? route.path === "/" : route.path.startsWith(to);
}

function linkStateClass(item: NavLink): string[] {
  return [linkClass, isActive(item.to) ? "bg-elevated font-medium text-highlighted" : ""];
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
          <p class="truncate text-12 text-muted">{{ config.adminSubtitle }}</p>
        </div>
      </div>

      <nav class="flex flex-1 flex-col gap-1" aria-label="主导航">
        <template v-for="entry in navEntries" :key="entry.key">
          <div v-if="entry.kind === 'group'" class="pt-2 first:pt-0">
            <p class="px-3 pb-1.5 text-xs font-medium text-dimmed">{{ entry.label }}</p>
            <div class="flex flex-col gap-1">
              <NuxtLink
                v-for="item in entry.items"
                :key="item.to"
                :to="item.to"
                :class="linkStateClass(item)"
              >
                <UIcon :name="item.icon" class="size-4 shrink-0" />
                <span class="truncate">{{ item.label }}</span>
              </NuxtLink>
            </div>
          </div>
          <NuxtLink v-else :to="entry.item.to" :class="linkStateClass(entry.item)">
            <UIcon :name="entry.item.icon" class="size-4 shrink-0" />
            <span class="truncate">{{ entry.item.label }}</span>
          </NuxtLink>
        </template>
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
          <p class="hidden truncate text-12 text-muted sm:block">{{ config.adminSubtitle }}</p>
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
        aria-label="移动端导航"
      >
        <NuxtLink
          v-for="item in mobileNav"
          :key="item.to"
          :to="item.to"
          class="shrink-0 rounded-md px-3 py-1.5 text-sm text-muted transition-colors hover:bg-elevated hover:text-highlighted"
          :class="isActive(item.to) ? 'bg-elevated font-medium text-highlighted' : ''"
        >
          {{ item.label }}
        </NuxtLink>
      </nav>

      <main class="min-w-0 flex-1 p-4 sm:p-6">
        <slot />
      </main>
    </div>
  </div>
</template>
