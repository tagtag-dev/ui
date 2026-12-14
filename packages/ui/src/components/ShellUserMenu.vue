<script setup lang="ts">
/**
 * 外壳用户菜单：门户壳与后台壳侧栏底部共用。
 *
 * <p>`variant="menu"`（默认）保持标准下拉菜单，键盘与 ARIA 由 `UDropdownMenu`
 * 承担；`variant="panel"` 渲染账户面板（身份头 + 快捷入口 + 退出 + 页脚），
 * 用 `UPopover` 承载，入口数据仍由宿主提供，不内置业务动作。
 */
import type { DropdownMenuItem } from "@nuxt/ui";
import { computed, ref } from "vue";
import { RouterLink } from "vue-router";
import { uiConfig } from "../config";
import type { ShellUserPanelItem } from "../types";
import UserAvatar from "./UserAvatar.vue";

const props = withDefaults(
  defineProps<{
    items: DropdownMenuItem[];
    name: string;
    username?: string;
    email?: string;
    role: string;
    collapsed?: boolean;
    ariaLabel?: string;
    /** 菜单 / 账户面板。 */
    variant?: "menu" | "panel";
    /** 面板模式快捷入口。 */
    panelItems?: ShellUserPanelItem[];
    /** 面板模式底部退出项。 */
    logout?: ShellUserPanelItem;
    /** 面板模式底部品牌文案。 */
    footer?: string;
    /** 紧凑触发：只显示头像与姓名，适合顶栏。 */
    compact?: boolean;
    /** 面板弹出方向；侧栏底部用 `top`，顶栏用 `bottom`。 */
    side?: "top" | "bottom";
  }>(),
  {
    username: undefined,
    email: undefined,
    collapsed: false,
    ariaLabel: undefined,
    variant: "menu",
    panelItems: () => [],
    logout: undefined,
    footer: "",
    compact: false,
    side: "top",
  },
);

const open = ref(false);

/**
 * 可访问名称直接由按钮内容提供：可见姓名/角色 + 读屏前缀，避免 aria-label
 * 与可见文本不一致触发 WCAG 2.5.3；自定义 `aria-label` 仅在显式传入时生效。
 */
const screenReaderLabel = computed(() => {
  if (props.ariaLabel) return "";
  if (props.collapsed) return `${uiConfig.shell.userMenu}：${props.name} ${props.role}`;
  return `${uiConfig.shell.userMenu}：`;
});

const panelAlign = computed(() => (props.compact ? "end" : "start"));
const subtitle = computed(() => props.email || props.username || props.role);

function selectPanelItem(item: ShellUserPanelItem): void {
  if (item.disabled) return;
  item.onSelect?.();
  open.value = false;
}
</script>

