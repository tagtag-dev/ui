import { describe, expect, it } from "vite-plus/test";
import {
  clampNumber,
  emptyNumberRange,
  formatAmount,
  normalizeRange,
  parseAmount,
  plainNumber,
  roundTo,
  toNullableNumber,
} from "../components/form/number";
import { describeFileReject, formatBytes, validateFiles } from "../components/form/file";

const makeFile = (name: string, size: number): File => ({ name, size }) as File;

describe("金额格式化", () => {
  it("按精度输出千分位", () => {
    expect(formatAmount(1234.5)).toBe("1,234.50");
    expect(formatAmount(1234.5, 0)).toBe("1,235");
  });

  it("空值与非法值返回空字符串", () => {
    expect(formatAmount(null)).toBe("");
    expect(formatAmount(undefined)).toBe("");
    expect(formatAmount(Number.NaN)).toBe("");
  });

  it("非法精度被归一化而不抛错", () => {
    expect(() => formatAmount(1.5, -1)).not.toThrow();
    expect(formatAmount(1.5, -1)).toBe("2");
    expect(() => formatAmount(1.5, 99)).not.toThrow();
    expect(formatAmount(1.5, Number.NaN)).toBe("1.50");
  });

  it("plainNumber 输出不带千分位的编辑态文本", () => {
    expect(plainNumber(1234.5)).toBe("1234.5");
    expect(plainNumber(null)).toBe("");
  });
});

describe("金额解析", () => {
  it("忽略货币符号与千分位", () => {
    expect(parseAmount("¥1,234.50")).toBe(1234.5);
    expect(parseAmount("-1,000")).toBe(-1000);
  });

  it("空值与残缺输入返回 null", () => {
    expect(parseAmount("")).toBeNull();
    expect(parseAmount("-")).toBeNull();
    expect(parseAmount(".")).toBeNull();
    expect(parseAmount("abc")).toBeNull();
  });
});

describe("数值收敛", () => {
  it("roundTo 按指定精度四舍五入", () => {
    expect(roundTo(1.2345, 2)).toBe(1.23);
    expect(roundTo(1.2355, 2)).toBe(1.24);
    expect(roundTo(12.345, 0)).toBe(12);
    expect(roundTo(12.6, -1)).toBe(13);
    expect(roundTo(1.5, Number.NaN)).toBe(1.5);
  });

  it("clampNumber 收敛到区间内", () => {
    expect(clampNumber(150, 0, 100)).toBe(100);
    expect(clampNumber(-5, 0)).toBe(0);
    expect(clampNumber(5, 0, 100)).toBe(5);
  });

  it("clampNumber 忽略非有限边界", () => {
    expect(clampNumber(5, Number.NaN, Number.NaN)).toBe(5);
    expect(clampNumber(5, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY)).toBe(5);
    expect(clampNumber(-5, Number.NEGATIVE_INFINITY, 10)).toBe(-5);
    expect(clampNumber(50, 0, Number.POSITIVE_INFINITY)).toBe(50);
  });

  it("toNullableNumber 把空串与非法值归一为 null", () => {
    expect(toNullableNumber("")).toBeNull();
    expect(toNullableNumber("  ")).toBeNull();
    expect(toNullableNumber("12.5")).toBe(12.5);
    expect(toNullableNumber(0)).toBe(0);
  });

  it("normalizeRange 补齐缺失字段", () => {
    expect(normalizeRange({ min: 3 })).toEqual({ min: 3, max: null });
    expect(normalizeRange(null)).toEqual(emptyNumberRange());
  });
});

describe("文件校验", () => {
  it("过滤超出大小上限的文件", () => {
    const files = [makeFile("a.txt", 10), makeFile("b.txt", 3)];
    const result = validateFiles(files, { maxSize: 5 });

    expect(result.accepted.map((file) => file.name)).toEqual(["b.txt"]);
    expect(result.rejected.map((file) => file.name)).toEqual(["a.txt"]);
    expect(result.reason).toBe("size");
  });

  it("截断超出数量上限的文件", () => {
    const files = [makeFile("a", 1), makeFile("b", 1), makeFile("c", 1)];
    const result = validateFiles(files, { maxFiles: 2 });

    expect(result.accepted.map((file) => file.name)).toEqual(["a", "b"]);
    expect(result.rejected.map((file) => file.name)).toEqual(["c"]);
    expect(result.reason).toBe("count");
  });

  it("无约束时全部通过", () => {
    const files = [makeFile("a", 100), makeFile("b", 100)];
    const result = validateFiles(files);

    expect(result.accepted).toHaveLength(2);
    expect(result.rejected).toHaveLength(0);
    expect(result.reason).toBeUndefined();
  });

  it("formatBytes 输出人类可读体积", () => {
    expect(formatBytes(0)).toBe("0 B");
    expect(formatBytes(1536)).toBe("1.5 KB");
    expect(formatBytes(1024 * 1024 * 2)).toBe("2.0 MB");
  });

  it("describeFileReject 覆盖三类原因", () => {
    expect(describeFileReject("size", [makeFile("big.zip", 1)], { maxSize: 1024 })).toContain(
      "1.0 KB",
    );
    expect(describeFileReject("count", [makeFile("c", 1)], { maxFiles: 2 })).toContain("最多 2 个");
    expect(describeFileReject("accept", [makeFile("x.exe", 1)])).toContain("文件类型不支持");
  });
});
