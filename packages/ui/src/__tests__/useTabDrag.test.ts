import { describe, expect, it, vi } from "vite-plus/test";
import { computed } from "vue";
import type { TagTab } from "@tagtag/core";
import { useTabDrag } from "../components/tabs/useTabDrag";

const tabsData: TagTab[] = [
  { path: "/a", title: "A" },
  { path: "/b", title: "B" },
  { path: "/c", title: "C" },
];

function setup() {
  const reorder = vi.fn();
  const drag = useTabDrag({
    tabs: computed(() => tabsData),
    affixPath: computed(() => "/a"),
    reorder,
  });
  return { ...drag, reorder };
}

function mockEvent() {
  const preventDefault = vi.fn();
  const dataTransfer = { effectAllowed: "", dropEffect: "" };
  const event = { preventDefault, dataTransfer } as unknown as DragEvent;
  return { event, preventDefault, dataTransfer };
}

describe("useTabDrag", () => {
  it("固定标签不可作为拖拽起点", () => {
    const drag = setup();
    const { event } = mockEvent();

    drag.onDragStart(event, tabsData[0]!);

    expect(drag.dragIndex.value).toBeNull();
  });

  it("拖拽普通标签记录索引并设置 effectAllowed", () => {
    const drag = setup();
    const { event, dataTransfer } = mockEvent();

    drag.onDragStart(event, tabsData[1]!);

    expect(drag.dragIndex.value).toBe(1);
    expect(dataTransfer.effectAllowed).toBe("move");
  });

  it("未开始拖拽时 dragover 不拦截默认行为", () => {
    const drag = setup();
    const { event, preventDefault } = mockEvent();

    drag.onDragOver(event, tabsData[2]!);

    expect(preventDefault).not.toHaveBeenCalled();
    expect(drag.dropIndex.value).toBeNull();
  });

  it("拖拽中经过其他标签记录落点", () => {
    const drag = setup();
    const start = mockEvent();
    const over = mockEvent();

    drag.onDragStart(start.event, tabsData[1]!);
    drag.onDragOver(over.event, tabsData[2]!);

    expect(over.preventDefault).toHaveBeenCalled();
    expect(over.dataTransfer.dropEffect).toBe("move");
    expect(drag.dropIndex.value).toBe(2);

    drag.onDragOver(over.event, tabsData[2]!);
    expect(drag.dropIndex.value).toBe(2);
  });

  it("drop 触发 reorder 并复位", () => {
    const drag = setup();
    const start = mockEvent();
    const over = mockEvent();
    const drop = mockEvent();

    drag.onDragStart(start.event, tabsData[1]!);
    drag.onDragOver(over.event, tabsData[2]!);
    drag.onDrop(drop.event);

    expect(drop.preventDefault).toHaveBeenCalled();
    expect(drag.reorder).toHaveBeenCalledWith(1, 2);
    expect(drag.dragIndex.value).toBeNull();
    expect(drag.dropIndex.value).toBeNull();
  });

  it("缺少落点时 drop 不排序", () => {
    const drag = setup();
    const start = mockEvent();
    const drop = mockEvent();

    drag.onDragStart(start.event, tabsData[1]!);
    drag.onDrop(drop.event);

    expect(drag.reorder).not.toHaveBeenCalled();
  });

  it("dragend 复位拖拽状态", () => {
    const drag = setup();
    const start = mockEvent();

    drag.onDragStart(start.event, tabsData[1]!);
    drag.onDragEnd();

    expect(drag.dragIndex.value).toBeNull();
    expect(drag.dropIndex.value).toBeNull();
  });
});
