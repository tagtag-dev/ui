<script setup lang="ts">
import { ref } from "vue";
import type { CommandPaletteGroup, CommandPaletteItem, DropdownMenuItem } from "@tagjs/ui";
import {
  AppLauncher,
  BrandMark,
  BrandTile,
  Can,
  CommandPalette,
  NotificationBell,
  ShellNavList,
  ShellSearchPanel,
  ShellUserMenu,
  ThemeSettingsButton,
  UserAvatar,
  type ShellNavSection,
  type ShellUserPanelItem,
  type TagTagModule,
} from "@tagjs/ui";
import type { NotificationInput } from "@tagjs/core";
import GallerySection from "./GallerySection.vue";

const apps: TagTagModule[] = [
  {
    key: "dashboard",
    label: "数据看板",
    icon: "i-lucide-layout-dashboard",
    description: "指标与趋势",
    entry: "/admin/dashboard",
  },
  {
    key: "users",
    label: "用户管理",
    icon: "i-lucide-users",
    description: "账号与组织",
    entry: "/admin/users",
  },
];
const launcherOpen = ref(false);
const searchOpen = ref(false);
const commandOpen = ref(false);
const commandTerm = ref("");
const lastCommand = ref("");

const notifItems: NotificationInput[] = [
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

const userItems: DropdownMenuItem[] = [
  { label: "个人资料", icon: "i-lucide-user-round" },
  { label: "账号设置", icon: "i-lucide-settings-2" },
];

const panelItems: ShellUserPanelItem[] = [
  {
    label: "个人资料",
    description: "查看和编辑个人信息",
    icon: "i-lucide-user-round",
    to: "/admin/profile",
  },
  {
    label: "系统设置",
    description: "配置系统偏好",
    icon: "i-lucide-settings-2",
    to: "/admin/settings",
  },
  {
    label: "前往工作台",
    description: "返回门户首页",
    icon: "i-lucide-layout-dashboard",
    to: "/portal",
  },
  {
    label: "组件示例",
    description: "浏览设计系统",
    icon: "i-lucide-blocks",
    to: "/admin/components/design-system",
  },
];

const panelLogout: ShellUserPanelItem = {
  label: "退出登录",
  description: "安全退出系统",
  icon: "i-lucide-log-out",
};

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
      { label: "数据看板", to: "/admin/dashboard", icon: "i-lucide-layout-dashboard" },
      {
        label: "身份与权限",
        to: "",
        icon: "i-lucide-shield",
        children: [
          { label: "用户管理", to: "/admin/users", icon: "i-lucide-users" },
          {
            label: "角色权限",
            to: "",
            icon: "i-lucide-network",
            children: [
              { label: "角色列表", to: "/admin/roles", icon: "i-lucide-shield" },
              { label: "组织架构", to: "/admin/departments", icon: "i-lucide-network" },
            ],
          },
        ],
      },
    ],
  },
];
const navActive = (to: string): boolean => to === "/admin/users";
</script>

