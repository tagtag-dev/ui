import { describe, expect, it } from "vite-plus/test";
import { FLOW_NODE_HEIGHT, FLOW_NODE_WIDTH } from "../layout";
import {
  FLOW_DEFAULT_VIEWPORT,
  FLOW_GRID_SIZE,
  FLOW_MAX_ZOOM,
  FLOW_MIN_ZOOM,
  clampFlowZoom,
  computeFlowSnap,
  fitFlowViewport,
  flowRectsIntersect,
  flowSchemaBounds,
  flowToScreenPoint,
  flowTouchCenter,
  flowTouchDistance,
  isFlowTap,
  panFlowViewport,
  pinchFlowViewport,
  screenToFlowPoint,
  snapFlowPoint,
  snapFlowValue,
  zoomFlowViewport,
} from "../viewport";
import {
  alignFlowNodes,
  createFlowSchema,
  distributeFlowNodes,
  duplicateFlowNodes,
  moveFlowNodes,
  removeFlowNodes,
} from "../operations";
import { useFlowDesigner } from "../composables/useFlowDesigner";
import type { FlowSchemaV1 } from "../types";

function schema(): FlowSchemaV1 {
  return createFlowSchema({
    id: "viewport",
    nodes: [
      { key: "s", type: "start", label: "开始", x: 0, y: 0 },
      { key: "a", type: "task", label: "A", x: 100, y: 100 },
      { key: "b", type: "task", label: "B", x: 260, y: 220 },
      { key: "c", type: "task", label: "C", x: 480, y: 380 },
      { key: "e", type: "end", label: "结束", x: 700, y: 500 },
    ],
    edges: [
      { key: "e1", from: "s", to: "a" },
      { key: "e2", from: "a", to: "b" },
      { key: "e3", from: "b", to: "c" },
      { key: "e4", from: "c", to: "e" },
    ],
  });
}

