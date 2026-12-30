import { createRouter, createWebHistory } from "vue-router";

const routes = [
  {
    path: "/",
    name: "home",
    component: () => import("@/pages/DesignerDemo.vue"),
    meta: {
      title: "TAGTAG PRO · 表单设计器与运行态引擎",
      description:
        "TAGTAG PRO 表单设计器演示：拖拽编排 24 栅格表单 Schema，条件显隐与校验实时生效，SchemaRenderer 零转换渲染。",
    },
  },
  {
    path: "/flow",
    name: "flow",
    component: () => import("@/pages/FlowDemo.vue"),
    meta: {
      title: "TAGTAG PRO · 流程设计器与审批引擎",
      description:
        "TAGTAG PRO 流程设计器演示：可视化编排审批、条件分支与并行网关，内置多令牌运行态引擎与实例持久化。",
    },
  },
  {
    path: "/:pathMatch(.*)*",
    redirect: "/",
  },
];

export function createAppRouter() {
  const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes,
    scrollBehavior(to, _from, savedPosition) {
      if (savedPosition) return savedPosition;
      if (to.hash) {
        const reduceMotion =
          window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
        return { el: to.hash, top: 64, behavior: reduceMotion ? "auto" : "smooth" };
      }
      return { top: 0 };
    },
  });

  router.afterEach((to) => {
    document.title = (to.meta.title as string | undefined) ?? "TAGTAG PRO · 低代码表单与流程引擎";
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (description && typeof to.meta.description === "string") {
      description.content = to.meta.description;
    }
  });

  return router;
}
