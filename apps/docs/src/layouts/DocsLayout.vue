<script setup lang="ts">
import { computed } from "vue";
import { useRoute } from "vue-router";
import { Breadcrumb, ShellNavList } from "@tagjs/ui";
import type { BreadcrumbItem } from "@tagjs/ui";
import DocsPager from "@/components/DocsPager.vue";
import DocsToc from "@/components/DocsToc.vue";
import SiteFooter from "@/components/SiteFooter.vue";
import SiteHeader from "@/components/SiteHeader.vue";
import { DOCS_NAV, PAGE_TITLES } from "@/config/nav";
import { EXAMPLE_SITES, SITE, TOTAL_COMPONENTS } from "@/config/site";

const route = useRoute();

const crumbs = computed<BreadcrumbItem[]>(() => {
  const title = PAGE_TITLES[route.path] ?? String(route.meta.title ?? "文档");
  if (route.path === "/docs") return [{ label: "文档" }];
  return [{ label: "文档", to: "/docs" }, { label: title }];
});

function isActive(to: string): boolean {
  return route.path === to;
}
</script>

<template>
  <div class="min-h-screen bg-canvas">
    <a
      href="#docs-content"
      class="sr-only rounded-lg bg-primary px-3 py-2 text-sm font-medium text-inverted focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-toast"
    >
      跳到主要内容
    </a>

    <SiteHeader />

    <div class="mx-auto flex w-full max-w-375 px-4 sm:px-6 lg:gap-12 lg:px-8">
      <aside class="hidden w-60 shrink-0 lg:block">
        <div
          class="sticky top-16 flex h-[calc(100vh-4rem)] flex-col border-r border-default/60 py-8 pe-4"
        >
          <p class="px-2.5 pb-3 text-11 font-bold tracking-[0.2em] text-dimmed uppercase">
            Documentation
          </p>
          <div class="-mx-1 min-h-0 flex-1 overflow-y-auto px-1 pb-2">
            <ShellNavList :sections="DOCS_NAV" :active="isActive" aria-label="文档目录" />
          </div>

          <RouterLink
            to="/docs/components"
            class="group relative mt-4 block overflow-hidden rounded-2xl border border-default bm-soft-blue p-4 transition-colors hover:border-primary/30"
          >
            <div class="relative flex items-center justify-between gap-2">
              <span class="text-xs font-semibold text-highlighted">TAGTAG UI</span>
              <span class="font-mono text-11 text-dimmed">{{ SITE.version }}</span>
            </div>
            <p class="relative mt-1.5 text-12 leading-relaxed text-muted">
              浏览 {{ TOTAL_COMPONENTS }} 个组件与完整 API 参考
            </p>
            <span
              class="relative mt-3 inline-flex items-center gap-1 text-12 font-medium text-primary"
            >
              进入组件目录
              <UIcon
                name="i-lucide-arrow-right"
                class="size-3 transition-transform duration-normal group-hover:translate-x-0.5"
              />
            </span>
          </RouterLink>
        </div>
      </aside>

      <main
        id="docs-content"
        tabindex="-1"
        class="min-w-0 flex-1 py-8 pb-20 outline-hidden sm:py-10 sm:pb-24"
      >
        <DocsToc variant="inline" class="mb-5 xl:hidden" />
        <Breadcrumb :items="crumbs" class="mb-6" />
        <RouterView />
        <DocsPager class="mt-16" />
      </main>

      <aside class="hidden w-56 shrink-0 xl:block">
        <div class="sticky top-16 flex max-h-[calc(100vh-4rem)] flex-col gap-4 py-8 ps-2">
          <div class="min-h-0 flex-1 overflow-y-auto pr-1 empty:hidden [scrollbar-width:thin]">
            <DocsToc />
          </div>

          <div class="shrink-0 rounded-xl border border-default bg-elevated/30 p-1.5">
            <p class="px-1.5 pt-0.5 pb-1 text-11 font-bold tracking-[0.18em] text-dimmed uppercase">
              在线示例
            </p>
            <a
              v-for="site in EXAMPLE_SITES"
              :key="site.key"
              :href="site.url"
              target="_blank"
              rel="noopener noreferrer"
              class="flex items-center gap-2 rounded-lg px-1.5 py-1.5 text-xs text-muted transition-colors hover:bg-elevated hover:text-default"
            >
              <UIcon :name="site.icon" class="size-3.5 shrink-0 text-primary" />
              <span class="min-w-0 flex-1 truncate">{{ site.label }}</span>
              <UIcon name="i-lucide-arrow-up-right" class="size-3 shrink-0 text-dimmed" />
            </a>
          </div>
        </div>
      </aside>
    </div>

    <SiteFooter />
  </div>
</template>
