<script setup lang="ts">
import { ref } from "vue";
import {
  AppLauncher,
  BrandMark,
  BrandTile,
  Can,
  NotificationBell,
  ShellNavList,
  ShellSearchPanel,
  ShellUserMenu,
  ThemeSettingsButton,
  UserAvatar,
  type CommandPaletteGroup,
  type CommandPaletteItem,
  type DropdownMenuItem,
  type ShellNavSection,
  type TagTagModule,
} from "@tagtag/ui";
import ApiTable from "@/components/ApiTable.vue";
import DemoCard from "@/components/DemoCard.vue";
import DocsCallout from "@/components/DocsCallout.vue";
import DocsSection from "@/components/DocsSection.vue";
import PageTitle from "@/components/PageTitle.vue";
import { vueSfc } from "@/lib/snippet";

const apps: TagTagModule[] = [
  {
    key: "dashboard",
    label: "数据看板",
    icon: "i-lucide-layout-dashboard",
    description: "指标与趋势",
    entry: "/docs",
  },
  {
    key: "users",
    label: "用户管理",
    icon: "i-lucide-users",
    description: "账号与组织",
    entry: "/docs",
  },
];

const launcherOpen = ref(false);
const searchOpen = ref(false);

const userItems: DropdownMenuItem[] = [
  { label: "个人资料", icon: "i-lucide-user-round" },
  { label: "账号设置", icon: "i-lucide-settings-2" },
];

const searchGroups: CommandPaletteGroup<CommandPaletteItem>[] = [
  {
    id: "pages",
    label: "页面",
    items: [
      { id: "dashboard", label: "数据看板", icon: "i-lucide-layout-dashboard" },
      { id: "users", label: "用户管理", icon: "i-lucide-users" },
    ],
  },
];

const navSections: ShellNavSection[] = [
  {
    key: "demo",
    title: "多级导航",
    items: [
      { label: "数据看板", to: "/docs", icon: "i-lucide-layout-dashboard" },
      {
        label: "身份与权限",
        to: "",
        icon: "i-lucide-shield",
        children: [
          { label: "用户管理", to: "/docs/components/shell", icon: "i-lucide-users" },
          {
            label: "角色权限",
            to: "",
            icon: "i-lucide-network",
            children: [
              { label: "角色列表", to: "/docs/architecture", icon: "i-lucide-shield" },
              { label: "组织架构", to: "/docs/roadmap", icon: "i-lucide-network" },
            ],
          },
        ],
      },
    ],
  },
];
const navActive = (to: string): boolean => to === "/docs/components/shell";

const avatarCode = vueSfc(
  `<UserAvatar id="lin" name="林可" size="sm" />
<UserAvatar id="zhou" name="周然" size="md" />
<UserAvatar id="chen" name="陈默" size="lg" />
<UserAvatar id="lin" name="林可" src="/avatar-lin.svg" size="md" labelled />`,
  `import { UserAvatar } from "@tagtag/ui";`,
);

const brandCode = vueSfc(
  `<span class="grid size-10 place-items-center rounded-xl bg-primary text-white">
  <BrandMark class="size-5" />
</span>
<BrandMark class="size-8" />`,
  `import { BrandMark } from "@tagtag/ui";`,
);

const brandTileCode = vueSfc(
  `<BrandTile size="sm" />
<BrandTile size="md" />
<BrandTile size="md" :lift="false" />`,
  `import { BrandTile } from "@tagtag/ui";`,
);

const notifItems = [
  {
    id: "welcome",
    title: "欢迎使用 TagTag Framework",
    description: "从左侧导航开始探索企业级后台。",
    icon: "i-lucide-sparkles",
    category: "system",
  },
  {
    id: "inspect",
    title: "系统巡检已完成",
    description: "所有服务运行正常。",
    icon: "i-lucide-shield-check",
    category: "task",
  },
];

const notifCode = vueSfc(
  `<NotificationBell :items="notifItems" />`,
  `import { NotificationBell } from "@tagtag/ui";

const notifItems = [
  {
    id: "welcome",
    title: "欢迎使用 TagTag Framework",
    description: "从左侧导航开始探索企业级后台。",
    icon: "i-lucide-sparkles",
    category: "system",
  },
  {
    id: "inspect",
    title: "系统巡检已完成",
    description: "所有服务运行正常。",
    icon: "i-lucide-shield-check",
    category: "task",
  },
];`,
);

