import { describe, expect, it } from "vite-plus/test";
import { mergeUiTheme, TAGTAG_UI_THEME, type TagTagUiTheme } from "../theme-overrides";

const ROLES = ["primary", "secondary", "success", "info", "warning", "error"];
const COLORS = [...ROLES, "neutral"];
const VARIANTS = ["solid", "outline", "soft", "subtle", "ghost", "link"];
const FIELD_VARIANTS = ["outline", "subtle", "soft", "ghost"];

interface CompoundVariant {
  color?: string;
  variant?: string | string[];
  indicator?: string | string[];
  class: string | Record<string, string>;
}

interface ComponentTheme {
  base?: string;
  slots?: Record<string, string>;
  variants?: Record<string, Record<string, Record<string, string>>>;
  compoundVariants?: CompoundVariant[];
}

const themeOf = (key: string, theme: TagTagUiTheme = TAGTAG_UI_THEME): ComponentTheme =>
  (theme as unknown as Record<string, ComponentTheme>)[key];

const outline = (color: string) => (color === "neutral" ? "outline-inverted" : `outline-${color}`);
const beforeOutline = (color: string) => `before:${outline(color)}`;

const variants = themeOf("button").compoundVariants as CompoundVariant[];
const find = (color: string, variant: string) =>
  (variants.find((item) => item.color === color && item.variant === variant)?.class as string) ??
  "";

describe("TAGTAG_UI_THEME Button", () => {
  it("覆盖全部语义角色 × 变体，neutral 也不遗漏", () => {
    expect(variants).toHaveLength((ROLES.length + 1) * VARIANTS.length);
    for (const variant of VARIANTS) {
      for (const color of COLORS) {
        expect(find(color, variant), `${color}/${variant}`).not.toBe("");
      }
    }
  });

  it("solid 悬停不再用 /75，浅底与链接文字不走带透明度的语义色", () => {
    for (const color of ROLES) {
      const solid = find(color, "solid");
      expect(solid).toContain(`hover:bg-${color}/90`);
      expect(solid).not.toContain("/75");

      const soft = find(color, "soft");
      expect(soft).not.toContain("/15");
      expect(soft).not.toContain(`text-${color}/`);

      const link = find(color, "link");
      expect(link).not.toMatch(new RegExp(`text-${color}/\\d`));
      expect(link).toContain("hover:underline");
    }
  });

  it("焦点环使用实色 outline 与 2px 宽度，清掉默认主题的 ring", () => {
    for (const variant of VARIANTS) {
      for (const color of COLORS) {
        const cls = find(color, variant);
        expect(cls, `${color}/${variant}`).toContain("focus-visible:outline-2");
        expect(cls).not.toContain("outline-3");
        expect(cls).not.toContain("outline-inverted/25");
      }
    }
    expect(find("neutral", "solid")).toContain("outline-inverted");
    for (const variant of ["outline", "subtle"]) {
      expect(find("primary", variant)).toContain("focus-visible:ring-0");
      expect(find("neutral", variant)).toContain("focus-visible:ring-0");
    }
  });
});

