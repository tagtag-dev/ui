import { describe, expect, it } from "vite-plus/test";
import { useFlowDesigner } from "../composables/useFlowDesigner";
import { createFlowSchema } from "../operations";
import type { FlowSchemaV1 } from "../types";

function sample(): FlowSchemaV1 {
  return createFlowSchema({
    id: "leave",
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

describe("useFlowDesigner", () => {
  it("新增节点并选中，可撤销与重做", () => {
    const designer = useFlowDesigner();
    const node = designer.addNode("start")!;
    expect(designer.nodes.value).toHaveLength(1);
    expect(designer.selection.value).toEqual({ kind: "node", key: node.key });
    designer.undo();
    expect(designer.nodes.value).toHaveLength(0);
    expect(designer.selection.value).toBeNull();
    designer.redo();
    expect(designer.nodes.value).toHaveLength(1);
  });

  it("拖动节点在时间窗口内合并为一步撤销", () => {
    let clock = 0;
    const designer = useFlowDesigner({ now: () => clock, editWindowMs: 500 });
    const node = designer.addNode("task")!;
    clock = 100;
    designer.moveNode(node.key, 100, 100);
    clock = 200;
    designer.moveNode(node.key, 160, 140);
    designer.undo();
    expect(designer.nodes.value[0]).toMatchObject({ x: 40, y: 60 });
  });

  it("连接成功后选中新连线，非法连接返回 false", () => {
    const designer = useFlowDesigner();
    const start = designer.addNode("start")!;
    const end = designer.addNode("end")!;
    expect(designer.connect(start.key, end.key)).toBe(true);
    expect(designer.edges.value).toHaveLength(1);
    expect(designer.selection.value).toEqual({ kind: "edge", key: designer.edges.value[0]!.key });
    expect(designer.connect(end.key, start.key)).toBe(false);
    expect(designer.edges.value).toHaveLength(1);
  });

  it("删除节点时级联删除连线并清空选择", () => {
    const designer = useFlowDesigner({ schema: sample() });
    designer.selectNode("n2");
    designer.removeSelection();
    expect(designer.nodes.value.map((node) => node.key)).toEqual(["n1", "n3"]);
    expect(designer.edges.value).toHaveLength(0);
    expect(designer.selection.value).toBeNull();
  });

  it("复制选中节点并选中副本", () => {
    const designer = useFlowDesigner({ schema: sample() });
    designer.selectNode("n2");
    designer.duplicateSelection();
    expect(designer.nodes.value).toHaveLength(4);
    expect(designer.selection.value).toEqual({ kind: "node", key: "n4" });
  });

  it("自动布局按层级排列节点", () => {
    const designer = useFlowDesigner({
      schema: {
        version: 1,
        id: "chain",
        nodes: [
          { key: "n1", type: "start", label: "开始", x: 500, y: 500 },
          { key: "n2", type: "task", label: "任务", x: 0, y: 0 },
          { key: "n3", type: "end", label: "结束", x: 0, y: 0 },
        ],
        edges: [
          { key: "e1", from: "n1", to: "n2" },
          { key: "e2", from: "n2", to: "n3" },
        ],
      },
    });
    designer.autoLayout();
    expect(designer.nodes.value.map((node) => [node.key, node.x, node.y])).toEqual([
      ["n1", 40, 60],
      ["n2", 300, 60],
      ["n3", 560, 60],
    ]);
  });

  it("导入导出 JSON 保持节点与连线", () => {
    const designer = useFlowDesigner({ schema: sample() });
    const json = designer.exportJSON(0);
    const parsed = designer.importSchema(json);
    expect(parsed.nodes).toHaveLength(3);
    expect(parsed.edges).toHaveLength(2);
    expect(JSON.parse(json).version).toBe(1);
  });

  it("nudgeSelection 连续微调合并为一步历史", () => {
    let clock = 0;
    const designer = useFlowDesigner({
      schema: sample(),
      now: () => clock,
      editWindowMs: 700,
    });
    designer.selectNode("n2");
    for (let i = 0; i < 10; i += 1) {
      designer.nudgeSelection(8, -8);
      clock += 50;
    }
    expect(designer.nodes.value.find((node) => node.key === "n2")!.x).toBe(280);
    designer.undo();
    expect(designer.nodes.value.find((node) => node.key === "n2")!.x).toBe(200);
    expect(designer.nodes.value.find((node) => node.key === "n2")!.y).toBe(0);
  });

  it("nudgeSelection 超过合并窗口后单独记一步历史", () => {
    let clock = 0;
    const designer = useFlowDesigner({
      schema: sample(),
      now: () => clock,
      editWindowMs: 500,
    });
    designer.selectNode("n2");
    designer.nudgeSelection(20, 0);
    clock = 1000;
    designer.nudgeSelection(20, 0);
    designer.undo();
    expect(designer.nodes.value.find((node) => node.key === "n2")!.x).toBe(220);
  });

  it("导入后重置编辑合并批次，后续修改可单独撤销", () => {
    let clock = 0;
    const designer = useFlowDesigner({ now: () => clock, editWindowMs: 500 });
    const node = designer.addNode("start")!;
    designer.updateNode(node.key, { label: "旧" });

    designer.importSchema(sample());
    const imported = designer.nodes.value.find((item) => item.key === node.key)!;
    expect(imported.label).toBe("开始");

    clock = 100;
    designer.updateNode(node.key, { label: "新" });
    designer.undo();
    expect(designer.nodes.value.find((item) => item.key === node.key)!.label).toBe("开始");
  });
});
