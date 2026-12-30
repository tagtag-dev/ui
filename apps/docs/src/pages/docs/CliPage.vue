<script setup lang="ts">
import { computed } from "vue";
import { Alert, DataPanel, Grid } from "@tagjs/ui";
import CodeBlock from "@/components/CodeBlock.vue";
import PageTitle from "@/components/PageTitle.vue";
import createCode from "@/snippets/cli/create.txt?raw";
import exampleCode from "@/snippets/cli/example.txt?raw";
import doctorCode from "@/snippets/cli/doctor.txt?raw";
import doctorIssuesCode from "@/snippets/cli/doctor-issues.txt?raw";
import mainCode from "@/snippets/getting-started/main.txt?raw";
import nuxtConfigCode from "@/snippets/getting-started/nuxt-config.txt?raw";
import structureCode from "@/snippets/cli/structure.txt?raw";
import structureNuxtCode from "@/snippets/cli/structure-nuxt.txt?raw";
import { isNuxtMode } from "@/composables/useDocsMode";

const templates = computed(() => [
  {
    name: "blank",
    alias: "minimal / base",
    title: "空白脚手架",
    description: isNuxtMode.value
      ? "最小可运行的 Nuxt 4 单页，只有首页与样式入口，适合从零写自己的后台。"
      : "最小可运行的 Vite + Vue 3 应用：一个首页、一份路由表，其余按需添加。",
  },
  {
    name: "vue",
    alias: "admin / vue-admin",
    title: "Vue 3 后台",
    description:
      "可运行的后台骨架：本地 mock 登录 + 概览 / 用户 / 部门 / 菜单 / 设置，含侧栏外壳、themeBoot 首屏脚本与路由守卫。",
  },
  {
    name: "nuxt",
    alias: "nuxt-admin",
    title: "Nuxt 4 后台",
    description:
      "注册 @tagjs/ui/nuxt，Tag* 与 core composables 自动导入；同样带 mock 登录与五个后台模块，SPA 产物可直接静态托管。",
  },
]);

const options = [
  {
    flag: "-t, --template <name>",
    text: "模板：blank | vue | nuxt，默认 blank（也接受别名）",
  },
  { flag: "--pm <name>", text: "包管理器：pnpm | npm | yarn | bun，默认自动检测；README 命令跟随" },
  { flag: "--no-install", text: "只生成文件，不安装依赖" },
  { flag: "--no-git", text: "不初始化 git 仓库（默认 git init + 首次提交）" },
  { flag: "--force", text: "目标目录非空时仍然生成" },
];

const faqs = [
  {
    title: "生成的项目锁定哪个 @tagjs 版本",
    text: "生成项目里的 `@tagjs/core` / `@tagjs/ui` 版本跟随框架的发布版本（而非 `@tagjs/cli` 自身），由 CLI 内置的 `FRAMEWORK_VERSION` 决定并随每次发布同步，确保脚手架不会指向不存在的依赖版本。",
  },
  {
    title: "为什么 @latest 装到的不是最新版本",
    text: "pnpm 11+ 默认开启 `minimumReleaseAge=1440`（1 天）供应链延迟：`@latest` 只会解析到发布满 24 小时的最新版。要立即用上新版，请显式加上版本号，如 `pnpm dlx @tagjs/cli@<version> init my-app`；或在 pnpm-workspace.yaml 里用 `minimumReleaseAgeExclude` 放行 @tagjs/*。",
  },
  {
    title: "可以在已有项目里用吗",
    text: "CLI 只负责新建项目。已有工程请按「快速开始」手动接入：安装依赖、注册 ui() 插件（Nuxt 注册模块）、引入样式入口，再调用 createTagTagApp。",
  },
  {
    title: "不用 pnpm 会怎样",
    text: "加上 --pm npm / yarn / bun 即可：安装命令、README 与脚本提示都会切换成对应包管理器；只有 pnpm 会额外生成 pnpm-workspace.yaml 放行安装脚本。",
  },
  {
    title: "目标目录非空 / 想生成到当前目录",
    text: "用 tagtag init . 在当前目录生成；目录非空时需要 --force。绝对路径与 .. 会被拒绝，只接受项目名、相对路径或 @scope/name。",
  },
];
</script>

