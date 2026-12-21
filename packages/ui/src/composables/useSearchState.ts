/**
 * 查询条件状态：区分「草稿」与「已应用」两份筛选值，配合 `SearchForm` 使用。
 *
 * <p>表单字段绑定 `draft`，用户可随意编辑；点「查询」时 `submit` 把草稿提交为
 * `applied`（通常再交给 `useServerTable.applyFilters`），点「重置」时 `reset`
 * 恢复初始条件。`dirty` 反映草稿与已应用条件是否不一致，便于提示「有未应用的修改」。
 *
 * <p>可选传入 `query` 适配器（`read` / `write`）把条件同步到 URL：初始化时从
 * `read()` 水合，提交与重置后通过 `write()` 写回；`apply` / `fromQuery` 静默更新，
 * 避免与路由监听形成回环。
 */
import {
  computed,
  getCurrentInstance,
  onBeforeUnmount,
  ref,
  watch,
  type ComputedRef,
  type Ref,
} from "vue";

/** 查询适配器读到的原始值，兼容 `vue-router` 的 `LocationQuery`。 */
export type SearchStateQueryRaw = Record<
  string,
  string | number | boolean | null | undefined | (string | number | null | undefined)[]
>;

/** 序列化后的查询值，均为字符串，可直接交给 `router.replace({ query })`。 */
export type SearchStateQueryValue = Record<string, string>;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Object.prototype.toString.call(value) === "[object Object]";
}

/** 深拷贝普通对象 / 数组 / 日期，其余值原样返回。 */
function cloneValue<T>(value: T): T {
  if (Array.isArray(value)) return value.map((item) => cloneValue(item)) as T;
  if (value instanceof Date) return new Date(value.getTime()) as T;
  if (isPlainObject(value)) {
    const next: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value)) next[key] = cloneValue(item);
    return next as T;
  }
  return value;
}

function sameValue(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (a instanceof Date && b instanceof Date) return a.getTime() === b.getTime();
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((item, index) => sameValue(item, b[index]));
  }
  if (isPlainObject(a) && isPlainObject(b)) {
    return sameFilters(a, b);
  }
  return false;
}

function sameFilters(a: object, b: object): boolean {
  if (Object.is(a, b)) return true;
  const left = a as Record<string, unknown>;
  const right = b as Record<string, unknown>;
  const aKeys = Object.keys(left);
  if (aKeys.length !== Object.keys(right).length) return false;
  return aKeys.every((key) => Object.hasOwn(right, key) && sameValue(left[key], right[key]));
}

/** 判断查询值是否为空（`undefined`、`null`、空串、空数组、空对象、非法日期）。 */
function isEmptyValue(value: unknown): boolean {
  if (value === undefined || value === null) return true;
  if (typeof value === "string") return value === "";
  if (Array.isArray(value)) return value.length === 0;
  if (value instanceof Date) return Number.isNaN(value.getTime());
  if (isPlainObject(value)) return Object.keys(value).length === 0;
  return false;
}

/** 标记 JSON 形式的查询值解析失败，用于回退到初始值。 */
const INVALID_QUERY_VALUE = Symbol("invalid-query-value");

/** 尝试把 JSON 形式的查询值还原为数组 / 对象，普通字符串原样返回。 */
function decodeQueryValue(raw: unknown): unknown {
  if (typeof raw !== "string") return raw;
  const text = raw.trim();
  const isArray = text.startsWith("[") && text.endsWith("]");
  const isObject = text.startsWith("{") && text.endsWith("}");
  if (!isArray && !isObject) return raw;
  try {
    return JSON.parse(text);
  } catch {
    return INVALID_QUERY_VALUE;
  }
}

/** 按初始值的类型把原始查询值转换成对应类型；未知/非法值回退到初始值。 */
function coerceQueryValue(raw: unknown, sample: unknown): unknown {
  const decoded = decodeQueryValue(raw);
  if (decoded === INVALID_QUERY_VALUE) return cloneValue(sample);
  if (Array.isArray(sample)) {
    const items = Array.isArray(decoded) ? decoded : String(decoded).split(",");
    const elementSample = sample[0];
    return items
      .filter((item) => !isEmptyValue(item))
      .map((item) => coerceQueryValue(item, elementSample));
  }
  if (isPlainObject(sample)) {
    if (!isPlainObject(decoded)) return cloneValue(sample);
    const source = decoded as Record<string, unknown>;
    const defaults = sample as Record<string, unknown>;
    const result: Record<string, unknown> = {};
    for (const key of Object.keys(defaults)) {
      result[key] = Object.hasOwn(source, key)
        ? coerceQueryValue(source[key], defaults[key])
        : cloneValue(defaults[key]);
    }
    return result;
  }
  const text = Array.isArray(decoded) ? decoded.join(",") : String(decoded);
  if (typeof sample === "number") {
    const parsed = Number(text);
    return Number.isFinite(parsed) ? parsed : sample;
  }
  if (typeof sample === "boolean") {
    if (text === "true" || text === "1") return true;
    if (text === "false" || text === "0") return false;
    return sample;
  }
  if (sample instanceof Date) {
    const date = new Date(text);
    return Number.isNaN(date.getTime()) ? sample : date;
  }
  return text;
}

