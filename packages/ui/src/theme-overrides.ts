import type { NuxtUIOptions } from "@nuxt/ui/vite";

/** Nuxt UI 官方 `ui` 主题配置（Vite 插件 `ui` 选项 / Nuxt `app.config.ts` 的 `ui`）。 */
export type TagTagUiTheme = NonNullable<NuxtUIOptions["ui"]>;

const ROLES = ["primary", "secondary", "success", "info", "warning", "error"] as const;
const VARIANTS = ["solid", "outline", "soft", "subtle", "ghost", "link"] as const;
const COLORS = [...ROLES, "neutral"] as const;

type Role = (typeof ROLES)[number];
type Variant = (typeof VARIANTS)[number];
type ColorName = (typeof COLORS)[number];

/**
 * Button 主题覆写：仅列与 Nuxt UI 默认主题冲突的类，由 tailwind-merge 后写覆盖。
 * 全部写成字面量类名，保证 Tailwind 能扫描生成（配置对象不参与源码扫描）。
 *
 * - solid：hover / active 由 /75 提到 /90，保持实心背景配 text-inverted 的 AA 对比度。
 * - soft / subtle：hover / active 由 /15 收敛到与静态态一致的 /10，不再让同色文字
 *   落在超过 10% 的同色浅底上；悬停反馈改由内描边承担。
 * - link：hover / active 由 text-<role>/75 改为实色 + 下划线，语义文字不带透明度。
 * - 焦点：默认主题的 outline-<role>/25 + focus-visible:outline-3 / ring 改为全局
 *   焦点令牌的实色 outline + 2px 宽度，其余变体清掉 focus-visible ring。
 */
