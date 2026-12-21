import { describe, expect, it } from "vite-plus/test";
import {
  addFlowEdge,
  createFlowNode,
  createFlowSchema,
  defaultNodePosition,
  duplicateFlowNode,
  moveFlowNode,
  nextEdgeKey,
  nextNodeKey,
  removeFlowEdge,
  removeFlowNode,
  updateFlowEdge,
  updateFlowNode,
  validateFlowSchema,
} from "../operations";
import type { FlowNodeType, FlowSchemaV1 } from "../types";

describe("createFlowSchema 额外分支", () => {
  it("回退未知节点类型、非法坐标与重复连线/key", () => {
    const schema = createFlowSchema({
      nodes: [
        {
          key: "a",
          type: "unknown" as FlowNodeType,
          label: "",
          x: Number.NaN,
          y: "bad" as unknown as number,
        },
        { key: "b", type: "task", label: "B", x: 1, y: 2 },
        { key: "c", type: "end", label: "C", x: 3, y: 4 },
        { key: "", type: "task", label: "D", x: 0, y: 0 },
      ],
      edges: [
        { key: "e1", from: "a", to: "b", label: "L", condition: "x > 1" },
        { key: "e1", from: "a", to: "c" },
        { key: "e1", from: "a", to: "b" },
        { key: "", from: "missing", to: "a" },
        { key: "", from: 5 as unknown as string, to: "a" },
        { key: "", from: undefined as unknown as string, to: "a" },
      ],
    });
    expect(schema.nodes[0]).toMatchObject({ key: "a", type: "task", label: "任务", x: 40, y: 60 });
    expect(schema.nodes[3]?.key).toBe("n4");
    expect(schema.edges.map((edge) => [edge.key, edge.from, edge.to])).toEqual([
      ["e1", "a", "b"],
      ["e1_2", "a", "c"],
    ]);
    expect(schema.edges[0]).toMatchObject({ label: "L", condition: "x > 1" });
    expect(schema.edges[1]).not.toHaveProperty("label");
  });

  it("节点少时自动错开落点并生成下一个 key", () => {
    const schema = createFlowSchema({
      nodes: [{ key: "custom", type: "task", label: "A", x: 0, y: 0 }],
    });
    expect(defaultNodePosition(schema)).toEqual({ x: 280, y: 60 });
    expect(nextNodeKey(schema)).toBe("n1");
    expect(nextEdgeKey(schema)).toBe("e1");
    expect(createFlowNode("start", schema)).toMatchObject({ key: "n1", x: 280, y: 60 });
    expect(createFlowNode("bogus" as FlowNodeType, schema)).toBeUndefined();
  });
});

describe("节点与连线操作边界", () => {
  it("未知节点/连线操作返回原 Schema", () => {
    const schema = createFlowSchema({
      nodes: [
        { key: "s", type: "start", label: "开始", x: 0, y: 0 },
        { key: "t", type: "task", label: "任务", x: 100, y: 0 },
        { key: "e", type: "end", label: "结束", x: 200, y: 0 },
      ],
      edges: [
        { key: "e1", from: "s", to: "t" },
        { key: "e2", from: "t", to: "e" },
      ],
    });
    expect(updateFlowNode(schema, "missing", { label: "x" })).toBe(schema);
    expect(removeFlowNode(schema, "missing")).toBe(schema);
    expect(duplicateFlowNode(schema, "missing")).toBe(schema);
    expect(updateFlowEdge(schema, "missing", { label: "x" })).toBe(schema);
    expect(removeFlowEdge(schema, "missing")).toBe(schema);

    const moved = moveFlowNode(schema, "t", -5.6, 10.4);
    expect(moved.nodes.find((node) => node.key === "t")).toMatchObject({ x: 0, y: 10 });
  });

  it("移动节点接收非有限坐标时保留原位置，复制节点不传播非有限坐标", () => {
    const schema: FlowSchemaV1 = {
      version: 1,
      id: "bad",
      nodes: [
        { key: "bad", type: "task", label: "坏坐标", x: Number.NaN, y: Number.POSITIVE_INFINITY },
        { key: "t", type: "task", label: "任务", x: 100, y: 50 },
      ],
      edges: [],
    };
    const moved = moveFlowNode(schema, "t", Number.NaN, Number.POSITIVE_INFINITY);
    expect(moved.nodes.find((node) => node.key === "t")).toMatchObject({ x: 100, y: 50 });

    const copy = duplicateFlowNode(schema, "t");
    const duplicated = copy.nodes.find((node) => node.label === "任务 副本");
    expect(duplicated?.x).toBe(132);
    expect(duplicated?.y).toBe(82);
    const badCopy = duplicateFlowNode(schema, "bad").nodes.find(
      (node) => node.label === "坏坐标 副本",
    );
    expect(badCopy && Number.isFinite(badCopy.x) && Number.isFinite(badCopy.y)).toBe(true);
  });

  it("更新/删除连线与带选项的新建连线", () => {
    const schema = createFlowSchema({
      nodes: [
        { key: "s", type: "start", label: "开始", x: 0, y: 0 },
        { key: "t", type: "task", label: "任务", x: 100, y: 0 },
        { key: "e", type: "end", label: "结束", x: 200, y: 0 },
      ],
      edges: [
        { key: "e1", from: "s", to: "t" },
        { key: "e2", from: "t", to: "e" },
      ],
    });
    const updated = updateFlowEdge(schema, "e2", { label: "通过", condition: "days <= 3" });
    expect(updated.edges[1]).toMatchObject({ label: "通过", condition: "days <= 3" });
    expect(updated.edges[0]).toBe(schema.edges[0]);

    const added = addFlowEdge(schema, "s", "e", { label: "跳过", condition: "days > 3" });
    expect(added.edges[2]).toMatchObject({
      from: "s",
      to: "e",
      label: "跳过",
      condition: "days > 3",
    });
    const plain = addFlowEdge(schema, "s", "e");
    expect(plain.edges[2]).not.toHaveProperty("label");
    expect(plain.edges[2]).not.toHaveProperty("condition");

    expect(removeFlowEdge(schema, "e1").edges.map((edge) => edge.key)).toEqual(["e2"]);
  });
});

describe("validateFlowSchema 额外分支", () => {
  it("报告重复节点 key、空标题与未知连线端点", () => {
    const schema: FlowSchemaV1 = {
      version: 1,
      id: "bad",
      nodes: [
        { key: "n1", type: "start", label: "", x: 0, y: 0 },
        { key: "n1", type: "task", label: "重复", x: 100, y: 0 },
        { key: "n2", type: "end", label: "结束", x: 200, y: 0 },
      ],
      edges: [
        { key: "e1", from: "missing", to: "n2" },
        { key: "e2", from: "n1", to: "missing2" },
        { key: "e3", from: "n1", to: "n2" },
      ],
    };
    const issues = validateFlowSchema(schema);
    const codes = issues.map((issue) => issue.code);
    expect(codes).toContain("duplicate-node");
    expect(codes).toContain("empty-label");
    expect(issues.filter((issue) => issue.code === "unknown-node")).toHaveLength(2);
  });
});