describe("画布视口计算", () => {
  it("缩放被约束在可用范围内，并处理非法输入", () => {
    expect(clampFlowZoom(1)).toBe(1);
    expect(clampFlowZoom(0.1)).toBe(FLOW_MIN_ZOOM);
    expect(clampFlowZoom(99)).toBe(FLOW_MAX_ZOOM);
    expect(clampFlowZoom(Number.NaN)).toBe(1);
  });

  it("以锚点缩放保持锚点对应的画布位置", () => {
    const view = { zoom: 1, panX: 20, panY: 10 };
    const next = zoomFlowViewport(view, 2, { x: 120, y: 60 });
    expect(next.zoom).toBe(2);
    const before = screenToFlowPoint({ x: 120, y: 60 }, view);
    const after = screenToFlowPoint({ x: 120, y: 60 }, next);
    expect(after.x).toBeCloseTo(before.x);
    expect(after.y).toBeCloseTo(before.y);
    expect(zoomFlowViewport(view, 2)).toEqual({ zoom: 2, panX: 40, panY: 20 });
    expect(
      zoomFlowViewport({ zoom: Number.NaN, panX: Number.NaN, panY: Number.NaN }, 1.5, {
        x: Number.NaN,
        y: Number.NaN,
      }).zoom,
    ).toBe(1.5);
    expect(zoomFlowViewport(view, 99, { x: 0, y: 0 }).zoom).toBe(FLOW_MAX_ZOOM);
  });

  it("触摸距离、中点与点按阈值判断", () => {
    expect(flowTouchDistance({ x: 0, y: 0 }, { x: 3, y: 4 })).toBe(5);
    expect(flowTouchCenter({ x: 10, y: 20 }, { x: 30, y: 40 })).toEqual({ x: 20, y: 30 });
    expect(
      flowTouchDistance({ x: Number.NaN, y: Number.NaN }, { x: Number.NaN, y: Number.NaN }),
    ).toBe(0);
    expect(flowTouchCenter({ x: Number.NaN, y: Number.NaN }, { x: 10, y: 10 })).toEqual({
      x: 5,
      y: 5,
    });
    expect(isFlowTap({ x: 0, y: 0 }, { x: 3, y: 4 })).toBe(true);
    expect(isFlowTap({ x: 0, y: 0 }, { x: 20, y: 20 })).toBe(false);
    expect(isFlowTap({ x: 0, y: 0 }, { x: 3, y: 4 }, 2)).toBe(false);
    expect(isFlowTap({ x: 0, y: 0 }, { x: 3, y: 4 }, Number.NaN)).toBe(true);
    expect(isFlowTap({ x: 0, y: 0 }, { x: 3, y: 4 }, -5)).toBe(false);
  });

  it("双指捏合缩放跟随中点平移并处理非法输入", () => {
    const view = { zoom: 1, panX: 0, panY: 0 };
    const pinched = pinchFlowViewport({
      startView: view,
      startDistance: 100,
      startCenter: { x: 100, y: 100 },
      currentDistance: 200,
      currentCenter: { x: 100, y: 100 },
    });
    expect(pinched.zoom).toBe(2);
    expect(screenToFlowPoint({ x: 100, y: 100 }, pinched)).toEqual(
      screenToFlowPoint({ x: 100, y: 100 }, view),
    );

    const moved = pinchFlowViewport({
      startView: view,
      startDistance: 100,
      startCenter: { x: 100, y: 100 },
      currentDistance: 150,
      currentCenter: { x: 120, y: 90 },
    });
    expect(moved.zoom).toBeCloseTo(1.5);
    expect(moved.panX).toBeCloseTo(20 - 100 * 0.5);
    expect(moved.panY).toBeCloseTo(-10 - 100 * 0.5);

    const invalid = pinchFlowViewport({
      startView: view,
      startDistance: 0,
      startCenter: { x: Number.NaN, y: Number.NaN },
      currentDistance: Number.NaN,
      currentCenter: { x: Number.NaN, y: Number.NaN },
    });
    expect(invalid.zoom).toBe(1);
    const zeroDistance = pinchFlowViewport({
      startView: view,
      startDistance: 100,
      startCenter: { x: 0, y: 0 },
      currentDistance: 0,
      currentCenter: { x: 0, y: 0 },
    });
    expect(zeroDistance.zoom).toBe(FLOW_MIN_ZOOM);

    const maxed = pinchFlowViewport({
      startView: { zoom: Number.NaN, panX: 0, panY: 0 },
      startDistance: 10,
      startCenter: { x: 0, y: 0 },
      currentDistance: 10000,
      currentCenter: { x: 0, y: 0 },
    });
    expect(maxed.zoom).toBe(FLOW_MAX_ZOOM);
  });

  it("平移与坐标互转处理非法值", () => {
    expect(panFlowViewport({ zoom: 2, panX: 4, panY: 6 }, 3, -2)).toEqual({
      zoom: 2,
      panX: 7,
      panY: 4,
    });
    expect(
      panFlowViewport(
        { zoom: Number.NaN, panX: Number.NaN, panY: Number.NaN },
        Number.NaN,
        Number.NaN,
      ),
    ).toEqual({ zoom: 1, panX: 0, panY: 0 });
    const view = { zoom: 2, panX: 10, panY: 20 };
    expect(screenToFlowPoint({ x: 30, y: 60 }, view)).toEqual({ x: 10, y: 20 });
    expect(flowToScreenPoint({ x: 10, y: 20 }, view)).toEqual({ x: 30, y: 60 });
    expect(screenToFlowPoint({ x: Number.NaN, y: Number.NaN }, view)).toEqual({ x: -5, y: -10 });
    expect(flowToScreenPoint({ x: Number.NaN, y: Number.NaN }, view)).toEqual({ x: 10, y: 20 });
  });

  it("计算包围盒与适应画布", () => {
    const bounds = flowSchemaBounds({
      nodes: [
        { key: "a", type: "task", label: "A", x: 40, y: 80 },
        { key: "b", type: "end", label: "B", x: 300, y: Number.NaN },
      ],
    });
    expect(bounds.minX).toBe(40);
    expect(bounds.minY).toBe(0);
    expect(bounds.maxX).toBe(300 + FLOW_NODE_WIDTH);
    expect(bounds.maxY).toBe(80 + FLOW_NODE_HEIGHT);
    expect(flowSchemaBounds({ nodes: [] })).toEqual({
      minX: 0,
      minY: 0,
      maxX: 0,
      maxY: 0,
      width: 0,
      height: 0,
    });
    expect(fitFlowViewport({ nodes: [] }, 800, 600)).toEqual(FLOW_DEFAULT_VIEWPORT);

    const fit = fitFlowViewport(schema(), 1000, 700, 60);
    expect(fit.zoom).toBeGreaterThanOrEqual(FLOW_MIN_ZOOM);
    expect(fit.zoom).toBeLessThanOrEqual(1);
    expect(screenToFlowPoint({ x: 500, y: 350 }, fit)).toMatchObject({
      x: expect.any(Number),
      y: expect.any(Number),
    });
    expect(fitFlowViewport(schema(), Number.NaN, Number.NaN, Number.NaN).zoom).toBe(FLOW_MIN_ZOOM);
    expect(
      fitFlowViewport({ nodes: [{ key: "a", type: "task", label: "A", x: 0, y: 0 }] }, 0, 0, 0)
        .zoom,
    ).toBe(FLOW_MIN_ZOOM);
  });

  it("网格与对齐吸附生成参考线", () => {
    expect(snapFlowValue(13, 8)).toBe(16);
    expect(snapFlowValue(Number.NaN)).toBe(0);
    expect(snapFlowValue(13, Number.NaN)).toBe(16);
    expect(snapFlowValue(13, 0)).toBe(16);
    expect(snapFlowPoint({ x: 3, y: 5 })).toEqual({ x: 0, y: 8 });
    expect(FLOW_GRID_SIZE).toBe(8);

    const none = computeFlowSnap(
      { x: 10, y: 20, width: FLOW_NODE_WIDTH, height: FLOW_NODE_HEIGHT },
      [],
    );
    expect(none.guides).toEqual([]);

    const target = { x: 200, y: 160, width: FLOW_NODE_WIDTH, height: FLOW_NODE_HEIGHT };
    const aligned = computeFlowSnap(
      { x: 203, y: 163, width: FLOW_NODE_WIDTH, height: FLOW_NODE_HEIGHT },
      [target],
      { grid: null, threshold: 10 },
    );
    expect(aligned.point).toEqual({ x: 200, y: 160 });
    expect(aligned.guides).toEqual(
      expect.arrayContaining([
        { axis: "x", value: 200 },
        { axis: "y", value: 160 },
      ]),
    );

    const center = computeFlowSnap(
      { x: 200 + FLOW_NODE_WIDTH / 2, y: 160 + FLOW_NODE_HEIGHT / 2, width: 40, height: 20 },
      [target],
      { grid: 0 as unknown as number, threshold: 80 },
    );
    expect(center.point.x).toBeCloseTo(292);
    expect(center.point.y).toBeCloseTo(198);

    const noSnap = computeFlowSnap({ x: 500, y: 500, width: 100, height: 50 }, [target], {
      grid: null,
      threshold: Number.NaN,
    });
    expect(noSnap.point).toEqual({ x: 500, y: 500 });
    expect(noSnap.guides).toEqual([]);

    const defaultThreshold = computeFlowSnap(
      { x: Number.NaN, y: Number.NaN, width: Number.NaN, height: Number.NaN },
      [{ x: Number.NaN, y: Number.NaN, width: Number.NaN, height: Number.NaN }],
    );
    expect(defaultThreshold.point).toEqual({ x: 0, y: 0 });
  });

  it("矩形相交判断", () => {
    const a = { x: 0, y: 0, width: 100, height: 80 };
    expect(flowRectsIntersect(a, { x: 50, y: 40, width: 100, height: 80 })).toBe(true);
    expect(flowRectsIntersect(a, { x: 200, y: 200, width: 10, height: 10 })).toBe(false);
  });
});

