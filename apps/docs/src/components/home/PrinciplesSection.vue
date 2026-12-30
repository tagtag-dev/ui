<script setup lang="ts">
import { heroStats, principles } from "./home-data";
</script>

<template>
  <section class="vz-wrap border-b border-default" aria-labelledby="principles-title">
    <div class="px-5 pt-16 sm:px-8 sm:pt-20 lg:px-12 lg:pt-24">
      <p class="vz-label">04 / Principles</p>
      <div class="mt-4 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <h2
          id="principles-title"
          class="text-3xl font-semibold tracking-[-0.04em] text-balance text-highlighted sm:text-4xl lg:text-5xl"
        >
          先解决企业后台的硬约束
        </h2>
        <p class="max-w-xl text-sm leading-relaxed text-muted sm:text-base">
          业务无关、原语优先、令牌化——这三条决定了组件能否被安全地复制到下一个项目。
        </p>
      </div>
    </div>

    <div class="px-5 pt-10 sm:px-8 lg:px-12">
      <div class="stats-grid grid grid-cols-2 rounded-none lg:grid-cols-4">
        <div
          v-for="stat in heroStats"
          :key="stat.label"
          class="stat-cell px-5 py-7 sm:px-7 sm:py-8"
        >
          <p class="vz-mono flex items-center gap-2 text-11 tracking-wider text-muted uppercase">
            <UIcon :name="stat.icon" class="size-3.5 text-dimmed" />
            {{ stat.label }}
          </p>
          <p class="stat-number mt-4 text-highlighted tabular-nums">{{ stat.value }}</p>
        </div>
      </div>
    </div>

    <div class="px-5 pt-4 pb-16 sm:px-8 sm:pb-20 lg:px-12 lg:pb-24">
      <div class="principles-grid grid rounded-none md:grid-cols-3">
        <div
          v-for="(item, index) in principles"
          :key="item.title"
          class="principle-cell flex flex-col p-6 sm:p-7"
        >
          <div class="flex items-center justify-between gap-3">
            <UIcon :name="item.icon" class="size-5 text-primary" />
            <span class="vz-mono text-10 tracking-widest text-dimmed">RULE / 0{{ index + 1 }}</span>
          </div>
          <h3 class="mt-7 text-lg font-semibold tracking-[-0.02em] text-highlighted">
            {{ item.title }}
          </h3>
          <p class="mt-2 text-sm leading-relaxed text-pretty text-muted sm:text-base">
            {{ item.description }}
          </p>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.stats-grid {
  gap: 1px;
  border: 1px solid var(--vz-line);
  background-color: var(--vz-line);
}

.stat-cell {
  background-color: var(--vz-bg);
}

.stat-number {
  font-size: clamp(2rem, 4vw, 3.25rem);
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.04em;
}

.principles-grid {
  gap: 1px;
  border: 1px solid var(--vz-line);
  background-color: var(--vz-line);
}

.principle-cell {
  background-color: var(--vz-ceramic-soft);
}
</style>
