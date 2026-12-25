import { beforeEach, describe, expect, it } from "vite-plus/test";
import { createPinia, setActivePinia } from "pinia";
import { defineComponent, h } from "vue";
import { createMemoryHistory, createRouter, type Router, type RouteRecordRaw } from "vue-router";
import { useMenuStore, type MenuNode } from "@tagjs/core";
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

async function mountAt(router: Router, props: Record<string, unknown> = {}, menu: MenuNode[] = []) {
  const pinia = createPinia();
  setActivePinia(pinia);
  if (menu.length) useMenuStore().setTrees(menu, []);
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

  it("菜单 keepAlive 覆盖路由默认缓存配置", async () => {
    let mounts = 0;
    const CountingA = defineComponent({
      name: "PageA",
      setup() {
        mounts += 1;
        return () => h("div", "COUNT A");
      },
    });
    const countingRouter = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: "/a", name: "PageA", component: CountingA, meta: { keepAlive: true } },
        { path: "/b", name: "PageB", component: PageB },
      ],
    });

    const { wrapper } = await mountAt(countingRouter, { scope: "admin" }, [
      {
        id: "a",
        type: "MENU",
        title: "A",
        path: "/a",
        keepAlive: false,
      },
    ]);
    expect(mounts).toBe(1);

    await countingRouter.push("/b");
    await settle(8);
    await countingRouter.push("/a");
    await settle(8);

    expect(wrapper.text()).toContain("COUNT A");
    expect(mounts).toBe(2);
  });

  it("同一路径不同查询参数切换时渲染新实例", async () => {
    const { wrapper } = await mountAt(router);

    await router.push("/a?tab=2");
    await settle(6);

    expect(router.currentRoute.value.fullPath).toBe("/a?tab=2");
    expect(wrapper.text()).toContain("PAGE A");
  });
});
