<script setup lang="ts">
/** 角色权限 —— 角色列表 + 权限矩阵，按模块勾选并统一保存。 */
import { computed, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { message } from "@tagjs/core";
import {
  ConfirmDialog,
  DataPanel,
  Drawer,
  EmptyState,
  FormDialog,
  FormItem,
  KeyValueGrid,
  PageShell,
  Timeline,
  useSearchState,
} from "@tagjs/ui";
import type { KeyValueItem, TimelineItem } from "@tagjs/ui";
import { useDetail } from "../composables/useDetail";

interface PermissionDef {
  key: string;
  label: string;
  description: string;
}

interface PermissionGroup {
  key: string;
  label: string;
  icon: string;
  permissions: PermissionDef[];
}

const PERMISSION_GROUPS: PermissionGroup[] = [
  {
    key: "workspace",
    label: "工作台",
    icon: "i-lucide-layout-dashboard",
    permissions: [
      { key: "dashboard:view", label: "查看数据看板", description: "访问概览、指标与趋势" },
    ],
  },
  {
    key: "user",
    label: "用户",
    icon: "i-lucide-users",
    permissions: [
      { key: "user:view", label: "查看用户", description: "浏览账号列表与详情" },
      { key: "user:create", label: "新增用户", description: "创建平台账号" },
      { key: "user:update", label: "编辑用户", description: "修改资料与启用状态" },
      { key: "user:delete", label: "删除用户", description: "移除账号（不可恢复）" },
    ],
  },
  {
    key: "role",
    label: "角色",
    icon: "i-lucide-shield",
    permissions: [
      { key: "role:view", label: "查看角色", description: "浏览角色与权限矩阵" },
      { key: "role:create", label: "新建角色", description: "创建自定义角色" },
      { key: "role:update", label: "配置权限", description: "调整角色的授权范围" },
      { key: "role:delete", label: "删除角色", description: "移除自定义角色" },
    ],
  },
  {
    key: "dept",
    label: "组织",
    icon: "i-lucide-network",
    permissions: [
      { key: "dept:view", label: "查看组织", description: "浏览部门层级与成员" },
      { key: "dept:create", label: "新增部门", description: "创建部门与下级" },
      { key: "dept:update", label: "编辑部门", description: "调整负责人与归属" },
      { key: "dept:delete", label: "删除部门", description: "移除空部门" },
    ],
  },
  {
    key: "system",
    label: "系统",
    icon: "i-lucide-settings-2",
    permissions: [
      { key: "settings:view", label: "查看设置", description: "浏览品牌、外观与集成" },
      { key: "settings:update", label: "修改设置", description: "保存系统级配置" },
    ],
  },
  {
    key: "audit",
    label: "审计",
    icon: "i-lucide-scan-eye",
    permissions: [
      { key: "audit:view", label: "查看日志", description: "查看操作与登录日志" },
      { key: "audit:export", label: "导出审计数据", description: "下载合规报表" },
    ],
  },
];

const ALL_PERMISSIONS = PERMISSION_GROUPS.flatMap((group) =>
  group.permissions.map((permission) => permission.key),
);

interface Role {
  key: string;
  name: string;
  description: string;
  members: number;
  hue: number;
  icon: string;
  builtin: boolean;
  grants: string[];
}

const roles = ref<Role[]>([
  {
    key: "super",
    name: "超级管理员",
    description: "拥有全部模块与数据权限，可管理角色与系统配置。",
    members: 2,
    hue: 243,
    icon: "i-lucide-crown",
    builtin: true,
    grants: [...ALL_PERMISSIONS],
  },
  {
    key: "ops",
    name: "运营管理员",
    description: "负责用户、内容与日常运营，不可修改系统级配置。",
    members: 8,
    hue: 262,
    icon: "i-lucide-briefcase",
    builtin: false,
    grants: [
      "dashboard:view",
      "user:view",
      "user:create",
      "user:update",
      "dept:view",
      "role:view",
      "settings:view",
    ],
  },
  {
    key: "audit",
    name: "审计员",
    description: "只读访问关键模块，可查看操作日志与合规报表。",
    members: 3,
    hue: 152,
    icon: "i-lucide-scan-eye",
    builtin: false,
    grants: ["dashboard:view", "user:view", "role:view", "dept:view", "audit:view", "audit:export"],
  },
  {
    key: "guest",
    name: "访客",
    description: "最小权限，仅可访问工作台与个人中心。",
    members: 24,
    hue: 32,
    icon: "i-lucide-user-round",
    builtin: false,
    grants: ["dashboard:view"],
  },
]);

const route = useRoute();
const router = useRouter();

interface RoleFilters {
  keyword: string;
  role: string;
}

const { draft: roleFilters } = useSearchState<RoleFilters>({
  initialFilters: { keyword: "", role: "ops" },
  live: true,
  query: {
    read: () => route.query,
    write: (query) => void router.replace({ query }),
    parse: (raw) => ({
      keyword: typeof raw.q === "string" ? raw.q : "",
      role:
        typeof raw.role === "string" && roles.value.some((role) => role.key === raw.role)
          ? raw.role
          : "ops",
    }),
    serialize: (filters) => {
      const query: Record<string, string> = {};
      const keyword = filters.keyword.trim();
      if (keyword) query.q = keyword;
      if (filters.role && filters.role !== "ops") query.role = filters.role;
      return query;
    },
  },
});

const query = computed({
  get: () => roleFilters.value.keyword,
  set: (value: string) => {
    roleFilters.value = { ...roleFilters.value, keyword: value };
  },
});

const filteredRoles = computed(() => {
  const kw = query.value.trim().toLowerCase();
  if (!kw) return roles.value;
  return roles.value.filter((role) =>
    [role.name, role.description].some((field) => field.toLowerCase().includes(kw)),
  );
});

const selectedKey = computed({
  get: () => roleFilters.value.role || "ops",
  set: (value: string) => {
    roleFilters.value = { ...roleFilters.value, role: value };
  },
});
const activeRole = computed(
  () => roles.value.find((role) => role.key === selectedKey.value) ?? roles.value[0],
);

const grants = ref<string[]>([]);
watch(
  activeRole,
  (role) => {
    grants.value = role ? [...role.grants] : [];
  },
  { immediate: true },
);

const dirty = computed(() => {
  const role = activeRole.value;
  if (!role) return false;
  return [...role.grants].sort().join("|") !== [...grants.value].sort().join("|");
});

// 切换角色时若存在未保存修改，先确认再放弃
const pendingSwitch = ref<Role | null>(null);
const switchOpen = computed({
  get: () => pendingSwitch.value !== null,
  set: (value: boolean) => {
    if (!value) pendingSwitch.value = null;
  },
});

function selectRole(role: Role): void {
  if (role.key === activeRole.value?.key) return;
  if (dirty.value) {
    pendingSwitch.value = role;
    return;
  }
  selectedKey.value = role.key;
}

function confirmSwitch(): void {
  const role = pendingSwitch.value;
  pendingSwitch.value = null;
  if (role) selectedKey.value = role.key;
}

// 变更记录
const history = ref<TimelineItem[]>([
  {
    icon: "i-lucide-shield-check",
    title: "初始化内置角色",
    description: "系统内置超级管理员、运营管理员、审计员与访客",
    date: "系统初始化",
  },
]);
const historyOpen = ref(false);

function pushHistory(title: string, description: string): void {
  history.value = [
    {
      icon: "i-lucide-history",
      title,
      description,
      date: new Intl.DateTimeFormat("zh-CN", {
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date()),
    },
    ...history.value,
  ];
}

function isGranted(key: string): boolean {
  return grants.value.includes(key);
}

function setGrant(key: string, value: boolean | "indeterminate"): void {
  if (activeRole.value?.builtin) return;
  if (value === true) {
    if (!grants.value.includes(key)) grants.value = [...grants.value, key];
  } else {
    grants.value = grants.value.filter((item) => item !== key);
  }
}

function groupGranted(group: PermissionGroup): boolean {
  return group.permissions.every((permission) => grants.value.includes(permission.key));
}

function groupCount(group: PermissionGroup): number {
  return group.permissions.filter((permission) => grants.value.includes(permission.key)).length;
}

function toggleGroup(group: PermissionGroup): void {
  if (activeRole.value?.builtin) return;
  const keys = group.permissions.map((permission) => permission.key);
  if (groupGranted(group)) {
    grants.value = grants.value.filter((key) => !keys.includes(key));
  } else {
    grants.value = [...new Set([...grants.value, ...keys])];
  }
}

function saveGrants(): void {
  const role = activeRole.value;
  if (!role || role.builtin) return;
  role.grants = [...grants.value];
  pushHistory("权限已更新", `${role.name} · ${role.grants.length} 项权限`);
  message.success("权限已保存", { description: `${role.name} · ${role.grants.length} 项权限` });
}

const activeMeta = computed<KeyValueItem[]>(() => {
  const role = activeRole.value;
  if (!role) return [];
  return [
    { label: "成员", value: `${role.members} 人` },
    { label: "权限点", value: `${role.grants.length} / ${ALL_PERMISSIONS.length}` },
    { label: "类型", value: role.builtin ? "内置角色" : "自定义角色" },
    { label: "角色标识", value: role.key, mono: true },
  ];
});

const formOpen = ref(false);
const editingKey = ref<string | null>(null);
const draft = ref({ name: "", description: "", template: "ops" });

const templateOptions = computed(() =>
  roles.value.map((role) => ({ label: role.name, value: role.key })),
);

function openCreate(): void {
  editingKey.value = null;
  draft.value = { name: "", description: "", template: "ops" };
  formOpen.value = true;
}

function openEdit(role: Role): void {
  if (role.builtin) {
    message.warning("内置角色不可编辑");
    return;
  }
  editingKey.value = role.key;
  draft.value = { name: role.name, description: role.description, template: role.key };
  formOpen.value = true;
}

function validateDraft(state: Record<string, unknown>): { name: string; message: string }[] {
  const errors: { name: string; message: string }[] = [];
  const name = String(state.name ?? "").trim();
  if (!name) errors.push({ name: "name", message: "请填写角色名称" });
  else if (roles.value.some((role) => role.key !== editingKey.value && role.name === name)) {
    errors.push({ name: "name", message: "该角色名称已存在" });
  }
  return errors;
}

function handleSubmit(): void {
  const d = draft.value;
  const name = d.name.trim();
  if (editingKey.value) {
    const target = roles.value.find((role) => role.key === editingKey.value);
    if (target) {
      Object.assign(target, {
        name,
        description: d.description.trim() || "暂无描述",
      });
    }
    pushHistory("角色已更新", name);
    message.success("角色已更新", { description: name });
    return;
  }
  const template = roles.value.find((role) => role.key === d.template);
  const key = `role-${Date.now().toString(36)}`;
  roles.value.push({
    key,
    name,
    description: d.description.trim() || "暂无描述",
    members: 0,
    hue: 200 + ((roles.value.length * 37) % 140),
    icon: "i-lucide-shield",
    builtin: false,
    grants: template ? [...template.grants] : ["dashboard:view"],
  });
  selectedKey.value = key;
  pushHistory("角色已创建", name);
  message.success("角色已创建", { description: name });
}

const { selected: pendingDelete, open: deleteOpen, show: askDelete } = useDetail<Role>();

function confirmDelete(): void {
  const role = pendingDelete.value;
  if (!role) return;
  if (role.builtin) {
    message.warning("内置角色不可删除");
    pendingDelete.value = null;
    return;
  }
  roles.value = roles.value.filter((item) => item.key !== role.key);
  if (selectedKey.value === role.key) {
    selectedKey.value = roles.value[0]?.key ?? "";
  }
  pendingDelete.value = null;
  pushHistory("角色已删除", `「${role.name}」已移除`);
  message.success("角色已删除", { description: `「${role.name}」已移除` });
}
</script>

<template>
  <PageShell
    title="角色权限"
    description="以角色为中心分配模块访问范围，遵循最小权限原则。"
    size="sm"
  >
    <template #actions>
      <UButton
        icon="i-lucide-history"
        label="变更记录"
        color="neutral"
        variant="outline"
        size="sm"
        @click="historyOpen = true"
      />
      <UButton
        v-permission="'role:create'"
        icon="i-lucide-plus"
        label="新建角色"
        size="sm"
        @click="openCreate"
      />
    </template>

    <div class="grid items-start gap-4 lg:grid-cols-[20rem_minmax(0,1fr)]">
      <DataPanel title="角色列表" :description="`${filteredRoles.length} 个角色`" padding="none">
        <template #actions>
          <UButton
            icon="i-lucide-plus"
            size="xs"
            color="neutral"
            variant="ghost"
            aria-label="新建角色"
            title="新建角色"
            @click="openCreate"
          />
        </template>

        <div class="border-b border-default p-3">
          <UInput
            v-model="query"
            icon="i-lucide-search"
            placeholder="搜索角色"
            size="sm"
            class="w-full"
            aria-label="搜索角色"
          />
        </div>

        <ul class="max-h-[32rem] space-y-1 overflow-auto p-2">
          <li v-for="role in filteredRoles" :key="role.key">
            <button
              type="button"
              class="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:outline-none"
              :class="
                activeRole?.key === role.key
                  ? 'bg-primary/10 ring-1 ring-primary/30'
                  : 'hover:bg-elevated/60'
              "
              :aria-pressed="activeRole?.key === role.key"
              @click="selectRole(role)"
            >
              <span
                class="accent-tile grid size-9 shrink-0 place-items-center rounded-lg"
                :style="{ '--accent-h': role.hue }"
              >
                <UIcon :name="role.icon" class="size-4" />
              </span>
              <span class="min-w-0 flex-1">
                <span class="flex items-center gap-1.5">
                  <span class="truncate text-sm font-medium text-highlighted">{{ role.name }}</span>
                  <UIcon
                    v-if="role.builtin"
                    name="i-lucide-lock"
                    class="size-3 shrink-0 text-dimmed"
                  />
                </span>
                <span class="block truncate text-11 text-muted">
                  {{ role.members }} 人 · {{ role.grants.length }} 项权限
                </span>
              </span>
              <UIcon
                v-if="activeRole?.key === role.key"
                name="i-lucide-check"
                class="size-4 shrink-0 text-primary"
              />
            </button>
          </li>
        </ul>

        <EmptyState
          v-if="!filteredRoles.length"
          inline
          icon="i-lucide-search-x"
          title="没有匹配的角色"
          description="换个关键词再试"
        />

        <template #footer>
          <UButton
            icon="i-lucide-plus"
            label="新建角色"
            size="sm"
            color="neutral"
            variant="soft"
            block
            @click="openCreate"
          />
        </template>
      </DataPanel>

      <div v-if="activeRole" class="space-y-4">
        <DataPanel :title="activeRole.name" :description="activeRole.description" padding="md">
          <template #actions>
            <UBadge v-if="activeRole.builtin" color="neutral" variant="soft" size="sm">
              内置
            </UBadge>
            <UButton
              icon="i-lucide-pencil"
              size="xs"
              color="neutral"
              variant="ghost"
              aria-label="编辑角色"
              :title="activeRole.builtin ? '内置角色不可编辑' : '编辑角色'"
              :disabled="activeRole.builtin"
              @click="openEdit(activeRole)"
            />
            <UButton
              v-permission="'role:delete'"
              icon="i-lucide-trash-2"
              size="xs"
              color="error"
              variant="ghost"
              aria-label="删除角色"
              :disabled="activeRole.builtin"
              @click="askDelete(activeRole)"
            />
          </template>

          <KeyValueGrid :items="activeMeta" :columns="2" />
        </DataPanel>

        <DataPanel
          title="权限矩阵"
          description="按模块勾选操作权限，修改后统一保存。"
          padding="none"
        >
          <template #actions>
            <span class="text-11" :class="dirty ? 'text-warning' : 'text-dimmed'">
              {{ dirty ? "有未保存的修改" : "已同步" }}
            </span>
            <UButton
              label="保存权限"
              size="xs"
              icon="i-lucide-check"
              :disabled="!dirty || activeRole.builtin"
              @click="saveGrants"
            />
          </template>

          <div
            v-if="activeRole.builtin"
            class="flex items-center gap-2 border-b border-default bg-elevated/40 px-4 py-2.5 text-xs text-muted"
          >
            <UIcon name="i-lucide-lock" class="size-3.5" />
            内置角色拥有全部权限，不可修改。
          </div>

          <div class="divide-y divide-default">
            <section v-for="group in PERMISSION_GROUPS" :key="group.key" class="px-4 py-4">
              <header class="flex items-center justify-between gap-3">
                <div class="flex min-w-0 items-center gap-2">
                  <UIcon :name="group.icon" class="size-4 text-dimmed" />
                  <h3 class="truncate text-sm font-medium text-highlighted">{{ group.label }}</h3>
                  <span class="text-11 text-dimmed tabular-nums">
                    {{ groupCount(group) }}/{{ group.permissions.length }}
                  </span>
                </div>
                <UButton
                  :label="groupGranted(group) ? '清空' : '全选'"
                  size="xs"
                  color="neutral"
                  variant="ghost"
                  :disabled="activeRole.builtin"
                  @click="toggleGroup(group)"
                />
              </header>

              <div class="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                <label
                  v-for="permission in group.permissions"
                  :key="permission.key"
                  class="flex cursor-pointer items-start gap-2.5 rounded-lg border border-default/60 px-3 py-2 transition"
                  :class="
                    isGranted(permission.key)
                      ? 'border-primary/30 bg-primary/5'
                      : 'hover:bg-elevated/40'
                  "
                >
                  <UCheckbox
                    :model-value="isGranted(permission.key)"
                    :disabled="activeRole.builtin"
                    class="mt-0.5"
                    @update:model-value="
                      (value: boolean | 'indeterminate') => setGrant(permission.key, value)
                    "
                  />
                  <span class="min-w-0">
                    <span class="block truncate text-xs font-medium text-highlighted">
                      {{ permission.label }}
                    </span>
                    <span class="block truncate text-11 text-dimmed">
                      {{ permission.description }}
                    </span>
                  </span>
                </label>
              </div>
            </section>
          </div>
        </DataPanel>
      </div>
    </div>

    <FormDialog
      v-model:open="formOpen"
      :title="editingKey ? '编辑角色' : '新建角色'"
      subtitle="配置角色名称、说明与初始权限模板"
      :submit-label="editingKey ? '保存' : '创建'"
      :state="draft"
      :validate="validateDraft"
      :validate-on="['blur']"
      :columns="2"
      :on-submit="handleSubmit"
    >
      <FormItem name="name" label="角色名称" required>
        <UInput v-model="draft.name" placeholder="如：运营管理员" size="sm" class="w-full" />
      </FormItem>
      <FormItem v-if="!editingKey" name="template" label="权限模板">
        <USelect v-model="draft.template" :items="templateOptions" size="sm" class="w-full" />
      </FormItem>
      <FormItem name="description" label="角色描述" span="full">
        <UInput
          v-model="draft.description"
          placeholder="简要说明该角色的职责范围"
          size="sm"
          class="w-full"
        />
      </FormItem>
    </FormDialog>

    <ConfirmDialog
      v-model:open="deleteOpen"
      danger
      title="删除角色"
      :subtitle="pendingDelete?.description"
      :description="`确定删除「${pendingDelete?.name ?? ''}」吗？该操作不可撤销。`"
      confirm-label="删除"
      @confirm="confirmDelete"
    />

    <ConfirmDialog
      v-model:open="switchOpen"
      title="放弃未保存的修改？"
      :description="`当前角色有未保存的权限变更，切换到「${pendingSwitch?.name ?? ''}」后将丢失。`"
      confirm-label="放弃并切换"
      @confirm="confirmSwitch"
    />

    <Drawer v-model:open="historyOpen" title="变更记录" subtitle="最近的权限与角色调整" size="md">
      <Timeline :items="history" size="sm" />
    </Drawer>
  </PageShell>
</template>
