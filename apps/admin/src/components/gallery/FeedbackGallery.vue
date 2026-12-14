<script setup lang="ts">
import { ref } from "vue";
import {
  Alert,
  Dialog,
  Drawer,
  ErrorBoundary,
  LoadingOverlay,
  Popconfirm,
  Result,
} from "@tagtag/ui";
import GallerySection from "./GallerySection.vue";

const dialogOpen = ref(false);
const drawerOpen = ref(false);
const popOpen = ref(false);
</script>

<template>
  <div class="space-y-4">
    <GallerySection title="Alert 内联提示" description="统一语义色与图标，可关闭。">
      <div class="space-y-3">
        <Alert title="信息" description="这是一条普通提示。" tone="info" />
        <Alert title="成功" description="操作已完成，数据已同步。" tone="success" />
        <Alert title="警告" description="配额即将用尽，请及时处理。" tone="warning" closable />
        <Alert title="错误" description="请求失败，请稍后重试。" tone="error" />
      </div>
    </GallerySection>

    <GallerySection title="Dialog 对话框" description="标题 / 说明 / 图标 / 尺寸 / 异步确认。">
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
    </GallerySection>

    <GallerySection title="Drawer 侧边抽屉" description="Dialog 的滑出形态，支持方向与尺寸。">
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
      description="在父容器上覆盖遮罩，支持整屏与模糊。"
    >
      <LoadingOverlay :loading="true" label="正在同步数据" class="rounded-lg border border-default">
        <div class="grid h-32 place-items-center text-sm text-muted">底层内容</div>
      </LoadingOverlay>
    </GallerySection>

    <GallerySection title="Result 结果页" description="成功、失败、无权限、404 等统一状态。">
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
    </GallerySection>

    <GallerySection title="ErrorBoundary 错误边界" description="捕获子树异常并降级为可重试结果页。">
      <ErrorBoundary title="片区加载失败" description="刷新即可恢复。">
        <div
          class="rounded-lg border border-dashed border-default p-6 text-center text-sm text-muted"
        >
          正常渲染的子树内容
        </div>
      </ErrorBoundary>
    </GallerySection>
  </div>
</template>
