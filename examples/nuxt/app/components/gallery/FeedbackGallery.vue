<script setup lang="ts">
import { defineComponent, h, onBeforeUnmount, ref } from "vue";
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
  type ContextMenuItem,
  type TourStep,
} from "@tagjs/ui";
import GallerySection from "./GallerySection.vue";

const dialogOpen = ref(false);
const dialogAsyncOpen = ref(false);
const dialogBusy = ref(false);
const drawerOpen = ref(false);
const drawerBottomOpen = ref(false);
const overlayLoading = ref(true);
const overlayFullscreen = ref(false);
let overlayTimer: ReturnType<typeof setTimeout> | undefined;
function showFullscreenOverlay(): void {
  overlayFullscreen.value = true;
  clearTimeout(overlayTimer);
  overlayTimer = setTimeout(() => {
    overlayFullscreen.value = false;
  }, 1500);
}
const popOpen = ref(false);

async function confirmAsync(): Promise<void> {
  dialogBusy.value = true;
  await new Promise((resolve) => setTimeout(resolve, 400));
  dialogBusy.value = false;
  dialogAsyncOpen.value = false;
}

function pushSuccess(): void {
  notifySuccess("发布成功", {
    description: "新版本已推送到全部节点。",
    actions: [{ label: "查看详情", onClick: () => {} }],
  });
}

function pushInfo(): void {
  notifyInfo("会话已刷新", { description: "新权限已生效。" });
}

function pushWarning(): void {
  notifyWarning("配额即将用尽", {
    description: "本月剩余 3 次调用，可随时升级。",
    duration: 6000,
  });
}

function pushError(): void {
  notifyError("同步失败", {
    description: "请检查网络后重试。",
    duration: 0,
  });
}

onBeforeUnmount(() => {
  clearNotifications();
  clearTimeout(overlayTimer);
});

const contextAction = ref("（尚未选择）");
const contextItems: ContextMenuItem[] = [
  { type: "label", label: "常用操作" },
  { label: "查看详情", icon: "i-lucide-eye" },
  { label: "复制链接", icon: "i-lucide-link" },
  { label: "导出（无权限）", icon: "i-lucide-download", disabled: true },
  {
    label: "更多操作",
    icon: "i-lucide-ellipsis",
    children: [
      { label: "置顶", icon: "i-lucide-pin" },
      { label: "归档", icon: "i-lucide-archive" },
    ],
  },
  { type: "separator" },
  { label: "删除", icon: "i-lucide-trash-2", color: "error" },
];

function onContextSelect(item: ContextMenuItem): void {
  contextAction.value = item.label ?? "（无标签）";
}

