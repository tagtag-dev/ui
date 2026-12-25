#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const indexPath = join(root, "packages/ui/src/index.ts");
const outputPath = join(root, "docs/API.md");
const dataPath = join(root, "apps/docs/src/data/api.generated.ts");
const proOutputPath = join(root, "docs/API-PRO.md");
const proDataPath = join(root, "apps/docs/src/data/pro-api.generated.ts");
const checkOnly = process.argv.includes("--check");

function readSource(path) {
  return readFileSync(path, "utf8");
}

/** 从起始的 `<` 开始取平衡的泛型内容。 */
function extractAngles(source, start) {
  let depth = 0;
  for (let index = start; index < source.length; index += 1) {
    const char = source[index];
    if (char === "<") depth += 1;
    else if (char === ">" && source[index - 1] !== "=") {
      depth -= 1;
      if (depth === 0) return { content: source.slice(start + 1, index), end: index + 1 };
    }
  }
  return null;
}

/** 从起始的 `{` 开始取平衡的块内容。 */
function extractBraces(source, start) {
  let depth = 0;
  let quote = null;
  for (let index = start; index < source.length; index += 1) {
    const char = source[index];
    if (quote) {
      if (char === "\\") index += 1;
      else if (char === quote) quote = null;
      continue;
    }
    if (char === '"' || char === "'" || char === "`") {
      quote = char;
      continue;
    }
    if (char === "{") depth += 1;
    else if (char === "}") {
      depth -= 1;
      if (depth === 0) return { content: source.slice(start + 1, index), end: index + 1 };
    }
  }
  return null;
}

/** 从起始的 `open` 开始取平衡的成对符号内容。 */
function extractPair(source, start, open, close) {
  if (source[start] !== open) return null;
  let depth = 0;
  let quote = null;
  for (let index = start; index < source.length; index += 1) {
    const char = source[index];
    if (quote) {
      if (char === "\\") index += 1;
      else if (char === quote) quote = null;
      continue;
    }
    if (char === '"' || char === "'" || char === "`") {
      quote = char;
      continue;
    }
    if (char === open) depth += 1;
    else if (char === close) {
      depth -= 1;
      if (depth === 0) return { content: source.slice(start + 1, index), end: index + 1 };
    }
  }
  return null;
}

/** 取 `defineProps<...>` / `defineEmits<...>` / `defineSlots<...>` 的类型块。 */
function extractDeclaration(source, keyword, filePath) {
  const match = new RegExp(`${keyword}\\s*<`).exec(source);
  if (!match) return null;
  const angles = extractAngles(source, match.index + match[0].length - 1);
  if (!angles) return null;
  const inner = angles.content.trim();
  if (inner.startsWith("{")) {
    return extractBraces(inner, 0)?.content ?? null;
  }
  // 命名类型：从当前文件或相对 import 的 interface / type 中解析。
  const name = inner.split(/[\s<]/, 1)[0];
  return resolveTypeBlock(name, source, filePath, new Set());
}

function resolveTypeBlock(name, source, filePath, seen) {
  if (!name || seen.has(`${filePath}:${name}`)) return null;
  seen.add(`${filePath}:${name}`);

  const local = new RegExp(`(?:interface|type)\\s+${name}\\b[^{]*\\{`);
  const localMatch = local.exec(source);
  if (localMatch) {
    const open = localMatch.index + localMatch[0].length - 1;
    return extractBraces(source, open)?.content ?? null;
  }

  const imported = new RegExp(`import\\s+type\\s*\\{([^}]*)\\}\\s*from\\s*["']([^"']+)["']`).exec(
    source,
  );
  if (
    !imported ||
    !imported[1].split(",").some((part) => part.trim().split(/\s+as\s+/)[0] === name)
  ) {
    return null;
  }
  const specifier = imported[2];
  if (!specifier.startsWith(".")) return null;
  const base = resolve(dirname(filePath), specifier);
  for (const candidate of [base, `${base}.ts`, `${base}/index.ts`]) {
    if (!existsSync(candidate)) continue;
    const nextSource = readSource(candidate);
    const resolved = resolveTypeBlock(name, nextSource, candidate, seen);
    if (resolved) return resolved;
  }
  return null;
}

