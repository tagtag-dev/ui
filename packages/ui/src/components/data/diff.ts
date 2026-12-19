import type { DiffLine, DiffSplitRow, DiffStats } from "../../ui";

/** 将文本拆成行：统一换行符并去掉末尾单个换行。空字符串返回空数组。 */
export function splitDiffLines(text: string): string[] {
  const normalized = text.replace(/\r\n?/g, "\n");
  if (normalized === "") return [];
  const lines = normalized.split("\n");
  if (lines.length > 1 && lines[lines.length - 1] === "") lines.pop();
  return lines;
}

/**
 * 逐行差异（LCS 动态规划）：输出按旧/新顺序排列的 equal / remove / add 行，
 * 并附带旧行号与新行号。
 */
export function computeLineDiff(before: string, after: string): DiffLine[] {
  const oldLines = splitDiffLines(before);
  const newLines = splitDiffLines(after);
  const oldCount = oldLines.length;
  const newCount = newLines.length;
  if (oldCount === 0 && newCount === 0) return [];

  const width = newCount + 1;
  const table = new Uint32Array((oldCount + 1) * width);
  for (let i = oldCount - 1; i >= 0; i -= 1) {
    for (let j = newCount - 1; j >= 0; j -= 1) {
      if (oldLines[i] === newLines[j]) {
        table[i * width + j] = table[(i + 1) * width + j + 1]! + 1;
      } else {
        const down = table[(i + 1) * width + j]!;
        const right = table[i * width + j + 1]!;
        table[i * width + j] = down >= right ? down : right;
      }
    }
  }

  const result: DiffLine[] = [];
  let i = 0;
  let j = 0;
  while (i < oldCount || j < newCount) {
    if (i < oldCount && j < newCount && oldLines[i] === newLines[j]) {
      result.push({
        kind: "equal",
        content: oldLines[i]!,
        oldLine: i + 1,
        newLine: j + 1,
      });
      i += 1;
      j += 1;
      continue;
    }
    const canAdd = j < newCount;
    const canRemove = i < oldCount;
    const takeAdd =
      canAdd && (!canRemove || table[i * width + j + 1]! > table[(i + 1) * width + j]!);
    if (takeAdd) {
      result.push({ kind: "add", content: newLines[j]!, newLine: j + 1 });
      j += 1;
    } else {
      result.push({ kind: "remove", content: oldLines[i]!, oldLine: i + 1 });
      i += 1;
    }
  }
  return result;
}

/** 统计新增 / 删除 / 未变行数。 */
export function diffStats(lines: readonly DiffLine[]): DiffStats {
  const stats: DiffStats = { added: 0, removed: 0, unchanged: 0 };
  for (const line of lines) {
    if (line.kind === "add") stats.added += 1;
    else if (line.kind === "remove") stats.removed += 1;
    else stats.unchanged += 1;
  }
  return stats;
}

/** 把逐行差异整理成并排视图行：连续变更块左右对齐，删除与新增互不覆盖。 */
export function buildDiffSplitRows(lines: readonly DiffLine[]): DiffSplitRow[] {
  const rows: DiffSplitRow[] = [];
  let index = 0;
  while (index < lines.length) {
    const line = lines[index]!;
    if (line.kind === "equal") {
      rows.push({ left: line, right: line });
      index += 1;
      continue;
    }
    const removed: DiffLine[] = [];
    const added: DiffLine[] = [];
    while (index < lines.length && lines[index]!.kind !== "equal") {
      const change = lines[index]!;
      if (change.kind === "remove") removed.push(change);
      else added.push(change);
      index += 1;
    }
    const count = Math.max(removed.length, added.length);
    for (let offset = 0; offset < count; offset += 1) {
      rows.push({ left: removed[offset], right: added[offset] });
    }
  }
  return rows;
}
