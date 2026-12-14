import { describe, expect, it, vi } from "vite-plus/test";
import USelectMenu from "@nuxt/ui/components/SelectMenu.vue";
import RemoteSelect from "../../components/form/RemoteSelect.vue";
import { uiConfig } from "../../config";
import { mountComponent, settle } from "../helpers/mount";

type Wrapper = ReturnType<typeof mountComponent>;

function selectProps(wrapper: Wrapper, key: string): unknown {
  const select = wrapper.findComponent(USelectMenu) as unknown as {
    props: () => Record<string, unknown>;
  };
  return select.props()[key];
}

describe("RemoteSelect", () => {
  it("默认使用统一占位文案，支持自定义 placeholder", async () => {
    const fallback = mountComponent(RemoteSelect);
    await settle();
    expect(fallback.text()).toContain(uiConfig.form.selectPlaceholder);

    const custom = mountComponent(RemoteSelect, { props: { placeholder: "选择用户" } });
    await settle();
    expect(custom.text()).toContain("选择用户");
  });

  it("无 loader 时退化为普通选择，展开后可看到 items", async () => {
    const wrapper = mountComponent(RemoteSelect, {
      props: { items: [{ label: "爱丽丝", value: "a" }] },
    });
    await settle();

    await wrapper.find('button[data-slot="base"]').trigger("click");
    await settle(4);

    expect(document.body.textContent).toContain("爱丽丝");
    expect(wrapper.emitted("load")).toBeUndefined();
  });

  it("有 loader 时挂载立即加载并抛 load", async () => {
    const items = [{ label: "远程项", value: "r" }];
    const loader = vi.fn().mockResolvedValue(items);
    const wrapper = mountComponent(RemoteSelect, { props: { loader } });
    await settle(3);

    expect(loader).toHaveBeenCalledWith("");
    expect(wrapper.emitted("load")?.[0]).toEqual([items]);
    expect(selectProps(wrapper, "items")).toEqual(items);
  });

  it("immediate=false 时挂载不自动加载", async () => {
    const loader = vi.fn().mockResolvedValue([]);
    mountComponent(RemoteSelect, { props: { loader, immediate: false } });
    await settle(3);

    expect(loader).not.toHaveBeenCalled();
  });

  it("refresh 使用当前查询重新请求", async () => {
    const loader = vi.fn().mockResolvedValue([{ label: "A", value: "a" }]);
    const wrapper = mountComponent(RemoteSelect, { props: { loader } });
    await settle(3);
    expect(loader).toHaveBeenCalledTimes(1);

    await (wrapper.vm as unknown as { refresh: () => Promise<void> }).refresh();
    await settle(2);

    expect(loader).toHaveBeenCalledTimes(2);
    expect(loader).toHaveBeenLastCalledWith("");
    expect(wrapper.emitted("load")).toHaveLength(2);
  });

  it("loader 抛错时清空选项并抛 error", async () => {
    const failure = new Error("网络错误");
    const loader = vi.fn().mockRejectedValue(failure);
    const wrapper = mountComponent(RemoteSelect, { props: { loader } });
    await settle(3);

    expect(wrapper.emitted("error")?.[0]).toEqual([failure]);
    expect(selectProps(wrapper, "items")).toEqual([]);
  });

  it("外部 loading / disabled / multiple 透传给选择器", async () => {
    const wrapper = mountComponent(RemoteSelect, {
      props: { loading: true, disabled: true, multiple: true },
    });
    await settle();

    expect(selectProps(wrapper, "loading")).toBe(true);
    expect(selectProps(wrapper, "disabled")).toBe(true);
    expect(selectProps(wrapper, "multiple")).toBe(true);
  });
});
