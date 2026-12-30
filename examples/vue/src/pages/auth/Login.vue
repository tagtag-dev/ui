<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { MODE_OPTIONS, useAuthStore, useTagTag, useThemeStore } from "@tagjs/core";
import { AuthLayout, BrandMark, PasswordInput, type DropdownMenuItem } from "@tagjs/ui";
import ProjectLinksButton from "../../components/ProjectLinksButton.vue";

const auth = useAuthStore();
const router = useRouter();
const route = useRoute();
const config = useTagTag().config;
const theme = useThemeStore();

const rememberKey = `${config.storagePrefix}:login:remembered`;

function readRemembered(): string {
  try {
    return localStorage.getItem(rememberKey) ?? "";
  } catch {
    return "";
  }
}

function persistRemembered(name: string): void {
  try {
    if (remember.value) localStorage.setItem(rememberKey, name);
    else localStorage.removeItem(rememberKey);
  } catch {
    return;
  }
}

const rememberedUser = readRemembered();

const remember = ref(Boolean(rememberedUser));
const username = ref(config.demo ? rememberedUser || "admin" : rememberedUser);
const password = ref(config.demo ? "admin123" : "");
const error = ref("");
const demoLoading = ref(false);
const capsLock = ref(false);

const props = withDefaults(defineProps<{ appVersion?: string }>(), { appVersion: "0.0.0" });
const appVersion = props.appVersion;
const year = new Date().getFullYear();

const currentMode = computed(
  () => MODE_OPTIONS.find((item) => item.value === theme.settings.mode) ?? MODE_OPTIONS[2],
);

const modeItems = computed<DropdownMenuItem[]>(() =>
  MODE_OPTIONS.map((item) => ({
    label: item.label,
    icon: item.icon,
    checked: theme.settings.mode === item.value,
    onSelect: () => theme.setMode(item.value),
  })),
);

watch([username, password], () => {
  error.value = "";
});

/**
 * 大写锁定提示。
 *
 * <p>密码管理器、输入法或浏览器扩展会在登录页派发合成的 `keydown`/`keyup`（普通
 * `Event`），它们没有 `getModifierState`，直接调用会抛 TypeError。先收窄事件类型，
 * 只处理真实的键盘事件。
 */
function trackCapsLock(event: Event): void {
  if (!(event instanceof KeyboardEvent)) return;
  capsLock.value = event.getModifierState("CapsLock");
}

const redirect = computed(() => {
  const target = route.query.redirect;
  if (typeof target === "string" && target.startsWith("/") && !target.startsWith("//")) {
    return target;
  }
  return "/admin/dashboard";
});

async function submit(): Promise<void> {
  if (auth.loading) return;
  error.value = "";
  if (!username.value.trim() || !password.value.trim()) {
    error.value = "请输入账号与密码";
    return;
  }
  try {
    await auth.login({ username: username.value.trim(), password: password.value });
    persistRemembered(username.value.trim());
    await router.push(redirect.value);
  } catch {
    error.value = "登录失败，请检查账号或后端服务";
  }
}

async function demoLogin(): Promise<void> {
  if (auth.loading) return;
  username.value = "admin";
  password.value = "admin123";
  error.value = "";
  demoLoading.value = true;
  try {
    await auth.login({ username: "admin", password: "admin123" });
    persistRemembered("admin");
    await router.push(redirect.value);
  } catch {
    error.value = "演示登录失败，请检查后端服务";
  } finally {
    demoLoading.value = false;
  }
}

const mascotVars = {
  "--ui-bg": "var(--ui-color-primary-50)",
  "--ui-text-highlighted": "var(--ui-color-primary-950)",
};

const features = [
  { icon: "i-lucide-layout-template", title: "统一外壳", desc: "多标签与全局搜索" },
  { icon: "i-lucide-palette", title: "主题令牌", desc: "亮暗与主色切换" },
  { icon: "i-lucide-shield-check", title: "权限体系", desc: "路由与按钮鉴权" },
];
</script>

