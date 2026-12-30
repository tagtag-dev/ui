<script setup lang="ts">
import { computed, onBeforeUnmount, shallowRef, watch } from "vue";
import { COMPONENT_CATEGORIES, SITE, TOTAL_COMPONENTS } from "@/config/site";
import { copyText } from "@/lib/clipboard";

type PackageKey = "ui" | "core" | "pro" | "cli";
type LineKind = "cmd" | "ok" | "dim" | "code" | "accent";

interface TerminalLine {
  kind: LineKind;
  text: string;
}

interface PackageShowcase {
  key: PackageKey;
  name: string;
  tagline: string;
  badge: string;
  summary: string;
  to: string;
  source: string;
  stats: { value: string; label: string }[];
  install: string;
  filename: string;
  meta: string[];
  lines: TerminalLine[];
}

const packages: PackageShowcase[] = [
  {
    key: "ui",
    name: "@tagjs/ui",
    tagline: "企业级组件库与设计系统",
    badge: "COMPONENTS",
    summary:
      "外壳、设计系统、声明式表单、生产级数据表、图表与反馈组件。建立在 Nuxt UI 语义令牌之上，同时服务 Vue 3 与 Nuxt 4。",
    to: "/docs/components",
    source: `${SITE.repoUrl}/tree/main/packages/ui`,
    stats: [
      { value: `${TOTAL_COMPONENTS}`, label: "业务组件" },
      { value: `${COMPONENT_CATEGORIES.length}`, label: "组件域" },
    ],
    install: "pnpm add @tagjs/ui @tagjs/core",
    filename: "OrderListPage.vue",
    meta: ["Vue 3 / Nuxt 4", "Nuxt UI 4", "TypeScript"],
    lines: [
      { kind: "cmd", text: "$ pnpm add @tagjs/ui @tagjs/core" },
      { kind: "dim", text: "  peer · vue 3 / nuxt 4 · @nuxt/ui · tailwindcss" },
      { kind: "ok", text: "✓ 语义令牌、主题脚本与自动导入已就绪" },
      { kind: "code", text: 'import { AppShell, DataTable, SchemaForm } from "@tagjs/ui";' },
      { kind: "code", text: 'import { createTagTagApp } from "@tagjs/ui/vue";' },
      { kind: "accent", text: "→ 保留你的 Vue Router 与 Pinia，按需组合页面" },
    ],
  },
  {
    key: "core",
    name: "@tagjs/core",
    tagline: "无渲染运行时内核",
    badge: "RUNTIME",
    summary:
      "配置上下文、主题预设与持久化、请求封装、鉴权菜单、页签与多语言。只负责状态与逻辑，不绑架你的页面结构。",
    to: "/docs/theming",
    source: `${SITE.repoUrl}/tree/main/packages/core`,
    stats: [
      { value: "Pinia", label: "状态与主题 Store" },
      { value: "zh / en", label: "内置语言包" },
    ],
    install: "pnpm add @tagjs/core",
    filename: "theme.ts",
    meta: ["Pure TypeScript", "Theme presets", "Persistent"],
    lines: [
      { kind: "cmd", text: "$ pnpm add @tagjs/core" },
      { kind: "dim", text: "  exports · config / request / auth / theme / locale" },
      { kind: "ok", text: "✓ 主题预设、圆角与字号即时写入 CSS 变量" },
      { kind: "code", text: 'import { PRESETS, useThemeStore } from "@tagjs/core";' },
      { kind: "code", text: "const theme = useThemeStore();" },
      { kind: "accent", text: "→ 明暗模式与主色切换不刷新页面" },
    ],
  },
  {
    key: "pro",
    name: "@tagjs/pro",
    tagline: "表单与流程低代码引擎",
    badge: "PRO ENGINE",
    summary:
      "免费开源的拖拽设计器与运行态能力：表单设计器输出 JSON Schema，流程设计器提供画布、规则、表达式与执行引擎。",
    to: "/docs/components/pro",
    source: `${SITE.repoUrl}/tree/main/packages/pro`,
    stats: [
      { value: "Form + Flow", label: "双设计引擎" },
      { value: "Schema", label: "可序列化契约" },
    ],
    install: "pnpm add @tagjs/pro",
    filename: "designer.ts",
    meta: ["FormDesigner", "SchemaRenderer", "Flow Engine"],
    lines: [
      { kind: "cmd", text: "$ pnpm add @tagjs/pro" },
      { kind: "dim", text: "  entries · @tagjs/pro/designer · @tagjs/pro/flow" },
      { kind: "ok", text: "✓ 设计态与运行态共享同一份 Schema" },
      { kind: "code", text: 'import { FormDesigner, SchemaRenderer } from "@tagjs/pro/designer";' },
      { kind: "code", text: 'import { useFlowDesigner } from "@tagjs/pro/flow";' },
      { kind: "accent", text: '→ import "@tagjs/pro/styles.css";' },
    ],
  },
  {
    key: "cli",
    name: "@tagjs/cli",
    tagline: "脚手架与工程体检",
    badge: "TOOLCHAIN",
    summary:
      "一条命令生成可运行的 Vue 3 或 Nuxt 4 模板，预置路由、主题首屏脚本与示例页；doctor 命令帮助已有工程排查接入问题。",
    to: "/docs/cli",
    source: `${SITE.repoUrl}/tree/main/packages/cli`,
    stats: [
      { value: "Vue / Nuxt", label: "轻量工程模板" },
      { value: "doctor", label: "接入体检命令" },
    ],
    install: "pnpm dlx @tagjs/cli init my-admin -t vue",
    filename: "terminal",
    meta: ["Interactive init", "Templates", "Doctor"],
    lines: [
      { kind: "cmd", text: "$ pnpm dlx @tagjs/cli init my-admin -t vue" },
      { kind: "accent", text: "◇ Scaffolded my-admin with template: vue" },
      { kind: "dim", text: "  app · routes · theme boot · example pages" },
      { kind: "ok", text: "✓ Dependencies & theme boot configured" },
      { kind: "code", text: "→ Next: cd my-admin && pnpm dev" },
    ],
  },
];

