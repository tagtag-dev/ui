<script setup lang="ts">
/** 用户管理 —— 账号列表；新增、编辑与详情走独立路由页面。 */
import { ref } from "vue";
import { useRouter } from "vue-router";
import { hueFromString, usePermission, useTagTag } from "@tagjs/core";
import {
  ConfirmDialog,
  ContextMenu,
  DataTable,
  DateInput,
  DictSelect,
  FormDialog,
  FormItem,
  PageShell,
  SearchForm,
  StatusDot,
  ToolbarBand,
  registerDict,
  useListPage,
} from "@tagjs/ui";
import type { ContextMenuItem, DataTableColumn, DictOption } from "@tagjs/ui";
import { ADMIN_DEPARTMENTS_OPTIONS, type AdminUser } from "../../data/admin";
import { useAdminStore } from "../../stores/admin";

const message = useTagTag().messages;

interface UserFilters {
  keyword: string;
  status: "all" | "active" | "disabled";
  department: string;
  role: string;
  mfa: "all" | "enabled" | "disabled";
  phone: string;
  joinedAfter: string;
}

const admin = useAdminStore();
const router = useRouter();

const now = new Date();
const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

/** 模拟服务端：按筛选 / 排序 / 分页返回当前页；接入后端时替换为真实接口即可。 */
async function fetchUsers(query: {
  page: number;
  pageSize: number;
  sorting: { id: string; desc: boolean }[];
  filters: UserFilters;
}): Promise<{ rows: AdminUser[]; total: number }> {
  await new Promise((resolve) => setTimeout(resolve, 120));
  const { keyword: kw, status, department, role, mfa, phone, joinedAfter } = query.filters;
  const needle = kw.trim().toLowerCase();
  const matched = admin.users.filter((user) => {
    const statusOk = status === "all" || user.status === status;
    const deptOk = department === "all" || user.department === department;
    const roleOk = role === "all" || user.role === role;
    const mfaOk = mfa === "all" || (mfa === "enabled" ? user.mfa : !user.mfa);
    const phoneOk = !phone.trim() || (user.phone ?? "").includes(phone.trim());
    const joinedOk = !joinedAfter || user.joinedAt >= joinedAfter;
    const kwOk =
      !needle ||
      [user.name, user.username, user.email, user.phone ?? "", user.department].some((field) =>
        field.toLowerCase().includes(needle),
      );
    return statusOk && deptOk && roleOk && mfaOk && phoneOk && joinedOk && kwOk;
  });
  const rule = query.sorting[0];
  const ordered = rule
    ? [...matched].sort((a, b) => {
        const left = a[rule.id as keyof AdminUser] ?? "";
        const right = b[rule.id as keyof AdminUser] ?? "";
        return String(left).localeCompare(String(right), "zh-Hans-CN") * (rule.desc ? -1 : 1);
      })
    : matched;
  const start = (query.page - 1) * query.pageSize;
  return { rows: ordered.slice(start, start + query.pageSize), total: ordered.length };
}

const {
  page,
  pageSize,
  sorting,
  rows,
  total,
  loading,
  error,
  draft: filterDraft,
  dirty: filterDirty,
  submit: submitFilters,
  resetFilters,
  reload,
  deletion: { selected: pendingDelete, open: deleteOpen, show: askDelete },
} = useListPage<AdminUser, UserFilters>({
  fetcher: fetchUsers,
  initialPageSize: 5,
  initialFilters: {
    keyword: "",
    status: "all",
    department: "all",
    role: "all",
    mfa: "all",
    phone: "",
    joinedAfter: "",
  },
  normalize: (filters) => ({ ...filters, keyword: filters.keyword.trim() }),
});

async function reloadAfterMutation(): Promise<void> {
  await reload();
  const lastPage = Math.max(1, Math.ceil(total.value / pageSize.value));
  if (page.value > lastPage) page.value = lastPage;
}

function userHue(user: AdminUser): number {
  return hueFromString(user.username || user.id);
}

const columns: DataTableColumn[] = [
  { key: "name", label: "用户", sortable: true, pinned: "left" },
  { key: "department", label: "部门", sortable: true },
  { key: "role", label: "角色", sortable: true },
  { key: "status", label: "状态", align: "center" },
  { key: "lastActive", label: "最近活跃", sortable: true, hideable: true },
  { key: "actions", label: "操作", align: "right", exportable: false, pinned: "right" },
];

function openCreate(): void {
  void router.push("/admin/users/new");
}

function openDetail(user: AdminUser): void {
  void router.push(`/admin/users/${user.id}`);
}

function toggleStatus(user: AdminUser): void {
  const next = admin.toggleUserStatus(user.id);
  void reloadAfterMutation();
  if (next) message.info(`已${next.status === "active" ? "启用" : "停用"}「${next.name}」`);
}

function confirmDelete(): void {
  const user = pendingDelete.value;
  if (!user) return;
  admin.deleteUser(user.id);
  pendingDelete.value = null;
  void reloadAfterMutation();
  message.success("用户已删除", { description: `「${user.name}」已从列表移除` });
}

