<script setup lang="ts">
/**
 * 通知宿主：把 `notification.ts` 的队列渲染为右上角（可配置方位）的通知卡片。
 *
 * <p>在应用根节点挂载一次即可；通过 `notify` / `useNotifications` 编程式创建，
 * 支持标题、描述、图标、色调、操作按钮、关闭按钮与自动停留时长。
 */
import { computed } from "vue";
import { uiConfig } from "../../config";
import { resolveUi, type ClassValue, type NotificationTone, type UIProp } from "../../ui";
import { dismissNotification, notifications } from "./notification";

type NotificationPosition = "top-right" | "top-left" | "bottom-right" | "bottom-left";

const props = withDefaults(
  defineProps<{
    /** 通知堆叠方位，默认右上角。 */
    position?: NotificationPosition;
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    position: "top-right",
    ui: undefined,
  },
);

const TONE_ICON: Record<NotificationTone, string> = {
  primary: "i-lucide-bell",
  success: "i-lucide-circle-check",
  warning: "i-lucide-triangle-alert",
  error: "i-lucide-circle-x",
  info: "i-lucide-info",
  neutral: "i-lucide-bell",
};

const TONE_ICON_CLASS: Record<NotificationTone, string> = {
  primary: "bg-primary/10 text-primary",
  success: "bg-success/10 text-success",
  warning: "bg-warning/10 text-warning",
  error: "bg-error/10 text-error",
  info: "bg-info/10 text-info",
  neutral: "bg-elevated text-muted",
};

const POSITION_CLASS: Record<NotificationPosition, string> = {
  "top-right": "items-end justify-start",
  "top-left": "items-start justify-start",
  "bottom-right": "items-end justify-end",
  "bottom-left": "items-start justify-end",
};

const resolvedUi = computed(() =>
  resolveUi(
    {
      root: "pointer-events-none fixed inset-0 z-tooltip flex flex-col p-4",
      list: "flex w-full max-w-sm flex-col gap-3",
      item: "pointer-events-auto relative flex w-full items-start gap-3 rounded-xl border border-default bg-default p-4 shadow-pop",
      icon: "grid size-8 shrink-0 place-items-center rounded-lg",
      body: "min-w-0 flex-1",
      title: "text-sm font-semibold text-highlighted",
      description: "mt-0.5 text-xs leading-relaxed text-muted",
      actions: "mt-2 flex flex-wrap items-center gap-2",
      close: "shrink-0",
    },
    props.ui,
    props.class,
  ),
);

function iconOf(item: { icon?: string; tone: NotificationTone }): string {
  return item.icon ?? TONE_ICON[item.tone] ?? TONE_ICON.info;
}

function iconClassOf(item: { tone: NotificationTone }): string {
  return TONE_ICON_CLASS[item.tone] ?? TONE_ICON_CLASS.info;
}

function runAction(
  item: { id: string },
  action: { onClick?: () => void; closeOnClick?: boolean },
): void {
  action.onClick?.();
  if (action.closeOnClick !== false) dismissNotification(item.id);
}
</script>

<template>
  <Teleport to="body">
    <div
      data-slot="root"
      :class="[resolvedUi.root, POSITION_CLASS[position]]"
      role="region"
      aria-live="polite"
    >
      <div v-if="notifications.length" data-slot="list" :class="resolvedUi.list">
        <div
          v-for="item in notifications"
          :key="item.id"
          data-slot="item"
          :data-tone="item.tone"
          :class="resolvedUi.item"
          role="status"
        >
          <span data-slot="icon" :class="[resolvedUi.icon, iconClassOf(item)]">
            <UIcon :name="iconOf(item)" class="size-4" aria-hidden="true" />
          </span>
          <div data-slot="body" :class="resolvedUi.body">
            <p data-slot="title" :class="resolvedUi.title">{{ item.title }}</p>
            <p v-if="item.description" data-slot="description" :class="resolvedUi.description">
              {{ item.description }}
            </p>
            <div v-if="item.actions.length" data-slot="actions" :class="resolvedUi.actions">
              <UButton
                v-for="(action, index) in item.actions"
                :key="index"
                size="xs"
                color="neutral"
                variant="soft"
                :label="action.label"
                @click="runAction(item, action)"
              />
            </div>
          </div>
          <UButton
            v-if="item.closable"
            icon="i-lucide-x"
            color="neutral"
            variant="ghost"
            size="xs"
            :aria-label="uiConfig.notification.close"
            :title="uiConfig.notification.close"
            data-slot="close"
            :class="resolvedUi.close"
            @click="dismissNotification(item.id)"
          />
        </div>
      </div>
    </div>
  </Teleport>
</template>