function cleanComment(raw) {
  return raw
    .split("\n")
    .map((line) =>
      line
        .replace(/^\s*(\/\*\*?|\*\/|\*)\s?/, "")
        .replace(/\*\/\s*$/, "")
        .trim(),
    )
    .filter((line) => line && !line.startsWith("@"))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

/** 解析类型字面量中的顶层成员（支持 JSDoc 与多行类型）。 */
function parseMembers(block) {
  const members = [];
  let index = 0;
  let description = "";

  while (index < block.length) {
    while (index < block.length && /\s/.test(block[index])) index += 1;
    if (index >= block.length) break;

    if (block.startsWith("/*", index)) {
      const end = block.indexOf("*/", index + 2);
      if (end === -1) break;
      description = cleanComment(block.slice(index, end + 2));
      index = end + 2;
      continue;
    }
    if (block.startsWith("//", index)) {
      const end = block.indexOf("\n", index);
      const stop = end === -1 ? block.length : end;
      description = block.slice(index + 2, stop).trim();
      index = stop;
      continue;
    }
    if (block[index] === ";" || block[index] === ",") {
      index += 1;
      continue;
    }

    let name = "";
    const first = block[index];
    if (first === '"' || first === "'") {
      let cursor = index + 1;
      while (cursor < block.length && block[cursor] !== first) cursor += 1;
      name = block.slice(index + 1, cursor);
      index = cursor + 1;
    } else {
      let cursor = index;
      while (cursor < block.length && /[\w$]/.test(block[cursor])) cursor += 1;
      name = block.slice(index, cursor);
      index = cursor;
    }
    if (!name) {
      index += 1;
      continue;
    }

    while (index < block.length && /\s/.test(block[index])) index += 1;
    let optional = false;
    if (block[index] === "?") {
      optional = true;
      index += 1;
      while (index < block.length && /\s/.test(block[index])) index += 1;
    }
    if (block[index] !== ":") {
      description = "";
      continue;
    }
    index += 1;

    let type = "";
    let depth = 0;
    let quote = null;
    for (; index < block.length; index += 1) {
      const char = block[index];
      if (quote) {
        type += char;
        if (char === "\\") {
          type += block[index + 1] ?? "";
          index += 1;
        } else if (char === quote) {
          quote = null;
        }
        continue;
      }
      if (char === '"' || char === "'" || char === "`") {
        quote = char;
        type += char;
        continue;
      }
      if ("{<([".includes(char)) depth += 1;
      else if (char === ">" && block[index - 1] === "=") {
        // 箭头函数 `=>` 的 > 不是泛型闭合
      } else if ("}>)]".includes(char)) depth -= 1;
      if (depth === 0) {
        if (char === ";" || char === ",") break;
        if (char === "\n") {
          const trimmed = type.trimEnd();
          if (/[|&]$/.test(trimmed)) {
            type += " ";
            continue;
          }
          break;
        }
      }
      type += char;
    }

    members.push({
      name,
      type: type.replace(/\s+/g, " ").trim(),
      optional,
      description,
    });
    description = "";
    if (block[index] === ";" || block[index] === ",") index += 1;
  }
  return members;
}

function parseDefaults(source) {
  const withStart = source.search(/withDefaults\s*\(/);
  if (withStart === -1) return {};
  const defineStart = source.indexOf("defineProps", withStart);
  if (defineStart === -1) return {};
  const angleStart = source.indexOf("<", defineStart);
  if (angleStart === -1) return {};
  const angles = extractAngles(source, angleStart);
  if (!angles) return {};
  let cursor = angles.end;
  while (cursor < source.length && /\s/.test(source[cursor])) cursor += 1;
  const call = extractPair(source, cursor, "(", ")");
  if (!call) return {};
  cursor = call.end;
  while (cursor < source.length && /[\s,]/.test(source[cursor])) cursor += 1;
  if (source[cursor] !== "{") return {};
  const block = extractBraces(source, cursor)?.content ?? "";
  const defaults = {};
  let depth = 0;
  let start = 0;
  const entries = [];
  for (let index = 0; index < block.length; index += 1) {
    const char = block[index];
    if ("{[(<".includes(char)) depth += 1;
    else if ("}])>".includes(char) && !(char === ">" && block[index - 1] === "=")) depth -= 1;
    else if (char === "," && depth === 0) {
      entries.push(block.slice(start, index));
      start = index + 1;
    }
  }
  if (block.slice(start).trim()) entries.push(block.slice(start));
  for (const entry of entries) {
    const colon = entry.indexOf(":");
    if (colon === -1) continue;
    const key = entry.slice(0, colon).trim();
    const value = entry
      .slice(colon + 1)
      .trim()
      .replace(/\s+/g, " ");
    if (key) defaults[key] = value;
  }
  return defaults;
}

function escapeCell(text) {
  return String(text ?? "")
    .replace(/\|/g, "\\|")
    .replace(/\n/g, " ")
    .trim();
}

function propsTable(props) {
  const rows = props.map((item) => {
    const def = item.default ? `\`${escapeCell(item.default)}\`` : "—";
    const type = item.type ? `\`${escapeCell(item.type)}\`` : "—";
    return `| \`${escapeCell(item.name)}\` | ${type} | ${def} | ${escapeCell(item.description) || "—"} |`;
  });
  return ["| 属性 | 类型 | 默认值 | 说明 |", "| --- | --- | --- | --- |", ...rows].join("\n");
}

function emitsTable(emits) {
  const rows = emits.map((item) => {
    const args = item.type ? `\`${escapeCell(item.type)}\`` : "—";
    return `| \`${escapeCell(item.name)}\` | ${args} | ${escapeCell(item.description) || "—"} |`;
  });
  return ["| 事件 | 参数 | 说明 |", "| --- | --- | --- |", ...rows].join("\n");
}

function slotsTable(slots) {
  const rows = slots.map((item) => {
    return `| \`${escapeCell(item.name)}\` | ${escapeCell(item.description) || "—"} |`;
  });
  return ["| 插槽 | 说明 |", "| --- | --- |", ...rows].join("\n");
}

function analyzeEntries(entries) {
  return entries.map((component) => {
    const source = readSource(component.path);
    const propsBlock = extractDeclaration(source, "defineProps", component.path);
    const emitsBlock = extractDeclaration(source, "defineEmits", component.path);
    const slotsBlock = extractDeclaration(source, "defineSlots", component.path);
    const defaults = parseDefaults(source);
    const props = (propsBlock ? parseMembers(propsBlock) : []).map((item) => ({
      ...item,
      default: defaults[item.name],
    }));
    return {
      name: component.name,
      source: relative(root, component.path),
      props,
      emits: emitsBlock ? parseMembers(emitsBlock) : [],
      slots: slotsBlock ? parseMembers(slotsBlock) : [],
    };
  });
}

function buildMarkdown(title, summary, components) {
  const lines = [
    "<!-- 此文件由 scripts/gen-api.mjs 根据组件源码自动生成，请勿手改。 -->",
    "",
    title,
    "",
    summary,
    "",
  ];
  for (const component of components) {
    lines.push(`## ${component.name}`, "");
    lines.push(`源码：\`${component.source}\``, "");
    if (component.props.length) {
      lines.push("### Props", "", propsTable(component.props), "");
    }
    if (component.emits.length) {
      lines.push("### Emits", "", emitsTable(component.emits), "");
    }
    if (component.slots.length) {
      lines.push("### Slots", "", slotsTable(component.slots), "");
    }
    if (!component.props.length && !component.emits.length && !component.slots.length) {
      lines.push("无公开 props / emits / slots。", "");
    }
  }
  return `${lines.join("\n").trimEnd()}\n`;
}

function buildData(variable, components) {
  return [
    "/* 此文件由 scripts/gen-api.mjs 根据组件源码自动生成，请勿手改。 */",
    "",
    'import type { ApiComponent } from "./api.generated";',
    "",
    `export const ${variable}: ApiComponent[] = ${JSON.stringify(components, null, 2)};`,
    "",
  ].join("\n");
}

const indexSource = readSource(indexPath);
const uiEntries = [
  ...indexSource.matchAll(/export \{ default as ([A-Za-z0-9]+) \} from "([^"]+)"/g),
].map((match) => ({ name: match[1], path: resolve(dirname(indexPath), match[2]) }));

const proRoot = join(root, "packages/pro/src");
const proEntries = ["designer.ts", "flow.ts"].flatMap((file) => {
  const filePath = join(proRoot, file);
  const source = readSource(filePath);
  return [...source.matchAll(/export \{ default as ([A-Za-z0-9]+) \} from "([^"]+)"/g)].map(
    (match) => ({ name: match[1], path: resolve(dirname(filePath), match[2]) }),
  );
});

