<script setup lang="ts">
import { ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useAuthStore, useTagTagConfig } from "@tagjs/core";
import { AuthLayout, BrandMark } from "@tagjs/ui";

const auth = useAuthStore();
const config = useTagTagConfig();
const route = useRoute();
const router = useRouter();

const rememberKey = `${config.storagePrefix}:login:user`;

function readRemembered(): string {
  try {
    return localStorage.getItem(rememberKey) ?? "";
  } catch {
    return "";
  }
}

const remembered = readRemembered();
const username = ref(remembered || "admin");
// 记住的账号不一定是 admin，别把 admin123 预填给 user 之类的账号。
const password = ref(remembered && remembered !== "admin" ? "" : "admin123");
const remember = ref(Boolean(remembered));

/** 只接受站内相对路径，避免 ?redirect= 变成任意外部跳转。 */
function safeRedirect(value: unknown): string {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//")) return "/";
  // 反斜杠和空白会被浏览器折叠成斜杠，`/\evil.com` 同样能跳出站。
  return /[\\\s]/.test(value) ? "/" : value;
}
const showPassword = ref(false);
const error = ref("");

function fill(name: string, secret: string): void {
  username.value = name;
  password.value = secret;
  error.value = "";
}

function persistRemembered(name: string): void {
  try {
    if (remember.value) localStorage.setItem(rememberKey, name);
    else localStorage.removeItem(rememberKey);
  } catch {
    // 隐私模式下忽略，不影响本次登录。
  }
}

async function submit(): Promise<void> {
  if (auth.loading) return;
  error.value = "";
  if (!username.value.trim() || !password.value) {
    error.value = "请输入账号与密码";
    return;
  }
  try {
    await auth.login({ username: username.value.trim(), password: password.value });
    persistRemembered(username.value.trim());
    await router.replace(safeRedirect(route.query.redirect));
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : "登录失败，请稍后重试";
  }
}
</script>

<template>
  <AuthLayout mode="centered" max-width="sm" :brand="config.adminTitle">
    <template #header>
      <div class="space-y-4">
        <div class="flex items-center gap-2.5">
          <span class="accent-tile grid size-10 shrink-0 place-items-center rounded-xl">
            <BrandMark class="size-5" />
          </span>
          <div class="min-w-0 leading-tight">
            <p class="truncate text-sm font-bold text-highlighted">{{ config.adminTitle }}</p>
            <p class="truncate text-11 text-muted">{{ config.adminSubtitle }}</p>
          </div>
        </div>
        <div>
          <h1 class="text-xl font-semibold text-highlighted">登录</h1>
          <p class="mt-1 text-sm text-muted">
            验证通过后进入后台，可体验用户、部门、菜单与系统设置。
          </p>
        </div>
      </div>
    </template>

    <form class="space-y-4" @submit.prevent="submit">
      <UFormField label="账号" name="username">
        <UInput
          v-model="username"
          autocomplete="username"
          icon="i-lucide-user"
          placeholder="admin"
          class="w-full"
        />
      </UFormField>

      <UFormField label="密码" name="password">
        <UInput
          v-model="password"
          :type="showPassword ? 'text' : 'password'"
          autocomplete="current-password"
          icon="i-lucide-lock"
          placeholder="admin123"
          class="w-full"
        >
          <template #trailing>
            <UButton
              color="neutral"
              variant="link"
              :padded="false"
              :icon="showPassword ? 'i-lucide-eye-off' : 'i-lucide-eye'"
              :aria-label="showPassword ? '隐藏密码' : '显示密码'"
              @click="showPassword = !showPassword"
            />
          </template>
        </UInput>
      </UFormField>

      <div class="flex items-center justify-between gap-3">
        <UCheckbox v-model="remember" label="记住账号" />
        <span class="text-xs text-muted">本地演示，不请求后端</span>
      </div>

      <UAlert
        v-if="error"
        color="error"
        variant="subtle"
        icon="i-lucide-circle-alert"
        :title="error"
      />

      <UButton type="submit" block icon="i-lucide-log-in" label="登录" :loading="auth.loading" />

      <div class="rounded-lg border border-default bg-elevated/40 p-3 text-xs text-muted">
        <p class="font-medium text-highlighted">演示账号</p>
        <p class="mt-1">管理员 admin / admin123 · 普通成员 user / user123</p>
        <div class="mt-2 flex flex-wrap gap-2">
          <UButton
            size="xs"
            color="neutral"
            variant="subtle"
            label="填入管理员"
            @click="fill('admin', 'admin123')"
          />
          <UButton
            size="xs"
            color="neutral"
            variant="subtle"
            label="填入普通成员"
            @click="fill('user', 'user123')"
          />
        </div>
      </div>
    </form>
  </AuthLayout>
</template>
