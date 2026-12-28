/** 浏览器端 Blob 下载：创建临时锚点、触发点击并在下一宏任务释放 URL。 */
export function triggerDownload(blob: Blob, fileName: string): void {
  if (
    typeof document === "undefined" ||
    typeof URL === "undefined" ||
    typeof URL.createObjectURL !== "function"
  ) {
    return;
  }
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

/** 导出单元格文本：对象转 JSON（循环引用 / 无法序列化时退化为空串）。 */
export function cellText(value: unknown): string {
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