const activeKey = shallowRef<PackageKey>("ui");
const activeIndex = computed(() => packages.findIndex((item) => item.key === activeKey.value));
const activePackage = computed(
  () => packages.find((item) => item.key === activeKey.value) ?? packages[0],
);

function onTabKeydown(event: KeyboardEvent, index: number): void {
  let next = index;
  if (event.key === "ArrowDown" || event.key === "ArrowRight") next = (index + 1) % packages.length;
  else if (event.key === "ArrowUp" || event.key === "ArrowLeft")
    next = (index - 1 + packages.length) % packages.length;
  else if (event.key === "Home") next = 0;
  else if (event.key === "End") next = packages.length - 1;
  else return;

  event.preventDefault();
  activeKey.value = packages[next].key;
  document.getElementById(`pkg-tab-${packages[next].key}`)?.focus();
}

const copied = shallowRef(false);
let copyTimer: number | undefined;

function resetCopied(): void {
  copied.value = false;
  window.clearTimeout(copyTimer);
  copyTimer = undefined;
}

watch(activeKey, resetCopied);

async function copyPackageInstall(): Promise<void> {
  if (!(await copyText(activePackage.value.install))) return;
  copied.value = true;
  window.clearTimeout(copyTimer);
  copyTimer = window.setTimeout(() => {
    copied.value = false;
  }, 1600);
}

onBeforeUnmount(() => {
  window.clearTimeout(copyTimer);
});

function lineClass(kind: LineKind): string {
  return `term-${kind}`;
}
</script>

