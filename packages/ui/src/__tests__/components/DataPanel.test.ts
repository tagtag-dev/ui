import { describe, expect, it } from "vite-plus/test";
import DataPanel from "../../components/ui/DataPanel.vue";
import { mountComponent } from "../helpers/mount";

describe("DataPanel", () => {
  it("渲染标题、说明与操作区，默认使用 h2", () => {
    const wrapper = mountComponent(DataPanel, {
      props: { title: "审计日志", description: "最近 7 天" },
      slots: { actions: "<button>导出</button>", default: "<p>面板内容</p>" },
    });

    expect(wrapper.find("h2").text()).toBe("审计日志");
    expect(wrapper.text()).toContain("最近 7 天");
    expect(wrapper.text()).toContain("导出");
    expect(wrapper.text()).toContain("面板内容");
  });

  it("level 可降级，padding 映射到内容区间距", () => {
    const wrapper = mountComponent(DataPanel, {
      props: { title: "嵌套面板", level: "h3", padding: "sm" },
    });

    expect(wrapper.find("h3").text()).toBe("嵌套面板");
    expect(wrapper.html()).toContain("p-3");
  });

  it("无标题时仍可渲染内容与页脚", () => {
    const wrapper = mountComponent(DataPanel, {
      slots: { default: "<span>仅内容</span>", footer: "<em>页脚</em>" },
    });

    expect(wrapper.text()).toContain("仅内容");
    expect(wrapper.text()).toContain("页脚");
    expect(wrapper.find('[data-slot="header-content"]').exists()).toBe(false);
  });
});
