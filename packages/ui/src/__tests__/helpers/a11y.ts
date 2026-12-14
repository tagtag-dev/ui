/**
 * 可访问性冒烟扫描。
 *
 * <p>基于 `axe-core`，只跑 WCAG 2.x A/AA 的结构性规则，并关闭依赖真实布局/绘制的
 * 规则（颜色对比度、区域地标），因为 happy-dom 没有真实样式计算。目标是在单测阶段
 * 拦截“缺名称、悬空 aria、重复 id、非法 role”等最高频的 a11y 回归。
 */
import axe, { type Result, type RunOptions } from "axe-core";

const structuralRules: RunOptions["rules"] = {
  "color-contrast": { enabled: false },
  "color-contrast-enhanced": { enabled: false },
  region: { enabled: false },
};

const smokeOptions: RunOptions = {
  runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] },
  rules: structuralRules,
};

function describeViolation(violation: Result): string {
  const nodes = violation.nodes
    .map((node) => {
      const target = node.target.flat().join(" ");
      return `    - ${target}\n      ${node.failureSummary ?? node.html}`;
    })
    .join("\n");
  return `  [${violation.impact}] ${violation.id}: ${violation.help}\n${nodes}`;
}

/** 返回 critical / serious 级别的违规（其余级别不作为冒烟门槛）。 */
export async function scanA11y(
  target: Element | Document,
  options: RunOptions = {},
): Promise<Result[]> {
  const results = await axe.run(target, {
    ...smokeOptions,
    ...options,
    rules: { ...structuralRules, ...options.rules },
  });
  return results.violations.filter(
    (violation) => violation.impact === "critical" || violation.impact === "serious",
  );
}

/** 断言目标 DOM 不存在 critical / serious 级可访问性违规。 */
export async function expectNoA11yViolations(
  target: Element | Document,
  options: RunOptions = {},
): Promise<void> {
  const violations = await scanA11y(target, options);
  if (violations.length === 0) return;
  throw new Error(
    `发现 ${violations.length} 项可访问性违规：\n${violations.map(describeViolation).join("\n\n")}`,
  );
}
