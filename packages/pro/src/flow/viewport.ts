import { FLOW_NODE_HEIGHT, FLOW_NODE_WIDTH } from "./layout";
import type { FlowSchemaV1 } from "./types";

/** 画布缩放范围与默认网格；设计器与只读进度图共用。 */
export const FLOW_MIN_ZOOM = 0.25;
export const FLOW_MAX_ZOOM = 2;
export const FLOW_GRID_SIZE = 8;
export const FLOW_SNAP_THRESHOLD = 6;
/** 触摸点按与拖动的位移阈值（屏幕像素）。 */
export const FLOW_TOUCH_TAP_THRESHOLD = 8;

export interface FlowViewport {
  zoom: number;
  panX: number;
  panY: number;
}

export interface FlowPoint {
  x: number;
  y: number;
}

export interface FlowRect extends FlowPoint {
  width: number;
  height: number;
}

export interface FlowGuide {
  axis: "x" | "y";
  value: number;
}

export interface FlowSnapOptions {
  /** 网格尺寸；传 null 关闭网格吸附。 */
  grid?: number | null;
  /** 对齐吸附阈值（画布坐标单位）。 */
  threshold?: number;
}

export interface FlowSnapResult {
  point: FlowPoint;
  guides: FlowGuide[];
}

export const FLOW_DEFAULT_VIEWPORT: FlowViewport = { zoom: 1, panX: 0, panY: 0 };