<template>
  <section class="vz-dark" aria-labelledby="ecosystem-title">
    <div class="vz-wrap">
      <div class="px-5 pt-16 pb-12 sm:px-8 sm:pt-20 sm:pb-14 lg:px-12 lg:pt-24 lg:pb-16">
        <div class="flex items-center justify-between gap-3">
          <div class="flex items-center gap-2.5">
            <span class="vz-status-dot" aria-hidden="true" />
            <p class="vz-label">OSS / Monorepo</p>
          </div>
          <p class="vz-mono hidden text-10 tracking-widest text-dimmed uppercase sm:block">
            {{ packages.length }} packages · MIT License
          </p>
        </div>

        <div class="mt-5 grid items-end gap-6 lg:grid-cols-12 lg:gap-10">
          <h2
            id="ecosystem-title"
            class="text-3xl font-semibold tracking-[-0.04em] text-balance text-highlighted sm:text-4xl lg:col-span-6 lg:text-5xl"
          >
            Open Source
          </h2>
          <p
            class="max-w-xl text-base leading-relaxed text-pretty text-muted sm:text-lg lg:col-span-6 lg:ml-auto"
          >
            四个职责单一的包，覆盖运行时内核、组件库、低代码引擎与脚手架。可以只取其一，也可以组合成完整的企业级前端基座。
          </p>
        </div>
      </div>

      <div class="pkg-grid grid grid-cols-1 xl:grid-cols-12">
        <div class="pkg-rail min-w-0 xl:col-span-5">
          <div role="tablist" aria-orientation="vertical" aria-label="开源包列表" class="pkg-tabs">
            <button
              v-for="(pkg, index) in packages"
              :key="pkg.key"
              :id="`pkg-tab-${pkg.key}`"
              type="button"
              role="tab"
              :aria-selected="activeKey === pkg.key"
              :tabindex="activeKey === pkg.key ? 0 : -1"
              aria-controls="pkg-panel"
              class="pkg-tab relative flex w-full items-center gap-4 px-5 py-4 text-left transition-colors duration-normal sm:px-8 sm:py-5 lg:px-10 xl:py-6"
              :class="{ 'is-active': activeKey === pkg.key }"
              @click="activeKey = pkg.key"
              @keydown="onTabKeydown($event, index)"
            >
              <span class="pkg-index vz-mono text-xs text-dimmed">0{{ index + 1 }}</span>
              <span class="min-w-0 flex-1">
                <span class="flex flex-wrap items-baseline justify-between gap-2">
                  <span class="pkg-name text-lg font-semibold tracking-tight">{{ pkg.name }}</span>
                  <span class="pkg-badge vz-mono text-10 tracking-widest text-dimmed">{{
                    pkg.badge
                  }}</span>
                </span>
                <span class="muted-copy mt-1 block text-sm">{{ pkg.tagline }}</span>
              </span>
              <UIcon
                name="i-lucide-arrow-right"
                class="pkg-arrow size-4 shrink-0 text-dimmed transition-transform duration-normal"
              />
            </button>
          </div>
        </div>

        <div
          class="pkg-stage relative flex min-w-0 flex-col justify-start p-5 sm:p-8 lg:p-10 xl:col-span-7"
        >
          <div class="pointer-events-none absolute inset-0 pkg-blueprint" aria-hidden="true" />

          <div class="pkg-detail relative">
            <div class="hairline-b grid grid-cols-2 gap-6 pb-5">
              <div v-for="stat in activePackage.stats" :key="stat.label">
                <p class="pkg-stat-value tabular-nums">{{ stat.value }}</p>
                <p class="vz-mono mt-1.5 text-11 text-dimmed">{{ stat.label }}</p>
              </div>
            </div>
            <p class="muted-copy mt-5 max-w-2xl text-sm leading-relaxed sm:text-base">
              {{ activePackage.summary }}
            </p>
            <div class="mt-6 flex flex-wrap items-center gap-3">
              <RouterLink :to="activePackage.to" class="vz-btn vz-btn-primary">
                查看文档
                <UIcon name="i-lucide-arrow-right" class="size-3.5" />
              </RouterLink>
              <a
                :href="SITE.repoUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="vz-btn vz-btn-secondary"
              >
                <UIcon name="i-lucide-github" class="size-4" />
                GitHub
              </a>
            </div>
          </div>

          <div class="relative mt-8 mb-3 flex items-center justify-between gap-3">
            <span
              class="vz-mono flex items-center gap-2 text-10 font-medium tracking-[0.16em] text-dimmed uppercase"
            >
              <span class="window-square is-accent" aria-hidden="true" />
              Terminal Preview
            </span>
            <span class="vz-mono text-10 tracking-widest text-dimmed tabular-nums">
              0{{ activeIndex + 1 }} / 0{{ packages.length }}
            </span>
          </div>

          <div class="term-card vz-ticks relative rounded-none border">
            <div class="term-bar flex items-center justify-between gap-3 px-4 py-3">
              <div class="flex min-w-0 items-center gap-3">
                <div class="flex items-center gap-1.5" aria-hidden="true">
                  <span class="window-square" />
                  <span class="window-square" />
                  <span class="window-square is-accent" />
                </div>
                <span class="vz-mono truncate text-xs text-dimmed">{{
                  activePackage.filename
                }}</span>
              </div>
              <button
                type="button"
                class="copy-btn vz-mono inline-flex shrink-0 items-center gap-1.5 rounded-none border px-2 py-1 text-10 tracking-wider uppercase transition-colors duration-fast"
                :class="{ 'is-copied': copied }"
                :aria-label="copied ? '安装命令已复制' : '复制当前包的安装命令'"
                @click="copyPackageInstall"
              >
                <UIcon :name="copied ? 'i-lucide-check' : 'i-lucide-copy'" class="size-3" />
                {{ copied ? "copied" : "copy" }}
              </button>
            </div>

            <div
              id="pkg-panel"
              :key="activePackage.key"
              role="tabpanel"
              tabindex="0"
              :aria-labelledby="`pkg-tab-${activePackage.key}`"
              class="term-body min-h-72 px-5 py-6 sm:px-7 sm:py-8"
            >
              <pre
                class="term-pre m-0 overflow-x-auto font-mono text-11 leading-7 sm:text-13 sm:leading-8"
              ><code><span
                v-for="(line, lineIndex) in activePackage.lines"
                :key="`${activePackage.key}-${lineIndex}`"
                class="term-line block"
                :class="lineClass(line.kind)"
              >{{ line.text }}</span></code></pre>
            </div>

            <div class="term-bar flex flex-wrap items-center justify-between gap-3 px-4 py-3">
              <div class="flex flex-wrap gap-1.5">
                <span
                  v-for="tag in activePackage.meta"
                  :key="tag"
                  class="meta-chip vz-mono rounded-none px-2 py-0.5 text-10 text-dimmed"
                >
                  {{ tag }}
                </span>
              </div>
              <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
                <span class="vz-mono text-10 text-dimmed">MIT · v{{ SITE.version }}</span>
                <a
                  :href="activePackage.source"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="source-link vz-mono inline-flex items-center gap-1 text-10 tracking-wider text-dimmed uppercase transition-colors duration-fast"
                >
                  <UIcon name="i-lucide-github" class="size-3" />
                  packages/{{ activePackage.key }}
                  <UIcon name="i-lucide-arrow-up-right" class="size-3" />
                </a>
              </div>
            </div>
          </div>
          <span class="sr-only" aria-live="polite">{{ copied ? "安装命令已复制" : "" }}</span>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.pkg-tab:focus-visible,
