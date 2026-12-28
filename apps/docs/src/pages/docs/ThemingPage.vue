<script setup lang="ts">
import { computed } from "vue";
import { GALLERY_PRESETS, PRESETS, swatchColors, useThemeStore, type ThemeMode } from "@tagjs/core";
import { Alert, Grid, PageShell, StatusDot, ThemeSettingsButton } from "@tagjs/ui";
import CodeBlock from "@/components/CodeBlock.vue";
import DemoCard from "@/components/DemoCard.vue";
import { isNuxtMode } from "@/composables/useDocsMode";

const theme = useThemeStore();
const presets = [...PRESETS, ...GALLERY_PRESETS];

const modeOptions: { value: ThemeMode; label: string; icon: string }[] = [
  { value: "light", label: "浅色", icon: "i-lucide-sun" },
  { value: "dark", label: "深色", icon: "i-lucide-moon" },
  { value: "system", label: "跟随系统", icon: "i-lucide-monitor" },
];

const activePreset = computed(() => presets.find((preset) => preset.id === theme.settings.preset));

const tokens = [
  {
    token: "bg-default",
    usage: "卡片、面板与表格的默认表面",
    preview: "bg-default border border-default",
  },
  {
    token: "bg-elevated",
    usage: "高于默认表面的浮层 / 次级区块",
    preview: "bg-elevated border border-default",
  },
  { token: "bg-muted", usage: "页面画布与降级区域", preview: "bg-muted border border-default" },
  {
    token: "bg-canvas",
    usage: "外壳画布底色（TagTag 派生别名）",
    preview: "bg-canvas border border-default",
  },
  { token: "bg-primary", usage: "品牌主色填充，配 text-inverted 使用", preview: "bg-primary" },
  { token: "text-highlighted", usage: "标题与需要强调的正文", preview: "text-highlighted" },
  { token: "text-muted", usage: "说明文字与次要信息", preview: "text-muted" },
  { token: "text-dimmed", usage: "占位、辅助注释与禁用态", preview: "text-dimmed" },
  { token: "text-primary", usage: "品牌强调色，档位按对比度自动选", preview: "text-primary" },
  {
    token: "text-success",
    usage: "成功态文字（按对比度自动选档，同色浅底也达 AA）",
    preview: "text-success",
  },
  { token: "text-warning", usage: "警告态文字（按对比度自动选档）", preview: "text-warning" },
  { token: "text-error", usage: "错误态文字（按对比度自动选档）", preview: "text-error" },
  { token: "border-default", usage: "1px 分隔线与卡片描边", preview: "border-2 border-default" },
  { token: "border-accented", usage: "强调描边 / 选中边框", preview: "border-2 border-accented" },
];

/** TagTag 在 Nuxt UI 语义变量之外补充的非配色类令牌（无视觉预览，仅列名与用途）。 */
const systemTokens = [
  { token: "--ui-canvas / --ui-sidebar-bg", usage: "外壳画布与侧栏底色" },
  { token: "--ui-font-scale / --ui-density", usage: "字号倍率与界面密度（只缩放各自维度）" },
  { token: "html[data-font] / --ui-font-sans", usage: "无衬线 / 衬线 / 等宽三档全局字体族" },
  {
    token: "text-10 … text-15 / text-display-*",
    usage: "可缩放小字号（含 text-5xl…9xl）与展示标题档位",
  },
  { token: "--accent-h / --accent-*", usage: "应用色块色相与明暗参数" },
  { token: "--sb-glow / --sb-line*", usage: "侧栏背景预设色（由可选预设写入）" },
  {
    token: "--z-sticky … --z-tooltip",
    usage: "层级尺度：z-sticky / z-dropdown / z-overlay / z-modal / z-toast / z-tooltip",
  },
  {
    token: "--shadow-card / --shadow-pop / --shadow-control / --shadow-glow / --shadow-well",
    usage:
      "卡片、浮层、顶栏浮起控件、品牌光晕与内凹槽五级阴影（运行时变量，暗色自动加深；禁用默认中大型阴影档、默认内阴影档与 shadow-<color> 修饰类）",
  },
  {
    token: "--duration-fast / normal / slow",
    usage: "动效时长节拍（150 / 200 / 300ms），类名 duration-fast/normal/slow",
  },
  {
    token: "--focus-ring-width / offset / focus-inset",
    usage: "全局焦点环与贴边内缩，组件不覆写 ring",
  },
  { token: "--ui-chart-1 … 8", usage: "图表系列色带，随主题派生" },
];

