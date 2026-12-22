<script setup lang="ts">
import { onBeforeUnmount, ref } from "vue";
import { useTagTag } from "@tagjs/core";
import {
  Alert,
  ContextMenu,
  Dialog,
  Drawer,
  ErrorBoundary,
  LoadingOverlay,
  Popconfirm,
  Result,
  Tour,
  clearNotifications,
  notifyError,
  notifyInfo,
  notifySuccess,
  notifyWarning,
} from "@tagjs/ui";
import ApiTable from "@/components/ApiTable.vue";
import DemoCard from "@/components/DemoCard.vue";
import DocsCallout from "@/components/DocsCallout.vue";
import DocsSection from "@/components/DocsSection.vue";
import PageTitle from "@/components/PageTitle.vue";
import { vueSfc } from "@/lib/snippet";

const message = useTagTag().messages;

const dialogOpen = ref(false);
const drawerOpen = ref(false);
const popOpen = ref(false);
const tourOpen = ref(false);
const tourCurrent = ref(0);

const tourSteps = [
  {
    target: "#tour-demo-actions",
    title: "操作入口",
    description: "这里集中放置页面级操作，引导会高亮目标并自动翻转方位。",
    placement: "bottom" as const,
  },
  {
    target: "#tour-demo-search",
    title: "筛选条件",
    description: "第二步可以拦截下一步：beforeNext 返回 Promise，期间按钮显示加载态。",
    placement: "right" as const,
    beforeNext: async () => {
      await new Promise((resolve) => setTimeout(resolve, 200));
    },
  },
  {
    title: "完成引导",
    description: "没有 target 的步骤会居中展示，点击「完成」触发 finish 并关闭。",
  },
];

const tourCode = vueSfc(
  `<UButton label="开始引导" @click="start" />

<div class="flex gap-3">
  <div id="tour-actions">操作区</div>
  <div id="tour-search">筛选区</div>
</div>

<Tour
  v-model:open="open"
  v-model:current="current"
  :steps="steps"
  @finish="onFinish"
  @close="onClose"
/>`,
  `import { ref } from "vue";
import { Tour, type TourStep } from "@tagjs/ui";

const open = ref(false);
const current = ref(0);
const steps: TourStep[] = [
  {
    target: "#tour-actions",
    title: "操作入口",
    description: "集中放置页面级操作。",
    placement: "bottom",
  },
  {
    target: "#tour-search",
    title: "筛选条件",
    description: "beforeNext 返回 Promise 时按钮显示加载态。",
    placement: "right",
    beforeNext: async () => {
      await new Promise((resolve) => setTimeout(resolve, 200));
    },
  },
  {
    title: "完成引导",
    description: "没有 target 的步骤居中展示。",
  },
];

function start(): void {
  current.value = 0;
  open.value = true;
}

function onFinish(): void {
  // 引导完成后的回调，例如写入用户偏好
}

function onClose(): void {
  // 关闭回调：finish / skip / overlay / escape / action
}`,
);

const alertCode = vueSfc(
  `<Alert title="信息" description="这是一条普通提示。" tone="info" />
<Alert title="成功" description="操作已完成，数据已同步。" tone="success" />
<Alert title="警告" description="配额即将用尽，请及时处理。" tone="warning" closable />
<Alert title="错误" description="请求失败，请稍后重试。" tone="error" />`,
  `import { Alert } from "@tagjs/ui";`,
);

const dialogCode = vueSfc(
  `<UButton label="打开对话框" @click="open = true" />
<Dialog
  v-model:open="open"
  title="发布版本"
  subtitle="v2.4.0"
  description="发布后将对所有租户生效，请确认变更内容。"
  confirm-label="立即发布"
  @confirm="submit"
>
  <p>这里是对话框正文区域，可放置表单或说明。</p>
</Dialog>`,
  `import { ref } from "vue";
import { Dialog } from "@tagjs/ui";

const open = ref(false);

function submit(): void {
  // 异步发布完成后由宿主关闭
  open.value = false;
}`,
);

