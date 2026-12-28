#!/usr/bin/env node
/**
 * 校验 Changelog 页面、release notes 目录与包版本三者一致：
 * - ChangelogPage 中登记的每个版本都必须有对应的 docs/release-notes/<version> 说明
 * - release notes 中的每个版本都必须出现在 ChangelogPage
 * - ChangelogPage 的首个（最新）版本必须等于 @tagjs/ui 的版本号
 */
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const changelogPath = join(root, "apps/docs/src/pages/docs/ChangelogPage.vue");
const notesDir = join(root, "docs/release-notes");
const uiPackagePath = join(root, "packages/ui/package.json");

const changelog = readFileSync(changelogPath, "utf8");
const changelogVersions = [...changelog.matchAll(/^\s*version:\s*"(\d+\.\d+\.\d+)"/gm)].map(
  (match) => match[1],
);
if (changelogVersions.length === 0) {
  console.error("未在 ChangelogPage.vue 中找到任何版本条目");
  process.exit(1);
}

const noteVersions = readdirSync(notesDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && /^\d+\.\d+\.\d+$/.test(entry.name))
  .map((entry) => entry.name)
  .filter((version) => {
    const dir = join(notesDir, version);
    return readdirSync(dir).some((file) => file.endsWith(".md"));
  })
  .sort();

const changelogSet = new Set(changelogVersions);
const notesSet = new Set(noteVersions);
const missingNotes = changelogVersions.filter((version) => !notesSet.has(version));
const missingChangelog = noteVersions.filter((version) => !changelogSet.has(version));
const uiVersion = JSON.parse(readFileSync(uiPackagePath, "utf8")).version;

const problems = [];
if (missingNotes.length > 0) {
  problems.push(`Changelog 缺少发布说明：${missingNotes.join(", ")}`);
}
if (missingChangelog.length > 0) {
  problems.push(`发布说明未登记到 Changelog：${missingChangelog.join(", ")}`);
}
if (changelogVersions[0] !== uiVersion) {
  problems.push(`Changelog 最新版本 ${changelogVersions[0]} 与 @tagjs/ui 版本 ${uiVersion} 不一致`);
}
const sortedDesc = [...changelogVersions].sort((a, b) => {
  const [aMajor, aMinor, aPatch] = a.split(".").map(Number);
  const [bMajor, bMinor, bPatch] = b.split(".").map(Number);
  return bMajor - aMajor || bMinor - aMinor || bPatch - aPatch;
});
if (changelogVersions.some((version, index) => version !== sortedDesc[index])) {
  problems.push("Changelog 版本未按从新到旧排序");
}

if (problems.length > 0) {
  for (const problem of problems) console.error(`✖ ${problem}`);
  process.exit(1);
}

console.log(
  `Changelog 一致性校验通过（${changelogVersions.length} 个版本，最新 ${changelogVersions[0]}）`,
);
