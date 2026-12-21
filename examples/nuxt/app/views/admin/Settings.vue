<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { useRoute } from "vue-router";
import {
  FONT_SIZE_OPTIONS,
  MODE_OPTIONS,
  NEUTRAL_PALETTES,
  PALETTE_LABELS,
  PRESETS,
  PRIMARY_PALETTES,
  RADIUS_OPTIONS,
  isLightPalette,
  readStorage,
  storageKey,
  swatchGradient,
  useTagTag,
  useThemeStore,
  writeStorage,
} from "@tagjs/core";
import { Alert, DataPanel, PageShell } from "@tagjs/ui";
import type { PageTabItem } from "@tagjs/ui";
import {
  applyBrandSettings,
  currentBrandSettings,
  defaultBrandSettings,
  type BrandSettings,
} from "../../config/brand";

const message = useTagTag().messages;

const theme = useThemeStore();
const config = useTagTag().config;
const route = useRoute();

function swatchCheckClass(name: string): string {
  return isLightPalette(name) ? "text-black/70" : "text-white";
}

const customColor = computed(() =>
  /^#[0-9a-f]{6}$/i.test(theme.settings.primary) ? theme.settings.primary : "#4f46e5",
);

const hexDraft = ref(customColor.value);

watch(customColor, (value) => {
  hexDraft.value = value;
});

function onCustomColor(value: unknown): void {
  const color = String(value).toLowerCase();
  theme.applyPrimary(color);
  hexDraft.value = color;
}

function applyHexDraft(): void {
  const value = hexDraft.value.trim().toLowerCase();
  if (/^#[0-9a-f]{6}$/.test(value)) {
    theme.applyPrimary(value);
    hexDraft.value = value;
  } else {
    hexDraft.value = customColor.value;
    message.warning("请输入 6 位十六进制色值，如 #4f46e5");
  }
}

const tabs: PageTabItem[] = [
  { key: "brand", label: "品牌", icon: "i-lucide-sparkles" },
  { key: "appearance", label: "外观", icon: "i-lucide-palette" },
  { key: "integration", label: "集成", icon: "i-lucide-plug" },
  { key: "security", label: "安全", icon: "i-lucide-shield-check" },
];

const active = ref("brand");
const saved = ref(false);
let savedTimer: number | undefined;

function save(): void {
  applyBrandSettings({ ...brand.value });
  syncDocumentTitle();
  writeJson("integration", integration.value);
  writeJson("security", security.value);
  saved.value = true;
  if (savedTimer) window.clearTimeout(savedTimer);
  savedTimer = window.setTimeout(() => (saved.value = false), 1800);
}

onBeforeUnmount(() => {
  if (savedTimer) window.clearTimeout(savedTimer);
});

const brand = ref<BrandSettings>(currentBrandSettings());

function syncDocumentTitle(): void {
  const pageTitle = typeof route.meta.title === "string" ? route.meta.title : "";
  const suffix = config.titleSuffix;
  document.title = pageTitle ? `${pageTitle}${suffix ? ` · ${suffix}` : ""}` : suffix;
}

watch(
  brand,
  (value) => {
    applyBrandSettings({ ...value });
    syncDocumentTitle();
  },
  { deep: true },
);

function resetBrand(): void {
  brand.value = defaultBrandSettings();
}

function readJson<T extends object>(suffix: string, fallback: T): T {
  try {
    const raw = readStorage(storageKey(config.storagePrefix, suffix));
    if (!raw) return { ...fallback };
    return { ...fallback, ...(JSON.parse(raw) as object) } as T;
  } catch {
    return { ...fallback };
  }
}

function writeJson(suffix: string, value: object): void {
  writeStorage(storageKey(config.storagePrefix, suffix), JSON.stringify(value));
}

const integration = ref(
  readJson("integration", {
    apiBase: "/api",
    smtp: "smtp.tagtag.cn",
    webhook: "https://hooks.tagtag.cn/events",
    ssoEnabled: true,
    webhookEnabled: false,
  }),
);

const security = ref(
  readJson("security", {
    mfa: true,
    sessionMinutes: 120,
    policy: "strong",
  }),
);