const apiComponents = analyzeEntries(uiEntries);
const proComponents = analyzeEntries(proEntries);

const output = buildMarkdown(
  "# @tagjs/ui API 参考",
  `> 覆盖 \`@tagjs/ui\` ${apiComponents.length} 个公开组件。运行 \`pnpm gen:api\` 更新，\`pnpm check:api\` 校验漂移。`,
  apiComponents,
);
const dataOutput = [
  "/* 此文件由 scripts/gen-api.mjs 根据组件源码自动生成，请勿手改。 */",
  "",
  "export interface ApiMember {",
  "  name: string;",
  "  type: string;",
  "  optional: boolean;",
  "  description: string;",
  "  default?: string;",
  "}",
  "",
  "export interface ApiComponent {",
  "  name: string;",
  "  source: string;",
  "  props: ApiMember[];",
  "  emits: ApiMember[];",
  "  slots: ApiMember[];",
  "}",
  "",
  `export const API_COMPONENTS: ApiComponent[] = ${JSON.stringify(apiComponents, null, 2)};`,
  "",
].join("\n");
const proOutput = buildMarkdown(
  "# @tagjs/pro API 参考",
  `> 覆盖 \`@tagjs/pro/designer\` 与 \`@tagjs/pro/flow\` 的 ${proComponents.length} 个组件。运行 \`pnpm gen:api\` 更新，\`pnpm check:api\` 校验漂移。`,
  proComponents,
);
const proDataOutput = buildData("PRO_API_COMPONENTS", proComponents);

if (checkOnly) {
  const outputs = [
    [outputPath, output, "docs/API.md"],
    [dataPath, dataOutput, "apps/docs/src/data/api.generated.ts"],
    [proOutputPath, proOutput, "docs/API-PRO.md"],
    [proDataPath, proDataOutput, "apps/docs/src/data/pro-api.generated.ts"],
  ];
  const stale = outputs.filter(([path, expected]) => {
    const current = existsSync(path) ? readSource(path) : "";
    return current !== expected;
  });
  if (stale.length) {
    console.error(
      `API 参考与组件源码不一致（${stale.map(([, , label]) => label).join("、")}），请运行 pnpm gen:api 更新。`,
    );
    process.exitCode = 1;
  } else {
    console.log(
      `API 参考校验通过（UI ${apiComponents.length} 个组件，Pro ${proComponents.length} 个组件）`,
    );
  }
} else {
  for (const [path, content] of [
    [outputPath, output],
    [dataPath, dataOutput],
    [proOutputPath, proOutput],
    [proDataPath, proDataOutput],
  ]) {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, content);
  }
  console.log(
    `已生成 UI（${apiComponents.length} 个）与 Pro（${proComponents.length} 个）的 API 参考及文档站数据`,
  );
}
