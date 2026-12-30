<script setup lang="ts">
interface Slab {
  key: string;
  label: string;
  sub: string;
  cy: number;
  accent?: boolean;
  top: string;
  left: string;
  right: string;
}

const CX = 480;
const HALF_X = 208;
const HALF_Y = 104;
const THICKNESS = 24;

function point(x: number, y: number): string {
  return `${x.toFixed(1)},${y.toFixed(1)}`;
}

function makeSlab(config: Omit<Slab, "top" | "left" | "right">): Slab {
  const { cy } = config;
  const back = point(CX, cy - HALF_Y);
  const right = point(CX + HALF_X, cy);
  const front = point(CX, cy + HALF_Y);
  const left = point(CX - HALF_X, cy);
  const rightDown = point(CX + HALF_X, cy + THICKNESS);
  const frontDown = point(CX, cy + HALF_Y + THICKNESS);
  const leftDown = point(CX - HALF_X, cy + THICKNESS);

  return {
    ...config,
    top: `${back} ${right} ${front} ${left}`,
    left: `${left} ${front} ${frontDown} ${leftDown}`,
    right: `${right} ${front} ${frontDown} ${rightDown}`,
  };
}

// 自底向上：运行时 -> 原语 -> 令牌 -> core -> ui（品牌主色层）-> 业务应用层。
const slabs: Slab[] = [
  { key: "runtime", label: "Vue 3 · Vite+", sub: "RUNTIME", cy: 392 },
  { key: "primitives", label: "Nuxt UI · ReKa UI", sub: "PRIMITIVES", cy: 338 },
  { key: "tokens", label: "--ui-* tokens", sub: "SEMANTIC TOKENS", cy: 284 },
  { key: "core", label: "@tagjs/core", sub: "RUNTIME CORE", cy: 230 },
  {
    key: "ui",
    label: "@tagjs/ui",
    sub: "COMPONENTS",
    cy: 176,
    accent: true,
  },
  { key: "app", label: "AppShell · Pro", sub: "APPLICATION", cy: 122 },
].map(makeSlab);

const leftNotes = [
  { index: "01", title: "AppShell", detail: "门户与后台统一外壳" },
  { index: "02", title: "SchemaForm", detail: "配置驱动表单与数据表" },
  { index: "03", title: "Tokens", detail: "--ui-* 语义令牌联动" },
];

const rightNotes = [
  { index: "04", title: "Core", detail: "主题 · 请求 · 鉴权" },
  { index: "05", title: "Pro & Skills", detail: "低代码引擎与 AI 知识包" },
  { index: "06", title: "CLI", detail: "一条命令生成工程" },
];
</script>

