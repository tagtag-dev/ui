import type { DataTableColumn } from "../ui";

/** CSV 单元格文本：对象转 JSON（循环引用 / 无法序列化时退化为空串）。 */
function cellText(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "object") {
    try {
      return JSON.stringify(value) ?? "";
    } catch {
      return "";
    }
  }
  return String(value as string | number | boolean);
}

/** CSV 单元格：对象转 JSON，统一转义双引号并包裹。 */
export function toCsvCell(value: unknown): string {
  return `"${cellText(value).replaceAll('"', '""')}"`;
}

/** 按列定义构建 CSV 文本（下载时再补 BOM）。 */
export function buildCsv(columns: DataTableColumn[], rows: unknown[]): string {
  const header = columns.map((column) => toCsvCell(column.label ?? column.key)).join(",");
  const lines = rows.map((row) => {
    const record = (row ?? {}) as Record<string, unknown>;
    return columns.map((column) => toCsvCell(record[column.key])).join(",");
  });
  return [header, ...lines].join("\r\n");
}

/** 触发浏览器下载，带 UTF-8 BOM 以兼容 Excel。 */
export function downloadCsv(csv: string, fileName: string): void {
  if (
    typeof document === "undefined" ||
    typeof URL === "undefined" ||
    typeof URL.createObjectURL !== "function"
  ) {
    return;
  }
  const blob = new Blob(["\ufeff", csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  // 部分浏览器在 click 后同步 revoke 会取消下载，延到下一个宏任务再释放。
  setTimeout(() => URL.revokeObjectURL(url), 0);
}
