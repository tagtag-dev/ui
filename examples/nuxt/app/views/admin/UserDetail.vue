<script setup lang="ts">
/** 用户详情 —— 独立路由页面，资料、状态与账号操作集中展示。 */
import { computed, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { hueFromString, useTagTag } from "@tagjs/core";
import {
  ConfirmDialog,
  DataPanel,
  Descriptions,
  EmptyState,
  PageShell,
  StatusDot,
  formatChinaPhone,
} from "@tagjs/ui";
import type { DescriptionsItem } from "@tagjs/ui";
import DetailHero from "../../components/DetailHero.vue";
import { useAdminStore } from "../../stores/admin";

const message = useTagTag().messages;

const route = useRoute();
const router = useRouter();
const admin = useAdminStore();

const userId = computed(() => {
  const raw = route.params.id;
  return Array.isArray(raw) ? raw[0] : (raw ?? "");
});
const user = computed(() => admin.findUser(userId.value));
const userHue = computed(() => hueFromString(user.value?.username || user.value?.id || "user"));

const items = computed<DescriptionsItem[]>(() => {
  const current = user.value;
  if (!current) return [];
  return [
    { key: "username", label: "登录账号", value: current.username, mono: true },
    {
      key: "phone",
      label: "手机号",
      value: current.phone ? formatChinaPhone(current.phone) : "未绑定",
    },
    { key: "department", label: "所属部门", value: current.department },
    { key: "role", label: "角色", value: current.role },
    { key: "joinedAt", label: "加入时间", value: current.joinedAt },
    { key: "lastActive", label: "最近活跃", value: current.lastActive },
  ];
});

const deleteOpen = ref(false);

function goBack(): void {
  void router.push("/admin/users");
}

function edit(): void {
  void router.push(`/admin/users/${userId.value}/edit`);
}

function toggleStatus(): void {
  const next = admin.toggleUserStatus(userId.value);
  if (next) message.info(`已${next.status === "active" ? "启用" : "停用"}「${next.name}」`);
}

function resetPassword(): void {
  const current = user.value;
  if (!current) return;
  message.success("已发送重置邮件", { description: `重置链接已发往 ${current.email}` });
}

function confirmDelete(): void {
  const current = user.value;
  if (!current) return;
  admin.deleteUser(current.id);
  message.success("用户已删除", { description: `「${current.name}」已从列表移除` });
  goBack();
}
</script>

<template>
  <PageShell
    title="用户详情"
    :description="
      user
        ? `查看「${user.name}」的账号档案、组织归属与安全状态。`
        : '查看账号的完整资料与安全状态。'
    "
    size="sm"
    back
    @back="goBack"
  >
    <template v-if="user">
      <DetailHero
        eyebrow="账号档案"
        :title="user.name"
        :description="`@${user.username} · ${user.email}`"
        :hue="userHue"
      >
        <template #visual>
          <span
            class="accent-tile grid size-16 shrink-0 place-items-center rounded-2xl text-2xl font-semibold"
          >
            {{ user.name.charAt(0) }}
          </span>
        </template>
        <template #badges>
          <StatusDot
            :label="user.status === 'active' ? '已启用' : '已停用'"
            :tone="user.status === 'active' ? 'run' : 'ended'"
            variant="pill"
          />
          <UBadge color="primary" variant="soft" size="sm">{{ user.role }}</UBadge>
          <UBadge color="neutral" variant="soft" size="sm">{{ user.department }}</UBadge>
        </template>
        <template #meta>
          <span class="inline-flex items-center gap-1.5">
            <UIcon name="i-lucide-badge-check" class="size-3.5 text-dimmed" />
            用户 ID
            <span class="font-mono tabular-nums">{{ user.id }}</span>
          </span>
          <span class="inline-flex items-center gap-1.5">
            <UIcon name="i-lucide-calendar-days" class="size-3.5 text-dimmed" />
            加入于 {{ user.joinedAt }}
          </span>
          <span class="inline-flex items-center gap-1.5">
            <UIcon name="i-lucide-activity" class="size-3.5 text-dimmed" />
            最近活跃 {{ user.lastActive }}
          </span>
        </template>
        <template #actions>
          <UButton
            icon="i-lucide-pencil"
            label="编辑资料"
            color="neutral"
            variant="outline"
            size="sm"
            @click="edit"
          />
          <UButton
            :icon="user.status === 'active' ? 'i-lucide-ban' : 'i-lucide-circle-check'"
            :label="user.status === 'active' ? '停用账号' : '启用账号'"
            color="neutral"
            variant="soft"
            size="sm"
            @click="toggleStatus"
          />
        </template>
      </DetailHero>

      <div class="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <DataPanel title="账号资料" description="基础身份、联系方式与组织归属" padding="md">
          <Descriptions :items="items" :columns="2">
            <template #department="{ value }">
              <span class="inline-flex items-center gap-1.5">
                <UIcon name="i-lucide-building-2" class="size-3.5 text-dimmed" />
                {{ value }}
              </span>
            </template>
            <template #role="{ value }">
              <UBadge color="primary" variant="soft" size="sm">{{ value }}</UBadge>
            </template>
          </Descriptions>
        </DataPanel>

        <div class="space-y-4">
          <DataPanel title="安全与状态" description="当前账号的防护项" padding="md">
            <ul class="space-y-3.5 text-sm">
              <li class="flex items-start justify-between gap-3">
                <span class="flex min-w-0 items-start gap-2.5">
                  <span
                    class="grid size-8 shrink-0 place-items-center rounded-lg"
                    :class="
                      user.status === 'active'
                        ? 'bg-success/10 text-success'
                        : 'bg-elevated text-dimmed'
                    "
                  >
                    <UIcon name="i-lucide-user-round-check" class="size-4" />
                  </span>
                  <span class="min-w-0">
                    <span class="block text-xs font-medium text-highlighted">账号状态</span>
                    <span class="mt-0.5 block text-11 leading-relaxed text-dimmed">
                      {{ user.status === "active" ? "可正常登录与访问系统" : "已禁止登录该系统" }}
                    </span>
                  </span>
                </span>
                <StatusDot
                  class="shrink-0"
                  :label="user.status === 'active' ? '已启用' : '已停用'"
                  :tone="user.status === 'active' ? 'run' : 'ended'"
                  variant="pill"
                />
              </li>

              <li class="flex items-start justify-between gap-3 border-t border-default/60 pt-3.5">
                <span class="flex min-w-0 items-start gap-2.5">
                  <span
                    class="grid size-8 shrink-0 place-items-center rounded-lg"
                    :class="user.mfa ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning'"
                  >
                    <UIcon name="i-lucide-shield-check" class="size-4" />
                  </span>
                  <span class="min-w-0">
                    <span class="block text-xs font-medium text-highlighted">双因素认证</span>
                    <span class="mt-0.5 block text-11 leading-relaxed text-dimmed">
                      {{ user.mfa ? "登录时需要二次验证" : "尚未开启，建议引导开启" }}
                    </span>
                  </span>
                </span>
                <UBadge
                  class="shrink-0"
                  :color="user.mfa ? 'success' : 'warning'"
                  variant="soft"
                  size="sm"
                >
                  {{ user.mfa ? "已开启" : "未开启" }}
                </UBadge>
              </li>

              <li class="flex items-start justify-between gap-3 border-t border-default/60 pt-3.5">
                <span class="flex min-w-0 items-start gap-2.5">
                  <span
                    class="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary"
                  >
                    <UIcon name="i-lucide-key-round" class="size-4" />
                  </span>
                  <span class="min-w-0">
                    <span class="block text-xs font-medium text-highlighted">登录密码</span>
                    <span class="mt-0.5 block text-11 leading-relaxed text-dimmed">
                      由用户通过邮箱自行重置
                    </span>
                  </span>
                </span>
                <UBadge class="shrink-0" color="success" variant="soft" size="sm">已设置</UBadge>
              </li>
            </ul>
          </DataPanel>

          <DataPanel title="账号操作" description="敏感操作会记录到审计日志" padding="md">
            <div class="flex flex-col gap-2">
              <UButton
                block
                icon="i-lucide-mail"
                label="发送密码重置邮件"
                size="sm"
                color="neutral"
                variant="soft"
                @click="resetPassword"
              />
              <UButton
                v-permission="'user:delete'"
                block
                icon="i-lucide-trash-2"
                label="删除账号"
                size="sm"
                color="error"
                variant="ghost"
                @click="deleteOpen = true"
              />
            </div>
          </DataPanel>
        </div>
      </div>
    </template>

    <section v-else class="rounded-2xl border border-dashed border-default bg-elevated/20 p-6">
      <EmptyState
        icon="i-lucide-user-x"
        title="用户不存在"
        description="该账号可能已被删除，返回列表重新选择"
        action-label="返回用户列表"
        @action="goBack"
      />
    </section>

    <ConfirmDialog
      v-model:open="deleteOpen"
      danger
      title="删除用户"
      :subtitle="user?.email"
      :description="`确定删除「${user?.name ?? ''}」吗？该操作不可撤销。`"
      confirm-label="删除"
      @confirm="confirmDelete"
    />
  </PageShell>
</template>