describe("TAGTAG_UI_THEME 交互组件焦点环", () => {
  it("全量覆写不再保留默认主题的 3px / 25% 焦点类与彩色 ring", () => {
    const serialized = JSON.stringify(TAGTAG_UI_THEME);
    expect(serialized).not.toContain("outline-3");
    expect(serialized).not.toMatch(
      /outline-(?:primary|secondary|success|info|warning|error|inverted)\/25/,
    );
    expect(serialized).not.toMatch(
      /(?:focus-visible|has-focus-visible):ring-(?:primary|secondary|success|info|warning|error|inverted)/,
    );
  });

  it("输入类覆盖七个语义色与四种变体", () => {
    const fields = ["input", "select", "textarea", "inputNumber", "pinInput", "selectMenu"];
    for (const key of fields) {
      const list = themeOf(key).compoundVariants ?? [];
      expect(list, key).toHaveLength(COLORS.length);
      COLORS.forEach((color, index) => {
        const item = list[index];
        expect(item.color, `${key}/${color}`).toBe(color);
        expect(item.variant).toEqual(FIELD_VARIANTS);
        const cls = item.class as string;
        expect(cls).toContain(outline(color));
        expect(cls).not.toContain(`${outline(color)}/`);
        expect(cls).toContain("focus-visible:outline-2");
        expect(cls).toContain("focus-visible:ring-0");
      });
    }

    const inputMenu = themeOf("inputMenu").compoundVariants ?? [];
    expect(inputMenu).toHaveLength(COLORS.length);
    for (const item of inputMenu) {
      const cls = item.class as string;
      expect(cls).toContain(outline(item.color as string));
      expect(cls).toContain("focus-visible:outline-2");
      expect(cls).toContain("has-focus-visible:outline-2");
      expect(cls).toContain("has-focus-visible:ring-0");
    }

    for (const key of ["inputDate", "inputTime", "inputTags"]) {
      const list = themeOf(key).compoundVariants ?? [];
      expect(list, key).toHaveLength(COLORS.length);
      for (const item of list) {
        expect(item.variant).toEqual(FIELD_VARIANTS);
        const cls = item.class as string;
        expect(cls).toContain(outline(item.color as string));
        expect(cls).toContain("has-focus-visible:outline-2");
        expect(cls).toContain("has-focus-visible:ring-0");
      }
    }
  });

  it("Checkbox / RadioGroup 覆盖列表、卡片/表格与隐藏指示器", () => {
    for (const [key, allowedSlots] of [
      ["checkbox", ["root", "base"]],
      ["radioGroup", ["item", "base"]],
    ] as const) {
      const list = themeOf(key).compoundVariants ?? [];
      expect(list, key).toHaveLength(COLORS.length * 3);
      for (const item of list) {
        const map = item.class as Record<string, string>;
        const slot = Object.keys(map)[0];
        expect(allowedSlots, `${key}.${slot}`).toContain(slot);
        const cls = map[slot];
        const token = outline(item.color as string);
        expect(cls, `${key}.${slot}`).toBe(
          slot === "base"
            ? `${token} focus-visible:outline-2 focus-visible:ring-0`
            : `${token} has-focus-visible:outline-2`,
        );
        if (slot === "base") {
          expect(item.variant).toBe("list");
          expect(item.indicator).toEqual(["start", "end"]);
        } else {
          const names = Array.isArray(item.variant) ? item.variant : [item.variant];
          for (const variant of names) expect(["card", "table", "list"]).toContain(variant);
        }
      }
    }
  });

  it("Tabs / Table 的内容区与选择行同步 2px 实色焦点", () => {
    const tabs = themeOf("tabs");
    expect(tabs.slots?.content).toBe("focus-visible:outline-2");
    for (const color of COLORS) {
      expect(tabs.variants?.color?.[color]?.content).toBe(outline(color));
    }
    const compounds = tabs.compoundVariants ?? [];
    expect(compounds).toHaveLength(COLORS.length * 2);
    for (const item of compounds) {
      expect(["pill", "link"]).toContain(item.variant);
      expect((item.class as Record<string, string>).trigger).toBe(
        `${outline(item.color as string)} focus-visible:outline-2`,
      );
    }

    const table = themeOf("table");
    expect(table.slots?.root).toBe("outline-primary focus-visible:outline-2");
    expect(table.slots?.tbody).toContain("[&>tr]:data-[selectable=true]:outline-primary");
    expect(table.slots?.tbody).toContain("[&>tr]:data-[selectable=true]:focus-visible:outline-2");
    expect(table.slots?.tbody).toContain("[&>tr]:data-[selectable=true]:-outline-offset-2");
  });

  it("变体色组件逐色覆盖", () => {
    const cases: Array<[string, string, string]> = [
      ["switch", "base", "focus-visible:outline-2"],
      ["listbox", "root", "has-focus-visible:outline-2 has-focus-visible:ring-0"],
      ["calendar", "cellTrigger", ""],
      ["slider", "thumb", ""],
      ["inputRating", "item", ""],
      ["stepper", "trigger", ""],
      ["breadcrumb", "link", "focus-visible:outline-2"],
      ["toast", "root", "focus-visible:outline-2 focus-visible:ring-0"],
    ];
    for (const [key, slot, suffix] of cases) {
      for (const color of COLORS) {
        const actual = themeOf(key).variants?.color?.[color]?.[slot];
        expect(actual, `${key}.${slot}/${color}`).toBe(
          suffix ? `${outline(color)} ${suffix}` : outline(color),
        );
      }
    }

    expect(themeOf("calendar").slots?.cellTrigger).toBe("focus-visible:outline-2");
    expect(themeOf("slider").slots?.thumb).toBe("focus-visible:outline-2");
    expect(themeOf("inputRating").slots?.item).toBe("has-focus-visible:outline-2");
    expect(themeOf("stepper").slots?.trigger).toBe("focus-visible:outline-2");
  });

  it("FileUpload / NavigationMenu / Tree 的伪元素与复合色变体", () => {
    const fileUpload = themeOf("fileUpload");
    expect(fileUpload.slots?.base).toBe("focus-visible:outline-2");
    expect(fileUpload.compoundVariants).toHaveLength(COLORS.length);
    for (const item of fileUpload.compoundVariants ?? []) {
      expect(item.class).toBe(`${outline(item.color as string)} focus-visible:outline-2`);
    }

    const nav = themeOf("navigationMenu");
    expect(nav.slots).toEqual({
      link: "focus-visible:before:outline-2",
      childLink: "focus-visible:before:outline-2",
    });
    const tree = themeOf("tree");
    expect(tree.slots).toEqual({ link: "focus-visible:before:outline-2" });

    for (const color of COLORS) {
      expect(nav.variants?.color?.[color]).toEqual({
        link: beforeOutline(color),
        childLink: beforeOutline(color),
      });
      expect(tree.variants?.color?.[color]).toEqual({ link: beforeOutline(color) });
    }
  });

  it("单槽位组件只覆写必要的槽位", () => {
    expect(themeOf("accordion").slots?.trigger).toBe("outline-primary focus-visible:outline-2");
    expect(themeOf("scrollArea").slots?.root).toBe("outline-primary focus-visible:outline-2");
    expect(themeOf("link").base).toBe("outline-primary focus-visible:outline-2");
  });
});

