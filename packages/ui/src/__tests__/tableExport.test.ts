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
});

describe("downloadCsv", () => {
  it("创建带 BOM 的 CSV Blob，触发下载并释放地址", () => {
    const anchor = document.createElement("a");
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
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
      expect(revokeObjectURL).toHaveBeenCalledWith("blob:tagtag");
    } finally {
      URL.createObjectURL = originalCreate;
      URL.revokeObjectURL = originalRevoke;
      click.mockRestore();
      createElement.mockRestore();
    }
  });
});
