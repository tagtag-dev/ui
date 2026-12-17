<script setup lang="ts">
import { Grid } from "@tagjs/ui";
import { featureCards, themeFeature } from "./home-data";
</script>

<template>
  <section
    class="mx-auto w-full max-w-[1500px] px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-28"
    aria-labelledby="features-title"
  >
    <div class="max-w-3xl">
      <p class="text-[13px] font-extrabold tracking-[0.14em] text-primary uppercase">
        Capabilities
      </p>
      <h2
        id="features-title"
        class="mt-3 text-3xl font-semibold tracking-[-0.03em] text-balance text-highlighted sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]"
      >
        业务页需要的，已经组合好了
      </h2>
      <p class="mt-4 text-base leading-[1.8] text-pretty text-muted sm:text-lg">
        TAGTAG UI 不做零散的原语堆叠，而是把企业后台高频出现的组合固化下来；
        底层仍是 Nuxt UI 与 ReKa UI，保留完整的可访问性与可覆盖性。
      </p>
    </div>

    <Grid :columns="1" :sm="2" :lg="3" :gap="5" class="mt-12">
      <component
        :is="feature.to ? 'RouterLink' : 'article'"
        v-for="feature in featureCards"
        :key="feature.title"
        v-bind="feature.to ? { to: feature.to } : {}"
        class="group flex flex-col rounded-2xl border border-default bg-default p-6 transition-[transform,box-shadow,border-color] hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5 focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-default focus-visible:outline-none motion-safe:hover:-translate-y-0.5 sm:p-7"
      >
        <span
          class="grid size-11 place-items-center rounded-xl bg-primary/10 text-primary ring-1 ring-inset ring-transparent transition-colors group-hover:bg-primary/20 group-hover:ring-primary/25"
        >
          <UIcon :name="feature.icon" class="size-5" />
        </span>
        <h3 class="mt-5 flex items-center gap-1 text-base font-semibold text-highlighted">
          {{ feature.title }}
          <UIcon
            v-if="feature.to"
            name="i-lucide-arrow-right"
            class="size-3.5 text-primary transition-all sm:opacity-0 sm:group-hover:translate-x-0.5 sm:group-hover:opacity-100"
          />
        </h3>
        <p class="mt-2 flex-1 text-[15px] leading-7 text-pretty text-muted">
          {{ feature.description }}
        </p>
        <div class="mt-5 flex flex-wrap gap-1.5">
          <UBadge
            v-for="tag in feature.tags"
            :key="tag"
            color="neutral"
            variant="subtle"
            size="xs"
            class="font-mono"
          >
            {{ tag }}
          </UBadge>
        </div>
      </component>
    </Grid>

    <RouterLink
      :to="themeFeature.to"
      class="group relative mt-5 flex flex-col gap-5 overflow-hidden rounded-[1.5rem] border border-primary/15 bg-gradient-to-br from-primary/[0.07] via-default to-default p-6 transition-[transform,box-shadow,border-color] hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5 focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-default focus-visible:outline-none motion-safe:hover:-translate-y-0.5 sm:flex-row sm:items-center sm:gap-6 sm:p-8"
    >
      <div
        class="pointer-events-none absolute -top-16 -right-12 size-48 rounded-full bg-primary/10 blur-2xl"
        aria-hidden="true"
      />
      <span
        class="relative grid size-12 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary ring-1 ring-inset ring-primary/15 transition-colors group-hover:bg-primary/15"
      >
        <UIcon :name="themeFeature.icon" class="size-6" />
      </span>
      <div class="relative min-w-0 flex-1">
        <h3 class="text-base font-semibold text-highlighted">{{ themeFeature.title }}</h3>
        <p class="mt-2 max-w-2xl text-[15px] leading-7 text-pretty text-muted">
          {{ themeFeature.description }}
        </p>
        <div class="mt-3 flex flex-wrap gap-1.5">
          <UBadge
            v-for="tag in themeFeature.tags"
            :key="tag"
            color="neutral"
            variant="subtle"
            size="xs"
            class="font-mono"
          >
            {{ tag }}
          </UBadge>
        </div>
      </div>
      <span
        class="relative inline-flex shrink-0 items-center gap-1 text-sm font-medium text-primary"
      >
        阅读主题文档
        <UIcon
          name="i-lucide-arrow-right"
          class="size-3.5 transition-transform group-hover:translate-x-0.5"
        />
      </span>
    </RouterLink>
  </section>
</template>
