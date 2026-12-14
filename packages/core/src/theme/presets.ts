/* ===================== 主题模型 ===================== */

export interface ThemePreset {
  id: string;
  /** 列表主标题。 */
  name: string;
  /** 列表副标题：一眼看出这套主题「长什么样」。 */
  subtitle: string;
  /** 悬停提示用的完整说明。 */
  description: string;
  /** 列表左侧徽标的图标。 */
  icon: string;
  colors: { primary: string; neutral: string };
  /** 全局圆角（rem，对应 --ui-radius）。 */
  radius: number;
  /** 语义 token 覆盖（页面底色 / 主色档位）。 */
  tokenShades?: TokenShades;
  /** 逐条语义 token 覆盖（写完整的 CSS 值）。 */
  tokens?: { light?: Record<string, string>; dark?: Record<string, string> };
}

/** 语义 token 的档位映射：`{ light: 50 }` → `.light { --ui-bg: var(--ui-color-neutral-50) }`。 */
export type TokenShades = Record<string, { light?: number; dark?: number }>;

/**
 * 中性骨架 token：不随预设变的基础表面层级。
 *
 * <p>主流后台用「1px 边框 + 1–2% 表面差」做层级，页面不纯白、卡片纯白，
 * 深色页接近黑、卡片略亮。所有预设都从这套骨架出发，只覆盖少量配色。
 */
export const BASE_TOKENS: { light: Record<string, string>; dark: Record<string, string> } = {
  light: {
    "--ui-bg": "#fafafa",
    "--ui-bg-muted": "#f4f4f5",
    "--ui-bg-elevated": "#ffffff",
    "--ui-bg-accented": "#e4e4e7",
    "--ui-border": "#e4e4e7",
    "--ui-border-muted": "#f0f0f2",
    "--ui-border-accented": "#d4d4d8",
    "--ui-text-inverted": "#fafafa",
    "--ui-text-highlighted": "#18181b",
    "--ui-bg-inverted": "#18181b",
    "--ui-border-inverted": "#18181b",
    "--ui-sidebar-bg": "#fafafa",
  },
  dark: {
    "--ui-bg": "#09090b",
    "--ui-bg-muted": "#18181b",
    "--ui-bg-elevated": "#111113",
    "--ui-bg-accented": "#27272a",
    "--ui-border": "#27272a",
    "--ui-border-muted": "#1f1f23",
    "--ui-border-accented": "#3f3f46",
    "--ui-text-inverted": "#09090b",
    "--ui-text-highlighted": "#fafafa",
    "--ui-bg-inverted": "#fafafa",
    "--ui-border-inverted": "#fafafa",
    "--ui-sidebar-bg": "#0b0b0d",
  },
};

/** 暖色骨架：只在暖调预设里替换，避免所有页面都被染色。 */
const WARM_TOKENS = {
  light: {
    "--ui-bg": "#faf9f7",
    "--ui-bg-muted": "#f5f3f0",
    "--ui-bg-accented": "#e7e5e4",
    "--ui-border": "#e7e5e4",
    "--ui-border-muted": "#f0eeeb",
    "--ui-border-accented": "#d6d3d1",
    "--ui-sidebar-bg": "#faf9f7",
  },
  dark: {
    "--ui-bg": "#0c0a09",
    "--ui-bg-muted": "#1c1917",
    "--ui-bg-elevated": "#171412",
    "--ui-bg-accented": "#292524",
    "--ui-border": "#292524",
    "--ui-border-muted": "#1f1c1a",
    "--ui-border-accented": "#44403c",
    "--ui-sidebar-bg": "#0e0c0b",
  },
};

/**
 * 核心预设：只保留 4 套「中性骨架 + 单强调色」的通用主题。
 *
 * <p>通用框架不应把品牌皮肤当成产品卖点；花哨配色放 `GALLERY_PRESETS`，
 * 由 Pro / 主题库按需消费。
 */
export const PRESETS: ThemePreset[] = [
  {
    id: "neutral",
    name: "Neutral",
    subtitle: "靛蓝 · 石板灰 · 默认",
    description: "中性骨架 + 单一靛蓝强调色，适合大多数 B 端产品。",
    icon: "i-lucide-circle-dot",
    colors: { primary: "indigo", neutral: "slate" },
    radius: 0.375,
  },
  {
    id: "ocean",
    name: "Ocean",
    subtitle: "系统蓝 · 中性灰 · 柔和",
    description: "系统蓝观感：中性灰底配系统蓝点缀，大圆角、极淡分隔线。",
    icon: "i-lucide-waves",
    colors: { primary: "system-blue", neutral: "neutral" },
    radius: 0.5,
    tokens: {
      light: {
        "--ui-bg": "#f5f5f7",
        "--ui-bg-elevated": "#ffffff",
        "--ui-sidebar-bg": "rgb(242 242 247 / 0.72)",
      },
      dark: {
        "--ui-bg": "#1d1d1f",
        "--ui-bg-elevated": "#242426",
        "--ui-sidebar-bg": "rgb(28 28 30 / 0.72)",
      },
    },
  },
  {
    id: "warm",
    name: "Warm",
    subtitle: "陶土橙 · 暖石 · 柔和",
    description: "暖调骨架配橙色强调，适合内容、协作与消费级后台。",
    icon: "i-lucide-sun",
    colors: { primary: "orange", neutral: "stone" },
    radius: 0.5,
    tokens: WARM_TOKENS,
  },
  {
    id: "contrast",
    name: "High contrast",
    subtitle: "纯黑 · 纯灰 · 高对比",
    description: "黑白灰单色，主色取纯黑（深色侧纯白），可访问性最高。",
    icon: "i-lucide-contrast",
    colors: { primary: "black", neutral: "neutral" },
    radius: 0.25,
  },
];

