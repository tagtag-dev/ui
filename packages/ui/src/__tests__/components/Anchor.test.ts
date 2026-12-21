import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import Anchor from "../../components/nav/Anchor.vue";
import { anchorKey, flattenAnchorItems, resolveActiveAnchor } from "../../components/nav/anchor";
import { mountComponent, settle } from "../helpers/mount";
import type { AnchorItem } from "../../ui";

const tops: Record<string, number> = {};

function section(id: string, top: number): HTMLElement {
  tops[id] = top;
  const element = document.createElement("section");
  element.id = id;
  document.body.appendChild(element);
  return element;
}

beforeEach(() => {
  for (const key of Object.keys(tops)) delete tops[key];
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    callback(0);
    return 0;
  });
  vi.stubGlobal("cancelAnimationFrame", () => {});
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (
    this: HTMLElement,
  ) {
    const top = this.id ? (tops[this.id] ?? 0) : 100;
    return {
      top,
      left: 0,
      width: 200,
      height: 40,
      bottom: top + 40,
      right: 200,
      x: 0,
      y: top,
      toJSON: () => ({}),
    } as DOMRect;
  });
});

afterEach(() => {
  document.body.innerHTML = "";
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const items: AnchorItem[] = [
  { title: "概述", href: "#sec-a" },
  {
    title: "详情",
    href: "#sec-b",
    children: [{ title: "子节", href: "#sec-c" }],
  },
];

describe("Anchor", () => {
  it("anchor helpers 计算 key、展开层级并判定激活项", () => {
    expect(anchorKey({ title: "A", href: "#a" })).toBe("#a");
    expect(anchorKey({ title: "A", href: "#a", key: "k" })).toBe("k");

    const flat = flattenAnchorItems(items);
    expect(flat.map((entry) => [entry.key, entry.depth])).toEqual([
      ["#sec-a", 0],
      ["#sec-b", 0],
      ["#sec-c", 1],
    ]);

    expect(
      resolveActiveAnchor(
        [
          { key: "a", top: 100 },
          { key: "b", top: 300 },
        ],
        0,
      ),
    ).toBe("a");
    expect(
      resolveActiveAnchor(
        [
          { key: "a", top: -50 },
          { key: "b", top: 10 },
        ],
        16,
      ),
    ).toBe("b");
    expect(resolveActiveAnchor([], 0)).toBeUndefined();
  });

  it("按滚动位置高亮激活锚点并抛出 change", async () => {
    section("sec-a", 200);
    section("sec-b", 600);
    section("sec-c", 900);

    const wrapper = mountComponent(Anchor, { props: { items } });
    await settle();

    const links = wrapper.findAll('[data-slot="link"]');
    expect(links).toHaveLength(3);
    expect(links[0].attributes("data-active")).toBe("true");
    expect(links[0].attributes("aria-current")).toBe("true");
    expect(links[2].attributes("style")).toContain("padding-left: 20px");
    expect(wrapper.emitted("change")?.at(-1)).toEqual(["#sec-a", items[0]]);

    tops["sec-a"] = -300;
    tops["sec-b"] = -10;
    window.dispatchEvent(new Event("scroll"));
    await settle();

    expect(wrapper.findAll('[data-slot="link"]')[1].attributes("data-active")).toBe("true");
    expect(wrapper.emitted("change")?.at(-1)).toEqual(["#sec-b", items[1]]);
  });

  it("点击条目定位目标并支持禁用项", async () => {
    const target = section("sec-b", 100);
    const scrollIntoView = vi.fn();
    target.scrollIntoView = scrollIntoView;

    const wrapper = mountComponent(Anchor, {
      props: {
        items: [
          { title: "跳转", href: "#sec-b" },
          { title: "禁用", href: "#sec-b", disabled: true },
        ],
      },
    });
    await settle();

    const [first, disabled] = wrapper.findAll('[data-slot="link"]');
    await first.trigger("click");
    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: "smooth", block: "start" });
    expect(wrapper.emitted("change")?.at(-1)).toEqual([
      "#sec-b",
      { title: "跳转", href: "#sec-b" },
    ]);

    const before = wrapper.emitted("change")?.length;
    await disabled.trigger("click");
    expect(disabled.attributes("aria-disabled")).toBe("true");
    expect(wrapper.emitted("change")?.length).toBe(before);
  });

  it("支持自定义滚动容器与自定义定位行为", async () => {
    section("sec-a", -100);
    section("sec-b", 60);
    const container = document.createElement("div");
    container.id = "anchor-scroller";
    document.body.appendChild(container);
    tops["anchor-scroller"] = 50;

    const custom = vi.fn();

    const wrapper = mountComponent(Anchor, {
      props: {
        items: [
          { title: "A", href: "#sec-a" },
          { title: "B", href: "#sec-b" },
        ],
        target: "#anchor-scroller",
        offsetTop: 12,
        scrollIntoView: custom,
      },
    });
    await settle();

    expect(wrapper.findAll('[data-slot="link"]')[1].attributes("data-active")).toBe("true");

    await wrapper.findAll('[data-slot="link"]')[1].trigger("click");
    expect(custom).toHaveBeenCalledWith(document.querySelector("#sec-b"));

    container.dispatchEvent(new Event("scroll"));
    await settle();
    expect(wrapper.findAll('[data-slot="link"]')[1].attributes("data-active")).toBe("true");

    const direct = mountComponent(Anchor, {
      props: {
        items: [{ title: "A", href: "#sec-a" }],
        target: container,
        affix: true,
        ui: { root: "anchor-ui" },
        class: "anchor-extra",
      },
    });
    await settle();
    const root = direct.find('[data-slot="root"]');
    expect(root.classes()).toContain("sticky");
    expect(root.classes()).toContain("anchor-ui");
    expect(root.classes()).toContain("anchor-extra");
  });

  it("目标不存在或缺少 scrollIntoView 时安全跳过", async () => {
    const wrapper = mountComponent(Anchor, {
      props: { items: [{ title: "缺失", href: "#missing" }] },
    });
    await settle();
    await wrapper.find('[data-slot="link"]').trigger("click");
    expect(wrapper.emitted("change")).toBeUndefined();
  });

  it("当前激活项被禁用后清除激活状态", async () => {
    section("sec-a", 200);
    const wrapper = mountComponent(Anchor, {
      props: { items: [{ title: "A", href: "#sec-a" }] },
    });
    await settle();
    expect(wrapper.findAll('[data-slot="link"]')[0].attributes("data-active")).toBe("true");

    await wrapper.setProps({ items: [{ title: "A", href: "#sec-a", disabled: true }] });
    await settle();
    expect(wrapper.findAll('[data-slot="link"]')[0].attributes("data-active")).toBe("false");
  });

  it("Invalid selectors and non-finite offsets stay safe", async () => {
    section("123", 0);
    const wrapper = mountComponent(Anchor, {
      props: {
        offsetTop: Number.NaN,
        items: [
          { title: "坏选择器", href: "[broken" },
          { title: "数字 id", href: "#123" },
        ],
      },
    });
    await settle();

    const links = wrapper.findAll('[data-slot="link"]');
    expect(links).toHaveLength(2);
    expect(links[1].attributes("data-active")).toBe("true");
    const emittedCount = wrapper.emitted("change")?.length ?? 0;
    await links[0].trigger("click");
    expect(wrapper.emitted("change")?.length ?? 0).toBe(emittedCount);
    await links[1].trigger("click");
    expect(wrapper.emitted("change")?.at(-1)?.[0]).toBe("#123");
  });
});
