<script setup lang="ts">
import { computed, ref } from "vue";
import {
  Affix,
  Anchor,
  AuthLayout,
  BackTop,
  Breadcrumb,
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
import ApiTable from "@/components/ApiTable.vue";
import DemoCard from "@/components/DemoCard.vue";
import DocsCallout from "@/components/DocsCallout.vue";
import DocsSection from "@/components/DocsSection.vue";
import PageTitle from "@/components/PageTitle.vue";
import { vueSfc } from "@/lib/snippet";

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
  { label: "文档", to: "/docs" },
  { label: "组件", to: "/docs/components" },
  { label: "布局与导航" },
];

const stackCode = vueSfc(
  `<Stack direction="horizontal" :gap="3" align="center" wrap>
  <UBadge v-for="n in 4" :key="n" :label="\`标签 \${n}\`" color="neutral" variant="soft" />
  <UButton label="主操作" size="sm" />
</Stack>`,
  `import { Stack } from "@tagjs/ui";`,
);

const gridCode = vueSfc(
  `<Grid :columns="1" :sm="2" :md="3" :gap="3">
  <div v-for="n in 6" :key="n" class="rounded-lg border border-default bg-elevated p-4">
    单元格 {{ n }}
  </div>
</Grid>`,
  `import { Grid } from "@tagjs/ui";`,
);

const scrollCode = vueSfc(
  `<ScrollArea max-height="10rem" class="rounded-lg border border-default">
  <div v-for="n in 20" :key="n" class="border-b border-muted px-3 py-2">
    列表项 {{ n }}
  </div>
</ScrollArea>`,
  `import { ScrollArea } from "@tagjs/ui";`,
);

const splitCode = vueSfc(
  `<SplitPane :default-size="180" :min="120" :min-second="120" class="h-56">
  <div>第一栏（默认插槽）</div>
  <template #second>
    <div>第二栏（#second 插槽）</div>
  </template>
</SplitPane>`,
  `import { SplitPane } from "@tagjs/ui";`,
);

const anchorItems: AnchorItem[] = [
  { title: "概述", href: "#anchor-overview" },
  { title: "数据来源", href: "#anchor-source" },
  { title: "权限设置", href: "#anchor-permission" },
  { title: "高级选项", href: "#anchor-advanced" },
  { title: "已归档", href: "#anchor-archived", disabled: true },
];

const anchorCode = vueSfc(
  `<Anchor :items="items" target="#content" :offset-top="16" @change="onChange" />

<div id="content" class="h-64 overflow-y-auto">
  <section id="overview">概述</section>
  <section id="source">数据来源</section>
  <section id="permission">权限设置</section>
</div>`,
  `import { Anchor, type AnchorItem } from "@tagjs/ui";

const items: AnchorItem[] = [
  { title: "概述", href: "#overview" },
  { title: "数据来源", href: "#source" },
  { title: "权限设置", href: "#permission" },
];`,
);

const breadcrumbCode = vueSfc(
  `<Breadcrumb :items="crumbs" home />`,
  `import { Breadcrumb, type BreadcrumbItem } from "@tagjs/ui";

const crumbs: BreadcrumbItem[] = [
  { label: "文档", to: "/docs" },
  { label: "组件", to: "/docs/components" },
  { label: "布局与导航" },
];`,
);

const navHorizontalCode = vueSfc(
  `<div class="flex flex-wrap items-center gap-2">
  <div class="flex items-center gap-2 rounded-lg bg-default px-3 py-1.5 text-sm font-semibold">
    <UIcon name="i-lucide-box" class="size-4 text-primary" />
    TAGTAG
  </div>
  <NavMenu
    v-model="value"
    :items="items"
    orientation="horizontal"
    size="sm"
    type="single"
    aria-label="工作台导航"
    class="min-w-0 flex-1"
  />
  <UButton size="sm" icon="i-lucide-plus" label="新建" />
</div>`,
  `import { ref } from "vue";
import { NavMenu, type NavMenuItem } from "@tagjs/ui";

const value = ref<unknown>("home");
const items: NavMenuItem[] = [
  { label: "首页", icon: "i-lucide-house", value: "home" },
  { label: "成员", icon: "i-lucide-users", value: "members" },
  { label: "报表", icon: "i-lucide-chart-column", value: "reports" },
  {
    label: "设置",
    icon: "i-lucide-settings-2",
    value: "settings",
    children: [
      { label: "基础设置", description: "工作区名称、语言与时区", value: "settings-basic" },
      { label: "安全策略", description: "登录方式与访问限制", value: "settings-security" },
    ],
  },
];`,
);

