<script setup lang="ts">
import { COMPONENT_CATEGORIES, TOTAL_COMPONENTS } from "@/config/site";
</script>

<template>
  <section
    id="catalog"
    class="vz-wrap catalog-band border-b border-default"
    aria-labelledby="catalog-title"
  >
    <div class="px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
      <div class="flex flex-col justify-between gap-8 md:flex-row md:items-end">
        <div class="max-w-2xl">
          <p class="vz-label">02 / Catalog</p>
          <h2
            id="catalog-title"
            class="mt-4 text-3xl font-semibold tracking-[-0.04em] text-balance text-highlighted sm:text-4xl lg:text-5xl"
          >
            {{ TOTAL_COMPONENTS }} 个组件，{{ COMPONENT_CATEGORIES.length }} 个组件域
          </h2>
          <p class="mt-4 text-base leading-relaxed text-pretty text-muted sm:text-lg">
            每个组件都能脱离 admin 应用独立工作：数据 props 进、事件 out，样式只依赖语义令牌。
          </p>
        </div>
        <RouterLink to="/docs/components" class="vz-btn vz-btn-secondary self-start md:self-auto">
          查看全部组件
          <UIcon name="i-lucide-arrow-right" class="size-3.5" />
        </RouterLink>
      </div>

      <div class="vz-hairline-grid mt-12 rounded-none sm:grid-cols-2 lg:grid-cols-3">
        <RouterLink
          v-for="(category, index) in COMPONENT_CATEGORIES"
          :key="category.key"
          :to="`/docs/components/${category.key}`"
          class="vz-cell group flex flex-col p-6 sm:p-7 lg:p-8"
        >
          <div class="flex items-start justify-between gap-3">
            <span
              class="grid size-10 place-items-center rounded-none border border-default bg-default text-primary"
            >
              <UIcon :name="category.icon" class="size-4.5" />
            </span>
            <span class="vz-mono text-11 text-dimmed">
              {{ String(index + 1).padStart(2, "0") }} /
              {{ String(category.components.length).padStart(2, "0") }}
            </span>
          </div>

          <h3
            class="mt-7 flex items-center justify-between gap-2 text-lg font-semibold tracking-[-0.02em] text-highlighted"
          >
            {{ category.title }}
            <UIcon
              name="i-lucide-arrow-up-right"
              class="size-4 text-dimmed transition-[transform,color] duration-normal group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
            />
          </h3>
          <p class="mt-2 flex-1 text-sm leading-relaxed text-pretty text-muted sm:text-base">
            {{ category.summary }}
          </p>

          <div class="mt-6 flex flex-wrap items-center gap-1.5">
            <span
              v-for="name in category.components.slice(0, 3)"
              :key="name"
              class="vz-mono rounded-none border border-default px-1.5 py-0.5 text-10 text-muted"
            >
              {{ name }}
            </span>
            <span v-if="category.components.length > 3" class="vz-mono px-1 text-10 text-dimmed">
              +{{ category.components.length - 3 }}
            </span>
          </div>
        </RouterLink>
      </div>
    </div>
  </section>
</template>

<style scoped>
.catalog-band {
  background-color: var(--vz-ceramic);
}
</style>
