<script setup lang="ts">
import { COMPONENT_CATEGORIES, TOTAL_COMPONENTS } from "@/config/site";
</script>

<template>
  <section
    id="catalog"
    class="border-y border-default bg-elevated/20"
    aria-labelledby="catalog-title"
  >
    <div class="mx-auto w-full max-w-375 px-4 py-20 sm:px-6 sm:py-24 lg:px-8 lg:py-32">
      <div class="mx-auto max-w-3xl text-center">
        <p class="text-13 font-bold tracking-[0.18em] text-primary uppercase">Catalog</p>
        <h2
          id="catalog-title"
          class="mt-4 text-3xl font-bold tracking-[-0.035em] text-balance text-highlighted sm:text-4xl lg:text-display-lg"
        >
          {{ TOTAL_COMPONENTS }} 个组件，{{ COMPONENT_CATEGORIES.length }} 个清晰的组件域
        </h2>
        <p class="mt-4 text-base leading-[1.85] text-pretty text-muted sm:text-lg">
          每个组件都能脱离 admin 应用工作：数据 props 进、事件 out，样式只依赖语义令牌。
        </p>
        <UButton
          to="/docs/components"
          color="neutral"
          variant="outline"
          trailing-icon="i-lucide-arrow-right"
          label="查看全部组件"
          class="mt-7 rounded-full"
        />
      </div>

      <div class="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
        <RouterLink
          v-for="(category, index) in COMPONENT_CATEGORIES"
          :key="category.key"
          :to="`/docs/components/${category.key}`"
          class="group flex flex-col rounded-2xl border border-default bg-default p-6 transition-[transform,box-shadow,border-color] hover:border-primary/30 hover:shadow-pop motion-safe:hover:-translate-y-0.5 sm:p-7"
        >
          <div class="flex items-start justify-between gap-3">
            <span
              class="grid size-11 place-items-center rounded-xl bg-elevated text-primary transition-colors group-hover:bg-primary/10"
            >
              <UIcon :name="category.icon" class="size-5" />
            </span>
            <span class="font-mono text-12 text-dimmed">
              {{ String(index + 1).padStart(2, "0") }} / {{ category.components.length }}
            </span>
          </div>
          <h3 class="mt-6 text-lg font-semibold tracking-[-0.02em] text-highlighted">
            {{ category.title }}
          </h3>
          <p class="mt-2 flex-1 text-15 leading-[1.8] text-pretty text-muted">
            {{ category.summary }}
          </p>
          <div class="mt-5 flex flex-wrap gap-1.5">
            <span
              v-for="name in category.components.slice(0, 3)"
              :key="name"
              class="rounded-md bg-elevated px-2 py-0.5 font-mono text-12 text-muted"
            >
              {{ name }}
            </span>
            <span v-if="category.components.length > 3" class="px-1 py-0.5 text-12 text-dimmed">
              +{{ category.components.length - 3 }}
            </span>
          </div>
          <div
            class="mt-5 flex items-center gap-1.5 text-xs font-medium text-dimmed transition-colors group-hover:text-primary"
          >
            浏览组件
            <UIcon
              name="i-lucide-arrow-right"
              class="size-3.5 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5"
            />
          </div>
        </RouterLink>
      </div>
    </div>
  </section>
</template>
