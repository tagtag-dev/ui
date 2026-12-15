<script setup lang="ts">
/**
 * 门户工作台首页 —— 两套版式共用一份数据。
 *
 * <p>split（左侧栏控制台）按「待办 / 申请 / 公告 / 快捷发起」分栏；
 * stack（顶部导航门户）则把应用抬到首屏，待办与公告双列铺开。
 * 详情与办理统一复用门户抽屉组件，避免与列表页重复。
 */
import { computed, reactive, ref } from "vue";
import { useRouter } from "vue-router";
import { useAuthStore } from "@tagjs/core";
import { DataPanel, FormDialog, FormItem, PageShell, StatStrip } from "@tagjs/ui";
import type { StatItem } from "@tagjs/ui";
import FlashBanner from "../components/FlashBanner.vue";
import PortalAppDrawer from "../components/portal/PortalAppDrawer.vue";
import PortalAppPanel from "../components/portal/PortalAppPanel.vue";
import PortalInstanceList from "../components/portal/PortalInstanceList.vue";
import PortalNoticeDrawer from "../components/portal/PortalNoticeDrawer.vue";
import PortalNoticePanel from "../components/portal/PortalNoticePanel.vue";
import PortalProcessPanel from "../components/portal/PortalProcessPanel.vue";
import PortalTaskDrawer from "../components/portal/PortalTaskDrawer.vue";
import PortalTodoList from "../components/portal/PortalTodoList.vue";
import {
  usePortalStore,
  type PortalApp,
  type PortalNotice,
  type PortalProcess,
  type PortalTask,
} from "../stores/portal";
import { usePortalLayoutStore } from "../stores/portalLayout";
import { useDetail } from "../composables/useDetail";
import { useFlash } from "../composables/useFlash";

const auth = useAuthStore();
const portal = usePortalStore();
const portalLayout = usePortalLayoutStore();
const router = useRouter();

const isTopShell = computed(() => portalLayout.isTopShell);

const greeting = computed(() => {
  const hour = new Date().getHours();
  if (hour < 6) return "夜深了";
  if (hour < 12) return "早上好";
  if (hour < 18) return "下午好";
  return "晚上好";
});

const today = new Intl.DateTimeFormat("zh-CN", {
  month: "long",
  day: "numeric",
  weekday: "long",
}).format(new Date());

const pageTitle = computed(() => `${greeting.value}，${auth.displayName}`);
const pageDescription = computed(
  () => `今天有 ${portal.summary.todo} 项待办，其中 ${portal.summary.urgent} 项紧急。`,
);

const stats = computed<StatItem[]>(() => [
  {
    label: "待办事项",
    value: portal.summary.todo,
    hint: `${portal.summary.urgent} 项紧急`,
    tone: portal.summary.urgent ? "warning" : "default",
    icon: "i-lucide-list-checks",
  },
  {
    label: "进行中流程",
    value: portal.summary.running,
    hint: `${portal.summary.suspended} 项挂起`,
    tone: "primary",
    icon: "i-lucide-loader-circle",
  },
  {
    label: "已加入应用",
    value: portal.summary.apps,
    hint: "常用应用优先",
    icon: "i-lucide-layout-grid",
  },
  {
    label: "平台公告",
    value: portal.summary.notices,
    hint: `${portal.summary.unreadNotices} 条未读`,
    icon: "i-lucide-megaphone",
  },
]);

const quickProcesses = computed(() =>
  portal.processes
    .filter((entry) => entry.favorite)
    .concat(portal.processes.filter((entry) => !entry.favorite))
    .slice(0, 6),
);

const splitTodos = computed(() => portal.tasks.slice(0, 4));
const splitInstances = computed(() => portal.instances.slice(0, 4));
const stackTodos = computed(() => portal.tasks.slice(0, 5));
const stackInstances = computed(() => portal.instances.slice(0, 4));

const { message: flash, notify } = useFlash();

// 任务详情
const { selected: selectedTask, open: taskOpen, show: showTask } = useDetail<PortalTask>();

function openTask(task: PortalTask): void {
  showTask(task);
}

function resolveTask(approved: boolean): void {
  const task = selectedTask.value;
  if (!task) return;
  portal.resolveTask(task.id, approved);
  selectedTask.value = null;
  notify(approved ? `已通过「${task.name}」` : `已驳回「${task.name}」`);
}

// 公告详情
const { selected: selectedNotice, open: noticeOpen, show: showNotice } = useDetail<PortalNotice>();

function openNotice(notice: PortalNotice): void {
  showNotice(notice);
  portal.markNoticeRead(notice.id);
}

// 应用详情
const { selected: selectedApp, open: appOpen, show: showApp } = useDetail<PortalApp>();

function toggleFavorite(id: string): void {
  portal.toggleFavorite(id);
  const app = portal.apps.find((item) => item.id === id);
  if (app)
    notify(portal.isFavorite(id) ? `已将「${app.name}」设为常用` : `已取消常用「${app.name}」`);
}

function enterApp(): void {
  const name = selectedApp.value?.name;
  appOpen.value = false;
  notify(`已打开「${name}」（演示）`);
}

// 发起流程
const startOpen = ref(false);
const startDraft = reactive({ key: "", note: "" });
const startOptions = computed(() =>
  portal.processes.map((entry) => ({ label: entry.name, value: entry.key })),
);

function openStart(entry?: PortalProcess): void {
  startDraft.key = entry?.key ?? portal.processes[0]?.key ?? "";
  startDraft.note = "";
  startOpen.value = true;
}

function submitStart(): void {
  const process = portal.startProcess(startDraft.key);
  if (!process) return;
  notify(`已发起「${process.name}」`);
}

