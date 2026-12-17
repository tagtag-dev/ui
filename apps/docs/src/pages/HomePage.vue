<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from "vue";
import { Grid } from "@tagjs/ui";
import type { StatItem } from "@tagjs/ui";
import { useThemeStore } from "@tagjs/core";
import AdminPreview from "@/components/AdminPreview.vue";
import CodeBlock from "@/components/CodeBlock.vue";
import Mascot from "@/components/Mascot.vue";
import SiteFooter from "@/components/SiteFooter.vue";
import SiteHeader from "@/components/SiteHeader.vue";
import { COMPONENT_CATEGORIES, EXAMPLE_SITES, SITE, TOTAL_COMPONENTS } from "@/config/site";
import { isNuxtMode } from "@/composables/useDocsMode";
import { copyText } from "@/lib/clipboard";

const installCommand = computed(() =>
  isNuxtMode.value
    ? "pnpm add @tagjs/ui @nuxt/ui @pinia/nuxt pinia tailwindcss ofetch @tagjs/core"
    : "pnpm add @tagjs/ui @nuxt/ui tailwindcss vue vue-router pinia ofetch @tagjs/core",
);
const installOptional = `# 可选：需要图表时再安装
pnpm add echarts

# 可选：离线图标包，避免运行时从 Iconify 拉取
pnpm add -D @iconify-json/lucide`;

const copyState = ref<"idle" | "copied" | "failed">("idle");

async function copyInstall(): Promise<void> {
  copyState.value = (await copyText(installCommand.value)) ? "copied" : "failed";
  if (copyState.value === "copied") {
    pokeMascot();
    window.setTimeout(() => {
      copyState.value = "idle";
    }, 1600);
  }
}

const copyIcon = computed(
  () =>
    ({ copied: "i-lucide-check", failed: "i-lucide-alert-circle", idle: "i-lucide-copy" })[
      copyState.value
    ],
);
const copyLabel = computed(
  () => ({ copied: "已复制", failed: "重试", idle: "复制" })[copyState.value],
);
const copyTone = computed(
  () => ({ copied: "text-success", failed: "text-error", idle: "text-dimmed" })[copyState.value],
);
const copyMessage = computed(
  () =>
    ({
      copied: "安装命令已复制到剪贴板",
      failed: "复制失败，请手动选择安装命令",
      idle: "",
    })[copyState.value],
);

const mascotCheering = ref(false);
const mascotPose = computed<"perch" | "cheer">(() => (mascotCheering.value ? "cheer" : "perch"));
const codeCopied = ref(false);
const skillsCopied = ref(false);
const theme = useThemeStore();
let cheerTimer: number | undefined;
let codeTimer: number | undefined;
let skillsTimer: number | undefined;

function pokeMascot(): void {
  window.clearTimeout(cheerTimer);
  mascotCheering.value = false;
  window.requestAnimationFrame(() => {
    mascotCheering.value = true;
    cheerTimer = window.setTimeout(() => {
      mascotCheering.value = false;
    }, 1500);
  });
}

function onCodeCopied(ok: boolean): void {
  if (!ok) return;
  window.clearTimeout(codeTimer);
  codeCopied.value = false;
  window.requestAnimationFrame(() => {
    window.clearTimeout(codeTimer);
    codeCopied.value = true;
    codeTimer = window.setTimeout(() => {
      codeCopied.value = false;
    }, 1800);
  });
}

async function copySkills(): Promise<void> {
  if (!(await copyText("npx skills add tagtag-dev/ui"))) return;
  window.clearTimeout(skillsTimer);
  skillsCopied.value = true;
  skillsTimer = window.setTimeout(() => {
    skillsCopied.value = false;
  }, 1600);
}

onBeforeUnmount(() => {
  window.clearTimeout(cheerTimer);
  window.clearTimeout(codeTimer);
  window.clearTimeout(skillsTimer);
});

const quickStartSteps = computed(() =>
  isNuxtMode.value
    ? [
        "安装 @tagjs/ui，同时保留 Nuxt 自带的 Vue 与 Pinia",
        "在 nuxt.config.ts 注册 @tagjs/ui/nuxt，它会安装 @nuxt/ui、关闭 color-mode 并自动导入 core 的 Store 与 composables",
        "tagtag 配置写入 appName、storagePrefix、配色、首屏脚本与 config 业务字段",
        "引入 @tagjs/ui/styles.css，页面里直接用 Tag*（模块已自动导入）",
      ]
    : [
        "安装 @tagjs/ui，同时保留你自己的 Vue、Router 与 Pinia",
        "在 Vite 配置中接入 ui() 插件，自动获得 Nuxt UI、Tag* 自动导入与首屏主题脚本",
        "用 createTagTagApp 一行完成配置、Pinia、主题、图标与路由装配",
        "引入 @tagjs/ui/styles.css，在业务页面直接使用组件",
      ],
);