const navVerticalCode = vueSfc(
  `<div class="grid gap-4 sm:grid-cols-[13rem_1fr]">
  <NavMenu
    v-model="value"
    :items="items"
    orientation="vertical"
    type="single"
    aria-label="侧栏导航"
  />
  <div class="flex items-center justify-center rounded-xl border border-dashed p-4 text-sm">
    当前选中：{{ value }}
  </div>
</div>`,
  `import { ref } from "vue";
import { NavMenu, type NavMenuItem } from "@tagjs/ui";

const value = ref<unknown>("overview");
const items: NavMenuItem[] = [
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
];`,
);

const navCollapsedCode = vueSfc(
  `<NavMenu
  v-model="value"
  :items="items"
  orientation="vertical"
  type="single"
  collapsed
  aria-label="折叠导航"
/>`,
  `import { ref } from "vue";
import { NavMenu, type NavMenuItem } from "@tagjs/ui";

const value = ref<unknown>("home");
const items: NavMenuItem[] = [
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
];`,
);

const backTopCode = vueSfc(
  `<div class="relative">
  <ScrollArea id="demo-scroll" max-height="10rem" class="rounded-lg border border-default">
    <div v-for="n in 20" :key="n" class="border-b border-muted px-3 py-2">
      向下滚动后右下角出现按钮 · 第 {{ n }} 行
    </div>
  </ScrollArea>
  <BackTop target="#demo-scroll" position="absolute" :threshold="80" right="1rem" bottom="1rem" />
</div>`,
  `import { BackTop, ScrollArea } from "@tagjs/ui";`,
);

const affixDemo = ref(false);
const affixStatus = ref(false);

const affixCode = vueSfc(
  `<Affix :offset-top="12" @change="onAffix">
  <div class="flex items-center justify-between gap-4 rounded-lg border border-default bg-default px-4 py-2 shadow-sm">
    <span>批量操作栏 · 已选 {{ selected }} 项</span>
    <UButton size="xs" label="执行操作" />
  </div>
</Affix>`,
  `import { ref } from "vue";
import { Affix } from "@tagjs/ui";

const selected = ref(3);
const onAffix = (affixed: boolean) => console.log("affixed", affixed);`,
);

const watermarkCode = vueSfc(
  `<div class="relative h-40 overflow-hidden rounded-lg border border-default bg-elevated">
  <Watermark text="TAGTAG 内部资料" :opacity="0.12" :gap-x="200" :gap-y="120" />
  <div class="relative z-10 p-4">内容层保持可读、可点击。</div>
</div>`,
  `import { Watermark } from "@tagjs/ui";`,
);

const authBrandAttrs = `mode="split"
  brand="TAGTAG"
  tagline="Enterprise workspace"
  brand-eyebrow="Unified identity"
  brand-headline="一个入口，连接你的全部业务。"
  brand-description="统一登录、注册与账号找回体验，让每一次访问都清晰、从容、值得信赖。"
  :features="features"`;

const authFeaturesSnippet = `const features = [
  { icon: "i-lucide-shield-check", title: "安全可信", description: "细粒度权限与审计留痕，守护每一次访问" },
  { icon: "i-lucide-sparkles", title: "体验一致", description: "登录、注册与找回密码共用一套视觉语言" },
  { icon: "i-lucide-zap", title: "开箱即用", description: "语义令牌与响应式版式，适配任意品牌与终端" },
  { icon: "i-lucide-blocks", title: "灵活扩展", description: "插槽与配置自由组合，轻松融入现有系统" },
];`;

