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

  it("loader 返回非数组时归一化为空选项", async () => {
    const loader = vi.fn().mockResolvedValue(undefined);
    const wrapper = mountComponent(RemoteSelect, { props: { loader } });
    await settle(3);

    expect(wrapper.emitted("load")?.[0]).toEqual([[]]);
    expect(selectProps(wrapper, "items")).toEqual([]);
  });

  it("loader 抛错时清空选项并抛 error", async () => {
    const failure = new Error("网络错误");
    const loader = vi.fn().mockRejectedValue(failure);
    const wrapper = mountComponent(RemoteSelect, { props: { loader } });
    await settle(3);

    expect(wrapper.emitted("error")?.[0]).toEqual([failure]);
    expect(selectProps(wrapper, "items")).toEqual([]);
  });

  it("搜索词降到 minChars 以下时取消待执行的加载", async () => {
    const loader = vi.fn().mockResolvedValue([]);
    const wrapper = mountComponent(RemoteSelect, {
      props: { loader, immediate: false, minChars: 2, debounce: 20 },
    });
    await settle(2);
    const select = wrapper.findComponent(USelectMenu) as unknown as {
      vm: { $emit: (event: string, ...args: unknown[]) => void };
    };

    select.vm.$emit("update:searchTerm", "ab");
    await settle(1);
    select.vm.$emit("update:searchTerm", "a");
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(loader).not.toHaveBeenCalled();

    select.vm.$emit("update:searchTerm", "abc");
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(loader).toHaveBeenCalledTimes(1);
    expect(loader).toHaveBeenCalledWith("abc");
  });

  it("搜索词降到 minChars 以下时丢弃在途响应并复位 loading", async () => {
    let resolveLoader!: (items: unknown[]) => void;
    const loader = vi.fn(
      () =>
        new Promise<unknown[]>((resolve) => {
          resolveLoader = resolve;
        }),
    );
    const wrapper = mountComponent(RemoteSelect, {
      props: { loader, immediate: false, minChars: 2, debounce: 0 },
    });
    await settle(2);
    const select = wrapper.findComponent(USelectMenu) as unknown as {
      vm: { $emit: (event: string, ...args: unknown[]) => void };
    };

    select.vm.$emit("update:searchTerm", "ab");
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(loader).toHaveBeenCalledTimes(1);
    expect(selectProps(wrapper, "loading")).toBe(true);

    select.vm.$emit("update:searchTerm", "a");
    await settle(2);
    expect(selectProps(wrapper, "loading")).toBe(false);

    resolveLoader([{ label: "旧结果", value: "old" }]);
    await settle(3);
    expect(wrapper.emitted("load")).toBeUndefined();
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

  it("展开时取消待执行的防抖加载，避免重复请求", async () => {
    const loader = vi.fn().mockResolvedValue([]);
    const wrapper = mountComponent(RemoteSelect, {
      props: { loader, immediate: false, debounce: 40 },
    });
    await settle(2);
    const select = wrapper.findComponent(USelectMenu) as unknown as {
      vm: { $emit: (event: string, ...args: unknown[]) => void };
    };

    select.vm.$emit("update:searchTerm", "ab");
    await settle(1);
    select.vm.$emit("update:open", true);
    await new Promise((resolve) => setTimeout(resolve, 80));

    expect(loader).toHaveBeenCalledTimes(1);
    expect(loader).toHaveBeenCalledWith("ab");
  });
});