const ROLE_CLASSES: Record<Variant, Record<Role, string>> = {
  solid: {
    primary: "hover:bg-primary/90 active:bg-primary/90 outline-primary focus-visible:outline-2",
    secondary:
      "hover:bg-secondary/90 active:bg-secondary/90 outline-secondary focus-visible:outline-2",
    success: "hover:bg-success/90 active:bg-success/90 outline-success focus-visible:outline-2",
    info: "hover:bg-info/90 active:bg-info/90 outline-info focus-visible:outline-2",
    warning: "hover:bg-warning/90 active:bg-warning/90 outline-warning focus-visible:outline-2",
    error: "hover:bg-error/90 active:bg-error/90 outline-error focus-visible:outline-2",
  },
  outline: {
    primary: "outline-primary focus-visible:outline-2 focus-visible:ring-0",
    secondary: "outline-secondary focus-visible:outline-2 focus-visible:ring-0",
    success: "outline-success focus-visible:outline-2 focus-visible:ring-0",
    info: "outline-info focus-visible:outline-2 focus-visible:ring-0",
    warning: "outline-warning focus-visible:outline-2 focus-visible:ring-0",
    error: "outline-error focus-visible:outline-2 focus-visible:ring-0",
  },
  soft: {
    primary:
      "text-primary bg-primary/10 hover:bg-primary/10 hover:ring-1 hover:ring-inset hover:ring-primary/30 active:bg-primary/10 active:ring-1 active:ring-inset active:ring-primary/30 outline-primary focus-visible:outline-2 focus-visible:ring-0",
    secondary:
      "text-secondary bg-secondary/10 hover:bg-secondary/10 hover:ring-1 hover:ring-inset hover:ring-secondary/30 active:bg-secondary/10 active:ring-1 active:ring-inset active:ring-secondary/30 outline-secondary focus-visible:outline-2 focus-visible:ring-0",
    success:
      "text-success bg-success/10 hover:bg-success/10 hover:ring-1 hover:ring-inset hover:ring-success/30 active:bg-success/10 active:ring-1 active:ring-inset active:ring-success/30 outline-success focus-visible:outline-2 focus-visible:ring-0",
    info: "text-info bg-info/10 hover:bg-info/10 hover:ring-1 hover:ring-inset hover:ring-info/30 active:bg-info/10 active:ring-1 active:ring-inset active:ring-info/30 outline-info focus-visible:outline-2 focus-visible:ring-0",
    warning:
      "text-warning bg-warning/10 hover:bg-warning/10 hover:ring-1 hover:ring-inset hover:ring-warning/30 active:bg-warning/10 active:ring-1 active:ring-inset active:ring-warning/30 outline-warning focus-visible:outline-2 focus-visible:ring-0",
    error:
      "text-error bg-error/10 hover:bg-error/10 hover:ring-1 hover:ring-inset hover:ring-error/30 active:bg-error/10 active:ring-1 active:ring-inset active:ring-error/30 outline-error focus-visible:outline-2 focus-visible:ring-0",
  },
  subtle: {
    primary:
      "hover:bg-primary/10 active:bg-primary/10 outline-primary focus-visible:outline-2 focus-visible:ring-0",
    secondary:
      "hover:bg-secondary/10 active:bg-secondary/10 outline-secondary focus-visible:outline-2 focus-visible:ring-0",
    success:
      "hover:bg-success/10 active:bg-success/10 outline-success focus-visible:outline-2 focus-visible:ring-0",
    info: "hover:bg-info/10 active:bg-info/10 outline-info focus-visible:outline-2 focus-visible:ring-0",
    warning:
      "hover:bg-warning/10 active:bg-warning/10 outline-warning focus-visible:outline-2 focus-visible:ring-0",
    error:
      "hover:bg-error/10 active:bg-error/10 outline-error focus-visible:outline-2 focus-visible:ring-0",
  },
  ghost: {
    primary: "outline-primary focus-visible:outline-2",
    secondary: "outline-secondary focus-visible:outline-2",
    success: "outline-success focus-visible:outline-2",
    info: "outline-info focus-visible:outline-2",
    warning: "outline-warning focus-visible:outline-2",
    error: "outline-error focus-visible:outline-2",
  },
  link: {
    primary:
      "hover:text-primary active:text-primary hover:underline active:underline outline-primary focus-visible:outline-2",
    secondary:
      "hover:text-secondary active:text-secondary hover:underline active:underline outline-secondary focus-visible:outline-2",
    success:
      "hover:text-success active:text-success hover:underline active:underline outline-success focus-visible:outline-2",
    info: "hover:text-info active:text-info hover:underline active:underline outline-info focus-visible:outline-2",
    warning:
      "hover:text-warning active:text-warning hover:underline active:underline outline-warning focus-visible:outline-2",
    error:
      "hover:text-error active:text-error hover:underline active:underline outline-error focus-visible:outline-2",
  },
};

/** neutral 变体：只用 inverted / 语义表面，不引入带透明度的语义文字。 */
const NEUTRAL_CLASSES: Record<Variant, string> = {
  solid: "outline-inverted focus-visible:outline-2",
  outline: "outline-inverted focus-visible:outline-2 focus-visible:ring-0",
  soft: "outline-inverted focus-visible:outline-2",
  subtle: "outline-inverted focus-visible:outline-2 focus-visible:ring-0",
  ghost: "outline-inverted focus-visible:outline-2",
  link: "outline-inverted focus-visible:outline-2",
};

function buttonCompoundVariants() {
  const list: Array<{ color: string; variant: Variant; class: string }> = [];
  for (const variant of VARIANTS) {
    for (const color of ROLES) list.push({ color, variant, class: ROLE_CLASSES[variant][color] });
    list.push({ color: "neutral", variant, class: NEUTRAL_CLASSES[variant] });
  }
  return list;
}

/**
 * 其余交互组件的焦点环覆写：与 Button 一致，把 Nuxt UI 默认的
 * `outline-<role>/25 + outline-3` 统一成实色 `outline-<role>` + 2px
 * （与 main.css 的全局 `:focus-visible` 令牌对齐），并清掉默认 ring。
 * 色阶只走语义 outline，不引入透明度；类名保持字面量以便 Tailwind 扫描。
 */