describe("批量节点操作", () => {
  it("批量移动、删除、复制节点", () => {
    const base = schema();
    const moved = moveFlowNodes(base, { a: { x: 120 }, b: { y: 240 } });
    expect(moved.nodes.find((node) => node.key === "a")?.x).toBe(120);
    expect(moved.nodes.find((node) => node.key === "b")?.y).toBe(240);
    expect(moveFlowNodes(base, { a: { x: 100, y: 100 } })).toBe(base);
    expect(moveFlowNodes(base, { missing: { x: 1, y: 1 } })).toBe(base);
    expect(
      moveFlowNodes(base, { a: { x: -50, y: Number.NaN } }).nodes.find((node) => node.key === "a"),
    ).toMatchObject({ x: 0, y: 100 });

    const removed = removeFlowNodes(base, ["b", "b", "missing"]);
    expect(removed.nodes.map((node) => node.key)).not.toContain("b");
    expect(removed.edges.some((edge) => edge.from === "b" || edge.to === "b")).toBe(false);
    expect(removeFlowNodes(base, ["missing"])).toBe(base);

    const copied = duplicateFlowNodes(base, ["a", "missing", "b"]);
    expect(copied.nodes).toHaveLength(base.nodes.length + 2);
    expect(copied.nodes.filter((node) => node.label.includes("副本"))).toHaveLength(2);
    expect(duplicateFlowNodes(base, ["missing"])).toBe(base);
  });

  it("对齐多节点", () => {
    const base = schema();
    const keys = ["a", "b", "c"];
    const left = alignFlowNodes(base, keys, "left");
    expect(keys.map((key) => left.nodes.find((node) => node.key === key)?.x)).toEqual([
      100, 100, 100,
    ]);
    const right = alignFlowNodes(base, keys, "right");
    const rightEdges = keys.map(
      (key) => (right.nodes.find((node) => node.key === key)?.x ?? 0) + FLOW_NODE_WIDTH,
    );
    expect(new Set(rightEdges).size).toBe(1);
    const centerX = alignFlowNodes(base, keys, "center-x");
    const centers = keys.map(
      (key) => (centerX.nodes.find((node) => node.key === key)?.x ?? 0) + FLOW_NODE_WIDTH / 2,
    );
    expect(centers[0]).toBeCloseTo(centers[1]!);
    const top = alignFlowNodes(base, keys, "top");
    expect(keys.map((key) => top.nodes.find((node) => node.key === key)?.y)).toEqual([
      100, 100, 100,
    ]);
    const bottom = alignFlowNodes(base, keys, "bottom");
    const bottoms = keys.map(
      (key) => (bottom.nodes.find((node) => node.key === key)?.y ?? 0) + FLOW_NODE_HEIGHT,
    );
    expect(new Set(bottoms).size).toBe(1);
    const middle = alignFlowNodes(base, keys, "middle-y");
    const middles = keys.map(
      (key) => (middle.nodes.find((node) => node.key === key)?.y ?? 0) + FLOW_NODE_HEIGHT / 2,
    );
    expect(middles[0]).toBeCloseTo(middles[2]!);
    expect(alignFlowNodes(base, ["a"], "left")).toBe(base);
    expect(alignFlowNodes(base, ["missing", "nope"], "left")).toBe(base);
  });

  it("分布多节点并保持首尾不动", () => {
    const base = schema();
    const keys = ["a", "b", "c"];
    const distX = distributeFlowNodes(base, keys, "x");
    const xs = keys.map((key) => distX.nodes.find((node) => node.key === key)?.x);
    expect(xs[0]).toBe(100);
    expect(xs[2]).toBe(480);
    expect(xs[1]).toBe(290);
    const distY = distributeFlowNodes(base, keys, "y");
    expect(distY.nodes.find((node) => node.key === "b")?.y).toBe(240);
    expect(distributeFlowNodes(base, ["a", "b"], "x")).toBe(base);

    const tied = createFlowSchema({
      id: "tie",
      nodes: [
        { key: "n1", type: "task", label: "1", x: 100, y: 100 },
        { key: "n2", type: "task", label: "2", x: 100, y: 40 },
        { key: "n3", type: "task", label: "3", x: 100, y: 20 },
      ],
    });
    const distributed = distributeFlowNodes(tied, ["n1", "n2", "n3"], "x");
    expect(distributed.nodes.every((node) => node.x === 100)).toBe(true);
  });
});

