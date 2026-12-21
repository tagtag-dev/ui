/**
 * 消息命令总线工厂。
 *
 * <p>与具体 UI 实现解耦：调用方只面向 {@link MessageBus}，UI 层通过
 * `connectDriver` 接入渲染驱动；每个应用上下文各自持有一条总线，
 * 避免多实例之间互相消费消息。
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

function normalizeTone(tone: MessageTone | undefined): MessageTone {
  return tone && Object.hasOwn(DEFAULT_DURATION, tone) ? tone : "info";
}

function normalizeDuration(value: number | undefined, fallback: number): number {
  if (value === undefined) return fallback;
  return Number.isFinite(value) && value >= 0 ? value : fallback;
}

export interface MessagePromiseOptions<T> {
  loading?: string | MessageOptions;
  success?: string | MessageOptions | ((value: T) => string | MessageOptions | undefined);
  error?: string | MessageOptions | ((error: unknown) => string | MessageOptions | undefined);
}

/** 一条消息总线实例：命令、去重、驱动接入与 Promise 映射。 */
export interface MessageBus {
  open(input: string | MessageOptions): MessageHandle;
  update(id: string, patch: MessagePatch): void;
  dismiss(id: string): void;
  clear(): void;
  connectDriver(next: MessageDriver): () => void;
  promise<T>(task: Promise<T>, options?: MessagePromiseOptions<T>): Promise<T>;
  success(title: string, options?: Omit<MessageOptions, "title" | "tone">): MessageHandle;
  info(title: string, options?: Omit<MessageOptions, "title" | "tone">): MessageHandle;
  warning(title: string, options?: Omit<MessageOptions, "title" | "tone">): MessageHandle;
  error(title: string, options?: Omit<MessageOptions, "title" | "tone">): MessageHandle;
  loading(title: string, options?: Omit<MessageOptions, "title" | "tone">): MessageHandle;
  /** 当前仍处于活跃状态的消息（只读）。 */
  readonly active: ReadonlyMap<string, ResolvedMessage>;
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

function resolveState(state: string | MessageOptions | undefined | null): MessageOptions | null {
  if (!state) return null;
  return typeof state === "string" ? { title: state } : state;
}

/** 创建一条独立的消息总线（每个 `createTagTag()` 上下文持有一条）。 */
export function createMessageBus(): MessageBus {
  let seed = 0;
  let driver: MessageDriver | null = null;
  const active = new Map<string, ResolvedMessage>();
  const keyIndex = new Map<string, string>();
  const pending: Command[] = [];

  function nextId(): string {
    seed += 1;
    return `tagtag-message-${Date.now()}-${seed}`;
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

  function open(input: string | MessageOptions): MessageHandle {
    const options = normalizeInput(input);
    const existingId = options.key ? keyIndex.get(options.key) : undefined;
    if (existingId && active.has(existingId)) {
      update(existingId, options);
      return makeHandle(existingId);
    }

    const id = nextId();
    const tone = normalizeTone(options.tone);
    const resolved: ResolvedMessage = {
      ...options,
      id,
      tone,
      duration: normalizeDuration(options.duration, DEFAULT_DURATION[tone]),
    };

    active.set(id, resolved);
    if (options.key) keyIndex.set(options.key, id);
    dispatch({ type: "add", message: resolved });
    return makeHandle(id);
  }

  function update(id: string, patch: MessagePatch): void {
    const current = active.get(id);
    if (!current) return;

    const tone = patch.tone === undefined ? current.tone : normalizeTone(patch.tone);
    const next: ResolvedMessage = {
      ...current,
      ...patch,
      tone,
      duration: normalizeDuration(patch.duration, current.duration),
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

  function dismiss(id: string): void {
    const current = active.get(id);
    if (!current) return;
    active.delete(id);
    if (current.key) keyIndex.delete(current.key);
    dispatch({ type: "remove", id });
  }

  function clear(): void {
    active.clear();
    keyIndex.clear();
    dispatch({ type: "clear" });
  }

  function connectDriver(next: MessageDriver): () => void {
    driver = next;
    for (const command of pending.splice(0)) apply(next, command);
    return () => {
      if (driver === next) driver = null;
    };
  }

  function promise<T>(task: Promise<T>, options: MessagePromiseOptions<T> = {}): Promise<T> {
    const loading = open({
      duration: 0,
      close: false,
      progress: false,
      ...resolveState(options.loading),
    });
    task
      .then(
        (value) => {
          loading.dismiss();
          const success =
            typeof options.success === "function" ? options.success(value) : options.success;
          const state = resolveState(success);
          if (state) open({ ...state, tone: "success" });
        },
        (error) => {
          loading.dismiss();
          const failure =
            typeof options.error === "function" ? options.error(error) : options.error;
          const state = resolveState(failure) ?? { title: "操作失败" };
          open({ ...state, tone: "error" });
        },
      )
      // success/error 映射回调由调用方提供，抛错时不能变成 unhandled rejection；
      // 返回的仍是原 task，业务成败与消息展示彻底解耦（loading 已在回调开头关闭）。
      .catch(() => {});
    return task;
  }

  const bus: MessageBus = {
    open,
    update,
    dismiss,
    clear,
    connectDriver,
    promise,
    success: (title, options) => open({ ...options, title, tone: "success" }),
    info: (title, options) => open({ ...options, title, tone: "info" }),
    warning: (title, options) => open({ ...options, title, tone: "warning" }),
    error: (title, options) => open({ ...options, title, tone: "error" }),
    loading: (title, options) =>
      open({ ...options, title, tone: "info", duration: 0, close: false, progress: false }),
    get active() {
      return active;
    },
  };
  return bus;
}
