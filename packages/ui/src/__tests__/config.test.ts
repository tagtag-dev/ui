import { afterEach, describe, expect, it } from "vite-plus/test";
import {
  configureUi,
  defaultUiLocale,
  getUiLocale,
  setUiLocale,
  uiConfig,
  uiLocales,
} from "../config";

describe("configureUi", () => {
  it("按分区合并，只覆盖传入字段", () => {
    const original = uiConfig.formDialog.submit;
    try {
      configureUi({ formDialog: { submit: "提交" } });

      expect(uiConfig.formDialog.submit).toBe("提交");
      expect(uiConfig.formDialog.cancel).toBe("取消");
    } finally {
      uiConfig.formDialog.submit = original;
    }
  });

  it("不同分区互不影响", () => {
    const original = uiConfig.dataTable.emptyTitle;
    try {
      configureUi({ dataTable: { emptyTitle: "暂无记录" } });

      expect(uiConfig.dataTable.emptyTitle).toBe("暂无记录");
      expect(uiConfig.searchForm.submit).toBe("查询");
    } finally {
      uiConfig.dataTable.emptyTitle = original;
    }
  });

  it("支持 shell / result / common 分区覆盖", () => {
    const originalShell = { ...uiConfig.shell };
    const originalResult = { ...uiConfig.result };
    const originalCommon = { ...uiConfig.common };
    try {
      configureUi({
        shell: { launcher: "App Launcher", matchedCount: "{count} matched" },
        result: { success: "Done" },
        common: { refreshList: "Reload" },
      });

      expect(uiConfig.shell.launcher).toBe("App Launcher");
      expect(uiConfig.shell.matchedCount).toBe("{count} matched");
      expect(uiConfig.result.success).toBe("Done");
      expect(uiConfig.common.refreshList).toBe("Reload");
      expect(uiConfig.shell.noApps).toBe(originalShell.noApps);
      expect(uiConfig.result.error).toBe(originalResult.error);
      expect(uiConfig.common.refresh).toBe(originalCommon.refresh);
    } finally {
      Object.assign(uiConfig.shell, originalShell);
      Object.assign(uiConfig.result, originalResult);
      Object.assign(uiConfig.common, originalCommon);
    }
  });
});

describe("setUiLocale", () => {
  afterEach(() => {
    setUiLocale(defaultUiLocale);
  });

  it("切换到 en-US 并保持 uiConfig 引用", () => {
    const ref = uiConfig;
    setUiLocale("en-US");

    expect(getUiLocale()).toBe("en-US");
    expect(uiConfig).toBe(ref);
    expect(uiConfig.dataTable.retry).toBe("Retry");
    expect(uiConfig.common.confirm).toBe("OK");
    expect(uiConfig.schema.done).toBe("Done");
    expect(uiConfig.fileUpload.unsupportedType).toContain("{names}");
    expect(uiConfig.shell.logout).toBe("Sign out");
  });

  it("支持叠加局部覆盖", () => {
    setUiLocale("en-US", { formDialog: { submit: "Send" } });

    expect(uiConfig.formDialog.submit).toBe("Send");
    expect(uiConfig.formDialog.cancel).toBe("Cancel");
    expect(getUiLocale()).toBe("en-US");
  });

  it("再次切换会清除上一次的覆盖", () => {
    setUiLocale("en-US", { common: { confirm: "Yes" } });
    expect(uiConfig.common.confirm).toBe("Yes");

    setUiLocale("en-US");
    expect(uiConfig.common.confirm).toBe("OK");
  });

  it("自定义语言包标记为 custom", () => {
    const bundle = uiLocales[defaultUiLocale];
    setUiLocale({ ...bundle, common: { ...bundle.common, confirm: "OK!" } });

    expect(getUiLocale()).toBe("custom");
    expect(uiConfig.common.confirm).toBe("OK!");
  });

  it("内置语言包字段完整一致", () => {
    const zh = uiLocales["zh-CN"];
    const en = uiLocales["en-US"];

    expect(shapeOf(en)).toEqual(shapeOf(zh));
  });
});

/** 递归收集对象键路径，确保嵌套分区（如 theme.appearance.presets）也一一对应。 */
function shapeOf(value: unknown, prefix = ""): string[] {
  if (!value || typeof value !== "object" || Array.isArray(value)) return [];
  return Object.entries(value)
    .flatMap(([key, child]) => {
      const path = prefix ? `${prefix}.${key}` : key;
      return [path, ...shapeOf(child, path)];
    })
    .sort();
}
