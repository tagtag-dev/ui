import { describe, expect, it } from "vite-plus/test";
import SearchForm from "../../components/form/SearchForm.vue";
import { mountComponent } from "../helpers/mount";

function findButton(wrapper: ReturnType<typeof mountComponent>, label: string) {
  return wrapper.findAll("button").find((button) => button.text() === label);
}

describe("SearchForm", () => {
  it("默认渲染行内查询与重置", () => {
    const wrapper = mountComponent(SearchForm);

    expect(wrapper.find("form").attributes("role")).toBe("search");
    expect(findButton(wrapper, "查询")).toBeTruthy();
    expect(findButton(wrapper, "重置")).toBeTruthy();
  });

  it("提交表单抛 submit，重置按钮抛 reset", async () => {
    const wrapper = mountComponent(SearchForm);

    await wrapper.find("form").trigger("submit");
    await findButton(wrapper, "重置")?.trigger("click");

    expect(wrapper.emitted("submit")).toHaveLength(1);
    expect(wrapper.emitted("reset")).toHaveLength(1);
  });

  it("live 模式隐藏提交，仅保留重置", () => {
    const wrapper = mountComponent(SearchForm, { props: { live: true } });

    expect(findButton(wrapper, "查询")).toBeUndefined();
    expect(findButton(wrapper, "重置")).toBeTruthy();
  });

  it("showSubmit / showReset 可分别关闭操作", () => {
    const noSubmit = mountComponent(SearchForm, { props: { showSubmit: false } });
    expect(findButton(noSubmit, "查询")).toBeUndefined();
    expect(findButton(noSubmit, "重置")).toBeTruthy();

    const noReset = mountComponent(SearchForm, { props: { showReset: false } });
    expect(findButton(noReset, "查询")).toBeTruthy();
    expect(findButton(noReset, "重置")).toBeUndefined();
  });

  it("loading 时禁用重置并标记 aria-busy", () => {
    const wrapper = mountComponent(SearchForm, { props: { loading: true } });

    expect(findButton(wrapper, "重置")?.attributes("disabled")).toBeDefined();
    expect(wrapper.find("form").attributes("aria-busy")).toBe("true");
  });

  it("展开按钮的 aria-controls 只在展开后指向进阶区", async () => {
    const wrapper = mountComponent(SearchForm, {
      slots: { advanced: '<input name="status" value="启用" />' },
    });

    const toggle = findButton(wrapper, "展开筛选");
    expect(toggle?.attributes("aria-controls")).toBeUndefined();

    await toggle?.trigger("click");
    const region = wrapper.find("#" + findButton(wrapper, "收起筛选")?.attributes("aria-controls"));
    expect(region.exists()).toBe(true);
    expect(region.find('input[name="status"]').exists()).toBe(true);
  });

  it("advanced 插槽默认收起，点击后展开并可再次收起", async () => {
    const wrapper = mountComponent(SearchForm, {
      slots: { advanced: '<input name="status" value="启用" />' },
    });

    expect(wrapper.find('input[name="status"]').exists()).toBe(false);

    const toggle = findButton(wrapper, "展开筛选");
    expect(toggle?.attributes("aria-expanded")).toBe("false");

    await toggle?.trigger("click");
    expect(wrapper.find('input[name="status"]').exists()).toBe(true);
    expect(findButton(wrapper, "收起筛选")).toBeTruthy();

    await findButton(wrapper, "收起筛选")?.trigger("click");
    expect(wrapper.find('input[name="status"]').exists()).toBe(false);
  });

  it("进阶区独立于操作区渲染，展开后操作区仍留在原处", async () => {
    const wrapper = mountComponent(SearchForm, {
      slots: {
        default: '<input name="keyword" />',
        advanced: '<input name="owner" />',
      },
    });

    const toggle = findButton(wrapper, "展开筛选");
    await toggle?.trigger("click");

    const region = wrapper.get('[data-slot="advanced"]');
    expect(region.find('input[name="owner"]').exists()).toBe(true);
    expect(region.find('input[name="keyword"]').exists()).toBe(false);
    expect(region.text()).not.toContain("查询");
    expect(wrapper.get('[data-slot="actions"]').text()).toContain("查询");
  });

  it("defaultExpanded 控制初始展开状态", () => {
    const wrapper = mountComponent(SearchForm, {
      props: { defaultExpanded: true },
      slots: { advanced: "<span>高级条件</span>" },
    });

    expect(wrapper.text()).toContain("高级条件");
    expect(findButton(wrapper, "收起筛选")).toBeTruthy();
  });

  it("受控 expanded 与外部同步", async () => {
    const wrapper = mountComponent(SearchForm, {
      props: { expanded: false },
      slots: { advanced: "<span>高级条件</span>" },
    });

    expect(wrapper.text()).not.toContain("高级条件");

    await wrapper.setProps({ expanded: true });
    expect(wrapper.text()).toContain("高级条件");

    await findButton(wrapper, "收起筛选")?.trigger("click");
    expect(wrapper.emitted("update:expanded")).toEqual([[false]]);
  });

  it("支持自定义按钮文案", () => {
    const wrapper = mountComponent(SearchForm, {
      props: { submitLabel: "搜索", resetLabel: "清空" },
    });

    expect(findButton(wrapper, "搜索")).toBeTruthy();
    expect(findButton(wrapper, "清空")).toBeTruthy();
  });
});