const authSplitCode = vueSfc(
  `<AuthLayout
  ${authBrandAttrs}
>
  <div class="mb-7 space-y-2">
    <h3 class="text-2xl font-bold tracking-tight text-highlighted">{{ view.title }}</h3>
    <p class="text-sm text-muted">{{ view.description }}</p>
  </div>

  <div v-if="mode === 'login'" class="space-y-3">
    <UInput placeholder="邮箱" icon="i-lucide-mail" class="w-full" />
    <UInput placeholder="密码" type="password" icon="i-lucide-lock" class="w-full" />
    <div class="flex items-center justify-between">
      <UCheckbox label="记住我" />
      <UButton variant="link" size="sm" label="忘记密码？" @click="mode = 'forgot'" />
    </div>
    <UButton label="登录" block />
    <p class="flex items-center justify-center gap-1 text-xs text-muted">
      还没有账号？
      <UButton variant="link" size="xs" label="立即注册" @click="mode = 'register'" />
    </p>
  </div>

  <div v-else-if="mode === 'register'" class="space-y-3">
    <UInput placeholder="姓名" icon="i-lucide-user" class="w-full" />
    <UInput placeholder="邮箱" icon="i-lucide-mail" class="w-full" />
    <UInput placeholder="设置密码" type="password" icon="i-lucide-lock" class="w-full" />
    <UCheckbox label="我已阅读并同意服务条款与隐私政策" />
    <UButton label="注册并验证邮箱" block @click="mode = 'otp'" />
    <p class="flex items-center justify-center gap-1 text-xs text-muted">
      已有账号？
      <UButton variant="link" size="xs" label="立即登录" @click="mode = 'login'" />
    </p>
  </div>

  <div v-else-if="mode === 'forgot'" class="space-y-3">
    <UInput placeholder="邮箱" icon="i-lucide-mail" class="w-full" />
    <UButton label="发送重置链接" block @click="mode = 'otp'" />
    <UButton
      variant="link"
      size="sm"
      icon="i-lucide-arrow-left"
      label="返回登录"
      class="w-full justify-center"
      @click="mode = 'login'"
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
    <UButton label="验证并继续" block @click="mode = 'login'" />
    <UButton
      variant="link"
      size="sm"
      icon="i-lucide-arrow-left"
      label="返回登录"
      class="w-full justify-center"
      @click="mode = 'login'"
    />
  </div>
</AuthLayout>`,
  `import { computed, ref } from "vue";
import { AuthLayout } from "@tagjs/ui";

${authFeaturesSnippet}

const mode = ref<"login" | "register" | "forgot" | "otp">("login");
const view = computed(
  () =>
    ({
      login: { title: "欢迎回来", description: "登录以继续使用管理后台" },
      register: { title: "创建账号", description: "填写基本信息，开始使用工作台" },
      forgot: { title: "找回密码", description: "输入注册邮箱，我们将发送重置密码链接" },
      otp: { title: "输入验证码", description: "验证码已发送至 admin@example.com" },
    })[mode.value],
);`,
);

const authCenteredCode = vueSfc(
  `<AuthLayout mode="centered" title="欢迎回来" description="登录以继续使用管理后台">
  <div class="space-y-3">
    <UInput placeholder="邮箱" class="w-full" />
    <UInput placeholder="密码" type="password" class="w-full" />
    <UButton label="登录" block />
  </div>
</AuthLayout>`,
  `import { AuthLayout } from "@tagjs/ui";`,
);

const layoutRows = [
  {
    prop: "direction",
    type: "'vertical' | 'horizontal'",
    default: "'vertical'",
    description: "Stack 的主轴方向。",
  },
  {
    prop: "gap",
    type: "0 | 1 | 2 | 3 | 4 | 5 | 6 | 8 | 10",
    default: "4",
    description: "统一间距，映射到 Tailwind gap。",
  },
  {
    prop: "align",
    type: "'start' | 'center' | 'end' | 'stretch' | 'baseline'",
    default: "'stretch'",
    description: "交叉轴对齐。",
  },
  {
    prop: "columns",
    type: "number",
    default: "1",
    description: "Grid 的基础列数，配合 sm / md / lg 断点。",
  },
  { prop: "max-height", type: "string", description: "ScrollArea 的最大高度，如 10rem。" },
  {
    prop: "target",
    type: "string",
    description: "BackTop / Affix 监听的滚动容器选择器；缺省为窗口。",
  },
  {
    prop: "offset-top",
    type: "number",
    default: "0",
    description: "Affix 距视口顶部吸附的偏移（像素）；未设置 offset-bottom 时生效。",
  },
  {
    prop: "offset-bottom",
    type: "number",
    description: "Affix 距视口底部吸附的偏移（像素）；单独设置时优先于 offset-top。",
  },
  { prop: "z-index", type: "number", default: "20", description: "Affix 固定层的层叠顺序。" },
  { prop: "text", type: "string", description: "Watermark 的平铺文案。" },
  { prop: "default-size", type: "number", description: "SplitPane 首栏的初始像素宽度。" },
];

