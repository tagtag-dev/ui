import { describe, expect, it } from "vite-plus/test";
import { createThemeBootScript, themeBoot } from "../theme-boot";

interface NodeVm {
  runInNewContext(code: string, context: Record<string, unknown>): unknown;
}

/** 通过 Node 内置 vm 执行脚本，避免 `Function` 构造器触发的安全告警。 */
const vm = (
  globalThis as unknown as {
    process: { getBuiltinModule: (id: string) => unknown };
  }
).process.getBuiltinModule("node:vm") as NodeVm;

interface BootEnv {
  /** 持久化的外观模式；缺省视为无记录。 */
  mode?: "light" | "dark" | "system";
  gradients?: boolean;
  /** 系统是否偏好深色。 */
  prefersDark: boolean;
  /** 存储前缀。 */
  prefix?: string;
  /** 直接写入的原始字符串，用于验证坏数据。 */
  raw?: string;
  /** 首屏主题缓存原始字符串（`<prefix>:theme-boot`）。 */
  bootRaw?: string;
}

function runBoot(env: BootEnv) {
  const classes = new Set<string>();
  const attrs = new Map<string, string>();
  const styleProps = new Map<string, string>();
  const appended: Array<{ id?: string; textContent?: string }> = [];
  const root = {
    classList: {
      toggle(name: string, force?: boolean) {
        const on = force ?? !classes.has(name);
        if (on) classes.add(name);
        else classes.delete(name);
      },
    },
    setAttribute(name: string, value: string) {
      attrs.set(name, value);
    },
    style: {
      setProperty(name: string, value: string) {
        styleProps.set(name, value);
      },
    },
  };

  const prefix = env.prefix ?? "tagtag";
  const store = new Map<string, string>();
  if (env.raw !== undefined) store.set(`${prefix}:theme`, env.raw);
  else if (env.mode !== undefined || env.gradients !== undefined) {
    store.set(`${prefix}:theme`, JSON.stringify({ mode: env.mode, gradients: env.gradients }));
  }
  if (env.bootRaw !== undefined) store.set(`${prefix}:theme-boot`, env.bootRaw);

  const localStorage = { getItem: (key: string) => store.get(key) ?? null };
  const win = {
    matchMedia: (query: string) => ({
      matches: env.prefersDark && query.includes("prefers-color-scheme: dark"),
    }),
  };
  const document = {
    documentElement: root,
    createElement: () => ({}),
    head: {
      appendChild: (node: { id?: string; textContent?: string }) => appended.push(node),
    },
  };

  const script = createThemeBootScript({ storagePrefix: env.prefix });
  vm.runInNewContext(script, { window: win, document, localStorage });

  return { classes, attrs, styleProps, appended };
}

