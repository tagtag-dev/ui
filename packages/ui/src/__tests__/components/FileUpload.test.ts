import { describe, expect, it, vi } from "vite-plus/test";
import UFileUpload from "@nuxt/ui/components/FileUpload.vue";
import FileUpload from "../../components/form/FileUpload.vue";
import { uiConfig } from "../../config";
import { mountComponent, settle } from "../helpers/mount";

function makeFile(name: string, bytes: number, type = "text/plain"): File {
  return new File(["x".repeat(bytes)], name, { type });
}

function dispatchPaste(target: Element, files: File[]): void {
  const event = new Event("paste", { bubbles: true, cancelable: true });
  Object.defineProperty(event, "clipboardData", { value: { files } });
  target.dispatchEvent(event);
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

  it("拖拽区始终带可访问名称：取 label，缺省回退本地化文案", async () => {
    const labeled = mountComponent(FileUpload, {
      props: { modelValue: null, label: "上传附件" },
    });
    await settle(1);
    expect(labeled.find('[data-slot="base"]').attributes("aria-label")).toBe("上传附件");

    const fallback = mountComponent(FileUpload, { props: { modelValue: null } });
    await settle(1);
    expect(fallback.find('[data-slot="base"]').attributes("aria-label")).toBe(
      uiConfig.fileUpload.uploadLabel,
    );

    const custom = mountComponent(FileUpload, {
      props: { modelValue: null, label: "上传附件", ariaLabel: "证明材料" },
    });
    await settle(1);
    expect(custom.find('[data-slot="base"]').attributes("aria-label")).toBe("证明材料");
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

  it("粘贴文件时追加到多选值并抛出 paste/change", async () => {
    const existing = makeFile("old.txt", 1);
    const pasted = makeFile("paste.txt", 2);
    const wrapper = mountComponent(FileUpload, {
      props: { modelValue: [existing], multiple: true, paste: true },
    });
    await settle(1);

    dispatchPaste(wrapper.get('[data-slot="upload-root"]').element, [pasted]);
    await settle(2);

    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual([[existing, pasted]]);
    expect(wrapper.emitted("paste")?.at(-1)).toEqual([[pasted]]);
    expect(wrapper.emitted("change")?.at(-1)).toEqual([[existing, pasted]]);
  });

  it("粘贴时按 accept 拒绝不支持的类型，单选替换旧值", async () => {
    const existing = makeFile("old.txt", 1);
    const invalid = makeFile("note.md", 2, "text/markdown");
    const wrapper = mountComponent(FileUpload, {
      props: { modelValue: existing, accept: "image/*" },
    });
    await settle(1);

    dispatchPaste(wrapper.get('[data-slot="upload-root"]').element, [invalid]);
    await settle(2);

    expect(wrapper.emitted("reject")?.at(-1)).toEqual([[invalid], "accept"]);
    expect(wrapper.emitted("error")?.at(-1)?.[0]).toContain("文件类型不支持");
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual([null]);
  });

  it("无文件或关闭 paste 时忽略粘贴", async () => {
    const wrapper = mountComponent(FileUpload, { props: { modelValue: null, paste: false } });
    const file = makeFile("a.txt", 1);

    dispatchPaste(wrapper.get('[data-slot="upload-root"]').element, []);
    dispatchPaste(wrapper.get('[data-slot="upload-root"]').element, [file]);
    await settle(1);

    expect(wrapper.emitted("paste")).toBeUndefined();
    expect(wrapper.emitted("update:modelValue")).toBeUndefined();
  });

  it("upload 执行器上报进度并在完成后展示已上传", async () => {
    const upload = vi.fn(
      async (
        _file: File,
        context: { onProgress: (percent: number) => void; signal: AbortSignal },
      ) => {
        context.onProgress(40);
        context.onProgress(120);
        context.onProgress(-5);
        return { url: "/files/a.txt" };
      },
    );
    const wrapper = mountComponent(FileUpload, { props: { modelValue: null, upload } });
    const file = makeFile("a.txt", 2);

    await wrapper.setProps({ modelValue: file });
    await settle(2);

    expect(upload).toHaveBeenCalledTimes(1);
    expect(wrapper.emitted("upload-start")?.at(-1)).toEqual([file]);
    expect(wrapper.emitted("upload-progress")).toEqual([
      [file, 40],
      [file, 100],
      [file, 0],
    ]);
    expect(wrapper.emitted("upload-success")?.at(-1)).toEqual([file, { url: "/files/a.txt" }]);
    expect(wrapper.text()).toContain("已上传");
  });

  it("upload 失败展示错误并支持点击重试成功", async () => {
    const upload = vi.fn().mockRejectedValueOnce(new Error("网络断开")).mockResolvedValueOnce("ok");
    const wrapper = mountComponent(FileUpload, { props: { modelValue: null, upload } });
    const file = makeFile("retry.txt", 2);

    await wrapper.setProps({ modelValue: file });
    await settle(2);

    expect(wrapper.emitted("upload-error")?.at(-1)?.[1]).toBeInstanceOf(Error);
    expect(wrapper.text()).toContain("网络断开");
    const retry = wrapper.findAll("button").find((button) => button.text().includes("重试"));
    expect(retry).toBeTruthy();

    await retry?.trigger("click");
    await settle(2);

    expect(upload).toHaveBeenCalledTimes(2);
    expect(wrapper.emitted("upload-success")?.at(-1)).toEqual([file, "ok"]);
    expect(wrapper.text()).toContain("已上传");
  });

  it("autoUpload=false 时仅登记待上传任务", async () => {
    const upload = vi.fn(async () => "ok");
    const wrapper = mountComponent(FileUpload, {
      props: { modelValue: null, upload, autoUpload: false },
    });

    await wrapper.setProps({ modelValue: makeFile("wait.txt", 1) });
    await settle(1);

    expect(upload).not.toHaveBeenCalled();
    expect(wrapper.text()).toContain("待上传");
  });

  it("移除文件后中止的上传不再上报迟到进度", async () => {
    let report: ((percent: number) => void) | undefined;
    const upload = vi.fn(
      (_file: File, context: { onProgress: (percent: number) => void; signal: AbortSignal }) => {
        report = context.onProgress;
        return new Promise<string>(() => {});
      },
    );
    const wrapper = mountComponent(FileUpload, { props: { modelValue: null, upload } });
    const file = makeFile("late.txt", 1);

    await wrapper.setProps({ modelValue: file });
    await settle(1);
    report?.(30);
    expect(wrapper.emitted("upload-progress")?.at(-1)).toEqual([file, 30]);

    await wrapper.setProps({ modelValue: null });
    await settle(1);
    report?.(80);

    expect(wrapper.emitted("upload-progress")).toHaveLength(1);
  });

  it("移除文件时中止进行中的上传并清理任务", async () => {
    let signal: AbortSignal | undefined;
    const upload = vi.fn(
      (_file: File, context: { onProgress: (percent: number) => void; signal: AbortSignal }) => {
        signal = context.signal;
        return new Promise<string>(() => {});
      },
    );
    const wrapper = mountComponent(FileUpload, { props: { modelValue: null, upload } });

    await wrapper.setProps({ modelValue: makeFile("slow.txt", 1) });
    await settle(1);
    expect(wrapper.find('[data-slot="upload-task"]').exists()).toBe(true);

    await wrapper.setProps({ modelValue: null });
    await settle(1);

    expect(signal?.aborted).toBe(true);
    expect(wrapper.find('[data-slot="upload-task"]').exists()).toBe(false);
  });
});
