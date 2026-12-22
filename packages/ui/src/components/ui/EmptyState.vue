<script setup lang="ts">
/**
 * 空状态：inline = 表格/列表内部；默认 = 整页无数据时的引导（基于 `UEmpty`）。
 */
import { computed } from "vue";
import { resolveUi, type ClassValue, type UIProp } from "../../ui";

const props = withDefaults(
  defineProps<{
    title: string;
    description?: string;
    icon?: string;
    actionLabel?: string;
    inline?: boolean;
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  { icon: "i-lucide-inbox", inline: false },
);

const emit = defineEmits<{ action: [] }>();

const resolvedUi = computed(() =>
  resolveUi(
    props.inline
      ? {
          root: "flex flex-wrap items-center justify-center gap-x-2 gap-y-1 px-4 py-10 text-center",
          title: "text-sm text-muted",
          description: "text-xs text-dimmed",
        }
      : {
          root: "px-6 py-16 sm:px-6 sm:py-16 lg:px-6 lg:py-16",
          title: "text-sm font-medium",
          description: "mt-1 text-xs leading-relaxed",
        },
    props.ui,
    props.class,
  ),
);
</script>

<template>
  <div v-if="inline" data-slot="root" :class="resolvedUi.root">
    <UIcon :name="icon" class="size-3.5 text-dimmed" />
    <span :class="resolvedUi.title">{{ title }}</span>
    <span v-if="description" :class="resolvedUi.description">{{ description }}</span>
    <UButton
      v-if="actionLabel"
      variant="link"
      color="primary"
      size="sm"
      :label="actionLabel"
      class="relative p-0 after:absolute after:-inset-1 after:content-['']"
      @click="emit('action')"
    />
  </div>

  <UEmpty v-else :title="title" :description="description" :ui="resolvedUi">
    <template #leading>
      <div class="flex size-11 items-center justify-center rounded-xl bg-muted text-dimmed">
        <UIcon :name="icon" class="size-5" />
      </div>
    </template>
    <template v-if="actionLabel" #actions>
      <UButton
        size="sm"
        variant="soft"
        color="primary"
        :label="actionLabel"
        @click="emit('action')"
      />
    </template>
  </UEmpty>
</template>
