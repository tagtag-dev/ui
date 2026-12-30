import { serializeFlowSchema } from "../serialize";
import type { FlowSchemaV1 } from "../types";

export type ProcessDefinitionStatus = "draft" | "published" | "archived";

/** 流程定义：同一 id 可以存在多个不可变的发布版本。 */
export interface ProcessDefinition {
  id: string;
  version: number;
  schema: FlowSchemaV1;
  status: ProcessDefinitionStatus;
  /** Schema 稳定哈希，用于判断定义内容是否变化。 */
  checksum: string;
  title?: string;
  createdAt: number;
  updatedAt: number;
}

export interface CreateProcessDefinitionOptions {
  id?: string;
  version?: number;
  now?: number;
  title?: string;
}

/** 稳定序列化：对象 key 排序，数组保持顺序。 */
export function stableStringify(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) {
    return `[${value.map((item) => stableStringify(item)).join(",")}]`;
  }
  const record = value as Record<string, unknown>;
  const keys = Object.keys(record)
    .filter((key) => record[key] !== undefined)
    .sort();
  return `{${keys.map((key) => `${JSON.stringify(key)}:${stableStringify(record[key])}`).join(",")}}`;
}

/** FNV-1a 32 位哈希，双种子拼接成 16 位十六进制字符串。 */
export function hashString(value: string): string {
  let a = 0x811c9dc5;
  let b = 0x01000193;
  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index);
    a ^= code;
    a = Math.imul(a, 0x01000193) >>> 0;
    b ^= code + index;
    b = Math.imul(b, 0x85ebca6b) >>> 0;
  }
  return `${a.toString(16).padStart(8, "0")}${b.toString(16).padStart(8, "0")}`;
}

/** 流程 Schema 的稳定校验和。 */
export function flowSchemaChecksum(schema: FlowSchemaV1): string {
  return hashString(stableStringify(serializeFlowSchema(schema)));
}

/** 创建草稿流程定义。 */
export function createProcessDefinition(
  schema: FlowSchemaV1,
  options: CreateProcessDefinitionOptions = {},
): ProcessDefinition {
  const at = options.now ?? Date.now();
  const definition: ProcessDefinition = {
    id: options.id ?? schema.id,
    version: options.version ?? 1,
    schema: serializeFlowSchema(schema),
    status: "draft",
    checksum: flowSchemaChecksum(schema),
    createdAt: at,
    updatedAt: at,
  };
  const title = options.title ?? schema.title;
  if (title) definition.title = title;
  return definition;
}

/** 发布流程定义（草稿 → 已发布）；已发布 / 已归档版本不可重复发布。 */
export function publishProcessDefinition(
  definition: ProcessDefinition,
  now = Date.now(),
): ProcessDefinition {
  if (definition.status === "published") return { ...definition };
  if (definition.status === "archived") throw new Error("已归档的流程定义不能发布");
  return { ...definition, status: "published", updatedAt: now };
}

/** 归档流程定义；已归档定义保持不变。 */
export function archiveProcessDefinition(
  definition: ProcessDefinition,
  now = Date.now(),
): ProcessDefinition {
  if (definition.status === "archived") return { ...definition };
  return { ...definition, status: "archived", updatedAt: now };
}

/** 计算下一个可用版本号。 */
export function nextDefinitionVersion(versions: number[]): number {
  let max = 0;
  for (const version of versions) {
    if (Number.isFinite(version) && version > max) max = version;
  }
  return Math.floor(max) + 1;
}