/**
 * 主题库里更丰富的皮肤：不进入核心面板，供 Pro / 主题市场使用。
 * 保留旧 id，避免已保存的偏好失效。
 */
export const GALLERY_PRESETS: ThemePreset[] = [
  {
    id: "cobalt",
    name: "Cobalt",
    subtitle: "钴蓝 · 冷灰 · 直角",
    description: "工具型蓝配冷灰，圆角收紧，边框分明。",
    icon: "i-lucide-gem",
    colors: { primary: "cobalt", neutral: "cobalt-gray" },
    radius: 0.25,
  },
  {
    id: "sky",
    name: "Sky",
    subtitle: "天蓝 · 雾灰 · 柔填充",
    description: "天蓝配带一点青的雾灰，整体柔和。",
    icon: "i-lucide-cloud-sun",
    colors: { primary: "sky", neutral: "mist" },
    radius: 0.5,
  },
  {
    id: "mint",
    name: "Mint",
    subtitle: "青绿 · 橄榄灰 · 药丸",
    description: "青绿配橄榄灰，偏自然。",
    icon: "i-lucide-leafy-green",
    colors: { primary: "teal", neutral: "olive" },
    radius: 0.5,
  },
  {
    id: "iris",
    name: "Iris",
    subtitle: "紫罗兰 · 藕灰 · 描边",
    description: "紫罗兰主色配藕灰中性底。",
    icon: "i-lucide-flower",
    colors: { primary: "violet", neutral: "mauve" },
    radius: 0.5,
  },
  {
    id: "crimson",
    name: "Crimson",
    subtitle: "影院红 · 直角 · 近黑",
    description: "影院感红配纯灰，四角全直。",
    icon: "i-lucide-clapperboard",
    colors: { primary: "red", neutral: "neutral" },
    radius: 0,
  },
  {
    id: "coral",
    name: "Coral",
    subtitle: "玫瑰 · 暖石 · 柔和",
    description: "玫瑰红配暖调 stone。",
    icon: "i-lucide-shell",
    colors: { primary: "rose", neutral: "stone" },
    radius: 0.5,
  },
  {
    id: "sunset",
    name: "Sunset",
    subtitle: "橙 · 褐灰 · 暖调",
    description: "橙色配暖褐灰。",
    icon: "i-lucide-sunset",
    colors: { primary: "orange", neutral: "taupe" },
    radius: 0.5,
  },
  {
    id: "bubblegum",
    name: "Bubblegum",
    subtitle: "奶粉 · 藕灰 · 轻软",
    description: "奶粉色配带色相的藕灰。",
    icon: "i-lucide-candy",
    colors: { primary: "pink", neutral: "saturated-mauve" },
    radius: 0.375,
  },
  {
    id: "parchment",
    name: "Parchment",
    subtitle: "陶土 · 米纸 · 书卷",
    description: "米黄纸感中性色配陶土主色。",
    icon: "i-lucide-scroll",
    colors: { primary: "clay", neutral: "parchment" },
    radius: 0.375,
  },
];

export const DEFAULT_PRESET_ID = "neutral";

/** 旧版本预设 id → 新核心预设，保证本地偏好平滑迁移。 */
const LEGACY_PRESET_ALIASES: Record<string, string> = {
  brand: "neutral",
  site: "neutral",
  default: "neutral",
  mono: "contrast",
  macos: "ocean",
};

export function findPreset(id: string | null | undefined): ThemePreset | undefined {
  if (!id) return undefined;
  const normalized = LEGACY_PRESET_ALIASES[id] ?? id;
  return (
    PRESETS.find((p) => p.id === normalized) ?? GALLERY_PRESETS.find((p) => p.id === normalized)
  );
}

export const FALLBACK_PRESET = findPreset(DEFAULT_PRESET_ID) as ThemePreset;

export const DEFAULT_PRIMARY = FALLBACK_PRESET.colors.primary;
export const DEFAULT_NEUTRAL = FALLBACK_PRESET.colors.neutral;
export const DEFAULT_RADIUS = FALLBACK_PRESET.radius;