const navRows = [
  {
    prop: "items",
    type: "NavMenuItem[]",
    description: '导航项；支持 children 多级子项、type="label" 分组标题与 description 副标题。',
  },
  {
    prop: "orientation",
    type: "'horizontal' | 'vertical'",
    default: "'horizontal'",
    description: "横向顶栏 / 纵向侧栏。",
  },
  {
    prop: "size",
    type: "'sm' | 'md' | 'lg'",
    default: "'md'",
    description: "字号与内边距档位。",
  },
  {
    prop: "align",
    type: "'start' | 'center' | 'end' | 'between'",
    default: "'start'",
    description: "横向导航的整体对齐方式。",
  },
  {
    prop: "block",
    type: "boolean",
    default: "false",
    description: "横向时让每一项等分宽度，适合页签式导航。",
  },
  {
    prop: "surface",
    type: "boolean",
    default: "false",
    description: "给导航加一层描边外壳。",
  },
  {
    prop: "collapsed",
    type: "boolean",
    default: "false",
    description: "纵向折叠为图标栏；默认自动开启 tooltip 与子菜单浮层。",
  },
  {
    prop: "aria-label",
    type: "string",
    default: "'导航'",
    description: "根节点 nav 的读屏名称。",
  },
  {
    prop: "mode",
    type: "'split' | 'centered'",
    default: "'split'",
    description: "AuthLayout 品牌面 + 表单面，或单卡居中。",
  },
  {
    prop: "brand / tagline",
    type: "string",
    description: "默认品牌面板的名称与小字。",
  },
  {
    prop: "brand-eyebrow / brand-headline / brand-description",
    type: "string",
    description: "品牌面的眉题、主标题与说明。",
  },
  {
    prop: "features",
    type: "AuthFeature[]",
    description: "品牌面的能力列表，含 icon / title / description。",
  },
  {
    prop: "split-at",
    type: "'md' | 'lg' | 'xl'",
    default: "'md'",
    description: "品牌面出现的容器宽度阈值，默认 42rem，可放宽到 56 / 64rem。",
  },
  {
    prop: "card",
    type: "boolean",
    default: "true",
    description: "居中模式下是否渲染卡片外壳。",
  },
  {
    prop: "max-width",
    type: "'sm' | 'md' | 'lg' | 'xl'",
    default: "'sm'",
    description: "表单区最大宽度。",
  },
];

const related = [
  { label: "外壳与权限：侧栏导航", to: "/docs/components/shell", icon: "i-lucide-layout-template" },
  {
    label: "设计系统：页面骨架",
    to: "/docs/components/design-system",
    icon: "i-lucide-panels-top-left",
  },
  { label: "主题与令牌：间距与密度", to: "/docs/theming", icon: "i-lucide-palette" },
];
</script>

