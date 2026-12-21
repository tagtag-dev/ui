import { describe, expect, it, vi } from "vite-plus/test";
import QrCode from "../../components/data/QrCode.vue";
import { uiConfig } from "../../config";
import { bodyText, findBodyButton, mountComponent, settle } from "../helpers/mount";

describe("QrCode", () => {
  it("渲染带无障碍名称的 SVG 与模块路径", async () => {
    const wrapper = mountComponent(QrCode, {
      props: { value: "https://tagtag.cn", alt: "官网二维码" },
    });
    await settle(1);

    const svg = wrapper.get("svg");
    expect(svg.attributes("role")).toBe("img");
    expect(svg.attributes("aria-label")).toBe("官网二维码");
    expect(svg.find("path").attributes("d")).toBeTruthy();
    expect(wrapper.find('[data-slot="overlay"]').exists()).toBe(false);
  });

  it("loading 覆盖态显示加载文案且不暴露 SVG 交互", async () => {
    const wrapper = mountComponent(QrCode, {
      props: { value: "text", loading: true, loadingText: "生成中" },
    });
    await settle(1);

    expect(wrapper.find('[data-slot="overlay"]').exists()).toBe(true);
    expect(wrapper.text()).toContain("生成中");
  });

  it("expired 覆盖态展示刷新按钮并抛 refresh", async () => {
    const wrapper = mountComponent(QrCode, {
      props: {
        value: "text",
        expired: true,
        expiredText: "二维码已过期",
        refreshText: "刷新",
      },
    });
    await settle(1);

    expect(bodyText()).toContain("二维码已过期");
    const button = findBodyButton("刷新");
    expect(button).toBeTruthy();
    button?.click();

    expect(wrapper.emitted("refresh")).toHaveLength(1);
  });

  it("可下载时显示下载按钮并抛出 download", async () => {
    const wrapper = mountComponent(QrCode, {
      props: { value: "text", downloadable: true },
    });
    await settle(1);

    const trigger = wrapper.get('[data-slot="download"] button');
    await trigger.trigger("click");

    expect(wrapper.emitted("download")).toHaveLength(1);
  });

  it("下载时挂载锚点并清理，兼容要求锚点在文档中的浏览器", async () => {
    const createObjectURL = vi.fn(() => "blob:qr-mounted");
    Object.defineProperty(URL, "createObjectURL", { configurable: true, value: createObjectURL });
    let mountedAtClick = false;
    let downloadName = "";
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      mountedAtClick = this.parentElement === document.body;
      downloadName = this.download;
    });

    try {
      const wrapper = mountComponent(QrCode, {
        props: { value: "text", downloadable: true, downloadName: "custom.svg" },
      });
      await settle(1);
      await wrapper.get('[data-slot="download"] button').trigger("click");

      expect(click).toHaveBeenCalledTimes(1);
      expect(mountedAtClick).toBe(true);
      expect(downloadName).toBe("custom.svg");
      expect(document.querySelector('a[download="custom.svg"]')).toBeNull();
    } finally {
      click.mockRestore();
    }
  });

  it("编码失败进入 error 覆盖态并抛出 error，支持自定义文案与状态插槽", async () => {
    const longValue = "x".repeat(10000);
    const wrapper = mountComponent(QrCode, { props: { value: longValue } });
    await settle(1);

    expect(wrapper.find('[data-slot="overlay"]').exists()).toBe(true);
    expect(wrapper.emitted("error")).toHaveLength(1);
    expect(wrapper.text()).toContain(uiConfig.qrcode.error);
    expect(wrapper.find('[data-slot="svg"]').exists()).toBe(false);

    const custom = mountComponent(QrCode, {
      props: {
        value: longValue,
        errorText: "生成失败",
        size: "12rem",
        ui: { overlay: "custom-overlay" },
      },
    });
    await settle(1);
    expect(custom.text()).toContain("生成失败");
    expect(custom.attributes("style")).toContain("width: 12rem");

    const numericSize = mountComponent(QrCode, { props: { value: "ok", size: "160" } });
    await settle(1);
    expect(numericSize.attributes("style")).toContain("width: 160px");

    const slotted = mountComponent(QrCode, {
      props: { value: longValue, downloadable: true },
      slots: { status: `<div data-test="qr-status">自定义状态</div>` },
    });
    await settle(1);
    expect(slotted.find('[data-test="qr-status"]').text()).toBe("自定义状态");
    expect(slotted.find('[data-slot="download"]').exists()).toBe(false);
  });

  it("支持自定义文件名、颜色与过期默认文案", async () => {
    const createObjectURL = vi.fn(() => "blob:qr");
    const revokeObjectURL = vi.fn();
    Object.defineProperty(URL, "createObjectURL", { configurable: true, value: createObjectURL });
    Object.defineProperty(URL, "revokeObjectURL", { configurable: true, value: revokeObjectURL });

    const wrapper = mountComponent(QrCode, {
      props: {
        value: "https://tagtag.cn",
        downloadable: true,
        downloadName: "site.svg",
        foreground: "#111111",
        background: "#ffffff",
        alt: "站点二维码",
      },
    });
    await settle(1);
    await wrapper.get('[data-slot="download"] button').trigger("click");
    expect(createObjectURL).toHaveBeenCalled();
    expect(wrapper.emitted("download")).toHaveLength(1);

    const expired = mountComponent(QrCode, { props: { value: "text", expired: true } });
    await settle(1);
    expect(expired.text()).toContain(uiConfig.qrcode.expired);
    expect(expired.text()).toContain(uiConfig.qrcode.refresh);
  });
});
