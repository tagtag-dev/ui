<script setup lang="ts">
import { SITE } from "@/config/site";
</script>

<template>
  <section
    class="mx-auto w-full max-w-375 px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-28"
    aria-labelledby="cta-title"
  >
    <div
      class="relative overflow-hidden rounded-3xl border border-primary-50/10 bg-primary-950 px-6 py-16 text-center text-primary-50 shadow-pop sm:px-12 sm:py-24"
    >
      <div
        class="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_70%_at_50%_0%,color-mix(in_oklab,var(--ui-color-primary-400)_32%,transparent),transparent_72%)]"
        aria-hidden="true"
      />
      <div class="pointer-events-none absolute inset-0 docs-dots opacity-20" aria-hidden="true" />
      <div class="relative">
        <UBadge
          color="primary"
          variant="subtle"
          size="sm"
          class="bg-primary-50/10 text-primary-50 ring-primary-50/20"
        >
          TAGTAG UI {{ SITE.version }}
        </UBadge>
        <h2
          id="cta-title"
          class="mt-5 text-3xl font-semibold tracking-[-0.03em] text-balance text-primary-50 sm:text-5xl"
        >
          把重复搭页面的时间，留给业务
        </h2>
        <p
          class="mx-auto mt-4 max-w-2xl text-base leading-[1.8] text-pretty text-primary-200 sm:text-lg"
        >
          从外壳到表格、从表单到主题，TAGTAG UI 已经准备了企业后台最常用的那一层。
        </p>
        <div class="mt-9 flex flex-wrap items-center justify-center gap-3">
          <UButton
            to="/docs/getting-started"
            size="lg"
            icon="i-lucide-rocket"
            label="开始使用"
            class="min-h-12 bg-primary-50 px-6 text-primary-950 hover:bg-primary-100 active:bg-primary-200"
          />
          <UButton
            to="/docs/components"
            size="lg"
            color="neutral"
            variant="ghost"
            icon="i-lucide-layout-grid"
            label="浏览组件"
            class="min-h-12 border border-primary-50/20 bg-primary-50/5 px-6 text-primary-50 hover:bg-primary-50/15 active:bg-primary-50/20"
          />
        </div>
      </div>
    </div>
  </section>
</template>
