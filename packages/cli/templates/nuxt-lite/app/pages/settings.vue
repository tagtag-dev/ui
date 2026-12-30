<script setup lang="ts">
import { ref } from "vue";
import { useTagTag } from "@tagjs/core";
import { PageShell } from "@tagjs/ui";
import { useAdminDemoStore } from "~/stores/admin";

const message = useTagTag().messages;
const demoStore = useAdminDemoStore();

definePageMeta({ layout: "admin", title: "系统设置", permission: "settings:view" });

const config = useTagTag().config;
const auth = useAuthStore();

const saved = ref(false);
const preferences = ref({
  siteName: config.appName,
  pageSize: 20,
  compact: false,
});
const security = ref({
  timeout: "60",
  mfa: true,
  notify: true,
});

const timeoutOptions = [
  { label: "30 分钟", value: "30" },
  { label: "60 分钟", value: "60" },
  { label: "120 分钟", value: "120" },
];

function save(): void {
  // 演示：只改内存状态，接入后端后在这里提交接口。
  saved.value = true;
  message.success("设置已保存", { description: "设置项本身为演示表单，接入后端接口后持久化" });
}

function touch(): void {
  saved.value = false;
}

function resetDemoData(): void {
  demoStore.resetAll();
  saved.value = false;
  message.success("演示数据已恢复初始状态");
}
</script>

<template>
  <PageShell title="系统设置" description="应用信息、界面偏好与安全策略，接入后端后可持久化。">
    <div class="grid gap-4 lg:grid-cols-2">
      <div class="flex flex-col gap-4">
        <UCard>
          <template #header>
            <p class="font-medium text-highlighted">应用信息</p>
          </template>
          <dl class="grid gap-3 sm:grid-cols-2">
            <div>
              <dt class="text-sm text-muted">appName</dt>
              <dd class="text-sm text-highlighted">{{ config.appName }}</dd>
            </div>
            <div>
              <dt class="text-sm text-muted">storagePrefix</dt>
              <dd class="text-sm text-highlighted">{{ config.storagePrefix }}</dd>
            </div>
            <div>
              <dt class="text-sm text-muted">apiBase</dt>
              <dd class="text-sm text-highlighted">{{ config.apiBase }}</dd>
            </div>
            <div>
              <dt class="text-sm text-muted">demo</dt>
              <dd class="text-sm text-highlighted">
                {{ config.demo ? "开启" : "关闭（本地 mock 登录）" }}
              </dd>
            </div>
          </dl>
        </UCard>

        <UCard>
          <template #header>
            <p class="font-medium text-highlighted">当前账号</p>
          </template>
          <div class="flex items-center gap-3">
            <span
              class="grid size-10 shrink-0 place-items-center rounded-full bg-elevated text-sm font-semibold text-highlighted"
            >
              {{ auth.initials }}
            </span>
            <div class="min-w-0">
              <p class="truncate text-sm font-medium text-highlighted">{{ auth.displayName }}</p>
              <p class="truncate text-xs text-muted">{{ auth.roleLabel }}</p>
            </div>
          </div>
          <dl class="mt-4 grid gap-3 sm:grid-cols-2">
            <div>
              <dt class="text-sm text-muted">账号</dt>
              <dd class="text-sm text-highlighted">{{ auth.user?.username ?? "—" }}</dd>
            </div>
            <div>
              <dt class="text-sm text-muted">邮箱</dt>
              <dd class="text-sm text-highlighted">{{ auth.user?.email ?? "—" }}</dd>
            </div>
            <div>
              <dt class="text-sm text-muted">部门</dt>
              <dd class="text-sm text-highlighted">{{ auth.user?.department ?? "—" }}</dd>
            </div>
            <div>
              <dt class="text-sm text-muted">权限</dt>
              <dd class="text-sm text-highlighted">
                {{ auth.permissions.includes("*") ? "全部权限" : auth.permissions.join("、") }}
              </dd>
            </div>
          </dl>
        </UCard>
      </div>

      <div class="flex flex-col gap-4">
        <UCard>
          <template #header>
            <div class="flex items-center justify-between">
              <p class="font-medium text-highlighted">界面偏好</p>
              <span v-if="saved" class="text-xs text-primary">已保存</span>
            </div>
          </template>
          <div class="space-y-4">
            <UFormField label="站点名称" name="siteName">
              <UInput v-model="preferences.siteName" class="w-full" @update:model-value="touch" />
            </UFormField>
            <UFormField label="每页条数" name="pageSize">
              <USelect
                v-model="preferences.pageSize"
                :items="[10, 20, 50]"
                class="w-full"
                @update:model-value="touch"
              />
            </UFormField>
            <UFormField label="紧凑模式" name="compact" description="减少列表与卡片的留白。">
              <USwitch v-model="preferences.compact" @update:model-value="touch" />
            </UFormField>
          </div>
        </UCard>

        <UCard>
          <template #header>
            <p class="font-medium text-highlighted">安全设置</p>
          </template>
          <div class="space-y-4">
            <UFormField label="会话超时" name="timeout" description="无操作超过该时长后自动退出。">
              <USelect
                v-model="security.timeout"
                :items="timeoutOptions"
                class="w-full"
                @update:model-value="touch"
              />
            </UFormField>
            <UFormField label="强制双因素" name="mfa" description="管理员登录时必须完成二次验证。">
              <USwitch v-model="security.mfa" @update:model-value="touch" />
            </UFormField>
            <UFormField label="登录通知" name="notify" description="新设备登录时发送站内提醒。">
              <USwitch v-model="security.notify" @update:model-value="touch" />
            </UFormField>
            <div class="flex flex-wrap items-center gap-3">
              <UButton label="保存设置" @click="save" />
              <UButton
                color="neutral"
                variant="ghost"
                icon="i-lucide-rotate-ccw"
                label="重置演示数据"
                @click="resetDemoData"
              />
              <span class="text-xs text-muted">演示用：数据只保存在内存，刷新页面后重置。</span>
            </div>
          </div>
        </UCard>
      </div>
    </div>
  </PageShell>
</template>
