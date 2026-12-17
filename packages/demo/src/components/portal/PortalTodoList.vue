<script setup lang="ts">
/** 待办队列：门户两套版式共用。 */
import { EmptyState, LoadingSkeleton, StatusDot } from "@tagjs/ui";
import type { PortalTask } from "../../data/portal";
import { portalTaskPriority } from "../../stores/portal";

withDefaults(
  defineProps<{
    tasks: PortalTask[];
    loading?: boolean;
    emptyDescription?: string;
  }>(),
  { loading: false, emptyDescription: "有需要你审批的事项时会出现在这里" },
);

const emit = defineEmits<{ open: [task: PortalTask] }>();
</script>

<template>
  <LoadingSkeleton v-if="loading" variant="list" :rows="4" />
  <EmptyState
    v-else-if="!tasks.length"
    inline
    icon="i-lucide-check-circle-2"
    title="没有待办"
    :description="emptyDescription"
  />
  <ul v-else class="divide-y divide-default">
    <li
      v-for="task in tasks"
      :key="task.id"
      class="group flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-elevated/50"
    >
      <button type="button" class="min-w-0 flex-1 text-left" @click="emit('open', task)">
        <span class="block truncate text-sm font-medium text-highlighted">{{ task.name }}</span>
        <span class="mt-0.5 block truncate text-xs text-muted">
          <span class="font-mono tabular-nums">{{ task.businessKey }}</span>
          <template v-if="task.createTime"> · {{ task.createTime }}</template>
          · {{ task.applicant }}
        </span>
      </button>
      <StatusDot :label="portalTaskPriority(task).label" :tone="portalTaskPriority(task).tone" />
      <UButton
        size="xs"
        variant="soft"
        class="opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
        @click="emit('open', task)"
      >
        办理
      </UButton>
    </li>
  </ul>
</template>
