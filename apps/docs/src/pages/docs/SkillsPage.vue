<script setup lang="ts">
import { Alert, DataPanel, Grid } from "@tagjs/ui";
import CodeBlock from "@/components/CodeBlock.vue";
import PageTitle from "@/components/PageTitle.vue";

const skills = [
  {
    name: "tagjs-integrate",
    title: "接入",
    ask: "装不上、U* 不解析、Nuxt 模块怎么配",
    description:
      "在 Vite + Vue 3 或 Nuxt 4 工程中安装 @tagjs/ui、注册插件 / 模块、引入样式入口，并排查 U* 未解析、重复 Nuxt UI 插件、深色闪白等问题。",
  },
  {
    name: "tagjs-app-config",
    title: "应用配置",
    ask: "鉴权、菜单、路由、主题预设怎么接",
    description:
      "配置 createTagTagApp / createTagTag：应用名、存储前缀、演示模式、API 前缀、鉴权与菜单适配器、路由、固定标签与 Nuxt tagtag 选项。",
  },
  {
    name: "tagjs-ui-usage",
    title: "组件用法",
    ask: "写列表页、表单、权限与空态",
    description:
      "用 AppShell、PageShell、DataTable、useListPage、表单、反馈与权限组件搭建后台 / 门户页面，遵循语义令牌与槽位覆写约定。",
  },
];

const modules = [
  {
    skill: "tagjs-integrate",
    label: "接入",
    items: [
      {
        file: "references/cli.md",
        text: "CLI 脚手架：tagtag init 模板 / 参数 / 别名、tagtag doctor 自检",
      },
      {
        file: "references/vite.md",
        text: "Vite + Vue 3：插件入口、ui() 选项、createTagTagApp、手工装配、样式",
      },
      { file: "references/nuxt.md", text: "Nuxt 4：模块选项、css 与 @source、运行时插件、i18n" },
      {
        file: "references/troubleshooting.md",
        text: "排错：U* 未解析、重复插件、主题闪烁、版本延迟、401 循环",
      },
    ],
  },
  {
    skill: "tagjs-app-config",
    label: "应用配置",
    items: [
      {
        file: "references/runtime.md",
        text: "运行时上下文、config 字段、HTTP、message、i18n、persisted、useRequest / useForm",
      },
      {
        file: "references/auth-menu.md",
        text: "useAuthStore、鉴权适配器、usePermission / v-permission / Can、菜单 Store、createTagTagRouter",
      },
      {
        file: "references/theme-tabs.md",
        text: "useThemeStore、预设与令牌、createThemeBootScript、标签页 Store",
      },
    ],
  },
  {
    skill: "tagjs-ui-usage",
    label: "组件用法",
    items: [
      {
        file: "references/recipes.md",
        text: "端到端配方：路由 → 取数 → 列表页 → 详情 / 新增 / 删除 → 权限 → 自检",
      },
      {
        file: "references/page-design.md",
        text: "PageShell、PageHeader、PageTabs、ToolbarBand、DataPanel、StatStrip、EmptyState、Descriptions",
      },
      {
        file: "references/data-table.md",
        text: "DataTable、TablePagination、useListPage、useServerTable、useSearchState",
      },
      {
        file: "references/form.md",
        text: "Form、FormItem、FormDialog、SearchForm、SchemaForm 与专用输入",
      },
      {
        file: "references/feedback.md",
        text: "Alert、Dialog、Drawer、ConfirmDialog、Popconfirm、Result、message",
      },
      {
        file: "references/data-display.md",
        text: "Tree、Timeline、Steps、Statistic、CountTo、Progress、JsonViewer、QrCode、Chart",
      },
      {
        file: "references/shell-layout.md",
        text: "AppShell、AppLauncher、ShellUserMenu、NotificationBell、useShellLayout",
      },
      {
        file: "references/layout-nav.md",
        text: "Stack、Grid、SplitPane、ScrollArea、Affix、BackTop、Watermark、AuthLayout、Breadcrumb、NavMenu",
      },
      { file: "references/permission.md", text: "Can、v-permission、usePermission" },
    ],
  },
];

const skillsCliCode = `# 交互式选择技能
npx skills add tagtag-dev/ui

# 指定技能与 agent
npx skills add tagtag-dev/ui --skill tagjs-ui-usage -a claude-code

# 安装到用户级，所有项目可用
npx skills add tagtag-dev/ui -g`;