const searchCode = vueSfc(
  `<UButton label="打开搜索" icon="i-lucide-search" @click="open = true" />
<ShellSearchPanel v-model:open="open" :groups="groups" placeholder="搜索页面..." />`,
  `import { ref } from "vue";
import {
  ShellSearchPanel,
  type CommandPaletteGroup,
  type CommandPaletteItem,
} from "@tagtag/ui";

const open = ref(false);
const groups: CommandPaletteGroup<CommandPaletteItem>[] = [
  {
    id: "pages",
    label: "页面",
    items: [
      { id: "dashboard", label: "数据看板", icon: "i-lucide-layout-dashboard" },
      { id: "users", label: "用户管理", icon: "i-lucide-users" },
    ],
  },
];`,
);

const launcherCode = vueSfc(
  `<AppLauncher v-model:open="open" :apps="apps" active-key="dashboard">
  <template #trigger>
    <UButton label="应用" icon="i-lucide-layout-grid" color="neutral" variant="soft" />
  </template>
</AppLauncher>`,
  `import { ref } from "vue";
import { AppLauncher, type TagTagModule } from "@tagtag/ui";

const open = ref(false);
const apps: TagTagModule[] = [
  {
    key: "dashboard",
    label: "数据看板",
    icon: "i-lucide-layout-dashboard",
    description: "指标与趋势",
    entry: "/docs",
  },
  {
    key: "users",
    label: "用户管理",
    icon: "i-lucide-users",
    description: "账号与组织",
    entry: "/docs",
  },
];`,
);

const userMenuCode = vueSfc(
  `<ShellUserMenu :items="items" name="林可" username="lin" role="管理员" />`,
  `import { ShellUserMenu, type DropdownMenuItem } from "@tagtag/ui";

const items: DropdownMenuItem[] = [
  { label: "个人资料", icon: "i-lucide-user-round" },
  { label: "账号设置", icon: "i-lucide-settings-2" },
];`,
);

const navListCode = vueSfc(
  `<ShellNavList :sections="sections" :active="(to) => to === current" />`,
  `import { ShellNavList, type ShellNavSection } from "@tagtag/ui";

const current = "/docs/components/shell";
const sections: ShellNavSection[] = [
  {
    key: "demo",
    title: "多级导航",
    items: [
      { label: "数据看板", to: "/docs", icon: "i-lucide-layout-dashboard" },
      {
        label: "身份与权限",
        to: "",
        icon: "i-lucide-shield",
        children: [
          { label: "用户管理", to: "/docs/components/shell", icon: "i-lucide-users" },
          { label: "角色列表", to: "/docs/architecture", icon: "i-lucide-shield" },
        ],
      },
    ],
  },
];`,
);

const themeButtonCode = vueSfc(
  `<ThemeSettingsButton />`,
  `import { ThemeSettingsButton } from "@tagtag/ui";`,
);

const canCode = vueSfc(
  `<Can permission="user:read">
  <UBadge label="具备 user:read 权限" color="success" variant="soft" />
  <template #fallback>
    <UBadge label="缺少 user:read 权限" color="neutral" variant="soft" />
  </template>
</Can>`,
  `import { Can } from "@tagtag/ui";`,
);

const apiRows = [
  { prop: "apps", type: "TagTagModule[]", description: "启动器展示的应用列表；entry 为跳转地址。" },
  { prop: "active-key", type: "string", description: "当前应用键，用于高亮。" },
  {
    prop: "groups",
    type: "CommandPaletteGroup<CommandPaletteItem>[]",
    description: "搜索面板的分组结果，由应用侧拼好传入。",
  },
  {
    prop: "sections",
    type: "ShellNavSection[]",
    description: "侧栏导航分组，支持任意层级 children。",
  },
  { prop: "items", type: "DropdownMenuItem[]", description: "用户菜单项。" },
  {
    prop: "items（通知）",
    type: "NotificationInput[]",
    description:
      "NotificationBell 的通知数据；不传则只显示 store 中已有消息，组件不会注入演示数据。",
  },
  {
    prop: "permission",
    type: "string | string[]",
    description: "Can 的权限判定依据，命中才渲染默认插槽。",
  },
  {
    prop: "reverse",
    type: "boolean",
    default: "false",
    description: "Can 反向判定：缺少权限时渲染默认插槽。",
  },
];

const related = [
  {
    label: "布局与导航：基础导航",
    to: "/docs/components/layout",
    icon: "i-lucide-layout-dashboard",
  },
  { label: "架构：应用启动顺序", to: "/docs/architecture", icon: "i-lucide-network" },
  { label: "主题与令牌：外观设置", to: "/docs/theming", icon: "i-lucide-palette" },
];
</script>

