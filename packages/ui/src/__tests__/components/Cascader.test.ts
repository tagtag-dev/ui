import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { nextTick } from "vue";
import Cascader from "../../components/form/Cascader.vue";
import { mountComponent } from "../helpers/mount";

vi.mock("@nuxt/ui/components/Popover.vue", async () => {
  const { defineComponent, h } = await import("vue");
  return {
    default: defineComponent({
      name: "UPopover",
      props: {
        open: { type: Boolean, default: false },
        disabled: Boolean,
      },
      emits: ["update:open"],
      setup(_, { slots }) {
        return () =>
          h("div", { "data-popover": "" }, [
            slots.default?.(),
            slots.content?.({ close: () => {} }),
          ]);
      },
    }),
  };
});

const options = [
  {
    label: "浙江",
    value: "zj",
    children: [
      {
        label: "杭州",
        value: "hz",
        children: [
          { label: "西湖", value: "xh" },
          { label: "滨江", value: "bj" },
        ],
      },
      { label: "宁波", value: "nb", children: [{ label: "海曙", value: "hs" }] },
    ],
  },
  {
    label: "江苏",
    value: "js",
    disabled: true,
    children: [{ label: "南京", value: "nj" }],
  },
];

function mountCascader(props: Record<string, unknown> = {}) {
  return mountComponent(Cascader, { props: { options, ...props } });
}

async function openPanel(wrapper: ReturnType<typeof mountCascader>): Promise<void> {
  wrapper.findComponent({ name: "UPopover" }).vm.$emit("update:open", true);
  await nextTick();
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("Cascader", () => {
  it("展示由各级 label 拼接的已选路径", () => {
    const wrapper = mountCascader({ modelValue: ["zj", "hz", "xh"] });
    expect(wrapper.find('[data-slot="value"]').text()).toBe("浙江 / 杭州 / 西湖");
    expect(wrapper.find('[data-slot="clear"]').exists()).toBe(true);
  });

  it("自定义分隔符与占位文案", () => {
    const wrapper = mountCascader({
      modelValue: ["zj", "hz", "xh"],
      separator: " > ",
      placeholder: "选择地区",
    });
    expect(wrapper.find('[data-slot="value"]').text()).toBe("浙江 > 杭州 > 西湖");

    const empty = mountCascader({ modelValue: [], placeholder: "选择地区" });
    expect(empty.find('[data-slot="placeholder"]').text()).toBe("选择地区");
  });

  it("打开时按已选路径展开对应列数", async () => {
    const wrapper = mountCascader({ modelValue: ["zj", "hz", "xh"] });
    await openPanel(wrapper);
    expect(wrapper.findAll('[data-slot="column"]')).toHaveLength(3);
    expect(wrapper.find('[data-slot="column"][data-depth="2"] [data-value="xh"]').exists()).toBe(
      true,
    );
  });

  it("点击非末级只展开下一列，不提交模型", async () => {
    const wrapper = mountCascader({ modelValue: [] });
    await openPanel(wrapper);
    await wrapper.find('[data-slot="option"][data-depth="0"][data-value="zj"]').trigger("click");

    expect(wrapper.emitted("update:modelValue")).toBeUndefined();
    expect(wrapper.find('[data-slot="option"][data-depth="1"][data-value="hz"]').exists()).toBe(
      true,
    );
  });

  it("点击末级写回完整路径并抛出 change", async () => {
    const wrapper = mountCascader({ modelValue: ["zj", "hz"] });
    await openPanel(wrapper);
    await wrapper.find('[data-slot="option"][data-depth="2"][data-value="bj"]').trigger("click");

    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual([["zj", "hz", "bj"]]);
    expect(wrapper.emitted("change")?.at(-1)).toEqual([["zj", "hz", "bj"]]);
  });

  it("changeOnSelect 时任意一级都可提交", async () => {
    const wrapper = mountCascader({ modelValue: [], changeOnSelect: true });
    await openPanel(wrapper);
    await wrapper.find('[data-slot="option"][data-depth="0"][data-value="zj"]').trigger("click");

    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual([["zj"]]);
    expect(wrapper.emitted("change")?.at(-1)).toEqual([["zj"]]);
  });

  it("禁用选项不响应点击", async () => {
    const wrapper = mountCascader({ modelValue: [] });
    await openPanel(wrapper);
    const disabled = wrapper.find('[data-slot="option"][data-depth="0"][data-value="js"]');
    expect(disabled.attributes("disabled")).toBeDefined();
    await disabled.trigger("click");
    expect(wrapper.emitted("update:modelValue")).toBeUndefined();
  });

  it("点击清空按钮重置路径并抛出 clear", async () => {
    const wrapper = mountCascader({ modelValue: ["zj", "hz", "xh"] });
    await wrapper.find('[data-slot="clear"]').trigger("click");
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual([[]]);
    expect(wrapper.emitted("clear")).toHaveLength(1);
  });

  it("clearable=false 时不显示清空按钮", () => {
    const wrapper = mountCascader({ modelValue: ["zj"], clearable: false });
    expect(wrapper.find('[data-slot="clear"]').exists()).toBe(false);
  });

  it("options 为空时展示空态文案", () => {
    const wrapper = mountCascader({ options: [], emptyText: "暂无地区" });
    expect(wrapper.find('[data-slot="empty"]').text()).toBe("暂无地区");
  });
});