<template>
  <PageTitle
    title="CLI 脚手架"
    description="一条命令生成可运行的 Vue 3 / Nuxt 4 后台：依赖、路由、主题、首屏脚本与 README 全部就位，再用 doctor 自检。"
    action-to="/docs/getting-started"
    action-label="下一节：快速开始"
  />

  <div class="mt-8 space-y-10">
    <Alert
      tone="info"
      title="推荐从这里开始"
      description="新项目不必手动抄接入步骤：CLI 生成的 main.ts 只有 6 行，配置、Pinia、主题、UI 插件与路由都由 createTagTagApp 装配，doctor 还能在 CI 里守住入口与依赖。"
    />

    <section class="docs-anchor space-y-4">
      <h2 class="text-xl font-semibold tracking-[-0.02em] text-highlighted sm:text-2xl">
        一键创建
      </h2>
      <p class="text-sm leading-relaxed text-muted">
        无需全局安装，用
        <code class="rounded-sm bg-elevated px-1 py-0.5 font-mono text-[0.9em]">pnpm dlx</code>
        （npm 用
        <code class="rounded-sm bg-elevated px-1 py-0.5 font-mono text-[0.9em]">npx</code>，yarn 用
        <code class="rounded-sm bg-elevated px-1 py-0.5 font-mono text-[0.9em]">yarn dlx</code
        >）直接运行。
        交互式会列出三个轻量模板；加
        <code class="rounded-sm bg-elevated px-1 py-0.5 font-mono text-[0.9em]">-t</code>
        跳过选择。默认安装依赖并初始化 git（<code
          class="rounded-sm bg-elevated px-1 py-0.5 font-mono text-[0.9em]"
          >main</code
        >
        分支）。
      </p>
      <CodeBlock :code="createCode" lang="bash" filename="terminal" />
      <p class="text-sm leading-relaxed text-muted">
        pnpm 11+ 默认
        <code class="rounded-sm bg-elevated px-1 py-0.5 font-mono text-[0.9em]"
          >minimumReleaseAge=1440</code
        >
        （1 天），<code class="rounded-sm bg-elevated px-1 py-0.5 font-mono text-[0.9em]"
          >@latest</code
        >
        只会解析到发布满 24 小时的最新版；要立即用上新版，请显式加上版本号，如
        <code class="rounded-sm bg-elevated px-1 py-0.5 font-mono text-[0.9em]"
          >pnpm dlx @tagjs/cli@&lt;version&gt; init my-app</code
        >。
      </p>
    </section>

    <section class="docs-anchor space-y-4">
      <h2 class="text-xl font-semibold tracking-[-0.02em] text-highlighted sm:text-2xl">
        三个轻量模板
      </h2>
      <p class="text-sm leading-relaxed text-muted">
        三个模板共用同一套运行时与样式入口，区别只在外壳与页面多少；别名可以让习惯旧命令的脚本继续工作。
      </p>
      <Grid :columns="1" :md="2" :gap="4">
        <DataPanel v-for="template in templates" :key="template.name" padding="md">
          <div class="flex items-center justify-between gap-2">
            <code class="rounded-sm bg-elevated px-1.5 py-0.5 font-mono text-xs text-primary">
              {{ template.name }}
            </code>
            <span class="text-12 text-dimmed">{{ template.alias }}</span>
          </div>
          <h3 class="mt-3 text-sm font-semibold text-highlighted">{{ template.title }}</h3>
          <p class="mt-1.5 text-sm leading-relaxed text-muted">{{ template.description }}</p>
        </DataPanel>
      </Grid>
    </section>

    <section class="docs-anchor space-y-4">
      <h2 class="text-xl font-semibold tracking-[-0.02em] text-highlighted sm:text-2xl">
        完整示例
      </h2>
      <p class="text-sm leading-relaxed text-muted">
        需要可直接改成业务代码的全量实例时，使用
        <code class="rounded-sm bg-elevated px-1 py-0.5 font-mono text-[0.9em]"
          >tagtag example</code
        >
        分别拉取与 <code>apps/admin</code> / <code>apps/nuxt</code> 同源的
        <code>examples/vue</code> /
        <code>examples/nuxt</code>，落盘后按目标项目名重写标题、配置与存储前缀；
        示例不打包进 CLI 发布包，默认拉取与框架版本一致的 Git 标签。
      </p>
      <CodeBlock :code="exampleCode" lang="bash" filename="terminal" />
    </section>

    <section class="docs-anchor space-y-4">
      <h2 class="text-xl font-semibold tracking-[-0.02em] text-highlighted sm:text-2xl">
        init 选项
      </h2>
      <div class="overflow-hidden rounded-none border border-default">
        <table class="w-full text-left text-sm">
          <thead class="bg-elevated/60 text-xs text-muted">
            <tr>
              <th class="px-4 py-2 font-medium">参数</th>
              <th class="px-4 py-2 font-medium">说明</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-default">
            <tr v-for="option in options" :key="option.flag">
              <td
                class="px-4 py-2.5 align-top font-mono text-xs text-highlighted whitespace-nowrap"
              >
                {{ option.flag }}
              </td>
              <td class="px-4 py-2.5 text-muted">{{ option.text }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="docs-anchor space-y-4">
      <h2 class="text-xl font-semibold tracking-[-0.02em] text-highlighted sm:text-2xl">
        生成的项目
      </h2>
      <p class="text-sm leading-relaxed text-muted">
        {{
          isNuxtMode
            ? "Nuxt 模板只有配置文件与 app/ 目录：模块负责 @nuxt/ui、Tag* 自动导入与主题脚本，业务侧不需要写运行时插件。"
            : "Vue 模板把装配收敛到 src/main.ts：路由表保持纯数据，页面与布局按目录放好，vite.config.ts 只注册一个 ui() 插件。"
        }}
      </p>
      <CodeBlock
        :code="structureCode"
        :code-nuxt="structureNuxtCode"
        lang="text"
        filename="my-admin"
      />
      <CodeBlock
        :code="mainCode"
        :code-nuxt="nuxtConfigCode"
        lang="ts"
        filename="src/main.ts"
        filename-nuxt="nuxt.config.ts"
      />
    </section>

    <section class="docs-anchor space-y-4">
      <h2 class="text-xl font-semibold tracking-[-0.02em] text-highlighted sm:text-2xl">
        doctor 自检
      </h2>
      <p class="text-sm leading-relaxed text-muted">
        生成后或接入完成后，用
        <code class="rounded-sm bg-elevated px-1 py-0.5 font-mono text-[0.9em]">tagtag doctor</code>
        检查 Node 与包管理器、依赖是否声明并安装、vite / nuxt
        配置是否注册插件、样式入口是否引入、入口文件是否完整，以及
        <code class="rounded-sm bg-elevated px-1 py-0.5 font-mono text-[0.9em]">@tagjs</code>
        包版本是否一致。有问题时打印清单并以退出码 1 结束；加
        <code class="rounded-sm bg-elevated px-1 py-0.5 font-mono text-[0.9em]">--json</code>
        输出结构化结果。
      </p>
      <CodeBlock :code="doctorCode" lang="bash" filename="terminal" />
      <CodeBlock :code="doctorIssuesCode" lang="bash" filename="terminal" />
      <CodeBlock code="tagtag doctor --json > doctor.json" lang="bash" filename="CI" />
    </section>

    <section class="rounded-none border border-default bg-default p-5">
      <h2 class="flex items-center gap-2 text-sm font-semibold text-highlighted">
        <UIcon name="i-lucide-badge-help" class="size-4 text-primary" />
        常见问题
      </h2>
      <div class="mt-3 divide-y divide-default">
        <details v-for="faq in faqs" :key="faq.title" class="group py-3">
          <summary
            class="flex cursor-pointer list-none items-center justify-between gap-3 rounded-none text-sm text-default [&::-webkit-details-marker]:hidden"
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

    <div class="flex flex-wrap gap-2">
      <UButton to="/docs/getting-started" label="手动接入步骤" icon="i-lucide-book-open" />
      <UButton
        to="/docs/skills"
        color="neutral"
        variant="soft"
        label="Skills"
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
  </div>
</template>
