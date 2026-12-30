import { describe, expect, it } from "vite-plus/test";
import {
  clampSpanValue,
  resolveDragSpan,
  resolveGridColumnStepPx,
  resolveGridTrackMetrics,
  spanAriaValueText,
  spanFractionLabel,
} from "../grid";
import { createFormSchema } from "../operations";
import { useFormDesigner } from "../composables/useFormDesigner";

describe("列宽拖拽栅格计算", () => {
  it("clampSpanValue 收敛到 1–24 并处理非法值", () => {
    expect(clampSpanValue(12)).toBe(12);
    expect(clampSpanValue(12.4)).toBe(12);
    expect(clampSpanValue(12.6)).toBe(13);
    expect(clampSpanValue(0)).toBe(1);
    expect(clampSpanValue(-5)).toBe(1);
    expect(clampSpanValue(99)).toBe(24);
    expect(clampSpanValue(Number.NaN)).toBe(24);
    expect(clampSpanValue(Number.POSITIVE_INFINITY)).toBe(24);
    expect(clampSpanValue("12")).toBe(24);
    expect(clampSpanValue(undefined)).toBe(24);
  });

  it("resolveGridColumnStepPx 优先使用 24 轨道实测宽度与列间距", () => {
    const tracks = Array.from({ length: 24 }, () => "40px").join(" ");
    expect(resolveGridColumnStepPx(tracks, 1000, 10)).toBe(50);
    expect(resolveGridColumnStepPx(tracks, 1000, -4)).toBe(40);
    expect(resolveGridColumnStepPx(tracks, 1000, Number.NaN)).toBe(40);
  });

  it("resolveGridColumnStepPx 在单列或非法轨道下禁用拖拽", () => {
    expect(resolveGridColumnStepPx("320px", 320, 12)).toBe(0);
    expect(resolveGridColumnStepPx("0px 0px", 320, 12)).toBe(0);
    const zeroTracks = Array.from({ length: 24 }, () => "0px").join(" ");
    expect(resolveGridColumnStepPx(zeroTracks, 320, 12)).toBe(0);
  });

  it("resolveGridColumnStepPx 在模板未解析为轨道像素时回退内容宽度估算", () => {
    expect(resolveGridColumnStepPx("repeat(24, minmax(0, 1fr))", 960, 24)).toBe(41);
    expect(resolveGridColumnStepPx("", 960, 0)).toBe(40);
    expect(resolveGridColumnStepPx("none", 0, 10)).toBe(0);
    expect(resolveGridColumnStepPx("none", -20, 10)).toBe(0);
    expect(resolveGridColumnStepPx("none", Number.NaN, 10)).toBe(0);
  });

  it("resolveGridTrackMetrics 同时返回轨道宽度与含间距步进", () => {
    const tracks = Array.from({ length: 24 }, () => "30px").join(" ");
    expect(resolveGridTrackMetrics(tracks, 800, 10)).toEqual({ trackPx: 30, stepPx: 40 });
    expect(resolveGridTrackMetrics(tracks, 800, -5)).toEqual({ trackPx: 30, stepPx: 30 });
    expect(resolveGridTrackMetrics("repeat(24, 1fr)", 912, 12)).toEqual({
      trackPx: 26.5,
      stepPx: 38.5,
    });
    expect(resolveGridTrackMetrics("100px", 100, 8)).toEqual({ trackPx: 0, stepPx: 0 });
  });

  it("spanFractionLabel 与 spanAriaValueText 输出约分比例与读屏文案", () => {
    expect(spanFractionLabel(24)).toBe("整行");
    expect(spanFractionLabel("full")).toBe("整行");
    expect(spanFractionLabel(12)).toBe("1/2");
    expect(spanFractionLabel(16)).toBe("2/3");
    expect(spanFractionLabel(20)).toBe("5/6");
    expect(spanFractionLabel(4)).toBe("1/6");
    expect(spanFractionLabel(5)).toBe("5/24");
    expect(spanAriaValueText(12)).toBe("12/24，1/2，占宽 50%");
    expect(spanAriaValueText(24)).toBe("24/24，整行，占宽 100%");
    expect(spanAriaValueText(18)).toBe("18/24，3/4，占宽 75%");
  });

  it("resolveDragSpan 根据位移吸附栅格并限制上下界", () => {
    expect(resolveDragSpan(12, 100, 40)).toBe(15);
    expect(resolveDragSpan(12, -120, 40)).toBe(9);
    expect(resolveDragSpan(2, -500, 40)).toBe(1);
    expect(resolveDragSpan(20, 500, 40)).toBe(24);
    expect(resolveDragSpan("full", 80, 40)).toBe(24);
    expect(resolveDragSpan(12, 80, 0)).toBe(12);
    expect(resolveDragSpan(12, 80, -2)).toBe(12);
    expect(resolveDragSpan(12, Number.NaN, 40)).toBe(12);
    expect(resolveDragSpan(12, 40, Number.NaN)).toBe(12);
  });

  it("单次拖拽提交合并为一步撤销，键盘连续微调可合并", () => {
    let clock = 1000;
    const designer = useFormDesigner({
      schema: {
        fields: [{ key: "f1", name: "title", widget: "input", span: 12 }],
      },
      now: () => clock,
    });
    designer.update("f1", { span: 18 }, null);
    expect(designer.selectedField.value?.span).toBe(18);
    designer.undo();
    expect(designer.selectedField.value?.span).toBe(12);
    designer.redo();
    expect(designer.selectedField.value?.span).toBe(18);

    designer.update("f1", { span: 13 }, "f1:span");
    clock += 50;
    designer.update("f1", { span: 14 }, "f1:span");
    expect(designer.selectedField.value?.span).toBe(14);
    designer.undo();
    expect(designer.selectedField.value?.span).toBe(18);

    expect(createFormSchema(designer.schema.value).columns).toBe(24);
  });
});