function safeJson(value: unknown): string | undefined {
  try {
    return JSON.stringify(value);
  } catch {
    return undefined;
  }
}

/** 把单个筛选值序列化为查询字符串；空值返回 `undefined`。 */
function serializeValue(value: unknown): string | undefined {
  if (isEmptyValue(value)) return undefined;
  if (value instanceof Date) return value.toISOString();
  if (Array.isArray(value)) {
    const items = value.filter((item) => !isEmptyValue(item));
    return items.length ? safeJson(items) : undefined;
  }
  if (isPlainObject(value)) return safeJson(value);
  return String(value);
}

/** 默认解析：仅处理 `initialFilters` 中已有的键，按初始值类型转换，忽略未知键。 */
function defaultParse<F extends object>(raw: SearchStateQueryRaw, initial: F): F {
  const result = cloneValue(initial);
  const target = result as Record<string, unknown>;
  const defaults = initial as Record<string, unknown>;
  for (const key of Object.keys(defaults)) {
    if (!Object.hasOwn(raw, key)) continue;
    const rawValue = raw[key];
    if (rawValue === undefined || rawValue === null) continue;
    target[key] = coerceQueryValue(rawValue, defaults[key]);
  }
  return result;
}

/** 默认序列化：省略与初始值相同以及为空的字段。 */
function defaultSerialize<F extends object>(filters: F, initial: F): SearchStateQueryValue {
  const result: SearchStateQueryValue = {};
  const source = filters as Record<string, unknown>;
  const defaults = initial as Record<string, unknown>;
  for (const [key, value] of Object.entries(source)) {
    if (sameValue(value, defaults[key])) continue;
    const serialized = serializeValue(value);
    if (serialized !== undefined) result[key] = serialized;
  }
  return result;
}

/**
 * URL 查询适配器。宿主提供 `read` / `write` 即可接入 `vue-router`，
 * 也可按需覆盖 `parse` / `serialize` 以定制类型映射。
 */
export interface SearchStateQuery<F extends object> {
  /** 读取当前外部查询，通常返回 `route.query`。 */
  read(): SearchStateQueryRaw;
  /** 写回查询，通常调用 `router.replace({ query })`。 */
  write(query: SearchStateQueryValue): void;
  /** 把原始查询解析为筛选条件，默认按 `initialFilters` 的值类型转换。 */
  parse?(raw: SearchStateQueryRaw): F;
  /** 把筛选条件序列化为查询，默认省略与初始值相同及空值。 */
  serialize?(filters: F): SearchStateQueryValue;
}

export interface UseSearchStateOptions<F extends object> {
  /** 初始条件，重置时恢复到此值。 */
  initialFilters?: F;
  /**
   * 提交前归一化草稿（如去空格、空串转 `undefined`）。
   * 归一化结果会同时写回 `draft` 与 `applied`。
   */
  normalize?: (draft: F) => F;
  /** 提交后的回调，参数为已应用条件的副本。 */
  onSubmit?: (filters: F) => void;
  /** 重置后的回调，参数为初始条件的副本。 */
  onReset?: (filters: F) => void;
  /** 可选的 URL 查询适配器；提供后初始化水合、提交/重置写回。 */
  query?: SearchStateQuery<F>;
  /**
   * 即时模式：草稿变化立即写为已应用条件（无需 `submit`），适合本地过滤。
   * 配合 `query` 时 URL 写入按 `debounce` 合并。
   */
  live?: boolean;
  /** 即时模式下 URL 写入的防抖毫秒数，默认 `250`。 */
  debounce?: number;
}

export interface UseSearchStateReturn<F extends object> {
  /** 表单草稿，绑定到 `SearchForm` 内的字段。 */
  draft: Ref<F>;
  /** 最近一次提交（或重置）后真正生效的条件。 */
  applied: Ref<F>;
  /** 初始条件的副本。 */
  initial: F;
  /** 草稿与已应用条件是否不一致。 */
  dirty: ComputedRef<boolean>;
  /** 把草稿归一化后提交为已应用条件，返回该条件。 */
  submit(): F;
  /** 草稿与已应用条件一起恢复为初始条件，返回该条件。 */
  reset(): F;
  /** 静默地同时设置草稿与已应用条件（如从 URL 恢复），返回该条件。 */
  apply(next: F): F;
  /** 把条件序列化为查询（默认使用已应用条件），不含默认值与空值。 */
  toQuery(filters?: F): SearchStateQueryValue;
  /** 从原始查询解析并静默应用，不写回外部查询，返回该条件。 */
  fromQuery(raw: SearchStateQueryRaw): F;
  /** 立即刷新即时模式下待写入的 URL 查询。 */
  flushQuery(): void;
}

