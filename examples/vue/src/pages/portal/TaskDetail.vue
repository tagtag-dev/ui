<script setup lang="ts">
/** 待办详情 —— 独立路由页面，确认申请信息后直接通过或驳回。 */
import { computed, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { hueFromString, useTagTag } from "@tagjs/core";
import { DataPanel, Descriptions, EmptyState, PageShell, StatusDot } from "@tagjs/ui";
import type { DescriptionsItem } from "@tagjs/ui";
import DetailHero from "../../components/DetailHero.vue";
import { portalTaskPriority, usePortalStore } from "../../stores/portal";

const message = useTagTag().messages;

const route = useRoute();
const router = useRouter();
const portal = usePortalStore();

const taskId = computed(() => {
  const raw = route.params.id;
  return Array.isArray(raw) ? raw[0] : (raw ?? "");
});
const task = computed(() => portal.tasks.find((item) => item.id === taskId.value));
const priority = computed(() => (task.value ? portalTaskPriority(task.value) : undefined));
const taskHue = computed(() => hueFromString(task.value?.businessKey || task.value?.id || "task"));
const opinion = ref("");

const items = computed<DescriptionsItem[]>(() => {
  const current = task.value;
  if (!current) return [];
  return [
    { key: "businessKey", label: "业务单号", value: current.businessKey, mono: true },
    { key: "applicant", label: "申请人", value: current.applicant },
    { key: "createTime", label: "提交时间", value: current.createTime },
    { key: "priority", label: "优先级", value: portalTaskPriority(current).label },
    { key: "summary", label: "申请说明", value: current.summary, span: 2 },
  ];
});

function goBack(): void {
  void router.push("/portal/tasks");
}

function resolve(approved: boolean): void {
  const current = task.value;
  if (!current) return;
  const result = portal.resolveTask(current.id, approved, opinion.value);
  if (!result) return;
  message.success(approved ? `已通过「${current.name}」` : `已驳回「${current.name}」`, {
    description: result.comment ? `审批意见：${result.comment}` : undefined,
  });
  goBack();
}
</script>

<template>
  <PageShell
    title="待办详情"
    :description="task ? '核对申请信息并填写审批意见，可直接通过或驳回。' : '查看并处理待办事项。'"
    size="sm"
    back
    @back="goBack"
  >
    <template v-if="task">
      <DetailHero
        eyebrow="待我处理"
        :title="task.name"
        :description="task.summary"
        :icon="task.priority === 'urgent' ? 'i-lucide-zap' : 'i-lucide-clipboard-check'"
        :hue="taskHue"
      >
        <template #badges>
          <UBadge color="primary" variant="soft" size="sm">待处理</UBadge>
          <StatusDot v-if="priority" :label="priority.label" :tone="priority.tone" variant="pill" />
        </template>
        <template #meta>
          <span class="inline-flex items-center gap-1.5">
            <UIcon name="i-lucide-hash" class="size-3.5 text-dimmed" />
            <span class="font-mono tabular-nums">{{ task.businessKey }}</span>
          </span>
          <span class="inline-flex items-center gap-1.5">
            <UIcon name="i-lucide-user-round" class="size-3.5 text-dimmed" />
            申请人 {{ task.applicant }}
          </span>
          <span class="inline-flex items-center gap-1.5">
            <UIcon name="i-lucide-clock-3" class="size-3.5 text-dimmed" />
            {{ task.createTime }} 提交
          </span>
        </template>
      </DetailHero>

      <div class="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_21rem]">
        <DataPanel title="申请信息" description="核对申请内容与提交人信息" padding="md">
          <Descriptions :items="items" :columns="2">
            <template #businessKey="{ value }">
              <span class="rounded-md bg-elevated/60 px-1.5 py-0.5 font-mono text-xs tabular-nums">
                {{ value }}
              </span>
            </template>
            <template #applicant="{ value }">
              <span class="inline-flex items-center gap-1.5">
                <UIcon name="i-lucide-user-round" class="size-3.5 text-dimmed" />
                {{ value }}
              </span>
            </template>
            <template #priority>
              <StatusDot
                v-if="priority"
                :label="priority.label"
                :tone="priority.tone"
                variant="pill"
              />
            </template>
            <template #summary="{ value }">
              <p
                class="rounded-xl border border-default/60 bg-elevated/40 p-3 text-sm leading-7 text-default"
              >
                {{ value }}
              </p>
            </template>
          </Descriptions>
        </DataPanel>

        <section
          class="relative isolate overflow-hidden rounded-2xl border border-default bg-default xl:sticky xl:top-4"
        >
          <div class="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
            <div class="page-glow absolute inset-x-0 top-0 h-24" />
          </div>
          <header class="relative flex items-start gap-3 border-b border-default/70 px-4 py-3.5">
            <span class="accent-tile grid size-9 shrink-0 place-items-center rounded-xl">
              <UIcon name="i-lucide-gavel" class="size-4" />
            </span>
            <div class="min-w-0">
              <p class="text-sm font-semibold text-highlighted">审批决定</p>
              <p class="mt-0.5 text-xs leading-relaxed text-muted">
                选择通过或驳回，操作后该待办将从队列移除。
              </p>
            </div>
          </header>
          <div class="relative space-y-2 p-4">
            <label for="portal-task-opinion" class="block text-xs font-medium text-default">
              审批意见
            </label>
            <UTextarea
              id="portal-task-opinion"
              v-model="opinion"
              :rows="4"
              placeholder="填写审批意见（选填，驳回时建议说明原因）"
              class="w-full"
            />
            <div class="flex flex-col gap-2 pt-1">
              <UButton block icon="i-lucide-check" label="通过并办理" @click="resolve(true)" />
              <UButton
                block
                icon="i-lucide-x"
                label="驳回申请"
                color="error"
                variant="soft"
                @click="resolve(false)"
              />
            </div>
            <p class="rounded-lg bg-elevated/40 px-3 py-2 text-11 leading-relaxed text-dimmed">
              通过后流程将进入下一节点；驳回会退回申请人并附上本次意见。
            </p>
          </div>
        </section>
      </div>
    </template>

    <section v-else class="rounded-2xl border border-dashed border-default bg-elevated/20 p-6">
      <EmptyState
        icon="i-lucide-check-circle-2"
        title="待办不存在或已办理"
        description="该任务可能已被处理，返回列表查看剩余待办"
        action-label="返回任务中心"
        @action="goBack"
      />
    </section>
  </PageShell>
</template>
