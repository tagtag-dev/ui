<script setup lang="ts">
import { computed, onBeforeUnmount, shallowRef } from "vue";

const command = "pnpm add @tagjs/pro @tagjs/ui";
const copyState = shallowRef<"idle" | "copied" | "error">("idle");
let timer: number | undefined;

const label = computed(() =>
  copyState.value === "copied" ? "已复制" : copyState.value === "error" ? "重试" : "复制",
);

async function copy(): Promise<void> {
  if (timer !== undefined) window.clearTimeout(timer);
  try {
    await navigator.clipboard.writeText(command);
    copyState.value = "copied";
  } catch {
    copyState.value = "error";
  }
  timer = window.setTimeout(() => {
    copyState.value = "idle";
  }, 1800);
}

onBeforeUnmount(() => {
  if (timer !== undefined) window.clearTimeout(timer);
});
</script>

<template>
  <div class="biz-terminal flex items-center justify-between gap-3 px-4 py-3">
    <div class="flex min-w-0 items-center gap-2.5 font-mono text-xs">
      <UIcon name="i-lucide-terminal" class="pro-code-icon size-4 shrink-0" aria-hidden="true" />
      <code class="pro-code-title truncate" translate="no">{{ command }}</code>
    </div>
    <button
      type="button"
      class="pro-code-action vz-mono inline-flex shrink-0 items-center gap-1.5 rounded-none px-2.5 py-1 text-11 transition-colors duration-normal"
      :class="copyState === 'copied' ? 'is-copied' : ''"
      aria-label="复制安装命令"
      @click="copy"
    >
      <UIcon
        :name="copyState === 'copied' ? 'i-lucide-check' : 'i-lucide-copy'"
        class="size-3.5"
        aria-hidden="true"
      />
      <span aria-live="polite">{{ label }}</span>
    </button>
  </div>
</template>
