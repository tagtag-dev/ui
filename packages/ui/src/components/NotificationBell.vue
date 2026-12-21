<script setup lang="ts">
/**
 * 站内消息铃铛：未读角标 + 消息面板。
 *
 * <p>数据来自 `useNotificationStore`（core），桌面 / 移动多个壳层实例共享未读与
 * 已读状态；传入 `items` 可替换演示数据，接入后端时向 store `add` 即可。
 */
import { computed, onMounted, ref, watch } from "vue";
import {
  formatRelativeTime,
  useI18n,
  useNotificationStore,
  type NotificationCategory,
  type NotificationInput,
  type NotificationItem,
} from "@tagjs/core";

type CategoryFilter = "all" | NotificationCategory;

const props = withDefaults(
  defineProps<{
    size?: "sm" | "md";
    grow?: boolean;
    items?: NotificationInput[];
    /** 覆盖分类页签文案（默认中文，接入 i18n 时传入）。 */
    categoryLabels?: Partial<Record<CategoryFilter, string>>;
  }>(),
  { size: "md", grow: false, items: undefined, categoryLabels: () => ({}) },
);

const store = useNotificationStore();
const { t } = useI18n();

const activeCategory = ref<CategoryFilter>("all");

function labelOf(category: CategoryFilter): string {
  return props.categoryLabels[category] ?? t(`notification.category.${category}`);
}

onMounted(() => {
  if (!props.items?.length) return;
  if (store.items.length > 0) return;
  store.addMany(props.items);
});

const unread = computed(() => store.unreadCount);

const ariaLabel = computed(() =>
  unread.value ? t("notification.unreadBadge", { count: unread.value }) : t("notification.title"),
);

const availableCategories = computed<CategoryFilter[]>(() => {
  const present = new Set<NotificationCategory>();
  for (const item of store.items) present.add(item.category ?? "system");
  const order: NotificationCategory[] = ["system", "message", "task", "alert"];
  return ["all", ...order.filter((category) => present.has(category))];
});

const notices = computed<NotificationItem[]>(() => {
  if (activeCategory.value === "all") return store.items;
  return store.items.filter((item) => (item.category ?? "system") === activeCategory.value);
});

watch(availableCategories, (categories) => {
  if (!categories.includes(activeCategory.value)) activeCategory.value = "all";
});

function tabUnread(category: CategoryFilter): number {
  return category === "all" ? unread.value : store.unreadByCategory[category];
}

function iconOf(notice: NotificationItem): string {
  return notice.icon ?? "i-lucide-bell";
}

const categoryHue: Record<NotificationCategory, number> = {
  system: 243,
  message: 205,
  task: 152,
  alert: 25,
};

function accentOf(notice: NotificationItem): number {
  return categoryHue[notice.category ?? "system"] ?? categoryHue.system;
}

function markAllRead(): void {
  store.markAllRead();
}

function openNotice(id: string): void {
  store.markRead(id);
}
</script>