const drawerCode = vueSfc(
  `<UButton label="打开抽屉" @click="open = true" />
<Drawer
  v-model:open="open"
  title="筛选条件"
  description="调整后点击应用生效"
  side="right"
  size="sm"
  @confirm="apply"
>
  <div class="space-y-3">
    <UInput placeholder="关键字" icon="i-lucide-search" class="w-full" />
    <USelect :items="['全部状态', '运行中', '已停用']" class="w-full" />
  </div>
</Drawer>`,
  `import { ref } from "vue";
import { Drawer } from "@tagjs/ui";

const open = ref(false);

function apply(): void {
  open.value = false;
}`,
);

const confirmCode = vueSfc(
  `<Popconfirm
  v-model:open="open"
  title="确认删除？"
  description="该操作不可撤销。"
  danger
  :close-on-confirm="false"
  @confirm="remove"
>
  <UButton label="删除" color="error" variant="soft" />
</Popconfirm>

<LoadingOverlay :loading="loading" label="正在同步数据">
  <div class="grid h-32 place-items-center">底层内容</div>
</LoadingOverlay>`,
  `import { ref } from "vue";
import { LoadingOverlay, Popconfirm } from "@tagjs/ui";

const open = ref(false);
const loading = ref(true);

function remove(): void {
  open.value = false;
}`,
);

const resultCode = vueSfc(
  `<Result status="success" description="数据已保存并同步。" />
<Result status="403" description="请联系管理员开通权限。" />
<Result status="404" description="你访问的页面不存在。" />`,
  `import { Result } from "@tagjs/ui";`,
);

const errorBoundaryCode = vueSfc(
  `<ErrorBoundary title="片区加载失败" description="刷新即可恢复。">
  <CustomerChart />
</ErrorBoundary>`,
  `import { ErrorBoundary } from "@tagjs/ui";
// CustomerChart 为业务侧组件，可替换为任意子树`,
);

const messageCode = vueSfc(
  `<div class="flex flex-wrap gap-2">
  <UButton label="成功" color="success" variant="soft" @click="save" />
  <UButton label="警告" color="warning" variant="soft" @click="warn" />
  <UButton label="错误" color="error" variant="soft" @click="fail" />
  <UButton label="Promise 流程" @click="submit" />
</div>`,
  `import { useTagTag } from "@tagjs/core";

const message = useTagTag().messages;

// 默认根组件 TagTagRoot 已内置 MessageProvider；手动装配时在 UApp 内挂载一次：
// <UApp><RouterView /><MessageProvider /></UApp>

function save(): void {
  message.success("已保存", { description: "数据已同步到服务端。" });
}

function warn(): void {
  message.warning("配额即将用尽", { description: "本月剩余 3 次调用。" });
}

function fail(): void {
  message.error("请求失败", { description: "请稍后重试。" });
}

function submit(): void {
  void message.promise(new Promise((resolve) => setTimeout(resolve, 1200)), {
    loading: "正在提交…",
    success: "提交完成",
    error: "提交失败",
  });
}`,
);

function runPromise(): void {
  void message.promise(new Promise((resolve) => setTimeout(resolve, 1200)), {
    loading: "正在提交…",
    success: "提交完成",
    error: "提交失败",
  });
}

const notificationCode = vueSfc(
  `<UButton label="发起通知" @click="save" />`,
  `import { onBeforeUnmount } from "vue";
import {
  clearNotifications,
  notifySuccess,
  notifyWarning,
} from "@tagjs/ui";

// TagTagRoot 已内置 <Notification />；自定义根组件时在 UApp 内挂载一次
function save(): void {
  notifySuccess("发布成功", {
    description: "新版本已推送到全部节点。",
    actions: [{ label: "查看详情", onClick: () => {} }],
  });
}

function warn(): void {
  notifyWarning("配额即将用尽", {
    description: "本月剩余 3 次调用，可随时升级。",
    duration: 6000,
  });
}

// 离开页面时清空尚未关闭的通知
onBeforeUnmount(clearNotifications);`,
);

onBeforeUnmount(clearNotifications);

const contextAction = ref("（尚未选择）");
const contextMenuItems = [
  { label: "查看详情", icon: "i-lucide-eye" },
  { label: "复制链接", icon: "i-lucide-link" },
  { type: "separator" as const },
  { label: "归档", icon: "i-lucide-archive" },
  { label: "删除", icon: "i-lucide-trash-2", color: "error" as const },
];

function onContextSelect(item: { label?: string }): void {
  contextAction.value = item.label ?? "（无标签）";
}

