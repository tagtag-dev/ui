import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import UTree from "@nuxt/ui/components/Tree.vue";
import Tree from "../../components/data/Tree.vue";
import { uiConfig } from "../../config";
import { mountComponent, settle } from "../helpers/mount";

const items = [
  { label: "研发", value: "rd", children: [{ label: "前端", value: "fe" }] },
  { label: "运营", value: "ops" },
];

function treeItems(wrapper: ReturnType<typeof mountComponent>) {
  return wrapper.findAll('button[role="treeitem"]');
}

describe("Tree", () => {
  it("渲染顶层节点，子节点默认折叠", async () => {
    const wrapper = mountComponent(Tree, { props: { items } });
    await settle();

    expect(wrapper.text()).toContain("研发");
    expect(wrapper.text()).toContain("运营");
    expect(wrapper.text()).not.toContain("前端");
    expect(treeItems(wrapper)[0].attributes("aria-expanded")).toBe("false");
  });

  it("点击节点抛更新并展开子级", async () => {
    const wrapper = mountComponent(Tree, { props: { items } });
    await settle();

    await treeItems(wrapper)[0].trigger("click");
    await settle(2);

    expect(wrapper.emitted("update:modelValue")?.[0]).toEqual(["rd"]);
    expect(wrapper.emitted("update:expanded")?.[0]).toEqual([["rd"]]);
    expect(wrapper.text()).toContain("前端");
    expect(treeItems(wrapper)[0].attributes("aria-expanded")).toBe("true");
  });

  it("点击尾部展开箭头只切换展开态，不触发选中", async () => {
    const wrapper = mountComponent(Tree, { props: { items } });
    await settle();

    await treeItems(wrapper)[0].find('[data-slot="linkTrailing"]').trigger("click");
    await settle(2);

    expect(wrapper.emitted("update:modelValue")).toBeUndefined();
    expect(wrapper.emitted("update:expanded")?.at(-1)).toEqual([["rd"]]);
    expect(wrapper.text()).toContain("前端");
  });

  it("disabled 时点击不抛更新", async () => {
    const wrapper = mountComponent(Tree, { props: { items, disabled: true } });
    await settle();

    await treeItems(wrapper)[0].trigger("click");
    await settle(2);

    expect(wrapper.emitted("update:modelValue")).toBeUndefined();
    expect(wrapper.emitted("update:expanded")).toBeUndefined();
  });

  it("labelKey 读取自定义字段", async () => {
    const wrapper = mountComponent(Tree, {
      props: {
        items: [{ name: "组织架构", id: "org" }],
        labelKey: "name",
      },
    });
    await settle();

    expect(wrapper.text()).toContain("组织架构");
  });

  it("class 与 ui.root 合并到根节点", async () => {
    const wrapper = mountComponent(Tree, {
      props: { items, class: "tree-extra", ui: { root: "tree-ui" } },
    });
    await settle();

    const classes = wrapper.find('[data-slot="root"]').classes();
    expect(classes).toContain("tree-extra");
    expect(classes).toContain("tree-ui");
  });

  it("item-label 插槽覆盖节点标签", async () => {
    const wrapper = mountComponent(Tree, {
      props: { items },
      slots: { "item-label": '<span class="custom-label">自定义节点</span>' },
    });
    await settle();

    expect(wrapper.find(".custom-label").text()).toBe("自定义节点");
  });

  it("searchable 按关键字过滤、自动展开命中分支并显示空态", async () => {
    const wrapper = mountComponent(Tree, { props: { items, searchable: true } });
    await settle();

    const input = wrapper.get('[data-slot="search-input"]');
    expect(input.attributes("placeholder")).toBe(uiConfig.tree.searchPlaceholder);
    expect(input.attributes("aria-label")).toBe(uiConfig.tree.search);

    await input.setValue("前端");
    await settle(2);

    expect(wrapper.emitted("search")?.at(-1)).toEqual(["前端"]);
    expect(wrapper.text()).toContain("前端");
    expect(wrapper.text()).not.toContain("运营");
    expect(treeItems(wrapper)[0].attributes("aria-expanded")).toBe("true");

    await input.setValue("不存在的节点");
    await settle(1);
    expect(wrapper.find('[data-slot="empty"]').exists()).toBe(true);
    expect(wrapper.text()).toContain(uiConfig.tree.empty);
  });

  it("searchable 支持自定义占位文案", async () => {
    const wrapper = mountComponent(Tree, {
      props: { items, searchable: true, searchPlaceholder: "查找部门" },
    });
    await settle();

    expect(wrapper.get('[data-slot="search-input"]').attributes("placeholder")).toBe("查找部门");
  });

  it("checkable 渲染勾选框并启用多选", async () => {
    const wrapper = mountComponent(Tree, { props: { items, checkable: true } });
    await settle();

    const tree = wrapper.findComponent(UTree) as unknown as {
      props: (name: string) => unknown;
    };
    expect(tree.props("multiple")).toBe(true);
    const boxes = wrapper.findAll('[data-slot="checkbox"]');
    expect(boxes).toHaveLength(2);
    expect(boxes[0].classes()).toContain("border-default");

    await treeItems(wrapper)[0].trigger("click");
    await settle(2);

    const selected = wrapper.emitted("update:modelValue")?.at(-1)?.[0];
    expect(Array.isArray(selected)).toBe(true);
    expect(selected).toEqual(["rd"]);
    expect(wrapper.findAll('[data-slot="checkbox"]')[0].classes()).toContain("bg-primary");
  });

  it("loadData 在展开懒节点时加载子节点并替换加载占位", async () => {
    const lazyItems = [{ label: "总部", lazy: true }];
    const children = [{ label: "研发", value: "rd" }];
    let resolveLoad!: (value: typeof children) => void;
    const loadData = vi.fn(
      (_item: Record<string, unknown>) =>
        new Promise<typeof children>((resolve) => {
          resolveLoad = resolve;
        }),
    );
    const wrapper = mountComponent(Tree, { props: { items: lazyItems, loadData } });
    await settle();

    await treeItems(wrapper)[0].trigger("click");
    await settle(1);

    expect(loadData).toHaveBeenCalledTimes(1);
    expect(loadData.mock.calls[0]?.[0]).toMatchObject({ label: "总部", lazy: true });
    expect(wrapper.text()).toContain(uiConfig.tree.loading);

    resolveLoad(children);
    await settle(2);

    expect(wrapper.text()).toContain("研发");
    expect(wrapper.text()).not.toContain(uiConfig.tree.loading);
    expect(wrapper.emitted("load")?.at(-1)?.[1]).toEqual(children);
  });

  it("loadData 失败时抛出 load-error 并保留可重试节点", async () => {
    const lazyItems = [{ label: "总部", leaf: false }];
    const loadData = vi.fn().mockRejectedValue(new Error("加载失败"));
    const wrapper = mountComponent(Tree, { props: { items: lazyItems, loadData } });
    await settle();

    await treeItems(wrapper)[0].trigger("click");
    await settle(3);

    const error = wrapper.emitted("load-error")?.at(-1)?.[1];
    expect(error).toBeInstanceOf(Error);
    expect(wrapper.text()).toContain(uiConfig.tree.loading);
    expect(wrapper.text()).not.toContain("研发");
  });

  it("loadData 切换后丢弃上一数据源的迟到加载结果", async () => {
    const lazyItems = [{ label: "总部", lazy: true }];
    let resolveOld!: (value: Array<{ label: string }>) => void;
    const oldLoad = vi.fn(
      () =>
        new Promise<Array<{ label: string }>>((resolve) => {
          resolveOld = resolve;
        }),
    );
    const wrapper = mountComponent(Tree, { props: { items: lazyItems, loadData: oldLoad } });
    await settle();

    await treeItems(wrapper)[0].trigger("click");
    await settle(1);
    expect(oldLoad).toHaveBeenCalledTimes(1);

    await wrapper.setProps({ loadData: vi.fn(async () => [{ label: "新研发" }]) });
    await settle(1);

    resolveOld([{ label: "旧研发" }]);
    await settle(2);

    const loads = wrapper.emitted("load") ?? [];
    expect(loads.some(([, children]) => JSON.stringify(children).includes("旧研发"))).toBe(false);
    expect(wrapper.text()).not.toContain("旧研发");
  });

  it("loadData 切换后清空旧缓存并重新加载已展开的懒节点", async () => {
    const lazyItems = [{ label: "总部", lazy: true }];
    const oldLoad = vi.fn(async () => [{ label: "旧研发" }]);
    const newLoad = vi.fn(async () => [{ label: "新研发" }]);
    const wrapper = mountComponent(Tree, { props: { items: lazyItems, loadData: oldLoad } });
    await settle();

    await treeItems(wrapper)[0].trigger("click");
    await settle(3);
    expect(wrapper.text()).toContain("旧研发");

    await wrapper.setProps({ loadData: newLoad });
    await settle(3);

    expect(newLoad).toHaveBeenCalledTimes(1);
    expect(wrapper.text()).not.toContain("旧研发");
    expect(wrapper.text()).toContain("新研发");
  });

  it("卸载后丢弃在途的懒加载结果且不再抛 load", async () => {
    const lazyItems = [{ label: "总部", lazy: true }];
    let resolveLoad!: (value: Array<{ label: string }>) => void;
    const loadData = vi.fn(
      () =>
        new Promise<Array<{ label: string }>>((resolve) => {
          resolveLoad = resolve;
        }),
    );
    const wrapper = mountComponent(Tree, { props: { items: lazyItems, loadData } });
    await settle();

    await treeItems(wrapper)[0].trigger("click");
    await settle(1);
    expect(loadData).toHaveBeenCalledTimes(1);

    wrapper.unmount();
    resolveLoad([{ label: "研发" }]);
    await settle(3);

    expect(wrapper.emitted("load")).toBeUndefined();
  });

  it("切换 loadData 后立即卸载不再发起新加载", async () => {
    const lazyItems = [{ label: "总部", lazy: true }];
    const oldLoad = vi.fn(async () => [{ label: "旧研发" }]);
    const newLoad = vi.fn(async () => [{ label: "新研发" }]);
    const wrapper = mountComponent(Tree, { props: { items: lazyItems, loadData: oldLoad } });
    await settle();

    await treeItems(wrapper)[0].trigger("click");
    await settle(3);
    expect(wrapper.text()).toContain("旧研发");

    void wrapper.setProps({ loadData: newLoad });
    wrapper.unmount();
    await settle(3);

    expect(newLoad).not.toHaveBeenCalled();
    expect(
      (wrapper.emitted("load") ?? []).some(([, children]) =>
        JSON.stringify(children).includes("新研发"),
      ),
    ).toBe(false);
  });
});