const initCode = `import { createTagTagApp } from "@tagjs/ui/vue";
import { routes } from "./routes";

// 存储前缀必须与 vite 里 themeBoot 的 storagePrefix 一致；
// 主题 Store 由 createTagTagApp 在挂载前自动创建。
createTagTagApp({
  storagePrefix: "my-app",
  colors: { primary: "indigo", neutral: "slate" },
  routes,
}).mount("#app");`;

const bootCode = `// vite.config.ts
import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite-plus";
import ui from "@tagjs/ui/vite";

export default defineConfig({
  plugins: [
    vue(),
    // ui() 会在最前面注入首屏脚本：按持久化设置与系统偏好先打上 .dark / .light，
    // 避免深色模式闪白。需要独立控制时也可以单独注册 themeBoot()。
    ui({ themeBoot: { storagePrefix: "my-app" } }),
  ],
});`;

const nuxtInitCode = `// nuxt.config.ts
export default defineNuxtConfig({
  modules: ["@pinia/nuxt", "@tagjs/ui/nuxt"],
  tagtag: {
    storagePrefix: "my-app",
    colors: { primary: "indigo", neutral: "slate" },
  },
});`;

const nuxtBootCode = `<script setup lang="ts">
import { createThemeBootScript } from "@tagjs/ui";

// 首屏脚本由模块按 tagtag.storagePrefix 自动写入 <head>：
// createThemeBootScript({ storagePrefix: "my-app" })
//
// 如需自行控制，关闭 tagtag.themeBoot 后手动注入：
useHead({
  script: [
    {
      innerHTML: createThemeBootScript({ storagePrefix: "my-app" }),
      tagPosition: "head",
    },
  ],
});
</${"script"}>

<template>
  <NuxtPage />
</template>`;

const copyCode = `import { configureUi, setUiLocale } from "@tagjs/ui";

// 一键切换内置语言包：zh-CN / en-US
setUiLocale("en-US");

// 或只覆盖少量文案，不改变当前语言标识
configureUi({
  dataTable: { emptyTitle: "No records" },
  searchForm: { submit: "Search" },
});`;

const uiThemeCode = `// Vite：@tagjs/ui/vite 的 ui 选项；Nuxt：app.config.ts 的 ui 字段
export default {
  ui: {
    button: {
      slots: { base: "font-medium" },
    },
  },
};`;
</script>

<template>
  <PageShell
    title="主题与令牌"
    description="组件只消费语义 token：配色沿用 Nuxt UI 的 --ui-* 变量，主题引擎在运行时改写并自动挑选达标档位；TagTag 仅补充画布、字号坡道、层次、动效等派生别名，完整清单见仓库 docs/DESIGN-TOKENS.md。"
    size="md"
    :ui="{
      title: 'text-3xl leading-[1.12] tracking-[-0.03em] sm:text-4xl',
      description: 'mt-2.5 max-w-3xl text-base leading-[1.75]',
      wrapper: 'gap-5',
    }"
  >
    <template #actions>
      <ThemeSettingsButton />
    </template>

    <Alert
      tone="primary"
      title="只改一处，全站生效"
      description="主色、中性色、圆角、字号、密度、字体族、侧栏背景与明暗模式都保存在 core 的主题 Store 中，写入 localStorage，并即时覆盖 CSS 变量。"
    />

    <DemoCard
      title="实时主题预览"
      :level="2"
      description="下面的预设、明暗模式与令牌全部作用于当前页面。点右上角的调色板按钮也可以打开完整主题面板。"
      :code="`import { useThemeStore } from &quot;@tagjs/core&quot;;

