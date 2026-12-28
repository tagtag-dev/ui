import { describe, expect, it } from "vite-plus/test";
import {
  densityLabel,
  fontFamilyLabel,
  fontSizeLabel,
  modeLabel,
  paletteLabel,
  presetDescription,
  presetSubtitle,
  radiusLabel,
  radiusText,
  sidebarLabel,
} from "../components/theme/panel-labels";
import { uiConfig } from "../config";

type Presets = Record<string, { subtitle: string; description: string }>;

describe("panel-labels", () => {
  it("paletteLabel 优先语言包，回退 core 标签，再回退原名", () => {
    expect(paletteLabel("red")).toBe(uiConfig.theme.appearance.palette.red as string);
    expect(paletteLabel("mist")).toBe("雾");
    expect(paletteLabel("mystery")).toBe("mystery");
  });

  it("presetSubtitle / presetDescription 命中或回退", () => {
    const presets = uiConfig.theme.appearance.presets as unknown as Presets;

    expect(presetSubtitle("neutral", "回退")).toBe(presets.neutral!.subtitle);
    expect(presetDescription("ocean", "回退")).toBe(presets.ocean!.description);
    expect(presetSubtitle("nope", "回退")).toBe("回退");
    expect(presetDescription("nope", "回退")).toBe("回退");
  });

  it("modeLabel 覆盖三种外观模式", () => {
    const labels = uiConfig.theme.interface;

    expect(modeLabel("light")).toBe(labels.modeLight);
    expect(modeLabel("dark")).toBe(labels.modeDark);
    expect(modeLabel("system")).toBe(labels.modeSystem);
  });

  it("radiusLabel 覆盖四档并对未知值回退数字", () => {
    const labels = uiConfig.theme.interface;

    expect(radiusLabel(0)).toBe(labels.radiusSharp);
    expect(radiusLabel(0.25)).toBe(labels.radiusTight);
    expect(radiusLabel(0.375)).toBe(labels.radiusDefault);
    expect(radiusLabel(0.5)).toBe(labels.radiusSoft);
    expect(radiusLabel(0.75)).toBe("0.75");
  });

  it("radiusText 直角与数值文案", () => {
    const labels = uiConfig.theme.interface;

    expect(radiusText(0)).toBe(labels.radiusSharp);
    expect(radiusText(0.375)).toBe(labels.radiusValue.replace("{value}", "0.375"));
  });

  it("fontSizeLabel 覆盖四档并对未知值回退 px", () => {
    const labels = uiConfig.theme.interface;

    expect(fontSizeLabel(13)).toBe(labels.fontSizeCompact);
    expect(fontSizeLabel(14)).toBe(labels.fontSizeStandard);
    expect(fontSizeLabel(15)).toBe(labels.fontSizeComfortable);
    expect(fontSizeLabel(16)).toBe(labels.fontSizeLarge);
    expect(fontSizeLabel(17)).toBe("17px");
  });

  it("densityLabel 与 fontFamilyLabel 覆盖三档", () => {
    const labels = uiConfig.theme.interface;

    expect(densityLabel("compact")).toBe(labels.densityCompact);
    expect(densityLabel("default")).toBe(labels.densityDefault);
    expect(densityLabel("comfortable")).toBe(labels.densityComfortable);
    expect(fontFamilyLabel("sans")).toBe(labels.fontSans);
    expect(fontFamilyLabel("serif")).toBe(labels.fontSerif);
    expect(fontFamilyLabel("mono")).toBe(labels.fontMono);
  });

  it("sidebarLabel 覆盖五档并对未知值回退星河", () => {
    const labels = uiConfig.theme.sidebar;

    expect(sidebarLabel("none")).toBe(labels.optionNone);
    expect(sidebarLabel("forest")).toBe(labels.optionForest);
    expect(sidebarLabel("dawn")).toBe(labels.optionDawn);
    expect(sidebarLabel("sea")).toBe(labels.optionSea);
    expect(sidebarLabel("night")).toBe(labels.optionNight);
  });
});
