import { describe, expect, it, vi } from "vite-plus/test";
import { useFlowDesigner } from "../composables/useFlowDesigner";
import { createFlowSchema } from "../operations";
import type { FlowNodeType, FlowSchemaV1 } from "../types";

function sample(): FlowSchemaV1 {
  return createFlowSchema({
    id: "leave",
    title: "请假审批",
    nodes: [
      { key: "n1", type: "start", label: "开始", x: 0, y: 0 },
      { key: "n2", type: "approval", label: "主管审批", x: 200, y: 0 },
      { key: "n3", type: "end", label: "结束", x: 400, y: 0 },
    ],
    edges: [
      { key: "e1", from: "n1", to: "n2" },
      { key: "e2", from: "n2", to: "n3" },
    ],
  });
}

describe("useFlowDesigner · 选择与衍生状态", () => {
  it("节点与连线选择互斥，可清空选择", () => {
    const designer = useFlowDesigner({ schema: sample() });
    expect(designer.selectedNode.value).toBeNull();
    expect(designer.selectedEdge.value).toBeNull();

    designer.selectEdge("e1");
    expect(designer.selectedEdge.value?.key).toBe("e1");
    expect(designer.selectedNode.value).toBeNull();

    designer.selectNode("n2");
    expect(designer.selectedNode.value?.label).toBe("主管审批");
    expect(designer.selectedEdge.value).toBeNull();

    designer.select({ kind: "node", key: "missing" });
    expect(designer.selectedNode.value).toBeNull();

    designer.select(null);
    expect(designer.selection.value).toBeNull();
    designer.selectNode("n1");
    designer.clearSelection();
    expect(designer.selection.value).toBeNull();
  });

  it("读取未命中连线的选择、问题与可重做状态", () => {
    const designer = useFlowDesigner({ schema: sample() });
    designer.selectEdge("missing");
    expect(designer.selectedEdge.value).toBeNull();
    expect(designer.issues.value).toEqual([]);
    expect(designer.canRedo.value).toBe(false);

    designer.removeEdge("missing");
    expect(designer.selection.value).toBeNull();

    designer.setTitle("");
    designer.setTitle("");
    expect(designer.schema.value.title).toBeUndefined();

    designer.setTitle("审批");
    expect(designer.canUndo.value).toBe(true);
    designer.undo();
    expect(designer.canRedo.value).toBe(true);
  });

  it("移除未知选中项、无选中项复制与微调时安全", () => {
    const designer = useFlowDesigner({ schema: sample() });
    designer.removeSelection();
    designer.duplicateSelection();
    designer.nudgeSelection(10, 0);
    expect(designer.nodes.value).toHaveLength(3);
    expect(designer.edges.value).toHaveLength(2);

    designer.selectEdge("e1");
    designer.removeSelection();
    expect(designer.edges.value.map((edge) => edge.key)).toEqual(["e2"]);
    expect(designer.selection.value).toBeNull();
  });
});

describe("useFlowDesigner · 编辑与历史", () => {
  it("更新节点标签在窗口内合并，tag 为 null 时单独记录", () => {
    let clock = 0;
    const designer = useFlowDesigner({ schema: sample(), now: () => clock, editWindowMs: 500 });
    designer.updateNode("n2", { label: "经理" });
    clock = 100;
    designer.updateNode("n2", { label: "总监" });
    expect(designer.selectedNode.value).toBeNull();
    designer.undo();
    expect(designer.nodes.value.find((node) => node.key === "n2")!.label).toBe("主管审批");

    designer.redo();
    expect(designer.nodes.value.find((node) => node.key === "n2")!.label).toBe("总监");

    clock = 900;
    designer.updateNode("n2", { label: "A" }, null);
    designer.updateNode("n2", { label: "B" });
    designer.undo();
    expect(designer.nodes.value.find((node) => node.key === "n2")!.label).toBe("A");
    designer.undo();
    expect(designer.nodes.value.find((node) => node.key === "n2")!.label).toBe("总监");
  });

  it("更新/移动未知节点不触发回调，非法节点类型返回 undefined", () => {
    const onChange = vi.fn();
    const designer = useFlowDesigner({ schema: sample(), onChange });
    designer.updateNode("missing", { label: "x" });
    designer.moveNode("missing", 10, 10);
    expect(onChange).not.toHaveBeenCalled();
    expect(designer.addNode("bogus" as FlowNodeType)).toBeUndefined();
  });

  it("连线标签/条件合并编辑，删除连线清理选择", () => {
    let clock = 0;
    const designer = useFlowDesigner({ schema: sample(), now: () => clock, editWindowMs: 500 });
    designer.selectEdge("e1");
    designer.updateEdge("e1", { label: "通过" });
    clock = 100;
    designer.updateEdge("e1", { condition: "days <= 3" });
    designer.undo();
    expect(designer.edges.value[0]).not.toHaveProperty("condition");

    designer.updateEdge("e1", { label: "A" }, null);
    designer.updateEdge("e1", { label: "B" });
    designer.undo();
    expect(designer.edges.value[0]?.label).toBe("A");

    designer.removeEdge("missing");
    designer.selectEdge("e1");
    designer.removeEdge("e1");
    expect(designer.selection.value).toBeNull();
    expect(designer.edges.value.map((edge) => edge.key)).toEqual(["e2"]);
  });

  it("标题去重与清空", () => {
    const designer = useFlowDesigner({ schema: sample() });
    designer.setTitle("审批");
    designer.setTitle("审批");
    expect(designer.schema.value.title).toBe("审批");
    designer.setTitle("");
    expect(designer.schema.value.title).toBeUndefined();
  });

  it("替换 Schema 可清空或保留历史", () => {
    const designer = useFlowDesigner({ schema: sample() });
    designer.addNode("task");
    designer.selectNode("n2");
    designer.replaceSchema(sample());
    expect(designer.canUndo.value).toBe(true);
    expect(designer.selection.value).toBeNull();

    designer.replaceSchema(sample(), false);
    expect(designer.canUndo.value).toBe(false);
    expect(designer.selection.value).toBeNull();
  });

  it("撤销与重做会清理失效选择，并支持导出与导入", () => {
    const designer = useFlowDesigner({ schema: sample() });
    designer.selectNode("n2");
    designer.updateNode("n2", { label: "审批人" });
    designer.selectNode("ghost");
    designer.undo();
    expect(designer.selection.value).toBeNull();

    designer.selectNode("ghost");
    designer.redo();
    expect(designer.selection.value).toBeNull();

    designer.undo();
    designer.undo();
    designer.redo();
    designer.redo();
    designer.breakEdit();
    expect(designer.undo()).toBeUndefined();

    designer.selectNode("n1");
    const exported = designer.exportSchema();
    expect(exported.version).toBe(1);
    const imported = designer.importSchema(exported);
    expect(imported.nodes).toHaveLength(3);
    expect(designer.selection.value).toBeNull();

    const limited = useFlowDesigner({ schema: sample(), historyLimit: -5, editWindowMs: Infinity });
    limited.addNode("task");
    limited.addNode("task");
    expect(limited.canUndo.value).toBe(true);
    limited.undo();
    expect(limited.canUndo.value).toBe(false);

    const invalid = useFlowDesigner({ schema: sample(), historyLimit: Number.NaN });
    invalid.addNode("task");
    expect(() => invalid.undo()).not.toThrow();
    expect(invalid.canUndo.value).toBe(false);
  });
});
