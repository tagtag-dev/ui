<script setup lang="ts">
import { features } from "./home-data";
</script>

<template>
  <section class="vz-wrap border-b border-default" aria-labelledby="features-title">
    <div
      class="flex flex-col justify-between gap-8 px-5 py-16 sm:px-8 sm:py-20 lg:flex-row lg:items-end lg:px-12 lg:py-24"
    >
      <div class="max-w-2xl">
        <p class="vz-label">01 / Capabilities</p>
        <h2
          id="features-title"
          class="mt-4 text-3xl font-semibold tracking-[-0.04em] text-balance text-highlighted sm:text-4xl lg:text-5xl"
        >
          把后台高频组合固化下来
        </h2>
        <p class="mt-4 text-base leading-relaxed text-pretty text-muted sm:text-lg">
          不做零散的原语堆叠。底层是 Nuxt UI 与 ReKa UI
          的可访问性原语，向上直接交付业务页面需要的完整形态。
        </p>
      </div>
      <RouterLink to="/docs/components" class="vz-btn vz-btn-secondary self-start lg:self-auto">
        浏览组件目录
        <UIcon name="i-lucide-arrow-up-right" class="size-3.5" />
      </RouterLink>
    </div>

    <div class="divide-y divide-default border-t border-default">
      <RouterLink
        v-for="(feature, index) in features"
        :key="feature.title"
        :to="feature.to ?? '/docs/components'"
        class="group grid items-start gap-4 px-5 py-6 transition-colors duration-normal hover:bg-elevated/50 sm:px-8 lg:grid-cols-[3rem_1.05fr_1.5fr_2rem] lg:items-center lg:gap-8 lg:px-12 lg:py-7"
      >
        <div class="flex items-center justify-between lg:block">
          <span class="vz-mono text-xs font-medium text-dimmed">0{{ index + 1 }}</span>
          <UIcon
            name="i-lucide-arrow-up-right"
            class="size-4 text-dimmed lg:hidden"
            aria-hidden="true"
          />
        </div>

        <div class="col-span-full lg:col-span-1">
          <div class="flex items-center gap-2.5">
            <UIcon :name="feature.icon" class="size-4.5 shrink-0 text-primary" />
            <h3 class="text-lg font-semibold tracking-[-0.02em] text-highlighted">
              {{ feature.title }}
            </h3>
          </div>
          <ul class="mt-2.5 flex flex-wrap gap-1.5" aria-label="代表组件">
            <li
              v-for="tag in feature.tags.slice(0, 3)"
              :key="tag"
              class="vz-mono rounded-sm border border-default px-1.5 py-0.5 text-10 text-muted"
            >
              {{ tag }}
            </li>
          </ul>
        </div>

        <p
          class="col-span-full max-w-xl text-sm leading-relaxed text-pretty text-muted lg:col-span-1 sm:text-base"
        >
          {{ feature.description }}
        </p>

        <span class="hidden justify-self-end lg:flex" aria-hidden="true">
          <UIcon
            name="i-lucide-arrow-up-right"
            class="size-4.5 text-dimmed transition-[transform,color] duration-normal group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
          />
        </span>
      </RouterLink>
    </div>
  </section>
</template>
