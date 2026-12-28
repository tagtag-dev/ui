<script setup lang="ts">
/**
 * 认证页版式：品牌面 + 表单面（split），或居中单卡（centered）。
 *
 * <p>骨架负责品牌区、标题、内容与页脚；表单与鉴权逻辑仍由宿主提供。默认品牌面
 * 使用主色渐变、网格纹理与环形装饰，并根据容器宽度自适应（容器查询而非视口），
 * 因此整页登录与文档预览里的窄容器都能得到合适版式。需要完全自定义时替换
 * `#brand` 插槽即可。
 */
import { computed } from "vue";
import { resolveUi, type AuthFeature, type ClassValue, type UIProp } from "../../ui";
import BrandMark from "../BrandMark.vue";

const props = withDefaults(
  defineProps<{
    /** split = 品牌面 + 表单面；centered = 单卡居中。 */
    mode?: "split" | "centered";
    /** 品牌名，用于默认品牌面板与页脚。 */
    brand?: string;
    /** 品牌名下方的一行小字。 */
    tagline?: string;
    /** 品牌面眉题。 */
    brandEyebrow?: string;
    /** 品牌面主标题（纯视觉，不占用页面的 h1）。 */
    brandHeadline?: string;
    /** 品牌面说明。 */
    brandDescription?: string;
    /** 品牌面能力列表。 */
    features?: AuthFeature[];
    /** 品牌区出现的容器宽度阈值：md ≈ 42rem，lg ≈ 56rem，xl ≈ 64rem。 */
    splitAt?: "md" | "lg" | "xl";
    title?: string;
    description?: string;
    /** 表单区最大宽度。 */
    maxWidth?: "sm" | "md" | "lg" | "xl";
    /** 居中模式下是否渲染卡片外壳。 */
    card?: boolean;
    ui?: UIProp;
    class?: ClassValue;
  }>(),
  {
    mode: "split",
    brand: undefined,
    tagline: undefined,
    brandEyebrow: undefined,
    brandHeadline: undefined,
    brandDescription: undefined,
    features: undefined,
    splitAt: "md",
    title: undefined,
    description: undefined,
    maxWidth: "sm",
    card: true,
    ui: undefined,
  },
);

const year = new Date().getFullYear();

const maxWidthClass = computed(() => {
  switch (props.maxWidth) {
    case "md":
      return "max-w-md";
    case "lg":
      return "max-w-lg";
    case "xl":
      return "max-w-xl";
    default:
      return "max-w-sm";
  }
});

const split = computed(() => {
  switch (props.splitAt) {
    case "lg":
      return {
        frame: "@4xl:grid-cols-[1.05fr_1fr]",
        aside: "@4xl:flex @4xl:flex-col",
        pad: "@4xl:p-10",
      };
    case "xl":
      return {
        frame: "@5xl:grid-cols-[1.05fr_1fr]",
        aside: "@5xl:flex @5xl:flex-col",
        pad: "@5xl:p-10",
      };
    default:
      return {
        frame: "@2xl:grid-cols-[1.05fr_1fr]",
        aside: "@2xl:flex @2xl:flex-col",
        pad: "@2xl:p-8",
      };
  }
});

