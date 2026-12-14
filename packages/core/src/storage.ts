/**
 * 浏览器本地存储的安全封装。
 *
 * <p>Node 22 起存在 `localStorage` 全局 getter，但需要 `--localstorage-file`，
 * 一旦访问就会抛 ExperimentalWarning；因此统一先以 `window` 判定环境，
 * SSR（无 `window`）阶段读取直接返回 `null`、写入为空操作。
 *
 * <p>仅在判定可用后再引用裸 `localStorage`，测试里 `vi.stubGlobal("localStorage", …)`
 * 依然生效。
 */
function available(): boolean {
  return typeof window !== "undefined";
}

/** 读取：SSR 或存储不可用时返回 `null`。 */
export function readStorage(key: string): string | null {
  if (!available()) return null;
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** 写入：SSR 或隐私模式下静默降级。 */
export function writeStorage(key: string, value: string): void {
  if (!available()) return;
  try {
    localStorage.setItem(key, value);
  } catch {
    // 隐私模式 / 存储禁用：本次会话内仍然生效，只是记不住
  }
}

/** 删除：SSR 或隐私模式下静默降级。 */
export function removeStorage(key: string): void {
  if (!available()) return;
  try {
    localStorage.removeItem(key);
  } catch {
    // 隐私模式 / 存储禁用：静默降级
  }
}
