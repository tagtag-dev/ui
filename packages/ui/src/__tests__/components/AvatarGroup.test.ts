import { describe, expect, it } from "vite-plus/test";
import UAvatar from "@nuxt/ui/components/Avatar.vue";
import AvatarGroup from "../../components/data/AvatarGroup.vue";
import { uiConfig } from "../../config";
import { mountComponent, settle } from "../helpers/mount";

const items = [
  { id: "a", name: "张三", src: "/a.png" },
  { id: "b", name: "李四" },
  { id: "c", alt: "王五" },
  { id: "d", name: "赵六" },
  { id: "e", name: "钱七" },
];

describe("AvatarGroup", () => {
  it("按 max 截断并折叠溢出数量", async () => {
    const wrapper = mountComponent(AvatarGroup, { props: { items, max: 3 } });
    await settle();

    expect(wrapper.findAll('[data-slot="item"]')).toHaveLength(3);
    const overflow = wrapper.get('[data-slot="overflow"]');
    expect(overflow.text()).toBe("+2");
    expect(overflow.attributes("aria-label")).toBe(
      uiConfig.avatarGroup.more.replace("{count}", "2"),
    );
    expect(overflow.attributes("title")).toBe(uiConfig.avatarGroup.more.replace("{count}", "2"));
  });

  it("未溢出时不渲染折叠标记", async () => {
    const wrapper = mountComponent(AvatarGroup, { props: { items, max: 10 } });
    await settle();

    expect(wrapper.findAll('[data-slot="item"]')).toHaveLength(5);
    expect(wrapper.find('[data-slot="overflow"]').exists()).toBe(false);
  });

  it("max 为 0 时全部折叠", async () => {
    const wrapper = mountComponent(AvatarGroup, { props: { items, max: 0 } });
    await settle();

    expect(wrapper.findAll('[data-slot="item"]')).toHaveLength(0);
    expect(wrapper.get('[data-slot="overflow"]').text()).toBe("+5");
  });

  it("max 非有限值时回退默认上限 4", async () => {
    const wrapper = mountComponent(AvatarGroup, { props: { items, max: Number.NaN } });
    await settle();

    expect(wrapper.findAll('[data-slot="item"]')).toHaveLength(4);
    expect(wrapper.get('[data-slot="overflow"]').text()).toBe("+1");
  });

  it("点击头像抛出原始条目与下标", async () => {
    const wrapper = mountComponent(AvatarGroup, { props: { items, max: 2 } });
    await settle();

    await wrapper.findAll('[data-slot="item"]')[1].trigger("click");
    expect(wrapper.emitted("click")?.at(-1)).toEqual([items[1], 1]);
  });

  it("头像标题与无障碍标签回退到 name / alt", async () => {
    const wrapper = mountComponent(AvatarGroup, { props: { items, max: 3 } });
    await settle();

    const buttons = wrapper.findAll('[data-slot="item"]');
    expect(buttons[0].attributes("title")).toBe("张三");
    expect(buttons[0].attributes("aria-label")).toBe("张三");
    expect(buttons[2].attributes("title")).toBe("王五");
    expect(buttons[2].attributes("aria-label")).toBe("王五");
  });

  it("头像组件透传 src、alt 与尺寸", async () => {
    const wrapper = mountComponent(AvatarGroup, { props: { items, max: 2, size: "lg" } });
    await settle();

    const avatars = wrapper.findAllComponents(UAvatar);
    expect(avatars).toHaveLength(2);
    expect(avatars[0].props()).toMatchObject({ src: "/a.png", alt: "张三", size: "lg" });
    expect(avatars[1].props()).toMatchObject({ src: undefined, alt: "李四", size: "lg" });
  });

  it("折叠标记随尺寸切换样式", async () => {
    const small = mountComponent(AvatarGroup, { props: { items, max: 1, size: "sm" } });
    await settle();
    expect(small.get('[data-slot="overflow"]').classes()).toContain("size-7");

    const large = mountComponent(AvatarGroup, { props: { items, max: 1, size: "lg" } });
    await settle();
    expect(large.get('[data-slot="overflow"]').classes()).toContain("size-9");
  });

  it("ui 与 class 合并到根节点", async () => {
    const wrapper = mountComponent(AvatarGroup, {
      props: { items, max: 2, ui: { root: "avatars-ui" }, class: "avatars-extra" },
    });
    await settle();

    const root = wrapper.get('[data-slot="root"]');
    expect(root.classes()).toContain("avatars-ui");
    expect(root.classes()).toContain("avatars-extra");
  });
});
