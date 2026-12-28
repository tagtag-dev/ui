import {
  SHADES,
  STATUS_PALETTES,
  isBlackPrimary,
  resolveContrastShade,
  resolvePalette,
  type Palette,
  type StatusRole,
} from "./palettes";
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

function ramp(role: string, palette: Palette, root: string[]): void {
  for (const shade of SHADES) {
    const value = palette[shade];
    if (value) root.push(`  --ui-color-${role}-${shade}: ${value};`);
  }
}

/** 生成整套主题 CSS：色阶与圆角放 `:root`，语义 token 放亮/暗块。 */
export function buildThemeCss(state: ThemeState): string {
  const preset = findPreset(state.preset) ?? FALLBACK_PRESET;

  const root: string[] = [];
  let primaryPalette: Palette | undefined;
  // 纯黑主色没有色阶：借中性色阶填 --ui-color-primary-*，让透明用法仍有颜色
  const primarySource = isBlackPrimary(state.primary) ? state.neutral : state.primary;
  const neutralPalette = resolvePalette(state.neutral);
  if (neutralPalette) ramp("neutral", neutralPalette, root);
  primaryPalette = resolvePalette(primarySource);
  if (primaryPalette) ramp("primary", primaryPalette, root);

  // 状态色走内置色板，色阶写进同一份未分层 CSS：既保证首屏就有颜色，
  // 也让宿主覆写 `--ui-color-*` 的行为与主色 / 中性色一致。
  const statusPalettes: Array<[StatusRole, Palette]> = [];
  for (const [role, name] of Object.entries(STATUS_PALETTES) as Array<[StatusRole, string]>) {
    const palette = resolvePalette(name);
    if (!palette) continue;
    statusPalettes.push([role, palette]);
    ramp(role, palette, root);
  }
  root.push(`  --ui-radius: ${state.radius}rem;`);

  // 所有预设共享同一套中性骨架，再叠加预设自己的覆盖
  const light = Object.entries(BASE_TOKENS.light).map(([name, value]) => `  ${name}: ${value};`);
  const dark = Object.entries(BASE_TOKENS.dark).map(([name, value]) => `  ${name}: ${value};`);

  for (const [role, palette] of statusPalettes) {
    light.push(
      `  --ui-${role}: var(--ui-color-${role}-${resolveContrastShade(palette, "light")});`,
    );
    dark.push(`  --ui-${role}: var(--ui-color-${role}-${resolveContrastShade(palette, "dark")});`);
  }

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
  } else if (primaryPalette) {
    // 档位按 WCAG 对比度实算：亮色保证白底 / 同色浅底主色字 + 主色底浅字都 ≥ 4.5:1，
    // 暗色保证深底主色字 ≥ 4.5:1；自定义 hex 品牌色同样适用。
    light.push(
      `  --ui-primary: var(--ui-color-primary-${resolveContrastShade(primaryPalette, "light")});`,
    );
    dark.push(
      `  --ui-primary: var(--ui-color-primary-${resolveContrastShade(primaryPalette, "dark")});`,
    );
  } else {
    light.push("  --ui-primary: var(--ui-color-primary-600);");
    dark.push("  --ui-primary: var(--ui-color-primary-400);");
  }

  // 层叠说明：Nuxt UI 的 colors 插件把它的 `--ui-color-*` 注入在 `@layer theme` 里，
  // 而本样式表是**未分层**（unlayered）的作者样式——未分层天然压过分层样式，
  // 不需要靠重复类名 `:root:root` / `.light.light` 堆特异性。保持普通选择器后，
  // 宿主想覆写 token 只需在主题加载之后写一条同等或更高特异性的规则，
  // 或直接给 documentElement 写内联变量（见 installInlineGuard 的约定）。
  // 保留 `.dark` / `.light` 类语义（而非 `:root.dark`），使局部明暗区块仍可用。
  const parts = [`:root, :host {\n${root.join("\n")}\n}`];
  parts.push(`.light {\n${light.join("\n")}\n}`);
  parts.push(`.dark {\n${dark.join("\n")}\n}`);
  return parts.join("\n\n");
}

function themeStyleEl(): HTMLStyleElement {
  let el = document.getElementById(STYLE_ID) as HTMLStyleElement | null;
  if (!el) {
    el = document.createElement("style");
    el.id = STYLE_ID;
    // 显式标记来源，宿主可借此识别（如首屏缓存注入的同一 id 节点会被复用）。
    if (el.dataset) el.dataset.tagtagTheme = "runtime";
    document.head.appendChild(el);
  }
  return el;
}

/**
 * 应用主题 CSS。传入预生成的 `css` 可避免重复 `buildThemeCss`（Store 还需把它写入首屏缓存）。
 */
export function applyTheme(state: ThemeState, css?: string): void {
  if (typeof document === "undefined") return;
  themeStyleEl().textContent = css ?? buildThemeCss(state);
}

/* ── 外来内联变量清理（仅首屏一次） ──
 * 某些宿主环境会在首屏前把写死的 `--ui-color-*` 内联到 documentElement，
 * 内联样式优先级高于任何样式表，会让整套预设切换失效，因此在首次应用主题前清场。
 * 但**只清理这一次**：之后宿主在运行时写入的内联变量被视为正式覆写点，不再被监听删除。 */
let inlineGuardInstalled = false;

function stripForeignInlineVars(): void {
  const style = document.documentElement.style;
  if (!style) return;
  for (let i = style.length - 1; i >= 0; i--) {
    const name = style.item(i);
    if (name.startsWith("--ui-color")) style.removeProperty(name);
  }
}

export function installInlineGuard(): void {
  if (inlineGuardInstalled || typeof document === "undefined") return;
  inlineGuardInstalled = true;
  stripForeignInlineVars();
}