const contextMenuCode = vueSfc(
  `<ContextMenu :items="items" @select="onSelect">
  <div class="grid h-28 place-items-center rounded-lg border border-dashed border-default text-sm text-muted">
    在此区域右键打开菜单
  </div>
</ContextMenu>
<p class="mt-2 text-xs text-dimmed">最近操作：{{ action }}</p>`,
  `import { ref } from "vue";
import { ContextMenu } from "@tagjs/ui";
import type { ContextMenuItem } from "@nuxt/ui";

const action = ref("（尚未选择）");
const items: ContextMenuItem[] = [
  { label: "查看详情", icon: "i-lucide-eye" },
  { label: "复制链接", icon: "i-lucide-link" },
  { type: "separator" },
  { label: "归档", icon: "i-lucide-archive" },
  { label: "删除", icon: "i-lucide-trash-2", color: "error" },
];

function onSelect(item: ContextMenuItem): void {
  action.value = item.label ?? "";
}`,
);

const apiRows = [
  { prop: "title", type: "string", description: "弹层标题；Alert 中为提示标题。" },
  { prop: "description", type: "string", description: "正文说明，也可用默认插槽。" },
  {
    prop: "tone",
    type: "'primary' | 'success' | 'info' | 'warning' | 'error' | 'neutral'",
    default: "'info'",
    description: "语义色，复用 Nuxt UI 的 color 体系。",
  },
  { prop: "confirm-label", type: "string", description: "确认按钮文案；异步提交时配合 loading。" },
  {
    prop: "before-close",
    type: "() => boolean | Promise<boolean>",
    description: "关闭守卫，返回 false 则取消关闭。",
  },
  {
    prop: "status",
    type: "'success' | 'error' | '403' | '404' | '500'",
    default: "'info'",
    description: "Result 的状态预设与默认图标。",
  },
  {
    prop: "level",
    type: "'h1' | 'h2' | 'h3'",
    default: "'h3'",
    description: "Result 标题的语义层级；整页 404 建议提升为 h1。",
  },
];

const related = [
  { label: "表单：弹窗表单", to: "/docs/components/form", icon: "i-lucide-square-pen" },
  {
    label: "设计系统：确认对话框",
    to: "/docs/components/design-system",
    icon: "i-lucide-panels-top-left",
  },
  { label: "架构：错误边界接入", to: "/docs/architecture", icon: "i-lucide-network" },
];
</script>

