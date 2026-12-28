<script setup lang="ts">
import { BackTop, BrandMark, BrandTile } from "@tagjs/ui";
import { COMPONENT_CATEGORIES, EXAMPLE_SITES, SITE } from "@/config/site";

const startLinks = [
  { label: "文档首页", to: "/docs" },
  { label: "快速开始", to: "/docs/getting-started" },
  { label: "主题与令牌", to: "/docs/theming" },
  { label: "文案与本地化", to: "/docs/i18n" },
];

const componentLinks = COMPONENT_CATEGORIES.map((category) => ({
  label: category.title,
  to: `/docs/components/${category.key}`,
}));

const resourceLinks = [
  { label: "组件总览", to: "/docs/components" },
  { label: "Skills", to: "/docs/skills" },
  { label: "架构与约定", to: "/docs/architecture" },
  { label: "路线图", to: "/docs/roadmap" },
  { label: "更新日志", to: "/docs/changelog" },
];
</script>

<template>
  <footer class="relative overflow-hidden border-t border-inverted/15 bm-band">
    <div class="relative mx-auto w-full max-w-375 px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
      <div class="grid gap-10 md:grid-cols-2 md:gap-12 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div class="max-w-sm">
          <RouterLink to="/" class="inline-flex items-center gap-2.5 rounded-lg">
            <span
              class="grid size-9 place-items-center rounded-xl border border-inverted/15 bg-default"
            >
              <BrandTile :lift="false" />
            </span>
            <span class="text-base font-bold tracking-[-0.03em] text-inverted">TAGTAG UI</span>
            <span class="font-mono text-11 opacity-60 text-inverted">{{ SITE.version }}</span>
          </RouterLink>
          <p class="mt-4 text-sm leading-[1.8] opacity-75 text-inverted">{{ SITE.description }}</p>
          <div class="mt-5 flex flex-wrap gap-2">
            <a
              v-for="site in EXAMPLE_SITES"
              :key="site.key"
              :href="site.url"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-1.5 rounded-full border border-inverted/20 bg-inverted/5 px-3 py-1.5 text-xs text-inverted transition-colors hover:border-inverted/40 hover:bg-inverted/10"
            >
              <UIcon :name="site.icon" class="size-3.5" />
              {{ site.label }}
              <UIcon name="i-lucide-arrow-up-right" class="size-3 opacity-60" />
            </a>
          </div>
        </div>

        <nav aria-labelledby="footer-start">
          <h3
            id="footer-start"
            class="text-11 font-bold tracking-[0.18em] opacity-60 uppercase text-inverted"
          >
            开始
          </h3>
          <ul class="mt-4 space-y-2.5">
            <li v-for="link in startLinks" :key="link.to">
              <RouterLink
                class="rounded-sm text-sm opacity-75 transition-opacity hover:opacity-100 text-inverted"
                :to="link.to"
              >
                {{ link.label }}
              </RouterLink>
            </li>
          </ul>
        </nav>

        <nav aria-labelledby="footer-components">
          <h3
            id="footer-components"
            class="text-11 font-bold tracking-[0.18em] opacity-60 uppercase text-inverted"
          >
            组件
          </h3>
          <ul class="mt-4 space-y-2.5">
            <li v-for="link in componentLinks" :key="link.to">
              <RouterLink
                class="rounded-sm text-sm opacity-75 transition-opacity hover:opacity-100 text-inverted"
                :to="link.to"
              >
                {{ link.label }}
              </RouterLink>
            </li>
          </ul>
        </nav>

        <div>
          <h3
            id="footer-resources"
            class="text-11 font-bold tracking-[0.18em] opacity-60 uppercase text-inverted"
          >
            资源
          </h3>
          <nav aria-labelledby="footer-resources">
            <ul class="mt-4 space-y-2.5">
              <li v-for="link in resourceLinks" :key="link.to">
                <RouterLink
                  class="rounded-sm text-sm opacity-75 transition-opacity hover:opacity-100 text-inverted"
                  :to="link.to"
                >
                  {{ link.label }}
                </RouterLink>
              </li>
            </ul>
          </nav>
          <a
            :href="SITE.repoUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="mt-2.5 inline-flex items-center gap-1.5 rounded-sm text-sm opacity-75 transition-opacity hover:opacity-100 text-inverted"
          >
            <UIcon name="i-lucide-github" class="size-3.5" />
            GitHub 源码
          </a>
          <div
            class="mt-5 flex items-center gap-2 rounded-full border border-inverted/20 bg-inverted/5 px-3 py-2"
          >
            <BrandMark class="size-4 shrink-0 opacity-80 text-inverted" />
            <code class="font-mono text-xs opacity-80 text-inverted">npm i @tagjs/ui</code>
          </div>
        </div>
      </div>

      <div
        class="mt-12 flex flex-col gap-2 border-t border-inverted/15 pt-6 text-xs opacity-60 text-inverted sm:flex-row sm:items-center sm:justify-between"
      >
        <p>© 2026 TAGTAG UI · MIT License</p>
        <p>基于 Vite+ · Vue 3 · Nuxt UI 构建，设计全部来自 @tagjs/ui</p>
      </div>
    </div>
    <BackTop />
  </footer>
</template>
