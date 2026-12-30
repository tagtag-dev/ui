<script setup lang="ts">
import { stack } from "./home-data";
</script>

<template>
  <section class="vz-wrap border-b border-default" aria-label="技术栈">
    <div
      class="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 px-4 py-5 sm:px-6 lg:px-8"
    >
      <div class="flex items-center gap-3">
        <span class="vz-mono text-11 font-medium tracking-[0.16em] text-dimmed uppercase"
          >Built on</span
        >
        <span class="stack-divider hidden h-3 w-px sm:block" aria-hidden="true" />
      </div>
      <ul class="flex flex-wrap items-center gap-x-7 gap-y-2.5 sm:gap-x-10">
        <li
          v-for="item in stack"
          :key="item.label"
          class="flex items-center gap-2 text-sm font-medium text-highlighted"
        >
          <UIcon :name="item.icon" class="size-4 text-muted" />
          <span>{{ item.label }}</span>
        </li>
      </ul>
      <span class="vz-mono hidden text-10 tracking-widest text-dimmed xl:inline">STACK / 01</span>
    </div>
  </section>
</template>

<style scoped>
.stack-divider {
  background-color: var(--vz-line-strong);
}
</style>