// 邀请成员：只发送邀请，不直接建号，属于少量信息的交互，保留弹框。
const inviteOpen = ref(false);
const inviteDraft = ref({ email: "", role: "成员" });

function openInvite(): void {
  inviteDraft.value = { email: "", role: "成员" };
  inviteOpen.value = true;
}

function validateInvite(state: Record<string, unknown>): { name: string; message: string }[] {
  const errors: { name: string; message: string }[] = [];
  const email = String(state.email ?? "").trim();
  if (!email) errors.push({ name: "email", message: "请填写受邀人邮箱" });
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push({ name: "email", message: "邮箱格式不正确" });
  } else if (admin.hasDuplicateUser("email", email)) {
    errors.push({ name: "email", message: "该邮箱已绑定平台账号" });
  }
  return errors;
}

function handleInvite(): void {
  const email = inviteDraft.value.email.trim();
  message.success("邀请已发送", {
    description: `邀请邮件已发往 ${email}，角色：${inviteDraft.value.role}`,
  });
}

const statusOptions = [
  { label: "全部状态", value: "all" },
  { label: "已启用", value: "active" },
  { label: "已停用", value: "disabled" },
];

const departmentOptions = [...ADMIN_DEPARTMENTS_OPTIONS];
const departmentFilterOptions = [
  { label: "全部部门", value: "all" },
  ...departmentOptions.map((department) => ({ label: department, value: department })),
];

const mfaOptions = [
  { label: "全部 MFA 状态", value: "all" },
  { label: "已开启 MFA", value: "enabled" },
  { label: "未开启 MFA", value: "disabled" },
];

const roleDict: DictOption[] = [
  { label: "超级管理员", value: "超级管理员", color: "error", icon: "i-lucide-shield" },
  { label: "运营管理员", value: "运营管理员", color: "warning", icon: "i-lucide-settings" },
  { label: "审计员", value: "审计员", color: "info", icon: "i-lucide-scan-eye" },
  { label: "成员", value: "成员", color: "primary", icon: "i-lucide-user" },
  { label: "访客", value: "访客", color: "neutral", icon: "i-lucide-eye" },
];
const roleFilterOptions = [
  { label: "全部角色", value: "all" },
  ...roleDict.map((role) => ({ label: role.label, value: String(role.value) })),
];

const departmentDict: DictOption[] = departmentOptions.map((department) => ({
  label: department,
  value: department,
  color: "neutral",
}));

registerDict("user-role", roleDict);
registerDict("user-department", departmentDict);

type BadgeColor = "primary" | "secondary" | "success" | "info" | "warning" | "error" | "neutral";

const roleColor: Record<string, BadgeColor> = {
  超级管理员: "error",
  运营管理员: "warning",
  审计员: "info",
  成员: "primary",
  访客: "neutral",
};

function roleTone(role: string): BadgeColor {
  return roleColor[role] ?? "neutral";
}

const { can } = usePermission();

/** 行操作区的右键菜单：与操作列按钮能力保持一致，无删除权限时不展示删除项。 */
function rowMenuItems(user: AdminUser): ContextMenuItem[] {
  const items: ContextMenuItem[] = [
    { label: "查看详情", icon: "i-lucide-eye", onSelect: () => openDetail(user) },
    {
      label: user.status === "active" ? "停用账号" : "启用账号",
      icon: user.status === "active" ? "i-lucide-ban" : "i-lucide-check",
      onSelect: () => toggleStatus(user),
    },
  ];
  if (can("user:delete")) {
    items.push(
      { type: "separator" },
      {
        label: "删除用户",
        icon: "i-lucide-trash-2",
        color: "error",
        onSelect: () => askDelete(user),
      },
    );
  }
  return items;
}

function statusTone(status: AdminUser["status"]): "run" | "ended" {
  return status === "active" ? "run" : "ended";
}

function statusLabel(status: AdminUser["status"]): string {
  return status === "active" ? "已启用" : "已停用";
}
</script>

