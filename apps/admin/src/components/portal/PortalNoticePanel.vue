<script setup lang="ts">
/** 公告列表：置顶项带底色与图钉，门户两套版式共用。 */
import { EmptyState, LoadingSkeleton } from "@tagtag/ui";
import type { PortalNotice } from "../../demo/portal";

withDefaults(defineProps<{ notices: PortalNotice[]; loading?: boolean }>(), { loading: false });

const emit = defineEmits<{ open: [notice: PortalNotice] }>();
</script>

<template>
  <LoadingSkeleton v-if="loading" variant="list" :rows="3" />
  <EmptyState
    v-else-if="!notices.length"
    inline
    icon="i-lucide-megaphone"
    title="暂无公告"
    description="新的通知会显示在这里"
  />
  <ul v-else class="divide-y divide-default">
    <li v-for="notice in notices" :key="notice.id">
      <button
        type="button"
        class="flex w-full cursor-pointer items-center gap-2 px-4 py-2.5 text-left transition-colors hover:bg-elevated/50"
        :class="notice.pinned ? 'bg-primary/5' : ''"
        @click="emit('open', notice)"
      >
        <UIcon v-if="notice.pinned" name="i-lucide-pin" class="size-3 shrink-0 text-primary" />
        <span class="min-w-0 flex-1 truncate text-sm text-highlighted">{{ notice.title }}</span>
        <span class="shrink-0 text-xs text-muted">{{ notice.publishAt }}</span>
      </button>
    </li>
  </ul>
</template>