<template>
  <PageTitle
    title="外壳与权限"
    description="品牌、头像、通知、启动器、搜索、导航、主题设置与权限占位；组合起来就是一套完整的企业级后台外壳。"
    action-to="/docs/architecture"
    action-label="下一节：架构与约定"
  />

  <div class="mt-8 space-y-12">
    <DocsSection
      title="概述"
      description="外壳组件不负责业务数据，只提供稳定的插槽与布局位置。应用侧把用户、权限、通知与应用列表准备好后传入，外壳负责一致的外观与交互。"
    >
      <div class="grid gap-4 lg:grid-cols-2">
        <DocsCallout title="组合顺序" tone="info">
          <ul class="list-disc space-y-1 pl-4">
            <li>侧栏：BrandMark + ShellNavList + ShellUserMenu。</li>
            <li>顶栏：AppLauncher + ShellSearchPanel + NotificationBell + ThemeSettingsButton。</li>
            <li>内容区：PageShell + 业务组件；权限点用 Can 包裹。</li>
          </ul>
        </DocsCallout>
        <DocsCallout title="边界" tone="warning">
          <ul class="list-disc space-y-1 pl-4">
            <li>通知数据、搜索结果与权限判定都由宿主提供，组件不内置请求。</li>
            <li>不要在组件内部持久化用户偏好，主题状态统一走主题 Store。</li>
            <li>外壳布局是示例组合，实际应用可按业务调整顺序。</li>
          </ul>
        </DocsCallout>
      </div>
      <DocsCallout title="与文档站同源" tone="neutral">
        本站的顶栏搜索、左侧导航、用户菜单与主题按钮都直接使用这些组件，
        因此示例中的行为与真实外壳一致。
      </DocsCallout>
    </DocsSection>

    <DocsSection
      title="身份与品牌"
      description="头像用身份键派生稳定色相与首字，避免每次渲染颜色跳变；品牌标记直接渲染吉祥物素材，色彩固定不随主题变化。"
    >
      <DemoCard
        title="UserAvatar 用户头像"
        description="传 src 显示头像图片，缺失或加载失败时自动回退到按身份键派生的色相 + 首字，三种尺寸，可选显示姓名。"
        :code="avatarCode"
        lang="vue"
        filename="AvatarDemo.vue"
      >
        <div class="flex flex-wrap items-center gap-4">
          <UserAvatar id="lin" name="林可" size="sm" />
          <UserAvatar id="zhou" name="周然" size="md" />
          <UserAvatar id="chen" name="陈默" size="lg" />
          <UserAvatar id="lin" name="林可" src="/avatar-lin.svg" size="md" labelled />
        </div>
      </DemoCard>

      <DemoCard
        title="BrandMark 品牌标记"
        description="渲染 tagtag-mascot.svg 吉祥物，无外边距，可放进品牌砖或单独使用。"
        :code="brandCode"
        lang="vue"
        filename="BrandMarkDemo.vue"
      >
        <div class="flex items-center gap-4">
          <span class="grid size-10 place-items-center rounded-xl bg-primary text-white">
            <BrandMark class="size-5" />
          </span>
          <BrandMark class="size-8 text-primary" />
        </div>
      </DemoCard>

      <DemoCard
        title="BrandTile 品牌砖"
        description="吉祥物铺满容器，不套底色与内边距，两种尺寸，可选轻投影；外壳的移动顶栏、侧栏与抽屉共用。"
        :code="brandTileCode"
        lang="vue"
        filename="BrandTileDemo.vue"
      >
        <div class="flex items-center gap-4">
          <BrandTile size="sm" />
          <BrandTile size="md" />
          <BrandTile size="md" :lift="false" />
        </div>
      </DemoCard>
    </DocsSection>

    <DocsSection
      title="通知与搜索"
      description="通知铃与全局搜索是外壳里使用频率最高的两个入口。它们只负责呈现与选择，数据与跳转由应用侧接入。"
    >
      <DemoCard
        title="NotificationBell 通知铃"
        description="未读角标、分类筛选与已读操作，数据由应用侧接入。"
        :code="notifCode"
        lang="vue"
        filename="NotificationDemo.vue"
      >
        <NotificationBell :items="notifItems" />
      </DemoCard>

      <DemoCard
        title="ShellSearchPanel 全局搜索"
        description="Modal + Palette，搜索分组由外壳拼好传入；文档站顶部搜索也复用它。"
        :code="searchCode"
        lang="vue"
        filename="SearchDemo.vue"
      >
        <UButton
          label="打开搜索"
          icon="i-lucide-search"
          color="neutral"
          variant="soft"
          @click="searchOpen = true"
        />
        <ShellSearchPanel
          v-model:open="searchOpen"
          :groups="searchGroups"
          placeholder="搜索页面..."
        />
      </DemoCard>
    </DocsSection>

    <DocsSection
      title="应用与导航"
      description="应用启动器负责跨模块跳转，用户菜单收纳账号级操作，侧栏导航承载当前模块的层级结构。三者共享同一套图标与选中态。"
    >
      <DemoCard
        title="AppLauncher 应用启动器"
        description="点击触发，在锚点处浮出九宫格面板；通过 #trigger 自定义触发节点。"
        :code="launcherCode"
        lang="vue"
        filename="LauncherDemo.vue"
      >
        <AppLauncher v-model:open="launcherOpen" :apps="apps" active-key="dashboard">
          <template #trigger>
            <UButton label="应用" icon="i-lucide-layout-grid" color="neutral" variant="soft" />
          </template>
        </AppLauncher>
      </DemoCard>

      <DemoCard
        title="ShellUserMenu 用户菜单"
        description="侧栏底部共用，折叠态只留头像。"
        :code="userMenuCode"
        lang="vue"
        filename="UserMenuDemo.vue"
      >
        <div class="max-w-xs rounded-lg border border-default p-2">
          <ShellUserMenu :items="userItems" name="林可" username="lin" role="管理员" />
        </div>
      </DemoCard>

      <DemoCard
        title="ShellNavList 侧栏导航"
        description="支持任意层级分组，展开态与折叠态共用；文档站左侧目录也是它。"
        :code="navListCode"
        lang="vue"
        filename="NavListDemo.vue"
      >
        <div class="max-w-xs rounded-lg border border-default p-2">
          <ShellNavList :sections="navSections" :active="navActive" />
        </div>
      </DemoCard>
    </DocsSection>

    <DocsSection
      title="主题与权限"
      description="主题按钮打开外观设置浮层，权限占位在命中时渲染内容、否则渲染 fallback。两者都不产生额外的布局节点，方便放进任意工具栏。"
    >
      <DemoCard
        title="ThemeSettingsButton 主题设置"
        description="顶栏锚点浮层：外观 / 界面 / 侧栏，和主题与令牌一节的设置面板同源。"
        :code="themeButtonCode"
        lang="vue"
        filename="ThemeButtonDemo.vue"
      >
        <ThemeSettingsButton />
      </DemoCard>

      <DemoCard
        title="Can 权限占位"
        description="命中时渲染默认插槽，否则渲染 fallback，不产生自有节点。"
        :code="canCode"
        lang="vue"
        filename="CanDemo.vue"
      >
        <div class="flex flex-wrap items-center gap-4 text-sm">
          <Can permission="user:read">
            <UBadge label="具备 user:read 权限" color="success" variant="soft" />
            <template #fallback>
              <UBadge label="缺少 user:read 权限" color="neutral" variant="soft" />
            </template>
          </Can>
          <Can permission="user:read" reverse>
            <UBadge label="反向：缺少 user:read" color="warning" variant="soft" />
            <template #fallback>
              <UBadge label="反向：具备 user:read" color="success" variant="soft" />
            </template>
          </Can>
        </div>
      </DemoCard>
    </DocsSection>

    <DocsSection
      title="API 参考"
      description="以下为外壳组件的常用属性；权限判定逻辑通过 configureTagTag 注入，不在组件内硬编码。"
    >
      <ApiTable title="常用属性" :rows="apiRows" />
    </DocsSection>

    <DocsSection title="无障碍与键盘">
      <div class="docs-prose space-y-3">
        <p>
          外壳是页面中重复出现最多的交互区域，必须保证键盘可达：启动器、通知、用户菜单与主题按钮
          都是原生按钮语义，图标不单独承载名称。
        </p>
        <ul class="list-disc space-y-1 pl-5">
          <li>搜索面板打开后焦点进入输入框，<kbd>Esc</kbd> 关闭，方向键切换结果。</li>
          <li>侧栏导航用 <code>aria-current</code> 标记当前页，折叠状态通过按钮的展开属性表达。</li>
          <li>通知铃的未读数量不只靠红点，读屏文本会说明具体条数。</li>
          <li>权限占位不渲染时不会留下空节点或可聚焦元素。</li>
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