const heroStats: StatItem[] = [
  { label: "组件", value: `${TOTAL_COMPONENTS}`, icon: "i-lucide-blocks", tone: "primary" },
  { label: "组件域", value: `${COMPONENT_CATEGORIES.length}`, icon: "i-lucide-layers" },
  { label: "单元测试", value: "700+", icon: "i-lucide-flask-conical", tone: "success" },
  { label: "许可", value: "MIT", icon: "i-lucide-scale" },
];

const stack = [
  { label: "Vite+", icon: "i-lucide-zap" },
  { label: "Vue 3", icon: "i-lucide-component" },
  { label: "Nuxt UI 4", icon: "i-lucide-swatch-book" },
  { label: "Tailwind CSS 4", icon: "i-lucide-wind" },
  { label: "TypeScript", icon: "i-lucide-braces" },
  { label: "Pinia", icon: "i-lucide-database" },
];

const features = [
  {
    icon: "i-lucide-layout-template",
    title: "企业级外壳",
    description:
      "AppShell 统一门户与后台：多级导航、页面标签、启动器、全局搜索、通知与主题设置开箱即用。",
    tags: ["AppShell", "TabsBar", "AppLauncher"],
    to: "/docs/components/shell",
  },
  {
    icon: "i-lucide-panels-top-left",
    title: "一致的设计系统",
    description:
      "页面骨架、面板、指标条、状态标记与数据表共享同一套间距、字阶与语义色，页面不再各写一套。",
    tags: ["PageShell", "DataPanel", "StatStrip"],
    to: "/docs/components/design-system",
  },
  {
    icon: "i-lucide-square-pen",
    title: "声明式表单",
    description:
      "SchemaForm 用一份 fields 配置生成表单，条件显隐、字段校验、远程选项与金额、手机号控件一应俱全。",
    tags: ["SchemaForm", "FormDialog", "RemoteSelect"],
    to: "/docs/components/form",
  },
  {
    icon: "i-lucide-table-2",
    title: "生产级数据表",
    description:
      "服务端分页、排序、列筛选、行选择、树表、内联编辑、虚拟滚动与 CSV 导出，全部由列配置驱动。",
    tags: ["DataTable", "useListPage", "useServerTable", "useSearchState"],
    to: "/docs/components/data",
  },
  {
    icon: "i-lucide-chart-column",
    title: "数据与图表",
    description:
      "ECharts 主题联动、树形选择、描述列表、时间线、步骤条、二维码与 JSON 查看，详情页无需再拼装。",
    tags: ["Chart", "Descriptions", "QrCode"],
    to: "/docs/components/data",
  },
  {
    icon: "i-lucide-languages",
    title: "文案与本地化",
    description:
      "内置 zh-CN / en-US 语言包，setUiLocale 一键切换，已挂载组件即时更新；也可按分区覆盖或传入自定义语言包。",
    tags: ["setUiLocale", "uiConfig", "UiLocale"],
    to: "/docs/i18n",
  },
  {
    icon: "i-lucide-palette",
    title: "主题即令牌",
    description:
      "主色、中性色、圆角、字号、侧栏背景与明暗模式全部落到 Nuxt UI 语义令牌，切换即时生效。",
    tags: ["ThemeSettingsButton", "useThemeStore", "uiConfig"],
    to: "/docs/theming",
  },
];

const featureCards = features.slice(0, -1);
const themeFeature = features[features.length - 1];

const principles = [
  {
    icon: "i-lucide-shield-check",
    title: "业务无关",
    description:
      "组件不 import store、API 或路由，数据 props 进、事件 out，可复制到任何 Vue 3 项目。",
  },
  {
    icon: "i-lucide-accessibility",
    title: "原语优先",
    description: "交互语义复用 ReKa UI 与 Nuxt UI，不手写 dialog / menu，键盘与 ARIA 由底层保证。",
  },
  {
    icon: "i-lucide-brush",
    title: "令牌化",
    description: "只使用 --ui-* 变量与语义类，暗色自动适配；宿主不改源码即可用 ui / class 覆盖。",
  },
];

const skills = [
  {
    name: "tagjs-integrate",
    icon: "i-lucide-plug",
    title: "接入",
    description: "安装依赖、注册插件或模块、引入样式，并排查 U* 未解析与深色闪白。",
  },
  {
    name: "tagjs-app-config",
    icon: "i-lucide-settings-2",
    title: "应用配置",
    description: "createTagTag 运行时、鉴权与菜单、主题预设与页签 Store。",
  },
  {
    name: "tagjs-ui-usage",
    icon: "i-lucide-blocks",
    title: "组件用法",
    description: "外壳、列表、表单、反馈与权限，按页面配方组合组件。",
  },
];

