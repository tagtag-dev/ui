<script setup lang="ts">
import { Grid } from "@tagjs/ui";
import { heroStats, principles } from "./home-data";
</script>

<template>
  <section class="border-y border-default bg-default/60" aria-labelledby="principles-title">
    <div class="mx-auto w-full max-w-[1500px] px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-28">
      <div class="max-w-3xl">
        <p class="text-[13px] font-extrabold tracking-[0.14em] text-primary uppercase">
          Principles
        </p>
        <h2
          id="principles-title"
          class="mt-3 text-3xl font-semibold tracking-[-0.03em] text-balance text-highlighted sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]"
        >
          先解决企业后台的硬约束
        </h2>
        <p class="mt-4 text-base leading-[1.8] text-pretty text-muted sm:text-lg">
          业务无关、原语优先、令牌化——这三条决定了组件能否被安全地复制到下一个项目。
        </p>
      </div>

      <div
        class="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-default bg-default/60 sm:grid-cols-4"
      >
        <div
          v-for="stat in heroStats"
          :key="stat.label"
          class="bg-default px-5 py-6 sm:px-7 sm:py-8"
        >
          <p class="flex items-center gap-2 text-xs text-muted">
            <UIcon :name="stat.icon" class="size-3.5 text-dimmed" />
            {{ stat.label }}
          </p>
          <p
            class="mt-3 text-4xl leading-none font-semibold tracking-[-0.04em] text-highlighted tabular-nums sm:text-[3.25rem]"
          >
            {{ stat.value }}
          </p>
        </div>
      </div>

      <Grid :columns="1" :md="3" :gap="5" class="mt-12">
        <div
          v-for="item in principles"
          :key="item.title"
          class="rounded-2xl border border-default bg-default p-6 transition-colors hover:border-primary/25 sm:p-7"
        >
          <div class="flex items-center gap-2.5">
            <UIcon :name="item.icon" class="size-4.5 text-primary" />
            <h3 class="text-base font-semibold text-highlighted">{{ item.title }}</h3>
          </div>
          <p class="mt-2.5 text-[15px] leading-7 text-pretty text-muted">
            {{ item.description }}
          </p>
        </div>
      </Grid>
    </div>
  </section>
</template>
