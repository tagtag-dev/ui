import { BASE_TOKENS, GALLERY_PRESETS, PRESETS } from "./presets";

export type ThemeMode = "light" | "dark" | "system";

export const SHADES = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;
export type Shade = (typeof SHADES)[number];
export type Palette = Record<number, string>;

/* ===================== 色板 ===================== */

/** Tailwind 标准色板（oklch）+ 中性色候选。 */
export const PALETTES: Record<string, Palette> = {
  red: {
    50: "oklch(97.1% 0.013 17.38)",
    100: "oklch(93.6% 0.032 17.717)",
    200: "oklch(88.5% 0.062 18.334)",
    300: "oklch(80.8% 0.114 19.571)",
    400: "oklch(70.4% 0.191 22.216)",
    500: "oklch(63.7% 0.237 25.331)",
    600: "oklch(57.7% 0.245 27.325)",
    700: "oklch(50.5% 0.213 27.518)",
    800: "oklch(44.4% 0.177 26.899)",
    900: "oklch(39.6% 0.141 25.723)",
    950: "oklch(25.8% 0.092 26.042)",
  },
  orange: {
    50: "oklch(98% 0.016 73.684)",
    100: "oklch(95.4% 0.038 75.164)",
    200: "oklch(90.1% 0.076 70.697)",
    300: "oklch(83.7% 0.128 66.29)",
    400: "oklch(75% 0.183 55.934)",
    500: "oklch(70.5% 0.213 47.604)",
    600: "oklch(64.6% 0.222 41.116)",
    700: "oklch(55.3% 0.195 38.402)",
    800: "oklch(47% 0.157 37.304)",
    900: "oklch(40.8% 0.123 38.172)",
    950: "oklch(26.6% 0.079 36.259)",
  },
  amber: {
    50: "oklch(98.7% 0.022 95.277)",
    100: "oklch(96.2% 0.059 95.617)",
    200: "oklch(92.4% 0.12 95.746)",
    300: "oklch(87.9% 0.169 91.605)",
    400: "oklch(82.8% 0.189 84.429)",
    500: "oklch(76.9% 0.188 70.08)",
    600: "oklch(66.6% 0.179 58.318)",
    700: "oklch(55.5% 0.163 48.998)",
    800: "oklch(47.3% 0.137 46.201)",
    900: "oklch(41.4% 0.112 45.904)",
    950: "oklch(27.9% 0.077 45.635)",
  },
  yellow: {
    50: "oklch(98.7% 0.026 102.212)",
    100: "oklch(97.3% 0.071 103.193)",
    200: "oklch(94.5% 0.129 101.54)",
    300: "oklch(90.5% 0.182 98.111)",
    400: "oklch(85.2% 0.199 91.936)",
    500: "oklch(79.5% 0.184 86.047)",
    600: "oklch(68.1% 0.162 75.834)",
    700: "oklch(55.4% 0.135 66.442)",
    800: "oklch(47.6% 0.114 61.907)",
    900: "oklch(42.1% 0.095 57.708)",
    950: "oklch(28.6% 0.066 53.813)",
  },
  lime: {
    50: "oklch(98.6% 0.031 120.757)",
    100: "oklch(96.7% 0.067 122.328)",
    200: "oklch(93.8% 0.127 124.321)",
    300: "oklch(89.7% 0.196 126.665)",
    400: "oklch(84.1% 0.238 128.85)",
    500: "oklch(76.8% 0.233 130.85)",
    600: "oklch(64.8% 0.2 131.684)",
    700: "oklch(53.2% 0.157 131.589)",
    800: "oklch(45.3% 0.124 130.933)",
    900: "oklch(40.5% 0.101 131.063)",
    950: "oklch(27.4% 0.072 132.109)",
  },
  green: {
    50: "oklch(98.2% 0.018 155.826)",
    100: "oklch(96.2% 0.044 156.743)",
    200: "oklch(92.5% 0.084 155.995)",
    300: "oklch(87.1% 0.15 154.449)",
    400: "oklch(79.2% 0.209 151.711)",
    500: "oklch(72.3% 0.219 149.579)",
    600: "oklch(62.7% 0.194 149.214)",
    700: "oklch(52.7% 0.154 150.069)",
    800: "oklch(44.8% 0.119 151.328)",
    900: "oklch(39.3% 0.095 152.535)",
    950: "oklch(26.6% 0.065 152.934)",
  },
  emerald: {
    50: "oklch(97.9% 0.021 166.113)",
    100: "oklch(95% 0.052 163.051)",
    200: "oklch(90.5% 0.093 164.15)",
    300: "oklch(84.5% 0.143 164.978)",
    400: "oklch(76.5% 0.177 163.223)",
    500: "oklch(69.6% 0.17 162.48)",
    600: "oklch(59.6% 0.145 163.225)",
    700: "oklch(50.8% 0.118 165.612)",
    800: "oklch(43.2% 0.095 166.913)",
    900: "oklch(37.8% 0.077 168.94)",
    950: "oklch(26.2% 0.051 172.552)",
  },
  teal: {
    50: "oklch(98.4% 0.014 180.72)",
    100: "oklch(95.3% 0.051 180.801)",
    200: "oklch(91% 0.096 180.426)",
    300: "oklch(85.5% 0.138 181.071)",
    400: "oklch(77.7% 0.152 181.912)",
    500: "oklch(70.4% 0.14 182.503)",
    600: "oklch(60% 0.118 184.704)",
    700: "oklch(51.1% 0.096 186.391)",
    800: "oklch(43.7% 0.078 188.216)",
    900: "oklch(38.6% 0.063 188.416)",
    950: "oklch(27.7% 0.046 192.524)",
  },
  cyan: {
    50: "oklch(98.4% 0.019 200.873)",
    100: "oklch(95.6% 0.045 203.388)",
    200: "oklch(91.7% 0.08 205.041)",
    300: "oklch(86.5% 0.127 207.078)",
    400: "oklch(78.9% 0.154 211.53)",
    500: "oklch(71.5% 0.143 215.221)",
    600: "oklch(60.9% 0.126 221.723)",
    700: "oklch(52% 0.105 223.128)",
    800: "oklch(45% 0.085 224.283)",
    900: "oklch(39.8% 0.07 227.392)",
    950: "oklch(30.2% 0.056 229.695)",
  },
  sky: {
    50: "oklch(97.7% 0.013 236.62)",
    100: "oklch(95.1% 0.026 236.824)",
    200: "oklch(90.1% 0.058 230.902)",
    300: "oklch(82.8% 0.111 230.318)",
    400: "oklch(74.6% 0.16 232.661)",
    500: "oklch(68.5% 0.169 237.323)",
    600: "oklch(58.8% 0.158 241.966)",
    700: "oklch(50% 0.134 242.749)",
    800: "oklch(44.3% 0.11 240.79)",
    900: "oklch(39.1% 0.09 240.876)",
    950: "oklch(29.3% 0.066 243.157)",
  },
  blue: {
    50: "oklch(97% 0.014 254.604)",
    100: "oklch(93.2% 0.032 255.585)",
    200: "oklch(88.2% 0.059 254.128)",
    300: "oklch(80.9% 0.105 251.813)",
    400: "oklch(70.7% 0.165 254.624)",
    500: "oklch(62.3% 0.214 259.815)",
    600: "oklch(54.6% 0.245 262.881)",
    700: "oklch(48.8% 0.243 264.376)",
    800: "oklch(42.4% 0.199 265.638)",
    900: "oklch(37.9% 0.146 265.522)",
    950: "oklch(28.2% 0.091 267.935)",
  },
  indigo: {
    50: "oklch(96.2% 0.018 272.314)",
    100: "oklch(93% 0.034 272.788)",
    200: "oklch(87% 0.065 274.039)",
    300: "oklch(78.5% 0.115 274.713)",
    400: "oklch(67.3% 0.182 276.935)",
    500: "oklch(58.5% 0.233 277.117)",
    600: "oklch(51.1% 0.262 276.966)",
    700: "oklch(45.7% 0.24 277.023)",
    800: "oklch(39.8% 0.195 277.366)",
    900: "oklch(35.9% 0.144 278.697)",
    950: "oklch(25.7% 0.09 281.288)",
  },
  violet: {
    50: "oklch(96.9% 0.016 293.756)",
    100: "oklch(94.3% 0.029 294.588)",
    200: "oklch(89.4% 0.057 293.283)",
    300: "oklch(81.1% 0.111 293.571)",
    400: "oklch(70.2% 0.183 293.541)",
    500: "oklch(60.6% 0.25 292.717)",
    600: "oklch(54.1% 0.281 293.009)",
    700: "oklch(49.1% 0.27 292.581)",
    800: "oklch(43.2% 0.232 292.759)",
    900: "oklch(38% 0.189 293.745)",
    950: "oklch(28.3% 0.141 291.089)",
  },
  purple: {
    50: "oklch(97.7% 0.014 308.299)",
    100: "oklch(94.6% 0.033 307.174)",
    200: "oklch(90.2% 0.063 306.703)",
    300: "oklch(82.7% 0.119 306.383)",
    400: "oklch(71.4% 0.203 305.504)",
    500: "oklch(62.7% 0.265 303.9)",
    600: "oklch(55.8% 0.288 302.321)",
    700: "oklch(49.6% 0.265 301.924)",
    800: "oklch(43.8% 0.218 303.724)",
    900: "oklch(38.1% 0.176 304.987)",
    950: "oklch(29.1% 0.149 302.717)",
  },
  fuchsia: {
    50: "oklch(97.7% 0.017 320.058)",
    100: "oklch(95.2% 0.037 318.852)",
    200: "oklch(90.3% 0.076 319.62)",
    300: "oklch(83.3% 0.145 321.434)",
    400: "oklch(74% 0.238 322.16)",
    500: "oklch(66.7% 0.295 322.15)",
    600: "oklch(59.1% 0.293 322.896)",
    700: "oklch(51.8% 0.253 323.949)",
    800: "oklch(45.2% 0.211 324.591)",
    900: "oklch(40.1% 0.17 325.612)",
    950: "oklch(29.3% 0.136 325.661)",
  },
  pink: {
    50: "oklch(97.1% 0.014 343.198)",
    100: "oklch(94.8% 0.028 342.258)",
    200: "oklch(89.9% 0.061 343.231)",
    300: "oklch(82.3% 0.12 346.018)",
    400: "oklch(71.8% 0.202 349.761)",
    500: "oklch(65.6% 0.241 354.308)",
    600: "oklch(59.2% 0.249 0.584)",
    700: "oklch(52.5% 0.223 3.958)",
    800: "oklch(45.9% 0.187 3.815)",
    900: "oklch(40.8% 0.153 2.432)",
    950: "oklch(28.4% 0.109 3.907)",
  },
  rose: {
    50: "oklch(96.9% 0.015 12.422)",
    100: "oklch(94.1% 0.03 12.58)",
    200: "oklch(89.2% 0.058 10.001)",
    300: "oklch(81% 0.117 11.638)",
    400: "oklch(71.2% 0.194 13.428)",
    500: "oklch(64.5% 0.246 16.439)",
    600: "oklch(58.6% 0.253 17.585)",
    700: "oklch(51.4% 0.222 16.935)",
    800: "oklch(45.5% 0.188 13.697)",
    900: "oklch(41% 0.159 10.272)",
    950: "oklch(27.1% 0.105 12.094)",
  },
  slate: {
    50: "oklch(98.4% 0.003 247.858)",
    100: "oklch(96.8% 0.007 247.896)",
    200: "oklch(92.9% 0.013 255.508)",
    300: "oklch(86.9% 0.022 252.894)",
    400: "oklch(70.4% 0.04 256.788)",
    500: "oklch(55.4% 0.046 257.417)",
    600: "oklch(44.6% 0.043 257.281)",
    700: "oklch(37.2% 0.044 257.287)",
    800: "oklch(27.9% 0.041 260.031)",
    900: "oklch(20.8% 0.042 265.755)",
    950: "oklch(12.9% 0.042 264.695)",
  },
  gray: {
    50: "oklch(98.5% 0.002 247.839)",
    100: "oklch(96.7% 0.003 264.542)",
    200: "oklch(92.8% 0.006 264.531)",
    300: "oklch(87.2% 0.01 258.338)",
    400: "oklch(70.7% 0.022 261.325)",
    500: "oklch(55.1% 0.027 264.364)",
    600: "oklch(44.6% 0.03 256.802)",
    700: "oklch(37.3% 0.034 259.733)",
    800: "oklch(27.8% 0.033 256.848)",
    900: "oklch(21% 0.034 264.665)",
    950: "oklch(13% 0.028 261.692)",
  },
  zinc: {
    50: "oklch(98.5% 0 none)",
    100: "oklch(96.7% 0.001 286.375)",
    200: "oklch(92% 0.004 286.32)",
    300: "oklch(87.1% 0.006 286.286)",
    400: "oklch(70.5% 0.015 286.067)",
    500: "oklch(55.2% 0.016 285.938)",
    600: "oklch(44.2% 0.017 285.786)",
    700: "oklch(37% 0.013 285.805)",
    800: "oklch(27.4% 0.006 286.033)",
    900: "oklch(21% 0.006 285.885)",
    950: "oklch(14.1% 0.005 285.823)",
  },
  neutral: {
    50: "oklch(98.5% 0 none)",
    100: "oklch(97% 0 none)",
    200: "oklch(92.2% 0 none)",
    300: "oklch(87% 0 none)",
    400: "oklch(70.8% 0 none)",
    500: "oklch(55.6% 0 none)",
    600: "oklch(43.9% 0 none)",
    700: "oklch(37.1% 0 none)",
    800: "oklch(26.9% 0 none)",
    900: "oklch(20.5% 0 none)",
    950: "oklch(14.5% 0 none)",
  },
  stone: {
    50: "oklch(98.5% 0.001 106.423)",
    100: "oklch(97% 0.001 106.424)",
    200: "oklch(92.3% 0.003 48.717)",
    300: "oklch(86.9% 0.005 56.366)",
    400: "oklch(70.9% 0.01 56.259)",
    500: "oklch(55.3% 0.013 58.071)",
    600: "oklch(44.4% 0.011 73.639)",
    700: "oklch(37.4% 0.01 67.558)",
    800: "oklch(26.8% 0.007 34.298)",
    900: "oklch(21.6% 0.006 56.043)",
    950: "oklch(14.7% 0.004 49.25)",
  },
  mist: {
    50: "oklch(98.7% 0.002 197.1)",
    100: "oklch(96.3% 0.002 197.1)",
    200: "oklch(92.5% 0.005 214.3)",
    300: "oklch(87.2% 0.007 219.6)",
    400: "oklch(72.3% 0.014 214.4)",
    500: "oklch(56% 0.021 213.5)",
    600: "oklch(45% 0.017 213.2)",
    700: "oklch(37.8% 0.015 216)",
    800: "oklch(27.5% 0.011 216.9)",
    900: "oklch(21.8% 0.008 223.9)",
    950: "oklch(14.8% 0.004 228.8)",
  },
  olive: {
    50: "oklch(98.8% 0.003 106.5)",
    100: "oklch(96.6% 0.005 106.5)",
    200: "oklch(93% 0.007 106.5)",
    300: "oklch(88% 0.011 106.6)",
    400: "oklch(73.7% 0.021 106.9)",
    500: "oklch(58% 0.031 107.3)",
    600: "oklch(46.6% 0.025 107.3)",
    700: "oklch(39.4% 0.023 107.4)",
    800: "oklch(28.6% 0.016 107.4)",
    900: "oklch(22.8% 0.013 107.4)",
    950: "oklch(15.3% 0.006 107.1)",
  },
  mauve: {
    50: "oklch(98.5% 0 none)",
    100: "oklch(96% 0.003 325.6)",
    200: "oklch(92.2% 0.005 325.62)",
    300: "oklch(86.5% 0.012 325.68)",
    400: "oklch(71.1% 0.019 323.02)",
    500: "oklch(54.2% 0.034 322.5)",
    600: "oklch(43.5% 0.029 321.78)",
    700: "oklch(36.4% 0.029 323.89)",
    800: "oklch(26.3% 0.024 320.12)",
    900: "oklch(21.2% 0.019 322.12)",
    950: "oklch(14.5% 0.008 326)",
  },
  taupe: {
    50: "oklch(98.6% 0.002 67.8)",
    100: "oklch(96% 0.002 17.2)",
    200: "oklch(92.2% 0.005 34.3)",
    300: "oklch(86.8% 0.007 39.5)",
    400: "oklch(71.4% 0.014 41.2)",
    500: "oklch(54.7% 0.021 43.1)",
    600: "oklch(43.8% 0.017 39.3)",
    700: "oklch(36.7% 0.016 35.7)",
    800: "oklch(26.8% 0.011 36.5)",
    900: "oklch(21.4% 0.009 43.1)",
    950: "oklch(14.7% 0.004 49.3)",
  },
};

