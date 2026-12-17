<script setup lang="ts">
import { computed } from "vue";
import { useRoute } from "vue-router";

const route = useRoute();

const links = [
  { to: "/", label: "表单设计器", icon: "i-lucide-layout-template" },
  { to: "/flow", label: "流程设计器", icon: "i-lucide-workflow" },
];

const activePath = computed(() => (route.path === "/flow" ? "/flow" : "/"));
</script>

<template>
  <header class="sticky top-0 z-40 border-b border-default/70 bg-default/80 backdrop-blur-xl">
    <UContainer class="flex h-16 items-center gap-3">
      <RouterLink to="/" class="flex min-w-0 items-center gap-2.5">
        <span
          class="flex size-9 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-primary/20 to-primary/5 text-primary shadow-xs ring-1 ring-primary/20"
        >
          <UIcon name="i-lucide-boxes" class="size-5" />
        </span>
        <span class="min-w-0">
          <span class="flex items-center gap-1.5">
            <span class="text-sm font-semibold tracking-tight text-highlighted">TagTag Pro</span>
            <UBadge color="primary" variant="soft" size="sm" class="hidden sm:inline-flex">
              v0.0.1
            </UBadge>
          </span>
          <span class="block truncate text-[11px] text-muted">低代码 · 表单与流程设计器</span>
        </span>
      </RouterLink>

      <nav class="ml-4 hidden items-center gap-1 rounded-xl bg-elevated/60 p-1 md:flex">
        <RouterLink
          v-for="link in links"
          :key="link.to"
          :to="link.to"
          class="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors"
          :class="
            activePath === link.to
              ? 'bg-default text-highlighted shadow-xs ring-1 ring-default'
              : 'text-muted hover:text-highlighted'
          "
        >
          <UIcon :name="link.icon" class="size-3.5" />
          {{ link.label }}
        </RouterLink>
      </nav>

      <div class="ml-auto flex items-center gap-1.5">
        <UBadge color="neutral" variant="soft" size="sm" class="hidden lg:inline-flex">MIT</UBadge>
        <UButton
          icon="i-lucide-github"
          label="GitHub"
          color="neutral"
          variant="ghost"
          size="sm"
          to="https://github.com/tagtag-dev/ui"
          target="_blank"
        />
      </div>
    </UContainer>

    <div class="border-t border-default/60 md:hidden">
      <UContainer class="flex items-center gap-1 py-1.5">
        <RouterLink
          v-for="link in links"
          :key="link.to"
          :to="link.to"
          class="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium transition-colors"
          :class="
            activePath === link.to
              ? 'bg-elevated/80 text-highlighted'
              : 'text-muted hover:text-highlighted'
          "
        >
          <UIcon :name="link.icon" class="size-3.5" />
          {{ link.label }}
        </RouterLink>
      </UContainer>
    </div>
  </header>
</template>
