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
      aside: ["relative hidden overflow-hidden bg-primary text-white", split.value.aside],
      asideLayer: "pointer-events-none absolute inset-0 overflow-hidden",
      brandInner: [
        "relative z-10 flex h-full flex-col justify-between gap-10 p-6 @lg:p-8",
        split.value.pad,
      ],
      brandHeader: "flex items-center justify-between gap-4",
      brandMark:
        "grid size-11 shrink-0 place-items-center rounded-2xl border border-white/20 bg-white/10 text-white shadow-inner backdrop-blur",
      brandName: "truncate text-lg font-bold tracking-tight",
      brandTagline: "text-10 uppercase tracking-[0.24em] text-white/50",
      brandEyebrow:
        "inline-flex items-center gap-2.5 text-10 font-semibold uppercase tracking-[0.28em] text-white/60",
      brandHeadline: "text-2xl font-bold leading-[1.08] tracking-tight @md:text-3xl @4xl:text-4xl",
      brandDescription: "max-w-md text-sm leading-relaxed text-white/65 @md:text-base",
      brandFeatures: "grid gap-x-6 gap-y-6 @md:grid-cols-2",
      brandFeatureIcon:
        "mb-2.5 grid size-9 place-items-center rounded-xl bg-white/10 text-white/85",
      brandFeatureTitle: "text-sm font-semibold text-white",
      brandFeatureDescription: "mt-1 text-xs leading-relaxed text-white/55",
      brandFooter:
        "relative z-10 flex flex-wrap items-center justify-between gap-2 text-10 text-white/45",
      main:
        props.mode === "split"
          ? "relative flex items-center justify-center p-5 sm:p-8"
          : "relative flex w-full items-center justify-center",
      content: ["relative z-10 w-full", maxWidthClass.value],
      card: "rounded-2xl border border-default bg-default p-6 shadow-sm sm:p-8",
      header: "mb-8 space-y-2",
      title: "text-2xl font-bold tracking-tight text-highlighted sm:text-[28px]",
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
          class="absolute inset-0 opacity-[0.035] [background-image:linear-gradient(to_right,var(--ui-border)_1px,transparent_1px),linear-gradient(to_bottom,var(--ui-border)_1px,transparent_1px)] [background-size:34px_34px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_72%)]"
        />
      </div>

      <aside v-if="mode === 'split'" data-slot="aside" :class="resolvedUi.aside">
        <div aria-hidden="true" data-slot="aside-layer" :class="resolvedUi.asideLayer">
          <div
            class="absolute inset-0 bg-[linear-gradient(135deg,rgba(0,0,0,0.22),transparent_55%,rgba(0,0,0,0.32))]"
          />
          <div
            class="absolute inset-0 bg-[radial-gradient(circle_at_16%_10%,rgba(255,255,255,0.2),transparent_42%)]"
          />
          <div
            class="absolute inset-0 opacity-[0.07] [background-image:linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] [background-size:52px_52px] [mask-image:radial-gradient(ellipse_at_25%_15%,black,transparent_72%)]"
          />
          <div class="absolute -right-24 -top-24 size-96 rounded-full bg-white/10 blur-3xl" />
          <div
            class="absolute -bottom-44 -left-28 size-[28rem] rounded-full border border-white/10"
          />
          <div
            class="absolute -bottom-32 -left-16 size-[22rem] rounded-full border border-white/[0.06]"
          />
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
                  <span class="h-px w-8 bg-white/30" aria-hidden="true" />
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
                <li v-for="(feature, index) in features" :key="feature.title || index">
                  <span
                    v-if="feature.icon"
                    data-slot="brand-feature-icon"
                    :class="resolvedUi.brandFeatureIcon"
                  >
                    <UIcon :name="feature.icon" class="size-4.5" />
                  </span>
                  <p data-slot="brand-feature-title" :class="resolvedUi.brandFeatureTitle">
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
                class="pointer-events-none absolute -right-6 -bottom-8 size-60 opacity-[0.08]"
              />
            </section>

            <footer data-slot="brand-footer" :class="resolvedUi.brandFooter">
              <slot name="brand-footer">
                <span>© {{ year }} {{ brand }}</span>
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
