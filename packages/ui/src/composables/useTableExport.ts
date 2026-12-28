import type { DataTableColumn } from "../ui";
import { formatColumnValue } from "../components/ui/dataTableModel";
import { cellText, triggerDownload } from "./tableDownload";

/** CSV 单元格：对象转 JSON，统一转义双引号并包裹。 */
export function toCsvCell(value: unknown): string {
  return `"${cellText(value).replaceAll('"', '""')}"`;
}

/** 按列定义构建 CSV 文本（下载时再补 BOM）。 */
export function buildCsv(columns: DataTableColumn[], rows: unknown[]): string {
  const header = columns.map((column) => toCsvCell(column.label ?? column.key)).join(",");
  const lines = rows.map((row) => {
    const record = (row ?? {}) as Record<string, unknown>;
    return columns
      .map((column) => toCsvCell(formatColumnValue(column, record[column.key], row)))
      .join(",");
  });
  return [header, ...lines].join("\r\n");
}

/** 触发浏览器下载，带 UTF-8 BOM 以兼容 Excel。 */
export function downloadCsv(csv: string, fileName: string): void {
  triggerDownload(new Blob(["\ufeff", csv], { type: "text/csv;charset=utf-8" }), fileName);
}
