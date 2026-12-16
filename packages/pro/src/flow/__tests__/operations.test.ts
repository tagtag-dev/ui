import { describe, expect, it } from "vite-plus/test";
import {
  addFlowEdge,
  addFlowNode,
  canConnectFlow,
  createFlowNode,
  createFlowSchema,
  duplicateFlowNode,
  removeFlowNode,
  validateFlowSchema,
} from "../operations";
import type { FlowSchemaV1 } from "../types";

function node(key: string, type: FlowSchemaV1["nodes"][number]["type"], x = 0, y = 0) {
  return { key, type, label: key, x, y };
}

function sample(): FlowSchemaV1 {
  return createFlowSchema({
    id: "leave",
    nodes: [node("n1", "start", 0, 0), node("n2", "approval", 200, 0), node("n3", "end", 400, 0)],
    edges: [
      { key: "e1", from: "n1", to: "n2" },
      { key: "e2", from: "n2", to: "n3" },
    ],
  });
}

describe("createFlowSchema", () => {
  it("归一化重复 key 并丢弃非法连线", () => {
    const schema = createFlowSchema({
      nodes: [node("n1", "start"), node("n1", "task"), node("", "end")],
      edges: [
        { key: "e1", from: "n1", to: "missing" },
        { key: "e2", from: "n1", to: "n1_2" },
      ],
    });
    expect(new Set(schema.nodes.map((item) => item.key)).size).toBe(3);
    expect(schema.edges).toHaveLength(1);
    expect(schema.edges[0]).toMatchObject({ from: "n1", to: "n1_2" });
  });

  it("缺少标签时使用节点类型名称", () => {
    const schema = createFlowSchema({
      nodes: [{ key: "n1", type: "approval", label: "", x: 0, y: 0 }],
    });
    expect(schema.nodes[0]!.label).toBe("审批");
  });
});

describe("节点操作", () => {
  it("创建节点时生成 key 与默认配置", () => {
    const schema = createFlowSchema({ nodes: [node("n1", "start")] });
    const created = createFlowNode("approval", schema, { x: 120, y: 80 });
    expect(created).toMatchObject({ key: "n2", type: "approval", label: "审批", x: 120, y: 80 });
    expect(created).toHaveProperty("assignee", "");
  });

  it("删除节点会级联删除相连的连线", () => {
    const next = removeFlowNode(sample(), "n2");
    expect(next.nodes.map((item) => item.key)).toEqual(["n1", "n3"]);
    expect(next.edges).toHaveLength(0);
  });

  it("复制节点生成新 key 并偏移位置", () => {
    const schema = sample();
    const next = duplicateFlowNode(schema, "n2");
    expect(next.nodes).toHaveLength(4);
    const copy = next.nodes.find((item) => item.key === "n4")!;
    expect(copy.label).toBe("n2 副本");
    expect(copy).toMatchObject({ x: 232, y: 32 });
  });

  it("追加节点不修改原 Schema", () => {
    const schema = sample();
    const next = addFlowNode(schema, node("n4", "cc", 10, 10));
    expect(schema.nodes).toHaveLength(3);
    expect(next.nodes).toHaveLength(4);
  });
});

describe("连线操作", () => {
  it("校验自环、重复、开始/结束端口与未知节点", () => {
    const schema = sample();
    expect(canConnectFlow(schema, "n1", "n3")).toBe(true);
    expect(canConnectFlow(schema, "n1", "n1")).toBe(false);
    expect(canConnectFlow(schema, "n1", "n2")).toBe(false);
    expect(canConnectFlow(schema, "n3", "n1")).toBe(false);
    expect(canConnectFlow(schema, "missing", "n1")).toBe(false);
  });

  it("非法连接返回原 Schema", () => {
    const schema = sample();
    expect(addFlowEdge(schema, "n1", "n2")).toBe(schema);
    expect(addFlowEdge(schema, "n1", "n3").edges).toHaveLength(3);
  });
});

describe("validateFlowSchema", () => {
  it("合法流程没有提示", () => {
    expect(validateFlowSchema(sample())).toEqual([]);
  });

  it("报告缺失开始/结束与不可达节点", () => {
    const schema = createFlowSchema({
      nodes: [node("n1", "task", 0, 0), node("n2", "task", 200, 0)],
      edges: [{ key: "e1", from: "n1", to: "n2" }],
    });
    const codes = validateFlowSchema(schema).map((issue) => issue.code);
    expect(codes).toContain("missing-start");
    expect(codes).toContain("missing-end");
  });

  it("报告重复开始、未知端点、自环与重复连线", () => {
    const schema: FlowSchemaV1 = {
      version: 1,
      id: "bad",
      nodes: [node("n1", "start"), node("n2", "start"), node("n3", "end")],
      edges: [
        { key: "e1", from: "n1", to: "n4" },
        { key: "e2", from: "n1", to: "n1" },
        { key: "e3", from: "n1", to: "n3" },
        { key: "e4", from: "n1", to: "n3" },
      ],
    };
    const codes = validateFlowSchema(schema).map((issue) => issue.code);
    expect(codes).toContain("multiple-start");
    expect(codes).toContain("unknown-node");
    expect(codes).toContain("self-loop");
    expect(codes).toContain("duplicate-edge");
  });

  it("标记从开始节点不可达的分支", () => {
    const schema = createFlowSchema({
      nodes: [node("n1", "start"), node("n2", "end"), node("n3", "task", 0, 200)],
      edges: [{ key: "e1", from: "n1", to: "n2" }],
    });
    expect(validateFlowSchema(schema).some((issue) => issue.code === "unreachable-node")).toBe(
      true,
    );
  });
});
