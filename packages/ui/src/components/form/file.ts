import type { FileRejectReason } from "../../ui";
import { uiConfig } from "../../config";

/** 人类可读的文件大小，如 `1.5 MB`。 */
export function formatBytes(bytes?: number | null): string {
  if (bytes === null || bytes === undefined || !Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / 1024 ** exponent;
  const display = exponent === 0 || value >= 10 ? value.toFixed(0) : value.toFixed(1);
  return `${display} ${units[exponent]}`;
}

/** 判断文件是否满足 `accept` 约束（扩展名、MIME、通配与逗号分隔列表）。 */
export function matchesAccept(file: File, accept?: string): boolean {
  if (!accept) return true;
  const tokens = accept
    .split(",")
    .map((token) => token.trim().toLowerCase())
    .filter(Boolean);
  if (!tokens.length) return true;

  const type = (file.type || "").toLowerCase();
  const name = (file.name || "").toLowerCase();
  return tokens.some((token) => {
    if (token === "*" || token === "*/*") return true;
    if (token.startsWith(".")) return name.endsWith(token);
    if (token.endsWith("/*")) return type.startsWith(token.slice(0, -1));
    return type === token;
  });
}

export interface FileValidation {
  accepted: File[];
  rejected: File[];
  reason?: FileRejectReason;
}

/** 按大小、类型与数量约束过滤文件；`maxFiles` 为 `undefined` 时不限制数量。 */
export function validateFiles(
  files: File[],
  options: { maxSize?: number; maxFiles?: number; accept?: string } = {},
): FileValidation {
  const { maxSize, maxFiles, accept } = options;
  const rejected: File[] = [];
  let reason: FileRejectReason | undefined;

  let accepted = files.filter((file) => {
    if (maxSize !== undefined && file.size > maxSize) {
      rejected.push(file);
      reason = "size";
      return false;
    }
    if (!matchesAccept(file, accept)) {
      rejected.push(file);
      reason ??= "accept";
      return false;
    }
    return true;
  });

  const limit =
    maxFiles !== undefined && Number.isFinite(maxFiles)
      ? Math.max(0, Math.floor(maxFiles))
      : undefined;
  if (limit !== undefined && accepted.length > limit) {
    rejected.push(...accepted.slice(limit));
    accepted = accepted.slice(0, limit);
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