describe("设计器多选与批量操作", () => {
  it("选择、切换、移动与复制多选节点", () => {
    const designer = useFlowDesigner({ schema: schema(), now: () => 1000 });
    expect(designer.selectedNodes.value).toEqual([]);
    designer.selectNodes(["a", "b", "missing"]);
    expect(designer.selection.value).toEqual({ kind: "nodes", keys: ["a", "b"] });
    expect(designer.selectedNodes.value.map((node) => node.key)).toEqual(["a", "b"]);

    designer.selectNodes(["a", "a"]);
    expect(designer.selection.value).toEqual({ kind: "node", key: "a" });
    designer.selectNodes(["a", "b"]);
    designer.toggleNodeSelection("a");
    expect(designer.selection.value).toEqual({ kind: "node", key: "b" });
    designer.toggleNodeSelection("a");
    expect(designer.selection.value).toEqual({ kind: "nodes", keys: ["b", "a"] });
    designer.toggleNodeSelection("b");
    designer.toggleNodeSelection("a");
    expect(designer.selection.value).toBeNull();
    designer.selectNodes(["missing"]);
    expect(designer.selection.value).toBeNull();

    designer.selectNodes(["a", "b"]);
    designer.moveNode("a", 140, 130);
    expect(designer.nodes.value.find((node) => node.key === "a")).toMatchObject({ x: 140, y: 130 });
    expect(designer.nodes.value.find((node) => node.key === "b")).toMatchObject({ x: 300, y: 250 });

    designer.moveNodes({ a: { x: 10, y: 20 }, b: { x: 30, y: 40 } });
    expect(designer.nodes.value.find((node) => node.key === "a")).toMatchObject({ x: 10, y: 20 });
    expect(designer.nodes.value.find((node) => node.key === "b")).toMatchObject({ x: 30, y: 40 });

    designer.nudgeSelection(5, 5);
    expect(designer.nodes.value.find((node) => node.key === "a")).toMatchObject({ x: 15, y: 25 });
    expect(designer.nodes.value.find((node) => node.key === "b")).toMatchObject({ x: 35, y: 45 });

    const before = designer.nodes.value.length;
    designer.duplicateSelection();
    expect(designer.nodes.value).toHaveLength(before + 2);
    expect(designer.selection.value?.kind).toBe("nodes");
    const created = designer.selectedNodes.value.map((node) => node.key);
    expect(created).toEqual(expect.arrayContaining(["n1", "n2"]));

    designer.removeSelection();
    expect(designer.nodes.value).toHaveLength(before);
    designer.undo();
    expect(designer.nodes.value).toHaveLength(before + 2);
    expect(designer.selection.value).toBeNull();
  });

  it("对齐、分布与单选微调", () => {
    const designer = useFlowDesigner({ schema: schema(), now: () => 5000 });
    designer.selectNodes(["a", "b", "c"]);
    designer.alignSelection("top");
    expect(designer.selectedNodes.value.every((node) => node.y === 100)).toBe(true);
    designer.distributeSelection("x");
    expect(designer.selectedNodes.value.map((node) => node.x)).toEqual([100, 290, 480]);
    designer.selectNode("a");
    designer.nudgeSelection(0, 20);
    expect(designer.nodes.value.find((node) => node.key === "a")?.y).toBe(120);
    designer.selectNodes(["a"]);
    designer.alignSelection("left");
    designer.distributeSelection("x");
  });

  it("撤销后清理选择，并兼容边选择与空多选", () => {
    const designer = useFlowDesigner({ schema: schema() });
    designer.selectNodes(["a", "b", "c"]);
    designer.removeSelection();
    expect(designer.selection.value).toBeNull();
    designer.undo();
    expect(designer.nodes.value).toHaveLength(5);

    designer.selectEdge("e1");
    expect(designer.selectedNode.value).toBeNull();
    expect(designer.selectedNodes.value).toEqual([]);
    designer.updateEdge("e1", { label: "下一步" }, "edge:e1:label");
    designer.undo();
    expect(designer.selection.value).toEqual({ kind: "edge", key: "e1" });

    designer.selectNodes(["a", "b"]);
    designer.updateNode("a", { label: "A2" }, "node:a:label");
    designer.undo();
    expect(designer.selection.value).toEqual({ kind: "nodes", keys: ["a", "b"] });
  });
});