const OUTLINE: Record<ColorName, string> = {
  primary: "outline-primary",
  secondary: "outline-secondary",
  success: "outline-success",
  info: "outline-info",
  warning: "outline-warning",
  error: "outline-error",
  neutral: "outline-inverted",
};

const OUTLINE_BEFORE: Record<ColorName, string> = {
  primary: "before:outline-primary",
  secondary: "before:outline-secondary",
  success: "before:outline-success",
  info: "before:outline-info",
  warning: "before:outline-warning",
  error: "before:outline-error",
  neutral: "before:outline-inverted",
};

const FOCUS_SELF = "focus-visible:outline-2";
const FOCUS_SELF_RING_OFF = "focus-visible:outline-2 focus-visible:ring-0";
const FOCUS_HAS = "has-focus-visible:outline-2";
const FOCUS_HAS_RING_OFF = "has-focus-visible:outline-2 has-focus-visible:ring-0";
const FOCUS_BEFORE = "focus-visible:before:outline-2";
const FIELD_VARIANTS = ["outline", "subtle", "soft", "ghost"];

function joinClass(outline: string, suffix?: string): string {
  return suffix ? `${outline} ${suffix}` : outline;
}

function byColor<T>(make: (color: ColorName) => T): Record<ColorName, T> {
  return Object.fromEntries(COLORS.map((color) => [color, make(color)])) as Record<ColorName, T>;
}

function slotByColor(slot: string, suffix?: string) {
  return {
    color: byColor((color) => ({ [slot]: joinClass(OUTLINE[color], suffix) })),
  };
}

/** 输入类：默认主题的 compound 焦点类落在 base 槽。 */
function fieldTheme(extraSuffix?: string) {
  const suffix = extraSuffix ? `${FOCUS_SELF_RING_OFF} ${extraSuffix}` : FOCUS_SELF_RING_OFF;
  return {
    compoundVariants: COLORS.map((color) => ({
      color,
      variant: FIELD_VARIANTS,
      class: joinClass(OUTLINE[color], suffix),
    })),
  };
}

/** 以 has-focus-visible 表达焦点的输入类（InputDate / InputTime / InputTags 等）。 */
function hasFieldTheme() {
  return {
    compoundVariants: COLORS.map((color) => ({
      color,
      variant: FIELD_VARIANTS,
      class: joinClass(OUTLINE[color], FOCUS_HAS_RING_OFF),
    })),
  };
}

function checkboxTheme() {
  return {
    compoundVariants: [
      ...COLORS.map((color) => ({
        color,
        variant: "list",
        indicator: ["start", "end"],
        class: { base: joinClass(OUTLINE[color], FOCUS_SELF_RING_OFF) },
      })),
      ...COLORS.map((color) => ({
        color,
        variant: "card",
        class: { root: joinClass(OUTLINE[color], FOCUS_HAS) },
      })),
      ...COLORS.map((color) => ({
        color,
        variant: "list",
        indicator: "hidden",
        class: { root: joinClass(OUTLINE[color], FOCUS_HAS) },
      })),
    ],
  };
}

function radioGroupTheme() {
  return {
    compoundVariants: [
      ...COLORS.map((color) => ({
        color,
        variant: "list",
        indicator: ["start", "end"],
        class: { base: joinClass(OUTLINE[color], FOCUS_SELF_RING_OFF) },
      })),
      ...COLORS.map((color) => ({
        color,
        variant: ["card", "table"],
        class: { item: joinClass(OUTLINE[color], FOCUS_HAS) },
      })),
      ...COLORS.map((color) => ({
        color,
        variant: "list",
        indicator: "hidden",
        class: { item: joinClass(OUTLINE[color], FOCUS_HAS) },
      })),
    ],
  };
}

function tabsTheme() {
  return {
    slots: { content: FOCUS_SELF },
    variants: slotByColor("content"),
    compoundVariants: COLORS.flatMap((color) =>
      ["pill", "link"].map((variant) => ({
        color,
        variant,
        class: { trigger: joinClass(OUTLINE[color], FOCUS_SELF) },
      })),
    ),
  };
}

