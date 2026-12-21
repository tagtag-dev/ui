import { describe, expect, it, vi } from "vite-plus/test";
import { useForm, type FormIssue } from "../composables/useForm";

interface Account {
  name: string;
  email: string;
}

describe("useForm", () => {
  it("初始状态干净，修改后变脏，重置后恢复", () => {
    const form = useForm<Account>({ initial: { name: "李雷", email: "lilei@tagtag.cn" } });

    expect(form.isDirty.value).toBe(false);
    form.setValues({ name: "韩梅梅" });
    expect(form.state.name).toBe("韩梅梅");
    expect(form.isDirty.value).toBe(true);

    form.reset();
    expect(form.state).toEqual({ name: "李雷", email: "lilei@tagtag.cn" });
    expect(form.isDirty.value).toBe(false);
    expect(form.errors.value).toEqual([]);
  });

  it("自定义校验失败时保留错误并阻止提交", async () => {
    const onSubmit = vi.fn();
    const form = useForm<Account>({
      initial: { name: "", email: "" },
      validator: (state) => (state.name.trim() ? [] : [{ name: "name", message: "请填写姓名" }]),
      onSubmit,
    });

    const ok = await form.handleSubmit();

    expect(ok).toBe(false);
    expect(form.errors.value).toEqual([{ name: "name", message: "请填写姓名" }]);
    expect(form.errorMap.value).toEqual({ name: "请填写姓名" });
    expect(onSubmit).not.toHaveBeenCalled();
    expect(form.submitting.value).toBe(false);
  });

  it("校验通过后提交最新状态，可自动重置", async () => {
    let received: Account | undefined;
    const onSubmit = vi.fn((state: Account) => {
      received = structuredClone(state);
    });
    const form = useForm<Account>({
      initial: { name: "李雷", email: "lilei@tagtag.cn" },
      resetOnSubmit: true,
      onSubmit,
    });
    form.setValues({ name: "韩梅梅" });

    const ok = await form.handleSubmit();

    expect(ok).toBe(true);
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(received).toEqual({ name: "韩梅梅", email: "lilei@tagtag.cn" });
    expect(form.state.name).toBe("李雷");
    expect(form.isDirty.value).toBe(false);
  });

  it("支持 Standard Schema 与自定义校验合并", async () => {
    const form = useForm<Account>({
      initial: { name: "", email: "bad" },
      schema: {
        "~standard": {
          validate: (value) => {
            const record = value as Account;
            return record.email.includes("@")
              ? { value }
              : { issues: [{ message: "邮箱格式不正确", path: [{ key: "email" }] }] };
          },
        },
      },
      validator: (state) => (state.name ? [] : [{ name: "name", message: "请填写姓名" }]),
    });

    const ok = await form.validate();

    expect(ok).toBe(false);
    expect(form.errorMap.value).toEqual({
      email: "邮箱格式不正确",
      name: "请填写姓名",
    });
  });

  it("提交中重复触发会被忽略", async () => {
    let release: (() => void) | undefined;
    const onSubmit = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          release = resolve;
        }),
    );
    const form = useForm<Account>({
      initial: { name: "李雷", email: "lilei@tagtag.cn" },
      onSubmit,
    });

    const first = form.handleSubmit();
    await vi.waitFor(() => expect(form.submitting.value).toBe(true));
    const second = form.handleSubmit();

    await expect(second).resolves.toBe(false);
    release?.();
    await expect(first).resolves.toBe(true);
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(form.submitting.value).toBe(false);
  });

  it("校验进行中重复提交只执行一次", async () => {
    let release!: (issues: []) => void;
    const validator = vi.fn(
      () =>
        new Promise<[]>((resolve) => {
          release = resolve;
        }),
    );
    const onSubmit = vi.fn();
    const form = useForm<Account>({
      initial: { name: "李雷", email: "lilei@tagtag.cn" },
      validator,
      onSubmit,
    });

    const first = form.handleSubmit();
    const second = form.handleSubmit();
    await expect(second).resolves.toBe(false);
    release([]);
    await expect(first).resolves.toBe(true);
    expect(validator).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(form.submitting.value).toBe(false);
  });

  it("可以手工注入与清除错误", () => {
    const form = useForm<Account>({ initial: { name: "", email: "" } });

    form.setErrors([
      { name: "name", message: "错误一" },
      { name: "name", message: "错误二" },
    ]);
    expect(form.errorMap.value).toEqual({ name: "错误一" });
    form.clearErrors();
    expect(form.errorMap.value).toEqual({});
  });

  it("并发校验只保留最新一次结果", async () => {
    const resolvers: Array<(issues: FormIssue[]) => void> = [];
    const validator = vi.fn(
      () =>
        new Promise<FormIssue[]>((resolve) => {
          resolvers.push(resolve);
        }),
    );
    const form = useForm<Account>({ initial: { name: "", email: "" }, validator });

    const first = form.validate();
    const second = form.validate();

    resolvers[1]([]);
    await second;
    resolvers[0]([{ name: "name", message: "旧错误" }]);
    await first;

    expect(form.errors.value).toEqual([]);
  });

  it("重置后迟到的校验结果不会重新写回错误", async () => {
    let release!: (issues: FormIssue[]) => void;
    const validator = vi.fn(
      () =>
        new Promise<FormIssue[]>((resolve) => {
          release = resolve;
        }),
    );
    const form = useForm<Account>({ initial: { name: "", email: "" }, validator });

    const pending = form.validate();
    form.reset();
    release([{ name: "name", message: "迟到错误" }]);
    await pending;

    expect(form.errors.value).toEqual([]);
  });

  it("BigInt 字段变化也能正确判定脏状态", () => {
    const form = useForm<{ id: bigint; name: string }>({
      initial: { id: 1n, name: "订单" },
    });

    expect(form.isDirty.value).toBe(false);
    form.setValues({ id: 2n });
    expect(form.isDirty.value).toBe(true);

    form.reset();
    expect(form.state.id).toBe(1n);
    expect(form.isDirty.value).toBe(false);
  });

  it("循环引用字段不会让脏检查抛错", () => {
    const node: { name: string; self?: unknown } = { name: "a" };
    node.self = node;
    const form = useForm<{ node: typeof node }>({ initial: { node } });

    expect(form.isDirty.value).toBe(false);
    form.state.node.name = "b";
    expect(form.isDirty.value).toBe(true);

    form.reset();
    expect(form.state.node.name).toBe("a");
    expect(form.isDirty.value).toBe(false);
  });
});
