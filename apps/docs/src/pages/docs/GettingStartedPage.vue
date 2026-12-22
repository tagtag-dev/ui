<script setup lang="ts">
import { computed } from "vue";
import { Alert, PageShell } from "@tagjs/ui";
import CodeBlock from "@/components/CodeBlock.vue";
import installCode from "@/snippets/getting-started/install.txt?raw";
import runtimeCode from "@/snippets/getting-started/main.txt?raw";
import routesCode from "@/snippets/getting-started/routes.txt?raw";
import styleCode from "@/snippets/getting-started/styles.txt?raw";
import usageCode from "@/snippets/getting-started/app.txt?raw";
import viteCode from "@/snippets/getting-started/vite-config.txt?raw";
import vueAppCode from "@/snippets/getting-started/vue-app.txt?raw";
import nuxtInstallCode from "@/snippets/getting-started/nuxt-install.txt?raw";
import nuxtConfigCode from "@/snippets/getting-started/nuxt-config.txt?raw";
import nuxtStyleCode from "@/snippets/getting-started/nuxt-styles.txt?raw";
import nuxtAppCode from "@/snippets/getting-started/nuxt-app.txt?raw";
import nuxtPageCode from "@/snippets/getting-started/nuxt-page.txt?raw";
import { isNuxtMode } from "@/composables/useDocsMode";

const vueSteps = [
  {
    title: "安装依赖",
    description:
      "安装 @tagjs/ui 及宿主依赖：@nuxt/ui、tailwindcss、vue、vue-router、pinia、ofetch 与 @tagjs/core。@nuxt/ui 与 @tagjs/core 是 peer 依赖，pnpm / npm 会自动补齐，显式声明可以锁定版本并避免重复实例；ofetch 供 core 的 HTTP 客户端使用。",
    code: installCode,
    lang: "bash",
    filename: "terminal",
  },
  {
    title: "接入 Vite 插件",
    description:
      "ui() 内部组合了 @nuxt/ui/vite：Tailwind、组件与组合式 API 自动导入都走这一条管线；传 themeBoot 还能一并注入首屏防闪烁脚本。不要再单独添加 @nuxt/ui/vite 或第二个 unplugin-vue-components；需要跨文件解析 defineProps 类型时再启用 vueScriptFs。",
    code: viteCode,
    lang: "ts",
    filename: "vite.config.ts",
  },
  {
    title: "创建应用",
    description:
      "createTagTagApp 一次完成应用运行时上下文（配置、HTTP、消息、鉴权 / 菜单适配器与固定标签）、Pinia、主题 Store、Nuxt UI 运行时与路由安装；appName、storagePrefix、auth、menus、affix 等均为其选项。返回标准 VueApp，直接 mount 即可。",
    code: runtimeCode,
    lang: "ts",
    filename: "src/main.ts",
  },
  {
    title: "声明路由",
    description:
      "路由表保持为纯数据，框架内部会调用 createTagTagRouter 注入登录、权限与标题守卫；需要 hash 模式、登录页名或后台前缀时，作为 createTagTagApp 的选项传入。",
    code: routesCode,
    lang: "ts",
    filename: "src/routes.ts",
  },
  {
    title: "引入样式入口",
    description:
      "这一行已按顺序引入 tailwindcss、@nuxt/ui 与 TAGTAG 设计令牌；再补一条 @source 让 Tailwind 扫描宿主自己的类名。非 Tailwind 工具链可改用显式的 @tagjs/ui/styles.css。",
    code: styleCode,
    lang: "css",
    filename: "src/styles.css",
  },
  {
    title: "自定义根组件（可选）",
    description:
      "默认根组件 TagTagRoot 已内聚 UApp（含语言包）、RouterView、MessageProvider 与 Notification 宿主，无需自己写 App.vue；需要额外的全局布局或 Provider 时，传 root 覆盖。",
    code: vueAppCode,
    lang: "vue",
    filename: "src/App.vue",
  },
  {
    title: "在页面中使用",
    description:
      "U* 来自 Nuxt UI，Tag* 与显式 import 都指向 @tagjs/ui 同一模块实例；业务页面直接组合 PageShell 等组件。",
    code: usageCode,
    lang: "vue",
    filename: "src/pages/Dashboard.vue",
  },
];

