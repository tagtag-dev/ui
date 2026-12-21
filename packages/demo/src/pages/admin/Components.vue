<script setup lang="ts">
import { computed, watchEffect, type Component } from "vue";
import { useRoute, useRouter } from "vue-router";
import { PageShell } from "@tagjs/ui";
import DesignSystemGallery from "../../components/gallery/DesignSystemGallery.vue";
import FormGallery from "../../components/gallery/FormGallery.vue";
import DataGallery from "../../components/gallery/DataGallery.vue";
import FeedbackGallery from "../../components/gallery/FeedbackGallery.vue";
import LayoutNavGallery from "../../components/gallery/LayoutNavGallery.vue";
import ShellGallery from "../../components/gallery/ShellGallery.vue";

interface GalleryMeta {
  title: string;
  description: string;
  component: Component;
}

const galleries: Record<string, GalleryMeta> = {
  "design-system": {
    title: "设计系统",
    description: "页面骨架、面板、指标、状态、数据表（含内联编辑）与分页等基础组件。",
    component: DesignSystemGallery,
  },
  form: {
    title: "表单",
    description:
      "表单容器、查询、声明式字段（文本/数字/日期时间/单选/滑块/标签/评分/远程）与金额、区间、上传控件。",
    component: FormGallery,
  },
  data: {
    title: "数据展示",
    description: "树、描述列表、时间线、步骤条、进度条、JSON 查看与数字滚动。",
    component: DataGallery,
  },
  feedback: {
    title: "反馈",
    description: "提示、弹窗、抽屉、气泡确认、加载遮罩与结果页。",
    component: FeedbackGallery,
  },
  layout: {
    title: "布局与导航",
    description: "堆叠、栅格、分栏、滚动区域、水印、回到顶部、认证版式、面包屑与导航菜单。",
    component: LayoutNavGallery,
  },
  shell: {
    title: "外壳与权限",
    description: "头像、品牌、通知、启动器、搜索、侧栏导航与权限占位。",
    component: ShellGallery,
  },
};

const route = useRoute();
const router = useRouter();
const category = computed(() => String(route.params.category ?? "design-system"));
const current = computed(() => galleries[category.value] ?? galleries["design-system"]!);
const navItems = computed(() =>
  Object.entries(galleries).map(([key, item]) => ({ label: item.title, value: key })),
);

function switchCategory(value: string | number): void {
  void router.push(`/admin/components/${String(value)}`);
}

watchEffect(() => {
  if (!galleries[category.value]) {
    void router.replace("/admin/components/design-system");
  }
});
</script>

<template>
  <PageShell :title="current.title" :description="current.description" size="sm">
    <template #actions>
      <div class="max-w-full overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <UTabs
          :model-value="category"
          :items="navItems"
          variant="pill"
          size="sm"
          :content="false"
          @update:model-value="switchCategory"
        />
      </div>
    </template>

    <component :is="current.component" />
  </PageShell>
</template>
