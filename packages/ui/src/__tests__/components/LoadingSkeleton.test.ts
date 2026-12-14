import { describe, expect, it } from "vite-plus/test";
import LoadingSkeleton from "../../components/ui/LoadingSkeleton.vue";
import { uiConfig } from "../../config";
import { mountComponent } from "../helpers/mount";

function mountSkeleton(props: Record<string, unknown> = {}) {
  return mountComponent(LoadingSkeleton, { props });
}

function pulseCount(wrapper: ReturnType<typeof mountSkeleton>): number {
  return wrapper.findAll('[class*="animate-pulse"]').length;
}

describe("LoadingSkeleton", () => {
  it("默认渲染表格骨架与读屏文案", () => {
    const wrapper = mountSkeleton();
    const root = wrapper.find('[data-slot="root"]');

    expect(root.attributes("role")).toBe("status");
    expect(root.attributes("aria-live")).toBe("polite");
    expect(root.attributes("aria-busy")).toBe("true");
    expect(wrapper.text()).toContain(uiConfig.skeleton.loading);
    expect(pulseCount(wrapper)).toBe(1 + 4 * 4);
  });

  it("stats / cards / detail / list 变体骨架数量随行数变化", () => {
    expect(pulseCount(mountSkeleton({ variant: "stats", rows: 2 }))).toBe(2 * 3);
    expect(pulseCount(mountSkeleton({ variant: "cards", rows: 3 }))).toBe(3 * 3);
    expect(pulseCount(mountSkeleton({ variant: "detail", rows: 1 }))).toBe(3 * 2);
    expect(pulseCount(mountSkeleton({ variant: "list", rows: 2 }))).toBe(2 * 2);
  });

  it("自定义文案覆盖默认读屏文本", () => {
    const wrapper = mountSkeleton({ label: "正在加载订单" });

    expect(wrapper.text()).toContain("正在加载订单");
    expect(wrapper.text()).not.toContain(uiConfig.skeleton.loading);
  });

  it("ui 与 class 合并到根节点", () => {
    const wrapper = mountSkeleton({ ui: { root: "custom-skeleton" }, class: "extra-skeleton" });

    expect(wrapper.classes()).toContain("custom-skeleton");
    expect(wrapper.classes()).toContain("extra-skeleton");
  });
});
