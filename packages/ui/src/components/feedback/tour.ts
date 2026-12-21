import type { TourPlacement } from "../../ui";

export const TOUR_CARD_WIDTH = 320;
export const TOUR_FALLBACK_HEIGHT = 160;

const VIEWPORT_MARGIN = 8;
const TARGET_GAP = 12;
const SIDES: readonly TourPlacement[] = ["bottom", "top", "right", "left"];

export interface TourRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface TourSize {
  width: number;
  height: number;
}

export interface TourPosition {
  top: number;
  left: number;
  placement: TourPlacement;
}

export interface ResolveTourPositionInput {
  target?: TourRect | null;
  viewport: TourSize;
  card: TourSize;
  placement?: TourPlacement;
  gap?: number;
  margin?: number;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), Math.max(min, max));
}

function centered(viewport: TourSize, card: TourSize, margin: number): TourPosition {
  return {
    top: Math.round(
      clamp((viewport.height - card.height) / 2, margin, viewport.height - card.height - margin),
    ),
    left: Math.round(
      clamp((viewport.width - card.width) / 2, margin, viewport.width - card.width - margin),
    ),
    placement: "center",
  };
}

function place(
  placement: Exclude<TourPlacement, "center">,
  target: TourRect,
  card: TourSize,
  gap: number,
): { top: number; left: number } {
  switch (placement) {
    case "top":
      return {
        top: target.y - gap - card.height,
        left: target.x + target.width / 2 - card.width / 2,
      };
    case "bottom":
      return {
        top: target.y + target.height + gap,
        left: target.x + target.width / 2 - card.width / 2,
      };
    case "left":
      return {
        top: target.y + target.height / 2 - card.height / 2,
        left: target.x - gap - card.width,
      };
    case "right":
      return {
        top: target.y + target.height / 2 - card.height / 2,
        left: target.x + target.width + gap,
      };
  }
}

/**
 * 计算引导卡片位置：优先请求的方位，放不下时按 下→上→右→左 翻转，
 * 全部放不下则保持请求方位并夹紧到视口内；缺少目标时居中。
 */
export function resolveTourPosition(input: ResolveTourPositionInput): TourPosition {
  const viewport = {
    width: Number.isFinite(input.viewport.width) ? Math.max(1, input.viewport.width) : 1,
    height: Number.isFinite(input.viewport.height) ? Math.max(1, input.viewport.height) : 1,
  };
  const card = {
    width: Number.isFinite(input.card.width) ? Math.max(1, input.card.width) : 1,
    height: Number.isFinite(input.card.height) ? Math.max(1, input.card.height) : 1,
  };
  const margin = Number.isFinite(input.margin)
    ? Math.max(0, input.margin as number)
    : VIEWPORT_MARGIN;
  const gap = Number.isFinite(input.gap) ? (input.gap as number) : TARGET_GAP;
  const target = input.target;
  if (
    !target ||
    !Number.isFinite(target.x) ||
    !Number.isFinite(target.y) ||
    !Number.isFinite(target.width) ||
    !Number.isFinite(target.height) ||
    target.width <= 0 ||
    target.height <= 0
  ) {
    return centered(viewport, card, margin);
  }

  const preferred = input.placement ?? "bottom";
  if (preferred === "center") return centered(viewport, card, margin);

  const order = [preferred, ...SIDES.filter((side) => side !== preferred)];
  for (const side of order) {
    const { top, left } = place(side as Exclude<TourPlacement, "center">, target, card, gap);
    const fits =
      top >= margin &&
      left >= margin &&
      top + card.height <= viewport.height - margin &&
      left + card.width <= viewport.width - margin;
    if (fits) return { top: Math.round(top), left: Math.round(left), placement: side };
  }

  const fallback = place(preferred as Exclude<TourPlacement, "center">, target, card, gap);
  return {
    top: Math.round(clamp(fallback.top, margin, viewport.height - card.height - margin)),
    left: Math.round(clamp(fallback.left, margin, viewport.width - card.width - margin)),
    placement: preferred,
  };
}
