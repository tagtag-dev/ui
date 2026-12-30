<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useTagTag } from "@tagjs/core";
import { ConfirmDialog, Dialog, PageShell } from "@tagjs/ui";
import { storeToRefs } from "pinia";
import type { AdminUser } from "~/data/admin";
import { useAdminDemoStore } from "~/stores/admin";

const message = useTagTag().messages;
const { users: rows, departments } = storeToRefs(useAdminDemoStore());
const USER_ACTION_PERMISSIONS = ["user:update", "user:delete"];

definePageMeta({ layout: "admin", title: "用户管理", permission: "user:view" });

const keyword = ref("");
const status = ref("all");
const department = ref("all");

const statusOptions = [
  { label: "全部状态", value: "all" },
  { label: "正常", value: "active" },
  { label: "停用", value: "disabled" },
];

const departmentFilterOptions = computed(() => [
  { label: "全部部门", value: "all" },
  ...[...new Set(rows.value.map((user) => user.department))].map((name) => ({
    label: name,
    value: name,
  })),
]);

const departmentNames = computed(() =>
  departments.value.filter((item) => item.id !== "root").map((item) => item.name),
);
const roleOptions = ["超级管理员", "运营管理员", "审计员", "成员", "访客"];

const filtered = computed(() => {
  const needle = keyword.value.trim().toLowerCase();
  return rows.value.filter((user) => {
    const statusMatched = status.value === "all" || user.status === status.value;
    const departmentMatched = department.value === "all" || user.department === department.value;
    const keywordMatched =
      !needle ||
      [user.name, user.username, user.email, user.department].some((field) =>
        field.toLowerCase().includes(needle),
      );
    return statusMatched && departmentMatched && keywordMatched;
  });
});

const page = ref(1);
const pageSize = 5;
const pageCount = computed(() => Math.max(1, Math.ceil(filtered.value.length / pageSize)));
const paged = computed(() =>
  filtered.value.slice((page.value - 1) * pageSize, page.value * pageSize),
);

watch([keyword, status, department], () => {
  page.value = 1;
});

// 删除/改部门后，当前筛选值可能已不存在，否则列表会一直停在空结果。
watch(departmentFilterOptions, (options) => {
  if (!options.some((option) => option.value === department.value)) {
    department.value = "all";
  }
});

watch(pageCount, (count) => {
  if (page.value > count) page.value = count;
});

const dialogOpen = ref(false);
const editingId = ref<string | null>(null);
const draft = ref({
  name: "",
  username: "",
  email: "",
  department: "平台研发",
  role: "成员",
});

const formTitle = computed(() => (editingId.value ? "编辑用户" : "新增用户"));

function openCreate(): void {
  editingId.value = null;
  draft.value = {
    name: "",
    username: "",
    email: "",
    department: departmentNames.value[0] ?? "",
    role: "成员",
  };
  dialogOpen.value = true;
}

function openEdit(user: AdminUser): void {
  editingId.value = user.id;
  draft.value = {
    name: user.name,
    username: user.username,
    email: user.email,
    department: user.department,
    role: user.role,
  };
  dialogOpen.value = true;
}

function save(): void {
  const name = draft.value.name.trim();
  const username = draft.value.username.trim();
  const email = draft.value.email.trim();
  if (!name || !username) {
    message.warning("请填写姓名与账号");
    return;
  }
  if (email && !email.includes("@")) {
    message.warning("邮箱格式不正确");
    return;
  }
  if (
    rows.value.some(
      (user) => user.id !== editingId.value && user.username.toLowerCase() === username.toLowerCase(),
    )
  ) {
    message.warning("账号已存在，请换一个账号");
    return;
  }
  if (!departmentNames.value.includes(draft.value.department)) {
    message.warning("请选择有效部门");
    return;
  }
  if (editingId.value) {
    rows.value = rows.value.map((user) =>
      user.id === editingId.value ? { ...user, ...draft.value, name, username, email } : user,
    );
    message.success("用户已更新", { description: name });
  } else {
    rows.value = [
      {
        id: `U-${Date.now()}`,
        name,
        username,
        email,
        department: draft.value.department,
        role: draft.value.role,
        status: "active",
        joinedAt: new Date().toISOString().slice(0, 10),
        lastActive: "刚刚",
      },
      ...rows.value,
    ];
    message.success("用户已创建", { description: `${name} 已加入 ${draft.value.department}` });
  }
  dialogOpen.value = false;
}

function toggleStatus(user: AdminUser): void {
  user.status = user.status === "active" ? "disabled" : "active";
  message.info(`已${user.status === "active" ? "启用" : "停用"}「${user.name}」`);
}

const removeOpen = ref(false);
const removing = ref<AdminUser | null>(null);

function askRemove(user: AdminUser): void {
  removing.value = user;
  removeOpen.value = true;
}

function confirmRemove(): void {
  if (!removing.value) return;
  rows.value = rows.value.filter((user) => user.id !== removing.value?.id);
  message.success("用户已删除", { description: `「${removing.value.name}」已从列表移除` });
  removing.value = null;
}
</script>

