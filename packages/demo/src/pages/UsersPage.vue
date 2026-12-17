<script setup lang="ts">
/** 用户管理 —— 账号列表 + 详情抽屉，筛选、分页与状态切换走通用组件。 */
import { computed, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { hueFromString, message } from "@tagjs/core";
import {
  ConfirmDialog,
  DataTable,
  Descriptions,
  DictSelect,
  Drawer,
  FormDialog,
  FormItem,
  PageShell,
  PhoneInput,
  SearchForm,
  StatusDot,
  ToolbarBand,
  formatChinaPhone,
  isChinaMobile,
  registerDict,
  useListPage,
} from "@tagjs/ui";
import type { DataTableColumn, DescriptionsItem, DictOption } from "@tagjs/ui";

interface AdminUser {
  id: string;
  name: string;
  username: string;
  email: string;
  phone?: string;
  department: string;
  role: string;
  status: "active" | "disabled";
  mfa: boolean;
  joinedAt: string;
  lastActive: string;
}

const seed: AdminUser[] = [
  {
    id: "U-1001",
    name: "系统管理员",
    username: "admin",
    email: "admin@tagtag.cn",
    phone: "13800138000",
    department: "平台研发",
    role: "超级管理员",
    status: "active",
    mfa: true,
    joinedAt: "2024-03-12",
    lastActive: "刚刚",
  },
  {
    id: "U-1002",
    name: "李雷",
    username: "lilei",
    email: "lilei@tagtag.cn",
    phone: "13912345678",
    department: "前端组",
    role: "成员",
    status: "active",
    mfa: true,
    joinedAt: "2024-08-06",
    lastActive: "12 分钟前",
  },
  {
    id: "U-1003",
    name: "韩梅梅",
    username: "hanmeimei",
    email: "hanmeimei@tagtag.cn",
    department: "产品设计",
    role: "运营管理员",
    status: "active",
    mfa: false,
    joinedAt: "2024-09-18",
    lastActive: "1 小时前",
  },
  {
    id: "U-1004",
    name: "王强",
    username: "wangqiang",
    email: "wangqiang@tagtag.cn",
    department: "后端组",
    role: "成员",
    status: "disabled",
    mfa: false,
    joinedAt: "2025-01-09",
    lastActive: "3 天前",
  },
  {
    id: "U-1005",
    name: "赵敏",
    username: "zhaomin",
    email: "zhaomin@tagtag.cn",
    phone: "13700001111",
    department: "质量保障",
    role: "审计员",
    status: "active",
    mfa: true,
    joinedAt: "2025-02-21",
    lastActive: "昨天 18:42",
  },
  {
    id: "U-1006",
    name: "陈晨",
    username: "chenchen",
    email: "chenchen@tagtag.cn",
    department: "产品设计",
    role: "成员",
    status: "active",
    mfa: false,
    joinedAt: "2025-05-14",
    lastActive: "2 小时前",
  },
  {
    id: "U-1007",
    name: "周杰",
    username: "zhoujie",
    email: "zhoujie@tagtag.cn",
    department: "前端组",
    role: "成员",
    status: "active",
    mfa: false,
    joinedAt: "2025-07-02",
    lastActive: "45 分钟前",
  },
  {
    id: "U-1008",
    name: "吴敏",
    username: "wumin",
    email: "wumin@tagtag.cn",
    department: "平台研发",
    role: "访客",
    status: "disabled",
    mfa: false,
    joinedAt: "2025-09-27",
    lastActive: "2 周前",
  },
];

const users = ref<AdminUser[]>(seed);

interface UserFilters {
  keyword: string;
  status: "all" | "active" | "disabled";
  department: string;
}

/** 模拟服务端：按筛选 / 排序 / 分页返回当前页；接入后端时替换为真实接口即可。 */
async function fetchUsers(query: {
  page: number;
  pageSize: number;
  sorting: { id: string; desc: boolean }[];
  filters: UserFilters;
}): Promise<{ rows: AdminUser[]; total: number }> {
  await new Promise((resolve) => setTimeout(resolve, 120));
  const { keyword: kw, status, department } = query.filters;
  const needle = kw.trim().toLowerCase();
  const matched = users.value.filter((user) => {
    const statusOk = status === "all" || user.status === status;
    const deptOk = department === "all" || user.department === department;
    const kwOk =
      !needle ||
      [user.name, user.username, user.email, user.phone ?? "", user.department].some((field) =>
        field.toLowerCase().includes(needle),
      );
    return statusOk && deptOk && kwOk;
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
  detail: { selected: detailUser, open: detailOpen, show: openDetail },
  deletion: { selected: pendingDelete, open: deleteOpen, show: askDelete },
} = useListPage<AdminUser, UserFilters>({
  fetcher: fetchUsers,
  initialPageSize: 5,
  initialFilters: { keyword: "", status: "all", department: "all" },
  normalize: (filters) => ({ ...filters, keyword: filters.keyword.trim() }),
});

const route = useRoute();
const router = useRouter();

function nextUserId(): string {
  const max = users.value.reduce((highest, user) => {
    const num = Number(user.id.replace(/^U-/, ""));
    return Number.isFinite(num) ? Math.max(highest, num) : highest;
  }, 1000);
  return `U-${max + 1}`;
}

async function reloadAfterMutation(): Promise<void> {
  await reload();
  const lastPage = Math.max(1, Math.ceil(total.value / pageSize.value));
  if (page.value > lastPage) page.value = lastPage;
}

function userHue(user: AdminUser): number {
  return hueFromString(user.username || user.id);
}

function hasDuplicate(field: "username" | "email", value: string): boolean {
  const needle = value.trim().toLowerCase();
  if (!needle) return false;
  return users.value.some((user) => user[field].trim().toLowerCase() === needle);
}

const columns: DataTableColumn[] = [
  { key: "name", label: "用户", sortable: true, pinned: "left" },
  { key: "department", label: "部门", sortable: true },
  { key: "role", label: "角色", sortable: true },
  { key: "status", label: "状态", align: "center" },
  { key: "lastActive", label: "最近活跃", sortable: true, hideable: true },
  { key: "actions", label: "操作", align: "right", exportable: false, pinned: "right" },
];

// 新增用户
const createOpen = ref(false);
const draft = ref({
  name: "",
  username: "",
  email: "",
  phone: "",
  department: "平台研发",
  role: "成员",
});

function openCreate(): void {
  draft.value = {
    name: "",
    username: "",
    email: "",
    phone: "",
    department: "平台研发",
    role: "成员",
  };
  createOpen.value = true;
}

function validateDraft(state: Record<string, unknown>): { name: string; message: string }[] {
  const errors: { name: string; message: string }[] = [];
  if (!String(state.name ?? "").trim()) errors.push({ name: "name", message: "请填写姓名" });
  const username = String(state.username ?? "").trim();
  if (!username) errors.push({ name: "username", message: "请填写账号" });
  else if (hasDuplicate("username", username)) {
    errors.push({ name: "username", message: "该账号已存在" });
  }
  const email = String(state.email ?? "").trim();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push({ name: "email", message: "邮箱格式不正确" });
  } else if (email && hasDuplicate("email", email)) {
    errors.push({ name: "email", message: "该邮箱已被使用" });
  }
  const phone = String(state.phone ?? "").trim();
  if (phone && !isChinaMobile(phone)) {
    errors.push({ name: "phone", message: "手机号格式不正确" });
  }
  return errors;
}

function handleCreate(): void {
  const d = draft.value;
  users.value.unshift({
    id: nextUserId(),
    name: d.name.trim(),
    username: d.username.trim(),
    email: d.email.trim() || `${d.username.trim()}@tagtag.cn`,
    phone: d.phone || undefined,
    department: d.department,
    role: d.role,
    status: "active",
    mfa: false,
    joinedAt: new Date().toISOString().slice(0, 10),
    lastActive: "尚未登录",
  });
  void reloadAfterMutation();
  message.success("用户已创建", { description: `${d.name.trim()} 已加入 ${d.department}` });
}

function toggleStatus(user: AdminUser): void {
  user.status = user.status === "active" ? "disabled" : "active";
  void reloadAfterMutation();
  message.info(`已${user.status === "active" ? "启用" : "停用"}「${user.name}」`);
}

function resetPassword(user: AdminUser): void {
  message.success("已发送重置邮件", { description: `重置链接已发往 ${user.email}` });
}

// 详情抽屉
const detailItems = computed<DescriptionsItem[]>(() => {
  const user = detailUser.value;
  if (!user) return [];
  return [
    { key: "username", label: "登录账号", value: user.username, mono: true },
    {
      key: "phone",
      label: "手机号",
      value: user.phone ? formatChinaPhone(user.phone) : "未绑定",
    },
    { key: "department", label: "所属部门", value: user.department },
    { key: "role", label: "角色", value: user.role },
    { key: "mfa", label: "双因素认证", value: user.mfa ? "已开启" : "未开启" },
    { key: "joinedAt", label: "加入时间", value: user.joinedAt },
    { key: "lastActive", label: "最近活跃", value: user.lastActive },
  ];
});

// 删除二次确认
function askDeleteFromDrawer(): void {
  const user = detailUser.value;
  if (!user) return;
  detailOpen.value = false;
  askDelete(user);
}

function confirmDelete(): void {
  const user = pendingDelete.value;
  if (!user) return;
  users.value = users.value.filter((item) => item.id !== user.id);
  pendingDelete.value = null;
  void reloadAfterMutation();
  message.success("用户已删除", { description: `「${user.name}」已从列表移除` });
}

// 邀请成员：只发送邀请，不直接建号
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
  } else if (hasDuplicate("email", email)) {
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

// 支持从其它页面以 ?action=create 直接打开新增弹窗
function consumeCreateQuery(): void {
  if (route.query.action !== "create") return;
  openCreate();
  const nextQuery = { ...route.query };
  delete nextQuery.action;
  void router.replace({ query: nextQuery });
}

watch(() => route.query.action, consumeCreateQuery, { immediate: true });

const statusOptions = [
  { label: "全部状态", value: "all" },
  { label: "已启用", value: "active" },
  { label: "已停用", value: "disabled" },
];

const departmentOptions = ["平台研发", "前端组", "后端组", "产品设计", "质量保障"];
const departmentFilterOptions = [
  { label: "全部部门", value: "all" },
  ...departmentOptions.map((department) => ({ label: department, value: department })),
];

const roleDict: DictOption[] = [
  { label: "超级管理员", value: "超级管理员", color: "error", icon: "i-lucide-shield" },
  { label: "运营管理员", value: "运营管理员", color: "warning", icon: "i-lucide-settings" },
  { label: "审计员", value: "审计员", color: "info", icon: "i-lucide-scan-eye" },
  { label: "成员", value: "成员", color: "primary", icon: "i-lucide-user" },
  { label: "访客", value: "访客", color: "neutral", icon: "i-lucide-eye" },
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
            class="w-32"
            aria-label="状态筛选"
          />
          <USelect
            v-model="filterDraft.department"
            :items="departmentFilterOptions"
            size="sm"
            class="w-36"
            aria-label="部门筛选"
          />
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
      </template>
    </DataTable>

    <Drawer
      v-model:open="detailOpen"
      :title="detailUser?.name ?? '用户详情'"
      :subtitle="detailUser?.email"
      size="md"
      :show-footer="false"
    >
      <div v-if="detailUser" class="space-y-5">
        <div class="flex items-center gap-3">
          <span
            class="accent-tile grid size-12 shrink-0 place-items-center rounded-full text-lg font-semibold"
            :style="{ '--accent-h': userHue(detailUser) }"
          >
            {{ detailUser.name.charAt(0) }}
          </span>
          <div class="min-w-0 flex-1">
            <p class="truncate text-base font-semibold text-highlighted">{{ detailUser.name }}</p>
            <p class="truncate text-xs text-muted">
              @{{ detailUser.username }} · {{ detailUser.department }}
            </p>
          </div>
          <StatusDot
            :label="statusLabel(detailUser.status)"
            :tone="statusTone(detailUser.status)"
            variant="pill"
          />
        </div>

        <Descriptions :items="detailItems" :columns="1" bordered />

        <div class="flex flex-wrap gap-2">
          <UButton
            :icon="detailUser.status === 'active' ? 'i-lucide-ban' : 'i-lucide-check'"
            :label="detailUser.status === 'active' ? '停用账号' : '启用账号'"
            size="sm"
            color="neutral"
            variant="soft"
            @click="toggleStatus(detailUser)"
          />
          <UButton
            icon="i-lucide-key-round"
            label="重置密码"
            size="sm"
            color="neutral"
            variant="ghost"
            @click="resetPassword(detailUser)"
          />
          <UButton
            v-permission="'user:delete'"
            icon="i-lucide-trash-2"
            label="删除账号"
            size="sm"
            color="error"
            variant="ghost"
            @click="askDeleteFromDrawer"
          />
        </div>
      </div>
    </Drawer>

    <FormDialog
      v-model:open="createOpen"
      title="新增用户"
      subtitle="填写基础信息即可创建账号"
      submit-label="创建"
      :state="draft"
      :validate="validateDraft"
      :validate-on="['blur']"
      :columns="2"
      :on-submit="handleCreate"
    >
      <FormItem name="name" label="姓名" required>
        <UInput v-model="draft.name" placeholder="如：李雷" size="sm" class="w-full" />
      </FormItem>
      <FormItem name="username" label="账号" required>
        <UInput v-model="draft.username" placeholder="如：lilei" size="sm" class="w-full" />
      </FormItem>
      <FormItem name="email" label="邮箱" span="full">
        <UInput v-model="draft.email" placeholder="name@tagtag.cn" size="sm" class="w-full" />
      </FormItem>
      <FormItem name="phone" label="手机号">
        <PhoneInput v-model="draft.phone" size="sm" class="w-full" />
      </FormItem>
      <FormItem name="department" label="部门">
        <DictSelect v-model="draft.department" dict="user-department" size="sm" class="w-full" />
      </FormItem>
      <FormItem name="role" label="角色">
        <DictSelect v-model="draft.role" dict="user-role" size="sm" class="w-full" />
      </FormItem>
    </FormDialog>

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
