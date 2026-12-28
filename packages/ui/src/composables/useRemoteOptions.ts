/**
 * 远程选项加载状态：防抖搜索、丢弃过期响应、管理 loading 与当前选项。
 *
 * <p>`AutoComplete`、`RemoteSelect`、`VirtualSelect` 共享这套逻辑，避免三处重复实现。
 * 不传 `loader` 时退化为本地模式，静态 `items` 变化直接同步到选项。
 */
import { computed, onMounted, onScopeDispose, ref, watch, type Ref } from "vue";

const DEFAULT_DEBOUNCE = 300;

export interface RemoteOptionsConfig<T> {
  /** 搜索词；变化时触发 `onSearch`，满足 `minChars` 后防抖加载。 */
  query: Ref<string>;
  /** 读取当前加载器；为空表示本地模式。 */
  loader: () => ((query: string) => Promise<T[]> | T[]) | undefined;
  /** 读取静态选项；仅本地模式生效。 */
  items: () => T[] | undefined;
  debounce: () => number;
  minChars: () => number;
  immediate: () => boolean;
  /** 静态选项变化时是否深度监听，默认浅监听。 */
  deepItems?: boolean;
  onSearch?: (query: string) => void;
  onLoad?: (items: T[]) => void;
  onError?: (error: unknown) => void;
}

export interface RemoteOptions<T> {
  options: Ref<T[]>;
  loading: Ref<boolean>;
  handleOpen: (open: boolean) => void;
  refresh: () => Promise<void>;
}

export function useRemoteOptions<T = unknown>(config: RemoteOptionsConfig<T>): RemoteOptions<T> {
  const options = ref<T[]>(config.items() ?? []) as Ref<T[]>;
  const loading = ref(false);
  const resolvedDebounce = computed(() => {
    const value = config.debounce();
    return Number.isFinite(value) && value >= 0 ? value : DEFAULT_DEBOUNCE;
  });
  const resolvedMinChars = computed(() => {
    const value = config.minChars();
    return Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
  });

  let timer: ReturnType<typeof setTimeout> | null = null;
  let requestId = 0;
  let mounted = false;
  let disposed = false;

  watch(
    config.items,
    (items) => {
      if (!config.loader()) options.value = items ?? [];
    },
    config.deepItems ? { deep: true } : undefined,
  );

  async function runLoader(search: string): Promise<void> {
    const loader = config.loader();
    if (!loader) return;
    const currentId = ++requestId;
    loading.value = true;
    try {
      const result = await loader(search);
      if (disposed || currentId !== requestId) return;
      const list = Array.isArray(result) ? (result as T[]) : [];
      options.value = list;
      config.onLoad?.(list);
    } catch (error) {
      if (disposed || currentId !== requestId) return;
      options.value = [];
      config.onError?.(error);
    } finally {
      if (!disposed && currentId === requestId) loading.value = false;
    }
  }

  function cancelPendingLoad(): void {
    if (timer) clearTimeout(timer);
    timer = null;
  }

  function scheduleLoad(search: string): void {
    cancelPendingLoad();
    timer = setTimeout(() => {
      timer = null;
      void runLoader(search);
    }, resolvedDebounce.value);
  }

  watch(config.query, (value) => {
    config.onSearch?.(value);
    if (!mounted || !config.loader()) return;
    if (value.length < resolvedMinChars.value) {
      cancelPendingLoad();
      requestId += 1;
      loading.value = false;
      return;
    }
    scheduleLoad(value);
  });

  function handleOpen(open: boolean): void {
    if (!open || !config.loader() || options.value.length > 0) return;
    cancelPendingLoad();
    const query = config.query.value;
    const search = query.length >= resolvedMinChars.value ? query : "";
    void runLoader(search);
  }

  onMounted(() => {
    mounted = true;
    if (config.immediate() && config.loader() && resolvedMinChars.value === 0) {
      void runLoader("");
    }
  });

  onScopeDispose(() => {
    disposed = true;
    cancelPendingLoad();
  });

  return {
    options,
    loading,
    handleOpen,
    refresh: () => runLoader(config.query.value),
  };
}
