<script setup lang="ts">
import { features, featureCards, themeFeature } from "./home-data";
</script>

<template>
  <section
    class="mx-auto w-full max-w-375 px-4 py-20 sm:px-6 sm:py-24 lg:px-8 lg:py-32"
    aria-labelledby="features-title"
  >
    <div class="mx-auto max-w-3xl text-center">
      <p class="text-13 font-bold tracking-[0.18em] text-primary uppercase">Capabilities</p>
      <h2
        id="features-title"
        class="mt-4 text-3xl font-bold tracking-[-0.035em] text-balance text-highlighted sm:text-4xl lg:text-display-lg"
      >
        旗舰能力家族，覆盖全场景
      </h2>
      <p class="mt-4 text-base leading-[1.85] text-pretty text-muted sm:text-lg">
        不做零散的原语堆叠，而是把企业后台高频出现的组合固化下来；底层仍是 Nuxt UI 与 ReKa
        UI，保留完整的可访问性与可覆盖性。
      </p>
    </div>

    <!-- 两张大尺寸渐变主卡 -->
    <div class="mt-14 grid gap-4 md:grid-cols-2 lg:gap-5">
      <RouterLink
        v-for="(feature, index) in featureCards.slice(0, 2)"
        :key="feature.title"
        :to="feature.to ?? '/docs/components'"
        class="group relative flex min-h-64 flex-col overflow-hidden rounded-2xl border border-default p-7 transition-transform duration-slow hover:-translate-y-0.5 sm:p-8"
        :class="index === 0 ? 'bm-soft-blue' : 'bm-soft-primary'"
      >
        <div
          class="pointer-events-none absolute -top-20 -right-16 size-56 rounded-full bg-primary/10 blur-3xl"
          aria-hidden="true"
        />
        <div class="relative flex items-center justify-between gap-3">
          <span
            class="grid size-11 place-items-center rounded-xl bg-default/80 text-primary shadow-card"
          >
            <UIcon :name="feature.icon" class="size-5" />
          </span>
          <span class="font-mono text-12 text-dimmed">0{{ index + 1 }}</span>
        </div>
        <h3
          class="relative mt-10 text-xl font-semibold tracking-[-0.02em] text-highlighted sm:text-2xl"
        >
          {{ feature.title }}
        </h3>
        <p class="relative mt-2.5 max-w-lg flex-1 text-15 leading-[1.8] text-pretty text-muted">
          {{ feature.description }}
        </p>
        <span
          class="relative mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-primary"
        >
          立即查看
          <UIcon
            name="i-lucide-arrow-right"
            class="size-3.5 transition-transform duration-normal group-hover:translate-x-0.5"
          />
        </span>
      </RouterLink>
    </div>

    <!-- 四张标准化能力卡 -->
    <div class="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
      <RouterLink
        v-for="feature in features.slice(2, -1)"
        :key="feature.title"
        :to="feature.to ?? '/docs/components'"
        class="group flex flex-col rounded-2xl border border-default bg-default p-6 transition-[transform,box-shadow,border-color] hover:border-primary/30 hover:shadow-pop motion-safe:hover:-translate-y-0.5"
      >
        <span class="grid size-10 place-items-center rounded-xl bg-elevated text-primary">
          <UIcon :name="feature.icon" class="size-5" />
        </span>
        <h3 class="mt-5 flex items-center gap-1 text-base font-semibold text-highlighted">
          {{ feature.title }}
          <UIcon
            name="i-lucide-arrow-right"
            class="size-3.5 text-primary opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100"
          />
        </h3>
        <p class="mt-2 flex-1 text-15 leading-[1.75] text-pretty text-muted">
          {{ feature.description }}
        </p>
      </RouterLink>
    </div>

    <!-- 主题引擎横幅 -->
    <RouterLink
      :to="themeFeature.to"
      class="group relative mt-4 flex flex-col gap-6 overflow-hidden rounded-2xl bm-band p-7 text-inverted transition-transform duration-slow hover:-translate-y-0.5 sm:flex-row sm:items-center sm:p-9"
    >
      <div class="pointer-events-none absolute inset-0 bm-band-glow" aria-hidden="true" />
      <span class="relative grid size-12 shrink-0 place-items-center rounded-xl bg-inverted/10">
        <UIcon :name="themeFeature.icon" class="size-6" />
      </span>
      <div class="relative min-w-0 flex-1">
        <h3 class="text-xl font-semibold tracking-[-0.02em]">{{ themeFeature.title }}</h3>
        <p class="mt-2 max-w-3xl text-15 leading-[1.8] opacity-85">
          {{ themeFeature.description }}
        </p>
      </div>
      <span class="relative inline-flex shrink-0 items-center gap-1.5 text-sm font-medium">
        阅读主题文档
        <UIcon
          name="i-lucide-arrow-right"
          class="size-4 transition-transform duration-normal group-hover:translate-x-0.5"
        />
      </span>
    </RouterLink>
  </section>
</template>