const sessionOptions = [
  { label: "30 分钟", value: 30 },
  { label: "2 小时", value: 120 },
  { label: "8 小时", value: 480 },
  { label: "1 天", value: 1440 },
];
const policyOptions = [
  { label: "基础：8 位以上", value: "basic" },
  { label: "强：大小写 + 数字 + 符号", value: "strong" },
  { label: "严格：强策略 + 90 天轮换", value: "strict" },
];
</script>

<template>
  <PageShell
    title="系统设置"
    description="配置品牌信息、外观主题、第三方集成与安全策略。"
    :tabs="tabs"
    v-model:tab="active"
    size="sm"
  >
    <template #actions>
      <span v-if="saved" class="inline-flex items-center gap-1 text-xs font-medium text-success">
        <UIcon name="i-lucide-check" class="size-3.5" /> 已保存
      </span>
      <UButton icon="i-lucide-check" label="保存更改" size="sm" @click="save" />
    </template>

    <template v-if="active === 'brand'">
      <div class="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <DataPanel title="品牌信息" description="显示在侧栏顶部、登录页与浏览器标题。" padding="md">
          <div class="space-y-4">
            <div class="space-y-1.5">
              <label class="text-sm font-medium text-default" for="brand-name">应用名称</label>
              <UInput id="brand-name" v-model="brand.adminTitle" size="sm" class="w-full" />
              <p class="text-11 text-dimmed">用于侧栏与登录页的主标题。</p>
            </div>
            <div class="space-y-1.5">
              <label class="text-sm font-medium text-default" for="brand-subtitle">副标题</label>
              <UInput id="brand-subtitle" v-model="brand.adminSubtitle" size="sm" class="w-full" />
            </div>
            <div class="space-y-1.5">
              <label class="text-sm font-medium text-default" for="brand-title-suffix">
                标题后缀
              </label>
              <UInput
                id="brand-title-suffix"
                v-model="brand.titleSuffix"
                size="sm"
                class="w-full"
              />
              <p class="text-11 text-dimmed">浏览器页签显示为「页面标题 · 后缀」。</p>
            </div>
          </div>
        </DataPanel>

        <div class="space-y-4">
          <DataPanel title="页脚文案" description="左右两段，用于版本与版权。" padding="md">
            <div class="space-y-4">
              <div class="space-y-1.5">
                <label class="text-sm font-medium text-default" for="footer-left">页脚左侧</label>
                <UInput id="footer-left" v-model="brand.footerLeft" size="sm" class="w-full" />
              </div>
              <div class="space-y-1.5">
                <label class="text-sm font-medium text-default" for="footer-right">页脚右侧</label>
                <UInput id="footer-right" v-model="brand.footerRight" size="sm" class="w-full" />
              </div>
            </div>
          </DataPanel>

          <DataPanel title="预览" description="实时反映当前品牌配置" padding="md">
            <div class="rounded-lg border border-default bg-elevated/40 p-4">
              <div class="flex items-center gap-3">
                <span
                  class="accent-tile grid size-10 place-items-center rounded-xl"
                  style="--accent-h: 243"
                >
                  <UIcon name="i-lucide-box" class="size-5" />
                </span>
                <div class="min-w-0">
                  <p class="truncate text-sm font-semibold text-highlighted">
                    {{ brand.adminTitle || "未命名应用" }}
                  </p>
                  <p class="truncate text-11 text-muted">
                    {{ brand.adminSubtitle || "暂无副标题" }}
                  </p>
                </div>
              </div>
              <div
                class="mt-3 flex items-center justify-between border-t border-default/60 pt-2 text-11 text-dimmed"
              >
                <span class="truncate">{{ brand.footerLeft }}</span>
                <span class="truncate">{{ brand.footerRight }}</span>
              </div>
            </div>
            <UButton
              label="恢复默认品牌"
              size="xs"
              color="neutral"
              variant="ghost"
              icon="i-lucide-rotate-ccw"
              class="mt-3"
              @click="resetBrand"
            />
          </DataPanel>
        </div>
      </div>
    </template>

    <template v-else-if="active === 'appearance'">
      <div class="columns-1 gap-4 xl:columns-2">
        <DataPanel
          title="预设主题"
          description="一键切换整体观感"
          padding="md"
          class="mb-4 break-inside-avoid"
        >
          <template #actions>
            <span class="text-xs text-muted">{{ theme.currentPreset?.name ?? "自定义" }}</span>
          </template>
          <div class="grid gap-2 sm:grid-cols-2">
            <button
              v-for="preset in PRESETS"
              :key="preset.id"
              type="button"
              class="flex items-center gap-3 rounded-xl border px-3 py-2 text-left transition"
              :class="
                theme.settings.preset === preset.id
                  ? 'border-primary/40 bg-primary/5'
                  : 'border-default hover:bg-elevated/60'
              "
              :title="preset.description"
              :aria-pressed="theme.settings.preset === preset.id"
              @click="theme.applyPreset(preset.id)"
            >
              <span
                class="grid size-8 shrink-0 place-items-center rounded-lg shadow-sm ring-1 ring-inset ring-black/10"
                :class="swatchCheckClass(preset.colors.primary)"
                :style="{ background: swatchGradient(preset.colors.primary) }"
              >
                <UIcon :name="preset.icon" class="size-4" />
              </span>
              <span class="min-w-0 flex-1">
                <span class="block truncate text-xs font-semibold text-highlighted">
                  {{ preset.name }}
                </span>
                <span class="block truncate text-11 text-dimmed">{{ preset.subtitle }}</span>
              </span>
              <UIcon
                v-if="theme.settings.preset === preset.id"
                name="i-lucide-check"
                class="size-4 shrink-0 text-primary"
              />
            </button>
          </div>
        </DataPanel>

        <DataPanel
          title="颜色"
          description="主色与中性色可独立调整"
          padding="md"
          class="mb-4 break-inside-avoid"
        >
          <div class="space-y-4">
            <div class="space-y-2">
              <div class="flex items-center justify-between">
                <h3 class="text-xs font-medium text-muted">主色</h3>
                <span class="text-xs text-muted">
                  {{ PALETTE_LABELS[theme.settings.primary] ?? theme.settings.primary }}
                </span>
              </div>
              <div class="flex flex-wrap gap-2">
                <button
                  v-for="name in PRIMARY_PALETTES"
                  :key="name"
                  type="button"
                  class="grid size-7 place-items-center rounded-full ring-offset-2 ring-offset-default transition hover:scale-110"
                  :class="
                    theme.settings.primary === name ? 'ring-2 ring-primary' : 'ring-1 ring-default'
                  "
                  :aria-label="PALETTE_LABELS[name]"
                  :aria-pressed="theme.settings.primary === name"
                  :title="PALETTE_LABELS[name]"
                  :style="{ background: swatchGradient(name) }"
                  @click="theme.applyPrimary(name)"
                >
                  <UIcon
                    v-if="theme.settings.primary === name"
                    name="i-lucide-check"
                    class="size-3.5 drop-shadow"
                    :class="swatchCheckClass(name)"
                  />
                </button>
              </div>

              <div class="flex flex-wrap items-center gap-3 pt-1">
                <label class="flex items-center gap-2 text-11 font-medium text-muted">
                  <UInput
                    type="color"
                    :model-value="customColor"
                    aria-label="自定义品牌色"
                    class="size-7"
                    :ui="{
                      root: 'cursor-pointer rounded-md border border-default bg-transparent p-0.5',
                      base: 'size-full cursor-pointer border-0 bg-transparent p-0',
                    }"
                    @update:model-value="onCustomColor"
                  />
                  自定义品牌色
                </label>
                <span class="text-11 text-dimmed">自定义品牌色，自动生成 11 阶色板</span>
              </div>
              <div class="flex flex-wrap items-center gap-2">
                <UInput
                  v-model="hexDraft"
                  placeholder="#4f46e5"
                  size="xs"
                  class="w-28 font-mono"
                  aria-label="品牌色十六进制值"
                  @keydown.enter.prevent="applyHexDraft"
                  @blur="applyHexDraft"
                />
                <UButton
                  label="应用色值"
                  size="xs"
                  color="neutral"
                  variant="soft"
                  @click="applyHexDraft"
                />
                <span class="text-11 text-dimmed">支持输入 6 位十六进制色值</span>
              </div>
            </div>

            <div class="space-y-2 border-t border-default pt-4">
              <div class="flex items-center justify-between">
                <h3 class="text-xs font-medium text-muted">中性色</h3>
                <span class="text-xs text-muted">{{ PALETTE_LABELS[theme.settings.neutral] }}</span>
              </div>
              <div class="flex flex-wrap gap-2">
                <button
                  v-for="name in NEUTRAL_PALETTES"
                  :key="name"
                  type="button"
                  class="grid size-7 place-items-center rounded-full ring-offset-2 ring-offset-default transition hover:scale-110"
                  :class="
                    theme.settings.neutral === name ? 'ring-2 ring-primary' : 'ring-1 ring-default'
                  "
                  :aria-label="PALETTE_LABELS[name]"
                  :aria-pressed="theme.settings.neutral === name"
                  :title="PALETTE_LABELS[name]"
                  :style="{ background: swatchGradient(name) }"
                  @click="theme.applyNeutral(name)"
                >
                  <UIcon
                    v-if="theme.settings.neutral === name"
                    name="i-lucide-check"
                    class="size-3.5 drop-shadow"
                    :class="swatchCheckClass(name)"
                  />
                </button>
              </div>
            </div>
          </div>
        </DataPanel>

        <DataPanel
          title="排版"
          description="模式、圆角与正文字号"
          padding="md"
          class="mb-4 break-inside-avoid"
        >
          <div class="grid gap-5 sm:grid-cols-2">
            <div class="space-y-2">
              <h3 class="text-xs font-medium text-muted">外观模式</h3>
              <div class="flex gap-0.5 rounded-lg bg-elevated p-0.5">
                <UButton
                  v-for="mode in MODE_OPTIONS"
                  :key="mode.value"
                  size="xs"
                  class="flex-1 justify-center"
                  :icon="mode.icon"
                  :label="mode.label"
                  :color="theme.settings.mode === mode.value ? 'primary' : 'neutral'"
                  :variant="theme.settings.mode === mode.value ? 'solid' : 'ghost'"
                  :aria-pressed="theme.settings.mode === mode.value"
                  @click="theme.setMode(mode.value)"
                />
              </div>
            </div>

            <div class="space-y-2">
              <div class="flex items-center justify-between">
                <h3 class="text-xs font-medium text-muted">圆角风格</h3>
                <span class="text-xs text-muted">{{
                  theme.radiusText(theme.settings.radius)
                }}</span>
              </div>
              <div class="grid grid-cols-4 gap-1 rounded-lg bg-elevated p-0.5">
                <UButton
                  v-for="option in RADIUS_OPTIONS"
                  :key="option.value"
                  size="xs"
                  block
                  :label="option.label"
                  :color="theme.settings.radius === option.value ? 'primary' : 'neutral'"
                  :variant="theme.settings.radius === option.value ? 'solid' : 'ghost'"
                  :aria-pressed="theme.settings.radius === option.value"
                  @click="theme.applyRadius(option.value)"
                />
              </div>
            </div>

            <div class="space-y-2 sm:col-span-2">
              <div class="flex items-center justify-between">
                <h3 class="text-xs font-medium text-muted">字体大小</h3>
                <span class="text-xs text-muted">正文 {{ theme.settings.fontSize }}px</span>
              </div>
              <div class="flex gap-0.5 rounded-lg bg-elevated p-0.5">
                <UButton
                  v-for="option in FONT_SIZE_OPTIONS"
                  :key="option.value"
                  size="xs"
                  class="flex-1 justify-center"
                  :label="`${option.label} ${option.value}px`"
                  :color="theme.settings.fontSize === option.value ? 'primary' : 'neutral'"
                  :variant="theme.settings.fontSize === option.value ? 'solid' : 'ghost'"
                  :aria-pressed="theme.settings.fontSize === option.value"
                  @click="theme.applyFontSize(option.value)"
                />
              </div>
              <p class="text-11 leading-tight text-dimmed">仅调整文字大小，布局与间距保持不变。</p>
            </div>
          </div>
        </DataPanel>

        <DataPanel
          title="显示效果"
          description="渐变色与恢复默认"
          padding="md"
          class="mb-4 break-inside-avoid"
        >
          <div class="flex items-center justify-between gap-3">
            <div class="min-w-0">
              <h3 class="text-sm font-medium text-highlighted">渐变色</h3>
              <p class="text-11 leading-tight text-dimmed">关闭后氛围光与侧栏/顶栏渐变改为纯色。</p>
            </div>
            <USwitch
              :model-value="theme.settings.gradients"
              size="sm"
              aria-label="启用渐变色"
              @update:model-value="theme.applyGradients"
            />
          </div>
          <div class="mt-4 flex items-center justify-between border-t border-default pt-4">
            <p class="text-11 text-dimmed">所有外观项即时生效并本地保存。</p>
            <UButton
              label="恢复默认"
              size="xs"
              color="neutral"
              variant="ghost"
              icon="i-lucide-rotate-ccw"
              @click="theme.reset()"
            />
          </div>
        </DataPanel>
      </div>
    </template>

    <template v-else-if="active === 'integration'">
      <div class="grid items-start gap-4 xl:grid-cols-2">
        <DataPanel title="接口与回调" description="服务端地址与事件出口" padding="md">
          <div class="space-y-4">
            <div class="space-y-1.5">
              <label class="text-sm font-medium text-default" for="api-base">接口基址</label>
              <UInput id="api-base" v-model="integration.apiBase" size="sm" class="w-full" />
            </div>
            <div class="space-y-1.5">
              <label class="text-sm font-medium text-default" for="smtp">邮件服务器</label>
              <UInput id="smtp" v-model="integration.smtp" size="sm" class="w-full" />
            </div>
            <div class="space-y-1.5">
              <label class="text-sm font-medium text-default" for="webhook">事件回调地址</label>
              <UInput id="webhook" v-model="integration.webhook" size="sm" class="w-full" />
            </div>
          </div>
        </DataPanel>

        <div class="space-y-4">
          <DataPanel title="集成开关" description="按需开启外部系统对接" padding="md">
            <div class="space-y-4">
              <label class="flex items-center justify-between gap-4">
                <span>
                  <span class="block text-sm font-medium text-default">单点登录 (SSO)</span>
                  <span class="block text-11 text-dimmed">允许使用企业身份提供商登录。</span>
                </span>
                <USwitch v-model="integration.ssoEnabled" />
              </label>
              <label class="flex items-center justify-between gap-4 border-t border-default pt-4">
                <span>
                  <span class="block text-sm font-medium text-default">事件回调</span>
                  <span class="block text-11 text-dimmed">重要操作触发 webhook 通知。</span>
                </span>
                <USwitch v-model="integration.webhookEnabled" />
              </label>
            </div>
          </DataPanel>

          <Alert
            tone="info"
            title="密钥与凭据不在前端保存"
            description="接口密钥应由服务端托管，前端仅保存可公开的基址与开关。"
          />
        </div>
      </div>
    </template>

    <template v-else>
      <div class="grid items-start gap-4 xl:grid-cols-2">
        <DataPanel title="登录与会话" description="认证强度与会话生命周期" padding="md">
          <div class="space-y-4">
            <label class="flex items-center justify-between gap-4">
              <span>
                <span class="block text-sm font-medium text-default">双因素认证 (MFA)</span>
                <span class="block text-11 text-dimmed">管理员登录时强制二次验证。</span>
              </span>
              <USwitch v-model="security.mfa" />
            </label>
            <div class="space-y-1.5 border-t border-default pt-4">
              <label class="text-sm font-medium text-default">会话超时</label>
              <USelect
                v-model="security.sessionMinutes"
                :items="sessionOptions"
                size="sm"
                class="w-full"
              />
            </div>
          </div>
        </DataPanel>

        <DataPanel title="密码策略" description="约束账号的凭据强度" padding="md">
          <div class="space-y-1.5">
            <label class="text-sm font-medium text-default">密码复杂度</label>
            <USelect v-model="security.policy" :items="policyOptions" size="sm" class="w-full" />
          </div>
          <Alert
            class="mt-4"
            tone="warning"
            title="修改安全策略会立即影响所有账号"
            description="请确认影响范围后再保存，必要时先通知管理员。"
          />
        </DataPanel>
      </div>
    </template>
  </PageShell>
</template>