describe("Tree 拖拽排序", () => {
  const dragItems = [
    { label: "研发", value: "rd" },
    { label: "运营", value: "ops" },
    { label: "财务", value: "fin" },
  ];

  function makeTransfer() {
    const store = new Map<string, string>();
    return {
      dropEffect: "none",
      effectAllowed: "none",
      setData: (key: string, value: string) => store.set(key, value),
      getData: (key: string) => store.get(key) ?? "",
    };
  }

  function dragEvent(type: string, clientY: number) {
    const event = new MouseEvent(type, { bubbles: true, cancelable: true, clientY });
    Object.defineProperty(event, "dataTransfer", { value: makeTransfer() });
    return event;
  }

  function element(wrapper: ReturnType<typeof mountComponent>, index: number): HTMLElement {
    return treeItems(wrapper)[index].element as HTMLElement;
  }

  async function startDrag(wrapper: ReturnType<typeof mountComponent>, index: number) {
    element(wrapper, index).dispatchEvent(dragEvent("dragstart", index * 40 + 20));
    await settle();
  }

  async function hover(wrapper: ReturnType<typeof mountComponent>, index: number, offset: number) {
    element(wrapper, index).dispatchEvent(dragEvent("dragover", index * 40 + offset));
    await settle();
  }

  async function drop(wrapper: ReturnType<typeof mountComponent>, index: number, offset: number) {
    element(wrapper, index).dispatchEvent(dragEvent("drop", index * 40 + offset));
    await settle();
  }

  beforeEach(() => {
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (
      this: HTMLElement,
    ) {
      const index = Number(this.dataset.index ?? 0);
      const top = index * 40;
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
    vi.restoreAllMocks();
  });

  function mountDraggable(
    props: Record<string, unknown> = {},
    treeItemsData: Array<Record<string, unknown>> = dragItems,
  ) {
    const wrapper = mountComponent(Tree, {
      props: { items: treeItemsData, draggable: true, ...props },
    });
    treeItems(wrapper).forEach((item, index) => {
      (item.element as HTMLElement).dataset.index = String(index);
    });
    return wrapper;
  }

  it("拖拽到目标前显示落点并抛出 drop / reorder", async () => {
    const wrapper = mountDraggable();
    await settle();
    treeItems(wrapper).forEach((item, index) => {
      (item.element as HTMLElement).dataset.index = String(index);
    });

    expect(element(wrapper, 0).getAttribute("draggable")).toBe("true");
    expect(element(wrapper, 0).classList.contains("cursor-grab")).toBe(true);

    await startDrag(wrapper, 1);
    expect(wrapper.emitted("drag-start")?.at(-1)).toEqual([dragItems[1]]);
    expect(element(wrapper, 1).getAttribute("data-dragging")).toBe("true");

    await hover(wrapper, 0, 2);
    expect(wrapper.find('[data-slot="drop-indicator"]').exists()).toBe(true);
    expect(wrapper.find('[data-slot="drop-indicator"]').classes()).toContain("rounded-full");
    expect(wrapper.emitted("drag-over")?.at(-1)).toEqual([dragItems[0], "before"]);

    await drop(wrapper, 0, 2);
    const reorder = wrapper.emitted("reorder")?.at(-1)?.[0] as typeof dragItems;
    expect(reorder.map((item) => item.label)).toEqual(["运营", "研发", "财务"]);
    const detail = wrapper.emitted("drop")?.at(-1)?.[0] as {
      item: { label: string };
      target: { label: string };
      position: string;
      items: typeof dragItems;
    };
    expect(detail.item.label).toBe("运营");
    expect(detail.target.label).toBe("研发");
    expect(detail.position).toBe("before");
    expect(detail.items).toBe(reorder);
    expect(wrapper.emitted("drag-end")).toHaveLength(1);
    expect(wrapper.find('[data-slot="drop-indicator"]').exists()).toBe(false);
  });

  it("拖拽到目标内部时生成子节点", async () => {
    const wrapper = mountDraggable();
    await settle();
    treeItems(wrapper).forEach((item, index) => {
      (item.element as HTMLElement).dataset.index = String(index);
    });

    await startDrag(wrapper, 2);
    await hover(wrapper, 0, 20);
    expect(wrapper.find('[data-slot="drop-indicator"]').classes()).toContain("border-primary");

    await drop(wrapper, 0, 20);
    const reorder = wrapper.emitted("reorder")?.at(-1)?.[0] as Array<{
      label: string;
      children?: Array<{ label: string }>;
    }>;
    expect(reorder.map((item) => item.label)).toEqual(["研发", "运营"]);
    expect(reorder[0].children?.map((item) => item.label)).toEqual(["财务"]);
  });

  it("拖拽到目标后方抛出 after 位置", async () => {
    const wrapper = mountDraggable();
    await settle();
    treeItems(wrapper).forEach((item, index) => {
      (item.element as HTMLElement).dataset.index = String(index);
    });

    await startDrag(wrapper, 0);
    await hover(wrapper, 1, 38);
    expect(wrapper.emitted("drag-over")?.at(-1)).toEqual([dragItems[1], "after"]);
    await drop(wrapper, 1, 38);

    const reorder = wrapper.emitted("reorder")?.at(-1)?.[0] as typeof dragItems;
    expect(reorder.map((item) => item.label)).toEqual(["运营", "研发", "财务"]);
  });

  it("canDrop 返回 false 时禁止放置", async () => {
    const canDrop = vi.fn(() => false);
    const wrapper = mountDraggable({ canDrop });
    await settle();
    treeItems(wrapper).forEach((item, index) => {
      (item.element as HTMLElement).dataset.index = String(index);
    });

    await startDrag(wrapper, 1);
    await hover(wrapper, 0, 2);

    expect(canDrop).toHaveBeenCalledWith({
      item: dragItems[1],
      target: dragItems[0],
      position: "before",
    });
    expect(wrapper.find('[data-slot="drop-indicator"]').exists()).toBe(false);
    expect(wrapper.emitted("drag-over")).toBeUndefined();

    await drop(wrapper, 0, 2);
    expect(wrapper.emitted("reorder")).toBeUndefined();
    expect(wrapper.emitted("drop")).toBeUndefined();

    element(wrapper, 1).dispatchEvent(dragEvent("dragend", 60));
    await settle();
    expect(wrapper.emitted("drag-end")).toHaveLength(1);
  });

  it("禁止拖到自身或后代节点", async () => {
    const nested = [
      { label: "研发", children: [{ label: "前端", value: "fe" }] },
      { label: "运营", value: "ops" },
    ];
    const wrapper = mountDraggable({ expanded: ["研发"] }, nested);
    await settle();
    treeItems(wrapper).forEach((item, index) => {
      (item.element as HTMLElement).dataset.index = String(index);
    });
    expect(treeItems(wrapper)).toHaveLength(3);

    await startDrag(wrapper, 0);
    await hover(wrapper, 0, 20);
    expect(wrapper.find('[data-slot="drop-indicator"]').exists()).toBe(false);

    await hover(wrapper, 1, 20);
    expect(wrapper.find('[data-slot="drop-indicator"]').exists()).toBe(false);
    expect(wrapper.emitted("drag-over")).toBeUndefined();

    await hover(wrapper, 2, 2);
    expect(wrapper.find('[data-slot="drop-indicator"]').exists()).toBe(true);
    expect(wrapper.emitted("drag-over")?.at(-1)?.[0]).toEqual({ label: "运营", value: "ops" });
  });

  it("禁用节点不可拖拽也不可作为放置目标", async () => {
    const disabledItems = [
      { label: "研发", value: "rd" },
      { label: "运营", value: "ops", disabled: true },
    ];
    const wrapper = mountDraggable({}, disabledItems);
    await settle();
    treeItems(wrapper).forEach((item, index) => {
      (item.element as HTMLElement).dataset.index = String(index);
    });

    expect(element(wrapper, 0).getAttribute("draggable")).toBe("true");
    expect(element(wrapper, 1).hasAttribute("draggable")).toBe(false);
    expect(element(wrapper, 1).classList.contains("cursor-grab")).toBe(false);

    element(wrapper, 1).dispatchEvent(dragEvent("dragstart", 60));
    await settle();
    expect(wrapper.emitted("drag-start")).toBeUndefined();

    await startDrag(wrapper, 0);
    await hover(wrapper, 1, 20);
    expect(wrapper.find('[data-slot="drop-indicator"]').exists()).toBe(false);
    expect(wrapper.emitted("drag-over")).toBeUndefined();
  });

  it("draggable 关闭时不同步拖拽属性且不响应拖拽", async () => {
    const wrapper = mountComponent(Tree, { props: { items: dragItems } });
    await settle();

    expect(element(wrapper, 0).hasAttribute("draggable")).toBe(false);
    element(wrapper, 0).dispatchEvent(dragEvent("dragstart", 20));
    await settle();
    expect(wrapper.emitted("drag-start")).toBeUndefined();

    await wrapper.setProps({ draggable: true });
    await settle();
    expect(element(wrapper, 0).getAttribute("draggable")).toBe("true");

    await wrapper.setProps({ draggable: false });
    await settle();
    expect(element(wrapper, 0).hasAttribute("draggable")).toBe(false);
    expect(element(wrapper, 0).classList.contains("cursor-grab")).toBe(false);
  });

  it("dragend 清理落点并抛出 drag-end", async () => {
    const wrapper = mountDraggable();
    await settle();
    treeItems(wrapper).forEach((item, index) => {
      (item.element as HTMLElement).dataset.index = String(index);
    });

    await startDrag(wrapper, 1);
    await hover(wrapper, 0, 2);
    expect(wrapper.find('[data-slot="drop-indicator"]').exists()).toBe(true);

    element(wrapper, 1).dispatchEvent(dragEvent("dragend", 60));
    await settle();

    expect(wrapper.find('[data-slot="drop-indicator"]').exists()).toBe(false);
    expect(element(wrapper, 1).hasAttribute("data-dragging")).toBe(false);
    expect(wrapper.emitted("drag-end")).toHaveLength(1);
  });

  it("虚拟化只渲染部分行时仍按节点键映射拖拽目标", async () => {
    const wrapper = mountDraggable();
    await settle();
    treeItems(wrapper).forEach((item, index) => {
      (item.element as HTMLElement).dataset.index = String(index);
    });

    // 模拟虚拟化：首行滚出视口后 DOM 中只剩后两行
    treeItems(wrapper)[0].element.remove();
    const remaining = treeItems(wrapper);
    expect(remaining).toHaveLength(2);

    (remaining[0].element as HTMLElement).dispatchEvent(dragEvent("dragstart", 60));
    await settle();
    expect(wrapper.emitted("drag-start")?.at(-1)).toEqual([dragItems[1]]);

    (remaining[1].element as HTMLElement).dispatchEvent(dragEvent("dragover", 82));
    await settle();
    expect(wrapper.emitted("drag-over")?.at(-1)).toEqual([dragItems[2], "before"]);
  });
});
