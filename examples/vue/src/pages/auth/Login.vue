<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { MODE_OPTIONS, useAuthStore, useTagTag, useThemeStore } from "@tagjs/core";
import { AuthLayout, BrandMark, type DropdownMenuItem } from "@tagjs/ui";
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
const showPassword = ref(false);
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

const features = [
  {
    icon: "i-lucide-layers",
    title: "统一外壳",
    desc: "侧栏、标签页、启动器与全局搜索开箱即用",
  },
  {
    icon: "i-lucide-palette",
    title: "主题令牌",
    desc: "明暗模式与主色在运行时自由切换",
  },
  {
    icon: "i-lucide-plug",
    title: "分层可扩",
    desc: "Core / UI / Admin 解耦，按需组合",
  },
];
</script>

<template>
  <AuthLayout mode="split" split-at="xl" max-width="md" :ui="{ main: 'relative p-6 sm:p-10' }">
    <template #brand>
      <div class="relative flex flex-1 flex-col justify-between gap-12">
        <div aria-hidden="true" class="pointer-events-none absolute -inset-10">
          <div
            class="absolute -right-56 top-1/2 size-[38rem] -translate-y-1/2 rounded-full border border-white/10"
          />
          <div
            class="absolute -right-40 top-1/2 size-[28rem] -translate-y-1/2 rounded-full border border-white/[0.07]"
          />
          <div class="absolute -right-56 top-1/2 size-[38rem]">
            <div class="relative size-full motion-safe:animate-[spin_80s_linear_infinite]">
              <div class="absolute inset-10 rounded-full border border-dashed border-white/10" />
              <div
                class="absolute left-1/2 top-10 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/80 shadow-[0_0_30px_8px_rgba(255,255,255,0.3)]"
              />
            </div>
          </div>
        </div>

        <header class="relative flex items-center justify-between gap-4">
          <div class="flex items-center gap-3">
            <span
              class="grid size-11 place-items-center rounded-2xl border border-white/20 bg-white/10 shadow-inner backdrop-blur"
            >
              <BrandMark class="size-5" />
            </span>
            <div class="leading-tight">
              <p class="text-lg font-bold tracking-tight">{{ config.adminTitle }}</p>
              <p class="text-10 uppercase tracking-[0.28em] text-white/50">
                Framework · v{{ appVersion }}
              </p>
            </div>
          </div>
          <span
            class="hidden items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1.5 text-10 font-medium text-white/75 backdrop-blur lg:inline-flex"
          >
            <span class="size-1.5 rounded-full bg-success" />
            Enterprise ready
          </span>
        </header>

        <section class="relative max-w-xl space-y-8">
          <div class="space-y-5">
            <p
              class="inline-flex items-center gap-2.5 text-10 font-semibold uppercase tracking-[0.28em] text-white/55"
            >
              <span class="h-px w-8 bg-white/30" />
              Design system platform
            </p>
            <h1 class="text-5xl font-bold leading-[1.06] tracking-tight xl:text-6xl">
              一套外壳，<br />
              <span
                class="bg-gradient-to-r from-white via-white/90 to-white/45 bg-clip-text text-transparent"
              >
                装下整个后台。
              </span>
            </h1>
            <p class="max-w-md text-base leading-relaxed text-white/65">
              Core 提供配置与鉴权，UI 沉淀设计令牌与外壳，Admin 组装成可直接交付的企业控制台。
            </p>
          </div>

          <div class="grid gap-6 sm:grid-cols-3">
            <div v-for="feature in features" :key="feature.title" class="space-y-2.5">
              <span class="grid size-9 place-items-center rounded-xl bg-white/10 text-white/85">
                <UIcon :name="feature.icon" class="size-4" />
              </span>
              <p class="text-sm font-semibold text-white">{{ feature.title }}</p>
              <p class="text-xs leading-relaxed text-white/55">{{ feature.desc }}</p>
            </div>
          </div>
        </section>

        <footer
          class="relative flex flex-wrap items-center justify-between gap-2 text-10 text-white/45"
        >
          <span>© {{ year }} {{ config.adminTitle }} · MIT License</span>
          <span class="font-mono tracking-tight">Vue 3 · Nuxt UI · Vite+</span>
        </footer>
      </div>
    </template>

    <div class="fixed end-4 top-4 z-20 flex items-center gap-1">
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

    <div class="relative animate-page-enter motion-reduce:animate-none">
      <div
        aria-hidden="true"
        class="pointer-events-none absolute inset-x-0 -top-16 h-48 rounded-full bg-primary/[0.07] blur-3xl"
      />

      <div class="relative mb-10 flex items-center gap-3 lg:hidden">
        <span class="grid size-10 place-items-center rounded-2xl bg-primary text-white">
          <BrandMark class="size-5" />
        </span>
        <div class="leading-tight">
          <p class="text-base font-bold tracking-tight text-highlighted">{{ config.adminTitle }}</p>
          <p class="text-9 uppercase tracking-[0.24em] text-dimmed">
            {{ config.adminSubtitle }} · v{{ appVersion }}
          </p>
        </div>
      </div>

      <div class="relative space-y-8">
        <div class="space-y-3">
          <p
            class="inline-flex items-center gap-2.5 text-10 font-semibold uppercase tracking-[0.24em] text-primary"
          >
            <span class="h-px w-6 bg-primary/40" />
            Secure access
          </p>
          <h2 class="text-4xl font-bold tracking-tight text-highlighted">欢迎回来</h2>
          <p class="text-sm text-muted">登录以进入企业管理控制台，继续今天的工作。</p>
        </div>

        <form class="space-y-5" novalidate @submit.prevent="submit">
          <div class="space-y-2">
            <label class="text-sm font-medium text-default" for="username">账号</label>
            <UInput
              id="username"
              v-model="username"
              placeholder="请输入账号"
              size="xl"
              variant="soft"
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
            <label class="text-sm font-medium text-default" for="password">密码</label>
            <UInput
              id="password"
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              placeholder="请输入密码"
              size="xl"
              variant="soft"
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
              <template #trailing>
                <UButton
                  type="button"
                  color="neutral"
                  variant="ghost"
                  size="xs"
                  square
                  :disabled="auth.loading"
                  :icon="showPassword ? 'i-lucide-eye-off' : 'i-lucide-eye'"
                  :aria-label="showPassword ? '隐藏密码' : '显示密码'"
                  @click="showPassword = !showPassword"
                />
              </template>
            </UInput>
          </div>

          <div class="flex min-h-5 items-center justify-between gap-3">
            <UCheckbox v-model="remember" label="记住账号" :disabled="auth.loading" />
            <span
              v-if="capsLock"
              role="status"
              class="inline-flex items-center gap-1 text-10 font-medium text-warning"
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

          <UButton
            type="submit"
            block
            size="xl"
            :loading="auth.loading"
            class="group justify-between"
          >
            <span class="ps-1">进入控制台</span>
            <span
              v-if="!auth.loading"
              class="grid size-7 place-items-center rounded-full bg-white/15 transition-transform duration-200 group-hover:translate-x-0.5"
            >
              <UIcon name="i-lucide-arrow-right" class="size-4" />
            </span>
          </UButton>

          <template v-if="config.demo">
            <div class="flex items-center gap-3 text-10 uppercase tracking-[0.18em] text-dimmed">
              <span class="h-px flex-1 bg-default" />
              或
              <span class="h-px flex-1 bg-default" />
            </div>

            <UButton
              color="neutral"
              variant="outline"
              block
              size="lg"
              icon="i-lucide-flask-conical"
              label="演示账号快速进入"
              :loading="demoLoading"
              :disabled="auth.loading"
              @click="demoLogin"
            />

            <p class="text-center text-10 text-dimmed">
              演示模式任意账号均可登录 · 默认 <span class="font-mono">admin / admin123</span>
            </p>
          </template>

          <p v-else class="text-center text-10 text-dimmed">账号由管理员统一分配与找回</p>
        </form>
      </div>

      <p class="mt-12 flex items-center justify-between gap-3 text-10 text-dimmed">
        <span>© {{ year }} {{ config.adminTitle }}</span>
        <span class="inline-flex items-center gap-1.5">
          <span class="size-1.5 rounded-full bg-success" />
          All systems operational
        </span>
      </p>
    </div>
  </AuthLayout>
</template>
