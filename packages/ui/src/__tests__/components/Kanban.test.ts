import { describe, expect, it } from "vite-plus/test";
import { nextTick } from "vue";
import Kanban from "../../components/data/Kanban.vue";
import type { KanbanColumn } from "../../ui";
import { mountComponent, settle } from "../helpers/mount";

function makeColumns(): KanbanColumn[] {
  return [
    {
      id: "todo",
      title: "待处理",
      items: [
        { id: "a", title: "审批流分析", description: "整理审批节点", tags: ["高优"] },
        { id: "b", title: "报表中心" },
      ],
    },
    {
      id: "done",
      title: "已完成",
      items: [{ id: "c", title: "消息聚合" }],
    },
  ];
}

describe("Kanban", () => {
  it("渲染列标题、计数与卡片内容", () => {
    const wrapper = mountComponent(Kanban, { props: { columns: makeColumns() } });
    const columns = wrapper.findAll('[data-slot="column"]');
    expect(columns).toHaveLength(2);
    expect(columns[0]!.text()).toContain("待处理");
    expect(columns[0]!.text()).toContain("审批流分析");
    expect(columns[0]!.text()).toContain("高优");
    expect(columns[1]!.text()).toContain("消息聚合");
    expect(wrapper.findAll('[data-slot="card"]')).toHaveLength(3);
  });

  it("空列展示空态文案", () => {
    const wrapper = mountComponent(Kanban, {
      props: { columns: [{ id: "empty", title: "空列", items: [] }] },
    });
    expect(wrapper.find('[data-slot="empty"]').exists()).toBe(true);
  });

  it("跨列拖拽后抛出 move 与 update:columns", async () => {
    const wrapper = mountComponent(Kanban, { props: { columns: makeColumns() } });
    const card = wrapper.find('[data-card="a"]');
    const targetColumn = wrapper.find('[data-column="done"] [data-slot="list"]');

    await card.trigger("dragstart");
    await targetColumn.trigger("dragover");
    expect(wrapper.find('[data-column="done"]').classes()).toContain("ring-inset");
    await targetColumn.trigger("drop");
    await nextTick();

    expect(wrapper.emitted("move")?.at(-1)).toEqual([
      {
        item: expect.objectContaining({ id: "a", title: "审批流分析" }),
        from: "todo",
        to: "done",
        index: 1,
      },
    ]);
    const next = wrapper.emitted("update:columns")?.at(-1)?.[0] as KanbanColumn[];
    expect(next[0]!.items.map((item) => item.id)).toEqual(["b"]);
    expect(next[1]!.items.map((item) => item.id)).toEqual(["c", "a"]);
  });

  it("拖到目标卡片上时按卡片下标插入", async () => {
    const wrapper = mountComponent(Kanban, { props: { columns: makeColumns() } });
    const card = wrapper.find('[data-card="a"]');
    const targetCard = wrapper.find('[data-card="c"]');

    await card.trigger("dragstart");
    await targetCard.trigger("dragover");
    await targetCard.trigger("drop");
    await nextTick();

    const next = wrapper.emitted("update:columns")?.at(-1)?.[0] as KanbanColumn[];
    expect(next[1]!.items.map((item) => item.id)).toEqual(["a", "c"]);
    expect(wrapper.emitted("move")?.at(-1)?.[0]).toMatchObject({
      from: "todo",
      to: "done",
      index: 0,
    });
  });

  it("同列内拖拽调整顺序", async () => {
    const wrapper = mountComponent(Kanban, { props: { columns: makeColumns() } });
    const card = wrapper.find('[data-card="a"]');
    const targetCard = wrapper.find('[data-card="b"]');

    await card.trigger("dragstart");
    await targetCard.trigger("dragover");
    await targetCard.trigger("drop");
    await nextTick();

    const next = wrapper.emitted("update:columns")?.at(-1)?.[0] as KanbanColumn[];
    expect(next[0]!.items.map((item) => item.id)).toEqual(["b", "a"]);
  });

  it("目标列达到 limit 时拒绝拖入", async () => {
    const columns = makeColumns();
    columns[1]!.limit = 1;
    const wrapper = mountComponent(Kanban, { props: { columns } });
    const card = wrapper.find('[data-card="a"]');
    const targetColumn = wrapper.find('[data-column="done"] [data-slot="list"]');

    await card.trigger("dragstart");
    await targetColumn.trigger("dragover");
    await targetColumn.trigger("drop");
    await settle(1);

    expect(wrapper.emitted("move")).toBeUndefined();
    expect(wrapper.emitted("update:columns")).toBeUndefined();
  });

  it("disabled 时卡片不可拖拽", async () => {
    const wrapper = mountComponent(Kanban, {
      props: { columns: makeColumns(), disabled: true },
    });
    expect(wrapper.find('[data-card="a"]').attributes("draggable")).toBe("false");
    const card = wrapper.find('[data-card="a"]');
    const targetColumn = wrapper.find('[data-column="done"] [data-slot="list"]');
    await card.trigger("dragstart");
    await targetColumn.trigger("drop");
    await settle(1);
    expect(wrapper.emitted("move")).toBeUndefined();
  });
});
