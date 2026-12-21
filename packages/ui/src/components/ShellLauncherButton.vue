<script setup lang="ts">
import { computed } from "vue";
import { hueFromString, type TagTagModule } from "@tagjs/core";
import { uiConfig } from "../config";
import { floatingControlClass } from "../ui";

const props = withDefaults(
  defineProps<{
    app?: TagTagModule;
    activeKey?: string;
    variant?: "drawer" | "header";
  }>(),
  { variant: "header" },
);

const appLabel = computed(() => props.app?.label ?? "");
const hue = computed(() => String(hueFromString(props.app?.key ?? props.activeKey ?? "shell")));
const initial = computed(() => appLabel.value.slice(0, 1));
const label = computed(() => props.app?.label ?? uiConfig.shell.launcher);
const title = computed(() =>
  props.app
    ? `${uiConfig.shell.launcher} · ${uiConfig.shell.currentApp}：${appLabel.value}`
    : uiConfig.shell.launcher,
);
const ariaLabel = computed(() =>
  props.app
    ? `${uiConfig.shell.openLauncher}，${uiConfig.shell.currentApp}：${appLabel.value}`
    : uiConfig.shell.openLauncher,
);
</script>

<template>
  <UButton
    color="neutral"
    variant="soft"
    size="sm"
    :block="variant === 'drawer'"
    class="gap-2"
    :class="floatingControlClass"
    :title="variant === 'drawer' ? undefined : title"
    :aria-label="ariaLabel"
  >
    <template #leading>
      <span
        class="accent-tile grid size-5 shrink-0 place-items-center rounded-md"
        :style="{ '--accent-h': hue }"
      >
        <UIcon v-if="app?.icon" :name="app.icon" class="size-3.5" />
        <span
          v-else-if="app"
          class="font-medium leading-none"
          :class="variant === 'drawer' ? 'text-11' : 'text-10'"
        >
          {{ initial }}
        </span>
        <UIcon v-else name="i-lucide-layout-grid" class="size-3.5" />
      </span>
    </template>
    <span
      :class="
        variant === 'drawer'
          ? 'min-w-0 flex-1 truncate text-left'
          : 'hidden max-w-44 truncate sm:inline'
      "
    >
      {{ label }}
    </span>
    <template #trailing>
      <span class="grid size-4 shrink-0 grid-cols-3 gap-0.5 text-dimmed" aria-hidden="true">
        <i v-for="n in 9" :key="n" class="size-1 rounded-[1px] bg-current" />
      </span>
    </template>
  </UButton>
</template>