const workbuddyCode = `# 用户级：所有项目可用
mkdir -p ~/.workbuddy/skills
cp -R skills/tagjs-integrate ~/.workbuddy/skills/

# 项目级：仅当前仓库可用
mkdir -p .workbuddy/skills
cp -R skills/tagjs-ui-usage .workbuddy/skills/`;

const claudeCode = `mkdir -p ~/.claude/skills
cp -R skills/tagjs-app-config ~/.claude/skills/`;

const degitCode = `npx degit tagtag-dev/ui/skills/tagjs-integrate ~/.workbuddy/skills/tagjs-integrate
npx degit tagtag-dev/ui/skills/tagjs-app-config ~/.workbuddy/skills/tagjs-app-config
npx degit tagtag-dev/ui/skills/tagjs-ui-usage ~/.workbuddy/skills/tagjs-ui-usage`;

const treeCode = `skills/
├── README.md
└── <skill-name>/
    ├── SKILL.md            # 必需：YAML frontmatter + 概览与模块映射
    ├── references/         # 按模块拆分的详细文档（按需加载）
    │   └── <module>.md
    ├── scripts/            # 可选：可执行脚本
    └── assets/             # 可选：输出用模板 / 资源`;
</script>

<template>
  <PageTitle
    title="Skills"
    description="安装 TAGTAG UI 的 Skills，让 AI 编程助手掌握组件、主题与页面开发知识。"
    action-to="/docs/architecture"
    action-label="下一节：架构与约定"
  />

  <div class="mt-8 space-y-10">
    <Alert
      tone="info"
      title="按模块按需加载"
      description="每个技能的 SKILL.md 只保留概览与模块映射，细节拆分到 references/。AI 命中任务时先读映射表，再按需要加载对应模块，避免整份文档占用上下文。"
    />

    <section class="docs-anchor space-y-4">
      <h2 class="text-xl font-semibold tracking-[-0.02em] text-highlighted sm:text-2xl">
        什么是 Skills
      </h2>
      <p class="text-sm leading-relaxed text-muted">
        Skills 是结构化的知识文件，为 AI 编程助手提供库、框架或代码库的上下文。与提供实时工具调用的
        MCP 不同，Skills 会直接加载进对话上下文，助手在整个会话中都能引用。
      </p>
      <p class="text-sm leading-relaxed text-muted">
        TAGTAG UI 提供三个 Skills，覆盖接入、应用配置与页面开发。每个 Skill 的
        <code class="rounded-sm bg-elevated px-1 py-0.5 font-mono text-[0.9em]">SKILL.md</code>
        只保留概览与模块映射，长篇资料放在
        <code class="rounded-sm bg-elevated px-1 py-0.5 font-mono text-[0.9em]">references/</code>
        由助手按任务加载。
      </p>
    </section>

    <section class="docs-anchor space-y-4">
      <h2 class="text-xl font-semibold tracking-[-0.02em] text-highlighted sm:text-2xl">
        三个技能
      </h2>
      <Grid :columns="1" :md="3" :gap="4">
        <DataPanel v-for="skill in skills" :key="skill.name" padding="md">
          <code class="rounded-sm bg-elevated px-1.5 py-0.5 font-mono text-xs text-primary">
            {{ skill.name }}
          </code>
          <h3 class="mt-3 text-sm font-semibold text-highlighted">{{ skill.title }}</h3>
          <p class="mt-1.5 text-sm leading-relaxed text-muted">{{ skill.description }}</p>
        </DataPanel>
      </Grid>
    </section>

    <section class="docs-anchor space-y-4">
      <h2 class="text-xl font-semibold tracking-[-0.02em] text-highlighted sm:text-2xl">用法</h2>
      <p class="text-sm leading-relaxed text-muted">
        安装后开启新会话，助手会在匹配任务时自动加载对应 Skill；也可以显式点名，例如「用
        tagjs-ui-usage 帮我写一个用户列表页」。
      </p>
      <ul class="grid gap-2 sm:grid-cols-3">
        <li
          v-for="skill in skills"
          :key="skill.name"
          class="rounded-none border border-default bg-default p-3"
        >
          <code class="font-mono text-xs text-primary">{{ skill.name }}</code>
          <p class="mt-1 text-xs leading-relaxed text-muted">{{ skill.ask }}</p>
        </li>
      </ul>
    </section>

    <section class="docs-anchor space-y-4">
      <h2 class="text-xl font-semibold tracking-[-0.02em] text-highlighted sm:text-2xl">安装</h2>
      <h3 class="pt-2 text-sm font-semibold text-highlighted">Skills CLI</h3>
      <p class="text-sm leading-relaxed text-muted">
        用
        <a
          href="https://skills.sh"
          target="_blank"
          rel="noopener noreferrer"
          class="font-medium text-primary hover:underline"
          >skills</a
        >
        CLI 安装最省事，它支持 Cursor、Claude Code、Codex 等 agent：从仓库的
        <code class="rounded-sm bg-elevated px-1 py-0.5 font-mono text-[0.9em]">skills/</code>
        目录读取技能并写入所选 agent 的目录。仓库包含三个技能，安装后按需点名其中一个即可；用
        <code class="rounded-sm bg-elevated px-1 py-0.5 font-mono text-[0.9em]"
          >npx skills list</code
        >
        查看、<code class="rounded-sm bg-elevated px-1 py-0.5 font-mono text-[0.9em]"
          >npx skills update</code
        >
        更新。
      </p>
      <CodeBlock :code="skillsCliCode" lang="bash" filename="terminal" />
      <h3 class="pt-2 text-sm font-semibold text-highlighted">WorkBuddy</h3>
      <p class="text-sm leading-relaxed text-muted">
        也可以手动复制：技能目录放到工具约定的 skills 路径，文件夹名保持与技能
        <code class="rounded-sm bg-elevated px-1 py-0.5 font-mono text-[0.9em]">name</code>
        一致。
      </p>
      <CodeBlock :code="workbuddyCode" lang="bash" filename="terminal" />
      <h3 class="pt-2 text-sm font-semibold text-highlighted">Claude Code</h3>
      <CodeBlock :code="claudeCode" lang="bash" filename="terminal" />
      <h3 class="pt-2 text-sm font-semibold text-highlighted">直接从 GitHub 下载</h3>
      <CodeBlock :code="degitCode" lang="bash" filename="terminal" />
    </section>

    <section class="docs-anchor space-y-4">
      <h2 class="text-xl font-semibold tracking-[-0.02em] text-highlighted sm:text-2xl">
        模块划分
      </h2>
      <p class="text-sm leading-relaxed text-muted">
        三个技能共 16 个模块文件，各自聚焦一组 API 与示例。SKILL.md
        里的模块表与下表一致，新增模块时两处同步。
      </p>
      <div v-for="group in modules" :key="group.skill" class="space-y-2">
        <h3 class="flex items-baseline gap-2 text-sm font-semibold text-highlighted">
          {{ group.skill }}
          <span class="text-12 font-normal text-dimmed">{{ group.label }}</span>
        </h3>
        <div class="overflow-hidden rounded-none border border-default">
          <table class="w-full text-left text-sm">
            <thead class="bg-elevated/60 text-xs text-muted">
              <tr>
                <th class="px-4 py-2 font-medium">参考文件</th>
                <th class="px-4 py-2 font-medium">覆盖内容</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-default">
              <tr v-for="item in group.items" :key="item.file">
                <td
                  class="px-4 py-2.5 align-top font-mono text-xs whitespace-nowrap text-highlighted"
                >
                  {{ item.file }}
                </td>
                <td class="px-4 py-2.5 text-muted">{{ item.text }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <section class="docs-anchor space-y-4">
      <h2 class="text-xl font-semibold tracking-[-0.02em] text-highlighted sm:text-2xl">
        目录约定
      </h2>
      <p class="text-sm leading-relaxed text-muted">
        新增技能时在
        <code class="rounded-sm bg-elevated px-1 py-0.5 font-mono text-[0.9em]">skills/</code>
        下创建同名文件夹，<code class="rounded-sm bg-elevated px-1 py-0.5 font-mono text-[0.9em]"
          >description</code
        >
        同时写清「做什么」与「什么时候用」，长篇资料放进
        <code class="rounded-sm bg-elevated px-1 py-0.5 font-mono text-[0.9em]">references/</code>
        并在模块表登记。源码见
        <a
          href="https://github.com/tagtag-dev/ui/tree/main/skills"
          target="_blank"
          rel="noopener noreferrer"
          class="font-medium text-primary hover:underline"
          >GitHub 上的 skills/</a
        >。
      </p>
      <CodeBlock :code="treeCode" lang="text" filename="skills" />
    </section>

    <div class="flex flex-wrap gap-2">
      <UButton to="/docs/getting-started" label="快速开始" icon="i-lucide-rocket" />
      <UButton
        to="/docs/components/design-system"
        color="neutral"
        variant="soft"
        label="设计系统"
        icon="i-lucide-panels-top-left"
      />
    </div>
  </div>
</template>
