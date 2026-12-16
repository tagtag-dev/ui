<script setup lang="ts">
import type { ShellNavSection } from "../types";
import { uiConfig } from "../config";
import ShellNavItems from "./ShellNavItems.vue";

withDefaults(
  defineProps<{
    sections: ShellNavSection[];
    active: (to: string) => boolean;
    collapsed?: boolean;
    variant?: "sidebar" | "drawer";
    ariaLabel?: string;
  }>(),
  { collapsed: false, variant: "sidebar", ariaLabel: undefined },
);

const emit = defineEmits<{ navigate: [to: string] }>();
</script>

<template>
  <nav
    v-if="variant === 'drawer'"
    class="min-h-0 flex-1 space-y-4 overflow-x-hidden overflow-y-auto px-3"
    :aria-label="ariaLabel ?? uiConfig.shell.navLabel"
  >
    <div v-for="(section, si) in sections" :key="section.key">
      <div v-if="si > 0" class="mx-1 mb-3 border-t border-default/60" role="separator" />
      <p v-if="section.title" class="px-2.5 pb-2 text-xs font-semibold text-highlighted">
        {{ section.title }}
      </p>
      <ShellNavItems
        :items="section.items"
        :active="active"
        :collapsed="false"
        variant="drawer"
        @navigate="emit('navigate', $event)"
      />
    </div>
  </nav>

  <nav
    v-else
    class="relative flex-1 space-y-4 overflow-x-hidden overflow-y-auto pb-4 pt-2.5"
    :class="collapsed ? 'px-1.5' : 'px-4'"
    :aria-label="ariaLabel ?? uiConfig.shell.navLabel"
  >
    <div v-for="(section, si) in sections" :key="section.key">
      <div v-if="si > 0" class="mb-3 border-t border-default/60" role="separator" />
      <p
        v-if="section.title && !collapsed"
        class="px-2.5 pb-2 text-xs font-semibold text-highlighted"
      >
        {{ section.title }}
      </p>
      <ShellNavItems
        :items="section.items"
        :active="active"
        :collapsed="collapsed"
        variant="sidebar"
        @navigate="emit('navigate', $event)"
      />
    </div>
  </nav>
</template>
