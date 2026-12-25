#!/usr/bin/env node
/**
 * 用 `vue/compiler-sfc` 编译文档代码片段，防止片段里的模板或脚本语法错误进入文档。
 *
 * <p>`apps/docs/src/data/snippets/*.ts` 里的片段是手写字符串，TypeScript 只检查外层
 * 文件，不会检查字符串内部的 SFC。这里静态解析每次 `vueSfc()` 调用的模板/脚本参数
 * （支持引用同文件的字符串常量），再做完整 SFC 编译（解析 → `<script setup>` → 模板）。
 */
import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const snippetsDir = join(root, "apps/docs/src/data/snippets");
const docsRequire = createRequire(join(root, "apps/docs/package.json"));
const { compileScript, compileTemplate, parse } = docsRequire("vue/compiler-sfc");

function unwrapExpression(node) {
  let current = node;
  while (
    current &&
    (ts.isParenthesizedExpression(current) ||
      ts.isAsExpression(current) ||
      ts.isSatisfiesExpression(current))
  ) {
    current = current.expression;
  }
  return current;
}

function evalStaticString(node, env) {
  const expr = unwrapExpression(node);
  if (!expr) return null;
  if (ts.isStringLiteral(expr) || ts.isNoSubstitutionTemplateLiteral(expr)) {
    return expr.text;
  }
  if (ts.isTemplateExpression(expr)) {
    let value = expr.head.text;
    for (const span of expr.templateSpans) {
      const inner = unwrapExpression(span.expression);
      if (!inner || !ts.isIdentifier(inner) || !env.has(inner.text)) return null;
      value += env.get(inner.text) + span.literal.text;
    }
    return value;
  }
  if (ts.isIdentifier(expr) && env.has(expr.text)) return env.get(expr.text);
  return null;
}

function isVueSfcCall(node) {
  if (!ts.isCallExpression(node)) return false;
  const callee = unwrapExpression(node.expression);
  return Boolean(callee && ts.isIdentifier(callee) && callee.text === "vueSfc");
}

function extractSnippets(filePath) {
  const source = readFileSync(filePath, "utf8");
  const sourceFile = ts.createSourceFile(
    filePath,
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TS,
  );

  const env = new Map();
  for (const statement of sourceFile.statements) {
    if (!ts.isVariableStatement(statement)) continue;
    for (const declaration of statement.declarationList.declarations) {
      if (!ts.isIdentifier(declaration.name) || !declaration.initializer) continue;
      const value = evalStaticString(declaration.initializer, env);
      if (value !== null) env.set(declaration.name.text, value);
    }
  }

  const snippets = [];
  function visit(node) {
    if (
      ts.isVariableDeclaration(node) &&
      ts.isIdentifier(node.name) &&
      node.initializer &&
      isVueSfcCall(node.initializer)
    ) {
      const args = node.initializer.arguments;
      const template = args[0] ? evalStaticString(args[0], env) : null;
      const script = args[1] ? evalStaticString(args[1], env) : "";
      if (template === null || script === null) {
        snippets.push({ name: node.name.text, error: "无法静态解析 vueSfc() 参数" });
      } else {
        snippets.push({ name: node.name.text, template, script });
      }
      return;
    }
    ts.forEachChild(node, visit);
  }
  visit(sourceFile);
  return snippets;
}

function formatError(error) {
  if (typeof error === "string") return error;
  const loc = error.loc ? ` (${error.loc.start.line}:${error.loc.start.column})` : "";
  return `${error.message ?? String(error)}${loc}`;
}

function buildSfc(template, script) {
  const setup = script.trim();
  const body = template
    .trim()
    .split("\n")
    .map((line) => (line ? `  ${line}` : line))
    .join("\n");
  return `<script setup lang="ts">${setup ? `\n${setup}\n` : "\n"}</script>\n\n<template>\n${body}\n</template>`;
}

const files = readdirSync(snippetsDir)
  .filter((name) => name.endsWith(".ts"))
  .sort();

let total = 0;
const problems = [];

for (const file of files) {
  const filePath = join(snippetsDir, file);
  const snippets = extractSnippets(filePath);
  for (const snippet of snippets) {
    total += 1;
    const label = `${relative(root, filePath)}#${snippet.name}`;
    if (snippet.error) {
      problems.push(`${label}: ${snippet.error}`);
      continue;
    }
    const filename = `${file}?${snippet.name}.vue`;
    const sfc = buildSfc(snippet.template, snippet.script);
    let descriptor;
    try {
      const parsed = parse(sfc, { filename });
      descriptor = parsed.descriptor;
      for (const error of parsed.errors) problems.push(`${label}: ${formatError(error)}`);
    } catch (error) {
      problems.push(`${label}: SFC 解析失败：${formatError(error)}`);
      continue;
    }

    const id = `snippet-${total}`;
    try {
      if (descriptor.scriptSetup || descriptor.script) compileScript(descriptor, { id });
    } catch (error) {
      problems.push(`${label}: 脚本编译失败：${formatError(error)}`);
    }

    if (descriptor.template) {
      try {
        const result = compileTemplate({
          source: descriptor.template.content,
          filename,
          id,
        });
        for (const error of result.errors) {
          problems.push(`${label}: 模板编译失败：${formatError(error)}`);
        }
      } catch (error) {
        problems.push(`${label}: 模板编译异常：${formatError(error)}`);
      }
    }
  }
}

if (problems.length) {
  console.error(`文档代码片段编译检查失败（${problems.length} 处）：`);
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exitCode = 1;
} else {
  console.log(`文档代码片段编译检查通过（${files.length} 个文件，${total} 个片段）`);
}
