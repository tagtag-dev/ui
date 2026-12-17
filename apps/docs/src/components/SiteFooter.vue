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
  <footer class="border-t border-default bg-elevated/20">
    <div class="mx-auto w-full max-w-[1500px] px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
      <div class="grid gap-10 md:grid-cols-2 md:gap-12 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div class="max-w-sm">
          <RouterLink
            to="/"
            class="inline-flex items-center gap-2.5 rounded-lg focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:outline-none"
          >
            <BrandTile />
            <span class="text-sm font-semibold text-highlighted">TAGTAG UI</span>
            <UBadge color="neutral" variant="soft" size="xs">{{ SITE.version }}</UBadge>
          </RouterLink>
          <p class="mt-3 text-sm leading-relaxed text-muted">{{ SITE.description }}</p>
          <div class="mt-4 flex flex-wrap items-center gap-1.5">
            <UBadge color="primary" variant="subtle" size="xs">Vite+</UBadge>
            <UBadge color="neutral" variant="subtle" size="xs">Vue 3</UBadge>
            <UBadge color="neutral" variant="subtle" size="xs">Nuxt UI</UBadge>
            <UBadge color="neutral" variant="subtle" size="xs">TypeScript</UBadge>
            <UBadge color="neutral" variant="subtle" size="xs">MIT</UBadge>
          </div>

          <div class="mt-4 flex flex-wrap gap-2">
            <a
              v-for="site in EXAMPLE_SITES"
              :key="site.key"
              :href="site.url"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-1.5 rounded-full border border-default bg-default px-3 py-1.5 text-xs text-muted transition-colors hover:border-primary/40 hover:text-primary focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:outline-none"
            >
              <UIcon :name="site.icon" class="size-3.5 text-primary" />
              {{ site.label }}
              <UIcon name="i-lucide-arrow-up-right" class="size-3 text-dimmed" />
            </a>
          </div>
        </div>

        <nav aria-labelledby="footer-start">
          <h3 id="footer-start" class="text-xs font-semibold tracking-wide text-dimmed uppercase">
            开始
          </h3>
          <ul class="mt-3 space-y-2">
            <li v-for="link in startLinks" :key="link.to">
              <RouterLink
                class="rounded text-sm text-muted transition-colors hover:text-primary focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:outline-none"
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
            class="text-xs font-semibold tracking-wide text-dimmed uppercase"
          >
            组件
          </h3>
          <ul class="mt-3 space-y-2">
            <li v-for="link in componentLinks" :key="link.to">
              <RouterLink
                class="rounded text-sm text-muted transition-colors hover:text-primary focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:outline-none"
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
            class="text-xs font-semibold tracking-wide text-dimmed uppercase"
          >
            资源
          </h3>
          <nav aria-labelledby="footer-resources">
            <ul class="mt-3 space-y-2">
              <li v-for="link in resourceLinks" :key="link.to">
                <RouterLink
                  class="rounded text-sm text-muted transition-colors hover:text-primary focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:outline-none"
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
            class="mt-2 inline-flex items-center gap-1.5 rounded text-sm text-muted transition-colors hover:text-primary focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:outline-none"
          >
            <UIcon name="i-lucide-github" class="size-3.5" />
            GitHub 源码
          </a>
          <div
            class="mt-4 flex items-center gap-2 rounded-lg border border-default bg-default px-2.5 py-2"
          >
            <BrandMark class="size-4 shrink-0 text-primary" />
            <code class="font-mono text-xs text-muted">npm i @tagjs/ui</code>
          </div>
        </div>
      </div>

      <div
        class="mt-10 flex flex-col gap-2 border-t border-default/70 pt-5 text-xs text-dimmed sm:flex-row sm:items-center sm:justify-between"
      >
        <p>© 2026 TAGTAG UI · MIT License</p>
        <p>基于 Vite+ · Vue 3 · Nuxt UI 构建，设计全部来自 @tagjs/ui</p>
      </div>
    </div>
    <BackTop />
  </footer>
</template>
