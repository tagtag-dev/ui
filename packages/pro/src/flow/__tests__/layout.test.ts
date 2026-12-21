import { describe, expect, it } from "vite-plus/test";
import { autoLayoutFlow, flowEdgeLabelPoint, flowEdgePath } from "../layout";
import { createFlowSchema } from "../operations";

describe("连线几何", () => {
  it("非有限坐标按 0 处理，路径与标签不出现 NaN/Infinity", () => {
    const path = flowEdgePath(
      { x: Number.NaN, y: Number.POSITIVE_INFINITY },
      { x: Number.NEGATIVE_INFINITY, y: Number.NaN },
    );
    expect(path).not.toMatch(/NaN|Infinity/);
    expect(flowEdgeLabelPoint({ x: Number.NaN, y: Number.NaN }, { x: 100, y: 100 })).toEqual({
      x: 142,
      y: 88,
    });
  });
  it("生成贝塞尔路径与标签坐标", () => {
    expect(flowEdgePath({ x: 0, y: 0 }, { x: 400, y: 100 })).toBe(
      "M 184 38 C 292 38, 292 138, 400 138",
    );
    expect(flowEdgePath({ x: 0, y: 0 }, { x: 190, y: 0 })).toContain("C 220 38");
    expect(flowEdgeLabelPoint({ x: 0, y: 0 }, { x: 400, y: 100 })).toEqual({
      x: 292,
      y: 88,
    });
  });
});

describe("autoLayoutFlow", () => {
  it("空节点 Schema 原样返回", () => {
    const schema = createFlowSchema();
    expect(autoLayoutFlow(schema)).toBe(schema);
  });

  it("按起点分层并支持自定义间距", () => {
    const schema = createFlowSchema({
      nodes: [
        { key: "s", type: "start", label: "开始", x: 0, y: 0 },
        { key: "a", type: "task", label: "A", x: 0, y: 0 },
        { key: "b", type: "task", label: "B", x: 0, y: 0 },
        { key: "c", type: "end", label: "C", x: 0, y: 0 },
      ],
      edges: [
        { key: "e1", from: "s", to: "a" },
        { key: "e2", from: "s", to: "b" },
        { key: "e3", from: "a", to: "c" },
        { key: "e4", from: "a", to: "a" },
        { key: "e5", from: "s", to: "missing" },
      ],
    });
    const laidOut = autoLayoutFlow(schema, { originX: 10, originY: 20, gapX: 100, gapY: 50 });
    expect(laidOut.nodes.map((node) => [node.key, node.x, node.y])).toEqual([
      ["s", 10, 20],
      ["a", 110, 20],
      ["b", 110, 70],
      ["c", 210, 20],
    ]);
  });

  it("布局参数为非有限值时回退默认原点与间距", () => {
    const schema = createFlowSchema({
      nodes: [
        { key: "s", type: "start", label: "开始", x: 0, y: 0 },
        { key: "t", type: "task", label: "任务", x: 0, y: 0 },
      ],
      edges: [{ key: "e1", from: "s", to: "t" }],
    });
    const laidOut = autoLayoutFlow(schema, {
      originX: Number.NaN,
      originY: Number.POSITIVE_INFINITY,
      gapX: Number.NaN,
      gapY: Number.NaN,
    });
    expect(laidOut.nodes.map((node) => [node.x, node.y])).toEqual([
      [40, 60],
      [300, 60],
    ]);
  });

  it("没有开始节点时从入度为 0 的节点出发", () => {
    const schema = createFlowSchema({
      nodes: [
        { key: "a", type: "task", label: "A", x: 0, y: 0 },
        { key: "b", type: "task", label: "B", x: 0, y: 0 },
      ],
      edges: [{ key: "e1", from: "a", to: "b" }],
    });
    const laidOut = autoLayoutFlow(schema);
    expect(laidOut.nodes.map((node) => [node.key, node.x, node.y])).toEqual([
      ["a", 40, 60],
      ["b", 300, 60],
    ]);
  });

  it("没有入度为 0 的节点时回退到首节点", () => {
    const schema = createFlowSchema({
      nodes: [
        { key: "a", type: "task", label: "A", x: 0, y: 0 },
        { key: "b", type: "task", label: "B", x: 0, y: 0 },
      ],
      edges: [
        { key: "e1", from: "a", to: "b" },
        { key: "e2", from: "b", to: "a" },
      ],
    });
    const laidOut = autoLayoutFlow(schema);
    expect(laidOut.nodes).toHaveLength(2);
    expect(laidOut.nodes[0]!.x).not.toBe(0);
    expect(laidOut.nodes[1]!.x).not.toBe(0);
  });

  it("忽略节点集合之外的连线并容忍多起点收敛", () => {
    const schema = createFlowSchema({
      nodes: [
        { key: "s1", type: "start", label: "开始1", x: 0, y: 0 },
        { key: "s2", type: "start", label: "开始2", x: 0, y: 0 },
        { key: "t", type: "task", label: "任务", x: 0, y: 0 },
        { key: "e", type: "end", label: "结束", x: 0, y: 0 },
      ],
      edges: [
        { key: "e1", from: "s1", to: "t" },
        { key: "e2", from: "s2", to: "t" },
        { key: "e3", from: "t", to: "e" },
      ],
    });
    const withBogus = {
      ...schema,
      edges: [
        ...schema.edges,
        { key: "loop", from: "t", to: "t" },
        { key: "ghostFrom", from: "missing", to: "t" },
        { key: "ghostTo", from: "t", to: "missing" },
      ],
    };
    const laidOut = autoLayoutFlow(withBogus);
    expect(laidOut.edges).toHaveLength(6);
    expect(laidOut.nodes.map((node) => [node.key, node.x])).toEqual([
      ["s1", 40],
      ["s2", 40],
      ["t", 300],
      ["e", 560],
    ]);
  });

  it("不可达节点放在最右侧层级", () => {
    const schema = createFlowSchema({
      nodes: [
        { key: "s", type: "start", label: "开始", x: 0, y: 0 },
        { key: "e", type: "end", label: "结束", x: 0, y: 0 },
        { key: "a", type: "task", label: "A", x: 0, y: 0 },
        { key: "b", type: "task", label: "B", x: 0, y: 0 },
      ],
      edges: [
        { key: "e1", from: "s", to: "e" },
        { key: "e2", from: "a", to: "b" },
      ],
    });
    const laidOut = autoLayoutFlow(schema);
    const positions = Object.fromEntries(laidOut.nodes.map((node) => [node.key, [node.x, node.y]]));
    expect(positions.s).toEqual([40, 60]);
    expect(positions.e).toEqual([300, 60]);
    expect(positions.a).toEqual([560, 60]);
    expect(positions.b).toEqual([560, 180]);
  });
});