<template>
  <PageShell
    title="用户管理"
    description="账号列表支持筛选、分页与增删改；演示数据跨页面保留，操作按钮随当前账号权限显示。"
  >
    <UCard>
      <div class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div class="flex flex-col gap-2 sm:flex-row sm:items-center">
          <UInput
            v-model="keyword"
            icon="i-lucide-search"
            placeholder="搜索姓名 / 账号 / 邮箱"
            class="w-full sm:w-64"
          />
          <USelect v-model="status" :items="statusOptions" class="w-full sm:w-32" />
          <USelect v-model="department" :items="departmentFilterOptions" class="w-full sm:w-36" />
        </div>
        <UButton
          v-permission="'user:create'"
          icon="i-lucide-plus"
          label="新增用户"
          @click="openCreate"
        />
      </div>

      <div class="mt-4 overflow-x-auto rounded-lg border border-default">
        <table class="w-full min-w-184 text-left text-sm">
          <thead class="bg-elevated/60 text-xs text-muted">
            <tr>
              <th class="px-3 py-2 font-medium">用户</th>
              <th class="px-3 py-2 font-medium">部门</th>
              <th class="px-3 py-2 font-medium">角色</th>
              <th class="px-3 py-2 font-medium">状态</th>
              <th class="px-3 py-2 font-medium">加入时间</th>
              <th v-permission="USER_ACTION_PERMISSIONS" class="px-3 py-2 text-right font-medium">
                操作
              </th>
            </tr>
          </thead>
          <tbody class="divide-y divide-default">
            <tr v-for="user in paged" :key="user.id" class="transition-colors hover:bg-elevated/40">
              <td class="px-3 py-2.5">
                <div class="flex items-center gap-2.5">
                  <span
                    class="grid size-8 shrink-0 place-items-center rounded-full bg-elevated text-xs font-semibold text-highlighted"
                  >
                    {{ user.name.slice(0, 1) }}
                  </span>
                  <div class="min-w-0">
                    <p class="truncate font-medium text-highlighted">{{ user.name }}</p>
                    <p class="truncate text-xs text-muted">
                      {{ user.username }} · {{ user.email }}
                    </p>
                  </div>
                </div>
              </td>
              <td class="px-3 py-2.5 text-muted">{{ user.department }}</td>
              <td class="px-3 py-2.5 text-muted">{{ user.role }}</td>
              <td class="px-3 py-2.5">
                <UBadge
                  :color="user.status === 'active' ? 'success' : 'neutral'"
                  variant="subtle"
                  :label="user.status === 'active' ? '正常' : '停用'"
                />
              </td>
              <td class="px-3 py-2.5 text-xs text-muted">{{ user.joinedAt }}</td>
              <td v-permission="USER_ACTION_PERMISSIONS" class="px-3 py-2.5">
                <div class="flex justify-end gap-1">
                  <UButton
                    v-permission="'user:update'"
                    size="xs"
                    color="neutral"
                    variant="ghost"
                    icon="i-lucide-pencil"
                    label="编辑"
                    @click="openEdit(user)"
                  />
                  <UButton
                    v-permission="'user:update'"
                    size="xs"
                    color="neutral"
                    variant="ghost"
                    :label="user.status === 'active' ? '停用' : '启用'"
                    @click="toggleStatus(user)"
                  />
                  <UButton
                    v-permission="'user:delete'"
                    size="xs"
                    color="error"
                    variant="ghost"
                    icon="i-lucide-trash-2"
                    label="删除"
                    @click="askRemove(user)"
                  />
                </div>
              </td>
            </tr>
            <tr v-if="!paged.length">
              <td colspan="6" class="px-3 py-10 text-center text-sm text-muted">
                没有符合条件的用户，试试清空筛选条件。
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
        <span>共 {{ filtered.length }} 条 · 第 {{ page }} / {{ pageCount }} 页</span>
        <div class="flex gap-1.5">
          <UButton
            size="xs"
            color="neutral"
            variant="subtle"
            icon="i-lucide-chevron-left"
            label="上一页"
            :disabled="page <= 1"
            @click="page -= 1"
          />
          <UButton
            size="xs"
            color="neutral"
            variant="subtle"
            icon="i-lucide-chevron-right"
            label="下一页"
            :disabled="page >= pageCount"
            @click="page += 1"
          />
        </div>
      </div>
    </UCard>

    <Dialog
      v-model:open="dialogOpen"
      :title="formTitle"
      icon="i-lucide-user-round"
      :close-on-confirm="false"
      confirm-label="保存"
      @confirm="save"
    >
      <div class="grid gap-4 sm:grid-cols-2">
        <UFormField label="姓名" name="name" required>
          <UInput v-model="draft.name" class="w-full" placeholder="张三" />
        </UFormField>
        <UFormField label="账号" name="username" required>
          <UInput v-model="draft.username" class="w-full" placeholder="zhangsan" />
        </UFormField>
        <UFormField label="邮箱" name="email" class="sm:col-span-2">
          <UInput v-model="draft.email" type="email" class="w-full" placeholder="name@tagtag.cn" />
        </UFormField>
        <UFormField label="部门" name="department">
          <USelect v-model="draft.department" :items="departmentNames" class="w-full" />
        </UFormField>
        <UFormField label="角色" name="role">
          <USelect v-model="draft.role" :items="roleOptions" class="w-full" />
        </UFormField>
      </div>
    </Dialog>

    <ConfirmDialog
      v-model:open="removeOpen"
      danger
      title="删除用户"
      :subtitle="removing?.name ?? ''"
      description="只会从用户列表移除；本地演示账号密码由 auth/mock.ts 管理，刷新页面可恢复列表。"
      @confirm="confirmRemove"
      @cancel="removing = null"
    />
  </PageShell>
</template>
