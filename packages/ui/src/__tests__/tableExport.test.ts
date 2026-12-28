import { describe, expect, it, vi } from "vite-plus/test";
import type { DataTableColumn } from "../ui";
import { buildCsv, downloadCsv, toCsvCell } from "../composables/useTableExport";
import { buildXlsx, downloadXlsx, zipStore } from "../composables/tableXlsx";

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

  it("导出复用列 formatter 且异常时回退原值", () => {
    const columns: DataTableColumn[] = [
      {
        key: "name",
        label: "姓名",
        formatter: (value, row) => `${String(value)}/${(row as { id: number }).id}`,
      },
      {
        key: "age",
        label: "年龄",
        formatter: () => {
          throw new Error("boom");
        },
      },
    ];
    expect(buildCsv(columns, [{ id: 7, name: "张三", age: 28 }])).toBe(
      '"姓名","年龄"\r\n"张三/7","28"',
    );
  });
});

describe("zipStore", () => {
  it("以 store 方式写出可定位的 ZIP 结构", () => {
    const files = [
      { name: "a.txt", data: new TextEncoder().encode("hello") },
      { name: "b.txt", data: new TextEncoder().encode("world") },
    ];
    const bytes = zipStore(files);
    const view = new DataView(bytes.buffer);
    expect(view.getUint32(0, true)).toBe(0x04034b50);
    expect(view.getUint32(bytes.length - 22, true)).toBe(0x06054b50);
    expect(view.getUint16(bytes.length - 22 + 10, true)).toBe(2);
    const text = new TextDecoder().decode(bytes);
    expect(text).toContain("a.txt");
    expect(text).toContain("hello");
    expect(text).toContain("b.txt");
    expect(text).toContain("world");
  });
});

describe("buildXlsx", () => {
  const columns: DataTableColumn[] = [
    { key: "name", label: "姓名" },
    { key: "age", label: "年龄" },
    { key: "active", label: "启用" },
    { key: "remark", label: "备注" },
  ];

  it("生成包含工作簿与工作表的最小 xlsx 字节流", () => {
    const bytes = buildXlsx(
      columns,
      [
        { name: "李雷", age: 30, active: true, remark: '含 <标签> & "引号"' },
        { name: " 韩梅梅 ", age: null, active: false, remark: " 前后空格 " },
      ],
      "用户报表",
    );

    expect(bytes[0]).toBe(0x50);
    expect(bytes[1]).toBe(0x4b);
    const text = new TextDecoder().decode(bytes);
    expect(text).toContain("[Content_Types].xml");
    expect(text).toContain("_rels/.rels");
    expect(text).toContain("xl/workbook.xml");
    expect(text).toContain("xl/_rels/workbook.xml.rels");
    expect(text).toContain("xl/worksheets/sheet1.xml");
    expect(text).toContain('name="用户报表"');
    expect(text).toContain('<c r="A1" t="inlineStr"><is><t>姓名</t></is></c>');
    expect(text).toContain('<c r="B2"><v>30</v></c>');
    expect(text).toContain('<c r="C2" t="b"><v>1</v></c>');
    expect(text).toContain('<c r="C3" t="b"><v>0</v></c>');
    expect(text).toContain('t="inlineStr"');
    expect(text).toContain("含 &lt;标签&gt; &amp; &quot;引号&quot;");
    expect(text).toContain('xml:space="preserve"');
    expect(text).toContain("前后空格");
    expect(text).toContain('<c r="B3" t="inlineStr"><is><t></t></is></c>');
  });

  it("非法工作表名会被清洗并截断到 31 个字符", () => {
    const longName = "bad[name]/x".padEnd(50, "!");
    const text = new TextDecoder().decode(buildXlsx([{ key: "a", label: "列" }], [], longName));
    const match = /<sheet name="([^"]+)"/.exec(text);
    expect(match).toBeTruthy();
    expect(match![1]).not.toMatch(/[[\]:*?/\\]/);
    expect(match![1]!.length).toBeLessThanOrEqual(31);
  });

  it("空值输出空 inlineStr，未命名工作表回退 Sheet1", () => {
    const text = new TextDecoder().decode(
      buildXlsx([{ key: "name" }], [{ name: undefined }, null], ""),
    );
    expect(text).toContain('<c r="A1" t="inlineStr"><is><t>name</t></is></c>');
    expect(text).toContain("sheet1.xml");
    expect(text).not.toContain('<sheet name=""');
    expect(text).toContain('<sheet name="Sheet1"');
  });
});

describe("downloadXlsx", () => {
  it("以 xlsx MIME 创建 Blob 并触发下载", async () => {
    const anchor = document.createElement("a");
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    const createElement = vi.spyOn(document, "createElement").mockReturnValue(anchor);
    const createObjectURL = vi.fn((blob: Blob) => {
      expect(blob.type).toBe("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      return "blob:xlsx";
    });
    const revokeObjectURL = vi.fn();
    const originalCreate = URL.createObjectURL.bind(URL);
    const originalRevoke = URL.revokeObjectURL.bind(URL);
    URL.createObjectURL = createObjectURL;
    URL.revokeObjectURL = revokeObjectURL;

    try {
      downloadXlsx(new Uint8Array([1, 2, 3]), "report.xlsx");

      expect(createObjectURL).toHaveBeenCalledTimes(1);
      expect(anchor.getAttribute("download")).toBe("report.xlsx");
      expect(anchor.getAttribute("href")).toBe("blob:xlsx");
      expect(click).toHaveBeenCalledTimes(1);
      expect(anchor.parentElement).toBeNull();
      expect(revokeObjectURL).not.toHaveBeenCalled();
      await new Promise((resolve) => setTimeout(resolve, 0));
      expect(revokeObjectURL).toHaveBeenCalledWith("blob:xlsx");
    } finally {
      URL.createObjectURL = originalCreate;
      URL.revokeObjectURL = originalRevoke;
      click.mockRestore();
      createElement.mockRestore();
    }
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
