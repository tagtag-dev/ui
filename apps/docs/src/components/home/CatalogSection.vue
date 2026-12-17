<script setup lang="ts">
import { Grid } from "@tagjs/ui";
import { COMPONENT_CATEGORIES, TOTAL_COMPONENTS } from "@/config/site";
</script>

<template>
  <section
    id="catalog"
    class="border-y border-default bg-elevated/20"
    aria-labelledby="catalog-title"
  >
    <div class="mx-auto w-full max-w-[1500px] px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-28">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div class="max-w-3xl">
          <p class="text-[13px] font-extrabold tracking-[0.14em] text-primary uppercase">Catalog</p>
          <h2
            id="catalog-title"
            class="mt-3 text-3xl font-semibold tracking-[-0.03em] text-balance text-highlighted sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]"
          >
            {{ TOTAL_COMPONENTS }} 个组件，{{ COMPONENT_CATEGORIES.length }} 个清晰的组件域
          </h2>
          <p class="mt-4 text-base leading-[1.8] text-pretty text-muted sm:text-lg">
            每个组件都能脱离 admin 应用工作：数据 props 进、事件 out，样式只依赖语义令牌。
          </p>
        </div>
        <UButton
          to="/docs/components"
          color="neutral"
          variant="soft"
          trailing-icon="i-lucide-arrow-right"
          label="查看全部组件"
          class="w-full justify-center sm:w-auto"
        />
      </div>

      <Grid :columns="1" :sm="2" :lg="3" :gap="5" class="mt-12">
        <RouterLink
          v-for="category in COMPONENT_CATEGORIES"
          :key="category.key"
          :to="`/docs/components/${category.key}`"
          class="group flex flex-col rounded-2xl border border-default bg-default p-6 transition-[transform,box-shadow,border-color] hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5 focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-default focus-visible:outline-none motion-safe:hover:-translate-y-0.5 sm:p-7"
        >
          <div class="flex items-start justify-between gap-3">
            <span
              class="grid size-11 place-items-center rounded-xl bg-elevated text-primary transition-colors group-hover:bg-primary/10"
            >
              <UIcon :name="category.icon" class="size-5" />
            </span>
            <span class="rounded-full border border-default px-2 py-0.5 text-11 text-dimmed">
              {{ category.components.length }} 个
            </span>
          </div>
          <h3 class="mt-5 text-base font-semibold text-highlighted">{{ category.title }}</h3>
          <p class="mt-2 flex-1 text-[15px] leading-7 text-pretty text-muted">
            {{ category.summary }}
          </p>
          <div class="mt-5 flex flex-wrap gap-1.5">
            <span
              v-for="name in category.components.slice(0, 3)"
              :key="name"
              class="rounded-md bg-elevated px-1.5 py-0.5 font-mono text-11 text-muted"
            >
              {{ name }}
            </span>
            <span v-if="category.components.length > 3" class="px-1 py-0.5 text-11 text-dimmed">
              +{{ category.components.length - 3 }}
            </span>
          </div>
          <div
            class="mt-5 flex items-center gap-1 text-xs font-medium text-dimmed transition-colors group-hover:text-primary"
          >
            浏览组件
            <UIcon
              name="i-lucide-arrow-right"
              class="size-3.5 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5"
            />
          </div>
        </RouterLink>
      </Grid>
    </div>
  </section>
</template>