function goTasks(): void {
  void router.push("/portal/tasks");
}

function goInstances(): void {
  void router.push("/portal/instances");
}

function goApps(): void {
  void router.push("/portal/apps");
}
</script>

<template>
  <PageShell :title="pageTitle" :description="pageDescription" size="sm">
    <template #meta>
      <span class="text-xs text-muted">{{ today }}</span>
    </template>
    <template #actions>
      <UButton
        icon="i-lucide-list-checks"
        label="全部待办"
        color="neutral"
        variant="soft"
        size="sm"
        to="/portal/tasks"
      />
      <UButton icon="i-lucide-plus" label="发起申请" size="sm" @click="openStart()" />
    </template>

    <FlashBanner :message="flash" @close="flash = ''" />

    <StatStrip :items="stats" :loading="portal.loading" />

    <!-- 分栏版：左侧栏控制台 -->
    <template v-if="!isTopShell">
      <div class="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <div class="space-y-4">
          <DataPanel title="待我处理" :description="`${portal.summary.todo} 项待办`">
            <template #actions>
              <UButton label="全部" size="xs" color="neutral" variant="ghost" @click="goTasks" />
            </template>
            <PortalTodoList :tasks="splitTodos" @open="openTask" />
          </DataPanel>

          <DataPanel title="我的申请" description="最近发起的流程">
            <template #actions>
              <UButton
                label="全部"
                size="xs"
                color="neutral"
                variant="ghost"
                @click="goInstances"
              />
            </template>
            <PortalInstanceList :items="splitInstances" @open="goInstances" @start="openStart()" />
          </DataPanel>
        </div>

        <div class="space-y-4">
          <DataPanel title="平台公告" description="置顶优先展示">
            <template #actions>
              <UButton
                label="更多"
                size="xs"
                color="neutral"
                variant="ghost"
                to="/portal/announcements"
              />
            </template>
            <PortalNoticePanel :notices="portal.notices" @open="openNotice" />
          </DataPanel>

          <DataPanel title="快捷发起" description="常用流程一键打开">
            <PortalProcessPanel :entries="quickProcesses" mode="quick" @start="openStart" />
          </DataPanel>
        </div>
      </div>

      <DataPanel title="我的应用" description="常用应用优先展示" padding="md">
        <template #actions>
          <UButton label="应用中心" size="xs" color="neutral" variant="ghost" @click="goApps" />
        </template>
        <PortalAppPanel
          variant="grid"
          :apps="portal.sortedApps"
          :favorites="portal.favorites"
          @open="showApp"
          @toggle-favorite="toggleFavorite"
          @browse="goApps"
        />
      </DataPanel>
    </template>

    <!-- 门户版：顶部导航、内容纵向铺开 -->
    <template v-else>
      <DataPanel title="我的应用" description="常用应用优先展示" padding="md">
        <template #actions>
          <UButton label="应用中心" size="xs" color="neutral" variant="ghost" @click="goApps" />
        </template>
        <PortalAppPanel
          variant="grid"
          :apps="portal.sortedApps"
          :favorites="portal.favorites"
          @open="showApp"
          @toggle-favorite="toggleFavorite"
          @browse="goApps"
        />
      </DataPanel>

      <div class="grid gap-4 lg:grid-cols-2">
        <DataPanel title="待我处理" :description="`${portal.summary.todo} 项待办`">
          <template #actions>
            <UButton label="全部" size="xs" color="neutral" variant="ghost" @click="goTasks" />
          </template>
          <PortalTodoList :tasks="stackTodos" @open="openTask" />
        </DataPanel>

        <DataPanel title="平台公告" description="置顶优先展示">
          <template #actions>
            <UButton
              label="更多"
              size="xs"
              color="neutral"
              variant="ghost"
              to="/portal/announcements"
            />
          </template>
          <PortalNoticePanel :notices="portal.notices" @open="openNotice" />
        </DataPanel>
      </div>

      <div class="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <DataPanel title="我的申请" description="最近发起的流程">
          <template #actions>
            <UButton label="全部" size="xs" color="neutral" variant="ghost" @click="goInstances" />
          </template>
          <PortalInstanceList :items="stackInstances" @open="goInstances" @start="openStart()" />
        </DataPanel>

        <DataPanel title="快捷发起" description="常用流程一键打开">
          <PortalProcessPanel :entries="quickProcesses" mode="quick" @start="openStart" />
        </DataPanel>
      </div>
    </template>

    <PortalTaskDrawer v-model:open="taskOpen" :task="selectedTask" @resolve="resolveTask" />

    <PortalNoticeDrawer v-model:open="noticeOpen" :notice="selectedNotice" />

    <PortalAppDrawer
      v-model:open="appOpen"
      :app="selectedApp"
      :favorite="selectedApp ? portal.isFavorite(selectedApp.id) : false"
      @toggle-favorite="toggleFavorite"
      @enter="enterApp"
    />

    <FormDialog
      v-model:open="startOpen"
      title="发起申请"
      subtitle="选择流程并补充说明，即可创建一张新的申请单"
      submit-label="提交申请"
      :state="startDraft"
      :on-submit="submitStart"
    >
      <FormItem name="key" label="流程" required>
        <USelect v-model="startDraft.key" :items="startOptions" size="sm" class="w-full" />
      </FormItem>
      <FormItem name="note" label="申请说明">
        <UTextarea
          v-model="startDraft.note"
          :rows="3"
          placeholder="简单描述本次申请的事项"
          class="w-full"
        />
      </FormItem>
    </FormDialog>
  </PageShell>
</template>
