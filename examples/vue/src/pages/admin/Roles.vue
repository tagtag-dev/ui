<script setup lang="ts">
/** 角色权限 —— 角色列表 + 权限矩阵；新建与编辑走独立路由页面。 */
import { computed, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useTagTag } from "@tagjs/core";
import {
  ConfirmDialog,
  DataPanel,
  Drawer,
  EmptyState,
  KeyValueGrid,
  PageShell,
  Segmented,
  Timeline,
  Transfer,
  useSearchState,
} from "@tagjs/ui";
import type {
  KeyValueItem,
  SegmentedItem,
  TimelineItem,
  TransferItem,
  TransferKey,
} from "@tagjs/ui";
import {
  ALL_PERMISSIONS,
  PERMISSION_GROUPS,
  type AdminRole,
  type PermissionGroup,
} from "../../data/admin";
import { useAdminStore } from "../../stores/admin";

const message = useTagTag().messages;

const admin = useAdminStore();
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
        typeof raw.role === "string" && admin.roles.some((role) => role.key === raw.role)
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
  if (!kw) return admin.roles;
  return admin.roles.filter((role) =>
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
  () => admin.roles.find((role) => role.key === selectedKey.value) ?? admin.roles[0],
);

const grants = ref<string[]>([]);
watch(
  activeRole,
  (role) => {
    grants.value = role ? [...role.grants] : [];
  },
  { immediate: true },
);

const permissionView = ref<string>("group");
const permissionViewItems: SegmentedItem[] = [
  { label: "分组矩阵", value: "group", icon: "i-lucide-layout-grid" },
  { label: "穿梭框", value: "transfer", icon: "i-lucide-arrow-left-right" },
];

const permissionTransferItems = computed<TransferItem[]>(() =>
  PERMISSION_GROUPS.flatMap((group) =>
    group.permissions.map((permission) => ({
      label: permission.label,
      value: permission.key,
      description: `${group.label} · ${permission.description}`,
    })),
  ),
);

const transferGrants = computed<TransferKey[]>({
  get: () => grants.value,
  set: (value) => {
    grants.value = value.map((key) => String(key));
  },
});

const dirty = computed(() => {
  const role = activeRole.value;
  if (!role) return false;
  // 权限集合无重复且顺序无关：长度 + 双向包含即可，避免建数组排序。
  if (role.grants.length !== grants.value.length) return true;
  const saved = new Set(role.grants);
  return grants.value.some((key) => !saved.has(key));
});

// 切换角色时若存在未保存修改，先确认再放弃
const pendingSwitch = ref<AdminRole | null>(null);
const switchOpen = computed({
  get: () => pendingSwitch.value !== null,
  set: (value: boolean) => {
    if (!value) pendingSwitch.value = null;
  },
});

function selectRole(role: AdminRole): void {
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

function openCreate(): void {
  void router.push("/admin/roles/new");
}

function openEdit(role: AdminRole): void {
  if (role.builtin) {
    message.warning("内置角色不可编辑");
    return;
  }
  void router.push(`/admin/roles/${role.key}/edit`);
}

const deleteOpen = ref(false);
const pendingDelete = ref<AdminRole | null>(null);

function askDelete(role: AdminRole): void {
  if (role.builtin) {
    message.warning("内置角色不可删除");
    return;
  }
  pendingDelete.value = role;
  deleteOpen.value = true;
}

function confirmDelete(): void {
  const role = pendingDelete.value;
  if (!role) return;
  admin.deleteRole(role.key);
  if (selectedKey.value === role.key) {
    selectedKey.value = admin.roles[0]?.key ?? "";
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

          <div
            class="flex flex-wrap items-center justify-between gap-3 border-b border-default px-4 py-2.5"
          >
            <Segmented v-model="permissionView" :items="permissionViewItems" size="sm" />
            <span class="text-11 text-dimmed">
              {{
                permissionView === "transfer"
                  ? "左侧勾选后移入右侧，右侧勾选可移出"
                  : "按模块勾选，支持分组全选"
              }}
            </span>
          </div>

          <div v-if="permissionView === 'group'" class="divide-y divide-default">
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

          <div v-else class="p-4">
            <Transfer
              v-model="transferGrants"
              :items="permissionTransferItems"
              :disabled="activeRole.builtin"
              :titles="['可选权限', '已授权限']"
              height="22rem"
            />
          </div>
        </DataPanel>
      </div>
    </div>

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
