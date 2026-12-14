<script setup lang="ts">
import { ref } from "vue";
import type { TagTagNavItem } from "@tagtag/core";

const props = withDefaults(
  defineProps<{
    items: TagTagNavItem[];
    active: (to: string) => boolean;
    collapsed?: boolean;
    variant?: "sidebar" | "drawer";
    depth?: number;
  }>(),
  { collapsed: false, variant: "sidebar", depth: 0 },
);

const emit = defineEmits<{ navigate: [to: string] }>();

const openState = ref<Record<string, boolean>>({});

function badgeText(badge: number): string {
  return badge > 99 ? "99+" : String(badge);
}

function hasActive(item: TagTagNavItem): boolean {
  return (item.children ?? []).some((child) =>
    child.children?.length ? hasActive(child) : child.to ? props.active(child.to) : false,
  );
}

function isOpen(item: TagTagNavItem): boolean {
  return openState.value[item.label] ?? hasActive(item);
}

function toggle(item: TagTagNavItem): void {
  openState.value[item.label] = !isOpen(item);
}

const ACTIVE_ROW_CLASS = "bg-gradient-to-r from-primary/[0.13] to-primary/[0.02] text-primary";
const IDLE_ROW_CLASS = "text-muted hover:bg-muted/60 hover:text-default";
const BADGE_OVERLAY_CLASS =
  "absolute -right-1.5 -top-1.5 flex min-w-3.5 items-center justify-center rounded-full bg-error px-1 text-9 font-semibold leading-3.5 text-white tabular-nums";
const BADGE_INLINE_CLASS =
  "ms-auto shrink-0 rounded-full bg-error px-1.5 text-10 font-semibold leading-4 text-white tabular-nums";
</script>

<template>
  <div class="space-y-0.5">
    <template v-for="item in items" :key="item.to || item.label">
      <div v-if="item.children?.length">
        <UPopover
          v-if="collapsed"
          :content="{ side: 'right', align: 'start' }"
          :ui="{ content: 'w-56 p-1.5' }"
        >
          <button
            type="button"
            class="mx-auto flex size-10 items-center justify-center rounded-lg text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-inset"
            :class="hasActive(item) ? 'text-primary' : IDLE_ROW_CLASS"
            :aria-label="item.label"
          >
            <UIcon :name="item.icon" class="size-4.5 shrink-0" />
          </button>
          <template #content>
            <p class="px-2.5 pb-1.5 pt-1 text-xs font-semibold text-highlighted">
              {{ item.label }}
            </p>
            <ShellNavItems
              :items="item.children"
              :active="active"
              :collapsed="false"
              :variant="variant"
              :depth="depth + 1"
              @navigate="emit('navigate', $event)"
            />
          </template>
        </UPopover>

        <template v-else>
          <button
            type="button"
            class="flex w-full items-center gap-2.5 rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-inset"
            :class="[
              variant === 'drawer'
                ? 'min-h-11 px-3 py-2'
                : depth > 0
                  ? 'px-2 py-1.5'
                  : 'px-2.5 py-2',
              hasActive(item) ? 'text-highlighted' : IDLE_ROW_CLASS,
            ]"
            @click="toggle(item)"
          >
            <UIcon
              :name="item.icon"
              class="shrink-0"
              :class="variant === 'drawer' ? 'size-4.5' : 'size-4'"
            />
            <span class="flex-1 truncate text-left">{{ item.label }}</span>
            <UIcon
              name="i-lucide-chevron-down"
              class="size-4 shrink-0 transition-transform duration-200"
              :class="isOpen(item) ? '' : '-rotate-90'"
            />
          </button>

          <div v-if="isOpen(item)" class="ml-3 mt-0.5 space-y-0.5 border-l border-default/60 pl-2">
            <ShellNavItems
              :items="item.children"
              :active="active"
              :collapsed="false"
              :variant="variant"
              :depth="depth + 1"
              @navigate="emit('navigate', $event)"
            />
          </div>
        </template>
      </div>

      <RouterLink
        v-else
        :to="item.to"
        class="group/row relative flex items-center gap-2.5 rounded-lg text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-inset"
        :class="[
          variant === 'drawer'
            ? 'min-h-11 px-3 py-2'
            : collapsed
              ? 'mx-auto size-10 justify-center p-0'
              : depth > 0
                ? 'px-2 py-1.5'
                : 'px-2.5 py-2',
          active(item.to) ? ACTIVE_ROW_CLASS : IDLE_ROW_CLASS,
        ]"
        :data-sidebar-active="active(item.to) ? '' : undefined"
        @click="emit('navigate', item.to)"
      >
        <span
          v-if="!collapsed && variant === 'sidebar' && depth === 0"
          class="absolute -left-1 h-4.5 w-[3px] rounded-full bg-primary transition-opacity duration-200"
          :class="active(item.to) ? 'opacity-100' : 'opacity-0'"
          aria-hidden="true"
        />
        <span class="relative shrink-0">
          <UTooltip
            :text="collapsed ? item.label : undefined"
            :content="{ side: 'right' }"
            :delay-duration="150"
          >
            <UIcon :name="item.icon" class="shrink-0" :class="collapsed ? 'size-4.5' : 'size-4'" />
          </UTooltip>
          <span v-if="item.badge && collapsed" :class="BADGE_OVERLAY_CLASS">
            {{ badgeText(item.badge) }}
          </span>
        </span>
        <span v-if="!collapsed" class="min-w-0 flex-1 truncate">{{ item.label }}</span>
        <span v-if="item.badge && !collapsed" :class="BADGE_INLINE_CLASS">
          {{ badgeText(item.badge) }}
        </span>
      </RouterLink>
    </template>
  </div>
</template>