/** 预设里自建色板（Tailwind 里没有，必须随预设一起带）。 */
export const PRESET_PALETTES: Record<string, Palette> = {
  brand: {
    50: "oklch(96.2% 0.018 272.314)",
    100: "oklch(93% 0.034 272.788)",
    200: "oklch(87% 0.065 274.039)",
    300: "oklch(78.5% 0.115 274.713)",
    400: "oklch(67.3% 0.182 276.935)",
    500: "oklch(58.5% 0.233 277.117)",
    600: "oklch(51.1% 0.262 276.966)",
    700: "oklch(45.7% 0.24 277.023)",
    800: "oklch(39.8% 0.195 277.366)",
    900: "oklch(35.9% 0.144 278.697)",
    950: "oklch(25.7% 0.09 281.288)",
  },
  cobalt: {
    50: "oklch(95.3% 0.022 260.723)",
    100: "oklch(90.8% 0.045 258.763)",
    200: "oklch(81.6% 0.091 257.776)",
    300: "oklch(72.9% 0.14 258.068)",
    400: "oklch(64.7% 0.186 258.256)",
    500: "oklch(57.8% 0.228 260.025)",
    600: "oklch(49.2% 0.19 259.799)",
    700: "oklch(40.2% 0.152 259.656)",
    800: "oklch(30.7% 0.109 258.934)",
    900: "oklch(20.4% 0.063 257.52)",
    950: "oklch(14.7% 0.037 249.929)",
  },
  "cobalt-gray": {
    50: "oklch(99.1% 0 0)",
    100: "oklch(98.2% 0.002 247.839)",
    200: "oklch(94.2% 0.005 247.879)",
    300: "oklch(91.1% 0.007 247.901)",
    400: "oklch(86.7% 0.011 247.949)",
    500: "oklch(76.9% 0.015 248.017)",
    600: "oklch(55.8% 0.016 244.893)",
    700: "oklch(42.8% 0.015 248.172)",
    800: "oklch(34.5% 0.013 248.212)",
    900: "oklch(26.2% 0.009 248.19)",
    950: "oklch(20.7% 0.008 248.192)",
  },
  "saturated-mauve": {
    50: "oklch(96.1% 0.021 325.68)",
    100: "oklch(92.4% 0.039 325.829)",
    200: "oklch(88% 0.057 325.83)",
    300: "oklch(81.2% 0.073 325.398)",
    400: "oklch(66.1% 0.084 323.292)",
    500: "oklch(52.4% 0.079 322.443)",
    600: "oklch(42.7% 0.064 322.128)",
    700: "oklch(34.6% 0.048 322.004)",
    800: "oklch(27.4% 0.034 321.983)",
    900: "oklch(20.7% 0.02 322.028)",
    950: "oklch(14.5% 0.008 322.12)",
  },
  clay: {
    50: "oklch(97.4% 0.009 48.308)",
    100: "oklch(94.2% 0.019 52.207)",
    200: "oklch(88.5% 0.036 51.142)",
    300: "oklch(82.1% 0.058 50.392)",
    400: "oklch(74.1% 0.094 47.255)",
    500: "oklch(67.2% 0.131 38.798)",
    600: "oklch(58.9% 0.138 37.63)",
    700: "oklch(51.4% 0.123 37.45)",
    800: "oklch(44.4% 0.103 36.916)",
    900: "oklch(38.8% 0.086 36.46)",
    950: "oklch(25.9% 0.054 38.197)",
  },
  parchment: {
    50: "oklch(98% 0.006 100)",
    100: "oklch(96.5% 0.011 99)",
    200: "oklch(93.6% 0.014 97.348)",
    300: "oklch(85.8% 0.018 100)",
    400: "oklch(72.1% 0.015 102.54)",
    500: "oklch(57.8% 0.008 88.877)",
    600: "oklch(43.2% 0.006 91.526)",
    700: "oklch(38.2% 0.003 84.572)",
    800: "oklch(29.3% 0.003 106.588)",
    900: "oklch(21.7% 0.002 106.561)",
    950: "oklch(14.6% 0 0)",
  },
  "system-blue": {
    50: "oklch(97% 0.014 257)",
    100: "oklch(93% 0.035 257)",
    200: "oklch(87% 0.075 257)",
    300: "oklch(79% 0.13 257)",
    400: "oklch(69% 0.19 257)",
    500: "oklch(58% 0.22 258)",
    600: "oklch(52% 0.20 258)",
    700: "oklch(45% 0.16 258)",
    800: "oklch(38% 0.12 258)",
    900: "oklch(31% 0.08 258)",
    950: "oklch(24% 0.05 258)",
  },
};

