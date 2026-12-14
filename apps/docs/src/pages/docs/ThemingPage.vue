<script setup lang="ts">
import { computed } from "vue";
import {
  GALLERY_PRESETS,
  PRESETS,
  swatchColors,
  useThemeStore,
  type ThemeMode,
} from "@tagtag/core";
import { Alert, Grid, PageShell, StatusDot, ThemeSettingsButton } from "@tagtag/ui";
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
  { token: "text-highlighted", usage: "标题与需要强调的正文", preview: "text-highlighted" },
  { token: "text-muted", usage: "说明文字与次要信息", preview: "text-muted" },
  { token: "text-dimmed", usage: "占位、辅助注释与禁用态", preview: "text-dimmed" },
  { token: "border-default", usage: "1px 分隔线与卡片描边", preview: "border-2 border-default" },
  { token: "text-primary", usage: "品牌强调色，随主色配置变化", preview: "text-primary" },
];

const initCode = `import { createApp } from "vue";
import { createPinia } from "pinia";
import ui from "@tagtag/ui/vue-plugin";
import { configureTagTag, useThemeStore } from "@tagtag/core";
import App from "./App.vue";

const app = createApp(App);
const pinia = createPinia();

// 存储前缀必须与 vite 里 themeBoot 的 storagePrefix 一致
configureTagTag({
  storagePrefix: "my-app",
  colors: { primary: "indigo", neutral: "slate" },
});

app.use(pinia).use(ui);

// 在挂载前创建主题 Store，首屏防闪烁脚本才能与运行时状态对齐
useThemeStore(pinia);
app.mount("#app");`;

const bootCode = `// vite.config.ts
import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite-plus";
import ui from "@tagtag/ui/vite";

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
  modules: ["@pinia/nuxt", "@tagtag/ui/nuxt"],
  tagtag: {
    storagePrefix: "my-app",
    colors: { primary: "indigo", neutral: "slate" },
  },
});`;

const nuxtBootCode = `<script setup lang="ts">
import { createThemeBootScript } from "@tagtag/ui";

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

const copyCode = `import { configureUi, setUiLocale } from "@tagtag/ui";

// 一键切换内置语言包：zh-CN / en-US
setUiLocale("en-US");

// 或只覆盖少量文案，不改变当前语言标识
configureUi({
  dataTable: { emptyTitle: "No records" },
  searchForm: { submit: "Search" },
});`;
</script>

<template>
  <PageShell
    title="主题与令牌"
    description="TAGTAG UI 不定义第二套颜色。所有组件只消费 Nuxt UI 的 --ui-* 语义变量，主题引擎在运行时改写这些变量。"
    size="md"
  >
    <template #actions>
      <ThemeSettingsButton />
    </template>

    <Alert
      tone="primary"
      title="只改一处，全站生效"
      description="主色、中性色、圆角、字号、侧栏背景与明暗模式都保存在 core 的主题 Store 中，写入 localStorage，并即时覆盖 CSS 变量。"
    />

    <DemoCard
      title="实时主题预览"
      :level="2"
      description="下面的预设、明暗模式与令牌全部作用于当前页面。点右上角的调色板按钮也可以打开完整主题面板。"
      :code="`import { useThemeStore } from &quot;@tagtag/core&quot;;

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
          <span class="font-mono text-10 text-dimmed">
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
          class="flex items-center gap-3 rounded-lg border px-3 py-2.5 text-left transition-all focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:outline-none"
          :class="
            theme.settings.preset === preset.id
              ? 'border-primary/50 bg-primary/5'
              : 'border-default bg-default hover:border-primary/30'
          "
          @click="theme.applyPreset(preset.id)"
        >
          <span
            class="size-8 shrink-0 rounded-lg border border-black/5"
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
            <span class="block truncate text-10 text-dimmed">{{ preset.subtitle }}</span>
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
          <code class="mt-2.5 block truncate font-mono text-10 text-highlighted">{{
            item.token
          }}</code>
          <p class="mt-1 text-10 leading-relaxed text-dimmed">{{ item.usage }}</p>
        </div>
      </Grid>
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
            ? 'tagtag.storagePrefix 同时驱动 configureTagTag 与首屏脚本，模块会保证两者一致；只有关闭 themeBoot 自行注入时，才需要手动对齐两个前缀。'
            : 'configureTagTag 的 storagePrefix 与 themeBoot 的 storagePrefix 必须相同，否则首屏脚本与运行时 Store 会读写不同的 key，导致明暗模式跳变。'
        "
      />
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
            内置 <code class="font-mono text-10">zh-CN</code> /
            <code class="font-mono text-10">en-US</code>，用
            <code class="font-mono text-10">setUiLocale</code> 切换；
            <code class="font-mono text-10">@tagtag/ui/locale</code> 还会转出 Nuxt UI 的
            <code class="font-mono text-10">zh_cn</code> 供
            <code class="font-mono text-10">UApp</code> 使用。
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
