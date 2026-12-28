<script setup lang="ts">
import { stack } from "./home-data";
</script>

<template>
  <section class="border-b border-default/70" aria-label="技术栈">
    <div
      class="mx-auto flex w-full max-w-375 flex-wrap items-center justify-center gap-x-8 gap-y-3 px-4 py-6 sm:gap-x-12 sm:px-6 lg:px-8"
    >
      <span class="text-11 font-semibold tracking-[0.2em] text-dimmed uppercase">Built on</span>
      <div
        v-for="item in stack"
        :key="item.label"
        class="flex items-center gap-1.5 text-sm text-muted"
      >
        <UIcon :name="item.icon" class="size-4 text-dimmed" />
        {{ item.label }}
      </div>
    </div>
  </section>
</template>