<template>
  <AuthLayout
    mode="split"
    split-at="xl"
    max-width="sm"
    :ui="{ main: 'relative px-6 py-16 sm:px-10 sm:py-20' }"
  >
    <template #brand>
      <div class="relative flex min-h-full flex-1 flex-col justify-between gap-10">
        <header class="flex items-center justify-between gap-4">
          <div class="flex items-center gap-3.5">
            <span
              class="grid size-11 shrink-0 place-items-center rounded-xl bg-primary-50 shadow-sm"
              :style="mascotVars"
            >
              <BrandMark class="size-7" />
            </span>
            <div class="leading-tight">
              <div class="flex items-center gap-2">
                <p class="text-base font-semibold tracking-tight text-primary-50">
                  {{ config.adminTitle }}
                </p>
                <span
                  class="rounded-md border border-primary-50/15 px-1.5 py-0.5 font-mono text-10 text-primary-300"
                >
                  v{{ appVersion }}
                </span>
              </div>
              <p class="mt-1 text-xs text-primary-300">{{ config.adminSubtitle }}</p>
            </div>
          </div>
        </header>

        <section class="relative space-y-8">
          <div class="space-y-5">
            <p
              class="inline-flex items-center gap-2 rounded-full border border-primary-50/15 bg-primary-50/5 px-3 py-1 text-11 font-medium text-primary-200"
            >
              <span class="size-1.5 rounded-full bg-primary-300" aria-hidden="true" />
              TAGTAG UI 企业级前端框架
            </p>
            <h1 class="text-display-sm font-bold leading-[1.15] tracking-tight text-primary-50">
              一套外壳，<br />
              装下整个后台。
            </h1>
            <p class="max-w-md text-sm leading-relaxed text-primary-200">
              Core 负责配置与鉴权，UI 沉淀设计令牌与组件库，开箱组装为可直接交付的企业控制台。
            </p>
          </div>

          <div class="grid grid-cols-3 gap-4">
            <div v-for="feature in features" :key="feature.title" class="flex items-start gap-2.5">
              <span
                class="grid size-8 shrink-0 place-items-center rounded-lg bg-primary-50/10 text-primary-200"
              >
                <UIcon :name="feature.icon" class="size-4" />
              </span>
              <div class="min-w-0 leading-tight">
                <p class="text-xs font-semibold whitespace-nowrap text-primary-50">
                  {{ feature.title }}
                </p>
                <p class="mt-1.5 text-11 whitespace-nowrap text-primary-300">{{ feature.desc }}</p>
              </div>
            </div>
          </div>
        </section>

        <footer
          class="flex flex-wrap items-center justify-between gap-3 border-t border-primary-50/10 pt-5 text-11 text-primary-300"
        >
          <span class="font-mono">Vue 3 · Nuxt UI · Vite+</span>
          <span class="inline-flex items-center gap-1.5">
            <UIcon name="i-lucide-lock-keyhole" class="size-3" aria-hidden="true" />
            安全连接 · MIT License
          </span>
        </footer>
      </div>
    </template>

    <div
      class="fixed end-4 top-4 z-20 flex items-center gap-0.5 rounded-xl border border-default bg-default/85 p-1 shadow-control backdrop-blur sm:end-6 sm:top-6"
    >
      <ProjectLinksButton />
      <UDropdownMenu :items="modeItems" :content="{ align: 'end', side: 'bottom' }">
        <UButton
          color="neutral"
          variant="ghost"
          size="sm"
          square
          :icon="currentMode.icon"
          :aria-label="`切换主题：${currentMode.label}`"
          :title="currentMode.label"
        />
      </UDropdownMenu>
    </div>

    <div class="animate-page-enter motion-reduce:animate-none">
      <div class="mb-10 flex items-center gap-3.5 @5xl:hidden">
        <span
          class="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/10 ring-1 ring-inset ring-primary/20"
        >
          <BrandMark class="size-7" />
        </span>
        <div class="min-w-0 leading-tight">
          <p class="truncate text-base font-semibold tracking-tight text-highlighted">
            {{ config.adminTitle }}
          </p>
          <p class="mt-1 text-xs text-muted">{{ config.adminSubtitle }}</p>
        </div>
      </div>

      <div class="mb-8 space-y-2.5">
        <h2 class="text-2xl font-bold tracking-tight text-highlighted sm:text-display-xs">
          欢迎回来
        </h2>
        <p class="text-sm leading-relaxed text-muted">登录以进入企业管理控制台，继续今天的工作。</p>
      </div>

      <form class="space-y-5" novalidate @submit.prevent="submit">
        <div class="space-y-2">
          <label class="text-sm font-medium text-highlighted" for="username">账号</label>
          <UInput
            id="username"
            v-model="username"
            placeholder="请输入账号"
            size="lg"
            variant="outline"
            class="w-full"
            autocomplete="username"
            autocapitalize="off"
            spellcheck="false"
            enterkeyhint="next"
            :disabled="auth.loading"
            :aria-invalid="Boolean(error)"
            autofocus
          >
            <template #leading>
              <UIcon name="i-lucide-user-round" class="size-4 text-dimmed" />
            </template>
          </UInput>
        </div>

        <div class="space-y-2">
          <label class="text-sm font-medium text-highlighted" for="password">密码</label>
          <PasswordInput
            id="password"
            v-model="password"
            placeholder="请输入密码"
            size="lg"
            variant="outline"
            class="w-full"
            autocomplete="current-password"
            enterkeyhint="go"
            :disabled="auth.loading"
            :aria-invalid="Boolean(error)"
            @keydown="trackCapsLock"
            @keyup="trackCapsLock"
            @blur="capsLock = false"
          >
            <template #leading>
              <UIcon name="i-lucide-lock" class="size-4 text-dimmed" />
            </template>
          </PasswordInput>
        </div>

        <div class="flex min-h-5 items-center justify-between gap-3">
          <UCheckbox v-model="remember" label="记住账号" :disabled="auth.loading" />
          <span
            v-if="capsLock"
            role="status"
            class="inline-flex items-center gap-1 text-11 font-medium text-warning"
          >
            <UIcon name="i-lucide-arrow-big-up" class="size-3.5" />
            大写锁定已开启
          </span>
        </div>

        <UAlert
          v-if="error"
          color="error"
          variant="subtle"
          icon="i-lucide-circle-alert"
          :title="error"
          role="alert"
          aria-live="assertive"
        />

        <UButton type="submit" block size="xl" :loading="auth.loading">
          <span>进入控制台</span>
          <template #trailing>
            <UIcon v-if="!auth.loading" name="i-lucide-arrow-right" class="size-4" />
          </template>
        </UButton>

        <template v-if="config.demo">
          <div
            class="flex items-center justify-between gap-3 rounded-lg border border-default bg-muted/50 px-3.5 py-2.5"
          >
            <div class="min-w-0 leading-snug">
              <p class="text-xs font-medium text-highlighted">演示模式</p>
              <p class="mt-1 truncate text-11 text-dimmed">
                默认 <span class="font-mono">admin</span> /
                <span class="font-mono">admin123</span>，任意账号可登录
              </p>
            </div>
            <UButton
              color="neutral"
              variant="soft"
              size="sm"
              icon="i-lucide-flask-conical"
              label="一键登录"
              :loading="demoLoading"
              :disabled="auth.loading"
              @click="demoLogin"
            />
          </div>
        </template>

        <p v-else class="text-center text-xs text-dimmed">账号由管理员统一分配与找回</p>
      </form>

      <div
        class="mt-8 flex items-center justify-between gap-3 border-t border-muted pt-5 text-11 text-dimmed"
      >
        <span>© {{ year }} {{ config.adminTitle }}</span>
        <span class="inline-flex items-center gap-1.5">
          <span class="size-1.5 rounded-full bg-success" aria-hidden="true" />
          服务运行正常
        </span>
      </div>
    </div>
  </AuthLayout>
</template>
