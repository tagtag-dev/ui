<script setup lang="ts">
import { onBeforeUnmount, ref } from "vue";
import { copyText } from "@/lib/clipboard";
import { skills } from "./home-data";

const skillsCopied = ref(false);
let skillsTimer: number | undefined;

async function copySkills(): Promise<void> {
  if (!(await copyText("npx skills add tagtag-dev/ui"))) return;
  window.clearTimeout(skillsTimer);
  skillsCopied.value = true;
  skillsTimer = window.setTimeout(() => {
    skillsCopied.value = false;
  }, 1600);
}

onBeforeUnmount(() => {
  window.clearTimeout(skillsTimer);
});
</script>

<template>
  <section class="border-y border-default bg-default/60" aria-labelledby="skills-title">
    <div
      class="mx-auto grid w-full max-w-[1500px] items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20 lg:px-8 lg:py-24"
    >
      <div class="min-w-0">
        <p class="text-[13px] font-extrabold tracking-[0.14em] text-primary uppercase">AI Skills</p>
        <h2
          id="skills-title"
          class="mt-3 text-3xl font-semibold tracking-[-0.03em] text-balance text-highlighted sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]"
        >
          把接入与用法知识装进 AI 助手
        </h2>
        <p class="mt-4 text-base leading-[1.8] text-pretty text-muted sm:text-lg">
          三个纯 Markdown Skills
          覆盖接入、应用配置与页面开发，按模块渐进加载。安装后，让助手写列表页、排查 U*
          未解析或对齐鉴权约定时，都能引用准确的 API 与示例。
        </p>
        <div class="mt-8 flex flex-wrap items-center gap-2.5">
          <UButton to="/docs/skills" label="浏览 Skills" icon="i-lucide-sparkles" />
          <button
            type="button"
            class="inline-flex max-w-full items-center gap-2 rounded-lg border border-default bg-default px-3 py-2 font-mono text-xs text-muted transition-[color,border-color,transform] hover:border-primary/40 hover:text-default focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:outline-none motion-safe:active:scale-[0.98]"
            :title="skillsCopied ? '已复制' : '复制 Skills 安装命令'"
            :aria-label="skillsCopied ? 'Skills 安装命令已复制' : '复制 Skills 安装命令'"
            @click="copySkills"
          >
            <span class="truncate">npx skills add tagtag-dev/ui</span>
            <UIcon
              :name="skillsCopied ? 'i-lucide-check' : 'i-lucide-copy'"
              class="size-3.5 shrink-0"
              :class="skillsCopied ? 'text-success' : 'text-dimmed'"
            />
          </button>
        </div>
        <span class="sr-only" aria-live="polite">{{
          skillsCopied ? "Skills 安装命令已复制" : ""
        }}</span>
      </div>

      <div class="grid gap-4">
        <RouterLink
          v-for="skill in skills"
          :key="skill.name"
          to="/docs/skills"
          class="group rounded-2xl border border-default bg-default p-5 transition-[transform,box-shadow,border-color] hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5 focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-default focus-visible:outline-none motion-safe:hover:-translate-y-0.5 sm:p-6"
        >
          <div class="flex items-start justify-between gap-3">
            <UIcon :name="skill.icon" class="size-5 text-primary" />
            <UIcon
              name="i-lucide-arrow-up-right"
              class="size-4 text-dimmed transition-colors group-hover:text-primary"
            />
          </div>
          <h3 class="mt-4 text-base font-semibold text-highlighted">{{ skill.title }}</h3>
          <code class="mt-1 block font-mono text-11 text-dimmed">{{ skill.name }}</code>
          <p class="mt-2 text-sm leading-6 text-pretty text-muted">{{ skill.description }}</p>
        </RouterLink>
      </div>
    </div>
  </section>
</template>