/**
 * 创建查询条件状态。
 *
 * @example
 * const { draft, dirty, submit, reset } = useSearchState({
 *   initialFilters: { keyword: "", status: "all" },
 *   normalize: (filters) => ({ ...filters, keyword: filters.keyword.trim() }),
 *   onSubmit: (filters) => table.applyFilters(filters),
 * });
 *
 * // 与路由查询同步
 * const state = useSearchState({
 *   initialFilters: { keyword: "", status: "all" },
 *   query: {
 *     read: () => route.query,
 *     write: (query) => router.replace({ query }),
 *   },
 * });
 */
export function useSearchState<F extends object = Record<string, unknown>>(
  options: UseSearchStateOptions<F> = {},
): UseSearchStateReturn<F> {
  const normalize = options.normalize ?? ((draft: F) => draft);
  const initial = cloneValue(options.initialFilters ?? ({} as F));
  const adapter = options.query;
  const live = options.live ?? false;
  // 防抖毫秒数归一化为非负有限值，避免 NaN/负数被 setTimeout 当作 0ms。
  const debounceMs =
    typeof options.debounce === "number" &&
    Number.isFinite(options.debounce) &&
    options.debounce >= 0
      ? options.debounce
      : 250;

  const parse = (raw: SearchStateQueryRaw): F =>
    adapter?.parse ? adapter.parse(raw) : defaultParse(raw, initial);
  const serialize = (filters: F): SearchStateQueryValue =>
    adapter?.serialize ? adapter.serialize(filters) : defaultSerialize(filters, initial);
  /** 解析失败（如非法 JSON 查询或自定义 parse 抛错）时回退到初始条件。 */
  const safeParse = (raw: SearchStateQueryRaw): F => {
    try {
      return parse(raw);
    } catch {
      return cloneValue(initial);
    }
  };
  const writeQuery = (filters: F): void => {
    adapter?.write(serialize(filters));
  };

  const hydrated = adapter ? safeParse(adapter.read()) : cloneValue(initial);

  const draft = ref<F>(cloneValue(hydrated)) as Ref<F>;
  const applied = ref<F>(cloneValue(hydrated)) as Ref<F>;

  const dirty = computed(() => !sameFilters(draft.value, applied.value));

  let writeTimer: ReturnType<typeof setTimeout> | undefined;
  let pendingWrite: F | undefined;

  function cancelPendingWrite(): void {
    if (writeTimer !== undefined) clearTimeout(writeTimer);
    writeTimer = undefined;
    pendingWrite = undefined;
  }

  function scheduleWrite(filters: F): void {
    if (!adapter) return;
    pendingWrite = cloneValue(filters);
    if (writeTimer !== undefined) clearTimeout(writeTimer);
    writeTimer = setTimeout(() => {
      writeTimer = undefined;
      const next = pendingWrite;
      pendingWrite = undefined;
      if (next) writeQuery(next);
    }, debounceMs);
  }

  function flushQuery(): void {
    if (writeTimer === undefined || pendingWrite === undefined) return;
    const next = pendingWrite;
    cancelPendingWrite();
    writeQuery(next);
  }

  function commit(next: F, notify?: (filters: F) => void): F {
    cancelPendingWrite();
    const value = cloneValue(next);
    draft.value = cloneValue(value);
    applied.value = cloneValue(value);
    notify?.(cloneValue(value));
    return cloneValue(value);
  }

  function submit(): F {
    const value = commit(normalize(cloneValue(draft.value)), options.onSubmit);
    writeQuery(value);
    return value;
  }

  function reset(): F {
    const value = commit(cloneValue(initial), options.onReset);
    writeQuery(value);
    return value;
  }

  function apply(next: F): F {
    return commit(next);
  }

  function toQuery(filters?: F): SearchStateQueryValue {
    return serialize(filters ?? applied.value);
  }

  function fromQuery(raw: SearchStateQueryRaw): F {
    return commit(safeParse(raw));
  }

  if (live) {
    watch(
      draft,
      () => {
        if (sameFilters(draft.value, applied.value)) return;
        applied.value = cloneValue(draft.value);
        scheduleWrite(draft.value);
      },
      { deep: true },
    );
  }

  if (getCurrentInstance()) onBeforeUnmount(cancelPendingWrite);

  return {
    draft,
    applied,
    initial,
    dirty,
    submit,
    reset,
    apply,
    toQuery,
    fromQuery,
    flushQuery,
  };
}
