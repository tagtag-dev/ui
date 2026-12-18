<script setup lang="ts">
import { Grid, PageShell } from "@tagjs/ui";
import { COMPONENT_CATEGORIES, TOTAL_COMPONENTS } from "@/config/site";
</script>

<template>
  <PageShell
    title="组件总览"
    :description="`按使用场景分为 ${COMPONENT_CATEGORIES.length} 个组件域，每个组件都满足业务无关、令牌化与可覆盖的泛用性契约。`"
    size="md"
    :ui="{
      title: 'text-3xl leading-[1.12] tracking-[-0.03em] sm:text-4xl',
      description: 'mt-2.5 max-w-3xl text-base leading-[1.75]',
      wrapper: 'gap-5',
    }"
  >
    <template #actions>
      <UButton
        to="/docs/api"
        color="neutral"
        variant="outline"
        icon="i-lucide-braces"
        label="API 参考"
      />
      <UButton to="/docs/getting-started" icon="i-lucide-rocket" label="快速开始" />
    </template>

    <div class="flex flex-wrap gap-2 text-xs text-muted">
      <UBadge color="primary" variant="subtle" size="sm">{{ TOTAL_COMPONENTS }} 个组件</UBadge>
      <UBadge color="neutral" variant="subtle" size="sm">
        {{ COMPONENT_CATEGORIES.length }} 个组件域
      </UBadge>
      <UBadge color="neutral" variant="subtle" size="sm">支持 ui / class 覆盖</UBadge>
      <UBadge color="neutral" variant="subtle" size="sm">暗色自动适配</UBadge>
      <UBadge color="neutral" variant="subtle" size="sm">内置中英文案</UBadge>
    </div>

    <Grid :columns="1" :sm="2" :lg="3" :gap="5" class="mt-10">
      <RouterLink
        v-for="category in COMPONENT_CATEGORIES"
        :key="category.key"
        :to="`/docs/components/${category.key}`"
        class="group flex flex-col rounded-2xl border border-default bg-default p-6 transition-all hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5 focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-default focus-visible:outline-none"
      >
        <div class="flex items-start justify-between gap-3">
          <span class="grid size-11 place-items-center rounded-xl bg-primary/10 text-primary">
            <UIcon :name="category.icon" class="size-5" />
          </span>
          <span class="rounded-full border border-default px-2 py-0.5 text-10 text-dimmed">
            {{ category.components.length }} 个
          </span>
        </div>
        <h2 class="mt-5 text-base font-semibold text-highlighted">{{ category.title }}</h2>
        <p class="mt-2 flex-1 text-[15px] leading-7 text-pretty text-muted">
          {{ category.summary }}
        </p>
        <div class="mt-5 flex flex-wrap gap-1.5">
          <span
            v-for="name in category.components"
            :key="name"
            class="rounded-md bg-elevated px-1.5 py-0.5 font-mono text-10 text-muted"
          >
            {{ name }}
          </span>
        </div>
        <div class="mt-5 flex items-center gap-1 text-xs font-medium text-primary">
          查看文档
          <UIcon
            name="i-lucide-arrow-right"
            class="size-3.5 transition-transform group-hover:translate-x-0.5"
          />
        </div>
      </RouterLink>
    </Grid>

    <RouterLink
      to="/docs/i18n"
      class="group mt-5 flex flex-col gap-5 rounded-2xl border border-default bg-default p-6 transition-all hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5 focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-default focus-visible:outline-none sm:flex-row sm:items-center sm:p-7"
    >
      <span class="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
        <UIcon name="i-lucide-languages" class="size-5" />
      </span>
      <div class="min-w-0 flex-1">
        <h2 class="flex items-center gap-1 text-base font-semibold text-highlighted">
          文案与本地化
          <UIcon
            name="i-lucide-arrow-right"
            class="size-3.5 text-primary opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100"
          />
        </h2>
        <p class="mt-2 text-[15px] leading-7 text-pretty text-muted">
          组件文案集中在响应式 uiConfig，内置 zh-CN / en-US；
          <code class="font-mono text-xs">setUiLocale</code>
          切换后已挂载组件即时更新，也可按分区覆盖或传入自定义语言包。
        </p>
      </div>
      <div class="flex flex-wrap gap-1.5 sm:justify-end">
        <span class="rounded-md bg-elevated px-1.5 py-0.5 font-mono text-10 text-muted">
          setUiLocale
        </span>
        <span class="rounded-md bg-elevated px-1.5 py-0.5 font-mono text-10 text-muted"
          >uiConfig</span
        >
        <span class="rounded-md bg-elevated px-1.5 py-0.5 font-mono text-10 text-muted">
          zh-CN / en-US
        </span>
      </div>
    </RouterLink>
  </PageShell>
</template>