const theme = useThemeStore();
theme.applyPreset(&quot;ocean&quot;);
theme.setMode(&quot;dark&quot;);`"
      lang="ts"
      filename="theme.ts"
      class="mt-6"
    >
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-2">
          <UButton
            v-for="mode in modeOptions"
            :key="mode.value"
            :icon="mode.icon"
            :label="mode.label"
            size="sm"
            :color="theme.settings.mode === mode.value ? 'primary' : 'neutral'"
            :variant="theme.settings.mode === mode.value ? 'soft' : 'ghost'"
            @click="theme.setMode(mode.value)"
          />
        </div>
        <div class="flex items-center gap-3 text-xs text-muted">
          <StatusDot
            :label="theme.resolvedMode === 'dark' ? '当前渲染：深色' : '当前渲染：浅色'"
            :tone="theme.resolvedMode === 'dark' ? 'idle' : 'done'"
          />
          <span class="font-mono text-11 text-dimmed">
            {{ theme.settings.primary }} / {{ theme.settings.neutral }} ·
            {{ theme.settings.radius }}rem
          </span>
        </div>
      </div>

      <div class="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        <button
          v-for="preset in presets"
          :key="preset.id"
          type="button"
          class="flex items-center gap-3 rounded-lg border px-3 py-2.5 text-left transition"
          :class="
            theme.settings.preset === preset.id
              ? 'border-primary/50 bg-primary/5'
              : 'border-default bg-default hover:border-primary/30'
          "
          @click="theme.applyPreset(preset.id)"
        >
          <span
            class="size-8 shrink-0 rounded-lg border border-default/50"
            :style="{
              background: `linear-gradient(135deg, ${swatchColors(preset.colors.primary).light}, ${swatchColors(preset.colors.primary).dark})`,
            }"
          />
          <span class="min-w-0 flex-1">
            <span class="flex items-center gap-1.5 text-xs font-medium text-highlighted">
              {{ preset.name }}
              <UIcon
                v-if="theme.settings.preset === preset.id"
                name="i-lucide-check"
                class="size-3 text-primary"
              />
            </span>
            <span class="block truncate text-11 text-dimmed">{{ preset.subtitle }}</span>
          </span>
        </button>
      </div>
    </DemoCard>

    <section class="mt-8">
      <h2 class="text-sm font-semibold text-highlighted">语义令牌</h2>
      <p class="mt-1 text-sm text-muted">
        组件里禁止写死颜色。下表是文档站与组件库共用的高频令牌，暗色模式自动适配。
        <span v-if="activePreset" class="text-dimmed">当前预设：{{ activePreset.name }}。</span>
      </p>

      <Alert
        class="mt-4"
        tone="info"
        title="对比度保证的边界"
        description="4.5:1 只覆盖页面 / 卡片 / 提升层表面、实心语义底色配反色文字，以及不超过 10% 的同色浅底（bg-<role>/10）配同色文字。语义色文字保持实色；需要更强强调时用同色 10% 浅底、描边或下划线，不要用更深浅底或带透明度的文字。这些规则（含原生色板、任意字号、任意颜色函数、裸阴影、数字时长、默认阴影档与旧版渐变写法）均由 check:tokens 拦截。"
      />

      <Grid :columns="1" :sm="2" :lg="4" :gap="3" class="mt-4">
        <div
          v-for="item in tokens"
          :key="item.token"
          class="rounded-xl border border-default bg-default p-3"
        >
          <div class="flex h-12 items-center justify-center rounded-lg bg-elevated/40">
            <span
              v-if="item.token.startsWith('text-')"
              class="text-lg font-semibold"
              :class="item.preview"
            >
              Aa
            </span>
            <span v-else class="h-7 w-14 rounded-md" :class="item.preview" />
          </div>
          <code class="mt-2.5 block truncate font-mono text-11 text-highlighted">{{
            item.token
          }}</code>
          <p class="mt-1 text-11 leading-relaxed text-dimmed">{{ item.usage }}</p>
        </div>
      </Grid>

      <div class="mt-5 overflow-hidden rounded-xl border border-default bg-default">
        <p class="border-b border-default px-4 py-2.5 text-xs font-semibold text-highlighted">
          TagTag 补充令牌（非配色类）
        </p>
        <ul class="divide-y divide-default">
          <li
            v-for="item in systemTokens"
            :key="item.token"
            class="flex flex-wrap items-baseline gap-x-3 gap-y-1 px-4 py-2"
          >
            <code class="font-mono text-11 text-primary">{{ item.token }}</code>
            <span class="text-11 text-muted">{{ item.usage }}</span>
          </li>
        </ul>
      </div>
    </section>

    <section class="mt-8 space-y-3">
      <h2 class="text-sm font-semibold text-highlighted">在宿主中初始化主题</h2>
      <div class="grid gap-4 lg:grid-cols-2">
        <CodeBlock
          :code="initCode"
          :code-nuxt="nuxtInitCode"
          lang="ts"
          filename="main.ts"
          filename-nuxt="nuxt.config.ts"
          bare
          class="min-w-0"
        />
        <CodeBlock
          :code="bootCode"
          :code-nuxt="nuxtBootCode"
          lang="ts"
          filename="vite.config.ts"
          filename-nuxt="app/app.vue"
          bare
          class="min-w-0"
        />
      </div>
      <Alert
        tone="warning"
        title="两个存储前缀必须一致"
        :description="
          isNuxtMode
            ? 'tagtag.storagePrefix 同时驱动运行时上下文与首屏脚本，模块会保证两者一致；只有关闭 themeBoot 自行注入时，才需要手动对齐两个前缀。'
            : 'createTagTagApp / createTagTag 的 storagePrefix 与 themeBoot 的 storagePrefix 必须相同，否则首屏脚本与运行时 Store 会读写不同的 key，导致明暗模式跳变。'
        "
      />
    </section>

    <section class="mt-8 space-y-3">
      <h2 class="text-sm font-semibold text-highlighted">Nuxt UI 组件主题覆写</h2>
      <p class="text-sm leading-relaxed text-muted">
        Button
        的对比度与各交互组件（输入、选择、勾选、开关、标签页、表格、日历、列表、树、导航、面包屑、Toast
        等）的焦点环，均通过 Nuxt UI 官方
        <code class="font-mono text-11">ui</code>
        配置集中覆写：Button 的 solid hover / active 提升到 /90，soft 与 subtle 收敛到 10%
        浅底，link 改为实色加下划线；所有交互组件的默认 3px / 25% 焦点类统一为实色 2px 并清掉默认
        ring。品牌暗色面板使用固定的
        <code class="font-mono text-11">primary-950 / primary-50</code>
        色阶，不随明暗模式反转。宿主传入同名字段即覆盖默认值。
      </p>
      <CodeBlock :code="uiThemeCode" lang="ts" filename="app.config.ts" bare />
    </section>

    <DemoCard
      title="组件文案与本地化"
      :level="2"
      description="组件内部不硬编码文案，统一从 uiConfig 读取。用 setUiLocale 切换内置语言包，或用 configureUi 局部覆盖；对象是响应式的，挂载前后调用都即时生效。"
      :code="copyCode"
      lang="ts"
      filename="ui-config.ts"
      class="mt-8"
    >
      <div class="grid gap-3 sm:grid-cols-2">
        <div class="rounded-lg border border-default bg-elevated/30 p-3">
          <p class="text-xs font-medium text-highlighted">分区</p>
          <div class="mt-2 flex flex-wrap gap-1.5">
            <UBadge
              v-for="area in [
                'dataTable',
                'searchForm',
                'formDialog',
                'tabs',
                'pagination',
                'common',
                'shell',
                'result',
              ]"
              :key="area"
              color="neutral"
              variant="subtle"
              size="xs"
              class="font-mono"
            >
              {{ area }}
            </UBadge>
          </div>
        </div>
        <div class="rounded-lg border border-default bg-elevated/30 p-3">
          <p class="text-xs font-medium text-highlighted">语言包</p>
          <p class="mt-2 text-xs leading-relaxed text-muted">
            内置 <code class="font-mono text-11">zh-CN</code> /
            <code class="font-mono text-11">en-US</code>，用
            <code class="font-mono text-11">setUiLocale</code> 切换；
            <code class="font-mono text-11">@tagjs/ui/locale</code> 还会转出 Nuxt UI 的
            <code class="font-mono text-11">zh_cn</code> 供
            <code class="font-mono text-11">UApp</code> 使用。
          </p>
          <UButton
            to="/docs/i18n"
            label="查看完整本地化指南"
            color="primary"
            variant="link"
            size="xs"
            trailing-icon="i-lucide-arrow-right"
            class="mt-2 px-0"
          />
        </div>
      </div>
    </DemoCard>

    <div class="mt-8 flex flex-wrap gap-2">
      <UButton to="/docs/components" label="浏览组件" icon="i-lucide-layout-grid" />
      <UButton
        to="/docs/architecture"
        color="neutral"
        variant="soft"
        label="了解架构"
        icon="i-lucide-network"
      />
    </div>
  </PageShell>
</template>
