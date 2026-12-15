<script setup lang="ts">
/** 公告详情抽屉：置顶标识 + 发布时间 + 正文。 */
import { Drawer } from "@tagjs/ui";
import type { PortalNotice } from "../../stores/portal";

const open = defineModel<boolean>("open", { default: false });

defineProps<{ notice: PortalNotice | null }>();
</script>

<template>
  <Drawer
    v-model:open="open"
    :title="notice?.title ?? '公告详情'"
    :subtitle="notice?.pinned ? '置顶公告' : '平台公告'"
    size="lg"
    :show-footer="false"
  >
    <div v-if="notice" class="space-y-3">
      <div class="flex items-center gap-2">
        <UBadge v-if="notice.pinned" color="primary" variant="soft" size="sm">置顶</UBadge>
        <span class="text-xs text-dimmed">{{ notice.publishAt }}</span>
      </div>
      <p class="text-sm leading-relaxed text-default">{{ notice.content }}</p>
    </div>
  </Drawer>
</template>
