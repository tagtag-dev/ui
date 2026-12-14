<script setup lang="ts">
import { onBeforeUnmount, ref } from "vue";
import { BrandMark, Result } from "@tagtag/ui";
import Mascot from "@/components/Mascot.vue";
import { SITE } from "@/config/site";

const pose = ref<"lost" | "cheer">("lost");
let timer: number | undefined;

function poke(): void {
  window.clearTimeout(timer);
  pose.value = "lost";
  window.requestAnimationFrame(() => {
    window.clearTimeout(timer);
    pose.value = "cheer";
    timer = window.setTimeout(() => {
      pose.value = "lost";
    }, 1600);
  });
}

onBeforeUnmount(() => window.clearTimeout(timer));
</script>

<template>
  <div class="flex min-h-dvh flex-col bg-default text-default">
    <header class="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-5">
      <RouterLink
        to="/"
        class="flex items-center gap-2.5 rounded-lg focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:outline-none"
      >
        <span class="grid size-8 place-items-center rounded-lg bg-primary text-white">
          <BrandMark class="size-4" />
        </span>
        <span class="text-sm font-semibold tracking-tight text-highlighted">{{ SITE.name }}</span>
      </RouterLink>
      <UButton
        to="/docs"
        label="文档"
        icon="i-lucide-book-open"
        color="neutral"
        variant="ghost"
        size="sm"
      />
    </header>

    <main class="mx-auto flex w-full max-w-5xl flex-1 items-center justify-center px-6 py-16">
      <Result
        status="404"
        level="h1"
        title="页面不存在"
        description="链接可能已失效，或者地址输入有误。回到首页，或从文档重新开始。"
      >
        <template #icon>
          <button
            type="button"
            class="group/404 grid size-28 place-items-center rounded-full bg-primary/5 ring-1 ring-primary/10 transition-colors hover:bg-primary/10 focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:outline-none"
            title="点我一下"
            aria-label="和 TAGTAG 吉祥物打个招呼"
            @click="poke"
          >
            <Mascot
              :pose="pose"
              class="w-24 transition-transform duration-300 motion-safe:group-hover/404:-translate-y-0.5"
            />
          </button>
        </template>
        <template #extra>
          <UButton to="/" label="返回首页" icon="i-lucide-house" />
          <UButton
            to="/docs"
            label="阅读文档"
            icon="i-lucide-book-open"
            color="neutral"
            variant="outline"
          />
          <UButton
            to="/docs/components"
            label="组件总览"
            icon="i-lucide-layout-grid"
            color="neutral"
            variant="ghost"
          />
        </template>
      </Result>
    </main>

    <footer class="mx-auto w-full max-w-5xl px-6 py-6 text-center text-xs text-dimmed">
      {{ SITE.title }}
    </footer>
  </div>
</template>
