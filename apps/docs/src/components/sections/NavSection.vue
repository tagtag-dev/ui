<script setup lang="ts">
import { ref } from "vue";
import {
  Anchor,
  Breadcrumb,
  NavMenu,
  type AnchorItem,
  type BreadcrumbItem,
  type NavMenuItem,
} from "@tagjs/ui";
import DemoCard from "@/components/DemoCard.vue";
import DocsSection from "@/components/DocsSection.vue";
import {
  anchorCode,
  breadcrumbCode,
  navHorizontalCode,
  navVerticalCode,
  navCollapsedCode,
} from "@/data/snippets/layout";

const navValue = ref<unknown>("home");
const navItems: NavMenuItem[] = [
  { label: "首页", icon: "i-lucide-house", value: "home" },
  { label: "成员", icon: "i-lucide-users", value: "members" },
  { label: "报表", icon: "i-lucide-chart-column", value: "reports" },
  {
    label: "设置",
    icon: "i-lucide-settings-2",
    value: "settings",
    children: [
      {
        label: "基础设置",
        description: "工作区名称、语言与时区",
        icon: "i-lucide-sliders-horizontal",
        value: "settings-basic",
      },
      {
        label: "安全策略",
        description: "登录方式与访问限制",
        icon: "i-lucide-shield-check",
        value: "settings-security",
      },
    ],
  },
];

const verticalNavValue = ref<unknown>("overview");
const verticalNavItems: NavMenuItem[] = [
  { label: "工作台", type: "label" },
  { label: "概览", icon: "i-lucide-layout-dashboard", value: "overview" },
  { label: "成员", icon: "i-lucide-users", value: "members" },
  { label: "报表", icon: "i-lucide-chart-column", value: "reports" },
  { label: "管理", type: "label" },
  {
    label: "设置",
    icon: "i-lucide-settings-2",
    value: "settings",
    defaultOpen: true,
    children: [
      { label: "基础设置", value: "settings-basic" },
      { label: "安全策略", value: "settings-security" },
    ],
  },
];

const collapsedNavValue = ref<unknown>("home");
const collapsedNavItems: NavMenuItem[] = [
  { label: "首页", icon: "i-lucide-house", value: "home" },
  { label: "成员", icon: "i-lucide-users", value: "members" },
  { label: "报表", icon: "i-lucide-chart-column", value: "reports" },
  {
    label: "设置",
    icon: "i-lucide-settings-2",
    value: "settings",
    children: [
      { label: "基础设置", icon: "i-lucide-sliders-horizontal", value: "settings-basic" },
      { label: "安全策略", icon: "i-lucide-shield-check", value: "settings-security" },
    ],
  },
];

const crumbs: BreadcrumbItem[] = [
  { label: "文档", to: "/docs" },
  { label: "组件", to: "/docs/components" },
  { label: "布局与导航" },
];

const anchorItems: AnchorItem[] = [
  { title: "概述", href: "#anchor-overview" },
  { title: "数据来源", href: "#anchor-source" },
  { title: "权限设置", href: "#anchor-permission" },
  { title: "高级选项", href: "#anchor-advanced" },
  { title: "已归档", href: "#anchor-archived", disabled: true },
];
</script>

