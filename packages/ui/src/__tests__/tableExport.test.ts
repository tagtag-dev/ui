import { describe, expect, it, vi } from "vite-plus/test";
import type { DataTableColumn } from "../ui";
import { buildCsv, downloadCsv, toCsvCell } from "../composables/useTableExport";

describe("toCsvCell", () => {
  it("空值输出空串", () => {
    expect(toCsvCell(null)).toBe('""');
    expect(toCsvCell(undefined)).toBe('""');
  });

  it("转义双引号", () => {
    expect(toCsvCell('a"b')).toBe('"a""b"');
  });

  it("对象转 JSON 后再转义", () => {
    expect(toCsvCell({ a: 1 })).toBe('"{""a"":1}"');
  });

  it("循环引用或无法序列化的对象退化为空串", () => {
    const circular: Record<string, unknown> = {};
    circular.self = circular;
    expect(toCsvCell(circular)).toBe('""');
    expect(toCsvCell({ toJSON: () => undefined })).toBe('""');
  });
});

describe("buildCsv", () => {
  it("生成表头与数据行", () => {
    const columns: DataTableColumn[] = [
      { key: "name", label: "姓名" },
      { key: "age", label: "年龄" },
    ];
    const csv = buildCsv(columns, [
      { name: "李雷", age: 30 },
      { name: '韩"梅梅', age: null },
    ]);

    expect(csv.split("\r\n")).toEqual(['"姓名","年龄"', '"李雷","30"', '"韩""梅梅",""']);
  });

  it("无 label 时回退到 key", () => {
    expect(buildCsv([{ key: "id" }], [{ id: 1 }])).toBe('"id"\r\n"1"');
  });

  it("数据行为 null/undefined 时按空单元格输出", () => {
    const columns: DataTableColumn[] = [
      { key: "name", label: "姓名" },
      { key: "age", label: "年龄" },
    ];
    expect(buildCsv(columns, [null, undefined])).toBe('"姓名","年龄"\r\n"",""\r\n"",""');
  });
});

describe("downloadCsv", () => {
  it("创建带 BOM 的 CSV Blob，触发下载并延迟释放地址", async () => {
    const anchor = document.createElement("a");
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {
      expect(anchor.parentElement).toBe(document.body);
    });
    const createElement = vi.spyOn(document, "createElement").mockReturnValue(anchor);
    const createObjectURL = vi.fn((blob: Blob) => {
      expect(blob.type).toBe("text/csv;charset=utf-8");
      return "blob:tagtag";
    });
    const revokeObjectURL = vi.fn();
    const originalCreate = URL.createObjectURL.bind(URL);
    const originalRevoke = URL.revokeObjectURL.bind(URL);
    URL.createObjectURL = createObjectURL;
    URL.revokeObjectURL = revokeObjectURL;

    try {
      downloadCsv('"姓名"\r\n"李雷"', "users.csv");

      expect(createObjectURL).toHaveBeenCalledTimes(1);
      expect(anchor.getAttribute("download")).toBe("users.csv");
      expect(anchor.getAttribute("href")).toBe("blob:tagtag");
      expect(click).toHaveBeenCalledTimes(1);
      // 点击后立即清理临时锚点，避免残留 DOM 节点。
      expect(anchor.parentElement).toBeNull();
      // 释放被延到下一个宏任务，避免部分浏览器取消下载。
      expect(revokeObjectURL).not.toHaveBeenCalled();
      await new Promise((resolve) => setTimeout(resolve, 0));
      expect(revokeObjectURL).toHaveBeenCalledWith("blob:tagtag");
    } finally {
      URL.createObjectURL = originalCreate;
      URL.revokeObjectURL = originalRevoke;
      click.mockRestore();
      createElement.mockRestore();
    }
  });
});