const quickCodeVue = `<script setup lang="ts">
import { DataTable, PageShell } from "@tagjs/ui";

const columns = [
  { key: "no", label: "订单号" },
  { key: "amount", label: "金额" },
];
const rows = [{ id: 1, no: "SO-2026-001", amount: "¥1,280" }];
</${"script"}>

<template>
  <PageShell title="订单列表" description="30 行完成一个业务页">
    <DataTable :columns="columns" :data="rows" paginate />
  </PageShell>
</template>`;

const quickCodeNuxt = `<script setup lang="ts">
// columns / rows 与 Vue 版一致；Tag* 由 @tagjs/ui/nuxt 自动注册，无需 import
const columns = [
  { key: "no", label: "订单号" },
  { key: "amount", label: "金额" },
];
const rows = [{ id: 1, no: "SO-2026-001", amount: "¥1,280" }];
</${"script"}>

<template>
  <TagPageShell title="订单列表" description="30 行完成一个业务页">
    <TagDataTable :columns="columns" :data="rows" paginate />
  </TagPageShell>
</template>`;
</script>

<template>
  <div class="min-h-screen bg-canvas">
    <a
      href="#main-content"
      class="sr-only rounded-lg bg-primary px-3 py-2 text-sm font-medium text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-4 focus:z-50"
    >
      跳到主要内容
    </a>

    <SiteHeader />

    <main id="main-content" tabindex="-1" class="focus:outline-none">
      <!-- Hero -->
      <section
        class="relative -mt-[4.75rem] overflow-hidden border-b border-default pt-[4.75rem]"
        aria-labelledby="hero-title"
      >
        <div class="pointer-events-none absolute inset-0 docs-glow" aria-hidden="true" />
        <div class="pointer-events-none absolute inset-0 docs-grid" aria-hidden="true" />
        <div
          class="relative mx-auto grid w-full max-w-[1500px] items-center gap-12 px-4 pt-12 pb-16 sm:gap-16 sm:px-6 sm:pt-16 sm:pb-20 lg:min-h-[calc(100vh-6rem)] lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:px-8 lg:pt-20 lg:pb-24"
        >
          <div class="min-w-0">
            <UBadge color="primary" variant="subtle" size="sm" class="rounded-full">
              <span
                aria-hidden="true"
                class="mr-1.5 inline-block size-1.5 rounded-full bg-primary"
              />
              {{ SITE.tagline }}
            </UBadge>

            <h1
              id="hero-title"
              class="mt-6 text-[2.5rem] leading-[1.08] font-semibold tracking-[-0.035em] text-balance text-highlighted sm:text-6xl lg:text-[3rem] xl:text-[3.75rem] 2xl:text-[4rem]"
            >
              <span class="lg:whitespace-nowrap">企业后台的每一块拼图</span><br />
              <span class="text-primary">都在 TAGTAG UI</span>
            </h1>

            <p class="mt-6 max-w-2xl text-base leading-[1.8] text-pretty text-muted sm:text-lg">
              从外壳、设计系统到表单、表格与主题令牌，一套建立在 Nuxt UI
              语义令牌之上、可以直接落地的 Vue 3 组件库。网站本身也完全由它构建。
            </p>

            <div class="mt-9 flex flex-wrap items-center gap-3">
              <UButton
                to="/docs/getting-started"
                size="lg"
                icon="i-lucide-rocket"
                label="开始使用"
                class="min-h-12 px-6"
              />
              <UButton
                to="/docs/components"
                size="lg"
                color="neutral"
                variant="soft"
                icon="i-lucide-layout-grid"
                label="浏览组件"
                class="min-h-12 px-6"
              />
              <UButton
                :to="SITE.repoUrl"
                target="_blank"
                rel="noopener noreferrer"
                size="lg"
                color="neutral"
                variant="ghost"
                icon="i-lucide-github"
                label="GitHub"
                aria-label="在 GitHub 上查看源码"
              />
            </div>

            <button
              type="button"
              :title="installCommand"
              :aria-label="copyState === 'copied' ? '安装命令已复制' : '复制安装命令'"
              class="mt-8 inline-flex max-w-full items-center gap-2.5 rounded-xl border border-default bg-default/80 py-2.5 ps-4 pe-2.5 font-mono text-[13px] text-muted backdrop-blur transition-[color,border-color,transform] hover:border-primary/40 hover:text-default focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:outline-none motion-safe:active:scale-[0.99]"
              @click="copyInstall"
            >
              <span class="text-dimmed">$</span>
              <span class="truncate">{{ installCommand }}</span>
              <span
                class="ms-1 inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-1 text-11"
                :class="copyTone"
              >
                <UIcon :name="copyIcon" class="size-3.5" />
                <span class="hidden sm:inline">{{ copyLabel }}</span>
              </span>
            </button>
            <span class="sr-only" aria-live="polite">{{ copyMessage }}</span>

            <RouterLink
              to="/docs/cli"
              class="mt-4 inline-flex max-w-full items-center gap-1.5 text-xs font-medium text-primary transition-colors hover:text-primary/80 focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:outline-none"
            >
              <UIcon name="i-lucide-terminal" class="size-3.5 shrink-0" />
              <span class="truncate">或 pnpm dlx @tagjs/cli init my-admin</span>
              <UIcon name="i-lucide-arrow-right" class="size-3.5 shrink-0" />
            </RouterLink>

            <details class="group mt-3 max-w-full">
              <summary
                class="inline-flex cursor-pointer list-none items-center gap-1 py-1 text-xs text-dimmed transition-colors hover:text-default focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:outline-none [&::-webkit-details-marker]:hidden"
              >
                <UIcon name="i-lucide-file-code-2" class="size-3.5 shrink-0" />
                查看完整安装命令
                <UIcon
                  name="i-lucide-chevron-down"
                  class="size-3.5 shrink-0 transition-transform group-open:rotate-180"
                />
              </summary>
              <pre
                class="mt-2 max-w-full overflow-x-auto rounded-lg border border-default bg-default/80 px-3 py-2 font-mono text-[11px] leading-5 break-words whitespace-pre-wrap text-muted"
                >{{ installCommand }}

