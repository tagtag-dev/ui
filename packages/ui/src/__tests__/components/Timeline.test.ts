import { describe, expect, it } from "vite-plus/test";
import UTimeline from "@nuxt/ui/components/Timeline.vue";
import Timeline from "../../components/data/Timeline.vue";
import { mountComponent, settle } from "../helpers/mount";

const items = [
  { value: "1", title: "提交", description: "已提交申请", date: "今天" },
  { value: "2", title: "归档" },
];

describe("Timeline", () => {
  it("渲染日期、标题与描述", async () => {
    const wrapper = mountComponent(Timeline, { props: { items } });
    await settle();

    expect(wrapper.text()).toContain("今天");
    expect(wrapper.text()).toContain("提交");
    expect(wrapper.text()).toContain("已提交申请");
    expect(wrapper.text()).toContain("归档");
  });

  it("orientation 与 reverse 透传给时间线", async () => {
    const wrapper = mountComponent(Timeline, {
      props: { items, orientation: "horizontal", reverse: true },
    });
    await settle();

    expect(wrapper.attributes("data-orientation")).toBe("horizontal");

    const timeline = wrapper.findComponent(UTimeline);
    expect(timeline.props()).toMatchObject({ reverse: true, orientation: "horizontal" });
  });

  it("转发 select 事件", async () => {
    const wrapper = mountComponent(Timeline, { props: { items } });
    await settle();

    const event = new Event("click");
    const timeline = wrapper.findComponent(UTimeline);
    timeline.vm.$emit("select", event, items[0]);
    await settle();

    expect(wrapper.emitted("select")?.[0]).toEqual([event, items[0]]);
  });

  it("date / title / description 插槽覆盖默认内容", async () => {
    const wrapper = mountComponent(Timeline, {
      props: { items },
      slots: {
        date: '<span class="date-slot">自定义日期</span>',
        title: '<span class="title-slot">自定义标题</span>',
        description: '<span class="desc-slot">自定义描述</span>',
      },
    });
    await settle();

    expect(wrapper.find(".date-slot").text()).toBe("自定义日期");
    expect(wrapper.findAll(".title-slot").length).toBeGreaterThan(0);
    expect(wrapper.find(".desc-slot").text()).toBe("自定义描述");
  });
});
