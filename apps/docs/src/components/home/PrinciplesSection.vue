<script setup lang="ts">
import { heroStats, principles } from "./home-data";
</script>

<template>
  <section class="border-y border-default bg-default/40" aria-labelledby="principles-title">
    <div class="mx-auto w-full max-w-375 px-4 py-20 sm:px-6 sm:py-24 lg:px-8 lg:py-32">
      <div class="mx-auto max-w-3xl text-center">
        <p class="text-13 font-bold tracking-[0.18em] text-primary uppercase">Principles</p>
        <h2
          id="principles-title"
          class="mt-4 text-3xl font-bold tracking-[-0.035em] text-balance text-highlighted sm:text-4xl lg:text-display-lg"
        >
          先解决企业后台的硬约束
        </h2>
        <p class="mt-4 text-base leading-[1.85] text-pretty text-muted sm:text-lg">
          业务无关、原语优先、令牌化——这三条决定了组件能否被安全地复制到下一个项目。
        </p>
      </div>

      <div
        class="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-default bg-default/60 sm:grid-cols-4"
      >
        <div
          v-for="stat in heroStats"
          :key="stat.label"
          class="bg-default px-5 py-7 text-center sm:px-7 sm:py-9"
        >
          <p class="flex items-center justify-center gap-2 text-xs text-muted">
            <UIcon :name="stat.icon" class="size-3.5 text-dimmed" />
            {{ stat.label }}
          </p>
          <p
            class="mt-3 text-4xl leading-none font-bold tracking-[-0.04em] text-highlighted tabular-nums sm:text-display-xl"
          >
            {{ stat.value }}
          </p>
        </div>
      </div>

      <div class="mt-5 grid gap-4 md:grid-cols-3 lg:gap-5">
        <div
          v-for="(item, index) in principles"
          :key="item.title"
          class="rounded-2xl border border-default bg-default p-6 transition-colors hover:border-primary/25 sm:p-7"
        >
          <div class="flex items-center justify-between gap-3">
            <span class="grid size-10 place-items-center rounded-xl bg-elevated text-primary">
              <UIcon :name="item.icon" class="size-5" />
            </span>
            <span class="font-mono text-12 text-dimmed">0{{ index + 1 }}</span>
          </div>
          <h3 class="mt-6 text-lg font-semibold tracking-[-0.02em] text-highlighted">
            {{ item.title }}
          </h3>
          <p class="mt-2 text-15 leading-[1.8] text-pretty text-muted">
            {{ item.description }}
          </p>
        </div>
      </div>
    </div>
  </section>
</template>
