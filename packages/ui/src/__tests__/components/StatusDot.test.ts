import { describe, expect, it } from "vite-plus/test";
import StatusDot from "../../components/ui/StatusDot.vue";
import { mountComponent, settle } from "../helpers/mount";

describe("StatusDot", () => {
  it("dot 形态渲染文案并按 tone 着色", async () => {
    const wrapper = mountComponent(StatusDot, { props: { label: "运行中", tone: "run" } });
    await settle();

    expect(wrapper.find('[data-slot="root"]').text()).toContain("运行中");
    expect(wrapper.html()).toContain("bg-primary");
  });

  it("pill 形态把 ui.root 与 class 一起落到徽标根节点", async () => {
    const wrapper = mountComponent(StatusDot, {
      props: {
        label: "已完成",
        tone: "done",
        variant: "pill",
        class: "pill-extra",
        ui: { root: "pill-ui-root" },
      },
    });
    await settle();

    expect(wrapper.text()).toContain("已完成");
    const html = wrapper.html();
    expect(html).toContain("pill-extra");
    expect(html).toContain("pill-ui-root");
  });

  it("未知 tone 回退 idle 样式而不输出 undefined", async () => {
    const wrapper = mountComponent(StatusDot, {
      props: { label: "未知", tone: "mystery" as never },
    });
    await settle();

    expect(wrapper.html()).toContain("bg-dimmed");
    expect(wrapper.html()).not.toContain("undefined");
  });

  it("pill 形态其它 ui 槽位仍然生效", async () => {
    const wrapper = mountComponent(StatusDot, {
      props: { label: "状态", variant: "pill", ui: { base: "uppercase" } },
    });
    await settle();

    expect(wrapper.html()).toContain("uppercase");
  });
});
