import { describe, expect, it } from "vite-plus/test";
import UFileUpload from "@nuxt/ui/components/FileUpload.vue";
import FileUpload from "../../components/form/FileUpload.vue";
import { mountComponent, settle } from "../helpers/mount";

function makeFile(name: string, bytes: number): File {
  return new File(["x".repeat(bytes)], name, { type: "text/plain" });
}

describe("FileUpload", () => {
  it("把约束与展示属性透传给底层上传控件", () => {
    const wrapper = mountComponent(FileUpload, {
      props: {
        modelValue: null,
        accept: "image/*",
        multiple: true,
        maxSize: 2048,
        label: "上传附件",
        description: "支持批量选择",
        size: "sm",
        layout: "list",
      },
    });

    const upload = wrapper.findComponent(UFileUpload);
    expect(upload.exists()).toBe(true);
    expect(upload.props()).toMatchObject({
      accept: "image/*",
      multiple: true,
      label: "上传附件",
      description: "支持批量选择",
      size: "sm",
      layout: "list",
    });
  });

  it("拒绝超出大小上限的文件并回退到空值", async () => {
    const wrapper = mountComponent(FileUpload, { props: { modelValue: null, maxSize: 4 } });
    const oversized = makeFile("big.txt", 10);

    await wrapper.setProps({ modelValue: oversized });
    await settle(1);

    expect(wrapper.emitted("reject")?.at(-1)).toEqual([[oversized], "size"]);
    expect(wrapper.emitted("error")?.at(-1)?.[0]).toContain("文件大小超出限制");
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual([null]);
  });

  it("通过校验的文件不触发拒绝", async () => {
    const wrapper = mountComponent(FileUpload, { props: { modelValue: null, maxSize: 4 } });
    const small = makeFile("ok.txt", 2);

    await wrapper.setProps({ modelValue: small });
    await settle(1);

    expect(wrapper.emitted("reject")).toBeUndefined();
    expect(wrapper.emitted("error")).toBeUndefined();
    expect(wrapper.emitted("update:modelValue")).toBeUndefined();
  });

  it("多选时按 maxFiles 截断并保留首个文件", async () => {
    const wrapper = mountComponent(FileUpload, {
      props: { modelValue: null, multiple: true, maxFiles: 1 },
    });
    const first = makeFile("a.txt", 1);
    const second = makeFile("b.txt", 1);

    await wrapper.setProps({ modelValue: [first, second] });
    await settle(1);

    expect(wrapper.emitted("reject")?.at(-1)).toEqual([[second], "count"]);
    expect(wrapper.emitted("error")?.at(-1)?.[0]).toContain("文件数量超出限制");
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual([[first]]);
  });

  it("底层类型拒绝转为 accept 原因并抛出提示", async () => {
    const wrapper = mountComponent(FileUpload, { props: { modelValue: null } });
    const rejected = makeFile("note.md", 1);

    wrapper.findComponent(UFileUpload).vm.$emit("reject", [rejected]);
    await settle(1);

    expect(wrapper.emitted("reject")?.at(-1)).toEqual([[rejected], "accept"]);
    expect(wrapper.emitted("error")?.at(-1)?.[0]).toContain("文件类型不支持");
  });

  it("底层 change 继续向上转发当前值", async () => {
    const file = makeFile("a.txt", 1);
    const wrapper = mountComponent(FileUpload, { props: { modelValue: file } });

    wrapper.findComponent(UFileUpload).vm.$emit("change");
    await settle(1);

    expect(wrapper.emitted("change")?.at(-1)).toEqual([file]);
  });
});
