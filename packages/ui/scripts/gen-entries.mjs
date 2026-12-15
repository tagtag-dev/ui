#!/usr/bin/env node
/**
 * 根据 `src/components-manifest.ts` 生成根入口与各子路径入口。
 *
 * <p>清单是唯一真源：新增 / 调整公开组件与附加导出时只改清单，再执行
 * `pnpm gen:ui-entries`。生成文件带「自动生成」标记，CI 可通过重新生成后
 * `git diff --exit-code` 防止手改漂移。
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const { COMPONENTS, ROOT_EXPORTS, GROUP_EXPORTS } = await import(
  join(root, "src/components-manifest.ts")
);

const GROUP_META = {
  shell: "外壳与导航框架：AppShell、启动器、侧栏、标签栏、用户菜单等。",
  design: "设计系统基础块：页面骨架、面板、空/加载态、数据表与分页。",
  feedback: "反馈类组件：提示、对话框、抽屉、确认气泡、结果页与消息容器。",
  form: "表单与查询：布局、校验、查询条、文件上传、字典与手机号控件。",
  data: "数据展示：树、描述列表、时间线、步骤条、统计值、进度、JSON 与二维码。",
  layout: "布局与装饰：分栏、堆叠、栅格、认证布局、滚动区、回到顶部与水印。",
  nav: "导航：面包屑与多级菜单。",
  permission: "权限：按条件渲染内容。",
};

const GENERATED =
  "// 此文件由 scripts/gen-entries.mjs 根据 components-manifest.ts 生成，请勿手改。";

function componentLine(entry, prefix) {
  return `export { default as ${entry.name} } from "${prefix}${entry.from.slice(2)}";`;
}

/* ── 根入口 ── */
const indexHeader = `/**
 * @tagjs/ui —— 设计令牌 + 组件导出。
 *
 * <p>宿主安装 \`@tagjs/ui\`，并显式声明 peer 依赖 \`@nuxt/ui\`、\`vue\`、\`vue-router\`、\`pinia\`、\`@tagjs/core\`；
 * 1. \`vite.config.ts\` 用 \`import ui from "@tagjs/ui/vite"\`，\`plugins: [vue(), ui()]\`。
 * 2. \`main.ts\` 用 \`import ui from "@tagjs/ui/vue-plugin"\` 并 \`app.use(ui)\`；
 *    或直接用 \`@tagjs/ui/vue\` 的 \`createTagTagApp\` 一次完成装配。
 * 3. 样式入口 \`@import "@tagjs/ui";\`，再补 \`@source\` 扫描应用源码。
 *
 * <p>组件可直接 import，也可在 \`Tag*\` 前缀下自动导入（如 \`<TagAppShell />\`）。
 */`;

const indexLines = [
  indexHeader,
  GENERATED,
  "",
  "// 公开组件",
  ...COMPONENTS.map((entry) => componentLine(entry, "./")),
  "",
  "// 工具函数、组合式与公共类型",
  ...ROOT_EXPORTS,
  "",
];
writeFileSync(join(root, "src/index.ts"), indexLines.join("\n"));

/* ── 子路径入口 ── */
for (const group of Object.keys(GROUP_META)) {
  const entries = COMPONENTS.filter((entry) => entry.groups.includes(group));
  const lines = [
    `/** ${GROUP_META[group]} */`,
    GENERATED,
    ...entries.map((entry) => componentLine(entry, "../")),
    ...(GROUP_EXPORTS[group]?.length ? ["", ...GROUP_EXPORTS[group]] : []),
    "",
  ];
  writeFileSync(join(root, `src/entries/${group}.ts`), lines.join("\n"));
}

console.log(
  `已生成根入口与 ${Object.keys(GROUP_META).length} 个子入口（${COMPONENTS.length} 个组件）`,
);
