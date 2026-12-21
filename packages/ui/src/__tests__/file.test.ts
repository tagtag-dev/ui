import { describe, expect, it } from "vite-plus/test";
import {
  describeFileReject,
  formatBytes,
  matchesAccept,
  validateFiles,
} from "../components/form/file";

function file(name: string, size: number): File {
  return { name, size } as File;
}

describe("formatBytes", () => {
  it("空值与 0 返回 0 B", () => {
    expect(formatBytes()).toBe("0 B");
    expect(formatBytes(0)).toBe("0 B");
    expect(formatBytes(-1)).toBe("0 B");
    expect(formatBytes(Number.NaN)).toBe("0 B");
    expect(formatBytes(Number.POSITIVE_INFINITY)).toBe("0 B");
  });

  it("按 1024 进制换算并控制小数位", () => {
    expect(formatBytes(512)).toBe("512 B");
    expect(formatBytes(1024)).toBe("1.0 KB");
    expect(formatBytes(1536)).toBe("1.5 KB");
    expect(formatBytes(10 * 1024)).toBe("10 KB");
    expect(formatBytes(1024 ** 2)).toBe("1.0 MB");
  });
});

describe("validateFiles", () => {
  it("未设置限制时全部通过", () => {
    const files = [file("a.txt", 1), file("b.txt", 2)];
    expect(validateFiles(files)).toEqual({ accepted: files, rejected: [], reason: undefined });
  });

  it("按大小过滤并记录 size 原因", () => {
    const small = file("small.txt", 10);
    const large = file("large.txt", 200);
    const result = validateFiles([small, large], { maxSize: 100 });

    expect(result.accepted).toEqual([small]);
    expect(result.rejected).toEqual([large]);
    expect(result.reason).toBe("size");
  });

  it("按数量截断并记录 count 原因", () => {
    const files = [file("a", 1), file("b", 1), file("c", 1)];
    const result = validateFiles(files, { maxFiles: 2 });

    expect(result.accepted).toEqual(files.slice(0, 2));
    expect(result.rejected).toEqual(files.slice(2));
    expect(result.reason).toBe("count");
  });

  it("数量上限非法值归一化：负数拒绝全部，NaN 视为不限制", () => {
    const files = [file("a", 1), file("b", 1)];

    const negative = validateFiles(files, { maxFiles: -1 });
    expect(negative.accepted).toEqual([]);
    expect(negative.rejected).toEqual(files);
    expect(negative.reason).toBe("count");

    const invalid = validateFiles(files, { maxFiles: Number.NaN });
    expect(invalid.accepted).toEqual(files);
    expect(invalid.rejected).toEqual([]);
    expect(invalid.reason).toBeUndefined();
  });

  it("大小与数量同时超限时优先保留 size 原因", () => {
    const ok = file("ok", 1);
    const tooLarge = file("too-large", 100);
    const overflow = file("overflow", 1);
    const result = validateFiles([ok, tooLarge, overflow], { maxSize: 10, maxFiles: 1 });

    expect(result.accepted).toEqual([ok]);
    expect(result.rejected).toEqual([tooLarge, overflow]);
    expect(result.reason).toBe("size");
  });

  it("按 accept 过滤 MIME、通配与扩展名并记录 accept 原因", () => {
    const image = new File(["x"], "photo.png", { type: "image/png" });
    const text = new File(["x"], "note.txt", { type: "text/plain" });
    const result = validateFiles([image, text], { accept: "image/*" });

    expect(result.accepted).toEqual([image]);
    expect(result.rejected).toEqual([text]);
    expect(result.reason).toBe("accept");
  });
});

describe("matchesAccept", () => {
  it("空约束与通配符放行所有文件", () => {
    const any = new File(["x"], "a.bin", { type: "application/octet-stream" });
    expect(matchesAccept(any)).toBe(true);
    expect(matchesAccept(any, "")).toBe(true);
    expect(matchesAccept(any, " , ")).toBe(true);
    expect(matchesAccept(any, "*/*")).toBe(true);
  });

  it("精确 MIME、类型通配与扩展名均可命中", () => {
    const png = new File(["x"], "photo.png", { type: "image/png" });
    expect(matchesAccept(png, "image/png")).toBe(true);
    expect(matchesAccept(png, "image/*")).toBe(true);
    expect(matchesAccept(png, ".png")).toBe(true);
    expect(matchesAccept(png, ".jpg, image/png")).toBe(true);
    expect(matchesAccept(png, "text/plain")).toBe(false);
  });
});

describe("describeFileReject", () => {
  it("size 提示包含上限与文件名", () => {
    const message = describeFileReject("size", [file("a.png", 1)], { maxSize: 1024 });
    expect(message).toContain("1.0 KB");
    expect(message).toContain("a.png");
  });

  it("count 提示包含数量上限", () => {
    const message = describeFileReject("count", [file("a.png", 1)], { maxFiles: 3 });
    expect(message).toContain("最多 3 个");
  });

  it("未知原因回退为类型不支持", () => {
    const message = describeFileReject(undefined, [file("a.exe", 1)]);
    expect(message).toContain("文件类型不支持");
    expect(message).toContain("a.exe");
  });
});