<template>
  <DocsSection
    title="导航"
    description="Breadcrumb 说明当前位置，NavMenu 负责同级与子级跳转。NavMenu 在透传 UNavigationMenu 能力的同时，补齐语义化 nav 根节点、尺寸与对齐档位，以及折叠栏的自动 tooltip / 浮层。"
  >
    <DemoCard
      title="Anchor 锚点导航"
      description="按滚动位置高亮当前章节，点击平滑定位；支持自定义滚动容器、顶部偏移与禁用项。"
      :code="anchorCode"
      lang="vue"
      filename="AnchorDemo.vue"
    >
      <div class="grid gap-4 lg:grid-cols-[10rem_1fr]">
        <div class="h-fit rounded-lg border border-default p-2">
          <Anchor :items="anchorItems" target="#anchor-demo-scroll" :offset-top="12" />
        </div>
        <div
          id="anchor-demo-scroll"
          class="h-60 overflow-y-auto rounded-lg border border-default p-4"
        >
          <section id="anchor-overview" class="min-h-36">
            <h4 class="text-sm font-medium text-highlighted">概述</h4>
            <p class="mt-1 text-sm text-muted">
              Anchor 监听滚动容器内的目标位置，滚动时自动高亮当前章节。
            </p>
          </section>
          <section id="anchor-source" class="min-h-36">
            <h4 class="text-sm font-medium text-highlighted">数据来源</h4>
            <p class="mt-1 text-sm text-muted">
              目标可为窗口或任意滚动容器，通过 target 指定选择器或元素。
            </p>
          </section>
          <section id="anchor-permission" class="min-h-36">
            <h4 class="text-sm font-medium text-highlighted">权限设置</h4>
            <p class="mt-1 text-sm text-muted">
              点击条目平滑滚动到对应章节，同时抛出 change 事件。
            </p>
          </section>
          <section id="anchor-advanced" class="min-h-36">
            <h4 class="text-sm font-medium text-highlighted">高级选项</h4>
            <p class="mt-1 text-sm text-muted">offsetTop 控制激活判定的顶部预留。</p>
          </section>
          <section id="anchor-archived" class="min-h-36">
            <h4 class="text-sm font-medium text-highlighted">已归档</h4>
            <p class="mt-1 text-sm text-muted">禁用项展示但不可点击。</p>
          </section>
        </div>
      </div>
    </DemoCard>

    <DemoCard
      title="Breadcrumb 面包屑"
      description="UBreadcrumb 的薄封装，支持首页、图标、外链与自定义插槽。"
      :code="breadcrumbCode"
      lang="vue"
      filename="BreadcrumbDemo.vue"
    >
      <Breadcrumb :items="crumbs" home />
    </DemoCard>

    <DemoCard
      title="NavMenu 横向导航"
      description="顶栏形态：品牌入口、导航与主操作排成一行；设置项展开为带说明的双列下拉面板。"
      :code="navHorizontalCode"
      lang="vue"
      filename="NavMenuHorizontal.vue"
    >
      <div class="rounded-xl border border-default bg-elevated/40 p-2">
        <div class="flex flex-wrap items-center gap-2">
          <div
            class="flex items-center gap-2 rounded-lg bg-default px-3 py-1.5 text-sm font-semibold text-highlighted shadow-xs"
          >
            <UIcon name="i-lucide-box" class="size-4 text-primary" />
            TAGTAG
          </div>
          <NavMenu
            v-model="navValue"
            :items="navItems"
            orientation="horizontal"
            size="sm"
            type="single"
            aria-label="工作台导航"
            class="min-w-0 flex-1"
          />
          <UButton size="sm" icon="i-lucide-plus" label="新建" />
        </div>
      </div>
    </DemoCard>

    <DemoCard
      title="NavMenu 纵向侧栏"
      description="分组标题、图标与可折叠子项；选中值通过 v-model 回传，适合与页面内容联动。"
      :code="navVerticalCode"
      lang="vue"
      filename="NavMenuVertical.vue"
    >
      <div class="grid gap-4 sm:grid-cols-[13rem_1fr]">
        <div class="rounded-xl border border-default bg-default p-2">
          <NavMenu
            v-model="verticalNavValue"
            :items="verticalNavItems"
            orientation="vertical"
            type="single"
            aria-label="侧栏导航"
          />
        </div>
        <div
          class="flex min-h-32 items-center justify-center rounded-xl border border-dashed border-default bg-elevated/30 p-4 text-center text-sm text-muted"
        >
          当前选中：<code class="ms-1 font-mono text-highlighted">{{ verticalNavValue }}</code>
        </div>
      </div>
    </DemoCard>

    <DemoCard
      title="NavMenu 折叠栏"
      description="仅保留图标时自动为每一项提供 tooltip，带子项的项目改为浮层，鼠标与键盘都能到达。"
      :code="navCollapsedCode"
      lang="vue"
      filename="NavMenuCollapsed.vue"
    >
      <div class="flex items-start gap-4">
        <div class="rounded-xl border border-default bg-default p-1.5">
          <NavMenu
            v-model="collapsedNavValue"
            :items="collapsedNavItems"
            orientation="vertical"
            type="single"
            collapsed
            aria-label="折叠导航"
          />
        </div>
        <p class="max-w-xs text-sm leading-relaxed text-muted">
          折叠态下悬停图标可查看名称；「设置」带子项，会以右侧浮层展开。展开按钮可放在同一条
          <code>list-trailing</code> 插槽里。
        </p>
      </div>
    </DemoCard>
  </DocsSection>
</template>
