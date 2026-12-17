import type { FileRejectReason } from "../../ui";
import { uiConfig } from "../../config";

/** 人类可读的文件大小，如 `1.5 MB`。 */
export function formatBytes(bytes?: number | null): string {
  if (!bytes || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / 1024 ** exponent;
  const display = exponent === 0 || value >= 10 ? value.toFixed(0) : value.toFixed(1);
  return `${display} ${units[exponent]}`;
}

export interface FileValidation {
  accepted: File[];
  rejected: File[];
  reason?: FileRejectReason;
}

/** 按大小与数量约束过滤文件；`maxFiles` 为 `undefined` 时不限制数量。 */
export function validateFiles(
  files: File[],
  options: { maxSize?: number; maxFiles?: number } = {},
): FileValidation {
  const { maxSize, maxFiles } = options;
  const rejected: File[] = [];
  let reason: FileRejectReason | undefined;

  let accepted = files.filter((file) => {
    if (maxSize !== undefined && file.size > maxSize) {
      rejected.push(file);
      reason = "size";
      return false;
    }
    return true;
  });

  if (maxFiles !== undefined && accepted.length > maxFiles) {
    rejected.push(...accepted.slice(maxFiles));
    accepted = accepted.slice(0, maxFiles);
    reason ??= "count";
  }

  return { accepted, rejected, reason };
}

/** 把拒绝原因渲染成一句可直接展示的提示。 */
export function describeFileReject(
  reason: FileRejectReason | undefined,
  files: File[],
  options: { maxSize?: number; maxFiles?: number } = {},
): string {
  const names = files.map((file) => file.name).join(uiConfig.common.listSeparator);
  if (reason === "size") {
    return uiConfig.fileUpload.sizeLimit
      .replace("{max}", formatBytes(options.maxSize))
      .replace("{names}", names);
  }
  if (reason === "count") {
    return uiConfig.fileUpload.countLimit
      .replace("{max}", String(options.maxFiles))
      .replace("{names}", names);
  }
  return uiConfig.fileUpload.unsupportedType.replace("{names}", names);
}
