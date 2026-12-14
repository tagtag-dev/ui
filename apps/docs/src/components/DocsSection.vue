<script setup lang="ts">
import { computed } from "vue";
import { slugify } from "@/lib/slug";

const props = withDefaults(
  defineProps<{
    title: string;
    description?: string;
    /** 覆盖默认的标题锚点。 */
    id?: string;
  }>(),
  { description: undefined, id: undefined },
);

const anchorId = computed(() => props.id ?? slugify(props.title));
</script>

<template>
  <section class="docs-anchor group/section space-y-4">
    <header class="space-y-1.5">
      <h2
        :id="anchorId"
        class="flex items-center gap-1.5 text-lg font-semibold tracking-tight text-highlighted"
      >
        {{ title }}
        <a
          :href="`#${anchorId}`"
          class="inline-flex size-5 items-center justify-center rounded text-dimmed opacity-0 transition-opacity hover:text-primary focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 group-hover/section:opacity-100"
          :aria-label="`跳转到「${title}」`"
          :title="`跳转到「${title}」`"
        >
          <UIcon name="i-lucide-link" class="size-3.5" />
        </a>
      </h2>
      <p v-if="description" class="max-w-3xl text-sm leading-relaxed text-muted">
        {{ description }}
      </p>
    </header>
    <div class="space-y-6">
      <slot />
    </div>
  </section>
</template>
