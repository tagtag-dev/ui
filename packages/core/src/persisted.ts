/**
 * 持久化状态原语：统一本地存储的读取、校验、写入、跨标签同步与损坏回落。
 *
 * <p>主题、标签页、门户偏好等偏好型状态都通过它读写 localStorage，
 * 避免每个 Store 重复实现 `try/catch`、JSON 解析与 storage 事件监听。
 * SSR / 隐私模式下读写自动降级为内存默认值。
 */
import { ref, type Ref } from "vue";
import { readStorage, writeStorage } from "./storage";

export interface PersistedStateOptions<T> {
  /** 存储键；可传函数实现惰性解析（如依赖配置前缀）。 */
  key: string | (() => string);
  /** 无记录 / 数据损坏时的默认值工厂。 */
  defaultValue: () => T;
  /** 解析原始字符串；抛错时回落到默认值。默认按 JSON 解析。 */
  parse?: (raw: string, fallback: () => T) => T;
  /** 序列化；默认 `JSON.stringify`。返回 `null` 表示跳过写入。 */
  serialize?: (value: T) => string;
  /** 订阅其它标签页的 storage 事件并同步。默认 `false`。 */
  syncTabs?: boolean;
}

export interface PersistedState<T> {
  /** 解析后的存储键。 */
  readonly key: string;
  /** 响应式状态。 */
  state: Ref<T>;
  /** 将当前状态写回存储（与现有值相同则跳过，避免 storage 事件回环）。 */
  persist(): void;
  /** 从存储重新读取（`raw` 用于 storage 事件直接传入 newValue）。 */
  reload(raw?: string | null): void;
  /** 解除 storage 事件监听。 */
  dispose(): void;
}

function defaultParse<T>(raw: string, fallback: () => T): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback();
  }
}

/** 读取并规范化一条持久化记录。 */
export function loadPersisted<T>(options: PersistedStateOptions<T>): T {
  const key = typeof options.key === "function" ? options.key() : options.key;
  const raw = readStorage(key);
  if (raw === null || raw === "") return options.defaultValue();
  const parse = options.parse ?? defaultParse<T>;
  try {
    const value = parse(raw, options.defaultValue);
    return value === undefined ? options.defaultValue() : value;
  } catch {
    return options.defaultValue();
  }
}

/** 创建带跨标签同步的持久化状态。 */
export function createPersistedState<T>(options: PersistedStateOptions<T>): PersistedState<T> {
  const resolvedKey = typeof options.key === "function" ? options.key() : options.key;
  const parse = options.parse ?? defaultParse<T>;
  const serialize = options.serialize ?? ((value: T) => JSON.stringify(value));
  const state = ref(loadPersisted({ ...options, key: resolvedKey })) as Ref<T>;

  function persist(): void {
    try {
      const next = serialize(state.value);
      if (next === null) return;
      if (readStorage(resolvedKey) === next) return;
      writeStorage(resolvedKey, next);
    } catch {
      // 序列化失败或存储不可用：本次会话内仍生效，刷新后回落默认
    }
  }

  function reload(raw?: string | null): void {
    const nextRaw = raw === undefined ? readStorage(resolvedKey) : raw;
    if (nextRaw === null || nextRaw === "") {
      state.value = options.defaultValue();
      return;
    }
    try {
      const value = parse(nextRaw, options.defaultValue);
      state.value = value === undefined ? options.defaultValue() : value;
    } catch {
      // 无法解析的数据：保持当前设置不变
    }
  }

  let listener: ((event: StorageEvent) => void) | null = null;
  if (options.syncTabs && typeof window !== "undefined") {
    listener = (event: StorageEvent) => {
      if (event.key !== resolvedKey) return;
      reload(event.newValue);
    };
    window.addEventListener("storage", listener);
  }

  function dispose(): void {
    if (listener && typeof window !== "undefined") {
      window.removeEventListener("storage", listener);
      listener = null;
    }
  }

  return { key: resolvedKey, state, persist, reload, dispose };
}

/** 生成带应用前缀的存储键：`${prefix}:${segments.join(":")}`。 */
export function storageKey(prefix: string, ...segments: string[]): string {
  return [prefix, ...segments].join(":");
}