/** 主色微调面板的候选（18 档）。 */
export const PRIMARY_PALETTES = [
  "red",
  "orange",
  "amber",
  "yellow",
  "lime",
  "green",
  "emerald",
  "teal",
  "cyan",
  "sky",
  "blue",
  "indigo",
  "violet",
  "purple",
  "fuchsia",
  "pink",
  "rose",
  "black",
] as const;

export type PrimaryName = (typeof PRIMARY_PALETTES)[number];

/** 中性色候选：以近无彩为主，避免页面出现明显色偏。 */
export const NEUTRAL_PALETTES = ["slate", "gray", "zinc", "neutral", "stone"] as const;

export type NeutralName = (typeof NEUTRAL_PALETTES)[number];

export const PALETTE_LABELS: Record<string, string> = {
  red: "红色",
  orange: "橙色",
  amber: "琥珀",
  yellow: "黄色",
  lime: "青柠",
  green: "绿色",
  emerald: "祖母绿",
  teal: "青色",
  cyan: "蓝绿",
  sky: "天蓝",
  blue: "蓝色",
  indigo: "靛蓝",
  violet: "紫罗兰",
  purple: "紫色",
  fuchsia: "品红",
  pink: "粉色",
  rose: "玫红",
  black: "黑色",
  slate: "石板灰",
  gray: "中性灰",
  zinc: "锌灰",
  neutral: "纯灰",
  stone: "暖石",
  mist: "雾",
  olive: "橄榄",
  mauve: "藕灰",
  taupe: "褐灰",
  cobalt: "钴蓝",
  "cobalt-gray": "钴灰",
  "system-blue": "系统蓝",
  "saturated-mauve": "藕粉灰",
  clay: "陶土",
  parchment: "米纸",
  brand: "品牌靛蓝",
};

