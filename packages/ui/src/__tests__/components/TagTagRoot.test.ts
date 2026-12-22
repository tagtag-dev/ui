import { afterEach, describe, expect, it } from "vite-plus/test";
import { defineComponent, h } from "vue";
import { en, zh_cn } from "@nuxt/ui/locale";
import TagTagRoot from "../../components/TagTagRoot.vue";
import { setUiLocale } from "../../config";
import { mountComponent } from "../helpers/mount";

const UAppStub = defineComponent({
  name: "UApp",
  props: { locale: { type: Object, default: undefined } },
  setup(props, { slots }) {
    return () =>
      h(
        "div",
        {
          "data-u-app": "",
          "data-locale": props.locale === en ? "en" : props.locale === zh_cn ? "zh" : "none",
        },
        slots.default?.(),
      );
  },
});

const stubs = {
  UApp: UAppStub,
  RouterView: { template: "<div data-router-view />" },
  MessageProvider: { template: "<div data-message-provider />" },
  Notification: { template: "<div data-notification />" },
};

describe("TagTagRoot", () => {
  afterEach(() => {
    setUiLocale("zh-CN");
  });

  it("默认在 UApp 内渲染路由出口、消息桥与通知宿主", () => {
    const wrapper = mountComponent(TagTagRoot, { global: { stubs } });

    expect(wrapper.find("[data-u-app]").exists()).toBe(true);
    expect(wrapper.find("[data-router-view]").exists()).toBe(true);
    expect(wrapper.find("[data-message-provider]").exists()).toBe(true);
    expect(wrapper.find("[data-notification]").exists()).toBe(true);
    expect(wrapper.attributes("data-locale")).toBe("zh");
  });

  it("默认插槽可替换 RouterView，并保留消息桥与通知宿主", () => {
    const wrapper = mountComponent(TagTagRoot, {
      global: { stubs },
      slots: { default: "<main data-custom-layout>Nuxt 页面</main>" },
    });

    expect(wrapper.find("[data-custom-layout]").exists()).toBe(true);
    expect(wrapper.text()).toContain("Nuxt 页面");
    expect(wrapper.find("[data-router-view]").exists()).toBe(false);
    expect(wrapper.find("[data-message-provider]").exists()).toBe(true);
    expect(wrapper.find("[data-notification]").exists()).toBe(true);
  });

  it("按当前 UI 语言为 UApp 注入对应语言包", () => {
    setUiLocale("en-US");
    const wrapper = mountComponent(TagTagRoot, { global: { stubs } });

    expect(wrapper.attributes("data-locale")).toBe("en");
  });
});
