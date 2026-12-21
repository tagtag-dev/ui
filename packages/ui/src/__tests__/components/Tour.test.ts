import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import Tour from "../../components/feedback/Tour.vue";
import type { TourStep } from "../../ui";
import { findBodyButton, mountComponent, settle } from "../helpers/mount";

const originalWidth = window.innerWidth;
const originalHeight = window.innerHeight;

function setViewport(width: number, height: number): void {
  Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
  Object.defineProperty(window, "innerHeight", { configurable: true, value: height });
}

function createTarget(
  id: string,
  rect: { left: number; top: number; width: number; height: number },
): HTMLElement {
  const element = document.createElement("div");
  element.id = id;
  element.getBoundingClientRect = () =>
    ({
      left: rect.left,
      top: rect.top,
      width: rect.width,
      height: rect.height,
      right: rect.left + rect.width,
      bottom: rect.top + rect.height,
      x: rect.left,
      y: rect.top,
      toJSON: () => ({}),
    }) as DOMRect;
  document.body.appendChild(element);
  return element;
}

function card(): HTMLElement {
  return document.body.querySelector('[data-slot="card"]') as HTMLElement;
}

beforeEach(() => {
  setViewport(1000, 768);
});

afterEach(() => {
  setViewport(originalWidth, originalHeight);
});