<template>
  <PageTitle
    title="反馈"
    description="内联提示、对话框、抽屉、气泡确认、加载遮罩、结果页与错误边界，共享关闭守卫与异步确认逻辑。"
    action-to="/docs/components/layout"
    action-label="下一组：布局与导航"
  />

  <div class="mt-8 space-y-12">
    <DocsSection
      title="概述"
      description="反馈组件按「打断程度」分层：内联提示不打断操作，弹层要求用户回应，结果页与错误边界接管整块内容。选择时优先用打扰最小的那一种。"
    >
      <div class="grid gap-4 lg:grid-cols-2">
        <DocsCallout title="按打断程度选择" tone="info">
          <ul class="list-disc space-y-1 pl-4">
            <li>普通说明与校验结果：Alert。</li>
            <li>需要用户确认或填写：Dialog / Drawer。</li>
            <li>删除等不可逆操作：Popconfirm 或 ConfirmDialog。</li>
            <li>流程结束与异常：Result / ErrorBoundary。</li>
          </ul>
        </DocsCallout>
        <DocsCallout title="避免的用法" tone="warning">
          <ul class="list-disc space-y-1 pl-4">
            <li>用弹窗展示可以留在页面上的普通提示。</li>
            <li>连续叠加多层弹窗，应该合并为一步确认。</li>
            <li>只靠颜色区分成功与失败，文案必须说明结果。</li>
          </ul>
        </DocsCallout>
      </div>
      <DocsCallout title="共享行为" tone="neutral">
        所有弹层共用同一套关闭守卫（<code>before-close</code>）与异步确认逻辑：确认按钮在 Promise
        结束前保持 loading，失败时保留弹层不丢失用户输入。
      </DocsCallout>
    </DocsSection>

    <DocsSection
      title="内联提示"
      description="Alert 用于页面内的说明、校验与状态提示，不阻断操作。语义色与默认图标绑定，文案应说明「发生了什么」与「下一步怎么做」。"
    >
      <DemoCard
        title="Alert"
        description="统一语义色与默认图标，可关闭；标题、描述与操作都可用插槽替换。"
        :code="alertCode"
        lang="vue"
        filename="Alert.vue"
      >
        <div class="space-y-3">
          <Alert title="信息" description="这是一条普通提示。" tone="info" />
          <Alert title="成功" description="操作已完成，数据已同步。" tone="success" />
          <Alert title="警告" description="配额即将用尽，请及时处理。" tone="warning" closable />
          <Alert title="错误" description="请求失败，请稍后重试。" tone="error" />
        </div>
      </DemoCard>
    </DocsSection>

    <DocsSection
      title="模态反馈"
      description="Dialog 适合承载表单与需要聚焦的说明，Drawer 适合保留列表上下文的筛选与详情。两者都支持异步确认与关闭守卫。"
    >
      <DemoCard
        title="Dialog"
        description="标题、副标题、说明、图标、尺寸、异步确认与关闭守卫；按钮文案不写死，均从 uiConfig 或 props 取。"
        :code="dialogCode"
        lang="vue"
        filename="Dialog.vue"
      >
        <UButton label="打开对话框" icon="i-lucide-square" @click="dialogOpen = true" />
        <Dialog
          v-model:open="dialogOpen"
          title="发布版本"
          subtitle="v2.4.0"
          description="发布后将对所有租户生效，请确认变更内容。"
          confirm-label="立即发布"
          @confirm="dialogOpen = false"
        >
          <p class="text-sm text-muted">这里是对话框正文区域，可放置表单或说明。</p>
        </Dialog>
      </DemoCard>

      <DemoCard
        title="Drawer"
        description="Dialog 的滑出形态，支持四个方向与尺寸；表单场景可用 FormDrawer 组合。"
        :code="drawerCode"
        lang="vue"
        filename="Drawer.vue"
      >
        <UButton
          label="打开抽屉"
          icon="i-lucide-panel-right"
          color="neutral"
          variant="soft"
          @click="drawerOpen = true"
        />
        <Drawer
          v-model:open="drawerOpen"
          title="筛选条件"
          description="调整后点击应用生效"
          side="right"
          size="sm"
          @confirm="drawerOpen = false"
        >
          <div class="space-y-3">
            <UInput placeholder="关键字" icon="i-lucide-search" class="w-full" />
            <USelect :items="['全部状态', '运行中', '已停用']" class="w-full" />
          </div>
        </Drawer>
      </DemoCard>
    </DocsSection>

    <DocsSection
      title="轻量确认与加载"
      description="Popconfirm 把二次确认贴在触发点旁，适合表格行内操作；LoadingOverlay 覆盖局部区域，表示该区域正在等待数据，而不是整页不可用。"
    >
      <DemoCard
        title="Popconfirm / LoadingOverlay"
        description="轻量二次确认替代到处弹窗；加载遮罩覆盖父容器但不阻断外部布局。"
        :code="confirmCode"
        lang="vue"
        filename="Confirm.vue"
      >
        <div class="grid gap-4 sm:grid-cols-2">
          <div class="flex items-center">
            <Popconfirm
              v-model:open="popOpen"
              title="确认删除？"
              description="该操作不可撤销。"
              danger
              :close-on-confirm="false"
              @confirm="popOpen = false"
            >
              <UButton label="删除" color="error" variant="soft" />
            </Popconfirm>
          </div>
          <LoadingOverlay
            :loading="true"
            label="正在同步数据"
            class="rounded-lg border border-default"
          >
            <div class="grid h-32 place-items-center text-sm text-muted">底层内容</div>
          </LoadingOverlay>
        </div>
      </DemoCard>
    </DocsSection>

    <DocsSection
      title="新手引导"
      description="Tour 用高亮目标与步骤卡片引导用户熟悉界面，支持遮罩、方位自动翻转、异步守卫、键盘左右切换与 Esc 关闭。"
    >
      <DemoCard
        title="Tour"
        description="目标用选择器或函数声明；空间不足时卡片会自动翻转方位，没有目标的步骤居中展示。"
        :code="tourCode"
        lang="vue"
        filename="Tour.vue"
      >
        <div class="space-y-4">
          <UButton
            label="开始引导"
            icon="i-lucide-compass"
            @click="
              tourCurrent = 0;
              tourOpen = true;
            "
          />
          <div class="flex flex-wrap items-center gap-3">
            <div id="tour-demo-actions" class="rounded-lg border border-default px-4 py-3 text-sm">
              操作区
            </div>
            <div id="tour-demo-search" class="rounded-lg border border-default px-4 py-3 text-sm">
              筛选区
            </div>
          </div>
          <Tour v-model:open="tourOpen" v-model:current="tourCurrent" :steps="tourSteps" />
        </div>
      </DemoCard>
    </DocsSection>

    <DocsSection
      title="结果与异常"
      description="Result 用于流程终态与整页错误，ErrorBoundary 用于隔离局部子树异常，避免一个图表报错导致整页白屏。"
    >
      <DemoCard
        title="Result"
        description="成功、失败、无权限、404、500 等统一状态；既可整页居中，也可作为块级结果。"
        :code="resultCode"
        lang="vue"
        filename="Result.vue"
      >
        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div class="rounded-lg border border-default">
            <Result status="success" description="数据已保存并同步。" />
          </div>
          <div class="rounded-lg border border-default">
            <Result status="403" description="请联系管理员开通权限。" />
          </div>
          <div class="rounded-lg border border-default">
            <Result status="404" description="你访问的页面不存在。" />
          </div>
        </div>
      </DemoCard>

      <DemoCard
        title="ErrorBoundary"
        description="捕获子树异常并降级为可重试结果页，上报适配点留给宿主（如 Sentry）。"
        :code="errorBoundaryCode"
        lang="vue"
        filename="ErrorBoundary.vue"
      >
        <ErrorBoundary title="片区加载失败" description="刷新即可恢复。">
          <div
            class="rounded-lg border border-dashed border-default p-6 text-center text-sm text-muted"
          >
            正常渲染的子树内容
          </div>
        </ErrorBoundary>
      </DemoCard>
    </DocsSection>

    <DocsSection
      title="全局消息"
      description="MessageProvider 把 @tagjs/core 的 message 命令桥接为 Nuxt UI toast：业务代码只调用 message.success / warning / error / promise，不直接依赖具体 UI，组件外（拦截器、路由守卫、插件）也能展示。"
    >
      <DocsCallout title="挂载一次即可" tone="neutral">
        在应用根组件的 <code>UApp</code> 内挂载一次 <code>&lt;MessageProvider /&gt;</code>（<code
          >createTagTagApp</code
        >
        的默认根组件 <code>TagTagRoot</code> 已内置，无需重复挂载），toast 视口由 UApp
        提供；此后任意位置都可以调用 <code>message</code>，不必再包一层 Provider。
      </DocsCallout>
      <DemoCard
        title="MessageProvider / message"
        description="四种语义色调与 Promise 自动映射；常驻消息用 message.loading，手动关闭用 message.dismiss。"
        :code="messageCode"
        lang="vue"
        filename="MessageDemo.vue"
      >
        <div class="flex flex-wrap gap-2">
          <UButton
            label="成功"
            color="success"
            variant="soft"
            size="sm"
            @click="message.success('已保存', { description: '数据已同步到服务端。' })"
          />
          <UButton
            label="提示"
            color="info"
            variant="soft"
            size="sm"
            @click="message.info('会话已刷新', { description: '新权限已生效。' })"
          />
          <UButton
            label="警告"
            color="warning"
            variant="soft"
            size="sm"
            @click="message.warning('配额即将用尽', { description: '本月剩余 3 次调用。' })"
          />
          <UButton
            label="错误"
            color="error"
            variant="soft"
            size="sm"
            @click="message.error('请求失败', { description: '请稍后重试。' })"
          />
          <UButton label="Promise 流程" size="sm" @click="runPromise" />
        </div>
      </DemoCard>
    </DocsSection>

    <DocsSection
      title="编程式通知"
      description="Notification 是通知队列的渲染宿主；TagTagRoot 已内置（手动装配时在 UApp 内挂载一次）。业务代码通过 notify / notifySuccess 等函数入队，支持标题、描述、色调、操作按钮、停留时长与方位配置。"
    >
      <DocsCallout title="与消息的区别" tone="neutral">
        全局消息（MessageProvider）适合轻量 toast；Notification
        适合需要标题、操作按钮与更长停留时间的通知卡片，队列最多保留 5 条，超出时丢弃最早的一条。
      </DocsCallout>
      <DemoCard
        title="Notification / notify"
        description="notification.ts 的纯状态队列与 Notification 宿主解耦，可在路由守卫、拦截器或任意组件外调用。"
        :code="notificationCode"
        lang="vue"
        filename="NotificationDemo.vue"
      >
        <div class="flex flex-wrap gap-2">
          <UButton
            label="成功通知"
            color="success"
            variant="soft"
            size="sm"
            @click="
              notifySuccess('发布成功', {
                description: '新版本已推送到全部节点。',
                actions: [{ label: '查看详情', onClick: () => {} }],
              })
            "
          />
          <UButton
            label="信息通知"
            color="info"
            variant="soft"
            size="sm"
            @click="notifyInfo('会话已刷新', { description: '新权限已生效。' })"
          />
          <UButton
            label="警告通知"
            color="warning"
            variant="soft"
            size="sm"
            @click="
              notifyWarning('配额即将用尽', {
                description: '本月剩余 3 次调用，可随时升级。',
                duration: 6000,
              })
            "
          />
          <UButton
            label="错误通知"
            color="error"
            variant="soft"
            size="sm"
            @click="
              notifyError('同步失败', {
                description: '请检查网络后重试。',
                duration: 0,
                closable: true,
              })
            "
          />
          <UButton
            label="清空通知"
            color="neutral"
            variant="soft"
            size="sm"
            @click="clearNotifications()"
          />
        </div>
      </DemoCard>
    </DocsSection>

    <DocsSection
      title="右键菜单"
      description="ContextMenu 封装 UContextMenu：默认插槽为触发区域，items 可用分隔线、分组、禁用与嵌套 children；点击可操作项时抛出原始 item 的 select 事件，自定义 onSelect 仍会保留执行。"
    >
      <DemoCard
        title="ContextMenu"
        description="适用于卡片、列表行与画布节点的右键操作；菜单内容与键盘导航由 ReKa UI 提供。"
        :code="contextMenuCode"
        lang="vue"
        filename="ContextMenu.vue"
      >
        <ContextMenu :items="contextMenuItems" @select="onContextSelect">
          <div
            class="grid h-28 cursor-context-menu place-items-center rounded-lg border border-dashed border-default text-sm text-muted"
          >
            在此区域右键打开菜单
          </div>
        </ContextMenu>
        <p class="mt-2 text-xs text-dimmed">最近操作：{{ contextAction }}</p>
      </DemoCard>
    </DocsSection>

    <DocsSection
      title="API 参考"
      description="以下为弹层与反馈组件的公共属性；具体组件会在此基础上追加自己的事件与插槽。"
    >
      <ApiTable title="弹层 / 反馈常用属性" :rows="apiRows" />
    </DocsSection>

    <DocsSection title="无障碍与键盘">
      <div class="docs-prose space-y-3">
        <p>
          弹层打开后焦点移入其中，关闭后回到触发元素；背景内容通过
          <code>aria-hidden</code> 暂时退出读屏顺序，避免焦点逃逸。
        </p>
        <ul class="list-disc space-y-1 pl-5">
          <li><kbd>Esc</kbd> 关闭允许关闭的弹层，存在关闭守卫时先触发守卫。</li>
          <li><kbd>Tab</kbd> 在弹层内循环，确认与取消按钮都可用键盘到达。</li>
          <li>加载遮罩带 <code>role="status"</code> 与可读文案，不打断当前焦点。</li>
          <li>结果页的图标不单独承载语义，标题与描述说明状态。</li>
        </ul>
      </div>
    </DocsSection>

    <DocsSection title="相关">
      <div class="grid gap-3 sm:grid-cols-3">
        <UButton
          v-for="item in related"
          :key="item.to"
          :to="item.to"
          :icon="item.icon"
          :label="item.label"
          color="neutral"
          variant="soft"
          class="justify-start"
        />
      </div>
    </DocsSection>
  </div>
</template>
