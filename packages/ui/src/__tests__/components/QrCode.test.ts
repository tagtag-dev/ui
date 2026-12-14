import { describe, expect, it } from "vite-plus/test";
import QrCode from "../../components/data/QrCode.vue";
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
});
