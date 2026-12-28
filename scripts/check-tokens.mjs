#!/usr/bin/env node
import { readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, relative } from "node:path";

/**
 * 设计令牌消费守门：禁止在业务组件里绕过 token 写死样式。
 * 规则与 docs/DESIGN-TOKENS.md 一致；新增违规会让 `pnpm check` 失败。
 */
const ROOTS = [
  "packages/ui/src",
  "packages/pro/src",
  "packages/demo/src",
  "packages/core/src",
  "packages/cli/templates",
  "apps/admin/src",
  "apps/docs/src",
  "apps/pro/src",
  "apps/nuxt/app",
];
const EXTENSIONS = new Set([".vue", ".ts"]);
const IGNORED_DIRS = new Set(["node_modules", "dist", ".output", ".nuxt", ".vitepress"]);

const RULES = [
  {
    name: "字号写死",
    pattern: /text-\[[0-9.]+(?:px|rem)\]/g,
    hint: "改用 text-10…15 / text-xs…text-9xl / text-display-*",
  },
  {
    name: "原生色板",
    pattern:
      /(?<![\w-])(?:bg|text|border|ring|from|via|to|outline|divide|fill|stroke|shadow|decoration|caret|accent|placeholder)-(?:white|black|slate|gray|zinc|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)(?:-[\w./%()[\]-]+)?(?![\w-])/g,
    hint: "改用 Nuxt UI 语义色（default / muted / inverted 等）或主题色阶（primary-* / neutral-*）",
  },
  {
    name: "裸 rounded",
    pattern: /(?<![-\w])rounded(?![-\w])/g,
    hint: "改用 rounded-sm / rounded-md 等跟随 --ui-radius 的档位",
  },
  {
    name: "数字动效时长",
    pattern: /(?<![\w-])duration-\d+(?![\w-])/g,
    hint: "改用 duration-fast / duration-normal / duration-slow",
  },
  {
    name: "焦点环覆写",
    pattern: /(?:focus|focus-visible)(?::[a-z-]+)?:(?:ring|outline)(?:-[\w./%()[\]-]+)?/g,
    hint: "删除覆写，依赖全局 :focus-visible 令牌轮廓；贴边元素用 focus-inset",
  },
  {
    name: "裸 outline-none",
    pattern: /(?<![\w-])outline-none(?![\w-])/g,
    hint: "删除 outline-none，让全局焦点轮廓生效（容器可不聚焦时用 outline-hidden）",
  },
  {
    name: "硬编码十六进制颜色",
    pattern: /(?:bg|text|border|ring|from|via|to)-\[#[0-9a-fA-F]{3,8}\]/g,
    hint: "改用语义色工具类或主题 token",
  },
  {
    name: "绕过语义变量的任意颜色",
    pattern:
      /(?:bg|text|border|ring|from|via|to|outline|divide|fill|stroke|shadow|decoration|caret|accent|placeholder)-\[(?:var\(|color:|(?:rgba?|hsla?|oklch|oklab|lab|lch)\()/g,
    hint: "改用 bg-primary / text-inverted 等语义色工具类，不直接消费色阶变量或颜色函数",
  },
  {
    name: "裸阴影",
    pattern: /(?<![\w-])shadow(?![\w-])/g,
    hint: "改用 shadow-card / shadow-pop / shadow-control / shadow-glow / shadow-well（小控件用 shadow-xs / shadow-sm）",
  },
  {
    name: "任意阴影",
    pattern: /(?<![\w-])shadow-\[/g,
    hint: "改用 shadow-card / shadow-pop / shadow-control / shadow-glow / shadow-well 或 shadow-xs 等档位",
  },
  {
    name: "任意圆角",
    pattern: /(?<![\w-])rounded-\[(?!inherit\])/g,
    hint: "改用 rounded-sm / rounded-md 等跟随 --ui-radius 的档位（继承用 rounded-[inherit]）",
  },
  {
    name: "任意动效时长",
    pattern: /(?<![\w-])duration-\[/g,
    hint: "改用 duration-fast / duration-normal / duration-slow",
  },
  {
    name: "任意缓动",
    pattern: /(?<![\w-])ease-\[/g,
    hint: "改用 ease-out-expo 等主题曲线",
  },
  {
    name: "任意层级",
    pattern: /(?<![\w-])z-\[/g,
    hint: "改用 z-sticky / z-dropdown / z-overlay / z-modal / z-toast / z-tooltip",
  },
  {
    name: "数字层级",
    pattern: /(?<![\w-])z-(?:[3-9]\d|\d{3,})(?![\w-])/g,
    hint: "改用 z-sticky / z-dropdown / z-overlay / z-modal / z-toast / z-tooltip",
  },
  {
    name: "全属性过渡",
    pattern: /(?<![\w-])transition-all(?![\w-])/g,
    hint: "改用 transition / transition-colors / transition-shadow 等具体过渡属性",
  },
  {
    name: "非令牌缓动",
    pattern: /(?<![\w-])ease-(?:in-out|out|in|linear)(?![\w-])/g,
    hint: "改用 ease-out-expo 等主题曲线；CSS 里写 var(--ease-in-out)",
  },
  {
    name: "语义色任意透明度",
    pattern:
      /(?:bg|text|border|ring|from|via|to|outline|divide)-(?:primary|secondary|success|info|warning|error)\/\[[^\]]+\]/g,
    hint: "透明度收敛到 /5、/10 等标准档位；语义文字保持实色",
  },
  {
    name: "语义文字带透明度",
    pattern:
      /\btext-(?:primary|secondary|success|info|warning|error)\/(?:\[[^\]]+\]|\d+)(?![\w-])/g,
    hint: "语义色文字保持实色；悬停改用下划线、描边或实色变化，透明度会破坏 AA 对比度保证",
  },
  {
    name: "同色浅底超过 10% 仍配同色文字",
    pattern:
      /\bbg-(primary|secondary|success|info|warning|error)\/(?:\[(?:0?\.(?:1[1-9]|[2-9]\d*)|(?:1[1-9]|[2-9]\d|100)%?)\]|(?:1[1-9]|[2-9]\d|100))(?![\w-])[\s\S]*?\btext-\1(?![\w-])/g,
    hint: "同色浅底最多 10%（bg-<role>/10）；更深底色改用 border / ring 表达强调",
  },
  {
    name: "同色文字下浅底超过 10%",
    pattern:
      /\btext-(primary|secondary|success|info|warning|error)(?![\w-])[\s\S]*?\bbg-\1\/(?:\[(?:0?\.(?:1[1-9]|[2-9]\d*)|(?:1[1-9]|[2-9]\d|100)%?)\]|(?:1[1-9]|[2-9]\d|100))(?![\w-])/g,
    hint: "同色浅底最多 10%（bg-<role>/10）；更深底色改用 border / ring 表达强调",
  },
  {
    name: "Tailwind 默认阴影档",
    pattern: /(?<![\w-])shadow-(?:inner|md|lg|xl|2xl)(?![\w-])/g,
    hint: "改用 shadow-card / shadow-pop / shadow-control / shadow-well（小控件用 shadow-xs / shadow-sm），不要叠加 shadow-<color>",
  },
  {
    name: "旧版渐变方向类",
    pattern: /(?<![\w-])bg-gradient-to-(?:t|tr|r|br|b|bl|l|tl)(?![\w-])/g,
    hint: "Tailwind v4 改用 bg-linear-to-*",
  },
];

/** 唯一集中覆写 Nuxt UI 官方 `ui` 主题的文件：焦点类必须与默认主题一一冲突覆盖。 */
const FOCUS_OVERRIDE_FILE = "packages/ui/src/theme-overrides.ts";
/** 对应单测以字符串断言这些覆写类，并不产出样式。 */
const FOCUS_OVERRIDE_TEST = "packages/ui/src/__tests__/themeOverrides.test.ts";
const EXEMPT_RULES = new Map([
  [FOCUS_OVERRIDE_FILE, new Set(["焦点环覆写"])],
  [FOCUS_OVERRIDE_TEST, new Set(["焦点环覆写"])],
]);

function collectFiles(dir, files) {
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    if (IGNORED_DIRS.has(entry.name)) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) collectFiles(full, files);
    else if (EXTENSIONS.has(extname(entry.name)) && statSync(full).isFile()) files.push(full);
  }
}

const files = [];
for (const root of ROOTS) collectFiles(root, files);

const violations = [];
for (const file of files) {
  const rel = relative(process.cwd(), file).replaceAll("\\", "/");
  const exempt = EXEMPT_RULES.get(rel);
  const lines = readFileSync(file, "utf8").split("\n");
  lines.forEach((line, index) => {
    for (const rule of RULES) {
      if (exempt?.has(rule.name)) continue;
      rule.pattern.lastIndex = 0;
      const match = rule.pattern.exec(line);
      if (!match) continue;
      violations.push({
        file: rel,
        line: index + 1,
        rule: rule.name,
        hint: rule.hint,
        snippet: line.trim().slice(0, 140),
      });
    }
  });
}

if (violations.length > 0) {
  for (const item of violations) {
    console.error(`${item.file}:${item.line}  [${item.rule}] ${item.hint}\n    ${item.snippet}`);
  }
  console.error(`\n发现 ${violations.length} 处令牌违规。`);
  process.exit(1);
}

console.log(`令牌检查通过（扫描 ${files.length} 个文件）。`);