describe("mergeUiTheme", () => {
  it("递归合并对象，override 后写优先生效", () => {
    const base: TagTagUiTheme = {
      button: { slots: { base: "rounded-md text-sm", label: "truncate" } },
    };
    const override: TagTagUiTheme = {
      button: { slots: { base: "rounded-lg" } },
    };
    const merged = mergeUiTheme(base, override);

    expect(merged.button?.slots).toEqual({ base: "rounded-lg", label: "truncate" });
    expect(base.button?.slots?.base).toBe("rounded-md text-sm");
  });

  it("数组拼接且 override 在后，基准主题的默认变体不丢失", () => {
    const base = TAGTAG_UI_THEME;
    const extra = {
      button: {
        compoundVariants: [{ color: "primary", variant: "solid", class: "bg-primary" }],
      },
    } as TagTagUiTheme;
    const merged = mergeUiTheme(base, extra);
    const list = merged.button?.compoundVariants as CompoundVariant[];

    expect(list).toHaveLength(variants.length + 1);
    expect(list.at(-1)).toEqual({
      color: "primary",
      variant: "solid",
      class: "bg-primary",
    });
    const extraVariants = (extra.button ?? {}).compoundVariants as CompoundVariant[];
    expect(extraVariants).toHaveLength(1);
  });

  it("宿主对非 Button 组件的数组与变体覆写仍在基准之后生效", () => {
    const baseInput = themeOf("input").compoundVariants ?? [];
    const host: TagTagUiTheme = {
      input: {
        compoundVariants: [{ color: "primary", variant: ["outline"], class: "outline-primary" }],
      },
      switch: { variants: { color: { primary: { base: "bg-primary" } } } },
    } as TagTagUiTheme;
    const merged = mergeUiTheme(TAGTAG_UI_THEME, host);

    const inputList = themeOf("input", merged).compoundVariants ?? [];
    expect(inputList).toHaveLength(baseInput.length + 1);
    expect(inputList.at(-1)).toEqual({
      color: "primary",
      variant: ["outline"],
      class: "outline-primary",
    });

    expect(themeOf("switch", merged).variants?.color?.primary?.base).toBe("bg-primary");
    expect(themeOf("switch", merged).variants?.color?.error?.base).toBe(
      "outline-error focus-visible:outline-2",
    );
    expect(themeOf("switch").variants?.color?.primary?.base).toBe(
      "outline-primary focus-visible:outline-2",
    );
  });

  it("缺失的 base/override 视为空对象，新增键直接保留", () => {
    expect(mergeUiTheme(undefined, undefined)).toEqual({});
    expect(mergeUiTheme(undefined, { prefix: "U" }).prefix).toBe("U");
    expect(mergeUiTheme({ prefix: "U" }, undefined).prefix).toBe("U");

    const merged = mergeUiTheme({ prefix: "U" }, { colors: { primary: "green" } });
    expect(merged).toEqual({ prefix: "U", colors: { primary: "green" } });
  });
});
