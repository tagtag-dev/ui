import { beforeEach, describe, expect, it } from "vite-plus/test";
import { createPinia, setActivePinia } from "pinia";
import { defineComponent, h } from "vue";
import { createMemoryHistory, createRouter, type Router, type RouteRecordRaw } from "vue-router";
import RouteTransition from "../../components/RouteTransition.vue";
import { mountComponent, settle } from "../helpers/mount";

const PageA = defineComponent({ name: "PageA", render: () => h("div", "PAGE A") });
const PageB = defineComponent({ name: "PageB", render: () => h("div", "PAGE B") });

const routes: RouteRecordRaw[] = [
  { path: "/a", name: "PageA", component: PageA, meta: { keepAlive: true } },
  { path: "/b", name: "PageB", component: PageB },
];

function createTestRouter(): Router {
  return createRouter({ history: createMemoryHistory(), routes });
}

async function mountAt(router: Router, props: Record<string, unknown> = {}) {
  const pinia = createPinia();
  setActivePinia(pinia);
  await router.push("/a");
  await router.isReady();

  const wrapper = mountComponent(RouteTransition, {
    props,
    global: { plugins: [pinia, router] },
  });
  await settle(4);
  return { wrapper, pinia };
}

describe("RouteTransition", () => {
  let router: Router;

  beforeEach(() => {
    router = createTestRouter();
  });

  it("渲染当前路由组件并在切换后更新", async () => {
    const { wrapper } = await mountAt(router, { max: 5 });

    expect(wrapper.text()).toContain("PAGE A");

    await router.push("/b");
    await settle(6);

    expect(wrapper.text()).toContain("PAGE B");
  });

  it("指定 scope 时通过标签集合计算缓存名单", async () => {
    const { wrapper } = await mountAt(router, { scope: "admin", reloadKey: 1 });

    expect(wrapper.text()).toContain("PAGE A");
  });

  it("reloadKey 变化后仍渲染当前页面", async () => {
    const { wrapper } = await mountAt(router);

    await wrapper.setProps({ reloadKey: 2 });
    await settle(3);

    expect(wrapper.text()).toContain("PAGE A");
  });
});
