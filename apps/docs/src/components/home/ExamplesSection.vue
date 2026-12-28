<script setup lang="ts">
import { EXAMPLE_SITES } from "@/config/site";
</script>

<template>
  <section
    class="mx-auto w-full max-w-375 px-4 py-20 sm:px-6 sm:py-24 lg:px-8 lg:py-32"
    aria-labelledby="examples-title"
  >
    <div class="mx-auto max-w-3xl text-center">
      <p class="text-13 font-bold tracking-[0.18em] text-primary uppercase">Live examples</p>
      <h2
        id="examples-title"
        class="mt-4 text-3xl font-bold tracking-[-0.035em] text-balance text-highlighted sm:text-4xl lg:text-display-lg"
      >
        两套在线示例，同一套组件
      </h2>
      <p class="mt-4 text-base leading-[1.85] text-pretty text-muted sm:text-lg">
        Vue 3 与 Nuxt 4
        各有一个可直接访问的样板站：路由、主题接入与组件组合都能对照着看，选好路线再动手。
      </p>
    </div>

    <div class="mt-14 grid gap-4 sm:grid-cols-2 lg:gap-5">
      <a
        v-for="(site, index) in EXAMPLE_SITES"
        :key="site.key"
        :href="site.url"
        target="_blank"
        rel="noopener noreferrer"
        class="group relative flex min-h-56 flex-col overflow-hidden rounded-2xl border border-default p-7 transition-[transform,box-shadow,border-color] hover:border-primary/30 hover:shadow-pop motion-safe:hover:-translate-y-0.5 sm:p-8"
        :class="index === 0 ? 'bm-soft-blue' : 'bm-soft-primary'"
      >
        <div class="relative flex items-start justify-between gap-3">
          <span
            class="grid size-11 place-items-center rounded-xl bg-default/80 text-primary shadow-card"
          >
            <UIcon :name="site.icon" class="size-5" />
          </span>
          <UBadge color="neutral" variant="subtle" size="xs" class="font-mono">
            {{ site.badge }}
          </UBadge>
        </div>
        <h3
          class="relative mt-8 flex items-center gap-1.5 text-xl font-semibold tracking-[-0.02em] text-highlighted"
        >
          {{ site.label }}
          <UIcon
            name="i-lucide-arrow-up-right"
            class="size-4 text-primary transition sm:opacity-0 sm:group-hover:translate-x-0.5 sm:group-hover:opacity-100"
          />
        </h3>
        <p class="relative mt-1 font-mono text-xs text-dimmed">{{ site.host }}</p>
        <p class="relative mt-2.5 flex-1 text-15 leading-[1.8] text-pretty text-muted">
          {{ site.description }}
        </p>
        <span
          class="relative mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-primary"
        >
          打开示例站
          <UIcon
            name="i-lucide-arrow-right"
            class="size-3.5 transition-transform duration-normal group-hover:translate-x-0.5"
          />
        </span>
      </a>
    </div>
  </section>
</template>
