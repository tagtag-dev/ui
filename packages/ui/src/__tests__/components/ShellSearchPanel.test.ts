import { describe, expect, it } from "vite-plus/test";
import { defineComponent, h } from "vue";
import UApp from "@nuxt/ui/components/App.vue";
import UDashboardSearch from "@nuxt/ui/components/DashboardSearch.vue";
import ShellSearchPanel from "../../components/ShellSearchPanel.vue";
import { uiConfig } from "../../config";
import { mountComponent } from "../helpers/mount";

const groups = [
  { id: "pages", label: "页面", items: [{ id: "home", label: "首页", to: "/" }] },
  { id: "apps", label: "应用", items: [{ id: "admin", label: "后台", to: "/admin" }] },
];

function mountPanel(props: Record<string, unknown> = {}) {
  const Harness = defineComponent({
    render: () => h(UApp, null, { default: () => h(ShellSearchPanel, { groups, ...props }) }),
  });
  return mountComponent(Harness);
}

function searchProps(wrapper: ReturnType<typeof mountPanel>): Record<string, unknown> {
  return (
    wrapper.findComponent(UDashboardSearch) as unknown as {
      props: () => Record<string, unknown>;
    }
  ).props();
}

describe("ShellSearchPanel", () => {
  it("透传分组并默认关闭", () => {
    const props = searchProps(mountPanel());

    expect(props.groups).toEqual(groups);
    expect(props.open).toBe(false);
    expect(props.colorMode).toBe(false);
  });

  it("默认占位文案来自 uiConfig", () => {
    expect(searchProps(mountPanel()).placeholder).toBe(uiConfig.shell.searchPages);
  });

  it("自定义占位文案覆盖默认值", () => {
    expect(searchProps(mountPanel({ placeholder: "搜索任意页面" })).placeholder).toBe(
      "搜索任意页面",
    );
  });

  it("open 受控值透传到面板", () => {
    expect(searchProps(mountPanel({ open: true })).open).toBe(true);
  });
});
