<script setup lang="ts">
import { SITE } from "@/config/site";
</script>

<template>
  <section class="vz-wrap mission-band border-b border-default" aria-labelledby="cta-title">
    <div class="px-5 py-20 text-center sm:px-8 sm:py-24 lg:px-12 lg:py-32">
      <p class="vz-label">TAGTAG UI {{ SITE.version }} · MIT Open Source</p>
      <h2
        id="cta-title"
        class="mx-auto mt-6 max-w-3xl text-3xl font-semibold tracking-[-0.04em] text-balance text-highlighted sm:text-5xl lg:text-6xl"
      >
        把重复搭页面的时间，留给业务。
      </h2>
      <p class="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-pretty text-muted sm:text-lg">
        从外壳到表格、从表单到主题，TAGTAG UI
        已经准备好企业后台最常用的那一层。现在就把组件复制进你的下一个项目。
      </p>
      <div class="mt-10 flex flex-wrap items-center justify-center gap-3">
        <RouterLink to="/docs/getting-started" class="vz-btn vz-btn-primary px-6">
          开始使用
          <UIcon name="i-lucide-arrow-right" class="size-4" />
        </RouterLink>
        <RouterLink to="/docs/components" class="vz-btn vz-btn-secondary px-6">
          浏览组件
        </RouterLink>
      </div>
    </div>

    <div
      class="vz-mono flex flex-wrap items-center justify-between gap-3 border-t border-default px-5 py-4 text-10 tracking-widest text-dimmed uppercase sm:px-8 lg:px-12"
    >
      <span>Vite+ · Vue 3 · Nuxt 4 · Nuxt UI 4</span>
      <span>Semantic tokens / TypeScript / MIT</span>
    </div>
  </section>
</template>

<style scoped>
.mission-band {
  background-color: var(--vz-ceramic);
}
</style>