.copy-btn:focus-visible,
.source-link:focus-visible {
  outline: 2px solid var(--ui-primary);
  outline-offset: -2px;
}

.source-link:hover {
  color: var(--vz-ink);
}

.muted-copy {
  color: var(--vz-muted);
}

.hairline-b {
  border-bottom: 1px solid var(--vz-line);
}

.term-card {
  border-color: var(--vz-line-strong);
  background: #0f0e0c;
}

.term-bar {
  border-color: var(--vz-line);
  background: #171612;
}

.term-bar:first-child {
  border-bottom: 1px solid var(--vz-line);
}

.term-bar:last-child {
  border-top: 1px solid var(--vz-line);
}

.meta-chip {
  border: 1px solid var(--vz-line);
}

.copy-btn {
  border-color: var(--vz-line-strong);
  color: var(--vz-muted);
  transition:
    color var(--duration-fast) var(--ease-out-expo),
    border-color var(--duration-fast) var(--ease-out-expo),
    background-color var(--duration-fast) var(--ease-out-expo);
}

.copy-btn:hover {
  border-color: var(--vz-line-strong);
  background-color: rgb(255 255 255 / 0.05);
  color: var(--vz-ink);
}

.copy-btn.is-copied {
  border-color: color-mix(in oklab, var(--ui-primary) 55%, transparent);
  color: var(--ui-primary);
}