const resolvedUi = computed(() =>
  resolveUi(
    {
      root: "@container relative flex min-h-dvh bg-default",
      frame:
        props.mode === "split"
          ? ["grid w-full flex-1", split.value.frame]
          : "relative flex w-full flex-1 items-center justify-center overflow-hidden p-4 sm:p-6",
      backdrop: "pointer-events-none absolute inset-0",
      aside: [
        // 品牌侧永远保持深色：直接用 Nuxt UI 的 primary 色阶做暗面板（950 底 + 浅色字），
        // 不跟随 --ui-primary（暗色下会变浅色底）；亮/暗模式下对比度都稳定达 AA。
        "relative hidden overflow-hidden bg-primary-950 text-primary-50",
        split.value.aside,
      ],
      asideLayer: "pointer-events-none absolute inset-0 overflow-hidden",
      brandInner: [
        "relative z-10 flex h-full flex-col justify-between gap-10 p-6 @lg:p-8",
        split.value.pad,
      ],
      brandHeader: "flex items-center justify-between gap-4",
      brandMark:
        "grid size-10 shrink-0 place-items-center rounded-xl bg-primary-50/10 text-primary-50 ring-1 ring-primary-50/20 ring-inset backdrop-blur-sm",
      brandName: "truncate text-lg font-semibold tracking-tight text-primary-50",
      brandTagline: "mt-0.5 text-11 uppercase tracking-[0.24em] text-primary-300",
      brandEyebrow:
        "inline-flex items-center gap-2.5 text-11 font-medium uppercase tracking-[0.28em] text-primary-300",
      brandHeadline:
        "text-display-sm font-bold leading-[1.12] tracking-[-0.025em] text-primary-50 @md:text-display @4xl:text-display-lg",
      brandDescription: "max-w-sm text-sm leading-relaxed text-primary-200",
      brandFeatures: "mt-8 grid gap-x-6 gap-y-5 @md:grid-cols-2",
      brandFeature: "border-t border-primary-50/15 pt-3.5",
      brandFeatureIcon:
        "grid size-6 shrink-0 place-items-center rounded-md bg-primary-50/10 text-primary-200",
      brandFeatureTitle: "flex items-center gap-2 text-13 font-semibold leading-5 text-primary-50",
      brandFeatureDescription: "mt-1.5 text-xs leading-relaxed text-primary-300",
      brandFooter:
        "relative z-10 flex items-center justify-between gap-3 border-t border-primary-50/10 pt-5 text-11 tracking-wide text-primary-300",
      main:
        props.mode === "split"
          ? "relative flex items-center justify-center p-5 sm:p-8"
          : "relative flex w-full items-center justify-center",
      content: ["relative z-10 w-full", maxWidthClass.value],
      card: "rounded-2xl border border-default bg-default p-6 shadow-card sm:p-8",
      header: "mb-8 space-y-2",
      title: "text-2xl font-bold tracking-tight text-highlighted sm:text-display-xs",
      description: "text-sm leading-relaxed text-muted",
      footer: "mt-8 text-center text-xs text-muted",
    },
    props.ui,
    props.class,
  ),
);
</script>

