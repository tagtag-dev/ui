<script setup lang="ts">
/** 应用详情抽屉：资产统计 + 说明，支持常用切换与进入应用。 */
import { computed } from "vue";
import { Descriptions, Drawer } from "@tagjs/ui";
import type { DescriptionsItem } from "@tagjs/ui";
import type { PortalApp } from "../../stores/portal";

const open = defineModel<boolean>("open", { default: false });

const props = defineProps<{ app: PortalApp | null; favorite: boolean }>();

const emit = defineEmits<{ toggleFavorite: [id: string]; enter: [] }>();

const items = computed<DescriptionsItem[]>(() => {
  const app = props.app;
  if (!app) return [];
  return [
    { label: "应用编码", value: app.code, mono: true },
    { label: "常用", value: props.favorite ? "是" : "否" },
    { label: "流程数", value: app.assetCounts.process },
    { label: "表单数", value: app.assetCounts.form },
    { label: "报表数", value: app.assetCounts.report },
    { label: "应用说明", value: app.description, span: 2 },
  ];
});
</script>

<template>
  <Drawer
    v-model:open="open"
    :title="app?.name ?? '应用详情'"
    :subtitle="app?.code"
    size="lg"
    :show-confirm="false"
    :show-cancel="false"
  >
    <Descriptions v-if="app" :items="items" :columns="2" bordered />
    <template #footer>
      <div class="flex w-full flex-wrap items-center justify-end gap-2">
        <UButton
          v-if="app"
          :icon="favorite ? 'i-lucide-star' : 'i-lucide-star-off'"
          :label="favorite ? '取消常用' : '设为常用'"
          size="sm"
          color="neutral"
          variant="ghost"
          @click="emit('toggleFavorite', app.id)"
        />
        <UButton label="进入应用" size="sm" @click="emit('enter')" />
      </div>
    </template>
  </Drawer>
</template>
