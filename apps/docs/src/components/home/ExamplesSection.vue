<script setup lang="ts">
import { EXAMPLE_SITES } from "@/config/site";
</script>

<template>
  <section
    class="mx-auto w-full max-w-[1500px] px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24"
    aria-labelledby="examples-title"
  >
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div class="max-w-3xl">
        <p class="text-[13px] font-extrabold tracking-[0.14em] text-primary uppercase">
          Live examples
        </p>
        <h2
          id="examples-title"
          class="mt-3 text-3xl font-semibold tracking-[-0.03em] text-balance text-highlighted sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]"
        >
          两套在线示例，同一套组件
        </h2>
        <p class="mt-4 text-base leading-[1.8] text-pretty text-muted sm:text-lg">
          Vue 3 与 Nuxt 4 各有一个可直接访问的样板站：路由、主题接入与组件组合都能对照着看，
          选好路线再动手。
        </p>
      </div>
    </div>

    <div class="mt-12 grid gap-5 sm:grid-cols-2">
      <a
        v-for="site in EXAMPLE_SITES"
        :key="site.key"
        :href="site.url"
        target="_blank"
        rel="noopener noreferrer"
        class="group relative flex flex-col overflow-hidden rounded-2xl border border-default bg-default p-6 transition-[transform,box-shadow,border-color] hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5 focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-default focus-visible:outline-none motion-safe:hover:-translate-y-0.5 sm:p-8"
      >
        <div
          class="pointer-events-none absolute -top-16 -right-16 size-40 rounded-full bg-primary/5 blur-2xl transition-opacity group-hover:bg-primary/10"
          aria-hidden="true"
        />
        <div class="relative flex items-start justify-between gap-3">
          <span
            class="grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary ring-1 ring-primary/15"
          >
            <UIcon :name="site.icon" class="size-6" />
          </span>
          <UBadge color="neutral" variant="subtle" size="xs" class="font-mono">
            {{ site.badge }}
          </UBadge>
        </div>
        <h3
          class="relative mt-5 flex items-center gap-1.5 text-base font-semibold text-highlighted"
        >
          {{ site.label }}
          <UIcon
            name="i-lucide-arrow-up-right"
            class="size-3.5 text-primary transition-all sm:opacity-0 sm:group-hover:translate-x-0.5 sm:group-hover:opacity-100"
          />
        </h3>
        <p class="relative mt-1 font-mono text-xs text-dimmed">{{ site.host }}</p>
        <p class="relative mt-2.5 flex-1 text-[15px] leading-7 text-pretty text-muted">
          {{ site.description }}
        </p>
        <span class="relative mt-5 inline-flex items-center gap-1 text-sm font-medium text-primary">
          打开示例站
          <UIcon
            name="i-lucide-arrow-right"
            class="size-3.5 transition-transform group-hover:translate-x-0.5"
          />
        </span>
      </a>
    </div>
  </section>
</template>