{{ installOptional }}</pre>
            </details>

            <div class="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-dimmed">
              <span class="inline-flex items-center gap-1.5">
                <UIcon name="i-lucide-circle-check" class="size-3.5 text-success" />
                MIT 开源
              </span>
              <span class="inline-flex items-center gap-1.5">
                <UIcon name="i-lucide-circle-check" class="size-3.5 text-success" />
                100% 语义令牌
              </span>
              <span class="inline-flex items-center gap-1.5">
                <UIcon name="i-lucide-circle-check" class="size-3.5 text-success" />
                暗色模式开箱可用
              </span>
            </div>
          </div>

          <!-- Product preview -->
          <div class="relative min-w-0">
            <AdminPreview />
            <div
              class="pointer-events-none absolute bottom-full left-1/2 z-10 hidden translate-x-[-50%] translate-y-[28px] lg:block xl:translate-y-[32px]"
            >
              <button
                type="button"
                class="pointer-events-auto block cursor-pointer rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:outline-none"
                title="点我一下"
                aria-label="和 TAGTAG 吉祥物打个招呼"
                @click="pokeMascot"
              >
                <Mascot
                  :pose="mascotPose"
                  :look="'center'"
                  :shades="theme.isDark"
                  legs
                  class="w-[76px] transition-transform duration-200 motion-safe:hover:scale-[1.03] xl:w-[88px]"
                />
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- Stack -->
      <section class="border-b border-default bg-default/40" aria-label="技术栈">
        <div
          class="mx-auto flex w-full max-w-[1500px] flex-wrap items-center justify-center gap-x-10 gap-y-4 px-4 py-8 sm:px-6 lg:px-8"
        >
          <span class="text-10 font-semibold tracking-widest text-dimmed uppercase">Built on</span>
          <div
            v-for="item in stack"
            :key="item.label"
            class="flex items-center gap-1.5 text-sm text-muted"
          >
            <UIcon :name="item.icon" class="size-4 text-dimmed" />
            {{ item.label }}
          </div>
        </div>
      </section>

      <!-- Features -->
      <section
        class="mx-auto w-full max-w-[1500px] px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-28"
        aria-labelledby="features-title"
      >
        <div class="max-w-3xl">
          <p class="text-[13px] font-extrabold tracking-[0.14em] text-primary uppercase">
            Capabilities
          </p>
          <h2
            id="features-title"
            class="mt-3 text-3xl font-semibold tracking-[-0.03em] text-balance text-highlighted sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]"
          >
            业务页需要的，已经组合好了
          </h2>
          <p class="mt-4 text-base leading-[1.8] text-pretty text-muted sm:text-lg">
            TAGTAG UI 不做零散的原语堆叠，而是把企业后台高频出现的组合固化下来；
            底层仍是 Nuxt UI 与 ReKa UI，保留完整的可访问性与可覆盖性。
          </p>
        </div>

        <Grid :columns="1" :sm="2" :lg="3" :gap="5" class="mt-12">
          <component
            :is="feature.to ? 'RouterLink' : 'article'"
            v-for="feature in featureCards"
            :key="feature.title"
            v-bind="feature.to ? { to: feature.to } : {}"
            class="group flex flex-col rounded-2xl border border-default bg-default p-6 transition-[transform,box-shadow,border-color] hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5 focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-default focus-visible:outline-none motion-safe:hover:-translate-y-0.5 sm:p-7"
          >
            <span
              class="grid size-11 place-items-center rounded-xl bg-primary/10 text-primary ring-1 ring-inset ring-transparent transition-colors group-hover:bg-primary/20 group-hover:ring-primary/25"
            >
              <UIcon :name="feature.icon" class="size-5" />
            </span>
            <h3 class="mt-5 flex items-center gap-1 text-base font-semibold text-highlighted">
              {{ feature.title }}
              <UIcon
                v-if="feature.to"
                name="i-lucide-arrow-right"
                class="size-3.5 text-primary transition-all sm:opacity-0 sm:group-hover:translate-x-0.5 sm:group-hover:opacity-100"
              />
            </h3>
            <p class="mt-2 flex-1 text-[15px] leading-7 text-pretty text-muted">
              {{ feature.description }}
            </p>
            <div class="mt-5 flex flex-wrap gap-1.5">
              <UBadge
                v-for="tag in feature.tags"
                :key="tag"
                color="neutral"
                variant="subtle"
                size="xs"
                class="font-mono"
              >
                {{ tag }}
              </UBadge>
            </div>
          </component>
        </Grid>

        <RouterLink
          :to="themeFeature.to"
          class="group relative mt-5 flex flex-col gap-5 overflow-hidden rounded-[1.5rem] border border-primary/15 bg-gradient-to-br from-primary/[0.07] via-default to-default p-6 transition-[transform,box-shadow,border-color] hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5 focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-default focus-visible:outline-none motion-safe:hover:-translate-y-0.5 sm:flex-row sm:items-center sm:gap-6 sm:p-8"
        >
          <div
            class="pointer-events-none absolute -top-16 -right-12 size-48 rounded-full bg-primary/10 blur-2xl"
            aria-hidden="true"
          />
          <span
            class="relative grid size-12 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary ring-1 ring-inset ring-primary/15 transition-colors group-hover:bg-primary/15"
          >
            <UIcon :name="themeFeature.icon" class="size-6" />
          </span>
          <div class="relative min-w-0 flex-1">
            <h3 class="text-base font-semibold text-highlighted">{{ themeFeature.title }}</h3>
            <p class="mt-2 max-w-2xl text-[15px] leading-7 text-pretty text-muted">
              {{ themeFeature.description }}
            </p>
            <div class="mt-3 flex flex-wrap gap-1.5">
              <UBadge
                v-for="tag in themeFeature.tags"
                :key="tag"
                color="neutral"
                variant="subtle"
                size="xs"
                class="font-mono"
              >
                {{ tag }}
              </UBadge>
            </div>
          </div>
          <span
            class="relative inline-flex shrink-0 items-center gap-1 text-sm font-medium text-primary"
          >
            阅读主题文档
            <UIcon
              name="i-lucide-arrow-right"
              class="size-3.5 transition-transform group-hover:translate-x-0.5"
            />
          </span>
        </RouterLink>
      </section>

      <!-- Catalog -->
      <section
        id="catalog"
        class="border-y border-default bg-elevated/20"
        aria-labelledby="catalog-title"
      >
        <div class="mx-auto w-full max-w-[1500px] px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-28">
          <div class="flex flex-wrap items-end justify-between gap-4">
            <div class="max-w-3xl">
              <p class="text-[13px] font-extrabold tracking-[0.14em] text-primary uppercase">
                Catalog
              </p>
              <h2
                id="catalog-title"
                class="mt-3 text-3xl font-semibold tracking-[-0.03em] text-balance text-highlighted sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]"
              >
                {{ TOTAL_COMPONENTS }} 个组件，{{ COMPONENT_CATEGORIES.length }} 个清晰的组件域
              </h2>
              <p class="mt-4 text-base leading-[1.8] text-pretty text-muted sm:text-lg">
                每个组件都能脱离 admin 应用工作：数据 props 进、事件 out，样式只依赖语义令牌。
              </p>
            </div>
            <UButton
              to="/docs/components"
              color="neutral"
              variant="soft"
              trailing-icon="i-lucide-arrow-right"
              label="查看全部组件"
              class="w-full justify-center sm:w-auto"
            />
          </div>

          <Grid :columns="1" :sm="2" :lg="3" :gap="5" class="mt-12">
            <RouterLink
              v-for="category in COMPONENT_CATEGORIES"
              :key="category.key"
              :to="`/docs/components/${category.key}`"
              class="group flex flex-col rounded-2xl border border-default bg-default p-6 transition-[transform,box-shadow,border-color] hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5 focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-default focus-visible:outline-none motion-safe:hover:-translate-y-0.5 sm:p-7"
            >
              <div class="flex items-start justify-between gap-3">
                <span
                  class="grid size-11 place-items-center rounded-xl bg-elevated text-primary transition-colors group-hover:bg-primary/10"
                >
                  <UIcon :name="category.icon" class="size-5" />
                </span>
                <span class="rounded-full border border-default px-2 py-0.5 text-11 text-dimmed">
                  {{ category.components.length }} 个
                </span>
              </div>
              <h3 class="mt-5 text-base font-semibold text-highlighted">{{ category.title }}</h3>
              <p class="mt-2 flex-1 text-[15px] leading-7 text-pretty text-muted">
                {{ category.summary }}
              </p>
              <div class="mt-5 flex flex-wrap gap-1.5">
                <span
                  v-for="name in category.components.slice(0, 3)"
                  :key="name"
                  class="rounded-md bg-elevated px-1.5 py-0.5 font-mono text-11 text-muted"
                >
                  {{ name }}
                </span>
                <span v-if="category.components.length > 3" class="px-1 py-0.5 text-11 text-dimmed">
                  +{{ category.components.length - 3 }}
                </span>
              </div>
              <div
                class="mt-5 flex items-center gap-1 text-xs font-medium text-dimmed transition-colors group-hover:text-primary"
              >
                浏览组件
                <UIcon
                  name="i-lucide-arrow-right"
                  class="size-3.5 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5"
                />
              </div>
            </RouterLink>
          </Grid>
        </div>
      </section>

      <!-- Quick start -->
      <section
        class="mx-auto w-full max-w-[1500px] px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-28"
        aria-labelledby="quickstart-title"
      >
        <div class="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div class="min-w-0">
            <p class="text-[13px] font-extrabold tracking-[0.14em] text-primary uppercase">
              Quick start
            </p>
            <h2
              id="quickstart-title"
              class="mt-3 text-3xl font-semibold tracking-[-0.03em] text-balance text-highlighted sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]"
            >
              接入只需四步，或一条命令生成
            </h2>
            <p class="mt-4 text-base leading-[1.8] text-pretty text-muted sm:text-lg">
              新项目用
              <code class="rounded bg-elevated px-1 py-0.5 font-mono text-[0.9em]"
                >tagtag init</code
              >
              直接得到可运行的 vue / nuxt 后台；已有工程按下面四步接入，不需要迁移设计体系。
            </p>

            <ol class="mt-9 space-y-5">
              <li v-for="(step, index) in quickStartSteps" :key="step" class="flex gap-3.5">
                <span
                  class="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full border border-primary/20 bg-primary/10 text-xs font-semibold text-primary"
                >
                  {{ index + 1 }}
                </span>
                <span class="text-[15px] leading-7 text-pretty text-muted">{{ step }}</span>
              </li>
            </ol>

            <div class="mt-9 flex flex-wrap gap-2.5">
              <UButton to="/docs/cli" label="用 CLI 一键生成" icon="i-lucide-terminal" />
              <UButton
                to="/docs/getting-started"
                color="neutral"
                variant="soft"
                label="手动接入指南"
                icon="i-lucide-book-open"
              />
              <UButton
                to="/docs/theming"
                color="neutral"
                variant="soft"
                label="了解主题令牌"
                icon="i-lucide-palette"
              />
            </div>
          </div>

          <div class="relative min-w-0">
            <CodeBlock
              :code="quickCodeVue"
              :code-nuxt="quickCodeNuxt"
              lang="vue"
              filename="OrderListPage.vue"
              filename-nuxt="app/pages/orders/index.vue"
              bare
              @copied="onCodeCopied"
            />
            <Mascot
              :pose="codeCopied ? 'cheer' : 'peek'"
              :shades="theme.isDark"
              class="pointer-events-none absolute bottom-full left-1/2 hidden w-[84px] -translate-x-1/2 translate-y-[19px] lg:block"
            />
          </div>
        </div>
      </section>

      <!-- Principles + stats -->
      <section class="border-y border-default bg-default/60" aria-labelledby="principles-title">
        <div class="mx-auto w-full max-w-[1500px] px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-28">
          <div class="max-w-3xl">
            <p class="text-[13px] font-extrabold tracking-[0.14em] text-primary uppercase">
              Principles
            </p>
            <h2
              id="principles-title"
              class="mt-3 text-3xl font-semibold tracking-[-0.03em] text-balance text-highlighted sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]"
            >
              先解决企业后台的硬约束
            </h2>
            <p class="mt-4 text-base leading-[1.8] text-pretty text-muted sm:text-lg">
              业务无关、原语优先、令牌化——这三条决定了组件能否被安全地复制到下一个项目。
            </p>
          </div>

          <div
            class="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-default bg-default/60 sm:grid-cols-4"
          >
            <div
              v-for="stat in heroStats"
              :key="stat.label"
              class="bg-default px-5 py-6 sm:px-7 sm:py-8"
            >
              <p class="flex items-center gap-2 text-xs text-muted">
                <UIcon :name="stat.icon" class="size-3.5 text-dimmed" />
                {{ stat.label }}
              </p>
              <p
                class="mt-3 text-4xl leading-none font-semibold tracking-[-0.04em] text-highlighted tabular-nums sm:text-[3.25rem]"
              >
                {{ stat.value }}
              </p>
            </div>
          </div>

          <Grid :columns="1" :md="3" :gap="5" class="mt-12">
            <div
              v-for="item in principles"
              :key="item.title"
              class="rounded-2xl border border-default bg-default p-6 transition-colors hover:border-primary/25 sm:p-7"
            >
              <div class="flex items-center gap-2.5">
                <UIcon :name="item.icon" class="size-4.5 text-primary" />
                <h3 class="text-base font-semibold text-highlighted">{{ item.title }}</h3>
              </div>
              <p class="mt-2.5 text-[15px] leading-7 text-pretty text-muted">
                {{ item.description }}
              </p>
            </div>
          </Grid>
        </div>
      </section>

      <!-- Live examples -->
      <section
        class="mx-auto w-full max-w-[1500px] px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24"
        aria-labelledby="examples-title"
      >
        <div class="flex flex-wrap items-end justify-between gap-4">
          <div class="max-w-3xl">
            <p class="text-[13px] font-extrabold tracking-[0.14em] text-primary uppercase">
              Live examples
            </p>
            <h2
              id="examples-title"
              class="mt-3 text-3xl font-semibold tracking-[-0.03em] text-balance text-highlighted sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]"
            >
              两套在线示例，同一套组件
            </h2>
            <p class="mt-4 text-base leading-[1.8] text-pretty text-muted sm:text-lg">
              Vue 3 与 Nuxt 4 各有一个可直接访问的样板站：路由、主题接入与组件组合都能对照着看，
              选好路线再动手。
            </p>
          </div>
        </div>

        <div class="mt-12 grid gap-5 sm:grid-cols-2">
          <a
            v-for="site in EXAMPLE_SITES"
            :key="site.key"
            :href="site.url"
            target="_blank"
            rel="noopener noreferrer"
            class="group relative flex flex-col overflow-hidden rounded-2xl border border-default bg-default p-6 transition-[transform,box-shadow,border-color] hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5 focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-default focus-visible:outline-none motion-safe:hover:-translate-y-0.5 sm:p-8"
          >
            <div
              class="pointer-events-none absolute -top-16 -right-16 size-40 rounded-full bg-primary/5 blur-2xl transition-opacity group-hover:bg-primary/10"
              aria-hidden="true"
            />
            <div class="relative flex items-start justify-between gap-3">
              <span
                class="grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/15"
              >
                <UIcon :name="site.icon" class="size-6" />
              </span>
              <UBadge color="neutral" variant="subtle" size="xs" class="font-mono">
                {{ site.badge }}
              </UBadge>
            </div>
            <h3
              class="relative mt-5 flex items-center gap-1.5 text-base font-semibold text-highlighted"
            >
              {{ site.label }}
              <UIcon
                name="i-lucide-arrow-up-right"
                class="size-3.5 text-primary transition-all sm:opacity-0 sm:group-hover:translate-x-0.5 sm:group-hover:opacity-100"
              />
            </h3>
            <p class="relative mt-1 font-mono text-xs text-dimmed">{{ site.host }}</p>
            <p class="relative mt-2.5 flex-1 text-[15px] leading-7 text-pretty text-muted">
              {{ site.description }}
            </p>
            <span
              class="relative mt-5 inline-flex items-center gap-1 text-sm font-medium text-primary"
            >
              打开示例站
              <UIcon
                name="i-lucide-arrow-right"
                class="size-3.5 transition-transform group-hover:translate-x-0.5"
              />
            </span>
          </a>
        </div>
      </section>

      <!-- AI skills -->
      <section class="border-y border-default bg-default/60" aria-labelledby="skills-title">
        <div
          class="mx-auto grid w-full max-w-[1500px] items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20 lg:px-8 lg:py-24"
        >
          <div class="min-w-0">
            <p class="text-[13px] font-extrabold tracking-[0.14em] text-primary uppercase">
              AI Skills
            </p>
            <h2
              id="skills-title"
              class="mt-3 text-3xl font-semibold tracking-[-0.03em] text-balance text-highlighted sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]"
            >
              把接入与用法知识装进 AI 助手
            </h2>
            <p class="mt-4 text-base leading-[1.8] text-pretty text-muted sm:text-lg">
              三个纯 Markdown Skills
              覆盖接入、应用配置与页面开发，按模块渐进加载。安装后，让助手写列表页、排查 U*
              未解析或对齐鉴权约定时，都能引用准确的 API 与示例。
            </p>
            <div class="mt-8 flex flex-wrap items-center gap-2.5">
              <UButton to="/docs/skills" label="浏览 Skills" icon="i-lucide-sparkles" />
              <button
                type="button"
                class="inline-flex max-w-full items-center gap-2 rounded-lg border border-default bg-default px-3 py-2 font-mono text-xs text-muted transition-[color,border-color,transform] hover:border-primary/40 hover:text-default focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:outline-none motion-safe:active:scale-[0.98]"
                :title="skillsCopied ? '已复制' : '复制 Skills 安装命令'"
                :aria-label="skillsCopied ? 'Skills 安装命令已复制' : '复制 Skills 安装命令'"
                @click="copySkills"
              >
                <span class="truncate">npx skills add tagtag-dev/ui</span>
                <UIcon
                  :name="skillsCopied ? 'i-lucide-check' : 'i-lucide-copy'"
                  class="size-3.5 shrink-0"
                  :class="skillsCopied ? 'text-success' : 'text-dimmed'"
                />
              </button>
            </div>
            <span class="sr-only" aria-live="polite">{{
              skillsCopied ? "Skills 安装命令已复制" : ""
            }}</span>
          </div>

          <div class="grid gap-4">
            <RouterLink
              v-for="skill in skills"
              :key="skill.name"
              to="/docs/skills"
              class="group rounded-2xl border border-default bg-default p-5 transition-[transform,box-shadow,border-color] hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5 focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-default focus-visible:outline-none motion-safe:hover:-translate-y-0.5 sm:p-6"
            >
              <div class="flex items-start justify-between gap-3">
                <UIcon :name="skill.icon" class="size-5 text-primary" />
                <UIcon
                  name="i-lucide-arrow-up-right"
                  class="size-4 text-dimmed transition-colors group-hover:text-primary"
                />
              </div>
              <h3 class="mt-4 text-base font-semibold text-highlighted">{{ skill.title }}</h3>
              <code class="mt-1 block font-mono text-11 text-dimmed">{{ skill.name }}</code>
              <p class="mt-2 text-sm leading-6 text-pretty text-muted">
                {{ skill.description }}
              </p>
            </RouterLink>
          </div>
        </div>
      </section>

      <!-- CTA -->
      <section
        class="mx-auto w-full max-w-[1500px] px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-28"
        aria-labelledby="cta-title"
      >
        <div
          class="relative overflow-hidden rounded-[2rem] border border-white/10 bg-[#0b1524] px-6 py-16 text-center shadow-2xl shadow-primary/10 sm:px-12 sm:py-24"
        >
          <div
            class="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_70%_at_50%_0%,rgba(20,184,166,0.32),transparent_72%)]"
            aria-hidden="true"
          />
          <div
            class="pointer-events-none absolute inset-0 docs-dots opacity-20"
            aria-hidden="true"
          />
          <div class="relative">
            <UBadge color="primary" variant="subtle" size="sm">TAGTAG UI {{ SITE.version }}</UBadge>
            <h2
              id="cta-title"
              class="mt-5 text-3xl font-semibold tracking-[-0.03em] text-balance text-white sm:text-5xl"
            >
              把重复搭页面的时间，留给业务
            </h2>
            <p
              class="mx-auto mt-4 max-w-2xl text-base leading-[1.8] text-pretty text-white/65 sm:text-lg"
            >
              从外壳到表格、从表单到主题，TAGTAG UI 已经准备了企业后台最常用的那一层。
            </p>
            <div class="mt-9 flex flex-wrap items-center justify-center gap-3">
              <UButton
                to="/docs/getting-started"
                size="lg"
                icon="i-lucide-rocket"
                label="开始使用"
                class="min-h-12 px-6"
              />
              <UButton
                to="/docs/components"
                size="lg"
                color="neutral"
                variant="solid"
                icon="i-lucide-layout-grid"
                label="浏览组件"
                class="min-h-12 bg-white px-6 text-slate-900 hover:bg-white/90"
              />
            </div>
          </div>
        </div>
      </section>
    </main>

    <SiteFooter />
  </div>
</template>