const generatedPalettes = new Map<string, Palette>();

/** sRGB 通道 → 线性光。 */
function toLinear(channel: number): number {
  return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
}

/** #rgb / #rrggbb → OKLCH（L 为 0–1，H 为角度）。 */
function hexToOklch(hex: string): { l: number; c: number; h: number } | null {
  const match = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim());
  if (!match) return null;
  let raw = match[1];
  if (raw.length === 3) {
    raw = raw
      .split("")
      .map((ch) => ch + ch)
      .join("");
  }
  const r = toLinear(parseInt(raw.slice(0, 2), 16) / 255);
  const g = toLinear(parseInt(raw.slice(2, 4), 16) / 255);
  const b = toLinear(parseInt(raw.slice(4, 6), 16) / 255);

  const x = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b;
  const y = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b;
  const z = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b;

  const lRoot = Math.cbrt(x);
  const mRoot = Math.cbrt(y);
  const sRoot = Math.cbrt(z);

  const l = 0.2104542553 * lRoot + 0.793617785 * mRoot - 0.0040720468 * sRoot;
  const a = 1.9779984951 * lRoot - 2.428592205 * mRoot + 0.4505937099 * sRoot;
  const b2 = 0.0259040371 * lRoot + 0.7827717662 * mRoot - 0.808675766 * sRoot;

  let h = (Math.atan2(b2, a) * 180) / Math.PI;
  if (h < 0) h += 360;
  return { l, c: Math.hypot(a, b2), h };
}

