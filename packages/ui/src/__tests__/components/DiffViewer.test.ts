import { describe, expect, it } from "vite-plus/test";
import DiffViewer from "../../components/data/DiffViewer.vue";
import { mountComponent } from "../helpers/mount";

describe("DiffViewer", () => {
  it("统一视图渲染行号、标记、内容与增删统计", () => {
    const wrapper = mountComponent(DiffViewer, {
      props: {
        title: "config.yaml",
        before: "a\nb\nc",
        after: "a\nB\nc\nd",
      },
    });

    expect(wrapper.get('[data-slot="root"]').classes()).toContain("border");
    expect(wrapper.get('[data-slot="title"]').text()).toBe("config.yaml");
    expect(wrapper.get('[data-slot="stat-added"]').text()).toBe("+2");
    expect(wrapper.get('[data-slot="stat-removed"]').text()).toBe("-1");

    const lines = wrapper.findAll('[data-slot="line"]');
    expect(lines).toHaveLength(5);
    expect(lines.map((line) => line.attributes("data-kind"))).toEqual([
      "equal",
      "remove",
      "add",
      "equal",
      "add",
    ]);
    expect(lines[0]?.text()).toContain("a");
    expect(lines[1]?.text()).toContain("b");
    expect(lines[2]?.text()).toContain("B");
    expect(lines[3]?.text()).toContain("c");
    expect(lines[4]?.text()).toContain("d");

    const numbers = lines[1]?.get('[data-slot="line-numbers"]');
    expect(numbers?.text()).toBe("2");
    expect(lines[2]?.get('[data-slot="line-numbers"]').text()).toBe("2");
  });

  it("相同文本全部为 equal，空文本显示空态", async () => {
    const wrapper = mountComponent(DiffViewer, {
      props: { before: "same", after: "same" },
    });
    expect(wrapper.findAll('[data-slot="line"]')).toHaveLength(1);
    expect(wrapper.get('[data-slot="line"]').attributes("data-kind")).toBe("equal");

    await wrapper.setProps({ before: "", after: "" });
    expect(wrapper.find('[data-slot="body"]').exists()).toBe(false);
    expect(wrapper.find('[data-slot="empty"]').exists()).toBe(true);
    expect(wrapper.get('[data-slot="empty"]').text()).toBe("没有差异");
  });

  it("并排视图按变更块对齐左右两列", () => {
    const wrapper = mountComponent(DiffViewer, {
      props: {
        mode: "split",
        before: "a\nb\nc\nd",
        after: "a\nB\nd\ne",
      },
    });
    const rows = wrapper.findAll('[data-slot="split-row"]');
    expect(rows.length).toBeGreaterThan(0);
    expect(rows[0]?.text()).toContain("a");
    expect(rows[1]?.findAll('[data-slot="split-cell"]')).toHaveLength(2);
    expect(rows[1]?.text()).toContain("b");
    expect(rows[1]?.text()).toContain("B");
    expect(wrapper.findAll('[data-slot="line-numbers"]').length).toBeGreaterThan(0);
  });

  it("可关闭行号与统计，并支持 maxHeight", async () => {
    const wrapper = mountComponent(DiffViewer, {
      props: {
        title: "file.txt",
        before: "a",
        after: "b",
        showLineNumbers: false,
        showStats: false,
        maxHeight: 200,
      },
    });
    expect(wrapper.find('[data-slot="line-numbers"]').exists()).toBe(false);
    expect(wrapper.find('[data-slot="stats"]').exists()).toBe(false);
    expect(wrapper.get('[data-slot="title"]').text()).toBe("file.txt");
    expect(wrapper.get('[data-slot="body"]').attributes("style")).toContain("max-height: 200px");

    await wrapper.setProps({ maxHeight: "50vh", title: "", showStats: true });
    expect(wrapper.get('[data-slot="body"]').attributes("style")).toContain("max-height: 50vh");
    expect(wrapper.find('[data-slot="header"]').exists()).toBe(true);
  });

  it("非正或非有限的 maxHeight 不生成非法样式", async () => {
    const wrapper = mountComponent(DiffViewer, {
      props: { before: "a", after: "b", maxHeight: Number.NaN },
    });
    const style = () => wrapper.get('[data-slot="body"]').attributes("style") ?? "";
    expect(style()).not.toContain("max-height");

    await wrapper.setProps({ maxHeight: -10 });
    expect(style()).not.toContain("max-height");

    await wrapper.setProps({ maxHeight: 0 });
    expect(style()).not.toContain("max-height");

    await wrapper.setProps({ maxHeight: Number.POSITIVE_INFINITY });
    expect(style()).not.toContain("max-height");
  });

  it("无标题且关闭统计时不渲染头部", () => {
    const wrapper = mountComponent(DiffViewer, {
      props: { before: "a", after: "b", showStats: false },
    });
    expect(wrapper.find('[data-slot="header"]').exists()).toBe(false);
  });

  it("支持 header / empty 插槽与自定义空态文案", () => {
    const wrapper = mountComponent(DiffViewer, {
      props: { before: "", after: "" },
      slots: {
        header: '<span class="head-slot">版本对比</span>',
        empty: '<span class="empty-slot">完全一致</span>',
      },
    });
    expect(wrapper.get(".head-slot").text()).toBe("版本对比");
    expect(wrapper.get(".empty-slot").text()).toBe("完全一致");

    const custom = mountComponent(DiffViewer, {
      props: { before: "", after: "", emptyText: "无变更" },
    });
    expect(custom.get('[data-slot="empty"]').text()).toBe("无变更");
  });

  it("文本变化时重新计算差异，ui 与 class 可覆盖槽位", async () => {
    const wrapper = mountComponent(DiffViewer, {
      props: { before: "a", after: "a" },
      attrs: { class: "custom-root" },
    });
    expect(wrapper.get('[data-slot="root"]').classes()).toContain("custom-root");
    expect(wrapper.findAll('[data-slot="line"]')).toHaveLength(1);

    await wrapper.setProps({ after: "a\nb" });
    expect(wrapper.findAll('[data-slot="line"]')).toHaveLength(2);
    expect(wrapper.findAll('[data-kind="add"]')).toHaveLength(1);
  });
});
