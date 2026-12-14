/**
 * 把示例模板片段包装成完整、可直接复制运行的 SFC。
 *
 * <p>文档的接入方式默认开启自动导入（`@tagtag/ui/vite` 或 `@tagtag/ui/nuxt`），
 * 因此 `Tag*` 与 `U*` 组件无需显式 import；`script` 只需声明组合式状态、类型与
 * 数据。这样「查看源码」得到的就是一个能单独运行的 `.vue` 文件。
 */
export function vueSfc(template: string, script = ""): string {
  const setup = script.trim();
  const body = template
    .trim()
    .split("\n")
    .map((line) => (line ? `  ${line}` : line))
    .join("\n");
  return `<script setup lang="ts">${setup ? `\n${setup}\n` : "\n"}</${"script"}>\n\n<template>\n${body}\n</template>`;
}
