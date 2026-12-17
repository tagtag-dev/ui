<script setup lang="ts">
import { SITE } from "@/config/site";
</script>

<template>
  <section
    class="mx-auto w-full max-w-[1500px] px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-28"
    aria-labelledby="cta-title"
  >
    <div
      class="relative overflow-hidden rounded-[2rem] border border-white/10 bg-[#0b1524] px-6 py-16 text-center shadow-2xl shadow-primary/10 sm:px-12 sm:py-24"
    >
      <div
        class="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_70%_at_50%_0%,rgba(20,184,166,0.32),transparent_72%)]"
        aria-hidden="true"
      />
      <div class="pointer-events-none absolute inset-0 docs-dots opacity-20" aria-hidden="true" />
      <div class="relative">
        <UBadge color="primary" variant="subtle" size="sm">TAGTAG UI {{ SITE.version }}</UBadge>
        <h2
          id="cta-title"
          class="mt-5 text-3xl font-semibold tracking-[-0.03em] text-balance text-white sm:text-5xl"
        >
          把重复搭页面的时间，留给业务
        </h2>
        <p
          class="mx-auto mt-4 max-w-2xl text-base leading-[1.8] text-pretty text-white/65 sm:text-lg"
        >
          从外壳到表格、从表单到主题，TAGTAG UI 已经准备了企业后台最常用的那一层。
        </p>
        <div class="mt-9 flex flex-wrap items-center justify-center gap-3">
          <UButton
            to="/docs/getting-started"
            size="lg"
            icon="i-lucide-rocket"
            label="开始使用"
            class="min-h-12 px-6"
          />
          <UButton
            to="/docs/components"
            size="lg"
            color="neutral"
            variant="solid"
            icon="i-lucide-layout-grid"
            label="浏览组件"
            class="min-h-12 bg-white px-6 text-slate-900 hover:bg-white/90"
          />
        </div>
      </div>
    </div>
  </section>
</template>
