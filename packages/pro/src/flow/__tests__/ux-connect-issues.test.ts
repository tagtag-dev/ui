import { describe, expect, it } from "vite-plus/test";
import {
  canConnectFlow,
  createFlowSchema,
  flowConnectBlockReason,
  resolveFlowIssueTarget,
} from "../operations";
import { useFlowDesigner } from "../composables/useFlowDesigner";
import type { FlowSchemaV1 } from "../types";

function sample(): FlowSchemaV1 {
  return createFlowSchema({
    id: "leave",
    nodes: [
      { key: "n1", type: "start", label: "开始", x: 0, y: 0 },
      { key: "n2", type: "approval", label: "审批", x: 200, y: 0 },
      { key: "n3", type: "end", label: "结束", x: 400, y: 0 },
    ],
    edges: [{ key: "e1", from: "n1", to: "n2" }],
  });
}

describe("flowConnectBlockReason", () => {
  it("可连接返回 null，canConnectFlow 保持一致", () => {
    const schema = sample();
    expect(flowConnectBlockReason(schema, "n2", "n3")).toBeNull();
    expect(canConnectFlow(schema, "n2", "n3")).toBe(true);
  });

  it("分别给出自环、节点不存在、端口缺失与重复连线的原因", () => {
    const schema = sample();
    expect(flowConnectBlockReason(schema, "n2", "n2")).toBe("节点不能连接到自身");
    expect(flowConnectBlockReason(schema, "missing", "n3")).toBe("起始节点不存在");
    expect(flowConnectBlockReason(schema, "n1", "missing")).toBe("目标节点不存在");
    expect(flowConnectBlockReason(schema, "n3", "n2")).toBe("起始节点没有输出端口");
    expect(flowConnectBlockReason(schema, "n2", "n1")).toBe("目标节点没有输入端口");
    expect(flowConnectBlockReason(schema, "n1", "n2")).toBe("连线已存在");
  });
});

describe("resolveFlowIssueTarget", () => {
  it("解析 nodes[i] 与 edges[i]，schema 级与越界路径返回 null", () => {
    const schema = sample();
    expect(resolveFlowIssueTarget(schema, { path: "nodes[1]" })).toEqual({
      kind: "node",
      key: "n2",
    });
    expect(resolveFlowIssueTarget(schema, { path: "edges[0]" })).toEqual({
      kind: "edge",
      key: "e1",
    });
    expect(resolveFlowIssueTarget(schema, { path: "nodes[9]" })).toBeNull();
    expect(resolveFlowIssueTarget(schema, { path: "edges[3]" })).toBeNull();
    expect(resolveFlowIssueTarget(schema, { path: "name" })).toBeNull();
    expect(resolveFlowIssueTarget(schema, { path: "" })).toBeNull();
  });
});

describe("方向键微调合并撤销", () => {
  it("长按连续微调 10 次合并为一步撤销回到起点", () => {
    let clock = 1000;
    const designer = useFlowDesigner({
      schema: sample(),
      now: () => clock,
      editWindowMs: 700,
    });
    designer.selectNode("n2");
    const startX = designer.nodes.value.find((node) => node.key === "n2")!.x;
    for (let i = 0; i < 10; i += 1) {
      clock += 40; // 模拟长按键盘重复间隔
      designer.nudgeSelection(8, 0);
    }
    expect(designer.nodes.value.find((node) => node.key === "n2")!.x).toBe(startX + 80);
    designer.undo();
    expect(designer.nodes.value.find((node) => node.key === "n2")!.x).toBe(startX);
  });

  it("超过合并窗口后的微调另记为一步撤销", () => {
    let clock = 1000;
    const designer = useFlowDesigner({
      schema: sample(),
      now: () => clock,
      editWindowMs: 700,
    });
    designer.selectNode("n2");
    designer.nudgeSelection(8, 0);
    clock += 1000;
    designer.nudgeSelection(8, 0);
    designer.undo();
    expect(designer.nodes.value.find((node) => node.key === "n2")!.x).toBe(208);
    designer.undo();
    expect(designer.nodes.value.find((node) => node.key === "n2")!.x).toBe(200);
  });
});
