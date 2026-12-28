<script setup lang="ts">
/** 申请详情 —— 独立路由页面，展示流程实例信息与处理进度。 */
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { hueFromString } from "@tagjs/core";
import { DataPanel, Descriptions, EmptyState, PageShell, StatusDot, Timeline } from "@tagjs/ui";
import type { DescriptionsItem, TimelineItem } from "@tagjs/ui";
import DetailHero from "../../components/DetailHero.vue";
import { portalInstanceStatus, usePortalStore } from "../../stores/portal";

const route = useRoute();
const router = useRouter();
const portal = usePortalStore();

const instanceId = computed(() => {
  const raw = route.params.id;
  return Array.isArray(raw) ? raw[0] : (raw ?? "");
});
const instance = computed(() => portal.instances.find((item) => item.id === instanceId.value));
const status = computed(() => (instance.value ? portalInstanceStatus(instance.value) : undefined));
const instanceHue = computed(() =>
  hueFromString(instance.value?.businessKey || instance.value?.id || "instance"),
);

const progress = computed(() => {
  const item = instance.value;
  if (!item) return { percent: 0, text: "" };
  if (item.ended) return { percent: 100, text: "流程已归档" };
  if (item.suspended) return { percent: 45, text: "审批中，流程已挂起" };
  return { percent: 66, text: "部门审批中" };
});

const detailItems = computed<DescriptionsItem[]>(() => {
  const item = instance.value;
  if (!item) return [];
  return [
    { key: "businessKey", label: "业务单号", value: item.businessKey, mono: true },
    { key: "processName", label: "流程名称", value: item.processName },
    { key: "startTime", label: "发起时间", value: item.startTime },
    { key: "status", label: "当前状态", value: portalInstanceStatus(item).label },
    ...(item.note
      ? ([{ key: "note", label: "申请说明", value: item.note, span: 2 }] as DescriptionsItem[])
      : []),
  ];
});

const timelineItems = computed<TimelineItem[]>(() => {
  const item = instance.value;
  if (!item) return [];
  const { ended, suspended } = item;
  return [
    {
      value: "submit",
      title: "提交申请",
      description: `${item.startTime} 发起`,
      icon: "i-lucide-file-plus-2",
    },
    {
      value: "approve",
      title: "部门审批",
      description: suspended ? "审批中，流程已挂起" : ended ? "审批已通过" : "等待审批",
      icon: suspended ? "i-lucide-pause" : ended ? "i-lucide-check" : "i-lucide-clock-3",
    },
    {
      value: "archive",
      title: "归档完成",
      description: ended ? "流程已归档" : "待流程结束后归档",
      icon: ended ? "i-lucide-archive" : "i-lucide-circle-dashed",
    },
  ];
});

function goBack(): void {
  void router.push("/portal/instances");
}
</script>

<template>
  <PageShell
    title="申请详情"
    :description="
      instance
        ? `查看「${instance.processName}」的关键节点与处理进度。`
        : '查看流程实例的关键节点与处理进度。'
    "
    size="sm"
    back
    @back="goBack"
  >
    <template v-if="instance">
      <DetailHero
        eyebrow="流程实例"
        :title="instance.processName"
        description="跟踪审批节点与归档进度，了解当前流程所处阶段。"
        icon="i-lucide-git-branch"
        :hue="instanceHue"
      >
        <template #badges>
          <StatusDot v-if="status" :label="status.label" :tone="status.tone" variant="pill" />
          <UBadge color="neutral" variant="soft" size="sm">我的申请</UBadge>
        </template>
        <template #meta>
          <span class="inline-flex items-center gap-1.5">
            <UIcon name="i-lucide-hash" class="size-3.5 text-dimmed" />
            <span class="font-mono tabular-nums">{{ instance.businessKey }}</span>
          </span>
          <span class="inline-flex items-center gap-1.5">
            <UIcon name="i-lucide-clock-3" class="size-3.5 text-dimmed" />
            {{ instance.startTime }} 发起
          </span>
        </template>
        <template #footer>
          <div class="flex items-center justify-between gap-3 text-12">
            <span class="text-muted">流程进度</span>
            <span class="font-medium text-highlighted">
              {{ progress.text }} · {{ progress.percent }}%
            </span>
          </div>
          <div class="mt-2 h-1.5 overflow-hidden rounded-full bg-elevated">
            <div
              class="h-full rounded-full transition-[width] duration-slow"
              :class="
                instance.ended ? 'bg-success' : instance.suspended ? 'bg-warning' : 'bg-primary'
              "
              :style="{ width: `${progress.percent}%` }"
            />
          </div>
        </template>
      </DetailHero>

      <div class="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_21rem]">
        <DataPanel title="流程信息" description="实例标识与当前状态" padding="md">
          <Descriptions :items="detailItems" :columns="2">
            <template #businessKey="{ value }">
              <span class="rounded-md bg-elevated/60 px-1.5 py-0.5 font-mono text-xs tabular-nums">
                {{ value }}
              </span>
            </template>
            <template #status>
              <StatusDot v-if="status" :label="status.label" :tone="status.tone" variant="pill" />
            </template>
            <template #note="{ value }">
              <p
                class="rounded-xl border border-default/60 bg-elevated/40 p-3 text-sm leading-7 text-default"
              >
                {{ value }}
              </p>
            </template>
          </Descriptions>
        </DataPanel>

        <DataPanel
          title="处理进度"
          description="申请提交、审批与归档节点"
          padding="md"
          class="xl:sticky xl:top-4"
        >
          <Timeline :items="timelineItems" size="sm" />
        </DataPanel>
      </div>
    </template>

    <section v-else class="rounded-2xl border border-dashed border-default bg-elevated/20 p-6">
      <EmptyState
        icon="i-lucide-file-text"
        title="申请不存在"
        description="该流程实例可能已被移除，返回列表重新选择"
        action-label="返回我的申请"
        @action="goBack"
      />
    </section>
  </PageShell>
</template>
