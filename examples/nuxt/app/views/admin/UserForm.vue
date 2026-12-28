<script setup lang="ts">
/** 用户新增 / 编辑 —— 独立路由页面，按 `:id` 是否存在切换模式。 */
import { computed, reactive } from "vue";
import { useRoute, useRouter } from "vue-router";
import { hueFromString, useTagTag } from "@tagjs/core";
import {
  DictSelect,
  EmptyState,
  Form,
  FormItem,
  PageShell,
  PhoneInput,
  StatusDot,
  isChinaMobile,
} from "@tagjs/ui";
import FormSurface from "../../components/FormSurface.vue";
import PreviewCard from "../../components/PreviewCard.vue";
import { ADMIN_DEPARTMENTS_OPTIONS } from "../../data/admin";
import { useAdminStore } from "../../stores/admin";

const message = useTagTag().messages;

const route = useRoute();
const router = useRouter();
const admin = useAdminStore();

const userId = computed(() => {
  const raw = route.params.id;
  return Array.isArray(raw) ? raw[0] : (raw ?? "");
});
const editing = computed(() => Boolean(userId.value));
const current = computed(() => admin.findUser(userId.value));

const draft = reactive({
  name: current.value?.name ?? "",
  username: current.value?.username ?? "",
  email: current.value?.email ?? "",
  phone: current.value?.phone ?? "",
  department: current.value?.department ?? ADMIN_DEPARTMENTS_OPTIONS[0],
  role: current.value?.role ?? "成员",
});

const departmentOptions = [...ADMIN_DEPARTMENTS_OPTIONS].map((department) => ({
  label: department,
  value: department,
}));
const roleOptions = ["超级管理员", "运营管理员", "审计员", "成员", "访客"].map((role) => ({
  label: role,
  value: role,
}));

const previewName = computed(() => draft.name.trim() || "未命名用户");
const previewUsername = computed(() => draft.username.trim() || "username");
const previewHue = computed(() =>
  hueFromString(draft.username.trim() || draft.name.trim() || "new-user"),
);
const previewStatus = computed(() => current.value?.status ?? "active");

const checklist = computed(() => [
  { label: "填写姓名", done: Boolean(draft.name.trim()) },
  { label: "设置登录账号", done: Boolean(draft.username.trim()) },
  { label: "填写有效邮箱", done: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim()) },
  { label: "绑定手机号", done: isChinaMobile(draft.phone.trim()) },
]);
const completedCount = computed(() => checklist.value.filter((item) => item.done).length);
const completionPercent = computed(() =>
  Math.round((completedCount.value / checklist.value.length) * 100),
);

function validate(state: Record<string, unknown>): { name: string; message: string }[] {
  const errors: { name: string; message: string }[] = [];
  if (!String(state.name ?? "").trim()) errors.push({ name: "name", message: "请填写姓名" });
  const username = String(state.username ?? "").trim();
  if (!username) errors.push({ name: "username", message: "请填写账号" });
  else if (admin.hasDuplicateUser("username", username, userId.value || undefined)) {
    errors.push({ name: "username", message: "该账号已存在" });
  }
  const email = String(state.email ?? "").trim();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push({ name: "email", message: "邮箱格式不正确" });
  } else if (email && admin.hasDuplicateUser("email", email, userId.value || undefined)) {
    errors.push({ name: "email", message: "该邮箱已被使用" });
  }
  const phone = String(state.phone ?? "").trim();
  if (phone && !isChinaMobile(phone)) {
    errors.push({ name: "phone", message: "手机号格式不正确" });
  }
  return errors;
}

function goBack(): void {
  void router.push("/admin/users");
}

function handleSubmit(): void {
  if (editing.value) {
    const user = admin.updateUser(userId.value, draft);
    if (!user) return;
    message.success("用户已更新", { description: user.name });
    void router.push(`/admin/users/${user.id}`);
    return;
  }
  const user = admin.createUser(draft);
  message.success("用户已创建", { description: `${user.name} 已加入 ${user.department}` });
  void router.push("/admin/users");
}
</script>

