<script setup lang="ts">
/** 我的申请：发起过的实例列表，门户两套版式共用。 */
import { EmptyState, LoadingSkeleton, StatusDot } from "@tagjs/ui";
import type { PortalInstance } from "../../data/portal";
import { portalInstanceStatus as statusOf } from "../../stores/portal";

withDefaults(defineProps<{ items: PortalInstance[]; loading?: boolean }>(), { loading: false });

const emit = defineEmits<{ open: [item: PortalInstance]; start: [] }>();
</script>

<template>
  <LoadingSkeleton v-if="loading" variant="list" :rows="3" />
  <EmptyState
    v-else-if="!items.length"
    inline
    icon="i-lucide-file-text"
    title="还没有申请记录"
    action-label="发起第一张单"
    @action="emit('start')"
  />
  <ul v-else class="divide-y divide-default">
    <li
      v-for="item in items"
      :key="item.id"
      class="group flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-elevated/50"
    >
      <button type="button" class="min-w-0 flex-1 text-left" @click="emit('open', item)">
        <span class="block truncate text-sm text-highlighted">{{ item.processName }}</span>
        <span class="mt-0.5 block truncate text-xs text-muted">
          <span class="font-mono tabular-nums">{{ item.businessKey }}</span>
          <template v-if="item.startTime"> · {{ item.startTime }}</template>
        </span>
      </button>
      <UButton
        size="xs"
        variant="soft"
        class="opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
        @click="emit('open', item)"
      >
        查看
      </UButton>
      <StatusDot :label="statusOf(item).label" :tone="statusOf(item).tone" />
    </li>
  </ul>
</template>
