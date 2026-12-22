<script setup lang="ts">
import { computed, ref } from "vue";
import {
  Affix,
  Anchor,
  AspectRatio,
  AuthLayout,
  BackTop,
  Breadcrumb,
  Center,
  Grid,
  NavMenu,
  ScrollArea,
  SplitPane,
  Stack,
  Watermark,
  type AnchorItem,
  type BreadcrumbItem,
  type NavMenuItem,
} from "@tagjs/ui";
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
  {
    icon: "i-lucide-shield-check",
    title: "安全可信",
    description: "细粒度权限与审计留痕，守护每一次访问",
  },
  {
    icon: "i-lucide-sparkles",
    title: "体验一致",
    description: "登录、注册与找回密码共用一套视觉语言",
  },
  {
    icon: "i-lucide-zap",
    title: "开箱即用",
    description: "语义令牌与响应式版式，适配任意品牌与终端",
  },
  {
    icon: "i-lucide-blocks",
    title: "灵活扩展",
    description: "插槽与配置自由组合，轻松融入现有系统",
  },
];

const authBrand = {
  brand: "TAGTAG",
  tagline: "Enterprise workspace",
  brandEyebrow: "Unified identity",
  brandHeadline: "一个入口，连接你的全部业务。",
  brandDescription: "统一登录、注册与账号找回体验，让每一次访问都清晰、从容、值得信赖。",
  features: authFeatures,
};

type AuthMode = "login" | "register" | "forgot" | "otp";

const authMode = ref<AuthMode>("login");
const authView = computed(() => {
  switch (authMode.value) {
    case "register":
      return { title: "创建账号", description: "填写基本信息，开始使用工作台" };
    case "forgot":
      return { title: "找回密码", description: "输入注册邮箱，我们将发送重置密码链接" };
    case "otp":
      return { title: "输入验证码", description: "验证码已发送至 admin@example.com" };
    default:
      return { title: "欢迎回来", description: "登录以继续使用管理后台" };
  }
});

const crumbs: BreadcrumbItem[] = [
  { label: "管理后台", to: "/admin", icon: "i-lucide-house" },
  { label: "组件", to: "/admin/components/layout", icon: "i-lucide-blocks" },
  { label: "帮助文档", href: "https://tagtag.cn", icon: "i-lucide-external-link" },
  { label: "布局与导航" },
];

const anchorItems: AnchorItem[] = [
  { title: "概述", href: "#gallery-anchor-overview" },
  { title: "数据来源", href: "#gallery-anchor-source" },
  { title: "权限设置", href: "#gallery-anchor-permission" },
];
const activeAnchor = ref("");
const affixed = ref(false);
</script>

