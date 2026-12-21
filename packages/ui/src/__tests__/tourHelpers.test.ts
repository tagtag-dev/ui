import { describe, expect, it } from "vite-plus/test";
import {
  resolveTourPosition,
  TOUR_CARD_WIDTH,
  TOUR_FALLBACK_HEIGHT,
} from "../components/feedback/tour";

const viewport = { width: 1000, height: 800 };
const card = { width: TOUR_CARD_WIDTH, height: TOUR_FALLBACK_HEIGHT };

describe("resolveTourPosition", () => {
  it("缺少目标或目标尺寸为零时居中展示", () => {
    expect(resolveTourPosition({ viewport, card })).toEqual({
      top: 320,
      left: 340,
      placement: "center",
    });
    expect(
      resolveTourPosition({ target: { x: 10, y: 10, width: 0, height: 40 }, viewport, card }),
    ).toEqual({ top: 320, left: 340, placement: "center" });
  });

  it("按请求方位定位在目标下方并水平居中", () => {
    const position = resolveTourPosition({
      target: { x: 300, y: 100, width: 80, height: 32 },
      viewport,
      card,
      placement: "bottom",
    });
    expect(position).toEqual({ top: 144, left: 180, placement: "bottom" });
  });

  it("下方空间不足时自动翻转到上方", () => {
    const position = resolveTourPosition({
      target: { x: 300, y: 700, width: 80, height: 40 },
      viewport,
      card,
      placement: "bottom",
    });
    expect(position).toEqual({ top: 528, left: 180, placement: "top" });
  });

  it("请求右方位空间足够时落在目标右侧，放不下时翻转", () => {
    const right = resolveTourPosition({
      target: { x: 10, y: 100, width: 60, height: 40 },
      viewport,
      card,
      placement: "right",
    });
    expect(right).toEqual({ top: 40, left: 82, placement: "right" });

    const fallback = resolveTourPosition({
      target: { x: 10, y: 100, width: 700, height: 40 },
      viewport,
      card,
      placement: "right",
    });
    expect(fallback.placement).toBe("bottom");
  });

  it("所有方位都放不下时保持请求方位并夹紧到视口内", () => {
    const position = resolveTourPosition({
      target: { x: 50, y: 50, width: 900, height: 700 },
      viewport,
      card,
      placement: "left",
    });
    expect(position.placement).toBe("left");
    expect(position.top).toBeGreaterThanOrEqual(8);
    expect(position.left).toBeGreaterThanOrEqual(8);
    expect(position.left + card.width).toBeLessThanOrEqual(viewport.width - 8);
    expect(position.top + card.height).toBeLessThanOrEqual(viewport.height - 8);
  });

  it("视口很窄时将卡片夹紧在边距内", () => {
    const position = resolveTourPosition({
      target: { x: 300, y: 100, width: 80, height: 32 },
      viewport: { width: 200, height: 300 },
      card,
    });
    expect(position.left).toBeGreaterThanOrEqual(8);
  });

  it("placement=center 时忽略目标直接居中", () => {
    expect(
      resolveTourPosition({
        target: { x: 100, y: 100, width: 60, height: 30 },
        viewport,
        card,
        placement: "center",
      }),
    ).toEqual({ top: 320, left: 340, placement: "center" });
  });

  it("视口 / 卡片 / 目标 / 间距为非有限值时仍输出有限坐标", () => {
    const position = resolveTourPosition({
      target: { x: Number.NaN, y: 0, width: 60, height: 30 },
      viewport: { width: Number.NaN, height: Number.POSITIVE_INFINITY },
      card: { width: Number.NaN, height: Number.NaN },
      margin: Number.NaN,
      gap: Number.NaN,
    });
    expect(Number.isFinite(position.top)).toBe(true);
    expect(Number.isFinite(position.left)).toBe(true);
    expect(position.placement).toBe("center");
  });
});
