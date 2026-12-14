/**
 * 全局消息服务 —— 与具体 UI 实现解耦的「命令层」。
 *
 * <p>业务代码只调用 `message.success(...)` 等方法，不直接依赖 Nuxt UI 的 toast；
 * `@tagtag/ui` 的 `MessageProvider` 挂载时通过 `connectMessageDriver` 接入真正的
 * 渲染驱动。这样即使消息发生在组件之外（HTTP 拦截器、路由守卫、插件），也能正常展示。
 */

export type MessageTone = "success" | "info" | "warning" | "error";

export interface MessageAction {
  label: string;
  onClick?: () => void;
  closeOnClick?: boolean;
}

export interface MessageOptions {
  /** 主标题，必填项在便捷方法里由第一个参数提供。 */
  title?: string;
  /** 补充说明。 */
  description?: string;
  /** 语义色调，决定图标与颜色。默认 info。 */
  tone?: MessageTone;
  /** 覆盖默认图标。 */
  icon?: string;
  /** 自动关闭毫秒数；0 表示常驻。 */
  duration?: number;
  /** 是否显示关闭按钮。 */
  close?: boolean;
  /** 是否显示倒计时进度条。 */
  progress?: boolean;
  /** 操作按钮。 */
  actions?: MessageAction[];
  /** 去重键：同键消息会复用同一条并更新内容。 */
  key?: string;
}

export type MessagePatch = Omit<MessageOptions, "key">;

export interface ResolvedMessage extends MessageOptions {
  id: string;
  tone: MessageTone;
  duration: number;
}

export interface MessageHandle {
  id: string;
  dismiss: () => void;
  update: (patch: MessagePatch) => void;
}

/** 由 UI 层实现：把命令翻译成实际的 toast。 */
export interface MessageDriver {
  add: (message: ResolvedMessage) => void;
  update: (id: string, patch: MessagePatch) => void;
  remove: (id: string) => void;
  clear: () => void;
}

type Command =
  | { type: "add"; message: ResolvedMessage }
  | { type: "update"; id: string; patch: MessagePatch }
  | { type: "remove"; id: string }
  | { type: "clear" };

const DEFAULT_DURATION: Record<MessageTone, number> = {
  success: 3500,
  info: 3500,
  warning: 4500,
  error: 5000,
};

let seed = 0;
const active = new Map<string, ResolvedMessage>();
const keyIndex = new Map<string, string>();
const pending: Command[] = [];
let driver: MessageDriver | null = null;

function nextId(): string {
  seed += 1;
  return `tagtag-message-${Date.now()}-${seed}`;
}

function apply(target: MessageDriver, command: Command): void {
  switch (command.type) {
    case "add":
      target.add(command.message);
      break;
    case "update":
      target.update(command.id, command.patch);
      break;
    case "remove":
      target.remove(command.id);
      break;
    default:
      target.clear();
  }
}

function dispatch(command: Command): void {
  if (driver) apply(driver, command);
  else pending.push(command);
}

function normalizeInput(input: string | MessageOptions): MessageOptions {
  return typeof input === "string" ? { title: input } : input;
}

function makeHandle(id: string): MessageHandle {
  return {
    id,
    dismiss: () => dismiss(id),
    update: (patch) => update(id, patch),
  };
}

/** 打开一条消息。传入字符串等价于 `{ title }`。 */
export function open(input: string | MessageOptions): MessageHandle {
  const options = normalizeInput(input);
  const existingId = options.key ? keyIndex.get(options.key) : undefined;
  if (existingId && active.has(existingId)) {
    update(existingId, options);
    return makeHandle(existingId);
  }

  const id = nextId();
  const tone = options.tone ?? "info";
  const resolved: ResolvedMessage = {
    ...options,
    id,
    tone,
    duration: options.duration ?? DEFAULT_DURATION[tone],
  };

  active.set(id, resolved);
  if (options.key) keyIndex.set(options.key, id);
  dispatch({ type: "add", message: resolved });
  return makeHandle(id);
}

/** 更新已存在的消息；不存在时静默忽略。 */
export function update(id: string, patch: MessagePatch): void {
  const current = active.get(id);
  if (!current) return;

  const tone = patch.tone ?? current.tone;
  const next: ResolvedMessage = {
    ...current,
    ...patch,
    tone,
    duration: patch.duration ?? current.duration,
  };
  active.set(id, next);

  const nextPatch: MessagePatch = {
    title: next.title,
    description: next.description,
    tone: next.tone,
    icon: next.icon,
    duration: next.duration,
    close: next.close,
    progress: next.progress,
    actions: next.actions,
  };
  dispatch({ type: "update", id, patch: nextPatch });
}

/** 关闭一条消息。 */
export function dismiss(id: string): void {
  const current = active.get(id);
  if (!current) return;
  active.delete(id);
  if (current.key) keyIndex.delete(current.key);
  dispatch({ type: "remove", id });
}

/** 清空全部消息。 */
export function clear(): void {
  active.clear();
  keyIndex.clear();
  dispatch({ type: "clear" });
}

/**
 * 由 UI 层挂载时调用，接入真实渲染驱动。
 * 返回断开函数；断开后消息会重新进入缓冲区，等待下一个驱动。
 */
export function connectMessageDriver(next: MessageDriver): () => void {
  driver = next;
  for (const command of pending.splice(0)) apply(next, command);
  return () => {
    if (driver === next) driver = null;
  };
}

export interface MessagePromiseOptions<T> {
  loading?: string | MessageOptions;
  success?: string | MessageOptions | ((value: T) => string | MessageOptions | undefined);
  error?: string | MessageOptions | ((error: unknown) => string | MessageOptions | undefined);
}

function resolveState(state: string | MessageOptions | undefined | null): MessageOptions | null {
  if (!state) return null;
  return typeof state === "string" ? { title: state } : state;
}

/** 把 Promise 的进行中 / 成功 / 失败自动映射为消息。 */
export function promise<T>(task: Promise<T>, options: MessagePromiseOptions<T> = {}): Promise<T> {
  const loading = open({
    duration: 0,
    close: false,
    progress: false,
    ...resolveState(options.loading),
  });
  task.then(
    (value) => {
      loading.dismiss();
      const success =
        typeof options.success === "function" ? options.success(value) : options.success;
      const state = resolveState(success);
      if (state) open({ ...state, tone: "success" });
    },
    (error) => {
      loading.dismiss();
      const failure = typeof options.error === "function" ? options.error(error) : options.error;
      const state = resolveState(failure) ?? { title: "操作失败" };
      open({ ...state, tone: "error" });
    },
  );
  return task;
}

/** 便捷入口。 */
export const message = {
  open,
  success: (title: string, options?: Omit<MessageOptions, "title" | "tone">) =>
    open({ ...options, title, tone: "success" }),
  info: (title: string, options?: Omit<MessageOptions, "title" | "tone">) =>
    open({ ...options, title, tone: "info" }),
  warning: (title: string, options?: Omit<MessageOptions, "title" | "tone">) =>
    open({ ...options, title, tone: "warning" }),
  error: (title: string, options?: Omit<MessageOptions, "title" | "tone">) =>
    open({ ...options, title, tone: "error" }),
  loading: (title: string, options?: Omit<MessageOptions, "title" | "tone">) =>
    open({ ...options, title, tone: "info", duration: 0, close: false, progress: false }),
  promise,
  update,
  dismiss,
  clear,
};
