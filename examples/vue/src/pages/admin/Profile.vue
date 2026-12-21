<script setup lang="ts">
import { reactive, ref, watch } from "vue";
import { MODE_OPTIONS, useAuthStore, useThemeStore } from "@tagjs/core";
import {
  Alert,
  DataPanel,
  Form,
  FormItem,
  PageShell,
  PhoneInput,
  UserAvatar,
  isChinaMobile,
} from "@tagjs/ui";
import type { PageTabItem } from "@tagjs/ui";
import FlashBanner from "../../components/FlashBanner.vue";
import { useFlash } from "../../composables/useFlash";

const auth = useAuthStore();
const theme = useThemeStore();
const { message: flash, notify } = useFlash();

const tabs: PageTabItem[] = [
  { key: "profile", label: "基本资料", icon: "i-lucide-user-round" },
  { key: "security", label: "账号安全", icon: "i-lucide-shield-check" },
  { key: "preferences", label: "偏好设置", icon: "i-lucide-sliders-horizontal" },
];
const active = ref("profile");

const profile = reactive({
  displayName: auth.user?.displayName ?? "",
  email: auth.user?.email ?? "",
  phone: auth.user?.phone ?? "",
  department: auth.user?.department ?? "",
});

watch(
  () => auth.user,
  (user) => {
    if (!user) return;
    profile.displayName = user.displayName;
    profile.email = user.email ?? "";
    profile.phone = user.phone ?? "";
    profile.department = user.department ?? "";
  },
);

function validateProfile(state: Record<string, unknown>): { name: string; message: string }[] {
  const errors: { name: string; message: string }[] = [];
  if (!String(state.displayName ?? "").trim()) {
    errors.push({ name: "displayName", message: "请输入姓名" });
  }
  const email = String(state.email ?? "").trim();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push({ name: "email", message: "邮箱格式不正确" });
  }
  const phone = String(state.phone ?? "");
  if (phone && !isChinaMobile(phone)) {
    errors.push({ name: "phone", message: "请输入正确的 11 位手机号" });
  }
  return errors;
}

function saveProfile(): void {
  auth.updateProfile({
    displayName: profile.displayName.trim() || auth.displayName,
    email: profile.email.trim(),
    phone: profile.phone,
    department: profile.department.trim(),
  });
  notify("个人资料已保存");
}

const password = reactive({ current: "", next: "", confirm: "" });

function validatePassword(state: Record<string, unknown>): { name: string; message: string }[] {
  const errors: { name: string; message: string }[] = [];
  const current = String(state.current ?? "");
  const next = String(state.next ?? "");
  const confirm = String(state.confirm ?? "");
  if (!current) errors.push({ name: "current", message: "请输入当前密码" });
  if (!next) errors.push({ name: "next", message: "请输入新密码" });
  else {
    if (next.length < 8) errors.push({ name: "next", message: "新密码至少 8 位" });
    if (!/[A-Za-z]/.test(next) || !/\d/.test(next)) {
      errors.push({ name: "next", message: "新密码需同时包含字母与数字" });
    }
    if (current && next === current) {
      errors.push({ name: "next", message: "新密码不能与当前密码相同" });
    }
  }
  if (!confirm) errors.push({ name: "confirm", message: "请再次输入新密码" });
  else if (confirm !== next) errors.push({ name: "confirm", message: "两次输入的新密码不一致" });
  return errors;
}

function savePassword(): void {
  password.current = "";
  password.next = "";
  password.confirm = "";
  notify("演示环境不会真正修改密码");
}
</script>

