import { describe, expect, it } from "vite-plus/test";
import {
  digitsOnly,
  formatChinaPhone,
  isChinaMobile,
  normalizePhone,
} from "../components/form/phone";

describe("digitsOnly", () => {
  it("剥离非数字字符", () => {
    expect(digitsOnly("138-0013 8000")).toBe("13800138000");
    expect(digitsOnly("+86 (138) 0013-8000")).toBe("8613800138000");
  });

  it("按最大位数截断", () => {
    expect(digitsOnly("138001380001234", 11)).toBe("13800138000");
    expect(digitsOnly("abc")).toBe("");
  });

  it("非有限或非正数上限视为不限制，小数上限向下取整", () => {
    expect(digitsOnly("13800138000", Number.POSITIVE_INFINITY)).toBe("13800138000");
    expect(digitsOnly("13800138000", Number.NaN)).toBe("13800138000");
    expect(digitsOnly("13800138000", 0)).toBe("13800138000");
    expect(digitsOnly("13800138000", -1)).toBe("13800138000");
    expect(digitsOnly("13800138000", 3.9)).toBe("138");
  });
});

describe("normalizePhone", () => {
  it("去掉国家码、空格与连字符", () => {
    expect(normalizePhone("+86 138-0013-8000")).toBe("13800138000");
    expect(normalizePhone("8613800138000")).toBe("13800138000");
    expect(normalizePhone("138 0013 8000")).toBe("13800138000");
  });

  it("保留非 86 前缀的数字", () => {
    expect(normalizePhone("13800138000")).toBe("13800138000");
  });
});

describe("isChinaMobile", () => {
  it("校验合法手机号", () => {
    expect(isChinaMobile("13800138000")).toBe(true);
    expect(isChinaMobile("+86 138 0013 8000")).toBe(true);
  });

  it("拒绝非法号码", () => {
    expect(isChinaMobile("12800138000")).toBe(false);
    expect(isChinaMobile("1380013800")).toBe(false);
    expect(isChinaMobile("")).toBe(false);
  });
});

describe("formatChinaPhone", () => {
  it("按 3-4-4 分组", () => {
    expect(formatChinaPhone("13800138000")).toBe("138 0013 8000");
  });

  it("不足位时按已有位数分组", () => {
    expect(formatChinaPhone("1380")).toBe("138 0");
    expect(formatChinaPhone("138")).toBe("138");
    expect(formatChinaPhone("")).toBe("");
  });
});
