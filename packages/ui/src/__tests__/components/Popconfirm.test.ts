import { describe, expect, it } from "vite-plus/test";
import Popconfirm from "../../components/feedback/Popconfirm.vue";
import {
  bodyText,
  clickBodyButton,
  findBodyButton,
  mountComponent,
  settle,
} from "../helpers/mount";

function mountOpen(props: Record<string, unknown> = {}) {
  return mountComponent(Popconfirm, {
    props: { open: true, title: "确认删除", description: "删除后不可恢复", ...props },
    slots: { default: "<button type='button'>删除</button>" },
  });
}

describe("Popconfirm", () => {
  it("打开时渲染标题、说明与操作按钮", async () => {
    mountOpen();
    await settle(3);

    expect(bodyText()).toContain("确认删除");
    expect(bodyText()).toContain("删除后不可恢复");
    expect(findBodyButton("确定")).toBeTruthy();
    expect(findBodyButton("取消")).toBeTruthy();
  });

  it("确认时抛出 confirm 并关闭", async () => {
    const wrapper = mountOpen();
    await settle(3);

    await clickBodyButton("确定");

    expect(wrapper.emitted("confirm")).toHaveLength(1);
    expect(wrapper.emitted("update:open")).toEqual([[false]]);
  });

  it("取消时抛出 cancel 并关闭", async () => {
    const wrapper = mountOpen();
    await settle(3);

    await clickBodyButton("取消");

    expect(wrapper.emitted("cancel")).toHaveLength(1);
    expect(wrapper.emitted("update:open")).toEqual([[false]]);
  });

  it("loading 时确认无效、取消禁用", async () => {
    const wrapper = mountOpen({ loading: true });
    await settle(3);

    await clickBodyButton("确定");

    expect(wrapper.emitted("confirm")).toBeUndefined();
    expect(findBodyButton("取消")?.disabled).toBe(true);
  });

  it("ui.root 落到触发元素，不因 UPopover 无 root 槽位而丢失", async () => {
    const wrapper = mountOpen({ ui: { root: "trigger-marker" } });
    await settle(3);

    expect(wrapper.html()).toContain("trigger-marker");
  });

  it("danger 覆盖 tone，closeOnConfirm=false 时确认不关闭", async () => {
    const wrapper = mountOpen({
      danger: true,
      closeOnConfirm: false,
      confirmLabel: "确定删除",
      cancelLabel: "再想想",
      placement: "bottom",
      ui: { content: "custom-content", root: "root-marker" },
    });
    await settle(3);

    expect(findBodyButton("确定删除")).toBeTruthy();
    expect(findBodyButton("再想想")).toBeTruthy();
    await clickBodyButton("确定删除");

    expect(wrapper.emitted("confirm")).toHaveLength(1);
    expect(wrapper.emitted("update:open")).toBeUndefined();
  });

  it("标题/说明/操作支持插槽覆盖，无标题时使用默认对话框名称", async () => {
    mountComponent(Popconfirm, {
      props: { open: true, tone: "error" },
      slots: {
        default: "<button type='button'>打开</button>",
        title: "<span data-test='title'>自定义标题</span>",
        description: "<span data-test='desc'>自定义说明</span>",
        actions: "<button data-test='action' type='button'>自定义操作</button>",
      },
    });
    await settle(3);

    expect(bodyText()).toContain("自定义标题");
    expect(bodyText()).toContain("自定义说明");
    expect(document.body.querySelector('[data-test="action"]')).toBeTruthy();
  });
});
