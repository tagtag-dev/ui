/**
 * DOM 测试全局环境。
 *
 * <p>挂载真实 Vue 组件需要浏览器 API：补齐 `ResizeObserver` / `matchMedia` 等
 * happy-dom 未实现的部分；用例开始前清空 body，用例结束后由 VTU 自动卸载实例，
 * 避免 Teleport 内容与事件监听残留。
 */
import { afterEach, beforeEach } from "vite-plus/test";
import { enableAutoUnmount } from "@vue/test-utils";
import { getDefaultContext } from "@tagjs/core";

// 测试基线：给默认上下文补齐示例应用的固定标签（生产由 createTagTag({ affix }) 声明）。
const defaultContext = getDefaultContext();
defaultContext.affix.admin = {
  path: "/admin/dashboard",
  title: "数据看板",
  icon: "i-lucide-layout-dashboard",
};
defaultContext.affix.portal = {
  path: "/portal",
  title: "工作台",
  icon: "i-lucide-layout-dashboard",
};

class ResizeObserverMock implements ResizeObserver {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}

if (!("ResizeObserver" in globalThis)) {
  (globalThis as { ResizeObserver: typeof ResizeObserver }).ResizeObserver = ResizeObserverMock;
}

if (typeof window !== "undefined" && !window.matchMedia) {
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  })) as typeof window.matchMedia;
}

/**
 * Nuxt Icon 在未配置本地图标集时会按需请求 Iconify API；测试里不需要真实图标，
 * 直接返回空集合，避免请求悬挂到环境销毁时抛出 AbortError。
 */
const originalFetch = globalThis.fetch;
globalThis.fetch = ((input: RequestInfo | URL, init?: RequestInit) => {
  const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  if (url.includes("api.iconify.design")) {
    return Promise.resolve(
      new Response(JSON.stringify({}), {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
    );
  }
  return originalFetch(input, init);
}) as typeof fetch;

enableAutoUnmount(afterEach);

beforeEach(() => {
  document.body.innerHTML = "";
  document.documentElement.className = "";
  document.documentElement.removeAttribute("style");
});