const nuxtSteps = [
  {
    title: "安装依赖",
    description:
      "在 Nuxt 4 项目里安装 @tagjs/ui 与 @tagjs/core；@nuxt/ui、@pinia/nuxt 是模块的运行时依赖，显式声明可以锁定版本。不需要额外的 Vite 插件。",
    code: nuxtInstallCode,
    lang: "bash",
    filename: "terminal",
  },
  {
    title: "注册 Nuxt 模块",
    description:
      "只需注册 @tagjs/ui/nuxt：它会以 colorMode: false 安装 @nuxt/ui、注册 Tag* 自动导入，并自动导入 useTagTag、useThemeStore 等 Store 与 composables；appName、storagePrefix 与配色写入运行时和首屏脚本，业务字段如 titleSuffix、apiBase 放进 config 即可。",
    code: nuxtConfigCode,
    lang: "ts",
    filename: "nuxt.config.ts",
  },
  {
    title: "引入样式入口",
    description:
      'app/assets/main.css 只需一条 @import "@tagjs/ui/styles.css"，它已按顺序包含 tailwindcss、@nuxt/ui 与设计令牌；再用 @source 扫描 app 目录，让 Tailwind 识别页面里用到的类名。',
    code: nuxtStyleCode,
    lang: "css",
    filename: "app/assets/main.css",
  },
  {
    title: "应用入口",
    description:
      "app/app.vue 用 UApp（注入中文语言包）包裹 NuxtLayout 与 NuxtPage，并挂载一次 MessageProvider 与 Notification 让全局消息与编程式通知可用；首屏主题脚本由模块自动注入，无需 useHead。",
    code: nuxtAppCode,
    lang: "vue",
    filename: "app/app.vue",
  },
  {
    title: "在页面中使用",
    description:
      "Tag* 由模块注册为全局自动导入，页面模板里直接使用即可；也可以继续显式 import，两种写法指向同一个组件实例。",
    code: nuxtPageCode,
    lang: "vue",
    filename: "app/pages/index.vue",
  },
];

const vueFaqs = [
  {
    title: "生产构建出现 <ubutton> 等原生标签",
    text: "说明 U* 没有被解析为导入。确认使用了 @tagjs/ui/vite 的 ui()，且没有额外注册 @nuxt/ui/vite 或第二个 unplugin-vue-components。",
  },
  {
    title: "Tag* 自动导入不生效",
    text: "确认组件已登记在 packages/ui/src/components-manifest.ts（执行 pnpm gen:ui-entries 生成根入口与子入口），且没有把 components 设为 false。",
  },
  {
    title: "需要图表能力",
    text: "从 @tagjs/ui/chart 导入 Chart，并按需注册 echarts 的模块。echarts 是可选 peer，不安装不影响主入口。",
  },
];

const nuxtFaqs = [
  {
    title: "还需要手写插件吗",
    text: "@tagjs/ui/nuxt 已经生成运行时插件：创建并安装 createTagTag 应用上下文（配置 / HTTP / 消息 / 固定标签，绑定 Pinia）、注册 v-permission、在挂载前创建主题 Store，并按 storagePrefix 注入首屏脚本。只有菜单、鉴权等业务装配（或声明 affix、传入自定义 auth / menus 适配器）才需要自己的 app/plugins 文件。",
  },
  {
    title: "业务配置写在哪里",
    text: "tagtag.config 接受 TagTagConfig 的深部分字段，模块会与 appName、storagePrefix、colors 合并为 createTagTag 的 config；tagtag.affix 可声明各外壳的固定标签；菜单、鉴权等需要运行时装配的内容仍放在 app/plugins 中。",
  },
  {
    title: "刷新后主题或标签跳变",
    text: "tagtag.storagePrefix 会同时用于运行时上下文与首屏脚本，不要在别处再写一份不同的前缀；标签 Store 如自行恢复，请在 app:suspense:resolve 之后调用 restore()。",
  },
  {
    title: "需要图表能力",
    text: "从 @tagjs/ui/chart 导入 Chart，并按需注册 echarts 的模块。Nuxt 下建议把 uqr 等可选依赖加入 vite.optimizeDeps.include，避免运行时才发现新依赖。",
  },
];

const steps = computed(() => (isNuxtMode.value ? nuxtSteps : vueSteps));
const faqs = computed(() => (isNuxtMode.value ? nuxtFaqs : vueFaqs));
</script>

