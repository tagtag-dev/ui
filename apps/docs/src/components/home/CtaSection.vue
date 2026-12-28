<script setup lang="ts">
import { SITE } from "@/config/site";
</script>

<template>
  <section class="relative overflow-hidden bm-band" aria-labelledby="cta-title">
    <div class="pointer-events-none absolute inset-0 bm-band-glow" aria-hidden="true" />
    <div
      aria-hidden="true"
      class="pointer-events-none absolute -bottom-20 left-1/2 -translate-x-1/2 text-display-2xl font-bold tracking-[-0.06em] opacity-5 whitespace-nowrap text-inverted sm:text-9xl"
    >
      TAGTAG UI
    </div>

    <div
      class="relative mx-auto w-full max-w-375 px-4 py-24 text-center sm:px-6 sm:py-28 lg:px-8 lg:py-36"
    >
      <p class="text-13 font-bold tracking-[0.2em] opacity-70 uppercase text-inverted">
        TAGTAG UI {{ SITE.version }} · MIT Open Source
      </p>
      <h2
        id="cta-title"
        class="mx-auto mt-6 max-w-4xl text-3xl font-bold tracking-[-0.04em] text-balance text-inverted sm:text-5xl lg:text-display-xl"
      >
        让界面像业务一样可靠
      </h2>
      <p
        class="mx-auto mt-5 max-w-2xl text-base leading-[1.85] text-pretty opacity-80 text-inverted sm:text-lg"
      >
        从外壳到表格、从表单到主题，TAGTAG UI
        已经准备了企业后台最常用的那一层。把重复搭页面的时间，留给业务。
      </p>
      <div class="mt-10 flex flex-wrap items-center justify-center gap-3">
        <UButton
          to="/docs/getting-started"
          size="lg"
          icon="i-lucide-arrow-right"
          trailing
          label="开始使用"
          class="bm-band-primary min-h-12 rounded-full px-7 hover:opacity-90"
        />
        <UButton
          to="/docs/components"
          size="lg"
          color="neutral"
          variant="ghost"
          icon="i-lucide-layout-grid"
          label="浏览组件"
          class="min-h-12 rounded-full border border-inverted/25 bg-inverted/10 px-7 text-inverted hover:bg-inverted/15"
        />
      </div>
    </div>
  </section>
</template>
