import { describe, expect, it } from "vite-plus/test";
import Statistic from "../../components/data/Statistic.vue";
import { mountComponent } from "../helpers/mount";

describe("Statistic", () => {
  it("渲染标签、数值、前缀后缀与提示", () => {
    const wrapper = mountComponent(Statistic, {
      props: {
        label: "本月营收",
        value: 1234.5,
        precision: 1,
        prefix: "¥",
        suffix: "万",
        hint: "较上月增长",
        animated: false,
      },
    });

    expect(wrapper.find('[data-slot="label"]').text()).toBe("本月营收");
    expect(wrapper.find('[data-slot="number"]').text()).toBe("1,234.5");
    expect(wrapper.find('[data-slot="prefix"]').text()).toBe("¥");
    expect(wrapper.find('[data-slot="suffix"]').text()).toBe("万");
    expect(wrapper.find('[data-slot="hint"]').text()).toBe("较上月增长");
  });

  it("字符串数值原样渲染，不经过数字格式化", () => {
    const wrapper = mountComponent(Statistic, {
      props: { value: "N/A", animated: false },
    });

    expect(wrapper.find('[data-slot="number"]').text()).toBe("N/A");
  });

  it("tone 映射到数值语义色，trend 渲染方向指示", () => {
    const wrapper = mountComponent(Statistic, {
      props: { value: 10, tone: "error", trend: "down", animated: false },
      slots: { trend: "<span>下降 3%</span>" },
    });

    expect(wrapper.find('[data-slot="value"]').classes()).toContain("text-error");
    const trend = wrapper.find('[data-slot="trend"]');
    expect(trend.classes()).toContain("text-error");
    expect(trend.text()).toContain("下降 3%");
  });

  it("header / value 插槽可完全接管", () => {
    const wrapper = mountComponent(Statistic, {
      props: { value: 1, label: "默认标签", animated: false },
      slots: {
        header: "<span>自定义头部</span>",
        value: "<strong>自定义数值</strong>",
      },
    });

    expect(wrapper.text()).toContain("自定义头部");
    expect(wrapper.text()).toContain("自定义数值");
    expect(wrapper.text()).not.toContain("默认标签");
  });
});
