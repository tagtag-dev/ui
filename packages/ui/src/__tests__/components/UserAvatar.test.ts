import { describe, expect, it } from "vite-plus/test";
import UserAvatar from "../../components/UserAvatar.vue";
import { uiConfig } from "../../config";
import { mountComponent, settle } from "../helpers/mount";

describe("UserAvatar", () => {
  it("提供图片地址时渲染 img，并用 labelled 暴露名称", async () => {
    const wrapper = mountComponent(UserAvatar, {
      props: { id: "lin", name: "林可", src: "/avatar.svg", labelled: true },
    });
    await settle();

    expect(wrapper.find("img").attributes("src")).toBe("/avatar.svg");
    expect(wrapper.attributes("aria-label")).toBe("林可");
    expect(wrapper.attributes("role")).toBe("img");
  });

  it("图片加载失败时回退到首字", async () => {
    const wrapper = mountComponent(UserAvatar, {
      props: { id: "lin", name: "林可", src: "/missing.svg" },
    });
    await settle();

    await wrapper.find("img").trigger("error");
    await settle();

    expect(wrapper.find("img").exists()).toBe(false);
    expect(wrapper.text()).toContain("林");
  });

  it("labelled 且无姓名时使用语言包的用户兜底文案", async () => {
    const wrapper = mountComponent(UserAvatar, {
      props: { labelled: true },
    });
    await settle();

    expect(wrapper.attributes("aria-label")).toBe(uiConfig.common.user);
    expect(wrapper.attributes("role")).toBe("img");
  });
});