<template>
  <PageTitle
    title="布局与导航"
    description="堆叠、栅格、分栏、滚动区域、水印、回到顶部、认证版式、面包屑与导航菜单，覆盖页面骨架的常用结构。"
    action-to="/docs/components/shell"
    action-label="下一组：外壳与权限"
  />

  <div class="mt-8 space-y-12">
    <DocsSection
      title="概述"
      description="布局组件只解决结构，不引入新的设计语言：间距、圆角与边框仍然来自 Nuxt UI 语义令牌。页面应先搭骨架，再放业务内容，避免每个页面各写一套 flex / grid。"
    >
      <div class="grid gap-4 lg:grid-cols-2">
        <DocsCallout title="适用场景" tone="success">
          <ul class="list-disc space-y-1 pl-4">
            <li>需要统一间距、方向与对齐的一维排布，用 Stack。</li>
            <li>卡片列表与看板分栏，用 Grid 或 SplitPane。</li>
            <li>页面内固定高度列表，用 ScrollArea 收敛滚动行为。</li>
          </ul>
        </DocsCallout>
        <DocsCallout title="避免的用法" tone="warning">
          <ul class="list-disc space-y-1 pl-4">
            <li>用 SplitPane 实现固定侧栏，固定结构应由 CSS Grid 直接完成。</li>
            <li>把 Watermark 当作安全措施，它只做视觉提示。</li>
            <li>在导航菜单里承载业务表单，菜单只负责跳转与分组。</li>
          </ul>
        </DocsCallout>
      </div>
      <DocsCallout title="结构约定" tone="neutral">
        任何页面只保留一层 <code>PageShell</code> 作为标题与内容骨架；布局组件负责其内部排列，
        不重复渲染页面标题。
      </DocsCallout>
    </DocsSection>

    <DocsSection
      title="容器与栅格"
      description="Stack 处理一维排布，Grid 处理响应式列数，ScrollArea 处理局部滚动，SplitPane 处理可拖拽的两栏。四者可以嵌套，但不要互相替代。"
    >
      <DemoCard
        title="Stack 堆叠容器"
        description="一维 flex 排布，统一方向、间距与对齐；业务里优先用它替代零散的 flex 类。"
        :code="stackCode"
        lang="vue"
        filename="StackDemo.vue"
      >
        <Stack direction="horizontal" :gap="3" align="center" wrap>
          <UBadge v-for="n in 4" :key="n" :label="`标签 ${n}`" color="neutral" variant="soft" />
          <UButton label="主操作" size="sm" />
        </Stack>
      </DemoCard>

      <DemoCard
        title="Grid 栅格容器"
        description="CSS Grid 的响应式列数 + 间距 + 对齐，用一套 props 表达断点。"
        :code="gridCode"
        lang="vue"
        filename="GridDemo.vue"
      >
        <Grid :columns="1" :sm="2" :md="3" :gap="3">
          <div
            v-for="n in 6"
            :key="n"
            class="rounded-lg border border-default bg-elevated p-4 text-center text-sm text-muted"
          >
            单元格 {{ n }}
          </div>
        </Grid>
      </DemoCard>

      <DemoCard
        title="ScrollArea 滚动区域"
        description="限制最大高度，统一溢出方向与滚动条外观，避免每个页面各写一套 overflow。"
        :code="scrollCode"
        lang="vue"
        filename="ScrollAreaDemo.vue"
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
      </DemoCard>

      <DemoCard
        title="SplitPane 分栏容器"
        description="左右 / 上下两栏，中间分隔条可拖拽，适合列表与详情并排的页面。"
        :code="splitCode"
        lang="vue"
        filename="SplitPaneDemo.vue"
      >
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
      </DemoCard>
    </DocsSection>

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

    <DocsSection
      title="辅助元素"
      description="Affix 把操作栏或表头固定在视口边缘，BackTop 让长列表具备返回入口，Watermark 给敏感内容加上可追溯的视觉标记。三者都不参与主要布局。"
    >
      <DemoCard
        title="Affix 固钉"
        description="滚动越过偏移后固定在顶部或底部，并用占位保持原文档流高度；支持窗口与局部滚动容器。"
        :code="affixCode"
        lang="vue"
        filename="AffixDemo.vue"
      >
        <div class="space-y-4">
          <div class="flex flex-wrap items-center gap-3">
            <UButton
              v-if="!affixDemo"
              size="sm"
              icon="i-lucide-pin"
              label="开启固钉演示"
              @click="affixDemo = true"
            />
            <template v-else>
              <span class="text-sm text-muted">
                向下滚动页面查看吸附效果（当前：{{ affixStatus ? "已固定" : "未固定" }}）。
              </span>
              <UButton
                size="sm"
                color="neutral"
                variant="soft"
                label="结束演示"
                @click="affixDemo = false"
              />
            </template>
          </div>
          <template v-if="affixDemo">
            <div
              class="h-40 rounded-lg border border-dashed border-default bg-elevated/30 p-4 text-sm text-muted"
            >
              继续向下滚动，操作栏会固定在视口顶部 12px 处。
            </div>
            <Affix :offset-top="12" @change="affixStatus = $event">
              <div
                class="flex items-center justify-between gap-4 rounded-lg border border-default bg-default px-4 py-2 shadow-sm"
              >
                <span class="text-sm font-medium text-highlighted">批量操作栏 · 已选 3 项</span>
                <UButton
                  size="xs"
                  color="neutral"
                  variant="soft"
                  label="结束演示"
                  @click="affixDemo = false"
                />
              </div>
            </Affix>
            <div
              class="h-40 rounded-lg border border-dashed border-default bg-elevated/30 p-4 text-sm text-muted"
            >
              操作栏回到原位后恢复文档流，占位高度自动清除。
            </div>
          </template>
        </div>
      </DemoCard>

      <DemoCard
        title="BackTop 回到顶部"
        description="滚动超过阈值后浮出，支持窗口或局部容器；文档站页脚也复用了它。"
        :code="backTopCode"
        lang="vue"
        filename="BackTopDemo.vue"
      >
        <div class="relative">
          <ScrollArea
            id="layout-backtop-demo"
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
            target="#layout-backtop-demo"
            position="absolute"
            :threshold="80"
            right="1rem"
            bottom="1rem"
          />
        </div>
      </DemoCard>

      <DemoCard
        title="Watermark 水印"
        description="内联 SVG 平铺，不拦截交互，可覆盖透明度与间距。"
        :code="watermarkCode"
        lang="vue"
        filename="WatermarkDemo.vue"
      >
        <div class="relative h-40 overflow-hidden rounded-lg border border-default bg-elevated">
          <Watermark text="TAGTAG 内部资料" :opacity="0.12" :gap-x="200" :gap-y="120" />
          <div class="relative z-10 p-4 text-sm text-muted">内容层保持可读、可点击。</div>
        </div>
      </DemoCard>
    </DocsSection>

    <DocsSection
      title="认证版式"
      description="AuthLayout 把品牌面与表单面拆成可组合的两栏，也支持居中单卡。默认品牌面自带渐变、网格与环形装饰，并基于容器宽度自适应；需要完全自定义时替换 #brand 插槽，外层仍会保留品牌面内边距。"
    >
      <DemoCard
        title="AuthLayout 品牌面 + 表单面"
        description="登录、注册、忘记密码、验证码四态共用同一实例，通过表单内入口点击联动切换；窄容器自动收敛为单列。"
        :code="authSplitCode"
        lang="vue"
        filename="AuthLayoutSplit.vue"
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
      </DemoCard>

      <DemoCard
        title="AuthLayout 居中单卡"
        description="没有品牌主张的轻量场景，用一张卡片承载标题与表单，背景保留轻微纹理与主色光晕。"
        :code="authCenteredCode"
        lang="vue"
        filename="AuthLayoutCentered.vue"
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
      </DemoCard>
    </DocsSection>

    <DocsSection
      title="API 参考"
      description="以下为布局、导航与认证组件的常用属性；间距与断点取值与 Tailwind 保持一致。"
    >
      <ApiTable title="布局容器" :rows="layoutRows" />
      <ApiTable title="导航与认证" :rows="navRows" />
    </DocsSection>

    <DocsSection title="无障碍与键盘">
      <div class="docs-prose space-y-3">
        <p>
          布局本身不产生额外语义，但导航必须可被键盘与读屏识别：NavMenu 默认渲染
          <code>nav</code> 根节点并可用 <code>aria-label</code> 命名；面包屑标注当前页，
          菜单项使用列表结构与 <code>aria-current</code> 标记选中项。
        </p>
        <ul class="list-disc space-y-1 pl-5">
          <li>NavMenu 支持方向键在菜单项之间移动，Enter / Space 激活；折叠态自动补 tooltip。</li>
          <li>分区标题用 <code>type="label"</code> 的导航项表达，读屏不会把它当成可跳转链接。</li>
          <li>SplitPane 分隔条可聚焦，方向键调整大小，并暴露可读的当前尺寸。</li>
          <li>ScrollArea 保留原生滚动能力，不劫持键盘滚动。</li>
          <li>装饰性水印与品牌面板光晕标记为 <code>aria-hidden</code>，不进入读屏顺序。</li>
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