const tourOpen = ref(false);
const tourCurrent = ref(0);
const tourResult = ref("");
const tourSteps: TourStep[] = [
  {
    target: "#gallery-tour-actions",
    title: "操作入口",
    description: "页面级操作集中放在这里。",
    placement: "bottom",
  },
  {
    target: "#gallery-tour-search",
    title: "筛选条件",
    description: "beforeNext 返回 Promise 时按钮会显示加载态。",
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

const boundaryBroken = ref(false);
const BrokenChild = defineComponent({
  name: "BrokenChild",
  props: { broken: Boolean },
  setup(props) {
    return () => {
      if (props.broken) throw new Error("演示：子树渲染失败");
      return h(
        "div",
        {
          class:
            "rounded-lg border border-dashed border-default p-6 text-center text-sm text-muted",
        },
        "正常渲染的子树内容",
      );
    };
  },
});
</script>

<template>
  <div class="space-y-5">
    <GallerySection title="Alert 内联提示" description="统一语义色与图标，可关闭。">
      <div class="space-y-3">
        <Alert title="信息" description="这是一条普通提示。" tone="info" />
        <Alert title="成功" description="操作已完成，数据已同步。" tone="success" />
        <Alert title="警告" description="配额即将用尽，请及时处理。" tone="warning" closable />
        <Alert title="错误" description="请求失败，请稍后重试。" tone="error" />
      </div>
    </GallerySection>

    <GallerySection title="Dialog 对话框" description="标题 / 说明 / 图标 / 尺寸 / 异步确认。">
      <div class="flex flex-wrap gap-2">
        <UButton label="打开对话框" icon="i-lucide-square" @click="dialogOpen = true" />
        <UButton
          label="图标 + 异步确认"
          icon="i-lucide-shield-alert"
          color="warning"
          variant="soft"
          @click="dialogAsyncOpen = true"
        />
      </div>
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
      <Dialog
        v-model:open="dialogAsyncOpen"
        title="确认下线节点"
        subtitle="node-prod-03"
        description="确认后节点将停止接收流量，操作需要几秒完成。"
        icon="i-lucide-triangle-alert"
        tone="warning"
        size="sm"
        confirm-label="确认下线"
        :loading="dialogBusy"
        :close-on-confirm="false"
        @confirm="confirmAsync"
      >
        <p class="text-sm text-muted">异步确认期间按钮显示加载态，完成后自动关闭。</p>
      </Dialog>
    </GallerySection>

    <GallerySection title="Drawer 侧边抽屉" description="Dialog 的滑出形态，支持四向滑出与尺寸。">
      <div class="flex flex-wrap gap-2">
        <UButton
          label="右侧抽屉"
          icon="i-lucide-panel-right"
          color="neutral"
          variant="soft"
          @click="drawerOpen = true"
        />
        <UButton
          label="底部抽屉"
          icon="i-lucide-panel-bottom"
          color="neutral"
          variant="soft"
          @click="drawerBottomOpen = true"
        />
      </div>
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
      <Drawer
        v-model:open="drawerBottomOpen"
        title="批量导入"
        description="从底部滑出，适合短表单与确认面板"
        side="bottom"
        size="sm"
        confirm-label="开始导入"
        @confirm="drawerBottomOpen = false"
      >
        <p class="text-sm text-muted">拖拽或选择 CSV 文件后开始导入。</p>
      </Drawer>
    </GallerySection>

    <GallerySection title="Popconfirm 气泡确认" description="轻量二次确认，替代到处弹窗。">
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
    </GallerySection>

    <GallerySection
      title="LoadingOverlay 加载遮罩"
      description="在父容器上覆盖遮罩，支持普通半透明、磨砂模糊与透明透出三种形态；fullscreen 可切换为整屏覆盖。"
    >
      <div class="mb-3 flex flex-wrap items-center gap-3">
        <UButton
          size="xs"
          color="neutral"
          variant="soft"
          :label="overlayLoading ? '结束加载' : '重新加载'"
          @click="overlayLoading = !overlayLoading"
        />
        <UButton
          size="xs"
          color="neutral"
          variant="soft"
          label="整屏加载（1.5s）"
          @click="showFullscreenOverlay"
        />
        <span class="text-xs text-muted">
          当前状态：{{ overlayLoading ? "加载中，遮罩覆盖在内容之上" : "加载结束，可见底层内容" }}
        </span>
      </div>
      <LoadingOverlay :loading="overlayFullscreen" fullscreen label="正在整屏加载">
        <span class="hidden" />
      </LoadingOverlay>
      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <LoadingOverlay
          :loading="overlayLoading"
          label="正在同步数据"
          class="rounded-lg border border-default"
        >
          <div class="grid h-32 place-items-center text-sm text-muted">默认半透明遮罩</div>
        </LoadingOverlay>
        <LoadingOverlay
          :loading="overlayLoading"
          label="磨砂遮罩"
          blur
          class="rounded-lg border border-default"
        >
          <div class="grid h-32 place-items-center text-sm text-muted">磨砂遮罩（blur）</div>
        </LoadingOverlay>
        <LoadingOverlay
          :loading="overlayLoading"
          label="透明透出"
          transparent
          class="rounded-lg border border-default"
        >
          <div class="grid h-32 place-items-center text-sm text-muted">透明遮罩（transparent）</div>
        </LoadingOverlay>
      </div>
    </GallerySection>

    <GallerySection
      title="Result 结果页"
      description="成功、警告、失败、无权限、404、500 等统一状态。"
    >
      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div class="rounded-lg border border-default">
          <Result status="success" description="数据已保存并同步。" />
        </div>
        <div class="rounded-lg border border-default">
          <Result status="warning" description="配额即将用尽，请及时处理。" />
        </div>
        <div class="rounded-lg border border-default">
          <Result status="error" description="提交失败，请检查后重试。" />
        </div>
        <div class="rounded-lg border border-default">
          <Result status="403" description="请联系管理员开通权限。" />
        </div>
        <div class="rounded-lg border border-default">
          <Result status="404" description="你访问的页面不存在。" />
        </div>
        <div class="rounded-lg border border-default">
          <Result status="500" description="服务暂时不可用，请稍后重试。" />
        </div>
      </div>
    </GallerySection>

    <GallerySection
      title="ErrorBoundary 错误边界"
      description="捕获子树渲染异常并降级为可重试结果页；点击模拟报错查看降级，重试后恢复。"
    >
      <div class="space-y-3">
        <UButton
          size="xs"
          :color="boundaryBroken ? 'neutral' : 'error'"
          variant="soft"
          :label="boundaryBroken ? '恢复正常子树' : '模拟子树报错'"
          @click="boundaryBroken = !boundaryBroken"
        />
        <ErrorBoundary
          title="片区加载失败"
          description="点击重试即可恢复。"
          @reset="boundaryBroken = false"
        >
          <BrokenChild :broken="boundaryBroken" />
        </ErrorBoundary>
      </div>
    </GallerySection>

    <GallerySection
      title="ContextMenu 右键菜单"
      description="包裹触发区域后右键弹出，items 支持分隔线、分组、禁用与嵌套子菜单；点击可操作项抛出 select。"
    >
      <ContextMenu :items="contextItems" @select="onContextSelect">
        <div
          class="grid h-28 place-items-center rounded-lg border border-dashed border-default text-sm text-muted"
        >
          在此区域右键打开菜单
        </div>
      </ContextMenu>
      <p class="mt-2 text-xs text-muted">最近操作：{{ contextAction }}</p>
    </GallerySection>

    <GallerySection
      title="Tour 新手引导"
      description="高亮目标 + 步骤卡片，支持遮罩、方位自动翻转、异步守卫、键盘左右切换与 Esc 关闭。"
    >
      <div class="space-y-4">
        <UButton
          label="开始引导"
          icon="i-lucide-compass"
          size="sm"
          @click="
            tourCurrent = 0;
            tourOpen = true;
          "
        />
        <div class="flex flex-wrap items-center gap-3">
          <div
            id="gallery-tour-actions"
            class="rounded-lg border border-default px-4 py-3 text-sm text-muted"
          >
            操作区
          </div>
          <div
            id="gallery-tour-search"
            class="rounded-lg border border-default px-4 py-3 text-sm text-muted"
          >
            筛选区
          </div>
        </div>
        <p class="text-xs text-muted">最近状态：{{ tourResult || "（尚未开始）" }}</p>
      </div>
      <Tour
        v-model:open="tourOpen"
        v-model:current="tourCurrent"
        :steps="tourSteps"
        @finish="tourResult = '引导完成'"
        @close="tourResult = `已关闭（${$event}）`"
      />
    </GallerySection>

    <GallerySection
      title="Notification 编程式通知"
      description="TagTagRoot 已内置通知宿主；调用 notifySuccess 等函数即可在右上角弹出通知卡片，支持操作按钮与停留时长。"
    >
      <div class="flex flex-wrap gap-2">
        <UButton label="成功通知" color="success" variant="soft" size="sm" @click="pushSuccess" />
        <UButton label="信息通知" color="info" variant="soft" size="sm" @click="pushInfo" />
        <UButton label="警告通知" color="warning" variant="soft" size="sm" @click="pushWarning" />
        <UButton label="错误通知" color="error" variant="soft" size="sm" @click="pushError" />
        <UButton
          label="清空通知"
          color="neutral"
          variant="soft"
          size="sm"
          @click="clearNotifications()"
        />
      </div>
    </GallerySection>
  </div>
</template>