describe("createThemeBootScript", () => {
  it("显式暗色：即使系统为亮色也预设 dark", () => {
    const { classes, attrs } = runBoot({ mode: "dark", prefersDark: false });
    expect(classes.has("dark")).toBe(true);
    expect(classes.has("light")).toBe(false);
    expect(classes.has("no-gradients")).toBe(false);
    expect(attrs.get("data-theme-boot")).toBe("dark");
  });

  it("显式亮色：即使系统为暗色也预设 light", () => {
    const { classes, attrs } = runBoot({ mode: "light", prefersDark: true });
    expect(classes.has("dark")).toBe(false);
    expect(classes.has("light")).toBe(true);
    expect(attrs.get("data-theme-boot")).toBe("light");
  });

  it("system 跟随系统偏好", () => {
    expect(runBoot({ mode: "system", prefersDark: true }).classes.has("dark")).toBe(true);
    expect(runBoot({ mode: "system", prefersDark: false }).classes.has("dark")).toBe(false);
  });

  it("无持久化记录时按 system 处理", () => {
    expect(runBoot({ prefersDark: true }).classes.has("dark")).toBe(true);
    expect(runBoot({ prefersDark: false }).classes.has("dark")).toBe(false);
  });

  it("gradients=false 时预设 no-gradients", () => {
    expect(
      runBoot({ mode: "light", gradients: false, prefersDark: false }).classes.has("no-gradients"),
    ).toBe(true);
    expect(
      runBoot({ mode: "light", gradients: true, prefersDark: false }).classes.has("no-gradients"),
    ).toBe(false);
  });

  it("尊重自定义 storagePrefix", () => {
    const { classes } = runBoot({ prefix: "acme", mode: "dark", prefersDark: false });
    expect(classes.has("dark")).toBe(true);
  });

  it("首屏主题缓存：注入已保存的主题 CSS、字号倍率、密度、字体族与侧栏背景", () => {
    const { classes, attrs, styleProps, appended } = runBoot({
      mode: "light",
      prefersDark: false,
      bootRaw: JSON.stringify({
        css: ":root{--ui-primary:var(--ui-color-primary-700)}",
        fontScale: 1.15,
        density: 0.9,
        fontFamily: "serif",
        sidebar: "forest",
        vars: { "--sb-glow": "#10b981", "--sb-line": "#064e3b", "bad-key": "x" },
      }),
    });
    expect(classes.has("light")).toBe(true);
    expect(appended).toHaveLength(1);
    expect(appended[0]?.id).toBe("tagtag-theme");
    expect(appended[0]?.textContent).toContain("--ui-color-primary-700");
    expect(styleProps.get("--ui-font-scale")).toBe("1.15");
    expect(styleProps.get("--ui-density")).toBe("0.9");
    expect(attrs.get("data-font")).toBe("serif");
    expect(attrs.get("data-sidebar-bg")).toBe("forest");
    // 只接受 --sb-* 白名单变量
    expect(styleProps.get("--sb-glow")).toBe("#10b981");
    expect(styleProps.has("bad-key")).toBe(false);
  });

  it("首屏缓存默认字体族不挂 data-font，非法字体族被忽略", () => {
    const { attrs, styleProps } = runBoot({
      mode: "light",
      prefersDark: false,
      bootRaw: JSON.stringify({
        css: ":root{}",
        fontScale: 1,
        density: 1.1,
        fontFamily: "sans",
      }),
    });
    expect(styleProps.get("--ui-density")).toBe("1.1");
    expect(attrs.has("data-font")).toBe(false);

    const invalid = runBoot({
      mode: "light",
      prefersDark: false,
      bootRaw: JSON.stringify({ css: ":root{}", fontScale: 1, fontFamily: "comic" }),
    });
    expect(invalid.attrs.has("data-font")).toBe(false);
  });

  it("首屏缓存含非法 CSS 时跳过注入", () => {
    const { appended, attrs } = runBoot({
      mode: "light",
      prefersDark: false,
      bootRaw: JSON.stringify({ css: "</style><script>x</script>", fontScale: 1, sidebar: "sea" }),
    });
    expect(appended).toHaveLength(0);
    expect(attrs.has("data-sidebar-bg")).toBe(false);
  });

  it("首屏缓存 CSS 长度上限与 core 一致（含 20000 字符边界）", () => {
    const atLimit = runBoot({
      mode: "light",
      prefersDark: false,
      bootRaw: JSON.stringify({ css: "x".repeat(20_000), fontScale: 1 }),
    });
    expect(atLimit.appended).toHaveLength(1);

    const overLimit = runBoot({
      mode: "light",
      prefersDark: false,
      bootRaw: JSON.stringify({ css: "x".repeat(20_001), fontScale: 1 }),
    });
    expect(overLimit.appended).toHaveLength(0);
  });

  it("坏数据不抛错，回落 system", () => {
    const { classes } = runBoot({ raw: "{not-json", prefersDark: false });
    expect(classes.has("dark")).toBe(false);
    expect(classes.has("light")).toBe(true);
  });
});

describe("themeBoot 插件", () => {
  it("把内联脚本注入 head-prepend，并使用自定义前缀", () => {
    const plugin = themeBoot({ storagePrefix: "acme" });

    expect(plugin.name).toBe("tagtag:theme-boot");
    const transform = plugin.transformIndexHtml as unknown as () => {
      tag: string;
      children?: string;
    }[];
    const result = transform();

    expect(result).toHaveLength(1);
    expect(result[0]?.tag).toBe("script");
    expect(result[0]?.children).toBe(createThemeBootScript({ storagePrefix: "acme" }));
    expect(result[0]?.children).toContain("acme:theme");
  });

  it("未传前缀时使用默认存储键", () => {
    const plugin = themeBoot();
    const transform = plugin.transformIndexHtml as unknown as () => { children?: string }[];

    expect(transform()[0]?.children).toContain("tagtag:theme");
  });
});
