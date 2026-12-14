import { nextTick } from "vue";
import { createPinia, setActivePinia } from "pinia";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { resetTagTagConfig } from "../config";
import { useThemeStore } from "../theme/store";

const KEY = "tagtag:theme";

let storage: Map<string, string>;
let handlers: Record<string, (event: StorageEvent) => void>;

function emit(event: { key: string | null; newValue: string | null }): void {
  handlers.storage?.(event as StorageEvent);
}

beforeEach(() => {
  storage = new Map();
  handlers = {};
  const localStorageStub = {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => {
      storage.set(key, String(value));
    },
    removeItem: (key: string) => {
      storage.delete(key);
    },
  };
  const windowStub = {
    matchMedia: () => ({
      matches: false,
      addEventListener: () => {},
      removeEventListener: () => {},
    }),
    addEventListener: (type: string, fn: (event: StorageEvent) => void) => {
      handlers[type] = fn;
    },
    removeEventListener: () => {},
  };
  vi.stubGlobal("localStorage", localStorageStub);
  vi.stubGlobal("window", windowStub);
  setActivePinia(createPinia());
});

afterEach(() => {
  vi.unstubAllGlobals();
  resetTagTagConfig();
});

describe("useThemeStore · 跨标签同步", () => {
  it("注册 storage 事件监听", () => {
    useThemeStore();
    expect(typeof handlers.storage).toBe("function");
  });

  it("其它标签切换为暗色后同步设置与明暗", () => {
    const store = useThemeStore();
    emit({ key: KEY, newValue: JSON.stringify({ ...store.settings, mode: "dark" }) });
    expect(store.settings.mode).toBe("dark");
    expect(store.isDark).toBe(true);
  });

  it("忽略其它存储键", () => {
    const store = useThemeStore();
    emit({ key: "tagtag:other", newValue: JSON.stringify({ mode: "dark" }) });
    expect(store.settings.mode).toBe("system");
  });

  it("存储键被清除时回落默认主题", () => {
    const store = useThemeStore();
    store.setMode("dark");
    expect(store.settings.mode).toBe("dark");
    emit({ key: KEY, newValue: null });
    expect(store.settings.mode).toBe("system");
  });

  it("本地修改会写入存储", async () => {
    const store = useThemeStore();
    store.setMode("light");
    await nextTick();
    expect(JSON.parse(storage.get(KEY) ?? "{}").mode).toBe("light");
  });
});
