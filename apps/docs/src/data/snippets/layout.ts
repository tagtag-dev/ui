import { vueSfc } from "@/lib/snippet";

export const stackCode = vueSfc(
  `<Stack direction="horizontal" :gap="3" align="center" wrap>
  <UBadge v-for="n in 4" :key="n" :label="\`标签 \${n}\`" color="neutral" variant="soft" />
  <UButton label="主操作" size="sm" />
</Stack>`,
  `import { Stack } from "@tagjs/ui";`,
);

export const gridCode = vueSfc(
  `<Grid :columns="1" :sm="2" :md="3" :gap="3">
  <div v-for="n in 6" :key="n" class="rounded-lg border border-default bg-elevated p-4">
    单元格 {{ n }}
  </div>
</Grid>`,
  `import { Grid } from "@tagjs/ui";`,
);

export const centerCode = vueSfc(
  `<Center min-height="10rem" class="rounded-lg border border-default">
  <UButton label="居中内容" />
</Center>

<Center axis="horizontal" as="section">
  <UBadge label="仅水平居中" color="neutral" variant="soft" />
</Center>`,
  `import { Center } from "@tagjs/ui";`,
);

export const aspectRatioCode = vueSfc(
  `<AspectRatio :ratio="16 / 9" class="rounded-lg border border-default">
  <div class="size-full bg-elevated p-4">16 : 9 内容区</div>
</AspectRatio>

<AspectRatio :ratio="1" class="w-32 rounded-full overflow-hidden">
  <div class="size-full bg-primary/10" />
</AspectRatio>`,
  `import { AspectRatio } from "@tagjs/ui";`,
);

export const scrollCode = vueSfc(
  `<ScrollArea max-height="10rem" class="rounded-lg border border-default">
  <div v-for="n in 20" :key="n" class="border-b border-muted px-3 py-2">
    列表项 {{ n }}
  </div>
</ScrollArea>`,
  `import { ScrollArea } from "@tagjs/ui";`,
);

export const splitCode = vueSfc(
  `<SplitPane :default-size="180" :min="120" :min-second="120" class="h-56">
  <div>第一栏（默认插槽）</div>
  <template #second>
    <div>第二栏（#second 插槽）</div>
  </template>
</SplitPane>`,
  `import { SplitPane } from "@tagjs/ui";`,
);

export const anchorCode = vueSfc(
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

export const breadcrumbCode = vueSfc(
  `<Breadcrumb :items="crumbs" home />`,
  `import { Breadcrumb, type BreadcrumbItem } from "@tagjs/ui";

const crumbs: BreadcrumbItem[] = [
  { label: "文档", to: "/docs" },
  { label: "组件", to: "/docs/components" },
  { label: "布局与导航" },
];`,
);

export const navHorizontalCode = vueSfc(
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

export const navVerticalCode = vueSfc(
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

export const navCollapsedCode = vueSfc(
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

export const backTopCode = vueSfc(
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

export const affixCode = vueSfc(
  `<Affix :offset-top="64" :z-index="10" @change="onAffix">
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

export const watermarkCode = vueSfc(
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

export const authSplitCode = vueSfc(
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

export const authCenteredCode = vueSfc(
  `<AuthLayout mode="centered" title="欢迎回来" description="登录以继续使用管理后台">
  <div class="space-y-3">
    <UInput placeholder="邮箱" class="w-full" />
    <UInput placeholder="密码" type="password" class="w-full" />
    <UButton label="登录" block />
  </div>
</AuthLayout>`,
  `import { AuthLayout } from "@tagjs/ui";`,
);
