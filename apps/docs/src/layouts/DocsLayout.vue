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
import { EXAMPLE_SITES, TOTAL_COMPONENTS } from "@/config/site";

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
      class="sr-only rounded-lg bg-primary px-3 py-2 text-sm font-medium text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50"
    >
      跳到主要内容
    </a>

    <SiteHeader />

    <div class="mx-auto flex w-full max-w-[1500px] gap-8 px-4 sm:px-6 lg:gap-12 lg:px-8">
      <aside class="hidden w-60 shrink-0 lg:block">
        <div class="sticky top-[5.5rem] flex h-[calc(100vh-6.5rem)] flex-col pt-8">
          <p class="px-2.5 pb-2 text-10 font-semibold tracking-[0.18em] text-dimmed uppercase">
            Documentation
          </p>
          <div class="-mx-1 min-h-0 flex-1 overflow-y-auto px-1 pb-2">
            <ShellNavList :sections="DOCS_NAV" :active="isActive" aria-label="文档目录" />
          </div>

          <RouterLink
            to="/docs/components"
            class="group relative mb-4 mt-3 block overflow-hidden rounded-xl border border-default bg-default p-3.5 transition-colors hover:border-primary/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            <div class="relative flex items-center gap-2.5">
              <span
                class="grid size-8 shrink-0 place-items-center rounded-lg bg-primary text-white shadow-sm shadow-primary/30"
              >
                <UIcon name="i-lucide-sparkles" class="size-4" />
              </span>
              <span class="min-w-0">
                <span class="block text-xs font-semibold tracking-tight text-highlighted">
                  TAGTAG UI
                </span>
                <span class="block text-10 text-dimmed">企业级 Vue 3 组件库</span>
              </span>
            </div>
            <p class="relative mt-2.5 text-11 leading-relaxed text-muted">
              导航、表格、表单与主题切换都由
              <code class="rounded bg-default/80 px-1 py-0.5 font-mono text-10 text-highlighted"
                >@tagjs/ui</code
              >
              渲染。
            </p>
            <span
              class="relative mt-2.5 inline-flex items-center gap-1 text-11 font-medium text-primary"
            >
              浏览 {{ TOTAL_COMPONENTS }} 个组件
              <UIcon
                name="i-lucide-arrow-right"
                class="size-3 transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </span>
          </RouterLink>
        </div>
      </aside>

      <main
        id="docs-content"
        tabindex="-1"
        class="min-w-0 flex-1 py-8 pb-20 focus:outline-none sm:py-10 sm:pb-24"
      >
        <DocsToc variant="inline" class="mb-5 xl:hidden" />
        <Breadcrumb :items="crumbs" class="mb-6" />
        <RouterView />
        <DocsPager class="mt-16" />
      </main>

      <aside class="hidden w-56 shrink-0 xl:block">
        <div class="sticky top-[5.75rem] flex max-h-[calc(100vh-7rem)] flex-col gap-4 py-8">
          <div class="min-h-0 flex-1 overflow-y-auto pr-1 empty:hidden [scrollbar-width:thin]">
            <DocsToc />
          </div>

          <div class="shrink-0 rounded-xl border border-default bg-elevated/30 p-1.5">
            <p
              class="px-1.5 pt-0.5 pb-1 text-10 font-semibold tracking-[0.18em] text-dimmed uppercase"
            >
              在线示例
            </p>
            <a
              v-for="site in EXAMPLE_SITES"
              :key="site.key"
              :href="site.url"
              target="_blank"
              rel="noopener noreferrer"
              class="flex items-center gap-2 rounded-lg px-1.5 py-1.5 text-xs text-muted transition-colors hover:bg-elevated hover:text-default focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:outline-none"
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
