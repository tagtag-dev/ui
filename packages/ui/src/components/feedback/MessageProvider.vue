<script setup lang="ts">
/**
 * 消息渲染桥：把当前应用上下文的 `messages` 命令翻译成 Nuxt UI toast。
 *
 * <p>必须在 `<UApp>` 内挂载一次（toast 视口由 UApp 的 UToaster 提供）。接入后，
 * 调用 `useTagTag().messages.success(...)`（或共享该上下文的封装）即可展示。
 */
import { onBeforeUnmount, onMounted } from "vue";
import { useToast } from "@nuxt/ui/composables";
import { useTagTag, type MessageDriver, type ResolvedMessage } from "@tagjs/core";

const TONE_META = {
  success: { color: "success", icon: "i-lucide-circle-check" },
  error: { color: "error", icon: "i-lucide-circle-x" },
  warning: { color: "warning", icon: "i-lucide-triangle-alert" },
  info: { color: "info", icon: "i-lucide-info" },
} as const;

const toast = useToast();
const { messages } = useTagTag();
const records = new Map<string, ResolvedMessage>();

function toastBody(current: ResolvedMessage) {
  const meta = TONE_META[current.tone] ?? TONE_META.info;
  return {
    title: current.title,
    description: current.description,
    color: meta.color,
    icon: current.icon ?? meta.icon,
    duration: current.duration,
    close: current.close ?? true,
    progress: current.progress ?? true,
    actions: current.actions?.map((action) => ({
      label: action.label,
      closeOnClick: action.closeOnClick ?? true,
      onClick: action.onClick,
    })),
  };
}

const driver: MessageDriver = {
  add(current) {
    records.set(current.id, current);
    toast.add({ id: current.id, ...toastBody(current) });
  },
  update(id, patch) {
    const previous = records.get(id);
    if (!previous) return;
    const next: ResolvedMessage = { ...previous, ...patch, id };
    records.set(id, next);
    toast.update(id, toastBody(next) as never);
  },
  remove(id) {
    records.delete(id);
    toast.remove(id);
  },
  clear() {
    records.clear();
    toast.clear();
  },
};

let disconnect: (() => void) | null = null;

onMounted(() => {
  disconnect = messages.connectDriver(driver);
});

onBeforeUnmount(() => {
  disconnect?.();
  disconnect = null;
});
</script>

<template>
  <slot />
</template>
