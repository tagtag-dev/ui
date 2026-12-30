import { createRouter, createWebHistory, type RouterScrollBehavior } from "vue-router";
import { SITE } from "@/config/site";
import { applyRouteSeo } from "@/lib/seo";

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

const scrollBehavior: RouterScrollBehavior = (to, _from, savedPosition) => {
  const behavior = prefersReducedMotion() ? "auto" : "smooth";
  if (savedPosition) return savedPosition;
  const headerH =
    typeof document !== "undefined"
      ? Number.parseFloat(
          getComputedStyle(document.documentElement).getPropertyValue("--docs-header-h"),
        ) || 64
      : 64;
  const offset = headerH + 16;
  if (to.hash) return { el: to.hash, top: offset, behavior };
  return { top: 0 };
};

export function createAppRouter() {
  const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    scrollBehavior,
    routes: [
      {
        path: "/",
        name: "home",
        component: () => import("@/pages/HomePage.vue"),
        meta: { title: SITE.title },
      },
      {
        path: "/docs",
        component: () => import("@/layouts/DocsLayout.vue"),
        children: [
          {
            path: "",
            name: "docs-home",
            component: () => import("@/pages/docs/IntroPage.vue"),
            meta: { title: "文档" },
          },
          {
            path: "cli",
            name: "docs-cli",
            component: () => import("@/pages/docs/CliPage.vue"),
            meta: { title: "CLI 脚手架" },
          },
          {
            path: "getting-started",
            name: "docs-getting-started",
            component: () => import("@/pages/docs/GettingStartedPage.vue"),
            meta: { title: "快速开始" },
          },
          {
            path: "theming",
            name: "docs-theming",
            component: () => import("@/pages/docs/ThemingPage.vue"),
            meta: { title: "主题与令牌" },
          },
          {
            path: "i18n",
            name: "docs-i18n",
            component: () => import("@/pages/docs/I18nPage.vue"),
            meta: { title: "文案与本地化" },
          },
          {
            path: "components",
            name: "docs-components",
            component: () => import("@/pages/docs/ComponentsOverviewPage.vue"),
            meta: { title: "组件总览" },
          },
          {
            path: "components/design-system",
            name: "docs-design-system",
            component: () => import("@/pages/docs/DesignSystemPage.vue"),
            meta: { title: "设计系统" },
          },
          {
            path: "components/form",
            name: "docs-form",
            component: () => import("@/pages/docs/FormPage.vue"),
            meta: { title: "表单" },
          },
          {
            path: "components/data",
            name: "docs-data",
            component: () => import("@/pages/docs/DataPage.vue"),
            meta: { title: "数据展示" },
          },
          {
            path: "components/feedback",
            name: "docs-feedback",
            component: () => import("@/pages/docs/FeedbackPage.vue"),
            meta: { title: "反馈" },
          },
          {
            path: "components/layout",
            name: "docs-layout",
            component: () => import("@/pages/docs/LayoutPage.vue"),
            meta: { title: "布局与导航" },
          },
          {
            path: "components/shell",
            name: "docs-shell",
            component: () => import("@/pages/docs/ShellPage.vue"),
            meta: { title: "外壳与权限" },
          },
          {
            path: "components/pro",
            name: "docs-pro",
            component: () => import("@/pages/docs/ProPage.vue"),
            meta: { title: "Pro 低代码" },
          },
          {
            path: "api",
            name: "docs-api",
            component: () => import("@/pages/docs/ApiPage.vue"),
            meta: { title: "API 参考" },
          },
          {
            path: "skills",
            name: "docs-skills",
            component: () => import("@/pages/docs/SkillsPage.vue"),
            meta: { title: "Skills" },
          },
          {
            path: "architecture",
            name: "docs-architecture",
            component: () => import("@/pages/docs/ArchitecturePage.vue"),
            meta: { title: "架构与约定" },
          },
          {
            path: "roadmap",
            name: "docs-roadmap",
            component: () => import("@/pages/docs/RoadmapPage.vue"),
            meta: { title: "路线图" },
          },
          {
            path: "changelog",
            name: "docs-changelog",
            component: () => import("@/pages/docs/ChangelogPage.vue"),
            meta: { title: "更新日志" },
          },
        ],
      },
      {
        path: "/:pathMatch(.*)*",
        name: "not-found",
        component: () => import("@/pages/NotFoundPage.vue"),
        meta: { title: "页面不存在" },
      },
    ],
  });

  router.afterEach((to) => {
    const title = typeof to.meta.title === "string" ? to.meta.title : "页面不存在";
    const fullTitle = title === SITE.title ? title : `${title} · ${SITE.name}`;
    document.title = fullTitle;
    applyRouteSeo(to.name === "not-found" ? null : to.path, fullTitle);
  });

  return router;
}