<template>
  <div data-slot="root" :class="resolvedUi.root">
    <div data-slot="frame" :class="resolvedUi.frame">
      <div
        v-if="mode === 'centered'"
        aria-hidden="true"
        data-slot="backdrop"
        :class="resolvedUi.backdrop"
      >
        <div
          class="absolute inset-0 bg-[radial-gradient(circle_at_50%_-10%,color-mix(in_oklab,var(--ui-primary)_12%,transparent),transparent_55%)]"
        />
        <div
          class="absolute inset-0 opacity-5 [background-image:linear-gradient(to_right,var(--ui-border)_1px,transparent_1px),linear-gradient(to_bottom,var(--ui-border)_1px,transparent_1px)] [background-size:34px_34px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_72%)]"
        />
      </div>

      <aside v-if="mode === 'split'" data-slot="aside" :class="resolvedUi.aside">
        <div aria-hidden="true" data-slot="aside-layer" :class="resolvedUi.asideLayer">
          <div
            class="absolute inset-0 bg-[radial-gradient(130%_110%_at_0%_0%,color-mix(in_oklab,var(--ui-color-primary-50)_26%,transparent),transparent_48%)]"
          />
          <div
            class="absolute inset-0 bg-[linear-gradient(180deg,transparent_52%,color-mix(in_oklab,var(--ui-color-primary-950)_55%,transparent))]"
          />
          <div
            class="absolute right-6 top-7 size-28 opacity-40 [background-image:radial-gradient(color-mix(in_oklab,var(--ui-color-primary-50)_65%,transparent)_1.2px,transparent_1.2px)] [background-size:16px_16px] [mask-image:radial-gradient(circle_at_top_right,black,transparent_74%)]"
          />
          <div
            class="absolute -bottom-52 -right-36 size-120 rounded-full border-[32px] border-primary-50/5"
          />
          <div
            class="absolute -bottom-36 -right-20 size-80 rounded-full border border-primary-50/10"
          />
          <div class="absolute -left-24 top-1/3 size-88 rounded-full bg-primary-50/10 blur-3xl" />
        </div>

        <div data-slot="brand-inner" :class="resolvedUi.brandInner">
          <slot name="brand" :brand="brand" :year="year" :features="features">
            <header data-slot="brand-header" :class="resolvedUi.brandHeader">
              <div v-if="brand" class="flex min-w-0 items-center gap-3">
                <span data-slot="brand-mark" :class="resolvedUi.brandMark">
                  <slot name="brand-mark"><BrandMark class="size-5" /></slot>
                </span>
                <div class="min-w-0 leading-tight">
                  <p data-slot="brand-name" :class="resolvedUi.brandName">{{ brand }}</p>
                  <p v-if="tagline" data-slot="brand-tagline" :class="resolvedUi.brandTagline">
                    {{ tagline }}
                  </p>
                </div>
              </div>
              <slot name="brand-header" />
            </header>

            <section class="relative">
              <div v-if="brandEyebrow || brandHeadline || brandDescription" class="space-y-4">
                <p v-if="brandEyebrow" data-slot="brand-eyebrow" :class="resolvedUi.brandEyebrow">
                  <span
                    class="size-1.5 rounded-full bg-primary-100 shadow-glow"
                    aria-hidden="true"
                  />
                  {{ brandEyebrow }}
                </p>
                <p
                  v-if="brandHeadline"
                  data-slot="brand-headline"
                  :class="resolvedUi.brandHeadline"
                >
                  {{ brandHeadline }}
                </p>
                <p
                  v-if="brandDescription"
                  data-slot="brand-description"
                  :class="resolvedUi.brandDescription"
                >
                  {{ brandDescription }}
                </p>
              </div>

              <ul
                v-if="features?.length"
                data-slot="brand-features"
                :class="resolvedUi.brandFeatures"
              >
                <li
                  v-for="(feature, index) in features"
                  :key="feature.title || index"
                  data-slot="brand-feature"
                  :class="resolvedUi.brandFeature"
                >
                  <p data-slot="brand-feature-title" :class="resolvedUi.brandFeatureTitle">
                    <span
                      v-if="feature.icon"
                      data-slot="brand-feature-icon"
                      :class="resolvedUi.brandFeatureIcon"
                    >
                      <UIcon :name="feature.icon" class="size-3.5" />
                    </span>
                    {{ feature.title }}
                  </p>
                  <p
                    v-if="feature.description"
                    data-slot="brand-feature-description"
                    :class="resolvedUi.brandFeatureDescription"
                  >
                    {{ feature.description }}
                  </p>
                </li>
              </ul>

              <BrandMark
                v-if="!brandEyebrow && !brandHeadline && !brandDescription && !features?.length"
                aria-hidden="true"
                class="pointer-events-none absolute -right-6 -bottom-8 size-60 opacity-10"
              />
            </section>

            <footer data-slot="brand-footer" :class="resolvedUi.brandFooter">
              <slot name="brand-footer">
                <span>© {{ year }} {{ brand }}</span>
                <span class="inline-flex items-center gap-1.5">
                  <span class="size-1.5 rounded-full bg-primary-300" aria-hidden="true" />
                  安全连接
                </span>
              </slot>
            </footer>
          </slot>
        </div>
      </aside>

      <main data-slot="main" :class="resolvedUi.main">
        <div data-slot="content" :class="resolvedUi.content">
          <div v-if="mode === 'centered' && card" data-slot="card" :class="resolvedUi.card">
            <slot name="header">
              <div v-if="title || description" data-slot="header" :class="resolvedUi.header">
                <h2 v-if="title" data-slot="title" :class="resolvedUi.title">{{ title }}</h2>
                <p v-if="description" data-slot="description" :class="resolvedUi.description">
                  {{ description }}
                </p>
              </div>
            </slot>
            <slot />
            <div v-if="$slots.footer" data-slot="footer" :class="resolvedUi.footer">
              <slot name="footer" />
            </div>
          </div>

          <template v-else>
            <slot name="header">
              <div v-if="title || description" data-slot="header" :class="resolvedUi.header">
                <h2 v-if="title" data-slot="title" :class="resolvedUi.title">{{ title }}</h2>
                <p v-if="description" data-slot="description" :class="resolvedUi.description">
                  {{ description }}
                </p>
              </div>
            </slot>
            <slot />
            <div v-if="$slots.footer" data-slot="footer" :class="resolvedUi.footer">
              <slot name="footer" />
            </div>
          </template>
        </div>
      </main>
    </div>
  </div>
</template>