.pkg-grid {
  border-top: 1px solid var(--vz-line);
}

.pkg-rail {
  border-bottom: 1px solid var(--vz-line);
}

@media (min-width: 80rem) {
  .pkg-rail {
    border-right: 1px solid var(--vz-line);
    border-bottom: 0;
  }
}

.pkg-tabs {
  border-bottom: 0;
}

@media (min-width: 80rem) {
  .pkg-rail {
    display: flex;
    flex-direction: column;
  }

  .pkg-tabs {
    display: flex;
    flex: 1;
    flex-direction: column;
  }

  .pkg-tab {
    flex: 1;
  }
}

.pkg-tab {
  border-bottom: 1px solid var(--vz-line);
}

.pkg-tab::before {
  content: "";
  position: absolute;
  inset-y: 0;
  left: 0;
  width: 3px;
  background-color: var(--ui-primary);
  opacity: 0;
  transition: opacity var(--duration-normal) var(--ease-out-expo);
}

.pkg-tab:hover {
  background-color: #211e17;
}

.pkg-tab.is-active {
  background-color: #1c1a16;
}

.pkg-tab.is-active::before {
  opacity: 1;
}

.pkg-tab.is-active .pkg-arrow {
  transform: translateX(3px);
  color: var(--vz-ink);
}

.pkg-index,
.pkg-badge {
  transition: color var(--duration-normal) var(--ease-out-expo);
}

.pkg-tab:hover .pkg-index {
  color: var(--vz-ink);
}

.pkg-tab.is-active .pkg-index,
.pkg-tab.is-active .pkg-badge {
  color: var(--ui-primary);
}

.pkg-name {
  color: var(--vz-ink);
}

.pkg-stat-value {
  font-family: var(--vz-font-mono);
  font-size: clamp(1.5rem, 2.6vw, 2.25rem);
  font-weight: 600;
  line-height: 1.1;
  letter-spacing: -0.04em;
  color: var(--vz-ink);
}

.pkg-stage {
  background-color: #121210;
}

.term-body {
  animation: term-in 0.24s var(--ease-out-expo);
}

.term-body:focus-visible {
  outline: 2px solid var(--ui-primary);
  outline-offset: -2px;
}

@keyframes term-in {
  from {
    opacity: 0;
    transform: translateY(4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (prefers-reduced-motion: reduce) {
  .term-body {
    animation: none;
  }
}

.pkg-blueprint {
  background-image:
    linear-gradient(to right, rgb(255 255 255 / 0.045) 1px, transparent 1px),
    linear-gradient(to bottom, rgb(255 255 255 / 0.045) 1px, transparent 1px);
  background-size: 32px 32px;
  mask-image: radial-gradient(ellipse 75% 70% at 50% 50%, #000 15%, transparent 80%);
  -webkit-mask-image: radial-gradient(ellipse 75% 70% at 50% 50%, #000 15%, transparent 80%);
}

.window-square {
  width: 8px;
  height: 8px;
  border-radius: 1px;
  background: rgb(255 255 255 / 0.2);
}

.window-square.is-accent {
  background-color: var(--ui-primary);
}

.term-line {
  white-space: pre;
}

@media (max-width: 40rem) {
  .term-pre,
  .term-line {
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
}

.term-cmd {
  color: #faf8f3;
  font-weight: 500;
}

.term-ok {
  color: #34d399;
}

.term-dim {
  color: #78736b;
}

.term-code {
  color: #e8e4da;
}

.term-accent {
  color: #e5c158;
}
</style>