describe("Tour", () => {
  it("current 为 NaN 时回退第一步并正常渲染", async () => {
    const wrapper = mountComponent(Tour, {
      props: {
        open: true,
        current: Number.NaN,
        steps: [{ title: "第一步" }, { title: "第二步" }],
      },
    });
    await settle();

    expect(card().textContent).toContain("第一步");
    expect(card().textContent).toContain("1 / 2");
    wrapper.unmount();
  });

  it("非法选择器目标不抛错并按居中回退", async () => {
    const wrapper = mountComponent(Tour, {
      props: {
        open: true,
        current: 0,
        steps: [{ target: "#123", title: "无效目标" }],
      },
    });
    await settle();

    const cardEl = card();
    expect(cardEl.textContent).toContain("无效目标");
    expect(cardEl.dataset.placement).toBe("center");
    wrapper.unmount();
  });

  it("打开后高亮目标并按方位定位卡片", async () => {
    createTarget("tour-target", { left: 300, top: 100, width: 80, height: 32 });
    const wrapper = mountComponent(Tour, {
      props: {
        open: true,
        current: 0,
        steps: [{ target: "#tour-target", title: "第一步", description: "说明文字" }],
      },
    });
    await settle();

    const cardEl = card();
    expect(cardEl.textContent).toContain("第一步");
    expect(cardEl.textContent).toContain("说明文字");
    expect(cardEl.textContent).toContain("1 / 1");
    expect(cardEl.style.top).toBe("144px");
    expect(cardEl.style.left).toBe("180px");
    expect(cardEl.dataset.placement).toBe("bottom");
    expect(cardEl.getAttribute("role")).toBe("dialog");
    expect(cardEl.getAttribute("aria-label")).toBe("第一步");
    expect(document.body.querySelector('[data-slot="highlight"]')).toBeTruthy();
    expect(document.body.querySelector('[data-slot="mask"]')).toBeFalsy();
    expect(wrapper.emitted("close")).toBeUndefined();
  });

  it("缺少目标时居中展示并渲染遮罩，mask=false 时隐藏遮罩", async () => {
    const wrapper = mountComponent(Tour, {
      props: {
        open: true,
        current: 0,
        steps: [{ title: "居中步骤" }],
      },
    });
    await settle();

    expect(card().style.top).toBe("304px");
    expect(card().style.left).toBe("340px");
    expect(card().dataset.placement).toBe("center");
    expect(document.body.querySelector('[data-slot="mask"]')).toBeTruthy();
    expect(document.body.querySelector('[data-slot="highlight"]')).toBeFalsy();

    await wrapper.setProps({ mask: false });
    await settle();
    expect(document.body.querySelector('[data-slot="mask"]')).toBeFalsy();
  });

  it("支持函数目标，找不到目标时回退居中", async () => {
    const target = createTarget("tour-fn", { left: 300, top: 100, width: 80, height: 32 });
    const wrapper = mountComponent(Tour, {
      props: {
        open: true,
        current: 0,
        steps: [{ target: () => target, title: "函数目标" }],
      },
    });
    await settle();
    expect(card().dataset.placement).toBe("bottom");

    await wrapper.setProps({
      steps: [{ target: "#missing-target", title: "缺失目标" }],
    });
    await settle();
    expect(card().dataset.placement).toBe("center");
    expect(card().textContent).toContain("缺失目标");
  });

  it("下一步 / 上一步 / 完成触发对应事件", async () => {
    const steps: TourStep[] = [{ title: "第一步" }, { title: "第二步", description: "最后一步" }];
    const wrapper = mountComponent(Tour, {
      props: { open: true, current: 0, steps },
    });
    await settle();

    expect(findBodyButton("上一步")).toBeUndefined();
    findBodyButton("下一步")?.click();
    await settle();
    expect(wrapper.emitted("update:current")?.[0]).toEqual([1]);
    expect(wrapper.emitted("change")?.[0]?.[0]).toBe(1);
    expect(wrapper.emitted("change")?.[0]?.[1]).toMatchObject({ title: "第二步" });

    await wrapper.setProps({ current: 1 });
    await settle();
    expect(card().textContent).toContain("2 / 2");
    expect(findBodyButton("下一步")).toBeUndefined();

    findBodyButton("上一步")?.click();
    await settle();
    expect(wrapper.emitted("update:current")?.[1]).toEqual([0]);

    findBodyButton("下一步")?.click();
    await settle();
    findBodyButton("完成")?.click();
    await settle();
    expect(wrapper.emitted("finish")).toHaveLength(1);
    expect(wrapper.emitted("update:open")?.[0]).toEqual([false]);
    expect(wrapper.emitted("close")?.[0]).toEqual(["finish"]);
    await wrapper.setProps({ open: false });
    await settle();
    expect(card()).toBeNull();
  });

  it("最后一步点击主按钮直接完成", async () => {
    const wrapper = mountComponent(Tour, {
      props: { open: true, current: 0, steps: [{ title: "唯一步骤" }] },
    });
    await settle();
    findBodyButton("完成")?.click();
    await settle();
    expect(wrapper.emitted("finish")).toHaveLength(1);
    expect(wrapper.emitted("close")?.[0]).toEqual(["finish"]);
  });

  it("跳过按钮触发 skip 并关闭", async () => {
    const wrapper = mountComponent(Tour, {
      props: {
        open: true,
        current: 0,
        steps: [{ title: "第一步" }, { title: "第二步" }],
      },
    });
    await settle();
    findBodyButton("跳过")?.click();
    await settle();
    expect(wrapper.emitted("skip")).toHaveLength(1);
    expect(wrapper.emitted("update:open")?.[0]).toEqual([false]);
    expect(wrapper.emitted("close")?.[0]).toEqual(["skip"]);
  });

  it("beforeNext 支持异步守卫：返回 false 或抛错时停留在当前步，通过后前进", async () => {
    const beforeNext = vi
      .fn<() => Promise<boolean>>()
      .mockResolvedValueOnce(false)
      .mockRejectedValueOnce(new Error("nope"))
      .mockResolvedValueOnce(true);
    const wrapper = mountComponent(Tour, {
      props: {
        open: true,
        current: 0,
        steps: [{ title: "第一步", beforeNext }, { title: "第二步" }],
      },
    });
    await settle();

    findBodyButton("下一步")?.click();
    await settle(3);
    expect(beforeNext).toHaveBeenCalledTimes(1);
    expect(wrapper.emitted("change")).toBeUndefined();
    expect(wrapper.emitted("update:current")).toBeUndefined();

    findBodyButton("下一步")?.click();
    await settle(3);
    expect(beforeNext).toHaveBeenCalledTimes(2);
    expect(wrapper.emitted("change")).toBeUndefined();

    findBodyButton("下一步")?.click();
    await settle(3);
    expect(beforeNext).toHaveBeenCalledTimes(3);
    expect(wrapper.emitted("change")?.[0]?.[0]).toBe(1);
    expect(wrapper.emitted("update:current")?.[0]).toEqual([1]);
  });

  it("关闭后异步守卫返回不推进步骤", async () => {
    let resolveGuard!: (value: boolean) => void;
    const beforeNext = vi.fn(
      () =>
        new Promise<boolean>((resolve) => {
          resolveGuard = resolve;
        }),
    );
    const wrapper = mountComponent(Tour, {
      props: {
        open: true,
        current: 0,
        steps: [{ title: "第一步", beforeNext }, { title: "第二步" }],
      },
    });
    await settle();

    findBodyButton("下一步")?.click();
    await settle();
    await wrapper.setProps({ open: false });
    await settle();
    resolveGuard(true);
    await settle(3);

    expect(wrapper.emitted("update:current")).toBeUndefined();
    expect(wrapper.emitted("change")).toBeUndefined();
  });

  it("关闭后重新打开时旧的异步守卫不推进新会话", async () => {
    let resolveGuard!: (value: boolean) => void;
    const beforeNext = vi.fn(
      () =>
        new Promise<boolean>((resolve) => {
          resolveGuard = resolve;
        }),
    );
    const wrapper = mountComponent(Tour, {
      props: {
        open: true,
        current: 0,
        steps: [{ title: "第一步", beforeNext }, { title: "第二步" }],
      },
    });
    await settle();

    findBodyButton("下一步")?.click();
    await settle();
    await wrapper.setProps({ open: false });
    await settle();
    await wrapper.setProps({ open: true });
    await settle();
    resolveGuard(true);
    await settle(3);

    expect(wrapper.emitted("update:current")).toBeUndefined();
    expect(wrapper.emitted("change")).toBeUndefined();
  });

  it("点击遮罩关闭并受 closeOnOverlay 控制", async () => {
    const wrapper = mountComponent(Tour, {
      props: { open: true, current: 0, steps: [{ title: "步骤" }] },
    });
    await settle();
    const overlay = document.body.querySelector('[data-slot="overlay"]') as HTMLElement;
    overlay.click();
    await settle();
    expect(wrapper.emitted("close")?.[0]).toEqual(["overlay"]);
    expect(wrapper.emitted("update:open")?.[0]).toEqual([false]);

    const blocked = mountComponent(Tour, {
      props: {
        open: true,
        current: 0,
        closeOnOverlay: false,
        steps: [{ title: "步骤" }],
      },
    });
    await settle();
    (document.body.querySelector('[data-slot="overlay"]') as HTMLElement).click();
    await settle();
    expect(blocked.emitted("close")).toBeUndefined();
  });

  it("键盘支持 Esc 关闭与左右方向键切换，输入框内不劫持方向键", async () => {
    const wrapper = mountComponent(Tour, {
      props: {
        open: true,
        current: 0,
        steps: [{ title: "第一步" }, { title: "第二步" }],
      },
    });
    await settle();

    window.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight" }));
    await settle();
    expect(wrapper.emitted("update:current")?.[0]).toEqual([1]);

    await wrapper.setProps({ current: 1 });
    await settle();
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft" }));
    await settle();
    expect(wrapper.emitted("update:current")?.[1]).toEqual([0]);

    const input = document.createElement("input");
    document.body.appendChild(input);
    const event = new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true });
    Object.defineProperty(event, "target", { value: input });
    window.dispatchEvent(event);
    await settle();
    expect(wrapper.emitted("update:current")).toHaveLength(2);

    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    await settle();
    expect(wrapper.emitted("close")?.[0]).toEqual(["escape"]);
    expect(wrapper.emitted("update:open")?.[0]).toEqual([false]);
  });

  it("closeOnEsc=false 时 Esc 不关闭", async () => {
    const wrapper = mountComponent(Tour, {
      props: {
        open: true,
        current: 0,
        closeOnEsc: false,
        steps: [{ title: "步骤" }],
      },
    });
    await settle();
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    await settle();
    expect(wrapper.emitted("close")).toBeUndefined();
  });

  it("关闭按钮触发 action 原因，支持标题 / 描述 / 页脚插槽与自定义文案", async () => {
    const wrapper = mountComponent(Tour, {
      props: {
        open: true,
        current: 0,
        nextLabel: "继续",
        prevLabel: "返回",
        finishLabel: "结束",
        skipLabel: "略过",
        steps: [{ title: "步骤标题", description: "步骤描述" }, { title: "下一步" }],
      },
      slots: {
        title: '<span class="custom-title">自定义标题</span>',
        description: '<span class="custom-desc">自定义描述</span>',
        footer: '<button class="custom-footer" type="button">自定义页脚</button>',
      },
    });
    await settle();

    const cardEl = card();
    expect(cardEl.querySelector(".custom-title")?.textContent).toBe("自定义标题");
    expect(cardEl.querySelector(".custom-desc")?.textContent).toBe("自定义描述");
    expect(cardEl.querySelector(".custom-footer")?.textContent).toBe("自定义页脚");
    expect(cardEl.textContent).toContain("略过");

    const closeButton = cardEl.querySelector(
      `button[aria-label="${"关闭引导"}"]`,
    ) as HTMLButtonElement;
    closeButton.click();
    await settle();
    expect(wrapper.emitted("close")?.[0]).toEqual(["action"]);
  });

  it("单步时不显示跳过，步骤变化会重新定位并抛 change", async () => {
    createTarget("tour-a", { left: 300, top: 100, width: 80, height: 32 });
    createTarget("tour-b", { left: 100, top: 200, width: 100, height: 40 });
    const steps: TourStep[] = [
      { target: "#tour-a", title: "A", placement: "bottom" },
      { target: "#tour-b", title: "B", placement: "right" },
    ];
    const wrapper = mountComponent(Tour, {
      props: { open: true, current: 0, steps: [{ title: "单步" }] },
    });
    await settle();
    expect(findBodyButton("跳过")).toBeUndefined();

    await wrapper.setProps({ steps });
    await settle();
    expect(card().style.top).toBe("144px");
    expect(card().style.left).toBe("180px");

    await wrapper.setProps({ current: 1 });
    await settle();
    expect(card().style.top).toBe("140px");
    expect(card().style.left).toBe("212px");
    expect(card().dataset.placement).toBe("right");
  });
});