function parseSeed(seed: string): { l: number; c: number; h: number } | null {
  const oklch = /^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)/i.exec(seed.trim());
  if (oklch) {
    // 带 % 的明度是百分比（`63.7%` → 0.637），不带 % 的已是 0–1 小数（`0.6`），不能一律除以 100。
    const l = Number(oklch[1]) / (oklch[2] === "%" ? 100 : 1);
    const c = Number(oklch[3]);
    const h = Number(oklch[4]);
    // 形如 `oklch(. 0.2 10)` 的非法数字会让 Number 得到 NaN，进而污染整份色板。
    if (!Number.isFinite(l) || !Number.isFinite(c) || !Number.isFinite(h)) return null;
    return { l, c, h };
  }
  return hexToOklch(seed);
}

const SEED_LIGHTNESS = [0.975, 0.945, 0.89, 0.81, 0.72, 0.62, 0.53, 0.45, 0.39, 0.33, 0.24];
const SEED_CHROMA = [0.18, 0.34, 0.56, 0.76, 0.9, 1, 0.96, 0.82, 0.66, 0.5, 0.3];

/**
 * 由任意品牌色生成 11 档色板（通用框架的核心能力）。
 *
 * <p>接受 `#rgb` / `#rrggbb` / `oklch(...)`，内部转到 OKLCH 后按固定明度坡道
 * 生成，避免 HSL 那种「同一饱和度下明度不匀」的问题。超出 sRGB 的彩度交给
 * 浏览器做 gamut mapping。
 */
