<script setup lang="ts">
/**
 * 开源与示例入口：一个图标按钮，点开后用卡片汇总 GitHub、文档与两套示例站点。
 *
 * <p>链接统一在新标签页打开，卡片只承载跳转，不参与任何业务状态。
 */
interface ProjectLink {
  label: string;
  description: string;
  to: string;
  icon: string;
}

const links: ProjectLink[] = [
  {
    label: "GitHub 源码",
    description: "tagtag-dev/ui · 提交与 Issue",
    to: "https://github.com/tagtag-dev/ui",
    icon: "i-lucide-github",
  },
  {
    label: "组件文档",
    description: "ui.tagtag.cn · 使用指南",
    to: "https://ui.tagtag.cn",
    icon: "i-lucide-book-open",
  },
  {
    label: "Vue 3 示例",
    description: "vue.tagtag.cn · Vite 集成",
    to: "https://vue.tagtag.cn",
    icon: "i-lucide-component",
  },
  {
    label: "Nuxt 4 示例",
    description: "nuxt.tagtag.cn · SSR 集成",
    to: "https://nuxt.tagtag.cn",
    icon: "i-lucide-layers",
  },
];
</script>

<template>
  <UPopover :content="{ align: 'end', side: 'bottom', sideOffset: 8 }">
    <UButton
      color="neutral"
      variant="ghost"
      size="sm"
      square
      icon="i-lucide-github"
      aria-label="开源与示例"
      title="开源与示例"
    />

    <template #content>
      <div class="w-72 p-1.5">
        <p class="px-2.5 pb-1.5 pt-1 text-10 font-semibold uppercase tracking-[0.18em] text-dimmed">
          开源与示例
        </p>
        <a
          v-for="link in links"
          :key="link.to"
          :href="link.to"
          target="_blank"
          rel="noopener noreferrer"
          class="group flex items-start gap-3 rounded-lg px-2.5 py-2 transition-colors hover:bg-elevated/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          <span
            class="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary ring-1 ring-primary/15"
          >
            <UIcon :name="link.icon" class="size-4" />
          </span>
          <span class="min-w-0 flex-1">
            <span class="block text-sm font-medium text-highlighted">{{ link.label }}</span>
            <span class="block truncate text-xs text-muted">{{ link.description }}</span>
          </span>
          <UIcon
            name="i-lucide-arrow-up-right"
            class="mt-1 size-3.5 shrink-0 text-dimmed transition-colors group-hover:text-primary"
          />
        </a>
      </div>
    </template>
  </UPopover>
</template>