function navigationMenuTheme() {
  return {
    slots: {
      link: FOCUS_BEFORE,
      childLink: FOCUS_BEFORE,
    },
    variants: {
      color: byColor((color) => ({
        link: OUTLINE_BEFORE[color],
        childLink: OUTLINE_BEFORE[color],
      })),
    },
  };
}

function treeTheme() {
  return {
    slots: { link: FOCUS_BEFORE },
    variants: {
      color: byColor((color) => ({ link: OUTLINE_BEFORE[color] })),
    },
  };
}

/**
 * TAGTAG 默认 Nuxt UI 主题覆写：通过官方 `ui` 配置注入，不写全局 CSS 强改组件，
 * 宿主在 `ui`（Vite）或 `app.config.ts` 中传入的同名配置优先。
 */
export const TAGTAG_UI_THEME: TagTagUiTheme = {
  button: { compoundVariants: buttonCompoundVariants() },
  input: fieldTheme(),
  select: fieldTheme(),
  textarea: fieldTheme(),
  inputNumber: fieldTheme(),
  pinInput: fieldTheme(),
  selectMenu: fieldTheme(),
  inputMenu: fieldTheme(FOCUS_HAS_RING_OFF),
  inputDate: hasFieldTheme(),
  inputTime: hasFieldTheme(),
  inputTags: hasFieldTheme(),
  checkbox: checkboxTheme(),
  radioGroup: radioGroupTheme(),
  switch: { variants: slotByColor("base", FOCUS_SELF) },
  tabs: tabsTheme(),
  table: {
    slots: {
      root: joinClass(OUTLINE.primary, FOCUS_SELF),
      tbody:
        "[&>tr]:data-[selectable=true]:outline-primary [&>tr]:data-[selectable=true]:focus-visible:outline-2 [&>tr]:data-[selectable=true]:-outline-offset-2",
    },
  },
  listbox: { variants: slotByColor("root", FOCUS_HAS_RING_OFF) },
  calendar: { slots: { cellTrigger: FOCUS_SELF }, variants: slotByColor("cellTrigger") },
  fileUpload: {
    slots: { base: FOCUS_SELF },
    compoundVariants: COLORS.map((color) => ({
      color,
      class: joinClass(OUTLINE[color], FOCUS_SELF),
    })),
  },
  slider: { slots: { thumb: FOCUS_SELF }, variants: slotByColor("thumb") },
  inputRating: { slots: { item: FOCUS_HAS }, variants: slotByColor("item") },
  stepper: { slots: { trigger: FOCUS_SELF }, variants: slotByColor("trigger") },
  navigationMenu: navigationMenuTheme(),
  tree: treeTheme(),
  breadcrumb: { variants: slotByColor("link", FOCUS_SELF) },
  toast: { variants: slotByColor("root", FOCUS_SELF_RING_OFF) },
  accordion: { slots: { trigger: joinClass(OUTLINE.primary, FOCUS_SELF) } },
  scrollArea: { slots: { root: joinClass(OUTLINE.primary, FOCUS_SELF) } },
  link: { base: joinClass(OUTLINE.primary, FOCUS_SELF) },
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function mergeValue(base: unknown, override: unknown): unknown {
  if (override === undefined) return base;
  if (Array.isArray(base) && Array.isArray(override)) return [...base, ...override];
  if (isRecord(base) && isRecord(override)) {
    const merged: Record<string, unknown> = { ...base };
    for (const [key, value] of Object.entries(override)) {
      merged[key] = key in merged ? mergeValue(merged[key], value) : value;
    }
    return merged;
  }
  return override;
}

/**
 * 合并两份 Nuxt UI 主题配置：对象递归、数组首尾拼接（override 在后，冲突时后写胜出）。
 * 不修改入参。
 */
export function mergeUiTheme(base?: TagTagUiTheme, override?: TagTagUiTheme): TagTagUiTheme {
  return mergeValue(base ?? {}, override ?? {}) as TagTagUiTheme;
}
