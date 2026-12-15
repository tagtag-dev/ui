<script setup lang="ts">
/** 待办详情抽屉：任务信息 + 审批意见，通过 / 驳回走统一出口。 */
import { computed, ref, watch } from "vue";
import { Descriptions, Drawer } from "@tagjs/ui";
import type { DescriptionsItem } from "@tagjs/ui";
import { portalTaskPriority, type PortalTask } from "../../stores/portal";

const open = defineModel<boolean>("open", { default: false });

const props = defineProps<{ task: PortalTask | null }>();

const emit = defineEmits<{ resolve: [approved: boolean] }>();

const opinion = ref("");

watch(open, (value) => {
  if (value) opinion.value = "";
});

const items = computed<DescriptionsItem[]>(() => {
  const task = props.task;
  if (!task) return [];
  return [
    { label: "业务单号", value: task.businessKey, mono: true },
    { label: "申请人", value: task.applicant },
    { label: "提交时间", value: task.createTime },
    { label: "优先级", value: portalTaskPriority(task).label },
    { label: "申请说明", value: task.summary, span: 2 },
  ];
});
</script>

<template>
  <Drawer
    v-model:open="open"
    :title="task?.name ?? '任务详情'"
    subtitle="确认申请信息后可直接通过或驳回"
    size="lg"
    :show-confirm="false"
    :show-cancel="false"
  >
    <div v-if="task" class="space-y-4">
      <Descriptions :items="items" :columns="2" bordered />
      <div class="space-y-1.5">
        <label class="text-sm font-medium text-default" for="portal-task-opinion"> 审批意见 </label>
        <UTextarea
          id="portal-task-opinion"
          v-model="opinion"
          :rows="3"
          placeholder="选填，驳回时建议说明原因"
          class="w-full"
        />
      </div>
    </div>
    <template #footer>
      <div class="flex w-full justify-end gap-2">
        <UButton
          label="驳回"
          color="error"
          variant="soft"
          size="sm"
          @click="emit('resolve', false)"
        />
        <UButton label="通过并办理" size="sm" @click="emit('resolve', true)" />
      </div>
    </template>
  </Drawer>
</template>