export function createPaletteFromSeed(seed: string): Palette {
  const key = seed.trim().toLowerCase();
  const cached = generatedPalettes.get(key);
  if (cached) return cached;

  const source = parseSeed(key);
  if (!source) return { ...PALETTES.indigo };

  const chroma = Math.min(Math.max(source.c, 0.02), 0.32);
  const palette = {} as Palette;
  SHADES.forEach((shade, index) => {
    const l = SEED_LIGHTNESS[index];
    const c = Math.min(chroma * SEED_CHROMA[index], 0.37);
    palette[shade] = `oklch(${(l * 100).toFixed(1)}% ${c.toFixed(3)} ${source.h.toFixed(1)})`;
  });

  generatedPalettes.set(key, palette);
  return palette;
}

/** 取色板：标准色 → 预设自带色板 → 任意品牌色 seed。 */
export function resolvePalette(name: string | undefined): Palette | undefined {
  if (!name) return undefined;
  const named = PALETTES[name] ?? PRESET_PALETTES[name];
  if (named) return named;
  if (/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.test(name.trim()) || name.trim().startsWith("oklch(")) {
    return createPaletteFromSeed(name);
  }
  return undefined;
}

/* ===================== 对比度计算（WCAG 2.x） ===================== */

/** 亮色实心色块上的浅色文字（--ui-text-inverted light = #fafafa）。 */
const LIGHT_INK = "#fafafa";
const DARK_INK = "#09090b";
/** AA 正文对比度门槛。 */
const AA_NORMAL = 4.5;

