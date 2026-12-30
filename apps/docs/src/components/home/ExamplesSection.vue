<script setup lang="ts">
import { EXAMPLE_SITES } from "@/config/site";
</script>

<template>
  <section class="vz-wrap border-b border-default" aria-labelledby="examples-title">
    <div class="px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
      <div class="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div class="max-w-2xl">
          <p class="vz-label">05 / Live examples</p>
          <h2
            id="examples-title"
            class="mt-4 text-3xl font-semibold tracking-[-0.04em] text-balance text-highlighted sm:text-4xl lg:text-5xl"
          >
            两套在线示例，同一套组件
          </h2>
        </div>
        <p class="max-w-lg text-sm leading-relaxed text-muted sm:text-base">
          Vue 3 与 Nuxt 4 各有一个可直接访问的样板站：路由、主题接入与组件组合都能对照着看。
        </p>
      </div>

      <div class="example-grid mt-10 rounded-none">
        <a
          v-for="site in EXAMPLE_SITES"
          :key="site.key"
          :href="site.url"
          target="_blank"
          rel="noopener noreferrer"
          class="example-card group flex flex-col p-5 sm:p-7"
        >
          <!-- 工程线框预览 -->
          <div
            class="wireframe mb-7 overflow-hidden rounded-none border border-default"
            aria-hidden="true"
          >
            <div class="flex items-center gap-1.5 border-b border-default bg-default px-3 py-2">
              <span class="wire-dot" />
              <span class="wire-dot" />
              <span class="vz-mono ml-2 truncate text-10 text-dimmed">{{ site.host }}</span>
            </div>
            <div class="wire-body grid grid-cols-[64px_1fr] bg-default">
              <div class="space-y-2 border-r border-default p-2.5">
                <div class="wire-bar w-8" />
                <div class="wire-bar w-full is-active" />
                <div class="wire-bar w-full" />
                <div class="wire-bar w-10" />
              </div>
              <div class="space-y-2.5 p-3">
                <div class="flex items-center justify-between">
                  <div class="wire-bar w-20" />
                  <div class="wire-bar w-8 is-accent" />
                </div>
                <div class="grid grid-cols-3 gap-2">
                  <div class="wire-box h-8" />
                  <div class="wire-box h-8" />
                  <div class="wire-box h-8" />
                </div>
                <div class="wire-box h-12" />
              </div>
            </div>
          </div>

          <div class="flex items-start justify-between gap-3">
            <div>
              <p class="vz-mono text-11 tracking-widest text-dimmed uppercase">
                {{ site.badge }} · {{ site.host }}
              </p>
              <h3
                class="mt-2 text-xl font-semibold tracking-[-0.025em] text-highlighted sm:text-2xl"
              >
                {{ site.label }}
              </h3>
            </div>
            <span
              class="grid size-9 place-items-center rounded-none border border-default text-muted transition-colors duration-fast group-hover:border-primary/40 group-hover:text-primary"
            >
              <UIcon name="i-lucide-arrow-up-right" class="size-4" />
            </span>
          </div>
          <p class="mt-3 flex-1 text-sm leading-relaxed text-muted sm:text-base">
            {{ site.description }}
          </p>
          <span class="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
            打开示例站
            <UIcon
              name="i-lucide-arrow-right"
              class="size-3.5 transition-transform duration-normal group-hover:translate-x-0.5"
            />
          </span>
        </a>
      </div>
    </div>
  </section>
</template>

<style scoped>
.example-grid {
  display: grid;
  gap: 1px;
  border: 1px solid var(--vz-line);
  background-color: var(--vz-line);
}

@media (min-width: 40rem) {
  .example-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.example-card {
  background-color: var(--vz-ceramic-soft);
  transition: background-color var(--duration-normal) var(--ease-out-expo);
}

.example-card:hover {
  background-color: var(--vz-bg);
}

.wireframe {
  background: var(--vz-bg);
}

.wire-dot {
  width: 6px;
  height: 6px;
  border-radius: 1px;
  background: var(--vz-line-strong);
}

.wire-bar {
  height: 6px;
  border-radius: 2px;
  background: var(--vz-elevated);
}

.wire-bar.is-active {
  background: color-mix(in srgb, var(--ui-primary) 35%, var(--vz-elevated));
}

.wire-bar.is-accent {
  background: var(--ui-primary);
}

.wire-box {
  border: 1px solid var(--vz-line);
  border-radius: 2px;
  background: var(--vz-ceramic-soft);
}
</style>