<template>
  <PageShell
    title="个人资料"
    description="管理你的账户信息、登录安全与界面偏好。"
    :tabs="tabs"
    v-model:tab="active"
    size="sm"
  >
    <FlashBanner :message="flash" @close="flash = ''" />

    <template v-if="active === 'profile'">
      <div class="grid items-start gap-4 xl:grid-cols-[19rem_minmax(0,1fr)]">
        <DataPanel
          title="账户概览"
          description="当前登录身份"
          padding="md"
          class="xl:sticky xl:top-4"
        >
          <div
            class="overflow-hidden rounded-xl border border-default/60 bg-gradient-to-b from-elevated/70 to-elevated/20 p-4"
          >
            <div class="flex flex-col items-center text-center">
              <span class="relative rounded-full bg-default p-1 shadow-sm ring-1 ring-default/70">
                <UserAvatar
                  :id="auth.user?.username"
                  :name="auth.displayName"
                  :src="auth.user?.avatar"
                  size="lg"
                  labelled
                />
                <span
                  class="absolute right-0.5 bottom-0.5 size-2.5 rounded-full border-2 border-default bg-success"
                  aria-hidden="true"
                />
              </span>
              <p class="mt-3 truncate text-base font-semibold text-highlighted">
                {{ auth.displayName }}
              </p>
              <p class="truncate text-xs text-muted">{{ auth.user?.email || "未绑定邮箱" }}</p>
              <UBadge color="primary" variant="soft" size="sm" class="mt-2">
                {{ auth.roleLabel }}
              </UBadge>
            </div>
          </div>

          <dl class="mt-4 space-y-3 text-sm">
            <div class="flex items-center justify-between gap-3">
              <dt class="flex items-center gap-1.5 text-muted">
                <UIcon name="i-lucide-at-sign" class="size-3.5 text-dimmed" />
                账号
              </dt>
              <dd class="truncate font-medium text-default">{{ auth.user?.username || "—" }}</dd>
            </div>
            <div class="flex items-center justify-between gap-3">
              <dt class="flex items-center gap-1.5 text-muted">
                <UIcon name="i-lucide-building-2" class="size-3.5 text-dimmed" />
                部门
              </dt>
              <dd class="truncate font-medium text-default">{{ profile.department || "—" }}</dd>
            </div>
            <div class="flex items-center justify-between gap-3">
              <dt class="flex items-center gap-1.5 text-muted">
                <UIcon name="i-lucide-smartphone" class="size-3.5 text-dimmed" />
                手机
              </dt>
              <dd class="truncate font-medium text-default">{{ profile.phone || "未绑定" }}</dd>
            </div>
          </dl>

          <p
            class="mt-4 rounded-lg border border-default/60 bg-elevated/40 px-3 py-2 text-11 leading-relaxed text-dimmed"
          >
            资料修改只影响当前会话中的展示，不会同步到其他设备。
          </p>
        </DataPanel>

        <DataPanel title="基本资料" description="修改后立即更新当前会话中的展示信息" padding="md">
          <template #actions>
            <span class="inline-flex items-center gap-1 text-11 font-medium text-success">
              <UIcon name="i-lucide-circle-check" class="size-3.5" />
              即时生效
            </span>
          </template>

          <Form
            :state="profile"
            :validate="validateProfile"
            :columns="2"
            :show-cancel="false"
            submit-label="保存资料"
            @submit="saveProfile"
          >
            <FormItem name="displayName" label="姓名" required>
              <UInput
                v-model="profile.displayName"
                placeholder="请输入姓名"
                size="sm"
                class="w-full"
              />
            </FormItem>
            <FormItem name="department" label="部门">
              <UInput
                v-model="profile.department"
                placeholder="如：平台研发部"
                size="sm"
                class="w-full"
              />
            </FormItem>
            <FormItem name="email" label="邮箱" description="用于接收系统通知" span="full">
              <UInput
                v-model="profile.email"
                type="email"
                placeholder="name@tagtag.cn"
                size="sm"
                class="w-full"
              />
            </FormItem>
            <FormItem name="phone" label="手机号" description="用于安全验证" span="full">
              <PhoneInput v-model="profile.phone" size="sm" class="w-full" />
            </FormItem>
          </Form>
        </DataPanel>
      </div>
    </template>

    <template v-else-if="active === 'security'">
      <div class="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <DataPanel title="修改密码" description="定期更新密码以提升账号安全" padding="md">
          <Form
            :state="password"
            :validate="validatePassword"
            :columns="1"
            :show-cancel="false"
            submit-label="更新密码"
            @submit="savePassword"
          >
            <FormItem name="current" label="当前密码" required>
              <UInput
                v-model="password.current"
                type="password"
                autocomplete="current-password"
                placeholder="请输入当前密码"
                size="sm"
                class="w-full"
              />
            </FormItem>
            <FormItem name="next" label="新密码" required>
              <UInput
                v-model="password.next"
                type="password"
                autocomplete="new-password"
                placeholder="至少 8 位，包含字母与数字"
                size="sm"
                class="w-full"
              />
            </FormItem>
            <FormItem name="confirm" label="确认新密码" required>
              <UInput
                v-model="password.confirm"
                type="password"
                autocomplete="new-password"
                placeholder="再次输入新密码"
                size="sm"
                class="w-full"
              />
            </FormItem>
          </Form>
        </DataPanel>

        <div class="space-y-4">
          <DataPanel title="安全状态" description="当前账号的防护项" padding="md">
            <ul class="space-y-3 text-sm">
              <li class="flex items-center justify-between gap-3">
                <span class="flex items-center gap-2">
                  <span
                    class="grid size-7 place-items-center rounded-lg bg-success/10 text-success"
                  >
                    <UIcon name="i-lucide-lock" class="size-3.5" />
                  </span>
                  登录密码
                </span>
                <UBadge color="success" variant="soft" size="sm">已设置</UBadge>
              </li>
              <li class="flex items-center justify-between gap-3">
                <span class="flex items-center gap-2">
                  <span
                    class="grid size-7 place-items-center rounded-lg"
                    :class="
                      auth.user?.phone ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning'
                    "
                  >
                    <UIcon name="i-lucide-smartphone" class="size-3.5" />
                  </span>
                  手机绑定
                </span>
                <UBadge :color="auth.user?.phone ? 'success' : 'warning'" variant="soft" size="sm">
                  {{ auth.user?.phone ? "已绑定" : "未绑定" }}
                </UBadge>
              </li>
              <li class="flex items-center justify-between gap-3">
                <span class="flex items-center gap-2">
                  <span
                    class="grid size-7 place-items-center rounded-lg bg-warning/10 text-warning"
                  >
                    <UIcon name="i-lucide-shield-check" class="size-3.5" />
                  </span>
                  双因素认证
                </span>
                <UBadge color="warning" variant="soft" size="sm">未开启</UBadge>
              </li>
            </ul>
          </DataPanel>

          <Alert
            tone="info"
            title="密码由认证服务托管"
            description="演示环境仅校验输入，不会真正修改密码；接入后端后在此调用修改密码接口。"
          />
        </div>
      </div>
    </template>

    <template v-else>
      <div class="grid items-start gap-4 xl:grid-cols-2">
        <DataPanel title="外观模式" description="亮色、暗色或跟随系统" padding="md">
          <template #actions>
            <span class="text-11 text-muted">{{ theme.currentPreset?.name ?? "自定义" }}</span>
          </template>
          <div class="grid grid-cols-3 gap-1 rounded-xl bg-elevated/60 p-1">
            <UButton
              v-for="mode in MODE_OPTIONS"
              :key="mode.value"
              size="sm"
              block
              class="justify-center"
              :icon="mode.icon"
              :label="mode.label"
              :color="theme.settings.mode === mode.value ? 'primary' : 'neutral'"
              :variant="theme.settings.mode === mode.value ? 'solid' : 'ghost'"
              :aria-pressed="theme.settings.mode === mode.value"
              @click="theme.setMode(mode.value)"
            />
          </div>
          <p class="mt-3 text-11 leading-relaxed text-dimmed">
            主题与配色可在系统设置中继续微调，修改会即时保存。
          </p>
        </DataPanel>

        <DataPanel title="界面效果" description="渐变与排版" padding="md">
          <div class="flex items-center justify-between gap-4">
            <div class="min-w-0">
              <h3 class="text-sm font-medium text-highlighted">装饰渐变</h3>
              <p class="text-11 leading-relaxed text-dimmed">关闭后氛围光、侧栏与顶栏改为纯色。</p>
            </div>
            <USwitch
              :model-value="theme.settings.gradients"
              size="sm"
              aria-label="启用装饰渐变"
              @update:model-value="theme.applyGradients"
            />
          </div>

          <div class="mt-4 flex items-center justify-between gap-3 border-t border-default pt-4">
            <div class="min-w-0">
              <h3 class="text-sm font-medium text-highlighted">正文大小</h3>
              <p class="text-11 text-dimmed">当前 {{ theme.settings.fontSize }}px</p>
            </div>
            <UButton
              to="/admin/settings"
              size="xs"
              color="neutral"
              variant="ghost"
              trailing-icon="i-lucide-arrow-right"
              label="系统设置"
            />
          </div>
        </DataPanel>
      </div>
    </template>
  </PageShell>
</template>