function finiteOr(value: number | undefined, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

/** 约束缩放比例到可用范围。 */
export function clampFlowZoom(zoom: number): number {
  const value = finiteOr(zoom, 1);
  return Math.min(FLOW_MAX_ZOOM, Math.max(FLOW_MIN_ZOOM, value));
}

/** 以视口内某点为锚点缩放，保持该点对应的画布位置不变。 */
export function zoomFlowViewport(
  view: FlowViewport,
  nextZoom: number,
  anchor: FlowPoint = { x: 0, y: 0 },
): FlowViewport {
  const oldZoom = clampFlowZoom(view.zoom);
  const zoom = clampFlowZoom(nextZoom);
  const ax = finiteOr(anchor.x, 0);
  const ay = finiteOr(anchor.y, 0);
  const flowX = (ax - finiteOr(view.panX, 0)) / oldZoom;
  const flowY = (ay - finiteOr(view.panY, 0)) / oldZoom;
  return {
    zoom,
    panX: ax - flowX * zoom,
    panY: ay - flowY * zoom,
  };
}

export interface FlowPinchInput {
  startView: FlowViewport;
  /** 捏合开始时的双指距离（屏幕像素）。 */
  startDistance: number;
  /** 捏合开始时双指中点（视口坐标）。 */
  startCenter: FlowPoint;
  currentDistance: number;
  currentCenter: FlowPoint;
}

/** 两个触摸点之间的屏幕距离。 */
export function flowTouchDistance(a: FlowPoint, b: FlowPoint): number {
  return Math.hypot(finiteOr(b.x, 0) - finiteOr(a.x, 0), finiteOr(b.y, 0) - finiteOr(a.y, 0));
}

/** 两个触摸点的中点（视口坐标）。 */
export function flowTouchCenter(a: FlowPoint, b: FlowPoint): FlowPoint {
  return {
    x: (finiteOr(a.x, 0) + finiteOr(b.x, 0)) / 2,
    y: (finiteOr(a.y, 0) + finiteOr(b.y, 0)) / 2,
  };
}

/** 判断一次触摸开始到结束的位移是否仍属于点按。 */
export function isFlowTap(
  start: FlowPoint,
  end: FlowPoint,
  threshold = FLOW_TOUCH_TAP_THRESHOLD,
): boolean {
  return (
    flowTouchDistance(start, end) <= Math.max(0, finiteOr(threshold, FLOW_TOUCH_TAP_THRESHOLD))
  );
}

/**
 * 双指捏合缩放并跟随中点平移。
 *
 * <p>先以起始中点为锚点按距离比例缩放，再叠加当前中点相对起始中点的位移。
 * 非法输入回退为原视口或对应默认值，缩放比例会被约束到可用范围。
 */
export function pinchFlowViewport(input: FlowPinchInput): FlowViewport {
  const startDistance = Math.max(1, finiteOr(input.startDistance, 1));
  const currentDistance = Math.max(0, finiteOr(input.currentDistance, startDistance));
  const startX = finiteOr(input.startCenter.x, 0);
  const startY = finiteOr(input.startCenter.y, 0);
  const currentX = finiteOr(input.currentCenter.x, startX);
  const currentY = finiteOr(input.currentCenter.y, startY);
  const zoom = clampFlowZoom(finiteOr(input.startView.zoom, 1) * (currentDistance / startDistance));
  const anchored = zoomFlowViewport(input.startView, zoom, { x: startX, y: startY });
  return panFlowViewport(anchored, currentX - startX, currentY - startY);
}

/** 平移视口（参数为屏幕像素增量）。 */
export function panFlowViewport(view: FlowViewport, dx: number, dy: number): FlowViewport {
  return {
    zoom: clampFlowZoom(view.zoom),
    panX: finiteOr(view.panX, 0) + finiteOr(dx, 0),
    panY: finiteOr(view.panY, 0) + finiteOr(dy, 0),
  };
}

/** 视口坐标 → 画布平面坐标。 */
export function screenToFlowPoint(point: FlowPoint, view: FlowViewport): FlowPoint {
  const zoom = clampFlowZoom(view.zoom);
  return {
    x: (finiteOr(point.x, 0) - finiteOr(view.panX, 0)) / zoom,
    y: (finiteOr(point.y, 0) - finiteOr(view.panY, 0)) / zoom,
  };
}

/** 画布平面坐标 → 视口坐标。 */
export function flowToScreenPoint(point: FlowPoint, view: FlowViewport): FlowPoint {
  const zoom = clampFlowZoom(view.zoom);
  return {
    x: finiteOr(point.x, 0) * zoom + finiteOr(view.panX, 0),
    y: finiteOr(point.y, 0) * zoom + finiteOr(view.panY, 0),
  };
}

/** 计算 Schema 内容的包围盒（无节点时退化为默认画布区域）。 */
export function flowSchemaBounds(schema: Pick<FlowSchemaV1, "nodes">): {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  width: number;
  height: number;
} {
  let minX = Number.POSITIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;
  for (const node of schema.nodes) {
    const x = finiteOr(node.x, 0);
    const y = finiteOr(node.y, 0);
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    maxX = Math.max(maxX, x + FLOW_NODE_WIDTH);
    maxY = Math.max(maxY, y + FLOW_NODE_HEIGHT);
  }
  if (!Number.isFinite(minX)) {
    return { minX: 0, minY: 0, maxX: 0, maxY: 0, width: 0, height: 0 };
  }
  return { minX, minY, maxX, maxY, width: maxX - minX, height: maxY - minY };
}

/** 让全部节点适配到视口内并居中；空流程返回默认视口。 */
export function fitFlowViewport(
  schema: Pick<FlowSchemaV1, "nodes">,
  width: number,
  height: number,
  padding = 48,
): FlowViewport {
  const bounds = flowSchemaBounds(schema);
  const safeWidth = Math.max(1, finiteOr(width, 1));
  const safeHeight = Math.max(1, finiteOr(height, 1));
  const safePadding = Math.max(0, finiteOr(padding, 0));
  if (bounds.width <= 0 || bounds.height <= 0) {
    return { ...FLOW_DEFAULT_VIEWPORT };
  }
  const availableWidth = Math.max(1, safeWidth - safePadding * 2);
  const availableHeight = Math.max(1, safeHeight - safePadding * 2);
  const zoom = clampFlowZoom(
    Math.min(1, availableWidth / bounds.width, availableHeight / bounds.height),
  );
  return {
    zoom,
    panX: (safeWidth - bounds.width * zoom) / 2 - bounds.minX * zoom,
    panY: (safeHeight - bounds.height * zoom) / 2 - bounds.minY * zoom,
  };
}

/** 吸附到网格坐标。 */
export function snapFlowValue(value: number, grid = FLOW_GRID_SIZE): number {
  if (!Number.isFinite(value)) return 0;
  const size = Number.isFinite(grid) && grid > 0 ? grid : FLOW_GRID_SIZE;
  return Math.round(value / size) * size;
}

export function snapFlowPoint(point: FlowPoint, grid = FLOW_GRID_SIZE): FlowPoint {
  return { x: snapFlowValue(point.x, grid), y: snapFlowValue(point.y, grid) };
}

interface AxisSnap {
  offset: number;
  guide: number;
}

function axisSnap(moving: number[], statics: number[], threshold: number): AxisSnap | null {
  let best: AxisSnap | null = null;
  for (const edge of moving) {
    for (const target of statics) {
      const offset = target - edge;
      if (Math.abs(offset) > threshold) continue;
      if (best === null || Math.abs(offset) < Math.abs(best.offset)) {
        best = { offset, guide: target };
      }
    }
  }
  return best;
}

/**
 * 拖拽吸附：先按网格取整，再与其它节点的左/中/右、上/中/下边缘对齐。
 *
 * <p>返回调整后的节点左上角坐标以及需要绘制的对齐参考线。
 */
export function computeFlowSnap(
  rect: FlowRect,
  others: FlowRect[],
  options: FlowSnapOptions = {},
): FlowSnapResult {
  const grid = options.grid === undefined ? FLOW_GRID_SIZE : options.grid;
  const threshold = Math.max(0, finiteOr(options.threshold, FLOW_SNAP_THRESHOLD));
  const base =
    grid === null
      ? { x: finiteOr(rect.x, 0), y: finiteOr(rect.y, 0) }
      : snapFlowPoint({ x: finiteOr(rect.x, 0), y: finiteOr(rect.y, 0) }, grid);
  const width = finiteOr(rect.width, FLOW_NODE_WIDTH);
  const height = finiteOr(rect.height, FLOW_NODE_HEIGHT);

  const staticX: number[] = [];
  const staticY: number[] = [];
  for (const other of others) {
    const ox = finiteOr(other.x, 0);
    const oy = finiteOr(other.y, 0);
    const ow = finiteOr(other.width, FLOW_NODE_WIDTH);
    const oh = finiteOr(other.height, FLOW_NODE_HEIGHT);
    staticX.push(ox, ox + ow / 2, ox + ow);
    staticY.push(oy, oy + oh / 2, oy + oh);
  }
  if (staticX.length === 0) return { point: base, guides: [] };

  const snapX = axisSnap([base.x, base.x + width / 2, base.x + width], staticX, threshold);
  const snapY = axisSnap([base.y, base.y + height / 2, base.y + height], staticY, threshold);

  const guides: FlowGuide[] = [];
  const point = { ...base };
  if (snapX) {
    point.x = base.x + snapX.offset;
    guides.push({ axis: "x", value: snapX.guide });
  }
  if (snapY) {
    point.y = base.y + snapY.offset;
    guides.push({ axis: "y", value: snapY.guide });
  }
  return { point, guides };
}

/** 两个矩形是否相交（用于框选）。 */
export function flowRectsIntersect(a: FlowRect, b: FlowRect): boolean {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}