<template>
  <div class="space-y-5">
    <GallerySection
      title="UserAvatar 用户头像"
      description="按身份键派生色相 + 首字，支持图片并在加载失败时回退，三种尺寸。"
    >
      <div class="flex items-center gap-4">
        <UserAvatar id="lin" name="林可" size="sm" />
        <UserAvatar id="zhou" name="周然" size="md" />
        <UserAvatar id="chen" name="陈默" size="lg" />
        <UserAvatar id="lin" name="林可" src="/avatar-lin.svg" size="md" labelled />
      </div>
    </GallerySection>

    <GallerySection
      title="BrandMark 品牌标记"
      description="渲染 tagtag-mascot.svg 吉祥物，颜色跟随主色与明暗模式，可放进品牌砖或单独使用。"
    >
      <div class="flex items-center gap-4">
        <span class="grid size-10 place-items-center rounded-xl bg-primary text-inverted">
          <BrandMark class="size-5" />
        </span>
        <BrandMark class="size-8" />
      </div>
    </GallerySection>

    <GallerySection
      title="BrandTile 品牌砖"
      description="吉祥物直接铺满、不套底色，供外壳的移动顶栏 / 侧栏 / 抽屉复用；仅尺寸与轻投影两档差异。"
    >
      <div class="flex items-center gap-4">
        <BrandTile size="sm" />
        <BrandTile size="md" />
        <BrandTile size="md" :lift="false" />
      </div>
    </GallerySection>

    <GallerySection title="NotificationBell 通知铃" description="未读角标、分类筛选与已读操作。">
      <NotificationBell :items="notifItems" />
    </GallerySection>

    <GallerySection title="AppLauncher 应用启动器" description="点击触发，在锚点处浮出九宫格面板。">
      <AppLauncher v-model:open="launcherOpen" :apps="apps" active-key="dashboard">
        <template #trigger>
          <UButton label="应用" icon="i-lucide-layout-grid" color="neutral" variant="soft" />
        </template>
      </AppLauncher>
    </GallerySection>

    <GallerySection
      title="ShellSearchPanel 全局搜索"
      description="Modal + Palette，搜索分组由外壳拼好传入。"
    >
      <UButton
        label="打开搜索"
        icon="i-lucide-search"
        color="neutral"
        variant="soft"
        @click="searchOpen = true"
      />
      <ShellSearchPanel v-model:open="searchOpen" :groups="searchGroups" />
    </GallerySection>

    <GallerySection
      title="CommandPalette 命令面板"
      description="UDashboardSearch 的独立封装，不依赖外壳；支持 v-model:open、v-model:search-term 与 select 事件。"
    >
      <div class="flex flex-wrap items-center gap-3">
        <UButton
          label="打开命令面板"
          icon="i-lucide-terminal"
          color="neutral"
          variant="soft"
          @click="commandOpen = true"
        />
        <span class="text-xs text-dimmed">最近选择：{{ lastCommand || "（未选择）" }}</span>
      </div>
      <CommandPalette
        v-model:open="commandOpen"
        v-model:search-term="commandTerm"
        :groups="searchGroups"
        title="命令面板"
        description="搜索页面与操作"
        @select="lastCommand = $event.label ?? ''"
      />
    </GallerySection>

    <GallerySection title="ShellUserMenu 用户菜单" description="侧栏底部共用，折叠态只留头像。">
      <div class="max-w-xs rounded-lg border border-default p-2">
        <ShellUserMenu :items="userItems" name="林可" username="lin" role="管理员" />
      </div>
    </GallerySection>

    <GallerySection
      title="ShellUserMenu · 账户面板"
      description="variant=panel：身份头 + 2 列快捷入口 + 退出与品牌页脚。"
    >
      <div class="max-w-xs">
        <ShellUserMenu
          variant="panel"
          name="管理员"
          username="admin"
          email="admin@example.com"
          role="ADMIN"
          :items="userItems"
          :panel-items="panelItems"
          :logout="panelLogout"
          footer="TAGTAG ADMIN · 企业级管理后台"
        />
      </div>
    </GallerySection>

    <GallerySection
      title="ShellNavList 侧栏导航"
      description="支持任意层级分组，展开态与折叠态（collapsed，仅图标）共用同一份 sections。"
    >
      <div class="flex flex-wrap items-start gap-4">
        <div class="w-64 rounded-lg border border-default p-2">
          <ShellNavList :sections="navSections" :active="navActive" />
        </div>
        <div class="w-16 rounded-lg border border-default p-2">
          <ShellNavList :sections="navSections" :active="navActive" collapsed />
        </div>
      </div>
    </GallerySection>

    <GallerySection
      title="TagTabsBar 多标签栏（自动导入）"
      description="页面标签的切换、关闭、刷新与批量操作，无需显式 import。"
    >
      <div class="rounded-lg border border-default p-2">
        <TagTabsBar scope="admin" inline />
      </div>
    </GallerySection>

    <GallerySection
      title="ThemeSettingsButton 主题设置"
      description="顶栏锚点浮层：外观 / 界面 / 侧栏。"
    >
      <ThemeSettingsButton />
    </GallerySection>

    <GallerySection
      title="Can 权限占位"
      description="命中时渲染默认插槽，否则渲染 fallback，不产生自有节点。"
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
    </GallerySection>

    <GallerySection
      title="AppShell / MessageProvider"
      description="外壳与消息桥由布局与根节点统一挂载。"
    >
      <p class="text-sm text-muted">
        AppShell 已作为本页外层骨架运行；MessageProvider 挂载在应用根部，负责把 message 命令转译为
        toast。
      </p>
    </GallerySection>
  </div>
</template>
