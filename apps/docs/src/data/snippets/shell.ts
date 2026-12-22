import { vueSfc } from "@/lib/snippet";

export const avatarCode = vueSfc(
  `<UserAvatar id="lin" name="林可" size="sm" />
<UserAvatar id="zhou" name="周然" size="md" />
<UserAvatar id="chen" name="陈默" size="lg" />
<UserAvatar id="lin" name="林可" src="/avatar-lin.svg" size="md" labelled />`,
  `import { UserAvatar } from "@tagjs/ui";`,
);

export const brandCode = vueSfc(
  `<span class="grid size-10 place-items-center rounded-xl bg-primary text-white">
  <BrandMark class="size-5" />
</span>
<BrandMark class="size-8" />`,
  `import { BrandMark } from "@tagjs/ui";`,
);

export const brandTileCode = vueSfc(
  `<BrandTile size="sm" />
<BrandTile size="md" />
<BrandTile size="md" :lift="false" />`,
  `import { BrandTile } from "@tagjs/ui";`,
);

export const notifCode = vueSfc(
  `<NotificationBell :items="notifItems" />`,
  `import { NotificationBell } from "@tagjs/ui";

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

export const searchCode = vueSfc(
  `<UButton label="打开搜索" icon="i-lucide-search" @click="open = true" />
<ShellSearchPanel v-model:open="open" :groups="groups" placeholder="搜索页面..." />`,
  `import { ref } from "vue";
import {
  ShellSearchPanel,
  type CommandPaletteGroup,
  type CommandPaletteItem,
} from "@tagjs/ui";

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

export const launcherCode = vueSfc(
  `<AppLauncher v-model:open="open" :apps="apps" active-key="dashboard">
  <template #trigger>
    <UButton label="应用" icon="i-lucide-layout-grid" color="neutral" variant="soft" />
  </template>
</AppLauncher>`,
  `import { ref } from "vue";
import { AppLauncher, type TagTagModule } from "@tagjs/ui";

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

export const userMenuCode = vueSfc(
  `<ShellUserMenu :items="items" name="林可" username="lin" role="管理员" />`,
  `import { ShellUserMenu, type DropdownMenuItem } from "@tagjs/ui";

const items: DropdownMenuItem[] = [
  { label: "个人资料", icon: "i-lucide-user-round" },
  { label: "账号设置", icon: "i-lucide-settings-2" },
];`,
);

export const navListCode = vueSfc(
  `<ShellNavList :sections="sections" :active="(to) => to === current" />`,
  `import { ShellNavList, type ShellNavSection } from "@tagjs/ui";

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

export const themeButtonCode = vueSfc(
  `<ThemeSettingsButton />`,
  `import { ThemeSettingsButton } from "@tagjs/ui";`,
);

export const canCode = vueSfc(
  `<Can permission="user:read">
  <UBadge label="具备 user:read 权限" color="success" variant="soft" />
  <template #fallback>
    <UBadge label="缺少 user:read 权限" color="neutral" variant="soft" />
  </template>
</Can>`,
  `import { Can } from "@tagjs/ui";`,
);

export const appShellCode = vueSfc(
  `<div class="h-[32rem] overflow-hidden rounded-xl border border-default">
  <AppShell
    class="h-full!"
    scroll="contained"
    :brand="brand"
    :nav="nav"
    :sidebar="sidebar"
    tabs-scope="admin"
    page-title="工作台"
    :launcher="launcher"
    :user="user"
    :search="search"
    :breadcrumb="breadcrumb"
    :footer="footer"
  >
    <div class="rounded-xl border border-default bg-default p-5">
      <h2 class="text-base font-semibold text-highlighted">内容区</h2>
      <p class="mt-1 text-sm text-muted">通过默认插槽注入页面内容，或交给内置路由出口渲染。</p>
    </div>
  </AppShell>
</div>`,
  `import { AppShell } from "@tagjs/ui";

const brand = { to: "/admin/dashboard", title: "TAGTAG", subtitle: "企业级后台" };
const nav = {
  sections: [
    {
      key: "demo",
      items: [
        { label: "数据看板", to: "/admin/dashboard", icon: "i-lucide-layout-dashboard" },
        { label: "用户管理", to: "/admin/users", icon: "i-lucide-users" },
      ],
    },
  ],
  active: (to: string) => to === "/admin/dashboard",
  label: "侧栏导航",
};
const sidebar = {
  widthKey: "admin-shell-width",
  collapsedKey: "admin-shell-collapsed",
  defaultWidth: 240,
  minWidth: 220,
  maxWidth: 360,
};
const launcher = { apps: [], activeKey: "dashboard", onSelect: () => {} };
const user = { name: "林可", username: "lin", role: "管理员", items: [] };
const search = { groups: [], placeholder: "搜索页面..." };
const breadcrumb = [{ label: "工作台", to: "" }];
const footer = { left: "TAGTAG", right: "企业级前端框架" };`,
);

export const tabsBarCode = vueSfc(
  `<TabsBar scope="admin" @refresh="reload" />`,
  `import { onMounted } from "vue";
import { useTagTabsStore } from "@tagjs/core";
import { TabsBar } from "@tagjs/ui";

const store = useTagTabsStore();
onMounted(() => {
  store.add("admin", { path: "/admin/users", title: "用户管理", icon: "i-lucide-users" });
});

function reload(): void {
  // 刷新当前页签
}`,
);

export const commandPaletteCode = vueSfc(
  `<UButton label="打开命令面板" @click="open = true" />
<CommandPalette
  v-model:open="open"
  v-model:search-term="term"
  :groups="groups"
  title="命令面板"
  description="搜索页面与操作"
  @select="run"
/>`,
  `import { ref } from "vue";
import {
  CommandPalette,
  type CommandPaletteGroup,
  type CommandPaletteItem,
} from "@tagjs/ui";

const open = ref(false);
const term = ref("");
const groups: CommandPaletteGroup<CommandPaletteItem>[] = [
  {
    id: "pages",
    label: "页面",
    items: [
      { id: "dashboard", label: "数据看板", icon: "i-lucide-layout-dashboard" },
      { id: "users", label: "用户管理", icon: "i-lucide-users" },
    ],
  },
];

function run(item: CommandPaletteItem): void {
  console.log(item.id);
}`,
);
