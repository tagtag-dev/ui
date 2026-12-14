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
}

function runBoot(env: BootEnv) {
  const classes = new Set<string>();
  const attrs = new Map<string, string>();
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
  };

  const prefix = env.prefix ?? "tagtag-admin";
  const store = new Map<string, string>();
  if (env.raw !== undefined) store.set(`${prefix}:theme`, env.raw);
  else if (env.mode !== undefined || env.gradients !== undefined) {
    store.set(`${prefix}:theme`, JSON.stringify({ mode: env.mode, gradients: env.gradients }));
  }

  const localStorage = { getItem: (key: string) => store.get(key) ?? null };
  const win = {
    matchMedia: (query: string) => ({
      matches: env.prefersDark && query.includes("prefers-color-scheme: dark"),
    }),
  };
  const document = { documentElement: root };

  const script = createThemeBootScript({ storagePrefix: env.prefix });
  vm.runInNewContext(script, { window: win, document, localStorage });

  return { classes, attrs };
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

    expect(transform()[0]?.children).toContain("tagtag-admin:theme");
  });
});
