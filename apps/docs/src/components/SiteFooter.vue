<script setup lang="ts">
import { onBeforeUnmount, shallowRef } from "vue";
import { BackTop } from "@tagjs/ui";
import { COMPONENT_CATEGORIES, EXAMPLE_SITES, SITE } from "@/config/site";
import { copyText } from "@/lib/clipboard";

const startLinks = [
  { label: "文档首页", to: "/docs" },
  { label: "快速开始", to: "/docs/getting-started" },
  { label: "CLI 脚手架", to: "/docs/cli" },
  { label: "主题与令牌", to: "/docs/theming" },
];

const componentLinks = COMPONENT_CATEGORIES.map((category) => ({
  label: category.title,
  to: `/docs/components/${category.key}`,
}));

const resourceLinks = [
  { label: "Skills", to: "/docs/skills" },
  { label: "架构与约定", to: "/docs/architecture" },
  { label: "路线图", to: "/docs/roadmap" },
  { label: "更新日志", to: "/docs/changelog" },
];

const copied = shallowRef(false);
let timer: number | undefined;

async function copyPackage(): Promise<void> {
  if (!(await copyText("npm i @tagjs/ui"))) return;
  copied.value = true;
  window.clearTimeout(timer);
  timer = window.setTimeout(() => {
    copied.value = false;
  }, 1600);
}

onBeforeUnmount(() => {
  window.clearTimeout(timer);
});
</script>

<template>
  <footer class="vz-dark site-footer">
    <div class="vz-wrap">
      <div class="grid gap-12 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-12 lg:gap-10 lg:px-12">
        <div class="lg:col-span-5">
          <p class="vz-label">Build with TagTag</p>
          <h2 class="footer-heading mt-4 text-balance">让界面像业务一样可靠</h2>
          <p class="footer-muted mt-4 max-w-md text-sm leading-relaxed sm:text-base">
            开源的企业级 Vue 3 / Nuxt 4 组件库。安装包已包含完整 TypeScript 类型与语义令牌样式。
          </p>

          <div class="mt-7 flex flex-wrap gap-2.5">
            <button type="button" class="vz-btn vz-btn-primary" @click="copyPackage">
              <UIcon name="i-lucide-terminal" class="size-4" />
              <span class="vz-mono text-xs font-medium">npm i @tagjs/ui</span>
              <UIcon :name="copied ? 'i-lucide-check' : 'i-lucide-copy'" class="size-3.5" />
            </button>
            <a
              :href="SITE.repoUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="vz-btn vz-btn-secondary"
            >
              <UIcon name="i-lucide-github" class="size-4" />
              GitHub
            </a>
          </div>
          <span class="sr-only" aria-live="polite">{{ copied ? "安装命令已复制" : "" }}</span>

          <div class="mt-8 flex flex-wrap gap-x-5 gap-y-2">
            <a
              v-for="site in EXAMPLE_SITES"
              :key="site.key"
              :href="site.url"
              target="_blank"
              rel="noopener noreferrer"
              class="footer-link vz-mono inline-flex items-center gap-1 text-xs"
            >
              {{ site.host }}
              <UIcon name="i-lucide-arrow-up-right" class="size-3" />
            </a>
          </div>
        </div>

        <div class="grid gap-10 sm:grid-cols-3 lg:col-span-7 lg:gap-8">
          <nav aria-labelledby="footer-start">
            <h3 id="footer-start" class="vz-label">开始</h3>
            <ul class="mt-5 space-y-3">
              <li v-for="link in startLinks" :key="link.to">
                <RouterLink
                  class="footer-link text-sm transition-colors duration-fast"
                  :to="link.to"
                >
                  {{ link.label }}
                </RouterLink>
              </li>
            </ul>
          </nav>

          <nav aria-labelledby="footer-components">
            <h3 id="footer-components" class="vz-label">组件域</h3>
            <ul class="mt-5 space-y-3">
              <li v-for="link in componentLinks" :key="link.to">
                <RouterLink
                  class="footer-link text-sm transition-colors duration-fast"
                  :to="link.to"
                >
                  {{ link.label }}
                </RouterLink>
              </li>
            </ul>
          </nav>

          <nav aria-labelledby="footer-resources">
            <h3 id="footer-resources" class="vz-label">资源</h3>
            <ul class="mt-5 space-y-3">
              <li v-for="link in resourceLinks" :key="link.to">
                <RouterLink
                  class="footer-link text-sm transition-colors duration-fast"
                  :to="link.to"
                >
                  {{ link.label }}
                </RouterLink>
              </li>
              <li>
                <a
                  :href="`${SITE.repoUrl}/issues`"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="footer-link inline-flex items-center gap-1 text-sm transition-colors duration-fast"
                >
                  问题反馈
                  <UIcon name="i-lucide-arrow-up-right" class="size-3" />
                </a>
              </li>
            </ul>
          </nav>
        </div>
      </div>

      <div class="wordmark-wrap border-t px-5 pt-8 sm:px-8 lg:px-12" aria-hidden="true">
        <p class="wordmark">TAGTAG UI</p>
      </div>

      <div
        class="footer-bottom flex flex-col gap-3 border-t px-5 py-6 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12"
      >
        <p class="footer-muted">© 2026 TAGTAG UI · MIT License</p>
        <div class="footer-muted flex flex-wrap items-center gap-x-5 gap-y-2">
          <a
            :href="`${SITE.repoUrl}/blob/main/LICENSE`"
            target="_blank"
            rel="noopener noreferrer"
            class="footer-link"
          >
            开源许可证
          </a>
          <span>基于 Vite+ · Vue 3 · Nuxt UI 构建</span>
        </div>
      </div>
    </div>
    <BackTop />
  </footer>
</template>

<style scoped>
.site-footer {
  background-color: #121210;
}

.site-footer .vz-wrap {
  border-color: var(--vz-line);
}

.footer-heading {
  font-size: clamp(2rem, 3.6vw, 3.25rem);
  font-weight: 600;
  line-height: 1.08;
  letter-spacing: -0.04em;
  color: var(--vz-ink);
}

.footer-muted {
  color: var(--vz-muted);
}

.footer-link {
  color: var(--vz-muted);
}

.footer-link:hover {
  color: var(--vz-ink);
}

.footer-bottom {
  border-color: var(--vz-line);
}

.wordmark-wrap {
  border-color: var(--vz-line);
  overflow: hidden;
}

.wordmark {
  margin-bottom: -0.18em;
  font-family: var(--vz-font-sans);
  font-size: clamp(3.5rem, 13.4vw, 12rem);
  font-weight: 700;
  line-height: 0.86;
  letter-spacing: -0.055em;
  color: rgb(255 255 255 / 0.09);
  white-space: nowrap;
  user-select: none;
}
</style>
