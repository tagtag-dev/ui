import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { defineComponent, h, nextTick, ref } from "vue";
import { createMemoryHistory, createRouter, useRoute, useRouter } from "vue-router";
import { useShellScroll } from "../composables/useShellScroll";
import { mountComponent } from "./helpers/mount";

const Blank = defineComponent({ template: "<div />" });

function createTestRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: "/a", component: Blank, meta: { keepAlive: true } },
      { path: "/b", component: Blank, meta: { keepAlive: true } },
      { path: "/c", component: Blank },
      { path: "/:pathMatch(.*)*", component: Blank },
    ],
  });
}

async function setupShellScroll(options: {
  initialMode?: "document" | "contained";
  withSection?: boolean;
  tabs?: { path: string }[];
}) {
  const mode = ref<"document" | "contained">(options.initialMode ?? "contained");
  const tabs = ref(options.tabs ?? [{ path: "/a" }, { path: "/b" }, { path: "/c" }]);
  const hasPageSlot = ref(false);
  const section = options.withSection === false ? null : document.createElement("div");

  const router = createTestRouter();
  await router.push("/a");
  await router.isReady();

  let shell!: ReturnType<typeof useShellScroll>;
  const Harness = defineComponent({
    setup() {
      const route = useRoute();
      const currentRouter = useRouter();
      shell = useShellScroll({
        scroll: () => mode.value,
        route,
        router: currentRouter,
        tabs: { tabsOf: () => tabs.value },
        tabsScope: () => "admin",
        hasPageSlot,
        sectionEl: ref(section),
      });
      return () => h("div", { "data-test": "probe" });
    },
  });

  const wrapper = mountComponent(Harness, { global: { plugins: [router] } });
  await nextTick();
  return { shell, wrapper, router, mode, tabs, hasPageSlot, section };
}

describe("useShellScroll", () => {
  let scrollY = 0;

  beforeEach(() => {
    scrollY = 0;
    Object.defineProperty(window, "scrollY", {
      configurable: true,
      get: () => scrollY,
    });
    vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  function setScrollY(value: number): void {
    scrollY = value;
  }

  it("document 模式监听窗口滚动并随模式切换启停", async () => {
    const { shell, wrapper, mode } = await setupShellScroll({
      initialMode: "document",
    });

    expect(shell.sectionEl.value).toBeInstanceOf(HTMLElement);
    expect(shell.atTop.value).toBe(true);

    setScrollY(120);
    window.dispatchEvent(new Event("scroll"));
    expect(shell.atTop.value).toBe(false);

    setScrollY(0);
    window.dispatchEvent(new Event("scroll"));
    expect(shell.atTop.value).toBe(true);

    setScrollY(24);
    mode.value = "contained";
    await nextTick();
    expect(shell.atTop.value).toBe(true);

    mode.value = "document";
    await nextTick();
    expect(shell.atTop.value).toBe(false);

    wrapper.unmount();
    expect(shell.atTop.value).toBe(true);
  });

  it("contained 模式记忆缓存页滚动位置、回到顶部并清理关闭标签", async () => {
    setScrollY(50);
    const { shell, router, section, tabs, hasPageSlot } = await setupShellScroll({
      initialMode: "contained",
    });
    const el = section as HTMLElement;

    el.scrollTop = 50;
    await router.push("/b");
    await nextTick();

    shell.handleAfterEnter();
    await nextTick();
    expect(el.scrollTop).toBe(0);

    await router.push("/a");
    await nextTick();
    shell.handleAfterEnter();
    await nextTick();
    expect(el.scrollTop).toBe(50);

    shell.refreshCurrentPage();
    await nextTick();
    expect(shell.pageReloadKey.value).toBe(1);
    expect(el.scrollTop).toBe(0);

    el.scrollTop = 77;
    await router.push("/b");
    await nextTick();
    tabs.value = tabs.value.filter((tab) => tab.path !== "/a");
    await nextTick();
    await router.push("/a");
    await nextTick();
    shell.handleAfterEnter();
    await nextTick();
    expect(el.scrollTop).toBe(0);

    el.scrollTop = 30;
    hasPageSlot.value = true;
    await router.push("/c");
    await nextTick();
    expect(el.scrollTop).toBe(0);
  });

  it("带查询参数的页面按完整路径分别记忆滚动位置", async () => {
    setScrollY(40);
    const { shell, router, section } = await setupShellScroll({
      initialMode: "contained",
      tabs: [{ path: "/a?tab=1" }, { path: "/a?tab=2" }],
    });
    const el = section as HTMLElement;

    await router.push("/a?tab=1");
    await nextTick();
    el.scrollTop = 40;
    await router.push("/a?tab=2");
    await nextTick();

    await router.push("/a?tab=1");
    await nextTick();
    shell.handleAfterEnter();
    await nextTick();
    expect(el.scrollTop).toBe(40);
  });

  it("无滚动容器时回退到窗口滚动，document 模式读写窗口位置", async () => {
    const { shell, router } = await setupShellScroll({
      initialMode: "contained",
      withSection: false,
    });

    shell.handleAfterEnter();
    await nextTick();
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
    expect(shell.sectionEl.value).toBeNull();

    await router.push("/c");
    await nextTick();
    vi.mocked(window.scrollTo).mockClear();

    setScrollY(90);
    await router.push("/b");
    await nextTick();
    await router.push("/a");
    await nextTick();
    shell.handleAfterEnter();
    await nextTick();
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
  });

  it("document 模式写入位置走 window.scrollTo", async () => {
    const { shell, router } = await setupShellScroll({
      initialMode: "document",
    });

    setScrollY(64);
    await router.push("/c");
    await nextTick();
    shell.handleAfterEnter();
    await nextTick();
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);

    setScrollY(32);
    await router.push("/b");
    await nextTick();
    await router.push("/a");
    await nextTick();
    vi.mocked(window.scrollTo).mockClear();
    shell.handleAfterEnter();
    await nextTick();
    expect(window.scrollTo).toHaveBeenCalledWith(0, 64);
  });
});