<template>
  <PageShell
    :title="editing ? '编辑用户' : '新增用户'"
    :description="
      editing ? '修改账号资料、组织归属与角色，保存后即时生效。' : '填写基础信息即可创建平台账号。'
    "
    size="sm"
    back
    @back="goBack"
  >
    <template #meta>
      <span
        class="inline-flex items-center gap-1.5 rounded-full border border-default bg-elevated/40 px-2.5 py-1 text-12 text-muted"
      >
        <span class="size-1.5 rounded-full bg-primary" aria-hidden="true" />
        {{ editing ? `正在编辑 · ${current?.id ?? "用户"}` : "创建后默认启用" }}
      </span>
    </template>

    <div
      v-if="!editing || current"
      class="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_20rem]"
    >
      <FormSurface
        eyebrow="账号资料"
        :title="editing ? '编辑基础资料' : '填写基础信息'"
        :description="
          editing
            ? '调整姓名、登录账号与组织归属，角色决定其可见模块。'
            : '姓名与登录账号为必填项，邮箱和手机号用于通知与安全验证。'
        "
        icon="i-lucide-user-round"
        :hue="previewHue"
      >
        <template #extra>
          <UBadge :color="editing ? 'primary' : 'success'" variant="soft" size="sm">
            {{ editing ? "编辑中" : "新建" }}
          </UBadge>
        </template>

        <Form
          :state="draft"
          :validate="validate"
          :validate-on="['blur']"
          :columns="2"
          :submit-label="editing ? '保存修改' : '创建用户'"
          :cancel-label="editing ? '取消' : '返回列表'"
          @submit="handleSubmit"
          @cancel="goBack"
        >
          <FormItem name="name" label="姓名" required description="用于系统内展示与审批记录">
            <UInput v-model="draft.name" placeholder="如：李雷" class="w-full" />
          </FormItem>
          <FormItem name="username" label="账号" required description="登录账号需唯一">
            <UInput v-model="draft.username" placeholder="如：lilei" class="w-full" />
          </FormItem>
          <FormItem name="email" label="邮箱" description="用于接收通知与找回密码" span="full">
            <UInput v-model="draft.email" placeholder="name@tagtag.cn" class="w-full" />
          </FormItem>
          <FormItem name="phone" label="手机号" description="选填，用于安全验证">
            <PhoneInput v-model="draft.phone" class="w-full" />
          </FormItem>
          <FormItem name="department" label="所属部门">
            <DictSelect v-model="draft.department" :dict="departmentOptions" class="w-full" />
          </FormItem>
          <FormItem name="role" label="角色" description="决定该账号可见的模块与操作" span="full">
            <DictSelect v-model="draft.role" :dict="roleOptions" class="w-full" />
          </FormItem>
        </Form>
      </FormSurface>

      <aside class="space-y-5 xl:sticky xl:top-5">
        <PreviewCard>
          <div class="flex flex-col items-center text-center">
            <span
              class="accent-tile grid size-16 place-items-center rounded-2xl text-2xl font-semibold"
              :style="{ '--accent-h': previewHue }"
            >
              {{ previewName.charAt(0) }}
            </span>
            <p class="mt-3 max-w-full truncate text-base font-semibold text-highlighted">
              {{ previewName }}
            </p>
            <p class="mt-0.5 max-w-full truncate text-xs text-muted">@{{ previewUsername }}</p>
            <div class="mt-2.5 flex flex-wrap justify-center gap-1.5">
              <UBadge color="primary" variant="soft" size="sm">{{ draft.role || "成员" }}</UBadge>
              <UBadge color="neutral" variant="soft" size="sm">
                {{ draft.department || "未分配部门" }}
              </UBadge>
            </div>
            <StatusDot
              class="mt-3"
              :label="previewStatus === 'active' ? '账号启用' : '账号停用'"
              :tone="previewStatus === 'active' ? 'run' : 'ended'"
              variant="pill"
            />
          </div>

          <dl class="mt-4 space-y-2.5 border-t border-default/70 pt-4 text-xs">
            <div class="flex items-center justify-between gap-3">
              <dt class="flex items-center gap-1.5 text-muted">
                <UIcon name="i-lucide-mail" class="size-3.5 text-dimmed" />
                邮箱
              </dt>
              <dd class="truncate text-default">{{ draft.email.trim() || "未填写" }}</dd>
            </div>
            <div class="flex items-center justify-between gap-3">
              <dt class="flex items-center gap-1.5 text-muted">
                <UIcon name="i-lucide-smartphone" class="size-3.5 text-dimmed" />
                手机号
              </dt>
              <dd class="truncate text-default">{{ draft.phone.trim() || "未绑定" }}</dd>
            </div>
          </dl>
        </PreviewCard>

        <section class="rounded-2xl border border-default bg-elevated/20 p-4">
          <div class="flex items-center justify-between gap-3">
            <p class="flex items-center gap-1.5 text-xs font-medium text-highlighted">
              <UIcon name="i-lucide-list-checks" class="size-4 text-primary" />
              信息完整度
            </p>
            <span class="text-12 tabular-nums text-muted">
              {{ completedCount }}/{{ checklist.length }}
            </span>
          </div>
          <div class="mt-2.5 h-1.5 overflow-hidden rounded-full bg-elevated">
            <div
              class="h-full rounded-full bg-primary transition-[width] duration-slow"
              :style="{ width: `${completionPercent}%` }"
            />
          </div>
          <ul class="mt-3 space-y-2">
            <li
              v-for="item in checklist"
              :key="item.label"
              class="flex items-center gap-2 text-xs"
              :class="item.done ? 'text-default' : 'text-dimmed'"
            >
              <UIcon
                :name="item.done ? 'i-lucide-circle-check' : 'i-lucide-circle-dashed'"
                class="size-3.5 shrink-0"
                :class="item.done ? 'text-success' : 'text-dimmed'"
              />
              {{ item.label }}
            </li>
          </ul>
        </section>

        <p
          class="rounded-xl border border-dashed border-default px-4 py-3 text-12 leading-relaxed text-dimmed"
        >
          保存后状态默认为「已启用」；登录密码由用户通过邮箱自行设置。
        </p>
      </aside>
    </div>

    <section v-else class="rounded-2xl border border-dashed border-default bg-elevated/20 p-6">
      <EmptyState
        icon="i-lucide-user-x"
        title="用户不存在"
        description="该账号可能已被删除，返回列表重新选择"
        action-label="返回用户列表"
        @action="goBack"
      />
    </section>
  </PageShell>
</template>