<template>
  <figure class="stack-figure relative mx-auto w-full max-w-5xl" aria-label="TAGTAG UI 分层架构">
    <div
      class="pointer-events-none absolute inset-x-12 inset-y-6 vz-blueprint opacity-70"
      aria-hidden="true"
    />

    <!-- 桌面两侧规格引线 -->
    <div
      class="pointer-events-none absolute inset-y-10 left-0 hidden w-56 flex-col justify-between xl:flex"
      aria-hidden="true"
    >
      <div v-for="note in leftNotes" :key="note.index" class="note-left flex items-center">
        <div class="text-right">
          <p class="vz-mono text-10 font-medium tracking-widest text-dimmed">
            LAYER {{ note.index }}
          </p>
          <p class="mt-1 text-sm font-semibold text-highlighted">{{ note.title }}</p>
          <p class="mt-0.5 text-xs text-muted">{{ note.detail }}</p>
        </div>
        <span class="note-line ml-3 flex-1" />
      </div>
    </div>

    <div
      class="pointer-events-none absolute inset-y-10 right-0 hidden w-56 flex-col justify-between xl:flex"
      aria-hidden="true"
    >
      <div v-for="note in rightNotes" :key="note.index" class="note-right flex items-center">
        <span class="note-line mr-3 flex-1" />
        <div class="text-left">
          <p class="vz-mono text-10 font-medium tracking-widest text-dimmed">
            LAYER {{ note.index }}
          </p>
          <p class="mt-1 text-sm font-semibold text-highlighted">{{ note.title }}</p>
          <p class="mt-0.5 text-xs text-muted">{{ note.detail }}</p>
        </div>
      </div>
    </div>

    <svg
      viewBox="0 0 960 540"
      class="relative z-10 mx-auto block h-auto w-full max-w-3xl px-2 sm:px-8"
      role="img"
      aria-labelledby="stack-svg-title"
    >
      <title id="stack-svg-title">
        自底向上的六层架构：Vue 3 与 Vite+、Nuxt UI 与 ReKa
        UI、语义令牌、tagjs/core、tagjs/ui、应用外壳与 Pro
      </title>
      <defs>
        <pattern id="slab-grid" width="16" height="16" patternUnits="userSpaceOnUse">
          <path d="M 16 0 L 0 0 0 16" fill="none" class="grid-stroke" stroke-width="0.7" />
        </pattern>
      </defs>

      <!-- 垂直装配虚线 -->
      <g class="guide-stroke" stroke-width="1" stroke-dasharray="3 5" aria-hidden="true">
        <line :x1="CX - HALF_X - 14" :y1="122" :x2="CX - HALF_X - 14" :y2="392" />
        <line :x1="CX + HALF_X + 14" :y1="122" :x2="CX + HALF_X + 14" :y2="392" />
      </g>

      <g
        v-for="slab in slabs"
        :key="slab.key"
        class="slab-group"
        :class="{ 'is-accent': slab.accent }"
      >
        <polygon :points="slab.left" class="slab-left" />
        <polygon :points="slab.right" class="slab-right" />
        <polygon :points="slab.top" class="slab-top" />
        <polygon :points="slab.top" fill="url(#slab-grid)" opacity="0.35" />
        <polygon :points="slab.top" class="slab-outline" fill="none" />
        <text :x="CX" :y="slab.cy - 3" text-anchor="middle" class="slab-text slab-label">
          {{ slab.label }}
        </text>
        <text :x="CX" :y="slab.cy + 15" text-anchor="middle" class="slab-text slab-sub">
          {{ slab.sub }}
        </text>
      </g>
    </svg>

    <!-- 移动端层名简表 -->
    <figcaption class="sr-only">
      TAGTAG UI 建立在 Vue 3、Vite+、Nuxt UI 与语义令牌之上，向应用提供外壳、业务组件、低代码与 CLI
      能力。
    </figcaption>
    <div class="mt-2 grid grid-cols-3 gap-px border border-default bg-default xl:hidden">
      <div
        v-for="item in slabs.slice(0, 3)"
        :key="item.key"
        class="bg-default px-2 py-2.5 text-center"
      >
        <p class="vz-mono truncate text-10 font-semibold text-highlighted">{{ item.label }}</p>
        <p class="vz-mono mt-0.5 text-10 text-dimmed">{{ item.sub }}</p>
      </div>
    </div>
  </figure>
</template>

<style scoped>
.stack-figure {
  min-height: 0;
}

.note-line {
  position: relative;
  height: 1px;
  background-image: linear-gradient(to right, var(--vz-line-strong) 50%, transparent 50%);
  background-size: 6px 1px;
}

.note-line::after {
  content: "";
  position: absolute;
  top: -3px;
  width: 7px;
  height: 7px;
  border: 1px solid var(--vz-line-strong);
  background: var(--vz-bg);
}

.note-left .note-line::after {
  right: -2px;
}

.note-right .note-line::after {
  left: -2px;
}

.slab-group {
  cursor: default;
  transition: transform var(--duration-slow) var(--ease-out-expo);
}

.slab-group:hover {
  transform: translateY(-6px);
}

.slab-top {
  fill: var(--vz-surface);
  stroke: var(--vz-ink);
  stroke-width: 1.25;
  stroke-linejoin: round;
}

.slab-left {
  fill: var(--vz-elevated);
  stroke: var(--vz-ink);
  stroke-width: 1.25;
  stroke-linejoin: round;
}

.slab-right {
  fill: color-mix(in srgb, var(--vz-elevated) 72%, var(--vz-ink));
  stroke: var(--vz-ink);
  stroke-width: 1.25;
  stroke-linejoin: round;
}

.slab-outline {
  stroke: var(--vz-ink);
  stroke-width: 1.25;
  stroke-linejoin: round;
}

.grid-stroke {
  stroke: var(--vz-line-strong);
}

.guide-stroke line {
  stroke: var(--vz-line-strong);
}

.slab-text {
  font-family: var(--vz-font-mono);
  pointer-events: none;
}

.slab-label {
  fill: var(--vz-ink);
  font-size: 18px;
  font-weight: 600;
}

.slab-sub {
  fill: var(--vz-muted);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 1.6px;
}

.is-accent .slab-top {
  fill: var(--ui-primary);
  stroke: var(--vz-ink);
}

.is-accent .slab-left {
  fill: color-mix(in oklab, var(--ui-primary) 78%, #121210);
}

.is-accent .slab-right {
  fill: color-mix(in oklab, var(--ui-primary) 62%, #121210);
}

.is-accent .slab-label {
  fill: #ffffff;
}

.is-accent .slab-sub {
  fill: rgb(255 255 255 / 0.78);
}
</style>