/**
 * 所有内置预设实际使用的页面与卡片表面色。
 *
 * <p>语义色可能落在任意预设上，选档必须按最严苛的一张表面校验，
 * 不能假设亮色就是纯白、暗色就是纯黑：亮色最严的是 ocean 的 `#f5f5f7`，
 * 暗色最严的是 ocean 提升层的 `#242426`。
 */
function collectSurfaces(mode: "light" | "dark"): string[] {
  const surfaces = new Set<string>();
  const keys = ["--ui-bg", "--ui-bg-elevated"] as const;
  for (const key of keys) {
    const value = BASE_TOKENS[mode][key];
    if (value) surfaces.add(value);
  }
  for (const preset of [...PRESETS, ...GALLERY_PRESETS]) {
    for (const key of keys) {
      const value = preset.tokens?.[mode]?.[key];
      if (value) surfaces.add(value);
    }
  }
  return [...surfaces].filter((color) => parseColorToLinearRgb(color) !== null);
}

/** OKLCH（L 0–1、C、H 角度）→ 线性 sRGB，超出色域就夹到 [0,1]。 */
function oklchToLinearRgb(l: number, c: number, h: number): [number, number, number] {
  const rad = (h * Math.PI) / 180;
  const a = c * Math.cos(rad);
  const b = c * Math.sin(rad);
  const lRoot = l + 0.3963377774 * a + 0.2158037573 * b;
  const mRoot = l - 0.1055613458 * a - 0.0638541728 * b;
  const sRoot = l - 0.0894841775 * a - 1.291485548 * b;
  const lc = lRoot ** 3;
  const mc = mRoot ** 3;
  const sc = sRoot ** 3;
  const clamp = (value: number): number => Math.min(1, Math.max(0, value));
  return [
    clamp(4.0767416621 * lc - 3.3077115913 * mc + 0.2309699292 * sc),
    clamp(-1.2684380046 * lc + 2.6097574011 * mc - 0.3413193965 * sc),
    clamp(-0.0041960863 * lc - 0.7034186147 * mc + 1.707614701 * sc),
  ];
}