<template>
  <PageShell title="用户管理" description="统一管理平台账号、组织归属、角色与登录状态。" size="sm">
    <template #actions>
      <UButton
        icon="i-lucide-mail-plus"
        label="邀请成员"
        color="neutral"
        variant="outline"
        size="sm"
        @click="openInvite"
      />
      <UButton
        v-permission="'user:create'"
        icon="i-lucide-user-plus"
        label="新增用户"
        size="sm"
        @click="openCreate"
      />
    </template>

    <ToolbarBand :loading="loading" @refresh="reload">
      <template #filters>
        <SearchForm
          :bordered="false"
          :loading="loading"
          @submit="submitFilters"
          @reset="resetFilters"
        >
          <UInput
            v-model="filterDraft.keyword"
            icon="i-lucide-search"
            placeholder="搜索姓名、账号、邮箱或部门"
            size="sm"
            class="w-64"
            aria-label="搜索用户"
          />
          <USelect
            v-model="filterDraft.status"
            :items="statusOptions"
            size="sm"
            aria-label="状态筛选"
          />
          <USelect
            v-model="filterDraft.department"
            :items="departmentFilterOptions"
            size="sm"
            aria-label="部门筛选"
          />
          <USelect
            v-model="filterDraft.role"
            :items="roleFilterOptions"
            size="sm"
            aria-label="角色筛选"
          />
          <USelect
            v-model="filterDraft.mfa"
            :items="mfaOptions"
            size="sm"
            aria-label="MFA 状态筛选"
          />
          <template #advanced>
            <UInput
              v-model="filterDraft.phone"
              icon="i-lucide-phone"
              placeholder="按手机号筛选"
              size="sm"
              aria-label="手机号"
            />
            <DateInput
              v-model="filterDraft.joinedAfter"
              size="sm"
              :max="today"
              aria-label="加入日期不早于"
            />
          </template>
        </SearchForm>
      </template>
      <template #actions>
        <span v-if="filterDirty" class="text-xs text-warning">有未应用的修改</span>
        <span class="text-xs text-dimmed">共 {{ total }} 条</span>
      </template>
    </ToolbarBand>

    <DataTable
      v-model:page="page"
      v-model:page-size="pageSize"
      v-model:sorting="sorting"
      title="账号列表"
      description="点击详情查看完整资料，支持排序、筛选与导出"
      :columns="columns"
      :data="rows"
      :total="total"
      :loading="loading"
      :error="error"
      retryable
      unit-label="个用户"
      :page-size-options="[5, 15, 30]"
      empty-icon="i-lucide-users"
      empty-title="没有匹配的用户"
      empty-description="调整搜索关键词或筛选条件"
      storage-key="tagtag-admin:users-table"
      manual-sorting
      show-fullscreen
      show-settings
      show-export
      @retry="reload"
    >
      <template #name-cell="{ row }">
        <button
          type="button"
          class="flex min-w-0 items-center gap-3 rounded-md text-left focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:outline-none"
          @click="openDetail(row.original)"
        >
          <span
            class="accent-tile grid size-9 shrink-0 place-items-center rounded-full text-sm font-semibold"
            :style="{ '--accent-h': userHue(row.original) }"
          >
            {{ row.original.name.charAt(0) }}
          </span>
          <div class="min-w-0">
            <p class="truncate font-medium text-highlighted hover:text-primary">
              {{ row.original.name }}
            </p>
            <p class="truncate text-xs text-muted">@{{ row.original.username }}</p>
          </div>
        </button>
      </template>

      <template #department-cell="{ row }">
        <span class="text-xs text-default">{{ row.original.department }}</span>
      </template>

      <template #role-cell="{ row }">
        <UBadge :color="roleTone(row.original.role)" variant="soft" size="sm">
          {{ row.original.role }}
        </UBadge>
      </template>

      <template #status-cell="{ row }">
        <StatusDot
          :label="statusLabel(row.original.status)"
          :tone="statusTone(row.original.status)"
        />
      </template>

      <template #lastActive-cell="{ row }">
        <span class="text-xs text-muted">{{ row.original.lastActive }}</span>
      </template>

      <template #actions-cell="{ row }">
        <ContextMenu :items="rowMenuItems(row.original)">
          <div class="flex justify-end gap-1">
            <UButton
              icon="i-lucide-eye"
              size="xs"
              color="neutral"
              variant="ghost"
              aria-label="查看详情"
              title="查看详情"
              @click="openDetail(row.original)"
            />
            <UButton
              :icon="row.original.status === 'active' ? 'i-lucide-ban' : 'i-lucide-check'"
              size="xs"
              color="neutral"
              variant="ghost"
              :aria-label="row.original.status === 'active' ? '停用' : '启用'"
              :title="row.original.status === 'active' ? '停用' : '启用'"
              @click="toggleStatus(row.original)"
            />
            <UButton
              v-permission="'user:delete'"
              icon="i-lucide-trash-2"
              size="xs"
              color="error"
              variant="ghost"
              aria-label="删除"
              title="删除"
              @click="askDelete(row.original)"
            />
          </div>
        </ContextMenu>
      </template>
    </DataTable>

    <FormDialog
      v-model:open="inviteOpen"
      title="邀请成员"
      subtitle="受邀人将通过邮件完成注册"
      submit-label="发送邀请"
      :state="inviteDraft"
      :validate="validateInvite"
      :validate-on="['blur']"
      :on-submit="handleInvite"
    >
      <FormItem name="email" label="受邀人邮箱" required span="full">
        <UInput
          v-model="inviteDraft.email"
          type="email"
          placeholder="name@company.com"
          size="sm"
          class="w-full"
        />
      </FormItem>
      <FormItem name="role" label="预设角色" span="full">
        <DictSelect v-model="inviteDraft.role" dict="user-role" size="sm" class="w-full" />
      </FormItem>
    </FormDialog>

    <ConfirmDialog
      v-model:open="deleteOpen"
      danger
      title="删除用户"
      :subtitle="pendingDelete?.email"
      :description="`确定删除「${pendingDelete?.name ?? ''}」吗？该操作不可撤销。`"
      confirm-label="删除"
      @confirm="confirmDelete"
    />
  </PageShell>
</template>
