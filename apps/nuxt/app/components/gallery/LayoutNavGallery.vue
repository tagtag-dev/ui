<script setup lang="ts">
import { ref } from "vue";
import {
  AuthLayout,
  BackTop,
  Breadcrumb,
  Grid,
  NavMenu,
  ScrollArea,
  SplitPane,
  Stack,
  Watermark,
  type BreadcrumbItem,
  type NavMenuItem,
} from "@tagtag/ui";
import GallerySection from "./GallerySection.vue";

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

const authFeatures = [
  { icon: "i-lucide-shield-check", title: "统一鉴权", description: "登录、注册与找回密码共享骨架" },
  { icon: "i-lucide-palette", title: "主题一致", description: "明暗模式与主色随语义令牌切换" },
  { icon: "i-lucide-monitor-smartphone", title: "响应式", description: "窄容器自动收敛为单列表单" },
];

const crumbs: BreadcrumbItem[] = [
  { label: "管理后台", to: "/admin" },
  { label: "组件", to: "/admin/components/layout" },
  { label: "布局与导航" },
];
</script>

<template>
  <div class="space-y-4">
    <GallerySection title="Stack 堆叠容器" description="一维 flex 排布，统一方向、间距与对齐。">
      <Stack direction="horizontal" :gap="3" align="center" wrap>
        <UBadge v-for="n in 4" :key="n" :label="`标签 ${n}`" color="neutral" variant="soft" />
        <UButton label="主操作" size="sm" />
      </Stack>
    </GallerySection>

    <GallerySection title="Grid 栅格容器" description="CSS Grid 的响应式列数 + 间距 + 对齐。">
      <Grid :columns="1" :sm="2" :md="3" :gap="3">
        <div
          v-for="n in 6"
          :key="n"
          class="rounded-lg border border-default bg-elevated p-4 text-center text-sm text-muted"
        >
          单元格 {{ n }}
        </div>
      </Grid>
    </GallerySection>

    <GallerySection
      title="ScrollArea 滚动区域"
      description="限制最大高度，统一溢出方向与滚动条外观。"
    >
      <ScrollArea max-height="10rem" class="rounded-lg border border-default">
        <div
          v-for="n in 20"
          :key="n"
          class="border-b border-muted px-3 py-2 text-sm text-muted last:border-b-0"
        >
          列表项 {{ n }}
        </div>
      </ScrollArea>
    </GallerySection>

    <GallerySection title="BackTop 回到顶部" description="滚动超过阈值后浮出，支持窗口或局部容器。">
      <div class="relative">
        <ScrollArea
          id="gallery-backtop-demo"
          max-height="10rem"
          class="rounded-lg border border-default"
        >
          <div
            v-for="n in 20"
            :key="n"
            class="border-b border-muted px-3 py-2 text-sm text-muted last:border-b-0"
          >
            向下滚动后右下角出现按钮 · 第 {{ n }} 行
          </div>
        </ScrollArea>
        <BackTop
          target="#gallery-backtop-demo"
          position="absolute"
          :threshold="80"
          right="1rem"
          bottom="1rem"
        />
      </div>
    </GallerySection>

    <GallerySection
      title="Watermark 水印"
      description="内联 SVG 平铺，不拦截交互，可覆盖透明度与间距。"
    >
      <div class="relative h-40 overflow-hidden rounded-lg border border-default bg-elevated">
        <Watermark text="TagTag 内部资料" :opacity="0.12" :gap-x="200" :gap-y="120" />
        <div class="relative z-10 p-4 text-sm text-muted">内容层保持可读、可点击。</div>
      </div>
    </GallerySection>

    <GallerySection title="SplitPane 分栏容器" description="左右 / 上下两栏，中间分隔条可拖拽。">
      <SplitPane
        :default-size="180"
        :min="120"
        :min-second="120"
        class="h-56 rounded-lg border border-default"
      >
        <div class="h-full p-4 text-sm text-muted">第一栏（默认插槽）</div>
        <template #second>
          <div class="h-full p-4 text-sm text-muted">第二栏（#second 插槽）</div>
        </template>
      </SplitPane>
    </GallerySection>

    <GallerySection title="Breadcrumb 面包屑" description="支持首页、图标、外链与自定义插槽。">
      <Breadcrumb :items="crumbs" home />
    </GallerySection>

    <GallerySection
      title="NavMenu 横向导航"
      description="顶栏形态：品牌入口、导航与主操作排成一行，设置项展开为带说明的双列面板。"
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
    </GallerySection>

    <GallerySection
      title="NavMenu 纵向侧栏"
      description="分组标题、图标与可折叠子项，选中值通过 v-model 与页面联动。"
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
    </GallerySection>

    <GallerySection
      title="NavMenu 折叠栏"
      description="仅保留图标时自动补 tooltip，带子项的项目改用右侧浮层。"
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
          折叠态悬停可查看名称；「设置」带子项，会以浮层展开。展开按钮可放进
          <code>list-trailing</code> 插槽。
        </p>
      </div>
    </GallerySection>

    <GallerySection
      title="AuthLayout 品牌面 + 表单面"
      description="左侧品牌叙事与能力列表，右侧表单；窄容器自动收敛为单列。"
    >
      <div class="h-[34rem] overflow-hidden rounded-xl border border-default">
        <AuthLayout
          mode="split"
          brand="TAGTAG"
          tagline="Design system platform"
          brand-eyebrow="Secure access"
          brand-headline="把后台的门面，交给同一套设计系统。"
          brand-description="统一的令牌、导航与表单组件，让登录、注册与找回密码共享同一个骨架。"
          :features="authFeatures"
          class="min-h-0! h-full"
        >
          <div class="mb-8 space-y-2">
            <h3 class="text-2xl font-bold tracking-tight text-highlighted">欢迎回来</h3>
            <p class="text-sm text-muted">登录以继续使用管理后台</p>
          </div>
          <div class="space-y-3">
            <UInput placeholder="邮箱" icon="i-lucide-mail" class="w-full" />
            <UInput placeholder="密码" type="password" icon="i-lucide-lock" class="w-full" />
            <UButton label="登录" block />
          </div>
        </AuthLayout>
      </div>
    </GallerySection>

    <GallerySection
      title="AuthLayout 居中单卡"
      description="轻量场景的单卡形态，背景保留轻微纹理与主色光晕。"
    >
      <div class="h-[30rem] overflow-hidden rounded-xl border border-default">
        <AuthLayout
          mode="centered"
          title="欢迎回来"
          description="登录以继续使用管理后台"
          class="min-h-0! h-full"
        >
          <div class="space-y-3">
            <UInput placeholder="邮箱" class="w-full" />
            <UInput placeholder="密码" type="password" class="w-full" />
            <UButton label="登录" block />
          </div>
        </AuthLayout>
      </div>
    </GallerySection>
  </div>
</template>
