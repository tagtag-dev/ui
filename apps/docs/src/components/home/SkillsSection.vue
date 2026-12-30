<script setup lang="ts">
import { onBeforeUnmount, shallowRef } from "vue";
import { copyText } from "@/lib/clipboard";
import { skills } from "./home-data";

const skillsCopied = shallowRef(false);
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
  <section class="vz-wrap skills-band border-b border-default" aria-labelledby="skills-title">
    <div class="px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
      <div class="grid items-end gap-8 lg:grid-cols-12">
        <div class="lg:col-span-7">
          <p class="vz-label">06 / AI Skills</p>
          <h2
            id="skills-title"
            class="mt-4 text-3xl font-semibold tracking-[-0.04em] text-balance text-highlighted sm:text-4xl lg:text-5xl"
          >
            把接入知识装进 AI 助手
          </h2>
          <p class="mt-4 max-w-2xl text-sm leading-relaxed text-pretty text-muted sm:text-base">
            三个纯 Markdown Skills
            覆盖接入、应用配置与页面开发，按模块渐进加载。让助手写列表页或排查 U*
            未解析时，引用准确的 API 与示例。
          </p>
        </div>
        <div class="flex flex-wrap items-center gap-2.5 lg:col-span-5 lg:justify-end">
          <RouterLink to="/docs/skills" class="vz-btn vz-btn-secondary">浏览 Skills</RouterLink>
          <button
            type="button"
            class="vz-mono inline-flex max-w-full items-center gap-3 rounded-none border border-default bg-default px-3.5 py-2.5 text-xs text-highlighted transition-colors duration-normal hover:border-primary/40"
            :title="skillsCopied ? '已复制' : '复制 Skills 安装命令'"
            :aria-label="skillsCopied ? 'Skills 安装命令已复制' : '复制 Skills 安装命令'"
            @click="copySkills"
          >
            <span class="truncate">$ npx skills add tagtag-dev/ui</span>
            <UIcon
              :name="skillsCopied ? 'i-lucide-check' : 'i-lucide-copy'"
              class="size-3.5 shrink-0"
              :class="skillsCopied ? 'text-success' : 'text-dimmed'"
            />
          </button>
        </div>
      </div>
      <span class="sr-only" aria-live="polite">{{
        skillsCopied ? "Skills 安装命令已复制" : ""
      }}</span>

      <div class="skill-grid mt-10 rounded-none">
        <RouterLink
          v-for="(skill, index) in skills"
          :key="skill.name"
          to="/docs/skills"
          class="skill-cell group flex flex-col p-6 sm:p-8"
        >
          <div class="flex items-center justify-between gap-3">
            <span class="vz-mono text-11 text-dimmed">SKILL / 0{{ index + 1 }}</span>
            <UIcon
              name="i-lucide-arrow-up-right"
              class="size-4 text-dimmed transition-colors duration-fast group-hover:text-primary"
            />
          </div>
          <code class="vz-mono mt-8 block truncate text-xs text-primary">{{ skill.name }}</code>
          <h3 class="mt-2 text-lg font-semibold tracking-[-0.02em] text-highlighted">
            {{ skill.title }}
          </h3>
          <p class="mt-2.5 flex-1 text-sm leading-relaxed text-pretty text-muted sm:text-base">
            {{ skill.description }}
          </p>
          <span class="vz-mono mt-6 text-10 text-dimmed">SKILL.md · Markdown</span>
        </RouterLink>
      </div>
    </div>
  </section>
</template>

<style scoped>
.skills-band {
  background-color: var(--vz-ceramic);
}

.skill-grid {
  display: grid;
  gap: 1px;
  border: 1px solid var(--vz-line);
  background-color: var(--vz-line);
}

@media (min-width: 48rem) {
  .skill-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.skill-cell {
  background-color: var(--vz-bg);
  transition: background-color var(--duration-normal) var(--ease-out-expo);
}

.skill-cell:hover {
  background-color: var(--vz-surface);
}
</style>
