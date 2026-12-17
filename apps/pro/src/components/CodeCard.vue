<script setup lang="ts">
import { ref } from "vue";

const props = withDefaults(
  defineProps<{
    title: string;
    icon: string;
    language: string;
    code: string;
    copyable?: boolean;
  }>(),
  { copyable: false },
);

const copied = ref(false);

async function copy(): Promise<void> {
  try {
    await navigator.clipboard.writeText(props.code);
    copied.value = true;
    window.setTimeout(() => {
      copied.value = false;
    }, 1600);
  } catch {
    copied.value = false;
  }
}
</script>

<template>
  <section class="min-w-0 rounded-2xl border border-default bg-default p-4 shadow-xs sm:p-5">
    <div class="mb-3 flex items-center gap-2">
      <span class="flex size-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
        <UIcon :name="icon" class="size-3.5" />
      </span>
      <h3 class="text-sm font-semibold text-highlighted">{{ title }}</h3>
      <UBadge color="neutral" variant="soft" size="sm">{{ language }}</UBadge>
      <UButton
        v-if="copyable"
        class="ml-auto"
        :icon="copied ? 'i-lucide-check' : 'i-lucide-copy'"
        :label="copied ? '已复制' : '复制'"
        color="neutral"
        variant="soft"
        size="xs"
        @click="copy"
      />
    </div>

    <pre
      class="max-h-96 overflow-auto rounded-xl bg-elevated/50 p-3 font-mono text-[12px] leading-5 text-muted ring-1 ring-default/60"
    ><code>{{ code }}</code></pre>

    <slot />
  </section>
</template>
