import { describe, expect, it } from "vite-plus/test";
import {
  createVirtualWindow,
  readListPath,
  resolveListKey,
  selectionKeys,
} from "../components/data/list";

describe("list helpers", () => {
  it("readListPath 读取嵌套字段并安全回退", () => {
    expect(readListPath({ user: { id: 7 } }, "user.id")).toBe(7);
    expect(readListPath({ user: null }, "user.id")).toBeUndefined();
    expect(readListPath({ a: 1 }, "")).toBeUndefined();
  });

  it("resolveListKey 支持字段路径、函数与索引回退", () => {
    expect(resolveListKey({ id: "a1" }, 0, "id")).toBe("a1");
    expect(resolveListKey({ id: {} }, 2, "id")).toBe(2);
    expect(resolveListKey({ id: "b" }, 0, "missing")).toBe(0);
    expect(resolveListKey({}, 3, (_item, index) => index)).toBe(3);
    expect(resolveListKey({}, 4, () => "custom")).toBe("custom");
    expect(resolveListKey({}, 5, () => undefined as unknown as string)).toBe(5);
    expect(resolveListKey({}, 6)).toBe(6);
  });

  it("selectionKeys 统一单选与多选值", () => {
    expect(selectionKeys(["a", 2, null, {}], true)).toEqual(["a", 2]);
    expect(selectionKeys("a", true)).toEqual([]);
    expect(selectionKeys("a", false)).toEqual(["a"]);
    expect(selectionKeys(2, false)).toEqual([2]);
    expect(selectionKeys(null, false)).toEqual([]);
  });

  it("createVirtualWindow 计算可视窗口与总高度", () => {
    expect(
      createVirtualWindow({ scrollTop: 0, viewportHeight: 200, itemHeight: 40, total: 0 }),
    ).toEqual({
      start: 0,
      end: 0,
      totalHeight: 0,
      offset: 0,
      visibleCount: 0,
    });

    expect(
      createVirtualWindow({
        scrollTop: 100,
        viewportHeight: 200,
        itemHeight: 40,
        total: 100,
        overscan: 1,
      }),
    ).toEqual({
      start: 1,
      end: 9,
      totalHeight: 4000,
      offset: 40,
      visibleCount: 8,
    });
  });

  it("createVirtualWindow 对越界输入做收敛", () => {
    const result = createVirtualWindow({
      scrollTop: -10,
      viewportHeight: -20,
      itemHeight: 0,
      total: 3.9,
      overscan: -1,
    });
    expect(result.totalHeight).toBe(3);
    expect(result.start).toBe(0);
    expect(result.end).toBe(0);
  });

  it("createVirtualWindow 遇到 NaN / Infinity 时回退到安全值", () => {
    const result = createVirtualWindow({
      scrollTop: Number.NaN,
      viewportHeight: Number.NaN,
      itemHeight: Number.NaN,
      total: 10,
      overscan: Number.NaN,
    });
    expect(result).toEqual({
      start: 0,
      end: 3,
      totalHeight: 10,
      offset: 0,
      visibleCount: 3,
    });

    const infinite = createVirtualWindow({
      scrollTop: Number.POSITIVE_INFINITY,
      viewportHeight: 100,
      itemHeight: 40,
      total: Number.POSITIVE_INFINITY,
    });
    expect(infinite.totalHeight).toBe(0);
    expect(infinite.start).toBe(0);
    expect(infinite.end).toBe(0);
  });
});
