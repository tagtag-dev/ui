/**
 * JSON 展示的纯函数：节点分类、预览文本与扁平行构建。
 *
 * <p>把树结构拍平成「行 + 展开集合」，组件只负责渲染，便于单测与复用。
 */

export type JsonNodeKind = "object" | "array" | "string" | "number" | "boolean" | "null";

/** 一行 JSON 节点。 */
export interface JsonRow {
  /** 稳定路径，如 `$`、`$.user.name`、`$.list[0]`。 */
  path: string;
  /** 行标签：根为 `rootLabel`，对象取键名，数组取 `[index]`。 */
  label: string;
  /** 缩进层级，根为 0。 */
  depth: number;
  kind: JsonNodeKind;
  /** 单行预览文本。 */
  preview: string;
  expandable: boolean;
  expanded: boolean;
}

export interface BuildJsonRowsOptions {
  /** 根节点标签，默认 `root`。 */
  rootLabel?: string;
  /** 字符串 / 序列化预览的最大长度，超出截断并补省略号，默认 80。 */
  maxPreviewLength?: number;
}

const IDENTIFIER = /^[A-Za-z_$][\w$]*$/;

/** 判断 JSON 值类别；`undefined` 归入 `null` 以便统一渲染。 */
export function jsonKind(value: unknown): JsonNodeKind {
  if (value === null || value === undefined) return "null";
  if (Array.isArray(value)) return "array";
  if (typeof value === "object") return "object";
  if (typeof value === "number") return "number";
  if (typeof value === "boolean") return "boolean";
  return "string";
}

/** 节点是否可展开：非空对象 / 数组。 */
export function isJsonExpandable(value: unknown): boolean {
  if (Array.isArray(value)) return value.length > 0;
  if (value !== null && typeof value === "object") return Object.keys(value).length > 0;
  return false;
}

function truncate(text: string, maxLength: number): string {
  return text.length > maxLength ? `${text.slice(0, Math.max(0, maxLength - 1))}…` : text;
}

/** 单行预览：对象/数组显示元素数量，字符串带引号，其余原样。 */
export function jsonPreview(value: unknown, maxLength = 80): string {
  const kind = jsonKind(value);
  if (kind === "object" || kind === "array") {
    const size = Array.isArray(value)
      ? value.length
      : Object.keys(value as Record<string, unknown>).length;
    const [open, close] = kind === "array" ? ["[", "]"] : ["{", "}"];
    return size === 0 ? `${open}${close}` : `${open} ${size} ${close}`;
  }
  if (kind === "null") return value === undefined ? "undefined" : "null";
  if (kind === "string") return truncate(JSON.stringify(value) ?? '""', maxLength);
  return truncate(String(value), maxLength);
}

/** 拼接对象子节点路径：合法标识符用点号，其余用方括号。 */
export function appendJsonPath(parent: string, key: string): string {
  return IDENTIFIER.test(key) ? `${parent}.${key}` : `${parent}[${JSON.stringify(key)}]`;
}

/**
 * 收集默认展开的路径集合：`depth` 表示展开层数，1 = 仅根，2 = 根与第一层子节点。
 */
export function collectJsonPaths(value: unknown, depth = 1): string[] {
  if (!Number.isFinite(depth) || depth <= 0) return [];
  const paths: string[] = [];
  const ancestors = new WeakSet<object>();
  const walk = (node: unknown, path: string, level: number): void => {
    if (level >= depth || !isJsonExpandable(node)) return;
    if (node !== null && typeof node === "object") {
      if (ancestors.has(node)) return;
      ancestors.add(node);
    }
    paths.push(path);
    if (Array.isArray(node)) {
      node.forEach((child, index) => walk(child, `${path}[${index}]`, level + 1));
    } else {
      for (const [key, child] of Object.entries(node as Record<string, unknown>)) {
        walk(child, appendJsonPath(path, key), level + 1);
      }
    }
    if (node !== null && typeof node === "object") ancestors.delete(node);
  };
  walk(value, "$", 0);
  return paths;
}

/**
 * 把 JSON 值拍平成可渲染的行序列。
 *
 * <p>只有父节点在 `expanded` 中时才输出其子节点；循环引用显示 `[Circular]`
 * 且不再展开，避免异常数据导致递归失控。
 */
export function buildJsonRows(
  value: unknown,
  expanded: Iterable<string> = [],
  options: BuildJsonRowsOptions = {},
): JsonRow[] {
  const expandedSet = expanded instanceof Set ? expanded : new Set(expanded);
  const rootLabel = options.rootLabel ?? "root";
  const maxPreviewLength = options.maxPreviewLength ?? 80;
  const rows: JsonRow[] = [];
  const ancestors = new WeakSet<object>();

  const push = (node: unknown, path: string, label: string, depth: number): void => {
    const kind = jsonKind(node);
    const circular = node !== null && typeof node === "object" && ancestors.has(node as object);
    const expandable = !circular && isJsonExpandable(node);
    const expandedHere = expandable && expandedSet.has(path);
    rows.push({
      path,
      label,
      depth,
      kind,
      preview: circular ? "[Circular]" : jsonPreview(node, maxPreviewLength),
      expandable,
      expanded: expandedHere,
    });
    if (!expandedHere) return;

    ancestors.add(node as object);
    if (Array.isArray(node)) {
      node.forEach((child, index) => push(child, `${path}[${index}]`, `[${index}]`, depth + 1));
    } else {
      for (const [key, child] of Object.entries(node as Record<string, unknown>)) {
        push(child, appendJsonPath(path, key), key, depth + 1);
      }
    }
    ancestors.delete(node as object);
  };

  push(value, "$", rootLabel, 0);
  return rows;
}