<template>
  <UPopover
    v-if="variant === 'panel'"
    v-model:open="open"
    mode="click"
    :content="{ align: panelAlign, side, sideOffset: 8 }"
  >
    <UButton
      color="neutral"
      variant="ghost"
      :block="!compact"
      :size="compact ? 'sm' : undefined"
      class="group gap-2"
      :class="[collapsed ? 'px-1.5' : '', compact ? 'gap-1.5 ps-1 pe-2' : '']"
      :aria-label="props.ariaLabel"
      :aria-expanded="open"
    >
      <template #leading>
        <span v-if="screenReaderLabel" class="sr-only">{{ screenReaderLabel }}</span>
        <UserAvatar :id="username" :name="name" size="sm" />
      </template>
      <template v-if="compact" #default>
        <span class="hidden max-w-28 truncate text-sm font-medium xl:inline">{{ name }}</span>
      </template>
      <template v-else-if="!collapsed" #default>
        <span class="flex min-w-0 flex-1 flex-col items-start text-left">
          <span class="truncate text-sm font-medium text-highlighted">{{ name }}</span>
          <span class="truncate text-11 text-dimmed">{{ role }}</span>
        </span>
      </template>
      <template v-if="!compact && !collapsed" #trailing>
        <UIcon name="i-lucide-chevrons-up-down" class="size-4 shrink-0 text-muted" />
      </template>
    </UButton>

    <template #content>
      <div
        data-slot="panel"
        role="dialog"
        :aria-label="uiConfig.shell.userMenu"
        class="w-[19rem] max-w-[calc(100vw-2rem)] p-2.5"
      >
        <div
          class="relative overflow-hidden rounded-xl border border-default/60 bg-elevated/50 p-2.5"
        >
          <div
            class="pointer-events-none absolute -top-8 -right-6 size-20 rounded-full bg-primary/10 blur-2xl"
            aria-hidden="true"
          />
          <div class="relative flex items-center gap-3">
            <span class="rounded-full bg-default p-0.5 shadow-sm ring-1 ring-default/70">
              <UserAvatar :id="username" :name="name" size="lg" labelled />
            </span>
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-1.5">
                <p class="truncate text-sm font-semibold text-highlighted">{{ name }}</p>
                <span class="size-1.5 shrink-0 rounded-full bg-success" aria-hidden="true" />
              </div>
              <p class="mt-0.5 truncate text-11 text-muted">{{ subtitle }}</p>
            </div>
            <UBadge color="primary" variant="soft" size="sm" class="max-w-24 shrink-0 truncate">
              {{ role }}
            </UBadge>
          </div>
        </div>

        <div v-if="panelItems.length" class="mt-2 grid grid-cols-2 gap-1.5">
          <component
            :is="item.to ? RouterLink : 'button'"
            v-for="(item, index) in panelItems"
            :key="item.key ?? item.label"
            :to="item.to"
            :type="item.to ? undefined : 'button'"
            :disabled="item.to ? undefined : item.disabled"
            :aria-disabled="item.disabled || undefined"
            class="flex rounded-xl border border-default/60 bg-elevated/30 p-2 text-left transition-colors hover:border-primary/30 hover:bg-elevated focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50"
            :class="
              panelItems.length % 2 === 1 && index === panelItems.length - 1
                ? 'col-span-2 flex-row items-center gap-2.5'
                : 'flex-col items-start'
            "
            @click="selectPanelItem(item)"
          >
            <span
              class="inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary ring-1 ring-primary/10 ring-inset"
            >
              <UIcon v-if="item.icon" :name="item.icon" class="size-3.5" />
            </span>
            <span
              class="flex min-w-0 flex-col"
              :class="
                panelItems.length % 2 === 1 && index === panelItems.length - 1 ? '' : 'mt-1.5'
              "
            >
              <span class="truncate text-sm font-medium text-highlighted">{{ item.label }}</span>
              <span
                v-if="item.description"
                class="mt-0.5 line-clamp-2 text-11 leading-snug text-muted"
              >
                {{ item.description }}
              </span>
            </span>
          </component>
        </div>

        <div v-if="logout" class="mt-2 border-t border-default/60 pt-1.5">
          <UButton
            block
            color="error"
            variant="ghost"
            class="justify-start gap-2.5 px-2.5 py-2"
            :disabled="logout.disabled"
            @click="selectPanelItem(logout)"
          >
            <template #leading>
              <span class="grid size-7 place-items-center rounded-lg bg-error/10 text-error">
                <UIcon :name="logout.icon || 'i-lucide-log-out'" class="size-3.5 shrink-0" />
              </span>
            </template>
            <span class="flex min-w-0 flex-col items-start text-left">
              <span class="text-sm font-medium">{{ logout.label }}</span>
              <span v-if="logout.description" class="text-11 font-normal text-muted">
                {{ logout.description }}
              </span>
            </span>
          </UButton>
        </div>

        <p
          v-if="footer"
          class="mt-1.5 border-t border-default/60 pt-2 text-center text-11 tracking-wide text-dimmed"
        >
          {{ footer }}
        </p>
      </div>
    </template>
  </UPopover>

  <UDropdownMenu v-else :items="items" :content="{ align: 'start', side: 'top' }">
    <UButton
      color="neutral"
      variant="ghost"
      block
      class="group gap-2"
      :class="collapsed ? 'px-1.5' : ''"
      :aria-label="props.ariaLabel"
    >
      <template #leading>
        <span v-if="screenReaderLabel" class="sr-only">{{ screenReaderLabel }}</span>
        <UserAvatar :id="username" :name="name" size="sm" />
      </template>
      <template v-if="!collapsed" #default>
        <span class="flex min-w-0 flex-1 flex-col items-start text-left">
          <span class="truncate text-sm font-medium text-highlighted">{{ name }}</span>
          <span class="truncate text-11 text-dimmed">{{ role }}</span>
        </span>
      </template>
      <template v-if="!collapsed" #trailing>
        <UIcon name="i-lucide-chevrons-up-down" class="size-4 shrink-0 text-muted" />
      </template>
    </UButton>
  </UDropdownMenu>
</template>
