<script setup lang="ts">
import { computed } from "vue";
import { useRoute } from "vue-router";
import { Breadcrumb, ShellNavList } from "@tagjs/ui";
import type { BreadcrumbItem } from "@tagjs/ui";
import DocsPager from "@/components/DocsPager.vue";
import DocsToc from "@/components/DocsToc.vue";
import SiteFooter from "@/components/SiteFooter.vue";
import SiteHeader from "@/components/SiteHeader.vue";
import { DOCS_MODULES, MODULE_NAV, PAGE_TITLES, moduleForPath } from "@/config/nav";
import type { DocsModuleKey } from "@/config/nav";
import { EXAMPLE_SITES, SITE, TOTAL_COMPONENTS } from "@/config/site";

const route = useRoute();

/** Pro 低代码页承载三栏设计器演示，隐藏右侧目录把宽度让给画布。 */
const wide = computed(() => route.path === "/docs/components/pro");

/** 当前路由所属模块：侧栏只渲染该模块自己的菜单。 */
const activeModule = computed<DocsModuleKey>(() => moduleForPath(route.path));
const moduleMeta = computed(
  () => DOCS_MODULES.find((mod) => mod.key === activeModule.value) ?? DOCS_MODULES[0],
);
const sideNav = computed(() => MODULE_NAV[activeModule.value]);

const sideCard = computed(() => {
  if (activeModule.value === "components") {
    return route.path === "/docs/api"
      ? {
          eyebrow: "UI / INDEX",
          desc: `${TOTAL_COMPONENTS} 个组件的分类总览与设计规范`,
          cta: "返回组件总览",
          to: "/docs/components",
        }
      : {
          eyebrow: "API / REFERENCE",
          desc: "全量组件 Props / Events / Slots 速查",
          cta: "查看 API 参考",
          to: "/docs/api",
        };
  }
  if (activeModule.value === "roadmap") {
    return {
      eyebrow: "DOCS / GUIDE",
      desc: "从安装、CLI 到主题令牌的完整使用指南",
      cta: "回到文档首页",
      to: "/docs",
    };
  }
  return {
    eyebrow: "UI / INDEX",
    desc: `${TOTAL_COMPONENTS} 个组件与完整 API 参考`,
    cta: "进入组件目录",
    to: "/docs/components",
  };
});

const crumbs = computed<BreadcrumbItem[]>(() => {
  const title = PAGE_TITLES[route.path] ?? String(route.meta.title ?? "文档");
  if (activeModule.value === "components") {
    if (route.path === "/docs/components") return [{ label: "组件" }];
    return [{ label: "组件", to: "/docs/components" }, { label: title }];
  }
  if (activeModule.value === "roadmap") {
    if (route.path === "/docs/roadmap") return [{ label: "路线图" }];
    return [{ label: "路线图", to: "/docs/roadmap" }, { label: title }];
  }
  if (route.path === "/docs") return [{ label: "文档" }];
  return [{ label: "文档", to: "/docs" }, { label: title }];
});

function isActive(to: string): boolean {
  return route.path === to;
}
</script>

<template>
  <div class="vz-root min-h-screen">
    <a
      href="#docs-content"
      class="sr-only rounded-md bg-primary px-3 py-2 text-sm font-medium text-inverted focus:not-sr-only focus:fixed focus:top-3 focus:left-4 focus:z-toast"
    >
      跳到主要内容
    </a>

    <SiteHeader />

    <div class="mx-auto flex w-full max-w-375 px-4 sm:px-6 lg:gap-12 lg:px-8">
      <aside class="docs-sidebar hidden w-60 shrink-0 lg:block">
        <div class="docs-sticky-side sticky flex flex-col border-r border-default/60 py-6 pe-4">
          <div class="flex items-center justify-between gap-2 px-2.5 pb-3">
            <p class="vz-label flex items-center gap-1.5">
              <UIcon :name="moduleMeta.icon" class="size-3.5 text-primary" />
              {{ moduleMeta.enLabel }}
            </p>
            <span class="vz-mono text-10 text-dimmed">v{{ SITE.version }}</span>
          </div>
          <div
            class="docs-nav -mx-1 min-h-0 flex-1 overflow-y-auto px-1 pb-2 [scrollbar-width:thin]"
          >
            <ShellNavList
              :key="activeModule"
              :sections="sideNav"
              :active="isActive"
              :aria-label="`${moduleMeta.label}侧栏菜单`"
            />
          </div>

          <div class="shrink-0 px-1 pt-4">
            <RouterLink
              :to="sideCard.to"
              class="vz-sidebar-card group block p-3.5 transition-colors duration-normal hover:border-primary/40"
            >
              <div class="flex items-center justify-between gap-2">
                <span class="vz-mono text-11 font-semibold text-highlighted">
                  {{ sideCard.eyebrow }}
                </span>
                <span class="vz-mono text-10 text-dimmed">{{ SITE.version }}</span>
              </div>
              <p class="mt-2 text-xs leading-relaxed text-muted">
                {{ sideCard.desc }}
              </p>
              <span class="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary">
                {{ sideCard.cta }}
                <UIcon
                  name="i-lucide-arrow-right"
                  class="size-3 transition-transform duration-normal group-hover:translate-x-0.5"
                />
              </span>
            </RouterLink>
          </div>
        </div>
      </aside>

      <main
        id="docs-content"
        tabindex="-1"
        class="min-w-0 flex-1 py-8 pb-20 outline-hidden sm:py-10 sm:pb-24"
      >
        <DocsToc variant="inline" class="mb-5 xl:hidden" />
        <div class="mb-6 flex items-center justify-between gap-4">
          <Breadcrumb :items="crumbs" class="min-w-0" />
          <span class="vz-mono hidden shrink-0 text-10 tracking-wider text-dimmed sm:inline">
            DOC / {{ SITE.version }}
          </span>
        </div>
        <RouterView />
        <DocsPager class="mt-16" />
      </main>

      <aside v-if="!wide" class="hidden w-56 shrink-0 xl:block">
        <div
          class="docs-sticky-side sticky flex flex-col gap-5 border-l border-default/60 py-6 ps-4"
        >
          <div class="min-h-0 flex-1 overflow-y-auto pr-1 empty:hidden [scrollbar-width:thin]">
            <DocsToc />
          </div>

          <div class="vz-sidebar-card shrink-0 p-3">
            <p class="vz-label px-1 pb-2">Live examples</p>
            <a
              v-for="site in EXAMPLE_SITES"
              :key="site.key"
              :href="site.url"
              target="_blank"
              rel="noopener noreferrer"
              class="group flex items-center gap-2 rounded-none px-1.5 py-1.5 text-xs text-muted transition-colors duration-fast hover:bg-elevated hover:text-highlighted"
            >
              <UIcon :name="site.icon" class="size-3.5 shrink-0 text-primary" />
              <span class="min-w-0 flex-1 truncate">{{ site.label }}</span>
              <UIcon
                name="i-lucide-arrow-up-right"
                class="size-3 shrink-0 text-dimmed group-hover:text-primary"
              />
            </a>
          </div>
        </div>
      </aside>
    </div>

    <SiteFooter />
  </div>
</template>

<style scoped>
.docs-sticky-side {
  top: var(--docs-header-h);
  max-height: calc(100dvh - var(--docs-header-h));
}

.docs-sidebar,
.docs-toc-aside {
  border-color: var(--vz-line);
}

.docs-nav :deep(> nav) {
  padding-inline: 0.25rem;
}

.docs-nav :deep(> nav) a {
  padding-top: 0.375rem;
  padding-bottom: 0.375rem;
}
</style>