function linearLuminance([r, g, b]: [number, number, number]): number {
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** 线性 sRGB → 编码值（0–1），用于复现浏览器的 sRGB alpha 合成。 */
function toSrgb(channel: number): number {
  return channel <= 0.0031308 ? channel * 12.92 : 1.055 * channel ** (1 / 2.4) - 0.055;
}

/** 解析 hex / oklch 为线性 sRGB 三通道；其它格式返回 null。 */
function parseColorToLinearRgb(color: string): [number, number, number] | null {
  const text = color.trim();
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(text);
  if (hex) {
    let raw = hex[1];
    if (raw.length === 3)
      raw = raw
        .split("")
        .map((ch) => ch + ch)
        .join("");
    const channel = (offset: number): number =>
      toLinear(parseInt(raw.slice(offset, offset + 2), 16) / 255);
    return [channel(0), channel(2), channel(4)];
  }
  // Tailwind 的纯中性色写作 `oklch(98.5% 0 none)`，色相 / 彩度允许为 none。
  const ok = /^oklch\(\s*([\d.]+)(%?)\s+([\d.]+|none)\s+([\d.]+|none)/i.exec(text);
  if (!ok) return null;
  const l = Number(ok[1]) / (ok[2] === "%" ? 100 : 1);
  const c = ok[3].toLowerCase() === "none" ? 0 : Number(ok[3]);
  const h = ok[4].toLowerCase() === "none" ? 0 : Number(ok[4]);
  if (!Number.isFinite(l) || !Number.isFinite(c) || !Number.isFinite(h)) return null;
  return oklchToLinearRgb(l, c, h);
}

/**
 * 解析颜色的相对亮度（0–1）。支持色板里的 `oklch(...)` 与 hex 写法；
 * 其它格式（`color-mix(...)` 等）返回 null，调用方自行跳过。
 */
export function relativeLuminance(color: string): number | null {
  const rgb = parseColorToLinearRgb(color);
  return rgb ? linearLuminance(rgb) : null;
}

/** 两种颜色之间的 WCAG 对比度；无法解析时返回 0（视为不达标）。 */
export function contrastRatio(a: string, b: string): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  if (la === null || lb === null) return 0;
  const [hi, lo] = la >= lb ? [la, lb] : [lb, la];
  return (hi + 0.05) / (lo + 0.05);
}

const LIGHT_SURFACES = collectSurfaces("light");
const DARK_SURFACES = collectSurfaces("dark");

/**
 * 同色 10% 浅底（`bg-<role>/10` = `color-mix(in oklab, color 10%, transparent)`）与文字的对比度。
 *
 * <p>叠在给定表面色上按 sRGB 通道做 alpha 合成，与浏览器渲染一致；不能拿线性亮度直接插值，
 * 否则浅色相会虚高到 4.5 以上而实际不达标。
 */
export function contrastOnTint(color: string, surface: string): number {
  const fg = parseColorToLinearRgb(color);
  const bg = parseColorToLinearRgb(surface);
  if (!fg || !bg) return 0;
  const tint = fg.map((channel, index) =>
    toLinear(toSrgb(bg[index]) * 0.9 + toSrgb(channel) * 0.1),
  ) as [number, number, number];
  const fgLum = linearLuminance(fg);
  const tintLum = linearLuminance(tint);
  return (Math.max(fgLum, tintLum) + 0.05) / (Math.min(fgLum, tintLum) + 0.05);
}

/**
 * 按对比度挑选语义色档位，主色与状态色共用同一套 WCAG 判定。
 *
 * <p>亮色：实心色块上的浅色字、所有预设页面 / 卡片表面上的文字与同色 10% 浅底都要 ≥ 4.5:1，
 * 从 600 起往深找第一档达标的；暗色：档位作为深色表面文字、实心底（配深色字）与同色浅底
 * 都要 ≥ 4.5:1，从 400 起保持观感、不够再逐档提亮。表面色由预设实时汇总，
 * 自定义 hex / oklch 品牌色走同一判定，不依赖人工名单。
 */
export function resolveContrastShade(palette: Palette, mode: "light" | "dark"): Shade {
  const surfaces = mode === "light" ? LIGHT_SURFACES : DARK_SURFACES;
  const shades: readonly Shade[] =
    mode === "light" ? [600, 700, 800, 900, 950] : [400, 300, 200, 100, 50];
  const ink = mode === "light" ? LIGHT_INK : DARK_INK;
  for (const shade of shades) {
    const value = palette[shade];
    if (!value) continue;
    if (contrastRatio(value, ink) < AA_NORMAL) continue;
    const passes = surfaces.every(
      (surface) =>
        contrastRatio(value, surface) >= AA_NORMAL && contrastOnTint(value, surface) >= AA_NORMAL,
    );
    if (passes) return shade;
  }
  return mode === "light" ? 950 : 50;
}

/** 状态色角色 → 色板名（与 Nuxt UI 默认语义一致）。 */
export const STATUS_PALETTES = {
  success: "green",
  info: "blue",
  warning: "yellow",
  error: "red",
} as const;

export type StatusRole = keyof typeof STATUS_PALETTES;

/**
 * 主色是否为「纯黑白」。
 *
 * <p>官方 Mono 用的是 `blackAsPrimary`：不走色阶，直接 `--ui-primary: black`
 * （深色侧 `white`）。若把它当成普通色板塞一份灰阶进来，按钮就会变成中灰。
 */
export function isBlackPrimary(name: string | undefined): boolean {
  return name === "black";
}

/** 面板色点 / 预设徽标的取色。black 没有色阶，这里直接给三档黑。 */
export function swatchColors(name: string | undefined): {
  light?: string;
  mid?: string;
  dark?: string;
} {
  if (isBlackPrimary(name)) return { light: "#3f3f46", mid: "#000000", dark: "#000000" };
  const palette = resolvePalette(name) ?? {};
  return { light: palette[400], mid: palette[500], dark: palette[600] };
}

/**
 * 主色色点是否足够浅、需要深色前景（勾选图标 / 徽标文字）。
 *
 * <p>按色点实际亮度计算，不再维护 yellow / lime / amber 手工名单：
 * 白色前景在该色点上不足 3:1 即视为浅色系。
 */
export function isLightPalette(name: string | undefined): boolean {
  if (!name) return false;
  const { mid, dark } = swatchColors(name);
  const swatch = mid ?? dark;
  if (!swatch) return false;
  return contrastRatio("#ffffff", swatch) < 3;
}

/** 色点 / 徽标统一的渐变底色。 */
export function swatchGradient(name: string | undefined): string {
  const { light, mid, dark } = swatchColors(name);
  const start = light ?? mid ?? "#818cf8";
  const end = dark ?? mid ?? "#4f46e5";
  return `linear-gradient(135deg, ${start}, ${end})`;
}
