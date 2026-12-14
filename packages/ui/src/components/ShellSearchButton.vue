<script setup lang="ts">
import { floatingControlClass } from "../ui";
import { uiConfig } from "../config";

defineEmits<{ open: [] }>();
</script>

<template>
  <UButton
    color="neutral"
    variant="soft"
    size="sm"
    class="w-9 shrink-0 justify-center gap-2 font-normal text-muted xl:w-52 xl:justify-start"
    :class="floatingControlClass"
    :aria-label="uiConfig.shell.searchPagesApps"
    @click="$emit('open')"
  >
    <UIcon name="i-lucide-search" class="size-4 shrink-0" />
    <span class="hidden flex-1 truncate text-left xl:block">{{
      uiConfig.shell.searchPagesApps
    }}</span>
    <template #trailing>
      <span class="hidden items-center gap-0.5 xl:flex"><UKbd>⌘</UKbd><UKbd>K</UKbd></span>
    </template>
  </UButton>
</template>