<template>
  <div class="space-y-5">
    <GallerySection
      title="Center 居中容器"
      description="水平 / 垂直 / 双向居中，支持 min-height 撑开占位区域。"
    >
      <div class="grid gap-3 sm:grid-cols-3">
        <Center
          min-height="7rem"
          class="rounded-lg border border-dashed border-default text-sm text-muted"
        >
          双向居中
        </Center>
        <Center
          axis="horizontal"
          min-height="7rem"
          class="rounded-lg border border-dashed border-default text-sm text-muted"
        >
          仅水平居中
        </Center>
        <Center
          axis="vertical"
          min-height="7rem"
          class="rounded-lg border border-dashed border-default text-sm text-muted"
        >
          仅垂直居中
        </Center>
      </div>
    </GallerySection>

    <GallerySection
      title="AspectRatio 固定宽高比"
      description="按比例约束内容区域，超出裁切；非法比例回退 16:9。"
    >
      <div class="grid max-w-2xl gap-3 sm:grid-cols-3">
        <AspectRatio :ratio="16 / 9" class="rounded-lg border border-default bg-elevated">
          <Center class="h-full text-sm text-muted">16 : 9</Center>
        </AspectRatio>
        <AspectRatio :ratio="4 / 3" class="rounded-lg border border-default bg-elevated">
          <Center class="h-full text-sm text-muted">4 : 3</Center>
        </AspectRatio>
        <AspectRatio :ratio="0" class="rounded-lg border border-default bg-elevated">
          <Center class="h-full text-sm text-muted">非法比例 → 16 : 9</Center>
        </AspectRatio>
      </div>
    </GallerySection>

    <GallerySection
      title="Anchor 锚点导航"
      description="根据滚动位置高亮当前区块，点击平滑定位；可指定滚动容器与偏移量。"
    >
      <div class="grid gap-4 sm:grid-cols-[9rem_1fr]">
        <Anchor
          :items="anchorItems"
          target="#gallery-anchor-content"
          :offset-top="8"
          @change="activeAnchor = $event"
        />
        <div
          id="gallery-anchor-content"
          class="h-56 overflow-y-auto rounded-lg border border-default"
        >
          <section id="gallery-anchor-overview" class="h-40 border-b border-muted p-4 text-sm">
            概述区块
          </section>
          <section id="gallery-anchor-source" class="h-40 border-b border-muted p-4 text-sm">
            数据来源区块
          </section>
          <section id="gallery-anchor-permission" class="h-40 p-4 text-sm">权限设置区块</section>
        </div>
      </div>
      <p class="mt-2 text-xs text-muted">当前锚点：{{ activeAnchor || "（未定位）" }}</p>
    </GallerySection>

    <GallerySection
      title="Affix 固钉"
      description="滚动到阈值后固定在容器顶部，可用于批量操作栏；抛出 change 反映吸顶状态。"
    >
      <div id="gallery-affix-scroll" class="h-48 overflow-y-auto rounded-lg border border-default">
        <div class="p-4 text-sm text-muted">向下滚动查看吸顶效果</div>
        <Affix target="#gallery-affix-scroll" @change="affixed = $event">
          <div
            class="flex items-center justify-between gap-4 border-y border-default bg-default px-4 py-2 text-sm shadow-sm"
          >
            <span>批量操作栏 · 已选 3 项</span>
            <UButton size="xs" label="执行操作" />
          </div>
        </Affix>
        <div class="h-72 p-4 text-sm text-muted">
          内容区。继续向下滚动，操作栏会吸附在容器顶部；回到顶部后恢复跟随。
        </div>
      </div>
      <p class="mt-2 text-xs text-muted">吸顶状态：{{ affixed ? "已吸顶" : "跟随滚动" }}</p>
    </GallerySection>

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
          id="gallery-backtop-target"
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
          target="#gallery-backtop-target"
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
      <div class="space-y-4">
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
        <SplitPane
          direction="vertical"
          :default-size="80"
          :min="48"
          :min-second="48"
          class="h-48 rounded-lg border border-default"
        >
          <div class="h-full p-4 text-sm text-muted">上栏（direction=&quot;vertical&quot;）</div>
          <template #second>
            <div class="h-full p-4 text-sm text-muted">下栏（#second 插槽）</div>
          </template>
        </SplitPane>
      </div>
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
      description="登录、注册、忘记密码、验证码四态共用同一实例，通过表单内入口点击联动切换；窄容器自动收敛为单列。"
    >
      <div class="h-[40rem] overflow-hidden rounded-xl border border-default">
        <AuthLayout mode="split" v-bind="authBrand" class="min-h-0! h-full">
          <div class="mb-7 space-y-2">
            <h3 class="text-2xl font-bold tracking-tight text-highlighted">
              {{ authView.title }}
            </h3>
            <p class="text-sm text-muted">{{ authView.description }}</p>
          </div>

          <div v-if="authMode === 'login'" class="space-y-3">
            <UInput placeholder="邮箱" icon="i-lucide-mail" class="w-full" />
            <UInput placeholder="密码" type="password" icon="i-lucide-lock" class="w-full" />
            <div class="flex items-center justify-between">
              <UCheckbox label="记住我" />
              <UButton variant="link" size="sm" label="忘记密码？" @click="authMode = 'forgot'" />
            </div>
            <UButton label="登录" block />
            <p class="flex items-center justify-center gap-1 pt-1 text-xs text-muted">
              还没有账号？
              <UButton variant="link" size="xs" label="立即注册" @click="authMode = 'register'" />
            </p>
          </div>

          <div v-else-if="authMode === 'register'" class="space-y-3">
            <UInput placeholder="姓名" icon="i-lucide-user" class="w-full" />
            <UInput placeholder="邮箱" icon="i-lucide-mail" class="w-full" />
            <UInput placeholder="设置密码" type="password" icon="i-lucide-lock" class="w-full" />
            <UCheckbox label="我已阅读并同意服务条款与隐私政策" />
            <UButton label="注册并验证邮箱" block @click="authMode = 'otp'" />
            <p class="flex items-center justify-center gap-1 pt-1 text-xs text-muted">
              已有账号？
              <UButton variant="link" size="xs" label="立即登录" @click="authMode = 'login'" />
            </p>
          </div>

          <div v-else-if="authMode === 'forgot'" class="space-y-3">
            <UInput placeholder="邮箱" icon="i-lucide-mail" class="w-full" />
            <UButton label="发送重置链接" block @click="authMode = 'otp'" />
            <UButton
              variant="link"
              size="sm"
              icon="i-lucide-arrow-left"
              label="返回登录"
              class="w-full justify-center"
              @click="authMode = 'login'"
            />
          </div>

          <div v-else class="space-y-3">
            <UInput
              placeholder="6 位验证码"
              maxlength="6"
              inputmode="numeric"
              autocomplete="one-time-code"
              icon="i-lucide-shield-check"
              class="w-full [&_input]:text-center [&_input]:text-base [&_input]:tracking-[0.4em]"
            />
            <div class="flex items-center justify-between text-xs text-muted">
              <span>未收到验证码？</span>
              <UButton variant="link" size="xs" label="重新发送 (60s)" />
            </div>
            <UButton label="验证并继续" block @click="authMode = 'login'" />
            <UButton
              variant="link"
              size="sm"
              icon="i-lucide-arrow-left"
              label="返回登录"
              class="w-full justify-center"
              @click="authMode = 'login'"
            />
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