<template>
  <PageShell
    title="快速开始"
    :description="
      isNuxtMode
        ? '把 @tagjs/ui 接入一个 Nuxt 4 项目：安装依赖、注册一个模块、引入样式，Tag* 即自动可用。'
        : '把 @tagjs/ui 接入一个已有的 Vite+ / Vue 3 项目，只需要安装一个包、两处注册和一行样式。'
    "
    size="md"
    :ui="{
      title: 'text-3xl leading-[1.12] tracking-[-0.03em] sm:text-4xl',
      description: 'mt-2.5 max-w-3xl text-base leading-[1.75]',
      wrapper: 'gap-5',
    }"
  >
    <template #actions>
      <UButton
        to="/docs/theming"
        color="neutral"
        variant="soft"
        icon="i-lucide-palette"
        label="下一步：主题"
      />
    </template>

    <Alert
      tone="info"
      title="先看结论"
      :description="
        isNuxtMode
          ? '@tagjs/ui/nuxt 复用 Nuxt UI 的语义令牌与 ReKa UI 的交互原语，把 colorMode、Tag* 自动导入、首屏脚本与运行时装配收进一个模块。'
          : '@tagjs/ui 不是一套独立的设计体系：它复用 Nuxt UI 的语义令牌与 ReKa UI 的交互原语，只补齐企业后台高频的组合组件。'
      "
    />

    <div
      class="mt-4 flex flex-col gap-3 rounded-xl border border-primary/20 bg-primary/5 p-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <div class="flex items-start gap-3">
        <UIcon name="i-lucide-terminal" class="mt-0.5 size-4 shrink-0 text-primary" />
        <p class="text-sm leading-relaxed text-muted">
          <span class="font-medium text-highlighted">想跳过手动步骤？</span>
          用
          <code class="rounded bg-default px-1 py-0.5 font-mono text-[0.9em]">tagtag init</code>
          直接生成可运行的项目模板，再对照下面的步骤理解装配方式。
        </p>
      </div>
      <UButton
        to="/docs/cli"
        color="primary"
        variant="soft"
        size="sm"
        label="查看 CLI 脚手架"
        trailing-icon="i-lucide-arrow-right"
      />
    </div>

    <p class="mt-3 text-xs leading-relaxed text-muted">
      安装依赖同样受 pnpm 11+ 默认的
      <code class="rounded bg-default px-1 py-0.5 font-mono text-[0.9em]"
        >minimumReleaseAge=1440</code
      >
      （1 天）影响，<code class="rounded bg-default px-1 py-0.5 font-mono text-[0.9em]"
        >pnpm add</code
      >
      默认不会选发布未满 24 小时的版本；要立即用上新版，请显式加上版本号，如
      <code class="rounded bg-default px-1 py-0.5 font-mono text-[0.9em]"
        >pnpm add @tagjs/ui@&lt;version&gt; @tagjs/core@&lt;version&gt;</code
      >。
    </p>

    <div class="mt-6 space-y-8">
      <section
        v-for="(step, index) in steps"
        :key="step.title"
        class="grid gap-4 lg:grid-cols-[0.85fr_1.15fr] lg:gap-8"
      >
        <div class="min-w-0 lg:pt-1">
          <div class="flex items-center gap-2">
            <span
              class="grid size-6 place-items-center rounded-full bg-primary/10 text-11 font-semibold text-primary"
            >
              {{ index + 1 }}
            </span>
            <h2 class="text-sm font-semibold text-highlighted">{{ step.title }}</h2>
          </div>
          <p class="mt-2 text-sm leading-relaxed text-muted">{{ step.description }}</p>
        </div>
        <CodeBlock
          :code="step.code"
          :lang="step.lang"
          :filename="step.filename"
          bare
          class="min-w-0"
        />
      </section>
    </div>

    <section class="mt-10 rounded-xl border border-default bg-default p-5">
      <h2 class="flex items-center gap-2 text-sm font-semibold text-highlighted">
        <UIcon name="i-lucide-badge-help" class="size-4 text-primary" />
        常见问题
      </h2>
      <div class="mt-3 divide-y divide-default">
        <details v-for="faq in faqs" :key="faq.title" class="group py-3">
          <summary
            class="flex cursor-pointer list-none items-center justify-between gap-3 rounded-lg text-sm text-default focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:outline-none [&::-webkit-details-marker]:hidden"
          >
            {{ faq.title }}
            <UIcon
              name="i-lucide-chevron-down"
              class="size-4 shrink-0 text-dimmed transition-transform group-open:rotate-180"
            />
          </summary>
          <p class="mt-2 text-sm leading-relaxed text-muted">{{ faq.text }}</p>
        </details>
      </div>
    </section>

    <div class="mt-8 flex flex-wrap gap-2">
      <UButton to="/docs/components" label="浏览组件" icon="i-lucide-layout-grid" />
      <UButton
        to="/docs/skills"
        color="neutral"
        variant="soft"
        label="用 Skills 辅助开发"
        icon="i-lucide-sparkles"
      />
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
