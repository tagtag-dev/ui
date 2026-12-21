import { SHADES, isBlackPrimary, resolvePalette } from "./palettes";
import { BASE_TOKENS, FALLBACK_PRESET, findPreset, type TokenShades } from "./presets";

/* ===================== 主题应用 ===================== */

const STYLE_ID = "tagtag-theme";

/**
 * 语义 token 走哪个**角色**的变量。
 *
 * <p>返回角色名而不是色板名：写进样式表的是 `--ui-color-<角色>-<档>`。
 */
function rampForToken(token: string): string {
  return /^--ui-(primary|secondary|success|info|warning|error)\b/.exec(token)?.[1] ?? "neutral";
}

function buildTokenBlocks(shades: TokenShades) {
  const light: string[] = [];
  const dark: string[] = [];
  for (const [token, values] of Object.entries(shades)) {
    const ramp = rampForToken(token);
    if (values.light !== undefined)
      light.push(`  ${token}: var(--ui-color-${ramp}-${values.light});`);
    if (values.dark !== undefined) dark.push(`  ${token}: var(--ui-color-${ramp}-${values.dark});`);
  }
  return { light, dark };
}

export interface ThemeState {
  preset: string;
  primary: string;
  neutral: string;
  radius: number;
}

/** 浅色相主色在亮色模式下需要更深一档才能保证白字对比度。 */
const LOW_CONTRAST_PRIMARIES = new Set([
  "yellow",
  "lime",
  "amber",
  "orange",
  "green",
  "emerald",
  "teal",
  "cyan",
  "sky",
]);

/** 生成整套主题 CSS：色阶与圆角放 `:root`，语义 token 放亮/暗块。 */
export function buildThemeCss(state: ThemeState): string {
  const preset = findPreset(state.preset) ?? FALLBACK_PRESET;
  const roles: Array<[string, string | undefined]> = [
    ["primary", state.primary],
    ["neutral", state.neutral],
  ];

  const root: string[] = [];
  for (const [role, name] of roles) {
    // 纯黑主色没有色阶：借中性色阶填 --ui-color-primary-*，让透明用法仍有颜色
    const source = role === "primary" && isBlackPrimary(name) ? state.neutral : name;
    const palette = resolvePalette(source);
    if (!palette) continue;
    for (const shade of SHADES) {
      const value = palette[shade];
      if (value) root.push(`  --ui-color-${role}-${shade}: ${value};`);
    }
  }
  root.push(`  --ui-radius: ${state.radius}rem;`);

  // 所有预设共享同一套中性骨架，再叠加预设自己的覆盖
  const light = Object.entries(BASE_TOKENS.light).map(([name, value]) => `  ${name}: ${value};`);
  const dark = Object.entries(BASE_TOKENS.dark).map(([name, value]) => `  ${name}: ${value};`);

  if (preset.tokenShades) {
    const blocks = buildTokenBlocks(preset.tokenShades);
    light.push(...blocks.light);
    dark.push(...blocks.dark);
  }
  for (const [name, value] of Object.entries(preset.tokens?.light ?? {})) {
    light.push(`  ${name}: ${value};`);
  }
  for (const [name, value] of Object.entries(preset.tokens?.dark ?? {})) {
    dark.push(`  ${name}: ${value};`);
  }

  if (isBlackPrimary(state.primary)) {
    light.push("  --ui-primary: black;");
    dark.push("  --ui-primary: white;");
  } else {
    const lowContrast = LOW_CONTRAST_PRIMARIES.has(state.primary);
    light.push(`  --ui-primary: var(--ui-color-primary-${lowContrast ? 700 : 600});`);
    dark.push(`  --ui-primary: var(--ui-color-primary-${lowContrast ? 300 : 400});`);
  }

  // 选择器提权：Nuxt UI 的 colors 运行时插件会注入 `:root` / `.dark` 定义
  // `--ui-color-*`，两边同为作者样式时后插入者胜出，HMR 或挂载顺序变化会让
  // 预设切换被静默压住。这里用重复伪类/类（`:root:root`、`.dark.dark`）把
  // 特异性抬到 (0,2,0)，稳定压过 Nuxt UI 的 (0,1,0)，且不依赖注入先后。
  // 保留 `.dark` / `.light` 类语义（而非 `:root.dark`），使局部明暗区块仍可用。
  const parts = [`:root:root, :host {\n${root.join("\n")}\n}`];
  parts.push(`.light.light {\n${light.join("\n")}\n}`);
  parts.push(`.dark.dark {\n${dark.join("\n")}\n}`);
  return parts.join("\n\n");
}

function themeStyleEl(): HTMLStyleElement {
  let el = document.getElementById(STYLE_ID) as HTMLStyleElement | null;
  if (!el) {
    el = document.createElement("style");
    el.id = STYLE_ID;
    document.head.appendChild(el);
  }
  return el;
}

export function applyTheme(state: ThemeState): void {
  if (typeof document === "undefined") return;
  themeStyleEl().textContent = buildThemeCss(state);
}

/* ── 外来内联变量防御 ──
 * 某些宿主环境会往 documentElement 写一套内联 `--ui-color-*`，内联样式优先级
 * 高于任何样式表，整套预设切换会被它静默压住。这里在主题应用前清场。 */
let inlineGuardInstalled = false;

function stripForeignInlineVars(): void {
  const style = document.documentElement.style;
  for (let i = style.length - 1; i >= 0; i--) {
    const name = style.item(i);
    if (name.startsWith("--ui-color")) style.removeProperty(name);
  }
}

export function installInlineGuard(): void {
  if (inlineGuardInstalled || typeof document === "undefined") return;
  inlineGuardInstalled = true;
  stripForeignInlineVars();
  if (typeof MutationObserver === "undefined") return;
  new MutationObserver(() => {
    stripForeignInlineVars();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["style"] });
}
