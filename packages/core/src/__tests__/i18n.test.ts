import { describe, expect, it } from "vite-plus/test";
import {
  DEFAULT_LOCALE,
  createI18n,
  formatCurrency,
  formatDate,
  formatNumber,
  interpolate,
  useI18n,
} from "../i18n";

describe("interpolate", () => {
  it("替换已知占位符", () => {
    expect(interpolate("你好 {name}，共 {count} 条", { name: "李雷", count: 3 })).toBe(
      "你好 李雷，共 3 条",
    );
  });

  it("保留未知占位符", () => {
    expect(interpolate("{a}-{b}", { a: 1 })).toBe("1-{b}");
  });

  it("无参数时原样返回", () => {
    expect(interpolate("plain")).toBe("plain");
  });
});

describe("createI18n", () => {
  it("内置默认文案可直接翻译", () => {
    const i18n = createI18n();
    expect(i18n.getLocale()).toBe(DEFAULT_LOCALE);
    expect(i18n.t("notification.title")).toBe("站内消息");
  });

  it("切换语言后返回对应文案并支持插值", () => {
    const i18n = createI18n();
    i18n.setLocale("en-US");
    expect(i18n.t("notification.title")).toBe("Notifications");
    expect(i18n.t("notification.unreadBadge", { count: 2 })).toBe("Notifications, 2 unread");
  });

  it("缺失键回退到 fallbackLocale，再缺失返回键本身", () => {
    const i18n = createI18n({
      locale: "fr-FR",
      fallbackLocale: "zh-CN",
      messages: {
        "fr-FR": { "custom.hello": "Bonjour" },
      },
    });
    expect(i18n.t("custom.hello")).toBe("Bonjour");
    expect(i18n.t("notification.title")).toBe("站内消息");
    expect(i18n.t("missing.key")).toBe("missing.key");
  });

  it("has / availableLocales 反映已注册语言", () => {
    const i18n = createI18n();
    expect(i18n.has("notification.title")).toBe(true);
    expect(i18n.has("notification.title", "en-US")).toBe(true);
    expect(i18n.has("nope")).toBe(false);
    expect(i18n.availableLocales()).toEqual(expect.arrayContaining(["zh-CN", "en-US"]));
  });

  it("mergeMessages 覆盖与新增键", () => {
    const i18n = createI18n();
    i18n.mergeMessages({ "zh-CN": { "notification.title": "消息中心", "custom.new": "新增" } });
    expect(i18n.t("notification.title")).toBe("消息中心");
    expect(i18n.t("custom.new")).toBe("新增");
  });

  it("useI18n 返回全局实例", () => {
    expect(useI18n()).toBe(useI18n());
  });
});

describe("Intl 格式化", () => {
  it("formatNumber 分组与小数", () => {
    expect(formatNumber(1234.5, "en-US", { minimumFractionDigits: 2 })).toBe("1,234.50");
  });

  it("formatDate 固定时区输出稳定", () => {
    expect(
      formatDate("2020-01-02", "en-US", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        timeZone: "UTC",
      }),
    ).toBe("01/02/2020");
  });

  it("formatDate 非法值回退字符串", () => {
    expect(formatDate("not-a-date")).toBe("not-a-date");
  });

  it("formatCurrency 按币种输出", () => {
    expect(formatCurrency(1234.5, "USD", "en-US")).toBe("$1,234.50");
  });
});