<template>
  <UPopover
    :content="{ align: 'end', side: 'bottom', collisionPadding: 12 }"
    :ui="{ content: 'p-0' }"
  >
    <UButton
      icon="i-lucide-bell"
      color="neutral"
      variant="ghost"
      :size="size"
      :block="grow"
      :class="grow ? 'relative justify-center' : 'relative'"
      :aria-label="ariaLabel"
    >
      <template #trailing>
        <span
          v-if="unread"
          class="absolute -right-0.5 -top-0.5 flex min-w-3.5 items-center justify-center rounded-full bg-error px-1 text-9 font-semibold leading-3.5 text-white tabular-nums"
        >
          {{ unread > 99 ? "99+" : unread }}
        </span>
      </template>
    </UButton>

    <template #content>
      <div data-slot="notifications" class="w-[22rem] max-w-[calc(100vw-2rem)]">
        <div class="relative overflow-hidden border-b border-default/60">
          <div
            class="pointer-events-none absolute -top-8 -right-6 size-20 rounded-full bg-primary/10 blur-2xl"
            aria-hidden="true"
          />
          <div class="relative flex items-center justify-between gap-3 px-4 py-3">
            <div class="flex min-w-0 items-center gap-2">
              <span
                class="grid size-7 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary ring-1 ring-primary/10 ring-inset"
              >
                <UIcon name="i-lucide-bell" class="size-3.5" />
              </span>
              <p class="truncate text-sm font-semibold text-highlighted">
                {{ t("notification.title") }}
              </p>
              <UBadge
                v-if="unread"
                color="primary"
                variant="soft"
                size="sm"
                class="shrink-0 tabular-nums"
              >
                {{ unread > 99 ? "99+" : unread }}
              </UBadge>
            </div>
            <UButton
              v-if="unread"
              :label="t('notification.markAllRead')"
              icon="i-lucide-check-check"
              size="xs"
              color="neutral"
              variant="ghost"
              class="shrink-0"
              @click="markAllRead"
            />
          </div>
        </div>

        <div
          v-if="availableCategories.length > 1"
          class="flex gap-1 overflow-x-auto border-b border-default/60 px-3 py-2"
        >
          <button
            v-for="category in availableCategories"
            :key="category"
            type="button"
            class="flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-colors"
            :class="
              activeCategory === category
                ? 'bg-primary/10 text-primary ring-1 ring-primary/15 ring-inset'
                : 'text-muted hover:bg-elevated hover:text-highlighted'
            "
            @click="activeCategory = category"
          >
            {{ labelOf(category) }}
            <span
              v-if="tabUnread(category)"
              class="rounded-full px-1 text-10 tabular-nums"
              :class="
                activeCategory === category
                  ? 'bg-primary/15 text-primary'
                  : 'bg-elevated text-muted'
              "
            >
              {{ tabUnread(category) }}
            </span>
          </button>
        </div>

        <div v-if="notices.length" class="max-h-80 overflow-y-auto">
          <button
            v-for="notice in notices"
            :key="notice.id"
            type="button"
            class="flex w-full items-start gap-3 border-b border-default/40 px-4 py-3 text-start transition-colors last:border-0"
            :class="
              notice.read ? 'hover:bg-elevated/50' : 'bg-primary/[0.03] hover:bg-primary/[0.06]'
            "
            @click="openNotice(notice.id)"
          >
            <span
              class="accent-tile grid size-9 shrink-0 place-items-center rounded-xl"
              :style="{ '--accent-h': accentOf(notice) }"
            >
              <UIcon :name="iconOf(notice)" class="size-4" />
            </span>
            <div class="min-w-0 flex-1">
              <p
                class="truncate text-sm font-medium"
                :class="notice.read ? 'text-default' : 'text-highlighted'"
              >
                {{ notice.title }}
              </p>
              <p v-if="notice.description" class="mt-0.5 line-clamp-2 text-xs text-muted">
                {{ notice.description }}
              </p>
              <p class="mt-1 flex items-center gap-1 text-10 text-dimmed">
                <UIcon name="i-lucide-clock-3" class="size-3 shrink-0" />
                {{ formatRelativeTime(notice.createdAt) }}
              </p>
            </div>
            <span
              v-if="!notice.read"
              class="mt-2 size-2 shrink-0 rounded-full bg-primary ring-2 ring-primary/15"
              aria-hidden="true"
            />
          </button>
        </div>
        <div v-else class="flex flex-col items-center gap-2 px-4 py-10 text-center">
          <span class="grid size-10 place-items-center rounded-full bg-elevated text-dimmed">
            <UIcon name="i-lucide-inbox" class="size-5" />
          </span>
          <p class="text-sm text-dimmed">{{ t("notification.empty") }}</p>
        </div>
      </div>
    </template>
  </UPopover>
</template>
